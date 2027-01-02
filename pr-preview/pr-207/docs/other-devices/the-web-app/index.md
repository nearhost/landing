# The web app

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-207/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install.md.

Use Nearhost's web app on the machine or on a paired tablet or phone to see your projects, preview them, answer agents' requests, add projects and servers, and see the documents, images, video and audio agents show you.

Every core serves Nearhost's web app, networked or not. On the machine that runs the core it is at `https://nearhost.localhost:6327`, or on the port `--web-port` gives. With [networked mode](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md) on, paired devices open it on the web port, such as `https://nearhost.lab.example.com:6327`.

On the machine itself, open the page address that `nearhost status` prints, or click it in `nearhost`. That sets the page's cookie. A browser without it sees "Open Nearhost's page from this machine first". On another device, [pair it](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md) first. Until then every screen says "Pair this device", with a Type the code button.

## Install it on a tablet or phone

The app installs like any web app, and then opens without the browser's bars. After pairing, choose Add to Home Screen or Install app from the browser's menu.

On an iPhone or iPad, pair in the browser first and add it to the Home Screen after. [Pairing](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md#on-an-iphone-or-ipad) has the steps, and how to pair an app you installed first.

## Finding your way

On a wide screen a sidebar lists the sections: Overview, Waiting for you, Notifications, Files and This machine. Below them, Machines lists this machine and each server, with a button to add a server. The foot says which name this device is paired as.

On a phone the sections are a bar at the bottom: Overview, Waiting, Alerts, Files and Machine. Alerts is the notifications.

The header names the machine and the connection's state: Live, Connecting…, `Can't reach <machine>` or Not paired. While it isn't live, buttons that change things are off, and a note says why and how old what you see is.

## The overview

The overview lists your projects by the machine they run on: this machine first, then each server that the core reaches over SSH. Each project shows its address, its state and its port or message.

- **Preview** opens the project in the app's frame.
- The open-in-browser button beside it opens the project's address in the browser.
- The start or stop button starts a stopped project, or stops a running one.

Above the projects, requests from agents and changes to projects that wait for you are listed, each with Review. The Waiting for you section lists the same, or "Nothing is waiting for you." What agents have shown you is under [Files](#files).

A server that isn't connected shows Connect, or Reconnect after it dropped or failed. Edit beside a server's name opens its settings. A server with no projects yet offers Add project on it.

Filter by name narrows the list as you type. Add project at the top opens the project form. With nothing served yet, the overview says "Nothing is served on" the machine, with Add project and Add a server.

## The preview frame

Preview shows the project's page in a frame inside the app. A bar above it has:

- the routes, when a project has more than one
- the frame's width: Fill, Tablet width or Phone width
- Reload, and Edit for the project's settings
- Open in browser

The address shows below, with the hint "Logins and file uploads work better in your browser."

A project that is starting shows its routes and its log until it runs, then the frame shows the page. A stopped project shows a Start button. On a networked core, a route the core hasn't put on the network yet says "Not on the network yet", or "Start it to open it here" for a stopped project.

Many apps tell browsers not to show them inside another page. On a networked core, Nearhost removes those headers when the app's own frame loads a project, so most projects show. Elsewhere, and for pages that still refuse, the frame says "didn't load in the frame", with "Some sites can't be shown inside another page, often on their login pages." It has Open in browser, and `Always open <name> in the browser`, which makes Preview open that project in the browser on this device from then on. Undo turns it back.

On a networked core, an alias outside your domain, such as `shop.example.com` when the domain is `lab.example.com`, is another site to the browser, which keeps the project's cookies from the frame. Preview doesn't try it in the frame: it shows the same message at once, with Open in browser.

## Approvals

A request that waits for you opens on its own screen. It says who asks, from which machine, and what for.

- **Adding a project:** an agent's proposal. Review and add opens the project form, filled in from the proposal. Decline tells the agent no, with an optional reason under "Reason to tell the agent, if you decline".
- **A passthrough:** `Open port <port>` or Decline. Where it's offered, `Always allow <agent> to open ports on <machine>` answers this one and the ones after it.
- **A document:** Show the document or Decline. On a networked core, Show opens the document in the reader. If the document hasn't arrived a few seconds later, the page says it is in Files, with a link there. Where it's offered, `Always allow <agent> to show documents on <machine>` does the same for documents, and opens this one too.
- **Images, video and audio:** Show the files, or Show the file for a single one, or Decline. The request lists the first four files, with a button for the rest. On a networked core, Show opens the page with the files. Where it's offered, `Always allow <agent> to show media on <machine>` shows these and the ones after them.
- **A change to a project:** what its `.nearhostrc` now asks for under "Needs your approval", and the routes before and after under "What it serves after the change". Approve the change, or Decline to keep serving what was approved before.

A request answered elsewhere, or one that expired, says "This request is no longer waiting".

## Add a project

Add project opens a form with:

- Machine, to pick this machine or a server, with a link to Add a server
- Folder, the project's folder on that machine
- Name
- Address: a name without a dot becomes a `.test` alias, shown in the app under your domain on a networked core. A name with dots is used as you type it.

Nearhost looks at the folder and fills in the routes, as [Add a project](https://nearhost.dev/pr-preview/pr-207/docs/getting-started/add-a-project.md) describes. Edit routes changes them. The button reads `Add <name>`.

The app never asks for a `sudo` password. On a networked core, names under your domain stay out of the hosts file, as [names](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/names.md#names-that-stay-out-of-the-hosts-file) explains, so they need no `sudo`. A project's `.test` alias still goes in the core machine's hosts file. If the file needs updating, the project still starts and serves its network name, with a warning, [`hosts.needs-update`](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#hosts.needs-update). Run `nearhost hosts update` in a terminal on that machine. That clears the warning without restarting the project, and the `.test` alias then works on that machine.

## Add a server

Add a server opens a form with Name, Host, User and Port. Hosts in the SSH config on the core's machine are listed too, and tapping one fills the fields. Nothing is installed on your device. The core's machine connects to the server over SSH. The server can run macOS, Linux or Windows 11. For a Windows server, type the project path as it is on that machine, such as `C:\Users\you\app`.

Under "Sign in with", choose a key on the core's machine or Password. The panel beside the form, "Connecting from" the machine, checks each step before the server is saved:

1. It reaches the server.
2. It shows the server's host key the first time. Choose Trust this key only if this is the server you expect.
3. It finds the machine's SSH key. If there is none, `Make a key on <machine>` makes one.
4. It signs in with that key.

If the server doesn't take the key yet, the panel asks for the account's password, or offers "Sign in with a password once to install it". The password goes to the core's machine, which uses it once to install its key on the server. Nearhost doesn't keep it. From then on the core signs in with the key. Password needs a direct connection, so it is off for a host reached through another host.

## Files

Files lists what agents have shown you, newest first. It was called Documents before Nearhost 0.24.0. Bookmarks, notifications and links with the old `/documents` addresses still open the right page.

Documents are listed by folder. Tap one to read it in the app. Open in browser opens it in the browser instead.

[Images, video and audio](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/media.md) that an agent showed together are one entry, with a row of small pictures. Tap it to see them on one page, and tap an image or a video there to see it large.

The Aa button in the document reader picks the document style:

- **Paper**, the default, restyles the document for reading.
- **Match app** restyles it in the app's colours, light or dark.
- **As written** shows it as the agent wrote it.

The style you pick is kept on this device for every document.

## Notifications

Notifications lists what Nearhost, your scripts and your agents have sent you, newest first. **Enable notifications** has them pushed to this device with the app closed. On an iPhone or iPad, add the app to the Home Screen first. See [Notifications](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/notifications.md). Needs Nearhost 0.23.0 or later.

## This machine and devices

This machine shows how the core serves: its status, its page address, and on a networked core the projects' domain and where its certificates come from. It also shows the core's version and the app's, and a [linked machine](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md) with when it last answered or what is wrong.

Paired devices lists the devices paired with a networked core. The device you hold is marked "this device" and has Unpair. Every other device has Revoke. [Pairing](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md#list-and-revoke-devices) covers what each does. A core that isn't networked says that no devices pair with it.

On this device holds settings kept on the device you're using:

- **Open projects in:** The app or Browser. Browser makes Preview open projects in the browser.
- **Document style:** Paper, Match app or As written.
- **Appearance:** System, Light or Dark. System follows the device's own setting.
- **Notifications:** Notification settings opens [what this device is notified about](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/notifications.md#what-nearhost-tells-you).

## On a networked core

A networked core opens nothing in a browser on its own machine, unless you set `open_locally`. See [links on the core's machine](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md#links-on-the-cores-machine). What it would have opened shows in the app instead.

The overview's Opened list holds each folder's newest document and each set of images, video and audio, up to five in all, with Open to see it in the app. It also holds every passthrough, with Open in browser. Dismiss removes a row from the list on this device. All files goes to Files when there are more.

When something is opened while the app is in front, a bar below the header says so, such as "Claude Code opened plan.md." or "Claude Code opened Homepage hero options, 6 files." It has Open, or Open in browser for a passthrough, and Not now. Not now hides the bar, and the row stays in the Opened list.

## Offline

The app keeps its own files on the device, so it opens even when it can't reach the core. A short drop keeps the screen you're on. After 10 seconds without an answer, or at once when the core hasn't answered since the app opened, every screen but Notifications shows "Can't reach" the machine instead. Notifications shows the ones kept on this device.

It lists what to check:

1. This device is on the same network as the machine, or Tailscale is connected.
2. The machine is switched on and awake.
3. The core is running: `nearhost status` on the machine says so.

Try again connects at once, and the screen says when the core last answered. The app goes back to where you were once it connects.

When the core serves a newer version of the app, a bar says "A new version of Nearhost is ready." with Reload and Not now.
