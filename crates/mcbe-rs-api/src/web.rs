//! Local HTTP commands and WebSocket request/reply + event push transport.

use super::{Command, Controller, Failure};
use axum::{
    Extension, Json, Router,
    extract::{
        DefaultBodyLimit, Query, Request, State, WebSocketUpgrade,
        ws::{Message, WebSocket},
    },
    http::{HeaderMap, StatusCode, header::AUTHORIZATION},
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use serde_json::{Value, json};
use std::time::Duration;
use tokio::sync::broadcast::error::RecvError;
use tower_http::services::ServeDir;

const REQUEST_LIMIT: usize = 8192;
const WS_PROTOCOL: &str = "mcbe-rs-v1";

#[derive(Clone)]
struct WsAuthProtocol(String);

pub fn router(controller: Controller, token: String) -> Router {
    router_with_auth(controller, Some(token))
}

/// Build the HTTP, WebSocket, MCP (`/mcp`), and embedded WebUI router.
/// Pass `token = None` only when `--no-auth` bypass mode is explicitly enabled on loopback.
pub fn router_with_auth(controller: Controller, token: Option<String>) -> Router {
    let mcp_state = crate::mcp::McpHttpState::new(controller.clone());
    let mcp_routes = Router::new()
        .route(
            "/mcp",
            post(crate::mcp::http_post)
                .get(crate::mcp::http_get)
                .delete(crate::mcp::http_delete)
                .options(crate::mcp::http_options),
        )
        .layer(DefaultBodyLimit::max(65536))
        .with_state(mcp_state);

    let skin_routes = Router::new()
        .route("/skin", get(get_skin).post(set_skin).delete(reset_skin))
        .layer(DefaultBodyLimit::max(512 * 1024))
        .with_state(controller.clone());

    let ms_auth_routes = Router::new()
        .route("/auth/microsoft/status", get(ms_auth_status))
        .route("/auth/microsoft/start", post(ms_auth_start))
        .route("/auth/microsoft/cancel", post(ms_auth_cancel))
        .route("/auth/microsoft", axum::routing::delete(ms_auth_sign_out))
        .with_state(mcbe_rs_runtime::MicrosoftAuthManager::new());

    let expected_header = token.as_deref().map(|t| format!("Bearer {t}"));
    let api_routes = Router::new()
        .route("/command", post(command))
        .route("/status", get(status))
        .route("/observation", get(observation))
        .route("/api-info", get(api_info))
        .route("/terrain", get(terrain))
        .route("/terrain.bin", get(terrain_binary))
        .route("/block-states/{id}", get(block_state))
        .route("/entity-hitboxes/{kind}", get(entity_hitbox))
        .route("/packs", get(packs_summary))
        .route("/packs/load", post(packs_load))
        .route("/level/block", post(level_block))
        .route("/friends/worlds", get(friend_worlds))
        .route("/ws", get(upgrade))
        .layer(DefaultBodyLimit::max(REQUEST_LIMIT))
        .with_state(controller)
        .merge(skin_routes)
        .merge(ms_auth_routes)
        .merge(mcp_routes)
        .layer(middleware::from_fn_with_state(
            expected_header,
            authorize,
        ));

    attach_static_assets(api_routes, token)
}

// Embedded WebUI assets (apps/mcbe-rs-webui/dist) compiled into the binary.
// In debug builds rust-embed reads from the filesystem for hot-reload;
// in release builds the files are baked into the executable.
#[derive(rust_embed::Embed)]
#[folder = "../../apps/mcbe-rs-webui/dist"]
struct WebUiAssets;

fn mime_for(path: &str) -> &'static str {
    match path.rsplit('.').next().unwrap_or("") {
        "html" => "text/html; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "js" | "mjs" => "application/javascript; charset=utf-8",
        "json" => "application/json",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "svg" => "image/svg+xml",
        "ogg" => "audio/ogg",
        "wav" => "audio/wav",
        "mp3" => "audio/mpeg",
        "ico" => "image/x-icon",
        "woff2" => "font/woff2",
        "woff" => "font/woff",
        "ttf" => "font/ttf",
        "wasm" => "application/wasm",
        _ => "application/octet-stream",
    }
}

async fn serve_embedded(uri: axum::http::Uri) -> Response {
    let path = uri.path().trim_start_matches('/');
    let path = if path.is_empty() { "index.html" } else { path };

    if let Some(file) = WebUiAssets::get(path) {
        let cache = if path.starts_with("assets/") {
            "public, max-age=31536000, immutable"
        } else {
            "no-cache"
        };
        ([
            (axum::http::header::CONTENT_TYPE, mime_for(path)),
            (axum::http::header::CACHE_CONTROL, cache),
        ], file.data.into_owned()).into_response()
    } else if let Some(index) = WebUiAssets::get("index.html") {
        ([
            (axum::http::header::CONTENT_TYPE, "text/html; charset=utf-8"),
            (axum::http::header::CACHE_CONTROL, "no-cache"),
        ], index.data.into_owned()).into_response()
    } else {
        StatusCode::NOT_FOUND.into_response()
    }
}

