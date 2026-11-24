//! WebUI server: serves the browser client and communicates with `mcbe-rs-api`
//! via persistent WebSocket (default ws://127.0.0.1:8787/ws). One bot
//! instance only — this process never starts a session itself.

use anyhow::{Context, Result, bail, ensure};
use axum::{
    Json, Router,
    extract::{
        Request, State, WebSocketUpgrade,
        ws::{Message as AxumWsMessage, WebSocket as AxumWebSocket},
    },
    http::{StatusCode, header},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use futures_util::{SinkExt, StreamExt};
use serde_json::{Value, json};
use std::collections::HashMap;
use std::net::SocketAddr;
use std::sync::Arc;
use tokio::net::TcpListener;
use tokio::sync::{mpsc, oneshot};
use tokio_tungstenite::tungstenite::{Message as TungsteniteWsMessage, client::IntoClientRequest};

mod web_client;
use web_client::html;

#[derive(Clone)]
pub struct ApiClient {
    tx: mpsc::Sender<ApiRequest>,
}

struct ApiRequest {
    command: Value,
    reply: oneshot::Sender<Result<Value>>,
}

impl ApiClient {
    pub fn new(ws_url: String, token: String) -> Self {
        let (tx, rx) = mpsc::channel(64);
        tokio::spawn(api_ws_worker(rx, ws_url, token));
        Self { tx }
    }

    pub async fn call(&self, command: Value) -> Result<Value> {
        let (reply, rx) = oneshot::channel();
        self.tx
            .send(ApiRequest { command, reply })
            .await
            .map_err(|_| anyhow::anyhow!("API client worker stopped"))?;
        rx.await
            .map_err(|_| anyhow::anyhow!("API request cancelled"))?
    }
}

fn prepare_ws_request(
    ws_url: &str,
    token: &str,
) -> Result<tokio_tungstenite::tungstenite::handshake::client::Request> {
    let mut req = ws_url
        .into_client_request()
        .context("invalid WebSocket URL")?;
    req.headers_mut().insert(
        header::AUTHORIZATION,
        format!("Bearer {token}")
            .parse()
            .context("invalid token header")?,
    );
    Ok(req)
}

fn api_ws_url(api_base: &str) -> String {
    let base = if let Some(stripped) = api_base.strip_prefix("http://") {
        format!("ws://{stripped}")
    } else if let Some(stripped) = api_base.strip_prefix("https://") {
        format!("wss://{stripped}")
    } else if !api_base.starts_with("ws://") && !api_base.starts_with("wss://") {
        format!("ws://{api_base}")
    } else {
        api_base.to_string()
    };
    let trimmed = base.trim_end_matches('/');
    if trimmed.ends_with("/ws") {
        trimmed.to_string()
    } else {
        format!("{trimmed}/ws")
    }
}

async fn api_ws_worker(mut rx: mpsc::Receiver<ApiRequest>, ws_url: String, token: String) {
    let mut next_id: u64 = 1;
    let mut pending: HashMap<u64, oneshot::Sender<Result<Value>>> = HashMap::new();

    'reconnect: loop {
        let request = match prepare_ws_request(&ws_url, &token) {
            Ok(req) => req,
            Err(e) => {
                eprintln!("Failed to prepare WebSocket request to API: {e}");
                tokio::time::sleep(tokio::time::Duration::from_secs(1)).await;
                continue 'reconnect;
            }
        };

        let (ws_stream, _) = match tokio_tungstenite::connect_async(request).await {
            Ok(conn) => {
                eprintln!("mcbe-rs-webui connected to mcbe-rs-api via WebSocket ({ws_url})");
                conn
            }
            Err(e) => {
                tokio::select! {
                    req = rx.recv() => {
                        if let Some(req) = req {
                            let _ = req.reply.send(Err(anyhow::anyhow!("API unreachable: {e}")));
                        } else {
                            break 'reconnect;
                        }
                    }
                    _ = tokio::time::sleep(tokio::time::Duration::from_millis(500)) => {}
                }
                continue 'reconnect;
            }
        };

        let (mut ws_tx, mut ws_rx) = ws_stream.split();

        loop {
            tokio::select! {
                req = rx.recv() => {
                    let Some(mut req) = req else {
                        let _ = ws_tx.send(TungsteniteWsMessage::Close(None)).await;
                        break 'reconnect;
                    };
                    let id = next_id;
                    next_id = next_id.wrapping_add(1);
                    if let Some(obj) = req.command.as_object_mut() {
                        obj.insert("id".to_string(), json!(id));
                    }
                    let payload = req.command.to_string();
                    if let Err(e) = ws_tx.send(TungsteniteWsMessage::Text(payload.into())).await {
                        let _ = req.reply.send(Err(anyhow::anyhow!("Failed to send to API: {e}")));
                        break;
                    }
                    pending.insert(id, req.reply);
                }
                msg = ws_rx.next() => {
                    match msg {
                        Some(Ok(TungsteniteWsMessage::Text(text))) => {
                            if let Ok(mut val) = serde_json::from_str::<Value>(&text) {
                                let id = val.as_object_mut().and_then(|o| o.remove("id")).and_then(|i| i.as_u64());
                                if let Some(id) = id {
                                    if let Some(sender) = pending.remove(&id) {
                                        let _ = sender.send(Ok(val));
                                    }
                                } else if pending.len() == 1 {
                                    let key = *pending.keys().next().unwrap();
                                    if let Some(sender) = pending.remove(&key) {
                                        let _ = sender.send(Ok(val));
                                    }
                                }
                            }
                        }
                        Some(Ok(TungsteniteWsMessage::Ping(data))) => {
                            let _ = ws_tx.send(TungsteniteWsMessage::Pong(data)).await;
                        }
                        Some(Ok(TungsteniteWsMessage::Close(_))) | None => {
                            eprintln!("mcbe-rs-api WebSocket connection closed, reconnecting...");
                            break;
                        }
                        Some(Err(e)) => {
                            eprintln!("mcbe-rs-api WebSocket error: {e}, reconnecting...");
                            break;
                        }
                        _ => {}
                    }
                }
            }
        }

        for (_, sender) in pending.drain() {
            let _ = sender.send(Err(anyhow::anyhow!("API connection lost")));
        }
        tokio::time::sleep(tokio::time::Duration::from_millis(500)).await;
    }
}

