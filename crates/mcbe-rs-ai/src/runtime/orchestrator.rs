//! Main 3-layer autonomous orchestrator combining System 0, System 1, System 2, Memory, and Adapter.

use crate::config::Settings;
use crate::memory::{ControlSignal, EpisodeRecord, MemoryDb};
use crate::minecraft::{
    ActionExecutor, ConnectionState, MinecraftAdapter, Observation, ObservationCollector,
    ObserveOptions, current_unix_ms,
};
use crate::runtime::lifecycle::{RestartRecoveryReport, run_startup_sequence};
use crate::runtime::scheduler::LoopScheduler;
use crate::skills::{SkillExecutor, SkillRegistry};
use crate::system0::{SafetyState, System0Guard};
use crate::system1::{Policy, PolicyContext, RuleBasedPolicy, System1Executor};
use crate::system2::{GoalManager, LlmClient, PlanTrigger, System2Planner, System2Reflector};
use anyhow::Result;
use serde_json::Value;
use std::sync::Arc;
use std::time::Duration;
use tokio::sync::watch;
use uuid::Uuid;

#[derive(Clone, Debug)]
pub struct RunSummary {
    pub ticks_executed: u64,
    pub actions_executed: u64,
    pub observations_collected: u64,
    pub llm_plans_applied: u64,
    pub reflections_completed: u64,
    pub final_safety_state: SafetyState,
    pub recovery: RestartRecoveryReport,
}

pub struct Orchestrator {
    settings: Settings,
    adapter: Arc<dyn MinecraftAdapter>,
    memory: MemoryDb,
    system0: System0Guard,
    system1: System1Executor,
    planner: System2Planner,
    reflector: System2Reflector,
    goal_manager: GoalManager,
    scheduler: LoopScheduler,
}

impl Orchestrator {
    pub fn new(
        settings: Settings,
        adapter: Arc<dyn MinecraftAdapter>,
        memory: MemoryDb,
        llm_client: Arc<dyn LlmClient>,
    ) -> Self {
        let registry = SkillRegistry::with_defaults();
        let action_executor = ActionExecutor::new();
        let max_obs_age_ms = settings
            .agent
            .observation_interval_ms
            .saturating_mul(5)
            .max(3000);
        let skill_executor = SkillExecutor::new(
            registry,
            action_executor,
            settings.system0.max_action_duration_ms,
            max_obs_age_ms,
        );
        let policy: Arc<dyn Policy> = Arc::new(RuleBasedPolicy);
        let system1 = System1Executor::new(policy, skill_executor);
        let system0 = System0Guard::new(settings.system0.clone(), settings.agent.mode);
        let min_llm_interval_ms = settings.agent.tick_interval_ms.saturating_mul(6).max(500);
        let planner = System2Planner::new(
            llm_client.clone(),
            settings.system2.enabled && settings.llm.enabled,
            min_llm_interval_ms,
        );
        let reflector = System2Reflector::new(
            llm_client,
            settings.system2.enabled && settings.system2.reflection && settings.llm.enabled,
        );
        let scheduler = LoopScheduler::from_settings(&settings);

        Self {
            settings,
            adapter,
            memory,
            system0,
            system1,
            planner,
            reflector,
            goal_manager: GoalManager::new(),
            scheduler,
        }
    }

