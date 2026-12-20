//! Xbox Live Friend World & LAN NetherNet world discovery and joining.

use anyhow::{Context, Result, anyhow};
use base64::{Engine as _, engine::general_purpose::STANDARD};
use bedrock::network::tokio::Connection;
use bedrock_services::minecraft::{Minecraft, SERVICE_CONFIG_ID};
use bedrock_services::xbox::{
    mpsd::{JoinOutcome, MemberData},
    notifications::Actor,
    rta,
    social::{Activity, PeopleList, ProfileDetail},
};
use futures_util::{SinkExt, StreamExt};
use nethernet_tokio::{LanConfig, LanSignaling};
use rand::Rng;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{HashMap, HashSet};
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::task::JoinHandle;
use tokio_tungstenite::tungstenite::Message as WsMessage;
use uuid::Uuid;

use crate::transport::{BotTransport, XboxNetherNetTransport, connect_tls_websocket_with_headers};
use crate::{
    ConnectOptions, GAME_VERSION, PROTOCOL_VERSION, Protocol, Session, build_offline_identity,
    build_online_identity_with_token, complete_login,
};

/// Where a discovered friend world came from.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FriendWorldSource {
    XboxLive,
    XboxInvite,
    Lan,
}

/// Transport mechanism used to connect to a friend world.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FriendTransport {
    NetherNetXbox,
    NetherNetLan,
    DirectServer,
}

/// Summary of a joinable (or visible) friend / LAN world.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct FriendWorld {
    pub source: FriendWorldSource,
    pub host_name: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub host_xuid: Option<String>,
    pub world_name: String,
    pub player_count: u32,
    pub max_players: u32,
    pub version: String,
    pub protocol: u32,
    pub transport: FriendTransport,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub nethernet_id: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub pmsg_id: Option<Uuid>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub handle_id: Option<Uuid>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub direct_addr: Option<SocketAddr>,
    pub joinable: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub joinability: Option<String>,
    #[serde(default)]
    pub invited: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub invited_by: Option<String>,
}

/// Resolved connection target for joining a friend world.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum FriendWorldTarget {
    XboxLive {
        nethernet_id: String,
        pmsg_id: Uuid,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        handle_id: Option<Uuid>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        host_name: Option<String>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        world_name: Option<String>,
    },
    Lan {
        network_id: String,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        addr: Option<SocketAddr>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        host_name: Option<String>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        world_name: Option<String>,
    },
    Direct {
        addr: SocketAddr,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        host_name: Option<String>,
        #[serde(default, skip_serializing_if = "Option::is_none")]
        world_name: Option<String>,
    },
}

impl FriendWorld {
    /// Convert this discovered world into a connectable [`FriendWorldTarget`], if possible.
    pub fn to_target(&self) -> Option<FriendWorldTarget> {
        match self.transport {
            FriendTransport::NetherNetXbox => Some(FriendWorldTarget::XboxLive {
                nethernet_id: self.nethernet_id.clone()?,
                pmsg_id: self.pmsg_id?,
                handle_id: self.handle_id,
                host_name: Some(self.host_name.clone()),
                world_name: Some(self.world_name.clone()),
            }),
            FriendTransport::NetherNetLan => Some(FriendWorldTarget::Lan {
                network_id: self.nethernet_id.clone()?,
                addr: self.direct_addr,
                host_name: Some(self.host_name.clone()),
                world_name: Some(self.world_name.clone()),
            }),
            FriendTransport::DirectServer => Some(FriendWorldTarget::Direct {
                addr: self.direct_addr?,
                host_name: Some(self.host_name.clone()),
                world_name: Some(self.world_name.clone()),
            }),
        }
    }
}

fn json_u32(value: Option<&Value>) -> Option<u32> {
    let v = value?;
    v.as_u64()
        .and_then(|n| u32::try_from(n).ok())
        .or_else(|| v.as_str()?.trim().parse::<u32>().ok())
}

fn json_string_or_u64(value: Option<&Value>) -> Option<String> {
    let v = value?;
    if let Some(s) = v.as_str() {
        let trimmed = s.trim();
        if !trimmed.is_empty() {
            return Some(trimmed.to_owned());
        }
    }
    v.as_u64().map(|n| n.to_string())
}

fn json_uuid(value: Option<&Value>) -> Option<Uuid> {
    let s = value?.as_str()?.trim();
    Uuid::parse_str(s).ok().filter(|u| !u.is_nil())
}

fn actor_display_name(actor: &Actor) -> Option<String> {
    for candidate in [
        actor.unique_modern_gamertag.as_str(),
        actor.classic_gamertag.as_str(),
        actor.modern_gamertag.as_str(),
        actor.name.as_str(),
    ] {
        let trimmed = candidate.trim();
        if !trimmed.is_empty() {
            return Some(trimmed.to_owned());
        }
    }
    None
}

