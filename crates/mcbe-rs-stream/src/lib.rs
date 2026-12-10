//! Live OBS streaming camera server (`mcbe-rs-stream`).
//!
//! Runs on a dedicated loopback port (default `127.0.0.1:8788`) alongside `mcbe-rs-api`
//! when `--stream` is enabled. Provides:
//! - `/` — React + Ore-UI streaming control panel (Auto / 1st person / 3rd back / 3rd front / Fixed / Orbit + OBS `obws` setup)
//! - `/view` — Clean OBS Browser Source 3D viewport
//! - `/ws` — Live WebSocket broadcasting `StreamState` (active mode, countdown, config, OBS status)
//! - `/api/*` — Config, Auto mode control, Fixed-camera-from-bot, and OBS `obws` endpoints
//! - `/bot/*` — Read-only in-process bridge to `Controller` so `/view` has zero CORS or auth issues

pub mod config;
pub mod obs;

pub use config::{CameraMode, CameraPreset, McpLogPosition, ObsConfig, StreamConfig};
pub use obs::{ObsManager, ObsStatus};

use anyhow::Result;
use axum::{
    Json, Router,
    extract::{
        Query, State, WebSocketUpgrade,
        ws::{Message, WebSocket},
    },
    http::{HeaderValue, StatusCode, Uri, header},
    response::{Html, IntoResponse, Response},
    routing::{get, post},
};
use flate2::{Compression, write::ZlibEncoder};
use futures_util::{SinkExt, StreamExt};
use mcbe_rs_runtime::{Controller, McpLogEntry};
use mcbe_rs_types::command::Command;
use rust_embed::RustEmbed;
use serde::Serialize;
use serde_json::{Value, json};
use std::{
    io::Write,
    net::SocketAddr,
    sync::Arc,
    time::Duration,
};
use tokio::sync::{Mutex, RwLock, broadcast};
use tower_http::services::ServeDir;

#[derive(RustEmbed)]
#[folder = "../../apps/mcbe-rs-webui/dist"]
struct StreamWebUiAssets;

/// Live state broadcast over `/ws` and returned by `GET /api/state`.
#[derive(Clone, Debug, Serialize)]
pub struct StreamState {
    pub config: StreamConfig,
    pub active_mode: CameraPreset,
    pub auto_index: usize,
    pub next_switch_in_secs: Option<u32>,
    pub obs: ObsStatus,
    pub mcp_logs: Vec<McpLogEntry>,
    pub view_url: String,
    pub control_url: String,
}

#[derive(Clone)]
struct AppState {
    bot: Controller,
    config: Arc<RwLock<StreamConfig>>,
    runtime: Arc<RwLock<AutoRuntime>>,
    obs: Arc<Mutex<ObsManager>>,
    tx: broadcast::Sender<StreamState>,
    view_url: String,
    control_url: String,
}

struct AutoRuntime {
    auto_index: usize,
    remaining_secs: u32,
}

impl AppState {
    async fn snapshot(&self) -> StreamState {
        let cfg = self.config.read().await.clone();
        let rt = self.runtime.read().await;
        let obs = self.obs.lock().await.status();
        let (active_mode, next_switch_in_secs) = match cfg.mode.as_preset() {
            Some(fixed) => (fixed, None),
            None => {
                let len = cfg.auto_modes.len().max(1);
                let mode = cfg.auto_modes[rt.auto_index % len];
                (mode, Some(rt.remaining_secs))
            }
        };
        let mcp_logs = self
            .bot
            .recent_mcp_logs(usize::from(cfg.mcp_log_max_items), cfg.mcp_log_include_reads);
        StreamState {
            config: cfg,
            active_mode,
            auto_index: rt.auto_index,
            next_switch_in_secs,
            obs,
            mcp_logs,
            view_url: self.view_url.clone(),
            control_url: self.control_url.clone(),
        }
    }

    async fn broadcast(&self) {
        let snap = self.snapshot().await;
        let _ = self.tx.send(snap);
    }
}

