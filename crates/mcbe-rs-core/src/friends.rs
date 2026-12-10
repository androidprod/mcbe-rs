//! Xbox Live Friend World & LAN NetherNet world discovery and joining.

use anyhow::{Context, Result, anyhow};
use bedrock::network::tokio::Connection;
use bedrock::network::tokio::transport::{NetherNetConnection, TransportLayerConnection};
use bedrock_services::minecraft::{Minecraft, SERVICE_CONFIG_ID};
use bedrock_services::xbox::social::{Activity, PeopleList, ProfileDetail};
use nethernet_tokio::{ConnectionConfig, LanSignaling, NetherClient};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::HashMap;
use std::net::{IpAddr, Ipv4Addr, SocketAddr};
use std::sync::Arc;
use std::time::Duration;
use uuid::Uuid;

use crate::transport::{BotTransport, XboxNetherNetTransport};
use crate::{
    ConnectOptions, GAME_VERSION, PROTOCOL_VERSION, Protocol, Session, build_offline_identity,
    build_online_identity, complete_login, signaling_identity,
};

/// Where a discovered friend world came from.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum FriendWorldSource {
    XboxLive,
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

/// Parse a raw Xbox Live MPSD `Activity` into a [`FriendWorld`].
pub fn parse_activity_friend_world(
    activity: &Activity,
    friend_names: &HashMap<String, String>,
) -> Option<FriendWorld> {
    let custom = activity.custom_properties.as_ref()?;
    let owner_xuid = activity
        .owner_xuid
        .clone()
        .or_else(|| json_string_or_u64(custom.get("ownerId")));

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

    let closed = activity
        .related_info
        .as_ref()
        .and_then(|info| info.closed)
        .unwrap_or(false);
    let joinability = custom
        .get("Joinability")
        .or_else(|| custom.get("joinability"))
        .and_then(Value::as_str)
        .map(str::to_owned)
        .or_else(|| {
            activity
                .related_info
                .as_ref()
                .and_then(|info| info.join_restriction.clone())
        });

    let joinable = !closed
        && (max_players == 0 || player_count < max_players)
        && !matches!(
            joinability.as_deref(),
            Some("none" | "invite_only" | "closed")
        );

    Some(FriendWorld {
        source: FriendWorldSource::XboxLive,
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
        handle_id: activity.id,
        direct_addr,
        joinable,
        joinability,
    })
}

/// Query Xbox Live for joinable friend worlds hosted by followed friends.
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

    let activities = services
        .social()
        .activities(SERVICE_CONFIG_ID, &[])
        .await
        .context("querying Xbox Live multiplayer activities")?;

    let mut worlds = Vec::new();
    for activity in &activities {
        if let Some(world) = parse_activity_friend_world(activity, &friend_names) {
            worlds.push(world);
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
        FriendWorldTarget::Lan { network_id, .. } => {
            let (identity, chat_identity) = match services {
                Some(svc) => build_online_identity(options, svc).await?,
                None => build_offline_identity(options)?,
            };
            let local_id: u64 = rand::random();
            let bind_addr = SocketAddr::new(IpAddr::V4(Ipv4Addr::UNSPECIFIED), 0);
            let lan = Arc::new(
                LanSignaling::new(local_id, bind_addr)
                    .await
                    .context("starting LAN NetherNet signaling")?,
            );
            // Allow LAN discovery a moment to cache the peer's UDP address before dialing.
            let discover_deadline = tokio::time::Instant::now() + Duration::from_secs(3);
            if let Ok(target_u64) = network_id.parse::<u64>() {
                while tokio::time::Instant::now() < discover_deadline {
                    if lan.get_address(target_u64).await.is_some() {
                        break;
                    }
                    tokio::time::sleep(Duration::from_millis(100)).await;
                }
            }
            let transport_identity = signaling_identity(&identity)?;
            let config = ConnectionConfig {
                identity: Some(Arc::new(transport_identity)),
                ..Default::default()
            };
            let client = tokio::time::timeout(
                options.timeout,
                NetherClient::connect_with(lan, network_id.clone(), config),
            )
            .await
            .context("LAN NetherNet connection timed out")?
            .context("LAN NetherNet connection failed")?;
            let transport = NetherNetConnection::accepted(client.into_accepted()).await;
            let connection = Connection::<Protocol, BotTransport>::from_transport_conn(
                BotTransport::Standard(TransportLayerConnection::NetherNet(transport)),
            );
            complete_login(connection, &identity, chat_identity, options).await
        }
        FriendWorldTarget::XboxLive {
            nethernet_id,
            pmsg_id,
            handle_id,
            ..
        } => {
            let svc = services.ok_or_else(|| {
                anyhow!("Xbox Live friend worlds require an authenticated Microsoft (--online) account")
            })?;

            // Best-effort MPSD session preview check when a handle is supplied.
            if let Some(handle) = handle_id {
                let _ = svc.mpsd().read_handle(*handle).await;
            }

            let (identity, chat_identity) = build_online_identity(options, svc).await?;
            let transport_identity = signaling_identity(&identity)?;
            let signaling_req = svc
                .messaging_connection()
                .await
                .context("acquiring Xbox Live Player Messaging connection")?;

            let xbox_transport = XboxNetherNetTransport::connect(
                &signaling_req,
                *pmsg_id,
                nethernet_id.clone(),
                Some(transport_identity),
                options.timeout,
            )
            .await
            .context("establishing NetherNet WebRTC session to friend world")?;

            let connection = Connection::<Protocol, BotTransport>::from_transport_conn(
                BotTransport::XboxNetherNet(xbox_transport),
            );
            complete_login(connection, &identity, chat_identity, options).await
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
                "protocol": 2225,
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
        assert_eq!(world.protocol, 2225);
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
}
