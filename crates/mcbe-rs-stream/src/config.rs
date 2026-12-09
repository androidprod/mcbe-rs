use serde::{Deserialize, Serialize};
use std::path::PathBuf;

/// Selectable individual camera presets (also used inside `auto_modes`).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CameraPreset {
    FirstPerson,
    ThirdBack,
    ThirdFront,
    Fixed,
    Orbit,
}

impl CameraPreset {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::FirstPerson => "first_person",
            Self::ThirdBack => "third_back",
            Self::ThirdFront => "third_front",
            Self::Fixed => "fixed",
            Self::Orbit => "orbit",
        }
    }
}

/// Top-level streaming camera mode (either `auto` rotation or one fixed preset).
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CameraMode {
    Auto,
    FirstPerson,
    ThirdBack,
    ThirdFront,
    Fixed,
    Orbit,
}

impl CameraMode {
    pub fn as_preset(self) -> Option<CameraPreset> {
        match self {
            Self::Auto => None,
            Self::FirstPerson => Some(CameraPreset::FirstPerson),
            Self::ThirdBack => Some(CameraPreset::ThirdBack),
            Self::ThirdFront => Some(CameraPreset::ThirdFront),
            Self::Fixed => Some(CameraPreset::Fixed),
            Self::Orbit => Some(CameraPreset::Orbit),
        }
    }
}

/// Overlay placement for live MCP operation logs inside `/view`.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum McpLogPosition {
    Off,
    Top,
    Bottom,
    Left,
    Right,
}

impl Default for McpLogPosition {
    fn default() -> Self {
        Self::Left
    }
}

/// OBS WebSocket v5 (`obws`) connection and browser-source sync settings.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct ObsConfig {
    pub enabled: bool,
    pub host: String,
    pub port: u16,
    pub password: String,
    pub scene_name: String,
    pub source_name: String,
    pub width: u32,
    pub height: u32,
}

impl Default for ObsConfig {
    fn default() -> Self {
        Self {
            enabled: false,
            host: "127.0.0.1".to_owned(),
            port: 4455,
            password: String::new(),
            scene_name: String::new(),
            source_name: "mcbe-rs-stream".to_owned(),
            width: 1920,
            height: 1080,
        }
    }
}

/// Full streaming configuration served & persisted by `mcbe-rs-stream`.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct StreamConfig {
    pub mode: CameraMode,
    pub auto_modes: Vec<CameraPreset>,
    pub auto_interval_secs: u32,
    pub orbit_speed: f32,
    pub orbit_distance: f32,
    pub orbit_height: f32,
    pub fixed_position: [f32; 3],
    pub fixed_look_at_bot: bool,
    pub fixed_yaw: f32,
    pub fixed_pitch: f32,
    pub show_hud: bool,
    pub show_camera_badge: bool,
    pub mcp_log_position: McpLogPosition,
    pub mcp_log_max_items: u8,
    pub mcp_log_include_reads: bool,
    pub fov: f32,
    pub render_distance: u8,
    pub obs: ObsConfig,
}

impl Default for StreamConfig {
    fn default() -> Self {
        Self {
            mode: CameraMode::Auto,
            auto_modes: vec![
                CameraPreset::FirstPerson,
                CameraPreset::ThirdBack,
                CameraPreset::ThirdFront,
                CameraPreset::Orbit,
            ],
            auto_interval_secs: 15,
            orbit_speed: 0.35,
            orbit_distance: 5.5,
            orbit_height: 2.2,
            fixed_position: [0.0, 72.0, 8.0],
            fixed_look_at_bot: true,
            fixed_yaw: 0.0,
            fixed_pitch: 12.0,
            show_hud: false,
            show_camera_badge: true,
            mcp_log_position: McpLogPosition::Left,
            mcp_log_max_items: 6,
            mcp_log_include_reads: false,
            fov: 72.0,
            render_distance: 6,
            obs: ObsConfig::default(),
        }
    }
}

impl StreamConfig {
    pub fn sanitized(mut self) -> Self {
        // Deduplicate auto_modes while preserving order; fallback to ThirdBack if empty.
        let mut seen = Vec::new();
        for m in self.auto_modes {
            if !seen.contains(&m) {
                seen.push(m);
            }
        }
        if seen.is_empty() {
            seen.push(CameraPreset::ThirdBack);
        }
        self.auto_modes = seen;
        self.auto_interval_secs = self.auto_interval_secs.clamp(3, 300);
        self.orbit_speed = if self.orbit_speed.is_finite() {
            self.orbit_speed.clamp(0.05, 2.0)
        } else {
            0.35
        };
        self.orbit_distance = if self.orbit_distance.is_finite() {
            self.orbit_distance.clamp(2.0, 24.0)
        } else {
            5.5
        };
        self.orbit_height = if self.orbit_height.is_finite() {
            self.orbit_height.clamp(-5.0, 16.0)
        } else {
            2.2
        };
        for c in &mut self.fixed_position {
            if !c.is_finite() {
                *c = 0.0;
            }
        }
        self.fixed_yaw = if self.fixed_yaw.is_finite() {
            self.fixed_yaw.rem_euclid(360.0)
        } else {
            0.0
        };
        self.fixed_pitch = if self.fixed_pitch.is_finite() {
            self.fixed_pitch.clamp(-89.0, 89.0)
        } else {
            12.0
        };
        self.fov = if self.fov.is_finite() {
            self.fov.clamp(45.0, 110.0)
        } else {
            72.0
        };
        self.render_distance = self.render_distance.clamp(2, 8);
        self.mcp_log_max_items = self.mcp_log_max_items.clamp(1, 20);
        if self.obs.host.trim().is_empty() {
            self.obs.host = "127.0.0.1".to_owned();
        }
        if self.obs.port == 0 {
            self.obs.port = 4455;
        }
        if self.obs.source_name.trim().is_empty() {
            self.obs.source_name = "mcbe-rs-stream".to_owned();
        }
        self.obs.width = self.obs.width.clamp(320, 3840);
        self.obs.height = self.obs.height.clamp(240, 2160);
        self
    }
}

pub fn stream_config_path() -> PathBuf {
    let mut dir = mcbe_rs_core::skin::custom_skin_file_path();
    dir.set_file_name("stream-config.json");
    dir
}

pub fn load_stream_config() -> StreamConfig {
    let path = stream_config_path();
    match std::fs::read_to_string(&path) {
        Ok(raw) => serde_json::from_str::<StreamConfig>(&raw)
            .map(StreamConfig::sanitized)
            .unwrap_or_default(),
        Err(_) => StreamConfig::default(),
    }
}

pub fn save_stream_config(config: &StreamConfig) -> anyhow::Result<()> {
    let path = stream_config_path();
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)?;
    }
    let json = serde_json::to_string_pretty(config)?;
    std::fs::write(&path, json)?;
    Ok(())
}
