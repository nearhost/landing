# Nearhost changelog

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-205/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-205/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-205/docs/getting-started/install.md.

## 0.23.0 (31 December 2026)

Nearhost can now send you notifications. Coding agents, scripts and Nearhost itself can tell you when something needs you, and the web app delivers them as push notifications to your phone or tablet.

### New

- Push notifications in the web app. On a paired phone or tablet you can turn them on, read the list and open links. They also show as banners while the app is open.
- Each device chooses what it hears about. You can mute a machine or one app on it, and send yourself a test.
- `nearhost notify` sends a notification from scripts, cron jobs and systemd units, for example `nearhost notify "Disk nearly full" --priority high --key disk`. Text piped in becomes the body. It stays quiet when it succeeds in a script, and `--require-push` makes it an error when no device got the notification.
- It works from machines on the other end of SSH too. It tries each Nearhost it can reach until one takes the notification.
- Senders on the network can post over HTTPS with a token, including in ntfy's format. Manage tokens with `nearhost notify token add`, `list` and `remove`.
- Coding agents can notify you through the skill, under their own name. They are told to do so only when you asked to be told, or when long work has finished or is stuck. They never use it for progress updates.
- Nearhost tells you about things that need you:
  - an agent or a changed `.nearhostrc` waits for your answer
  - an agent opened a port or showed a document
  - a project was added outside Nearhost
  - a project fails, or a server is unreachable for 2 minutes, and again when it recovers
  - a device pairs

  Each device can turn any of these off.

- Press `N` in the terminal interface to see your notifications. Press `enter` to open a link, `space` to read one in full and `r` to mark all as read. Home shows how many are unread, and high-priority ones also appear as a terminal notification.
- `nearhost doctor` checks push notifications. It shows when each device last confirmed its subscription and when a push was last accepted, and it warns if something has failed since.

### Improved

- Notifications keep false alarms down:
  - A project that keeps failing is reported once, and a server that is down is reported once rather than once for each project.
  - Anything you stop or disconnect yourself isn't counted as a failure.
  - A laptop waking from sleep starts the 2 minutes again.
- A "recovered" notification never arrives before the "down" it follows. Sending the same notification twice gives one notification.

### Fixed

- A key typed straight after skipping the welcome box is no longer lost.
- The web app no longer shows a notification as pending for good when it was delivered quickly.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.23.0)

## 0.22.0 (18 December 2026)

On a networked core, coding agents now give you links that open on your other devices, instead of a local address that only works on the core's own machine. This helps most when the core runs on a headless box.

### Improved

- When your core is networked, the links coding agents share for approvals, documents and passthroughs now use the network address. You get one link that opens on your laptop, tablet or phone, not the same address twice.
- The skill now prints a single link: the network one when there is one, otherwise the local one. This works with older cores too.
- In the web app, tapping Show on a document request from a networked core now opens the document straight in the reader.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.22.0)

## 0.21.1 (14 December 2026)

### Fixed

- Running Nearhost once from a temporary copy (through npx, bunx, dlx, `go run`, or on Windows a `.cmd` shim) no longer forgets where your installed Nearhost lives. The Herdr panel keeps working with your real install.
- A broad temp folder setting, such as one pointing at your home folder or a drive root, no longer makes every Nearhost install look temporary.
- When Herdr's check can't run because there is no desktop, such as over SSH on Windows, `nearhost herdr install` now says the check was skipped instead of warning that the panel failed.
- Updated Go and its networking library to pick up the latest security fixes.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.21.1)

## 0.21.0 (10 December 2026)

The Herdr panel now works on Windows 11, so you can start, manage and pair Nearhost from Herdr there just as on macOS and Linux.

### New

- `nearhost herdr install`, `nearhost herdr status` and `nearhost herdr uninstall` now run on Windows instead of stopping with an unsupported message.

### Improved

- The Herdr panel now finds Nearhost even when it isn't on Herdr's PATH, for example when installed with npm under fnm on Windows. Nearhost remembers where it is installed and the panel starts it from there.
- The remembered location survives upgrades, so the panel keeps working after you update Nearhost with Homebrew, pnpm or npm.
- If Nearhost has moved and the remembered location is gone, the panel falls back to looking on your PATH.
- Temporary copies, such as those run through npx or bunx, are no longer remembered, so the panel doesn't point at a copy that disappears.
- `XDG_CONFIG_HOME` is now respected on Windows.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.21.0)

## 0.20.0 (10 December 2026)