/// Shared parser for Minecraft Bedrock MPSD `properties.custom` world metadata.
#[allow(clippy::too_many_arguments)]
pub fn parse_world_custom_properties(
    custom: &Value,
    source: FriendWorldSource,
    handle_id: Option<Uuid>,
    owner_xuid: Option<String>,
    closed: bool,
    join_restriction: Option<String>,
    friend_names: &HashMap<String, String>,
    invited: bool,
    invited_by: Option<String>,
) -> Option<FriendWorld> {
    let owner_xuid = owner_xuid.or_else(|| json_string_or_u64(custom.get("ownerId")));

    let host_name = custom
        .get("hostName")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned)
        .or_else(|| {
            owner_xuid
                .as_deref()
                .and_then(|xuid| friend_names.get(xuid).cloned())
        })
        .or_else(|| invited_by.clone())
        .unwrap_or_else(|| "Unknown Host".to_owned());

    let world_name = custom
        .get("worldName")
        .and_then(Value::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_owned)
        .unwrap_or_else(|| format!("{host_name}'s World"));

    let player_count = json_u32(custom.get("MemberCount"))
        .or_else(|| json_u32(custom.get("memberCount")))
        .unwrap_or(1);
    let max_players = json_u32(custom.get("MaxMemberCount"))
        .or_else(|| json_u32(custom.get("maxMemberCount")))
        .unwrap_or(8);

    let version = custom
        .get("version")
        .or_else(|| custom.get("Version"))
        .and_then(Value::as_str)
        .unwrap_or(GAME_VERSION)
        .to_owned();
    let protocol = json_u32(custom.get("protocol"))
        .or_else(|| json_u32(custom.get("Protocol")))
        .unwrap_or(PROTOCOL_VERSION);

    let mut nethernet_id = json_string_or_u64(custom.get("netherNetId"))
        .or_else(|| json_string_or_u64(custom.get("NetherNetId")));
    let mut pmsg_id: Option<Uuid> = json_uuid(custom.get("PmsgId"))
        .or_else(|| json_uuid(custom.get("pmsgId")));
    let mut direct_addr: Option<SocketAddr> = None;

    if let Some(connections) = custom
        .get("SupportedConnections")
        .or_else(|| custom.get("supportedConnections"))
        .and_then(Value::as_array)
    {
        for entry in connections {
            if nethernet_id.is_none() {
                nethernet_id = json_string_or_u64(entry.get("NetherNetId"))
                    .or_else(|| json_string_or_u64(entry.get("netherNetId")));
            }
            if pmsg_id.is_none() {
                pmsg_id = json_uuid(entry.get("PmsgId"))
                    .or_else(|| json_uuid(entry.get("pmsgId")));
            }
            if direct_addr.is_none()
                && let (Some(ip_str), Some(port)) = (
                    entry
                        .get("HostIpAddress")
                        .or_else(|| entry.get("hostIpAddress"))
                        .and_then(Value::as_str),
                    json_u32(entry.get("HostPort").or_else(|| entry.get("hostPort")))
                        .and_then(|p| u16::try_from(p).ok()),
                )
                && let Ok(ip) = ip_str.trim().parse::<IpAddr>()
                && !ip.is_unspecified()
                && port > 0
            {
                direct_addr = Some(SocketAddr::new(ip, port));
            }
        }
    }

    let transport = if nethernet_id.is_some() && pmsg_id.is_some() {
        FriendTransport::NetherNetXbox
    } else if direct_addr.is_some() {
        FriendTransport::DirectServer
    } else if nethernet_id.is_some() {
        FriendTransport::NetherNetLan
    } else {
        return None;
    };

    let joinability = custom
        .get("Joinability")
        .or_else(|| custom.get("joinability"))
        .and_then(Value::as_str)
        .map(str::to_owned)
        .or(join_restriction);

    let has_capacity = max_players == 0 || player_count < max_players;
    // Invite-only worlds are joinable when the player holds a valid invitation handle.
    let joinable = if invited {
        !closed && has_capacity
    } else {
        !closed
            && has_capacity
            && !matches!(
                joinability.as_deref(),
                Some("none" | "invite_only" | "closed")
            )
    };

    Some(FriendWorld {
        source,
        host_name,
        host_xuid: owner_xuid,
        world_name,
        player_count,
        max_players,
        version,
        protocol,
        transport,
        nethernet_id,
        pmsg_id,
        handle_id,
        direct_addr,
        joinable,
        joinability,
        invited,
        invited_by,
    })
}

/// Parse a raw Xbox Live MPSD `Activity` into a [`FriendWorld`].
pub fn parse_activity_friend_world(
    activity: &Activity,
    friend_names: &HashMap<String, String>,
) -> Option<FriendWorld> {
    let custom = activity.custom_properties.as_ref()?;
    let closed = activity
        .related_info
        .as_ref()
        .and_then(|info| info.closed)
        .unwrap_or(false);
    let join_restriction = activity
        .related_info
        .as_ref()
        .and_then(|info| info.join_restriction.clone());
    parse_world_custom_properties(
        custom,
        FriendWorldSource::XboxLive,
        activity.id,
        activity.owner_xuid.clone(),
        closed,
        join_restriction,
        friend_names,
        false,
        None,
    )
}

