//! WebSocket adapter for `mcbe-rs-api` (`/ws`).
//!
//! Safety guarantees:
//! - Every connection gets a monotonically increasing `epoch`.
//! - Request IDs are scoped as `e<epoch>-r<seq>` so stale replies from a prior
//!   connection epoch are structurally impossible to confuse with current requests.
//! - On disconnect, every in-flight request is immediately failed with
//!   `AdapterError::Disconnected` (never treated as success).
//! - After any disconnect, event lag, or request timeout, `needs_reobservation` is
//!   marked `true` until a fresh `observe_raw()` succeeds on the current epoch.

use crate::config::{MinecraftSettings, SecretToken};
use crate::protocol::{
    AdapterError, AgentEvent, WsIncomingFrame, encode_ws_request, format_request_id,
    parse_request_epoch, parse_ws_incoming,
};
use futures_util::future::BoxFuture;
use futures_util::stream::{SplitSink, SplitStream};
use futures_util::{SinkExt, StreamExt};
use mcbe_rs_types::command::Command;
use serde_json::Value;
use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;
use tokio::net::TcpStream;
use tokio::sync::{broadcast, mpsc, oneshot, watch};
use tokio_tungstenite::tungstenite::Message;
use tokio_tungstenite::tungstenite::client::IntoClientRequest;
use tokio_tungstenite::tungstenite::http::header::{AUTHORIZATION, HeaderValue};
use tokio_tungstenite::{MaybeTlsStream, WebSocketStream, connect_async};

type WsStream = WebSocketStream<MaybeTlsStream<TcpStream>>;
type WsSink = SplitSink<WsStream, Message>;
type WsReader = SplitStream<WsStream>;

const DEFAULT_CONNECT_TIMEOUT: Duration = Duration::from_secs(10);
const DEFAULT_CONTROL_TIMEOUT: Duration = Duration::from_secs(5);
const EVENT_BROADCAST_CAPACITY: usize = 256;

/// Lifecycle state of the WebSocket connection to `mcbe-rs-api`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ConnectionState {
    Disconnected,
    Connecting,
    Connected,
    Reconnecting,
    Closed,
}

/// Observable connection status exposed to System 0 and the Orchestrator.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ConnectionStatus {
    pub state: ConnectionState,
    /// Monotonically increasing connection generation (0 before first connection).
    pub epoch: u64,
    /// True after startup, disconnect, timeout, or event lag until a fresh observation succeeds.
    pub needs_reobservation: bool,
    pub last_error: Option<String>,
}

impl Default for ConnectionStatus {
    fn default() -> Self {
        Self {
            state: ConnectionState::Disconnected,
            epoch: 0,
            needs_reobservation: true,
            last_error: None,
        }
    }
}

/// Configuration for [`WsMinecraftAdapter`].
#[derive(Clone, Debug)]
pub struct WsAdapterConfig {
    pub api_url: String,
    pub auth_token: Option<SecretToken>,
    pub auto_reconnect: bool,
    pub reconnect_interval: Duration,
    pub connect_timeout: Duration,
}

impl WsAdapterConfig {
    pub fn from_settings(settings: &MinecraftSettings) -> anyhow::Result<Self> {
        settings.validate()?;
        let auth_token = settings.resolve_auth_token()?;
        Ok(Self {
            api_url: settings.api_url.clone(),
            auth_token,
            auto_reconnect: settings.reconnect,
            reconnect_interval: Duration::from_secs(settings.reconnect_interval_seconds),
            connect_timeout: DEFAULT_CONNECT_TIMEOUT,
        })
    }
}

/// Abstraction over the Minecraft control transport (`mcbe-rs-api` WS or mock in tests).
pub trait MinecraftAdapter: Send + Sync {
    fn connect(&self) -> BoxFuture<'_, Result<(), AdapterError>>;
    fn disconnect(&self) -> BoxFuture<'_, Result<(), AdapterError>>;
    fn reconnect(&self) -> BoxFuture<'_, Result<(), AdapterError>>;
    fn connection_status(&self) -> ConnectionStatus;
    fn ping(&self) -> BoxFuture<'_, Result<bool, AdapterError>>;
    fn observe_raw(&self) -> BoxFuture<'_, Result<Value, AdapterError>>;
    fn send_command(
        &self,
        command: Command,
        timeout: Duration,
    ) -> BoxFuture<'_, Result<Value, AdapterError>>;
    fn cancel_all(&self) -> BoxFuture<'_, Result<(), AdapterError>>;
    fn subscribe_events(&self) -> broadcast::Receiver<AgentEvent>;
}

