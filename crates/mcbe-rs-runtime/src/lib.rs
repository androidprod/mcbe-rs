//! Session runtime owner shared by API server, CLI, and Tauri desktop frontends.

use anyhow::{Context, Result, bail};
use mcbe_rs_core::events::SessionEvent;
use mcbe_rs_core::{
    ConnectOptions, Session, chat::ChatText, control::ClientCommand,
    physics::BlockCollision, state::SessionPhase,
};
use mcbe_rs_types::state::PlayerVitalsDto;
use mcbe_rs_types::chat::TextMessageDto;
use mcbe_rs_types::command::{Command, MinePhase, OPERATIONS};
use mcbe_rs_types::events::SessionEventDto;
use serde_json::{Value, json};
use std::{net::SocketAddr, time::{Duration, Instant}};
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
                "command_endpoint": "/command",
                "observation_endpoint": "/observation",
                "events": [
                    "text_received", "status_changed", "disconnected", "phase_changed",
                    "player_changed", "world_reset", "inventory_content_received",
                    "inventory_updated", "vitals_changed", "respawning_changed",
                    "motion_updated", "local_swing", "time_updated",
                    "sub_chunks_received", "block_updated", "events_lagged"
                ],
                "ai_guide": {
                    "coordinates": "Right-handed Bedrock world coordinates. Eye height is 1.62 above feet.",
                    "rotation": "pitch in [-90, 90] (-90 up, +90 down); yaw in degrees (0=+Z south, 90=-X west, 180=-Z north, 270=+X east).",
                    "faces": { "0": "bottom(-Y)", "1": "top(+Y)", "2": "north(-Z)", "3": "south(+Z)", "4": "west(-X)", "5": "east(+X)" },
                    "recommended_loop": "Subscribe to /ws events, call observation for lightweight state, scan_blocks or raycast for targeting, look_at/drive/jump/mine/place_block/use_item/attack/chat for actions."
                }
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
        "boxes": mcbe_rs_core::registry::boxes(state.shape),
        "break_seconds": mcbe_rs_core::registry::empty_hand_break_seconds(&state.name)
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
            received_by: msg.received_by.clone(),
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
        SessionEvent::InventoryContentReceived => Some(SessionEventDto::InventoryContentReceived),
        SessionEvent::InventoryRequestResult { request_id, success, synchronized } => {
            Some(SessionEventDto::InventoryRequestResult {
                request_id: *request_id, success: *success, synchronized: *synchronized,
            })
        }
        SessionEvent::PlayerRosterChanged { uuid, name, listed } => {
            Some(SessionEventDto::PlayerRosterChanged { uuid: uuid.clone(), name: name.clone(), listed: *listed })
        }
        SessionEvent::EntitySpawned { runtime_id, unique_id, kind } => {
            Some(SessionEventDto::EntitySpawned {
                runtime_id: runtime_id.to_string(), unique_id: unique_id.to_string(), kind: kind.clone(),
            })
        }
        SessionEvent::EntityRemoved { runtime_id, unique_id } => {
            Some(SessionEventDto::EntityRemoved {
                runtime_id: runtime_id.map(|id| id.to_string()), unique_id: unique_id.to_string(),
            })
        }
        SessionEvent::ItemSpawned { runtime_id, unique_id, feet, item } => Some(SessionEventDto::ItemSpawned {
            runtime_id: runtime_id.to_string(), unique_id: unique_id.to_string(), feet: (*feet).into(), item: item.clone(),
        }),
        SessionEvent::ItemPickedUp { runtime_id, collector_runtime_id, item } => {
            Some(SessionEventDto::ItemPickedUp {
                runtime_id: runtime_id.to_string(),
                collector_runtime_id: collector_runtime_id.to_string(),
                item: item.clone(),
            })
        }
        SessionEvent::EntityDied { runtime_id } => {
            Some(SessionEventDto::EntityDied { runtime_id: runtime_id.to_string() })
        }
        SessionEvent::CommandOutput { request_id, success_count, messages } => {
            Some(SessionEventDto::CommandOutput {
                request_id: request_id.clone(), success_count: *success_count, messages: messages.clone(),
            })
        }
        SessionEvent::TimeUpdated { time } => Some(SessionEventDto::TimeUpdated { time: *time }),
        SessionEvent::SubChunksReceived { loaded_sub_chunks } => {
            Some(SessionEventDto::SubChunksReceived {
                loaded_sub_chunks: *loaded_sub_chunks,
            })
        }
        SessionEvent::BlockUpdated { x, y, z, runtime_id, layer } => {
            Some(SessionEventDto::BlockUpdated {
                x: *x,
                y: *y,
                z: *z,
                runtime_id: *runtime_id,
                layer: *layer,
            })
        }
        _ => None,
    }
}

