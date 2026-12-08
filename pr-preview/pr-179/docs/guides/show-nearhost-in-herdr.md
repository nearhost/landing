# Show Nearhost in Herdr

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-179/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-179/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-179/docs/getting-started/install.md.

Install Nearhost's panel for the Herdr desktop app, to see your servers, projects, documents and log beside your terminals, and answer agents' requests from there.

[Herdr](https://herdr.dev) is a desktop terminal app for working with coding agents. Nearhost comes with a panel for it: a sidebar that shows the Nearhost running on the same computer, in Herdr's own look, and keeps it up to date as things change.

![The Nearhost panel in Herdr, with a request waiting, the servers, the projects and the docked log](https://nearhost.dev/pr-preview/pr-179/docs/herdr-panel-dark.png.md)

## What it shows

- **Requests waiting for you.** When an agent asks Nearhost for a passthrough, a document or a new project, a card at the top says what it asks, and **Answer** opens [Nearhost's page](https://nearhost.dev/pr-preview/pr-179/docs/coding-agents/prompts-and-always-allow.md) to reply. Herdr also shows a notification and plays its attention sound.
- **The core.** The proxy's ports, the page's address, whether Nearhost manages the hosts file, and which version runs. When a newer release is out, clicking the version row runs `nearhost update` in a new tab.
- **Servers and projects.** Each with its state. Hover a row to connect or disconnect a server, or to start or stop a project, and click a project's address to open it. A project in trouble shows Nearhost's message under it.
- **Documents.** The [documents agents have opened](https://nearhost.dev/pr-preview/pr-179/docs/coding-agents/documents.md) through Nearhost, newest first.
- **The log.** Docked at the bottom like a terminal: the five newest events, with warnings and errors counted in its header. Click the header to open it to half the panel, where lines wrap and you can show only problems or only what agents did.

When Nearhost isn't running, the panel says so and offers to start it with `nearhost -d`, or to open the terminal interface in a tab.

## Install it

You need Herdr 0.1.19 or later on macOS or Linux, on the same computer as Nearhost. Then:

```sh
nearhost herdr install
```

```
Installed the Herdr panel 0.1.0 in /Users/you/.config/herdr-app/mods/nearhost.
Open it in Herdr from the command palette: Nearhost.
To keep it in a layout, see https://github.com/nearhost/herdr#show-it
```

Nearhost writes the panel into Herdr's mods folder, `~/.config/herdr-app/mods/nearhost`, or under `$HERDR_APP_HOME` when that is set, and Herdr loads it straight away. The panel comes inside Nearhost, so there is nothing to download. When `herdr-app` is on your `PATH`, Nearhost also runs Herdr's own check on the panel. If that check fails, it warns that Herdr may be older than the panel expects; updating Herdr fixes it.

## Show it

The panel doesn't add itself to your layout. Either:

- **Open it as a window.** Open Herdr's command palette (<kbd>⌘</kbd><kbd>⇧</kbd><kbd>P</kbd>, or <kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>P</kbd>) and run **Nearhost**. It floats over your terminals until you close it.
- **Keep it in a layout.** Add a column for it to one of your Herdr layouts. The panel's [README](https://github.com/nearhost/herdr#show-it) has the column to paste.

## Updates

The panel always matches the Nearhost it talks to. When [`nearhost update`](https://nearhost.dev/pr-preview/pr-179/docs/reference/cli.md#nearhost-update) brings a newer panel, Nearhost updates the installed one the next time it starts, including when the [service](https://nearhost.dev/pr-preview/pr-179/docs/guides/run-in-the-background.md) starts it at login. Its log says `Updated the Herdr panel to 0.2.0.` Nearhost never puts an older panel in place of a newer one.

`nearhost herdr status` says which version is installed and whether it is up to date.

## Your own changes

Nearhost records what it wrote, so it can tell its own panel from one you've changed:

- **You edited the panel's files.** `nearhost herdr install` refuses and names the files, and Nearhost doesn't update the panel when it starts. Its log says `The Herdr panel was changed by hand, so it wasn't updated.` Run `nearhost herdr install --force` to replace your changes.
- **You linked in a clone of [nearhost/herdr](https://github.com/nearhost/herdr)** to work on the panel. Nearhost leaves a linked folder alone, even with `--force`.
- **A `nearhost` mod that Nearhost didn't install** is replaced only with `--force`.

## Remove it

```sh
nearhost herdr uninstall
```

removes the panel from Herdr's mods folder. Like `install`, it leaves a linked clone alone and needs `--force` for files you've changed.

## Windows

The panel isn't supported on Windows yet: each `nearhost herdr` command there stops with `herdr.unsupported` and changes nothing.
