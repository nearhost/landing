# Claude Code shows a localhost URL you can't open

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-166/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-166/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-166/docs/getting-started/install.md.

Why the localhost address Claude Code prints shows nothing on your laptop when it runs on a server over SSH, and how to open that port with ssh -L or with Nearhost.

> **Note:** Needs Nearhost 0.10.0 or later. Run `nearhost update` to get it. See [CLI](https://nearhost.dev/pr-preview/pr-166/docs/reference/cli.md#nearhost-update).
>
> This is for Claude Code on a machine you reach with `ssh`. A session hosted in someone else's cloud, which you cannot SSH into, needs that service's own preview feature.

Claude Code runs on a server, a VM or a second machine you reach over SSH. It starts a dev server and says the app is at `http://localhost:5173`, or another port. On your laptop that address shows nothing, or someone else's app, because it is the server's localhost, not yours.

## Why it happens

The dev server listens on the server's loopback address, `127.0.0.1`, which only programs on the server can reach. When you type `localhost` in your browser, that means your own machine. Nothing connects the two, so the browser asks your laptop for a port where nothing listens, or where an unrelated app does.

Listening on `0.0.0.0` instead would expose the dev server to the network. That is why most frameworks default to localhost, and why changing it is rarely the right fix.

## Fixing it with plain SSH

Forward the port from your laptop to the server's loopback:

```sh
ssh -L 5173:localhost:5173 myserver
```

Then open `http://localhost:5173` on your laptop. Use the port Claude Code printed in place of 5173.

- **Ports you use often** can be listed as `LocalForward` lines under the server's `Host` entry in `~/.ssh/config`, so one `ssh myserver` sets them all up.
- **The forward ends when `ssh` exits.** Each new port needs a new forward.

See [Forward several ports over SSH without retyping -L](https://nearhost.dev/pr-preview/pr-166/docs/guides/forward-ports-over-ssh.md) for more. If a framework then refuses the name, or hot reload breaks, see [Vite hot reload fails over SSH port forwarding](https://nearhost.dev/pr-preview/pr-166/docs/guides/vite-hot-reload-over-ssh.md).

## How Nearhost handles it

New to Nearhost? [Install it](https://nearhost.dev/pr-preview/pr-166/docs/getting-started/install.md) and [add a server](https://nearhost.dev/pr-preview/pr-166/docs/getting-started/add-a-server.md) first.

With the `nearhost` skill installed on the server, Claude Code asks Nearhost to forward that one port instead of handing you a `localhost` address you cannot open:

```sh
npx skills add nearhost/nearhost -g
```

See [Install the skill](https://nearhost.dev/pr-preview/pr-166/docs/coding-agents.md#install-the-skill) for choosing agents. Nearhost then asks you:

```text
Claude Code on mini wants to open port <port> on this laptop (browser preview).
```

Press `y`, and the page opens in your browser at a localhost address on your laptop. The forward closes when the session ends. Choose Always allow to skip the question next time; see [Prompts and Always allow](https://nearhost.dev/pr-preview/pr-166/docs/coding-agents/prompts-and-always-allow.md).

The same works for Codex and other agents that read skills. For the step-by-step version, see [Open a coding agent's localhost preview in your browser](https://nearhost.dev/pr-preview/pr-166/docs/guides/agent-browser-previews.md). For the reference, see [Browser previews from a server](https://nearhost.dev/pr-preview/pr-166/docs/coding-agents/browser-previews.md).