/// Query Xbox Live for joinable friend worlds AND pending invite-only game invitations.
pub async fn list_xbox_friend_worlds(services: &mut Minecraft) -> Result<Vec<FriendWorld>> {
    let mut friend_names = HashMap::new();
    if let Ok(friends) = services
        .social()
        .people(PeopleList::Friends, ProfileDetail::Full)
        .await
    {
        for user in friends {
            let name = if !user.gamertag.is_empty() {
                user.gamertag
            } else if !user.display_name.is_empty() {
                user.display_name
            } else {
                continue;
            };
            if !user.xuid.is_empty() {
                friend_names.insert(user.xuid, name);
            }
        }
    }

    let mut activities = services
        .social()
        .activities(SERVICE_CONFIG_ID, &[])
        .await
        .context("querying Xbox Live multiplayer activities")?;

    // Some Xbox Live accounts return 0 rows for the `people` moniker even when friends
    // are actively hosting joinable worlds; fall back to explicit friend XUID batches.
    if activities.is_empty() && !friend_names.is_empty() {
        let all_xuids: Vec<String> = friend_names.keys().cloned().collect();
        for chunk in all_xuids.chunks(50) {
            let refs: Vec<&str> = chunk.iter().map(String::as_str).collect();
            if let Ok(batch) = services.social().activities(SERVICE_CONFIG_ID, &refs).await {
                activities.extend(batch);
            }
        }
    }

    eprintln!(
        "[friends] Xbox Live query: {} friends, {} active world activities",
        friend_names.len(),
        activities.len()
    );

    let mut worlds = Vec::new();
    let mut handle_index: HashMap<Uuid, usize> = HashMap::new();
    for activity in &activities {
        if let Some(world) = parse_activity_friend_world(activity, &friend_names) {
            if let Some(h) = world.handle_id {
                handle_index.insert(h, worlds.len());
            }
            worlds.push(world);
        } else {
            let keys: Vec<&str> = activity
                .custom_properties
                .as_ref()
                .and_then(Value::as_object)
                .map(|m| m.keys().map(String::as_str).collect())
                .unwrap_or_default();
            eprintln!(
                "[friends] Skipped Xbox activity (id={:?}, owner={:?}, custom_keys={keys:?})",
                activity.id, activity.owner_xuid
            );
        }
    }

    // Also inspect the Xbox Live Game Invitations inbox so invite-only friend worlds appear.
    let now = services.service_time();
    if let Ok(inbox) = services.notifications().game_invites().await {
        let mut seen_handles = HashSet::new();
        for invite in inbox.invites {
            for action in invite.actions {
                if action.launch_info.expires <= now {
                    continue;
                }
                let handle = action.launch_info.handle;
                if handle.is_nil() || !seen_handles.insert(handle) {
                    continue;
                }
                let inviter = actor_display_name(&action.actor).or_else(|| {
                    if !action.actor.id.is_empty() {
                        friend_names.get(&action.actor.id).cloned()
                    } else {
                        None
                    }
                });

                if let Some(&idx) = handle_index.get(&handle) {
                    worlds[idx].invited = true;
                    worlds[idx].source = FriendWorldSource::XboxInvite;
                    if worlds[idx].invited_by.is_none() {
                        worlds[idx].invited_by = inviter;
                    }
                    if worlds[idx].max_players == 0
                        || worlds[idx].player_count < worlds[idx].max_players
                    {
                        worlds[idx].joinable = true;
                    }
                    continue;
                }

                if let Ok(session) = services.mpsd().read_handle(handle).await {
                    let desc = session.description();
                    let closed = desc
                        .properties
                        .as_ref()
                        .and_then(|p| p.system.as_ref())
                        .and_then(|s| s.get("closed"))
                        .and_then(Value::as_bool)
                        .unwrap_or(false);
                    let join_restriction = desc
                        .properties
                        .as_ref()
                        .and_then(|p| p.system.as_ref())
                        .and_then(|s| s.get("joinRestriction"))
                        .and_then(Value::as_str)
                        .map(str::to_owned);
                    if let Some(custom) = desc.properties.as_ref().and_then(|p| p.custom.as_ref())
                        && let Some(world) = parse_world_custom_properties(
                            custom,
                            FriendWorldSource::XboxInvite,
                            Some(handle),
                            None,
                            closed,
                            join_restriction,
                            &friend_names,
                            true,
                            inviter,
                        )
                    {
                        handle_index.insert(handle, worlds.len());
                        worlds.push(world);
                    }
                }
            }
        }
    }

    Ok(worlds)
}

