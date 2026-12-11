//! Headless Minecraft Bedrock client foundation.
//!
//! The first supported route is direct NetherNet HTTP signaling. The transport
//! is kept behind this crate so that applications do not depend on its details.

use anyhow::{Context, Result, bail};
use bedrock::auth::{AuthData, AuthPayload, AuthType, ClientData, ConnectionRequest};
use bedrock::network::login::{ClientIdentity, NetworkSettings};
use bedrock::network::tokio::Connection;
use bedrock::network::tokio::transport::{NetherNetConnection, TransportLayerConnection};
use bedrock::protocol::v662::enums::PlayStatus;
use bedrock::protocol::v662::packets::{
    ClientCacheStatusPacket, ClientToServerHandshakePacket, LoginPacket,
    NetworkStackLatencyPacket, RequestNetworkSettingsPacket,
};
use bedrock::protocol::{ProtoVersion, V2259};
use bedrock_services::minecraft::Minecraft;
use nethernet_tokio::{ConnectionConfig, HttpSignaling, NetherClient, ServerIdentity};
use p384::ecdsa::VerifyingKey;
use std::collections::VecDeque;
use std::net::SocketAddr;
use std::sync::Arc;
use std::time::{Duration, SystemTime};
use uuid::Uuid;

mod actors;
mod inventory;
mod navigation;
mod scoreboard;
/// Correlation guard for future inventory transactions.
pub mod inventory_requests;
pub mod skin;
pub use actors::RemoteActor;

/// Bedrock protocol supported by this client.
pub type Protocol = V2259;
pub const GAME_VERSION: &str = Protocol::GAME_VERSION;
pub const PROTOCOL_VERSION: u32 = Protocol::PROTOCOL_VERSION;

/// Connection settings for a direct NetherNet HTTP-signaling server.
#[derive(Clone, Debug)]
pub struct ConnectOptions {
    pub server: SocketAddr,
    pub player_name: String,
    pub game_version: String,
    pub device_id: Option<Uuid>,
    pub timeout: Duration,
    pub resource_pack_policy: resource_packs::ResourcePackPolicy,
}

impl ConnectOptions {
    pub fn new(server: SocketAddr, player_name: impl Into<String>) -> Self {
        Self {
            server,
            player_name: player_name.into(),
            game_version: GAME_VERSION.to_owned(),
            device_id: None,
            timeout: Duration::from_secs(30),
            resource_pack_policy: resource_packs::ResourcePackPolicy::default(),
        }
    }
}

/// A logged-in session. Packets received alongside login success are retained.
pub use session::{BlockVisibility, MINING_REACH, RaycastHit, Session};

/// Server information advertised by a NetherNet HTTP endpoint.
#[derive(Clone, Debug)]
pub struct ServerInfo {
    pub name: String,
    pub game_version: String,
    pub protocol: u32,
    pub player_count: i32,
    pub player_max: i32,
}

/// Local control API credentials (Unix keyfile / env var).
pub mod storage;

/// Read the local control API token (Unix keyfile first, then env var).
pub use storage::api_token;

/// Local account management and Microsoft auth helpers (restore, checkpoint).
pub mod auth;

pub async fn query_server_info(server: SocketAddr, timeout: Duration) -> Result<ServerInfo> {
    let motd = tokio::time::timeout(timeout, NetherNetConnection::query_http(server))
        .await
        .context("server query timed out")?
        .context("NetherNet server query failed")?;
    Ok(ServerInfo {
        name: motd.name,
        game_version: motd.version,
        protocol: motd.protocol,
        player_count: motd.player_count,
        player_max: motd.player_max,
    })
}

/// Query the server information exposed by a NetherNet HTTP endpoint.
pub async fn query_server(server: SocketAddr, timeout: Duration) -> Result<String> {
    let info = query_server_info(server, timeout).await?;
    Ok(format!(
        "{} — {} (protocol {}, players {}/{})",
        info.name, info.game_version, info.protocol, info.player_count, info.player_max
    ))
}