#[cfg(test)]
mod event_conversion_tests {
    use super::*;

    #[test]
    fn item_pickup_preserves_item_and_collector_runtime_ids_without_json_number_rounding() {
        let event = SessionEvent::ItemPickedUp {
            runtime_id: u64::MAX,
            collector_runtime_id: (1u64 << 53) + 1,
            item: Some(json!({"name": "minecraft:acacia_log", "count": 3})),
        };
        let dto = serde_json::to_value(to_event_dto(&event).unwrap()).unwrap();
        assert_eq!(dto["type"], "item_picked_up");
        assert_eq!(dto["runtime_id"], "18446744073709551615");
        assert_eq!(dto["collector_runtime_id"], "9007199254740993");
        assert_eq!(dto["item"]["name"], "minecraft:acacia_log");
    }

    #[test]
    fn inventory_content_notification_serializes_without_claiming_completion() {
        let dto = to_event_dto(&SessionEvent::InventoryContentReceived).unwrap();
        assert_eq!(
            serde_json::to_value(dto).unwrap(),
            json!({ "type": "inventory_content_received" })
        );
    }

    #[test]
    fn block_update_preserves_overlay_layer_and_signed_coordinates() {
        let event = SessionEvent::BlockUpdated {
            x: -17,
            y: -2,
            z: 32,
            runtime_id: 42,
            layer: 1,
        };
        let dto = to_event_dto(&event).unwrap();
        assert_eq!(
            serde_json::to_value(dto).unwrap(),
            json!({
                "type": "block_updated",
                "x": -17,
                "y": -2,
                "z": 32,
                "runtime_id": 42,
                "layer": 1
            })
        );
    }

