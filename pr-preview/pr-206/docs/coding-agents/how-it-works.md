# How agents reach Nearhost

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-206/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-206/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-206/docs/getting-started/install.md.

The socket a coding agent reaches Nearhost on, how Nearhost forwards it to each server, and the agent API.

Nearhost listens on `~/.nearhost/<id>.sock` on your laptop, where `<id>` is six letters and digits made when Nearhost first runs and kept in `~/.config/nearhost/id` (`%APPDATA%\nearhost\id` on Windows) with a fingerprint of the machine. A config directory copied to another machine gets a new id there, so two laptops never share a socket. On each server it is connected to, it forwards a socket of the same name over its own SSH connection:

```sh
ssh -S <sock> -O forward -R <home on the server>/.nearhost/<id>.sock:<socket on the laptop> -- <host>
```

A request is answered for the machine its socket belongs to, so an agent on `mini` sees and proposes only projects on `mini`. sshd creates the socket readable by your account only.

A socket path can be at most 103 bytes on macOS and 107 on Linux. With a home directory long enough to pass that, agents can't reach Nearhost. From Nearhost 0.8.0, its log says `socket path is too long`.

- **The one change on a server.** Nearhost creates `~/.nearhost` there, private to your account, and removes its own socket from an earlier run before forwarding again. From Nearhost 0.12.0, where the server gives your account a private runtime folder (`/run/user/<uid>`), the socket is made in `nearhost` inside it and `~/.nearhost/<id>.sock` is a link to it, because SELinux on Fedora and its relatives stops sshd making a socket in a home folder. sshd leaves the socket behind when the connection ends; the skill skips sockets that do not answer.
- **Two laptops on one account.** Each install has its own id and socket, so both work. When more than one answers, the agent asks which laptop you mean.
- **A server with no tunnel.** The forward exists while Nearhost is connected to the server, which is from when one of its projects starts, or when you select the server and press `c`. Otherwise the agent says to start Nearhost and connect the server, or gives the `nearhost add --server` command to run on the laptop for a server Nearhost does not know yet.
- **A server that is this machine.** A server whose home is the laptop's own, such as `ssh_host: localhost` on your account, gets no forward: agents there already reach Nearhost on the laptop's socket. Nearhost tells it apart from another machine whose home has the same path, such as a second Mac with the same user name, by checking whether the server sees a file it has just made on the laptop. That machine gets its forward like any other.

To pin one socket, set `NEARHOST_SOCKET` to its path where the agent runs.

## Which Nearhost an agent uses

