//! Shared chat and text types.

use serde::{Deserialize, Serialize};

/// Presentation category; localization and JSON-text rendering are not performed.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
#[non_exhaustive]
pub enum TextKind {
    Raw,
    Chat,
    Translate,
    Popup,
    JukeboxPopup,
    Tip,
    System,
    Whisper,
    Announcement,
    TextObjectWhisper,
    TextObject,
    TextObjectAnnouncement,
}

/// Serializable chat/system message DTO for API and GUI frontends.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct TextMessageDto {
    pub kind: TextKind,
    pub source: Option<String>,
    /// Local receiving player. The packet does not specify the entire audience.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub received_by: Option<String>,
    pub text: String,
    pub localize: bool,
    pub filtered: bool,
    /// Omitted when filtered text is present; the original parameters may not be filtered.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub parameters: Vec<String>,
}