Windows 11 machines can now be Nearhost servers. Add a project at its `C:\` path, open its dev server on your laptop or tablet, and let coding agents there talk to Nearhost, just as with macOS and Linux servers.

### New

- `nearhost add` takes a Windows server's paths, such as `C:\Users\you\proj` or `~\proj`. The add form, folder picker and typeahead understand them too.
- Paths on a Windows server show as `C:\…` in the terminal app and the web app.
- Coding agents running on a Windows server can reach Nearhost, open projects, propose changes and share documents. Windows' own SSH server can't forward the usual connection, so Nearhost uses a private local port that only answers your agent's requests.
- You can set up a Windows server with a password. Nearhost installs your key in the right place for both administrator and standard accounts.
- `nearhost doctor` checks a Windows server like any other. If the server blocks the forward agents need, it tells you to set `AllowTcpForwarding`.
- The skill's `--on <host>` works when the host runs Windows, in any display language. Quotes and non-ASCII text in arguments arrive exactly as typed. It's slower than on other hosts, at about 11 seconds a run.

### Improved

- The web app shows a running project's warning in the warning colour, with an icon.
- Proxy log lines in the web app show as plain text.
- On a Windows laptop, document folders now match regardless of letter case, as Windows does.

### Fixed

- Dev servers on a Windows server that listen only on IPv4, such as Laravel's `artisan serve`, Django and Rails, now open instead of returning an error.
- Documents on a Windows server no longer show as missing.
- A Windows laptop that adds itself as a server is recognised as this machine.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.20.0)

## 0.19.0 (9 December 2026)

Apps other than a browser can now pair with a networked Nearhost and sign their own machine's browser in as the same device. This release also keeps sign-in secrets out of your logs.

### New

- Apps can pair with a networked Nearhost using a pairing code, then call its API with the device token they get back. Your browser's existing cookie sign-in works as before.
- A paired app can open its own browser already signed in, using a one-time link. The link works once and expires after sixty seconds.
- A browser you paired on its own stays signed in if you later remove the app.

### Improved

- The web app now shows proxy log lines as short, readable text such as `GET / 502 in 0s`, instead of raw JSON.
- Many of the one-line summaries on the error reference page are clearer and easier to read.

### Fixed

- On a networked setup, a paired device opening a site whose app was stopped kept being sent back to sign in. It now sees the "isn't running" page.
- One-time sign-in links, page keys and pairing codes no longer appear in logs, the event stream or the terminal app. They show as `REDACTED`, and the rest of each address is kept.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.19.0)

## 0.18.0 (8 December 2026)

Nearhost now has a panel for the Herdr desktop app, and its terminal app works fully with the mouse: you can click every key, row, button and text field, and scroll lists with the wheel.

### New

- `nearhost herdr install` adds Nearhost's panel to the Herdr desktop app. The panel shows your projects, servers and agent requests beside your terminals, with the log docked at the bottom, and you can start, stop, reconnect and open things from it. Nearhost brings the panel up to date when it starts, and `nearhost herdr status` and `nearhost herdr uninstall` check and remove it. See [Show Nearhost in Herdr](https://nearhost.dev/docs/guides/show-nearhost-in-herdr/).
- Click any key shown in a footer, a box, the help sheet or the log view to press it. A double-click or a quick run of clicks presses it only once, so you can't stop a project and start it again by accident.
- Click a server, project or pinned row in the sidebar to select it. Double-click a server to collapse or expand it. The wheel over the sidebar moves the selection a row at a time.
- The add-server and add-project forms work with the mouse. Click to select a host, server, suggestion or route, and double-click to choose where that's safe. Answers that save config still need their key.
- Click a text field to put the cursor where you clicked, including the filter field and the password box.
- Click route, passthrough and document rows in the main panel to focus and select them. Double-click a passthrough or document to open it. A double-click never changes a route or revokes access.
- In the log view, click an entry to move to it, or double-click a request to open it. Clicking the newest entry resumes following.
- The quit box's buttons and its "Don't ask again" check box can be clicked.
- The help sheet now lists the double-click and wheel actions.

### Improved

- A running project with a warning now shows its state in amber in the sidebar and the project panel. The narrow sidebar shows an amber `!` instead.
- The addresses `nearhost pair` suggests for the certificate profile skip more virtual network bridges, such as those from Podman, LXC and LXD. Each address is listed once.
- The coding agent skill now says "a paired device such as a tablet".
- The coding agent skill handles several cores more reliably. Following up a request finds it on any core, and closing sessions on Git Bash for Windows works properly.

### Fixed

- `nearhost up` on a networked core no longer prints the hosts warning twice, and a later warning is no longer dropped.
- In the background core's log, a running project's warning appears again as a full block with its fix.
- Clicking a toast no longer presses a key hidden underneath it.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.18.0)

## 0.17.0 (7 December 2026)

The web app is now Nearhost's page. Open it on a tablet or phone paired with a networked Nearhost to add servers and projects, answer coding agents and open what they show you, without a terminal.

### New

- The web app replaces the old page at every page address. It has setup screens for adding, editing and removing servers and projects. It can browse folders and work out a project's setup from its folder.
- You add a server from the app with one button. It checks the server's SSH host key and lets you trust it. If the server asks for a password, the app installs your key once, and keys are used from then on. Repeated wrong passwords lock that account for five minutes.
- Every configured server shows in the app, even one with no projects. You can connect or reconnect it from your phone.
- Each machine in the app shows its connection state, with connection and agent problems on its row. "Waiting for you" is a page of its own.
- A networked Nearhost no longer opens a browser on its own machine. Documents and passthroughs that coding agents show appear in the app's Opened list and as a banner instead. Set `network.open_locally: true` to keep opening them locally.
- On a networked Nearhost, each passthrough gets its own HTTPS address, so a paired device can open it. A coding agent on that machine can also open a passthrough of its own dev server for your tablet.
- Every route of a networked project now gets a network address, not only the first. For example, `mail.storefront.test` becomes `mail-storefront.` under your network domain.
- Coding agents now give links a paired device can open, for approvals, documents and passthroughs, beside the usual local links.
- When a coding agent can see more than one Nearhost, it uses the one whose app or terminal app is open. If none is open, it asks you which to use.
- With its own certificate authority, Nearhost serves the certificate profile over plain HTTP. `nearhost pair` shows its address, a QR code and the fingerprint to check before the pairing code, so an iPhone can install the profile before it trusts Nearhost.
- Nearhost now warns when a server runs Windows, which it does not support as a server. `nearhost doctor` says so too.
- New look: Nearhost moves from lime to magenta, with a new prompt mark in the terminal app, the served pages and the icons.

### Improved

- On a networked Nearhost, a project still starts when the hosts file update is refused, so its network address works from a tablet. A warning stays until you run `nearhost hosts update`.
- `nearhost up` with no projects now explains why it stops. It suggests `nearhost add <path>` or `nearhost -d` to add projects from a paired device.
- Pairing suggests a device name from the browser, such as iPhone or Windows PC, instead of always "iPad". It keeps the name you typed after a wrong code.
- Each paired device has its own token for changes, and revoking a device ends its open connection straight away.
- Clearer messages when a coding agent asks for a passthrough of the machine's own port, or for a document on a networked Nearhost.
- The coding agent skill says up front that you approve every change. It tells you before it forwards a port, and asks you to run `nearhost add` yourself rather than running it.

### Fixed

- Configs that still contain the old `web_app` setting save again, and the setting is dropped.
- Starting or stopping a project that isn't in the config now reports it as unknown instead of an unexpected error.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.17.0)

## 0.16.0 (26 November 2026)

Your iPad or phone can now open your dev servers over your own network. Pair it once and it reaches every project at a trusted https address. Errors across Nearhost now say what went wrong and give the commands to fix it.

### New

- Add a `network:` section to your config to serve Nearhost's page and your projects to other devices on your network. Each project gets a name under your domain. Turning it on or off needs no restart.
- For network certificates, use Nearhost's own certificate authority, with an iOS profile you can install from the page. Or use a Let's Encrypt wildcard through a Cloudflare DNS token, which you set with `nearhost network token`.
- Only paired devices can open your projects from the network. Your own machine never needs pairing.
  - `nearhost pair` prints a link, a code and a QR code to scan.
  - `nearhost devices` lists paired devices, and `nearhost devices revoke <name>` ends a device's access straight away.
- You can install the page as an app. It has an iPad layout and keeps working offline. Each project has Preview and Open buttons. Preview shows the project in a frame with Back, Reload and Open. You can also see and revoke paired devices from the page.
- On Windows, `nearhost network firewall` adds the firewall rule with one prompt. Nearhost stays on your own machine until the rule exists.
- `nearhost doctor` now checks the DNS token, that your network name points at this machine, the certificate being served and the Windows firewall rule.
- `nearhost status` shows a `Network:` line and a NETWORK column for each project.
- Two rows pinned to the bottom of the interface's sidebar count the passthroughs and documents coding agents have opened on every server. Each opens a panel listing them, where you can open, copy or close them.
- Coding agents can open a passthrough on the machine where the app runs with `--on <host>`, on macOS, Linux and Windows. The passthrough is listed under that machine. When the session ends, every passthrough it opened closes, wherever it was opened.
- `nearhost update --next` moves to the newest beta, or the newest release if no beta is newer. Homebrew users are told how to switch.
- Any command takes `--verbose` to show message codes and underlying causes.

### Improved

- Errors, warnings and notes now look the same everywhere: in the terminal, the interface, the background Nearhost's log, Nearhost's pages and doctor. Each says what went wrong and why, with the fix as steps. Commands sit on their own lines, so you can copy them.
- An error from something you just did opens an alert box, and `c` copies its first command. Background problems appear as toasts instead.
- If Nearhost crashes, it restores your terminal and points you to a crash file to attach to an issue.
- Server panels show a short count of what coding agents have open. Nearhost hides the first-run screen while anything is open.
- Windows binaries are now signed, so Smart App Control no longer blocks them.
- The Windows service now restarts Nearhost if it crashes or is ended in Task Manager, as on macOS and Linux.
- If nobody is signed in to Windows, `nearhost service install` and `nearhost -d` start Nearhost directly and explain why.
- `status` and `doctor` now say in words how Nearhost was started, such as "started by its service".
- `nearhost ls` and `nearhost status` with no projects suggest `nearhost add <path>`.

### Fixed

- On Linux, `nearhost service install` no longer installs a service that can never start because the binary lacks permission for port 443. It explains why and gives the `setcap` command. The same advice is clearer when `nearhost up` hits the problem.
- A failed background start now points to `nearhost doctor`, and its error is logged once instead of twice.
- If you refuse a hosts file update moments before a start, Nearhost now asks again instead of reusing the refusal.
- Labels with backslashes or control characters no longer break the coding agent script on older awk versions.
- The service keeps working for npm installs under fnm, with the same note as for nvm.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.16.0)

## 0.15.0 (25 November 2026)

Nearhost now runs in the background. Start it with `nearhost -d`, or install a service that starts it when you log in, and your projects keep serving after you close the interface. Coding agents can also be answered from Nearhost's page in the browser, with no interface open.

### New

- `nearhost -d` starts Nearhost in the background and returns once it is ready. If it fails to start, you see the end of its log and the reason.
- `nearhost service install` sets Nearhost to start when you log in, on macOS, Linux and Windows. It restarts Nearhost if it crashes. `nearhost service uninstall` removes it.
- `nearhost stop` stops a background Nearhost. `nearhost status` shows your servers and projects with their addresses, any requests waiting for your answer, and the page's address.
- Opening `nearhost` now connects the interface to the background Nearhost, or starts one. A project you stopped stays stopped when you open the interface again.
- Pressing `q` asks whether to stop Nearhost or leave it running, if the interface started it. Tick "Don't ask again" to save your choice in the `keep_running` setting.
- Nearhost's page now shows status: your servers, projects, open passthroughs and any `.nearhostrc` changes waiting for you.
- Requests from coding agents wait on the page, where you can answer Yes, No or Always allow. The agent gives you a link straight to the request.
- `nearhost hosts update` brings the hosts file up to date from a terminal. A background Nearhost never asks for your password, so it points you here instead.
- A background Nearhost picks up changes to your config file as you save them. If the file is broken, Nearhost reports it and keeps serving the last good config.

### Improved

- `nearhost update` restarts a running background Nearhost on the new version. It asks first if open passthroughs would close, and `--yes` skips the question. It also restarts an older Nearhost left behind by another upgrade.
- The new release notice now shows in the interface, on the page and in `nearhost status`, as well as in the log.
- `nearhost doctor` now reports the background Nearhost, the login service, and whether Nearhost itself can open links and reach ssh, your ssh agent and Docker.
- `nearhost add` updates the hosts file and tells a running Nearhost about the new project.
- A request answered in one window or on the page now closes in every other window.
- Nearhost caps the background log's size, so it stays small even after weeks of running.
- On Windows, when Smart App Control or antivirus blocks Nearhost, the npm package now says so instead of showing a stack trace.

### Fixed

- The first requests to a newly added project no longer fail with a TLS error while its certificate is still being made.
- After you cancel the password prompt, or enter three wrong passwords, pressing enter on a project asks for the password again. Before, it failed until you restarted Nearhost.
- A passthrough no longer takes the port of a stopped project's loopback route, which kept that route out when the project started again.
- When the run folder's path is too long for ssh, Nearhost now tells you to set a shorter `XDG_CONFIG_HOME`, instead of suggesting an ssh command that changed nothing.
- On Windows, two Nearhost processes starting at the same moment no longer trip over each other reading the install id.
- Quitting while a project was waiting to update the hosts file can no longer ask for a password during shutdown.
- `nearhost doctor` now suggests `nearhost hosts update` for an out of date hosts file.
- Stopping Nearhost no longer leaves a listener behind that slowed down the next start.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.15.0)

## 0.14.1 (20 November 2026)

Nearhost is steadier when it reloads or starts projects. Pages no longer fail just after a reload, and a project no longer fails to start because a port was taken.

### Fixed

- A page opened straight after Nearhost reloads now loads, instead of sometimes failing with a dropped or reset connection.
- When Nearhost can't apply a change, it now waits for the ports it had opened to close. Trying again no longer reports a port already in use.
- Starting a project with several forwarded addresses no longer fails now and then with "already in use on this machine".
- Opening a document on a server while a build writes to the same folder no longer wrongly says the file isn't there any more. Nearhost checks again a few times. If the folder keeps changing, the page says "This file's folder keeps changing" and asks you to try again shortly.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.14.1)

## 0.14.0 (19 November 2026)

Nearhost now copes better with sleep, crashes, flaky connections and dropped servers, and it closes several ways a server, a project file or a coding agent could reach further than you meant.

### New

- Nearhost's page now has its own address, `nearhost.localhost`, so dev servers you browse at `localhost` can no longer see its secret.
- `nearhost untrust --delete-key` removes the local CA's private key and the site certificates it issued.
- A site whose app is not running now shows a page in the browser naming the project, port and server, instead of a blank error.
- While a remote server is reconnecting, its sites say so instead of sending your requests to whatever else has taken the port.
- Press `r` on Home, or on the first-run screen, to start the proxy again after a port clash. You no longer need to restart Nearhost.
- The interface switches to a readable light palette on light terminal backgrounds.

### Improved

- Site certificates last a week and renew within a minute of your laptop waking, so a laptop that slept overnight no longer wakes to a certificate error.
- A project on a server that is not reachable yet waits and starts once the server connects. This helps when Nearhost starts at login before Wi-Fi or a VPN is up.
- After repeated refused logins, Nearhost tries again every 15 minutes instead of giving up.
- The Add server form lists hosts from ssh config files pulled in with `Include`, and its host list scrolls.
- Form fields have a cursor, so you can fix a typo in the middle of a path or host. On Windows, add project completes Windows paths.
- The full-screen log is much faster with long logs. Its footer and a new `?` list show its keys, and pasting reaches the filter and search.
- `nearhost add` asks about each host or port that needs approval separately, and says whether a running Nearhost will pick the project up.
- `nearhost add` reads the Compose override file, as Compose does, and warns when a lone port variable became the web route.
- `nearhost doctor` prints each check as it finishes. On Windows it warns when the ssh found is not Microsoft's.
- `nearhost update --check` exits 0 when up to date, 1 when an update is out and 2 when it could not check.
- `nearhost up` exits when nothing can be served. On Linux it shows the `setcap` command that lets it bind ports 80 and 443.
- State marks differ by shape as well as colour, so they read with `NO_COLOR` or on a monochrome terminal.
- When Nearhost runs as root, it updates the hosts file without needing `sudo`.

### Fixed

- Fixed a crash in the HTTP server by building with an updated Go release.
- A second Nearhost using the same config now says one is already running and stops, instead of breaking the first one's connections.
- Closing the terminal, or a crash, no longer leaves ssh processes running.
- Quitting no longer hangs on a stuck proxy command, a slow server or a password check. `esc` cancels the password box while it checks.
- A project file asks before it binds a loopback port on your machine, and its labels can no longer send terminal escape codes.
- An exact host under another project's wildcard is refused, so it can no longer take that project's requests.
- Agent requests ignore keys for a moment so a stray key press cannot approve them. Always allow is now `A`.
- A request you refuse cannot be asked again for 30 seconds.
- Agents are limited in how many passthroughs, documents and doctor runs they can open.
- Document trees no longer serve secrets from hidden folders.
- Always allow for documents now covers only the folders you approved.
- A served page's script can no longer read your other project files.
- Copy as curl now quotes safely for your shell.
- Clicking an address in log text now needs a double click.
- The redirect to https no longer sticks in your browser cache after a project is removed, and it keeps a custom https port.
- Nearhost's page now listens on your own machine only.
- Docker clients from macvlan and ipvlan networks are no longer let in.
- On macOS and Windows, port checks now notice a port another program already holds.
- Config saves survive a crash, keep the file's permissions and follow a symlink.
- A config key Nearhost does not know now stops the save instead of being dropped without a word.
- An unreadable `.env` no longer prints its contents in errors.
- In a `.nearhostrc`, only `${NAME}` counts as a variable, so text such as "$USD" stays as written.
- Updates on Windows download the new version before replacing the old one. Every update now says if the new version did not install.
- On Linux, "CA not trusted" clears as soon as you trust the CA.
- The hosts file block now matches the file's line endings. On Windows, a read-only hosts file comes with advice on how to clear it.
- A wrong password under sudo-rs now offers another try.
- A mistyped subcommand, a missing `--config` file or bare `nearhost` without a terminal now gives a clear error.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.14.0)

## 0.13.0 (17 November 2026)

Nearhost now runs on Windows. Install it on a Windows laptop and open dev servers from your other machines at a trusted https address, just as on macOS and Linux.

### New

- Windows support for x64 and Arm. Install it with the PowerShell installer, npm or a zip download. `nearhost update` keeps any of these up to date.
- On Windows you need Windows 11, Windows Terminal, Microsoft's OpenSSH client and the `ssh-agent` service running.
- The Windows app is unsigned. SmartScreen may warn you the first time, and Smart App Control can block it on some machines.
- For coding agents on a server to reach a Windows laptop, the server needs curl 7.55 or later. A server with an older Nearhost skill or plugin needs to update it first.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.13.0)

## 0.12.0 (17 November 2026)

You can now connect a freshly added server straight from the first-run screen, so coding agents on it can propose your first project. Agents on Fedora servers also reach Nearhost now.

### New

- On the "Nothing to serve yet." screen, press `c` to connect a server. With several servers, a small picker asks which one. The server stays connected for the rest of the run, so its coding agents can reach Nearhost even before it has any projects.
- Set `NEARHOST_TRANSPORT=per-process` to try a connection mode that needs no SSH ControlMaster. Each forward runs in its own ssh process, so starting or stopping one project leaves the others alone. Without the setting, nothing changes.

### Improved

- When no Nearhost answers on a server, the `/nearhost` skill now walks you through your options in order: connect the machine from your laptop's Nearhost, add it with `nearhost add --server <host> <path>`, or install Nearhost there. Before, it could wrongly tell you to install Nearhost on the server.
- Coding agents now pass that message on in full rather than guessing which case applies.

### Fixed

- Coding agents on servers with SELinux enforcing, such as Fedora, now reach Nearhost. Nearhost puts the agent socket in the server's private runtime folder when there is one, and leaves a link in the usual place so the skill still finds it.
- Closing a file connection to a server could hang if your SSH config uses ProxyCommand or ProxyJump. It now gives up waiting after a few seconds.
- Agent requests that use a network path starting with `\\` now get a clear message saying so.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.12.0)

## 0.11.0 (28 October 2026)

Coding agents can now open documents they write for you, such as a plan, spec, report or HTML mockup, in your browser. It works whether the agent runs on your laptop or on a server, and it happens only after you approve it in Nearhost.

### New

- When a coding agent wants to show you a document, Nearhost asks first. The prompt names the agent, the server and the file, and says which folder will be served. Press `y` to allow, `n` to decline, or `a` to always allow that agent.
- Documents open at your `https://localhost` address. Markdown is rendered as a tidy page with tables, task lists, syntax highlighting, and light and dark themes. Add `?raw` to see the source.
- HTML mockups open as written, with their images, styles and scripts. Links between documents and to source files work too, and source files show as text instead of downloading.
- Files are read fresh on every load, so reloading the page shows the agent's latest edits.
- Nearhost's own page lists the documents being served on each server.
- Every server panel, including `local`, has a Documents section. It shows each served folder, the agent and the newest document. Press `enter` to reopen a document or `x` to stop serving its folder.
- The Always allowed list now covers both passthroughs and documents. Revoking one takes back only that kind.
- Home has a single `agents` line with passthrough and document counts for each server.