enum AdapterCmd {
    Connect {
        reply: oneshot::Sender<Result<(), AdapterError>>,
    },
    Disconnect {
        reply: oneshot::Sender<Result<(), AdapterError>>,
    },
    Reconnect {
        reply: oneshot::Sender<Result<(), AdapterError>>,
    },
    Send {
        command: Command,
        reply: oneshot::Sender<Result<Value, AdapterError>>,
        request_id_tx: oneshot::Sender<(String, u64)>,
    },
    CancelPending {
        request_id: String,
        mark_reobserve: bool,
    },
    Shutdown,
}

/// Production WebSocket adapter connecting to `mcbe-rs-api` (`/ws`).
#[derive(Clone)]
pub struct WsMinecraftAdapter {
    cmd_tx: mpsc::Sender<AdapterCmd>,
    status_rx: watch::Receiver<ConnectionStatus>,
    events_tx: broadcast::Sender<AgentEvent>,
    _shutdown_guard: Arc<ShutdownGuard>,
}

struct ShutdownGuard {
    cmd_tx: mpsc::Sender<AdapterCmd>,
}

impl Drop for ShutdownGuard {
    fn drop(&mut self) {
        let _ = self.cmd_tx.try_send(AdapterCmd::Shutdown);
    }
}

impl WsMinecraftAdapter {
    /// Spawn the background WebSocket manager in a disconnected state.
    /// Call [`MinecraftAdapter::connect`] to establish the connection.
    pub fn new(config: WsAdapterConfig) -> Self {
        let (cmd_tx, cmd_rx) = mpsc::channel(128);
        let (status_tx, status_rx) = watch::channel(ConnectionStatus::default());
        let (events_tx, _) = broadcast::channel(EVENT_BROADCAST_CAPACITY);

        tokio::spawn(adapter_loop(config, cmd_rx, status_tx, events_tx.clone()));

        let guard = Arc::new(ShutdownGuard {
            cmd_tx: cmd_tx.clone(),
        });

        Self {
            cmd_tx,
            status_rx,
            events_tx,
            _shutdown_guard: guard,
        }
    }

    async fn send_command_with_epoch(
        &self,
        command: Command,
        timeout: Duration,
    ) -> Result<(u64, Value), AdapterError> {
        let (reply_tx, reply_rx) = oneshot::channel();
        let (req_id_tx, req_id_rx) = oneshot::channel();
        self.cmd_tx
            .send(AdapterCmd::Send {
                command,
                reply: reply_tx,
                request_id_tx: req_id_tx,
            })
            .await
            .map_err(|_| AdapterError::Closed)?;

        let (request_id, epoch) = match req_id_rx.await {
            Ok(pair) => pair,
            Err(_) => {
                // The actor rejected the command before assigning an ID (e.g. disconnected).
                return match reply_rx.await {
                    Ok(Err(err)) => Err(err),
                    Ok(Ok(_)) => Err(AdapterError::Protocol(
                        "adapter returned result without request id".to_owned(),
                    )),
                    Err(_) => Err(AdapterError::Closed),
                };
            }
        };

        match tokio::time::timeout(timeout, reply_rx).await {
            Ok(Ok(Ok(val))) => Ok((epoch, val)),
            Ok(Ok(Err(err))) => Err(err),
            Ok(Err(_)) => Err(AdapterError::Disconnected(
                "adapter dropped in-flight request channel".to_owned(),
            )),
            Err(_) => {
                let _ = self
                    .cmd_tx
                    .send(AdapterCmd::CancelPending {
                        request_id: request_id.clone(),
                        mark_reobserve: true,
                    })
                    .await;
                Err(AdapterError::Timeout {
                    request_id,
                    timeout_ms: timeout.as_millis().min(u64::MAX as u128) as u64,
                })
            }
        }
    }
}

