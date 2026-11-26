//! Local HTTP commands and WebSocket request/reply + event push transport.

use super::{Command, Controller, Failure};
use axum::{
    Extension, Json, Router,
    extract::{
        DefaultBodyLimit, Request, State, WebSocketUpgrade,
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
    let api_routes = Router::new()
        .route("/command", post(command))
        .route("/status", get(status))
        .route("/api-info", get(api_info))
        .route("/terrain", get(terrain))
        .route("/block-states/{id}", get(block_state))
        .route("/ws", get(upgrade))
        .layer(DefaultBodyLimit::max(REQUEST_LIMIT))
        .layer(middleware::from_fn_with_state(
            format!("Bearer {token}"),
            authorize,
        ))
        .with_state(controller);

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

fn attach_static_assets(router: Router, token: String) -> Router {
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
                    ], json!({"token": token}).to_string()).into_response()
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
    State(expected): State<String>,
    headers: HeaderMap,
    mut req: Request,
    next: Next,
) -> Response {
    let bearer_ok = headers.get(AUTHORIZATION).map(|h| h.as_bytes()) == Some(expected.as_bytes());
    let token = expected.strip_prefix("Bearer ").unwrap_or_default();
    let ws_auth = if req.uri().path() == "/ws" { websocket_token(&headers, token) } else { None };
    if !bearer_ok && ws_auth.is_none() {
        return StatusCode::UNAUTHORIZED.into_response();
    }
    if let Some(protocol) = ws_auth {
        req.extensions_mut().insert(WsAuthProtocol(protocol.to_owned()));
    }
    next.run(req).await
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

async fn status(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Status)).await
}

async fn api_info(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::ApiInfo)).await
}

async fn terrain(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Terrain)).await
}

async fn upgrade(
    ws: WebSocketUpgrade,
    State(bot): State<Controller>,
    headers: HeaderMap,
    auth: Option<Extension<WsAuthProtocol>>,
) -> Response {
    let selected = if protocols(&headers).any(|p| p == WS_PROTOCOL) {
        Some(WS_PROTOCOL.to_owned())
    } else {
        auth.map(|Extension(auth)| auth.0)
    };
    ws.protocols(selected)
        .max_message_size(REQUEST_LIMIT)
        .on_upgrade(move |socket| socket_loop(socket, bot))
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
        tokio::time::timeout(Duration::from_secs(5), socket.send(Message::Text(payload.to_string().into()))).await,
        Ok(Ok(()))
    )
}

async fn socket_loop(mut socket: WebSocket, bot: Controller) {
    let mut events = bot.subscribe();
    loop {
        tokio::select! {
            msg = socket.recv() => {
                let Some(Ok(msg)) = msg else { break };
                let response = match msg {
                    Message::Text(text) => match parse_ws_command(&text) {
                        Ok((id, cmd)) => {
                            let mut response = command(State(bot.clone()), Json(cmd)).await.1.0;
                            if let Some(id) = id { response["id"] = id; }
                            response
                        }
                        Err(error) => error,
                    },
                    Message::Binary(_) => ws_error("invalid_request", "expected a JSON text frame", None),
                    Message::Close(_) => break,
                    _ => continue,
                };
                if !send_ws(&mut socket, response).await { break; }
            }
            ev = events.recv() => {
                let payload = match ev {
                    Ok(event) => json!({"event": event}),
                    Err(RecvError::Lagged(skipped)) =>
                        json!({"event": {"type": "events_lagged", "skipped": skipped}}),
                    Err(RecvError::Closed) => break,
                };
                if !send_ws(&mut socket, payload).await { break; }
            }
        }
    }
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
    fn websocket_subprotocol_requires_the_actual_token() {
        let mut headers = HeaderMap::new();
        headers.insert(axum::http::header::SEC_WEBSOCKET_PROTOCOL,
            "other, mcbe-rs-v1, mcbe-rs-auth.616263".parse().unwrap());
        assert_eq!(websocket_token(&headers, "abc"), Some("mcbe-rs-auth.616263"));
        assert_eq!(websocket_token(&headers, "abd"), None);
    }
}
