# Nearhost from other devices

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-175/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-175/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-175/docs/getting-started/install.md.

Run one Nearhost core on an always-on machine and reach its web app and your projects from a tablet or a second computer on your network, once each device is paired.

Nearhost normally serves your projects to the machine it runs on. Networked mode lets one core serve them to other devices too: a tablet, a second laptop, a phone. The core usually runs on an always-on machine, such as a desktop or a home server. Paired devices on your local network or your VPN open Nearhost's [web app](https://nearhost.dev/pr-preview/pr-175/docs/other-devices/the-web-app.md) and your projects at real HTTPS names.

Networked mode is off by default. It is for private networks only: a home or office LAN, or a VPN such as Tailscale. Nearhost refuses a very wide `allow` range, so a core is never open to the whole internet. Don't try to expose it there.

If you leave it off, nothing changes. Projects keep their `.test` names, and the core serves only the machine it runs on.

## What it needs

Three things:

- A domain you control, such as `lab.example.com`. It doesn't have to be a public site. Nearhost serves names under it, like `nearhost.lab.example.com` for its own page. With no domain of your own, use a name under `home.arpa`, which is reserved for home networks, such as `lab.home.arpa`, with `certificates: ca` and Pi-hole, dnsmasq or router DNS. Let's Encrypt can't issue for it.
- A DNS answer that points `*.<domain>` at the machine running the core. Public DNS, a Pi-hole, Tailscale split DNS or your router can all do it.
- A certificate for those names. Nearhost can get a Let's Encrypt certificate through Cloudflare DNS, or run its own local certificate authority and give each device a profile to trust.

## The path through

The pages in this section follow the order you do things in:

1. Turn on networked mode in the core's config, and keep the core running.
2. Choose how names resolve, so each device finds `*.<domain>`.
3. Choose a certificate: Let's Encrypt, or the local CA and its profile.
4. Pair each device with `nearhost pair`.
5. Install the web app on the device.

Each step gets its own page: [turning it on](https://nearhost.dev/pr-preview/pr-175/docs/other-devices/turn-it-on.md), [names](https://nearhost.dev/pr-preview/pr-175/docs/other-devices/names.md), [certificates](https://nearhost.dev/pr-preview/pr-175/docs/other-devices/certificates.md), [pairing](https://nearhost.dev/pr-preview/pr-175/docs/other-devices/pairing.md) and [the web app](https://nearhost.dev/pr-preview/pr-175/docs/other-devices/the-web-app.md).

## One name everywhere

A project can have an alias under your domain, such as `shop.lab.example.com`. Use it on the core's machine as well as on other devices, and on a laptop that runs its own Nearhost. Then `APP_URL`, OAuth callbacks and links in emails are the same wherever you open the project, and nothing needs changing when you switch device. For aliases and a project's main name, see [Multi-host projects](https://nearhost.dev/pr-preview/pr-175/docs/concepts/multi-host-projects.md).

You don't have to write every name yourself. Nearhost generates them:

- The main route of a project gets its `.test` alias without `.test`, followed by the domain. `shop.test` becomes `shop.lab.example.com`.
- Other routes get their `.test` host with the dots turned into hyphens.
- A passthrough gets `p<port>-<origin>.<domain>`. The origin is the server's name, or the machine's hostname for a local passthrough.

Generated names are never written to your config. Names under the domain also stay out of your hosts file, since DNS answers for them.

The project name `nearhost` is taken: `nearhost.<domain>` is Nearhost's own page on the network.

## Who skips pairing

A device must be paired before it can open Nearhost's page or your projects. Three kinds of request skip pairing:

- Requests from the machine itself over loopback.
- Requests from the machine's own addresses.
- Requests from a local project's `docker_clients` ranges.

Everything else on the network is asked to pair. Nothing is open to a device just because it is on your network.

## More

[Coding agents](https://nearhost.dev/pr-preview/pr-175/docs/coding-agents.md) work the same on a networked core. An agent that finds Nearhost on more than one machine asks you which to use.
