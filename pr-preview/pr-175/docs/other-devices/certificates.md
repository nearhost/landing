# Certificates for other devices

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-175/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-175/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-175/docs/getting-started/install.md.

Choose Let's Encrypt through Cloudflare DNS, or the local CA and its profile, so each device trusts nearhost.<domain> and your project names over HTTPS.

Devices need to trust the HTTPS certificate for `nearhost.<domain>` and your projects. Nearhost has two ways to give them one. Set it with `certificates:` in the `network:` section, as [turning it on](https://nearhost.dev/pr-preview/pr-175/docs/other-devices/turn-it-on.md) shows.

Networked mode is for private networks only. Neither choice makes a core public.

| Choice | What you need                                               | What each device does                      |
| ------ | ----------------------------------------------------------- | ------------------------------------------ |
| `acme` | A domain whose DNS is at Cloudflare, and a Cloudflare token | Nothing. Let's Encrypt is already trusted. |
| `ca`   | Nothing                                                     | Installs and trusts a profile once.        |

Without a domain at Cloudflare, use `ca`. It needs no account, and it works with every [names](https://nearhost.dev/pr-preview/pr-175/docs/other-devices/names.md) setup.

## `acme`: Let's Encrypt

Nearhost asks Let's Encrypt for a certificate for `*.<domain>` over the DNS challenge. The challenge only writes a TXT record at Cloudflare, so the names themselves stay on your private network. Devices trust the result already, so there is nothing to install.

1. In Cloudflare, create an API token with the permission Zone → DNS → Edit, for the zone of your domain.
2. Set the config:

   ```yaml
   network:
     domain: lab.example.com
     certificates: acme
     acme:
       dns: cloudflare
   ```

3. Save the token on the core's machine:

   ```sh
   nearhost network token
   ```

   ```text
   DNS provider token:
   Saved the DNS token.
   ```

You can also pipe it in, which keeps it out of your shell history:

```sh
printenv CF_DNS_TOKEN | nearhost network token
```

With `acme`, `nearhost pair` has no profile step, and Nearhost serves no profile over HTTP. The device already trusts the certificate.

Nearhost reads the token from the `dns-token` file in its data folder first, then from the `NEARHOST_DNS_TOKEN` environment variable. To remove the file, run `nearhost network token --clear`.

Cloudflare is the only provider so far. If you use another DNS provider, [ask for yours](https://github.com/nearhost/nearhost/issues) and say which.

### When it can't get a certificate

With no usable token, Nearhost falls back to the local CA. The page still works, but each device must trust the profile below. `nearhost doctor` shows `Network DNS token` with a fix, and [`network.no-token`](https://nearhost.dev/pr-preview/pr-175/docs/reference/errors.md#network.no-token) is the code. A token that doesn't look right gives "DNS token looks wrong" and the same fallback.

Names more than one label deep under the domain, such as `a.b.lab.example.com`, aren't covered by a `*.lab.example.com` certificate, so they use the local CA. The generated names, like `mail-storefront.lab.example.com`, have one label and are covered.

### Check the expiry

`nearhost doctor` shows the certificate on its `Network certificate` row, for example `Let's Encrypt, expires 2027-03-01`. Renewal is automatic. `nearhost status` shows `(Let's Encrypt)` on the `Network:` line when it works. A problem has the code [`network.cert`](https://nearhost.dev/pr-preview/pr-175/docs/reference/errors.md#network.cert).

## `ca`: the local CA and its profile

With `certificates: ca`, the core signs names with its own certificate authority. Each device must trust that authority once. Nearhost serves a configuration profile for it over plain HTTP, at the machine's network addresses. It is served without pairing, so a device can install it before it pairs. It is served only to devices on the networks in `allow`. Others get no answer.

`nearhost doctor` prints where to get it:

```text
local CA (install the profile on each device from http://192.168.1.20/profile.mobileconfig)
```

### On an iPhone or iPad

1. Run `nearhost pair` on the core's machine. It prints the profile address on the machine's main network address first, with a QR code. On the device, scan the QR code in the Camera app, or open `http://192.168.1.20/profile.mobileconfig` in Safari.
2. Allow the download when it asks. The profile is called "Nearhost: Nearhost Local CA".
3. Open Settings. Tap "Profile Downloaded", or find it under General → VPN & Device Management. Tap More Details and check that the SHA-256 fingerprint matches the one `nearhost pair` printed. If it doesn't, don't install the profile.
4. Install the profile. Enter your passcode if asked.
5. Turn on trust for it. Go to Settings → General → About → Certificate Trust Settings and switch on "Nearhost Local CA".

Installing the profile alone isn't enough. Without the trust switch in step 5, the device still rejects the certificate.

The profile address uses plain HTTP, not HTTPS. The device doesn't trust Nearhost's certificate yet, so an HTTPS address would only give it a warning. Plain HTTP is safe here because the fingerprint is the check: if anything changed the profile on the way, the fingerprint wouldn't match. The profile holds only the public certificate, no secrets.

The address is the machine's own network address, such as `192.168.1.20`. A port follows it only when the core's HTTP port isn't 80. When the machine has more than one address, `nearhost pair` lists the others under "Or, on another network:". Use the one the device can reach.

Do this before you pair the device, so the page opens without a warning.

### On other devices

The profile is made for iPhone and iPad. On another device, trust the Nearhost local CA in that device's own certificate store, then check that `https://nearhost.lab.example.com:6327` opens with no warning.

### On the core's machine

On the machine that runs the core, nothing changes. The local CA is already trusted in that machine's stores, and it covers every alias, including names under the base domain.
