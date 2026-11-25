//! High-level control commands shared across HTTP, WebSocket, MCP, and Tauri frontends.

use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "op", rename_all = "snake_case", deny_unknown_fields)]
pub enum Command {
    Status,
    Connect,
    Disconnect,
    Reconnect,
    ClearAccount,
    Terrain,
    Walk { distance: f32 },
    WalkX { distance: f32 },
    Look { pitch: f32, yaw: f32 },
    Jump,
    SetAutoJump { enabled: bool },
    Stop,
    Chat { text: String },
}
