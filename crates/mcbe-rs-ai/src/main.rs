use anyhow::Result;
use clap::{Parser, Subcommand};
use mcbe_rs_ai::config::{AgentMode, Settings, System1PolicyKind};
use mcbe_rs_ai::memory::{ControlSignal, MemoryDb};
use mcbe_rs_ai::minecraft::{WsAdapterConfig, WsMinecraftAdapter};
use mcbe_rs_ai::runtime::Orchestrator;
use mcbe_rs_ai::system2::LlamaCppClient;
use std::path::PathBuf;
use std::sync::Arc;
use tokio::sync::watch;
use tracing_subscriber::EnvFilter;

#[derive(Debug, Parser)]
#[command(
    name = "mcbe-rs-ai",
    about = "Autonomous Minecraft Bedrock AI Agent (System 0 / System 1 / System 2)"
)]
struct Cli {
    /// Path to YAML configuration file (defaults to built-in settings).
    #[arg(short, long, global = true)]
    config: Option<PathBuf>,

    #[command(subcommand)]
    command: SubCommand,
}

#[derive(Debug, Subcommand)]
enum SubCommand {
    /// Start the autonomous AI agent loop.
    Start {
        /// Force safe read-only observation mode regardless of config.
        #[arg(long)]
        read_only: bool,
        /// Disable System 2 / LLM and run purely with local deterministic System 1 autonomy.
        #[arg(long)]
        no_llm: bool,
        /// Use the autonomous Ender Dragon progression policy (`dragon_hunter`).
        #[arg(long)]
        dragon: bool,
        /// Optional maximum tick count (useful for bounded test runs).
        #[arg(long)]
        max_ticks: Option<u64>,
    },
    /// Show current agent runtime and safety state from SQLite memory.
    Status,
    /// Pause autonomous action execution (sends Pause signal via SQLite).
    Pause,
    /// Resume autonomous action execution after safety re-verification.
    Resume,
    /// Trigger emergency stop and shut down the running agent cleanly.
    Stop,
    /// Inspect persisted SQLite memory summary and recent actions.
    Memory {
        #[arg(long, default_value_t = 10)]
        limit: usize,
    },
    /// List current and historical goals.
    Goals {
        #[arg(long)]
        active_only: bool,
        #[arg(long, default_value_t = 20)]
        limit: usize,
    },
    /// Validate configuration file and print non-sensitive summary.
    CheckConfig,
}

fn init_logging(level: &str) {
    let filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new(level));
    let _ = tracing_subscriber::fmt()
        .with_env_filter(filter)
        .with_target(true)
        .try_init();
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    let mut settings = match &cli.config {
        Some(path) => Settings::load_from_path(path)?,
        None => {
            let defaults = Settings::default();
            defaults.validate()?;
            defaults
        }
    };

    init_logging(&settings.logging.level);

    match cli.command {
        SubCommand::CheckConfig => {
            let has_token = settings.minecraft.resolve_auth_token()?.is_some();
            tracing::info!(
                agent = %settings.agent.name,
                mode = ?settings.agent.mode,
                api_url = %settings.minecraft.api_url,
                auth_token_configured = has_token,
                llm_enabled = settings.llm.enabled,
                llm_base_url = %settings.llm.base_url,
                database = %settings.memory.database.display(),
                "Configuration validated successfully"
            );
            Ok(())
        }
        SubCommand::Start {
            read_only,
            no_llm,
            dragon,
            max_ticks,
        } => {
            if read_only {
                settings.agent.mode = AgentMode::ReadOnly;
            }
            if no_llm {
                settings.llm.enabled = false;
                settings.system2.enabled = false;
            }
            if dragon {
                settings.system1.policy = System1PolicyKind::DragonHunter;
            }
            let memory = MemoryDb::open(&settings.memory.database).await?;
            let adapter_cfg = WsAdapterConfig::from_settings(&settings.minecraft)?;
            let adapter = Arc::new(WsMinecraftAdapter::new(adapter_cfg));
            let llm_client = Arc::new(LlamaCppClient::new(&settings.llm)?);

            let (shutdown_tx, shutdown_rx) = watch::channel(false);
            tokio::spawn(async move {
                if tokio::signal::ctrl_c().await.is_ok() {
                    tracing::info!("Ctrl-C received; requesting graceful stop");
                    let _ = shutdown_tx.send(true);
                }
            });

            let mut orchestrator = Orchestrator::new(settings, adapter, memory, llm_client);
            let summary = orchestrator.run(max_ticks, shutdown_rx).await?;
            tracing::info!(
                ticks = summary.ticks_executed,
                actions = summary.actions_executed,
                observations = summary.observations_collected,
                llm_plans = summary.llm_plans_applied,
                final_safety = summary.final_safety_state.as_str(),
                "mcbe-rs-ai stopped cleanly"
            );
            Ok(())
        }
        SubCommand::Status => {
            let memory = MemoryDb::open(&settings.memory.database).await?;
            match memory.load_agent_state().await? {
                Some(st) => {
                    println!(
                        "{}",
                        serde_json::to_string_pretty(&serde_json::json!({
                            "agent_name": st.agent_name,
                            "safety_state": st.safety_state,
                            "control_signal": st.control_signal,
                            "current_goal_id": st.current_goal_id,
                            "updated_at_ms": st.updated_at_ms,
                            "has_last_observation": st.last_observation_json.is_some(),
                        }))?
                    );
                }
                None => println!("No persisted agent state found yet."),
            }
            Ok(())
        }
        SubCommand::Pause => {
            let memory = MemoryDb::open(&settings.memory.database).await?;
            memory
                .set_control_signal(&settings.agent.name, ControlSignal::Pause)
                .await?;
            println!("Pause signal queued.");
            Ok(())
        }
        SubCommand::Resume => {
            let memory = MemoryDb::open(&settings.memory.database).await?;
            memory
                .set_control_signal(&settings.agent.name, ControlSignal::Resume)
                .await?;
            println!("Resume signal queued.");
            Ok(())
        }
        SubCommand::Stop => {
            let memory = MemoryDb::open(&settings.memory.database).await?;
            memory
                .set_control_signal(&settings.agent.name, ControlSignal::Stop)
                .await?;
            println!("Stop signal queued.");
            Ok(())
        }
        SubCommand::Memory { limit } => {
            let memory = MemoryDb::open(&settings.memory.database).await?;
            let summary = memory.summary().await?;
            let recent = memory.recent_action_logs(limit).await?;
            println!(
                "{}",
                serde_json::to_string_pretty(&serde_json::json!({
                    "summary": summary,
                    "recent_actions": recent,
                }))?
            );
            Ok(())
        }
        SubCommand::Goals { active_only, limit } => {
            let memory = MemoryDb::open(&settings.memory.database).await?;
            let goals = memory.list_goals(active_only, limit).await?;
            println!("{}", serde_json::to_string_pretty(&goals)?);
            Ok(())
        }
    }
}
