# mcbe-rs

Headless Minecraft Bedrock client foundation written in Rust. The workspace
contains `mcbe-rs-core` (reusable client logic) and `mcbe-rs-cli` (terminal tool).

## Current scope

- NetherNet **direct HTTP signaling** server query and transport connection.
- Bedrock network-settings negotiation, offline login, and interactive Microsoft
  device-code sign-in using `bedrock-rs` and `bedrock-services`.
- Print incoming packets in the CLI. Protocol version is currently pinned to
  `V2225` from `bedrock-rs`; it is not automatically negotiated. For online
  connections, the CLI queries the server first and uses its advertised game
  version for Minecraft services and signed client metadata, rejecting servers
  with a different protocol number.

This is an early client foundation, **not a fully compatible or playable
client**. LAN discovery, Xbox Live sessions,
resource packs, world initialization, chat, movement, and GUI are not yet
implemented. Offline login only works on servers that accept offline identities.
RakNet is not implemented; NetherNet is the primary transport.

```sh
cargo run -p mcbe-rs-cli -- query 127.0.0.1:19132
cargo run -p mcbe-rs-cli -- connect 127.0.0.1:19132 PlayerName
cargo run -p mcbe-rs-cli -- connect-online localhost:19132
```

The address must be a hostname or IP address and port of a NetherNet
HTTP-signaling endpoint. These commands do not work against a RakNet-only UDP
endpoint. An `online-mode=true` server requires `connect-online`. On the first
run, sign in using the displayed device code. Later runs reuse the saved
account and refresh credentials as needed. The cache is an **unencrypted**
`account.json` in `$XDG_STATE_HOME/mcbe-rs/` (or
`~/.local/state/mcbe-rs/`), protected by Unix `0700` directory and `0600`
file permissions. It contains a refresh credential: back it up and handle it
as a password, never commit or share it. Only one CLI process can use this
account cache at a time. Never share the sign-in code or paste account tokens
into a command line. Do
not disable authentication on a public server merely to use this experimental
client. For token logins, the core sends an `AuthenticationType`/`Token`
envelope without the legacy `Certificate` field. The NetherNet signaling and
Bedrock Login use the same P-384 key. Signed client metadata uses the selected
game version, a stable cached device ID and NetherNet's
`http://host:port:port` address format. These compatibility adjustments have
not yet been confirmed against a real dedicated server.

## WebUI: Bedrock entity rendering

```sh
npm run prepare-vanilla-packs
npm run dev:webui
```

The preparation script exports models, textures and Japanese translations from the
pinned Bedrock 1.26.60 [Resource Pack][vanilla-rp]. It requires `tar` when downloading
the pack; set `MCBE_RESOURCE_PACK_DIR` to use a local extracted copy. Generated
assets go under `public/vanilla-packs/` in WebUI and desktop. Run preparation
before building a production bundle that includes the vanilla assets.

The game view uses server hitboxes, movement, rotation and appearance metadata.
Player skins are loaded on demand; dropped items, projectiles, vehicles and
paintings are drawn in the same scene. The server decides gameplay outcomes.
The renderer supports cuboid models and common render-controller selectors
(such as variants, babies, tame textures and sheared models). Bedrock's full
Molang and animation-controller runtime, persona geometry, and server add-on
visuals are outside this renderer. Entities without compatible assets have a
built-in fallback.
The source repositories identify Mojang/Microsoft as the asset owners; check
their terms before redistributing a build containing the assets.

[vanilla-rp]: https://github.com/YozakuraStudios/MCBVanillaResourcePack
[vanilla-bp]: https://github.com/YozakuraStudios/MCBVanillaBehaviorPack

## HTTP and WebSocket API

Run `mcbe-rs-api --help` (or `cargo run -p mcbe-rs-api -- --help`) for the
[operation reference](crates/mcbe-rs-api/src/api-reference.txt), authentication,
request IDs, error codes and events. The same commands work over `POST /command`
and `GET /ws`. After authenticating, send `{"id":"check","op":"ping"}` and
`{"id":"ops","op":"api_info"}` to check an integration without logging in to
Bedrock.

The API only binds to loopback. Use an SSH forward or an authenticated TLS
reverse proxy for remote access. For an external API-only endpoint, set
`MCBE_API_DISABLE_SESSION_TOKEN=1` and also block `/session-token` at the
proxy; supply the API token explicitly from the client.

## Roadmap

1. Verify authenticated Login against a real server and add an OS keychain or
   encrypted storage backend for stronger account protection.
2. LAN discovery and additional NetherNet signaling modes.
3. Resource-pack exchange, world initialization, and player lifecycle.
4. Chat, input/movement, entities, inventory, and version-specific tests.
5. Optional RakNet transport and GUI integration.
