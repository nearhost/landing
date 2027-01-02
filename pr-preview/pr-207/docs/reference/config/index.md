# config.yaml

> For AI agents: the full Nearhost documentation index is at https://nearhost.dev/pr-preview/pr-207/llms.txt. Every docs page is also available as Markdown: replace the trailing slash with `.md`, so https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install/ becomes https://nearhost.dev/pr-preview/pr-207/docs/getting-started/install.md.

Every key in the Nearhost configuration file.

The file is `~/.config/nearhost/config.yaml`, or `%APPDATA%\nearhost\config.yaml` on Windows, or `$XDG_CONFIG_HOME/nearhost/config.yaml` when that variable is an absolute path. `--config <file>` points any command at another file.

Nearhost writes the file whenever you add or change something in the interface, or run `nearhost add`, `nearhost export`, `nearhost preset` or `nearhost preset registry`. The running Nearhost writes it too, in the background or under `nearhost up`, when a project's `.nearhostrc` has changed in a way that needs no approval. It reads the file again first, so hand edits are kept, but comments and formatting are not.

```yaml
servers:
  - name: mini # free text; "local" is reserved and implicit
    ssh_host: mini # alias from ~/.ssh/config, or user@host
projects:
  - name: myapp
    server: mini
    path: /home/dev/code/myapp
    alias: myapp.test # the main name: <name>.test, or any domain
    enabled: true # start automatically when Nearhost launches
    routes:
      - port: 8080 # port on the server
        role: web # web | loopback | ignore
        label: 'app (APP_PORT)'
      - port: 5173
        role: loopback
        label: 'Vite (vite.config)'
      - port: 5432
        role: ignore
        label: 'db'
registries:
  - alias: nearhost
    repo: nearhost/presets
presets:
  - name: nearhost/vite
    ref: e6c0be9e14dc89ec5c19bb1bc7d155c1029c298d
    sha256: 024643158cc1d55819e3f62d9d3e429cc8b15dae396cf036db9d573815c9d80e
```

## Keys

