<div align="center">
  <img src="assets/Bedrock.webp" alt="mcbe-rs" width="128" height="128" />
  <h1>mcbe-rs</h1>
  <p>A Minecraft Bedrock Edition client written in Rust, with a CLI, 3D WebUI, OBS stream view, and HTTP/WebSocket/MCP control API.</p>
  <p>
    <a href="README.md">English</a> |
    <a href="README.ja.md">日本語</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/rust-2024%20edition-orange" alt="Rust 2024 Edition" />
    <img src="https://img.shields.io/badge/bedrock-protocol%20v2259-green" alt="Bedrock Protocol V2259" />
    <img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License Apache-2.0" />
  </p>
</div>

## Overview

> [!WARNING]
> Use `mcbe-rs` only for personal and experimental purposes. Do not use it on public servers.

`mcbe-rs` connects to Minecraft Bedrock Edition servers and friend worlds without running the official game client. You can control the player from a terminal, play or spectate in a browser-based 3D WebUI, drive the bot from an AI agent over MCP, or capture the player view in OBS.

The client uses NetherNet as its primary transport (HTTP signaling for dedicated servers, LAN UDP discovery for local worlds, and Xbox Live Player Messaging WebSocket signaling for friend worlds). Protocol support is currently pinned to `V2259` (Bedrock `1.26.70`) from `bedrock-rs`.

## What it supports

- Direct server connections over NetherNet HTTP signaling (both offline login and Microsoft device-code online login).
- Xbox Live friend world and LAN NetherNet world discovery and joining, from the CLI, HTTP/MCP API, or WebUI title screen.
- World decoding and gameplay state tracking: sub-chunks, biome color blending, collision physics, inventory and containers, crafting, mining, block placement, entities, and creative flight.
- Browser 3D WebUI built with Three.js and React, bundled directly into `mcbe-rs-api`, plus a Tauri desktop wrapper.
- Local control API over HTTP (`POST /command`), WebSocket (`GET /ws`), and Streamable HTTP / stdio MCP (`/mcp`) for automation and LLM agents.
- Optional OBS streaming sidecar (`mcbe-rs-stream`) with a control panel and clean Browser Source 3D viewport.

## Project layout

| Path | Purpose |
| --- | --- |
| `crates/mcbe-rs-core` | Bedrock session, NetherNet and Xbox Live friend transport, chunk decoding, physics, actors, and inventory |
| `crates/mcbe-rs-runtime` | Shared session controller, command batching, terrain snapshots, and MCP execution logs |
| `crates/mcbe-rs-api` | Loopback HTTP, WebSocket, and MCP server that also serves the embedded WebUI |
| `crates/mcbe-rs-stream` | OBS control panel and Browser Source 3D viewport (`127.0.0.1:8788`) |
| `crates/mcbe-rs-cli` | Terminal tool for server queries, direct login, and friend world joining |
| `crates/mcbe-rs-types` | Shared command, state, and event types |
| `apps/mcbe-rs-webui` | Browser 3D client source |
| `apps/mcbe-rs-desktop` | Tauri desktop app |

## Quick start

### Prerequisites

- Rust toolchain (Rust 1.93 or newer, Cargo)
- Node.js 20+ and npm (only needed when building or developing the WebUI)
- A Bedrock server with a NetherNet HTTP signaling endpoint, a LAN world, or a signed-in Microsoft account with an active friend world

### 1. Query or connect from the CLI

```sh
# Check server info (game version, protocol, player count)
cargo run -p mcbe-rs-cli -- query 127.0.0.1:19132

# Connect with an offline name (for servers with online-mode=false)
cargo run -p mcbe-rs-cli -- connect 127.0.0.1:19132 PlayerName

# Connect with a Microsoft account (opens a device-code sign-in on first run)
cargo run -p mcbe-rs-cli -- connect-online 127.0.0.1:19132
```

Pass `--reauth` to `connect-online`, `friends`, or `join-friend` if you want to sign in with a different Microsoft account.

### 2. List and join friend worlds