#[derive(Clone)]
struct AppState {
    api: ApiClient,
}

fn usage() -> &'static str {
    "Usage:\n  mcbe-rs-webui [options]\n\nOptions:\n  -h, --help            Print help information\n\nEnvironment variables:\n  MCBE_WEBUI_BIND       Address to bind the WebUI server (default: 127.0.0.1:8788, must be loopback)\n  MCBE_API_BASE         WebSocket / HTTP base URL of the mcbe-rs-api server (default: http://127.0.0.1:8787)\n  MCBE_TEXTURE_DIR      Path to block textures directory\n  MCBE_GUI_TEXTURE_DIR  Path to GUI textures directory\n  MCBE_WEBUI_DIST       Path to Next.js static export directory\n  MCBE_API_TOKEN        API authentication token (Unix can auto-detect beside account.json)"
}

#[tokio::main]
async fn main() -> Result<()> {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args
        .iter()
        .any(|arg| arg == "--help" || arg == "-h" || arg == "help")
    {
        println!("{}", usage());
        return Ok(());
    }
    if !args.is_empty() {
        bail!("{}", usage());
    }

    let api_base =
        std::env::var("MCBE_API_BASE").unwrap_or_else(|_| "http://127.0.0.1:8787".into());
    let token = mcbe_rs_core::storage::api_token()?;
    let bind: SocketAddr = std::env::var("MCBE_WEBUI_BIND")
        .unwrap_or_else(|_| "127.0.0.1:8788".into())
        .parse()?;
    ensure!(
        bind.ip().is_loopback(),
        "MCBE_WEBUI_BIND must be a loopback address"
    );

    let ws_url = api_ws_url(&api_base);
    let api = ApiClient::new(ws_url, token);
    let state = Arc::new(AppState { api });

    let app = Router::new()
        .route("/api/status", get(api_status))
        .route("/api/command", post(api_command))
        .route("/api/terrain", get(api_terrain))
        .route("/api/ws", get(ws_handler))
        .route("/ws", get(ws_handler))
        .with_state((*state).clone());
    let textures = std::env::var_os("MCBE_TEXTURE_DIR")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| {
            std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
                .join("../../.local/default-textures/textures/blocks")
        });
    let names: Vec<String> = std::fs::read_dir(&textures)
        .into_iter()
        .flatten()
        .filter_map(|e| {
            e.ok()?
                .file_name()
                .into_string()
                .ok()?
                .strip_suffix(".png")
                .map(str::to_owned)
        })
        .collect();
    let app = app
        .route(
            "/block-textures.json",
            get(move || {
                let names = names.clone();
                async move { Json(names) }
            }),
        )
        .nest_service(
            "/block-textures",
            tower_http::services::ServeDir::new(textures),
        );
    let gui_textures = std::env::var_os("MCBE_GUI_TEXTURE_DIR")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| {
            std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
                .join("../../.local/default-textures/textures/gui/newgui")
        });
    let app = app.nest_service(
        "/gui-textures",
        tower_http::services::ServeDir::new(gui_textures),
    );
    let assets = std::env::var_os("MCBE_WEBUI_DIST")
        .map(std::path::PathBuf::from)
        .unwrap_or_else(|| {
            std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../nextjs-webui/out")
        });
    let app = if assets.join("index.html").is_file() {
        app.fallback_service(tower_http::services::ServeDir::new(assets))
    } else {
        eprintln!("Next.js export not found; serving the embedded controls.");
        app.route("/", get(index))
    };

    let listener = TcpListener::bind(bind).await?;
    eprintln!("mcbe-rs-webui listening on {}", listener.local_addr()?);
    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await?;
    Ok(())
}