| Key                         | Type    | Meaning                                                                                                                                                                                                       |
| --------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `servers[].name`            | string  | Free text. `local` is reserved.                                                                                                                                                                               |
| `servers[].ssh_host`        | string  | An alias from `~/.ssh/config`, or `user@host`. For another port, use an alias with `Port`.                                                                                                                    |
| `projects[].name`           | string  | The project name.                                                                                                                                                                                             |
| `projects[].server`         | string  | The `name` of a server, or `local`.                                                                                                                                                                           |
| `projects[].path`           | string  | The project directory on that server.                                                                                                                                                                         |
| `projects[].alias`          | string  | The project's main name, served over HTTPS. `<name>.test` unless you change it. See below.                                                                                                                    |
| `projects[].enabled`        | boolean | Start the project automatically when Nearhost launches.                                                                                                                                                       |
| `projects[].routes[].port`  | integer | The port on the server.                                                                                                                                                                                       |
| `projects[].routes[].role`  | string  | One of `web`, `loopback` or `ignore`.                                                                                                                                                                         |
| `projects[].routes[].label` | string  | Optional. A description, usually from discovery.                                                                                                                                                              |
| `projects[].routes[].hosts` | list    | Optional, web routes only. More names to serve the route at: exact names or wildcard patterns.                                                                                                                |
| `projects[].nearhostrc`     | map     | Written by Nearhost: the project's `.nearhostrc` as Nearhost last applied it. Do not edit it.                                                                                                                 |
| `registries[].alias`        | string  | The name a registry's presets are known by, as in `nearhost/vite`.                                                                                                                                            |
| `registries[].repo`         | string  | The registry's GitHub repository, as `owner/name`.                                                                                                                                                            |
| `registry_prompt`           | boolean | `false` stops Nearhost offering to trust the official registry. Absent means ask.                                                                                                                             |
| `notifications`             | boolean | `false` stops the terminal notification when an agent asks for a project, preview, document or media. Absent means on.                                                                                        |
| `keep_running`              | boolean | What quitting does to a Nearhost that the interface started, while no other interface is open on it: `true` leaves it running in the background, `false` stops it. Absent means `q` asks and Ctrl-C stops it. |
| `network`                   | map     | Optional. Turns on networked mode. See [The network section](#the-network-section).                                                                                                                           |
| `web_app`                   | boolean | An older key, at the top level. It is still accepted, and ignored: every core serves the [web app](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/the-web-app.md).                                                                         |
| `presets[].name`            | string  | An enabled preset: `<registry>/<name>`, or a plain name for a local file.                                                                                                                                     |
| `presets[].ref`             | string  | For a registry preset, the commit it was installed from.                                                                                                                                                      |
| `presets[].sha256`          | string  | For a registry preset, the hash of its file.                                                                                                                                                                  |

Use `nearhost preset` and `nearhost preset registry` rather than editing `registries` and `presets` by hand. See [Presets and registries](https://nearhost.dev/pr-preview/pr-207/docs/concepts/presets-and-registries.md).

## The network section

`network:` turns on [networked mode](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/turn-it-on.md), which serves Nearhost's page and your projects to paired devices on a private network. It is on when the section has a `domain`, and applies when you save the file.

```yaml
network:
  domain: lab.example.com
  certificates: acme # acme | ca
  acme:
    dns: cloudflare
  allow:
    - 192.168.1.0/24
  open_locally: false
```

| Key                    | Type    | Meaning                                                                                                                                                                                                    |
| ---------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `network.enabled`      | boolean | On when the section has a `domain`. `false` turns it off and keeps the rest.                                                                                                                               |
| `network.domain`       | string  | Required. A domain you control, such as `lab.example.com`. It cannot be `localhost`, `test` or a name under them.                                                                                          |
| `network.certificates` | string  | `acme` or `ca`. The default is `ca`. See [Certificates](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/certificates.md).                                                                                                                |
| `network.acme.dns`     | string  | Required with `certificates: acme`: the `acme:` block with `dns: cloudflare`, the only provider. The token is saved with [`nearhost network token`](https://nearhost.dev/pr-preview/pr-207/docs/reference/cli.md#nearhost-network-token).          |
| `network.allow`        | list    | Client address ranges, as CIDRs. The default is `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `100.64.0.0/10` and `fc00::/7`. A range must be `/8` or narrower for IPv4, and `/7` or narrower for IPv6. |
| `network.open_locally` | boolean | Whether a networked core also opens links in a browser on its own machine. The default is `false`: links show in the app.                                                                                  |

While `network.domain` is set, a project whose main name or route host is `nearhost.<domain>` is refused with `project "<name>": nearhost.<domain> is Nearhost's own page on the network; choose another name`. The other messages:

- `network needs a domain, such as lab.example.com`
- `network domain "<domain>" must be a real domain you control, not a name that only resolves on this machine`
- `certificates: acme needs an acme: block with dns: cloudflare`
- `acme dns "<name>" is not supported, only cloudflare is`
- `allow entry "<range>" is too wide: a range must be /<n> or narrower, so a core is never open to the whole internet`

[Errors](https://nearhost.dev/pr-preview/pr-207/docs/reference/errors.md#networked-mode-and-paired-devices) lists the codes networked mode reports.

## Main name

`projects[].alias` is the project's main name: the address Nearhost shows, prints after `nearhost add` and gives to agents. It is `<name>.test` by default. It can be any one exact domain instead, such as `app.local.example.com`.

A main name must be lowercase. It cannot be a wildcard pattern, `localhost`, `nearhost.localhost` or an IP address.

A main name that does not end in `.test` is a real domain, so it needs your approval before it goes live. Typing it with `nearhost add --alias` approves it. `nearhost add` asks in the terminal about a name from a `.nearhostrc` that you did not type. When a `.nearhostrc` or an agent proposes one later, it waits for you in the interface, and the old name keeps serving until you approve.

The hosts file treats the two kinds differently:

- A `.test` name is written to `/etc/hosts` for every project, enabled or not.
- Any other name is written only while its project is enabled, and unless DNS already resolves it only to this machine's loopback address. A disabled project does not hide the real site.

A project has one main name. If you switch to a real domain, the `<name>.test` address stops working.

A project's `.nearhostrc` can set the main name with `alias:`, filled from the project's `.env` so each worktree can have its own. `nearhost add --alias` wins over the file, and the file wins over `<name>.test`. See [`.nearhostrc`](https://nearhost.dev/pr-preview/pr-207/docs/reference/nearhostrc.md#keys).

## Validation

- Server names are unique, each server has a host, and `local` is not used as a name. A host may not start with `-`, which `ssh` would read as an option.
- Project names are unique, and each project's server exists.
- Aliases are unique across projects, ignoring case. An alias that is not a valid main name does not start, and `nearhost doctor` reports it.
- Each project has at least one `web` route. The first is served at the main name. Every other web route needs at least one host. Ports are from 1 to 65535.
- Only web routes have hosts, and a project serves each host once.
- `docker_clients` in a `.nearhostrc` works only for projects on `local`.
- Loopback ports are unique across enabled projects.
- Registry aliases are lowercase letters, digits and single hyphens. Registry aliases and repositories are each unique. Each preset's registry is trusted. Registry presets have `ref` and `sha256`, and local ones do not.

If the file is not valid YAML, or breaks a rule above, Nearhost does not start, and names the file, the problem and, for YAML, the line. A Nearhost already running keeps serving the last good config and says so in its log and the interface. `nearhost doctor` reports either without exiting.

A key Nearhost does not know, such as a misspelt one, does not stop Nearhost. But Nearhost refuses to save the file, from the interface or any command, until you fix or remove the key, so that saving does not delete it. The refusal names the file, each key and its line, with the code `config.unknown-keys`. `nearhost doctor` names each such key and its line.

## Beside the config

The folder that holds `config.yaml` also holds:

- `presets/`: installed presets
- `registry/`: each trusted registry's cached index
- `run/`: the SSH control sockets, the background Nearhost's control socket and the lock that keeps a second Nearhost from starting
- `core.log`: the background Nearhost's log, set aside as `core.log.1` once it passes 5 MiB
- `grants.json`: the coding agents' Always allow grants
- `config.yaml.lock`: held while a command or the interface changes the config, so two never save over each other. Leave it in place. From Nearhost 0.8.0.

The proxy's storage, including the local certificate authority, is not in this folder. It is the `caddy` folder in Nearhost's data directory: `~/Library/Application Support/nearhost/caddy` on macOS, `~/.local/share/nearhost/caddy` on Linux and `%LOCALAPPDATA%\nearhost\caddy` on Windows, or `$XDG_DATA_HOME/nearhost/caddy` on any of them when that variable is set to an absolute path. Nearhost 0.7 and earlier kept it beside the config. See [The local CA](https://nearhost.dev/pr-preview/pr-207/docs/concepts/tls-and-the-proxy.md#the-local-ca).

The data directory also holds what [notifications](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/notifications.md) need, readable only by you: `notifications.json`, the history; `push.json`, the push keys, and each device's subscription and settings; and `notify-tokens.json`, the hashes of senders' tokens, with `notify-tokens-used.json`, when each was last used. On a [linked machine](https://nearhost.dev/pr-preview/pr-207/docs/other-devices/link-two-machines.md), `link.json` holds the other machine's name and address and the secret for calling it. Don't edit it: `nearhost link` and `nearhost unlink` do.

## The local server

The `local` server always exists and needs no configuration. It does not appear under `servers`, and it may not be removed or renamed. A route on it is `web` or `ignore`, because a loopback forward would point the port at itself.

See [Routes and roles](https://nearhost.dev/pr-preview/pr-207/docs/concepts/routes-and-roles.md).
