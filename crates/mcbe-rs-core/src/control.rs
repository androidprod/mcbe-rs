//! Frontend-independent requests for the currently supported local controls.

use crate::session::MovementProtocol;
use anyhow::{Result, ensure};

/// A local request applied by [`crate::Session::apply`].
///
/// Applying a command does not send a packet or confirm server acceptance.
/// The caller must continue driving receive and movement ticks.
#[derive(Clone, Copy, Debug, PartialEq)]
#[non_exhaustive]
pub enum ClientCommand {
    /// Request a short walk along world Z (positive is +Z).
    ///
    /// Distance must be finite and within eight blocks in either direction.
    WalkZ(f32),
    WalkX(f32),
    Look {
        pitch: f32,
        yaw: f32,
    },
    /// Cancel the walk goal; safe standing input may still be sent.
    StopWalking,
    /// Select the movement wire format expected by the server.
    ///
    /// `MovePlayer` is only suitable for a client-authoritative server.
    SetMovementProtocol(MovementProtocol),
    /// Request a single jump while standing on the ground.
    ///
    /// The jump is attempted once; pressing jump while airborne has no effect.
    Jump,
    /// Enable or disable auto-jump: when walking into a solid block while on
    /// the ground, the bot jumps up onto it automatically.
    SetAutoJump(bool),
}

impl ClientCommand {
    /// Check the request without changing a session or sending packets.
    ///
    /// # Errors
    ///
    /// Rejects non-finite distances and walks longer than eight blocks.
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn short_walks_include_zero_and_both_boundaries() {
        for distance in [-8.0, -1.0, 0.0, 1.0, 8.0] {
            assert!(ClientCommand::WalkZ(distance).validate().is_ok());
        }
    }

    #[test]
    fn invalid_walks_are_rejected_before_application() {
        for distance in [f32::NAN, f32::INFINITY, f32::NEG_INFINITY, -8.01, 8.01] {
            assert!(ClientCommand::WalkZ(distance).validate().is_err());
        }
    }

    #[test]
    fn local_control_commands_are_valid() {
        assert!(ClientCommand::StopWalking.validate().is_ok());
        assert!(ClientCommand::Jump.validate().is_ok());
        assert!(ClientCommand::SetAutoJump(true).validate().is_ok());
        assert!(ClientCommand::SetAutoJump(false).validate().is_ok());
        for protocol in [
            MovementProtocol::PlayerAuthInput,
            MovementProtocol::MovePlayer,
        ] {
            assert!(
                ClientCommand::SetMovementProtocol(protocol)
                    .validate()
                    .is_ok()
            );
        }
    }

    #[test]
    fn jump_and_auto_jump_commands_are_distinct_and_comparable() {
        assert_ne!(ClientCommand::Jump, ClientCommand::SetAutoJump(true));
        assert_ne!(ClientCommand::Jump, ClientCommand::SetAutoJump(false));
        assert_eq!(
            ClientCommand::SetAutoJump(true),
            ClientCommand::SetAutoJump(true)
        );
        assert_ne!(
            ClientCommand::SetAutoJump(true),
            ClientCommand::SetAutoJump(false)
        );
    }
}
