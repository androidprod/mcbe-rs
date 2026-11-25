//! Frontend-independent requests for the currently supported local controls.

pub use mcbe_rs_types::control::{ClientCommand, MovementProtocol};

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
