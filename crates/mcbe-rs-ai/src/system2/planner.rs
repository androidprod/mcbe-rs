//! Event-driven System 2 Planner (never called every frame; degrades gracefully on LLM failure).

use crate::memory::{GoalRecord, LlmRunRecord, MemoryDb};
use crate::minecraft::observation::{Observation, current_unix_ms};
use crate::protocol::{LlmPlanResponse, validate_llm_plan};
use crate::skills::SkillRegistry;
use crate::system0::SafetyState;
use crate::system2::llm::LlmClient;
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::sync::Arc;
use uuid::Uuid;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PlanTrigger {
    Startup,
    GoalCompleted,
    GoalBlocked,
    Stagnation,
    SignificantChange,
    PeriodicReflection,
}

impl PlanTrigger {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Startup => "startup",
            Self::GoalCompleted => "goal_completed",
            Self::GoalBlocked => "goal_blocked",
            Self::Stagnation => "stagnation",
            Self::SignificantChange => "significant_change",
            Self::PeriodicReflection => "periodic_reflection",
        }
    }
}

pub struct System2Planner {
    client: Arc<dyn LlmClient>,
    enabled: bool,
    min_interval_ms: u64,
    last_call_ms: Option<u64>,
}

impl System2Planner {
    pub fn new(client: Arc<dyn LlmClient>, enabled: bool, min_interval_ms: u64) -> Self {
        Self {
            client,
            enabled,
            min_interval_ms,
            last_call_ms: None,
        }
    }

    /// True if enough time has passed since the last LLM call (prevents per-frame invocation).
    pub fn can_invoke(&self, trigger: PlanTrigger, now_ms: u64) -> bool {
        if !self.enabled {
            return false;
        }
        if trigger == PlanTrigger::Startup && self.last_call_ms.is_none() {
            return true;
        }
        match self.last_call_ms {
            None => true,
            Some(prev) => now_ms.saturating_sub(prev) >= self.min_interval_ms,
        }
    }

    /// Invoke the local LLM for planning, validate JSON strictly against `registry`,
    /// record the run in SQLite, and return `None` on failure so System 1 can continue safely.
    pub async fn plan(
        &mut self,
        trigger: PlanTrigger,
        obs: &Observation,
        safety: SafetyState,
        active_goal: Option<&GoalRecord>,
        registry: &SkillRegistry,
        memory: &MemoryDb,
    ) -> Option<LlmPlanResponse> {
        let started_ms = current_unix_ms();
        if !self.can_invoke(trigger, started_ms) {
            return None;
        }
        self.last_call_ms = Some(started_ms);

        let skills_list = registry
            .list_metadata()
            .into_iter()
            .map(|m| format!("- {}: {} (params: {})", m.name, m.description, m.parameters_schema))
            .collect::<Vec<_>>()
            .join("\n");

        let system_prompt = format!(
            "You are System 2 (strategic planner) for an autonomous Minecraft Bedrock survival agent.\n\
             Never issue cheat commands (/tp, /clear, /effect, /gamemode) or raw server commands.\n\
             Respond ONLY with a single JSON object matching:\n\
             {{\"analysis\": string, \"long_term_goal\": string|null, \"short_term_goal\": string, \
             \"recommended_skill\": string, \"skill_parameters\": object, \"goal_status\": \"in_progress\"|\"completed\"|\"blocked\"}}\n\
             Allowed skills:\n{skills_list}"
        );

        let summary_state = json!({
            "trigger": trigger.as_str(),
            "safety_state": safety.as_str(),
            "active_goal": active_goal.map(|g| &g.title),
            "connected": obs.world.connected,
            "game_mode": obs.world.game_mode,
            "dimension": obs.world.dimension,
            "feet": obs.player.as_ref().and_then(|p| p.predicted_feet),
            "vitals": obs.player.as_ref().and_then(|p| p.vitals),
            "entity_count": obs.entities.as_ref().map(Vec::len),
            "nearby_blocks_count": obs.voxels.as_ref().map(|v| v.count),
        });
        let user_prompt = format!("Current observation summary:\n{summary_state}");
        let prompt_summary = format!("trigger={} safety={}", trigger.as_str(), safety.as_str());

        let raw_result = self.client.chat_json(&system_prompt, &user_prompt).await;
        let finished_ms = current_unix_ms();
        let duration_ms = finished_ms.saturating_sub(started_ms);

        match raw_result {
            Ok(raw_text) => match validate_llm_plan(&raw_text, registry) {
                Ok(plan) => {
                    let parsed_json = serde_json::to_string(&plan).ok();
                    let _ = memory
                        .record_llm_run(&LlmRunRecord {
                            run_id: Uuid::new_v4().to_string(),
                            trigger: trigger.as_str().to_owned(),
                            model: self.client.model_name().to_owned(),
                            prompt_summary,
                            raw_response: Some(raw_text),
                            parsed_json,
                            success: true,
                            error: None,
                            duration_ms,
                            created_at_ms: started_ms,
                        })
                        .await;
                    Some(plan)
                }
                Err(validation_err) => {
                    tracing::warn!(
                        trigger = trigger.as_str(),
                        error = %validation_err,
                        "Rejected invalid LLM plan JSON; falling back to System 1"
                    );
                    let _ = memory
                        .record_llm_run(&LlmRunRecord {
                            run_id: Uuid::new_v4().to_string(),
                            trigger: trigger.as_str().to_owned(),
                            model: self.client.model_name().to_owned(),
                            prompt_summary,
                            raw_response: Some(raw_text),
                            parsed_json: None,
                            success: false,
                            error: Some(validation_err),
                            duration_ms,
                            created_at_ms: started_ms,
                        })
                        .await;
                    None
                }
            },
            Err(err) => {
                tracing::warn!(
                    trigger = trigger.as_str(),
                    error = %err,
                    "Local LLM call failed; continuing safely with System 1"
                );
                let _ = memory
                    .record_llm_run(&LlmRunRecord {
                        run_id: Uuid::new_v4().to_string(),
                        trigger: trigger.as_str().to_owned(),
                        model: self.client.model_name().to_owned(),
                        prompt_summary,
                        raw_response: None,
                        parsed_json: None,
                        success: false,
                        error: Some(err.to_string()),
                        duration_ms,
                        created_at_ms: started_ms,
                    })
                    .await;
                None
            }
        }
    }
}