```sh
# List joinable Xbox Live friend worlds and local LAN worlds
cargo run -p mcbe-rs-cli -- friends

# Join by host gamertag, world name, or NetherNet ID
cargo run -p mcbe-rs-cli -- join-friend "FriendGamertag"
```

### 3. Run the API server, WebUI, and MCP endpoint

```sh
# Direct server target (offline)
cargo run -p mcbe-rs-api -- serve 127.0.0.1:19132 --offline BotName

# Direct server target (using saved Microsoft account)
cargo run -p mcbe-rs-api -- serve 127.0.0.1:19132 --online

# Start in friend-world mode (pick a friend or LAN world later from the WebUI or API)
cargo run -p mcbe-rs-api -- serve --friends --online
```

Open `http://127.0.0.1:8787/` in your browser to use the WebUI. From the title screen you can connect to the configured server, open the Friends / LAN dialog to join a friend world, or try the local creative practice world without a server.

To also start the OBS stream server on `http://127.0.0.1:8788`, add `--stream` (and optionally `--stream-port <port>`).

## WebUI and vanilla assets

The client ships the V2259 palette (25,047 block states and 2,109 item IDs). The WebUI uses item textures and entity models from the pinned Bedrock 1.26.70 [vanilla Resource Pack](https://github.com/YozakuraStudios/MCBVanillaResourcePack). Run the preparation scripts before building the WebUI bundle:

```sh
npm install
npm run prepare-vanilla-packs
npm run prepare-block-catalog
npm run build:webui
```

During frontend development, run `npm run dev:webui` alongside `mcbe-rs-api`. Set `MCBE_RESOURCE_PACK_DIR` if you want to read from a local extracted resource pack instead of downloading it.

To regenerate the Rust block and item registries, run `npm run prepare-blocks-2259`. Where the 1.26.70 data lacks physics values, the generator uses matching or equivalent 1.26.60 states.

Mojang/Microsoft owns the vanilla game assets referenced by the preparation script. Check their terms before redistributing builds that bundle those files.

## API, WebSocket, and MCP

`mcbe-rs-api` listens on `127.0.0.1:8787` by default (`MCBE_API_BIND`, loopback only). All endpoints share the same Bearer token authentication unless `--no-auth` or `MCBE_API_NO_AUTH=1` is set.

- `POST /command`: execute any controller command as JSON (for example `{"op":"observation"}`, `{"op":"list_friend_worlds"}`, or `{"op":"join_friend_world","query":"FriendName"}`).
- `GET /ws`: send commands and receive real-time events (`text_received`, `motion_updated`, `block_updated`, `entity_spawned`, and others).
- `GET /friends/worlds`: list discovered Xbox Live friend worlds and LAN worlds.
- `POST /mcp`, `GET /mcp`, `DELETE /mcp`: Streamable HTTP MCP endpoint for AI clients.
- `mcbe-rs-api mcp --stdio <target> (--offline <name> | --online)`: direct in-process stdio MCP server with no extra HTTP hop.

Run `cargo run -p mcbe-rs-api -- --help` or read [api-reference.txt](crates/mcbe-rs-api/src/api-reference.txt) for the full list of operations, error codes, and event payloads.

## Account cache and security notes

- Online sign-in stores refresh credentials in an unencrypted `account.json` under `$XDG_STATE_HOME/mcbe-rs/` (or `~/.local/state/mcbe-rs/`) with `0700` directory and `0600` file permissions on Unix. Treat this file like a password and never commit or share it.
- Only one process can open the account cache at a time.
- The API token is created automatically next to `account.json` on Unix, or read from `MCBE_API_TOKEN` / `MCBE_API_TOKEN_FILE`.
- `mcbe-rs-api` only binds to loopback addresses. For remote access, forward the port over SSH or place it behind an authenticated TLS reverse proxy. When exposing only the API externally, set `MCBE_API_DISABLE_SESSION_TOKEN=1` and block `/session-token` at the proxy.
- Direct server commands expect a NetherNet HTTP signaling endpoint and do not work against RakNet-only UDP servers. Do not disable `online-mode` on a public server just to test offline login.

## License

This project is licensed under the Apache-2.0 License. See [LICENSE](LICENSE) for details.
