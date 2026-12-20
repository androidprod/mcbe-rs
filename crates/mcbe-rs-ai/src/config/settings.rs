//! Configuration schema, validation, and secret-safe token resolution for `mcbe-rs-ai`.

use anyhow::{Context, Result, bail, ensure};
use serde::{Deserialize, Serialize};
use std::fmt;
use std::path::{Path, PathBuf};
use zeroize::Zeroize;

/// Default WebSocket endpoint exposed by `mcbe-rs-api`.
pub const DEFAULT_MINECRAFT_API_URL: &str = "ws://127.0.0.1:8787/ws";
/// Default environment variable name for the `mcbe-rs-api` Bearer token.
pub const DEFAULT_AUTH_TOKEN_ENV: &str = "MCBE_API_TOKEN";
/// Fallback environment variable name for a token file path.
pub const DEFAULT_AUTH_TOKEN_FILE_ENV: &str = "MCBE_API_TOKEN_FILE";
/// Default local llama.cpp OpenAI-compatible API base URL.
pub const DEFAULT_LLM_BASE_URL: &str = "http://127.0.0.1:8081/v1";

/// Wrapper for sensitive bearer tokens.
///
/// - Never implements `Serialize` so it cannot be accidentally dumped to config files.
/// - Redacts its value in `Debug` and `Display`.
/// - Zeroizes memory on drop.
#[derive(Clone, PartialEq, Eq)]
pub struct SecretToken(String);

impl SecretToken {
    pub fn new(token: impl Into<String>) -> Result<Self> {
        let trimmed = token.into().trim().to_owned();
        ensure!(!trimmed.is_empty(), "auth token must not be empty");
        ensure!(
            !trimmed.chars().any(|c| c.is_control()),
            "auth token must not contain control characters"
        );
        Ok(Self(trimmed))
    }

    /// Expose the raw token exclusively for constructing an `Authorization: Bearer` header.
    pub fn expose_for_header(&self) -> &str {
        &self.0
    }
}

impl Drop for SecretToken {
    fn drop(&mut self) {
        self.0.zeroize();
    }
}

impl fmt::Debug for SecretToken {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("SecretToken([REDACTED])")
    }
}

impl fmt::Display for SecretToken {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str("[REDACTED]")
    }
}

#[derive(Clone, Debug, Default, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Settings {
    pub agent: AgentSettings,
    pub minecraft: MinecraftSettings,
    pub llm: LlmSettings,
    pub system0: System0Settings,
    pub system1: System1Settings,
    pub system2: System2Settings,
    pub memory: MemorySettings,
    pub logging: LoggingSettings,
}

impl Settings {
    /// Load settings from a YAML file and validate all safety invariants.
    pub fn load_from_path(path: impl AsRef<Path>) -> Result<Self> {
        let path = path.as_ref();
        let raw = std::fs::read_to_string(path)
            .with_context(|| format!("failed to read config file: {}", path.display()))?;
        Self::from_yaml_str(&raw)
    }

    /// Parse settings from a YAML string and validate all safety invariants.
    pub fn from_yaml_str(yaml: &str) -> Result<Self> {
        let settings: Self =
            serde_yaml::from_str(yaml).context("failed to parse YAML configuration")?;
        settings.validate()?;
        Ok(settings)
    }

