//! Serializable session events for push notifications to WebSocket / Tauri frontends.

use crate::chat::TextMessageDto;
use crate::state::{DisconnectInfo, PlayerSnapshot, PlayerVitalsDto, SessionPhase, SessionStatus};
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
    InventoryContentReceived,
    InventoryUpdated,
    InventoryRequestResult { request_id: i32, success: bool, synchronized: bool },
    PlayerRosterChanged { uuid: String, name: Option<String>, listed: bool },
    EntitySpawned { runtime_id: String, unique_id: String, kind: String },
    EntityRemoved { runtime_id: Option<String>, unique_id: String },
    ItemSpawned { runtime_id: String, unique_id: String, feet: [f32; 3], item: Option<serde_json::Value> },
    ItemPickedUp { runtime_id: String, collector_runtime_id: String, item: Option<serde_json::Value> },
    EntityDied { runtime_id: String },
    CommandOutput { request_id: String, success_count: u32, messages: Vec<serde_json::Value> },
    VitalsChanged { vitals: PlayerVitalsDto },
    RespawningChanged { respawning: bool },
    MotionUpdated {
        feet: [f32; 3],
        rotation: [f32; 2],
        on_ground: bool,
        sprinting: bool,
        sneaking: bool,
    },
    LocalSwing,
    TimeUpdated { time: i32 },
    SubChunksReceived { loaded_sub_chunks: usize },
    BlockUpdated { x: i32, y: i32, z: i32, runtime_id: u32, layer: u32 },
}