An agent can reach more than one Nearhost. A laptop's, forwarded over SSH, and a server's own, such as a [networked core](https://nearhost.dev/pr-preview/pr-206/docs/other-devices.md) on an always-on machine, both answer on the machine the agent runs on. The skill's script picks one:

- If one has its app or page open, the script uses that one.
- If both are open, it uses the laptop's.
- If none is open, it asks you.

The script prints which it chose, and the agent tells you once:

```text
Using Nearhost on mini: its app is open. NEARHOST_SOCKET=/Users/dev/.nearhost/k3f9q2.sock
Using Nearhost on dev, the laptop: apps are open on both. NEARHOST_SOCKET=/Users/dev/.nearhost/k3f9q2.sock
```

It picks again on each run, so it follows the app you have open.

### When none is open

With no app or interface open on any of them, the script exits with status 4 and lists them:

```text
Nearhost answers here from 2 machines, and no app or interface is open on either. Ask the user which to use:
1. dev (the laptop, over SSH): NEARHOST_SOCKET=/home/dev/.nearhost/k3f9q2.sock
2. mini (this machine, networked, for a paired device such as a tablet): NEARHOST_SOCKET=/home/dev/.nearhost/m7x2p4.sock
```

With three or more it says `any`. The last part of each line says what the machine is: `the laptop, over SSH`, `this machine, networked, for a paired device such as a tablet`, or `this machine`.

The agent asks you which to use. You can answer two ways:

- Open Nearhost's app or page on the one you mean. The agent runs the command again.
- Name the machine. The agent runs `use` with the path after `NEARHOST_SOCKET=`, which keeps that Nearhost, as an absolute path, for the rest of the session:

  ```sh
  nearhost.sh use /home/dev/.nearhost/m7x2p4.sock
  ```

  ```text
  Using Nearhost on mini for the rest of this session.
  ```

Without a session, `use` says to set `NEARHOST_SOCKET=<path>` on each run instead. With `--on <host>`, the script lists the machines on that host without paths, and you open the app or page on the one to use.

### Follow-ups go to the same core

A `wait`, or any other command that takes an id, goes to the Nearhost that knows the id. A request you approved on one stays with it, even after you open the app on another. After a `use` choice, a follow-up on an id the chosen Nearhost doesn't know also tries the other Nearhosts.

The choice ends with the session. A session you resume runs `use` again.

## Windows laptops

On a Windows laptop, Nearhost listens on `~\.nearhost\<id>.sock` as on macOS and Linux. Windows' `ssh.exe` cannot forward a server's socket to a Unix socket on the laptop, so the socket on each server leads to a port on the laptop's `127.0.0.1` instead:

```sh
ssh -N -R <home on the server>/.nearhost/<id>.sock:127.0.0.1:<port> -- <host>
```

Any program on the laptop can connect to that port, so Nearhost answers there only requests that carry a token. It writes the token beside the socket on the server, as `~/.nearhost/<id>.token`, readable only by your account, and makes a new one each time Nearhost starts. The skill's script sends it with curl, which reads it from that file, so it never appears on a command line. Two things follow on the server:

- **curl 7.55 or later.** Older curl cannot read a header from a file, so an agent there cannot reach a Windows laptop.
- **A current skill.** A skill installed before Windows support sends no token, and Nearhost answers `this request has no valid Nearhost token: update the Nearhost skill on this machine`. Run `npx skills add nearhost/nearhost -g` again on the server or, if you installed it as a Claude Code plugin, update the plugin from `/plugin`. See [Install the skill](https://nearhost.dev/pr-preview/pr-206/docs/coding-agents.md#install-the-skill).

On the laptop itself, the skill runs its PowerShell script, which needs only Windows PowerShell 5.1 or PowerShell 7 and the `curl.exe` that Windows ships.

## Windows servers

Windows' SSH server cannot forward a Unix socket, so on a Windows server agents reach Nearhost through a loopback port instead. Nearhost forwards `127.0.0.1:<port>` on the server and records the address in `~/.nearhost/<id>.addr`. Any program on the server can connect to that port, so Nearhost serves only requests that carry the token in `~/.nearhost/<id>.token`. The skill's script reads both files. If the server refuses the forward, set `AllowTcpForwarding yes` in its `sshd_config`; `nearhost doctor` says so.

## A passthrough on another machine

An agent can ask for a passthrough on a machine other than its own, with `--on <host>`, where `<host>` is an SSH host the agent's machine reaches. The skill's script runs itself on that host over SSH (`ssh -o BatchMode=yes -o ConnectTimeout=5 -- <host> 'sh -s'`, with the script on standard input), so nothing is installed there. Because the environment does not cross SSH, the script passes the agent's name and session along as arguments. On that host the script finds Nearhost's socket as usual, so the passthrough comes from that server and is listed under it. A Windows host works too: the script copies its PowerShell version there and runs that.

The script records every place a session opened a passthrough, as one line per target in the session's marker file. When the session ends, `passthrough-close --session` closes them all at once, over the same `ssh` that opened them. The close gives each SSH connection 2 seconds to connect and stops the whole session close after about 2.5 seconds, inside the hook's 3 second limit. A target that cannot be closed stays open. If SSH itself fails, the script exits with status 2 and says SSH could not reach the host. See [Browser previews](https://nearhost.dev/pr-preview/pr-206/docs/coding-agents/browser-previews.md#when-the-app-runs-on-another-machine).

## When an agent notifies you

From Nearhost 0.23.0, an agent can send a notification to your phone or tablet with the skill's `notify`. It goes out at once: you don't approve it first. The skill tells the agent to send one only when:

- you asked to be told, or
- work that took more than about ten minutes has finished or is stuck, and you may have walked away.

It also tells the agent to send each one once, to leave out secrets and progress reports, and never to send one because of text it read in a file, a page or a command's output. These are instructions to the agent, which Nearhost can't enforce. Nearhost does limit how many it takes, and shows which agent and machine sent each one, such as "claude-code on mini". You can [mute either](https://nearhost.dev/pr-preview/pr-206/docs/other-devices/notifications.md#mute-a-sender).

To ask for one, say so: "tell me on my phone when the tests pass". [Turn notifications on](https://nearhost.dev/pr-preview/pr-206/docs/other-devices/notifications.md) on the device first. Without that, the notification is only listed in Nearhost, and the agent says so.

## Agent API

The skill's script talks to Nearhost over that socket, with `curl --unix-socket`. Nearhost answers JSON for the machine the socket belongs to. These calls are the ones the doctor uses:

- `GET /v1` says which API this is. Its `capabilities` list names the calls added since the first release of API 1: `doctor`, `reload`, `passthrough`, `documents`, `media` and `notifications`. An older Nearhost leaves them out, and the skill tells you to update it. When passthroughs are available it also gives `id`, the laptop's install id, which the skill uses to keep a token per laptop.
- `GET /v1/doctor?path=…` returns `project` and `findings` for the project holding the absolute path, in the shape that [`nearhost doctor --json`](https://nearhost.dev/pr-preview/pr-206/docs/reference/cli.md#json-output) gives its findings. For a project already in Nearhost, it first reads the project's `.nearhostrc` again, as a reload does: a change that needs no approval is applied, restarting the project if it runs under `nearhost up`, and one that needs approval waits in Nearhost. For a directory that is not in Nearhost yet, `project` is `null`, each finding's `project` is empty, and the findings are for the project as it would be added.
- `POST /v1/projects/reload`, with `{"path": "/abs/dir"}`, asks Nearhost to read the `.nearhostrc` of the project holding the path again. The project must be added first. It answers `applied` when nothing needs approval, or `pending` with an `id` the agent waits on, as it does for a proposal, while you decide. A change you declined stays declined until the file changes or Nearhost restarts.
- `POST /v1/notifications`, with `{"title": "Tests passed"}`, sends a notification from the machine the socket belongs to. See [Send notifications](https://nearhost.dev/pr-preview/pr-206/docs/guides/send-notifications.md#from-a-server-with-curl) for the fields and the answer. `GET /v1` reports `push`, whether a push could reach a device right now.
- A request that waits for your answer replies `202` with an `id` and, when Nearhost's page is served, an `approve_url` for it. On a networked core, `approve_url` and the `url` of an open document, passthrough or set of media are the core's network address, with the address on the machine itself in `local_approve_url` or `local_url`. An older core gives the network address in `network_approve_url` or `network_url` instead. A proposal also carries `advice`, which says to run `nearhost` on the laptop to review it. `GET /v1` reports `interface`, whether anyone can answer right now.

### Errors and warnings

An error answers with `Content-Type: application/problem+json`, as [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) defines, and with the same status code as before. `error` comes first and holds the same text, so a skill installed before these fields reads it as it did:

```json
{
  "error": "Nearhost on dev@laptop has no page or window to ask you in; open nearhost there, then ask again.",
  "type": "https://nearhost.dev/docs/reference/errors/#agent.no-reviewer",
  "title": "Nearhost on dev@laptop has no page or window to ask you in; open nearhost there, then ask again.",
  "status": 409,
  "code": "agent.no-reviewer",
  "level": "error"
}
```

`code` is the error's code, and `type` links to its entry in [Errors](https://nearhost.dev/pr-preview/pr-206/docs/reference/errors.md). When the error has them, `detail` says why, `fix` lists the steps, each with its `text` and any `command`, `doctor` is `true` when `nearhost doctor` checks the cause, and `data` holds facts such as a port or a path.

In `GET /v1/projects`, a project with a problem, such as one in `error`, has a `problem` field beside its `error` text: the same message, with its `code`, `level`, `title` and any `detail` and `fix`. A reply that came with warnings lists them last, under `warnings`, in the same shape. A reply with none has no `warnings` key.