pub(crate) fn build_offline_identity(
    options: &ConnectOptions,
) -> Result<(ClientIdentity, crate::chat::ChatIdentity)> {
    let player_name = options.player_name.trim();
    if player_name.is_empty() {
        bail!("player name must not be empty");
    }

    let client_data = client_data(options, player_name);
    client_data
        .validate()
        .context("invalid offline client metadata")?;
    let identity =
        ClientIdentity::offline(ClientIdentity::generate_key(), player_name, &client_data)
            .context("creating offline Bedrock identity")?;
    let chat_identity = crate::chat::ChatIdentity {
        player_name: player_name.to_owned(),
        xuid: String::new(),
    };
    Ok((identity, chat_identity))
}

/// Connect over NetherNet and perform an offline Bedrock login.
///
/// Offline identity is only suitable for servers that permit it.
pub async fn connect_offline(options: &ConnectOptions) -> Result<Session> {
    let (identity, chat_identity) = build_offline_identity(options)?;
    connect_with_identity(options, &identity, chat_identity).await
}

pub(crate) async fn build_online_identity(
    options: &ConnectOptions,
    services: &mut Minecraft,
) -> Result<(ClientIdentity, crate::chat::ChatIdentity)> {
    let (identity, chat_identity, _token) =
        build_online_identity_with_token(options, services, None).await?;
    Ok((identity, chat_identity))
}

pub(crate) async fn build_online_identity_with_token(
    options: &ConnectOptions,
    services: &mut Minecraft,
    admission_nonce: Option<&str>,
) -> Result<(ClientIdentity, crate::chat::ChatIdentity, String)> {
    let authorization = services.xbox_authorization().await?;
    let chat_identity = crate::chat::ChatIdentity {
        player_name: authorization.gamertag().to_owned(),
        xuid: authorization.xuid().to_owned(),
    };
    let key = ClientIdentity::generate_key();
    let verifying_key = VerifyingKey::from(&key.public_key());
    let token = services
        .multiplayer_token(&verifying_key)
        .await
        .context("obtaining Minecraft multiplayer token")?;
    if !token.valid(services.service_time()) {
        bail!("Minecraft multiplayer token expired before connecting");
    }
    let token_str = token.as_str().to_owned();
    let auth = AuthData {
        auth_type: AuthType::Online,
        auth_payload: AuthPayload::Token(token_str.clone()),
    };
    let mut client_data = client_data(options, &chat_identity.player_name);
    if let Some(nonce) = admission_nonce.filter(|n| !n.is_empty()) {
        client_data.nonce = nonce.to_owned();
    }
    client_data
        .validate()
        .context("invalid authenticated client metadata")?;
    let identity = ClientIdentity::online(key, auth, &client_data)
        .context("creating authenticated Bedrock identity")?;
    let request = modern_online_request(identity.request())?;
    let identity = ClientIdentity::new(identity.key().clone(), request);
    Ok((identity, chat_identity, token_str))
}

/// Mint a Minecraft multiplayer token for the connection's P-384 key and log in.
/// The caller retains the service owner to checkpoint refreshed credentials,
/// including when this function returns an error.
pub async fn connect_online(options: &ConnectOptions, services: &mut Minecraft) -> Result<Session> {
    let (identity, chat_identity) = build_online_identity(options, services).await?;
    connect_with_identity(options, &identity, chat_identity).await
}

/// Supply HTTP-addressed, valid player metadata rather than the generic
/// offline helper's UWP/IP-only defaults. The stable device ID comes from the
/// account cache for authenticated connections.
fn client_data(options: &ConnectOptions, player_name: &str) -> ClientData {
    let device_id = options.device_id.unwrap_or_else(Uuid::new_v4);
    let mut data = ClientData::offline(
        &options.game_version,
        &format!("http://{}:{}", options.server, options.server.port()),
        player_name,
    );
    data.device_os = 1;
    data.device_model = "mcbe-rs".into();
    data.platform_type = 1;
    data.device_id = device_id.simple().to_string();
    data.self_signed_id = device_id.to_string();
    data.current_input_mode = 2;
    data.default_input_mode = 2;
    skin::apply_default(&mut data);
    data.max_view_distance = 16;
    data.memory_tier = 4;
    data
}

