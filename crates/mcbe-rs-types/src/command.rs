//! High-level control commands shared across HTTP, WebSocket, MCP, and Tauri frontends.

use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MinePhase {
    Start,
    Abort,
    Finish,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "op", rename_all = "snake_case", deny_unknown_fields)]
pub enum Command {
    ApiInfo,
    Ping,
    Status,
    Connect,
    Disconnect,
    Reconnect,
    ClearAccount,
    Terrain,
    BlockState { runtime_id: u32 },
    Walk { distance: f32 },
    WalkX { distance: f32 },
    Drive { x: f32, z: f32, pitch: f32, yaw: f32 },
    Look { pitch: f32, yaw: f32 },
    Jump,
    SetAutoJump { enabled: bool },
    Stop,
    Mine { phase: MinePhase, position: [i32; 3], face: u8 },
    Attack { runtime_id: String },
    Chat { text: String },
}

/// Operations available on both `/command` and `/ws`.
pub const OPERATIONS: &[&str] = &[
    "api_info", "ping", "status", "connect", "disconnect", "reconnect", "clear_account",
    "terrain", "block_state", "walk", "walk_x", "drive", "look", "jump", "set_auto_jump",
    "stop", "mine", "attack", "chat",
];
