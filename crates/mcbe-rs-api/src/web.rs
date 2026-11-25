//! Local HTTP commands and WebSocket request/reply + event push transport.

use super::{Command, Controller};
use axum::{
    Json, Router,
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
use tower_http::services::ServeDir;

pub fn router(controller: Controller, token: String) -> Router {
    let api_routes = Router::new()
        .route("/command", post(command))
        .route("/status", get(status))
        .route("/terrain", get(terrain))
        .route("/block-states/{id}", get(block_state))
        .route("/ws", get(upgrade))
        .layer(DefaultBodyLimit::max(8192))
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
                    if !browser_same_origin
                        && !explicitly_trusted
                        && !proxy_same_origin
                        && !host_same_origin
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

async fn authorize(
    State(expected): State<String>,
    headers: HeaderMap,
    req: Request,
    next: Next,
) -> Response {
    let bearer_ok = headers.get(AUTHORIZATION).map(|h| h.as_bytes()) == Some(expected.as_bytes());
    let token = expected.strip_prefix("Bearer ").unwrap_or_default();
    let ws_ok = headers
        .get(axum::http::header::SEC_WEBSOCKET_PROTOCOL)
        .and_then(|value| value.to_str().ok())
        .is_some_and(|value| {
            value.split(',').any(|part| {
                let Some(hex) = part.trim().strip_prefix("mcbe-rs-auth.") else {
                    return false;
                };
                hex.len() == token.len() * 2
                    && hex
                        .as_bytes()
                        .chunks_exact(2)
                        .zip(token.as_bytes())
                        .all(|(pair, expected)| {
                            matches!(
                                u8::from_str_radix(std::str::from_utf8(pair).unwrap_or(""), 16),
                                Ok(byte) if byte == *expected
                            )
                        })
            })
        });
    if !bearer_ok && !ws_ok {
        return StatusCode::UNAUTHORIZED.into_response();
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
            let status = match error.downcast_ref::<super::Failure>() {
                Some(super::Failure::Input) => StatusCode::UNPROCESSABLE_ENTITY,
                Some(super::Failure::Login) => StatusCode::BAD_GATEWAY,
                Some(super::Failure::Unavailable) => StatusCode::SERVICE_UNAVAILABLE,
                None => StatusCode::CONFLICT,
            };
            (status, Json(json!({"error":format!("{error:#}")})))
        }
    }
}

async fn status(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Status)).await
}

async fn terrain(bot: State<Controller>) -> (StatusCode, Json<Value>) {
    command(bot, Json(Command::Terrain)).await
}

async fn upgrade(
    ws: WebSocketUpgrade,
    State(bot): State<Controller>,
    headers: HeaderMap,
) -> Response {
    let protocols = headers
        .get(axum::http::header::SEC_WEBSOCKET_PROTOCOL)
        .and_then(|value| value.to_str().ok())
        .map(|value| value.split(',').map(str::trim).map(str::to_owned).collect::<Vec<_>>())
        .unwrap_or_default();
    ws.protocols(protocols)
        .max_message_size(1024 * 1024)
        .max_frame_size(1024 * 1024)
        .on_upgrade(move |socket| socket_loop(socket, bot))
}

async fn socket_loop(mut socket: WebSocket, bot: Controller) {
    let mut events = bot.subscribe();
    loop {
        tokio::select! {
            msg = socket.recv() => {
                let Some(Ok(msg)) = msg else { break };
                let response = match msg {
                    Message::Text(text) => match serde_json::from_str::<Value>(&text) {
                        Ok(mut val) => {
                            let id = val.as_object_mut().and_then(|obj| obj.remove("id"));
                            match serde_json::from_value::<Command>(val) {
                                Ok(cmd) => {
                                    let mut res = command(State(bot.clone()), Json(cmd)).await.1.0;
                                    if let Some(id) = id
                                        && let Some(obj) = res.as_object_mut()
                                    {
                                        obj.insert("id".to_string(), id);
                                    }
                                    res
                                }
                                Err(e) => {
                                    let mut err = json!({"error": format!("invalid command JSON: {e}")});
                                    if let Some(id) = id {
                                        err["id"] = id;
                                    }
                                    err
                                }
                            }
                        }
                        Err(_) => json!({"error": "invalid command JSON"}),
                    },
                    Message::Binary(_) => json!({"error": "expected a JSON text frame"}),
                    Message::Close(_) => break,
                    _ => continue,
                };
                if socket
                    .send(Message::Text(response.to_string().into()))
                    .await
                    .is_err()
                {
                    break;
                }
            }
            ev = events.recv() => {
                if let Ok(event) = ev {
                    let payload = json!({"event": event});
                    if socket
                        .send(Message::Text(payload.to_string().into()))
                        .await
                        .is_err()
                    {
                        break;
                    }
                }
            }
        }
    }
}