/// Discover Minecraft Bedrock LAN worlds broadcasting over NetherNet UDP discovery.
pub async fn list_lan_worlds(timeout: Duration) -> Result<Vec<FriendWorld>> {
    let local_id: u64 = rand::random();
    let bind_addr = SocketAddr::new(IpAddr::V4(Ipv4Addr::UNSPECIFIED), 0);
    let lan = LanSignaling::new(local_id, bind_addr)
        .await
        .context("starting LAN NetherNet discovery")?;

    tokio::time::sleep(timeout.clamp(Duration::from_millis(200), Duration::from_secs(5))).await;

    let discovered = lan.discover().await;
    let mut worlds = Vec::with_capacity(discovered.len());
    for (network_id, data) in discovered {
        let addr = lan.get_address(network_id).await;
        let host_name = if !data.server_name.is_empty() {
            data.server_name.clone()
        } else {
            format!("LAN Host {network_id}")
        };
        let world_name = if !data.level_name.is_empty() {
            data.level_name.clone()
        } else {
            host_name.clone()
        };
        let player_count = u32::try_from(data.player_count).unwrap_or(0);
        let max_players = u32::try_from(data.max_player_count).unwrap_or(8);
        worlds.push(FriendWorld {
            source: FriendWorldSource::Lan,
            host_name,
            host_xuid: None,
            world_name,
            player_count,
            max_players,
            version: GAME_VERSION.to_owned(),
            protocol: PROTOCOL_VERSION,
            transport: FriendTransport::NetherNetLan,
            nethernet_id: Some(network_id.to_string()),
            pmsg_id: None,
            handle_id: None,
            direct_addr: addr,
            joinable: max_players == 0 || player_count < max_players,
            joinability: Some("lan".to_owned()),
            invited: false,
            invited_by: None,
        });
    }

    lan.shutdown().await;
    Ok(worlds)
}

/// Find a matching friend world by host name, world name, or NetherNet ID (case-insensitive).
pub fn find_friend_world<'a>(worlds: &'a [FriendWorld], query: &str) -> Option<&'a FriendWorld> {
    let needle = query.trim().to_ascii_lowercase();
    if needle.is_empty() {
        return None;
    }
    worlds.iter().find(|w| {
        w.nethernet_id
            .as_deref()
            .is_some_and(|id| id.eq_ignore_ascii_case(&needle))
            || w.host_name.to_ascii_lowercase() == needle
            || w.world_name.to_ascii_lowercase() == needle
    }).or_else(|| {
        worlds.iter().find(|w| {
            w.host_name.to_ascii_lowercase().contains(&needle)
                || w.world_name.to_ascii_lowercase().contains(&needle)
        })
    })
}

