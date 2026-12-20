//! Session runtime owner shared by API server, CLI, and Tauri desktop frontends.

pub mod ms_auth;
pub use ms_auth::MicrosoftAuthManager;

use anyhow::{Context, Result, bail};
use mcbe_rs_core::events::SessionEvent;
use mcbe_rs_core::{
    ConnectOptions, Session, chat::ChatText, control::ClientCommand,
    physics::{BlockCollision, CollisionWorld}, state::{SessionPhase, SessionStatus},
};
use mcbe_rs_types::state::PlayerVitalsDto;
use mcbe_rs_types::chat::TextMessageDto;
use mcbe_rs_types::command::{Command, MinePhase, OPERATIONS};
use mcbe_rs_types::events::SessionEventDto;
use serde_json::{Value, json};
use std::{
    collections::{BTreeMap, HashMap, VecDeque},
    net::SocketAddr,
    sync::{
        Arc, Mutex as StdMutex, OnceLock,
        atomic::{AtomicU64, Ordering},
    },
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use tokio::sync::{broadcast, mpsc, oneshot};

/// The operator chooses the server and identity at startup.
#[derive(Clone, Debug)]
pub enum Login {
    Offline(String),
    CachedOnline,
}

/// Target destination for a bot session: direct server IP:port, friend world, or unbound.
#[derive(Clone, Debug)]
pub enum ConnectTarget {
    Server(SocketAddr),
    FriendWorld(mcbe_rs_core::FriendWorldTarget),
    Unbound,
}

enum Request {
    Command(Command, oneshot::Sender<Result<Value>>),
    Batch {
        steps: Vec<(String, Command)>,
        stop_on_error: bool,
        budget: Duration,
        reply: oneshot::Sender<Result<Value>>,
    },
    TerrainSnapshot {
        radius: i32,
        reply: oneshot::Sender<Result<Option<Value>>>,
    },
}

fn api_info_payload() -> &'static Value {
    static INFO: OnceLock<Value> = OnceLock::new();
    INFO.get_or_init(|| {
        json!({
            "version": 1,
            "bedrock_protocol": mcbe_rs_core::PROTOCOL_VERSION,
            "operations": OPERATIONS,
            "websocket": "/ws",
            "command_endpoint": "/command",
            "observation_endpoint": "/observation",
            "events": [
                "text_received", "status_changed", "disconnected", "phase_changed",
                "player_changed", "world_reset", "inventory_content_received",
                "inventory_updated", "inventory_request_result", "player_roster_changed",
                "entity_spawned", "entity_removed", "item_spawned", "item_picked_up",
                "entity_died", "entity_hurt", "entity_animated", "command_output",
                "vitals_changed", "respawning_changed", "motion_updated", "actors_updated", "local_swing",
                "time_updated", "sub_chunks_received", "block_updated", "weather_changed",
                "title_received", "toast_received", "sound_played", "particle_spawned",
                "block_break_progress",
                "boss_bar_updated", "modal_form_requested", "modal_forms_closed",
                "container_opened", "container_closed", "container_data_updated",
                "item_cooldown_started", "packet_violation_warning",
                "network_stack_latency", "chunk_publisher_updated",
                "available_commands_received", "available_actor_identifiers_received",
                "transfer_requested", "resource_pack_download_completed",
                "block_actor_data_updated", "events_lagged"
            ],
            "ai_guide": {
                "coordinates": "Right-handed Bedrock world coordinates. Eye height is 1.62 above feet.",
                "rotation": "pitch in [-90, 90] (-90 up, +90 down); yaw in degrees (0=+Z south, 90=-X west, 180=-Z north, 270=+X east).",
                "faces": { "0": "bottom(-Y)", "1": "top(+Y)", "2": "north(-Z)", "3": "south(+Z)", "4": "west(-X)", "5": "east(+X)" },
                "recommended_loop": "Subscribe to /ws events, call observation for lightweight state, scan_blocks or raycast for targeting, look_at/drive/jump/mine/place_block/use_item/attack/chat for actions."
            }
        })
    })
}

fn try_call_local_sync(cmd: &Command) -> Option<Result<Value>> {
    match cmd {
        Command::Ping => Some(Ok(json!({"pong":true}))),
        Command::ApiInfo => Some(Ok(api_info_payload().clone())),
        Command::BlockState { runtime_id } => Some(
            block_state_record(*runtime_id)
                .context("unregistered block hash")
                .context(Failure::NotFound),
        ),
        Command::GetPacks => {
            let overlay = mcbe_rs_core::registry::pack_overlay_snapshot();
            Some(Ok(pack_overlay_summary_value(&overlay)))
        }
        Command::EntityHitbox { kind } => Some(
            entity_hitbox_record(kind)
                .context("unknown entity kind")
                .context(Failure::NotFound),
        ),
        _ => None,
    }
}

fn is_batchable_in_owner(cmd: &Command) -> bool {
    !matches!(
        cmd,
        Command::ExecuteSequence { .. }
            | Command::WaitUntil { .. }
            | Command::LoadPacks { .. }
            | Command::LevelBlock { .. }
            | Command::Connect
            | Command::Reconnect
            | Command::ListFriendWorlds { .. }
            | Command::JoinFriendWorld { .. }
            | Command::Mine { wait: Some(true), .. }
            | Command::ConsumeItem { .. }
            | Command::Craft { .. }
            | Command::RepeatInteract { .. }
            | Command::ResyncInventory { wait: Some(true), .. }
    )
}

fn should_record_action(cmd: &Command) -> bool {
    !matches!(
        cmd,
        Command::GetActionResult
            | Command::GetActionStatus
            | Command::GetActionHistory { .. }
            | Command::Observation
            | Command::Status
            | Command::Terrain
            | Command::Drive { .. }
            | Command::DriveFlight { .. }
            | Command::Ping
            | Command::ApiInfo
            | Command::GetWorldSnapshot { .. }
            | Command::ScanBlocks { .. }
            | Command::GetNearbyBlocks { .. }
            | Command::ScanArea { .. }
            | Command::ScanLayer { .. }
            | Command::GetBlock { .. }
            | Command::Raycast { .. }
            | Command::GetInventory
            | Command::GetInventorySummary
            | Command::GetHotbar
            | Command::GetPlayerState
            | Command::GetPlayerPosition
            | Command::GetPlayerRotation
            | Command::GetPlayerVitals
            | Command::GetPlayerStatus
            | Command::GetPlayerList
            | Command::PlayerList
            | Command::PlayerInfo { .. }
            | Command::GetNearbyEntities { .. }
            | Command::GetEntityState { .. }
            | Command::GetEntityEquipment { .. }
            | Command::GetEntityAttributes { .. }
            | Command::GetCombatState
            | Command::GetWorldInfo
            | Command::GetWorldState
            | Command::GetWorldTime
            | Command::GetTime
            | Command::GetWeather
            | Command::GetDimension
            | Command::GetChunks { .. }
            | Command::GetBiome { .. }
            | Command::GetNavigationStatus
            | Command::GetMovementState
            | Command::GetViewState { .. }
            | Command::GetInputState
            | Command::GetCameraState
            | Command::GetDebugState
    )
}

fn fast_op_name(cmd: &Command) -> std::borrow::Cow<'static, str> {
    use std::borrow::Cow;
    let static_name = match cmd {
        Command::Connect => Some("connect"),
        Command::Disconnect => Some("disconnect"),
        Command::Reconnect => Some("reconnect"),
        Command::ListFriendWorlds { .. } => Some("list_friend_worlds"),
        Command::JoinFriendWorld { .. } => Some("join_friend_world"),
        Command::Look { .. } => Some("look"),
        Command::LookAt { .. } => Some("look_at"),
        Command::LookAtActor { .. } => Some("look_at_actor"),
        Command::LookDelta { .. } => Some("look_delta"),
        Command::Walk { .. } => Some("walk"),
        Command::WalkX { .. } => Some("walk_x"),
        Command::Navigate { .. } => Some("navigate"),
        Command::Navigate3d { .. } => Some("navigate_3d"),
        Command::Jump => Some("jump"),
        Command::Stop => Some("stop"),
        Command::Mine { .. } => Some("mine"),
        Command::PlaceBlock { .. } => Some("place_block"),
        Command::PlaceBlockAt { .. } => Some("place_block_at"),
        Command::JumpPlaceBlock { .. } => Some("jump_place_block"),
        Command::UseItem { .. } => Some("use_item"),
        Command::ReleaseItem { .. } => Some("release_item"),
        Command::Attack { .. } => Some("attack"),
        Command::AttackNearest { .. } => Some("attack_nearest"),
        Command::InteractActor { .. } => Some("interact_actor"),
        Command::Chat { .. } => Some("chat"),
        Command::SelectHotbar { .. } => Some("select_hotbar"),
        Command::EquipItem { .. } => Some("equip_item"),
        Command::EquipArmor { .. } => Some("equip_armor"),
        Command::EquipBestWeapon => Some("equip_best_weapon"),
        Command::UnequipItem { .. } => Some("unequip_item"),
        Command::Craft { .. } => Some("craft"),
        Command::ConsumeItem { .. } => Some("consume_item"),
        Command::PickupItems { .. } => Some("pickup_items"),
        Command::DropItem { .. } => Some("drop_item"),
        Command::OpenContainer { .. } => Some("open_container"),
        Command::CloseContainer => Some("close_container"),
        Command::TransferContainer { .. } => Some("transfer_container"),
        Command::CancelAction { .. } => Some("cancel_action"),
        Command::CancelAllActions => Some("cancel_all_actions"),
        Command::ExecuteCommand { .. } => Some("execute_command"),
        _ => None,
    };
    if let Some(name) = static_name {
        Cow::Borrowed(name)
    } else {
        Cow::Owned(
            serde_json::to_value(cmd)
                .ok()
                .and_then(|v| v.get("op").and_then(Value::as_str).map(str::to_owned))
                .unwrap_or_else(|| "unknown".to_owned()),
        )
    }
}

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

/// Human-readable MCP tool execution log entry broadcast to `mcbe-rs-stream` overlays.
#[derive(Clone, Debug, serde::Serialize, serde::Deserialize)]
pub struct McpLogEntry {
    pub id: u64,
    pub timestamp_ms: u64,
    pub tool: String,
    pub label: String,
    pub detail: String,
    pub is_read: bool,
    pub ok: bool,
    pub duration_ms: u64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
}

const MAX_MCP_LOG_HISTORY: usize = 60;

#[derive(Clone)]
pub struct Controller {
    tx: mpsc::Sender<Request>,
    events: broadcast::Sender<SessionEventDto>,
    mcp_logs: Arc<StdMutex<VecDeque<McpLogEntry>>>,
    mcp_log_tx: broadcast::Sender<McpLogEntry>,
    mcp_log_seq: Arc<AtomicU64>,
}

impl Controller {
    /// Start disconnected. Dropping all handles shuts down the owner.
    pub fn start(server: SocketAddr, login: Login) -> Self {
        Self::start_target(ConnectTarget::Server(server), login)
    }

    /// Start disconnected with a generalized connection target (server, friend world, or unbound).
    pub fn start_target(target: ConnectTarget, login: Login) -> Self {
        // Larger command & event buffers prevent spurious 503/lag drops on high-latency servers.
        let (tx, rx) = mpsc::channel(256);
        let (events, _) = broadcast::channel(1024);
        let (mcp_log_tx, _) = broadcast::channel(128);
        tokio::spawn(owner(rx, events.clone(), target, login));
        Self {
            tx,
            events,
            mcp_logs: Arc::new(StdMutex::new(VecDeque::with_capacity(MAX_MCP_LOG_HISTORY))),
            mcp_log_tx,
            mcp_log_seq: Arc::new(AtomicU64::new(1)),
        }
    }

