//! Strict JSON extraction and schema validation for local LLM outputs.

use crate::skills::SkillRegistry;
use serde::{Deserialize, Serialize};
use serde_json::Value;

const FORBIDDEN_SUBSTRINGS: &[&str] = &[
    "execute_command",
    "take_creative_item",
    "clear_account",
    "/tp ",
    "/clear",
    "/effect",
    "/gamemode",
];

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct LlmPlanResponse {
    pub analysis: String,
    #[serde(default)]
    pub long_term_goal: Option<String>,
    pub short_term_goal: String,
    pub recommended_skill: String,
    #[serde(default = "default_empty_object")]
    pub skill_parameters: Value,
    #[serde(default)]
    pub goal_status: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct LlmReflectionResponse {
    pub summary: String,
    #[serde(default)]
    pub lessons: Vec<String>,
    #[serde(default)]
    pub recommended_adjustment: Option<String>,
}

fn default_empty_object() -> Value {
    Value::Object(serde_json::Map::new())
}

/// Extract the first balanced JSON object `{ ... }` from raw LLM text (handles markdown fences).
pub fn extract_json_object(raw: &str) -> Result<String, String> {
    let start = raw
        .find('{')
        .ok_or_else(|| "LLM output does not contain a JSON object".to_owned())?;
    let mut depth = 0i32;
    let mut in_string = false;
    let mut escaped = false;

    for (offset, ch) in raw[start..].char_indices() {
        if in_string {
            if escaped {
                escaped = false;
            } else if ch == '\\' {
                escaped = true;
            } else if ch == '"' {
                in_string = false;
            }
            continue;
        }
        match ch {
            '"' => in_string = true,
            '{' => depth += 1,
            '}' => {
                depth -= 1;
                if depth == 0 {
                    let end = start + offset + ch.len_utf8();
                    return Ok(raw[start..end].to_owned());
                }
            }
            _ => {}
        }
    }
    Err("unterminated JSON object in LLM output".to_owned())
}

/// Parse and strictly validate an LLM planning output against the registered [`SkillRegistry`].
pub fn validate_llm_plan(raw: &str, registry: &SkillRegistry) -> Result<LlmPlanResponse, String> {
    let json_slice = extract_json_object(raw)?;
    let plan: LlmPlanResponse = serde_json::from_str(&json_slice)
        .map_err(|e| format!("LLM plan JSON schema mismatch: {e}"))?;

    if plan.short_term_goal.trim().is_empty() {
        return Err("LLM plan 'short_term_goal' must not be empty".to_owned());
    }
    if plan.analysis.trim().is_empty() {
        return Err("LLM plan 'analysis' must not be empty".to_owned());
    }
    if !registry.contains(&plan.recommended_skill) {
        return Err(format!(
            "LLM recommended unknown or unregistered skill '{}'",
            plan.recommended_skill
        ));
    }
    if !plan.skill_parameters.is_object() {
        return Err("LLM 'skill_parameters' must be a JSON object".to_owned());
    }
    if let Some(status) = &plan.goal_status
        && !matches!(status.as_str(), "in_progress" | "completed" | "blocked")
    {
        return Err(format!("invalid goal_status '{status}'"));
    }

    let params_str = plan.skill_parameters.to_string().to_ascii_lowercase();
    for bad in FORBIDDEN_SUBSTRINGS {
        if params_str.contains(bad) {
            return Err(format!(
                "LLM skill_parameters contains prohibited survival directive '{bad}'"
            ));
        }
    }

    Ok(plan)
}

/// Parse and validate an LLM reflection JSON output.
pub fn validate_llm_reflection(raw: &str) -> Result<LlmReflectionResponse, String> {
    let json_slice = extract_json_object(raw)?;
    let refl: LlmReflectionResponse = serde_json::from_str(&json_slice)
        .map_err(|e| format!("LLM reflection JSON schema mismatch: {e}"))?;
    if refl.summary.trim().is_empty() {
        return Err("LLM reflection 'summary' must not be empty".to_owned());
    }
    Ok(refl)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn validates_fenced_json_plan_and_rejects_unknown_skills() {
        let reg = SkillRegistry::with_defaults();
        let good = r#"```json
        {
          "analysis": "Health is full, area is calm.",
          "long_term_goal": "Explore safely and gather wood",
          "short_term_goal": "Observe surrounding blocks",
          "recommended_skill": "observe_area",
          "skill_parameters": {"radius": 6},
          "goal_status": "in_progress"
        }
        ```"#;
        let parsed = validate_llm_plan(good, &reg).unwrap();
        assert_eq!(parsed.recommended_skill, "observe_area");

        let bad_skill = r#"{
          "analysis": "Try cheating",
          "short_term_goal": "Teleport",
          "recommended_skill": "teleport_anywhere",
          "skill_parameters": {}
        }"#;
        assert!(validate_llm_plan(bad_skill, &reg).is_err());

        let bad_params = r#"{
          "analysis": "Try cheat param",
          "short_term_goal": "Observe",
          "recommended_skill": "observe_area",
          "skill_parameters": {"cmd": "/tp 0 100 0"}
        }"#;
        assert!(validate_llm_plan(bad_params, &reg).is_err());
    }
}
