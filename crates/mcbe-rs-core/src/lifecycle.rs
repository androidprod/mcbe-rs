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

pub(crate) fn connection_fail_reason_name(code: i32) -> Option<&'static str> {
    match code {
        136 => Some("NonceMissing"),
        140 => Some("HostDisconnected"),
        141 => Some("EditorJoinIntentPolicyFailure"),
        142 => Some("NetherNetIdentityNotAllowed"),
        143 => Some("InvalidName"),
        144 => Some("ExpiredToken"),
        145 => Some("HostAcceptsNoTypeOfAuth"),
        146 => Some("NotAuthenticatedFastFail"),
        147 => Some("EditorNotAllowed"),
        148 => Some("MissingStructureData"),
        149 => Some("UnsupportedTransport"),
        150 => Some("SubClientLoginNotBound"),
        151 => Some("SessionRuntimeError"),
        152 => Some("SessionInvalidResponse"),
        153 => Some("SessionNetworkError"),
        154 => Some("SessionServiceError"),
        155 => Some("SessionServiceUnavailable"),
        156 => Some("SessionThrottled"),
        157 => Some("SessionRequestRejected"),
        158 => Some("SessionUnknownError"),
        159 => Some("BrokenData"),
        _ => None,
    }
}

/// Decode a Bedrock V2259 `DisconnectPacket` (packet ID 5) directly from raw frame bytes,
/// tolerating `ConnectionFailReason` enum codes (such as `136 = NonceMissing`) that are not
/// yet listed in `bedrock-rs`'s `ConnectionFailReason` enum.
pub(crate) fn decode_disconnect_tolerant(frame: &[u8]) -> Result<DisconnectInfo> {
    use bedrock::protocol::codec::{PacketHeader, ProtoCodec, ProtoCodecVAR};
    use std::io::Cursor;

    let mut cur = Cursor::new(frame);
    let header = PacketHeader::deserialize(&mut cur)?;
    ensure!(header.packet_id == 5, "expected DisconnectPacket (id=5), got {}", header.packet_id);
    let reason_code = <i32 as ProtoCodecVAR>::deserialize(&mut cur)?;
    let skip_message = <bool as ProtoCodec>::deserialize(&mut cur).unwrap_or(true);
    let message = if !skip_message {
        let raw = <String as ProtoCodec>::deserialize(&mut cur).unwrap_or_default();
        let filtered = <String as ProtoCodec>::deserialize(&mut cur).unwrap_or_default();
        if !filtered.is_empty() {
            Some(filtered)
        } else if raw.is_empty() {
            connection_fail_reason_name(reason_code).map(str::to_owned)
        } else {
            Some(filtered)
        }
    } else {
        connection_fail_reason_name(reason_code).map(str::to_owned)
    };
    Ok(DisconnectInfo {
        reason_code,
        message,
    })
}

pub(crate) fn disconnect_info_from_packet(
    packet: &DisconnectPacket<crate::Protocol>,
) -> DisconnectInfo {
    DisconnectInfo {
        reason_code: packet.reason.clone() as i32,
        message: packet
            .message
            .as_ref()
            .map(|message| message.filtered_message.clone()),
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

    #[test]
    fn tolerant_disconnect_decodes_v2259_nonce_missing_136() {
        // Exact live Bedrock 1.26.70 (V2259) DisconnectPacket frame:
        // packet_id=5, reason=136 (zigzag varint 0x90 0x02), skip_message=false, empty strings
        let frame = [0x05u8, 0x90, 0x02, 0x00, 0x00, 0x00];
        let info = decode_disconnect_tolerant(&frame).expect("decode V2259 disconnect 136");
        assert_eq!(info.reason_code, 136);
        assert_eq!(info.message.as_deref(), Some("NonceMissing"));
    }
}
