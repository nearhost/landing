# When agents cannot reach Nearhost

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-194/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-194/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-194/docs/getting-started/install.md.

Fix an sshd that refuses Nearhost's socket forward, or an agent sandbox that blocks the socket.

Three things can stop an agent reaching Nearhost: the server's sshd, the agent's own sandbox, or Nearhost having nowhere to ask you.

**The server refuses the forward.** Its sshd has `AllowStreamLocalForwarding no`. The server's panel shows `agents unavailable` with sshd's message, and so does `nearhost doctor`. Set `AllowStreamLocalForwarding yes` in the server's `sshd_config`, reload sshd and press `r` on the server to reconnect. A Windows server forwards a loopback port, not a socket, so there the setting is `AllowTcpForwarding yes`. Projects serve either way, and `r` on Home leaves such a server connected.

**The agent's sandbox blocks the socket.** Agents that run commands in a sandbox block Unix sockets by default, so the skill's script cannot reach `~/.nearhost`. Allow only what Nearhost needs.

- **Approve the one command.** Claude Code and Codex ask before they run a command the sandbox blocks outside it. Approving that for the skill's script opens nothing else, so it is the narrowest choice.
- **Claude Code on macOS** can allow the one socket by its full path, which `ls ~/.nearhost` shows, in `~/.claude/settings.json` where the agent runs:

  ```json
  { "sandbox": { "network": { "allowUnixSockets": ["/Users/dev/.nearhost/k3f9q2.sock"] } } }
  ```

Two settings also work, but they open far more than Nearhost needs:

- **Claude Code on Linux** cannot allow one socket, only every one, with `"allowAllUnixSockets": true`.
- **Codex's** `network_access = true` under `[sandbox_workspace_write]` gives its sandbox the network and every socket.

Every socket includes ones like Docker's `/var/run/docker.sock`, and a command that reaches Docker's socket can take over the machine. Use these settings only if that is acceptable where the agent runs; otherwise approve the command when the agent asks.

## Nearhost answers from more than one machine

The script exits with status 4 and lists the machines, as in [Which Nearhost an agent uses](https://nearhost.dev/pr-preview/pr-194/docs/coding-agents/how-it-works.md#which-nearhost-an-agent-uses):

```text
Nearhost answers here from 2 machines, and no app or interface is open on either. Ask the user which to use:
```

Open Nearhost's app or page on the machine to use, then ask again. Or name it, and the agent runs `use <socket>` with the path after `NEARHOST_SOCKET=`.

## Nothing answers on a path

If you set `NEARHOST_SOCKET` and the script says `Nothing answers on NEARHOST_SOCKET (<path>). Unset it to look in ~/.nearhost.`, that socket is gone. Unset it and run the command again. After `use`, `Nothing answers on <path>: run the command again to see the choices.` means the chosen Nearhost stopped. Run the command again, and pick again.

## Nearhost has no page or window to ask you in

The agent reports that the request was refused, with:

```text
Nearhost on dev@laptop has no page or window to ask you in; open nearhost there, then ask again.
```

In the skill's script this is exit status 3, and the agent tells you to open `nearhost` on the laptop. Nearhost sends this when it has no way to ask you: no interface is open, and Nearhost's page is off because it runs with `--web-port 0`, or because the page's port was taken. Open `nearhost` and ask again, or run Nearhost with a page. `nearhost doctor` warns when the port is taken, and `nearhost status` prints the page's address. See [Answer from the page](https://nearhost.dev/pr-preview/pr-194/docs/coding-agents/prompts-and-always-allow.md#answer-from-the-page).