fn attach_static_assets(router: Router, token: Option<String>) -> Router {
    let disable_session_token = std::env::var("MCBE_API_DISABLE_SESSION_TOKEN")
        .is_ok_and(|value| value == "1" || value.eq_ignore_ascii_case("true"));
    let trusted_web_origins = std::env::var("MCBE_WEBUI_ORIGIN").unwrap_or_default();
    let textures = std::env::var_os("MCBE_TEXTURE_DIR")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| {
            std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
                .join("../../.local/default-textures/textures/blocks")
        });
    fn collect_png_stems(root: &std::path::Path, dir: &std::path::Path, out: &mut Vec<String>) {
        let Ok(entries) = std::fs::read_dir(dir) else { return };
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_dir() {
                collect_png_stems(root, &path, out);
            } else if path.extension().is_some_and(|ext| ext == "png") {
                if let Ok(relative) = path.strip_prefix(root) {
                    let stem = relative.with_extension("").to_string_lossy().replace('\\', "/");
                    out.push(stem);
                }
            }
        }
    }
    let mut names = Vec::new();
    collect_png_stems(&textures, &textures, &mut names);
    names.sort();

    let gui_textures = std::env::var_os("MCBE_GUI_TEXTURE_DIR")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| {
            std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
                .join("../../.local/default-textures/textures/gui/newgui")
        });

    let router = router
        // Browsers cannot add Authorization headers to a WebSocket handshake.
        // This same-origin endpoint lets the bundled UI obtain its local API token.
        .route(
            "/session-token",
            get(move |headers: HeaderMap| {
                let token = token.clone();
                let trusted_web_origins = trusted_web_origins.clone();
                async move {
                    let host = headers.get(axum::http::header::HOST).and_then(|v| v.to_str().ok());
                    let origin = headers.get(axum::http::header::ORIGIN).and_then(|v| v.to_str().ok());
                    let browser_same_origin = headers
                        .get("sec-fetch-site")
                        .and_then(|value| value.to_str().ok())
                        == Some("same-origin");
                    let explicitly_trusted = origin.is_some_and(|origin| {
                        trusted_web_origins
                            .split(',')
                            .map(str::trim)
                            .any(|allowed| !allowed.is_empty() && allowed == origin)
                    });
                    let forwarded_host = headers
                        .get("x-forwarded-host")
                        .and_then(|value| value.to_str().ok())
                        .and_then(|value| value.split(',').next_back())
                        .map(str::trim);
                    let forwarded_proto = headers
                        .get("x-forwarded-proto")
                        .and_then(|value| value.to_str().ok())
                        .and_then(|value| value.split(',').next_back())
                        .map(str::trim);
                    let proxy_same_origin = forwarded_host.is_some_and(|host| {
                        let proto = forwarded_proto.unwrap_or_else(|| {
                            if origin.is_some_and(|origin| origin.starts_with("https://")) {
                                "https"
                            } else {
                                "http"
                            }
                        });
                        (proto == "http" || proto == "https")
                            && origin == Some(format!("{proto}://{host}").as_str())
                    });
                    let host_same_origin = host.is_some_and(|host| {
                        origin == Some(format!("http://{host}").as_str())
                            || origin == Some(format!("https://{host}").as_str())
                    });
                    if disable_session_token || (!browser_same_origin
                        && !explicitly_trusted
                        && !proxy_same_origin
                        && !host_same_origin)
                    {
                        return (
                            StatusCode::FORBIDDEN,
                            [(axum::http::header::CACHE_CONTROL, "no-store")],
                        )
                            .into_response();
                    }
                    ([
                        (axum::http::header::CACHE_CONTROL, "no-store"),
                        (axum::http::header::CONTENT_TYPE, "application/json"),
                    ], json!({"token": token.as_deref().unwrap_or("no-auth")}).to_string()).into_response()
                }
            }),
        )
        .route(
            "/block-textures.json",
            get(move || {
                let names = names.clone();
                async move { Json(names) }
            }),
        )
        .nest_service("/block-textures", ServeDir::new(textures))
        .nest_service("/gui-textures", ServeDir::new(gui_textures));

    // MCBE_WEBUI_DIST overrides the embedded assets (useful for development).
    if let Some(dir) = std::env::var_os("MCBE_WEBUI_DIST").map(std::path::PathBuf::from) {
        if dir.join("index.html").is_file() {
            return router.fallback_service(ServeDir::new(dir));
        }
    }

    router.fallback(serve_embedded)
}

async fn block_state(
    axum::extract::Path(id): axum::extract::Path<u32>,
) -> (StatusCode, Json<Value>) {
    match mcbe_rs_runtime::block_state_json(id) {
        Ok(val) => (StatusCode::OK, Json(val)),
        Err(err) => (StatusCode::NOT_FOUND, Json(err)),
    }
}