/// Connect to Xbox Live RTA, subscribe to the MPSD session directory, and join `handle`.
/// Returns a background keepalive task holding the RTA WebSocket open so Xbox Live keeps
/// our session membership active (required for invite-only friend worlds).
async fn join_mpsd_handle_with_rta(
    services: &mut Minecraft,
    handle: Uuid,
    timeout: Duration,
) -> Result<(JoinHandle<()>, Option<String>)> {
    let mut key_bytes = [0u8; 16];
    rand::rng().fill_bytes(&mut key_bytes);
    let ws_key = STANDARD.encode(key_bytes);

    let mut upgrade_headers = http::HeaderMap::new();
    upgrade_headers.insert("host", http::HeaderValue::from_static("rta.xboxlive.com"));
    upgrade_headers.insert("upgrade", http::HeaderValue::from_static("websocket"));
    upgrade_headers.insert("connection", http::HeaderValue::from_static("Upgrade"));
    upgrade_headers.insert("sec-websocket-version", http::HeaderValue::from_static("13"));
    upgrade_headers.insert(
        "sec-websocket-protocol",
        http::HeaderValue::from_static("rta.xboxlive.com.V2"),
    );
    upgrade_headers.insert(
        "sec-websocket-key",
        http::HeaderValue::from_str(&ws_key).context("encoding RTA sec-websocket-key")?,
    );

    eprintln!("[friend-join] [1/6] Joining MPSD handle {handle} via Xbox Live RTA...");
    let generation = rta::Generation::new(1).context("creating RTA generation")?;
    let mut rta_req = services
        .rta_connection(generation, upgrade_headers)
        .await
        .context("acquiring signed Xbox Live RTA upgrade request")?;

    let mut ws = connect_tls_websocket_with_headers(rta_req.url().as_str(), rta_req.headers())
        .await
        .context("connecting Xbox Live RTA WebSocket")?;
    eprintln!("[friend-join] [1/6] RTA WebSocket connected; subscribing to session directory...");

    let mut rta_conn = rta_req.start().context("starting RTA connection state")?;
    let now = Instant::now();
    let (sub_id, sub_frame) = rta_conn
        .subscribe(rta::Resource::session_directory(), now, now + timeout)
        .context("preparing RTA session directory subscription")?;

    ws.send(WsMessage::Text(sub_frame.as_str().to_owned().into()))
        .await
        .context("sending RTA session directory subscribe frame")?;

    let deadline = tokio::time::Instant::now() + timeout;
    let binding = loop {
        let msg = tokio::time::timeout_at(deadline, ws.next())
            .await
            .context("timed out waiting for Xbox Live RTA session directory binding")?
            .ok_or_else(|| anyhow!("Xbox Live RTA WebSocket closed before subscribing"))?
            .context("Xbox Live RTA WebSocket read error")?;
        let WsMessage::Text(text) = msg else {
            continue;
        };
        let events = rta_conn
            .receive(rta_conn.epoch(), text.as_bytes(), Instant::now())
            .context("decoding Xbox Live RTA message")?;
        let mut ready = None;
        for ev in events {
            if let rta::Event::Subscribed { subscription, .. } = ev
                && subscription == sub_id
            {
                ready = Some(
                    rta_conn
                        .directory_binding(sub_id, Uuid::new_v4())
                        .context("extracting MPSD binding from RTA subscription")?,
                );
            }
        }
        if let Some(binding) = ready {
            break binding;
        }
    };

    let mut attempt = services
        .mpsd()
        .join_attempt(handle, binding, MemberData::default())
        .context("creating MPSD handle join attempt")?;
    let mut joined_session = None;
    loop {
        match services
            .mpsd()
            .join(&mut attempt)
            .await
            .context("joining Xbox Live MPSD handle")?
        {
            JoinOutcome::Joined(session) => {
                eprintln!("[friend-join] [1/6] Joined MPSD session handle successfully.");
                joined_session = Some(session);
                break;
            }
            JoinOutcome::Precondition { retry_after, .. } => {
                tokio::time::sleep(retry_after).await;
            }
            JoinOutcome::Exhausted => {
                return Err(anyhow!("MPSD handle join exhausted retries"));
            }
            _ => break,
        }
    }

    // Wait briefly for the friend host to admit our XUID by publishing an admission nonce
    // into MPSD `properties.custom.nonces[our_xuid]` (notified via RTA SessionsChanged).
    let mut admission_nonce: Option<String> = None;
    if let Some(mut session) = joined_session {
        let our_xuid = services
            .xbox_authorization()
            .await
            .map(|a| a.xuid().to_owned())
            .unwrap_or_default();
        let extract_nonce = |s: &bedrock_services::xbox::mpsd::Session, xuid: &str| -> Option<String> {
            let custom = s.description().properties.as_ref()?.custom.as_ref()?;
            if !xuid.is_empty() {
                if let Some(v) = custom
                    .get("nonces")
                    .and_then(|n| n.get(xuid))
                    .and_then(Value::as_str)
                    .filter(|v| !v.is_empty())
                {
                    return Some(v.to_owned());
                }
            }
            custom
                .get("nonce")
                .and_then(Value::as_str)
                .filter(|v| !v.is_empty())
                .map(str::to_owned)
        };
        admission_nonce = extract_nonce(&session, &our_xuid);
        if admission_nonce.is_none() && !our_xuid.is_empty() {
            eprintln!("[friend-join] [1/6] Waiting for host MPSD admission nonce...");
            let admit_deadline = tokio::time::Instant::now() + Duration::from_secs(8);
            while tokio::time::Instant::now() < admit_deadline {
                match tokio::time::timeout(Duration::from_millis(600), ws.next()).await {
                    Ok(Some(Ok(WsMessage::Text(text)))) => {
                        if let Ok(events) =
                            rta_conn.receive(rta_conn.epoch(), text.as_bytes(), Instant::now())
                        {
                            let changed = events
                                .iter()
                                .any(|e| matches!(e, rta::Event::SessionsChanged { .. }));
                            if changed && services.mpsd().sync(&mut session).await.is_ok() {
                                if let Some(n) = extract_nonce(&session, &our_xuid) {
                                    admission_nonce = Some(n);
                                    break;
                                }
                            }
                        }
                    }
                    Ok(Some(Ok(WsMessage::Ping(p)))) => {
                        let _ = ws.send(WsMessage::Pong(p)).await;
                    }
                    Ok(Some(Ok(_))) => {}
                    Ok(_) => break,
                    Err(_) => {
                        if services.mpsd().sync(&mut session).await.is_ok() {
                            if let Some(n) = extract_nonce(&session, &our_xuid) {
                                admission_nonce = Some(n);
                                break;
                            }
                        }
                    }
                }
            }
        }
        if let Some(ref n) = admission_nonce {
            eprintln!("[friend-join] [1/6] Host admission nonce acquired ({} chars)!", n.len());
        } else {
            let keys: Vec<String> = session
                .description()
                .properties
                .as_ref()
                .and_then(|p| p.custom.as_ref())
                .and_then(Value::as_object)
                .map(|m| m.keys().cloned().collect())
                .unwrap_or_default();
            eprintln!("[friend-join] [1/6] Warning: no MPSD admission nonce found (custom keys={keys:?})");
        }
    }

    // Keep the RTA socket alive for the duration of the game session.
    let keepalive = tokio::spawn(async move {
        while let Some(msg) = ws.next().await {
            match msg {
                Ok(WsMessage::Ping(payload)) => {
                    let _ = ws.send(WsMessage::Pong(payload)).await;
                }
                Ok(WsMessage::Close(_)) | Err(_) => break,
                Ok(_) => {}
            }
        }
    });
    Ok((keepalive, admission_nonce))
}

