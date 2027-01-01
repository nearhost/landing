# Images, video and audio from coding agents

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-206/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-206/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-206/docs/getting-started/install.md.

Ask a coding agent to show you the images, videos and sounds it made, together on one page on your laptop, tablet or phone, after you allow it in Nearhost.

See what an agent made without opening files one by one: mockups, screenshots, a screen recording, a voice-over. The agent hands Nearhost a set of files, and you get them together on one page, in the order it chose, with its captions. It doesn't write a web page around them. This works for an agent on your laptop and for one on a server Nearhost is connected to. On a [networked core](https://nearhost.dev/pr-preview/pr-206/docs/other-devices.md) you can look at them on a tablet or phone.

Needs Nearhost 0.24.0 or later, and the [`nearhost` skill](https://nearhost.dev/pr-preview/pr-206/docs/coding-agents.md#install-the-skill) from the same release or later. To update a skill you installed with the skills CLI, run `npx skills add nearhost/nearhost -g` again where the agent runs. If you installed the Claude Code plugin, run these there, then restart the session:

```sh
claude plugin marketplace update nearhost
claude plugin update nearhost@nearhost
```

## Ask for it

Ask in your own words, such as "show me the three hero options" or "record the animation and show it to me". In Claude Code you can also name the files with `/nearhost show <file>...`. In Codex it is `$nearhost show <file>...`.

An agent may offer this itself when it has made something you need to look at. The skill tells it not to show a project's own assets that you didn't ask to see. For a plan, report or HTML mockup, the agent shows a [document](https://nearhost.dev/pr-preview/pr-206/docs/coding-agents/documents.md) instead.

## Answer the prompt

Nearhost asks you first. In the interface, the prompt looks like this:

```text
Show 6 files?

Claude Code on mini wants to show Homepage hero options.

In /Users/you/code/myapp/art
  hero-linen.jpg · Linen, morning light
  hero-slate.jpg · Slate
  hero-clay.jpg · Clay
  hero-night.jpg · Night
  and 2 more

Nearhost will serve these 6 files and nothing else in the folder.
Always allow lets Claude Code on mini show any image, video or audio
file it can read there, without asking.

y yes · n no · A always allow · m all files
```

Press `m` to list every file. Files from several folders are listed with their whole paths. See [Prompts and Always allow](https://nearhost.dev/pr-preview/pr-206/docs/coding-agents/prompts-and-always-allow.md#the-prompt) for the other keys.

On [Nearhost's page](https://nearhost.dev/pr-preview/pr-206/docs/guides/run-in-the-background.md#nearhosts-page) and in the web app, the buttons are **Show the files**, **Decline** and, where it's offered, **Always allow Claude Code to show media on mini**.

Saying yes serves the files in the list and nothing else. The rest of their folder stays private, even to someone who guesses a name. Nearhost ties each file to the path you approved: if that path later leads to another file through a link, the file shows as missing.

If you say no, the agent gives you the paths and doesn't ask again unless you tell it to.

## Look at them

After a yes, the page opens in your browser and the agent gives you its link, such as `https://nearhost.localhost:6327/d/<random>/`. A networked core [opens nothing on its own machine](https://nearhost.dev/pr-preview/pr-206/docs/other-devices/turn-it-on.md#links-on-the-cores-machine), so there you open the files in the web app on a paired device.

On a wide screen the files are tiles in rows. On a phone they are one column. Audio plays in its tile. Tap an image or a video to see it large:

- Swipe to the next file, or use the arrow buttons or `←` and `→`. `esc` goes back to the page. While the player of a video or sound has the keyboard, `←` and `→` move within it.
- Pinch or double-tap an image to zoom. On a keyboard, `+` and `-` zoom, and `0` fits the image again.
- A video never starts by itself.
- Share passes the file to your device's share sheet. The button shows only where the browser can share that kind of file, and it takes files up to 200 MB.
- Open in browser opens the file in a tab of its own.

To find them again, go to **Files** in the [web app](https://nearhost.dev/pr-preview/pr-206/docs/other-devices/the-web-app.md#files), or select the `files` row at the foot of the sidebar in the interface.

Nearhost keeps no copies. It reads each file from the machine Nearhost runs on, or over the server's SSH connection, when your browser asks for it.

## Always allow

With Always allow, later sets from that agent on that machine show without a prompt. It covers any image, video or audio file the agent lists there, in any folder. Always allow for [documents](https://nearhost.dev/pr-preview/pr-206/docs/coding-agents/prompts-and-always-allow.md#always-allow) goes folder by folder and is a separate approval: neither one gives the other.

Only Claude Code is offered it. Codex and other agents appear as `An agent`, and Nearhost asks you each time.

Each machine has a limit of 5 a minute without a prompt, for all its agents together, with documents and media both counted. After that, Nearhost asks.

## See a new version

Ask the agent to show the files again after it changes them. When the same agent shows the same set from the same machine, Nearhost keeps the link, brings the page up to date and doesn't ask you again while it still serves the set, within [the machine's limit of 5 a minute](#always-allow). The agent can change the title, the captions and the order. Adding or leaving out a file makes a new set, with a new link, and Nearhost asks unless you chose Always allow.

An agent that appears as `An agent` gets a prompt and a new link each time.

## File types

| Kind  | Extensions                                                                |
| ----- | ------------------------------------------------------------------------- |
| Image | `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.avif`, `.svg`, `.ico`, `.bmp` |
| Video | `.mp4`, `.m4v`, `.mov`, `.webm`, `.ogv`                                   |
| Audio | `.mp3`, `.wav`, `.ogg`, `.oga`, `.opus`, `.m4a`, `.aac`, `.flac`, `.weba` |

Ask for video as MP4 (H.264), which plays on every device. Your browser decides whether the other types play. Nearhost converts nothing.

One request shows at most 50 files.

## When a file doesn't show

A file that can't be shown says why in its place on the page, and the others still show.

| What it says                                                                                                    | What to do                                                                                      |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `This file isn't there any more`                                                                                | It was moved or deleted, or its path now leads to another file. Ask the agent to show it again. |
| `This device can't play this video`, `This device can't play this sound` or `This device can't show this image` | Ask the agent for an MP4, an MP3 or a PNG instead.                                              |
| `mini isn't connected`                                                                                          | Connect the server: press `c` on it in the interface, or Connect or Reconnect in the web app.   |
| `Nearhost couldn't read this file`                                                                              | Press **Try again**. The file may still be being written, or the connection dropped.            |
| `These files aren't served any more`, or `404 page not found` from the agent's link                             | The set was removed, or Nearhost restarted. Ask the agent to show the files again.              |

Nearhost checks the files before it asks you. If one of them can't be shown, it refuses the whole set, and the agent tells you why:

| What the agent reports                                          | Why                                                                                                                                                              |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isn't an image, video or audio file Nearhost shows`            | The extension isn't in the table above. The message names the common types, and all those in the table work. Nearhost also checks the file that a link leads to. |
| `is a dotfile, which Nearhost doesn't show`                     | The file's name starts with a dot. A file with a plain name in a hidden folder is fine.                                                                          |
| `is not a file here, or can't be read`                          | The path is wrong, or the file is gone.                                                                                                                          |
| `network paths (\\server\share) aren't supported yet`           | The path starts with a server's name. On a Windows laptop, ask the agent to use the share's mapped drive, such as `Z:\art\hero.png`.                             |
| `is in use by another program`                                  | On Windows, another program has locked the file. Close it there.                                                                                                 |
| `Nearhost can't confirm where hero.png is. Give its real path.` | Nearhost can't tell where that path leads. Ask the agent for the file's own path.                                                                                |
| `a request can show at most 50 files`                           | Ask for the files in more than one set.                                                                                                                          |

If the agent says that Nearhost `doesn't support media yet`, run [`nearhost update`](https://nearhost.dev/pr-preview/pr-206/docs/reference/cli.md#nearhost-update).

## Stop showing them

In the interface, select the `files` row, press `tab`, choose the set and press `x`. Nearhost asks you to confirm, then stops serving it. Your files stay where they are. The web app has no button for this. Nearhost also stops when you remove or rename the server, and when the background Nearhost stops or restarts. Disconnecting a server doesn't end anything: its files show again once it reconnects.