    #[test]
    fn time_update_serializes_the_unmodified_server_value() {
        let dto = to_event_dto(&SessionEvent::TimeUpdated { time: -1 }).unwrap();
        assert_eq!(
            serde_json::to_value(dto).unwrap(),
            json!({ "type": "time_updated", "time": -1 })
        );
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

fn collision_name(collision: BlockCollision) -> &'static str {
    match collision {
        BlockCollision::Air => "air",
        BlockCollision::Passable => "passable",
        BlockCollision::Solid => "solid",
        BlockCollision::DirtPath => "dirt_path",
        BlockCollision::BottomSlab => "bottom_slab",
        BlockCollision::TopSlab => "top_slab",
        BlockCollision::Shape(_) => "shape",
        BlockCollision::Unknown => "unknown",
    }
}

fn build_status_payload(s: &Session, include_terrain: bool) -> Value {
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
    let terrain = if include_terrain {
        feet.filter(|(x, y, z)| x.is_finite() && y.is_finite() && z.is_finite())
            .map(|(x, feet, z)| {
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
                                                            "boxes": mcbe_rs_core::registry::boxes(state.shape),
                                                            "break_seconds": mcbe_rs_core::registry::empty_hand_break_seconds(&state.name)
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
                                        let collision = s
                                            .blocks()
                                            .collision_for_ids(ids.as_deref().unwrap_or_default());
                                        let known_ids =
                                            ids.as_ref().is_some_and(|ids| !ids.is_empty());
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
            })
    } else {
        None
    };
    let mut actors: Vec<_> = feet.map_or_else(Vec::new, |(x, y, z)| {
        let mut nearby: Vec<_> = s
            .remote_actors()
            .filter_map(|actor| {
                let (ax, ay, az) = actor.feet;
                let dist = ((ax - x).powi(2) + (ay - y).powi(2) + (az - z).powi(2)).sqrt();
                let cat = actor.category().as_str();
                let priority = matches!(cat, "boss" | "crystal" | "player");
                (priority || (dist <= 96.0 && (ay - y).abs() <= 96.0)).then_some((
                    !priority,
                    dist,
                    actor,
                ))
            })
            .collect();
        nearby.sort_by(|a, b| a.0.cmp(&b.0).then(a.1.total_cmp(&b.1)));
        nearby
            .into_iter()
            .take(256)
            .map(|(_, dist, actor)| {
                let (hw, h) = actor.dimensions();
                let identity = s.remote_player_identity(actor.runtime_id);
                json!({
                    "runtime_id": actor.runtime_id.to_string(),
                    "kind": actor.kind.as_str(),
                    "category": actor.category().as_str(),
                    "name": identity.map(|(name, _)| name),
                    "uuid": identity.map(|(_, uuid)| uuid.to_string()),
                    "feet": actor.feet,
                    "velocity": actor.velocity,
                    "yaw": actor.yaw,
                    "health": actor.health,
                    "max_health": actor.max_health,
                    "dimensions": [hw * 2.0, h],
                    "distance": (dist * 100.0).round() / 100.0
                })
            })
            .collect()
    });
    if actors.capacity() > 256 {
        actors.shrink_to_fit();
    }
    let mut payload = json!({
        "connected": true,
        "phase": format!("{:?}", snap.phase),
        "respawning": s.is_respawning(),
        "loaded_sub_chunks": snap.loaded_sub_chunks,
        "server_eye": snap.player.map(|p| p.position),
        "predicted_feet": s.simulated_position().map(|p| p.feet),
        "on_ground": s.simulated_position().map(|p| p.on_ground),
        "sprinting": s.is_sprinting(),
        "sneaking": s.is_sneaking(),
        "using_item": s.is_using_item(),
        "walking_blocked": s.walking_blocked(),
        "drive_unavailable": s.drive_unavailable_reason(),
        "may_fly": s.may_fly(),
        "flying": s.flying(),
        "can_mine": s.supports_mining(),
        "dimension": s.dimension(),
        "game_mode": s.game_mode_name(),
        "player_box": s.player_aabb(),
        "vitals": s.player_vitals(),
        "difficulty": s.difficulty(),
        "last_server_time": s.last_server_time(),
        "inventory": s.inventory(),
        "inventory_revision": s.inventory_revision(),
        "actors": actors,
        "rotation": s.view_rotation()
    });
    if include_terrain {
        payload["terrain"] = json!(terrain);
    }
    if let Some(tracked) = s.tracked_entity_summary() {
        payload["tracked_entity"] = tracked;
    }
    payload
}

async fn operate(
    cmd: Command,
    session: &mut Option<Session>,
    server: SocketAddr,
    login: &Login,
    last_error: &mut Option<String>,
    events: &broadcast::Sender<SessionEventDto>,
) -> Result<Value> {
    match cmd {
        Command::Status => {
            let Some(s) = session else {
                return Ok(json!({"connected":false,"last_error":last_error}));
            };
            Ok(build_status_payload(s, true))
        }
        Command::Observation => {
            let Some(s) = session else {
                return Ok(json!({"connected":false,"last_error":last_error}));
            };
            Ok(build_status_payload(s, false))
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
                Command::GetBlock { position: [x, y, z] } => {
                    let ids = s.blocks().runtime_ids(x, y, z);
                    let loaded = ids.is_some();
                    let ids_slice = ids.as_deref().unwrap_or_default();
                    let collision = collision_name(s.blocks().collision_for_ids(ids_slice));
                    let primary = ids_slice.iter().copied().find(|&id| {
                        mcbe_rs_core::registry::state(id).is_none_or(|st| st.name != "minecraft:air")
                    }).or_else(|| ids_slice.first().copied());
                    let state = primary.and_then(mcbe_rs_core::registry::state);
                    return Ok(json!({
                        "position": [x, y, z],
                        "loaded": loaded,
                        "runtime_ids": ids,
                        "name": state.map(|st| st.name.as_str()),
                        "properties": state.map(|st| &st.properties),
                        "boxes": state.and_then(|st| mcbe_rs_core::registry::boxes(st.shape)),
                        "break_seconds": state.map(|st| mcbe_rs_core::registry::empty_hand_break_seconds(&st.name)),
                        "collision": collision
                    }));
                }
                Command::ScanBlocks { center, radius, height, filter, limit } => {
                    let center = center.unwrap_or_else(|| {
                        let feet = s.simulated_position().map(|m| m.feet).or_else(|| {
                            s.player().map(|p| (p.position.0, p.position.1 - mcbe_rs_core::physics::STANDING_EYE_HEIGHT, p.position.2))
                        }).unwrap_or((0.0, 64.0, 0.0));
                        [feet.0.floor() as i32, feet.1.floor() as i32, feet.2.floor() as i32]
                    });
                    let r = i32::from(radius.unwrap_or(8).min(16));
                    let h = i32::from(height.unwrap_or(16).min(32));
                    let max_items = usize::from(limit.unwrap_or(512).min(2048));
                    let half_h = h / 2;
                    let filter_lc = filter.as_deref().map(str::to_lowercase);
                    let mut found = Vec::new();
                    let mut truncated = false;
                    'scan: for dy in -half_h..=(h - half_h) {
                        for dz in -r..=r {
                            for dx in -r..=r {
                                let bx = center[0].saturating_add(dx);
                                let by = center[1].saturating_add(dy);
                                let bz = center[2].saturating_add(dz);
                                let Some(ids) = s.blocks().runtime_ids(bx, by, bz) else { continue };
                                let primary = ids.iter().copied().find(|&id| {
                                    mcbe_rs_core::registry::state(id)
                                        .is_none_or(|st| st.name != "minecraft:air")
                                });
                                let Some(id) = primary else { continue };
                                let name = mcbe_rs_core::registry::state(id).map(|st| st.name.as_str());
                                if let Some(pat) = filter_lc.as_deref()
                                    && pat != "*"
                                {
                                    let matches_filter = name.is_some_and(|n| n.to_lowercase().contains(pat));
                                    if !matches_filter {
                                        continue;
                                    }
                                }
                                if found.len() >= max_items {
                                    truncated = true;
                                    break 'scan;
                                }
                                let collision = collision_name(s.blocks().collision_for_ids(&ids));
                                found.push(json!({
                                    "position": [bx, by, bz],
                                    "runtime_id": id,
                                    "name": name,
                                    "collision": collision
                                }));
                            }
                        }
                    }
                    return Ok(json!({
                        "center": center,
                        "radius": r,
                        "height": h,
                        "count": found.len(),
                        "truncated": truncated,
                        "blocks": found
                    }));
                }
                Command::Raycast { max_distance } => {
                    let hit = s.raycast(max_distance.unwrap_or(5.0)).context(Failure::Input)?;
                    return Ok(serde_json::to_value(hit)?);
                }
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
                Command::Drive { x, z, pitch, yaw, sprint, sneak } => {
                    s.drive_with_options(x, z, pitch, yaw, sprint, sneak).context(Failure::Input)?;
                    return Ok(json!({
                        "eye": s.simulated_position().map(|motion| motion.eye_position())
                            .or_else(|| s.player().map(|player| player.position)),
                        "grounded": s.simulated_position().map(|motion| motion.on_ground),
                        "blocked": s.walking_blocked(),
                        "sprinting": s.is_sprinting(),
                        "sneaking": s.is_sneaking()
                    }));
                }
                Command::Look { pitch, yaw } => {
                    let look = ClientCommand::Look { pitch, yaw };
                    look.validate().context(Failure::Input)?;
                    s.apply(look)?;
                }
                Command::LookAt { target } => {
                    let (pitch, yaw) = s.look_at(target).context(Failure::Input)?;
                    return Ok(json!({"pitch": pitch, "yaw": yaw}));
                }
                Command::LookAtActor {
                    runtime_id,
                    lead_ticks,
                    projectile_speed,
                    projectile_gravity,
                } => {
                    let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                    let (pitch, yaw, distance, predicted_target) = s
                        .look_at_actor(id, lead_ticks, projectile_speed, projectile_gravity)
                        .context(Failure::Input)?;
                    return Ok(json!({
                        "pitch": pitch,
                        "yaw": yaw,
                        "distance": distance,
                        "predicted_target": predicted_target
                    }));
                }
                Command::Jump => s.apply(ClientCommand::Jump)?,
                Command::SetAutoJump { enabled } => {
                    s.apply(ClientCommand::SetAutoJump(enabled))?;
                }
                Command::Stop => s.apply(ClientCommand::StopWalking)?,
                Command::ResyncInventory { wait, timeout_ms } => {
                    if wait.unwrap_or(false) || timeout_ms.is_some() {
                        let mut forward = Vec::new();
                        let res = s
                            .resync_inventory_verified(
                                wait.unwrap_or(true),
                                timeout_ms.unwrap_or(2000),
                                &mut forward,
                            )
                            .await;
                        for ev in forward {
                            if let Some(dto) = to_event_dto(&ev) {
                                let _ = events.send(dto);
                            }
                        }
                        return res;
                    }
                    s.request_inventory_resync().await?;
                }
                Command::SelectHotbar { slot } => {
                    s.select_hotbar(slot).await?;
                }
                Command::MoveInventory { from, to } => {
                    let request_id = s.move_inventory_to_empty(usize::from(from), usize::from(to)).await?;
                    return Ok(json!({"accepted": true, "request_id": request_id}));
                }
                Command::TransferInventory { from, to, count } => {
                    let request_id = s.transfer_inventory(usize::from(from), usize::from(to), Some(count)).await?;
                    return Ok(json!({"accepted": true, "request_id": request_id}));
                }
                Command::PlayerInfo { name, runtime_id } => {
                    let id = runtime_id.as_deref().map(|id| id.parse::<u64>().context(Failure::Input)).transpose()?;
                    if name.is_some() && id.is_some() {
                        anyhow::bail!(Failure::Input);
                    }
                    return s.player_info(name.as_deref(), id).context(Failure::NotFound);
                }
                Command::PlayerList => {
                    return Ok(json!({"players": s.player_list()}));
                }
                Command::GiveItem { name, slot, count } => {
                    return s.give_item(&name, slot, count).await;
                }
                Command::GetChunks { column } => {
                    return Ok(s.blocks().chunk_info(column));
                }
                Command::GetScoreboard { objective } => {
                    return Ok(s.scoreboard(objective.as_deref()));
                }
                Command::ExecuteCommand { command } => {
                    let id = s.execute_command(&command).await?;
                    return Ok(json!({"accepted": true, "request_id": id.to_string()}));
                }
                Command::GetItemInfo { slot, area } => {
                    return s.item_info(area.as_deref().unwrap_or("inventory"), slot).context(Failure::Input);
                }
                Command::GetContainer => {
                    return Ok(s.open_container_info());
                }
                Command::CloseContainer => {
                    return Ok(json!({"closed": s.close_container().await?}));
                }
                Command::TransferContainer { inventory_slot, container_slot, to_container, count } => {
                    let id = s.transfer_container(inventory_slot, container_slot, to_container, count).await?;
                    return Ok(json!({"accepted": true, "request_id": id}));
                }
                Command::PlanPath { target } => {
                    return s.plan_path(target);
                }
                Command::Navigate { target } => {
                    return match target {
                        Some(target) => s.navigate(target),
                        None => Ok(s.navigation_status()),
                    };
                }
                Command::GetBiome { position } => {
                    return Ok(s.blocks().biome_info(position));
                }
                Command::RequestSubChunk { position } => {
                    s.request_sub_chunk(position).await?;
                    return Ok(json!({"accepted": true, "position": position}));
                }
                Command::RideActor { runtime_id } => {
                    s.ride_actor(runtime_id.parse().context(Failure::Input)?).await?;
                    return Ok(json!({"accepted": true}));
                }
                Command::Dismount => {
                    s.dismount().await?;
                    return Ok(json!({"accepted": true}));
                }
                Command::EquipBestWeapon => {
                    return s.equip_best_weapon().await;
                }
                Command::AttackNearest { category, cooldown_ms, auto_equip } => {
                    return s.attack_nearest(
                        category.as_deref().unwrap_or("hostile"),
                        cooldown_ms.unwrap_or(500),
                        auto_equip.unwrap_or(false),
                    ).await;
                }
                Command::SetLocomotion { mode, enabled } => {
                    s.set_locomotion(mode, enabled).await?;
                    return Ok(json!({"accepted": true}));
                }
                Command::DriveFlight { x, y, z, pitch, yaw } => {
                    s.drive_flight([x, y, z], pitch, yaw).context(Failure::Input)?;
                    return Ok(json!({"accepted": true}));
                }
                Command::DriveSwim { x, y, z, pitch, yaw } => {
                    s.drive_swim([x, y, z], pitch, yaw).context(Failure::Input)?;
                    return Ok(json!({"accepted": true}));
                }
                Command::DriveClimb { x, y, z, pitch, yaw } => {
                    s.drive_climb([x, y, z], pitch, yaw).context(Failure::Input)?;
                    return Ok(json!({"accepted": true}));
                }
                Command::UnequipItem { target, slot } => {
                    let id = s.unequip_item(target, slot).await?;
                    return Ok(json!({"accepted": true, "request_id": id}));
                }
                Command::UseStation { action, destination_slot, option_id, name } => {
                    let id = s.use_station(action, destination_slot, option_id, name.as_deref()).await?;
                    return Ok(json!({"accepted": true, "request_id": id}));
                }
                Command::DriveVehicle { forward, turn, pitch, yaw } => {
                    s.drive_vehicle(forward, turn, pitch, yaw).context(Failure::Input)?;
                    return Ok(json!({"accepted": true}));
                }
                Command::SteerGlide { pitch, yaw } => {
                    s.steer_glide(pitch, yaw).context(Failure::Input)?;
                    return Ok(json!({"accepted": true}));
                }
                Command::GetPlayerInventory { name, runtime_id } => {
                    let id = runtime_id.as_deref().map(|id| id.parse::<u64>().context(Failure::Input)).transpose()?;
                    if name.is_some() && id.is_some() {
                        anyhow::bail!(Failure::Input);
                    }
                    return s.player_inventory(name.as_deref(), id).context(Failure::NotFound);
                }
                Command::RepeatInteract { runtime_id, count, interval_ms } => {
                    let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                    let result = s.repeat_interact(id, count, interval_ms.unwrap_or(500)).await?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                    return Ok(result);
                }
                Command::PlaceBlock { position, face, click, slot } => {
                    s.place_block(position, face, click, slot).context(Failure::Input)?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                }
                Command::UseItem { slot, position, face, click } => {
                    s.use_item(slot, position, face, click).await?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                }
                Command::ReleaseItem { slot, consume } => {
                    s.release_item(slot, consume.unwrap_or(false)).await?;
                }
                Command::Mine { phase, position, face } => {
                    s.mine(phase, position, face).context(Failure::Input)?;
                    if matches!(phase, MinePhase::Start | MinePhase::Finish) {
                        let _ = events.send(SessionEventDto::LocalSwing);
                    }
                }
                Command::Attack { runtime_id } => {
                    let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                    s.attack(id).await?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                }
                Command::InteractActor { runtime_id } => {
                    let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                    s.interact_actor(id).await?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                }
                Command::Chat { text } => {
                    s.send_chat(&ChatText::new(text).context(Failure::Input)?)
                        .await?
                }
                Command::GetInventory => {
                    return Ok(s.detailed_inventory());
                }
                Command::EquipArmor { slot, armor_slot } => {
                    return s.equip_armor(slot, armor_slot).await;
                }
                Command::Craft {
                    item,
                    recipe_network_id,
                    count,
                    destination_slot,
                    filter,
                } => {
                    return s
                        .craft(
                            item.as_deref(),
                            recipe_network_id,
                            count,
                            destination_slot,
                            filter.as_deref(),
                        )
                        .await;
                }
                Command::DropItem {
                    slot,
                    count,
                    randomly,
                } => {
                    return s
                        .drop_item(slot, count, randomly.unwrap_or(false))
                        .await;
                }
                Command::PickupItems { radius, runtime_id } => {
                    let target = runtime_id
                        .as_deref()
                        .map(|raw| raw.parse::<u64>().context(Failure::Input))
                        .transpose()?;
                    return s.pickup_items(radius, target);
                }
                Command::GetEntityAttributes { runtime_id } => {
                    let target = runtime_id
                        .as_deref()
                        .map(|raw| raw.parse::<u64>().context(Failure::Input))
                        .transpose()?;
                    return s.entity_attributes(target).context(Failure::NotFound);
                }
                Command::GetEntityEquipment { runtime_id } => {
                    let target = runtime_id
                        .as_deref()
                        .map(|raw| raw.parse::<u64>().context(Failure::Input))
                        .transpose()?;
                    return s.entity_equipment(target).context(Failure::NotFound);
                }
                Command::GetWorldTime => {
                    return Ok(s.world_time_info());
                }
                Command::GetDimension => {
                    return Ok(s.dimension_info());
                }
                Command::GetBlockEntities {
                    center,
                    radius,
                    filter,
                    limit,
                } => {
                    return Ok(s.block_entities(
                        center,
                        radius.unwrap_or(16),
                        filter.as_deref(),
                        usize::from(limit.unwrap_or(128)),
                    ));
                }
                Command::GetNearbyEntities {
                    radius,
                    category,
                    kind,
                    include_items,
                    limit,
                } => {
                    return s
                        .nearby_entities(
                            radius.unwrap_or(32.0),
                            category.as_deref(),
                            kind.as_deref(),
                            include_items.unwrap_or(true),
                            usize::from(limit.unwrap_or(64)),
                        )
                        .context(Failure::Input);
                }
                Command::GetEffects { runtime_id } => {
                    let target = runtime_id
                        .as_deref()
                        .map(|raw| raw.parse::<u64>().context(Failure::Input))
                        .transpose()?;
                    return s.effects_info(target).context(Failure::NotFound);
                }
                Command::EquipItem {
                    slot,
                    item,
                    target,
                    hotbar_slot,
                } => {
                    return s.equip_item(slot, item.as_deref(), target, hotbar_slot).await;
                }
                Command::TrackEntity {
                    runtime_id,
                    clear,
                    aim,
                    lead_ticks,
                    projectile_speed,
                    projectile_gravity,
                } => {
                    let target = runtime_id
                        .as_deref()
                        .map(|raw| raw.parse::<u64>().context(Failure::Input))
                        .transpose()?;
                    return s.track_entity(
                        target,
                        clear.unwrap_or(false),
                        aim.unwrap_or(false),
                        lead_ticks,
                        projectile_speed,
                        projectile_gravity,
                    );
                }
                Command::ConsumeItem {
                    slot,
                    item,
                    wait,
                    use_duration_ms,
                } => {
                    let mut forward = Vec::new();
                    let res = s
                        .consume_item(
                            slot,
                            item.as_deref(),
                            wait.unwrap_or(true),
                            use_duration_ms.unwrap_or(1650),
                            &mut forward,
                        )
                        .await;
                    for ev in forward {
                        if let Some(dto) = to_event_dto(&ev) {
                            let _ = events.send(dto);
                        }
                    }
                    return res;
                }
                Command::GetWorldState => {
                    return Ok(s.world_state_info());
                }
                Command::FindEndCrystals { radius } => {
                    return s.find_end_crystals(radius).context(Failure::Input);
                }
                Command::TrackEnderDragon {
                    aim,
                    lead_ticks,
                    projectile_speed,
                    projectile_gravity,
                } => {
                    return s.track_ender_dragon(
                        aim.unwrap_or(false),
                        lead_ticks,
                        projectile_speed,
                        projectile_gravity,
                    );
                }
                Command::CheckDragonDefeated => {
                    return Ok(s.check_dragon_defeated());
                }
                _ => unreachable!(),
            }
            Ok(json!({"accepted":true}))
        }
    }
}

