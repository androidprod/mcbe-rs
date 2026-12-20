//! Periodic System 2 reflection over recent episodes and action logs.

use crate::memory::{LlmRunRecord, MemoryDb};
use crate::minecraft::observation::current_unix_ms;
use crate::protocol::{LlmReflectionResponse, validate_llm_reflection};
use crate::system2::llm::LlmClient;
use serde_json::json;
use std::sync::Arc;
use uuid::Uuid;

pub struct System2Reflector {
    client: Arc<dyn LlmClient>,
    enabled: bool,
}

impl System2Reflector {
    pub fn new(client: Arc<dyn LlmClient>, enabled: bool) -> Self {
        Self { client, enabled }
    }

    pub async fn reflect(
        &self,
        episode_id: Option<&str>,
        memory: &MemoryDb,
    ) -> Option<LlmReflectionResponse> {
        if !self.enabled {
            return None;
        }
        let started_ms = current_unix_ms();
        let recent_actions = memory.recent_action_logs(16).await.unwrap_or_default();
        let active_goals = memory.list_goals(true, 8).await.unwrap_or_default();

        let system_prompt = "You are System 2 (reflection module) for a Minecraft Bedrock survival AI.\n\
             Respond ONLY with a JSON object: {\"summary\": string, \"lessons\": [string], \"recommended_adjustment\": string|null}.";
        let payload = json!({
            "active_goals": active_goals.iter().map(|g| &g.title).collect::<Vec<_>>(),
            "recent_actions": recent_actions.iter().map(|a| json!({
                "action_type": a.action_type,
                "status": a.status,
                "error": a.error,
            })).collect::<Vec<_>>()
        });
        let user_prompt = format!("Reflect on recent performance:\n{payload}");

        let raw_result = self.client.chat_json(system_prompt, &user_prompt).await;
        let duration_ms = current_unix_ms().saturating_sub(started_ms);

        match raw_result {
            Ok(raw_text) => match validate_llm_reflection(&raw_text) {
                Ok(refl) => {
                    let parsed_json = serde_json::to_string(&refl).ok();
                    let _ = memory
                        .record_llm_run(&LlmRunRecord {
                            run_id: Uuid::new_v4().to_string(),
                            trigger: "periodic_reflection".to_owned(),
                            model: self.client.model_name().to_owned(),
                            prompt_summary: format!("actions={}", recent_actions.len()),
                            raw_response: Some(raw_text),
                            parsed_json: parsed_json.clone(),
                            success: true,
                            error: None,
                            duration_ms,
                            created_at_ms: started_ms,
                        })
                        .await;
                    if let Some(ep_id) = episode_id {
                        let _ = memory
                            .finish_episode(ep_id, "reflected", &refl.summary, parsed_json.as_deref())
                            .await;
                    }
                    Some(refl)
                }
                Err(err) => {
                    let _ = memory
                        .record_llm_run(&LlmRunRecord {
                            run_id: Uuid::new_v4().to_string(),
                            trigger: "periodic_reflection".to_owned(),
                            model: self.client.model_name().to_owned(),
                            prompt_summary: format!("actions={}", recent_actions.len()),
                            raw_response: Some(raw_text),
                            parsed_json: None,
                            success: false,
                            error: Some(err),
                            duration_ms,
                            created_at_ms: started_ms,
                        })
                        .await;
                    None
                }
            },
            Err(err) => {
                let _ = memory
                    .record_llm_run(&LlmRunRecord {
                        run_id: Uuid::new_v4().to_string(),
                        trigger: "periodic_reflection".to_owned(),
                        model: self.client.model_name().to_owned(),
                        prompt_summary: format!("actions={}", recent_actions.len()),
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