/// Token-based Login in current Bedrock carries only AuthenticationType and
/// Token. bedrock-rs adds a legacy Certificate field for token logins; leave
/// the signed client-data JWT intact while dropping that field.
fn modern_online_request(request: &[u8]) -> Result<Vec<u8>> {
    let parsed = ConnectionRequest::parse(request).context("parsing signed login request")?;
    let AuthPayload::Token(token) = parsed.auth.auth_payload else {
        bail!("expected a multiplayer token in online login request");
    };
    let envelope = serde_json::to_vec(&serde_json::json!({
        "AuthenticationType": 0,
        "Token": token,
    }))?;
    let client_data = parsed.client_data.as_bytes();
    let envelope_len = u32::try_from(envelope.len()).context("login certificate too large")?;
    let client_data_len = u32::try_from(client_data.len()).context("client data too large")?;
    let mut bytes = Vec::with_capacity(8 + envelope.len() + client_data.len());
    bytes.extend_from_slice(&envelope_len.to_le_bytes());
    bytes.extend_from_slice(&envelope);
    bytes.extend_from_slice(&client_data_len.to_le_bytes());
    bytes.extend_from_slice(client_data);
    Ok(bytes)
}

async fn connect_with_identity(
    options: &ConnectOptions,
    identity: &ClientIdentity,
    chat_identity: crate::chat::ChatIdentity,
) -> Result<Session> {
    // The server binds the key asserted in NetherNet signaling to the one
    // provided in Login. Do not call NetherNetConnection::connect_http here:
    // it generates an independent key for every transport connection.
    eprintln!("[server-connect] Connecting to Bedrock server {} (player={})...", options.server, chat_identity.player_name);
    let signaling = HttpSignaling::new(rand::random::<u64>().to_string())?;
    let transport_identity = signaling_identity(identity)?;
    let config = ConnectionConfig {
        identity: Some(Arc::new(transport_identity)),
        ..Default::default()
    };
    let client = tokio::time::timeout(
        options.timeout,
        NetherClient::connect_with(signaling, format!("http://{}", options.server), config),
    )
    .await
    .context("NetherNet connection timed out")?
    .context("NetherNet connection failed")?;
    eprintln!("[server-connect] NetherNet transport ready; starting Bedrock login...");
    let transport = NetherNetConnection::accepted(client.into_accepted()).await;
    let connection = Connection::<Protocol, transport::BotTransport>::from_transport_conn(
        transport::BotTransport::Standard(TransportLayerConnection::NetherNet(transport)),
    );
    let session = complete_login(connection, identity, chat_identity, options).await?;
    eprintln!("[server-connect] Bedrock login succeeded!");
    Ok(session)
}

pub(crate) async fn complete_login(
    mut connection: transport::BedrockConnection,
    identity: &ClientIdentity,
    chat_identity: crate::chat::ChatIdentity,
    options: &ConnectOptions,
) -> Result<Session> {
    let deadline = tokio::time::Instant::now() + options.timeout;
    let pending = login(&mut connection, identity, deadline).await?;

    connection
        .send(&[Protocol::ClientCacheStatusPacket(Box::new(
            ClientCacheStatusPacket {
                is_cache_supported: false,
            },
        ))])
        .await
        .context("declaring no client chunk cache")?;

    Ok(Session::new_with_policy(
        connection,
        pending,
        chat_identity,
        options.resource_pack_policy,
    ))
}

pub(crate) fn signaling_identity(identity: &ClientIdentity) -> Result<ServerIdentity> {
    let key = p384::ecdsa::SigningKey::from(identity.key().clone());
    ServerIdentity::from_key(
        key,
        "self",
        SystemTime::now(),
        Some(Duration::from_secs(24 * 60 * 60)),
    )
    .context("creating NetherNet identity for the Bedrock login key")
}