#[derive(Clone, Copy, PartialEq)]
struct MotionSnapshot {
    feet: [f32; 3],
    rotation: [f32; 2],
    on_ground: bool,
    sprinting: bool,
    sneaking: bool,
}

struct ObservedState {
    vitals: Option<PlayerVitalsDto>,
    respawning: bool,
    inventory_rev: u64,
    inventory_selected: u8,
    motion: Option<MotionSnapshot>,
    last_motion_sent: Instant,
}

impl Default for ObservedState {
    fn default() -> Self {
        Self {
            vitals: None,
            respawning: false,
            inventory_rev: 0,
            inventory_selected: 0,
            motion: None,
            last_motion_sent: Instant::now() - Duration::from_secs(1),
        }
    }
}

fn emit_state_deltas(s: &Session, obs: &mut ObservedState, events: &broadcast::Sender<SessionEventDto>) {
    let vitals = s.player_vitals();
    if vitals != obs.vitals {
        obs.vitals = vitals;
        if let Some(v) = vitals {
            let _ = events.send(SessionEventDto::VitalsChanged { vitals: v });
        }
    }
    let respawning = s.is_respawning();
    if respawning != obs.respawning {
        obs.respawning = respawning;
        let _ = events.send(SessionEventDto::RespawningChanged { respawning });
    }
    let rev = s.inventory_revision();
    let sel = s.inventory_selected();
    if rev != obs.inventory_rev || sel != obs.inventory_selected {
        obs.inventory_rev = rev;
        obs.inventory_selected = sel;
        let _ = events.send(SessionEventDto::InventoryUpdated);
    }
    let feet = s
        .simulated_position()
        .map(|m| [m.feet.0, m.feet.1, m.feet.2])
        .or_else(|| {
            s.player().map(|p| {
                [
                    p.position.0,
                    p.position.1 - mcbe_rs_core::physics::STANDING_EYE_HEIGHT,
                    p.position.2,
                ]
            })
        });
    if let (Some(feet), Some(rot)) = (feet, s.view_rotation()) {
        let on_ground = s.simulated_position().is_some_and(|m| m.on_ground);
        let sprinting = s.is_sprinting();
        let sneaking = s.is_sneaking();
        let current = MotionSnapshot {
            feet,
            rotation: [rot.0, rot.1],
            on_ground,
            sprinting,
            sneaking,
        };
        let changed = match obs.motion {
            None => true,
            Some(prev) => {
                let dpos = (prev.feet[0] - feet[0]).abs()
                    + (prev.feet[1] - feet[1]).abs()
                    + (prev.feet[2] - feet[2]).abs();
                let drot = (prev.rotation[0] - rot.0).abs() + (prev.rotation[1] - rot.1).abs();
                prev.on_ground != on_ground
                    || prev.sprinting != sprinting
                    || prev.sneaking != sneaking
                    || dpos > 0.01
                    || drot > 0.25
            }
        };
        if changed && obs.last_motion_sent.elapsed() >= Duration::from_millis(50) {
            obs.motion = Some(current);
            obs.last_motion_sent = Instant::now();
            let _ = events.send(SessionEventDto::MotionUpdated {
                feet,
                rotation: [rot.0, rot.1],
                on_ground,
                sprinting,
                sneaking,
            });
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
    let mut observed = ObservedState::default();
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
                Step::Network(Ok(())) => {
                    emit_state_deltas(s, &mut observed, &events);
                    continue;
                }
                Step::Network(Err(e)) => {
                    last_error = Some(e.to_string());
                    if let Some(s) = session.take() {
                        s.close().await;
                    }
                    observed = ObservedState::default();
                    continue;
                }
            }
        } else {
            rx.recv().await
        };
        let Some((cmd, reply)) = request else { break };
        let result = operate(cmd, &mut session, server, &login, &mut last_error, &events).await;
        if let Err(e) = &result {
            last_error = Some(format!("{e:#}"));
        }
        if let Some(s) = &session {
            emit_state_deltas(s, &mut observed, &events);
        } else {
            observed = ObservedState::default();
        }
        let _ = reply.send(result);
    }
    if let Some(s) = session {
        s.close().await;
    }
}
