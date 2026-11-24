//! Terminal session state without transport dependencies.

use crate::state::{DisconnectInfo, SessionStatus};
use anyhow::{Result, ensure};
use bedrock::protocol::v712::packets::DisconnectPacket;
use std::sync::atomic::{AtomicBool, Ordering};

#[derive(Default)]
pub(crate) struct Lifecycle {
    // The existing close(&self) API can record a local close request. This flag
    // publishes no other data, so relaxed ordering is sufficient.
    locally_closed: AtomicBool,
    disconnect: Option<DisconnectInfo>,
    failed: bool,
}

impl Lifecycle {
    pub(crate) fn status(&self) -> SessionStatus {
        if self.locally_closed.load(Ordering::Relaxed) {
            SessionStatus::Closed
        } else if self.disconnect.is_some() {
            SessionStatus::Disconnected
        } else if self.failed {
            SessionStatus::Failed
        } else {
            SessionStatus::Active
        }
    }

    pub(crate) fn ensure_active(&self) -> Result<()> {
        ensure!(
            self.status() == SessionStatus::Active,
            "session is not active: {:?}",
            self.status()
        );
        Ok(())
    }

    pub(crate) fn disconnected(&mut self, info: DisconnectInfo) {
        // Preserve the first server reason.
        if self.disconnect.is_none() {
            self.disconnect = Some(info);
        }
    }

    pub(crate) fn disconnect_info(&self) -> Option<&DisconnectInfo> {
        self.disconnect.as_ref()
    }

    pub(crate) fn fail(&mut self) {
        self.failed = true;
    }

    pub(crate) fn close(&self) {
        self.locally_closed.store(true, Ordering::Relaxed);
    }
}

impl DisconnectInfo {
    pub(crate) fn from_packet(packet: &DisconnectPacket<crate::Protocol>) -> Self {
        Self {
            reason_code: packet.reason.clone() as i32,
            message: packet
                .message
                .as_ref()
                .map(|message| message.filtered_message.clone()),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn reason() -> DisconnectInfo {
        DisconnectInfo {
            reason_code: 25,
            message: Some("server full".into()),
        }
    }

    #[test]
    fn server_disconnect_is_terminal_and_preserves_the_first_reason() {
        let mut state = Lifecycle::default();
        assert_eq!(state.status(), SessionStatus::Active);
        assert!(state.ensure_active().is_ok());
        state.disconnected(reason());
        assert_eq!(state.status(), SessionStatus::Disconnected);
        assert!(state.ensure_active().is_err());
        state.disconnected(DisconnectInfo {
            reason_code: 0,
            message: None,
        });
        assert_eq!(state.disconnect_info(), Some(&reason()));
    }

    #[test]
    fn failures_prevent_further_operations() {
        let mut state = Lifecycle::default();
        state.fail();
        assert_eq!(state.status(), SessionStatus::Failed);
        assert!(state.ensure_active().is_err());
    }

    #[test]
    fn local_close_is_idempotent_and_retains_server_details() {
        let mut state = Lifecycle::default();
        state.disconnected(reason());
        state.close();
        state.close();
        assert_eq!(state.status(), SessionStatus::Closed);
        assert!(state.ensure_active().is_err());
        assert_eq!(state.disconnect_info(), Some(&reason()));
    }
}
