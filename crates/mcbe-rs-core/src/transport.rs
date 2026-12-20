//! Unified Bedrock transport layer supporting direct HTTP/LAN NetherNet,
//! RakNet, and Xbox Live Friend World (NetherNet over Player Messaging WebSocket).

use anyhow::{Context, Result, anyhow, bail};
use bedrock::network::tokio::Connection;
use bedrock::network::tokio::error::TransportLayerError;
use bedrock::network::tokio::transport::{Transport, TransportLayerConnection};
use bedrock_services::signaling::{
    ConnectionRequest as SignalingConnectionRequest, Event as SignalingEvent, Messaging,
};
use bytes::Bytes;
use futures_util::{SinkExt, StreamExt};
use nethernet::connection::{Connection as SansConnection, ConnectionInput, IceMode};
use nethernet::identity::{
    Assertion, Identity as SdpIdentity, Idp, fingerprint_payload, jws::Jws, sdp_fingerprints,
};
use nethernet::protocol::{Signal, SignalType};
use nethernet::sans::Sans;
use nethernet::session::{Channel, Session as SansSession, SessionEvent, SessionOutput};
use p384::ecdsa::SigningKey;
use rand::Rng;
use rustls::pki_types::ServerName;
use std::io;
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::sync::{
    Arc, Once,
    atomic::{AtomicBool, Ordering},
};
use std::time::{Duration, Instant};
use tokio::net::{TcpStream, UdpSocket};
use tokio::sync::{mpsc, oneshot};
use tokio::task::JoinHandle;
use tokio_rustls::TlsConnector;
use tokio_tungstenite::tungstenite::Message as WsMessage;
use tokio_tungstenite::tungstenite::client::IntoClientRequest;
use uuid::Uuid;

use crate::Protocol;

/// Type alias for a Bedrock protocol connection using [`BotTransport`].
pub type BedrockConnection = Connection<Protocol, BotTransport>;

const PACKET_CHANNEL_CAPACITY: usize = 1024;
const MAX_IDLE: Duration = Duration::from_secs(1);
const MAX_MESSAGE_LEN: usize = 4 * 1024 * 1024;

static CRYPTO_PROVIDER: Once = Once::new();

fn ensure_rustls_provider() {
    CRYPTO_PROVIDER.call_once(|| {
        let _ = rustls::crypto::ring::default_provider().install_default();
    });
}

fn build_tls_connector() -> Result<TlsConnector> {
    ensure_rustls_provider();
    let mut roots = rustls::RootCertStore::empty();
    let native = rustls_native_certs::load_native_certs();
    for cert in native.certs {
        let _ = roots.add(cert);
    }
    if roots.is_empty() {
        bail!("no native TLS root certificates available for Xbox Live WebSocket");
    }
    let config = rustls::ClientConfig::builder()
        .with_root_certificates(roots)
        .with_no_client_auth();
    Ok(TlsConnector::from(Arc::new(config)))
}

type TlsWsStream =
    tokio_tungstenite::WebSocketStream<tokio_rustls::client::TlsStream<TcpStream>>;

/// Open a TLS WebSocket connection to an Xbox Live / Bedrock service endpoint.
pub(crate) async fn connect_tls_websocket(
    url: &str,
    headers: &[(String, String)],
) -> Result<TlsWsStream> {
    let mut request = url
        .into_client_request()
        .context("building WebSocket upgrade request")?;
    for (name, value) in headers {
        let header_name = http::header::HeaderName::from_bytes(name.as_bytes())
            .with_context(|| format!("invalid header name {name}"))?;
        let header_value = http::header::HeaderValue::from_str(value)
            .with_context(|| format!("invalid header value for {name}"))?;
        request.headers_mut().insert(header_name, header_value);
    }
    connect_tls_websocket_request(url, request).await
}

/// Open a TLS WebSocket connection using caller-supplied signed upgrade headers verbatim.
pub(crate) async fn connect_tls_websocket_with_headers(
    url: &str,
    headers: &http::HeaderMap,
) -> Result<TlsWsStream> {
    let mut request = http::Request::builder()
        .method(http::Method::GET)
        .uri(url)
        .body(())
        .context("building signed WebSocket upgrade request")?;
    *request.headers_mut() = headers.clone();
    connect_tls_websocket_request(url, request).await
}

