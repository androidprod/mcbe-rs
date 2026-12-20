//! Skill Library registry and built-in survival skills.

use crate::minecraft::action::{ActionResult, ActionStatus, ActionType, AgentAction};
use crate::minecraft::observation::Observation;
use crate::system0::SafetyState;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::BTreeMap;
use std::sync::Arc;

/// Static metadata describing a registered skill (shared with System 2 prompts and validation).
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct SkillMetadata {
    pub name: String,
    pub description: String,
    pub parameters_schema: String,
    pub read_only: bool,
}

/// A discrete, verifiable capability that System 1 / System 2 can invoke.
pub trait Skill: Send + Sync {
    fn metadata(&self) -> SkillMetadata;

    /// Preconditions on the current Minecraft observation.
    fn can_execute(&self, obs: &Observation) -> Result<(), String> {
        if !obs.world.connected {
            return Err("Minecraft session is not connected".to_owned());
        }
        Ok(())
    }

    /// Safety state preconditions evaluated before planning actions.
    fn safety_check(&self, safety: SafetyState) -> Result<(), String>;

    /// Expand skill parameters into concrete allow-listed [`AgentAction`] steps.
    fn plan_actions(
        &self,
        params: &Value,
        obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String>;

    /// Determine whether the executed action sequence succeeded.
    fn is_success(&self, results: &[ActionResult]) -> bool {
        !results.is_empty() && results.iter().all(|r| r.status == ActionStatus::Completed)
    }

    /// Extract a human-readable failure reason if execution failed.
    fn failure_reason(&self, results: &[ActionResult]) -> Option<String> {
        results
            .iter()
            .find(|r| r.status != ActionStatus::Completed)
            .map(|r| {
                r.error
                    .clone()
                    .unwrap_or_else(|| format!("action ended with status {}", r.status.as_str()))
            })
    }
}

/// Registry holding all permitted skills. Unknown skills are rejected.
#[derive(Clone, Default)]
pub struct SkillRegistry {
    skills: BTreeMap<String, Arc<dyn Skill>>,
}

impl SkillRegistry {
    pub fn with_defaults() -> Self {
        let mut reg = Self::default();
        reg.register(Arc::new(ObserveAreaSkill));
        reg.register(Arc::new(CheckStatusSkill));
        reg.register(Arc::new(ExploreNearbySkill));
        reg.register(Arc::new(EvaluateEnvironmentSkill));
        reg.register(Arc::new(WaitAndObserveSkill));
        crate::skills::survival::register_survival_skills(&mut reg);
        reg
    }

    pub fn register(&mut self, skill: Arc<dyn Skill>) {
        let name = skill.metadata().name;
        self.skills.insert(name, skill);
    }

    pub fn get(&self, name: &str) -> Option<Arc<dyn Skill>> {
        self.skills.get(name).cloned()
    }

    pub fn contains(&self, name: &str) -> bool {
        self.skills.contains_key(name)
    }

    pub fn list_metadata(&self) -> Vec<SkillMetadata> {
        self.skills.values().map(|s| s.metadata()).collect()
    }

    pub fn names(&self) -> Vec<String> {
        self.skills.keys().cloned().collect()
    }
}

struct ObserveAreaSkill;

impl Skill for ObserveAreaSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "observe_area".to_owned(),
            description: "Capture fresh observation and scan nearby loaded blocks.".to_owned(),
            parameters_schema: r#"{"radius": 6, "height": 8}"#.to_owned(),
            read_only: true,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        if safety == SafetyState::Paused {
            return Err("observe_area blocked while paused".to_owned());
        }
        Ok(())
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let radius = params
            .get("radius")
            .and_then(Value::as_u64)
            .unwrap_or(6)
            .clamp(2, 12);
        let height = params
            .get("height")
            .and_then(Value::as_u64)
            .unwrap_or(8)
            .clamp(2, 16);
        Ok(vec![
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
            AgentAction::new(
                ActionType::ScanNearbyBlocks,
                json!({"radius": radius, "height": height, "limit": 128}),
                max_duration_ms,
            ),
        ])
    }
}

struct CheckStatusSkill;

impl Skill for CheckStatusSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "check_status".to_owned(),
            description: "Check player vitals, position, inventory, and connection status."
                .to_owned(),
            parameters_schema: "{}".to_owned(),
            read_only: true,
        }
    }

    fn safety_check(&self, _safety: SafetyState) -> Result<(), String> {
        Ok(())
    }

    fn plan_actions(
        &self,
        _params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        Ok(vec![AgentAction::new(
            ActionType::CheckStatus,
            json!({}),
            max_duration_ms,
        )])
    }
}

