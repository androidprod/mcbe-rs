//! Plain chat requests and frontend-independent received text.

use crate::Protocol;
use anyhow::{Result, ensure};
use bedrock::protocol::v898::packets::TextPacket;
use bedrock::protocol::v2259::enums::TextPacketType;

/// Conservative local input policy, not a negotiated server/protocol limit.
pub const MAX_CHAT_UTF16_UNITS: usize = 256;

/// A validated, single-line chat message, not a slash command.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct ChatText(String);

impl ChatText {
    /// Validate without trimming or otherwise changing the supplied text.
    ///
    /// # Errors
    ///
    /// Rejects blank text, control characters, slash commands and text exceeding
    /// [`MAX_CHAT_UTF16_UNITS`] UTF-16 code units.
    pub fn new(text: impl Into<String>) -> Result<Self> {
        let text = text.into();
        ensure!(!text.trim().is_empty(), "chat message must not be blank");
        ensure!(
            !text.chars().any(char::is_control),
            "chat message must be a single line without control characters"
        );
        ensure!(
            !text.trim_start().starts_with('/'),
            "slash commands are not supported by the chat API"
        );
        ensure!(
            text.encode_utf16().count() <= MAX_CHAT_UTF16_UNITS,
            "chat message exceeds the local 256 UTF-16 unit limit"
        );
        Ok(Self(text))
    }

    /// Validated message body.
    pub fn as_str(&self) -> &str {
        &self.0
    }
}

pub use mcbe_rs_types::chat::TextKind;

/// Owned text notification. All fields are untrusted server-provided strings.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct TextMessage {
    /// Server text category.
    pub kind: TextKind,
    /// Display name, not proof of the sender's identity.
    pub source: Option<String>,
    /// Local player whose session received the packet, when known.
    pub received_by: Option<String>,
    /// Filtered text when supplied (including an empty string); original otherwise.
    pub text: String,
    /// Translation parameters, potentially unfiltered. Do not display automatically.
    pub parameters: Vec<String>,
    /// Server localization flag. No translation is applied by core.
    pub localize: bool,
    /// Whether `text` came from the server's filtered-message field.
    pub filtered: bool,
}

impl TextMessage {
    pub(crate) fn from_packet(packet: &TextPacket<Protocol>) -> Self {
        let (kind, source, text, parameters) = match &packet.message_type {
            TextPacketType::Raw(text) => (TextKind::Raw, None, text, &[][..]),
            TextPacketType::Chat {
                player_name,
                message,
            } => (TextKind::Chat, Some(player_name.clone()), message, &[][..]),
            TextPacketType::Translate {
                message,
                parameter_list,
                ..
            } => (
                TextKind::Translate,
                None,
                message,
                parameter_list.as_slice(),
            ),
            TextPacketType::Popup {
                message,
                parameter_list,
                ..
            } => (TextKind::Popup, None, message, parameter_list.as_slice()),
            TextPacketType::JukeboxPopup {
                message,
                parameter_list,
                ..
            } => (
                TextKind::JukeboxPopup,
                None,
                message,
                parameter_list.as_slice(),
            ),
            TextPacketType::Tip(text) => (TextKind::Tip, None, text, &[][..]),
            TextPacketType::SystemMessage(text) => (TextKind::System, None, text, &[][..]),
            TextPacketType::Whisper {
                player_name,
                message,
            } => (
                TextKind::Whisper,
                Some(player_name.clone()),
                message,
                &[][..],
            ),
            TextPacketType::Announcement {
                player_name,
                message,
            } => (
                TextKind::Announcement,
                Some(player_name.clone()),
                message,
                &[][..],
            ),
            TextPacketType::TextObjectWhisper(text) => {
                (TextKind::TextObjectWhisper, None, text, &[][..])
            }
            TextPacketType::TextObject(text) => (TextKind::TextObject, None, text, &[][..]),
            TextPacketType::TextObjectAnnouncement(text) => {
                (TextKind::TextObjectAnnouncement, None, text, &[][..])
            }
        };
        Self {
            kind,
            source,
            received_by: None,
            text: packet.filtered_message.as_ref().unwrap_or(text).clone(),
            parameters: parameters.to_vec(),
            localize: packet.localize,
            filtered: packet.filtered_message.is_some(),
        }
    }

    /// Convert a V2259 signed/managed `ChatPacket` (id=361) into a unified [`TextMessage`].
    pub(crate) fn from_chat_packet(packet: &bedrock::protocol::v2259::packets::ChatPacket) -> Self {
        let sc = &packet.signed_chat;
        let filtered = !sc.redacted_text.is_empty() && sc.redacted_text != sc.scan_text;
        let text = if !sc.redacted_text.is_empty() {
            sc.redacted_text.clone()
        } else {
            sc.scan_text.clone()
        };
        let source = (!sc.author_name.is_empty()).then(|| sc.author_name.clone());
        Self {
            kind: TextKind::Chat,
            source,
            received_by: None,
            text,
            parameters: Vec::new(),
            localize: false,
            filtered,
        }
    }
}

/// Fixed at login; frontends cannot supply another sender for each message.
pub(crate) struct ChatIdentity {
    pub(crate) player_name: String,
    pub(crate) xuid: String,
}