async fn connect_tls_websocket_request(
    url: &str,
    request: http::Request<()>,
) -> Result<TlsWsStream> {
    let parsed = url::Url::parse(url).context("invalid WebSocket URL")?;
    let host = parsed
        .host_str()
        .ok_or_else(|| anyhow!("WebSocket URL missing host"))?
        .to_owned();
    let port = parsed.port_or_known_default().unwrap_or(443);

    let tcp = TcpStream::connect((host.as_str(), port))
        .await
        .with_context(|| format!("connecting TCP to {host}:{port}"))?;
    let connector = build_tls_connector()?;
    let server_name = ServerName::try_from(host.clone())
        .map_err(|_| anyhow!("invalid TLS server name: {host}"))?;
    let tls = connector
        .connect(server_name, tcp)
        .await
        .with_context(|| format!("TLS handshake with {host}:{port}"))?;

    let (ws, _response) = tokio_tungstenite::client_async(request, tls)
        .await
        .with_context(|| format!("WebSocket upgrade failed for {host}"))?;
    Ok(ws)
}

fn local_advertisable_ipv4() -> IpAddr {
    // Probe the default outbound interface via a non-sending UDP connect.
    std::net::UdpSocket::bind((Ipv4Addr::UNSPECIFIED, 0))
        .and_then(|sock| {
            sock.connect((Ipv4Addr::new(8, 8, 8, 8), 80))?;
            sock.local_addr()
        })
        .map(|addr| addr.ip())
        .unwrap_or(IpAddr::V4(Ipv4Addr::LOCALHOST))
}

enum SessionCmd {
    Send(Bytes, oneshot::Sender<Result<(), TransportLayerError>>),
    Signal(Signal),
    Close,
}

struct TaskGuard {
    closed: Arc<AtomicBool>,
    task: JoinHandle<()>,
    ws_task: Option<JoinHandle<()>>,
    rta_task: Option<JoinHandle<()>>,
}

impl Drop for TaskGuard {
    fn drop(&mut self) {
        self.closed.store(true, Ordering::SeqCst);
        self.task.abort();
        if let Some(ws) = self.ws_task.take() {
            ws.abort();
        }
        if let Some(rta) = self.rta_task.take() {
            rta.abort();
        }
    }
}

/// Sign an SDP offer with the player's real Microsoft-issued Minecraft multiplayer token
/// and detached ES384 signature over the SDP DTLS fingerprints (`a=identity:`).
pub(crate) fn augment_sdp_with_multiplayer_token(
    sdp: &str,
    signing_key: &SigningKey,
    multiplayer_token: &str,
) -> Result<String> {
    let fingerprints =
        sdp_fingerprints(sdp).map_err(|e| anyhow!("extracting SDP fingerprints: {e}"))?;
    let payload = fingerprint_payload(&fingerprints);
    let sig = Jws::sign_detached(signing_key, &payload)
        .map_err(|e| anyhow!("signing SDP fingerprints: {e}"))?;
    let encoded = SdpIdentity {
        idp: Idp {
            domain: "authorization.franchise.minecraft-services.net".to_owned(),
            protocol: "default".to_owned(),
        },
        assertion: Assertion {
            token: multiplayer_token.to_owned(),
            fingerprints: sig,
        },
    }
    .to_base64()
    .map_err(|e| anyhow!("encoding SDP a=identity: {e}"))?;

    let attribute = format!("a=identity:{encoded}");
    let eol = if sdp.contains("\r\n") { "\r\n" } else { "\n" };
    let mut out = String::with_capacity(sdp.len() + attribute.len() + eol.len());
    let mut inserted = false;
    for line in sdp.split_inclusive('\n') {
        if !inserted && line.starts_with("m=") {
            out.push_str(&attribute);
            out.push_str(eol);
            inserted = true;
        }
        out.push_str(line);
    }
    if !inserted {
        out.push_str(&attribute);
        out.push_str(eol);
    }
    Ok(out)
}

/// NetherNet WebRTC transport negotiated over Xbox Live Player Messaging WebSocket.
pub struct XboxNetherNetTransport {
    cmd_tx: mpsc::UnboundedSender<SessionCmd>,
    reliable_rx: mpsc::Receiver<Bytes>,
    remote_addr: SocketAddr,
    closed: Arc<AtomicBool>,
    _guard: Arc<TaskGuard>,
}

