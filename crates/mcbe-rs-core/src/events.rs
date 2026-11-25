//! Owned notifications for terminal and graphical frontends.

use crate::state::{DisconnectInfo, PlayerSnapshot, SessionPhase, SessionSnapshot, SessionStatus};
use crate::{Protocol, chat::TextMessage};

/// A post-processing notification delivered by [`crate::Session::recv_update`].
///
/// These events describe received state, not locally predicted movement.
#[derive(Clone, Debug, PartialEq)]
#[non_exhaustive]
pub enum SessionEvent {
    /// Received chat, system, translation or structured text, not locally echoed.
    TextReceived(TextMessage),
    /// Locally observed connection lifecycle changed during receive processing.
    StatusChanged(SessionStatus),
    /// The server ended the session. No more gameplay operations are permitted.
    Disconnected(DisconnectInfo),
    /// The post-login initialization phase changed.
    PhaseChanged(SessionPhase),
    /// The latest server-provided local-player state changed.
    PlayerChanged(Option<PlayerSnapshot>),
    /// The world was cleared by StartGame or a dimension change.
    WorldReset,
    /// A sub-chunk response was processed (including empty or cached responses).
    ///
    /// The count is the total retained after processing, not the number of
    /// successful entries in this response.
    SubChunksReceived {
        /// Number of decoded sub-chunks currently retained.
        loaded_sub_chunks: usize,
    },
}

/// One received packet and its frontend-facing effects.
///
/// Updates are returned even when there are no events. Ignoring diagnostics
/// does not stop the receive loop from driving protocol acknowledgements.
pub struct SessionUpdate {
    /// Small owned view after processing the packet.
    pub snapshot: SessionSnapshot,
    /// Changes since the last delivered update, followed by packet-specific events.
    pub events: Vec<SessionEvent>,
    /// Raw packet retained for optional diagnostics, not needed to interpret events.
    pub packet: Protocol,
}

/// Tracks delivered state rather than the start of an async receive attempt.
///
/// A receive future may be cancelled after partial progress. Only advancing
/// this cursor when an update is returned avoids losing state notifications.
pub(crate) struct EventCursor {
    delivered: SessionSnapshot,
}

impl EventCursor {
    pub(crate) fn new(initial: SessionSnapshot) -> Self {
        Self { delivered: initial }
    }

    pub(crate) fn update(&mut self, snapshot: SessionSnapshot, packet: Protocol) -> SessionUpdate {
        let mut events = Vec::new();
        if self.delivered.status != snapshot.status {
            events.push(SessionEvent::StatusChanged(snapshot.status));
        }
        if self.delivered.phase != snapshot.phase {
            events.push(SessionEvent::PhaseChanged(snapshot.phase));
        }
        if self.delivered.player != snapshot.player {
            events.push(SessionEvent::PlayerChanged(snapshot.player));
        }
        match &packet {
            Protocol::TextPacket(text) => {
                events.push(SessionEvent::TextReceived(TextMessage::from_packet(text)));
            }
            Protocol::DisconnectPacket(disconnect) => {
                events.push(SessionEvent::Disconnected(
                    crate::lifecycle::disconnect_info_from_packet(disconnect),
                ));
            }
            Protocol::StartGamePacket(_) | Protocol::ChangeDimensionPacket(_) => {
                events.push(SessionEvent::WorldReset);
            }
            Protocol::SubChunkPacket(_) => {
                events.push(SessionEvent::SubChunksReceived {
                    loaded_sub_chunks: snapshot.loaded_sub_chunks,
                });
            }
            _ => {}
        }
        self.delivered = snapshot;
        SessionUpdate {
            snapshot,
            events,
            packet,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::control::ClientCommand;
    use bedrock::protocol::v662::packets::ChunkRadiusUpdatedPacket;
    use bedrock::protocol::v712::packets::ChangeDimensionPacket;
    use bedrock::protocol::v712::packets::{DisconnectMessage, DisconnectPacket};
    use bedrock::protocol::v2168::types::SubChunkPos;
    use bedrock::protocol::v2193::packets::SubChunkPacket;
    use bedrock::protocol::v2225::enums::ConnectionFailReason;

    fn initial() -> SessionSnapshot {
        SessionSnapshot {
            status: SessionStatus::Active,
            phase: SessionPhase::ResourcePacks,
            player: None,
            loaded_sub_chunks: 0,
        }
    }

    fn packet() -> Protocol {
        Protocol::ChunkRadiusUpdatedPacket(Box::new(ChunkRadiusUpdatedPacket { chunk_radius: 16 }))
    }

    #[test]
    fn unchanged_state_does_not_emit_duplicate_notifications() {
        let mut cursor = EventCursor::new(initial());
        assert!(cursor.update(initial(), packet()).events.is_empty());
    }

    #[test]
    fn state_changes_are_delivered_once_in_stable_order() {
        let mut cursor = EventCursor::new(initial());
        let current = SessionSnapshot {
            status: SessionStatus::Active,
            phase: SessionPhase::Initialized,
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (0.5, 70.62, 0.5),
                rotation: (0.0, 0.0),
            }),
            loaded_sub_chunks: 3,
        };
        let update = cursor.update(current, packet());
        assert_eq!(update.snapshot, current);
        assert_eq!(
            update.events,
            [
                SessionEvent::PhaseChanged(current.phase),
                SessionEvent::PlayerChanged(current.player),
            ]
        );
        assert!(cursor.update(current, packet()).events.is_empty());
    }