    /// Run the autonomous loop until `max_ticks` is reached, `shutdown_rx` signals true,
    /// or an operator `ControlSignal::Stop` is received via SQLite.
    pub async fn run(
        &mut self,
        max_ticks: Option<u64>,
        mut shutdown_rx: watch::Receiver<bool>,
    ) -> Result<RunSummary> {
        let registry = self.system1.skill_executor().registry().clone();
        let recovery = run_startup_sequence(
            &self.settings,
            self.adapter.as_ref(),
            &self.memory,
            &mut self.system0,
            &mut self.goal_manager,
            &mut self.planner,
            &registry,
        )
        .await?;

        let episode_id = Uuid::new_v4().to_string();
        let start_ms = current_unix_ms();
        self.memory
            .start_episode(&EpisodeRecord {
                episode_id: episode_id.clone(),
                goal_id: self.goal_manager.active_goal_id().map(str::to_owned),
                started_at_ms: start_ms,
                ended_at_ms: None,
                outcome: None,
                summary: None,
                reflection_json: None,
            })
            .await?;

        self.scheduler.init_reflection_clock(start_ms);
        let mut last_obs: Option<Observation> = recovery.initial_observation.clone();
        if last_obs.is_some() {
            self.scheduler.mark_observed(start_ms);
        }

        let mut preferred_skill: Option<String> = recovery
            .initial_plan
            .as_ref()
            .map(|p| p.recommended_skill.clone());
        let mut preferred_params: Option<Value> = recovery
            .initial_plan
            .as_ref()
            .map(|p| p.skill_parameters.clone());
        let mut prev_safety = recovery.safety_state;

        let mut ticks_executed: u64 = 0;
        let mut actions_executed: u64 = 0;
        let mut observations_collected: u64 = u64::from(last_obs.is_some());
        let mut llm_plans_applied: u64 = u64::from(recovery.initial_plan.is_some());
        let mut reflections_completed: u64 = 0;
        let max_obs_age_ms = self
            .settings
            .agent
            .observation_interval_ms
            .saturating_mul(5)
            .max(3000);
        let read_only = self.settings.agent.mode == crate::config::AgentMode::ReadOnly;

        loop {
            if *shutdown_rx.borrow() {
                break;
            }
            if let Some(limit) = max_ticks
                && ticks_executed >= limit
            {
                break;
            }

            // 1. Check out-of-band operator control signals (pause / resume / stop).
            match self.memory.take_control_signal().await? {
                ControlSignal::Pause => {
                    self.system0.pause();
                    self.system1
                        .skill_executor()
                        .action_executor()
                        .cancel_active(self.adapter.as_ref())
                        .await;
                    tracing::info!("Agent paused via control signal");
                }
                ControlSignal::Resume => {
                    self.system0.clear_emergency();
                    self.system0.resume();
                    self.system1
                        .skill_executor()
                        .action_executor()
                        .clear_emergency_stop();
                    tracing::info!("Agent resumed via control signal");
                }
                ControlSignal::Stop => {
                    self.system0.trigger_emergency("stop signal received");
                    self.system1
                        .skill_executor()
                        .action_executor()
                        .trigger_emergency_stop();
                    self.system1
                        .skill_executor()
                        .action_executor()
                        .cancel_active(self.adapter.as_ref())
                        .await;
                    tracing::info!("Agent stopping cleanly via control signal");
                    break;
                }
                ControlSignal::None => {}
            }

            let now_ms = current_unix_ms();
            let conn_status = self.adapter.connection_status();

            // 2. Collect fresh observation whenever due or required after disconnect/timeout.
            if conn_status.state == ConnectionState::Connected
                && self
                    .scheduler
                    .should_observe(now_ms, conn_status.needs_reobservation)
            {
                match ObservationCollector::collect(self.adapter.as_ref(), &ObserveOptions::default())
                    .await
                {
                    Ok(obs) => {
                        self.scheduler.mark_observed(current_unix_ms());
                        last_obs = Some(obs);
                        observations_collected += 1;
                    }
                    Err(err) => {
                        tracing::warn!(error = %err, "Observation collection failed");
                    }
                }
            }

            // 3. System 0 safety evaluation (always highest priority).
            let conn_after_obs = self.adapter.connection_status();
            let safety_report = self.system0.evaluate(
                last_obs.as_ref(),
                &conn_after_obs,
                current_unix_ms(),
                max_obs_age_ms,
            );

            // If safety degraded to Emergency, immediately cancel any active action.
            if safety_report.state == SafetyState::Emergency && prev_safety != SafetyState::Emergency
            {
                self.system1
                    .skill_executor()
                    .action_executor()
                    .cancel_active(self.adapter.as_ref())
                    .await;
            }

            // 4. Event-driven System 2 planning (never per-frame).
            if let Some(obs) = &last_obs {
                let trigger = if safety_report.stagnant {
                    Some(PlanTrigger::Stagnation)
                } else if safety_report.state != prev_safety
                    && matches!(
                        safety_report.state,
                        SafetyState::Caution | SafetyState::Recovery | SafetyState::Retreat
                    )
                {
                    Some(PlanTrigger::SignificantChange)
                } else {
                    None
                };

                if let Some(trig) = trigger
                    && let Some(plan) = self
                        .planner
                        .plan(
                            trig,
                            obs,
                            safety_report.state,
                            self.goal_manager.short_term(),
                            &registry,
                            &self.memory,
                        )
                        .await
                {
                    let _ = self.goal_manager.apply_plan(&plan, &self.memory).await;
                    preferred_skill = Some(plan.recommended_skill);
                    preferred_params = Some(plan.skill_parameters);
                    llm_plans_applied += 1;
                    if trig == PlanTrigger::Stagnation {
                        self.system0.watchdog_mut().reset();
                    }
                }
            }
            prev_safety = safety_report.state;

            // 5. System 1 skill selection and System 0-gated execution.
            if safety_report.state != SafetyState::Paused
                && conn_after_obs.state == ConnectionState::Connected
                && let Some(obs) = last_obs.as_ref()
            {
                let ctx = PolicyContext {
                    observation: obs,
                    safety_state: safety_report.state,
                    active_goal: self.goal_manager.short_term(),
                    preferred_skill: preferred_skill.as_deref(),
                    preferred_params: preferred_params.as_ref(),
                    stagnant: safety_report.stagnant,
                    tick_count: ticks_executed,
                    read_only_mode: read_only,
                };
                let goal_id = self.goal_manager.active_goal_id().map(str::to_owned);
                let (_decision, outcome) = self
                    .system1
                    .step(
                        &ctx,
                        &mut self.system0,
                        self.adapter.as_ref(),
                        Some(&self.memory),
                        Some(&episode_id),
                        goal_id.as_deref(),
                    )
                    .await;
                actions_executed += outcome.action_results.len() as u64;

                // Clear one-shot preferred skill after execution; if failed, let System 2 replan on next eligible trigger.
                preferred_skill = None;
                preferred_params = None;
            }

            // 6. Periodic checkpointing and reflection.
            let after_tick_ms = current_unix_ms();
            if self.scheduler.should_checkpoint(after_tick_ms) {
                let _ = self
                    .memory
                    .save_agent_state(
                        &self.settings.agent.name,
                        self.system0.state(),
                        self.goal_manager.active_goal_id(),
                        last_obs.as_ref(),
                    )
                    .await;
                self.scheduler.mark_checkpointed(after_tick_ms);
            }

            if self.scheduler.should_reflect(after_tick_ms) {
                if self
                    .reflector
                    .reflect(Some(&episode_id), &self.memory)
                    .await
                    .is_some()
                {
                    reflections_completed += 1;
                }
                self.scheduler.mark_reflected(after_tick_ms);
            }

            ticks_executed += 1;
            if let Some(limit) = max_ticks
                && ticks_executed >= limit
            {
                break;
            }

            // Wait for next tick or immediate shutdown signal.
            let sleep_dur = Duration::from_millis(self.settings.agent.tick_interval_ms);
            tokio::select! {
                _ = tokio::time::sleep(sleep_dur) => {}
                _ = shutdown_rx.changed() => {
                    if *shutdown_rx.borrow() {
                        break;
                    }
                }
            }
        }

        // Clean shutdown: cancel active actions, save final state, close episode.
        self.system1
            .skill_executor()
            .action_executor()
            .cancel_active(self.adapter.as_ref())
            .await;
        let final_state = self.system0.state();
        let _ = self
            .memory
            .save_agent_state(
                &self.settings.agent.name,
                final_state,
                self.goal_manager.active_goal_id(),
                last_obs.as_ref(),
            )
            .await;
        let _ = self
            .memory
            .finish_episode(
                &episode_id,
                "stopped",
                &format!("completed {ticks_executed} ticks, {actions_executed} actions"),
                None,
            )
            .await;

        Ok(RunSummary {
            ticks_executed,
            actions_executed,
            observations_collected,
            llm_plans_applied,
            reflections_completed,
            final_safety_state: final_state,
            recovery,
        })
    }
}
