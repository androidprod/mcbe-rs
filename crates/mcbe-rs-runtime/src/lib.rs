//! Session runtime owner shared by API server, CLI, and Tauri desktop frontends.

use anyhow::{Context, Result, bail};
use mcbe_rs_core::events::SessionEvent;
use mcbe_rs_core::{
    ConnectOptions, Session, chat::ChatText, control::ClientCommand, state::SessionPhase,
};
use mcbe_rs_types::chat::TextMessageDto;
use mcbe_rs_types::command::{Command, OPERATIONS};
use mcbe_rs_types::events::SessionEventDto;
use serde_json::{Value, json};
use std::{net::SocketAddr, time::Duration};
use tokio::sync::{broadcast, mpsc, oneshot};

/// The operator chooses the server and identity at startup.
#[derive(Clone, Debug)]
pub enum Login {
    Offline(String),
    CachedOnline,
}

type Request = (Command, oneshot::Sender<Result<Value>>);

#[derive(Debug)]
pub enum Failure {
    Input,
    NotFound,
    Login,
    Unavailable,
}

impl std::fmt::Display for Failure {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(match self {
            Self::Input => "invalid command",
            Self::NotFound => "not found",
            Self::Login => "Bedrock connection failed",
            Self::Unavailable => "bot controller unavailable",
        })
    }
}

#[derive(Clone)]
pub struct Controller {
    tx: mpsc::Sender<Request>,
    events: broadcast::Sender<SessionEventDto>,
}

impl Controller {
    /// Start disconnected. Dropping all handles shuts down the owner.
    pub fn start(server: SocketAddr, login: Login) -> Self {
        let (tx, rx) = mpsc::channel(32);
        let (events, _) = broadcast::channel(128);
        tokio::spawn(owner(rx, events.clone(), server, login));
        Self { tx, events }
    }

    pub async fn call(&self, cmd: Command) -> Result<Value> {
        let cmd = match cmd {
            Command::Ping => return Ok(json!({"pong":true})),
            Command::ApiInfo => return Ok(json!({
                "version": 1,
                "bedrock_protocol": mcbe_rs_core::PROTOCOL_VERSION,
                "operations": OPERATIONS,
                "websocket": "/ws",
                "command_endpoint": "/command"
            })),
            Command::BlockState { runtime_id } => {
                return block_state_record(runtime_id).context("unregistered block hash").context(Failure::NotFound);
            }
            other => other,
        };
        let (reply, result) = oneshot::channel();
        self.tx
            .try_send((cmd, reply))
            .map_err(|_| anyhow::anyhow!("bot busy or stopped"))
            .context(Failure::Unavailable)?;
        result
            .await
            .context("bot controller stopped")
            .context(Failure::Unavailable)?
    }

    pub fn subscribe(&self) -> broadcast::Receiver<SessionEventDto> {
        self.events.subscribe()
    }
}

fn block_state_record(id: u32) -> Option<Value> {
    let state = mcbe_rs_core::registry::state(id)?;
    Some(json!({
        "id": id,
        "name": state.name,
        "properties": state.properties,
        "boxes": mcbe_rs_core::registry::boxes(state.shape)
    }))
}

pub fn block_state_json(id: u32) -> std::result::Result<Value, Value> {
    block_state_record(id)
        .map(|block| json!({"result": block}))
        .ok_or_else(|| json!({
            "error": "unregistered block hash",
            "code": "not_found",
            "registry_size": mcbe_rs_core::registry::state_count()
        }))
}

fn to_event_dto(event: &SessionEvent) -> Option<SessionEventDto> {
    match event {
        SessionEvent::TextReceived(msg) => Some(SessionEventDto::TextReceived(TextMessageDto {
            kind: msg.kind,
            source: msg.source.clone(),
            text: msg.text.clone(),
            localize: msg.localize,
            filtered: msg.filtered,
            parameters: if msg.filtered { Vec::new() } else { msg.parameters.clone() },
        })),
        SessionEvent::StatusChanged(status) => {
            Some(SessionEventDto::StatusChanged { status: *status })
        }
        SessionEvent::Disconnected(info) => Some(SessionEventDto::Disconnected(info.clone())),
        SessionEvent::PhaseChanged(phase) => Some(SessionEventDto::PhaseChanged { phase: *phase }),
        SessionEvent::PlayerChanged(player) => {
            Some(SessionEventDto::PlayerChanged { player: *player })
        }
        SessionEvent::WorldReset => Some(SessionEventDto::WorldReset),
        SessionEvent::SubChunksReceived { loaded_sub_chunks } => {
            Some(SessionEventDto::SubChunksReceived {
                loaded_sub_chunks: *loaded_sub_chunks,
            })
        }
        _ => None,
    }
}

