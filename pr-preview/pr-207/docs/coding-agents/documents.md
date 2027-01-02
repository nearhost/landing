# Documents from coding agents

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-207/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install.md.

Let a coding agent show a plan, spec or mockup it wrote in your laptop's browser, after you allow it in Nearhost.

For a step-by-step walk-through, see [Review Claude Code's plans in your browser](https://nearhost.dev/pr-preview/pr-207/docs/guides/review-claude-code-plans.md). To see pictures, videos or sounds with no page around them, see [Images, video and audio](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/media.md).

With the [`nearhost` skill installed](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents.md#install-the-skill), when an agent writes a plan, spec, report or HTML mockup for you to read, it can ask Nearhost to show it. Nearhost serves the document at an address on your laptop and opens it in your browser. This works for an agent on the laptop and for one on a server Nearhost is connected to, so you no longer need a second terminal to read a path on a server. Markdown is shown as a page; HTML is served as written. Agents offer this only for documents they wrote for you, never for code or config files. You can also ask directly with `/nearhost open <path>` in Claude Code, or `$nearhost open <path>` in Codex. Needs Nearhost 0.11.0 or later; an older one has no document support, and the agent tells you to update it.

1. The agent asks, and Nearhost opens a prompt over the interface, or, with no interface open, waits for your answer on its page, at a link the agent prints: `Claude Code on mini wants to show plans/2026-10-28-x.md`, with a line saying which folder Nearhost will serve.
2. Answer the prompt. See [Prompts and Always allow](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/prompts-and-always-allow.md#the-prompt) for the keys, and [Always allow](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/prompts-and-always-allow.md#always-allow) to stop being asked. If you refuse, the agent does not offer that folder again in the session and only gives you the path.
3. Once you allow it, your browser opens the document and the agent gives you the address. It looks like `https://nearhost.localhost:<web port>/d/<random>/plans/2026-10-28-x.md`, where `<web port>` is Nearhost's web port, and `<random>` is a long random string that other pages cannot guess.

If the background Nearhost cannot open a browser, as when it runs outside your desktop session, the agent still gives you the address; open it yourself. `nearhost doctor` shows `core: browser` when the core cannot open links.

With Always allow, the document opens in your browser at once, and Nearhost shows `Claude Code on mini opened plans/2026-10-28-x.md` in the status line. That holds for folders you have approved; a document in another folder prompts first. A server may open 5 documents a minute without a prompt, and past that you are asked. Sets of images, video and audio count towards the 5. The same document opened again by the same agent within 5 seconds opens no second tab.

## On a networked core

A [networked core](https://nearhost.dev/pr-preview/pr-207/docs/other-devices.md) opens nothing in a browser on its own machine. What it would open shows in the web app's Opened list on a paired device, and in the app's Files. Asking Nearhost to open one on that machine is refused with `documents.open-in-app`: `Nearhost on <machine> doesn't open a browser.` The message also gives the page's address to open on a paired device. The agent gives you the document's address on the network, which opens on a paired device. See [Files in the web app](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/the-web-app.md#files), and [Links on the core's machine](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md#links-on-the-cores-machine) to open links on the machine too.

## What is served

Nearhost serves the document's git repository, so its images, stylesheets and linked documents work. A document that is not in a repository serves its own folder. A repository at your home folder, or above it, is never served whole: Nearhost serves the document's own folder instead. A document directly in your home folder, or in `/`, is refused with `save the document in a project or a folder of its own`. Nearhost never serves dotfiles or the contents of dot folders inside that folder, and never follows a link out of it.

On a Windows laptop, a document at the top of a drive, such as `D:\plan.md`, serves the whole drive, and the prompt says so: `Nearhost will serve everything on drive D:, except dotfiles.` It refuses to do this on the drive that holds Windows. A document on a network share works when the agent gives its path through a mapped drive, such as `Z:\plans\x.md`. If the document is in a git repository on the share, and you have told git to trust it (`safe.directory`), Nearhost refuses it for now: copy the document to a folder on the laptop's own disk. The prompt then shows where the folder is on the share, as that is what you approve, and says `the share \\server\share` when it would serve all of it. A path that starts with `\\server\share` itself is refused.

A folder inside a hidden folder, one whose path has a part starting with `.`, such as `~/.claude`, serves only Markdown, HTML and web assets such as scripts, stylesheets and images. Any other file there, such as a key or a credentials file, shows as missing, judged by the name of the file a link leads to. The prompt says when the folder is in a hidden folder. Nearhost serves only the folder you approved, and goes by where that folder really is. If its path later leads somewhere else, such as a folder swapped for a link, it serves nothing. Pointing a mapped drive letter at another folder changes nothing either.

A second document in the same folder reuses the address without a prompt for the agent you approved, and prompts any other.

Nearhost keeps no copies. Each time the page loads, it reads the file again, from the laptop or over the server's SSH connection, so reloading shows the current file. A file that has moved or gone shows as missing, never as an old version. A server that is not connected shows a page saying so; select it in Nearhost and press `c`.

## Documents cannot reach your other pages

Every file Nearhost serves from a document's folder is sandboxed by the browser. Its scripts run, but they cannot read Nearhost's page, your projects' cookies or storage, or other documents. Rendered markdown runs no scripts at all. Pages also send no referrer, so the address does not leak to sites a document links to.

A page's script can load the folder's scripts, stylesheets, fonts, images, audio, video and WebAssembly, but cannot read its other files, such as `config/secrets.json`. It can still read the files it may load, such as the folder's scripts, stylesheets, fonts and images, since modules and styles need that to load. So an HTML report that fetches its own JSON data does not work; put the data in the page or in a script.

## When a served folder goes away

The `files` row at the bottom of the sidebar counts the folders being served and the [sets of images, video and audio](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/media.md). It shows `● 2` for two, and a dim `none` otherwise. Before Nearhost 0.24.0 the row was `documents`. Select it to list them all, across all your servers, newest first on each. A folder's row names the folder, then, on a dim line, the server it came from, which agent asked and how long ago. Press `tab` to move into the rows: `↑` and `↓` choose, `enter` or `o` opens the document in your browser, `x` stops serving it after you confirm, and `esc` goes back. There is no key to copy the address, because a plain address may not open in a browser that lacks Nearhost's page key. A server's panel shows a line such as `open  1 passthrough, 2 documents, 1 collection` instead of a list.

A folder stays served until:

- the background Nearhost stops or restarts, as nothing is saved across restarts (`nearhost update` restarts it). Quitting the interface alone does not clear them;
- you press `x` on it in the `files` panel and confirm;
- you remove the server from Nearhost, or rename it.

Disconnecting a server does not remove its folders. Their pages say the server is not connected until it reconnects. The agent's session ending does not remove them either, so you can read yesterday's plan again while Nearhost runs. [Nearhost's page](https://nearhost.dev/pr-preview/pr-207/docs/guides/run-in-the-background.md#nearhosts-page) also lists the folders, with links to each document, under Files. It lists them only in a browser that has opened a link an agent gave you, or opened the page from Nearhost's interface or from the address `nearhost status` prints at a terminal: each sets the cookie that the list needs. Elsewhere the page shows no list. Nearhost sets and reads that cookie at `nearhost.localhost` only, so a dev server or container you browse at `localhost` does not receive it. See [TLS and the proxy](https://nearhost.dev/pr-preview/pr-207/docs/concepts/tls-and-the-proxy.md).

If Nearhost has no web port, there is no page to serve from, and Nearhost tells the agent so. With `--web-port 0` the message is `Nearhost's page isn't served: --web-port is 0`. When the port was taken, it is `Nearhost's page isn't served: port 6327 wasn't available when Nearhost started`, with the port you asked for.