/// Connect to a friend world (Xbox Live NetherNet, LAN NetherNet, or direct IP:port).
pub async fn connect_friend_world(
    target: &FriendWorldTarget,
    options: &ConnectOptions,
    services: Option<&mut Minecraft>,
) -> Result<Session> {
    match target {
        FriendWorldTarget::Direct { addr, .. } => {
            let mut direct_opts = options.clone();
            direct_opts.server = *addr;
            match services {
                Some(svc) => crate::connect_online(&direct_opts, svc).await,
                None => crate::connect_offline(&direct_opts).await,
            }
        }
        FriendWorldTarget::Lan {
            network_id, addr, ..
        } => {
            eprintln!(
                "[friend-join] Connecting to LAN NetherNet world (id={network_id}, addr={addr:?})..."
            );
            let mut services = services;
            let (identity, chat_identity, multiplayer_token) = match services.as_deref_mut() {
                Some(svc) => {
                    let (id, chat, tok) =
                        build_online_identity_with_token(options, svc, None).await?;
                    (id, chat, Some(tok))
                }
                None => {
                    let (id, chat) = build_offline_identity(options)?;
                    (id, chat, None)
                }
            };
            let signing_key = p384::ecdsa::SigningKey::from(identity.key().clone());
            eprintln!(
                "[friend-join] [LAN 1/4] Identity ready (player={}, online={})",
                chat_identity.player_name,
                multiplayer_token.is_some()
            );

            let lan_attempt = async {
                let target_u64 = network_id
                    .parse::<u64>()
                    .context("invalid LAN NetherNet numeric ID")?;

                // Official Bedrock clients may send LAN MessagePacket replies to UDP port 7551.
                // Prefer binding port 7551 (with explicit broadcast_address so discovery still runs),
                // falling back to ephemeral port 0 when port 7551 is already in use locally.
                async fn open_lan_signaling(
                    target_broadcast: SocketAddr,
                ) -> Result<(Arc<LanSignaling>, u16)> {
                    let cfg = LanConfig {
                        broadcast_address: Some(target_broadcast),
                        ..LanConfig::default()
                    };
                    let port_7551 = SocketAddr::new(IpAddr::V4(Ipv4Addr::UNSPECIFIED), 7551);
                    match LanSignaling::with_config(rand::random(), port_7551, cfg.clone()).await {
                        Ok(lan) => Ok((Arc::new(lan), 7551)),
                        Err(_) => {
                            let port_ephemeral =
                                SocketAddr::new(IpAddr::V4(Ipv4Addr::UNSPECIFIED), 0);
                            let lan = LanSignaling::with_config(
                                rand::random(),
                                port_ephemeral,
                                cfg,
                            )
                            .await
                            .context("starting LAN NetherNet signaling")?;
                            Ok((Arc::new(lan), 0))
                        }
                    }
                }

                // Prefer direct UDP discovery to the previously discovered peer address when known,
                // falling back to standard LAN broadcast if needed.
                let mut resolved_lan: Option<(Arc<LanSignaling>, SocketAddr, u16)> = None;
                let broadcast_7551 = SocketAddr::new(IpAddr::V4(Ipv4Addr::BROADCAST), 7551);
                let mut candidates: Vec<(SocketAddr, Duration)> = Vec::new();
                if let Some(peer_addr) = *addr {
                    candidates.push((peer_addr, Duration::from_secs(3)));
                }
                candidates.push((broadcast_7551, Duration::from_secs(3)));

                for (target_dest, wait_dur) in candidates {
                    let (lan, bound_port) = open_lan_signaling(target_dest).await?;
                    let discover_deadline = tokio::time::Instant::now() + wait_dur;
                    while tokio::time::Instant::now() < discover_deadline {
                        if let Some(found_addr) = lan.get_address(target_u64).await {
                            resolved_lan = Some((lan, found_addr, bound_port));
                            break;
                        }
                        tokio::time::sleep(Duration::from_millis(100)).await;
                    }
                    if resolved_lan.is_some() {
                        break;
                    }
                }

                let (lan, peer_addr, bound_port) = resolved_lan.ok_or_else(|| {
                    anyhow!(
                        "LAN NetherNet host (id={network_id}) did not respond to UDP discovery"
                    )
                })?;
                eprintln!(
                    "[friend-join] [LAN 2/4] Discovered LAN peer at {peer_addr} (local_port={bound_port}); dialing NetherNet..."
                );

                // Try unsigned LAN offer first (fits cleanly inside a single UDP datagram
                // without IP fragmentation). If rejected/timed out and we have a real
                // multiplayer token, retry with a fresh LanSignaling socket and `a=identity:`.
                let sdp_auth = multiplayer_token
                    .as_deref()
                    .map(|tok| (&signing_key, tok));
                let dial_timeout = options.timeout.min(Duration::from_secs(10));
                let first_try = XboxNetherNetTransport::connect_lan(
                    lan,
                    network_id.clone(),
                    None,
                    dial_timeout,
                )
                .await;

                let lan_transport = match first_try {
                    Ok(t) => t,
                    Err(first_err) if sdp_auth.is_some() => {
                        eprintln!(
                            "[friend-join] [LAN 3/4] Unsigned LAN offer failed ({first_err:#}); retrying with signed a=identity on fresh socket..."
                        );
                        let (fresh_lan, _) = open_lan_signaling(peer_addr).await?;
                        let redisco_deadline =
                            tokio::time::Instant::now() + Duration::from_secs(3);
                        while tokio::time::Instant::now() < redisco_deadline {
                            if fresh_lan.get_address(target_u64).await.is_some() {
                                break;
                            }
                            tokio::time::sleep(Duration::from_millis(100)).await;
                        }
                        XboxNetherNetTransport::connect_lan(
                            fresh_lan,
                            network_id.clone(),
                            sdp_auth,
                            dial_timeout,
                        )
                        .await?
                    }
                    Err(err) => return Err(err),
                };

                let connection = Connection::<Protocol, BotTransport>::from_transport_conn(
                    BotTransport::XboxNetherNet(lan_transport),
                );
                complete_login(connection, &identity, chat_identity, options).await
            }
            .await;

            match lan_attempt {
                Ok(session) => Ok(session),
                Err(lan_err) => {
                    // If we are signed in to Xbox Live and the same world is also advertised
                    // via Xbox Live friend worlds (e.g. host on same LAN without invite),
                    // automatically fall back to Xbox Live NetherNet signaling.
                    if let Some(svc) = services.as_deref_mut()
                        && let Ok(xbox_worlds) = list_xbox_friend_worlds(svc).await
                        && let Some(xbox_target) = xbox_worlds
                            .iter()
                            .find(|w| w.nethernet_id.as_deref() == Some(network_id.as_str()))
                            .and_then(FriendWorld::to_target)
                        && matches!(xbox_target, FriendWorldTarget::XboxLive { .. })
                    {
                        eprintln!(
                            "[friend-join] LAN NetherNet failed ({lan_err:#}); falling back to Xbox Live signaling for id={network_id}..."
                        );
                        return Box::pin(connect_friend_world(&xbox_target, options, Some(svc)))
                            .await;
                    }
                    Err(lan_err)
                }
            }
        }
        FriendWorldTarget::XboxLive {
            nethernet_id,
            pmsg_id,
            handle_id,
            ..
        } => {
            eprintln!(
                "[friend-join] Connecting to Xbox Live friend world (nethernet_id={nethernet_id}, handle={handle_id:?})..."
            );
            let svc = services.ok_or_else(|| {
                anyhow!("Xbox Live friend worlds require an authenticated Microsoft (--online) account")
            })?;

            // Join the MPSD session handle via RTA when a handle is supplied
            // (required for invite-only and modern Bedrock 1.26+ friend worlds so the host
            // publishes our admission nonce into `properties.custom.nonces[our_xuid]`).
            let (rta_keepalive, admission_nonce) = if let Some(handle) = handle_id {
                match join_mpsd_handle_with_rta(svc, *handle, Duration::from_secs(12)).await {
                    Ok((task, nonce)) => (Some(task), nonce),
                    Err(err) => {
                        eprintln!("Warning: MPSD handle join failed ({err:#}); continuing with NetherNet signaling");
                        let _ = svc.mpsd().read_handle(*handle).await;
                        (None, None)
                    }
                }
            } else {
                (None, None)
            };

            let (identity, chat_identity, multiplayer_token) =
                build_online_identity_with_token(options, svc, admission_nonce.as_deref()).await?;
            let signing_key = p384::ecdsa::SigningKey::from(identity.key().clone());
            eprintln!("[friend-join] [2/6] Online Bedrock identity ready ({}); acquiring signaling...", chat_identity.player_name);
            let signaling_req = svc
                .messaging_connection()
                .await
                .context("acquiring Xbox Live Player Messaging connection")?;

            // Sign the SDP offer (`a=identity:`) with the player's real Minecraft multiplayer token
            // and detached P-384 JWS signature over the DTLS fingerprints (required by Bedrock 1.26+).
            let xbox_transport = XboxNetherNetTransport::connect(
                &signaling_req,
                *pmsg_id,
                nethernet_id.clone(),
                Some((&signing_key, &multiplayer_token)),
                options.timeout,
                rta_keepalive,
            )
            .await
            .context("establishing NetherNet WebRTC session to friend world")?;

            eprintln!("[friend-join] [6/6] NetherNet transport ready; starting Bedrock login...");
            let connection = Connection::<Protocol, BotTransport>::from_transport_conn(
                BotTransport::XboxNetherNet(xbox_transport),
            );
            let session = complete_login(connection, &identity, chat_identity, options).await?;
            eprintln!("[friend-join] Bedrock login succeeded!");
            Ok(session)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn parses_xbox_nethernet_friend_activity() {
        let handle = Uuid::from_u128(0x1111_2222_3333_4444_5555_6666_7777_8888);
        let pmsg = Uuid::from_u128(0xaaaa_bbbb_cccc_dddd_eeee_ffff_0000_1111);
        let raw = json!({
            "id": handle,
            "type": "activity",
            "ownerXuid": "2535412345678901",
            "customProperties": {
                "ownerId": "2535412345678901",
                "hostName": "SteveHost",
                "worldName": "Survival Friends",
                "MemberCount": 2,
                "MaxMemberCount": 8,
                "version": "1.21.90",
                "protocol": PROTOCOL_VERSION,
                "TransportLayer": 2,
                "Joinability": "joinable_by_friends",
                "SupportedConnections": [
                    {
                        "ConnectionType": 7,
                        "NetherNetId": 9876543210_u64,
                        "PmsgId": pmsg
                    }
                ]
            },
            "relatedInfo": {
                "closed": false,
                "joinRestriction": "followed"
            }
        });
        let activity: Activity = serde_json::from_value(raw).unwrap();
        let world = parse_activity_friend_world(&activity, &HashMap::new()).unwrap();

        assert_eq!(world.source, FriendWorldSource::XboxLive);
        assert_eq!(world.host_name, "SteveHost");
        assert_eq!(world.world_name, "Survival Friends");
        assert_eq!(world.player_count, 2);
        assert_eq!(world.max_players, 8);
        assert_eq!(world.protocol, PROTOCOL_VERSION);
        assert_eq!(world.transport, FriendTransport::NetherNetXbox);
        assert_eq!(world.nethernet_id.as_deref(), Some("9876543210"));
        assert_eq!(world.pmsg_id, Some(pmsg));
        assert_eq!(world.handle_id, Some(handle));
        assert!(world.joinable);

        let target = world.to_target().unwrap();
        assert_eq!(
            target,
            FriendWorldTarget::XboxLive {
                nethernet_id: "9876543210".to_owned(),
                pmsg_id: pmsg,
                handle_id: Some(handle),
                host_name: Some("SteveHost".to_owned()),
                world_name: Some("Survival Friends".to_owned()),
            }
        );
    }

    #[test]
    fn marks_closed_or_full_activity_as_not_joinable() {
        let pmsg = Uuid::from_u128(42);
        let raw = json!({
            "ownerXuid": "2535400000000001",
            "customProperties": {
                "worldName": "Full World",
                "MemberCount": 8,
                "MaxMemberCount": 8,
                "SupportedConnections": [
                    { "NetherNetId": "12345", "PmsgId": pmsg }
                ]
            },
            "relatedInfo": { "closed": false }
        });
        let mut names = HashMap::new();
        names.insert("2535400000000001".to_owned(), "AlexFriend".to_owned());
        let activity: Activity = serde_json::from_value(raw).unwrap();
        let world = parse_activity_friend_world(&activity, &names).unwrap();

        assert_eq!(world.host_name, "AlexFriend");
        assert!(!world.joinable);
    }

    #[test]
    fn parses_direct_ip_supported_connection_and_finds_by_query() {
        let raw = json!({
            "ownerXuid": "2535400000000002",
            "customProperties": {
                "hostName": "LocalHost",
                "worldName": "Cozy Base",
                "MemberCount": 1,
                "MaxMemberCount": 5,
                "SupportedConnections": [
                    { "ConnectionType": 6, "HostIpAddress": "192.168.1.50", "HostPort": 19132 }
                ]
            }
        });
        let activity: Activity = serde_json::from_value(raw).unwrap();
        let world = parse_activity_friend_world(&activity, &HashMap::new()).unwrap();
        assert_eq!(world.transport, FriendTransport::DirectServer);
        assert_eq!(
            world.direct_addr,
            Some("192.168.1.50:19132".parse().unwrap())
        );
        assert!(find_friend_world(&[world.clone()], "cozy").is_some());
        assert!(find_friend_world(&[world], "localhost").is_some());
    }

    #[test]
    fn invite_only_world_is_joinable_when_invited() {
        let pmsg = Uuid::from_u128(0xdead_beef);
        let handle = Uuid::from_u128(0xcafe_babe);
        let custom = json!({
            "hostName": "PrivateHost",
            "worldName": "Invite Only Base",
            "MemberCount": 1,
            "MaxMemberCount": 8,
            "BroadcastSetting": 1,
            "Joinability": "invite_only",
            "SupportedConnections": [
                { "ConnectionType": 7, "NetherNetId": 5551234_u64, "PmsgId": pmsg }
            ]
        });

        let without_invite = parse_world_custom_properties(
            &custom,
            FriendWorldSource::XboxLive,
            Some(handle),
            None,
            false,
            Some("followed".to_owned()),
            &HashMap::new(),
            false,
            None,
        )
        .unwrap();
        assert!(!without_invite.joinable);
        assert!(!without_invite.invited);

        let with_invite = parse_world_custom_properties(
            &custom,
            FriendWorldSource::XboxInvite,
            Some(handle),
            None,
            false,
            Some("followed".to_owned()),
            &HashMap::new(),
            true,
            Some("PrivateHost".to_owned()),
        )
        .unwrap();
        assert!(with_invite.joinable);
        assert!(with_invite.invited);
        assert_eq!(with_invite.invited_by.as_deref(), Some("PrivateHost"));
        assert_eq!(with_invite.source, FriendWorldSource::XboxInvite);
    }
}