async fn login_to(server: SocketAddr, login: &Login) -> Result<Session> {
    match login {
        Login::Offline(name) => {
            mcbe_rs_core::connect_offline(&ConnectOptions::new(server, name)).await
        }
        Login::CachedOnline => {
            use mcbe_rs_core::storage::{load_account, open_default_store, save_account};
            let info = mcbe_rs_core::query_server_info(server, Duration::from_secs(10)).await?;
            mcbe_rs_core::version::check_protocol(info.protocol)?;
            let mut store = open_default_store()?;
            let (mut services, id) = load_account(store.as_mut(), &info.game_version)?
                .context("no cached account: sign in with mcbe-rs-cli connect-online first")?;
            let mut opts = ConnectOptions::new(server, "");
            opts.device_id = Some(id);
            opts.game_version = info.game_version;
            let connected = mcbe_rs_core::connect_online(&opts, &mut services).await;
            if let Err(error) = save_account(store.as_mut(), &services, id) {
                if let Ok(session) = connected {
                    session.close().await;
                }
                return Err(error).context("saving account after connection attempt");
            }
            connected
        }
    }
}

fn terrain_anchor(coordinate: f32) -> i32 {
    // Keep the same sampled window for an eight-block band around its centre.
    // In particular, crossing an integer boundary or jumping need not remesh.
    let block = coordinate.floor() as i32;
    block.saturating_add(4).div_euclid(8) * 8
}

#[cfg(test)]
mod terrain_tests {
    use super::terrain_anchor;

    #[test]
    fn terrain_origin_stays_fixed_within_a_band_at_negative_and_positive_coords() {
        assert_eq!(terrain_anchor(-4.0), 0);
        assert_eq!(terrain_anchor(0.0), 0);
        assert_eq!(terrain_anchor(3.99), 0);
        assert_eq!(terrain_anchor(-4.01), -8);
        assert_eq!(terrain_anchor(4.0), 8);
    }
}