    /// Validate configuration invariants required by the autonomous survival architecture.
    pub fn validate(&self) -> Result<()> {
        self.agent.validate()?;
        self.minecraft.validate()?;
        self.llm.validate()?;
        self.system0.validate()?;
        self.system1.validate()?;
        self.system2.validate()?;
        self.memory.validate()?;
        self.logging.validate()?;
        Ok(())
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AgentMode {
    Autonomous,
    ReadOnly,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct AgentSettings {
    pub name: String,
    pub mode: AgentMode,
    pub tick_interval_ms: u64,
    pub observation_interval_ms: u64,
}

impl Default for AgentSettings {
    fn default() -> Self {
        Self {
            name: "bedrock-ai".to_owned(),
            mode: AgentMode::Autonomous,
            tick_interval_ms: 500,
            observation_interval_ms: 1000,
        }
    }
}

impl AgentSettings {
    pub fn validate(&self) -> Result<()> {
        ensure!(
            !self.name.trim().is_empty(),
            "agent.name must not be empty"
        );
        ensure!(
            self.tick_interval_ms >= 50,
            "agent.tick_interval_ms must be >= 50 ms"
        );
        ensure!(
            self.observation_interval_ms >= 100,
            "agent.observation_interval_ms must be >= 100 ms"
        );
        Ok(())
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct MinecraftSettings {
    pub api_url: String,
    /// Environment variable name holding the Bearer token (preferred over file).
    pub auth_token_env: String,
    /// Optional path to a private file holding the Bearer token.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub auth_token_file: Option<PathBuf>,
    pub reconnect: bool,
    pub reconnect_interval_seconds: u64,
}

impl Default for MinecraftSettings {
    fn default() -> Self {
        Self {
            api_url: DEFAULT_MINECRAFT_API_URL.to_owned(),
            auth_token_env: DEFAULT_AUTH_TOKEN_ENV.to_owned(),
            auth_token_file: None,
            reconnect: true,
            reconnect_interval_seconds: 5,
        }
    }
}

impl MinecraftSettings {
    pub fn validate(&self) -> Result<()> {
        let url = self.api_url.trim();
        ensure!(
            url.starts_with("ws://") || url.starts_with("wss://"),
            "minecraft.api_url must start with ws:// or wss://"
        );
        ensure!(
            !url.contains("token="),
            "minecraft.api_url must not contain auth tokens in the URL"
        );
        ensure!(
            !self.auth_token_env.trim().is_empty(),
            "minecraft.auth_token_env must not be empty"
        );
        ensure!(
            self.reconnect_interval_seconds >= 1,
            "minecraft.reconnect_interval_seconds must be >= 1"
        );
        Ok(())
    }

    /// Resolve the Bearer token with strict priority:
    /// 1. Configured environment variable (`auth_token_env`, default `MCBE_API_TOKEN`)
    /// 2. `MCBE_API_TOKEN_FILE` environment variable
    /// 3. Configured `auth_token_file` path
    ///
    /// Returns `Ok(None)` if no token is configured (for local `--no-auth` mode).
    pub fn resolve_auth_token(&self) -> Result<Option<SecretToken>> {
        if let Ok(val) = std::env::var(&self.auth_token_env)
            && !val.trim().is_empty()
        {
            return Ok(Some(SecretToken::new(val)?));
        }

        if let Ok(file_path) = std::env::var(DEFAULT_AUTH_TOKEN_FILE_ENV)
            && !file_path.trim().is_empty()
        {
            return Self::read_token_file(Path::new(&file_path)).map(Some);
        }

        if let Some(path) = &self.auth_token_file {
            return Self::read_token_file(path).map(Some);
        }

        Ok(None)
    }

    fn read_token_file(path: &Path) -> Result<SecretToken> {
        let raw = std::fs::read_to_string(path)
            .with_context(|| format!("failed to read auth token file: {}", path.display()))?;
        SecretToken::new(raw)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LlmProvider {
    LlamaCpp,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct LlmSettings {
    pub enabled: bool,
    pub provider: LlmProvider,
    pub base_url: String,
    pub model: String,
    pub timeout_seconds: u64,
    pub temperature: f32,
    pub max_tokens: u32,
}

impl Default for LlmSettings {
    fn default() -> Self {
        Self {
            enabled: true,
            provider: LlmProvider::LlamaCpp,
            base_url: DEFAULT_LLM_BASE_URL.to_owned(),
            model: "local-3b".to_owned(),
            timeout_seconds: 90,
            temperature: 0.4,
            max_tokens: 700,
        }
    }
}

impl LlmSettings {
    pub fn validate(&self) -> Result<()> {
        ensure!(
            is_local_http_url(&self.base_url),
            "llm.base_url must point to a local loopback endpoint (127.0.0.1, localhost, or [::1]); external cloud AI APIs are prohibited"
        );
        ensure!(!self.model.trim().is_empty(), "llm.model must not be empty");
        ensure!(
            self.timeout_seconds >= 1,
            "llm.timeout_seconds must be >= 1"
        );
        ensure!(
            (0.0..=2.0).contains(&self.temperature),
            "llm.temperature must be in [0.0, 2.0]"
        );
        ensure!(
            self.max_tokens >= 16 && self.max_tokens <= 4096,
            "llm.max_tokens must be in [16, 4096]"
        );
        Ok(())
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct System0Settings {
    pub enabled: bool,
    pub emergency_stop: bool,
    pub max_action_duration_ms: u64,
    pub max_concurrent_actions: usize,
    pub stop_on_disconnect: bool,
}

impl Default for System0Settings {
    fn default() -> Self {
        Self {
            enabled: true,
            emergency_stop: true,
            max_action_duration_ms: 1000,
            max_concurrent_actions: 1,
            stop_on_disconnect: true,
        }
    }
}

impl System0Settings {
    pub fn validate(&self) -> Result<()> {
        ensure!(
            self.enabled,
            "system0.enabled must be true; System 0 safety control cannot be disabled"
        );
        ensure!(
            self.max_action_duration_ms >= 100,
            "system0.max_action_duration_ms must be >= 100 ms"
        );
        ensure!(
            self.max_concurrent_actions == 1,
            "system0.max_concurrent_actions must be 1"
        );
        Ok(())
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum System1PolicyKind {
    RuleBased,
    DragonHunter,
    Onnx,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct System1Settings {
    pub policy: System1PolicyKind,
    pub enabled: bool,
}

impl Default for System1Settings {
    fn default() -> Self {
        Self {
            policy: System1PolicyKind::RuleBased,
            enabled: true,
        }
    }
}

impl System1Settings {
    pub fn validate(&self) -> Result<()> {
        if self.policy == System1PolicyKind::Onnx {
            bail!("system1.policy = onnx is not yet implemented; use rule_based");
        }
        Ok(())
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct System2Settings {
    pub enabled: bool,
    pub goal_generation: bool,
    pub reflection: bool,
    pub reflection_interval_seconds: u64,
}

impl Default for System2Settings {
    fn default() -> Self {
        Self {
            enabled: true,
            goal_generation: true,
            reflection: true,
            reflection_interval_seconds: 1800,
        }
    }
}

impl System2Settings {
    pub fn validate(&self) -> Result<()> {
        ensure!(
            self.reflection_interval_seconds >= 10,
            "system2.reflection_interval_seconds must be >= 10"
        );
        Ok(())
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct MemorySettings {
    pub database: PathBuf,
    pub checkpoint_interval_seconds: u64,
}

impl Default for MemorySettings {
    fn default() -> Self {
        Self {
            database: PathBuf::from("./data/bedrock-ai/memory.db"),
            checkpoint_interval_seconds: 30,
        }
    }
}

impl MemorySettings {
    pub fn validate(&self) -> Result<()> {
        ensure!(
            !self.database.as_os_str().is_empty(),
            "memory.database must not be empty"
        );
        ensure!(
            self.checkpoint_interval_seconds >= 1,
            "memory.checkpoint_interval_seconds must be >= 1"
        );
        Ok(())
    }
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct LoggingSettings {
    pub level: String,
    pub directory: PathBuf,
}

impl Default for LoggingSettings {
    fn default() -> Self {
        Self {
            level: "info".to_owned(),
            directory: PathBuf::from("./data/bedrock-ai/logs"),
        }
    }
}

impl LoggingSettings {
    pub fn validate(&self) -> Result<()> {
        let lvl = self.level.to_ascii_lowercase();
        ensure!(
            matches!(lvl.as_str(), "trace" | "debug" | "info" | "warn" | "error"),
            "logging.level must be one of trace, debug, info, warn, error"
        );
        ensure!(
            !self.directory.as_os_str().is_empty(),
            "logging.directory must not be empty"
        );
        Ok(())
    }
}

/// Verify that an HTTP(S) URL points strictly to a local loopback host.
pub fn is_local_http_url(url: &str) -> bool {
    let trimmed = url.trim();
    let rest = trimmed
        .strip_prefix("http://")
        .or_else(|| trimmed.strip_prefix("https://"));
    let Some(rest) = rest else {
        return false;
    };
    let authority = rest.split('/').next().unwrap_or("");
    if authority.is_empty() || authority.contains('@') {
        return false;
    }
    let host = if authority.starts_with('[') {
        authority
            .split(']')
            .next()
            .map(|h| format!("{h}]"))
            .unwrap_or_default()
    } else {
        authority.split(':').next().unwrap_or("").to_owned()
    };
    matches!(host.as_str(), "127.0.0.1" | "localhost" | "[::1]")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_settings_are_valid_and_use_actual_api_port() {
        let settings = Settings::default();
        settings.validate().expect("default settings must validate");
        assert_eq!(settings.minecraft.api_url, "ws://127.0.0.1:8787/ws");
        assert_eq!(settings.llm.base_url, "http://127.0.0.1:8081/v1");
        assert_eq!(settings.system0.max_concurrent_actions, 1);
    }

    #[test]
    fn bundled_default_yaml_parses_and_validates() {
        let yaml = include_str!("../../config/default.yaml");
        let parsed = Settings::from_yaml_str(yaml).expect("default.yaml must parse and validate");
        assert_eq!(parsed, Settings::default());
    }

    #[test]
    fn external_cloud_llm_url_is_rejected() {
        let mut settings = Settings::default();
        settings.llm.base_url = "https://api.openai.com/v1".to_owned();
        assert!(settings.validate().is_err());

        settings.llm.base_url = "http://192.168.1.10:8081/v1".to_owned();
        assert!(settings.validate().is_err());

        settings.llm.base_url = "http://localhost:8081/v1".to_owned();
        assert!(settings.validate().is_ok());

        settings.llm.base_url = "http://[::1]:8081/v1".to_owned();
        assert!(settings.validate().is_ok());
    }

    #[test]
    fn system0_cannot_be_disabled_and_concurrency_must_be_one() {
        let mut settings = Settings::default();
        settings.system0.enabled = false;
        assert!(settings.validate().is_err());

        let mut settings = Settings::default();
        settings.system0.max_concurrent_actions = 2;
        assert!(settings.validate().is_err());
    }

    #[test]
    fn token_in_ws_url_is_rejected() {
        let mut settings = Settings::default();
        settings.minecraft.api_url = "ws://127.0.0.1:8787/ws?token=secret".to_owned();
        assert!(settings.validate().is_err());
    }

    #[test]
    fn secret_token_redacts_debug_and_display() {
        let token = SecretToken::new("super-secret-value").unwrap();
        assert!(!format!("{token:?}").contains("super-secret-value"));
        assert!(!format!("{token}").contains("super-secret-value"));
        assert_eq!(token.expose_for_header(), "super-secret-value");
    }

    #[test]
    fn secret_token_rejects_control_characters() {
        assert!(SecretToken::new("abc\r\ndef").is_err());
        assert!(SecretToken::new("   ").is_err());
    }

    #[test]
    fn onnx_policy_is_explicitly_marked_unimplemented() {
        let mut settings = Settings::default();
        settings.system1.policy = System1PolicyKind::Onnx;
        let err = settings.validate().unwrap_err();
        assert!(err.to_string().contains("not yet implemented"));
    }
}
