# Send notifications to your phone from a script

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-207/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install.md.

Notify your phone or tablet when a build ends or a backup fails, with nearhost notify, with curl from a server or over HTTPS, or from a tool that can already send to ntfy.

> **Note:** Needs Nearhost 0.23.0 or later. Run `nearhost update` to get it. See [CLI](https://nearhost.dev/pr-preview/pr-207/docs/reference/cli.md#nearhost-update).

A script can put a notification on your phone, tablet and browser through Nearhost. [Turn notifications on](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/notifications.md) on a device first, and send one from the app with **Send a test**.

| You send from                                       | Use                                                       |
| --------------------------------------------------- | --------------------------------------------------------- |
| A machine with `nearhost` installed                 | [`nearhost notify`](#with-nearhost-notify)                |
| A server Nearhost reaches over SSH, with no install | [`curl` to the agent socket](#from-a-server-with-curl)    |
| Anything else on your network                       | [A token and HTTPS](#over-https-with-a-token)             |
| A tool that can already send to ntfy                | [The ntfy-style address](#from-a-tool-that-sends-to-ntfy) |

## With nearhost notify

```sh
nearhost notify "Build done"
nearhost notify "Backup failed" "Exit status 1" --app backup --priority high
log=$(make 2>&1) || printf '%s\n' "$log" | tail -n 20 |
  nearhost notify "Build failed" - --link https://example.com/builds
```

The first argument is the title and the second the text. With `-`, the text comes from standard input.

- `--app` names your script. The app shows it beside the machine, as "backup on leto", and you can mute it apart from the rest.
- `--priority` is `low`, `normal` or `high`. Nearhost lists a `low` one and doesn't push it, except to say that an earlier alert is over (see `--key`).
- `--link` is the page to open when you tap it.
- `--key` says what the notification is about. A newer one with the same key and app replaces the older in Nearhost's list.
- `--id` is an ID of your own. Run the command again with the same ID, and Nearhost sends nothing new.

Use a key for a check that fails and recovers:

```sh
nearhost notify "Disk nearly full" "leto: 96%" --app disk --key leto-root --priority high
nearhost notify "Disk is fine again" "leto: 71%" --app disk --key leto-root --priority low
```

Nearhost pushes that `low` one, because it pushed the alert before it. A key doesn't stop repeats: each `high` or `normal` one is pushed again. So send when the state changes, not on each run. Frequent reports also push older notifications out of the 500 that Nearhost keeps.

The command also works on a server that has `nearhost` installed and no core of its own: it sends to the Nearhost connected to that server over SSH. The [CLI reference](https://nearhost.dev/pr-preview/pr-207/docs/reference/cli.md#nearhost-notify) says which it picks when there are several.

If the machine is [linked with another](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md#scripts-on-the-machine-that-is-down), the command still works while the machine's own Nearhost isn't running. It sends through the other one.

### Have a fallback

`nearhost notify` exits 0 once a Nearhost has listed the notification, even if it reached no device. Add `--require-push` when your script has another way to reach you:

```sh
nearhost notify "Backup failed" "$reason" --app backup --priority high --require-push ||
  printf '%s\n' "$reason" | mail -s "Backup failed" you@example.com
```

It then exits 1 unless a push service accepted the notification or an open app showed it. Nearhost waits up to 10 seconds to find out. A push that fails for the moment counts as a failure here, and Nearhost goes on trying it for up to 10 minutes, so you may get both the email and the push.

No exit status can tell you that a phone showed the alert. Push services don't report that.

## From a server, with curl

Nearhost forwards a socket to each server it is connected to, for [coding agents](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/how-it-works.md). Your scripts there can use it too, with nothing to install:

```sh
curl --fail --silent --show-error --max-time 12 \
  --unix-socket ~/.nearhost/k3f9q2.sock \
  -H 'Content-Type: application/json' \
  -d '{"title": "Backup failed", "body": "Exit status 1", "app": "backup", "priority": "high"}' \
  http://nearhost/v1/notifications
```

`ls ~/.nearhost/*.sock` shows the name to use in place of `k3f9q2`. Yours stays the same across restarts. If there are several, ask each whose it is: `machine` in the answer names the core's machine.

```sh
curl --unix-socket ~/.nearhost/k3f9q2.sock http://nearhost/v1
```

The socket answers while Nearhost is connected to the server.

Nearhost on macOS or Linux asks for no token here. If yours runs on a Windows laptop, add `-H @"$HOME/.nearhost/k3f9q2.token"`, which sends the token that Nearhost keeps beside the socket. A [Windows server](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/how-it-works.md#windows-servers) has a port in place of the socket.

The body takes `title`, `body`, `link`, `priority`, `app`, `key` and `id`, with the meanings above. Only `title` is required. The answer says what became of it:

```json
{ "id": "5f0c6d1e9b7a4c2f8e3d1a0b6c9f7e24", "duplicate": false, "delivered": 2 }
```

`delivered` counts devices. At 0, `reason` says why:

| `reason`        | Meaning                                                 |
| --------------- | ------------------------------------------------------- |
| `low`           | The priority is `low`, so Nearhost listed it only.      |
| `muted`         | You muted this sender on each device.                   |
| `no-devices`    | No paired device has notifications on.                  |
| `not-networked` | Networked mode is off, so the core can't reach devices. |
| `push-failed`   | The push services didn't take it.                       |
| `pending`       | Nearhost is still trying, for up to 10 minutes.         |

The status is 200 even when `delivered` is 0, so `curl --fail` succeeds with nothing pushed. A script with a fallback has to check `delivered`. With the request's JSON in `backup.json` and [jq](https://jqlang.org) installed:

```sh
curl --fail --silent --show-error --max-time 12 \
  --unix-socket ~/.nearhost/k3f9q2.sock \
  -H 'Content-Type: application/json' -d @backup.json \
  http://nearhost/v1/notifications |
  jq -e '.delivered > 0' >/dev/null ||
  echo "Backup failed" | mail -s "Backup failed" you@example.com
```

## Over HTTPS, with a token

For a container, a NAS or anything else on your network, make a token on the core's machine:

```sh
nearhost notify token add ci
```

It prints the token once. The token can send notifications and do nothing else, and Nearhost keeps only its hash. Where the script runs, put the token in the environment variable `NEARHOST_TOKEN`. Then send to the page's address on your domain:

```sh
curl --fail --silent --show-error --max-time 12 --cacert root.crt \
  -H "Authorization: Bearer $NEARHOST_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"title": "Deploy finished", "app": "deploy"}' \
  https://nearhost.lab.example.com:6327/api/v1/notifications
```

The body and the answer are the same as on the socket, so check `delivered` here too. The app shows the token's name beside the app's, as "deploy via ci".

- The core has to be in [networked mode](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md), and the sender's address in one of its [`allow` ranges](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md#who-may-connect).
- The sender has to [resolve `nearhost.<domain>`](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/names.md) to the core's machine.
- With `certificates: ca`, the default, the sender has to trust Nearhost's local CA. Copy `root.crt` to it from [the folder on the core's machine](https://nearhost.dev/pr-preview/pr-207/docs/guides/container-callbacks.md#trusting-the-local-ca), and name it with `--cacert`, as above. Copy only that file: the CA's private key is beside it.
- With `certificates: acme`, leave `--cacert` out. A sender that can't be given a CA file needs this setting, which gets [Let's Encrypt certificates](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/certificates.md#acme-lets-encrypt).

`nearhost notify token list` shows when each token was last used, and `nearhost notify token remove ci` ends one. On [linked machines](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md) a token works at either address. List it and remove it on the machine that made it. With `certificates: ca`, each address needs its own machine's `root.crt`.

## From a tool that sends to ntfy

[ntfy](https://ntfy.sh) is a notification service that many tools can send to. Nearhost takes ntfy's basic publish requests, so for a tool that uses only the fields below you change the address and the token. What the HTTPS address needs, this one needs too, the certificate included.

- **Server address:** `https://nearhost.lab.example.com:6327/ntfy`
- **Token:** one from `nearhost notify token add`, as a bearer token, or as the password with any user name

```sh
curl --cacert root.crt -H "Authorization: Bearer $NEARHOST_TOKEN" \
  -H 'Title: Backup failed' -H 'Priority: high' \
  -d 'Exit status 1' \
  https://nearhost.lab.example.com:6327/ntfy/backup
```

A `POST` or `PUT` of text to `/ntfy/<topic>` works, and so does JSON sent to `/ntfy`. Nearhost reads these fields:

| ntfy                                       | In Nearhost                                                                 |
| ------------------------------------------ | --------------------------------------------------------------------------- |
| Topic                                      | The app's name. You don't create or subscribe to topics.                    |
| Title                                      | The title. Without one, the topic is the title.                             |
| Message                                    | The text, cut at 4,000 characters. An empty one becomes `triggered`.        |
| Priority 1 or 2, `min` or `low`            | `low`: listed, not pushed                                                   |
| Priority 3, `default` or none              | `normal`                                                                    |
| Priority 4 or 5, `high`, `max` or `urgent` | `high`                                                                      |
| Click                                      | The link. Nearhost drops one [it doesn't take](#limits) and sends the rest. |

It handles the rest of ntfy like this:

- **Ignored:** tags, action buttons, icons, attached URLs, email and Markdown. The notification goes without them.
- **Refused:** a delayed message, because sending it at once would be wrong. Also a send with `GET`, a message over 128 KiB, a topic called `nearhost`, and an address with anything after the topic. Nearhost doesn't read ntfy's `?auth=` in the address, so a send with its token only there is refused too.
- **Not there:** files, and ntfy's subscribing side. Nearhost reads an uploaded file as text, and ntfy's apps can't read from Nearhost.

The reply looks like ntfy's and comes as soon as Nearhost has listed the notification. It doesn't say whether a push went out. A script that needs to know should use `nearhost notify --require-push`, or the HTTPS address above.

## Limits

- An app can send 30 notifications in 5 minutes. All the apps of one machine or token can send 100 between them. Past that, Nearhost answers 429 with a `Retry-After` header.
- Nearhost cuts a title at 200 characters and a text at 4,000. The push may carry less of a long text, and the app shows the rest.
- A link is an `http` or `https` address without a user name, or a path in Nearhost's app that starts with one `/`. Nearhost refuses a notification with any other kind, with a link over 2,048 characters, or with a host that isn't ASCII: write that host in its `xn--` form. The ntfy address drops the link instead.
- You can't call your app Nearhost. Nearhost keeps that name for its own notifications.

A notification can show on a locked screen, so keep passwords and tokens out of it.
