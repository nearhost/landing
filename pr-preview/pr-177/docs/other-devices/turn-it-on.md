# Turn on networked mode

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-177/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-177/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-177/docs/getting-started/install.md.

Add a network section to the config of the machine that runs the core, choose a domain and a certificate source, and check it with nearhost status and nearhost doctor.

Networked mode is a `network:` section in the core's `config.yaml`. Put it on the machine that runs the core, the one that stays on. The core applies it when you save the file, so you don't restart anything.

Networked mode is for private networks, such as a home or office LAN or a VPN like Tailscale. Nearhost never opens a core to the whole internet, and you shouldn't try to.

## The smallest config

```yaml
network:
  domain: lab.example.com
  certificates: ca
```

The section is on as soon as it has a `domain`. `certificates: ca` makes Nearhost run its own certificate authority, so you need no account anywhere. The other choice is `acme`, below. [Certificates](https://nearhost.dev/pr-preview/pr-177/docs/other-devices/certificates.md) compares the two. Nearhost then serves its own page at `https://nearhost.lab.example.com:6327`, on the web port (`--web-port` changes it), and your projects under the same domain.

Nothing resolves `lab.example.com` for you yet. Each device needs DNS to point `*.lab.example.com` at this machine, which the [names page](https://nearhost.dev/pr-preview/pr-177/docs/other-devices/names.md) covers.

## The keys

| Key            | What it does                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`      | On when the section has a `domain`. Set `enabled: false` to turn it off and keep the rest of the section.                                             |
| `domain`       | Required. A domain you control, such as `lab.example.com`.                                                                                            |
| `certificates` | `acme` or `ca`. The default is `ca`.                                                                                                                  |
| `acme`         | A block for `certificates: acme`. It takes `dns: cloudflare`, the only provider.                                                                      |
| `allow`        | The client address ranges, as CIDRs. See [Who may connect](#who-may-connect).                                                                         |
| `open_locally` | Whether the core opens links in a browser on its own machine. The default is `false`. See [Links on the core's machine](#links-on-the-cores-machine). |

With `certificates: acme`, Nearhost gets a Let's Encrypt certificate by proving it owns the domain through Cloudflare DNS:

```yaml
network:
  domain: lab.example.com
  certificates: acme
  acme:
    dns: cloudflare
```

The domain must be one whose DNS Cloudflare runs. The core also needs a token for it, which the next section covers.

The older `web_app` key is still accepted, and ignored. Every core serves the [web app](https://nearhost.dev/pr-preview/pr-177/docs/other-devices/the-web-app.md) now.

## The DNS token

Only `certificates: acme` needs a token. Save a Cloudflare token with Zone → DNS → Edit on your domain:

```sh
nearhost network token
```

```text
DNS provider token:
Saved the DNS token.
```

Paste the token at the prompt. Nearhost keeps it in a `dns-token` file in its data folder. To remove it:

```sh
nearhost network token --clear
```

```text
Removed the DNS token.
```

Without a `dns-token` file, Nearhost reads the `NEARHOST_DNS_TOKEN` environment variable. The file comes first. A token that isn't 20 or more letters, digits, hyphens and underscores gives "DNS token looks wrong", and Nearhost serves with its local CA until you fix it.

## Who may connect

`allow` lists the address ranges a device may connect from. Leave it out and Nearhost allows the private ranges:

```yaml
network:
  domain: lab.example.com
  allow:
    - 10.0.0.0/8
    - 172.16.0.0/12
    - 192.168.0.0/16
    - 100.64.0.0/10
    - fc00::/7
```

Those five are the default: the three private IPv4 ranges, the range Tailscale uses, and IPv6 unique-local addresses. Set `allow` to narrow it, for example to `192.168.1.0/24`.

A range can be no wider than `/8` for IPv4 and `/7` for IPv6. This keeps a core from being open to the whole internet, whatever the file says. A range that is too wide is refused:

```text
allow entry "0.0.0.0/0" is too wide: a range must be /8 or narrower, so a core is never open to the whole internet
```

A device in range still has to be paired before it gets anything.

## Links on the core's machine

By default a networked core opens nothing in a browser on its own machine. Links show in the web app on your paired device instead. `nearhost doctor` says so on its `Browser` row: "opens nothing here: links show in the app".

Set `open_locally: true` if you also use the core's machine directly and want links to open there:

```yaml
network:
  domain: lab.example.com
  open_locally: true
```

## On Windows: the firewall

Windows Firewall blocks other devices from reaching a program that nobody has allowed. Run this once, in a terminal on the core's machine:

```sh
nearhost network firewall
```

It adds an inbound rule called `Nearhost` for the private and domain network profiles, and Windows asks you to confirm it. Choose Yes. It prints:

```text
Added the firewall rule. Once networked mode is on, other devices on private
networks can reach Nearhost.
```

Run again with the rule in place, it says `The firewall rule is already in place.` If you decline the Windows prompt, it says to run it again and choose Yes.

Until the rule exists, the core waits and shows "waiting for the firewall rule" in `nearhost status`. It looks again every 30 seconds, so it starts to serve the network soon after you add the rule. On macOS and Linux, `nearhost network firewall` says there is nothing to do. On Linux, a host firewall such as firewalld or ufw may still block port 443 and the web port, so allow them for your LAN or VPN.

## Check that it works

`nearhost status` shows the network on its own line, after the page:

```text
Page: https://nearhost.localhost:6327
Network: https://nearhost.lab.example.com:6327 (local CA)
```

The parentheses say where the certificate comes from: `Let's Encrypt` or `local CA`. A problem adds a warning, such as `(warning: waiting for the firewall rule)`. When the core doesn't serve the network, the line reads `Network: off (<reason>)`. Each project also gets a `NETWORK` column with its name on the domain.

`nearhost doctor` checks what networked mode needs and shows a fix beside each problem:

| Row                   | What it checks                                                                                                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Network DNS token`   | With `certificates: acme`, that a token exists. The fix is to run `nearhost network token` and paste a Cloudflare token with Zone → DNS → Edit.                                                              |
| `Network name`        | That `nearhost.<domain>` resolves to an address of this machine. The fix is to point `*.<domain>` at this machine's LAN address in your DNS: public DNS, Pi-hole, Tailscale split DNS or your router.        |
| `Network page`        | That the core serves its page. Networked mode needs it, so don't start the core with `--web-port 0`.                                                                                                         |
| `Network certificate` | Where the page's certificate comes from. For the local CA it prints `local CA (install the profile on each device from http://<address>/profile.mobileconfig)`. For Let's Encrypt it prints the expiry date. |
| `Network firewall`    | On Windows, that the rule is in place. The fix is to run `nearhost network firewall`.                                                                                                                        |

Each failure has a code you can look up in [Errors](https://nearhost.dev/pr-preview/pr-177/docs/reference/errors.md): [`network.no-token`](https://nearhost.dev/pr-preview/pr-177/docs/reference/errors.md#network.no-token), [`network.dns`](https://nearhost.dev/pr-preview/pr-177/docs/reference/errors.md#network.dns), [`network.no-page`](https://nearhost.dev/pr-preview/pr-177/docs/reference/errors.md#network.no-page), [`network.cert`](https://nearhost.dev/pr-preview/pr-177/docs/reference/errors.md#network.cert) and [`network.firewall`](https://nearhost.dev/pr-preview/pr-177/docs/reference/errors.md#network.firewall).

## Keep it running

Devices can only reach a core that is running, so run it as a service that starts at login:

```sh
nearhost service install
```

It uses launchd on macOS, a systemd user service on Linux and a logon task on Windows. [Run Nearhost in the background](https://nearhost.dev/pr-preview/pr-177/docs/guides/run-in-the-background.md#start-it-at-login) covers what it writes and how it restarts.

On a headless Linux machine, with nobody logged in, a systemd user service starts at boot only if lingering is on. Run `loginctl enable-linger` once to turn it on. That is how systemd works, and Nearhost doesn't turn it on for you.

## Messages you may meet

The core checks the section when it reads the file. A problem is reported with the key it belongs to.

- `network needs a domain, such as lab.example.com`: the section has no `domain`.
- `network domain "lab.test" must be a real domain you control, not a name that only resolves on this machine`: the domain is `localhost`, `.localhost`, `test` or `.test`. Those names only work on one machine, so devices can't use them. Use a domain you control.
- `certificates: acme needs an acme: block with dns: cloudflare`: add the `acme:` block shown above.
- `acme dns "route53" is not supported, only cloudflare is`: Cloudflare is the only DNS provider.
- `certificates "letsencrypt" must be acme or ca`: `certificates` is `acme` or `ca`.
- `allow entry "10.0.0.0" is not a CIDR range such as 192.168.0.0/16`: write the entry as a range, such as `10.0.0.0/8`.
- `allow entry "0.0.0.0/0" is too wide: a range must be /8 or narrower, so a core is never open to the whole internet`: narrow the range. For an IPv6 range the limit is `/7`.
- `project "shop": nearhost.lab.example.com is Nearhost's own page on the network; choose another name`: the project's alias or one of its route hosts is `nearhost.<domain>`. Change it.

A device that isn't paired gets nothing, so the next steps are [names](https://nearhost.dev/pr-preview/pr-177/docs/other-devices/names.md), [certificates](https://nearhost.dev/pr-preview/pr-177/docs/other-devices/certificates.md) and [pairing](https://nearhost.dev/pr-preview/pr-177/docs/other-devices/pairing.md).