/// Start the `mcbe-rs-stream` HTTP + WebSocket server on `bind_addr` (default `127.0.0.1:8788`).
pub async fn serve(bot: Controller, bind_addr: SocketAddr) -> Result<()> {
    let listener = tokio::net::TcpListener::bind(bind_addr).await?;
    let bound = listener.local_addr()?;
    let control_url = format!("http://{bound}");
    let view_url = format!("http://{bound}/view");

    let initial_cfg = config::load_stream_config();
    let initial_interval = initial_cfg.auto_interval_secs;
    let (tx, _) = broadcast::channel(64);
    let state = AppState {
        bot,
        config: Arc::new(RwLock::new(initial_cfg.clone())),
        runtime: Arc::new(RwLock::new(AutoRuntime {
            auto_index: 0,
            remaining_secs: initial_interval,
        })),
        obs: Arc::new(Mutex::new(ObsManager::default())),
        tx,
        view_url: view_url.clone(),
        control_url: control_url.clone(),
    };

    // Optional auto-connect to OBS on startup if user enabled it in stream-config.json
    if initial_cfg.obs.enabled {
        let obs_state = state.clone();
        tokio::spawn(async move {
            let cfg = obs_state.config.read().await.obs.clone();
            let _ = obs_state.obs.lock().await.connect(&cfg).await;
            obs_state.broadcast().await;
        });
    }

    // Background 1 Hz Auto camera rotation scheduler
    let sched = state.clone();
    tokio::spawn(async move {
        let mut tick = tokio::time::interval(Duration::from_secs(1));
        tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
        loop {
            tick.tick().await;
            let cfg = sched.config.read().await.clone();
            if cfg.mode != CameraMode::Auto {
                continue;
            }
            let count = cfg.auto_modes.len().max(1);
            {
                let mut rt = sched.runtime.write().await;
                if rt.remaining_secs <= 1 {
                    rt.auto_index = (rt.auto_index + 1) % count;
                    rt.remaining_secs = cfg.auto_interval_secs;
                } else {
                    rt.remaining_secs -= 1;
                }
            }
            sched.broadcast().await;
        }
    });

    // Push live MCP tool execution logs to `/view` and `/` over `/ws` immediately
    let mcp_log_state = state.clone();
    let mut mcp_log_rx = state.bot.subscribe_mcp_logs();
    tokio::spawn(async move {
        loop {
            match mcp_log_rx.recv().await {
                Ok(_) | Err(tokio::sync::broadcast::error::RecvError::Lagged(_)) => {
                    mcp_log_state.broadcast().await;
                }
                Err(tokio::sync::broadcast::error::RecvError::Closed) => break,
            }
        }
    });

    eprintln!(
        "mcbe-rs-stream listening on {control_url} (OBS Browser Source: {view_url})"
    );

    let app = router(state);
    axum::serve(listener, app).await?;
    Ok(())
}

fn router(state: AppState) -> Router {
    let mut app = Router::new()
        .route("/", get(serve_control_index))
        .route("/view", get(serve_view_index))
        .route("/ws", get(stream_ws))
        .route("/api/state", get(get_state))
        .route("/api/mcp-logs", get(get_mcp_logs))
        .route("/api/config", get(get_config).put(put_config))
        .route("/api/next-mode", post(next_mode))
        .route("/api/fixed-from-bot", post(set_fixed_from_bot))
        .route("/api/obs/connect", post(obs_connect))
        .route("/api/obs/disconnect", post(obs_disconnect))
        .route("/api/obs/sync-source", post(obs_sync_source))
        // Read-only bot bridge for `/view` (same-origin, zero CORS)
        .route("/bot/observation", get(bot_observation))
        .route("/bot/status", get(bot_status))
        .route("/bot/terrain.bin", get(bot_terrain_binary))
        .route("/bot/block-state/{runtime_id}", get(bot_block_state))
        .route("/bot/entity-state/{runtime_id}", get(bot_entity_state))
        .route("/bot/skin", get(bot_skin))
        .route("/bot/ws", get(bot_ws));

    // Serve vanilla textures & packs from disk when present in dev/local workspace
    for (route, path) in [
        ("/mc-textures", "apps/mcbe-rs-webui/public/mc-textures"),
        ("/vanilla-packs", "apps/mcbe-rs-webui/public/vanilla-packs"),
    ] {
        if std::path::Path::new(path).exists() {
            app = app.nest_service(route, ServeDir::new(path));
        }
    }

    app.fallback(serve_embedded_asset).with_state(state)
}

