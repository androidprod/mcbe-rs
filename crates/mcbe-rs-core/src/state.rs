//! Frontend-independent views of a logged-in session.

pub use mcbe_rs_types::state::{
    DisconnectInfo, PlayerSnapshot, SessionPhase, SessionSnapshot, SessionStatus,
};

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn phases_follow_actual_acknowledgements() {
        assert_eq!(
            SessionPhase::from_progress(false, false),
            SessionPhase::ResourcePacks
        );
        assert_eq!(
            SessionPhase::from_progress(true, false),
            SessionPhase::LoadingWorld
        );
        assert_eq!(
            SessionPhase::from_progress(true, true),
            SessionPhase::Initialized
        );
    }

    #[test]
    fn initialization_acknowledgement_takes_precedence() {
        assert_eq!(
            SessionPhase::from_progress(false, true),
            SessionPhase::Initialized
        );
    }

    #[test]
    fn snapshots_can_cross_a_frontend_thread_boundary() {
        fn assert_send_sync<T: Send + Sync>() {}
        assert_send_sync::<SessionSnapshot>();
    }
}