impl ChatIdentity {
    pub(crate) fn packet(&self, text: &ChatText) -> Protocol {
        Protocol::TextPacket(Box::new(TextPacket {
            localize: false,
            message_type: TextPacketType::Chat {
                player_name: self.player_name.clone(),
                message: text.as_str().to_owned(),
            },
            sender_xuid: self.xuid.clone(),
            platform_id: String::new(),
            filtered_message: None,
        }))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use bedrock::protocol::codec::ProtoCodec;

    #[test]
    fn validates_without_mutating_unicode_or_spaces() {
        let text = "  こんにちは 🌍  ";
        assert_eq!(ChatText::new(text).unwrap().as_str(), text);
        for text in [
            "",
            "  ",
            "\n",
            "hello\nworld",
            "hello\tworld",
            "\u{1b}[31m",
            "/help",
            "  /help",
        ] {
            assert!(ChatText::new(text).is_err());
        }
    }

    #[test]
    fn length_policy_counts_utf16_units() {
        assert!(ChatText::new("a".repeat(256)).is_ok());
        assert!(ChatText::new("a".repeat(257)).is_err());
        assert!(ChatText::new("🌍".repeat(128)).is_ok());
        assert!(ChatText::new("🌍".repeat(129)).is_err());
    }

    #[test]
    fn outgoing_packet_round_trips_with_fixed_sender_and_chat_category() {
        let sender = ChatIdentity {
            player_name: "Alex".into(),
            xuid: "test-xuid".into(),
        };
        let Protocol::TextPacket(packet) = sender.packet(&ChatText::new("hello").unwrap()) else {
            panic!("expected TextPacket")
        };
        let mut bytes = Vec::new();
        packet.serialize(&mut bytes).unwrap();
        // localize=false, category=1, Chat discriminant=1 in the selected schema.
        assert_eq!(&bytes[..3], &[0, 1, 1]);
        let decoded = TextPacket::<Protocol>::deserialize(&mut bytes.as_slice()).unwrap();
        assert!(!decoded.localize);
        assert_eq!(decoded.sender_xuid, "test-xuid");
        assert!(decoded.platform_id.is_empty());
        assert!(decoded.filtered_message.is_none());
        assert!(
            matches!(decoded.message_type, TextPacketType::Chat { player_name, message } if player_name == "Alex" && message == "hello")
        );
    }

    #[test]
    fn filtered_text_including_empty_text_never_falls_back_to_raw() {
        for filtered in [None, Some("filtered".to_owned()), Some(String::new())] {
            let packet = TextPacket::<Protocol> {
                localize: false,
                message_type: TextPacketType::Chat {
                    player_name: "Alex".into(),
                    message: "raw text".into(),
                },
                sender_xuid: String::new(),
                platform_id: String::new(),
                filtered_message: filtered.clone(),
            };
            let event = TextMessage::from_packet(&packet);
            assert_eq!(event.source.as_deref(), Some("Alex"));
            assert_eq!(event.text, filtered.as_deref().unwrap_or("raw text"));
            assert_eq!(event.filtered, filtered.is_some());
        }
    }

    #[test]
    fn translation_metadata_is_preserved_without_interpretation() {
        let packet = TextPacket::<Protocol> {
            localize: true,
            message_type: TextPacketType::Translate {
                message: "chat.type.text".into(),
                parameter_list: vec!["Alex".into(), "hello".into()],
                queue: false,
            },
            sender_xuid: String::new(),
            platform_id: String::new(),
            filtered_message: None,
        };
        let event = TextMessage::from_packet(&packet);
        assert_eq!(event.kind, TextKind::Translate);
        assert!(event.localize);
        assert_eq!(event.text, "chat.type.text");
        assert_eq!(event.parameters, ["Alex", "hello"]);
    }

    #[test]
    fn other_text_categories_keep_their_presentation_kind() {
        for (message_type, kind) in [
            (TextPacketType::Raw("raw".into()), TextKind::Raw),
            (TextPacketType::Tip("tip".into()), TextKind::Tip),
            (
                TextPacketType::SystemMessage("system".into()),
                TextKind::System,
            ),
            (
                TextPacketType::Whisper {
                    player_name: "Alex".into(),
                    message: "whisper".into(),
                },
                TextKind::Whisper,
            ),
            (
                TextPacketType::Announcement {
                    player_name: "Alex".into(),
                    message: "announcement".into(),
                },
                TextKind::Announcement,
            ),
            (
                TextPacketType::Popup {
                    message: "popup".into(),
                    parameter_list: vec![],
                    queue: false,
                },
                TextKind::Popup,
            ),
            (
                TextPacketType::JukeboxPopup {
                    message: "music".into(),
                    parameter_list: vec![],
                    queue: false,
                },
                TextKind::JukeboxPopup,
            ),
            (
                TextPacketType::TextObjectWhisper("{}".into()),
                TextKind::TextObjectWhisper,
            ),
            (
                TextPacketType::TextObject("{}".into()),
                TextKind::TextObject,
            ),
            (
                TextPacketType::TextObjectAnnouncement("{}".into()),
                TextKind::TextObjectAnnouncement,
            ),
        ] {
            let packet = TextPacket::<Protocol> {
                localize: false,
                message_type,
                sender_xuid: String::new(),
                platform_id: String::new(),
                filtered_message: None,
            };
            assert_eq!(TextMessage::from_packet(&packet).kind, kind);
        }
    }
}
