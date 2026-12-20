//! Initial rule-based System 1 policy (continues operating safely even if System 2 LLM is offline).

use crate::system0::SafetyState;
use crate::system1::policy::{Policy, PolicyContext, PolicyDecision};
use serde_json::json;

/// Deterministic, safe rule-based policy for normal survival operation.
#[derive(Clone, Debug, Default)]
pub struct RuleBasedPolicy;

impl Policy for RuleBasedPolicy {
    fn name(&self) -> &'static str {
        "rule_based"
    }

    fn select(&self, ctx: &PolicyContext<'_>, available_skills: &[String]) -> PolicyDecision {
        // 1. Safety-first overrides when System 0 is not Normal.
        match ctx.safety_state {
            SafetyState::Emergency | SafetyState::Paused | SafetyState::Retreat => {
                return PolicyDecision {
                    skill_name: "wait_and_observe".to_owned(),
                    parameters: json!({"duration_ms": 400}),
                    rationale: format!(
                        "safety state '{}' prioritizes halting and re-observing",
                        ctx.safety_state.as_str()
                    ),
                };
            }
            SafetyState::Recovery => {
                return PolicyDecision {
                    skill_name: "check_status".to_owned(),
                    parameters: json!({}),
                    rationale: "recovery state monitors vitals before resuming activity".to_owned(),
                };
            }
            SafetyState::Caution => {
                return PolicyDecision {
                    skill_name: "observe_area".to_owned(),
                    parameters: json!({"radius": 6, "height": 6}),
                    rationale: "caution state observes surroundings without mutating".to_owned(),
                };
            }
            SafetyState::Normal => {}
        }

        // 2. Read-only mode restricts to non-mutating observation skills.
        if ctx.read_only_mode {
            let skill = match ctx.tick_count % 3 {
                0 => "observe_area",
                1 => "evaluate_environment",
                _ => "check_status",
            };
            return PolicyDecision {
                skill_name: skill.to_owned(),
                parameters: json!({}),
                rationale: "read-only mode cycles safe observation skills".to_owned(),
            };
        }

        // 3. Honor System 2 preferred skill if registered.
        if let Some(pref) = ctx.preferred_skill
            && available_skills.iter().any(|s| s == pref)
        {
            return PolicyDecision {
                skill_name: pref.to_owned(),
                parameters: ctx.preferred_params.cloned().unwrap_or_else(|| json!({})),
                rationale: format!("executing System 2 planned skill '{pref}'"),
            };
        }

        // 4. Stagnation recovery: re-evaluate environment and change heading.
        if ctx.stagnant {
            return PolicyDecision {
                skill_name: "evaluate_environment".to_owned(),
                parameters: json!({"max_distance": 5.0, "radius": 6}),
                rationale: "stagnation detected; re-evaluating environment".to_owned(),
            };
        }

        // 5. Fallback autonomous cycle (works even when System 2 LLM is unavailable).
        let goal_hint = ctx
            .active_goal
            .map(|g| g.title.to_ascii_lowercase())
            .unwrap_or_default();
        if goal_hint.contains("explore") && ctx.tick_count.is_multiple_of(2) {
            let axis = if (ctx.tick_count / 2).is_multiple_of(2) {
                "z"
            } else {
                "x"
            };
            return PolicyDecision {
                skill_name: "explore_nearby".to_owned(),
                parameters: json!({"distance": 1.5, "axis": axis, "delta_yaw": 30.0}),
                rationale: "autonomous exploration step aligned with active goal".to_owned(),
            };
        }

        match ctx.tick_count % 4 {
            0 => PolicyDecision {
                skill_name: "observe_area".to_owned(),
                parameters: json!({"radius": 6, "height": 8}),
                rationale: "periodic area observation".to_owned(),
            },
            1 => PolicyDecision {
                skill_name: "evaluate_environment".to_owned(),
                parameters: json!({"max_distance": 5.0, "radius": 6}),
                rationale: "periodic environment evaluation".to_owned(),
            },
            2 => PolicyDecision {
                skill_name: "explore_nearby".to_owned(),
                parameters: json!({"distance": 1.25, "axis": "z", "delta_yaw": 20.0}),
                rationale: "short autonomous exploration step".to_owned(),
            },
            _ => PolicyDecision {
                skill_name: "check_status".to_owned(),
                parameters: json!({}),
                rationale: "periodic status verification".to_owned(),
            },
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::minecraft::Observation;
    use crate::skills::SkillRegistry;
    use serde_json::json;

    #[test]
    fn rule_based_policy_respects_safety_state_and_read_only_mode() {
        let policy = RuleBasedPolicy;
        let registry = SkillRegistry::with_defaults();
        let names = registry.names();
        let obs = Observation::from_api_value(json!({"connected": true}), 1000, 1).unwrap();

        let emergency_ctx = PolicyContext {
            observation: &obs,
            safety_state: SafetyState::Emergency,
            active_goal: None,
            preferred_skill: Some("explore_nearby"),
            preferred_params: None,
            stagnant: false,
            tick_count: 0,
            read_only_mode: false,
        };
        let dec = policy.select(&emergency_ctx, &names);
        assert_eq!(dec.skill_name, "wait_and_observe");

        let ro_ctx = PolicyContext {
            observation: &obs,
            safety_state: SafetyState::Normal,
            active_goal: None,
            preferred_skill: Some("explore_nearby"),
            preferred_params: None,
            stagnant: false,
            tick_count: 1,
            read_only_mode: true,
        };
        let dec = policy.select(&ro_ctx, &names);
        assert_eq!(dec.skill_name, "evaluate_environment");
    }
}