### Improved

- Dotfiles such as `.env` are never served, and nothing outside the folder can be reached, even through symlinks. Pages run in a sandbox, and scripts in markdown never run.
- Nearhost won't serve your whole home folder. Save the document in a project or a folder of its own.
- If a server isn't connected, the page says so and tells you how to connect, instead of showing an error.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.11.0)

## 0.10.0 (28 October 2026)

Coding agents working on a server can now ask Nearhost to open one of its ports on your laptop, so you can see a browser preview without setting up a project first. Nearhost asks you before it opens anything. These temporary passthroughs close themselves when they are no longer needed.

### New

- When a coding agent such as Claude Code or Codex asks to open a server port on your laptop, Nearhost shows a box with Yes, No and Always allow. Press `p` to answer the oldest waiting request. Home shows how many requests are waiting.
- Always allow lets that coding agent open ports on that server later without asking. It is not offered when Nearhost can't tell which coding agent is asking.
- The server panel lists the passthroughs open on that server and the coding agents you have always allowed. Press `tab` to select them, then `x` to close a passthrough or stop always allowing a coding agent.
- Home shows open passthroughs per server, such as `devbox 2 · mini 1`.
- The Nearhost skill can open a dev server's port in your laptop browser with `nearhost.sh passthrough <port>`. In Claude Code, its passthroughs close when the session ends.
- A passthrough closes by itself when you disconnect or remove its server, when the server has been away for 10 minutes, or when nothing has answered on the port for 5 minutes. Nearhost tells you why it closed.