fn render_index_with_meta(mode: &str) -> Response {
    let Some(file) = StreamWebUiAssets::get("index.html") else {
        return (
            StatusCode::SERVICE_UNAVAILABLE,
            "WebUI dist not built; run `npm run build:webui` first.",
        )
            .into_response();
    };
    let html = String::from_utf8_lossy(file.data.as_ref());
    let meta = format!(r#"<meta name="mcbe-stream-app" content="{mode}" />"#);
    let injected = if let Some(pos) = html.find("</head>") {
        format!("{}{meta}{}", &html[..pos], &html[pos..])
    } else {
        format!("{meta}{html}")
    };
    Html(injected).into_response()
}

async fn serve_control_index() -> Response {
    render_index_with_meta("control")
}

async fn serve_view_index() -> Response {
    render_index_with_meta("view")
}

async fn serve_embedded_asset(uri: Uri) -> Response {
    let path = uri.path().trim_start_matches('/');
    if path.is_empty() || path == "index.html" {
        return render_index_with_meta("control");
    }
    let Some(file) = StreamWebUiAssets::get(path) else {
        return StatusCode::NOT_FOUND.into_response();
    };
    let mime = match path.rsplit('.').next().unwrap_or("") {
        "js" | "mjs" => "application/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "html" => "text/html; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        "png" => "image/png",
        "svg" => "image/svg+xml",
        "ico" => "image/x-icon",
        "woff2" => "font/woff2",
        "ttf" => "font/ttf",
        "ogg" => "audio/ogg",
        "mp3" => "audio/mpeg",
        "wav" => "audio/wav",
        _ => "application/octet-stream",
    };
    (
        StatusCode::OK,
        [(header::CONTENT_TYPE, HeaderValue::from_static(mime))],
        file.data.into_owned(),
    )
        .into_response()
}

async fn get_state(State(state): State<AppState>) -> Json<StreamState> {
    Json(state.snapshot().await)
}

async fn get_mcp_logs(State(state): State<AppState>) -> Json<Vec<McpLogEntry>> {
    let cfg = state.config.read().await.clone();
    Json(
        state
            .bot
            .recent_mcp_logs(usize::from(cfg.mcp_log_max_items), cfg.mcp_log_include_reads),
    )
}

async fn get_config(State(state): State<AppState>) -> Json<StreamConfig> {
    Json(state.config.read().await.clone())
}

async fn put_config(
    State(state): State<AppState>,
    Json(next): Json<StreamConfig>,
) -> (StatusCode, Json<Value>) {
    let clean = next.sanitized();
    {
        let mut cfg = state.config.write().await;
        let interval_changed = cfg.auto_interval_secs != clean.auto_interval_secs
            || cfg.mode != clean.mode
            || cfg.auto_modes != clean.auto_modes;
        *cfg = clean.clone();
        if interval_changed {
            let mut rt = state.runtime.write().await;
            rt.auto_index %= clean.auto_modes.len().max(1);
            rt.remaining_secs = clean.auto_interval_secs;
        }
    }
    let _ = config::save_stream_config(&clean);
    state.broadcast().await;
    (StatusCode::OK, Json(json!({ "ok": true, "state": state.snapshot().await })))
}

async fn next_mode(State(state): State<AppState>) -> Json<StreamState> {
    let cfg = state.config.read().await.clone();
    let count = cfg.auto_modes.len().max(1);
    {
        let mut rt = state.runtime.write().await;
        rt.auto_index = (rt.auto_index + 1) % count;
        rt.remaining_secs = cfg.auto_interval_secs;
    }
    state.broadcast().await;
    Json(state.snapshot().await)
}

async fn set_fixed_from_bot(State(state): State<AppState>) -> (StatusCode, Json<Value>) {
    match state.bot.call(Command::Observation).await {
        Ok(obs) => {
            let pos = obs
                .get("predicted_feet")
                .or_else(|| obs.get("server_eye"))
                .and_then(Value::as_array)
                .filter(|a| a.len() == 3)
                .and_then(|a| {
                    Some([
                        a[0].as_f64()? as f32,
                        a[1].as_f64()? as f32 + 2.5,
                        a[2].as_f64()? as f32 + 4.0,
                    ])
                });
            let Some(pos) = pos else {
                return (
                    StatusCode::CONFLICT,
                    Json(json!({ "error": "ボットの現在座標を取得できません（未接続）" })),
                );
            };
            {
                let mut cfg = state.config.write().await;
                cfg.fixed_position = [
                    (pos[0] * 10.0).round() / 10.0,
                    (pos[1] * 10.0).round() / 10.0,
                    (pos[2] * 10.0).round() / 10.0,
                ];
                let _ = config::save_stream_config(&cfg);
            }
            state.broadcast().await;
            (StatusCode::OK, Json(json!({ "ok": true, "state": state.snapshot().await })))
        }
        Err(err) => (
            StatusCode::CONFLICT,
            Json(json!({ "error": format!("{err:#}") })),
        ),
    }
}

async fn obs_connect(
    State(state): State<AppState>,
    body: Option<Json<ObsConfig>>,
) -> (StatusCode, Json<Value>) {
    let obs_cfg = if let Some(Json(incoming)) = body {
        let mut cfg = state.config.write().await;
        cfg.obs = incoming;
        let clean = cfg.clone().sanitized();
        *cfg = clean.clone();
        let _ = config::save_stream_config(&clean);
        clean.obs
    } else {
        state.config.read().await.obs.clone()
    };
    let res = state.obs.lock().await.connect(&obs_cfg).await;
    state.broadcast().await;
    match res {
        Ok(status) => (StatusCode::OK, Json(json!({ "ok": true, "obs": status }))),
        Err(err) => (
            StatusCode::BAD_GATEWAY,
            Json(json!({ "ok": false, "error": err.to_string(), "obs": state.obs.lock().await.status() })),
        ),
    }
}

async fn obs_disconnect(State(state): State<AppState>) -> Json<Value> {
    let status = state.obs.lock().await.disconnect();
    state.broadcast().await;
    Json(json!({ "ok": true, "obs": status }))
}

async fn obs_sync_source(
    State(state): State<AppState>,
    body: Option<Json<ObsConfig>>,
) -> (StatusCode, Json<Value>) {
    let obs_cfg = if let Some(Json(incoming)) = body {
        let mut cfg = state.config.write().await;
        cfg.obs = incoming;
        let clean = cfg.clone().sanitized();
        *cfg = clean.clone();
        let _ = config::save_stream_config(&clean);
        clean.obs
    } else {
        state.config.read().await.obs.clone()
    };
    let res = state
        .obs
        .lock()
        .await
        .sync_browser_source(&obs_cfg, &state.view_url)
        .await;
    state.broadcast().await;
    match res {
        Ok(val) => (StatusCode::OK, Json(val)),
        Err(err) => (
            StatusCode::BAD_GATEWAY,
            Json(json!({ "ok": false, "error": format!("{err:#}"), "obs": state.obs.lock().await.status() })),
        ),
    }
}

async fn stream_ws(ws: WebSocketUpgrade, State(state): State<AppState>) -> Response {
    ws.on_upgrade(move |socket| handle_stream_ws(socket, state))
}

async fn handle_stream_ws(mut socket: WebSocket, state: AppState) {
    let initial = state.snapshot().await;
    if let Ok(text) = serde_json::to_string(&initial) {
        let _ = socket.send(Message::Text(text.into())).await;
    }
    let mut rx = state.tx.subscribe();
    loop {
        tokio::select! {
            msg = rx.recv() => {
                match msg {
                    Ok(snap) => {
                        if let Ok(text) = serde_json::to_string(&snap)
                            && socket.send(Message::Text(text.into())).await.is_err()
                        {
                            break;
                        }
                    }
                    Err(broadcast::error::RecvError::Lagged(_)) => {
                        let snap = state.snapshot().await;
                        if let Ok(text) = serde_json::to_string(&snap)
                            && socket.send(Message::Text(text.into())).await.is_err()
                        {
                            break;
                        }
                    }
                    Err(broadcast::error::RecvError::Closed) => break,
                }
            }
            incoming = socket.recv() => {
                match incoming {
                    Some(Ok(Message::Ping(p))) => {
                        let _ = socket.send(Message::Pong(p)).await;
                    }
                    Some(Ok(Message::Close(_))) | None => break,
                    _ => {}
                }
            }
        }
    }
}

// ---------------------------------------------------------------------------
// Read-only bot bridge for `/view` (same-origin on port 8788, zero CORS/auth)
// ---------------------------------------------------------------------------

async fn bot_observation(State(state): State<AppState>) -> (StatusCode, Json<Value>) {
    match state.bot.call(Command::Observation).await {
        Ok(value) => (StatusCode::OK, Json(json!({ "result": value }))),
        Err(err) => (StatusCode::CONFLICT, Json(json!({ "error": format!("{err:#}") }))),
    }
}

async fn bot_status(State(state): State<AppState>) -> (StatusCode, Json<Value>) {
    match state.bot.call(Command::Status).await {
        Ok(value) => (StatusCode::OK, Json(json!({ "result": value }))),
        Err(err) => (StatusCode::CONFLICT, Json(json!({ "error": format!("{err:#}") }))),
    }
}

#[derive(serde::Deserialize, Default)]
struct TerrainQuery {
    radius: Option<i32>,
}

async fn bot_terrain_binary(
    State(state): State<AppState>,
    Query(query): Query<TerrainQuery>,
) -> Response {
    match state.bot.terrain_snapshot(query.radius).await {
        Ok(Some(terrain)) => match encode_terrain_binary(&terrain) {
            Some(bytes) => (
                StatusCode::OK,
                [
                    (header::CONTENT_TYPE, "application/octet-stream"),
                    (header::CACHE_CONTROL, "no-store"),
                ],
                bytes,
            )
                .into_response(),
            None => StatusCode::NO_CONTENT.into_response(),
        },
        Ok(None) => StatusCode::NO_CONTENT.into_response(),
        Err(_) => StatusCode::CONFLICT.into_response(),
    }
}

async fn bot_block_state(
    State(state): State<AppState>,
    axum::extract::Path(runtime_id): axum::extract::Path<u32>,
) -> (StatusCode, Json<Value>) {
    match state.bot.call(Command::BlockState { runtime_id }).await {
        Ok(value) => (StatusCode::OK, Json(json!({ "result": value }))),
        Err(err) => (StatusCode::NOT_FOUND, Json(json!({ "error": format!("{err:#}") }))),
    }
}

async fn bot_entity_state(
    State(state): State<AppState>,
    axum::extract::Path(runtime_id): axum::extract::Path<String>,
) -> (StatusCode, Json<Value>) {
    match state.bot.call(Command::GetEntityState { runtime_id }).await {
        Ok(value) => (StatusCode::OK, Json(value)),
        Err(err) => (StatusCode::NOT_FOUND, Json(json!({ "error": format!("{err:#}") }))),
    }
}

async fn bot_skin() -> Response {
    match mcbe_rs_core::skin::load_custom_skin() {
        Some(rec) => (
            StatusCode::OK,
            Json(json!({
                "has_custom": true,
                "png_data_url": rec.png_data_url,
                "slim": rec.slim_arms,
            })),
        )
            .into_response(),
        None => (
            StatusCode::OK,
            Json(json!({
                "has_custom": false,
                "png_data_url": null,
                "slim": false,
            })),
        )
            .into_response(),
    }
}

async fn bot_ws(ws: WebSocketUpgrade, State(state): State<AppState>) -> Response {
    ws.on_upgrade(move |socket| handle_bot_ws(socket, state))
}

async fn handle_bot_ws(socket: WebSocket, state: AppState) {
    let (mut sink, mut stream) = socket.split();
    let mut events = state.bot.subscribe();
    let mut heartbeat = tokio::time::interval(Duration::from_secs(15));
    heartbeat.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    let (reply_tx, mut reply_rx) = tokio::sync::mpsc::channel::<String>(64);
    let mut pending_events: std::collections::VecDeque<mcbe_rs_types::events::SessionEventDto> =
        std::collections::VecDeque::new();

    loop {
        if let Some(event) = pending_events.pop_front() {
            if let Ok(text) = serde_json::to_string(&json!({ "event": event }))
                && sink.send(Message::Text(text.into())).await.is_err()
            {
                break;
            }
            continue;
        }
        tokio::select! {
            reply = reply_rx.recv() => {
                let Some(text) = reply else { break };
                if sink.send(Message::Text(text.into())).await.is_err() {
                    break;
                }
            }
            ev = events.recv() => {
                match ev {
                    Ok(mut event) => {
                        // Coalesce bursty MotionUpdated / ActorsUpdated frames so high-rate
                        // movement never clogs the stream overlay WebSocket.
                        if matches!(
                            event,
                            mcbe_rs_types::events::SessionEventDto::MotionUpdated { .. }
                                | mcbe_rs_types::events::SessionEventDto::ActorsUpdated { .. }
                        ) {
                            let is_motion = matches!(
                                event,
                                mcbe_rs_types::events::SessionEventDto::MotionUpdated { .. }
                            );
                            while let Ok(next_ev) = events.try_recv() {
                                let same_kind = if is_motion {
                                    matches!(
                                        next_ev,
                                        mcbe_rs_types::events::SessionEventDto::MotionUpdated { .. }
                                    )
                                } else {
                                    matches!(
                                        next_ev,
                                        mcbe_rs_types::events::SessionEventDto::ActorsUpdated { .. }
                                    )
                                };
                                if same_kind {
                                    event = next_ev;
                                } else {
                                    pending_events.push_back(next_ev);
                                    break;
                                }
                            }
                        }
                        if let Ok(text) = serde_json::to_string(&json!({ "event": event }))
                            && sink.send(Message::Text(text.into())).await.is_err()
                        {
                            break;
                        }
                    }
                    Err(broadcast::error::RecvError::Lagged(skipped)) => {
                        let msg = json!({ "event": { "type": "events_lagged", "skipped": skipped } });
                        if sink.send(Message::Text(msg.to_string().into())).await.is_err() {
                            break;
                        }
                    }
                    Err(broadcast::error::RecvError::Closed) => break,
                }
            }
            _ = heartbeat.tick() => {
                if sink.send(Message::Ping(Vec::new().into())).await.is_err() {
                    break;
                }
            }
            incoming = stream.next() => {
                match incoming {
                    Some(Ok(Message::Text(text))) => {
                        // Allow read-only observation/block_state lookups over WS for `/view`
                        // without blocking the event stream while the lookup runs.
                        if let Ok(val) = serde_json::from_str::<Value>(&text) {
                            let id = val.get("id").cloned();
                            let op = val.get("op").and_then(Value::as_str).unwrap_or("");
                            if matches!(op, "observation" | "status" | "block_state" | "ping")
                                && let Ok(cmd) = serde_json::from_value::<Command>(val)
                            {
                                let bot = state.bot.clone();
                                let reply_tx = reply_tx.clone();
                                tokio::spawn(async move {
                                    let reply = match bot.call(cmd).await {
                                        Ok(result) => json!({ "id": id, "result": result }),
                                        Err(err) => json!({ "id": id, "error": format!("{err:#}") }),
                                    };
                                    let _ = reply_tx.send(reply.to_string()).await;
                                });
                            }
                        }
                    }
                    Some(Ok(Message::Close(_))) | None => break,
                    _ => {}
                }
            }
        }
    }
}

/// Compact zlib-compressed binary terrain format identical to `mcbe-rs-api/src/binary.rs`
/// (`OP_TERRAIN_ZLIB = 0x04`), decoded by `@mcbe-rs/client`'s `decodeTerrainBinary`.
fn encode_terrain_binary(terrain: &Value) -> Option<Vec<u8>> {
    const OP_TERRAIN_ZLIB: u8 = 0x04;
    if terrain.is_null() {
        return None;
    }
    let origin = terrain.get("origin")?.as_array()?;
    if origin.len() != 3 {
        return None;
    }
    let ox = origin[0].as_i64()? as i32;
    let oy = origin[1].as_i64()? as i32;
    let oz = origin[2].as_i64()? as i32;

    let layers = terrain.get("layers")?.as_array()?;
    let size_y = layers.len();
    let size_z = layers.first()?.as_array()?.len();
    let size_x = layers.first()?.as_array()?.first()?.as_str()?.len();
    if size_x == 0 || size_y == 0 || size_z == 0 {
        return None;
    }

    let anchor_y = terrain.get("y").and_then(Value::as_i64).unwrap_or(0) as i32;
    let bottom = terrain.get("bottom").and_then(Value::as_i64).unwrap_or(i64::from(oy)) as i32;
    let registry_size = terrain.get("registry_size").and_then(Value::as_u64).unwrap_or(0) as u32;
    let player = terrain.get("player").and_then(Value::as_array);
    let px = player.and_then(|p| p.first()).and_then(Value::as_f64).unwrap_or(0.0) as f32;
    let py = player.and_then(|p| p.get(1)).and_then(Value::as_f64).unwrap_or(0.0) as f32;
    let pz = player.and_then(|p| p.get(2)).and_then(Value::as_f64).unwrap_or(0.0) as f32;

    let palette_obj = terrain.get("palette").and_then(Value::as_object);
    let mut id_to_idx: std::collections::HashMap<u32, u16> = std::collections::HashMap::new();
    let mut palette_entries: Vec<(u32, Vec<u8>)> = Vec::new();
    if let Some(map) = palette_obj {
        for (key, val) in map {
            if let Ok(rid) = key.parse::<u32>()
                && palette_entries.len() < 0xFFFD
            {
                let idx = palette_entries.len() as u16;
                id_to_idx.insert(rid, idx);
                let json_bytes = serde_json::to_vec(val).unwrap_or_else(|_| b"{}".to_vec());
                palette_entries.push((rid, json_bytes));
            }
        }
    }

    let total_cells = size_y * size_z * size_x;
    let mut primary = vec![0xFFFFu16; total_cells];
    let mut extras: Vec<(u32, u16)> = Vec::new();

    if let Some(cells) = terrain.get("cells").and_then(Value::as_array) {
        for (cell_idx, cell) in cells.iter().take(total_cells).enumerate() {
            let Some(arr) = cell.as_array() else {
                primary[cell_idx] = 0xFFFF;
                continue;
            };
            if arr.is_empty() {
                primary[cell_idx] = 0xFFFE;
                continue;
            }
            for (layer_idx, rid_val) in arr.iter().enumerate() {
                let Some(rid) = rid_val.as_u64().map(|v| v as u32) else {
                    continue;
                };
                let p_idx = match id_to_idx.get(&rid) {
                    Some(&idx) => idx,
                    None if palette_entries.len() < 0xFFFD => {
                        let idx = palette_entries.len() as u16;
                        id_to_idx.insert(rid, idx);
                        palette_entries.push((rid, b"{}".to_vec()));
                        idx
                    }
                    None => continue,
                };
                if layer_idx == 0 {
                    primary[cell_idx] = p_idx;
                } else {
                    extras.push((cell_idx as u32, p_idx));
                }
            }
        }
    }

    let layers_bytes = serde_json::to_vec(layers).unwrap_or_else(|_| b"[]".to_vec());

    let mut raw = Vec::with_capacity(64 + total_cells * 2 + extras.len() * 6 + layers_bytes.len());
    raw.extend_from_slice(&anchor_y.to_le_bytes());
    raw.extend_from_slice(&bottom.to_le_bytes());
    raw.extend_from_slice(&px.to_le_bytes());
    raw.extend_from_slice(&py.to_le_bytes());
    raw.extend_from_slice(&pz.to_le_bytes());
    raw.extend_from_slice(&registry_size.to_le_bytes());
    raw.extend_from_slice(&(palette_entries.len() as u16).to_le_bytes());
    for (rid, json_bytes) in &palette_entries {
        raw.extend_from_slice(&rid.to_le_bytes());
        let len = json_bytes.len().min(u16::MAX as usize) as u16;
        raw.extend_from_slice(&len.to_le_bytes());
        raw.extend_from_slice(&json_bytes[..usize::from(len)]);
    }
    for &idx in &primary {
        raw.extend_from_slice(&idx.to_le_bytes());
    }
    raw.extend_from_slice(&(extras.len() as u32).to_le_bytes());
    for (cell_idx, p_idx) in extras {
        raw.extend_from_slice(&cell_idx.to_le_bytes());
        raw.extend_from_slice(&p_idx.to_le_bytes());
    }
    raw.extend_from_slice(&(layers_bytes.len() as u32).to_le_bytes());
    raw.extend_from_slice(&layers_bytes);

    let mut encoder = ZlibEncoder::new(Vec::with_capacity(20 + raw.len() / 8), Compression::fast());
    encoder.write_all(&raw).ok()?;
    let compressed = encoder.finish().ok()?;

    let mut out = Vec::with_capacity(20 + compressed.len());
    out.push(OP_TERRAIN_ZLIB);
    out.push(1);
    out.extend_from_slice(&ox.to_le_bytes());
    out.extend_from_slice(&oy.to_le_bytes());
    out.extend_from_slice(&oz.to_le_bytes());
    out.extend_from_slice(&(size_x as u16).to_le_bytes());
    out.extend_from_slice(&(size_y as u16).to_le_bytes());
    out.extend_from_slice(&(size_z as u16).to_le_bytes());
    out.extend_from_slice(&compressed);
    Some(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn stream_config_sanitizes_bounds_and_deduplicates_auto_modes() {
        let cfg = StreamConfig {
            mode: CameraMode::Auto,
            auto_modes: vec![
                CameraPreset::Orbit,
                CameraPreset::Orbit,
                CameraPreset::FirstPerson,
            ],
            auto_interval_secs: 1,
            orbit_speed: 99.0,
            orbit_distance: 0.1,
            orbit_height: -50.0,
            fov: 200.0,
            render_distance: 99,
            ..StreamConfig::default()
        }
        .sanitized();
        assert_eq!(cfg.auto_modes, vec![CameraPreset::Orbit, CameraPreset::FirstPerson]);
        assert_eq!(cfg.auto_interval_secs, 3);
        assert_eq!(cfg.orbit_speed, 2.0);
        assert_eq!(cfg.orbit_distance, 2.0);
        assert_eq!(cfg.orbit_height, -5.0);
        assert_eq!(cfg.fov, 110.0);
        assert_eq!(cfg.render_distance, 8);
    }

    #[test]
    fn empty_auto_modes_falls_back_to_third_back() {
        let cfg = StreamConfig {
            auto_modes: vec![],
            ..StreamConfig::default()
        }
        .sanitized();
        assert_eq!(cfg.auto_modes, vec![CameraPreset::ThirdBack]);
    }
}
