//! Serializable session events for push notifications to WebSocket / Tauri frontends.

use crate::chat::TextMessageDto;
use crate::state::{DisconnectInfo, PlayerSnapshot, SessionPhase, SessionStatus};
use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum SessionEventDto {
    TextReceived(TextMessageDto),
    StatusChanged { status: SessionStatus },
    Disconnected(DisconnectInfo),
    PhaseChanged { phase: SessionPhase },
    PlayerChanged { player: Option<PlayerSnapshot> },
    WorldReset,
    SubChunksReceived { loaded_sub_chunks: usize },
}
