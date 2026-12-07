use anyhow::{Context, Result, bail, ensure};
use mcbe_rs_api::{Command, Controller, Login, mcp, web};
use std::net::SocketAddr;
use std::time::Duration;

const USAGE: &str = include_str!("api-reference.txt");

async fn disconnect_with_timeout(bot: &Controller) {
    let _ = tokio::time::timeout(Duration::from_millis(1500), bot.call(Command::Disconnect)).await;
}

async fn shutdown_signal() {
    #[cfg(unix)]
    {
        use tokio::signal::unix::{SignalKind, signal};
        let mut sigterm = signal(SignalKind::terminate()).ok();
        tokio::select! {
            _ = tokio::signal::ctrl_c() => {}
            _ = async {
                if let Some(s) = sigterm.as_mut() {
                    s.recv().await;
                } else {
                    std::future::pending::<()>().await;
                }
            } => {}
        }
    }
    #[cfg(not(unix))]
    {
        let _ = tokio::signal::ctrl_c().await;
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    let args: Vec<_> = std::env::args().skip(1).collect();
    if args.first().is_some_and(|arg| arg == "help") || args
        .iter()
        .any(|arg| arg == "--help" || arg == "-h")
    {
        print!("{USAGE}");
        return Ok(());
    }
    let address: SocketAddr = std::env::var("MCBE_API_BIND")
        .unwrap_or_else(|_| "127.0.0.1:8787".into())
        .parse()?;
    ensure!(
        address.ip().is_loopback(),
        "MCBE_API_BIND must be a loopback address"
    );
    let no_auth_flag = args.iter().any(|arg| arg == "--no-auth");
    let no_auth_env = std::env::var("MCBE_API_NO_AUTH")
        .is_ok_and(|value| value == "1" || value.eq_ignore_ascii_case("true"));
    let no_auth = no_auth_flag || no_auth_env;
    let cmd_args: Vec<String> = args.into_iter().filter(|arg| arg != "--no-auth").collect();
    if let [mode, flag, target, auth_flag, name] = cmd_args.as_slice()
        && mode == "mcp"
        && flag == "--stdio"
        && auth_flag == "--offline"
        && !name.trim().is_empty()
    {
        let server = target.parse().context("use Bedrock IP:port")?;
        let controller = Controller::start(server, Login::Offline(name.clone()));
        let ctrl_bot = controller.clone();
        return tokio::select! {
            res = mcp::stdio_direct(controller) => res,
            _ = shutdown_signal() => {
                disconnect_with_timeout(&ctrl_bot).await;
                Ok(())
            }
        };
    }
    if let [mode, flag, target, auth_flag] = cmd_args.as_slice()
        && mode == "mcp"
        && flag == "--stdio"
        && auth_flag == "--online"
    {
        let server = target.parse().context("use Bedrock IP:port")?;
        let controller = Controller::start(server, Login::CachedOnline);
        let ctrl_bot = controller.clone();
        return tokio::select! {
            res = mcp::stdio_direct(controller) => res,
            _ = shutdown_signal() => {
                disconnect_with_timeout(&ctrl_bot).await;
                Ok(())
            }
        };
    }
    let token = if no_auth {
        None
    } else {
        Some(mcbe_rs_core::storage::api_token()?)
    };
    if matches!(cmd_args.as_slice(), [mode, flag] if mode == "mcp" && flag == "--stdio") {
        return tokio::select! {
            res = mcp::stdio(address, token.unwrap_or_else(|| "no-auth".into())) => res,
            _ = tokio::signal::ctrl_c() => Ok(()),
        };
    }
    let (mcp_mode, target, login) = match cmd_args.as_slice() {
        [mode, target, flag, name]
            if (mode == "serve" || mode == "mcp")
                && flag == "--offline"
                && !name.trim().is_empty() =>
        {
            (mode == "mcp", target, Login::Offline(name.clone()))
        }
        [mode, target, flag]
            if (mode == "serve" || mode == "mcp") && flag == "--online" =>
        {
            (mode == "mcp", target, Login::CachedOnline)
        }
        _ => bail!("{USAGE}"),
    };
    let bot = Controller::start(target.parse().context("use Bedrock IP:port")?, login);
    let listener = tokio::net::TcpListener::bind(address).await?;
    let bound = listener.local_addr()?;
    if no_auth {
        eprintln!(
            "WARNING: authentication disabled (--no-auth); any local client or forwarded tunnel has full control"
        );
    }
    if mcp_mode {
        eprintln!("mcbe-rs-api MCP listening on http://{bound}/mcp");
    } else {
        eprintln!("mcbe-rs-api listening on http://{bound} (MCP: http://{bound}/mcp)");
    }
    let server_bot = bot.clone();
    let mut server = tokio::spawn(async move {
        axum::serve(listener, web::router_with_auth(server_bot, token)).await
    });
    tokio::select! {
        res = &mut server => {
            res.context("API server task failed")??;
        }
        _ = tokio::signal::ctrl_c() => {
            eprintln!("\nShutting down mcbe-rs-api...");
            disconnect_with_timeout(&bot).await;
            server.abort();
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    #[test]
    fn help_lists_all_api_operations() {
        for op in mcbe_rs_types::command::OPERATIONS {
            assert!(super::USAGE.contains(&format!(r#""op":"{op}""#)), "missing {op}");
        }
        assert!(super::USAGE.contains("Authorization: Bearer"));
        assert!(super::USAGE.contains("--no-auth"));
        assert!(super::USAGE.contains("events_lagged"));
    }
}