### Improved

- If a port is already forwarded by one of your projects, the coding agent gets that address and you aren't asked again.
- Always allow answers are removed when their server is removed from Nearhost.
- If the file of Always allow answers can't be read, coding agents still work. Only passthroughs are turned off, and Nearhost names the file.
- The server panel scrolls when there are more passthroughs than fit, and keeps the selected row in view.

### Fixed

- A request that expired or ended while its box was open can now be closed, rather than leaving you stuck until you quit Nearhost.
- When you say yes but the port can't be opened, the coding agent is told it failed, not that you said No.
- The Always allow token is no longer visible to other programs in the list of running commands.
- Pressing `x` now always closes the row you selected, even if other passthroughs open or close at the same time.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.10.0)

## 0.9.1 (27 October 2026)

Two fixes in this release: `nearhost untrust` on macOS now removes the Nearhost root certificate from the System keychain, and projects that accept requests from Docker containers no longer accept requests from your wider network before Docker has answered.

### Fixed

- `nearhost untrust` on macOS now deletes the Nearhost root certificate from the System keychain. Before, it only removed the trust settings, so each trust and untrust cycle left another copy of the certificate behind.
- A project with `docker_clients: true` is now reachable only from your own machine until Docker reports its networks. Before, if Docker wasn't running yet, the project was briefly open to a range of addresses that some office and home networks also use. Nearhost checks Docker again every 30 seconds and lets containers in once it answers. The project's log says when it is waiting for Docker.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.9.1)