async fn operate(
    cmd: Command,
    session: &mut Option<Session>,
    server: SocketAddr,
    login: &Login,
    last_error: &mut Option<String>,
) -> Result<Value> {
    match cmd {
        Command::Status => {
            let Some(s) = session else {
                return Ok(json!({"connected":false,"last_error":last_error}));
            };
            let snap = s.snapshot();
            let feet = s
                .simulated_position()
                .map(|motion| motion.feet)
                .or_else(|| {
                    snap.player.map(|p| {
                        (
                            p.position.0,
                            p.position.1 - mcbe_rs_core::physics::STANDING_EYE_HEIGHT,
                            p.position.2,
                        )
                    })
                });
            let terrain = feet
                .filter(|(x, y, z)| x.is_finite() && y.is_finite() && z.is_finite())
                .map(|(x, feet, z)| {
                    use mcbe_rs_core::physics::BlockCollision;
                    const SAMPLE_RADIUS: i32 = 16;
                    const SAMPLE_HEIGHT: i32 = 32;
                    let y = terrain_anchor(feet);
                    let cx = terrain_anchor(x);
                    let cz = terrain_anchor(z);
                    let bottom = y.saturating_sub(SAMPLE_HEIGHT / 2);
                    let mut palette = std::collections::BTreeMap::new();
                    let width = (SAMPLE_RADIUS * 2 + 1) as usize;
                    let mut cells = Vec::with_capacity(SAMPLE_HEIGHT as usize * width * width);
                    let layers: Vec<Vec<String>> = (0..SAMPLE_HEIGHT)
                        .map(|dy| {
                            (-SAMPLE_RADIUS..=SAMPLE_RADIUS)
                                .map(|dz| {
                                    (-SAMPLE_RADIUS..=SAMPLE_RADIUS)
                                        .map(|dx| {
                                            let bx = cx.saturating_add(dx);
                                            let by = bottom.saturating_add(dy);
                                            let bz = cz.saturating_add(dz);
                                            let ids = s.blocks().runtime_ids(bx, by, bz);
                                            let mut visible = None;
                                            if s.blocks().uses_hashed_ids() {
                                                for &id in ids.iter().flatten() {
                                                    if let Some(state) =
                                                        mcbe_rs_core::registry::state(id)
                                                    {
                                                        palette.entry(id).or_insert_with(|| {
                                                            json!({
                                                                "name": state.name,
                                                                "properties": state.properties,
                                                                "boxes": mcbe_rs_core::registry::boxes(state.shape)
                                                            })
                                                        });
                                                        if visible.is_none()
                                                            && state.name != "minecraft:air"
                                                        {
                                                            visible = Some(state.name.as_str());
                                                        }
                                                    }
                                                }
                                            }
                                            let collision = s.blocks().collision_for_ids(ids.as_deref().unwrap_or_default());
                                            let known_ids = ids.as_ref().is_some_and(|ids| !ids.is_empty());
                                            cells.push(ids);
                                            if matches!(
                                                visible,
                                                Some(
                                                    "minecraft:short_grass"
                                                        | "minecraft:tall_grass"
                                                        | "minecraft:fern"
                                                        | "minecraft:large_fern"
                                                )
                                            ) {
                                                return 'g';
                                            }
                                            if visible == Some("minecraft:grass_block") {
                                                return 'b';
                                            }
                                            match collision {
                                                BlockCollision::Solid => '#',
                                                BlockCollision::DirtPath => '=',
                                                BlockCollision::TopSlab => '^',
                                                BlockCollision::BottomSlab => '-',
                                                BlockCollision::Air if visible.is_some() => '+',
                                                BlockCollision::Air => '.',
                                                BlockCollision::Passable => '+',
                                                BlockCollision::Shape(_) => 's',
                                                BlockCollision::Unknown
                                                    if s.blocks().uses_hashed_ids() && known_ids =>
                                                {
                                                    'u'
                                                }
                                                BlockCollision::Unknown => '?',
                                            }
                                        })
                                        .collect()
                                })
                                .collect()
                        })
                        .collect();
                    json!({
                        "y": y,
                        "rows": layers[5],
                        "layers": layers,
                        "bottom": bottom,
                        "origin": [
                            cx.saturating_sub(SAMPLE_RADIUS),
                            bottom,
                            cz.saturating_sub(SAMPLE_RADIUS)
                        ],
                        "cells": cells,
                        "palette": palette,
                        "registry_size": mcbe_rs_core::registry::state_count(),
                        "player": [
                            x - cx.saturating_sub(SAMPLE_RADIUS) as f32,
                            feet - bottom as f32,
                            z - cz.saturating_sub(SAMPLE_RADIUS) as f32
                        ]
                    })
                });
            let actors = feet.map_or_else(Vec::new, |(x, y, z)| {
                s.remote_actors()
                    .filter(|actor| {
                        let (ax, ay, az) = actor.feet;
                        (ax - x).abs() <= 24.0 && (ay - y).abs() <= 24.0 && (az - z).abs() <= 24.0
                    })
                    .take(128)
                    .map(|actor| json!({
                        "runtime_id": actor.runtime_id.to_string(),
                        "kind": actor.kind.as_str(),
                        "feet": actor.feet,
                        "yaw": actor.yaw
                    }))
                    .collect()
            });
            Ok(json!({
                "connected": true,
                "phase": format!("{:?}", snap.phase),
                "respawning": s.is_respawning(),
                "loaded_sub_chunks": snap.loaded_sub_chunks,
                "server_eye": snap.player.map(|p| p.position),
                "predicted_feet": s.simulated_position().map(|p| p.feet),
                "terrain": terrain,
                "walking_blocked": s.walking_blocked(),
                "drive_unavailable": s.drive_unavailable_reason(),
                "can_mine": s.supports_mining(),
                "actors": actors,
                "rotation": s.view_rotation()
            }))
        }
        Command::Connect => {
            if session.is_none() {
                *session = Some(login_to(server, login).await.context(Failure::Login)?);
            }
            *last_error = None;
            Ok(json!({"connected":true}))
        }
        Command::Disconnect => {
            if let Some(s) = session.take() {
                s.close().await;
            }
            Ok(json!({"connected":false}))
        }
        Command::Reconnect => {
            if let Some(s) = session.take() {
                s.close().await;
            }
            *last_error = None;
            *session = Some(login_to(server, login).await.context(Failure::Login)?);
            Ok(json!({"connected":true}))
        }
        Command::ClearAccount => {
            if let Some(s) = session.take() {
                s.close().await;
            }
            *last_error = None;
            mcbe_rs_core::storage::clear_default_account()?;
            Ok(json!({"cleared":true}))
        }
        Command::Terrain => {
            let s = session.as_ref().context("bot is not connected")?;
            *last_error = None;
            let snap = s.snapshot();
            if snap.phase != SessionPhase::Initialized {
                return Ok(json!({"error":"session not ready"}));
            }
            let blocks = s.blocks();
            let center = snap.player.map(|p| p.position).unwrap_or((0.0, 0.0, 0.0));
            let cx = center.0.floor() as i32;
            let cy = (center.1 - mcbe_rs_core::physics::STANDING_EYE_HEIGHT).floor() as i32;
            let cz = center.2.floor() as i32;
            let mut grid: Vec<Vec<Vec<String>>> = Vec::new();
            for y in 0..10 {
                let mut layer = Vec::new();
                for z in 0..11 {
                    let mut row = Vec::new();
                    for x in 0..11 {
                        let wx = cx.saturating_sub(5).saturating_add(x);
                        let wy = cy.saturating_add(y);
                        let wz = cz.saturating_sub(5).saturating_add(z);
                        let ids = blocks.runtime_ids(wx, wy, wz);
                        let name = ids
                            .and_then(|ids| {
                                ids.into_iter().find_map(|id| {
                                    mcbe_rs_core::registry::state(id)
                                        .map(|state| state.name.clone())
                                })
                            })
                            .unwrap_or_else(|| "none".to_string());
                        row.push(name);
                    }
                    layer.push(row);
                }
                grid.push(layer);
            }
            Ok(json!({
                "blocks": grid,
                "radius": snap.loaded_sub_chunks,
                "player": snap.player.map(|p| p.position),
                "origin": [cx - 5, cy, cz - 5],
            }))
        }
        cmd => {
            let s = session.as_mut().context("bot is not connected")?;
            match cmd {
                Command::Walk { distance } => {
                    let walk = ClientCommand::WalkZ(distance);
                    walk.validate().context(Failure::Input)?;
                    s.apply(walk)?;
                }
                Command::WalkX { distance } => {
                    let walk = ClientCommand::WalkX(distance);
                    walk.validate().context(Failure::Input)?;
                    s.apply(walk)?;
                }
                Command::Drive { x, z, pitch, yaw } => {
                    s.drive(x, z, pitch, yaw).context(Failure::Input)?;
                    return Ok(json!({
                        "eye": s.simulated_position().map(|motion| motion.eye_position())
                            .or_else(|| s.player().map(|player| player.position)),
                        "grounded": s.simulated_position().map(|motion| motion.on_ground),
                        "blocked": s.walking_blocked()
                    }));
                }
                Command::Look { pitch, yaw } => {
                    let look = ClientCommand::Look { pitch, yaw };
                    look.validate().context(Failure::Input)?;
                    s.apply(look)?;
                }
                Command::Jump => s.apply(ClientCommand::Jump)?,
                Command::SetAutoJump { enabled } => {
                    s.apply(ClientCommand::SetAutoJump(enabled))?;
                }
                Command::Stop => s.apply(ClientCommand::StopWalking)?,
                Command::Mine { phase, position, face } => {
                    s.mine(phase, position, face).context(Failure::Input)?;
                }
                Command::Attack { runtime_id } => {
                    let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                    s.attack(id).await?;
                }
                Command::Chat { text } => {
                    s.send_chat(&ChatText::new(text).context(Failure::Input)?)
                        .await?
                }
                _ => unreachable!(),
            }
            Ok(json!({"accepted":true}))
        }
    }
}