impl XboxNetherNetTransport {
    /// Establish a NetherNet connection to a friend's hosted world via Xbox Player Messaging.
    pub async fn connect(
        request: &SignalingConnectionRequest,
        remote_pmsg_id: Uuid,
        remote_network_id: String,
        sdp_auth: Option<(&SigningKey, &str)>,
        timeout: Duration,
        rta_task: Option<JoinHandle<()>>,
    ) -> Result<Self> {
        let local_network_id: u64 = rand::random();
        let auth_value = request
            .authorization()
            .context("reading signaling authorization header")?
            .to_str()
            .context("non-UTF8 signaling authorization header")?
            .to_owned();
        let ping_interval = request.ping_interval();

        eprintln!("[friend-join] [3/6] Connecting to Xbox Player Messaging WebSocket...");
        let mut ws = connect_tls_websocket(
            request.url().as_str(),
            &[("Authorization".to_owned(), auth_value)],
        )
        .await
        .context("connecting to Xbox Live Player Messaging WebSocket")?;
        eprintln!("[friend-join] [3/6] Player Messaging WebSocket connected; requesting TURN credentials...");

        let mut messaging = Messaging::new(local_network_id);

        // Request TURN/ICE credentials first (the service expects this handshake).
        let turn_req = messaging
            .request_credentials(Instant::now() + Duration::from_secs(15))
            .context("creating TURN credential request")?;
        let turn_id = turn_req.request_id();
        ws.send(WsMessage::Text(
            String::from_utf8_lossy(turn_req.as_bytes()).into_owned().into(),
        ))
        .await
        .context("sending TURN credential request")?;

        let turn_deadline = tokio::time::Instant::now() + Duration::from_secs(10);
        loop {
            let msg = match tokio::time::timeout_at(turn_deadline, ws.next()).await {
                Ok(Some(Ok(msg))) => msg,
                Ok(Some(Err(err))) => bail!("signaling WebSocket error waiting for TURN: {err}"),
                Ok(None) => bail!("signaling WebSocket closed before TURN response"),
                Err(_) => break, // Proceed even if TURN response times out
            };
            if let WsMessage::Text(text) = msg {
                let events = messaging
                    .receive(text.as_bytes(), Instant::now())
                    .context("processing signaling message during TURN handshake")?;
                let mut done = false;
                for ev in events {
                    match ev {
                        SignalingEvent::Reply(reply) => {
                            let _ = ws
                                .send(WsMessage::Text(
                                    String::from_utf8_lossy(reply.as_bytes()).into_owned().into(),
                                ))
                                .await;
                        }
                        SignalingEvent::Completed { request, .. } if Some(request) == turn_id => {
                            done = true;
                        }
                        _ => {}
                    }
                }
                if done {
                    break;
                }
            }
        }

        // Bind local UDP socket for ICE/DTLS/SCTP.
        let udp = Arc::new(
            UdpSocket::bind((Ipv4Addr::UNSPECIFIED, 0))
                .await
                .context("binding local UDP socket for NetherNet")?,
        );
        let port = udp.local_addr()?.port();
        let primary = local_advertisable_ipv4();
        let bound_addr = SocketAddr::new(primary, port);
        let advertised = if primary.is_loopback() {
            vec![primary]
        } else {
            vec![primary, IpAddr::V4(Ipv4Addr::LOCALHOST)]
        };

        let (mut sans_session, description) =
            SansSession::with_advertised(bound_addr, &advertised, true, Instant::now())
                .map_err(|e| anyhow!("creating NetherNet session: {e}"))?;
        sans_session.set_establish_deadline(timeout);

        let mut conn_id_bytes = [0u8; 8];
        rand::rng().fill_bytes(&mut conn_id_bytes);
        let connection_id = u64::from_le_bytes(conn_id_bytes);

        let (mut sans_conn, signals) = SansConnection::connect(
            sans_session,
            description,
            connection_id,
            remote_network_id.clone(),
            IceMode::Trickle,
        );

        let mut signals_iter = signals.into_iter();
        let offer = signals_iter
            .next()
            .ok_or_else(|| anyhow!("NetherNet Connection::connect produced no offer"))?;

        let offer_data = match sdp_auth {
            Some((signing_key, token)) => {
                augment_sdp_with_multiplayer_token(&offer.data, signing_key, token)?
            }
            None => offer.data,
        };
        let signed_offer = Signal::offer(connection_id, offer_data, remote_network_id.clone());

        // Send CONNECTREQUEST (offer) and initial trickled candidates via Player Messaging.
        let send_deadline = Instant::now() + timeout;
        eprintln!(
            "[friend-join] [4/6] Sending CONNECTREQUEST + {} candidates to pmsg={remote_pmsg_id} (conn_id={connection_id})...",
            signals_iter.len()
        );
        let out = messaging
            .send_signal(
                remote_pmsg_id,
                Uuid::new_v4(),
                &signed_offer.to_string(),
                true,
                send_deadline,
            )
            .context("encoding CONNECTREQUEST signal")?;
        ws.send(WsMessage::Text(
            String::from_utf8_lossy(out.as_bytes()).into_owned().into(),
        ))
        .await
        .context("sending CONNECTREQUEST signal")?;

        for cand in signals_iter {
            let out = messaging
                .send_signal(
                    remote_pmsg_id,
                    Uuid::new_v4(),
                    &cand.to_string(),
                    false,
                    send_deadline,
                )
                .context("encoding CANDIDATEADD signal")?;
            ws.send(WsMessage::Text(
                String::from_utf8_lossy(out.as_bytes()).into_owned().into(),
            ))
            .await
            .context("sending CANDIDATEADD signal")?;
        }

        // Wait for CONNECTRESPONSE (answer). Any early CANDIDATEADD signals are applied
        // immediately, and any later CANDIDATEADD signals are forwarded concurrently once
        // the UDP/ICE driver starts right after CONNECTRESPONSE arrives.
        let deadline = tokio::time::Instant::now() + timeout;
        let mut got_answer = false;

        while !got_answer {
            let msg = tokio::time::timeout_at(deadline, ws.next())
                .await
                .context("timed out waiting for friend host CONNECTRESPONSE")?
                .ok_or_else(|| anyhow!("signaling WebSocket closed before CONNECTRESPONSE"))?
                .context("signaling WebSocket receive error")?;

            let WsMessage::Text(text) = msg else {
                continue;
            };
            let events = messaging
                .receive(text.as_bytes(), Instant::now())
                .context("decoding signaling message")?;

            for ev in events {
                match ev {
                    SignalingEvent::Reply(reply) => {
                        let _ = ws
                            .send(WsMessage::Text(
                                String::from_utf8_lossy(reply.as_bytes()).into_owned().into(),
                            ))
                            .await;
                    }
                    SignalingEvent::Signal(received) => {
                        let parsed = Signal::from_string(
                            received.signal(),
                            remote_network_id.clone(),
                        );
                        if let Ok(sig) = parsed {
                            if let Ok(ack) = messaging.acknowledge(
                                &received,
                                Uuid::new_v4(),
                                Instant::now() + Duration::from_secs(10),
                            ) {
                                let _ = ws
                                    .send(WsMessage::Text(
                                        String::from_utf8_lossy(ack.as_bytes())
                                            .into_owned()
                                            .into(),
                                    ))
                                    .await;
                            }
                            if sig.connection_id != connection_id {
                                continue;
                            }
                            match sig.signal_type {
                                SignalType::Answer => {
                                    eprintln!("[friend-join] [5/6] Received CONNECTRESPONSE from friend host!");
                                    sans_conn
                                        .handle(ConnectionInput::Signal(sig, Instant::now()))
                                        .map_err(|e| anyhow!("applying CONNECTRESPONSE: {e}"))?;
                                    got_answer = true;
                                }
                                SignalType::Candidate => {
                                    eprintln!("[friend-join] [5/6] Received remote CANDIDATEADD (pre-answer)");
                                    let _ = sans_conn
                                        .handle(ConnectionInput::Signal(sig, Instant::now()));
                                }
                                SignalType::Error => {
                                    eprintln!("[friend-join] [5/6] Received CONNECTERROR: {}", sig.data);
                                    bail!("friend host rejected NetherNet connection: error {}", sig.data);
                                }
                                SignalType::Offer => {}
                            }
                        }
                    }
                    SignalingEvent::Completed { .. } | SignalingEvent::Ignored => {}
                    _ => {}
                }
            }
        }

        // Spawn the UDP + SansConnection driver and the late-candidate WebSocket forwarder.
        let (cmd_tx, mut cmd_rx) = mpsc::unbounded_channel::<SessionCmd>();
        let (reliable_tx, reliable_rx) = mpsc::channel::<Bytes>(PACKET_CHANNEL_CAPACITY);
        let (ready_tx, ready_rx) = oneshot::channel::<SocketAddr>();
        let closed = Arc::new(AtomicBool::new(false));

        let ws_cmd_tx = cmd_tx.clone();
        let ws_closed = closed.clone();
        let ws_remote_net_id = remote_network_id.clone();
        let ws_task = tokio::spawn(async move {
            let mut ping_tick = tokio::time::interval(ping_interval.max(Duration::from_secs(5)));
            loop {
                tokio::select! {
                    _ = ping_tick.tick() => {
                        if ws_closed.load(Ordering::SeqCst) {
                            break;
                        }
                        if let Ok(out) = messaging.ping(Instant::now() + Duration::from_secs(10)) {
                            let _ = ws.send(WsMessage::Text(
                                String::from_utf8_lossy(out.as_bytes()).into_owned().into(),
                            )).await;
                        }
                    }
                    next = ws.next() => match next {
                        Some(Ok(WsMessage::Text(text))) => {
                            if let Ok(events) = messaging.receive(text.as_bytes(), Instant::now()) {
                                for ev in events {
                                    match ev {
                                        SignalingEvent::Reply(reply) => {
                                            let _ = ws.send(WsMessage::Text(
                                                String::from_utf8_lossy(reply.as_bytes()).into_owned().into(),
                                            )).await;
                                        }
                                        SignalingEvent::Signal(received) => {
                                            if let Ok(sig) = Signal::from_string(
                                                received.signal(),
                                                ws_remote_net_id.clone(),
                                            ) {
                                                if let Ok(ack) = messaging.acknowledge(
                                                    &received,
                                                    Uuid::new_v4(),
                                                    Instant::now() + Duration::from_secs(10),
                                                ) {
                                                    let _ = ws.send(WsMessage::Text(
                                                        String::from_utf8_lossy(ack.as_bytes()).into_owned().into(),
                                                    )).await;
                                                }
                                                if sig.connection_id == connection_id
                                                    && sig.signal_type == SignalType::Candidate
                                                    && ws_cmd_tx.send(SessionCmd::Signal(sig)).is_err()
                                                {
                                                    return;
                                                }
                                            }
                                        }
                                        _ => {}
                                    }
                                }
                            }
                        }
                        Some(Ok(_)) => {}
                        _ => break,
                    }
                }
            }
        });

        let task_closed = closed.clone();
        let task = tokio::spawn(async move {
            let mut buf = vec![0u8; 65536];
            let mut wake = Instant::now() + MAX_IDLE;
            let mut ready_tx = Some(ready_tx);

            // Flush any initial ICE STUN probes immediately.
            while let Some(output) = sans_conn.poll() {
                match output {
                    SessionOutput::Send(data, to) => {
                        let _ = udp.send_to(&data, to).await;
                    }
                    SessionOutput::Wait(wait) => {
                        wake = Instant::now() + wait.min(MAX_IDLE);
                    }
                    _ => {}
                }
            }

            'drive: loop {
                tokio::select! {
                    biased;
                    cmd = cmd_rx.recv() => match cmd {
                        Some(SessionCmd::Send(data, reply)) => {
                            let res = sans_conn
                                .handle(ConnectionInput::Send(Channel::Reliable, data, Instant::now()))
                                .map_err(|e| TransportLayerError::IOError(io::Error::other(e.to_string())));
                            let _ = reply.send(res);
                        }
                        Some(SessionCmd::Signal(sig)) => {
                            let _ = sans_conn.handle(ConnectionInput::Signal(sig, Instant::now()));
                        }
                        Some(SessionCmd::Close) | None => {
                            break 'drive;
                        }
                    },
                    received = udp.recv_from(&mut buf) => match received {
                        Ok((n, from)) => {
                            let now = Instant::now();
                            let _ = sans_conn.handle(ConnectionInput::Packet(
                                buf[..n].into(),
                                from,
                                now,
                            ));
                            // Drain up to 15 additional queued UDP datagrams in one batch
                            // to reduce scheduler overhead during chunk bursts.
                            for _ in 0..15 {
                                match udp.try_recv_from(&mut buf) {
                                    Ok((m, src)) => {
                                        let _ = sans_conn.handle(ConnectionInput::Packet(
                                            buf[..m].into(),
                                            src,
                                            now,
                                        ));
                                    }
                                    Err(_) => break,
                                }
                            }
                        }
                        Err(_) => break 'drive,
                    },
                    _ = tokio::time::sleep_until(wake.into()) => {
                        let _ = sans_conn.handle(ConnectionInput::Timeout(Instant::now()));
                    }
                }

                while let Some(output) = sans_conn.poll() {
                    match output {
                        SessionOutput::Send(data, to) => {
                            let _ = udp.send_to(&data, to).await;
                        }
                        SessionOutput::Event(SessionEvent::Ready) => {
                            let remote = sans_conn
                                .remote_addr()
                                .unwrap_or_else(|| SocketAddr::from(([0, 0, 0, 0], 0)));
                            if let Some(tx) = ready_tx.take() {
                                let _ = tx.send(remote);
                            }
                        }
                        SessionOutput::Event(SessionEvent::Failed) => {
                            eprintln!("[nethernet] SessionEvent::Failed — closing transport");
                            break 'drive;
                        }
                        SessionOutput::Message(Channel::Reliable, data) => {
                            if reliable_tx.send(Bytes::from(data)).await.is_err() {
                                break 'drive;
                            }
                        }
                        SessionOutput::Message(Channel::Unreliable, _) => {}
                        SessionOutput::Wait(wait) => {
                            wake = Instant::now() + wait.min(MAX_IDLE);
                        }
                    }
                }
            }

            task_closed.store(true, Ordering::SeqCst);
        });

