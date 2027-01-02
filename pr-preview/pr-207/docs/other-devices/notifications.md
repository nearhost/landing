# Notifications on your phone, tablet or computer

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-207/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install.md.

Turn on push notifications in Nearhost's web app on an iPhone, iPad, Android device or computer, choose what it tells you about, mute a sender, and see what the push services can read.

> **Note:** Needs Nearhost 0.23.0 or later. Run `nearhost update` to get it. See [CLI](https://nearhost.dev/pr-preview/pr-207/docs/reference/cli.md#nearhost-update).

Nearhost can notify a paired phone, tablet or browser with the app closed: when an agent waits for your answer, when a project fails, or when a script of yours runs [`nearhost notify`](https://nearhost.dev/pr-preview/pr-207/docs/guides/send-notifications.md).

You need a core in [networked mode](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md) and a [paired device](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md). The core's machine needs to reach the internet over HTTPS, because it hands each notification to the push service of the device's browser: Apple's, Google's, Mozilla's or Microsoft's.

## Turn them on

On an iPhone or iPad, the app has to be on the Home Screen first, as a Safari tab can't take push notifications. You also need iOS or iPadOS 16.4 or later: on an older one, **Enable notifications** never appears.

1. Pair in Safari, then tap Share and Add to Home Screen. [Pairing](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md#on-an-iphone-or-ipad) has the steps.
2. Open Nearhost from the Home Screen.
3. Tap **Enable notifications**, on the overview or the notifications page, and allow them when iOS asks.

On Android or a computer, tap **Enable notifications** in the browser or the installed app. On a computer, the browser may have to be running for a push to arrive.

To notify the core's own machine, open the network address there, such as `https://nearhost.lab.example.com:6327`, and [pair that browser](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/pairing.md#on-android-and-computers) first.

To check, open **Notification settings** with the gear on the notifications page, and tap **Send a test**. "Test from Nearhost" should arrive in a few seconds.

Turn them on for each device you want to notify. If the app says "Notifications are blocked for Nearhost in this device's settings.", allow them in those settings, come back to the app and tap **Enable notifications** or **Turn on again**.

## What Nearhost tells you

Each device has a switch for each of these, under "From Nearhost" in Notification settings. All start on.

| Switch                                              | You hear when                                                                                                                                                                                                                       |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requests waiting for you                            | An agent asks to add a project, open a port, or show a document or media, or a project's `.nearhostrc` asks for a change. These are high priority.                                                                                  |
| Documents, media and ports opened without asking    | An agent you [always allow](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/prompts-and-always-allow.md) shows a document, [images, video or audio](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/media.md), or opens a port.                                                                 |
| New projects                                        | A project appears that you didn't save in the app or the interface, such as one from `nearhost add`.                                                                                                                                |
| Projects, servers and linked machines with problems | A project fails, Nearhost has tried to reach a server for 2 minutes, or a [linked machine](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md#when-one-is-down) stops answering. You hear once for each problem, and once more when it is over. |
| New devices and linked machines                     | Another device is paired with this core or the machine linked with it, or another machine is [linked](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md#link-them) with this core.                                                             |

Tap a request and its page opens, where you can answer it. Nearhost stops trying to push a request once somebody has answered it or it has expired.

Scripts and agents send notifications too. [Send notifications](https://nearhost.dev/pr-preview/pr-207/docs/guides/send-notifications.md) covers scripts, and [How agents reach Nearhost](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/how-it-works.md#when-an-agent-notifies-you) says when an agent sends one.

## When the machine is down

A core that is down can't push. With Nearhost on two machines, [link them](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md): either then notifies the same devices, and tells you when the other stops answering.

If the app says "Notifications come through Nearhost on leto.", its machine is linked with leto, and leto's app is the one that gets them. See [On your devices](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md#on-your-devices).

## Mute a sender

On a device with notifications on, each one in the list has a **⋯** menu. For one that a script or an agent sent, it offers "Mute backup on mini" and "Mute everything from mini". If the sender gave no app name, the first reads "Mute what mini sends without an app". For one of Nearhost's own, the menu has the switch from the table above.

A mute applies to the device you set it on. Muted notifications stay in the list; Nearhost doesn't push them to that device. Notification settings lists what you muted, with **Unmute**.

## When you're away from the network

A device needs the internet to be notified. It doesn't need the network Nearhost is on: an alert arrives over mobile data with your VPN off.

Opening Nearhost's own pages still needs that network. Away from it, a tap on a request reaches the app but not the core, so connect your VPN to answer. You can read the text: each device keeps the last 100 notifications pushed to it, and the notifications page shows them when it can't reach the core. Unpair or revoke the device, and the app deletes them when it next finds out.

If a device is off or has no connection, the push service holds a notification for up to 24 hours. It drops an agent's request sooner, when the request expires. A `.nearhostrc` change doesn't expire, so it is held like the rest.

## Read them

Notifications in the sidebar, or Alerts in the bar on a phone, lists them newest first. The core keeps the last 500, for up to 30 days. In the terminal interface, press `N`.

Tap one to read all of it. **Mark all read** clears the unread dots on every device.

While the app is open on a device, new ones show as a banner in the app and aren't pushed to that device. A banner goes after 8 seconds, but a high priority one stays until you close it or read it. The pages where you approve something, and the forms for a project or server, show no banners, so nothing a sender wrote can cover what you're deciding on. An alert that comes while you're on one arrives as a push. So does every one from a [linked machine](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md), whatever the app shows.

## On an iPhone or iPad

- **Links open in Safari,** even if your default browser is another. Tap a notification with a link to another site, and the app opens and goes straight on to Safari. The notification stays open in the app, with **Open in Safari**, **Share** and **Copy link** for using another browser.
- **Each alert stays in Notification Center** until you clear it. iOS doesn't let a web app replace or remove one, so "shop failed" is still there beside "shop is running again". The app's own list shows only the newer of the two.
- **The number on the app's icon** changes only while the app is open. With the app closed, it can be out of date.

## What the push services see

Nearhost encrypts the title, text, link and sender on the core's machine, with a key that the device's browser made, and only that browser can decrypt them. The encryption is Web Push's own ([RFC 8291](https://www.rfc-editor.org/rfc/rfc8291)).

The push service still sees that your core sent a push, when, from which internet address and for which device. Your core signs each push with a key of its own, the same for all your devices, so the service can tell that they belong to one core. It also sees whether the push is urgent and how long to hold it. Nearhost pads each push to the same size, so its length says nothing about the text.

Your lock screen shows the text as your device's settings allow. Nearhost shortens home folder paths to `~` in its own notifications. It sends what a script wrote as it is, so don't put a secret in one.

## When none arrive

Run `nearhost doctor` on the core's machine. It has a row for each device that takes notifications, with when its app last confirmed them and when a push service last accepted a push:

```text
ok    Push to iPad     confirmed 2 hours ago, last push accepted 5 minutes ago
```

"Accepted" means that the push service took it, not that the device showed it. A browser can lose its subscription while the push service goes on accepting pushes, and Nearhost can't see that from the core. The app checks each time you open it, and subscribes again if it needs to. So open the app, then send a test.

If the app shows "Notifications stopped on this device.", tap **Turn on again**.

## Turn them off

Switch off **Notifications on this device** in Notification settings. The core remembers your switches and mutes for when you turn them on again.

Do this on each device before you go back to a Nearhost older than 0.23.0. The older app has no switch for them.

`notifications: false` in the config is a different setting. It [silences the terminal](https://nearhost.dev/pr-preview/pr-207/docs/coding-agents/prompts-and-always-allow.md#turn-notifications-off) and leaves your devices alone.