## 0.9.0 (22 October 2026)

The macOS binaries are now signed and notarised by Apple, so Nearhost opens on your Mac without any security warnings.

### Improved

- macOS no longer blocks Nearhost the first time you run it. You don't need to clear the quarantine flag by hand any more, whether you install with Homebrew or download the binary yourself.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.9.0)

## 0.8.0 (22 October 2026)

Nearhost's page now always answers at `https://localhost:6327`, and the interface gets mouse selection and copying, clickable addresses, toasts and scrollbars. This release also closes several security gaps and fixes a run of smaller problems.

### New

- Nearhost's page is served at `https://localhost:6327`, even when a project serves `localhost` itself. Use `--web-port` to choose another port, or `0` to turn it off. If the port is taken, Nearhost serves your projects without the page.
- Drag with the mouse to select and copy text in the interface. Double-click copies a word. Copying also works in terminals without clipboard support, such as Terminal.app.
- Click an address in the interface, even one in a log line, to open it in your browser.
- Short toasts at the bottom right confirm what you just did, such as a copy, a save or a removal.
- Scrollbars on the sidebar, the panel log and long forms. Long forms now scroll to keep the selected row in view, where before they cut rows off.
- `nearhost --version` prints the version.
- Releases now come with a software bill of materials for each download, and you can check where a download came from with `gh attestation verify`.

### Improved

- The routes step shows what each route opens, such as `https://myapp.test` or `localhost:5173`. A line under the table explains the selected route's role in full.
- The name step says what the name and the alias are for. The alias field shows `https://` in front, so it's clear which one is the address.
- A project's ignored ports fold into one line. Press `i` to show or hide them.
- The sidebar lines up with the panel, and there are fewer blank lines, especially on terminals with tall cells.
- Responses and requests now name Nearhost and its version in the `Via` header. Hops from other proxies are kept.
- The local certificate authority now lives in your data directory, not in `~/.config`, so it stays out of synced dotfiles and backups. Your existing one is moved, so you don't need to trust a new one. `nearhost doctor` warns if an old copy is left behind.
- Nearhost now also finds the Docker daemon of OrbStack, Rancher Desktop, Podman, every Colima profile and your current `docker context`.
- Help opens with a getting started section, and a mistyped command suggests the one you meant.
- Clearer errors for a bad port, a missing folder, a name with no usable letters, or a preset name left out.
- When the proxy is down, the interface suggests the fix that matches the reason. On Linux, a port that needs permission now says so, with the setcap command.
- Less noise: a `doctor` failure is reported once, and the proxy's routine messages are hidden.

### Fixed

