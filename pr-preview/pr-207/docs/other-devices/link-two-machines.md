# Link two machines

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-207/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install.md.

Link two machines that both run Nearhost, so your phone still gets notifications when one of them is down, and the other one tells you that it is.

> **Note:** Needs Nearhost 0.25.0 or later on both machines. Run `nearhost update` to get it. See [CLI](https://nearhost.dev/pr-preview/pr-207/docs/reference/cli.md#nearhost-update).

A machine that is down can't notify you. If you run Nearhost on two machines, link them. Both then send [notifications](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/notifications.md) to the same devices and keep one list of them, and when one stops answering, the other tells you.

Linking covers notifications only. Neither machine can open the other's projects or answer its requests.

## Before you start

- Turn on [networked mode](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md) on both machines, each with a domain of its own. Here leto has `lab.example.com` and mini has `mini.example.com`.
- Each machine must reach the other at its page's address, such as `https://nearhost.mini.example.com:6327`. So each has to [resolve the other's name](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/names.md) and be in the other's [`allow` ranges](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md#who-may-connect).
- Each firewall must let the other in on the page's port, 6327 unless you changed it with `--web-port`. On Windows, run [`nearhost network firewall`](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md#on-windows-the-firewall).
- Nearhost must be running on both.
- With `certificates: ca`, you don't have to install one machine's certificate on the other. The link takes care of it.

## Link them

Start on the machine whose app your devices use. Here that is leto:

```sh
nearhost link
```

```text
On the other machine, run:
  nearhost link 'https://nearhost.lab.example.com:6327/link#K7M2QX9P'
Waiting for it. The link works once and expires in 10 minutes.
```

Run the command it prints on mini, with the quotes. With `certificates: ca` the link is longer, because it also names leto's root certificate.

```text
Linked with leto. Devices that get notifications from leto now get them from mini too.
```

On leto, `nearhost link` prints `Linked with mini.` and ends. Your devices get "mini was linked" from leto: if you didn't link it, run `nearhost unlink` on leto, then open leto's app on each device.

Until it is used or expires, the code in the link lets any machine that can reach leto link with it, so don't share it. If it expires, run `nearhost link` on leto again.

leto calls mini back before it saves the link. If either can't reach the other, they aren't linked, and the command on mini says which one failed and why. Put that right and run the same command again: the link stays good until it expires. A machine links with one other.

To check, send one from mini. It should arrive on the devices that get leto's:

```sh
nearhost notify "Hello from mini"
```

## On your devices

Your devices stay paired with leto, and you change nothing on them. mini sends its notifications through leto's app. In the list there, one that mini made says "from mini".

mini's own app says "Notifications come through Nearhost on leto." If a device got notifications from mini's app before, linking turned them off there, so that nothing comes twice. On a device that doesn't have leto's app, tap **Turn on here too** in mini's.

