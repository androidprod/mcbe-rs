//! Frontend-independent requests for local bot controls.

use anyhow::{Result, ensure};
use serde::{Deserialize, Serialize};

/// Which player-movement packet the server expects.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MovementProtocol {
    PlayerAuthInput,
    MovePlayer,
}

/// A local request applied by `Session::apply`.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
#[non_exhaustive]
pub enum ClientCommand {
    /// Request a short walk along world Z (positive is +Z).
    WalkZ(f32),
    WalkX(f32),
    Look {
        pitch: f32,
        yaw: f32,
    },
    /// Cancel the walk goal; safe standing input may still be sent.
    StopWalking,
    /// Select the movement wire format expected by the server.
    SetMovementProtocol(MovementProtocol),
    /// Request a single jump while standing on the ground.
    Jump,
    /// Enable or disable auto-jump.
    SetAutoJump(bool),
}

impl ClientCommand {
    /// Check the request without changing a session or sending packets.
    pub fn validate(&self) -> Result<()> {
        match self {
            Self::WalkZ(distance) | Self::WalkX(distance) => ensure!(
                distance.is_finite() && distance.abs() <= 8.0,
                "walk distance must be finite and within 8 blocks"
            ),
            Self::Look { pitch, yaw } => ensure!(
                (-90.0..=90.0).contains(pitch) && yaw.is_finite(),
                "invalid view angles"
            ),
            Self::StopWalking
            | Self::SetMovementProtocol(_)
            | Self::Jump
            | Self::SetAutoJump(_) => {}
        }
        Ok(())
    }
}