        let guard = Arc::new(TaskGuard {
            closed: closed.clone(),
            task,
            ws_task: Some(ws_task),
            rta_task,
        });

        eprintln!("[friend-join] [5/6] Waiting for ICE/DTLS/SCTP data channel ready...");
        let remote_addr = tokio::time::timeout_at(deadline, ready_rx)
            .await
            .context("NetherNet ICE/DTLS/SCTP handshake with friend world timed out")?
            .map_err(|_| anyhow!("NetherNet session closed before becoming ready"))?;
        eprintln!("[friend-join] [5/6] ICE/DTLS/SCTP ready (remote={remote_addr})!");

        Ok(Self {
            cmd_tx,
            reliable_rx,
            remote_addr,
            closed,
            _guard: guard,
        })
    }

    /// Establish a NetherNet WebRTC/SCTP session over LAN UDP signaling (`LanSignaling`),
    /// optionally attaching Bedrock 1.26+ `a=identity:` with a real Minecraft multiplayer token.
    pub async fn connect_lan(
        lan: Arc<nethernet_tokio::LanSignaling>,
        remote_network_id: String,
        sdp_auth: Option<(&p384::ecdsa::SigningKey, &str)>,
        timeout: Duration,
    ) -> Result<Self> {
        let deadline = tokio::time::Instant::now() + timeout;

        let udp = Arc::new(
            UdpSocket::bind((Ipv4Addr::UNSPECIFIED, 0))
                .await
                .context("binding local UDP socket for LAN NetherNet")?,
        );
        let port = udp.local_addr()?.port();
        let primary = local_advertisable_ipv4();
        let bound_addr = SocketAddr::new(primary, port);
        let advertised = if primary.is_loopback() {
            vec![primary]
        } else {
            vec![primary, IpAddr::V4(Ipv4Addr::LOCALHOST)]
        };

        let (mut sans_session, description) =
            SansSession::with_advertised(bound_addr, &advertised, true, Instant::now())
                .map_err(|e| anyhow!("creating LAN NetherNet session: {e}"))?;
        sans_session.set_establish_deadline(timeout);

        let mut conn_id_bytes = [0u8; 8];
        rand::rng().fill_bytes(&mut conn_id_bytes);
        let connection_id = u64::from_le_bytes(conn_id_bytes);

        let (mut sans_conn, signals) = SansConnection::connect(
            sans_session,
            description,
            connection_id,
            remote_network_id.clone(),
            IceMode::Trickle,
        );

        let mut signals_iter = signals.into_iter();
        let offer = signals_iter
            .next()
            .ok_or_else(|| anyhow!("LAN NetherNet Connection::connect produced no offer"))?;

        let offer_data = match sdp_auth {
            Some((signing_key, token)) => {
                augment_sdp_with_multiplayer_token(&offer.data, signing_key, token)?
            }
            None => offer.data,
        };
        let signed_offer = Signal::offer(connection_id, offer_data, remote_network_id.clone());

        let mut sig_stream = lan.signals();
        eprintln!(
            "[friend-join] [LAN 3/4] Sending CONNECTREQUEST (signed={}, conn_id={connection_id}) + {} candidates...",
            sdp_auth.is_some(),
            signals_iter.len()
        );
        lan.signal(signed_offer)
            .await
            .map_err(|e| anyhow!("sending LAN CONNECTREQUEST: {e}"))?;
        for cand in signals_iter {
            lan.signal(cand)
                .await
                .map_err(|e| anyhow!("sending LAN CANDIDATEADD: {e}"))?;
        }

        let mut got_answer = false;
        while !got_answer {
            let sig = tokio::time::timeout_at(deadline, sig_stream.next())
                .await
                .context("timed out waiting for LAN host CONNECTRESPONSE")?
                .ok_or_else(|| anyhow!("LAN signaling stream closed before CONNECTRESPONSE"))?;

            if sig.connection_id != connection_id {
                continue;
            }
            match sig.signal_type {
                SignalType::Answer => {
                    eprintln!("[friend-join] [LAN 3/4] Received CONNECTRESPONSE from LAN host!");
                    sans_conn
                        .handle(ConnectionInput::Signal(sig, Instant::now()))
                        .map_err(|e| anyhow!("applying LAN CONNECTRESPONSE: {e}"))?;
                    got_answer = true;
                }
                SignalType::Candidate => {
                    eprintln!("[friend-join] [LAN 3/4] Received remote CANDIDATEADD (pre-answer)");
                    let _ = sans_conn.handle(ConnectionInput::Signal(sig, Instant::now()));
                }
                SignalType::Error => {
                    eprintln!("[friend-join] [LAN 3/4] Received CONNECTERROR: {}", sig.data);
                    bail!("LAN host rejected NetherNet connection: error {}", sig.data);
                }
                SignalType::Offer => {}
            }
        }

        let (cmd_tx, mut cmd_rx) = mpsc::unbounded_channel::<SessionCmd>();
        let (reliable_tx, reliable_rx) = mpsc::channel::<Bytes>(PACKET_CHANNEL_CAPACITY);
        let (ready_tx, ready_rx) = oneshot::channel::<SocketAddr>();
        let closed = Arc::new(AtomicBool::new(false));

        let sig_cmd_tx = cmd_tx.clone();
        let sig_closed = closed.clone();
        let lan_keepalive = lan.clone();
        let ws_task = tokio::spawn(async move {
            let _keep = lan_keepalive;
            while let Some(sig) = sig_stream.next().await {
                if sig_closed.load(Ordering::SeqCst) {
                    break;
                }
                if sig.connection_id == connection_id
                    && sig.signal_type == SignalType::Candidate
                    && sig_cmd_tx.send(SessionCmd::Signal(sig)).is_err()
                {
                    break;
                }
            }
        });

        let task_closed = closed.clone();
        let task = tokio::spawn(async move {
            let mut buf = vec![0u8; 65536];
            let mut wake = Instant::now() + MAX_IDLE;
            let mut ready_tx = Some(ready_tx);

            // Flush initial ICE checks queued by applying CONNECTRESPONSE.
            while let Some(output) = sans_conn.poll() {
                match output {
                    SessionOutput::Send(data, to) => {
                        let _ = udp.send_to(&data, to).await;
                    }
                    SessionOutput::Wait(wait) => {
                        wake = Instant::now() + wait.min(MAX_IDLE);
                    }
                    _ => {}
                }
            }

            'drive: loop {
                tokio::select! {
                    biased;
                    cmd = cmd_rx.recv() => match cmd {
                        Some(SessionCmd::Send(data, reply)) => {
                            let res = sans_conn
                                .handle(ConnectionInput::Send(
                                    Channel::Reliable,
                                    data,
                                    Instant::now(),
                                ))
                                .map_err(|e| {
                                    TransportLayerError::IOError(io::Error::other(e.to_string()))
                                });
                            let _ = reply.send(res);
                        }
                        Some(SessionCmd::Signal(sig)) => {
                            let _ = sans_conn.handle(ConnectionInput::Signal(sig, Instant::now()));
                        }
                        Some(SessionCmd::Close) | None => {
                            break 'drive;
                        }
                    },
                    received = udp.recv_from(&mut buf) => match received {
                        Ok((n, from)) => {
                            let now = Instant::now();
                            let from = SocketAddr::new(from.ip().to_canonical(), from.port());
                            let _ = sans_conn.handle(ConnectionInput::Packet(
                                buf[..n].into(),
                                from,
                                now,
                            ));
                            for _ in 0..15 {
                                match udp.try_recv_from(&mut buf) {
                                    Ok((m, src)) => {
                                        let src = SocketAddr::new(src.ip().to_canonical(), src.port());
                                        let _ = sans_conn.handle(ConnectionInput::Packet(
                                            buf[..m].into(),
                                            src,
                                            now,
                                        ));
                                    }
                                    Err(_) => break,
                                }
                            }
                        }
                        Err(_) => break 'drive,
                    },
                    _ = tokio::time::sleep_until(wake.into()) => {
                        let _ = sans_conn.handle(ConnectionInput::Timeout(Instant::now()));
                    }
                }

                while let Some(output) = sans_conn.poll() {
                    match output {
                        SessionOutput::Send(data, to) => {
                            let _ = udp.send_to(&data, to).await;
                        }
                        SessionOutput::Event(SessionEvent::Ready) => {
                            let remote = sans_conn
                                .remote_addr()
                                .unwrap_or_else(|| SocketAddr::from(([0, 0, 0, 0], 0)));
                            if let Some(tx) = ready_tx.take() {
                                let _ = tx.send(remote);
                            }
                        }
                        SessionOutput::Event(SessionEvent::Failed) => {
                            eprintln!("[nethernet-lan] SessionEvent::Failed — closing transport");
                            break 'drive;
                        }
                        SessionOutput::Message(Channel::Reliable, data) => {
                            if reliable_tx.send(Bytes::from(data)).await.is_err() {
                                break 'drive;
                            }
                        }
                        SessionOutput::Message(Channel::Unreliable, _) => {}
                        SessionOutput::Wait(wait) => {
                            wake = Instant::now() + wait.min(MAX_IDLE);
                        }
                    }
                }
            }

            task_closed.store(true, Ordering::SeqCst);
        });

        let guard = Arc::new(TaskGuard {
            closed: closed.clone(),
            task,
            ws_task: Some(ws_task),
            rta_task: None,
        });

        eprintln!("[friend-join] [LAN 4/4] Waiting for ICE/DTLS/SCTP data channel ready...");
        let remote_addr = tokio::time::timeout_at(deadline, ready_rx)
            .await
            .context("LAN NetherNet ICE/DTLS/SCTP handshake timed out")?
            .map_err(|_| anyhow!("LAN NetherNet session closed before becoming ready"))?;
        eprintln!("[friend-join] [LAN 4/4] ICE/DTLS/SCTP ready (remote={remote_addr})!");

        Ok(Self {
            cmd_tx,
            reliable_rx,
            remote_addr,
            closed,
            _guard: guard,
        })
    }
}