- Coding agents on a server can reach Nearhost even when the server's home folder has the same path as your laptop's.
- On the routes step, changing one route's role no longer changes the others. A route's names come back when you make it web again.
- Nearhost now runs `sudo` from its root-owned location, including for `trust` and `untrust`, so a fake `sudo` earlier on your PATH can't collect your password.
- An SSH host that starts with `-` is no longer read as an option.
- `nearhost export` refuses to write through a `.nearhostrc` link that leads outside the project.
- Each name in the hosts file now also points to `::1`, so a real domain with a public IPv6 address can't reach the live site instead of your dev server.
- On Linux with a local nameserver, such as systemd-resolved, names no longer drop out of the hosts file every other start, so you aren't asked for your password each time.
- Changes saved at the same time from the interface and the command line no longer overwrite each other.
- A crash while a preset was being written can no longer leave a broken preset.
- The first-run screen, help and the too-small warning now fit small windows.
- The daily update check now has time to finish on slow connections, so short commands no longer wait for it every time.
- Pressing Ctrl-C while `nearhost up` is connecting no longer prints errors.
- Clearer errors in the coding-agent skill when curl is missing, when a flag has no value, or when the socket path is too long.
- Built with the latest Go and network library, which include security fixes.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.8.0)

## 0.7.1 (20 October 2026)

Opening `https://localhost` now works as soon as Nearhost is running, even before you add your first project.

### Fixed

- With no projects, `https://localhost` used to refuse the connection even though Nearhost showed the proxy as running. It now shows the Nearhost page from startup, and keeps showing it after your last project stops. `http://localhost` redirects to it.
- On the first-run screen, the Nearhost mark no longer looks stretched in terminals with a tall line height. Nearhost now draws a shorter version of the mark there, so it keeps its shape.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.7.1)

## 0.7.0 (20 October 2026)

Dev servers that hand out `[::1]` addresses now work, and a `.nearhostrc` that only sets an alias is no longer refused.

### Fixed

- Forwarded dev servers now answer on `[::1]` as well as `127.0.0.1`. Vite under Node 17 and later often puts `http://[::1]:5173` in the URLs it gives the browser, and those requests used to go unanswered. You no longer need to set `server.hmr.host: 'localhost'` to work around it.
- If another program already holds a port on `[::1]`, Nearhost now tells you the port is in use, just as it does for `127.0.0.1`. Before, that program could quietly answer in your dev server's place.
- A `.nearhostrc` with no `routes` is now accepted. A file that only sets `alias`, or only sets `docker_clients: true`, works as the setup guides show, and your project keeps its existing routes.
- With an alias-only `.nearhostrc`, `nearhost add` still picks up hosts from presets and asks you to approve them alongside the alias.
- If a `.nearhostrc` lists routes but none of them is a web route, the error message now says so more clearly.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.7.0)

## 0.6.0 (20 October 2026)

A project can now serve several web routes, each at several hosts, including real domains and wildcards. A committed `.nearhostrc` file gives your team the same setup when they add the project.

### New

- A project can now have more than one web route, and each route can list hosts. Wildcards work in any position, such as `*.local.example.io` or `internal.*.local.example.io`. Exact names always win over wildcards.
- Wildcard hosts get trusted certificates on demand, and plain http redirects to https for every host.
- A project's main name can now be any domain, not only `<name>.test`. Set it with `--alias` on `nearhost add` or in the add screen.
- Real-domain hosts go into your hosts file only when DNS doesn't already send them to your machine. A disabled project never hides the real site.
- Commit a `.nearhostrc` to describe a project's routes, hosts and main name. Ports and hosts can use `${VAR}` and `${VAR:-default}` from `.env.local` and `.env`.
- `nearhost export` writes a working project's setup to its `.nearhostrc`, locally or on an SSH server. Use `--dry-run` to preview it and `--force` to replace an existing file.
- Nearhost asks before serving anything risky: real domains, `localhost`, wildcards, or letting Docker containers in. It warns when a domain points somewhere else on the internet, since serving it here hides that site on your machine.
- `nearhost add` reads `.nearhostrc` and takes `--host` (repeatable). Typing a host approves it.
- When a `.nearhostrc` changes, port-only changes apply on the next start. Changes that need approval wait while the approved routes keep serving. Press `a` in the interface to review them, and `r` on a project to re-read its file.
- Edit a route's hosts in the interface with `h`.
- A project can set `docker_clients: true` to let local Docker containers reach it. You need this on Linux. On Docker Desktop for macOS, containers already reach every project. Nearhost follows Docker's networks as they change.
- Presets can now suggest hosts for routes from your project's settings, such as `APP_URL` or `REVERB_HOST`. Editing a project picks up hosts its settings have started to name.
- `nearhost doctor` now checks each enabled project. It reports hosts that don't reach Nearhost, overlapping wildcards, web ports nothing listens on, `.nearhostrc` problems, and Docker Compose services that call a served host without `host-gateway`, `docker_clients` or the local certificate. Add `--json` for machine-readable output.
- `/nearhost doctor` lets coding agents fetch a project's findings, fix what they can and ask you to approve the rest. `/nearhost add` runs it after adding a project.
- Coding agents can ask Nearhost to re-read a `.nearhostrc` and wait while you approve the change in the interface.
- `nearhost update` updates Nearhost the way you installed it. `--check` only reports. Nearhost also tells you once a day when a newer release is out. Set `NEARHOST_NO_UPDATE_CHECK=1` to turn this off.
- `https://localhost` shows a small Nearhost page when no project uses it.

### Improved

- The interface and `/nearhost status` show every URL a project serves.
- Logs are tagged by project, and redirect lines no longer clutter a project's log.
- The routes panel shows each web route's own local port.
- A host another project already serves is refused with a clear message naming that project.
- Port 80 now drops requests from other machines, and requests for hosts Nearhost doesn't serve, as port 443 already did.
- DNS answers are cached, so the interface stays quick with many hosts.

### Fixed

- Editing a project in the interface no longer drops hosts you added by hand.
- Hosts you added by hand follow their route when a `.nearhostrc` port moves.
- Changing a route's role in the interface no longer leaves hosts behind that stop the project saving.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.6.0)

## 0.5.0 (16 October 2026)

Coding agents can now add projects to Nearhost for you. Ask an agent on your laptop, or on a server Nearhost is connected to, and it proposes the project. You review it in Nearhost before anything is saved.

### New

