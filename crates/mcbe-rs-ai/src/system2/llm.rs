//! Local-only llama.cpp OpenAI-compatible HTTP client.

use crate::config::LlmSettings;
use crate::config::settings::is_local_http_url;
use futures_util::future::BoxFuture;
use serde::Deserialize;
use serde_json::json;
use std::fmt;
use std::time::Duration;

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum LlmError {
    Disabled,
    ExternalUrlBlocked(String),
    Timeout(String),
    Http(String),
    InvalidResponse(String),
}

impl fmt::Display for LlmError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Disabled => write!(f, "LLM is disabled in configuration"),
            Self::ExternalUrlBlocked(url) => {
                write!(f, "blocked non-local LLM URL (cloud APIs prohibited): {url}")
            }
            Self::Timeout(msg) => write!(f, "local LLM request timed out: {msg}"),
            Self::Http(msg) => write!(f, "local LLM HTTP error: {msg}"),
            Self::InvalidResponse(msg) => write!(f, "invalid LLM response: {msg}"),
        }
    }
}

impl std::error::Error for LlmError {}

/// Trait abstracting local LLM inference (production `LlamaCppClient` or mock in tests).
pub trait LlmClient: Send + Sync {
    fn model_name(&self) -> &str;
    fn chat_json(
        &self,
        system_prompt: &str,
        user_prompt: &str,
    ) -> BoxFuture<'_, Result<String, LlmError>>;
}

/// OpenAI-compatible HTTP client targeting a local `llama.cpp` server.
#[derive(Clone)]
pub struct LlamaCppClient {
    http: reqwest::Client,
    endpoint: String,
    model: String,
    temperature: f32,
    max_tokens: u32,
    enabled: bool,
}

impl LlamaCppClient {
    pub fn new(settings: &LlmSettings) -> Result<Self, LlmError> {
        if !is_local_http_url(&settings.base_url) {
            return Err(LlmError::ExternalUrlBlocked(settings.base_url.clone()));
        }
        let http = reqwest::Client::builder()
            .timeout(Duration::from_secs(settings.timeout_seconds))
            .build()
            .map_err(|e| LlmError::Http(format!("failed to build HTTP client: {e}")))?;

        let base = settings.base_url.trim_end_matches('/');
        let endpoint = format!("{base}/chat/completions");

        Ok(Self {
            http,
            endpoint,
            model: settings.model.clone(),
            temperature: settings.temperature,
            max_tokens: settings.max_tokens,
            enabled: settings.enabled,
        })
    }
}

#[derive(Deserialize)]
struct ChatCompletionResponse {
    choices: Vec<ChatChoice>,
}

#[derive(Deserialize)]
struct ChatChoice {
    message: ChatMessage,
}

#[derive(Deserialize)]
struct ChatMessage {
    content: Option<String>,
}

impl LlmClient for LlamaCppClient {
    fn model_name(&self) -> &str {
        &self.model
    }

    fn chat_json(
        &self,
        system_prompt: &str,
        user_prompt: &str,
    ) -> BoxFuture<'_, Result<String, LlmError>> {
        let body = json!({
            "model": self.model,
            "temperature": self.temperature,
            "max_tokens": self.max_tokens,
            "response_format": { "type": "json_object" },
            "messages": [
                { "role": "system", "content": system_prompt },
                { "role": "user", "content": user_prompt }
            ]
        });

        Box::pin(async move {
            if !self.enabled {
                return Err(LlmError::Disabled);
            }
            let resp = self
                .http
                .post(&self.endpoint)
                .json(&body)
                .send()
                .await
                .map_err(|e| {
                    if e.is_timeout() {
                        LlmError::Timeout(e.to_string())
                    } else {
                        LlmError::Http(e.to_string())
                    }
                })?;

            let status = resp.status();
            if !status.is_success() {
                let text = resp.text().await.unwrap_or_default();
                return Err(LlmError::Http(format!("HTTP {status}: {text}")));
            }

            let parsed: ChatCompletionResponse = resp
                .json()
                .await
                .map_err(|e| LlmError::InvalidResponse(format!("JSON decode failed: {e}")))?;

            let content = parsed
                .choices
                .into_iter()
                .next()
                .and_then(|c| c.message.content)
                .ok_or_else(|| LlmError::InvalidResponse("missing choices[0].message.content".to_owned()))?;

            Ok(content)
        })
    }
}