/// Unified transport backing [`BedrockConnection`].
pub enum BotTransport {
    Standard(TransportLayerConnection),
    XboxNetherNet(XboxNetherNetTransport),
}

impl From<TransportLayerConnection> for BotTransport {
    fn from(conn: TransportLayerConnection) -> Self {
        Self::Standard(conn)
    }
}

impl Transport for BotTransport {
    async fn send(&mut self, batch: &[u8]) -> Result<(), TransportLayerError> {
        match self {
            Self::Standard(conn) => conn.send(batch).await,
            Self::XboxNetherNet(conn) => {
                let (tx, rx) = oneshot::channel();
                conn.cmd_tx
                    .send(SessionCmd::Send(Bytes::copy_from_slice(batch), tx))
                    .map_err(|_| io::Error::from(io::ErrorKind::BrokenPipe))?;
                rx.await
                    .map_err(|_| io::Error::from(io::ErrorKind::BrokenPipe))?
            }
        }
    }

    async fn recv(&mut self) -> Result<Vec<u8>, TransportLayerError> {
        match self {
            Self::Standard(conn) => conn.recv().await,
            Self::XboxNetherNet(conn) => match conn.reliable_rx.recv().await {
                Some(data) => Ok(data.to_vec()),
                None => Err(io::Error::from(io::ErrorKind::UnexpectedEof).into()),
            },
        }
    }

    fn remote_addr(&self) -> SocketAddr {
        match self {
            Self::Standard(conn) => conn.remote_addr(),
            Self::XboxNetherNet(conn) => conn.remote_addr,
        }
    }

    fn max_message_len(&self) -> usize {
        match self {
            Self::Standard(conn) => conn.max_message_len(),
            Self::XboxNetherNet(_) => MAX_MESSAGE_LEN,
        }
    }

    async fn close(&self) {
        match self {
            Self::Standard(conn) => conn.close().await,
            Self::XboxNetherNet(conn) => {
                conn.closed.store(true, Ordering::SeqCst);
                let _ = conn.cmd_tx.send(SessionCmd::Close);
            }
        }
    }

    async fn is_closed(&self) -> bool {
        match self {
            Self::Standard(conn) => conn.is_closed().await,
            Self::XboxNetherNet(conn) => {
                conn.closed.load(Ordering::SeqCst) || conn.cmd_tx.is_closed()
            }
        }
    }
}