- Install the `nearhost` skill for Claude Code, Codex, Cursor, Gemini CLI and other coding agents with `npx skills add nearhost/nearhost -g`. Claude Code users can also install it as a plugin with `/plugin install nearhost --marketplace nearhost/nearhost`.
- `/nearhost add` proposes the current project to Nearhost and waits for your answer. `/nearhost status` tells you whether the project is served, where, and in what state.
- A proposal opens the add-project form, already filled in, for you to save or dismiss. If something else is open, Home shows how many proposals are waiting, and `p` opens the next one.
- Nearhost notifies your terminal when an agent proposes a project, so you see it even from another tab or window. It works in iTerm2, Ghostty, WezTerm, kitty, foot, urxvt and inside tmux, with a plain bell elsewhere. Set `notifications: false` in the config to turn it off.
- `nearhost doctor` checks that coding agents on each server can reach Nearhost, and tells you how to fix it if they can't.
- The server panel and Home show whether agents on each server can reach Nearhost, and why not when they can't.
- Install with npm: `npx @nearhost/cli` or `npm install -g @nearhost/cli`. This also works with pnpm and bun.

### Improved

- When agents on a server can't reach Nearhost, you now see which problem it is and a fix that suits it. It could be an sshd setting, a socket path that's too long, or a `~/.nearhost` folder the account can't write.
- If a sandbox blocks the skill, the agent asks to run that one command outside the sandbox. It won't suggest settings that open every socket on your machine.
- The installer docs now say when the Linux installer offers to run `sudo setcap`.

### Fixed

- On Linux, the `nearhost doctor` fix for ports 80 and 443 now names the real Nearhost program, so it also works for npm installs.
- A config copied to another laptop now gets its own identity. Two laptops sharing a server account no longer break each other's agent connection.
- A server that is really this machine, such as `localhost`, no longer takes over your laptop's agent connection.
- Agents now find a project you open through a symlinked folder, instead of proposing it again.
- `r` on Home no longer reconnects a server whose only problem is that agents can't reach it, so its projects keep serving.
- A server removed from the config stops accepting agents straight away.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.5.0)

## 0.4.0 (15 October 2026)

The interface now asks for your password itself, in a box over the screen, when Nearhost needs to update `/etc/hosts` or trust its local certificate authority. Nothing from sudo or the proxy spills onto the screen any more.

### New

- A password box opens over the interface when a step needs root. It shows a dot per character and tells you why it needs the password. It says "Sorry, try again." after a wrong password and gives up after three, changing nothing. Press `esc` to cancel.
- If sudo already has your password cached, these steps run straight away with no prompt.
- If you cancel, Nearhost tells you what was left undone, for example that a name was not added to `/etc/hosts`.
- When sudo is set to always ask, the step falls back to the plain terminal. It shows a clear Nearhost header, one password prompt and how it went, then takes you back to the interface.
- The add-project form suggests directories as you type the path, on this machine and on servers over SSH. Use `↑` and `↓` to choose a match, and `tab` or `→` to accept it. Typing never waits on the network. Hidden directories are suggested once you type a `.`.

### Improved

- `tab` in the path step now accepts the suggestion you can see, rather than filling in only the part several matches share. With nothing to accept, it lists the directory again so new folders show up.
- The first screen now explains both ways to start: `n` adds a project on this machine or a server, and `s` adds a server you reach over SSH.
- The password box and the remove question are now only as tall as what they say. Reasons no longer wrap in the middle of a path.
- Clearer wording on why Nearhost trusts its local certificate authority: so browsers accept HTTPS from its web server.

### Fixed

- Stray log lines no longer appear on the terminal when the proxy starts, including at the start of `nearhost up`. They now show in the interface's log instead.
- A wrong password is now recognised when sudo speaks a language other than English.
- Two steps needing root at once no longer ask for your password twice.
- Pasting a password no longer adds stray spaces from a copied line break.
- Fixed a case where the interface could stop responding, even to ctrl+c, after answering the password box.
- When the hosts update fails without a prompt, the error now says what went wrong instead of only "exit status 1".
- `nearhost up` now waits for the proxy's ports to close when its last project stops, so they are free when it returns.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.4.0)

## 0.3.0 (15 October 2026)

The terminal app has a new look, and its log now opens full screen. You can open each request to see its headers and bodies, and send it again from there.

### New

- Every screen now has a header with the machine's state and a count of problems. The footer lists the keys that fit. Press `?` to see every key.
- A narrower layout kicks in for terminals under 100 columns.
- The sidebar groups projects under their servers, with each server's state beside it. A spinner shows while a project starts or a server connects.
- Press `/` to filter the sidebar by project name.
- The project panel shows a clickable link, how long the project has run, and its routes as a table with a status column. Advice appears in a box, and `y` copies the fix.
- The project panel names the presets that apply to the project.
- Home lists what needs your attention: the proxy down, servers that can't connect, and projects in error. Each comes with why, the fix and what it blocks. `r` retries a server and `y` copies the fix.
- Home, the first-run screen and `nearhost doctor` show when your local certificate authority expires. It turns amber in its last 30 days and red once expired, because it can't renew itself.
- Press `l` to open a row's log full screen. You get tabs by kind, search, follow mode with a count of new lines, wrapping and a scrollbar.
- In the full-screen log, open a request to see its headers, response and route, or copy it as curl.
- Request and response bodies are kept in memory and shown decoded and indented. Cookies and credentials stay hidden until you press `v`. Nothing is written to disk, and it's all cleared when the proxy stops. Use `--no-capture` to turn this off.
- Press `r` in the full-screen log to send a kept request again. GET, HEAD and OPTIONS go at once. Anything else asks first.
- Press `c` on a server to drop its connection and keep it closed until you connect it again. Its projects keep their forwards, and a running project comes back as it was.

### Improved

- The first-run screen is redesigned around the Nearhost mark.
- Forms open in a box over the screen, with their title, step and progress at the top.
- In the add form, you tick routes to serve them and choose roles with the arrow keys. The form explains what web and loopback mean and shows your earlier answers as you go.
- Servers show how many attempts have failed and when the next one is due, for example `reconnecting · attempt 4 · next in 16s`. A connected server no longer shows its last error.
- Advice is read only once the selection rests on a project. Arrowing past remote projects no longer opens an SSH connection for each one.

### Fixed

- Clicking footer keys while routes are focused now does the same as pressing the key.
- A refusal that arrives after you've moved on goes to its own row's log, not the row selected now.
- `s` on the first-run screen opens Home.
- Renaming a project keeps its state. Before, renaming a project you'd stopped started it again.
- The first-run screen no longer opens over a form you're filling in.
- A dropped server stays dropped when the config reloads.
- Stopping the proxy now waits until its ports are free again.
- Bodies compressed with HTTP deflate are now decoded. Bodies that were only partly kept now say so.
- Sending a request again now handles full URLs in the request line correctly and leaves out headers that shouldn't be resent.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.3.0)

## 0.2.0 (15 October 2026)

