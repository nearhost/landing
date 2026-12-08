# Names for other devices

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-182/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-182/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-182/docs/getting-started/install.md.

Make nearhost.<domain> and your project names resolve on every device, with public DNS, Pi-hole or dnsmasq, Tailscale split DNS, MagicDNS subdomains or your router, and see the names Nearhost generates.

Every device needs to resolve `nearhost.<domain>` and `*.<domain>` to an address of the machine that runs the core, one the device can reach. Nearhost doesn't run a DNS server and doesn't need a particular one. Pick the setup below that matches your network.

Networked mode is for private networks only. Each setup here points a name at a private address, so keep the core on your LAN or your VPN.

The examples use the domain `lab.example.com` and a core at `192.168.1.20`. Swap in your own. Turn the core on first, as [turning it on](https://nearhost.dev/pr-preview/pr-182/docs/other-devices/turn-it-on.md) shows.

## What gets a name

The core's own page is at `nearhost.<domain>`, for example `https://nearhost.lab.example.com:6327`, on the web port. Your projects sit under the same domain, so one wildcard record covers all of them.

### Generated names

You don't have to write each name. Nearhost generates them, and never writes them to your config:

- The main route of a project gets its `.test` alias without `.test`, followed by the domain. `shop.test` becomes `shop.lab.example.com`.
- Other routes get their `.test` host with the dots turned into hyphens. `mail.storefront.test` becomes `mail-storefront.lab.example.com`.
- A route whose host is not a `.test` name, such as an alias you chose, gets no generated name. It keeps the name you gave it.

If you want a particular name, give the project an alias under the domain, such as `shop.lab.example.com`. For aliases, see [Multi-host projects](https://nearhost.dev/pr-preview/pr-182/docs/concepts/multi-host-projects.md).

### Passthrough names

A passthrough gets `p<port>-<origin>.<domain>`. The port is the dev server's port on its own machine. The origin is the server's name, or the machine's hostname for a local passthrough. A passthrough of port 5173 on a server called `box` is `p5173-box.lab.example.com`.

### Names that stay out of the hosts file

Names under the domain are never written to the hosts file. DNS answers for them, so every device, and the core's own machine, asks DNS. That's why the setups below matter.

The name `nearhost` is taken by the page. A project can't use `nearhost.<domain>`.

## Public DNS

Use this if you own the domain at a DNS host such as Cloudflare. It works on your LAN, and on any VPN that routes to the LAN, such as Tailscale with a subnet route.

1. Open the DNS settings for your domain at your DNS host.
2. Add an `A` record for `*.lab.example.com` that points at the core machine's LAN address, `192.168.1.20`.
3. Make sure the record is DNS only. Don't proxy it, since a proxy can't reach a private address.
4. If a name doesn't resolve on your network, check your router for rebind protection, below.

The address is private, so the record is useless to anyone outside your network. Give the core machine a fixed LAN address, or a reservation in your router, so the record stays right.

### Router rebind protection

Some routers drop a public DNS answer that points at a private address. This is called DNS rebind protection. If `nearhost.lab.example.com` fails to resolve while the record is right, this is the likely cause.

In your router's settings, find the rebind protection or DNS rebind option and add `lab.example.com` as an exception, or turn the protection off for it. Where that lives differs by router, and some routers have no such setting. In that case use one of the other setups here, or point your devices at a resolver you run.

## Pi-hole or dnsmasq

Use this if you run Pi-hole or dnsmasq and want the names to stay on your network. With no domain of your own, use a name under `home.arpa`, which is reserved for home networks, such as `lab.home.arpa`, with `certificates: ca`. Let's Encrypt can't issue for it. Use Pi-hole or dnsmasq for the name.

In the dnsmasq config, add one line:

```text
address=/lab.example.com/192.168.1.20
```

That answers `lab.example.com` and every name under it. Restart dnsmasq to apply it.

On Pi-hole, put the line in a file in `/etc/dnsmasq.d/`, such as `/etc/dnsmasq.d/02-nearhost.conf`, and restart the DNS service. Pi-hole v6 doesn't read that folder unless `misc.etc_dnsmasq_d` is on. Turn it on with `sudo pihole-FTL --config misc.etc_dnsmasq_d true`, or in Settings → All settings (expert mode) → Miscellaneous. Or put the line in `misc.dnsmasq_lines` on that same screen. Pi-hole's Local DNS Records screen has no wildcards, so it can't do this on its own.

Each device must use the Pi-hole or dnsmasq as its resolver. On your LAN, set it in your router's DHCP. Over a VPN, a device only asks it if the VPN says so. On Tailscale, set it as a nameserver or use the next setup.

## Tailscale split DNS

Use this on Tailscale, with a resolver that answers your domain, such as the Pi-hole or dnsmasq above.

1. Open the DNS page of the Tailscale admin console.
2. Add a nameserver: the address of the resolver that answers `lab.example.com`.
3. Restrict it to the domain `lab.example.com`. This is split DNS: only names under that domain go to that resolver.
4. Turn on "Override DNS servers" only if you want all lookups to go there. You don't need it for this.

Tailscale devices then ask your resolver for `lab.example.com` names and use their usual DNS for everything else. The resolver's answer is the core's Tailscale or LAN address, whichever your devices can reach.

## MagicDNS subdomains

Use this on Tailscale if you have no domain of your own. The `domain` is the core machine's tailnet name, and its subdomains resolve through Tailscale itself.

1. Make sure Tailscale is v1.96 or newer on the core machine and on each device.
2. Add the `dns-subdomain-resolve` node attribute for the core machine in the `nodeAttrs` section of your tailnet policy file. This may be gated per tailnet. If you can't turn it on, use another setup.
3. In the core's config, set `domain` to the machine's full tailnet name, such as `leto.tail1234.ts.net`, and set `certificates: ca`.

```yaml
network:
  domain: leto.tail1234.ts.net
  certificates: ca
```

`tailscale cert` can't issue wildcard certificates, so this setup needs `certificates: ca`, not `acme`. Each device then trusts the [local CA through a profile](https://nearhost.dev/pr-preview/pr-182/docs/other-devices/certificates.md).

## Router DNS

Use this if your router lets you add DNS entries. With no domain of your own, use a name under `home.arpa`, which is reserved for home networks, such as `lab.home.arpa`, with `certificates: ca`. Let's Encrypt can't issue for it. Use the router's DNS for the name.

1. Open your router's DNS or local DNS settings.
2. Add a wildcard entry for `lab.example.com` that points at `192.168.1.20`. Some routers call it a wildcard host, a domain override or a dnsmasq option.
3. Make sure your devices get the router as their DNS server. This is usual on a LAN.

This works on the LAN only, unless your VPN also uses the router as its DNS. Routers differ a lot, and some can't do wildcards. If yours can't, run Pi-hole or dnsmasq behind it.

## Check the name

`nearhost doctor` checks that `nearhost.<domain>` resolves to an address of the machine running the core. Its row is `Network name`. When it fails, the detail says the name does not resolve, or what it resolves to instead, and the fix reads:

```text
point `*.lab.example.com` at this machine's LAN address in your DNS (public DNS, Pi-hole, Tailscale split DNS or your router). See nearhost.dev/docs/other-devices/
```

The code is [`network.dns`](https://nearhost.dev/pr-preview/pr-182/docs/reference/errors.md#network.dns). The check runs on the core's machine, so a device on another network can still fail to resolve the name when the doctor passes. Test from the device itself by opening `https://nearhost.lab.example.com:6327` there. Next is [certificates](https://nearhost.dev/pr-preview/pr-182/docs/other-devices/certificates.md).
