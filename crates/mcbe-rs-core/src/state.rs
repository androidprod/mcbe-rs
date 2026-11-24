//! Frontend-independent views of a logged-in session.

/// Locally known lifecycle state, separate from world initialization.
///
/// `Active` is not a network liveness guarantee. Errors are observed only when
/// the application drives receive or movement operations.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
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
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct DisconnectInfo {
    /// Numeric reason from the selected Bedrock schema.
    pub reason_code: i32,
    /// Server-supplied filtered message, if included.
    ///
    /// No fallback to the unfiltered kick text is made. Treat even filtered
    /// messages as untrusted text; do not interpret them as terminal escapes
    /// or markup.
    pub message: Option<String>,
}

/// Latest server-provided eye-level position and orientation for the local player.
///
/// Local prediction is exposed separately by [`crate::Session::simulated_position`].
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct PlayerSnapshot {
    /// Runtime actor ID assigned by the server.
    pub runtime_id: u64,
    /// Eye-level world position (X, Y, Z).
    pub position: (f32, f32, f32),
    /// Server-provided pitch and yaw.
    pub rotation: (f32, f32),
}

/// Initialization progress after a successful Bedrock login.
///
/// These phases do not describe authentication, transport health or disconnects.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
#[non_exhaustive]
pub enum SessionPhase {
    /// Waiting for or acknowledging the resource-pack exchange.
    ResourcePacks,
    /// Resource-pack exchange completed; world initialization is pending.
    LoadingWorld,
    /// The local-player initialization acknowledgement was sent.
    ///
    /// This does not guarantee that terrain or collision data is available.
    Initialized,
}

/// A small, owned view for terminal or graphical presentation.
#[derive(Clone, Copy, Debug, PartialEq)]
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

impl SessionPhase {
    pub(crate) fn from_progress(packs_finished: bool, initialization_sent: bool) -> Self {
        if initialization_sent {
            Self::Initialized
        } else if packs_finished {
            Self::LoadingWorld
        } else {
            Self::ResourcePacks
        }
    }
}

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