struct ExploreNearbySkill;

impl Skill for ExploreNearbySkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "explore_nearby".to_owned(),
            description: "Turn slightly and walk a short safe distance, then re-observe."
                .to_owned(),
            parameters_schema: r#"{"distance": 1.5, "axis": "z", "delta_yaw": 30.0}"#.to_owned(),
            read_only: false,
        }
    }

    fn can_execute(&self, obs: &Observation) -> Result<(), String> {
        if !obs.world.connected {
            return Err("Minecraft session is not connected".to_owned());
        }
        let Some(player) = &obs.player else {
            return Err("player state unavailable".to_owned());
        };
        if player.drive_unavailable.is_some() {
            return Err(format!(
                "movement unavailable: {}",
                player.drive_unavailable.as_deref().unwrap_or("unknown")
            ));
        }
        Ok(())
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        if safety != SafetyState::Normal {
            return Err(format!(
                "explore_nearby requires safety state 'normal', got '{}'",
                safety.as_str()
            ));
        }
        Ok(())
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let distance = params
            .get("distance")
            .and_then(Value::as_f64)
            .unwrap_or(1.5) as f32;
        if !distance.is_finite() || !(-3.0..=3.0).contains(&distance) || distance.abs() < 0.25 {
            return Err("explore_nearby distance magnitude must be in [0.25, 3.0]".to_owned());
        }
        let delta_yaw = params
            .get("delta_yaw")
            .and_then(Value::as_f64)
            .unwrap_or(25.0) as f32;
        if !delta_yaw.is_finite() || !(-180.0..=180.0).contains(&delta_yaw) {
            return Err("explore_nearby delta_yaw must be in [-180, 180]".to_owned());
        }
        let walk_type = match params.get("axis").and_then(Value::as_str) {
            Some("x") => ActionType::WalkX,
            _ => ActionType::WalkZ,
        };
        Ok(vec![
            AgentAction::new(
                ActionType::LookDelta,
                json!({"delta_pitch": 0.0, "delta_yaw": delta_yaw}),
                max_duration_ms,
            ),
            AgentAction::new(walk_type, json!({"distance": distance}), max_duration_ms),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct EvaluateEnvironmentSkill;

impl Skill for EvaluateEnvironmentSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "evaluate_environment".to_owned(),
            description: "Inspect crosshair target, nearby blocks, and current player state."
                .to_owned(),
            parameters_schema: r#"{"max_distance": 5.0, "radius": 6}"#.to_owned(),
            read_only: true,
        }
    }

    fn safety_check(&self, safety: SafetyState) -> Result<(), String> {
        if safety == SafetyState::Paused {
            return Err("evaluate_environment blocked while paused".to_owned());
        }
        Ok(())
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let max_distance = params
            .get("max_distance")
            .and_then(Value::as_f64)
            .unwrap_or(5.0)
            .clamp(1.0, 12.0);
        let radius = params
            .get("radius")
            .and_then(Value::as_u64)
            .unwrap_or(6)
            .clamp(2, 12);
        Ok(vec![
            AgentAction::new(
                ActionType::Raycast,
                json!({"max_distance": max_distance}),
                max_duration_ms,
            ),
            AgentAction::new(
                ActionType::ScanNearbyBlocks,
                json!({"radius": radius, "height": 8, "limit": 128}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}

struct WaitAndObserveSkill;

impl Skill for WaitAndObserveSkill {
    fn metadata(&self) -> SkillMetadata {
        SkillMetadata {
            name: "wait_and_observe".to_owned(),
            description: "Halt safely, wait briefly, and re-observe the world state.".to_owned(),
            parameters_schema: r#"{"duration_ms": 500}"#.to_owned(),
            read_only: true,
        }
    }

    fn safety_check(&self, _safety: SafetyState) -> Result<(), String> {
        Ok(())
    }

    fn plan_actions(
        &self,
        params: &Value,
        _obs: &Observation,
        max_duration_ms: u64,
    ) -> Result<Vec<AgentAction>, String> {
        let wait_ms = params
            .get("duration_ms")
            .and_then(Value::as_u64)
            .unwrap_or(max_duration_ms.min(500))
            .clamp(50, max_duration_ms);
        Ok(vec![
            AgentAction::new(ActionType::Stop, json!({}), max_duration_ms),
            AgentAction::new(
                ActionType::Wait,
                json!({"duration_ms": wait_ms}),
                max_duration_ms,
            ),
            AgentAction::new(ActionType::Observe, json!({}), max_duration_ms),
        ])
    }
}
