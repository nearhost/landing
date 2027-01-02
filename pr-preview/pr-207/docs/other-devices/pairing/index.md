# Pairing devices and signing in to sites

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-207/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install.md.

Pair a tablet or second computer with nearhost pair, list and revoke devices, and see how a paired device is signed in to your projects.

A device must be paired before it can open Nearhost's page or your projects. Pairing gives the device a cookie that proves it is yours. You pair each device once, from the machine that runs the core.

Networked mode must be on first. See [turning it on](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md). If your certificates use `ca`, `nearhost pair` shows the profile address first. Install the profile on the device before you pair it, as [certificates](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/certificates.md) shows, so the pages open without a warning.

## Pair a device

On the machine that runs the core:

```sh
nearhost pair
```

```text
Install the certificate profile first, so the device trusts Nearhost:
  http://192.168.1.20/profile.mobileconfig
Or, on another network:
  http://10.0.0.20/profile.mobileconfig

<QR code for the first URL>

Check that the fingerprint iOS shows under More Details is:
  3A 9F 07 C2 5B E1 84 6D 10 F7 2C A9 D3 48 BE 65 91 0A 7E C4 22 F8 5D B0 6A 17 E9 83 CC 3F 54 D2

Open this on the device:
  https://nearhost.lab.example.com:6327/pair/K7M2QX9P

Or go to the page and type the code: K7M2QX9P

Waiting for the device. The code works once and expires in 10 minutes.
```

The first lines, down to the fingerprint, appear only with `certificates: ca`. They give the address of the certificate profile, which the device installs before it pairs. The device doesn't trust Nearhost's certificate yet, so that address is plain HTTP, and the fingerprint is how you check the profile is the right one. A QR code for the first address follows it. A second QR code for the pairing address follows the code. On a terminal both print. Pass `--qr` to print them when the output isn't a terminal.

The code is 8 characters, from letters and digits that are hard to mix up. It works once. If nobody uses it within 10 minutes, `nearhost pair` exits with an error and you run it again:

```text
The pairing code expired before a device used it.
```

You have two ways to use it on the device:

- Scan the QR code, or open the address.
- Go to `https://nearhost.<domain>:6327/pair` and type the code under "Pairing code".

The pair page says "Pair this device" and "With Nearhost on" followed by the machine's name. It asks for a name for the device, then you tap Pair. When it works, `nearhost pair` prints `Paired "iPad".` and exits.

A wrong, used or expired code gives [`pair.code-invalid`](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#pair.code-invalid). Run `nearhost pair` for a new one.

### On an iPhone or iPad

Safari and an app added to the Home Screen keep separate cookies, so a device paired in one isn't paired in the other.

1. Pair in Safari first, with the QR code, the address or the code.
2. Then add Nearhost to your Home Screen from Safari. The pair page says it too: "Pair here, then add Nearhost to your Home Screen. It stays paired."

If you add Nearhost to the Home Screen before you pair, the installed app starts unpaired. To pair an installed app, open it and type the code from `nearhost pair` on its pair page. You don't need to go back to Safari.

### On Android and computers

Pair in the browser, and install the [web app](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/the-web-app.md) from there if you want it.

## The device name

The pair page suggests a name from the browser, such as "iPhone", "iPad", "Android phone", "Android tablet", "Chromebook", "Mac", "Windows PC" or "Linux PC". You can change it. Names are up to 64 characters. If another device already has the name, the new one gets " 2" added.

## List and revoke devices

```sh
nearhost devices
```

```text
NAME    PAIRED      LAST SEEN   FROM
iPad    2026-12-01  2 min ago   192.168.1.40
```

The columns are `NAME`, `PAIRED`, `LAST SEEN` and `FROM`. With no devices, it says "No devices are paired. Pair one with `nearhost pair`."

To unpair one:

```sh
nearhost devices revoke iPad
```

```text
Revoked "iPad".
```

A name that isn't paired gives `No paired device is called "iPad".` and [`devices.unknown`](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#devices.unknown).

A revoked device's next request is refused and sent back to the pair page. It stays out until you pair it again.

You can also do it in the web app. Open "Paired devices" on any paired device. Every other device has a Revoke button, and a confirmation says it "will need to pair again". The device you hold has an Unpair button, which signs it out. Revoking in the app needs the app to be connected to the core.

## Pair the Herdr panel

The [Herdr panel](https://nearhost.dev/pr-preview/pr-207/docs/guides/show-nearhost-in-herdr.md#when-nearhost-runs-on-another-machine) pairs with a core on another machine the way a browser does. Run `nearhost pair` there, paste the link into the panel's **Connect to another machine…** form and press **Pair**.

`nearhost devices` lists the panel by the name you gave it, "Herdr on" followed by the computer's short host name unless you changed it.

When you open a project, the page or something in Files from the panel, it signs the browser on the panel's computer in as the same device, with a one-time link. So revoking the panel with `nearhost devices revoke` signs out the panel and every browser it signed in. A browser you paired on its own keeps its own device and stays paired.

## Sites behind pairing

Your projects at names under the domain are open to paired devices only. A device doesn't pair separately for each site.

On the first visit to a site, the device has no cookie for it yet. Nearhost sends it to the page's `/auth`, which checks the device and sends it back to the site's own `/.nearhost/auth` with a one-time link. That sets a cookie for that site, and the site opens. You see a short redirect and nothing else.

- The link lasts 60 seconds and works once.
- The cookies are `__Host-nearhost-device` and `__Host-nearhost-site`. They last 400 days.
- Nearhost removes them from each request before it reaches your app, so your app never sees them.

Each new site gets this once per device.

## When it fails

A WebSocket to a site before the device's first visit gets a 401. The message is "This site is open to paired devices only", with "Open the site in the browser first, so Nearhost can sign this device in." Other background requests, such as a fetch, are sent to sign in, and a background request usually can't follow that. Open the site's address in a browser on the device. After that, the calls work. The code is [`pair.needed`](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#pair.needed).

A sign-in link that is used again, or older than 60 seconds, gives a 403: "That sign-in link has been used or has expired". Open the site again to get a new link. The code is [`pair.link-used`](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#pair.link-used).

Ten wrong tries in 10 minutes from one device, counting wrong pairing codes and failed sign-in links, gives a 429: "Too many wrong tries from this device". Wait ten minutes, then try again. The code is [`pair.too-many-tries`](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#pair.too-many-tries).

If Nearhost's page isn't being served, devices can't pair, and sites say so with [`pair.unavailable`](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#pair.unavailable). A sign-in to an address outside the domain is refused with [`pair.bad-target`](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#pair.bad-target).
