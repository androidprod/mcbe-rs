//! Executes registered skills strictly through System 0 verification and `ActionExecutor`.

use crate::memory::MemoryDb;
use crate::minecraft::action::{ActionExecutor, ActionResult, ActionStatus};
use crate::minecraft::observation::{Observation, current_unix_ms};
use crate::minecraft::MinecraftAdapter;
use crate::skills::SkillRegistry;
use crate::system0::{SafetyContext, System0Guard};
use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct SkillExecutionOutcome {
    pub skill_name: String,
    pub succeeded: bool,
    pub failure_reason: Option<String>,
    pub action_results: Vec<ActionResult>,
    pub requires_reobservation: bool,
}

/// Runs registered skills step-by-step, enforcing System 0 verification on every single action.
pub struct SkillExecutor {
    registry: SkillRegistry,
    action_executor: ActionExecutor,
    max_action_duration_ms: u64,
    max_obs_age_ms: u64,
}

impl SkillExecutor {
    pub fn new(
        registry: SkillRegistry,
        action_executor: ActionExecutor,
        max_action_duration_ms: u64,
        max_obs_age_ms: u64,
    ) -> Self {
        Self {
            registry,
            action_executor,
            max_action_duration_ms,
            max_obs_age_ms,
        }
    }

    pub fn registry(&self) -> &SkillRegistry {
        &self.registry
    }

    pub fn action_executor(&self) -> &ActionExecutor {
        &self.action_executor
    }

    #[allow(clippy::too_many_arguments)]
    pub async fn execute(
        &self,
        skill_name: &str,
        params: &Value,
        obs: &Observation,
        system0: &mut System0Guard,
        adapter: &dyn MinecraftAdapter,
        memory: Option<&MemoryDb>,
        episode_id: Option<&str>,
        goal_id: Option<&str>,
    ) -> SkillExecutionOutcome {
        let Some(skill) = self.registry.get(skill_name) else {
            return SkillExecutionOutcome {
                skill_name: skill_name.to_owned(),
                succeeded: false,
                failure_reason: Some(format!("unknown skill '{skill_name}'")),
                action_results: Vec::new(),
                requires_reobservation: false,
            };
        };

        if let Err(reason) = skill.safety_check(system0.state()) {
            return SkillExecutionOutcome {
                skill_name: skill_name.to_owned(),
                succeeded: false,
                failure_reason: Some(reason),
                action_results: Vec::new(),
                requires_reobservation: false,
            };
        }

        if let Err(reason) = skill.can_execute(obs) {
            return SkillExecutionOutcome {
                skill_name: skill_name.to_owned(),
                succeeded: false,
                failure_reason: Some(reason),
                action_results: Vec::new(),
                requires_reobservation: false,
            };
        }

        let actions = match skill.plan_actions(params, obs, self.max_action_duration_ms) {
            Ok(list) => list,
            Err(reason) => {
                return SkillExecutionOutcome {
                    skill_name: skill_name.to_owned(),
                    succeeded: false,
                    failure_reason: Some(reason),
                    action_results: Vec::new(),
                    requires_reobservation: false,
                };
            }
        };

        let mut results = Vec::with_capacity(actions.len());
        let mut requires_reobservation = false;

        for action in actions {
            let conn = adapter.connection_status();
            let now_ms = current_unix_ms();
            let ctx = SafetyContext {
                obs: Some(obs),
                conn: &conn,
                now_ms,
                max_obs_age_ms: self.max_obs_age_ms,
            };

            let verified = match system0.verify_action(action, ctx) {
                Ok(v) => v,
                Err(rejected) => {
                    let rej = *rejected;
                    system0.watchdog_mut().record_action_result(&rej);
                    if let Some(db) = memory {
                        let _ = db.record_action_result(&rej, episode_id, goal_id).await;
                    }
                    results.push(rej);
                    break;
                }
            };

            if let Some(db) = memory {
                let _ = db
                    .record_action_started(verified.action(), episode_id, goal_id)
                    .await;
            }

            let res = self.action_executor.execute_verified(verified, adapter).await;
            system0.watchdog_mut().record_action_result(&res);
            if let Some(db) = memory {
                let _ = db.record_action_result(&res, episode_id, goal_id).await;
            }
            if res.requires_reobservation {
                requires_reobservation = true;
            }
            let stop_early = res.status != ActionStatus::Completed;
            results.push(res);
            if stop_early {
                break;
            }
        }

        let succeeded = skill.is_success(&results);
        let failure_reason = if succeeded {
            None
        } else {
            skill.failure_reason(&results)
        };

        SkillExecutionOutcome {
            skill_name: skill_name.to_owned(),
            succeeded,
            failure_reason,
            action_results: results,
            requires_reobservation,
        }
    }
}