impl MinecraftAdapter for WsMinecraftAdapter {
    fn connect(&self) -> BoxFuture<'_, Result<(), AdapterError>> {
        Box::pin(async move {
            let (tx, rx) = oneshot::channel();
            self.cmd_tx
                .send(AdapterCmd::Connect { reply: tx })
                .await
                .map_err(|_| AdapterError::Closed)?;
            rx.await.map_err(|_| AdapterError::Closed)?
        })
    }

    fn disconnect(&self) -> BoxFuture<'_, Result<(), AdapterError>> {
        Box::pin(async move {
            let (tx, rx) = oneshot::channel();
            self.cmd_tx
                .send(AdapterCmd::Disconnect { reply: tx })
                .await
                .map_err(|_| AdapterError::Closed)?;
            rx.await.map_err(|_| AdapterError::Closed)?
        })
    }

    fn reconnect(&self) -> BoxFuture<'_, Result<(), AdapterError>> {
        Box::pin(async move {
            let (tx, rx) = oneshot::channel();
            self.cmd_tx
                .send(AdapterCmd::Reconnect { reply: tx })
                .await
                .map_err(|_| AdapterError::Closed)?;
            rx.await.map_err(|_| AdapterError::Closed)?
        })
    }

    fn connection_status(&self) -> ConnectionStatus {
        self.status_rx.borrow().clone()
    }

    fn ping(&self) -> BoxFuture<'_, Result<bool, AdapterError>> {
        Box::pin(async move {
            let (_, val) = self
                .send_command_with_epoch(Command::Ping, DEFAULT_CONTROL_TIMEOUT)
                .await?;
            Ok(val.get("pong").and_then(Value::as_bool).unwrap_or(false))
        })
    }

    fn observe_raw(&self) -> BoxFuture<'_, Result<Value, AdapterError>> {
        Box::pin(async move {
            let (_, val) = self
                .send_command_with_epoch(Command::Observation, DEFAULT_CONTROL_TIMEOUT)
                .await?;
            Ok(val)
        })
    }

    fn send_command(
        &self,
        command: Command,
        timeout: Duration,
    ) -> BoxFuture<'_, Result<Value, AdapterError>> {
        Box::pin(async move {
            let (_, val) = self.send_command_with_epoch(command, timeout).await?;
            Ok(val)
        })
    }

    fn cancel_all(&self) -> BoxFuture<'_, Result<(), AdapterError>> {
        Box::pin(async move {
            let _ = self
                .send_command_with_epoch(Command::CancelAllActions, DEFAULT_CONTROL_TIMEOUT)
                .await?;
            Ok(())
        })
    }

    fn subscribe_events(&self) -> broadcast::Receiver<AgentEvent> {
        self.events_tx.subscribe()
    }
}

struct ActiveConn {
    sink: WsSink,
    reader: WsReader,
    epoch: u64,
    seq: u64,
}

async fn establish_ws(config: &WsAdapterConfig) -> Result<WsStream, AdapterError> {
    let mut request = config
        .api_url
        .as_str()
        .into_client_request()
        .map_err(|e| AdapterError::Protocol(format!("invalid WebSocket URL: {e}")))?;

    if let Some(token) = &config.auth_token {
        let header_str = format!("Bearer {}", token.expose_for_header());
        let header_val = HeaderValue::from_str(&header_str)
            .map_err(|_| AdapterError::Protocol("invalid characters in auth header".to_owned()))?;
        request.headers_mut().insert(AUTHORIZATION, header_val);
    }

    let connect_fut = connect_async(request);
    match tokio::time::timeout(config.connect_timeout, connect_fut).await {
        Ok(Ok((stream, _response))) => Ok(stream),
        Ok(Err(tokio_tungstenite::tungstenite::Error::Http(resp)))
            if resp.status().as_u16() == 401 || resp.status().as_u16() == 403 =>
        {
            Err(AdapterError::AuthFailed(format!(
                "HTTP {} during WebSocket handshake",
                resp.status().as_u16()
            )))
        }
        Ok(Err(err)) => Err(AdapterError::Transport(format!(
            "WebSocket handshake failed: {err}"
        ))),
        Err(_) => Err(AdapterError::Transport(format!(
            "WebSocket handshake timed out after {} ms",
            config.connect_timeout.as_millis()
        ))),
    }
}

struct PendingRequest {
    reply: oneshot::Sender<Result<Value, AdapterError>>,
    clears_reobservation: bool,
}

fn fail_all_pending(pending: &mut HashMap<String, PendingRequest>, reason: &str) {
    for (_, entry) in pending.drain() {
        let _ = entry
            .reply
            .send(Err(AdapterError::Disconnected(reason.to_owned())));
    }
}

async fn teardown_connection(
    conn: &mut Option<ActiveConn>,
    pending: &mut HashMap<String, PendingRequest>,
    status_tx: &watch::Sender<ConnectionStatus>,
    events_tx: &broadcast::Sender<AgentEvent>,
    reason: String,
    new_state: ConnectionState,
) {
    let epoch = conn.as_ref().map(|c| c.epoch).unwrap_or_else(|| status_tx.borrow().epoch);
    if let Some(mut active) = conn.take() {
        let _ = tokio::time::timeout(Duration::from_millis(250), active.sink.close()).await;
    }
    fail_all_pending(pending, &reason);

    let last_error = if new_state == ConnectionState::Closed {
        None
    } else {
        Some(reason.clone())
    };
    let _ = status_tx.send(ConnectionStatus {
        state: new_state,
        epoch,
        needs_reobservation: true,
        last_error,
    });
    let _ = events_tx.send(AgentEvent::AdapterDisconnected { epoch, reason });
}