async fn entity_hitbox(
    axum::extract::Path(kind): axum::extract::Path<String>,
) -> (StatusCode, Json<Value>) {
    match mcbe_rs_runtime::entity_hitbox_json(&kind) {
        Ok(val) => (StatusCode::OK, Json(val)),
        Err(err) => (StatusCode::NOT_FOUND, Json(err)),
    }
}

async fn packs_summary() -> (StatusCode, Json<Value>) {
    (StatusCode::OK, Json(mcbe_rs_runtime::packs_summary_json()))
}

async fn friend_worlds(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(
        bot,
        Json(Command::ListFriendWorlds {
            include_lan: Some(true),
            lan_timeout_ms: None,
        }),
    )
    .await
}

#[derive(serde::Deserialize)]
struct LoadPacksRequest {
    paths: Vec<String>,
}

async fn packs_load(
    bot: State<Controller>,
    Json(req): Json<LoadPacksRequest>,
) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::LoadPacks { paths: req.paths })).await
}

#[derive(serde::Deserialize)]
struct LevelBlockRequest {
    world_dir: String,
    position: [i32; 3],
    #[serde(default)]
    dimension: Option<String>,
}

async fn level_block(
    bot: State<Controller>,
    Json(req): Json<LevelBlockRequest>,
) -> (StatusCode, Json<Value>) {
    command(
        bot,
        Json(Command::LevelBlock {
            world_dir: req.world_dir,
            position: req.position,
            dimension: req.dimension,
        }),
    )
    .await
}

fn protocols(headers: &HeaderMap) -> impl Iterator<Item = &str> {
    headers
        .get_all(axum::http::header::SEC_WEBSOCKET_PROTOCOL)
        .iter()
        .filter_map(|value| value.to_str().ok())
        .flat_map(|value| value.split(',').map(str::trim))
}

fn websocket_token<'a>(headers: &'a HeaderMap, token: &str) -> Option<&'a str> {
    protocols(headers).find(|part| {
        let Some(hex) = part.strip_prefix("mcbe-rs-auth.") else { return false };
        !token.is_empty()
            && hex.len() == token.len() * 2
            && hex.bytes().all(|byte| byte.is_ascii_hexdigit())
            && hex.as_bytes().chunks_exact(2).zip(token.as_bytes()).all(|(pair, expected)| {
                std::str::from_utf8(pair).ok()
                    .and_then(|s| u8::from_str_radix(s, 16).ok()) == Some(*expected)
            })
    })
}

async fn authorize(
    State(expected): State<Option<String>>,
    headers: HeaderMap,
    mut req: Request,
    next: Next,
) -> Response {
    let is_mcp_path = req.uri().path() == "/mcp";
    let is_mcp_preflight = is_mcp_path && req.method() == axum::http::Method::OPTIONS;
    let origin_header = headers
        .get(axum::http::header::ORIGIN)
        .and_then(|v| v.to_str().ok())
        .map(str::to_owned);
    if let Some(expected) = expected.as_deref() {
        let bearer_ok = headers.get(AUTHORIZATION).map(|h| h.as_bytes()) == Some(expected.as_bytes());
        let token = expected.strip_prefix("Bearer ").unwrap_or_default();
        let ws_auth = if req.uri().path() == "/ws" { websocket_token(&headers, token) } else { None };
        if !is_mcp_preflight && !bearer_ok && ws_auth.is_none() {
            return StatusCode::UNAUTHORIZED.into_response();
        }
        if let Some(protocol) = ws_auth {
            req.extensions_mut().insert(WsAuthProtocol(protocol.to_owned()));
        }
    }
    let mut res = next.run(req).await;
    if is_mcp_path
        && let Some(origin) = origin_header
    {
        let allowed_extra = std::env::var("MCBE_WEBUI_ORIGIN").unwrap_or_default();
        if is_trusted_cors_origin(&origin, &allowed_extra)
            && let Ok(val) = axum::http::HeaderValue::from_str(&origin)
        {
            let h = res.headers_mut();
            h.insert(axum::http::header::ACCESS_CONTROL_ALLOW_ORIGIN, val);
            h.insert(axum::http::header::VARY, axum::http::HeaderValue::from_static("Origin"));
            h.insert(
                axum::http::header::ACCESS_CONTROL_ALLOW_METHODS,
                axum::http::HeaderValue::from_static("GET, POST, DELETE, OPTIONS"),
            );
            h.insert(
                axum::http::header::ACCESS_CONTROL_ALLOW_HEADERS,
                axum::http::HeaderValue::from_static(
                    "Authorization, Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-Id",
                ),
            );
            h.insert(
                axum::http::header::ACCESS_CONTROL_EXPOSE_HEADERS,
                axum::http::HeaderValue::from_static("Mcp-Session-Id"),
            );
        }
    }
    res
}

