use anyhow::{Context, Result, bail};
use bedrock_services::{
    minecraft::{Config as MinecraftConfig, Minecraft},
    oauth::{MicrosoftAuth, Poll},
    xbox::Config as OAuthConfig,
};
use mcbe_rs_core::{
    ConnectOptions, GAME_VERSION, PROTOCOL_VERSION, connect_friend_world, connect_offline,
    connect_online, find_friend_world, list_lan_worlds, list_xbox_friend_worlds, query_server,
    query_server_info,
};
use std::net::SocketAddr;
use std::time::Duration;
use std::time::SystemTime;
use uuid::Uuid;

mod cache;
use cache::AccountCache;

fn usage() -> &'static str {
    "Usage:\n  mcbe-rs-cli query <host:port>\n  mcbe-rs-cli connect <host:port> <player-name>\n  mcbe-rs-cli connect-online <host:port> [--reauth]\n  mcbe-rs-cli friends [--reauth]\n  mcbe-rs-cli join-friend <host-or-world-or-nethernet-id> [--reauth]\n\nOptions:\n  -h, --help    Print help information\n\nConnect uses an offline identity; connect-online/friends/join-friend sign in with a Microsoft device code.\nPass --reauth to sign in with a new Microsoft account instead of the saved account."
}

#[tokio::main]
async fn main() -> Result<()> {
    let args: Vec<_> = std::env::args().skip(1).collect();
    if args
        .iter()
        .any(|arg| arg == "--help" || arg == "-h" || arg == "help")
    {
        println!("{}", usage());
        return Ok(());
    }
    if matches!(args.first().map(String::as_str), Some("friends" | "join-friend")) {
        let cmd = args[0].as_str();
        let reauth = args
            .iter()
            .any(|a| a == "--reauth" || a == "--login" || a == "-r");
        let cache = AccountCache::open(AccountCache::default_path()?)?;
        let (mut services, device_id) = match if reauth {
            None
        } else {
            cache.load(GAME_VERSION)?
        } {
            Some(saved) => saved,
            None => {
                println!("Starting Microsoft sign-in...");
                sign_in(GAME_VERSION).await?
            }
        };

        let mut worlds = match list_xbox_friend_worlds(&mut services).await {
            Ok(w) => w,
            Err(err) => {
                eprintln!("Warning: Xbox Live friend world query failed: {err:#}");
                Vec::new()
            }
        };
        if let Ok(lan) = list_lan_worlds(Duration::from_millis(1200)).await {
            worlds.extend(lan);
        }

        if cmd == "friends" {
            let _ = cache.save(&services, device_id);
            if worlds.is_empty() {
                println!("No joinable friend or LAN worlds found.");
            } else {
                for w in &worlds {
                    let invite_tag = if w.invited {
                        match w.invited_by.as_deref() {
                            Some(by) => format!(" [INVITED by {by}]"),
                            None => " [INVITED]".to_owned(),
                        }
                    } else {
                        String::new()
                    };
                    println!(
                        "[{:?}/{:?}]{} {} — host: {} ({}/{}, v{}, id={:?}, joinable={})",
                        w.source,
                        w.transport,
                        invite_tag,
                        w.world_name,
                        w.host_name,
                        w.player_count,
                        w.max_players,
                        w.version,
                        w.nethernet_id,
                        w.joinable
                    );
                }
            }
            return Ok(());
        }

        let query = args
            .get(1)
            .filter(|a| !a.starts_with('-'))
            .context("usage: mcbe-rs-cli join-friend <host-or-world-or-nethernet-id> [--reauth]")?;
        let matched = find_friend_world(&worlds, query)
            .with_context(|| format!("no friend or LAN world matched '{query}'"))?;
        let target = matched
            .to_target()
            .context("matched friend world has no supported connection details")?;
        println!(
            "Joining friend world '{}' hosted by {} ({:?})...",
            matched.world_name, matched.host_name, matched.transport
        );
        let placeholder: SocketAddr = "0.0.0.0:19132".parse()?;
        let mut options = ConnectOptions::new(placeholder, "");
        options.device_id = Some(device_id);
        let connection = connect_friend_world(&target, &options, Some(&mut services)).await;
        if let Err(error) = cache.save(&services, device_id) {
            if connection.is_ok() {
                return Err(error).context("connection succeeded but account cache was not saved");
            }
            eprintln!("Warning: account cache was not saved: {error:#}");
        }
        receive_packets(connection?).await?;
        return Ok(());
    }

    let (command, address) = match args.as_slice() {
        [command, address] if command == "query" => (command.as_str(), address.as_str()),
        [command, address, ..] if command == "connect-online" => {
            (command.as_str(), address.as_str())
        }
        [command, address, _] if command == "connect" => (command.as_str(), address.as_str()),
        _ => bail!("{}", usage()),
    };
    let server = resolve_server(address).await?;

    if command == "query" {
        println!("{}", query_server(server, Duration::from_secs(10)).await?);
    } else if command == "connect-online" {
        let info = query_server_info(server, Duration::from_secs(10)).await?;
        if info.protocol != PROTOCOL_VERSION {
            bail!(
                "server uses protocol {}, but this client supports {}",
                info.protocol,
                PROTOCOL_VERSION
            );
        }
        let reauth = args
            .iter()
            .any(|a| a == "--reauth" || a == "--login" || a == "-r");
        let cache = AccountCache::open(AccountCache::default_path()?)?;
        let (mut services, device_id) = match if reauth {
            None
        } else {
            cache.load(&info.game_version)?
        } {
            Some(saved) => {
                println!("Restored saved Microsoft account; refreshing credentials as needed...");
                saved
            }
            None => {
                println!("Starting Microsoft sign-in...");
                sign_in(&info.game_version).await?
            }
        };

        let connection = async {
            let authorization = services.xbox_authorization().await?;
            let player_name = authorization.gamertag().to_owned();
            println!("Signed in as {player_name}; connecting to {server}...");
            let mut options = ConnectOptions::new(server, player_name);
            options.game_version.clone_from(&info.game_version);
            options.device_id = Some(device_id);
            connect_online(&options, &mut services).await
        }
        .await;

        // Acquisition can rotate refresh credentials even if a later request fails.
        // Always persist the current owner before returning or using the session.
        if let Err(error) = cache.save(&services, device_id) {
            if connection.is_ok() {
                return Err(error).context("connection succeeded but account cache was not saved");
            }
            eprintln!("Warning: account cache was not saved: {error:#}");
        }
        receive_packets(connection?).await?;
    } else {
        let options = ConnectOptions::new(server, &args[2]);
        let session = connect_offline(&options).await?;
        println!("Logged in to {server} as {}", options.player_name);
        receive_packets(session).await?;
    }
    Ok(())
}