async fn adapter_loop(
    config: WsAdapterConfig,
    mut cmd_rx: mpsc::Receiver<AdapterCmd>,
    status_tx: watch::Sender<ConnectionStatus>,
    events_tx: broadcast::Sender<AgentEvent>,
) {
    let mut conn: Option<ActiveConn> = None;
    let mut pending: HashMap<String, PendingRequest> = HashMap::new();
    let mut current_epoch: u64 = 0;
    let mut should_auto_reconnect = false;
    let mut reconnect_deadline: Option<tokio::time::Instant> = None;

    loop {
        let sleep_fut = async {
            if let Some(deadline) = reconnect_deadline {
                tokio::time::sleep_until(deadline).await;
            } else {
                std::future::pending::<()>().await;
            }
        };

        tokio::select! {
            maybe_cmd = cmd_rx.recv() => {
                let Some(cmd) = maybe_cmd else {
                    teardown_connection(
                        &mut conn,
                        &mut pending,
                        &status_tx,
                        &events_tx,
                        "adapter shutting down".to_owned(),
                        ConnectionState::Closed,
                    ).await;
                    break;
                };
                match cmd {
                    AdapterCmd::Shutdown => {
                        teardown_connection(
                            &mut conn,
                            &mut pending,
                            &status_tx,
                            &events_tx,
                            "adapter shutdown requested".to_owned(),
                            ConnectionState::Closed,
                        ).await;
                        break;
                    }
                    AdapterCmd::Connect { reply } => {
                        if conn.is_some() {
                            let _ = reply.send(Ok(()));
                            continue;
                        }
                        reconnect_deadline = None;
                        let _ = status_tx.send(ConnectionStatus {
                            state: ConnectionState::Connecting,
                            epoch: current_epoch,
                            needs_reobservation: true,
                            last_error: None,
                        });
                        match establish_ws(&config).await {
                            Ok(stream) => {
                                current_epoch += 1;
                                should_auto_reconnect = config.auto_reconnect;
                                let (sink, reader) = stream.split();
                                conn = Some(ActiveConn {
                                    sink,
                                    reader,
                                    epoch: current_epoch,
                                    seq: 0,
                                });
                                let _ = status_tx.send(ConnectionStatus {
                                    state: ConnectionState::Connected,
                                    epoch: current_epoch,
                                    needs_reobservation: true,
                                    last_error: None,
                                });
                                let _ = events_tx.send(AgentEvent::AdapterConnected { epoch: current_epoch });
                                tracing::info!(epoch = current_epoch, api_url = %config.api_url, "Connected to mcbe-rs-api WebSocket");
                                let _ = reply.send(Ok(()));
                            }
                            Err(err) => {
                                let _ = status_tx.send(ConnectionStatus {
                                    state: ConnectionState::Disconnected,
                                    epoch: current_epoch,
                                    needs_reobservation: true,
                                    last_error: Some(err.to_string()),
                                });
                                let _ = reply.send(Err(err));
                            }
                        }
                    }
                    AdapterCmd::Disconnect { reply } => {
                        should_auto_reconnect = false;
                        reconnect_deadline = None;
                        teardown_connection(
                            &mut conn,
                            &mut pending,
                            &status_tx,
                            &events_tx,
                            "explicit disconnect".to_owned(),
                            ConnectionState::Disconnected,
                        ).await;
                        let _ = reply.send(Ok(()));
                    }
                    AdapterCmd::Reconnect { reply } => {
                        reconnect_deadline = None;
                        if conn.is_some() {
                            teardown_connection(
                                &mut conn,
                                &mut pending,
                                &status_tx,
                                &events_tx,
                                "reconnecting".to_owned(),
                                ConnectionState::Reconnecting,
                            ).await;
                        } else {
                            let _ = status_tx.send(ConnectionStatus {
                                state: ConnectionState::Reconnecting,
                                epoch: current_epoch,
                                needs_reobservation: true,
                                last_error: None,
                            });
                        }
                        match establish_ws(&config).await {
                            Ok(stream) => {
                                current_epoch += 1;
                                should_auto_reconnect = config.auto_reconnect;
                                let (sink, reader) = stream.split();
                                conn = Some(ActiveConn {
                                    sink,
                                    reader,
                                    epoch: current_epoch,
                                    seq: 0,
                                });
                                let _ = status_tx.send(ConnectionStatus {
                                    state: ConnectionState::Connected,
                                    epoch: current_epoch,
                                    needs_reobservation: true,
                                    last_error: None,
                                });
                                let _ = events_tx.send(AgentEvent::AdapterConnected { epoch: current_epoch });
                                tracing::info!(epoch = current_epoch, api_url = %config.api_url, "Reconnected to mcbe-rs-api WebSocket");
                                let _ = reply.send(Ok(()));
                            }
                            Err(err) => {
                                let _ = status_tx.send(ConnectionStatus {
                                    state: ConnectionState::Disconnected,
                                    epoch: current_epoch,
                                    needs_reobservation: true,
                                    last_error: Some(err.to_string()),
                                });
                                if should_auto_reconnect {
                                    reconnect_deadline = Some(tokio::time::Instant::now() + config.reconnect_interval);
                                }
                                let _ = reply.send(Err(err));
                            }
                        }
                    }
                    AdapterCmd::Send { command, reply, request_id_tx } => {
                        let Some(active) = conn.as_mut() else {
                            let _ = reply.send(Err(AdapterError::Disconnected(
                                "not connected to mcbe-rs-api".to_owned(),
                            )));
                            continue;
                        };
                        active.seq += 1;
                        let req_id = format_request_id(active.epoch, active.seq);
                        let req_epoch = active.epoch;
                        let payload = match encode_ws_request(&req_id, &command) {
                            Ok(p) => p,
                            Err(err) => {
                                let _ = reply.send(Err(err));
                                continue;
                            }
                        };
                        let clears_reobservation = matches!(command, Command::Observation);
                        pending.insert(
                            req_id.clone(),
                            PendingRequest {
                                reply,
                                clears_reobservation,
                            },
                        );
                        let _ = request_id_tx.send((req_id.clone(), req_epoch));

                        if let Err(err) = active.sink.send(Message::Text(payload.into())).await {
                            let reason = format!("WebSocket send failed: {err}");
                            tracing::warn!(epoch = req_epoch, error = %reason, "Disconnecting after WS send failure");
                            teardown_connection(
                                &mut conn,
                                &mut pending,
                                &status_tx,
                                &events_tx,
                                reason,
                                if should_auto_reconnect {
                                    ConnectionState::Reconnecting
                                } else {
                                    ConnectionState::Disconnected
                                },
                            ).await;
                            if should_auto_reconnect {
                                reconnect_deadline = Some(tokio::time::Instant::now() + config.reconnect_interval);
                            }
                        }
                    }
                    AdapterCmd::CancelPending { request_id, mark_reobserve } => {
                        pending.remove(&request_id);
                        if mark_reobserve {
                            let mut st = status_tx.borrow().clone();
                            st.needs_reobservation = true;
                            let _ = status_tx.send(st);
                        }
                    }
                }
            }

            incoming = async {
                match conn.as_mut() {
                    Some(active) => Some(active.reader.next().await),
                    None => std::future::pending().await,
                }
            } => {
                let Some(frame_opt) = incoming else {
                    continue;
                };
                match frame_opt {
                    Some(Ok(Message::Text(text))) => {
                        match parse_ws_incoming(&text) {
                            Ok(WsIncomingFrame::ResponseOk { id, result }) => {
                                handle_reply(&mut pending, &status_tx, current_epoch, id, Ok(result));
                            }
                            Ok(WsIncomingFrame::ResponseErr { id, code, error }) => {
                                handle_reply(
                                    &mut pending,
                                    &status_tx,
                                    current_epoch,
                                    id,
                                    Err(AdapterError::ApiError { code, message: error }),
                                );
                            }
                            Ok(WsIncomingFrame::SessionEvent(dto)) => {
                                let _ = events_tx.send(AgentEvent::Session(dto));
                            }
                            Ok(WsIncomingFrame::EventsLagged { skipped }) => {
                                let mut st = status_tx.borrow().clone();
                                st.needs_reobservation = true;
                                let _ = status_tx.send(st);
                                let _ = events_tx.send(AgentEvent::EventsLagged { skipped });
                            }
                            Ok(WsIncomingFrame::UnknownEvent { event_type, raw }) => {
                                let _ = events_tx.send(AgentEvent::UnknownSessionEvent { event_type, raw });
                            }
                            Err(err) => {
                                tracing::warn!(epoch = current_epoch, error = %err, "Ignoring malformed WS frame");
                            }
                        }
                    }
                    Some(Ok(Message::Ping(payload))) => {
                        if let Some(active) = conn.as_mut() {
                            let _ = active.sink.send(Message::Pong(payload)).await;
                        }
                    }
                    Some(Ok(Message::Pong(_))) => {}
                    Some(Ok(Message::Binary(_))) => {
                        tracing::debug!(epoch = current_epoch, "Ignoring unexpected binary WS frame");
                    }
                    Some(Ok(Message::Close(frame))) => {
                        let reason = frame
                            .map(|f| format!("server closed WS ({}: {})", f.code, f.reason))
                            .unwrap_or_else(|| "server closed WS".to_owned());
                        teardown_connection(
                            &mut conn,
                            &mut pending,
                            &status_tx,
                            &events_tx,
                            reason,
                            if should_auto_reconnect {
                                ConnectionState::Reconnecting
                            } else {
                                ConnectionState::Disconnected
                            },
                        ).await;
                        if should_auto_reconnect {
                            reconnect_deadline = Some(tokio::time::Instant::now() + config.reconnect_interval);
                        }
                    }
                    Some(Ok(Message::Frame(_))) => {}
                    Some(Err(err)) => {
                        let reason = format!("WebSocket read error: {err}");
                        teardown_connection(
                            &mut conn,
                            &mut pending,
                            &status_tx,
                            &events_tx,
                            reason,
                            if should_auto_reconnect {
                                ConnectionState::Reconnecting
                            } else {
                                ConnectionState::Disconnected
                            },
                        ).await;
                        if should_auto_reconnect {
                            reconnect_deadline = Some(tokio::time::Instant::now() + config.reconnect_interval);
                        }
                    }
                    None => {
                        teardown_connection(
                            &mut conn,
                            &mut pending,
                            &status_tx,
                            &events_tx,
                            "WebSocket stream ended".to_owned(),
                            if should_auto_reconnect {
                                ConnectionState::Reconnecting
                            } else {
                                ConnectionState::Disconnected
                            },
                        ).await;
                        if should_auto_reconnect {
                            reconnect_deadline = Some(tokio::time::Instant::now() + config.reconnect_interval);
                        }
                    }
                }
            }

            _ = sleep_fut => {
                reconnect_deadline = None;
                if conn.is_some() || !should_auto_reconnect {
                    continue;
                }
                let _ = status_tx.send(ConnectionStatus {
                    state: ConnectionState::Reconnecting,
                    epoch: current_epoch,
                    needs_reobservation: true,
                    last_error: status_tx.borrow().last_error.clone(),
                });
                match establish_ws(&config).await {
                    Ok(stream) => {
                        current_epoch += 1;
                        let (sink, reader) = stream.split();
                        conn = Some(ActiveConn {
                            sink,
                            reader,
                            epoch: current_epoch,
                            seq: 0,
                        });
                        let _ = status_tx.send(ConnectionStatus {
                            state: ConnectionState::Connected,
                            epoch: current_epoch,
                            needs_reobservation: true,
                            last_error: None,
                        });
                        let _ = events_tx.send(AgentEvent::AdapterConnected { epoch: current_epoch });
                        tracing::info!(epoch = current_epoch, api_url = %config.api_url, "Auto-reconnected to mcbe-rs-api WebSocket");
                    }
                    Err(err) => {
                        tracing::warn!(error = %err, "Auto-reconnect attempt failed; retrying");
                        let _ = status_tx.send(ConnectionStatus {
                            state: ConnectionState::Reconnecting,
                            epoch: current_epoch,
                            needs_reobservation: true,
                            last_error: Some(err.to_string()),
                        });
                        reconnect_deadline = Some(tokio::time::Instant::now() + config.reconnect_interval);
                    }
                }
            }
        }
    }
}

