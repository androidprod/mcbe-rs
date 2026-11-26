use anyhow::{Context, Result, bail, ensure};
use mcbe_rs_api::{Controller, Login, mcp, web};
use std::net::SocketAddr;

const USAGE: &str = include_str!("api-reference.txt");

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
    let token = mcbe_rs_core::storage::api_token()?;
    if matches!(args.as_slice(), [mode] if mode=="mcp") {
        return mcp::stdio(address, token).await;
    }
    let (target, login) = match args.as_slice() {
        [mode, target, flag, name]
            if mode == "serve" && flag == "--offline" && !name.trim().is_empty() =>
        {
            (target, Login::Offline(name.clone()))
        }
        [mode, target, flag] if mode == "serve" && flag == "--online" => {
            (target, Login::CachedOnline)
        }
        _ => bail!("{USAGE}"),
    };
    let bot = Controller::start(target.parse().context("use Bedrock IP:port")?, login);
    let listener = tokio::net::TcpListener::bind(address).await?;
    eprintln!("mcbe-rs-api listening on {}", listener.local_addr()?);
    axum::serve(listener, web::router(bot, token))
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await?;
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
        assert!(super::USAGE.contains("events_lagged"));
    }
}
