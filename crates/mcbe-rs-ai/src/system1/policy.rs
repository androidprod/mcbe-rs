//! System 1 Policy interface (supports `RuleBasedPolicy` now and future `OnnxPolicy`).

use crate::memory::GoalRecord;
use crate::minecraft::Observation;
use crate::system0::SafetyState;
use serde::{Deserialize, Serialize};
use serde_json::Value;

/// Inputs provided to a System 1 policy on each decision tick.
#[derive(Clone, Debug)]
pub struct PolicyContext<'a> {
    pub observation: &'a Observation,
    pub safety_state: SafetyState,
    pub active_goal: Option<&'a GoalRecord>,
    pub preferred_skill: Option<&'a str>,
    pub preferred_params: Option<&'a Value>,
    pub stagnant: bool,
    pub tick_count: u64,
    pub read_only_mode: bool,
}

/// Output of a System 1 policy: a registered skill name + parameters.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PolicyDecision {
    pub skill_name: String,
    pub parameters: Value,
    pub rationale: String,
}

/// Fast reactive policy trait. Future PPO/ONNX models implement this exact trait.
pub trait Policy: Send + Sync {
    fn name(&self) -> &'static str;
    fn select(&self, ctx: &PolicyContext<'_>, available_skills: &[String]) -> PolicyDecision;
}