fn handle_reply(
    pending: &mut HashMap<String, PendingRequest>,
    status_tx: &watch::Sender<ConnectionStatus>,
    current_epoch: u64,
    id: Option<String>,
    outcome: Result<Value, AdapterError>,
) {
    let Some(req_id) = id else {
        tracing::warn!(epoch = current_epoch, "Received uncorrelated WS reply without id");
        return;
    };
    if parse_request_epoch(&req_id) != Some(current_epoch) {
        tracing::warn!(
            current_epoch,
            stale_request_id = %req_id,
            "Discarding stale WS reply from a different connection epoch"
        );
        return;
    }
    if let Some(entry) = pending.remove(&req_id) {
        if entry.clears_reobservation && outcome.is_ok() {
            let mut st = status_tx.borrow().clone();
            if st.state == ConnectionState::Connected && st.epoch == current_epoch {
                st.needs_reobservation = false;
                let _ = status_tx.send(st);
            }
        }
        let _ = entry.reply.send(outcome);
    } else {
        tracing::debug!(
            epoch = current_epoch,
            request_id = %req_id,
            "Discarding late or already-timed-out WS reply"
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use tokio::net::TcpListener;
    use tokio_tungstenite::accept_hdr_async;
    use tokio_tungstenite::tungstenite::handshake::server::{ErrorResponse, Request, Response};
    use tokio_tungstenite::tungstenite::http::StatusCode;

    async fn spawn_mock_ws<F, Fut>(expected_token: Option<&'static str>, handler: F) -> String
    where
        F: Fn(WebSocketStream<TcpStream>, usize) -> Fut + Send + Sync + 'static,
        Fut: std::future::Future<Output = ()> + Send + 'static,
    {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let handler = Arc::new(handler);

        tokio::spawn(async move {
            let mut conn_idx = 0usize;
            while let Ok((tcp, _)) = listener.accept().await {
                conn_idx += 1;
                let idx = conn_idx;
                let h = handler.clone();
                tokio::spawn(async move {
                    #[allow(clippy::result_large_err)]
                    let callback = |req: &Request, resp: Response| -> Result<Response, ErrorResponse> {
                        if let Some(expected) = expected_token {
                            let expected_header = format!("Bearer {expected}");
                            let actual = req
                                .headers()
                                .get(AUTHORIZATION)
                                .and_then(|v| v.to_str().ok());
                            if actual != Some(expected_header.as_str()) {
                                let mut err = ErrorResponse::new(Some("unauthorized".to_owned()));
                                *err.status_mut() = StatusCode::UNAUTHORIZED;
                                return Err(err);
                            }
                        }
                        Ok(resp)
                    };
                    if let Ok(ws) = accept_hdr_async(tcp, callback).await {
                        h(ws, idx).await;
                    }
                });
            }
        });

        format!("ws://{addr}/ws")
    }

    #[tokio::test]
    async fn bearer_auth_succeeds_and_rejects_wrong_token() {
        let url = spawn_mock_ws(Some("secret-123"), |mut ws, _| async move {
            while let Some(Ok(Message::Text(txt))) = ws.next().await {
                let v: Value = serde_json::from_str(&txt).unwrap();
                let id = v["id"].as_str().unwrap();
                let reply = json!({"id": id, "result": {"pong": true}});
                let _ = ws.send(Message::Text(reply.to_string().into())).await;
            }
        })
        .await;

        let bad_adapter = WsMinecraftAdapter::new(WsAdapterConfig {
            api_url: url.clone(),
            auth_token: Some(SecretToken::new("wrong-token").unwrap()),
            auto_reconnect: false,
            reconnect_interval: Duration::from_millis(50),
            connect_timeout: Duration::from_secs(2),
        });
        let err = bad_adapter.connect().await.unwrap_err();
        assert!(matches!(err, AdapterError::AuthFailed(_)));

        let good_adapter = WsMinecraftAdapter::new(WsAdapterConfig {
            api_url: url,
            auth_token: Some(SecretToken::new("secret-123").unwrap()),
            auto_reconnect: false,
            reconnect_interval: Duration::from_millis(50),
            connect_timeout: Duration::from_secs(2),
        });
        good_adapter.connect().await.unwrap();
        assert!(good_adapter.ping().await.unwrap());
        assert_eq!(good_adapter.connection_status().epoch, 1);
    }

    #[tokio::test]
    async fn disconnect_fails_inflight_requests_and_never_returns_ok() {
        let url = spawn_mock_ws(None, |mut ws, _| async move {
            if let Some(Ok(Message::Text(_))) = ws.next().await {
                // Drop connection immediately without replying to the in-flight request.
                let _ = ws.close(None).await;
            }
        })
        .await;

        let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
            api_url: url,
            auth_token: None,
            auto_reconnect: false,
            reconnect_interval: Duration::from_millis(50),
            connect_timeout: Duration::from_secs(2),
        });
        adapter.connect().await.unwrap();
        let mut events = adapter.subscribe_events();

        let err = adapter
            .send_command(Command::Observation, Duration::from_secs(2))
            .await
            .unwrap_err();
        assert!(matches!(err, AdapterError::Disconnected(_)));

        let status = adapter.connection_status();
        assert_eq!(status.state, ConnectionState::Disconnected);
        assert!(status.needs_reobservation);

        let ev = tokio::time::timeout(Duration::from_secs(1), events.recv())
            .await
            .unwrap()
            .unwrap();
        assert!(matches!(ev, AgentEvent::AdapterDisconnected { epoch: 1, .. }));
    }

    #[tokio::test]
    async fn stale_epoch_reply_after_reconnect_is_ignored_and_new_reply_matches() {
        let url = spawn_mock_ws(None, |mut ws, conn_idx| async move {
            if conn_idx == 1 {
                // First connection: drop on first request without replying.
                if let Some(Ok(Message::Text(_))) = ws.next().await {
                    let _ = ws.close(None).await;
                }
                return;
            }
            // Second connection (epoch 2): first inject a forged stale reply with epoch 1 ID,
            // then send the real reply for the epoch 2 request and keep the socket open.
            while let Some(Ok(Message::Text(txt))) = ws.next().await {
                let v: Value = serde_json::from_str(&txt).unwrap();
                let current_id = v["id"].as_str().unwrap().to_owned();
                let stale = json!({"id": "e1-r1", "result": {"connected": false, "stale": true}});
                let _ = ws.send(Message::Text(stale.to_string().into())).await;

                let fresh = json!({"id": current_id, "result": {"connected": true, "fresh": true}});
                let _ = ws.send(Message::Text(fresh.to_string().into())).await;
            }
        })
        .await;

        let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
            api_url: url,
            auth_token: None,
            auto_reconnect: false,
            reconnect_interval: Duration::from_millis(50),
            connect_timeout: Duration::from_secs(2),
        });
        adapter.connect().await.unwrap();
        assert_eq!(adapter.connection_status().epoch, 1);

        // Request fails on disconnect in epoch 1.
        let err = adapter.observe_raw().await.unwrap_err();
        assert!(matches!(err, AdapterError::Disconnected(_)));
        assert!(adapter.connection_status().needs_reobservation);

        // Reconnect enters epoch 2; stale e1-r1 reply must be discarded and fresh reply returned.
        adapter.reconnect().await.unwrap();
        assert_eq!(adapter.connection_status().epoch, 2);
        assert!(adapter.connection_status().needs_reobservation);

        let obs = adapter.observe_raw().await.unwrap();
        assert_eq!(obs["fresh"], true);
        assert!(obs.get("stale").is_none());
        // Successful observation on current epoch clears needs_reobservation.
        assert!(!adapter.connection_status().needs_reobservation);
    }

    #[tokio::test]
    async fn timeout_marks_reobservation_and_discards_late_reply() {
        let url = spawn_mock_ws(None, |mut ws, _| async move {
            let mut req_count = 0usize;
            while let Some(Ok(Message::Text(txt))) = ws.next().await {
                req_count += 1;
                let v: Value = serde_json::from_str(&txt).unwrap();
                let id = v["id"].as_str().unwrap().to_owned();
                if req_count == 1 {
                    tokio::time::sleep(Duration::from_millis(200)).await;
                    let late = json!({"id": id, "result": {"late": true}});
                    let _ = ws.send(Message::Text(late.to_string().into())).await;
                } else {
                    let ok = json!({"id": id, "result": {"pong": true}});
                    let _ = ws.send(Message::Text(ok.to_string().into())).await;
                }
            }
        })
        .await;

        let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
            api_url: url,
            auth_token: None,
            auto_reconnect: false,
            reconnect_interval: Duration::from_millis(50),
            connect_timeout: Duration::from_secs(2),
        });
        adapter.connect().await.unwrap();

        let err = adapter
            .send_command(Command::Observation, Duration::from_millis(50))
            .await
            .unwrap_err();
        assert!(matches!(err, AdapterError::Timeout { .. }));
        assert!(adapter.connection_status().needs_reobservation);

        // Wait past the late reply, then ensure subsequent ping still gets its own reply.
        tokio::time::sleep(Duration::from_millis(220)).await;
        assert!(adapter.ping().await.unwrap());
    }

    #[tokio::test]
    async fn receives_pushed_session_events_and_lag_sets_reobservation() {
        let url = spawn_mock_ws(None, |mut ws, _| async move {
            let ev1 = json!({"event": {"type": "phase_changed", "phase": "initialized"}});
            let _ = ws.send(Message::Text(ev1.to_string().into())).await;
            let ev2 = json!({"event": {"type": "events_lagged", "skipped": 5}});
            let _ = ws.send(Message::Text(ev2.to_string().into())).await;
            while let Some(Ok(Message::Text(txt))) = ws.next().await {
                let v: Value = serde_json::from_str(&txt).unwrap();
                let id = v["id"].as_str().unwrap();
                let reply = json!({"id": id, "result": {"connected": true}});
                let _ = ws.send(Message::Text(reply.to_string().into())).await;
            }
        })
        .await;

        let adapter = WsMinecraftAdapter::new(WsAdapterConfig {
            api_url: url,
            auth_token: None,
            auto_reconnect: false,
            reconnect_interval: Duration::from_millis(50),
            connect_timeout: Duration::from_secs(2),
        });
        let mut events = adapter.subscribe_events();
        adapter.connect().await.unwrap();

        // Expect AdapterConnected, Session(PhaseChanged), EventsLagged.
        let mut saw_phase = false;
        let mut saw_lag = false;
        for _ in 0..3 {
            let ev = tokio::time::timeout(Duration::from_secs(1), events.recv())
                .await
                .unwrap()
                .unwrap();
            match ev {
                AgentEvent::Session(mcbe_rs_types::events::SessionEventDto::PhaseChanged { .. }) => {
                    saw_phase = true;
                }
                AgentEvent::EventsLagged { skipped: 5 } => {
                    saw_lag = true;
                }
                _ => {}
            }
        }
        assert!(saw_phase);
        assert!(saw_lag);
        assert!(adapter.connection_status().needs_reobservation);

        // Fresh observation clears needs_reobservation.
        let _ = adapter.observe_raw().await.unwrap();
        assert!(!adapter.connection_status().needs_reobservation);
    }
}