fn is_trusted_cors_origin(origin: &str, extra_allowed: &str) -> bool {
    if origin.is_empty() {
        return false;
    }
    if extra_allowed
        .split(',')
        .map(str::trim)
        .any(|allowed| !allowed.is_empty() && allowed == origin)
    {
        return true;
    }
    let rest = origin
        .strip_prefix("http://")
        .or_else(|| origin.strip_prefix("https://"))
        .unwrap_or("");
    let host = if rest.starts_with('[') {
        rest.split(']').next().map(|s| format!("{s}]")).unwrap_or_default()
    } else {
        rest.split(':').next().unwrap_or("").to_owned()
    };
    matches!(host.as_str(), "localhost" | "127.0.0.1" | "[::1]")
}

async fn command(
    State(bot): State<Controller>,
    Json(cmd): Json<Command>,
) -> (StatusCode, Json<Value>) {
    match bot.call(cmd).await {
        Ok(value) => (StatusCode::OK, Json(json!({"result":value}))),
        Err(error) => {
            let (status, code) = match error.downcast_ref::<Failure>() {
                Some(Failure::Input) => (StatusCode::UNPROCESSABLE_ENTITY, "invalid_input"),
                Some(Failure::NotFound) => (StatusCode::NOT_FOUND, "not_found"),
                Some(Failure::Login) => (StatusCode::BAD_GATEWAY, "login_failed"),
                Some(Failure::Unavailable) => (StatusCode::SERVICE_UNAVAILABLE, "unavailable"),
                None => (StatusCode::CONFLICT, "session_error"),
            };
            (status, Json(json!({"error":format!("{error:#}"), "code":code})))
        }
    }
}

async fn get_skin() -> Response {
    let path = mcbe_rs_core::skin::custom_skin_file_path()
        .display()
        .to_string();
    match mcbe_rs_core::skin::load_custom_skin() {
        Some(skin) => Json(json!({
            "result": {
                "custom": true,
                "path": path,
                "width": skin.width,
                "height": skin.height,
                "slim_arms": skin.slim_arms,
                "png_data_url": skin.png_data_url,
            }
        }))
        .into_response(),
        None => Json(json!({
            "result": {
                "custom": false,
                "path": path,
                "width": 64,
                "height": 64,
                "slim_arms": false,
                "png_data_url": Value::Null,
            }
        }))
        .into_response(),
    }
}

#[derive(serde::Deserialize)]
struct SetSkinRequest {
    width: u32,
    height: u32,
    #[serde(default)]
    slim_arms: bool,
    rgba_base64: String,
    #[serde(default)]
    png_data_url: Option<String>,
    #[serde(default = "default_true")]
    reconnect_if_connected: bool,
}

fn default_true() -> bool {
    true
}

async fn set_skin(State(bot): State<Controller>, Json(body): Json<SetSkinRequest>) -> Response {
    let skin = mcbe_rs_core::skin::StoredSkin {
        width: body.width,
        height: body.height,
        slim_arms: body.slim_arms,
        rgba_base64: body.rgba_base64,
        png_data_url: body.png_data_url,
    };
    if let Err(err) = mcbe_rs_core::skin::save_custom_skin(&skin) {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({"error": err.to_string()})),
        )
            .into_response();
    }
    let mut reconnected = false;
    if body.reconnect_if_connected
        && let Ok(obs) = bot.call(Command::Observation).await
        && obs.get("connected").and_then(|v| v.as_bool()) == Some(true)
    {
        reconnected = bot.call(Command::Reconnect).await.is_ok();
    }
    Json(json!({
        "result": {
            "custom": true,
            "saved": true,
            "reconnected": reconnected,
            "width": skin.width,
            "height": skin.height,
            "slim_arms": skin.slim_arms,
            "png_data_url": skin.png_data_url,
        }
    }))
    .into_response()
}

async fn reset_skin(State(bot): State<Controller>) -> Response {
    let cleared = match mcbe_rs_core::skin::clear_custom_skin() {
        Ok(c) => c,
        Err(err) => {
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({"error": err.to_string()})),
            )
                .into_response();
        }
    };
    let mut reconnected = false;
    if let Ok(obs) = bot.call(Command::Observation).await
        && obs.get("connected").and_then(|v| v.as_bool()) == Some(true)
    {
        reconnected = bot.call(Command::Reconnect).await.is_ok();
    }
    Json(json!({
        "result": {
            "custom": false,
            "cleared": cleared,
            "reconnected": reconnected,
        }
    }))
    .into_response()
}

async fn ms_auth_status(State(mgr): State<mcbe_rs_runtime::MicrosoftAuthManager>) -> Response {
    Json(json!({ "result": mgr.status().await })).into_response()
}

async fn ms_auth_start(State(mgr): State<mcbe_rs_runtime::MicrosoftAuthManager>) -> Response {
    match mgr.start_sign_in().await {
        Ok(res) => Json(json!({ "result": res })).into_response(),
        Err(err) => (
            StatusCode::BAD_GATEWAY,
            Json(json!({ "code": "auth_failed", "error": format!("{err:#}") })),
        )
            .into_response(),
    }
}

async fn ms_auth_cancel(State(mgr): State<mcbe_rs_runtime::MicrosoftAuthManager>) -> Response {
    Json(json!({ "result": mgr.cancel_sign_in().await })).into_response()
}