async fn login(
    connection: &mut transport::BedrockConnection,
    identity: &ClientIdentity,
    deadline: tokio::time::Instant,
) -> Result<VecDeque<Protocol>> {
    let protocol_version = Protocol::PROTOCOL_VERSION.cast_signed();
    eprintln!("[bedrock-login] Sending RequestNetworkSettings (protocol={protocol_version})...");
    tokio::time::timeout_at(
        deadline,
        connection.send(&[Protocol::RequestNetworkSettingsPacket(Box::new(
            RequestNetworkSettingsPacket {
                client_network_version: protocol_version,
            },
        ))]),
    )
    .await
    .context("timed out sending RequestNetworkSettings")??;

    let mut pending = VecDeque::new();
    let settings = receive_before(
        connection,
        &mut pending,
        deadline,
        "NetworkSettings response",
    )
    .await?;
    let Protocol::NetworkSettingsPacket(settings) = settings else {
        if let Protocol::PlayStatusPacket(status) = settings {
            match status.status {
                PlayStatus::LoginFailedClientOld => {
                    bail!(
                        "プロトコルバージョン不一致 (LoginFailedClientOld): ホストの方が新しい Minecraft バージョンです (mcbe-rs は protocol {} / v{} 対応)",
                        PROTOCOL_VERSION,
                        GAME_VERSION
                    );
                }
                PlayStatus::LoginFailedServerOld => {
                    bail!(
                        "プロトコルバージョン不一致 (LoginFailedServerOld): ホストの方が古い Minecraft バージョンです (mcbe-rs は protocol {} / v{} 対応)",
                        PROTOCOL_VERSION,
                        GAME_VERSION
                    );
                }
                other => bail!("Bedrock login rejected before NetworkSettings: {other:?}"),
            }
        }
        bail!("expected NetworkSettingsPacket, received {settings:?}");
    };
    eprintln!(
        "[bedrock-login] Received NetworkSettings (compression={:?}, threshold={}); sending LoginPacket...",
        settings.compression_algorithm, settings.compression_threshold
    );
    let settings = NetworkSettings::from_wire(
        settings.compression_algorithm as u16,
        settings.compression_threshold,
    )?;
    connection.enable_compression(settings.compression);

    let request_len = identity.request().len();
    tokio::time::timeout_at(
        deadline,
        connection.send(&[Protocol::LoginPacket(Box::new(LoginPacket {
            client_network_version: protocol_version,
            connection_request: identity.request().to_vec(),
        }))]),
    )
    .await
    .context("timed out sending Login")??;
    eprintln!("[bedrock-login] LoginPacket sent (request={request_len} bytes); waiting for server response...");

    let mut awaiting = "first server response after Login";
    loop {
        match receive_before(connection, &mut pending, deadline, awaiting).await? {
            Protocol::ServerToClientHandshakePacket(handshake) => {
                eprintln!("[bedrock-login] Received ServerToClientHandshake; sending ClientToServerHandshake...");
                // NetherNet already encrypts traffic with DTLS. The dedicated
                // server still sends a signed handshake, but its subsequent
                // Bedrock batches use no additional application-layer cipher.
                identity.finish_encryption(&handshake.handshake_web_token)?;
                tokio::time::timeout_at(
                    deadline,
                    connection.send(&[Protocol::ClientToServerHandshakePacket(Box::new(
                        ClientToServerHandshakePacket {},
                    ))]),
                )
                .await
                .context("timed out sending ClientToServerHandshake")??;
                awaiting = "login status after encryption handshake";
            }
            Protocol::PlayStatusPacket(packet) => match packet.status {
                PlayStatus::LoginSuccess => {
                    eprintln!("[bedrock-login] Received PlayStatus::LoginSuccess!");
                    return Ok(pending);
                }
                status => bail!("Bedrock login rejected: {status:?}"),
            },
            Protocol::DisconnectPacket(packet) => {
                eprintln!("[bedrock-login] Received DisconnectPacket: reason={:?}, message={:?}", packet.reason, packet.message);
                bail!("server disconnected during login: {:?}", packet.message);
            }
            Protocol::NetworkStackLatencyPacket(latency) => {
                if latency.is_from_server {
                    tokio::time::timeout_at(
                        deadline,
                        connection.send(&[Protocol::NetworkStackLatencyPacket(Box::new(
                            NetworkStackLatencyPacket {
                                creation_time: latency.creation_time,
                                is_from_server: false,
                            },
                        ))]),
                    )
                    .await
                    .context("timed out echoing NetworkStackLatency during login")??;
                }
            }
            Protocol::PacketViolationWarningPacket(packet) => {
                eprintln!(
                    "[bedrock-login] Received PacketViolationWarning: id={:?}, severity={:?}, context={:?}",
                    packet.violating_packet_id, packet.violation_severity, packet.violation_context
                );
                bail!(
                    "server rejected the {:?} packet ({:?}): {}. The server could not parse or accept this Login request; check protocol and authentication compatibility",
                    packet.violating_packet_id,
                    packet.violation_severity,
                    packet.violation_context
                );
            }
            other => {
                eprintln!("[bedrock-login] Received unexpected packet during login: {other:?}");
                bail!("unexpected packet during Bedrock login: {other:?}");
            }
        }
    }
}

