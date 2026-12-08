//! Serializable session events for push notifications to WebSocket / Tauri frontends.

use crate::chat::TextMessageDto;
use crate::state::{DisconnectInfo, PlayerSnapshot, PlayerVitalsDto, SessionPhase, SessionStatus};
use serde::{Deserialize, Serialize};

/// Compact real-time pose update for a remote actor pushed at up to 20 Hz.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct ActorPoseDto {
    pub runtime_id: String,
    pub feet: [f32; 3],
    pub velocity: [f32; 3],
    pub yaw: f32,
    pub pitch: f32,
    pub head_yaw: f32,
    pub sneaking: bool,
    pub swimming: bool,
    pub gliding: bool,
    pub on_fire: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub health: Option<f32>,
}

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
    ActorsUpdated {
        actors: Vec<ActorPoseDto>,
    },
    LocalSwing,
    TimeUpdated { time: i32 },
    SubChunksReceived { loaded_sub_chunks: usize },
    BlockUpdated { x: i32, y: i32, z: i32, runtime_id: u32, layer: u32 },
    WeatherChanged {
        raining: bool,
        thundering: bool,
        rain_level: f32,
        lightning_level: f32,
    },
    TitleReceived {
        kind: String,
        text: String,
        fade_in_ticks: i32,
        stay_ticks: i32,
        fade_out_ticks: i32,
    },
    ToastReceived {
        title: String,
        content: String,
    },
    SoundPlayed {
        name: String,
        position: [f32; 3],
        volume: f32,
        pitch: f32,
    },
    ParticleSpawned {
        name: String,
        position: [f32; 3],
    },
    BlockBreakProgress {
        position: [i32; 3],
        action: String,
        rate: i32,
    },
    EntityHurt {
        runtime_id: String,
    },
    EntityAnimated {
        runtime_id: String,
        action: String,
    },
    BossBarUpdated {
        boss_unique_id: String,
        name: Option<String>,
        health_percent: Option<f32>,
        removed: bool,
    },
    ModalFormRequested {
        form_id: u32,
        form_json: String,
    },
    ModalFormsClosed,
    ContainerOpened {
        container_id: i8,
        container_type: String,
        position: Option<[i32; 3]>,
    },
    ContainerClosed {
        container_id: i8,
    },
    ContainerDataUpdated {
        container_id: i8,
        property_id: i32,
        value: i32,
    },
    ItemCooldownStarted {
        category: String,
        duration_ticks: i32,
    },
    PacketViolationWarning {
        violation_type: String,
        violation_severity: String,
        violating_packet_id: String,
        violation_context: String,
    },
    NetworkStackLatency {
        creation_time: u64,
        is_from_server: bool,
    },
    ChunkPublisherUpdated {
        position: [i32; 3],
        radius: u32,
        saved_chunks: usize,
    },
    AvailableCommandsReceived {
        count: usize,
    },
    AvailableActorIdentifiersReceived {
        count: usize,
    },
    TransferRequested {
        server_address: String,
        server_port: u16,
        reload_world: bool,
    },
    ResourcePackDownloadCompleted {
        resource_name: String,
        total_bytes: u64,
    },
    BlockActorDataUpdated {
        position: [i32; 3],
        id: Option<String>,
    },
}