async fn sign_in(game_version: &str) -> Result<(Minecraft, Uuid)> {
    let mut microsoft = MicrosoftAuth::new(OAuthConfig::default())?;
    let mut attempt = microsoft.start(SystemTime::now()).await?;
    println!(
        "Open {} and enter {}",
        attempt.verification_uri(),
        attempt.user_code()
    );
    let credentials = loop {
        let delay = attempt
            .next_poll()
            .duration_since(SystemTime::now())
            .unwrap_or_default();
        tokio::time::sleep(delay).await;
        match microsoft.poll(&mut attempt, SystemTime::now()).await? {
            Poll::Pending => continue,
            Poll::Authorized(credentials) => break credentials,
        }
    };
    let account = microsoft.into_account(credentials)?;
    let device_id = Uuid::new_v4();
    let config = MinecraftConfig::desktop(game_version, PROTOCOL_VERSION, device_id);
    Ok((Minecraft::new(account, config)?, device_id))
}

async fn receive_packets(mut session: mcbe_rs_core::Session) -> Result<()> {
    loop {
        tokio::select! {
            packet = session.recv() => println!("{:?}", packet?),
            result = tokio::signal::ctrl_c() => {
                result.context("waiting for Ctrl-C")?;
                break;
            }
        }
    }
    session.close().await;
    Ok(())
}

async fn resolve_server(address: &str) -> Result<SocketAddr> {
    // Prefer IPv4 for localhost and dual-stack hosts: many dedicated servers
    // bind their IPv4 and IPv6 endpoints to different ports.
    let addresses: Vec<_> = tokio::net::lookup_host(address)
        .await
        .with_context(|| format!("could not resolve {address:?}; use host:port"))?
        .collect();
    addresses
        .iter()
        .find(|addr| addr.is_ipv4())
        .or_else(|| addresses.first())
        .copied()
        .with_context(|| format!("no IP addresses found for {address:?}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn localhost_resolves_to_a_socket_address() {
        let server = resolve_server("localhost:19132").await.unwrap();
        assert_eq!(server.port(), 19132);
        assert!(server.ip().is_loopback());
    }

    #[tokio::test]
    async fn invalid_port_is_rejected() {
        assert!(resolve_server("localhost:not-a-port").await.is_err());
    }
}