async fn receive_before(
    connection: &mut transport::BedrockConnection,
    pending: &mut VecDeque<Protocol>,
    deadline: tokio::time::Instant,
    stage: &str,
) -> Result<Protocol> {
    tokio::time::timeout_at(deadline, next_packet(connection, pending))
        .await
        .with_context(|| format!("timed out waiting for {stage}"))?
}

async fn next_packet(
    connection: &mut transport::BedrockConnection,
    pending: &mut VecDeque<Protocol>,
) -> Result<Protocol> {
    use bedrock::protocol::codec::{PacketHeader, ProtoCodec};
    loop {
        if let Some(packet) = pending.pop_front() {
            return Ok(packet);
        }
        let raw_batch = match connection.recv_batch().await {
            Ok(batch) => batch,
            Err(err) => {
                eprintln!("[bedrock-login] connection.recv_batch() error during login: {err:?}");
                return Err(err).context("receiving login packets");
            }
        };
        let frames = bedrock::network::codec::split_batch(&raw_batch)
            .context("splitting login packet batch")?;
        for frame in frames {
            match bedrock::network::codec::decode_packet::<Protocol>(
                frame,
                bedrock::network::codec::UnreadBytes::Warn,
            ) {
                Ok((_, pkt)) => pending.push_back(pkt),
                Err(err) => {
                    let packet_id =
                        PacketHeader::deserialize(&mut std::io::Cursor::new(frame))
                            .map(|h| h.packet_id)
                            .unwrap_or(0);
                    if packet_id == 5
                        && let Ok(info) = crate::lifecycle::decode_disconnect_tolerant(frame)
                    {
                        eprintln!(
                            "[bedrock-login] Received DisconnectPacket (reason_code={}, message={:?})",
                            info.reason_code, info.message
                        );
                        bail!(
                            "server disconnected during login (reason {}): {:?}",
                            info.reason_code,
                            info.message
                        );
                    }
                    eprintln!(
                        "[bedrock-login] packet decode error (id={packet_id}): {err:?}"
                    );
                    return Err(err).context("decoding login packet");
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn empty_player_name_fails_before_connecting() {
        let options = ConnectOptions::new("127.0.0.1:19132".parse().unwrap(), "  ");
        let error = connect_offline(&options)
            .await
            .err()
            .expect("invalid name must fail");
        assert!(error.to_string().contains("player name"));
    }

    #[test]
    fn online_identity_uses_token_envelope() {
        let key = ClientIdentity::generate_key();
        let client_data = ClientData::offline(GAME_VERSION, "127.0.0.1:19132", "Alex");
        let auth = AuthData {
            auth_type: AuthType::Online,
            auth_payload: AuthPayload::Token("sample.token.value".to_owned()),
        };
        let identity = ClientIdentity::online(key, auth.clone(), &client_data).unwrap();
        let request = ConnectionRequest::parse(identity.request()).unwrap();
        assert_eq!(request.auth, auth);
        assert!(!request.client_data.is_empty());
    }

    #[test]
    fn modern_online_request_keeps_signed_data_and_omits_certificate() {
        let key = ClientIdentity::generate_key();
        let client_data = ClientData::offline(GAME_VERSION, "127.0.0.1:19132", "Alex");
        let auth = AuthData {
            auth_type: AuthType::Online,
            auth_payload: AuthPayload::Token("sample.token.value".to_owned()),
        };
        let identity = ClientIdentity::online(key, auth.clone(), &client_data).unwrap();
        let original = ConnectionRequest::parse(identity.request()).unwrap();

        let adjusted = modern_online_request(identity.request()).unwrap();
        let parsed = ConnectionRequest::parse(&adjusted).unwrap();
        let len = u32::from_le_bytes(adjusted[..4].try_into().unwrap()) as usize;
        let envelope: serde_json::Value = serde_json::from_slice(&adjusted[4..4 + len]).unwrap();

        assert_eq!(parsed.auth, auth);
        assert_eq!(parsed.client_data, original.client_data);
        assert_eq!(envelope.as_object().unwrap().len(), 2);
        assert!(envelope.get("Certificate").is_none());
        assert_eq!(envelope["AuthenticationType"], 0);
        assert_eq!(envelope["Token"], "sample.token.value");
    }

    #[test]
    fn signaling_and_login_use_the_same_public_key() {
        let key = ClientIdentity::generate_key();
        let client_data = ClientData::offline(GAME_VERSION, "127.0.0.1:19132", "Alex");
        let identity = ClientIdentity::offline(key, "Alex", &client_data).unwrap();
        let signaling = signaling_identity(&identity).unwrap();
        assert_eq!(
            signaling.verifying_key(),
            &VerifyingKey::from(&identity.key().public_key())
        );
    }

    #[test]
    fn http_login_metadata_uses_selected_server_and_stable_device() {
        let device_id = Uuid::new_v4();
        let mut options = ConnectOptions::new("127.0.0.1:19132".parse().unwrap(), "Alex");
        options.game_version = GAME_VERSION.into();
        options.device_id = Some(device_id);
        let data = client_data(&options, "Alex");
        data.validate().unwrap();
        assert_eq!(data.server_address, "http://127.0.0.1:19132:19132");
        assert_eq!(data.game_version, GAME_VERSION);
        assert_eq!(data.device_id, device_id.simple().to_string());
        assert_eq!(data.self_signed_id, device_id.to_string());
    }
}

/// Chat text utilities.
pub mod chat;

/// Session events and updates.
pub mod events;

/// Physics and collision helpers.
pub mod physics;

/// Game registry: block states, shapes, and palette.
pub mod registry;

/// Version and protocol helpers.
pub mod version;

/// Global session state and block data.
pub mod state;

/// World initialization and player setup.
pub mod world_init;

/// Player snapshot and connection events.
pub mod connection;

/// Player connection events and lifecycle.
pub mod session;

/// Session movement and control commands.
pub mod control;

/// Session state machine and lifecycle.
pub mod lifecycle;

/// Block world / sub-chunk storage and collision.
pub mod subchunk;

/// Behavior Pack, Resource Pack, and server custom-block loader (`bedrock::addon`).
pub mod packs;

/// Server resource-pack negotiation and optional chunked downloader.
pub mod resource_packs;
pub use resource_packs::ResourcePackPolicy;

/// Bedrock LevelDB world reader (`bedrock::level`).
pub mod level_world;

/// Unified Bedrock transport (HTTP/LAN NetherNet, RakNet, Xbox Live Friend World WebRTC).
pub mod transport;

/// Xbox Live & LAN Friend World discovery and joining.
pub mod friends;
pub use friends::{
    FriendTransport, FriendWorld, FriendWorldSource, FriendWorldTarget, connect_friend_world,
    find_friend_world, list_lan_worlds, list_xbox_friend_worlds,
};

/// Xbox Live Online Presence heartbeat for keeping the account shown as Online.
pub mod presence;
pub use presence::{OnlinePresenceHandle, update_online_presence};