async fn ms_auth_sign_out(State(mgr): State<mcbe_rs_runtime::MicrosoftAuthManager>) -> Response {
    match mgr.sign_out().await {
        Ok(res) => Json(json!({ "result": res })).into_response(),
        Err(err) => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(json!({ "code": "clear_failed", "error": format!("{err:#}") })),
        )
            .into_response(),
    }
}

async fn status(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Status)).await
}

async fn observation(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Observation)).await
}

async fn api_info(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::ApiInfo)).await
}

async fn terrain(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Terrain)).await
}

#[derive(serde::Deserialize, Default)]
struct TerrainBinaryQuery {
    radius: Option<i32>,
}

async fn terrain_binary(
    State(bot): State<Controller>,
    Query(query): Query<TerrainBinaryQuery>,
) -> Response {
    match bot.terrain_snapshot(query.radius).await {
        Ok(Some(terrain)) => match crate::binary::encode_terrain_binary(&terrain) {
            Some(bytes) => (
                StatusCode::OK,
                [
                    (axum::http::header::CONTENT_TYPE, "application/octet-stream"),
                    (axum::http::header::CACHE_CONTROL, "no-store"),
                ],
                bytes,
            )
                .into_response(),
            None => StatusCode::NO_CONTENT.into_response(),
        },
        Ok(None) => StatusCode::NO_CONTENT.into_response(),
        Err(error) => {
            let status = match error.downcast_ref::<Failure>() {
                Some(Failure::Unavailable) => StatusCode::SERVICE_UNAVAILABLE,
                _ => StatusCode::CONFLICT,
            };
            status.into_response()
        }
    }
}

async fn upgrade(
    ws: WebSocketUpgrade,
    State(bot): State<Controller>,
    uri: axum::http::Uri,
    headers: HeaderMap,
    auth: Option<Extension<WsAuthProtocol>>,
) -> Response {
    let binary_mode = uri
        .query()
        .is_some_and(|q| q.split('&').any(|part| part == "binary=1"));
    let selected = if protocols(&headers).any(|p| p == WS_PROTOCOL) {
        Some(WS_PROTOCOL.to_owned())
    } else {
        auth.map(|Extension(auth)| auth.0)
    };
    ws.protocols(selected)
        .max_message_size(REQUEST_LIMIT)
        .on_upgrade(move |socket| socket_loop(socket, bot, binary_mode))
}

fn ws_error(code: &str, error: impl std::fmt::Display, id: Option<Value>) -> Value {
    let mut response = json!({"code":code,"error":error.to_string()});
    if let Some(id) = id { response["id"] = id; }
    response
}

fn parse_ws_command(text: &str) -> Result<(Option<Value>, Command), Value> {
    let mut fields: serde_json::Map<String, Value> = serde_json::from_str(text)
        .map_err(|_| ws_error("invalid_request", "expected a JSON command object", None))?;
    let id = fields.remove("id");
    if id.as_ref().is_some_and(|id| {
        !(id.is_i64() || id.is_u64() || id.as_str().is_some_and(|s| !s.is_empty() && s.len() <= 128))
    }) {
        return Err(ws_error("invalid_request", "id must be an integer or a nonempty string (up to 128 bytes)", None));
    }
    match serde_json::from_value::<Command>(Value::Object(fields)) {
        Ok(cmd) => Ok((id, cmd)),
        Err(error) => Err(ws_error("invalid_command", error, id)),
    }
}

async fn send_ws(socket: &mut WebSocket, payload: Value) -> bool {
    matches!(
        tokio::time::timeout(Duration::from_secs(12), socket.send(Message::Text(payload.to_string().into()))).await,
        Ok(Ok(()))
    )
}

async fn send_ws_binary(socket: &mut WebSocket, bytes: Vec<u8>) -> bool {
    matches!(
        tokio::time::timeout(Duration::from_secs(12), socket.send(Message::Binary(bytes.into()))).await,
        Ok(Ok(()))
    )
}

fn is_coalescable_input(cmd: &Command) -> bool {
    matches!(cmd, Command::Drive { .. } | Command::DriveFlight { .. })
}