    #[test]
    fn undelivered_progress_remains_visible_on_retry() {
        let mut cursor = EventCursor::new(initial());
        // Protocol handling may already have advanced when a receive is
        // cancelled. The cursor remains at the last *delivered* state.
        let progressed = SessionSnapshot {
            phase: SessionPhase::LoadingWorld,
            ..initial()
        };
        assert_eq!(cursor.delivered, initial());
        assert_eq!(
            cursor.update(progressed, packet()).events,
            [SessionEvent::PhaseChanged(SessionPhase::LoadingWorld)]
        );
    }

    #[test]
    fn repeated_sub_chunk_responses_notify_even_when_the_count_is_unchanged() {
        let current = SessionSnapshot {
            loaded_sub_chunks: 3,
            ..initial()
        };
        let mut cursor = EventCursor::new(current);
        for cache_enabled in [false, true] {
            let packet = Protocol::SubChunkPacket(Box::new(SubChunkPacket {
                cache_enabled,
                dimension_type: 0,
                center_pos: SubChunkPos { x: 0, y: 4, z: 0 },
                sub_chunk_data: vec![],
            }));
            let update = cursor.update(current, packet);
            assert_eq!(
                update.events,
                [SessionEvent::SubChunksReceived {
                    loaded_sub_chunks: 3,
                }]
            );
            assert!(matches!(update.packet, Protocol::SubChunkPacket(_)));
        }
    }

    #[test]
    fn dimension_change_notifies_reset_even_when_the_world_was_empty() {
        let mut cursor = EventCursor::new(initial());
        let packet = Protocol::ChangeDimensionPacket(Box::new(ChangeDimensionPacket {
            dimension_id: 1,
            position: (0.0, 70.0, 0.0),
            respawn: false,
            loading_screen_id: None,
        }));
        assert_eq!(
            cursor.update(initial(), packet).events,
            [SessionEvent::WorldReset]
        );
    }

    #[test]
    fn disconnect_update_includes_terminal_status_and_filtered_reason() {
        let mut cursor = EventCursor::new(initial());
        let snapshot = SessionSnapshot {
            status: SessionStatus::Disconnected,
            ..initial()
        };
        let packet = Protocol::DisconnectPacket(Box::new(DisconnectPacket {
            reason: ConnectionFailReason::ServerFull,
            message: Some(DisconnectMessage {
                kick_message: "unfiltered server text".into(),
                filtered_message: "server full".into(),
            }),
        }));
        let update = cursor.update(snapshot, packet);
        assert_eq!(update.snapshot.status, SessionStatus::Disconnected);
        assert_eq!(
            update.events,
            [
                SessionEvent::StatusChanged(SessionStatus::Disconnected),
                SessionEvent::Disconnected(DisconnectInfo {
                    reason_code: 25,
                    message: Some("server full".into()),
                }),
            ]
        );
        assert!(matches!(update.packet, Protocol::DisconnectPacket(_)));
    }

    #[test]
    fn hidden_or_empty_filtered_disconnect_text_is_not_replaced_with_raw_text() {
        for message in [
            None,
            Some(DisconnectMessage {
                kick_message: "must remain hidden".into(),
                filtered_message: String::new(),
            }),
        ] {
            let expected = message
                .as_ref()
                .map(|message| message.filtered_message.clone());
            let packet = DisconnectPacket::<Protocol> {
                reason: ConnectionFailReason::Unknown,
                message,
            };
            let info = crate::lifecycle::disconnect_info_from_packet(&packet);
            assert_eq!(info.reason_code, 0);
            assert_eq!(info.message, expected);
        }
    }

    #[test]
    fn notifications_and_commands_can_cross_threads() {
        fn assert_send_sync<T: Send + Sync>() {}
        assert_send_sync::<SessionEvent>();
        assert_send_sync::<ClientCommand>();
        assert_send_sync::<SessionUpdate>();
    }

    #[test]
    fn received_text_produces_one_owned_filtered_event() {
        use bedrock::protocol::v898::packets::TextPacket;
        use bedrock::protocol::v924::enums::TextPacketType;

        let mut cursor = EventCursor::new(initial());
        let packet = Protocol::TextPacket(Box::new(TextPacket {
            localize: false,
            message_type: TextPacketType::Chat {
                player_name: "Alex".into(),
                message: "raw message".into(),
            },
            sender_xuid: "not identity proof".into(),
            platform_id: String::new(),
            filtered_message: Some("filtered message".into()),
        }));
        let update = cursor.update(initial(), packet);
        assert_eq!(update.events.len(), 1);
        assert!(matches!(
            &update.events[0],
            SessionEvent::TextReceived(text)
                if text.text == "filtered message" && text.source.as_deref() == Some("Alex")
        ));
        assert!(matches!(update.packet, Protocol::TextPacket(_)));
    }
}
