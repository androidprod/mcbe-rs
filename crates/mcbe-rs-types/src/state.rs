//! Frontend-independent views of a logged-in session.

use serde::{Deserialize, Serialize};

/// Locally known lifecycle state, separate from world initialization.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
#[non_exhaustive]
pub enum SessionStatus {
    /// No terminal condition has been observed.
    Active,
    /// The server sent a Bedrock Disconnect packet.
    Disconnected,
    /// A receive, protocol-processing or movement-send operation failed.
    Failed,
    /// Local transport closure was requested.
    Closed,
}

/// Frontend-independent details of a server Disconnect packet.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct DisconnectInfo {
    /// Numeric reason from the selected Bedrock schema.
    pub reason_code: i32,
    /// Server-supplied filtered message, if included.
    pub message: Option<String>,
}

/// Latest server-provided eye-level position and orientation for the local player.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct PlayerSnapshot {
    /// Runtime actor ID assigned by the server.
    pub runtime_id: u64,
    /// Eye-level world position (X, Y, Z).
    pub position: (f32, f32, f32),
    /// Server-provided pitch and yaw.
    pub rotation: (f32, f32),
}

/// Initialization progress after a successful Bedrock login.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
#[non_exhaustive]
pub enum SessionPhase {
    /// Waiting for or acknowledging the resource-pack exchange.
    ResourcePacks,
    /// Resource-pack exchange completed; world initialization is pending.
    LoadingWorld,
    /// The local-player initialization acknowledgement was sent.
    Initialized,
}

impl SessionPhase {
    pub fn from_progress(packs_finished: bool, initialization_sent: bool) -> Self {
        if initialization_sent {
            Self::Initialized
        } else if packs_finished {
            Self::LoadingWorld
        } else {
            Self::ResourcePacks
        }
    }
}

/// Survival HUD values last received from the Bedrock server.
#[derive(Clone, Copy, Debug, Default, PartialEq, Serialize, Deserialize)]
pub struct PlayerVitalsDto {
    pub health: Option<f32>,
    pub max_health: Option<f32>,
    pub hunger: Option<f32>,
    pub experience: Option<f32>,
    pub level: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub absorption: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub saturation: Option<f32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub armor: Option<u32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub air: Option<u16>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub max_air: Option<u16>,
}

/// A small, owned view for terminal or graphical presentation.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
pub struct SessionSnapshot {
    /// Locally observed connection lifecycle, not a liveness probe.
    pub status: SessionStatus,
    /// Progress through the post-login initialization sequence.
    pub phase: SessionPhase,
    /// Latest server position, not a predicted or server-verified movement result.
    pub player: Option<PlayerSnapshot>,
    /// Number of decoded sub-chunks currently retained.
    pub loaded_sub_chunks: usize,
}