async fn socket_loop(mut socket: WebSocket, bot: Controller, binary_mode: bool) {
    let mut events = bot.subscribe();
    let (cmd_tx, mut cmd_rx) = tokio::sync::mpsc::channel::<(Option<Value>, Command, bool)>(128);
    let (reply_tx, mut reply_rx) = tokio::sync::mpsc::channel::<Value>(64);
    let worker = tokio::spawn(async move {
        let mut pending_next: Option<(Option<Value>, Command, bool)> = None;
        loop {
            let Some((mut id, mut cmd, mut silent)) = (match pending_next.take() {
                Some(item) => Some(item),
                None => cmd_rx.recv().await,
            }) else {
                break;
            };
            // Under lag, coalesce queued high-frequency Drive/DriveFlight frames (both binary
            // and JSON flight commands) so stale movement inputs never pile up.
            if is_coalescable_input(&cmd) {
                while let Ok(next_item) = cmd_rx.try_recv() {
                    if is_coalescable_input(&next_item.1) {
                        if !silent {
                            let mut ack = json!({"result": {"accepted": true, "coalesced": true}});
                            if let Some(old_id) = id {
                                ack["id"] = old_id;
                            }
                            if reply_tx.send(ack).await.is_err() {
                                return;
                            }
                        }
                        id = next_item.0;
                        cmd = next_item.1;
                        silent = next_item.2;
                    } else {
                        pending_next = Some(next_item);
                        break;
                    }
                }
            }
            let mut response = command(State(bot.clone()), Json(cmd)).await.1.0;
            if silent {
                continue;
            }
            if let Some(id) = id {
                response["id"] = id;
            }
            if reply_tx.send(response).await.is_err() {
                break;
            }
        }
    });
    let mut pending_events: std::collections::VecDeque<mcbe_rs_types::events::SessionEventDto> =
        std::collections::VecDeque::new();
    loop {
        if let Some(event) = pending_events.pop_front() {
            if binary_mode
                && let Some(bytes) = crate::binary::encode_event_binary(&event)
            {
                if !send_ws_binary(&mut socket, bytes).await { break; }
            } else {
                let payload = json!({"event": event});
                if !send_ws(&mut socket, payload).await { break; }
            }
            continue;
        }
        tokio::select! {
            msg = socket.recv() => {
                let Some(Ok(msg)) = msg else { break };
                match msg {
                    Message::Text(text) => match parse_ws_command(&text) {
                        Ok((id, cmd)) => {
                            if cmd_tx.try_send((id.clone(), cmd, false)).is_err() {
                                let err = ws_error("unavailable", "command queue full", id);
                                if !send_ws(&mut socket, err).await { break; }
                            }
                        }
                        Err(error) => {
                            if !send_ws(&mut socket, error).await { break; }
                        }
                    },
                    Message::Binary(bytes) => {
                        if binary_mode {
                            if let Ok(cmd) = crate::binary::decode_c2s_binary(&bytes) {
                                // Fire-and-forget for high-frequency binary input frames (e.g. 20 Hz Drive).
                                let _ = cmd_tx.try_send((None, cmd, true));
                            }
                        } else {
                            let err = ws_error("invalid_request", "expected a JSON text frame", None);
                            if !send_ws(&mut socket, err).await { break; }
                        }
                    }
                    Message::Close(_) => break,
                    _ => continue,
                }
            }
            reply = reply_rx.recv() => {
                let Some(response) = reply else { break };
                if !send_ws(&mut socket, response).await { break; }
            }
            ev = events.recv() => {
                match ev {
                    Ok(mut event) => {
                        // Coalesce bursty MotionUpdated / ActorsUpdated frames so high-speed
                        // movement never clogs the WebSocket send queue.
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
                        if binary_mode
                            && let Some(bytes) = crate::binary::encode_event_binary(&event)
                        {
                            if !send_ws_binary(&mut socket, bytes).await { break; }
                        } else {
                            let payload = json!({"event": event});
                            if !send_ws(&mut socket, payload).await { break; }
                        }
                    }
                    Err(RecvError::Lagged(skipped)) => {
                        let payload = json!({"event": {"type": "events_lagged", "skipped": skipped}});
                        if !send_ws(&mut socket, payload).await { break; }
                    }
                    Err(RecvError::Closed) => break,
                }
            }
        }
    }
    drop(cmd_tx);
    worker.abort();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn websocket_separates_request_id_from_block_hash() {
        let (id, command) = parse_ws_command(r#"{"id":"lookup-1","op":"block_state","runtime_id":123}"#).unwrap();
        assert_eq!(id, Some(json!("lookup-1")));
        assert!(matches!(command, Command::BlockState { runtime_id: 123 }));
        assert!(matches!(parse_ws_command(r#"{"op":"ping"}"#).unwrap(), (None, Command::Ping)));
    }

    #[test]
    fn websocket_errors_keep_valid_ids_and_reject_invalid_frames() {
        let error = parse_ws_command(r#"{"id":9,"op":"no_such_operation"}"#).unwrap_err();
        assert_eq!(error["id"], 9);
        assert_eq!(error["code"], "invalid_command");
        for text in ["[]", "}", r#"{"id":[],"op":"status"}"#] {
            assert_eq!(parse_ws_command(text).unwrap_err()["code"], "invalid_request");
        }
    }

    #[test]
    fn websocket_parses_ai_and_gameplay_commands() {
        assert!(matches!(
            parse_ws_command(r#"{"id":"obs","op":"observation"}"#).unwrap().1,
            Command::Observation
        ));
        assert!(matches!(
            parse_ws_command(r#"{"op":"look_at","target":[1.0,64.0,2.0]}"#).unwrap().1,
            Command::LookAt { .. }
        ));
        assert!(matches!(
            parse_ws_command(r#"{"op":"raycast","max_distance":6.0}"#).unwrap().1,
            Command::Raycast { max_distance: Some(_) }
        ));
        assert!(matches!(
            parse_ws_command(r#"{"op":"drive","x":0,"z":1,"pitch":0,"yaw":0,"sprint":true}"#).unwrap().1,
            Command::Drive { sprint: true, sneak: false, .. }
        ));
        for raw in [
            r#"{"op":"get_inventory"}"#,
            r#"{"op":"equip_armor","slot":0,"armor_slot":"head"}"#,
            r#"{"op":"craft","item":"oak_planks","count":1}"#,
            r#"{"op":"drop_item","slot":0,"count":1}"#,
            r#"{"op":"pickup_items","radius":6.0}"#,
            r#"{"op":"get_entity_attributes"}"#,
            r#"{"op":"get_entity_equipment"}"#,
            r#"{"op":"get_world_time"}"#,
            r#"{"op":"get_dimension"}"#,
            r#"{"op":"get_block_entities","radius":16}"#,
            r#"{"op":"get_nearby_entities","radius":32}"#,
            r#"{"op":"get_effects"}"#,
            r#"{"op":"resync_inventory","wait":true,"timeout_ms":1500}"#,
            r#"{"op":"equip_item","item":"diamond_sword","target":"main_hand"}"#,
            r#"{"op":"track_entity","runtime_id":"1234","aim":true}"#,
            r#"{"op":"track_entity","clear":true}"#,
            r#"{"op":"consume_item","item":"cooked_beef","wait":true}"#,
            r#"{"op":"get_world_state"}"#,
            r#"{"op":"find_end_crystals","radius":128}"#,
            r#"{"op":"track_ender_dragon","aim":true,"projectile_speed":3.0,"projectile_gravity":0.05}"#,
            r#"{"op":"check_dragon_defeated"}"#,
        ] {
            assert!(parse_ws_command(raw).is_ok(), "failed to parse {raw}");
        }
    }

    #[test]
    fn websocket_subprotocol_requires_the_actual_token() {
        let mut headers = HeaderMap::new();
        headers.insert(axum::http::header::SEC_WEBSOCKET_PROTOCOL,
            "other, mcbe-rs-v1, mcbe-rs-auth.616263".parse().unwrap());
        assert_eq!(websocket_token(&headers, "abc"), Some("mcbe-rs-auth.616263"));
        assert_eq!(websocket_token(&headers, "abd"), None);
    }

    #[tokio::test]
    async fn api_serves_embedded_webui_and_ai_endpoints_with_auth() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let controller = Controller::start("127.0.0.1:19132".parse().unwrap(), crate::Login::Offline("Test".into()));
        let app = router(controller, "secret-token".into());
        let server = tokio::spawn(async move {
            axum::serve(listener, app).await.unwrap();
        });

        let client = reqwest::Client::builder().no_proxy().build().unwrap();
        let base = format!("http://{addr}");

        // Unauthenticated API calls are rejected
        assert_eq!(client.get(format!("{base}/observation")).send().await.unwrap().status(), StatusCode::UNAUTHORIZED);

        // Embedded WebUI index is served
        let index = client.get(format!("{base}/")).send().await.unwrap();
        assert_eq!(index.status(), StatusCode::OK);
        assert!(index.text().await.unwrap().contains("<div id=\"root\">"));

        // Authenticated api-info & observation & ping work
        let info: Value = client
            .get(format!("{base}/api-info"))
            .bearer_auth("secret-token")
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert!(info["result"]["ai_guide"].is_object());
        assert!(info["result"]["events"].as_array().unwrap().iter().any(|e| e == "motion_updated"));

        let obs: Value = client
            .get(format!("{base}/observation"))
            .bearer_auth("secret-token")
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(obs["result"]["connected"], false);

        server.abort();
    }

    #[tokio::test]
    async fn no_auth_router_allows_requests_without_bearer_token() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let controller = Controller::start("127.0.0.1:19132".parse().unwrap(), crate::Login::Offline("NoAuth".into()));
        let app = router_with_auth(controller, None);
        let server = tokio::spawn(async move {
            axum::serve(listener, app).await.unwrap();
        });

        let client = reqwest::Client::builder().no_proxy().build().unwrap();
        let base = format!("http://{addr}");

        let obs = client.get(format!("{base}/observation")).send().await.unwrap();
        assert_eq!(obs.status(), StatusCode::OK);
        let obs_json: Value = obs.json().await.unwrap();
        assert_eq!(obs_json["result"]["connected"], false);

        let mcp = client
            .post(format!("{base}/mcp"))
            .json(&json!({"jsonrpc":"2.0","id":1,"method":"ping"}))
            .send()
            .await
            .unwrap();
        assert_eq!(mcp.status(), StatusCode::OK);
        let mcp_json: Value = mcp.json().await.unwrap();
        assert_eq!(mcp_json["result"], json!({}));

        let tok = client
            .get(format!("{base}/session-token"))
            .header("sec-fetch-site", "same-origin")
            .send()
            .await
            .unwrap();
        assert_eq!(tok.status(), StatusCode::OK);
        let tok_json: Value = tok.json().await.unwrap();
        assert_eq!(tok_json["token"], "no-auth");

        server.abort();
    }

    #[tokio::test]
    async fn official_block_entity_and_pack_endpoints_return_accurate_shapes() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let controller = Controller::start(
            "127.0.0.1:19132".parse().unwrap(),
            crate::Login::Offline("PackTester".into()),
        );
        let app = router_with_auth(controller, None);
        let server = tokio::spawn(async move {
            axum::serve(listener, app).await.unwrap();
        });

        let client = reqwest::Client::builder().no_proxy().build().unwrap();
        let base = format!("http://{addr}");

        // 1. Official BDS oak_slab block state (hash 2747170404)
        let slab: Value = client
            .get(format!("{base}/block-states/2747170404"))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(slab["result"]["name"], "minecraft:oak_slab");
        assert_eq!(slab["result"]["boxes"], json!([[0.0, 0.0, 0.0, 1.0, 0.5, 1.0]]));
        assert_eq!(slab["result"]["outline_box"], json!([0.0, 0.0, 0.0, 1.0, 0.5, 1.0]));
        assert_eq!(slab["result"]["hardness"], json!(2.0));
        assert_eq!(slab["result"]["break_seconds"], json!(3.0));
        assert_eq!(slab["result"]["source"], "vanilla");

        // 2. Official Vanilla Behavior Pack zombie hitbox
        let zombie: Value = client
            .get(format!("{base}/entity-hitboxes/minecraft:zombie"))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(zombie["result"]["width"], json!(0.6));
        assert_eq!(zombie["result"]["height"], json!(1.9));
        assert_eq!(zombie["result"]["half_width"], json!(0.3));
        assert_eq!(zombie["result"]["source"], "vanilla");

        // 3. Load a real Behavior Pack via POST /packs/load and verify custom block & entity resolution
        let dir = std::env::temp_dir().join(format!("mcbe-rs-api-pack-{}", uuid::Uuid::new_v4()));
        let bp = dir.join("bp");
        std::fs::create_dir_all(bp.join("blocks")).unwrap();
        std::fs::create_dir_all(bp.join("entities")).unwrap();
        std::fs::write(
            bp.join("manifest.json"),
            r#"{
              "format_version": 2,
              "header": {
                "name": "API Test BP",
                "description": "Test",
                "uuid": "55555555-5555-4555-8555-555555555555",
                "version": [1, 0, 0],
                "min_engine_version": [1, 26, 60]
              },
              "modules": [{
                "type": "data",
                "uuid": "66666666-6666-4666-8666-666666666666",
                "version": [1, 0, 0]
              }]
            }"#,
        )
        .unwrap();
        std::fs::write(
            bp.join("blocks/counter.json"),
            r#"{
              "format_version": "1.26.70",
              "minecraft:block": {
                "description": { "identifier": "api_test:counter" },
                "components": {
                  "minecraft:collision_box": [{ "min": [0, 0, 0], "max": [16, 12, 16] }],
                  "minecraft:selection_box": { "origin": [-8, 0, -8], "size": [16, 12, 16] },
                  "minecraft:destructible_by_mining": { "base_time_to_destroy": 1.5 }
                }
              }
            }"#,
        )
        .unwrap();
        std::fs::write(
            bp.join("entities/boss.json"),
            r#"{
              "format_version": "1.26.60",
              "minecraft:entity": {
                "description": { "identifier": "api_test:boss", "is_spawnable": true, "is_summonable": true },
                "components": { "minecraft:collision_box": { "width": 2.4, "height": 3.2 } }
              }
            }"#,
        )
        .unwrap();

        let loaded: Value = client
            .post(format!("{base}/packs/load"))
            .json(&json!({"paths": [bp.to_string_lossy()]}))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(loaded["result"]["custom_block_states"], 1);

        let custom_hash = mcbe_rs_core::registry::hash_block_state("api_test:counter", &[]);
        let custom_block: Value = client
            .get(format!("{base}/block-states/{custom_hash}"))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(custom_block["result"]["name"], "api_test:counter");
        assert_eq!(custom_block["result"]["boxes"], json!([[0.0, 0.0, 0.0, 1.0, 0.75, 1.0]]));
        assert_eq!(custom_block["result"]["outline_box"], json!([0.0, 0.0, 0.0, 1.0, 0.75, 1.0]));
        assert_eq!(custom_block["result"]["source"], "behavior_pack");

        let custom_entity: Value = client
            .get(format!("{base}/entity-hitboxes/api_test:boss"))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(custom_entity["result"]["width"], json!(2.4));
        assert_eq!(custom_entity["result"]["height"], json!(3.2));
        assert_eq!(custom_entity["result"]["half_width"], json!(1.2));
        assert_eq!(custom_entity["result"]["source"], "behavior_pack");

        mcbe_rs_core::registry::clear_pack_overlay();
        let _ = std::fs::remove_dir_all(&dir);
        server.abort();
    }
}