async fn index() -> impl IntoResponse {
    ([(header::CONTENT_TYPE, "text/html; charset=utf-8")], html())
}

async fn ws_handler(ws: WebSocketUpgrade, State(state): State<AppState>) -> Response {
    ws.max_message_size(1024 * 1024)
        .on_upgrade(move |socket| client_socket_loop(socket, state.api))
}

async fn client_socket_loop(mut socket: AxumWebSocket, api: ApiClient) {
    while let Some(Ok(msg)) = socket.recv().await {
        match msg {
            AxumWsMessage::Text(text) => {
                let Ok(val) = serde_json::from_str::<Value>(&text) else {
                    let _ = socket
                        .send(AxumWsMessage::Text(
                            json!({"error": "invalid JSON"}).to_string().into(),
                        ))
                        .await;
                    continue;
                };
                let response = match api.call(val).await {
                    Ok(res) => res,
                    Err(e) => json!({"error": format!("{e}")}),
                };
                if socket
                    .send(AxumWsMessage::Text(response.to_string().into()))
                    .await
                    .is_err()
                {
                    break;
                }
            }
            AxumWsMessage::Close(_) => break,
            _ => {}
        }
    }
}

async fn api_status(State(state): State<AppState>) -> Response {
    match state.api.call(json!({"op": "status"})).await {
        Ok(val) => (StatusCode::OK, Json(val)).into_response(),
        Err(e) => json_error(StatusCode::BAD_GATEWAY, format!("api unreachable: {e}")),
    }
}

async fn api_terrain(State(state): State<AppState>) -> Response {
    match state.api.call(json!({"op": "terrain"})).await {
        Ok(val) => (StatusCode::OK, Json(val)).into_response(),
        Err(e) => json_error(StatusCode::BAD_GATEWAY, format!("api unreachable: {e}")),
    }
}

async fn api_command(State(state): State<AppState>, request: Request) -> Response {
    let body_bytes = match axum::body::to_bytes(request.into_body(), usize::MAX).await {
        Ok(b) => b,
        Err(_) => return json_error(StatusCode::BAD_REQUEST, "bad request body".into()),
    };
    let val: Value = match serde_json::from_slice(&body_bytes) {
        Ok(v) => v,
        Err(e) => return json_error(StatusCode::BAD_REQUEST, format!("invalid JSON: {e}")),
    };
    match state.api.call(val).await {
        Ok(res) => {
            let status = if res.get("error").is_some() {
                StatusCode::CONFLICT
            } else {
                StatusCode::OK
            };
            (status, Json(res)).into_response()
        }
        Err(e) => json_error(StatusCode::BAD_GATEWAY, format!("api unreachable: {e}")),
    }
}

fn json_error(status: StatusCode, message: String) -> Response {
    (status, Json(json!({"error": message}))).into_response()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_api_ws_url_formatting() {
        assert_eq!(
            api_ws_url("http://127.0.0.1:8787"),
            "ws://127.0.0.1:8787/ws"
        );
        assert_eq!(
            api_ws_url("http://127.0.0.1:8787/"),
            "ws://127.0.0.1:8787/ws"
        );
        assert_eq!(
            api_ws_url("https://localhost:8787"),
            "wss://localhost:8787/ws"
        );
        assert_eq!(
            api_ws_url("ws://127.0.0.1:8787/ws"),
            "ws://127.0.0.1:8787/ws"
        );
        assert_eq!(api_ws_url("127.0.0.1:8787"), "ws://127.0.0.1:8787/ws");
    }

    #[tokio::test]
    async fn test_webui_to_api_websocket_communication() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let token = "test_secret_token_123".to_string();

        let bot = mcbe_rs_api::Controller::start(
            "127.0.0.1:19132".parse().unwrap(),
            mcbe_rs_api::Login::Offline("Bot".into()),
        );
        let router = mcbe_rs_api::web::router(bot, token.clone());

        tokio::spawn(async move {
            axum::serve(listener, router).await.unwrap();
        });

        let ws_url = format!("ws://{addr}/ws");
        let client = ApiClient::new(ws_url, token);

        // Test status command over WebSocket
        let status = client.call(json!({"op": "status"})).await.unwrap();
        assert_eq!(status["result"]["connected"], false);

        // Test invalid command returns error
        let err = client.call(json!({"op": "nonexistent"})).await.unwrap();
        assert!(err["error"].is_string());
    }
}