    /// Record and broadcast an MCP tool execution log entry for stream overlays and diagnostics.
    pub fn record_mcp_log(
        &self,
        tool: impl Into<String>,
        label: impl Into<String>,
        detail: impl Into<String>,
        is_read: bool,
        ok: bool,
        duration_ms: u64,
        error: Option<String>,
    ) -> McpLogEntry {
        let id = self.mcp_log_seq.fetch_add(1, Ordering::Relaxed);
        let timestamp_ms = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);
        let entry = McpLogEntry {
            id,
            timestamp_ms,
            tool: tool.into(),
            label: label.into(),
            detail: detail.into(),
            is_read,
            ok,
            duration_ms,
            error,
        };
        if let Ok(mut logs) = self.mcp_logs.lock() {
            if logs.len() >= MAX_MCP_LOG_HISTORY {
                logs.pop_front();
            }
            logs.push_back(entry.clone());
        }
        let _ = self.mcp_log_tx.send(entry.clone());
        entry
    }

    /// Return the most recent MCP log entries (oldest -> newest), optionally excluding read-only tools.
    pub fn recent_mcp_logs(&self, limit: usize, include_reads: bool) -> Vec<McpLogEntry> {
        let Ok(logs) = self.mcp_logs.lock() else {
            return Vec::new();
        };
        let filtered: Vec<McpLogEntry> = logs
            .iter()
            .filter(|e| include_reads || !e.is_read)
            .cloned()
            .collect();
        if filtered.len() <= limit {
            filtered
        } else {
            filtered[filtered.len() - limit..].to_vec()
        }
    }

    /// Subscribe to real-time MCP tool execution logs.
    pub fn subscribe_mcp_logs(&self) -> broadcast::Receiver<McpLogEntry> {
        self.mcp_log_tx.subscribe()
    }

    pub async fn call(&self, cmd: Command) -> Result<Value> {
        if let Some(local) = try_call_local_sync(&cmd) {
            return local;
        }
        let cmd = match cmd {
            Command::LoadPacks { paths } => {
                if paths.is_empty() {
                    return Err(anyhow::anyhow!("paths must not be empty"))
                        .context(Failure::Input);
                }
                let overlay = tokio::task::spawn_blocking(move || {
                    mcbe_rs_core::packs::load_and_install_packs(&paths)
                })
                .await
                .context("pack loader task panicked")
                .context(Failure::Unavailable)?
                .context(Failure::Input)?;
                return Ok(pack_overlay_summary_value(&overlay));
            }
            Command::LevelBlock {
                world_dir,
                position,
                dimension,
            } => {
                let dim = dimension.unwrap_or_else(|| "overworld".to_owned());
                let info = tokio::task::spawn_blocking(move || {
                    mcbe_rs_core::level_world::inspect_level_block(
                        std::path::Path::new(&world_dir),
                        position,
                        &dim,
                    )
                })
                .await
                .context("level reader task panicked")
                .context(Failure::Unavailable)?
                .context(Failure::Input)?;
                return serde_json::to_value(info).context("failed to serialize level block");
            }
            Command::ExecuteSequence {
                steps,
                stop_on_error,
                step_delay_ms,
                timeout_ms,
            } => {
                if steps.is_empty() || steps.len() > 64 {
                    return Err(anyhow::anyhow!("steps must contain 1..=64 commands"))
                        .context(Failure::Input);
                }
                let mut parsed: Vec<(String, Command)> = Vec::with_capacity(steps.len());
                for (idx, raw) in steps.into_iter().enumerate() {
                    let op = raw
                        .get("op")
                        .and_then(Value::as_str)
                        .unwrap_or("unknown")
                        .to_owned();
                    let step_cmd: Command = serde_json::from_value(raw)
                        .with_context(|| format!("invalid command at step {idx}"))
                        .context(Failure::Input)?;
                    if matches!(step_cmd, Command::ExecuteSequence { .. }) {
                        return Err(anyhow::anyhow!(
                            "nested execute_sequence is not allowed (step {idx})"
                        ))
                        .context(Failure::Input);
                    }
                    parsed.push((op, step_cmd));
                }
                return self
                    .call_sequence(
                        parsed,
                        stop_on_error.unwrap_or(true),
                        step_delay_ms.unwrap_or(0),
                        timeout_ms.unwrap_or(60_000),
                    )
                    .await;
            }
            Command::Mine {
                phase: phase @ (None | Some(MinePhase::Start)),
                position,
                face,
                aim,
                enforce_reach,
                wait: Some(true),
                timeout_ms,
            } => {
                // Start mining via owner, then wait outside the owner task so WebUI drive/input
                // and other requests are never blocked while the block breaks.
                let start_res = Box::pin(self.call(Command::Mine {
                    phase,
                    position,
                    face,
                    aim,
                    enforce_reach,
                    wait: Some(false),
                    timeout_ms: None,
                }))
                .await?;
                if start_res["accepted"].as_bool() != Some(true)
                    || start_res["instant"].as_bool() == Some(true)
                    || start_res["completed"].as_bool() == Some(true)
                {
                    return Ok(start_res);
                }
                let Some(pos_arr) = start_res["position"].as_array().filter(|a| a.len() == 3) else {
                    return Ok(start_res);
                };
                let pos = [
                    pos_arr[0].as_i64().unwrap_or(0) as i32,
                    pos_arr[1].as_i64().unwrap_or(0) as i32,
                    pos_arr[2].as_i64().unwrap_or(0) as i32,
                ];
                let resolved_face = start_res["face"].as_u64().map(|v| v as u8);
                let expected_secs = start_res["break_seconds"]
                    .as_f64()
                    .map(|v| v as f32)
                    .unwrap_or(1.0)
                    .clamp(0.05, 30.0);
                let budget = Duration::from_millis(
                    timeout_ms
                        .unwrap_or(((expected_secs * 1000.0) as u64).saturating_add(2500))
                        .clamp(200, 60_000),
                );
                let expected_dur = Duration::from_secs_f32(expected_secs);
                let started = Instant::now();
                let mut finished = false;
                while started.elapsed() < budget {
                    if started.elapsed() >= expected_dur {
                        let _ = Box::pin(self.call(Command::Mine {
                            phase: Some(MinePhase::Finish),
                            position: Some(pos),
                            face: resolved_face,
                            aim,
                            enforce_reach,
                            wait: Some(false),
                            timeout_ms: None,
                        }))
                        .await;
                        finished = true;
                        break;
                    }
                    if let Ok(st) = Box::pin(self.call(Command::GetActionStatus)).await
                        && st["mining"]["active"].as_bool() == Some(false)
                    {
                        finished = true;
                        break;
                    }
                    let sleep_for = Duration::from_millis(50)
                        .min(expected_dur.saturating_sub(started.elapsed()).max(Duration::from_millis(10)))
                        .min(budget.saturating_sub(started.elapsed()));
                    tokio::time::sleep(sleep_for).await;
                }
                if !finished {
                    let _ = Box::pin(self.call(Command::Mine {
                        phase: Some(MinePhase::Abort),
                        position: Some(pos),
                        face: resolved_face,
                        aim,
                        enforce_reach,
                        wait: Some(false),
                        timeout_ms: None,
                    }))
                    .await;
                }
                return Ok(json!({
                    "accepted": true,
                    "mining": false,
                    "completed": finished,
                    "timed_out": !finished,
                    "waited_ms": started.elapsed().as_millis() as u64,
                    "phase": if finished { MinePhase::Finish } else { MinePhase::Abort },
                    "position": pos,
                    "face": resolved_face
                }));
            }
            Command::WaitUntil {
                condition,
                item,
                count,
                value,
                position,
                distance,
                timeout_ms,
                poll_interval_ms,
            } => {
                let cond = condition.trim().to_ascii_lowercase();
                if !matches!(
                    cond.as_str(),
                    "connected"
                        | "initialized"
                        | "on_ground"
                        | "not_mining"
                        | "mining_idle"
                        | "navigation_idle"
                        | "container_open"
                        | "container_closed"
                        | "item_count_at_least"
                        | "health_at_least"
                        | "health_at_most"
                        | "near_position"
                ) {
                    return Err(anyhow::anyhow!("unsupported wait_until condition `{condition}`"))
                        .context(Failure::Input);
                }
                let timeout = Duration::from_millis(timeout_ms.unwrap_or(10_000).clamp(50, 60_000));
                let interval = Duration::from_millis(poll_interval_ms.unwrap_or(100).clamp(50, 2_000));
                let started = Instant::now();
                let mut checks = 0u32;
                let mut last_state = Value::Null;
                loop {
                    checks += 1;
                    let check_res: Result<bool> = match cond.as_str() {
                        "connected" | "initialized" => {
                            Box::pin(self.call(Command::Observation)).await.map(|st| {
                                let is_conn = st["connected"].as_bool().unwrap_or(false);
                                let is_init = st["phase"].as_str() == Some("Initialized");
                                last_state = json!({"connected": is_conn, "phase": st["phase"]});
                                if cond == "connected" { is_conn } else { is_conn && is_init }
                            })
                        }
                        "on_ground" => {
                            Box::pin(self.call(Command::GetPlayerPosition)).await.map(|st| {
                                last_state = st.clone();
                                st["on_ground"].as_bool().unwrap_or(false)
                            })
                        }
                        "not_mining" | "mining_idle" => {
                            Box::pin(self.call(Command::GetActionStatus)).await.map(|st| {
                                last_state = st.clone();
                                st["mining"].is_null()
                            })
                        }
                        "navigation_idle" => {
                            Box::pin(self.call(Command::GetNavigationStatus)).await.map(|st| {
                                last_state = st.clone();
                                !st["active"].as_bool().unwrap_or(false)
                            })
                        }
                        "container_open" | "container_closed" => {
                            Box::pin(self.call(Command::GetContainerContents)).await.map(|st| {
                                last_state = st.clone();
                                let open = st["open"].as_bool().unwrap_or(false);
                                if cond == "container_open" { open } else { !open }
                            })
                        }
                        "item_count_at_least" => {
                            Box::pin(self.call(Command::GetInventorySummary)).await.map(|st| {
                                last_state = st.clone();
                                let target = item.as_deref().unwrap_or("").to_ascii_lowercase();
                                let need = u64::from(count.unwrap_or(1));
                                let total: u64 = st["by_item"]
                                    .as_object()
                                    .map(|map| {
                                        map.iter()
                                            .filter(|(name, _)| {
                                                target.is_empty()
                                                    || name.to_ascii_lowercase().contains(&target)
                                            })
                                            .filter_map(|(_, entry)| entry["count"].as_u64())
                                            .sum()
                                    })
                                    .unwrap_or(0);
                                total >= need
                            })
                        }
                        "health_at_least" | "health_at_most" => {
                            Box::pin(self.call(Command::GetPlayerVitals)).await.map(|st| {
                                last_state = st.clone();
                                let hp = st["vitals"]["health"].as_f64().unwrap_or(0.0) as f32;
                                let threshold = value.unwrap_or(10.0);
                                if cond == "health_at_least" { hp >= threshold } else { hp <= threshold }
                            })
                        }
                        "near_position" => {
                            let target = position
                                .context("near_position requires `position: [x, y, z]`")
                                .context(Failure::Input)?;
                            Box::pin(self.call(Command::GetPlayerPosition)).await.map(|st| {
                                last_state = st.clone();
                                let max_d = distance.unwrap_or(2.0).max(0.1);
                                if let Some(arr) = st["feet"].as_array()
                                    && arr.len() == 3
                                {
                                    let dx = arr[0].as_f64().unwrap_or(0.0) as f32 - target[0];
                                    let dy = arr[1].as_f64().unwrap_or(0.0) as f32 - target[1];
                                    let dz = arr[2].as_f64().unwrap_or(0.0) as f32 - target[2];
                                    (dx * dx + dy * dy + dz * dz).sqrt() <= max_d
                                } else {
                                    false
                                }
                            })
                        }
                        _ => Ok(false),
                    };
                    let matched = match check_res {
                        Ok(flag) => flag,
                        Err(err) => {
                            // Tolerate transient busy/lag errors while waiting until timeout expires.
                            last_state = json!({"transient_error": format!("{err:#}")});
                            false
                        }
                    };
                    if matched {
                        return Ok(json!({
                            "matched": true,
                            "timed_out": false,
                            "condition": cond,
                            "elapsed_ms": started.elapsed().as_millis() as u64,
                            "checks": checks,
                            "last_state": last_state
                        }));
                    }
                    if started.elapsed() >= timeout {
                        return Ok(json!({
                            "matched": false,
                            "timed_out": true,
                            "condition": cond,
                            "elapsed_ms": started.elapsed().as_millis() as u64,
                            "checks": checks,
                            "last_state": last_state
                        }));
                    }
                    tokio::time::sleep(interval.min(timeout.saturating_sub(started.elapsed()))).await;
                }
            }
            other => other,
        };
        let (reply, result) = oneshot::channel();
        tokio::time::timeout(Duration::from_secs(5), self.tx.send(Request::Command(cmd, reply)))
            .await
            .map_err(|_| anyhow::anyhow!("bot busy (command queue timed out)"))
            .context(Failure::Unavailable)?
            .map_err(|_| anyhow::anyhow!("bot controller stopped"))
            .context(Failure::Unavailable)?;
        result
            .await
            .context("bot controller stopped")
            .context(Failure::Unavailable)?
    }

    /// Execute a pre-validated sequence of typed commands without redundant JSON round-trips.
    /// When `step_delay_ms == 0` and all steps can run directly inside the owner task, the entire
    /// batch is dispatched in a single mpsc round-trip (or zero round-trips for local-only commands).
    pub async fn call_sequence(
        &self,
        steps: Vec<(String, Command)>,
        stop_on_error: bool,
        step_delay_ms: u64,
        timeout_ms: u64,
    ) -> Result<Value> {
        if steps.is_empty() || steps.len() > 64 {
            return Err(anyhow::anyhow!("steps must contain 1..=64 commands"))
                .context(Failure::Input);
        }
        let delay = Duration::from_millis(step_delay_ms.min(5_000));
        let budget = Duration::from_millis(timeout_ms.clamp(100, 120_000));
        let started = Instant::now();

        // Fast path 1: all steps are synchronous local commands and no inter-step delay is requested.
        if delay.is_zero()
            && steps.iter().all(|(_, cmd)| {
                matches!(
                    cmd,
                    Command::Ping
                        | Command::ApiInfo
                        | Command::BlockState { .. }
                        | Command::GetPacks
                        | Command::EntityHitbox { .. }
                )
            })
        {
            let total_steps = steps.len();
            let mut results = Vec::with_capacity(total_steps);
            let mut overall_status = "completed";
            for (index, (op, step_cmd)) in steps.into_iter().enumerate() {
                if started.elapsed() >= budget {
                    overall_status = "timed_out";
                    break;
                }
                let step_start = Instant::now();
                let res = try_call_local_sync(&step_cmd).unwrap_or_else(|| {
                    Err(anyhow::anyhow!("unexpected non-local command")).context(Failure::Input)
                });
                let step_ms = step_start.elapsed().as_millis() as u64;
                match res {
                    Ok(val) => {
                        results.push(json!({
                            "index": index,
                            "op": op,
                            "status": "completed",
                            "duration_ms": step_ms,
                            "result": val
                        }));
                    }
                    Err(err) => {
                        results.push(json!({
                            "index": index,
                            "op": op,
                            "status": "failed",
                            "duration_ms": step_ms,
                            "error": format!("{err:#}")
                        }));
                        overall_status = "failed";
                        if stop_on_error {
                            break;
                        }
                    }
                }
            }
            return Ok(json!({
                "completed": overall_status == "completed",
                "status": overall_status,
                "total_steps": total_steps,
                "executed_steps": results.len(),
                "duration_ms": started.elapsed().as_millis() as u64,
                "steps": results
            }));
        }

        // Fast path 2: single mpsc round-trip batch directly inside the owner task.
        if delay.is_zero() && steps.iter().all(|(_, cmd)| is_batchable_in_owner(cmd)) {
            let (reply, result) = oneshot::channel();
            tokio::time::timeout(
                Duration::from_secs(5),
                self.tx.send(Request::Batch {
                    steps,
                    stop_on_error,
                    budget,
                    reply,
                }),
            )
            .await
            .map_err(|_| anyhow::anyhow!("bot busy (command queue timed out)"))
            .context(Failure::Unavailable)?
            .map_err(|_| anyhow::anyhow!("bot controller stopped"))
            .context(Failure::Unavailable)?;
            return result
                .await
                .context("bot controller stopped")
                .context(Failure::Unavailable)?;
        }

        // Fallback path: inter-step delay or async/blocking steps (e.g., WaitUntil, LoadPacks).
        let total_steps = steps.len();
        let mut results = Vec::with_capacity(total_steps);
        let mut overall_status = "completed";
        for (index, (op, step_cmd)) in steps.into_iter().enumerate() {
            if started.elapsed() >= budget {
                overall_status = "timed_out";
                break;
            }
            let step_start = Instant::now();
            let remaining = budget.saturating_sub(started.elapsed());
            let step_res =
                tokio::time::timeout(remaining, Box::pin(self.call(step_cmd))).await;
            let step_ms = step_start.elapsed().as_millis() as u64;
            match step_res {
                Ok(Ok(val)) => {
                    results.push(json!({
                        "index": index,
                        "op": op,
                        "status": "completed",
                        "duration_ms": step_ms,
                        "result": val
                    }));
                }
                Ok(Err(err)) => {
                    results.push(json!({
                        "index": index,
                        "op": op,
                        "status": "failed",
                        "duration_ms": step_ms,
                        "error": format!("{err:#}")
                    }));
                    overall_status = "failed";
                    if stop_on_error {
                        break;
                    }
                }
                Err(_) => {
                    results.push(json!({
                        "index": index,
                        "op": op,
                        "status": "timed_out",
                        "duration_ms": step_ms,
                        "error": "sequence timeout exceeded"
                    }));
                    overall_status = "timed_out";
                    break;
                }
            }
            if !delay.is_zero() && index + 1 < total_steps && started.elapsed() < budget {
                tokio::time::sleep(delay.min(budget.saturating_sub(started.elapsed()))).await;
            }
        }
        Ok(json!({
            "completed": overall_status == "completed",
            "status": overall_status,
            "total_steps": total_steps,
            "executed_steps": results.len(),
            "duration_ms": started.elapsed().as_millis() as u64,
            "steps": results
        }))
    }

    /// Return a terrain snapshot centered on the player with a configurable horizontal radius (`16..=64` blocks).
    pub async fn terrain_snapshot(&self, radius: Option<i32>) -> Result<Option<Value>> {
        let radius = radius.unwrap_or(16).clamp(16, 64);
        let (reply, result) = oneshot::channel();
        tokio::time::timeout(
            Duration::from_secs(5),
            self.tx.send(Request::TerrainSnapshot { radius, reply }),
        )
        .await
        .map_err(|_| anyhow::anyhow!("bot busy (terrain snapshot queue timed out)"))
        .context(Failure::Unavailable)?
        .map_err(|_| anyhow::anyhow!("bot controller stopped"))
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
    let state = mcbe_rs_core::registry::resolve_block(id)?;
    let mut obj = json!({
        "id": id,
        "name": state.name,
        "properties": state.properties,
        "boxes": state.collision_boxes,
        "outline_box": state.outline_box,
        "visual_box": state.visual_box,
        "hardness": state.hardness,
        "friction": state.friction,
        "is_solid": state.is_solid,
        "requires_correct_tool": state.requires_correct_tool,
        "light_dampening": state.light_dampening,
        "light_emission": state.light_emission,
        "can_contain_liquid": state.can_contain_liquid,
        "break_seconds": state.break_seconds,
        "source": state.source
    });
    if let Some(gid) = state.geometry_id {
        obj["geometry_id"] = json!(gid);
    }
    if let Some(cs) = state.culling_shape {
        obj["culling_shape"] = json!(cs);
    }
    Some(obj)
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

fn entity_hitbox_record(kind: &str) -> Option<Value> {
    let hb = mcbe_rs_core::registry::resolve_entity_hitbox(kind)?;
    serde_json::to_value(hb).ok()
}

pub fn entity_hitbox_json(kind: &str) -> std::result::Result<Value, Value> {
    entity_hitbox_record(kind)
        .map(|hitbox| json!({"result": hitbox}))
        .ok_or_else(|| json!({
            "error": "unknown entity kind",
            "code": "not_found"
        }))
}

fn pack_overlay_summary_value(overlay: &mcbe_rs_core::registry::PackOverlay) -> Value {
    let mut block_names: Vec<&str> = overlay.blocks_by_name.keys().map(String::as_str).collect();
    block_names.sort_unstable();
    let mut shape_names: Vec<&str> = overlay.voxel_shapes.keys().map(String::as_str).collect();
    shape_names.sort_unstable();
    let mut entity_names: Vec<&str> = overlay.entities.keys().map(String::as_str).collect();
    entity_names.sort_unstable();
    let mut geometry_names: Vec<&str> = overlay.geometries.keys().map(String::as_str).collect();
    geometry_names.sort_unstable();
    json!({
        "packs": overlay.loaded_packs,
        "custom_block_states": overlay.block_states.len(),
        "custom_blocks": block_names,
        "voxel_shapes": shape_names,
        "entities": entity_names,
        "geometries": geometry_names,
        "diagnostics": overlay.diagnostics
    })
}

pub fn packs_summary_json() -> Value {
    let overlay = mcbe_rs_core::registry::pack_overlay_snapshot();
    json!({"result": pack_overlay_summary_value(&overlay)})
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
        SessionEvent::EntityHurt { runtime_id } => {
            Some(SessionEventDto::EntityHurt { runtime_id: runtime_id.to_string() })
        }
        SessionEvent::EntityAnimated { runtime_id, action } => {
            Some(SessionEventDto::EntityAnimated { runtime_id: runtime_id.to_string(), action: action.clone() })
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
        SessionEvent::WeatherChanged {
            raining,
            thundering,
            rain_level,
            lightning_level,
        } => Some(SessionEventDto::WeatherChanged {
            raining: *raining,
            thundering: *thundering,
            rain_level: *rain_level,
            lightning_level: *lightning_level,
        }),
        SessionEvent::TitleReceived {
            kind,
            text,
            fade_in_ticks,
            stay_ticks,
            fade_out_ticks,
        } => Some(SessionEventDto::TitleReceived {
            kind: kind.clone(),
            text: text.clone(),
            fade_in_ticks: *fade_in_ticks,
            stay_ticks: *stay_ticks,
            fade_out_ticks: *fade_out_ticks,
        }),
        SessionEvent::ToastReceived { title, content } => Some(SessionEventDto::ToastReceived {
            title: title.clone(),
            content: content.clone(),
        }),
        SessionEvent::SoundPlayed {
            name,
            position,
            volume,
            pitch,
        } => Some(SessionEventDto::SoundPlayed {
            name: name.clone(),
            position: *position,
            volume: *volume,
            pitch: *pitch,
        }),
        SessionEvent::ParticleSpawned { name, position } => Some(SessionEventDto::ParticleSpawned {
            name: name.clone(),
            position: *position,
        }),
        SessionEvent::BlockBreakProgress { position, action, rate } => {
            Some(SessionEventDto::BlockBreakProgress {
                position: *position,
                action: action.clone(),
                rate: *rate,
            })
        }
        SessionEvent::BossBarUpdated {
            boss_unique_id,
            name,
            health_percent,
            removed,
        } => Some(SessionEventDto::BossBarUpdated {
            boss_unique_id: boss_unique_id.to_string(),
            name: name.clone(),
            health_percent: *health_percent,
            removed: *removed,
        }),
        SessionEvent::ModalFormRequested { form_id, form_json } => {
            Some(SessionEventDto::ModalFormRequested {
                form_id: *form_id,
                form_json: form_json.clone(),
            })
        }
        SessionEvent::ModalFormsClosed => Some(SessionEventDto::ModalFormsClosed),
        SessionEvent::ContainerOpened {
            container_id,
            container_type,
            position,
        } => Some(SessionEventDto::ContainerOpened {
            container_id: *container_id,
            container_type: container_type.clone(),
            position: *position,
        }),
        SessionEvent::ContainerClosed { container_id } => Some(SessionEventDto::ContainerClosed {
            container_id: *container_id,
        }),
        SessionEvent::ContainerDataUpdated {
            container_id,
            property_id,
            value,
        } => Some(SessionEventDto::ContainerDataUpdated {
            container_id: *container_id,
            property_id: *property_id,
            value: *value,
        }),
        SessionEvent::ItemCooldownStarted {
            category,
            duration_ticks,
        } => Some(SessionEventDto::ItemCooldownStarted {
            category: category.clone(),
            duration_ticks: *duration_ticks,
        }),
        SessionEvent::PacketViolationWarning {
            violation_type,
            violation_severity,
            violating_packet_id,
            violation_context,
        } => Some(SessionEventDto::PacketViolationWarning {
            violation_type: violation_type.clone(),
            violation_severity: violation_severity.clone(),
            violating_packet_id: violating_packet_id.clone(),
            violation_context: violation_context.clone(),
        }),
        SessionEvent::NetworkStackLatency {
            creation_time,
            is_from_server,
        } => Some(SessionEventDto::NetworkStackLatency {
            creation_time: *creation_time,
            is_from_server: *is_from_server,
        }),
        SessionEvent::ChunkPublisherUpdated {
            position,
            radius,
            saved_chunks,
        } => Some(SessionEventDto::ChunkPublisherUpdated {
            position: *position,
            radius: *radius,
            saved_chunks: *saved_chunks,
        }),
        SessionEvent::AvailableCommandsReceived { count } => {
            Some(SessionEventDto::AvailableCommandsReceived { count: *count })
        }
        SessionEvent::AvailableActorIdentifiersReceived { count } => {
            Some(SessionEventDto::AvailableActorIdentifiersReceived { count: *count })
        }
        SessionEvent::TransferRequested {
            server_address,
            server_port,
            reload_world,
        } => Some(SessionEventDto::TransferRequested {
            server_address: server_address.clone(),
            server_port: *server_port,
            reload_world: *reload_world,
        }),
        SessionEvent::ResourcePackDownloadCompleted {
            resource_name,
            total_bytes,
        } => Some(SessionEventDto::ResourcePackDownloadCompleted {
            resource_name: resource_name.clone(),
            total_bytes: *total_bytes,
        }),
        SessionEvent::BlockActorDataUpdated { position, id } => {
            Some(SessionEventDto::BlockActorDataUpdated {
                position: *position,
                id: id.clone(),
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

    #[test]
    fn extended_protocol_events_convert_to_dtos() {
        let cases = [
            (
                SessionEvent::ModalFormRequested {
                    form_id: 7,
                    form_json: r#"{"type":"form"}"#.into(),
                },
                "modal_form_requested",
            ),
            (SessionEvent::ModalFormsClosed, "modal_forms_closed"),
            (
                SessionEvent::ContainerOpened {
                    container_id: 1,
                    container_type: "Container".into(),
                    position: Some([1, 64, 2]),
                },
                "container_opened",
            ),
            (
                SessionEvent::ContainerClosed { container_id: 1 },
                "container_closed",
            ),
            (
                SessionEvent::PacketViolationWarning {
                    violation_type: "Malformed".into(),
                    violation_severity: "Warning".into(),
                    violating_packet_id: "PlayerAuthInput".into(),
                    violation_context: "ctx".into(),
                },
                "packet_violation_warning",
            ),
            (
                SessionEvent::NetworkStackLatency {
                    creation_time: 1000,
                    is_from_server: true,
                },
                "network_stack_latency",
            ),
            (
                SessionEvent::ChunkPublisherUpdated {
                    position: [0, 64, 0],
                    radius: 128,
                    saved_chunks: 4,
                },
                "chunk_publisher_updated",
            ),
            (
                SessionEvent::AvailableCommandsReceived { count: 15 },
                "available_commands_received",
            ),
            (
                SessionEvent::AvailableActorIdentifiersReceived { count: 90 },
                "available_actor_identifiers_received",
            ),
            (
                SessionEvent::TransferRequested {
                    server_address: "hub.example.com".into(),
                    server_port: 19132,
                    reload_world: false,
                },
                "transfer_requested",
            ),
            (
                SessionEvent::ResourcePackDownloadCompleted {
                    resource_name: "pack_1.0".into(),
                    total_bytes: 1024,
                },
                "resource_pack_download_completed",
            ),
            (
                SessionEvent::BlockActorDataUpdated {
                    position: [2, 65, -3],
                    id: Some("Sign".into()),
                },
                "block_actor_data_updated",
            ),
        ];
        for (event, expected_type) in cases {
            let dto = to_event_dto(&event).expect("event must convert to DTO");
            let json = serde_json::to_value(dto).unwrap();
            assert_eq!(json["type"], expected_type);
        }
    }
}

async fn login_to(target: &ConnectTarget, login: &Login) -> Result<Session> {
    match target {
        ConnectTarget::Unbound => {
            bail!("no server or friend world selected yet; call join_friend_world first")
        }
        ConnectTarget::Server(server) => match login {
            Login::Offline(name) => {
                mcbe_rs_core::connect_offline(&ConnectOptions::new(*server, name)).await
            }
            Login::CachedOnline => {
                use mcbe_rs_core::storage::{load_account, open_default_store, save_account};
                let info = mcbe_rs_core::query_server_info(*server, Duration::from_secs(10)).await?;
                mcbe_rs_core::version::check_protocol(info.protocol)?;
                let mut store = open_default_store()?;
                let (mut services, id) = load_account(store.as_mut(), &info.game_version)?
                    .context("no cached account: sign in with mcbe-rs-cli connect-online first")?;
                let mut opts = ConnectOptions::new(*server, "");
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
        },
        ConnectTarget::FriendWorld(friend_target) => {
            let placeholder: SocketAddr = "0.0.0.0:19132".parse().expect("valid placeholder");
            let needs_online = matches!(
                friend_target,
                mcbe_rs_core::FriendWorldTarget::XboxLive { .. }
            );
            match (login, needs_online) {
                (Login::Offline(name), false) => {
                    // For LAN/Direct friend worlds in offline mode, still try the cached online
                    // Microsoft account if available so official Bedrock hosts accept the join;
                    // otherwise fall back to offline identity cleanly.
                    if let Ok(mut store) = mcbe_rs_core::storage::open_default_store()
                        && let Ok(Some((mut services, id))) = mcbe_rs_core::storage::load_account(
                            store.as_mut(),
                            mcbe_rs_core::GAME_VERSION,
                        )
                    {
                        let mut opts = ConnectOptions::new(placeholder, "");
                        opts.device_id = Some(id);
                        let connected = mcbe_rs_core::connect_friend_world(
                            friend_target,
                            &opts,
                            Some(&mut services),
                        )
                        .await;
                        let _ = mcbe_rs_core::storage::save_account(store.as_mut(), &services, id);
                        return connected;
                    }
                    let opts = ConnectOptions::new(placeholder, name);
                    mcbe_rs_core::connect_friend_world(friend_target, &opts, None).await
                }
                (_, true) | (Login::CachedOnline, false) => {
                    use mcbe_rs_core::storage::{load_account, open_default_store, save_account};
                    let mut store = open_default_store()?;
                    let (mut services, id) =
                        load_account(store.as_mut(), mcbe_rs_core::GAME_VERSION)?.context(
                            "no cached account: sign in with mcbe-rs-cli friends or connect-online first",
                        )?;
                    let mut opts = ConnectOptions::new(placeholder, "");
                    opts.device_id = Some(id);
                    let connected =
                        mcbe_rs_core::connect_friend_world(friend_target, &opts, Some(&mut services))
                            .await;
                    if let Err(error) = save_account(store.as_mut(), &services, id) {
                        if let Ok(session) = connected {
                            session.close().await;
                        }
                        return Err(error).context("saving account after friend world connection");
                    }
                    connected
                }
            }
        }
    }
}

async fn discover_friend_worlds(
    include_lan: bool,
    lan_timeout: Duration,
) -> (Vec<mcbe_rs_core::FriendWorld>, bool, Option<String>) {
    let mut worlds = Vec::new();
    let mut xbox_signed_in = false;
    let mut xbox_error = None;

    match mcbe_rs_core::storage::open_default_store().and_then(|mut store| {
        let loaded = mcbe_rs_core::storage::load_account(store.as_mut(), mcbe_rs_core::GAME_VERSION)?;
        Ok((store, loaded))
    }) {
        Ok((mut store, Some((mut services, id)))) => {
            xbox_signed_in = true;
            match mcbe_rs_core::list_xbox_friend_worlds(&mut services).await {
                Ok(xbox_worlds) => worlds.extend(xbox_worlds),
                Err(err) => xbox_error = Some(format!("{err:#}")),
            }
            let _ = mcbe_rs_core::storage::save_account(store.as_mut(), &services, id);
        }
        Ok((_, None)) => {
            xbox_error = Some(
                "not signed in to Xbox Live (run mcbe-rs-cli friends or connect-online to sign in)"
                    .to_owned(),
            );
        }
        Err(err) => {
            xbox_error = Some(format!("{err:#}"));
        }
    }

    if include_lan {
        if let Ok(lan_worlds) = mcbe_rs_core::list_lan_worlds(lan_timeout).await {
            for lan in lan_worlds {
                let duplicate_xbox = lan.nethernet_id.as_deref().is_some_and(|id| {
                    worlds.iter().any(|w| {
                        w.nethernet_id.as_deref() == Some(id)
                            && w.transport == mcbe_rs_core::FriendTransport::NetherNetXbox
                    })
                });
                if !duplicate_xbox {
                    worlds.push(lan);
                }
            }
        }
    }

    (worlds, xbox_signed_in, xbox_error)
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

    #[test]
    fn transient_reconnect_error_classifier_matches_session_teardown_races() {
        assert!(super::is_transient_reconnect_error(&anyhow::anyhow!(
            "server disconnected while waiting for login status: reason=LoggedInOtherLocation"
        )));
        assert!(super::is_transient_reconnect_error(&anyhow::anyhow!(
            "NetherNet connection timed out"
        )));
        assert!(!super::is_transient_reconnect_error(&anyhow::anyhow!(
            "no cached account"
        )));
    }

    #[test]
    fn explicit_friend_target_prefers_lan_and_xbox_over_direct_addr() {
        let lan = super::resolve_explicit_friend_target(
            Some("lan"),
            Some("123456"),
            None,
            None,
            Some("192.168.1.20:7551"),
            Some("Host".into()),
            Some("LAN World".into()),
        )
        .unwrap()
        .unwrap();
        assert!(matches!(
            lan,
            mcbe_rs_core::FriendWorldTarget::Lan { ref network_id, .. } if network_id == "123456"
        ));

        let pmsg = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
        let xbox = super::resolve_explicit_friend_target(
            Some("xbox_invite"),
            Some("999888"),
            Some(pmsg),
            None,
            Some("192.168.1.30:19132"),
            Some("Friend".into()),
            Some("Invite World".into()),
        )
        .unwrap()
        .unwrap();
        assert!(matches!(
            xbox,
            mcbe_rs_core::FriendWorldTarget::XboxLive { ref nethernet_id, .. } if nethernet_id == "999888"
        ));
    }
}

fn collision_name(collision: BlockCollision) -> &'static str {
    match collision {
        BlockCollision::Air => "air",
        BlockCollision::Passable => "passable",
        BlockCollision::Fluid => "fluid",
        BlockCollision::Solid => "solid",
        BlockCollision::DirtPath => "dirt_path",
        BlockCollision::BottomSlab => "bottom_slab",
        BlockCollision::TopSlab => "top_slab",
        BlockCollision::Shape(_) => "shape",
        BlockCollision::Dynamic(_) => "dynamic",
        BlockCollision::Unknown => "unknown",
    }
}

fn build_terrain_payload(s: &Session, sample_radius: i32) -> Option<Value> {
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
    feet.filter(|(x, y, z)| x.is_finite() && y.is_finite() && z.is_finite())
        .map(|(x, feet, z)| {
            let sample_radius = sample_radius.clamp(16, 64);
            const SAMPLE_HEIGHT: i32 = 32;
            let y = terrain_anchor(feet);
            let cx = terrain_anchor(x);
            let cz = terrain_anchor(z);
            let bottom = y.saturating_sub(SAMPLE_HEIGHT / 2);
            let mut palette = std::collections::BTreeMap::new();
            let width = (sample_radius * 2 + 1) as usize;
            let mut cells = Vec::with_capacity(SAMPLE_HEIGHT as usize * width * width);
            let layers: Vec<Vec<String>> = (0..SAMPLE_HEIGHT)
                .map(|dy| {
                    (-sample_radius..=sample_radius)
                        .map(|dz| {
                            (-sample_radius..=sample_radius)
                                .map(|dx| {
                                    let bx = cx.saturating_add(dx);
                                    let by = bottom.saturating_add(dy);
                                    let bz = cz.saturating_add(dz);
                                    let ids = s.blocks().runtime_ids(bx, by, bz);
                                    let mut visible = None;
                                    if s.blocks().uses_hashed_ids() {
                                        for &id in ids.iter().flatten() {
                                            if let Some(state) =
                                                mcbe_rs_core::registry::resolve_block(id)
                                            {
                                                let is_air = state.name == "minecraft:air";
                                                let state_name = if visible.is_none() && !is_air {
                                                    Some(state.name.clone())
                                                } else {
                                                    None
                                                };
                                                palette.entry(id).or_insert_with(|| {
                                                    json!({
                                                        "name": state.name,
                                                        "properties": state.properties,
                                                        "boxes": state.collision_boxes,
                                                        "outline_box": state.outline_box,
                                                        "visual_box": state.visual_box,
                                                        "hardness": state.hardness,
                                                        "friction": state.friction,
                                                        "is_solid": state.is_solid,
                                                        "break_seconds": state.break_seconds,
                                                        "source": state.source
                                                    })
                                                });
                                                if state_name.is_some() {
                                                    visible = state_name;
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
                                        visible.as_deref(),
                                        Some(
                                            "minecraft:short_grass"
                                                | "minecraft:tall_grass"
                                                | "minecraft:fern"
                                                | "minecraft:large_fern"
                                        )
                                    ) {
                                        return 'g';
                                    }
                                    if visible.as_deref() == Some("minecraft:grass_block") {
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
                                        BlockCollision::Fluid => '~',
                                        BlockCollision::Shape(_) | BlockCollision::Dynamic(_) => 's',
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
            let mut biome_palette: Vec<String> = Vec::new();
            let mut biome_to_idx: HashMap<String, u16> = HashMap::new();
            let mut biomes: Vec<u16> = Vec::with_capacity(width * width);
            for dz in -sample_radius..=sample_radius {
                for dx in -sample_radius..=sample_radius {
                    let bx = cx.saturating_add(dx);
                    let bz = cz.saturating_add(dz);
                    if let Some(name) = s.blocks().biome_name_at(bx, y, bz) {
                        let short = name.strip_prefix("minecraft:").unwrap_or(name);
                        let idx = if let Some(&existing) = biome_to_idx.get(short) {
                            existing
                        } else if biome_palette.len() < 0xFFFE {
                            let next_idx = biome_palette.len() as u16;
                            biome_palette.push(short.to_owned());
                            biome_to_idx.insert(short.to_owned(), next_idx);
                            next_idx
                        } else {
                            0xFFFF
                        };
                        biomes.push(idx);
                    } else {
                        biomes.push(0xFFFF);
                    }
                }
            }
            json!({
                "y": y,
                "rows": layers[5],
                "layers": layers,
                "bottom": bottom,
                "origin": [
                    cx.saturating_sub(sample_radius),
                    bottom,
                    cz.saturating_sub(sample_radius)
                ],
                "cells": cells,
                "palette": palette,
                "biome_palette": biome_palette,
                "biomes": biomes,
                "registry_size": mcbe_rs_core::registry::state_count(),
                "player": [
                    x - cx.saturating_sub(sample_radius) as f32,
                    feet - bottom as f32,
                    z - cz.saturating_sub(sample_radius) as f32
                ]
            })
        })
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
        build_terrain_payload(s, 16)
    } else {
        None
    };
    let actors = feet.map_or_else(Vec::new, |center| s.render_entities(center));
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
        "flight_control": s.supports_flight(),
        "can_mine": s.supports_mining(),
        "can_place": s.supports_placement(),
        "instant_mine": s.is_creative(),
        "adventure_blocks": s.adventure_block_permissions(),
        "dimension": s.dimension(),
        "game_mode": s.game_mode_name(),
        "player_box": s.player_aabb(),
        "vitals": s.player_vitals(),
        "boss_bars": s.boss_bars(),
        "scoreboard_sidebar": s.scoreboard_sidebar(),
        "difficulty": s.difficulty(),
        "last_server_time": s.last_server_time(),
        "inventory": s.inventory(),
        "inventory_revision": s.inventory_revision(),
        "open_container": s.open_container_info(),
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

fn is_transient_reconnect_error(err: &anyhow::Error) -> bool {
    let msg = format!("{err:#}");
    msg.contains("LoggedInOtherLocation")
        || msg.contains("Disconnected")
        || msg.contains("ConnectionLost")
        || msg.contains("ZombieConnection")
        || msg.contains("NetherNet")
        || msg.contains("timed out")
        || msg.contains("Timeout")
        || msg.contains("ConnectionClosed")
        || msg.contains("server query")
}

async fn login_with_reconnect_retry(target: &ConnectTarget, login: &Login) -> Result<Session> {
    let backoffs = [Duration::from_millis(1000), Duration::from_millis(2000)];
    let mut attempt = 0;
    loop {
        match login_to(target, login).await {
            Ok(session) => return Ok(session),
            Err(err) if attempt < backoffs.len() && is_transient_reconnect_error(&err) => {
                tokio::time::sleep(backoffs[attempt]).await;
                attempt += 1;
            }
            Err(err) => return Err(err),
        }
    }
}

fn resolve_explicit_friend_target(
    source: Option<&str>,
    nethernet_id: Option<&str>,
    pmsg_id: Option<&str>,
    handle_id: Option<&str>,
    direct_addr: Option<&str>,
    host_name: Option<String>,
    world_name: Option<String>,
) -> Result<Option<mcbe_rs_core::FriendWorldTarget>> {
    let parsed_addr = direct_addr
        .map(|s| {
            s.parse::<SocketAddr>()
                .context("invalid direct_addr (expected IP:port)")
                .context(Failure::Input)
        })
        .transpose()?;

    // 1. LAN NetherNet worlds always carry both `source = "lan"` and `nethernet_id`
    //    (along with a discovery UDP `direct_addr` which is NOT an HTTP signaling server).
    if source == Some("lan")
        && let Some(network_id) = nethernet_id
    {
        return Ok(Some(mcbe_rs_core::FriendWorldTarget::Lan {
            network_id: network_id.to_owned(),
            addr: parsed_addr,
            host_name,
            world_name,
        }));
    }

    // 2. Xbox Live friend / invited worlds carry `nethernet_id` + `pmsg_id`
    //    (even if SupportedConnections also reported a local HostIpAddress).
    if let (Some(net_id), Some(pmsg_str)) = (nethernet_id, pmsg_id) {
        let pmsg = uuid::Uuid::parse_str(pmsg_str)
            .context("invalid pmsg_id UUID")
            .context(Failure::Input)?;
        let handle = handle_id
            .map(uuid::Uuid::parse_str)
            .transpose()
            .context("invalid handle_id UUID")
            .context(Failure::Input)?;
        return Ok(Some(mcbe_rs_core::FriendWorldTarget::XboxLive {
            nethernet_id: net_id.to_owned(),
            pmsg_id: pmsg,
            handle_id: handle,
            host_name,
            world_name,
        }));
    }

    // 3. Direct HTTP-signaling server fallback only when neither LAN nor Xbox Live matched.
    if let Some(addr) = parsed_addr {
        return Ok(Some(mcbe_rs_core::FriendWorldTarget::Direct {
            addr,
            host_name,
            world_name,
        }));
    }

    Ok(None)
}

async fn operate(
    cmd: Command,
    session: &mut Option<Session>,
    target: &mut ConnectTarget,
    login: &Login,
    last_error: &mut Option<String>,
    last_action: &Option<Value>,
    action_history: &VecDeque<Value>,
    events: &broadcast::Sender<SessionEventDto>,
) -> Result<Value> {
    match cmd {
        Command::GetActionResult => {
            return Ok(last_action
                .clone()
                .unwrap_or_else(|| json!({"has_result": false})));
        }
        Command::GetActionHistory { limit } => {
            let cap = usize::from(limit.unwrap_or(50).min(256));
            let items: Vec<Value> = action_history.iter().rev().take(cap).cloned().collect();
            return Ok(json!({
                "total_recorded": action_history.len(),
                "count": items.len(),
                "history": items
            }));
        }
        Command::GetActionStatus => {
            let Some(s) = session else {
                return Ok(json!({
                    "connected": false,
                    "active": false,
                    "last_action": last_action
                }));
            };
            let mining = s.mining_target().map(|(pos, face)| json!({"position": pos, "face": face}));
            let navigation = s.navigation_active();
            let using_item = s.is_using_item();
            let driving = s.drive_axes().is_some();
            let repeat_interaction = s.has_repeat_interaction();
            let tracked = s.tracked_entity_summary();
            let active = mining.is_some()
                || navigation
                || using_item
                || driving
                || repeat_interaction
                || tracked.is_some();
            return Ok(json!({
                "connected": true,
                "active": active,
                "mining": mining,
                "navigation_active": navigation,
                "using_item": using_item,
                "driving": driving,
                "repeat_interaction": repeat_interaction,
                "tracked_entity": tracked,
                "last_action": last_action
            }));
        }
        Command::SubscribeEvents { types, since_seq, limit } => {
            return Ok(json!({
                "subscribed": true,
                "types": types.unwrap_or_default(),
                "since_seq": since_seq.unwrap_or(0),
                "limit": limit.unwrap_or(64),
                "available_events": [
                    "text_received", "status_changed", "disconnected", "phase_changed",
                    "player_changed", "world_reset", "inventory_content_received",
                    "inventory_updated", "vitals_changed", "respawning_changed",
                    "motion_updated", "local_swing", "time_updated",
                    "sub_chunks_received", "block_updated", "events_lagged",
                    "entity_spawned", "entity_removed", "entity_died",
                    "entity_hurt", "entity_animated",
                    "item_spawned", "item_picked_up", "command_output"
                ]
            }));
        }
        Command::GetDebugState => {
            let packs = mcbe_rs_core::registry::pack_overlay_snapshot();
            let Some(s) = session else {
                return Ok(json!({
                    "connected": false,
                    "protocol_version": mcbe_rs_core::PROTOCOL_VERSION,
                    "game_version": mcbe_rs_core::GAME_VERSION,
                    "registry_states": mcbe_rs_core::registry::state_count(),
                    "loaded_packs": packs.loaded_packs.len(),
                    "last_error": last_error
                }));
            };
            let snap = s.snapshot();
            let (actors_count, items_count) = s.tracked_counts();
            return Ok(json!({
                "connected": true,
                "phase": format!("{:?}", snap.phase),
                "client_tick": s.client_tick(),
                "loaded_sub_chunks": snap.loaded_sub_chunks,
                "protocol_version": mcbe_rs_core::PROTOCOL_VERSION,
                "game_version": mcbe_rs_core::GAME_VERSION,
                "registry_states": mcbe_rs_core::registry::state_count(),
                "loaded_packs": packs.loaded_packs.len(),
                "custom_block_states": packs.block_states.len(),
                "last_error": last_error,
                "player_box": s.player_aabb(),
                "feet": s.simulated_position().map(|m| m.feet),
                "eye": s.eye_position(),
                "on_ground": s.simulated_position().map(|m| m.on_ground),
                "walking_blocked": s.walking_blocked(),
                "drive_unavailable": s.drive_unavailable_reason(),
                "mining_target": s.mining_target().map(|(pos, face)| json!({"position": pos, "face": face})),
                "navigation_active": s.navigation_active(),
                "tracked_actors_count": actors_count,
                "tracked_items_count": items_count,
                "camera_mode": s.camera_mode(),
                "dimension": s.dimension(),
                "game_mode": s.game_mode_name()
            }));
        }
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
            if session.as_ref().is_some_and(|s| s.status() != SessionStatus::Active)
                && let Some(mut stale) = session.take()
            {
                stale.disconnect_and_close().await;
            }
            if session.is_none() {
                *session = Some(login_to(target, login).await.context(Failure::Login)?);
            }
            *last_error = None;
            Ok(json!({"connected":true}))
        }
        Command::Disconnect => {
            if let Some(mut s) = session.take() {
                s.disconnect_and_close().await;
                let _ = events.send(SessionEventDto::Disconnected(
                    mcbe_rs_types::state::DisconnectInfo {
                        reason_code: 0,
                        message: Some("Client disconnected".to_owned()),
                    },
                ));
            }
            Ok(json!({"connected":false}))
        }
        Command::Reconnect => {
            let had_session = session.is_some();
            if let Some(mut s) = session.take() {
                s.disconnect_and_close().await;
            }
            if had_session {
                tokio::time::sleep(Duration::from_millis(400)).await;
            }
            *last_error = None;
            *session = Some(login_with_reconnect_retry(target, login).await.context(Failure::Login)?);
            Ok(json!({"connected":true}))
        }
        Command::ListFriendWorlds {
            include_lan,
            lan_timeout_ms,
        } => {
            let include_lan = include_lan.unwrap_or(true);
            let lan_timeout = Duration::from_millis(lan_timeout_ms.unwrap_or(1000).clamp(200, 5000));
            let (worlds, xbox_signed_in, xbox_error) =
                discover_friend_worlds(include_lan, lan_timeout).await;
            Ok(json!({
                "worlds": worlds,
                "count": worlds.len(),
                "xbox_signed_in": xbox_signed_in,
                "xbox_error": xbox_error,
            }))
        }
        Command::JoinFriendWorld {
            source,
            nethernet_id,
            pmsg_id,
            handle_id,
            direct_addr,
            query,
            host_name,
            world_name,
        } => {
            let friend_target = if let Some(explicit) = resolve_explicit_friend_target(
                source.as_deref(),
                nethernet_id.as_deref(),
                pmsg_id.as_deref(),
                handle_id.as_deref(),
                direct_addr.as_deref(),
                host_name.clone(),
                world_name.clone(),
            )? {
                explicit
            } else {
                let needle = query
                    .as_deref()
                    .or(host_name.as_deref())
                    .or(world_name.as_deref())
                    .or(nethernet_id.as_deref())
                    .context("specify query, host_name, world_name, direct_addr, or nethernet_id + pmsg_id")
                    .context(Failure::Input)?;
                let (worlds, _, xbox_error) =
                    discover_friend_worlds(true, Duration::from_millis(1200)).await;
                let matched = mcbe_rs_core::find_friend_world(&worlds, needle)
                    .ok_or_else(|| {
                        let extra = xbox_error
                            .map(|e| format!(" (Xbox: {e})"))
                            .unwrap_or_default();
                        anyhow::anyhow!("no friend world matched '{needle}'{extra}")
                    })
                    .context(Failure::NotFound)?;
                matched
                    .to_target()
                    .context("matched friend world has no supported connection details")
                    .context(Failure::Input)?
            };

            if let Some(mut s) = session.take() {
                s.disconnect_and_close().await;
            }
            *target = ConnectTarget::FriendWorld(friend_target.clone());
            *last_error = None;
            *session = Some(login_to(target, login).await.context(Failure::Login)?);
            Ok(json!({
                "connected": true,
                "target": friend_target,
            }))
        }
        Command::ClearAccount => {
            if let Some(mut s) = session.take() {
                s.disconnect_and_close().await;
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
                        mcbe_rs_core::registry::resolve_block(id)
                            .is_none_or(|st| st.name != "minecraft:air")
                    }).or_else(|| ids_slice.first().copied());
                    let state = primary.and_then(mcbe_rs_core::registry::resolve_block);
                    return Ok(json!({
                        "position": [x, y, z],
                        "loaded": loaded,
                        "runtime_ids": ids,
                        "name": state.as_ref().map(|st| st.name.as_str()),
                        "properties": state.as_ref().map(|st| &st.properties),
                        "boxes": state.as_ref().map(|st| &st.collision_boxes),
                        "outline_box": state.as_ref().and_then(|st| st.outline_box),
                        "visual_box": state.as_ref().and_then(|st| st.visual_box),
                        "hardness": state.as_ref().map(|st| st.hardness),
                        "friction": state.as_ref().map(|st| st.friction),
                        "is_solid": state.as_ref().map(|st| st.is_solid),
                        "requires_correct_tool": state.as_ref().map(|st| st.requires_correct_tool),
                        "light_dampening": state.as_ref().map(|st| st.light_dampening),
                        "light_emission": state.as_ref().map(|st| st.light_emission),
                        "break_seconds": state.as_ref().map(|st| st.break_seconds),
                        "source": state.as_ref().map(|st| st.source),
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
                                let vis = s.inspect_block_visibility([bx, by, bz]);
                                found.push(json!({
                                    "position": [bx, by, bz],
                                    "runtime_id": id,
                                    "name": name,
                                    "collision": collision,
                                    "distance": vis.distance.map(|d| (d * 100.0).round() / 100.0),
                                    "visible": vis.visible,
                                    "mineable": vis.mineable,
                                    "face": vis.face
                                }));
                            }
                        }
                    }
                    // Mineable (visible within 3 blocks) first, nearest first.
                    found.sort_by(|a, b| {
                        let key = |v: &serde_json::Value| {
                            (!v["mineable"].as_bool().unwrap_or(false), v["distance"].as_f64().unwrap_or(f64::MAX))
                        };
                        let (ma, da) = key(a);
                        let (mb, db) = key(b);
                        ma.cmp(&mb).then(da.total_cmp(&db))
                    });
                    let mineable_count = found.iter().filter(|v| v["mineable"] == true).count();
                    return Ok(json!({
                        "center": center,
                        "radius": r,
                        "height": h,
                        "count": found.len(),
                        "mineable_count": mineable_count,
                        "mining_reach": mcbe_rs_core::MINING_REACH,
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
                        "eye": s.simulated_eye_position()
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
                    let prev_id = s
                        .open_container_info()
                        .get("id")
                        .and_then(|v| v.as_i64())
                        .and_then(|v| i8::try_from(v).ok())
                        .unwrap_or(-1);
                    let closed = s.close_container().await?;
                    if closed {
                        let _ = events.send(SessionEventDto::ContainerClosed {
                            container_id: prev_id,
                        });
                    }
                    return Ok(json!({"closed": closed}));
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
                Command::PlanPath3d { target } => {
                    return s.plan_path_3d(target);
                }
                Command::Navigate3d { target } => {
                    return match target {
                        Some(target) => s.navigate_3d(target),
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
                    let res = s.equip_best_weapon().await?;
                    let _ = events.send(SessionEventDto::InventoryUpdated);
                    return Ok(res);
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
                    let _ = events.send(SessionEventDto::InventoryUpdated);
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
                Command::PlaceBlockAt { position, slot, item } => {
                    let resolved_slot = if let Some(slot_idx) = slot {
                        if slot_idx > 8 {
                            anyhow::bail!(Failure::Input);
                        }
                        slot_idx
                    } else if let Some(item_name) = item.as_deref() {
                        s.equip_item(
                            None,
                            Some(item_name),
                            Some(mcbe_rs_types::command::EquipTarget::MainHand),
                            None,
                        )
                        .await?;
                        let _ = events.send(SessionEventDto::InventoryUpdated);
                        s.inventory_selected()
                    } else {
                        s.inventory_selected()
                    };
                    let [tx, ty, tz] = position;
                    let candidates: [([i32; 3], u8); 6] = [
                        ([tx, ty.saturating_sub(1), tz], 1), // top face of block below
                        ([tx, ty, tz.saturating_sub(1)], 3), // south face of north neighbor
                        ([tx, ty, tz.saturating_add(1)], 2), // north face of south neighbor
                        ([tx.saturating_sub(1), ty, tz], 5), // east face of west neighbor
                        ([tx.saturating_add(1), ty, tz], 4), // west face of east neighbor
                        ([tx, ty.saturating_add(1), tz], 0), // bottom face of block above
                    ];
                    let support = candidates.into_iter().find(|([nx, ny, nz], _)| {
                        !matches!(
                            s.blocks().block(*nx, *ny, *nz),
                            BlockCollision::Air
                                | BlockCollision::Fluid
                                | BlockCollision::Passable
                                | BlockCollision::Unknown
                        )
                    });
                    let Some((support_pos, face)) = support else {
                        return Err(anyhow::anyhow!(
                            "no adjacent solid support block around [{tx}, {ty}, {tz}]"
                        ))
                        .context(Failure::Input);
                    };
                    let _ = s.look_at([
                        support_pos[0] as f32 + 0.5,
                        support_pos[1] as f32 + 0.5,
                        support_pos[2] as f32 + 0.5,
                    ]);
                    s.place_block(support_pos, face, [0.5, 0.5, 0.5], resolved_slot)
                        .context(Failure::Input)?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                    return Ok(json!({
                        "accepted": true,
                        "position": position,
                        "support": support_pos,
                        "face": face,
                        "slot": resolved_slot
                    }));
                }
                Command::ScanLayer {
                    y,
                    min_x,
                    max_x,
                    min_z,
                    max_z,
                    radius,
                } => {
                    let feet = s
                        .simulated_position()
                        .map(|m| m.feet)
                        .or_else(|| s.eye_position())
                        .unwrap_or((0.0, 64.0, 0.0));
                    let px = feet.0.floor() as i32;
                    let py = feet.1.floor() as i32;
                    let pz = feet.2.floor() as i32;
                    let layer_y = y.unwrap_or(py);
                    let r = i32::from(radius.unwrap_or(8).clamp(1, 32));
                    let mut x0 = min_x.unwrap_or(px.saturating_sub(r));
                    let mut x1 = max_x.unwrap_or(px.saturating_add(r));
                    let mut z0 = min_z.unwrap_or(pz.saturating_sub(r));
                    let mut z1 = max_z.unwrap_or(pz.saturating_add(r));
                    if x0 > x1 {
                        std::mem::swap(&mut x0, &mut x1);
                    }
                    if z0 > z1 {
                        std::mem::swap(&mut z0, &mut z1);
                    }
                    let width = x1.saturating_sub(x0).saturating_add(1);
                    let depth = z1.saturating_sub(z0).saturating_add(1);
                    if width > 65 || depth > 65 {
                        return Err(anyhow::anyhow!(
                            "scan_layer bounds too large ({width}x{depth}); max 65x65"
                        ))
                        .context(Failure::Input);
                    }
                    const SYMBOLS: &[u8] =
                        b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#@$%&*+=-~^";
                    let mut name_to_sym: HashMap<String, char> = HashMap::new();
                    let mut legend: BTreeMap<String, String> = BTreeMap::new();
                    let mut id_cache: HashMap<u32, String> = HashMap::new();
                    let mut next_sym = 0usize;
                    let mut rows = Vec::with_capacity(depth as usize);
                    for bz in z0..=z1 {
                        let mut row = String::with_capacity(width as usize);
                        for bx in x0..=x1 {
                            let Some(ids) = s.blocks().runtime_ids(bx, layer_y, bz) else {
                                row.push('?');
                                continue;
                            };
                            let mut block_id: Option<u32> = None;
                            for &id in &ids {
                                let name = id_cache.entry(id).or_insert_with(|| {
                                    mcbe_rs_core::registry::resolve_block(id)
                                        .map(|st| {
                                            st.name
                                                .strip_prefix("minecraft:")
                                                .unwrap_or(&st.name)
                                                .to_owned()
                                        })
                                        .unwrap_or_else(|| format!("#{id}"))
                                });
                                if name != "air" {
                                    block_id = Some(id);
                                    break;
                                }
                            }
                            let Some(found_id) = block_id else {
                                row.push('.');
                                continue;
                            };
                            let short_name = id_cache[&found_id].as_str();
                            let ch = if let Some(&sym) = name_to_sym.get(short_name) {
                                sym
                            } else {
                                let sym = SYMBOLS
                                    .get(next_sym)
                                    .map(|&b| b as char)
                                    .unwrap_or('!');
                                next_sym += 1;
                                name_to_sym.insert(short_name.to_owned(), sym);
                                legend.insert(sym.to_string(), short_name.to_owned());
                                sym
                            };
                            row.push(ch);
                        }
                        rows.push(row);
                    }
                    let player_grid = if py == layer_y
                        && (x0..=x1).contains(&px)
                        && (z0..=z1).contains(&pz)
                    {
                        Some([px - x0, pz - z0])
                    } else {
                        None
                    };
                    return Ok(json!({
                        "y": layer_y,
                        "min_x": x0,
                        "max_x": x1,
                        "min_z": z0,
                        "max_z": z1,
                        "width": width,
                        "depth": depth,
                        "air": ".",
                        "unloaded": "?",
                        "player_grid": player_grid,
                        "legend": legend,
                        "rows": rows
                    }));
                }
                Command::JumpPlaceBlock { slot } => {
                    let position = s.jump_place_block(slot)?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                    return Ok(json!({"accepted": true, "status": "queued", "position": position}));
                }
                Command::UseItem { slot, position, face, click } => {
                    s.use_item(slot, position, face, click).await?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                }
                Command::ReleaseItem { slot, consume } => {
                    s.release_item(slot, consume.unwrap_or(false)).await?;
                }
                Command::Mine {
                    phase,
                    position,
                    face,
                    aim,
                    enforce_reach,
                    wait: _,
                    timeout_ms: _,
                } => {
                    let phase = phase.unwrap_or(MinePhase::Start);
                    let auto_aim = aim.unwrap_or(true);
                    let strict = enforce_reach.unwrap_or(true);
                    match phase {
                        MinePhase::Abort => {
                            let aborted = s.cancel_mining().context(Failure::Input)?;
                            return Ok(json!({
                                "accepted": true,
                                "mining": false,
                                "aborted": aborted,
                                "phase": phase
                            }));
                        }
                        MinePhase::Finish => {
                            let Some((pos, resolved_face)) = position
                                .map(|p| {
                                    let f = face
                                        .or_else(|| {
                                            s.mining_target()
                                                .filter(|(cur, _)| *cur == p)
                                                .map(|(_, f)| f)
                                        })
                                        .unwrap_or_else(|| {
                                            s.preferred_mine_face(
                                                p,
                                                if strict { mcbe_rs_core::MINING_REACH } else { 16.0 },
                                            )
                                        });
                                    (p, f)
                                })
                                .or_else(|| s.mining_target().map(|(p, f)| (p, face.unwrap_or(f))))
                            else {
                                return Ok(json!({
                                    "accepted": true,
                                    "mining": false,
                                    "finished": false,
                                    "phase": phase,
                                    "reason": "not_mining"
                                }));
                            };
                            s.mine_with_options(MinePhase::Finish, pos, resolved_face, auto_aim, strict)
                                .context(Failure::Input)?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            return Ok(json!({
                                "accepted": true,
                                "mining": false,
                                "finished": true,
                                "phase": phase,
                                "position": pos,
                                "face": resolved_face
                            }));
                        }
                        MinePhase::Start => {
                            let (pos, resolved_face) = if let Some(p) = position {
                                let f = face.unwrap_or_else(|| {
                                    s.preferred_mine_face(
                                        p,
                                        if strict { mcbe_rs_core::MINING_REACH } else { 16.0 },
                                    )
                                });
                                (p, f)
                            } else {
                                let dist = if strict { mcbe_rs_core::MINING_REACH } else { 5.0 };
                                match s.raycast(dist).context(Failure::Input)? {
                                    mcbe_rs_core::session::RaycastHit::Block { position, face: hit_face, .. } => {
                                        (position, face.unwrap_or(hit_face))
                                    }
                                    _ => {
                                        return Ok(json!({
                                            "accepted": false,
                                            "mining": false,
                                            "phase": phase,
                                            "reason": "no_block_in_view"
                                        }));
                                    }
                                }
                            };
                            let break_seconds = s
                                .blocks()
                                .runtime_ids(pos[0], pos[1], pos[2])
                                .and_then(|ids| {
                                    ids.into_iter().find_map(|id| {
                                        mcbe_rs_core::registry::resolve_block(id)
                                            .filter(|st| st.name != "minecraft:air")
                                            .map(|st| st.break_seconds)
                                    })
                                })
                                .unwrap_or(1.0);
                            s.mine_with_options(MinePhase::Start, pos, resolved_face, auto_aim, strict)
                                .context(Failure::Input)?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            return Ok(json!({
                                "accepted": true,
                                "mining": !s.is_creative(),
                                "instant": s.is_creative(),
                                "completed": s.is_creative(),
                                "break_seconds": if s.is_creative() { 0.0 } else { break_seconds },
                                "phase": phase,
                                "position": pos,
                                "face": resolved_face
                            }));
                        }
                    }
                }
                Command::Attack { runtime_id, enforce_reach } => {
                    let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                    s.attack_with_options(id, enforce_reach.unwrap_or(true)).await?;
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
                    let res = s.equip_armor(slot, armor_slot).await?;
                    let _ = events.send(SessionEventDto::InventoryUpdated);
                    return Ok(res);
                }
                Command::Craft {
                    item,
                    recipe_network_id,
                    count,
                    destination_slot,
                    filter,
                } =>  {
                    let mut forward = Vec::new();
                    let res = s
                        .craft_with_events(
                            item.as_deref(),
                            recipe_network_id,
                            count,
                            destination_slot,
                            filter.as_deref(),
                            &mut forward,
                        )
                        .await;
                    let mut saw_container_open = false;
                    let mut saw_container_close = false;
                    for ev in forward {
                        if let Some(dto) = to_event_dto(&ev) {
                            match dto {
                                SessionEventDto::ContainerOpened { .. } => saw_container_open = true,
                                SessionEventDto::ContainerClosed { .. } => saw_container_close = true,
                                _ => {}
                            }
                            let _ = events.send(dto);
                        }
                    }
                    let still_open = s
                        .open_container_info()
                        .get("open")
                        .and_then(|v| v.as_bool())
                        .unwrap_or(false);
                    if saw_container_open && !saw_container_close && !still_open {
                        let _ = events.send(SessionEventDto::ContainerClosed { container_id: -1 });
                    }
                    return res;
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
                    let res = s.equip_item(slot, item.as_deref(), target, hotbar_slot).await?;
                    let _ = events.send(SessionEventDto::InventoryUpdated);
                    return Ok(res);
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
                Command::GetCameraState => {
                    let rot = s.view_rotation();
                    return Ok(json!({
                        "pitch": rot.map(|(p, _)| p),
                        "yaw": rot.map(|(_, y)| y),
                        "eye_position": s.eye_position(),
                        "look_direction": s.look_direction_vec(),
                        "mode": s.camera_mode()
                    }));
                }
                Command::SetCameraMode { mode } => {
                    let active = s.set_camera_mode(&mode).context(Failure::Input)?;
                    return Ok(json!({"mode": active}));
                }
                Command::LookDelta { delta_pitch, delta_yaw } => {
                    if !delta_pitch.is_finite() || !delta_yaw.is_finite() {
                        anyhow::bail!(Failure::Input);
                    }
                    let (cur_pitch, cur_yaw) = s.view_rotation().unwrap_or((0.0, 0.0));
                    let pitch = (cur_pitch + delta_pitch).clamp(-90.0, 90.0);
                    let yaw = (cur_yaw + delta_yaw).rem_euclid(360.0);
                    let look = ClientCommand::Look { pitch, yaw };
                    look.validate().context(Failure::Input)?;
                    s.apply(look)?;
                    return Ok(json!({"pitch": pitch, "yaw": yaw}));
                }
                Command::Sprint { enabled } => {
                    s.set_sprinting(enabled);
                    return Ok(json!({"sprinting": s.is_sprinting()}));
                }
                Command::Sneak { enabled } => {
                    s.set_sneaking(enabled);
                    return Ok(json!({"sneaking": s.is_sneaking()}));
                }
                Command::DriveLocal { forward, strafe, pitch, yaw, sprint, sneak } => {
                    if !forward.is_finite() || !strafe.is_finite()
                        || !(-1.0..=1.0).contains(&forward)
                        || !(-1.0..=1.0).contains(&strafe)
                    {
                        anyhow::bail!(Failure::Input);
                    }
                    let (cur_pitch, cur_yaw) = s.view_rotation().unwrap_or((0.0, 0.0));
                    let eff_pitch = pitch.unwrap_or(cur_pitch);
                    let eff_yaw = yaw.unwrap_or(cur_yaw);
                    let (wx, wz) = Session::local_to_world_move(forward, strafe, eff_yaw);
                    s.drive_with_options(wx, wz, eff_pitch, eff_yaw, sprint, sneak)
                        .context(Failure::Input)?;
                    return Ok(json!({
                        "eye": s.eye_position(),
                        "grounded": s.simulated_position().map(|m| m.on_ground),
                        "blocked": s.walking_blocked(),
                        "world_x": wx,
                        "world_z": wz,
                        "pitch": eff_pitch,
                        "yaw": eff_yaw,
                        "sprinting": s.is_sprinting(),
                        "sneaking": s.is_sneaking()
                    }));
                }
                Command::SetInput { forward, strafe, jump, sprint, sneak } => {
                    let fwd = forward.unwrap_or(0.0);
                    let strf = strafe.unwrap_or(0.0);
                    if !fwd.is_finite() || !strf.is_finite()
                        || !(-1.0..=1.0).contains(&fwd)
                        || !(-1.0..=1.0).contains(&strf)
                    {
                        anyhow::bail!(Failure::Input);
                    }
                    let eff_sneak = sneak.unwrap_or_else(|| s.is_sneaking());
                    let eff_sprint = sprint.unwrap_or_else(|| s.is_sprinting()) && !eff_sneak;
                    let (cur_pitch, cur_yaw) = s.view_rotation().unwrap_or((0.0, 0.0));
                    let (wx, wz) = Session::local_to_world_move(fwd, strf, cur_yaw);
                    s.drive_with_options(wx, wz, cur_pitch, cur_yaw, eff_sprint, eff_sneak)
                        .context(Failure::Input)?;
                    let jumped = if jump.unwrap_or(false) {
                        s.apply(ClientCommand::Jump)?;
                        true
                    } else {
                        false
                    };
                    return Ok(json!({
                        "eye": s.eye_position(),
                        "grounded": s.simulated_position().map(|m| m.on_ground),
                        "blocked": s.walking_blocked(),
                        "pitch": cur_pitch,
                        "yaw": cur_yaw,
                        "sprinting": s.is_sprinting(),
                        "sneaking": s.is_sneaking(),
                        "jumped": jumped
                    }));
                }
                Command::AttackAtView { max_distance, enforce_reach } => {
                    let strict = enforce_reach.unwrap_or(true);
                    let default_dist = if strict { 3.0 } else { 5.0 };
                    let dist = max_distance.unwrap_or(default_dist);
                    let dist = if strict { dist.min(3.0) } else { dist };
                    let hit = s.raycast(dist).context(Failure::Input)?;
                    match hit {
                        mcbe_rs_core::session::RaycastHit::Actor {
                            runtime_id,
                            actor_kind,
                            distance,
                            ..
                        } => {
                            let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                            s.attack_with_options(id, strict).await?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            return Ok(json!({
                                "attacked": true,
                                "runtime_id": runtime_id,
                                "actor_kind": actor_kind,
                                "distance": (distance * 100.0).round() / 100.0
                            }));
                        }
                        _ => {
                            return Ok(json!({"attacked": false, "reason": "no_actor_in_view"}));
                        }
                    }
                }
                Command::InteractAtView { max_distance, slot } => {
                    let hit = s.raycast(max_distance.unwrap_or(5.0)).context(Failure::Input)?;
                    match hit {
                        mcbe_rs_core::session::RaycastHit::Actor {
                            runtime_id,
                            actor_kind,
                            distance,
                            ..
                        } => {
                            let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                            s.interact_actor(id).await?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            return Ok(json!({
                                "interacted": true,
                                "kind": "actor",
                                "runtime_id": runtime_id,
                                "actor_kind": actor_kind,
                                "distance": (distance * 100.0).round() / 100.0
                            }));
                        }
                        mcbe_rs_core::session::RaycastHit::Block {
                            position,
                            face,
                            click,
                            name,
                            distance,
                            ..
                        } => {
                            s.use_item(slot, Some(position), Some(face), Some(click)).await?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            return Ok(json!({
                                "interacted": true,
                                "kind": "block",
                                "position": position,
                                "face": face,
                                "name": name,
                                "distance": (distance * 100.0).round() / 100.0
                            }));
                        }
                        mcbe_rs_core::session::RaycastHit::None => {
                            return Ok(json!({"interacted": false, "reason": "no_target_in_view"}));
                        }
                    }
                }
                Command::BreakBlockAtView { max_distance, phase, aim, enforce_reach } => {
                    let strict = enforce_reach.unwrap_or(true);
                    let auto_aim = aim.unwrap_or(true);
                    let p = phase.unwrap_or(MinePhase::Start);
                    if p == MinePhase::Abort {
                        if let Some((pos, face)) = s.mining_target() {
                            s.mine_with_options(MinePhase::Abort, pos, face, false, false)
                                .context(Failure::Input)?;
                            return Ok(json!({
                                "mining": false,
                                "aborted": true,
                                "phase": p,
                                "position": pos,
                                "face": face
                            }));
                        }
                        return Ok(json!({
                            "mining": false,
                            "aborted": false,
                            "phase": p
                        }));
                    }
                    if p == MinePhase::Finish {
                        if let Some((pos, face)) = s.mining_target() {
                            s.mine_with_options(MinePhase::Finish, pos, face, auto_aim, strict)
                                .context(Failure::Input)?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            return Ok(json!({
                                "mining": false,
                                "finished": true,
                                "phase": p,
                                "position": pos,
                                "face": face
                            }));
                        }
                        return Ok(json!({
                            "mining": false,
                            "finished": false,
                            "phase": p,
                            "reason": "not_mining"
                        }));
                    }
                    let default_dist = if strict { mcbe_rs_core::MINING_REACH } else { 5.0 };
                    let dist = max_distance.unwrap_or(default_dist);
                    let dist = if strict { dist.min(mcbe_rs_core::MINING_REACH) } else { dist };
                    let hit = s.raycast(dist).context(Failure::Input)?;
                    match hit {
                        mcbe_rs_core::session::RaycastHit::Block {
                            position,
                            face,
                            name,
                            runtime_id,
                            distance,
                            ..
                        } => {
                            s.mine_with_options(MinePhase::Start, position, face, auto_aim, strict)
                                .context(Failure::Input)?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            let break_seconds = runtime_id
                                .and_then(mcbe_rs_core::registry::resolve_block)
                                .map(|b| b.break_seconds);
                            return Ok(json!({
                                "mining": !s.is_creative(),
                                "instant": s.is_creative(),
                                "phase": p,
                                "position": position,
                                "face": face,
                                "name": name,
                                "distance": (distance * 100.0).round() / 100.0,
                                "break_seconds": if s.is_creative() { Some(0.0) } else { break_seconds }
                            }));
                        }
                        _ => {
                            return Ok(json!({"mining": false, "reason": "no_block_in_view"}));
                        }
                    }
                }
                Command::PlaceBlockAtView { slot, max_distance } => {
                    let hit = s.raycast(max_distance.unwrap_or(5.0)).context(Failure::Input)?;
                    match hit {
                        mcbe_rs_core::session::RaycastHit::Block {
                            position,
                            face,
                            click,
                            name,
                            distance,
                            ..
                        } => {
                            let use_slot = slot.unwrap_or_else(|| s.inventory_selected());
                            s.place_block(position, face, click, use_slot).context(Failure::Input)?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            return Ok(json!({
                                "placed": true,
                                "target_position": position,
                                "face": face,
                                "click": click,
                                "target_name": name,
                                "distance": (distance * 100.0).round() / 100.0
                            }));
                        }
                        _ => {
                            return Ok(json!({"placed": false, "reason": "no_block_in_view"}));
                        }
                    }
                }
                Command::GetPlayerState => {
                    let snap = s.snapshot();
                    let rot = s.view_rotation();
                    return Ok(json!({
                        "connected": true,
                        "phase": format!("{:?}", snap.phase),
                        "respawning": s.is_respawning(),
                        "game_mode": s.game_mode_name(),
                        "dimension": s.dimension(),
                        "feet": s.simulated_position().map(|m| m.feet),
                        "eye": s.eye_position(),
                        "server_eye": snap.player.map(|p| p.position),
                        "rotation": rot,
                        "on_ground": s.simulated_position().map(|m| m.on_ground),
                        "sprinting": s.is_sprinting(),
                        "sneaking": s.is_sneaking(),
                        "using_item": s.is_using_item(),
                        "may_fly": s.may_fly(),
                        "flying": s.flying(),
                        "walking_blocked": s.walking_blocked(),
                        "vitals": s.player_vitals(),
                        "player_box": s.player_aabb(),
                        "camera_mode": s.camera_mode(),
                        "selected_slot": s.inventory_selected()
                    }));
                }
                Command::GetPlayerPosition => {
                    let feet = s.simulated_position().map(|m| m.feet);
                    let eye = s.eye_position();
                    let block = feet.or(eye).map(|(x, y, z)| {
                        [x.floor() as i32, y.floor() as i32, z.floor() as i32]
                    });
                    return Ok(json!({
                        "feet": feet,
                        "eye": eye,
                        "server_eye": s.player().map(|p| p.position),
                        "block": block,
                        "dimension": s.dimension(),
                        "on_ground": s.simulated_position().map(|m| m.on_ground)
                    }));
                }
                Command::GetPlayerRotation => {
                    let rot = s.view_rotation();
                    return Ok(json!({
                        "pitch": rot.map(|(p, _)| p),
                        "yaw": rot.map(|(_, y)| y),
                        "look_direction": s.look_direction_vec()
                    }));
                }
                Command::GetPlayerVitals => {
                    return Ok(json!({
                        "vitals": s.player_vitals(),
                        "respawning": s.is_respawning(),
                        "game_mode": s.game_mode_name()
                    }));
                }
                Command::GetHotbar => {
                    let inv = s.detailed_inventory();
                    let selected = s.inventory_selected();
                    let hotbar: Vec<Value> = inv["slots"]
                        .as_array()
                        .map(|slots| {
                            slots
                                .iter()
                                .filter(|slot| {
                                    slot["slot"].as_u64().is_some_and(|idx| idx < 9)
                                })
                                .cloned()
                                .collect()
                        })
                        .unwrap_or_default();
                    let held = hotbar
                        .iter()
                        .find(|slot| slot["slot"].as_u64() == Some(u64::from(selected)))
                        .cloned();
                    return Ok(json!({
                        "selected_slot": selected,
                        "held_item": held,
                        "slots": hotbar
                    }));
                }
                Command::GetTargetAtView { max_distance } => {
                    let hit = s.raycast(max_distance.unwrap_or(5.0)).context(Failure::Input)?;
                    return Ok(serde_json::to_value(hit)?);
                }
                Command::GetBlockAtView { max_distance } => {
                    let hit = s.raycast(max_distance.unwrap_or(5.0)).context(Failure::Input)?;
                    match hit {
                        mcbe_rs_core::session::RaycastHit::Block {
                            position: [x, y, z],
                            face,
                            click,
                            distance,
                            runtime_id,
                            ..
                        } => {
                            let ids = s.blocks().runtime_ids(x, y, z);
                            let ids_slice = ids.as_deref().unwrap_or_default();
                            let collision = collision_name(s.blocks().collision_for_ids(ids_slice));
                            let resolved = runtime_id.and_then(mcbe_rs_core::registry::resolve_block);
                            return Ok(json!({
                                "hit": true,
                                "position": [x, y, z],
                                "face": face,
                                "click": click,
                                "distance": (distance * 100.0).round() / 100.0,
                                "runtime_id": runtime_id,
                                "name": resolved.as_ref().map(|st| st.name.as_str()),
                                "properties": resolved.as_ref().map(|st| &st.properties),
                                "boxes": resolved.as_ref().map(|st| &st.collision_boxes),
                                "outline_box": resolved.as_ref().and_then(|st| st.outline_box),
                                "visual_box": resolved.as_ref().and_then(|st| st.visual_box),
                                "hardness": resolved.as_ref().map(|st| st.hardness),
                                "friction": resolved.as_ref().map(|st| st.friction),
                                "break_seconds": resolved.as_ref().map(|st| st.break_seconds),
                                "collision": collision
                            }));
                        }
                        _ => return Ok(json!({"hit": false})),
                    }
                }
                Command::SwapInventorySlots { slot_a, slot_b } => {
                    if slot_a == slot_b || slot_a >= 36 || slot_b >= 36 {
                        anyhow::bail!(Failure::Input);
                    }
                    let inv = s.detailed_inventory();
                    let occupied = |idx: u8| -> bool {
                        inv["slots"]
                            .as_array()
                            .is_some_and(|arr| {
                                arr.iter().any(|it| {
                                    it["slot"].as_u64() == Some(u64::from(idx))
                                        && it["count"].as_u64().unwrap_or(0) > 0
                                })
                            })
                    };
                    let occ_a = occupied(slot_a);
                    let occ_b = occupied(slot_b);
                    if !occ_a && !occ_b {
                        return Ok(json!({"swapped": false, "reason": "both_slots_empty"}));
                    }
                    if occ_a && !occ_b {
                        let req = s.move_inventory_to_empty(usize::from(slot_a), usize::from(slot_b)).await?;
                        return Ok(json!({"swapped": true, "request_ids": [req]}));
                    }
                    if !occ_a && occ_b {
                        let req = s.move_inventory_to_empty(usize::from(slot_b), usize::from(slot_a)).await?;
                        return Ok(json!({"swapped": true, "request_ids": [req]}));
                    }
                    let req = s.swap_inventory_slots(usize::from(slot_a), usize::from(slot_b)).await?;
                    return Ok(json!({"swapped": true, "request_ids": [req]}));
                }
                Command::GetCreativeItems { category, query, limit } => {
                    return Ok(s.creative_items(category.as_deref(), query.as_deref(), usize::from(limit.unwrap_or(100))));
                }
                Command::TakeCreativeItem { creative_net_id, item, destination_slot, count } => {
                    let mut forward = Vec::new();
                    let result = s
                        .take_creative_item(creative_net_id, item.as_deref(), destination_slot, count, &mut forward)
                        .await;
                    for event in forward {
                        if let Some(dto) = to_event_dto(&event) {
                            let _ = events.send(dto);
                        }
                    }
                    return result;
                }
                Command::PickBlock { position, with_data } => {
                    s.pick_block(position, with_data.unwrap_or(false)).await.context(Failure::Input)?;
                    return Ok(json!({"accepted": true, "position": position}));
                }
                Command::Respawn => {
                    s.respawn().await.context(Failure::Input)?;
                    return Ok(json!({"accepted": true}));
                }
                Command::SubmitForm {
                    form_id,
                    response_json,
                } => {
                    s.submit_form(form_id, response_json)
                        .await
                        .context(Failure::Input)?;
                    let _ = events.send(SessionEventDto::ModalFormsClosed);
                    return Ok(json!({"accepted": true, "form_id": form_id}));
                }
                Command::CancelForm { form_id } => {
                    s.cancel_form(form_id).await.context(Failure::Input)?;
                    let _ = events.send(SessionEventDto::ModalFormsClosed);
                    return Ok(json!({"accepted": true, "form_id": form_id}));
                }
                Command::GetAvailableCommands { filter } => {
                    let filter = filter.as_deref().unwrap_or("");
                    let filter_lc = filter.to_lowercase();
                    let mut available: Vec<String> = mcbe_rs_types::command::OPERATIONS
                        .iter()
                        .copied()
                        .filter(|op| *op != "execute_sequence")
                        .map(|s| s.to_string())
                        .collect();
                    if filter_lc.is_empty() {
                        return Ok(json!({"commands": available}));
                    }
                    available.retain(|cmd| cmd.to_lowercase().contains(filter_lc.as_str()));
                    return Ok(json!({"commands": available, "filter": filter}));
                }
                Command::GetServerCommands { filter, limit } => {
                    let limit = usize::from(limit.unwrap_or(200).clamp(1, 2000));
                    return Ok(s.server_commands(filter.as_deref(), limit));
                }
                Command::GetActorIdentifiers { filter, limit } => {
                    let limit = usize::from(limit.unwrap_or(200).clamp(1, 2000));
                    return Ok(s.actor_identifiers(filter.as_deref(), limit));
                }
                Command::GetChunkPublisher => {
                    return Ok(json!({
                        "chunk_radius": s.chunk_radius(),
                        "publisher": s.chunk_publisher_info(),
                    }));
                }
                Command::RequestChunkRadius { radius } => {
                    s.request_chunk_radius(radius)
                        .await
                        .context(Failure::Input)?;
                    return Ok(json!({
                        "requested": radius,
                        "current": s.chunk_radius(),
                    }));
                }
                Command::GetPacketViolations => {
                    return Ok(s.packet_violations());
                }
                Command::GetResourcePacks => {
                    return Ok(s.resource_packs_info());
                }
                Command::SendBlockActorData { position, nbt } => {
                    s.send_block_actor_data(position, &nbt)
                        .await
                        .context(Failure::Input)?;
                    return Ok(json!({
                        "sent": true,
                        "position": position,
                    }));
                }
                Command::GetTransfer => {
                    return Ok(json!({
                        "transfer": s.last_transfer(),
                    }));
                }
                Command::SendNetworkLatency { timestamp } => {
                    let ts = timestamp.unwrap_or_else(|| {
                        SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .map(|d| d.as_millis() as u64)
                            .unwrap_or(0)
                    });
                    s.send_network_stack_latency(ts)
                        .await
                        .context(Failure::Input)?;
                    return Ok(json!({
                        "sent": true,
                        "timestamp": ts,
                        "last_server_timestamp": s.last_server_latency_ts(),
                    }));
                }
                Command::MoveItem { from, to, count } => {
                    let req = if let Some(c) = count {
                        s.transfer_inventory(usize::from(from), usize::from(to), Some(c)).await?
                    } else {
                        s.move_inventory_to_empty(usize::from(from), usize::from(to)).await?
                    };
                    return Ok(json!({"accepted": true, "request_id": req}));
                }
                Command::OpenContainer { position, face } => {
                    s.open_container_at(position, face.unwrap_or(1)).await?;
                    let _ = events.send(SessionEventDto::LocalSwing);
                    return Ok(json!({
                        "opened": true,
                        "position": position,
                        "container": s.open_container_info()
                    }));
                }
                Command::GetContainerContents => {
                    return Ok(s.open_container_info());
                }
                Command::FollowEntity { runtime_id, min_distance, max_distance, sprint } => {
                    let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                    let min_dist = min_distance.unwrap_or(2.5).max(0.5);
                    let max_dist = max_distance.unwrap_or(32.0).max(min_dist);
                    let (pitch, yaw, dist, target) = s
                        .look_at_actor(id, None, None, None)
                        .context(Failure::NotFound)?;
                    if dist > max_dist {
                        s.apply(ClientCommand::StopWalking)?;
                        return Ok(json!({
                            "following": false,
                            "reason": "out_of_max_distance",
                            "runtime_id": runtime_id,
                            "distance": (dist * 100.0).round() / 100.0
                        }));
                    }
                    if dist <= min_dist {
                        s.apply(ClientCommand::StopWalking)?;
                        return Ok(json!({
                            "following": true,
                            "arrived": true,
                            "moving": false,
                            "runtime_id": runtime_id,
                            "distance": (dist * 100.0).round() / 100.0
                        }));
                    }
                    let (wx, wz) = Session::local_to_world_move(1.0, 0.0, yaw);
                    s.drive_with_options(wx, wz, pitch, yaw, sprint.unwrap_or(false), false)
                        .context(Failure::Input)?;
                    return Ok(json!({
                        "following": true,
                        "arrived": false,
                        "moving": true,
                        "runtime_id": runtime_id,
                        "target": target,
                        "distance": (dist * 100.0).round() / 100.0
                    }));
                }
                Command::AvoidObstacle { distance } => {
                    let check_dist = distance.unwrap_or(1.2).clamp(0.5, 4.0);
                    let feet = s
                        .simulated_position()
                        .map(|m| m.feet)
                        .or_else(|| {
                            s.player().map(|p| {
                                (
                                    p.position.0,
                                    p.position.1 - mcbe_rs_core::physics::STANDING_EYE_HEIGHT,
                                    p.position.2,
                                )
                            })
                        })
                        .context("player position is unavailable")?;
                    let (pitch, yaw) = s.view_rotation().unwrap_or((0.0, 0.0));
                    let is_solid_at = |wx: f32, wy: f32, wz: f32| -> bool {
                        let col = s.blocks().block(wx.floor() as i32, wy.floor() as i32, wz.floor() as i32);
                        !matches!(
                            col,
                            BlockCollision::Air
                                | BlockCollision::Passable
                                | BlockCollision::Fluid
                                | BlockCollision::Unknown
                        )
                    };
                    let (fx, fz) = Session::local_to_world_move(1.0, 0.0, yaw);
                    let front_low = is_solid_at(feet.0 + fx * check_dist, feet.1 + 0.1, feet.2 + fz * check_dist);
                    let front_high = is_solid_at(feet.0 + fx * check_dist, feet.1 + 1.1, feet.2 + fz * check_dist);
                    let front_above = is_solid_at(feet.0 + fx * check_dist, feet.1 + 2.1, feet.2 + fz * check_dist);
                    if !front_low && !front_high {
                        return Ok(json!({
                            "obstacle_detected": false,
                            "action": "none"
                        }));
                    }
                    // If only 1-block tall obstacle with clear headroom, jump over it.
                    if front_low && !front_high && !front_above {
                        s.apply(ClientCommand::Jump)?;
                        return Ok(json!({
                            "obstacle_detected": true,
                            "action": "jump"
                        }));
                    }
                    // Otherwise check left and right sidesteps.
                    let (rx, rz) = Session::local_to_world_move(0.0, 1.0, yaw);
                    let right_clear = !is_solid_at(feet.0 + rx * check_dist, feet.1 + 0.1, feet.2 + rz * check_dist)
                        && !is_solid_at(feet.0 + rx * check_dist, feet.1 + 1.1, feet.2 + rz * check_dist);
                    let left_clear = !is_solid_at(feet.0 - rx * check_dist, feet.1 + 0.1, feet.2 - rz * check_dist)
                        && !is_solid_at(feet.0 - rx * check_dist, feet.1 + 1.1, feet.2 - rz * check_dist);
                    if right_clear {
                        s.drive_with_options(rx, rz, pitch, yaw, false, false)
                            .context(Failure::Input)?;
                        return Ok(json!({
                            "obstacle_detected": true,
                            "action": "strafe_right",
                            "clear_directions": if left_clear { vec!["right", "left"] } else { vec!["right"] }
                        }));
                    }
                    if left_clear {
                        s.drive_with_options(-rx, -rz, pitch, yaw, false, false)
                            .context(Failure::Input)?;
                        return Ok(json!({
                            "obstacle_detected": true,
                            "action": "strafe_left",
                            "clear_directions": ["left"]
                        }));
                    }
                    s.apply(ClientCommand::StopWalking)?;
                    return Ok(json!({
                        "obstacle_detected": true,
                        "action": "stop",
                        "clear_directions": []
                    }));
                }
                Command::ScanArea { min, max, filter, limit } => {
                    let x0 = min[0].min(max[0]);
                    let y0 = min[1].min(max[1]);
                    let z0 = min[2].min(max[2]);
                    let x1 = min[0].max(max[0]);
                    let y1 = min[1].max(max[1]);
                    let z1 = min[2].max(max[2]);
                    if (x1 - x0) > 32 || (y1 - y0) > 32 || (z1 - z0) > 32 {
                        anyhow::bail!(Failure::Input);
                    }
                    let max_items = usize::from(limit.unwrap_or(512).min(2048));
                    let filter_lc = filter.as_deref().map(str::to_lowercase);
                    let mut found = Vec::new();
                    let mut truncated = false;
                    'area: for by in y0..=y1 {
                        for bz in z0..=z1 {
                            for bx in x0..=x1 {
                                let Some(ids) = s.blocks().runtime_ids(bx, by, bz) else { continue };
                                let primary = ids.iter().copied().find(|&id| {
                                    mcbe_rs_core::registry::resolve_block(id)
                                        .is_none_or(|st| st.name != "minecraft:air")
                                });
                                let Some(id) = primary else { continue };
                                let name = mcbe_rs_core::registry::resolve_block(id).map(|st| st.name);
                                if let Some(pat) = filter_lc.as_deref()
                                    && pat != "*"
                                {
                                    if !name.as_deref().is_some_and(|n| n.to_lowercase().contains(pat)) {
                                        continue;
                                    }
                                }
                                if found.len() >= max_items {
                                    truncated = true;
                                    break 'area;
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
                        "min": [x0, y0, z0],
                        "max": [x1, y1, z1],
                        "count": found.len(),
                        "truncated": truncated,
                        "blocks": found
                    }));
                }
                Command::GetCombatState => {
                    let eye = s.eye_position();
                    let inv = s.detailed_inventory();
                    let selected = s.inventory_selected();
                    let held = inv["slots"]
                        .as_array()
                        .and_then(|slots| {
                            slots
                                .iter()
                                .find(|slot| slot["slot"].as_u64() == Some(u64::from(selected)))
                                .cloned()
                        });
                    let mut hostiles = 0usize;
                    let mut players = 0usize;
                    let mut nearest_hostile: Option<(f32, Value)> = None;
                    let mut in_reach: Vec<Value> = Vec::new();
                    for actor in s.remote_actors() {
                        if actor.health.is_some_and(|h| h <= 0.0) {
                            continue;
                        }
                        let cat = actor.category().as_str();
                        if matches!(cat, "hostile" | "boss") {
                            hostiles += 1;
                        } else if cat == "player" {
                            players += 1;
                        }
                        if let Some(eye) = eye {
                            let d = actor.distance_squared_to_aabb(eye).sqrt();
                            let entry = json!({
                                "runtime_id": actor.runtime_id.to_string(),
                                "kind": actor.kind,
                                "category": cat,
                                "health": actor.health,
                                "max_health": actor.max_health,
                                "distance": (d * 100.0).round() / 100.0
                            });
                            if d <= 3.0 && matches!(cat, "hostile" | "boss" | "player" | "crystal") {
                                in_reach.push(entry.clone());
                            }
                            if matches!(cat, "hostile" | "boss")
                                && nearest_hostile.as_ref().is_none_or(|(best, _)| d < *best)
                            {
                                nearest_hostile = Some((d, entry));
                            }
                        }
                    }
                    return Ok(json!({
                        "vitals": s.player_vitals(),
                        "respawning": s.is_respawning(),
                        "selected_slot": selected,
                        "held_item": held,
                        "tracked_entity": s.tracked_entity_summary(),
                        "last_attack_ms_ago": s.last_attack_elapsed_ms(),
                        "nearby_hostiles_count": hostiles,
                        "nearby_players_count": players,
                        "nearest_hostile": nearest_hostile.map(|(_, v)| v),
                        "in_melee_reach": in_reach,
                        "effects": s.effects_info(None).ok()
                    }));
                }
                Command::GetPlayerList => {
                    return Ok(json!({"players": s.player_list()}));
                }
                Command::GetWorldInfo => {
                    let ws = s.world_state_info();
                    let packs = mcbe_rs_core::registry::pack_overlay_snapshot();
                    return Ok(json!({
                        "dimension": s.dimension_info(),
                        "difficulty": s.difficulty(),
                        "time": s.world_time_info(),
                        "weather": ws["weather"],
                        "game_rules": ws["game_rules"],
                        "loaded_sub_chunks": s.snapshot().loaded_sub_chunks,
                        "loaded_packs": packs.loaded_packs.len()
                    }));
                }
                Command::GetTime => {
                    return Ok(s.world_time_info());
                }
                Command::GetWeather => {
                    let ws = s.world_state_info();
                    return Ok(ws["weather"].clone());
                }
                Command::GetInputState => {
                    let (_, yaw) = s.view_rotation().unwrap_or((0.0, 0.0));
                    let axes = s.drive_axes();
                    let (wx, wz) = axes.unwrap_or((0.0, 0.0));
                    let (forward, strafe) = Session::world_to_local_move(wx, wz, yaw);
                    return Ok(json!({
                        "driving": axes.is_some(),
                        "forward": (forward * 1000.0).round() / 1000.0,
                        "strafe": (strafe * 1000.0).round() / 1000.0,
                        "world_x": wx,
                        "world_z": wz,
                        "jump": s.jump_pending(),
                        "sprint": s.is_sprinting(),
                        "sneak": s.is_sneaking(),
                        "using_item": s.is_using_item(),
                        "mining": s.mining_target().is_some()
                    }));
                }
                Command::GetMovementState => {
                    let motion = s.simulated_position();
                    let (vx, vz) = motion.map(|m| m.velocity_xz).unwrap_or((0.0, 0.0));
                    let vy = motion.map(|m| m.velocity_y).unwrap_or(0.0);
                    let speed_xz = vx.hypot(vz);
                    return Ok(json!({
                        "feet": motion.map(|m| m.feet),
                        "eye": s.eye_position(),
                        "velocity": [vx, vy, vz],
                        "velocity_y": vy,
                        "speed_xz": (speed_xz * 1000.0).round() / 1000.0,
                        "on_ground": motion.map(|m| m.on_ground),
                        "sprinting": s.is_sprinting(),
                        "sneaking": s.is_sneaking(),
                        "flying": s.flying(),
                        "may_fly": s.may_fly(),
                        "walking_blocked": s.walking_blocked(),
                        "drive_unavailable": s.drive_unavailable_reason(),
                        "mounted_on": s.mounted_on().map(|id| id.to_string()),
                        "navigation_active": s.navigation_active()
                    }));
                }
                Command::GetViewState { max_distance } => {
                    let rot = s.view_rotation();
                    let target = s
                        .raycast(max_distance.unwrap_or(5.0))
                        .ok()
                        .and_then(|hit| serde_json::to_value(hit).ok())
                        .unwrap_or_else(|| json!({"kind": "none"}));
                    return Ok(json!({
                        "pitch": rot.map(|(p, _)| p),
                        "yaw": rot.map(|(_, y)| y),
                        "eye_position": s.eye_position(),
                        "look_direction": s.look_direction_vec(),
                        "camera_mode": s.camera_mode(),
                        "target": target
                    }));
                }
                Command::CancelAction { action } => {
                    let kind = action
                        .as_deref()
                        .unwrap_or("all")
                        .trim()
                        .to_ascii_lowercase();
                    let mut cancelled = Vec::new();
                    match kind.as_str() {
                        "all" => {
                            if s.cancel_mining()? {
                                cancelled.push("mine");
                            }
                            if s.cancel_navigation_public() {
                                cancelled.push("navigate");
                            }
                            if s.drive_axes().is_some() {
                                s.apply(ClientCommand::StopWalking)?;
                                cancelled.push("drive");
                            } else {
                                let _ = s.apply(ClientCommand::StopWalking);
                            }
                            if s.is_using_item() {
                                let _ = s.release_item(None, false).await;
                                cancelled.push("use_item");
                            }
                            if s.cancel_tracking() {
                                cancelled.push("track");
                            }
                            if s.cancel_repeat_interaction() {
                                cancelled.push("interact");
                            }
                        }
                        "mine" => {
                            if s.cancel_mining()? {
                                cancelled.push("mine");
                            }
                        }
                        "navigate" => {
                            if s.cancel_navigation_public() {
                                cancelled.push("navigate");
                            }
                        }
                        "drive" | "move" => {
                            s.apply(ClientCommand::StopWalking)?;
                            cancelled.push("drive");
                        }
                        "use_item" => {
                            if s.is_using_item() {
                                s.release_item(None, false).await?;
                                cancelled.push("use_item");
                            }
                        }
                        "track" => {
                            if s.cancel_tracking() {
                                cancelled.push("track");
                            }
                        }
                        "interact" => {
                            if s.cancel_repeat_interaction() {
                                cancelled.push("interact");
                            }
                        }
                        _ => anyhow::bail!(Failure::Input),
                    }
                    return Ok(json!({
                        "cancelled": cancelled,
                        "action": kind
                    }));
                }
                Command::InteractBlockAtView { max_distance, slot } => {
                    let hit = s.raycast(max_distance.unwrap_or(5.0)).context(Failure::Input)?;
                    match hit {
                        mcbe_rs_core::session::RaycastHit::Block {
                            position,
                            face,
                            click,
                            name,
                            distance,
                            ..
                        } => {
                            s.use_item(slot, Some(position), Some(face), Some(click)).await?;
                            let _ = events.send(SessionEventDto::LocalSwing);
                            return Ok(json!({
                                "interacted": true,
                                "position": position,
                                "face": face,
                                "click": click,
                                "name": name,
                                "distance": (distance * 100.0).round() / 100.0
                            }));
                        }
                        _ => {
                            return Ok(json!({
                                "interacted": false,
                                "reason": "no_block_in_view"
                            }));
                        }
                    }
                }
                Command::GetEntityState { runtime_id } => {
                    let id = runtime_id.parse::<u64>().context(Failure::Input)?;
                    return s.entity_state(id).context(Failure::NotFound);
                }
                Command::GetWorldSnapshot { radius, entity_radius } => {
                    let ws = s.world_state_info();
                    let r = i32::from(radius.unwrap_or(6).min(12));
                    let er = entity_radius.unwrap_or(24.0).clamp(1.0, 64.0);
                    let feet = s.simulated_position().map(|m| m.feet);
                    let center = feet
                        .or_else(|| s.eye_position())
                        .map(|(x, y, z)| [x.floor() as i32, y.floor() as i32, z.floor() as i32])
                        .unwrap_or([0, 64, 0]);
                    let mut id_counts: HashMap<u32, usize> = HashMap::with_capacity(64);
                    for dy in -3..=4 {
                        for dz in -r..=r {
                            for dx in -r..=r {
                                let Some(ids) = s.blocks().runtime_ids(center[0] + dx, center[1] + dy, center[2] + dz) else {
                                    continue;
                                };
                                for &id in &ids {
                                    if let Some(count) = id_counts.get_mut(&id) {
                                        *count += 1;
                                        break;
                                    }
                                    if let Some(st) = mcbe_rs_core::registry::resolve_block(id)
                                        && st.name != "minecraft:air"
                                    {
                                        id_counts.insert(id, 1);
                                        break;
                                    }
                                }
                            }
                        }
                    }
                    let mut block_counts: BTreeMap<String, usize> = BTreeMap::new();
                    for (id, count) in id_counts {
                        if let Some(st) = mcbe_rs_core::registry::resolve_block(id) {
                            *block_counts.entry(st.name).or_insert(0) += count;
                        }
                    }
                    let entities = s.nearby_entities(er, None, None, true, 64).ok();
                    return Ok(json!({
                        "dimension": s.dimension_info(),
                        "difficulty": s.difficulty(),
                        "time": s.world_time_info(),
                        "weather": ws["weather"],
                        "loaded_sub_chunks": s.snapshot().loaded_sub_chunks,
                        "player": {
                            "feet": feet,
                            "eye": s.eye_position(),
                            "rotation": s.view_rotation(),
                            "on_ground": s.simulated_position().map(|m| m.on_ground),
                            "vitals": s.player_vitals(),
                            "game_mode": s.game_mode_name()
                        },
                        "nearby_block_counts": block_counts,
                        "nearby_entities": entities
                    }));
                }
                Command::GetNearbyBlocks {
                    center,
                    radius,
                    height,
                    filter,
                    only_mineable,
                    limit,
                } => {
                    let center = center.unwrap_or_else(|| {
                        let feet = s
                            .simulated_position()
                            .map(|m| m.feet)
                            .or_else(|| s.eye_position())
                            .unwrap_or((0.0, 64.0, 0.0));
                        [feet.0.floor() as i32, feet.1.floor() as i32, feet.2.floor() as i32]
                    });
                    let r = i32::from(radius.unwrap_or(8).min(16));
                    let h = i32::from(height.unwrap_or(16).min(32));
                    let max_items = usize::from(limit.unwrap_or(512).min(2048));
                    let half_h = h / 2;
                    let filter_lc = filter.as_deref().map(str::to_lowercase);
                    let mineable_only = only_mineable.unwrap_or(false);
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
                                    mcbe_rs_core::registry::resolve_block(id)
                                        .is_none_or(|st| st.name != "minecraft:air")
                                });
                                let Some(id) = primary else { continue };
                                let resolved = mcbe_rs_core::registry::resolve_block(id);
                                let name = resolved.as_ref().map(|st| st.name.as_str());
                                if let Some(pat) = filter_lc.as_deref()
                                    && pat != "*"
                                {
                                    if !name.is_some_and(|n| n.to_lowercase().contains(pat)) {
                                        continue;
                                    }
                                }
                                let vis = s.inspect_block_visibility([bx, by, bz]);
                                if mineable_only && !vis.mineable {
                                    continue;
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
                                    "collision": collision,
                                    "distance": vis.distance.map(|d| (d * 100.0).round() / 100.0),
                                    "visible": vis.visible,
                                    "mineable": vis.mineable,
                                    "face": vis.face,
                                    "break_seconds": resolved.as_ref().map(|st| st.break_seconds)
                                }));
                            }
                        }
                    }
                    found.sort_by(|a, b| {
                        let key = |v: &Value| {
                            (!v["mineable"].as_bool().unwrap_or(false), v["distance"].as_f64().unwrap_or(f64::MAX))
                        };
                        key(a).0.cmp(&key(b).0).then(key(a).1.total_cmp(&key(b).1))
                    });
                    return Ok(json!({
                        "center": center,
                        "radius": r,
                        "count": found.len(),
                        "truncated": truncated,
                        "blocks": found
                    }));
                }
                Command::GetInventorySummary => {
                    let inv = s.detailed_inventory();
                    let mut by_item: BTreeMap<String, (u64, Vec<u64>)> = BTreeMap::new();
                    let mut total_items = 0u64;
                    let mut occupied_slots = 0usize;
                    if let Some(slots) = inv["slots"].as_array() {
                        for slot in slots {
                            let count = slot["count"].as_u64().unwrap_or(0);
                            if count == 0 {
                                continue;
                            }
                            occupied_slots += 1;
                            total_items += count;
                            let name = slot["name"]
                                .as_str()
                                .or_else(|| slot["block_name"].as_str())
                                .unwrap_or("unknown")
                                .to_owned();
                            let idx = slot["slot"].as_u64().unwrap_or(0);
                            let entry = by_item.entry(name).or_insert_with(|| (0, Vec::new()));
                            entry.0 += count;
                            entry.1.push(idx);
                        }
                    }
                    let summary: serde_json::Map<String, Value> = by_item
                        .into_iter()
                        .map(|(k, (count, slots))| (k, json!({"count": count, "slots": slots})))
                        .collect();
                    return Ok(json!({
                        "selected_slot": s.inventory_selected(),
                        "total_items": total_items,
                        "occupied_slots": occupied_slots,
                        "empty_slots": 36usize.saturating_sub(occupied_slots),
                        "distinct_items": summary.len(),
                        "by_item": summary
                    }));
                }
                Command::GetPlayerStatus => {
                    return Ok(json!({
                        "vitals": s.player_vitals(),
                        "respawning": s.is_respawning(),
                        "game_mode": s.game_mode_name(),
                        "dimension": s.dimension(),
                        "feet": s.simulated_position().map(|m| m.feet),
                        "eye": s.eye_position(),
                        "rotation": s.view_rotation(),
                        "on_ground": s.simulated_position().map(|m| m.on_ground),
                        "sprinting": s.is_sprinting(),
                        "sneaking": s.is_sneaking(),
                        "flying": s.flying(),
                        "may_fly": s.may_fly(),
                        "effects": s.effects_info(None).ok()
                    }));
                }
                Command::GetNavigationStatus => {
                    return Ok(json!({
                        "active": s.navigation_active(),
                        "walking_blocked": s.walking_blocked(),
                        "drive_unavailable": s.drive_unavailable_reason(),
                        "feet": s.simulated_position().map(|m| m.feet),
                        "on_ground": s.simulated_position().map(|m| m.on_ground),
                        "navigation": s.navigation_status()
                    }));
                }
                Command::CancelAllActions => {
                    let mut cancelled = Vec::new();
                    if s.cancel_mining()? {
                        cancelled.push("mine");
                    }
                    if s.cancel_navigation_public() {
                        cancelled.push("navigate");
                    }
                    if s.drive_axes().is_some() {
                        s.apply(ClientCommand::StopWalking)?;
                        cancelled.push("drive");
                    } else {
                        let _ = s.apply(ClientCommand::StopWalking);
                    }
                    if s.is_using_item() {
                        let _ = s.release_item(None, false).await;
                        cancelled.push("use_item");
                    }
                    if s.cancel_tracking() {
                        cancelled.push("track");
                    }
                    if s.cancel_repeat_interaction() {
                        cancelled.push("interact");
                    }
                    return Ok(json!({
                        "status": "cancelled",
                        "cancelled": cancelled
                    }));
                }
                Command::ListRecipes { limit } => {
                    return Ok(s.recipes_list(None, usize::from(limit.unwrap_or(100).min(512))));
                }
                Command::SearchRecipes { query, limit } => {
                    return Ok(s.recipes_list(
                        Some(&query),
                        usize::from(limit.unwrap_or(50).min(256)),
                    ));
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

#[derive(Clone, Copy, PartialEq)]
struct ActorPoseSnapshot {
    feet: [f32; 3],
    yaw: f32,
    pitch: f32,
    head_yaw: f32,
    sneaking: bool,
    swimming: bool,
    gliding: bool,
    on_fire: bool,
    health: Option<f32>,
}

struct ObservedState {
    vitals: Option<PlayerVitalsDto>,
    respawning: bool,
    inventory_rev: u64,
    inventory_selected: u8,
    motion: Option<MotionSnapshot>,
    last_motion_sent: Instant,
    actor_poses: std::collections::HashMap<u64, ActorPoseSnapshot>,
    last_actors_sent: Instant,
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
            actor_poses: std::collections::HashMap::new(),
            last_actors_sent: Instant::now() - Duration::from_secs(1),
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
    if let Some(center) = feet
        && obs.last_actors_sent.elapsed() >= Duration::from_millis(45)
    {
        let current = s.remote_actor_poses((center[0], center[1], center[2]));
        let mut changed_actors = Vec::new();
        let mut seen = std::collections::HashSet::with_capacity(current.len());
        for (id, dto) in current {
            seen.insert(id);
            let snap = ActorPoseSnapshot {
                feet: dto.feet,
                yaw: dto.yaw,
                pitch: dto.pitch,
                head_yaw: dto.head_yaw,
                sneaking: dto.sneaking,
                swimming: dto.swimming,
                gliding: dto.gliding,
                on_fire: dto.on_fire,
                health: dto.health,
            };
            let is_changed = match obs.actor_poses.get(&id) {
                None => true,
                Some(prev) => {
                    let dpos = (prev.feet[0] - snap.feet[0]).abs()
                        + (prev.feet[1] - snap.feet[1]).abs()
                        + (prev.feet[2] - snap.feet[2]).abs();
                    let drot = (prev.yaw - snap.yaw).abs()
                        + (prev.pitch - snap.pitch).abs()
                        + (prev.head_yaw - snap.head_yaw).abs();
                    dpos > 0.005
                        || drot > 0.2
                        || prev.sneaking != snap.sneaking
                        || prev.swimming != snap.swimming
                        || prev.gliding != snap.gliding
                        || prev.on_fire != snap.on_fire
                        || prev.health != snap.health
                }
            };
            if is_changed {
                obs.actor_poses.insert(id, snap);
                changed_actors.push(dto);
            }
        }
        obs.actor_poses.retain(|id, _| seen.contains(id));
        if !changed_actors.is_empty() {
            obs.last_actors_sent = Instant::now();
            let _ = events.send(SessionEventDto::ActorsUpdated {
                actors: changed_actors,
            });
        }
    }
}

async fn owner(
    mut rx: mpsc::Receiver<Request>,
    events: broadcast::Sender<SessionEventDto>,
    mut target: ConnectTarget,
    login: Login,
) {
    let mut session: Option<Session> = None;
    let mut last_error = None;
    let mut last_action: Option<Value> = None;
    let mut action_history: VecDeque<Value> = VecDeque::with_capacity(256);
    let mut next_action_id: u64 = 1;
    let mut observed = ObservedState::default();
    let mut timer = tokio::time::interval(Duration::from_millis(50));
    timer.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
    let mut pending_request: Option<Request> = None;
    loop {
        let request = if let Some(req) = pending_request.take() {
            Some(req)
        } else if let Some(s) = &mut session {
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
        let (cmd, reply) = match request {
            Some(Request::Command(mut cmd, mut reply)) => {
                // Coalesce bursty movement input frames in the owner queue so high-rate
                // WebUI/stream movement never builds a backlog.
                if matches!(cmd, Command::Drive { .. } | Command::DriveFlight { .. }) {
                    while let Ok(next_req) = rx.try_recv() {
                        match next_req {
                            Request::Command(next_cmd, next_reply)
                                if matches!(
                                    next_cmd,
                                    Command::Drive { .. } | Command::DriveFlight { .. }
                                ) =>
                            {
                                let _ = reply.send(Ok(json!({"accepted": true, "coalesced": true})));
                                cmd = next_cmd;
                                reply = next_reply;
                            }
                            other => {
                                pending_request = Some(other);
                                break;
                            }
                        }
                    }
                }
                (cmd, reply)
            }
            Some(Request::Batch {
                steps,
                stop_on_error,
                budget,
                reply,
            }) => {
                let batch_started = Instant::now();
                let total_steps = steps.len();
                let mut results = Vec::with_capacity(total_steps);
                let mut overall_status = "completed";
                for (index, (op, step_cmd)) in steps.into_iter().enumerate() {
                    if batch_started.elapsed() >= budget {
                        overall_status = "timed_out";
                        break;
                    }
                    let step_start = Instant::now();
                    let remaining = budget.saturating_sub(batch_started.elapsed());
                    let record_action = should_record_action(&step_cmd);
                    let is_cancel = matches!(
                        step_cmd,
                        Command::CancelAction { .. } | Command::CancelAllActions
                    );
                    let started_at_ms = if record_action {
                        SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .map(|d| d.as_millis() as u64)
                            .unwrap_or(0)
                    } else {
                        0
                    };
                    let step_res = if let Some(local) = try_call_local_sync(&step_cmd) {
                        Ok(local)
                    } else {
                        tokio::time::timeout(
                            remaining,
                            operate(
                                step_cmd,
                                &mut session,
                                &mut target,
                                &login,
                                &mut last_error,
                                &last_action,
                                &action_history,
                                &events,
                            ),
                        )
                        .await
                    };
                    let step_ms = step_start.elapsed().as_millis() as u64;
                    match step_res {
                        Ok(Ok(val)) => {
                            if record_action {
                                let action_id = next_action_id;
                                next_action_id = next_action_id.saturating_add(1);
                                let record = json!({
                                    "has_result": true,
                                    "action_id": action_id,
                                    "op": op,
                                    "ok": true,
                                    "status": if is_cancel { "cancelled" } else { "completed" },
                                    "started_at_ms": started_at_ms,
                                    "duration_ms": step_ms,
                                    "result": val
                                });
                                last_action = Some(record.clone());
                                if action_history.len() >= 256 {
                                    action_history.pop_front();
                                }
                                action_history.push_back(record);
                            }
                            results.push(json!({
                                "index": index,
                                "op": op,
                                "status": "completed",
                                "duration_ms": step_ms,
                                "result": val
                            }));
                        }
                        Ok(Err(err)) => {
                            let err_str = format!("{err:#}");
                            last_error = Some(err_str.clone());
                            if record_action {
                                let action_id = next_action_id;
                                next_action_id = next_action_id.saturating_add(1);
                                let record = json!({
                                    "has_result": true,
                                    "action_id": action_id,
                                    "op": op,
                                    "ok": false,
                                    "status": "failed",
                                    "started_at_ms": started_at_ms,
                                    "duration_ms": step_ms,
                                    "error": err_str
                                });
                                last_action = Some(record.clone());
                                if action_history.len() >= 256 {
                                    action_history.pop_front();
                                }
                                action_history.push_back(record);
                            }
                            results.push(json!({
                                "index": index,
                                "op": op,
                                "status": "failed",
                                "duration_ms": step_ms,
                                "error": err_str
                            }));
                            overall_status = "failed";
                            if stop_on_error {
                                break;
                            }
                        }
                        Err(_) => {
                            results.push(json!({
                                "index": index,
                                "op": op,
                                "status": "timed_out",
                                "duration_ms": step_ms,
                                "error": "sequence timeout exceeded"
                            }));
                            overall_status = "timed_out";
                            break;
                        }
                    }
                }
                if let Some(s) = &session {
                    emit_state_deltas(s, &mut observed, &events);
                } else {
                    observed = ObservedState::default();
                }
                let _ = reply.send(Ok(json!({
                    "completed": overall_status == "completed",
                    "status": overall_status,
                    "total_steps": total_steps,
                    "executed_steps": results.len(),
                    "duration_ms": batch_started.elapsed().as_millis() as u64,
                    "steps": results
                })));
                continue;
            }
            Some(Request::TerrainSnapshot { radius, reply }) => {
                let res = match session.as_mut() {
                    Some(s) => {
                        let needed_window = ((radius * 2 + 47) / 16).clamp(4, 10);
                        s.set_chunk_window(needed_window);
                        Ok(build_terrain_payload(s, radius))
                    }
                    None => Ok(None),
                };
                let _ = reply.send(res);
                continue;
            }
            None => break,
        };
        let record_action = should_record_action(&cmd);
        let is_cancel = matches!(cmd, Command::CancelAction { .. } | Command::CancelAllActions);
        let op_name = if record_action {
            fast_op_name(&cmd)
        } else {
            std::borrow::Cow::Borrowed("")
        };
        let started_at_ms = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map(|d| d.as_millis() as u64)
            .unwrap_or(0);
        let started_instant = Instant::now();
        let result = operate(
            cmd,
            &mut session,
            &mut target,
            &login,
            &mut last_error,
            &last_action,
            &action_history,
            &events,
        )
        .await;
        let duration_ms = started_instant.elapsed().as_millis() as u64;
        if let Err(e) = &result {
            last_error = Some(format!("{e:#}"));
        }
        if record_action {
            let action_id = next_action_id;
            next_action_id = next_action_id.saturating_add(1);
            let record = match &result {
                Ok(val) => json!({
                    "has_result": true,
                    "action_id": action_id,
                    "op": op_name,
                    "ok": true,
                    "status": if is_cancel { "cancelled" } else { "completed" },
                    "started_at_ms": started_at_ms,
                    "duration_ms": duration_ms,
                    "result": val
                }),
                Err(err) => json!({
                    "has_result": true,
                    "action_id": action_id,
                    "op": op_name,
                    "ok": false,
                    "status": "failed",
                    "started_at_ms": started_at_ms,
                    "duration_ms": duration_ms,
                    "error": format!("{err:#}")
                }),
            };
            last_action = Some(record.clone());
            if action_history.len() >= 256 {
                action_history.pop_front();
            }
            action_history.push_back(record);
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
