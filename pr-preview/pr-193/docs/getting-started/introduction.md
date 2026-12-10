# Introduction

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-193/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-193/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-193/docs/getting-started/install.md.

What Nearhost does, who it is for, and how to get a remote project open in your browser.

Nearhost opens your dev servers at trusted `https://name.test` addresses, whether they run on this machine or on another one you reach over SSH. For a remote server it uses the SSH access you already have and installs nothing there.

## Who it is for

You run dev servers on your laptop, or somewhere else: a desktop under the desk, a home server, a VPS. Over there the app listens on `localhost`, and your browser is over here.

Without Nearhost you need an `ssh -L` flag per port, you click through a certificate warning, and hot reload fails to connect. With it, each project has a name and a certificate your browser trusts, and its forwards reconnect on their own.

## What you get

- **One address per project.** `https://myapp.test` today, tomorrow and after a reboot.
- **Real HTTPS.** Secure cookies, OAuth callbacks and service workers behave as they do in production.
- **Hot reload and WebSockets.** They travel through the same SSH connection.
- **Nothing installed on the server.** No daemon, no open ports, and nothing written to your project unless you run `nearhost export`. Nearhost only keeps a socket in `~/.nearhost` there, so a coding agent on the server can reach it. Nearhost needs only that `ssh <host>` works without a prompt.
- **Any stack.** Nearhost routes ports, which it finds in `.env`. [Presets](https://nearhost.dev/pr-preview/pr-193/docs/concepts/presets-and-registries.md) add Compose files, Vite and Laravel Sail. You can set routes by hand for anything else.

## Quick start

Install the binary:

```sh
curl -fsSL https://nearhost.dev/install.sh | sh
```

Start it. The first time, it offers to trust its local certificate authority so your browser accepts its certificates:

```sh
nearhost
```

Then press `s` to add a server, `n` to add a project on it or on this machine, and `o` to open it. Nearhost starts each project as soon as it is added, and every enabled project each time it opens. `q` quits. If this window started Nearhost, it asks whether to stop it or leave it running in the background. See [First run](https://nearhost.dev/pr-preview/pr-193/docs/getting-started/first-run.md#quitting).

From the command line, `nearhost add` does the same, and offers to add `mini` if it is not a server yet:

```sh
nearhost add --server mini ~/code/myapp
nearhost up myapp
```

`nearhost doctor` checks your setup at any time.

## Where to go next

- [Install](https://nearhost.dev/pr-preview/pr-193/docs/getting-started/install.md) covers the installers, Homebrew, npm, and Linux and Windows setup.
- [Add a server](https://nearhost.dev/pr-preview/pr-193/docs/getting-started/add-a-server.md) and [Add a project](https://nearhost.dev/pr-preview/pr-193/docs/getting-started/add-a-project.md) walk through each screen.
- [Presets and registries](https://nearhost.dev/pr-preview/pr-193/docs/concepts/presets-and-registries.md) explains how Nearhost learns a framework's ports.
- [Dev servers and hot reload](https://nearhost.dev/pr-preview/pr-193/docs/concepts/dev-servers-and-hot-reload.md) explains how assets and live reload reach your browser.
- [SSO callback fails on a remote dev server](https://nearhost.dev/pr-preview/pr-193/docs/guides/sso-callback-on-a-remote-dev-server.md) fixes sign-in that breaks on a remote dev server. [HTTPS on a local dev domain](https://nearhost.dev/pr-preview/pr-193/docs/guides/https-on-a-local-dev-domain.md) and [ngrok loads the page, but assets point at localhost](https://nearhost.dev/pr-preview/pr-193/docs/guides/ngrok-assets-on-localhost.md) cover the HTTPS name and the asset URLs.

## When to use something else

Nearhost serves your own browser on your own machine. To show a page to a client or a teammate, use a public tunnel service. To reach a database or another non-HTTP port, a plain `ssh -L` forward is still the right tool.