Bare `nearhost` now opens a full-screen interface. From there you can start, stop, add, edit and remove projects and servers without leaving the terminal or editing the config by hand.

### New

- Run `nearhost` at a terminal to open the full-screen interface. It has a sidebar of servers and projects with status dots, panels for each project and server, and a combined log. It takes the same `--https-port`, `--http-port` and `--no-hosts` options as `nearhost up`.
- Use the keys or the mouse: `enter` starts or stops, `o` opens, `/` filters, `h` or `esc` goes Home, `q` quits. You can click sidebar rows and footer actions, and scroll logs with the wheel.
- Press `n` to add a project in a guided form. The steps are server, path with `tab` completion, suggested presets, routes, name and alias, then confirm. It shows advice for your final choices, and saving starts the project straight away.
- Press `s` to add a server. It lists the hosts from your SSH config as you type and checks the connection before saving. Accounts limited to SFTP work too.
- On a project, press `e` to edit it and `d` to remove it. Editing finds the ports again and keeps your saved roles and labels.
- On a server, press `r` to reconnect, `e` to edit and `d` to remove it along with its projects.
- In the project panel, press `tab` to focus the routes. Then `space` switches a route between loopback and ignore, and `w` makes it the web route. The project restarts with the change.
- Advice for the selected project shows under its routes. Press `y` to copy every snippet.
- On first run, a short screen explains the password prompts and trusts the local CA for you. Press `s` to skip it for the session.
- Nearhost now follows changes to the config file while it runs. Only the projects that changed start, stop or restart.

### Improved

- If the proxy can't start because a port is taken, Nearhost tells you to quit the program using it or choose other ports with `--https-port` and `--http-port`.
- When a start is refused, the reason now shows in the log instead of nothing happening.
- If a config change couldn't be applied, the message says to save the file again to retry.
- Pasting works in every form field.
- On a server's path step, `ctrl+r` reconnects after the connection drops.
- Path completion handles `..` and `.`, keeps what you typed and copes with accented names. Server paths are tidied before saving.
- The alias follows the name until you edit the alias.
- Names, paths and log lines are cleaned of escape sequences and invisible characters, so nothing can make a name read differently from what it is.

### Fixed

- An editor that empties a file before writing it no longer stops every project for a moment.
- Quitting with a form open, or while a change is being applied, leaves no SSH connections running.
- Abandoning a form can no longer save a server you didn't confirm.
- The sidebar scrolls to keep the selection in view when there are many rows.
- A project added under a collapsed server now opens that server, so you can see it.
- The "(not found now)" mark on a route is no longer saved into its label.
- Reconnecting a server just after its host changed no longer brings back the old session.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.2.0)

## 0.1.0 (14 October 2026)

Nearhost's first release turns a dev server on another machine into a trusted https address on your laptop. You point it at a project folder, locally or on a server you already reach over SSH. It works out the ports from the project's `.env`, gives the project a name like `myapp.test` and serves it with a certificate your browser accepts. It uses your existing SSH config, needs no tunnel service such as ngrok, and works with any HTTP dev server. Framework-specific know-how comes from optional presets that you choose to trust.

- `nearhost add [path]` sets up a project. It reads port variables such as `APP_PORT` or `VITE_PORT` from `.env` and `.env.local`, proposes routes, flags likely problems and saves the project.
- Each route has a role. The web route is served at the project's `.test` name. A loopback route is forwarded to the same port on your laptop, which suits things like a Vite dev server. An ignored route is only listed.
- When several ports are found and nothing says which one is the web app, `add` asks you to pick. You can also choose up front with `--web <port>`.
- `nearhost add --server <name> <path>` adds a project on another machine. It reads the files over SFTP and runs no remote shell commands, so SFTP-only accounts work too.
- If the server isn't in your config yet, `add` offers to add it and suggests the matching host from `~/.ssh/config`.
- `~` in a server path means the home directory on that server. If your shell has already expanded `~` to your laptop's home, Nearhost notices and tells you which path it used.
- `nearhost up` starts your projects and serves them until you press Ctrl-C. It prints each project's state, with the reason and a fix for any that didn't start, then shows log lines as they arrive.
- `nearhost ls` lists your projects with their server, address, routes and whether they're enabled.
- Remote projects stay up through network drops. Nearhost keeps one SSH connection per server and reconnects with backoff. While a server is away its projects show as degraded, and they come back by themselves.
- Problems stay with the project they belong to. A loopback port that's already in use puts that project in error and names the process holding it, and its other routes keep working. An SSH login failure stops retrying after three attempts and shows OpenSSH's own message. Starting the project again tries once more.
- Sites are only served to your own machine. WebSockets and streamed responses work, and open WebSockets survive projects starting and stopping. Your dev server sees the original Host header plus `X-Forwarded-Proto` and `X-Forwarded-For`.
- `nearhost trust` installs Nearhost's own local certificate authority, so browsers accept the https addresses. It covers Firefox, and on Linux the store Chromium-family browsers share. `nearhost untrust` removes it. `up` reminds you if the certificate isn't trusted yet.
- Nearhost manages its own clearly marked block in your hosts file. It only asks for your password when something needs to change, and leaves every other entry alone. `nearhost hosts clean` removes the block.
- `nearhost doctor` checks the proxy ports, certificate trust, the hosts block, SSH access to each server and, on Linux, permission to use low ports. Each check is reported as ok, warn or FAIL with a fix.
- Presets add framework-specific setups such as Laravel Sail, Vite or Docker Compose. Nothing is trusted by default. The first time you run `add`, it asks whether to trust the official presets, and you can answer yes, no or don't ask again.
- When a trusted preset matches your project, `add` asks before enabling it. You can also choose presets with `--preset <name>`, or skip them with `--no-presets`.
- Docker Compose ports are only read when a preset asks for them, so a stray Compose file won't add routes you didn't expect.
- `nearhost preset list`, `enable`, `disable` and `update` manage your presets. Registry presets are downloaded at a fixed version and checked before they're used. Updates won't overwrite a preset you've edited by hand unless you pass `--force`.
- `nearhost preset registry add <owner/repo>` trusts a registry. Its presets are named `<alias>/<name>`, so you can always see where a preset came from. `preset registry list` and `preset registry remove` manage the list.
- You can write your own presets as YAML files. `nearhost preset validate` reports every problem in a file at once, and `nearhost preset test` runs presets against sample projects to check they produce the routes and advice you expect.
- `nearhost version` prints the installed version.

[Full changelog on GitHub](https://github.com/nearhost/nearhost/releases/tag/v0.1.0)
