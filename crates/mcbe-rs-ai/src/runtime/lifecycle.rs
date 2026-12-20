//! 8-step safe startup and restart recovery sequence.
//!
//! 1. Open SQLite memory (passed in)
//! 2. Restore Agent State & active goals
//! 3. Inspect incomplete actions and mark them `interrupted` (never blindly re-execute)
//! 4. Connect / reconnect to `mcbe-rs-api` (BDS)
//! 5. Re-observe actual live Minecraft state
//! 6. Reconcile live state with persisted state (live Minecraft is the source of truth)
//! 7. Re-evaluate goals via System 2 (or fallback default survival goal)
//! 8. Verify safety via System 0 before entering autonomous execution

use crate::config::Settings;
use crate::memory::{MemoryDb, PersistedAgentState};
use crate::minecraft::{
    ConnectionState, MinecraftAdapter, Observation, ObservationCollector, ObserveOptions,
    current_unix_ms,
};
use crate::protocol::LlmPlanResponse;
use crate::skills::SkillRegistry;
use crate::system0::{SafetyState, System0Guard};
use crate::system2::{GoalManager, PlanTrigger, System2Planner};
use anyhow::Result;

#[derive(Clone, Debug)]
pub struct RestartRecoveryReport {
    pub restored_state: Option<PersistedAgentState>,
    pub interrupted_actions_count: usize,
    pub initial_observation: Option<Observation>,
    pub initial_plan: Option<LlmPlanResponse>,
    pub safety_state: SafetyState,
}

#[allow(clippy::too_many_arguments)]
pub async fn run_startup_sequence(
    settings: &Settings,
    adapter: &dyn MinecraftAdapter,
    memory: &MemoryDb,
    system0: &mut System0Guard,
    goal_manager: &mut GoalManager,
    planner: &mut System2Planner,
    registry: &SkillRegistry,
) -> Result<RestartRecoveryReport> {
    // Step 2: Restore Agent State and active goals from SQLite.
    let restored_state = memory.load_agent_state().await?;
    goal_manager.restore_from_memory(memory).await?;

    // Step 3: Detect incomplete actions and mark them interrupted (never re-execute).
    let incomplete = memory.recover_incomplete_actions().await?;
    let interrupted_actions_count = incomplete.len();
    if interrupted_actions_count > 0 {
        tracing::warn!(
            count = interrupted_actions_count,
            "Marked incomplete actions from previous run as interrupted; will NOT re-execute"
        );
    }

    // Step 4: Connect to mcbe-rs-api if not already connected.
    if adapter.connection_status().state != ConnectionState::Connected
        && let Err(err) = adapter.connect().await
    {
        tracing::warn!(error = %err, "Initial connection to mcbe-rs-api failed; entering safe wait");
    }

    // Step 5: Re-observe actual live Minecraft state.
    let initial_observation = match ObservationCollector::collect(adapter, &ObserveOptions::default()).await {
        Ok(obs) => Some(obs),
        Err(err) => {
            tracing::warn!(error = %err, "Initial live observation unavailable");
            None
        }
    };

    // Step 6 & 8: Reconcile live state with System 0 (live Minecraft is the source of truth).
    let now_ms = current_unix_ms();
    let max_obs_age_ms = settings.agent.observation_interval_ms.saturating_mul(5).max(3000);
    let conn = adapter.connection_status();
    let safety_report = system0.evaluate(initial_observation.as_ref(), &conn, now_ms, max_obs_age_ms);

    // Step 7: Re-evaluate goals via System 2 (or fallback default goal if LLM unavailable).
    let mut initial_plan = None;
    if let Some(obs) = &initial_observation
        && settings.system2.enabled
        && settings.system2.goal_generation
        && let Some(plan) = planner
            .plan(
                PlanTrigger::Startup,
                obs,
                safety_report.state,
                goal_manager.short_term(),
                registry,
                memory,
            )
            .await
    {
        let _ = goal_manager.apply_plan(&plan, memory).await;
        initial_plan = Some(plan);
    }
    let _ = goal_manager.ensure_default_goal(memory).await?;

    // Persist reconciled state before starting the main tick loop.
    memory
        .save_agent_state(
            &settings.agent.name,
            safety_report.state,
            goal_manager.active_goal_id(),
            initial_observation.as_ref(),
        )
        .await?;

    Ok(RestartRecoveryReport {
        restored_state,
        interrupted_actions_count,
        initial_observation,
        initial_plan,
        safety_state: safety_report.state,
    })
}