async fn owner(
    mut rx: mpsc::Receiver<Request>,
    events: broadcast::Sender<SessionEventDto>,
    server: SocketAddr,
    login: Login,
) {
    let mut session: Option<Session> = None;
    let mut last_error = None;
    let mut timer = tokio::time::interval(Duration::from_millis(50));
    timer.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
    loop {
        let request = if let Some(s) = &mut session {
            enum Step {
                Request(Option<Request>),
                Network(Result<()>),
            }
            let step = tokio::select! {
                req = rx.recv() => Step::Request(req),
                _ = timer.tick() => Step::Network(s.tick().await.map(|_| ())),
                update = s.recv_update() => Step::Network(update.and_then(|u| {
                    for event in u.events {
                        if let Some(dto) = to_event_dto(&event) {
                            let _ = events.send(dto);
                        }
                        if let SessionEvent::Disconnected(reason) = event {
                            bail!("server disconnected (reason {})", reason.reason_code);
                        }
                    }
                    Ok(())
                })),
            };
            match step {
                Step::Request(req) => req,
                Step::Network(Ok(())) => continue,
                Step::Network(Err(e)) => {
                    last_error = Some(e.to_string());
                    if let Some(s) = session.take() {
                        s.close().await;
                    }
                    continue;
                }
            }
        } else {
            rx.recv().await
        };
        let Some((cmd, reply)) = request else { break };
        let result = operate(cmd, &mut session, server, &login, &mut last_error).await;
        if let Err(e) = &result {
            last_error = Some(format!("{e:#}"));
        }
        let _ = reply.send(result);
    }
    if let Some(s) = session {
        s.close().await;
    }
}