Tap a notification about something in mini's Nearhost, such as a request or a failed project, and it opens at mini's own address. A device that isn't paired with mini sees the pairing page there. To open these, the device has to resolve mini's name and trust its [certificate](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/certificates.md), as for leto. [Pair it](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md) with mini too, and leave **Turn on here too** alone. On an iPhone or iPad, pair it in Safari: the tap opens mini there, and Safari [doesn't share its pairing](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md#on-an-iphone-or-ipad) with an app on the Home Screen.

## What the two share

| Shared                                                                                                       | Not shared                                  |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| Notifications, and which ones you have read                                                                  | Projects and `config.yaml`                  |
| The devices to push to, with their switches and mutes                                                        | Paired devices, requests and your approvals |
| [Senders' tokens](https://nearhost.dev/pr-preview/pr-207/docs/guides/send-notifications.md#over-https-with-a-token), so each works at both addresses | Files that agents show you                  |

Each machine also tells the other the names of its servers and the fingerprints of their SSH host keys, so that a server both connect to has one name in your list.

## When one is down

The other goes on notifying your devices. It also pushes what the first one had listed but not yet pushed. Once the first is back, it lists what it missed.

The machines check each other every 30 seconds. If leto stops answering, you get a high priority "mini can't reach leto", and "mini can reach leto again" when it is back. When the alert comes depends on how leto went:

| On leto                                                                                                         | You hear                                 |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| A crash, a power cut, no network, or sleep                                                                      | After 3 minutes without an answer        |
| A restart, a shutdown, signing out, `nearhost update`, `nearhost service uninstall`, or Ctrl-C in `nearhost up` | Only if it isn't back within 10 minutes  |
| `nearhost stop`, or Stop when you quit the interface                                                            | Nothing, until you have started it again |

Nearhost tells the linked machine before it stops or restarts. If that message doesn't arrive, for example because the network went first or Windows ended Nearhost as it shut down, the 3 minutes apply.

### Turn the alerts off

If leto is a laptop that sleeps, turn the alerts off on mini, the machine that would send them:

```sh
nearhost link --watch=false
```

```text
You are no longer told when mini can't reach leto.
```

The two stay linked, and leto still tells you about mini. `nearhost link --watch=true` turns the alerts on again.

## Scripts on the machine that is down

`nearhost notify` still works on leto when leto's Nearhost isn't running: it sends through mini. For that:

- leto itself has to be up, and able to reach mini.
- Run it as the user who runs Nearhost on leto, because the link is kept in that user's files.
- Leave `NEARHOST_SOCKET` unset.

A script that uses `curl` has to choose the address itself. Its token works at mini's address too. With `certificates: ca`, it needs [mini's own `root.crt`](https://nearhost.dev/pr-preview/pr-207/docs/guides/send-notifications.md#over-https-with-a-token) there.

## What linking doesn't cover

- **An outage of the whole site.** If both machines lose power or the internet, nothing can reach you. For that you need a check that runs somewhere else.
- **Repeats on an iPhone or iPad.** When the two machines can't reach each other, both may push the same alert, and iOS may show it twice.
- **A connection that works in one direction.** If leto can call mini but mini can't call leto, you get no alert, because leto's calls show that it is running. `nearhost status` and `nearhost doctor` show it on mini, the machine whose calls fail.

## Check the link

`nearhost status` has a line for it on both machines:

```text
Link: leto (answered 12 seconds ago, notifications in step)
```

"In step" means that this machine has everything the other shares. When something is wrong, the line says what, and `nearhost doctor` adds what to do:

```text
warn  Link             Linked with leto — it called this machine 20 seconds ago, but this machine's calls to it have failed for 5 minutes: it can't be reached
      fix: Check what stands in the way in that direction, such as a firewall on leto, and that its address leads to it from here
```

The [CLI reference](https://nearhost.dev/pr-preview/pr-207/docs/reference/cli.md#nearhost-doctor) lists the rows.

## Unlink them

Run this on either machine, and it ends the link on both:

```sh
nearhost unlink
```

On mini, the one that joined, it prints:

```text
Unlinked from leto. Devices that use leto's app get only leto's notifications now. For mini's too, open mini's own app on the device, and turn on notifications there if they are off.
```

On leto it prints:

```text
Unlinked from mini. This machine's devices get notifications again once its app is next opened on them.
```

So run it on mini if you can: the devices that use leto's app then go on getting leto's. If you run it on leto, open leto's app once on each of them. Either way, mini's reach only the devices that have notifications on in mini's own app.

Each machine then lists only its own notifications. If the other one can't be reached, the command warns you: run `nearhost unlink` there too once it is back. Until you do, it keeps its half of the link, and its alerts may reach nobody.

## If you lose one of the machines

Whoever has it can read the shared list, gets new notifications until you unlink, and can send to your devices. On the machine you keep:

1. Run `nearhost unlink`. It warns you if it can't reach the lost machine, which is expected.
2. If a browser on the lost machine was paired with this one, it can still open your projects and answer requests. Find its name with `nearhost devices`, and run [`nearhost devices revoke <name>`](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md#list-and-revoke-devices).
3. If a script on the lost machine had a token made on this one, it can still send. Find the token with `nearhost notify token list`, and run [`nearhost notify token remove <name>`](https://nearhost.dev/pr-preview/pr-207/docs/reference/cli.md#nearhost-notify-token).

Then, on each device:

- **If it uses the app of the machine you keep,** open that app. It gets a new address for pushes, which the lost machine doesn't know. If notifications are off there, [turn them on](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/notifications.md#turn-them-on).
- **If it uses the lost machine's app,** remove that app. On Android or a computer, also delete the site data for the lost machine's address in the browser's settings. Then [pair the device](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md) with the machine you keep, and turn notifications on there.
- **If you installed the lost machine's certificate on it,** for `certificates: ca`, remove that. Whoever has the machine [has its key](https://nearhost.dev/pr-preview/pr-207/docs/concepts/tls-and-the-proxy.md#where-its-key-is-kept) and can sign for any site. On an iPhone or iPad, remove the profile under Settings → General → VPN & Device Management. It is called "Nearhost on leto" if you lost leto, or "Nearhost: Nearhost Local CA" if you installed it before 0.25.0. Elsewhere, delete it from the certificate store you added it to.

Check the machine you keep for that certificate too. Linking doesn't add it, and `nearhost untrust` removes only the machine's own. Both are called "Nearhost Local CA": the one to keep has the fingerprint that `nearhost pair` prints there.

Scripts that used a token you removed, or one made on the lost machine, need [a new one](https://nearhost.dev/pr-preview/pr-207/docs/guides/send-notifications.md#over-https-with-a-token).
