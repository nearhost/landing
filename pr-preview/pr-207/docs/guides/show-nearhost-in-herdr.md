# Show Nearhost in Herdr

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-207/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install.md.

Install Nearhost's panel for the Herdr desktop app, to see your servers, projects, files and log beside your terminals, and answer agents' requests from there.

[Herdr](https://herdr.dev) is a desktop terminal app for working with coding agents. Nearhost comes with a panel for it: a sidebar that shows the Nearhost running on the same computer, in Herdr's own look, and keeps it up to date as things change.

![The Nearhost panel in Herdr, with a request waiting, the servers, the projects, the files agents have shown and the docked log](https://nearhost.dev/pr-preview/pr-207/docs/herdr-panel-dark.png.md)

## What it shows

- **Requests waiting for you.** When an agent asks Nearhost for a passthrough, to show a document or media, or for a new project, a card at the top says what it asks, and **Answer** opens [Nearhost's page](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/prompts-and-always-allow.md) to reply. Herdr also shows a notification and plays its attention sound.
- **The core.** The proxy's ports, the page's address, whether Nearhost manages the hosts file, and which version runs. When a newer release is out, clicking the version row runs `nearhost update` in a new tab.
- **Servers and projects.** Each with its state. Hover a row to connect or disconnect a server, or to start or stop a project, and click a project's address to open it. A project in trouble shows Nearhost's message under it.
- **Files.** What agents have shown you through Nearhost, newest first: folders of [documents](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/documents.md), and sets of [images, video and audio](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/media.md) with how many files each has. Click a row to open it in your browser. Before Nearhost 0.24.0 this was Documents.
- **The log.** Docked at the bottom like a terminal: the five newest events, with warnings and errors counted in its header. Click the header to open it to half the panel, where lines wrap and you can show only problems or only what agents did.

When Nearhost isn't running, the panel says so and offers to start it with `nearhost -d`, or to open the terminal interface in a tab.

## Install it

You need Herdr 0.1.19 or later on macOS or Linux, on the same computer as Nearhost. On Windows 11 you need Herdr 0.1.21 or later and Nearhost 0.21.0 or later. Then:

```sh
nearhost herdr install
```

```
Installed the Herdr panel 0.1.0 in /Users/you/.config/herdr-app/mods/nearhost.
Open it in Herdr from the command palette: Nearhost.
To keep it in a layout, see https://github.com/nearhost/herdr#show-it
```

Nearhost writes the panel into Herdr's mods folder, `~/.config/herdr-app/mods/nearhost` (`%USERPROFILE%\.config\herdr-app\mods\nearhost` on Windows), or under `$HERDR_APP_HOME` when that is set, and Herdr loads it straight away. The panel comes inside Nearhost, so there is nothing to download. When `herdr-app` is on your `PATH`, Nearhost also runs Herdr's own check on the panel. If that check fails, it warns that Herdr may be older than the panel expects; updating Herdr fixes it.

Install also records where the `nearhost` program lives, and so does every start of Nearhost while the panel is installed (except when Nearhost runs from a temporary copy, such as one npx fetched), so the panel's **Start Nearhost** button can start Nearhost even when Herdr's `PATH` doesn't include it.

## Show it

The panel doesn't add itself to your layout. Either:

- **Open it as a window.** Open Herdr's command palette (<kbd>⌘</kbd><kbd>⇧</kbd><kbd>P</kbd>, or <kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>P</kbd>) and run **Nearhost**. It floats over your terminals until you close it.
- **Keep it in a layout.** Add a column for it to one of your Herdr layouts. The panel's [README](https://github.com/nearhost/herdr#show-it) has the column to paste.

## When Nearhost runs on another machine

The panel can show a Nearhost core on a different machine, such as a server you reach over your network. That machine needs Nearhost 0.19 or later. An older core gives "Nearhost on _leto_ needs version 0.19 or later." The other machine's name replaces _leto_.

1. On the other machine, [turn on networked mode](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md).
2. Run `nearhost pair` there. It prints a link.
3. In the panel, open the **⋯** menu and choose **Connect to another machine…**. When Nearhost isn't running on this computer, the same form sits under "Nearhost isn't running". Paste the link and the code fills in. Keep the suggested name, "Herdr on" followed by this computer's short host name, or change it, then press **Pair**.

The panel is a [paired device](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md#pair-the-herdr-panel) on that machine, and `nearhost devices` there lists it by that name.

With a local core and a paired one, the header shows **This Mac** (**This computer** on Linux and Windows) and the other machine's name. The panel remembers your choice. If the core you chose doesn't answer, the panel uses the other.

Opening a project, the page or something in Files from the other machine's view signs your browser in to Nearhost on that machine as the same device, with a one-time link. You don't pair twice.

### Certificates

The panel trusts what your system trusts. A core with `certificates: ca`, the default, makes its own certificates, so this computer has to trust its CA first. Until then the panel says "This Mac doesn't trust Nearhost's certificate yet." ("This computer" on Linux and Windows) and links to [how to trust it](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/certificates.md).

### Removed or forgotten

If someone revokes the panel on the other machine, the panel says "This Mac was removed from Nearhost on _leto_." ("This computer" on Linux and Windows) and offers **Pair again**.

To leave on purpose, choose **Forget leto** (with the other machine's name) in the **⋯** menu. The menu offers it while that machine's view is shown. It removes the device on that core and the saved files here, and the panel switches to this computer's core. When the core can't be reached, the panel tells you to run `nearhost devices revoke "<name>"` on it.

## Updates

The panel always matches the Nearhost it talks to. When [`nearhost update`](https://nearhost.dev/pr-preview/pr-207/docs/reference/cli.md#nearhost-update) brings a newer panel, Nearhost updates the installed one the next time it starts, including when the [service](https://nearhost.dev/pr-preview/pr-207/docs/guides/run-in-the-background.md) starts it at login. Its log says `Updated the Herdr panel to 0.2.0.` Nearhost never puts an older panel in place of a newer one.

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

removes the panel from Herdr's mods folder, along with the path Nearhost recorded for it. Like `install`, it leaves a linked clone alone and needs `--force` for files you've changed.

## Windows

The panel runs on Windows 11 with Herdr 0.1.21 or later and Nearhost 0.21.0 or later. It talks to Nearhost through `curl.exe`, which Windows ships, so there is nothing more to install.

Herdr on Windows may not have `nearhost` on its `PATH`, as when you installed it with npm under fnm. To cover that, `nearhost herdr install` and each start of Nearhost write the program's path to `data\nearhost\nearhost-path` in Herdr's folder (`%USERPROFILE%\.config\herdr-app`, or `HERDR_APP_HOME` when that is an absolute path). The panel's **Start Nearhost** button reads it. If the program it names is gone, the panel runs `nearhost` from `PATH` instead. It does the same when nothing is recorded: Nearhost doesn't record a temporary copy, or pnpm's `nearhost.cmd`, which Herdr may not be able to start.

The panel's saved token and the remote address of a paired core sit in that folder too. The files inherit the access list of your user folder, which allows you, administrators and SYSTEM, in place of Unix file modes.
