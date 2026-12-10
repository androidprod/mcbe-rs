//! MCP 2025-03-26 Streamable HTTP (`/mcp`) and optional stdio frontend.
//!
//! Exposes all Bedrock command operations (`OPERATIONS`), live session events
//! (`poll_events`, `wait_for_event`, and `GET /mcp` SSE stream), and MCP resources
//! (`mcbe://`) in a form compatible with ChatGPT, Gemini, Claude, and MCP SDKs.

use super::{Command, Controller, Failure};
use anyhow::{Result, ensure};
use axum::{
    extract::State,
    http::{HeaderMap, HeaderName, HeaderValue as HttpHeaderValue, StatusCode, header},
    response::{
        IntoResponse, Response,
        sse::{Event, KeepAlive, Sse},
    },
};
use futures_util::{SinkExt, StreamExt, stream};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::{HashMap, HashSet, VecDeque};
use std::convert::Infallible;
use std::net::SocketAddr;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex as StdMutex, OnceLock};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tokio::io::{AsyncBufReadExt, AsyncReadExt, AsyncWriteExt, BufReader, BufWriter};
use tokio::sync::{Mutex, Notify, broadcast::error::RecvError, mpsc, oneshot};
use tokio_tungstenite::tungstenite::{
    Message as WsMessage,
    client::IntoClientRequest,
    http::header::{AUTHORIZATION, HeaderValue as WsHeaderValue},
};
use uuid::Uuid;

const VERSION: &str = "2025-03-26";
const SUPPORTED_VERSIONS: &[&str] = &["2025-06-18", "2025-03-26", "2024-11-05"];
const MAX_QUEUED_EVENTS: usize = 512;
const MAX_HTTP_SESSIONS: usize = 256;
const MAX_BATCH_REQUESTS: usize = 64;
const MAX_METRIC_SAMPLES_PER_TOOL: usize = 1024;
const MCP_SESSION_HEADER: &str = "mcp-session-id";
const MCP_TRACE_ENV: &str = "MCBE_MCP_TRACE";
const MCP_PROMPTS_FILE_ENV: &str = "MCBE_MCP_PROMPTS_FILE";
const LAST_EVENT_ID_HEADER: &str = "last-event-id";

const COMMAND_CATALOG: &[(&str, &str)] = &[
    ("api_info", "Inspect API version, Bedrock protocol, schemas, and supported operations."),
    ("ping", "Liveness ping over the API transport (no Bedrock login required)."),
    ("status", "Read full session status including terrain voxel sample, vitals, inventory, and actors."),
    ("observation", "Read lightweight session observation (position, vitals, inventory, actors) without terrain dump."),
    ("connect", "Log in to the configured Bedrock server."),
    ("disconnect", "Close the current bot session."),
    ("reconnect", "Disconnect and log in again."),
    ("list_friend_worlds", "List joinable Xbox Live friend worlds and LAN NetherNet worlds."),
    ("join_friend_world", "Join an Xbox Live or LAN friend world by host/world name or explicit connection IDs."),
    ("clear_account", "Disconnect and clear the cached local authentication token."),
    ("terrain", "Read the initialized world's decoded local terrain voxel grid."),
    ("block_state", "Look up a V2259 registered block state by unsigned 32-bit runtime_id (collision, outline, visual boxes, hardness, friction, break_seconds)."),
    ("get_block", "Inspect a loaded block at [x,y,z] including official collision, outline, and visual boxes, hardness, friction, and break duration."),
    ("load_packs", "Load Bedrock Behavior Packs and Resource Packs (directories or .mcpack/.zip/.mcaddon) via bedrock-rs to register custom block collision/selection/visual shapes, voxel shapes, and entity hitboxes."),
    ("get_packs", "Inspect currently loaded Behavior Packs and Resource Packs, custom blocks, voxel shapes, entity hitboxes, and geometries."),
    ("entity_hitbox", "Look up an entity's official Bedrock collision box, scale, effective dimensions, and Resource Pack visual bounds."),
    ("level_block", "Read a block directly from a Bedrock LevelDB world directory via bedrock-rs (auto-loading the world's behavior/resource packs) and return its exact collision, outline, and visual boxes."),
    ("scan_blocks", "Scan nearby loaded non-air blocks, optionally filtered by block name. Each block reports distance, visible and mineable (visible within 3 blocks); mineable blocks are listed first."),
    ("raycast", "Cast a ray along the current view direction against blocks and actors."),
    ("walk", "Request a short walk along world Z (signed blocks)."),
    ("walk_x", "Walk east (positive) or west (negative) in blocks."),
    ("plan_path", "Plan a route around obstacles on retained level ground without moving. Target is a feet block [x,y,z]."),
    ("navigate", "Follow a route through known level ground, or omit target to read progress. Use stop to cancel."),
    ("plan_path_3d", "Plan a 3D ground route to a feet block [x,y,z] without moving. Can jump up one block and drop up to three."),
    ("navigate_3d", "Follow a 3D ground route to a feet block [x,y,z], or omit target to read progress. Use stop to cancel."),
    ("drive", "Continuous movement input with optional sprint and sneak flags."),
    ("drive_flight", "Set three-axis movement for server-confirmed ability flight; refresh within 400 ms to keep moving."),
    ("drive_swim", "Set three-axis movement while in known water blocks; refresh within 400 ms to keep moving."),
    ("drive_climb", "Set movement while on a known ladder or vine; refresh within 400 ms to keep climbing."),
    ("set_locomotion", "Request start or stop of ability flight, swimming, or elytra glide through PlayerAuthInput."),
    ("drive_vehicle", "Send forward and turn input from a server-confirmed boat, raft, or minecart driving seat."),
    ("steer_glide", "Set pitch and yaw during a server-reported elytra glide."),
    ("stop", "Cancel the current walk or drive."),
    ("look", "Set absolute Bedrock pitch and yaw in degrees."),
    ("look_at", "Aim the camera toward a 3D world coordinate [x,y,z]."),
    ("look_at_actor", "Aim at a tracked actor by runtime_id with optional velocity lead and ballistic arc."),
    ("jump", "Request a single jump while standing on the ground."),
    ("set_auto_jump", "Enable or disable auto-jump when walking into a solid block."),
    ("select_hotbar", "Equip hotbar slot 0..8."),
    ("resync_inventory", "Request an inventory resend from the server and optionally wait for InventoryContent sync confirmation."),
    ("move_inventory", "Move a full item stack from one slot (0..35) to an empty slot."),
    ("transfer_inventory", "Move a specified number of items into an empty or compatible inventory slot; server validates the transfer."),
    ("player_info", "Read a player's server-observed name, UUID, position and state by name or runtime ID; omit both for the local player."),
    ("player_list", "Read the server roster and currently visible players. Players outside tracking range have no live position."),
    ("get_player_inventory", "Read the local player's inventory or another player's visible equipment. Remote private slots are unavailable."),
    ("give_item", "Face a named player within 3 blocks and drop an existing inventory item for them to collect. Watch item_picked_up for collection."),
    ("place_block", "Place the selected block against a target reference block face (face defaults to 1=top, click defaults to [0.5,0.5,0.5])."),
    ("place_block_at", "Place a block at exact target coordinates [x,y,z], automatically resolving an adjacent solid support block, face, [0.5,0.5,0.5] click offset, and optional item selection."),
    ("scan_layer", "Return a compact 2D ASCII grid + block legend for one horizontal Y layer (up to 65x65) to verify building shapes, gaps, and alignment with minimal tokens."),
    ("jump_place_block", "Jump in place and queue one placement under the player's feet. Uses the selected hotbar block."),
    ("use_item", "Use or start charging the held item in air (bow/food/shield) or interact with a block."),
    ("release_item", "Release or consume a charged held item (shoot bow, throw trident, finish eating)."),
    ("mine", "Start, abort, or finish mining a block. Set wait=true to mine to completion in one step. Only visible blocks within 3 blocks can be mined; the player auto-aims."),
    ("attack", "Attack a living, unobstructed tracked actor within 3 blocks by runtime_id."),
    ("attack_nearest", "Attack the nearest visible actor in melee range once, with a client-side minimum interval."),
    ("equip_best_weapon", "Equip the highest base-damage recognized melee weapon in the hotbar."),
    ("interact_actor", "Interact with a tracked nearby actor by runtime_id."),
    ("repeat_interact", "Interact a bounded number of times with a tracked actor; stop or leaving reach cancels the remaining interactions."),
    ("ride_actor", "Request mounting a nearby animal or vehicle by runtime_id; read player_info.mount for server confirmation."),
    ("dismount", "Request release from the server-confirmed mount."),
    ("chat", "Send a plain chat message after initialization."),
    ("get_inventory", "Read full inventory details including slots (0..35), hotbar, armor slots, and offhand."),
    ("get_item_info", "Read one item stack with damage, enchantments, decoded NBT and raw user data."),
    ("get_container", "Read the open container window and its contents. Use use_item on the block first."),
    ("close_container", "Close the currently open container window."),
    ("transfer_container", "Move items between main inventory and supported slots of an open container or workstation."),
    ("use_station", "Submit an anvil, grindstone, enchantment, or villager trade action using the open window and its loaded inputs."),
    ("equip_armor", "Equip armor from inventory slot (0..35) into head, torso, legs, or feet."),
    ("craft", "List known crafting recipes or craft an item / recipe_network_id from held ingredients. Waits for server confirmation (confirmed field); 3x3 recipes need an open crafting table."),
    ("drop_item", "Drop items from an inventory slot (defaults to selected hotbar slot)."),
    ("pickup_items", "Locate nearby dropped item entities and move toward the closest one to collect it."),
    ("get_entity_attributes", "Read attributes (health, movement, attack damage, hunger, etc.) for local player or tracked actor."),
    ("get_entity_equipment", "Read held main-hand, offhand, and armor equipment for local player or tracked actor."),
    ("get_world_time", "Read server world time, day_time (0..23999), day number, and phase."),
    ("get_dimension", "Read current Bedrock dimension ID and name (overworld, nether, the_end)."),
    ("get_block_entities", "Read decoded block entities (chests, furnaces, signs, spawners, etc.) near a position."),
    ("get_nearby_entities", "Search tracked nearby actors and dropped items sorted by distance."),
    ("get_effects", "Read active status effects (speed, strength, regeneration, poison, etc.) for local player or actor."),
    ("equip_item", "Equip an item by inventory slot or name to main_hand, offhand, or an armor slot (head, torso, legs, feet)."),
    ("unequip_item", "Move offhand or equipped armor into a specified empty main-inventory slot."),
    ("track_entity", "Continuously track a target entity in status/observation tracked_entity with optional aim and velocity lead."),
    ("consume_item", "Eat food or drink potions/milk by slot or item name, automating equip, use, wait, and release."),
    ("get_world_state", "Read world state: world_name, dimension, spawn, time, weather (rain/thunder), and gamerules."),
    ("get_chunks", "Inspect decoded sub-chunks in the client cache with optional chunk column [x,z] filter."),
    ("get_biome", "Look up the server-provided biome at block coordinates [x,y,z] in retained terrain."),
    ("request_sub_chunk", "Request one nearby sub-chunk from the server by sub-chunk coordinates [x,y,z] (block coordinates divided by 16, rounded down)."),
    ("get_scoreboard", "Read the scoreboard objectives and scores actually sent to this client."),
    ("execute_command", "Send a slash command as the logged-in player; use the request ID to find the command_output event."),
    ("find_end_crystals", "Find End Crystals in the End dimension with coordinates, distance, and aim angles."),
    ("track_ender_dragon", "Locate and optionally track/aim at the Ender Dragon along with remaining crystal count."),
    ("check_dragon_defeated", "Determine if the Ender Dragon has been defeated via death event, zero boss bar, or dragon egg."),
    ("get_camera_state", "Read current camera pitch, yaw, eye position, look direction vector, and camera mode."),
    ("look_delta", "Rotate camera by relative delta_pitch and delta_yaw in Bedrock degrees."),
    ("set_input", "Set camera-relative movement/key input (forward, strafe, jump, sprint, sneak)."),
    ("drive_local", "Continuous camera-relative movement (forward/strafe in [-1,1], optional pitch/yaw/sprint/sneak)."),
    ("sprint", "Enable or disable sprinting state."),
    ("sneak", "Enable or disable sneaking/crouching state."),
    ("attack_at_view", "Attack the actor currently under the crosshair within 3-block MCP melee reach."),
    ("interact_at_view", "Interact with the actor or block currently under the crosshair."),
    ("break_block_at_view", "Mine/break the block currently under the crosshair within 3-block MCP reach with block-face auto-aim."),
    ("place_block_at_view", "Place the selected block against the block face currently under the crosshair."),
    ("get_player_state", "Read consolidated player state (position, rotation, vitals, movement flags, camera mode, selected slot)."),
    ("get_player_position", "Read player feet/eye world coordinates, block coordinates, dimension, and grounded state."),
    ("get_player_rotation", "Read player camera pitch, yaw, and unit look direction vector."),
    ("get_player_vitals", "Read player health, max health, hunger, XP, level, respawning state, and game mode."),
    ("get_hotbar", "Read hotbar slots 0..8, selected_slot, and currently held item."),
    ("get_target_at_view", "Inspect the block or actor currently under the crosshair."),
    ("get_block_at_view", "Inspect full block state, properties, collision/outline/visual boxes, and break time of the block under the crosshair."),
    ("swap_inventory_slots", "Swap or move items between two inventory slots (0..35)."),
    ("move_item", "Move a full stack or specific count of items from one inventory slot to another."),
    ("open_container", "Interact with a container block at [x,y,z] (chest, barrel, furnace, etc.) and return container info."),
    ("get_container_contents", "Inspect the currently open container's slots and contents."),
    ("follow_entity", "Aim at and move toward a tracked entity by runtime_id until within min_distance."),
    ("avoid_obstacle", "Detect obstacles directly ahead and jump or sidestep around them."),
    ("scan_area", "Scan all loaded non-air blocks inside an axis-aligned box [min..max] (up to 32x32x32)."),
    ("get_combat_state", "Read consolidated combat state (vitals, held weapon, tracked target, nearby hostiles, in-reach targets, effects)."),
    ("get_player_list", "Read the server player roster and currently visible players."),
    ("get_world_info", "Read consolidated world info (dimension, difficulty, time, weather, game rules, loaded chunks, packs)."),
    ("get_time", "Read current in-game world time ticks and day phase."),
    ("get_weather", "Read current world weather (raining, rain_level, thundering, lightning_level)."),
    ("set_camera_mode", "Set logical camera mode (first_person, third_person_back, third_person_front)."),
    ("subscribe_events", "Subscribe/filter live session events and return matching buffered events."),
    ("get_action_result", "Read the result or error of the most recently executed action."),
    ("get_debug_state", "Read internal debug diagnostics (client tick, loaded chunks, protocol version, pack counts, physics state)."),
    ("get_input_state", "Read current movement and action key input state (forward, strafe, jump, sprint, sneak, using_item, mining)."),
    ("get_movement_state", "Read current player movement state, velocity vector, horizontal speed, grounded/flying/blocked flags, and navigation status."),
    ("get_view_state", "Read combined camera pitch/yaw, eye position, look direction vector, camera mode, and current crosshair target."),
    ("get_action_status", "Read currently active actions (mining, navigation, driving, item use, tracking, repeat interact) and last action."),
    ("cancel_action", "Cancel active actions (all, mine, navigate, drive, use_item, track, or interact)."),
    ("interact_block_at_view", "Right-click interact specifically with the block currently under the crosshair."),
    ("get_entity_state", "Read comprehensive state for a tracked entity by runtime_id (position, velocity, health, scale, bounding box, equipment, attributes, effects)."),
    ("get_world_snapshot", "Read a consolidated AI snapshot of player state, nearby blocks, nearby entities, world time/weather, navigation, and active actions."),
    ("get_game_snapshot", "Fetch one bounded live session snapshot; include can limit player, world, blocks, and entities."),
    ("get_nearby_blocks", "Search nearby loaded blocks around the player or center with optional name filter and mineability flag."),
    ("get_inventory_summary", "Aggregate inventory counts by item name along with empty slot count, held item, and offhand."),
    ("get_player_status", "Read consolidated player status (vitals, XP, level, position, movement, effects, and active actions)."),
    ("get_navigation_status", "Read current pathfinding/navigation status, active waypoints, and remaining distance."),
    ("cancel_all_actions", "Cancel all currently active actions (mining, navigation, driving, item use, tracking, repeat interact)."),
    ("execute_sequence", "Execute an ordered list of API command steps sequentially with optional stop_on_error, step_delay_ms, and timeout_ms."),
    ("execute_actions", "Run up to 32 typed game actions in order. Mutations stay sequential; each completed, failed, and skipped action is reported."),
    ("get_mcp_metrics", "Read bounded per-tool latency samples: P50, P95, P99, maximum, request count, and error rate."),
    ("wait_until", "Poll live session state until a condition is satisfied (connected, initialized, on_ground, not_mining, navigation_idle, container_open, container_closed, item_count_at_least, health_at_least, health_at_most, near_position) or timeout."),
    ("get_action_history", "Read recent executed actions with unique monotonic action_id, status (completed/cancelled/failed), started_at_ms, and duration_ms."),
    ("start_task", "Start a bounded background navigation task and return task_id; progress and confirmed cancellation are queried separately."),
    ("get_task_status", "Read task state, phase, progress, result, and elapsed time by task_id."),
    ("cancel_task", "Request cancellation of an active task; the result remains pending until Core confirms it."),
    ("list_recipes", "List known crafting recipes replicated by the server."),
    ("search_recipes", "Search known crafting recipes by item name substring."),
    ("respawn", "Request player respawn when dead or finish credits."),
    ("submit_form", "Submit a JSON response string to an open Bedrock server modal form."),
    ("cancel_form", "Cancel/close an open Bedrock server modal form."),
    ("get_creative_items", "List items replicated in the server's CreativeContentPacket."),
    ("take_creative_item", "Take an item from Creative inventory by creative_net_id or item name into slot 0..35 (auto-selects slot if omitted). Waits for Bedrock confirmation and returns the resulting slot_item."),
    ("pick_block", "Request middle-click block pick at [x,y,z] via BlockPickRequestPacket."),
    ("get_available_commands", "Read client controller API operations matching an optional filter."),
    ("get_server_commands", "Read server slash command definitions and overloads from AvailableCommandsPacket."),
    ("get_actor_identifiers", "Read entity identifier definitions from AvailableActorIdentifiersPacket."),
    ("get_chunk_publisher", "Read the server-granted chunk radius and latest NetworkChunkPublisherUpdate center/radius."),
    ("request_chunk_radius", "Send RequestChunkRadiusPacket (1..=96) to change the chunk view radius."),
    ("get_packet_violations", "Read recent PacketViolationWarning records received after login."),
    ("get_resource_packs", "Read server resource-pack info, stack, policy, and downloaded archives."),
    ("send_block_actor_data", "Send a BlockActorDataPacket with a JSON-encoded NBT compound to the server."),
    ("get_transfer", "Read the latest TransferPlayerPacket destination if the server requested a transfer."),
    ("send_network_latency", "Send a client-initiated NetworkStackLatencyPacket ping probe."),
    ("poll_events", "Read queued live session events (vitals, motion, block updates, chat, etc.)."),
    ("wait_for_event", "Wait up to timeout_ms for a live session event matching optional type filter."),
];

fn is_read_only_tool(name: &str) -> bool {
    matches!(
        name,
        "api_info"
            | "ping"
            | "status"
            | "observation"
            | "terrain"
            | "block_state"
            | "get_block"
            | "scan_blocks"
            | "raycast"
            | "get_inventory"
            | "get_item_info"
            | "get_container"
            | "player_info"
            | "player_list"
            | "get_player_inventory"
            | "plan_path"
            | "plan_path_3d"
            | "get_chunks"
            | "get_biome"
            | "get_scoreboard"
            | "get_entity_attributes"
            | "get_entity_equipment"
            | "get_world_time"
            | "get_dimension"
            | "get_world_state"
            | "get_block_entities"
            | "get_nearby_entities"
            | "get_effects"
            | "find_end_crystals"
            | "check_dragon_defeated"
            | "get_packs"
            | "entity_hitbox"
            | "level_block"
            | "get_camera_state"
            | "get_player_state"
            | "get_player_position"
            | "get_player_rotation"
            | "get_player_vitals"
            | "get_hotbar"
            | "get_target_at_view"
            | "get_block_at_view"
            | "get_container_contents"
            | "scan_area"
            | "scan_layer"
            | "get_combat_state"
            | "get_player_list"
            | "get_world_info"
            | "get_time"
            | "get_weather"
            | "subscribe_events"
            | "get_action_result"
            | "get_debug_state"
            | "get_input_state"
            | "get_movement_state"
            | "get_view_state"
            | "get_action_status"
            | "get_entity_state"
            | "get_world_snapshot"
            | "get_game_snapshot"
            | "get_mcp_metrics"
            | "get_nearby_blocks"
            | "get_inventory_summary"
            | "get_player_status"
            | "get_navigation_status"
            | "get_action_history"
            | "get_task_status"
            | "list_recipes"
            | "search_recipes"
            | "get_creative_items"
            | "get_available_commands"
            | "get_server_commands"
            | "get_actor_identifiers"
            | "get_chunk_publisher"
            | "get_packet_violations"
            | "get_resource_packs"
            | "get_transfer"
            | "poll_events"
            | "wait_for_event"
    )
}

fn negotiate_protocol(requested: Option<&str>) -> &'static str {
    requested
        .and_then(|req| SUPPORTED_VERSIONS.iter().copied().find(|v| *v == req))
        .unwrap_or(VERSION)
}

fn controller_command_schemas() -> &'static Value {
    static CATALOG: OnceLock<Value> = OnceLock::new();
    CATALOG.get_or_init(|| {
    let tools: Vec<_> = COMMAND_CATALOG
        .iter()
        .map(|(name, description)| {
            let (props, required) = match *name {
                "list_friend_worlds" => (
                    json!({
                        "include_lan":{"type":"boolean","description":"Also discover local LAN NetherNet worlds (default true)"},
                        "lan_timeout_ms":{"type":"integer","minimum":200,"maximum":5000,"description":"LAN discovery wait window in ms (default 1000)"}
                    }),
                    json!([]),
                ),
                "join_friend_world" => (
                    json!({
                        "query":{"type":"string","description":"Host gamertag, world name, or NetherNet ID to match from discovered friend worlds"},
                        "source":{"type":"string","enum":["xbox_live","xbox_invite","lan"],"description":"Optional explicit source"},
                        "nethernet_id":{"type":"string","description":"Explicit NetherNet network ID"},
                        "pmsg_id":{"type":"string","description":"Explicit Xbox Live Player Messaging UUID (for xbox_live)"},
                        "handle_id":{"type":"string","description":"Optional Xbox Live MPSD activity handle UUID"},
                        "direct_addr":{"type":"string","description":"Optional direct IP:port address"},
                        "host_name":{"type":"string","description":"Optional host display name"},
                        "world_name":{"type":"string","description":"Optional world display name"}
                    }),
                    json!([]),
                ),
                "block_state" => (
                    json!({"runtime_id":{"type":"integer","minimum":0,"description":"Unsigned 32-bit V2259 registered block runtime hash"}}),
                    json!(["runtime_id"]),
                ),
                "load_packs" => (
                    json!({"paths":{"type":"array","items":{"type":"string"},"minItems":1,"description":"Local filesystem paths to Bedrock Behavior Pack / Resource Pack directories or .mcpack/.zip/.mcaddon archives"}}),
                    json!(["paths"]),
                ),
                "get_packs" => (json!({}), json!([])),
                "entity_hitbox" => (
                    json!({"kind":{"type":"string","description":"Bedrock entity identifier (e.g. minecraft:zombie or zombie)"}}),
                    json!(["kind"]),
                ),
                "level_block" => (
                    json!({
                        "world_dir":{"type":"string","description":"Path to a Bedrock LevelDB world directory (containing db/)"},
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Block world coordinates [x, y, z]"},
                        "dimension":{"type":"string","enum":["overworld","nether","end"],"description":"Optional dimension name (default overworld)"}
                    }),
                    json!(["world_dir", "position"]),
                ),
                "walk" | "walk_x" => (
                    json!({"distance":{"type":"number","minimum":-8,"maximum":8,"description":"Signed travel distance in blocks along world axis"}}),
                    json!(["distance"]),
                ),
                "drive" => (
                    json!({
                        "x":{"type":"number","minimum":-1,"maximum":1,"description":"Normalized world-X input (-1 west to 1 east)"},
                        "z":{"type":"number","minimum":-1,"maximum":1,"description":"Normalized world-Z input (-1 north to 1 south)"},
                        "pitch":{"type":"number","minimum":-90,"maximum":90,"description":"Camera pitch in degrees"},
                        "yaw":{"type":"number","description":"Camera yaw in Bedrock degrees"},
                        "sprint":{"type":"boolean","description":"Sprint while moving"},
                        "sneak":{"type":"boolean","description":"Sneak / crouch while moving"}
                    }),
                    json!(["x","z","pitch","yaw"]),
                ),
                "set_auto_jump" => (
                    json!({"enabled":{"type":"boolean","description":"Enable or disable auto-jump"}}),
                    json!(["enabled"]),
                ),
                "chat" => (
                    json!({"text":{"type":"string","minLength":1,"description":"Plain chat message text"}}),
                    json!(["text"]),
                ),
                "look" => (
                    json!({
                        "pitch":{"type":"number","minimum":-90,"maximum":90,"description":"Pitch in degrees (-90 up to 90 down)"},
                        "yaw":{"type":"number","description":"Yaw in Bedrock degrees"}
                    }),
                    json!(["pitch","yaw"]),
                ),
                "look_at" => (
                    json!({"target":{"type":"array","items":{"type":"number"},"minItems":3,"maxItems":3,"description":"Target world coordinates [x, y, z]"}}),
                    json!(["target"]),
                ),
                "look_at_actor" => (
                    json!({
                        "runtime_id":{"type":"string","minLength":1,"description":"Target actor runtime_id from status/observation actors"},
                        "lead_ticks":{"type":"number","minimum":0,"maximum":40,"description":"Optional velocity lead ticks"},
                        "projectile_speed":{"type":"number","minimum":0.1,"maximum":10,"description":"Optional projectile speed in blocks/tick for ballistic arc"},
                        "projectile_gravity":{"type":"number","minimum":0,"maximum":1,"description":"Optional gravity per tick for ballistic arc"}
                    }),
                    json!(["runtime_id"]),
                ),
                "get_block" => (
                    json!({"position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Integer world block coordinates [x, y, z]"}}),
                    json!(["position"]),
                ),
                "scan_blocks" => (
                    json!({
                        "center":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Optional center [x, y, z]; defaults to player position"},
                        "radius":{"type":"integer","minimum":1,"maximum":16,"description":"Horizontal radius in blocks (1..16)"},
                        "height":{"type":"integer","minimum":1,"maximum":32,"description":"Vertical half-height in blocks (1..32)"},
                        "filter":{"type":"string","description":"Case-insensitive substring filter on block name"},
                        "limit":{"type":"integer","minimum":1,"maximum":2048,"description":"Maximum blocks to return (1..2048)"}
                    }),
                    json!([]),
                ),
                "raycast" => (
                    json!({"max_distance":{"type":"number","minimum":0.5,"maximum":16,"description":"Maximum ray distance in blocks"}}),
                    json!([]),
                ),
                "select_hotbar" => (
                    json!({"slot":{"type":"integer","minimum":0,"maximum":8,"description":"Hotbar slot index 0..8"}}),
                    json!(["slot"]),
                ),
                "get_chunks" => (
                    json!({"column":{"type":"array","items":{"type":"integer"},"minItems":2,"maxItems":2}}),
                    json!([]),
                ),
                "attack_nearest" => (
                    json!({
                        "category":{"type":"string","enum":["hostile","passive","player","boss","crystal"],"description":"Defaults to hostile"},
                        "cooldown_ms":{"type":"integer","minimum":50,"maximum":5000,"description":"Minimum interval between attacks; defaults to 500"},
                        "auto_equip":{"type":"boolean","description":"Equip a recognized hotbar melee weapon before attacking"}
                    }),
                    json!([]),
                ),
                "set_locomotion" => (
                    json!({"mode":{"type":"string","enum":["flight","swim","glide"]},"enabled":{"type":"boolean"}}),
                    json!(["mode","enabled"]),
                ),
                "drive_flight" | "drive_swim" | "drive_climb" => (
                    json!({
                        "x":{"type":"number","minimum":-1,"maximum":1},
                        "y":{"type":"number","minimum":-1,"maximum":1},
                        "z":{"type":"number","minimum":-1,"maximum":1},
                        "pitch":{"type":"number","minimum":-90,"maximum":90},
                        "yaw":{"type":"number"}
                    }),
                    json!(["x","y","z","pitch","yaw"]),
                ),
                "drive_vehicle" => (
                    json!({
                        "forward":{"type":"number","minimum":-1,"maximum":1},
                        "turn":{"type":"number","minimum":-1,"maximum":1},
                        "pitch":{"type":"number","minimum":-90,"maximum":90},
                        "yaw":{"type":"number"}
                    }),
                    json!(["forward","turn","pitch","yaw"]),
                ),
                "steer_glide" => (
                    json!({"pitch":{"type":"number","minimum":-90,"maximum":90},"yaw":{"type":"number"}}),
                    json!(["pitch","yaw"]),
                ),
                "plan_path" | "navigate" | "plan_path_3d" | "navigate_3d" => (
                    json!({"target":{"type":"array","items":{"type":"integer","minimum":i32::MIN,"maximum":i32::MAX},"minItems":3,"maxItems":3,"description":"World-space feet block [x, y, z], one above the supporting block"}}),
                    if matches!(*name, "plan_path" | "plan_path_3d") { json!(["target"]) } else { json!([]) },
                ),
                "get_biome" | "request_sub_chunk" => (
                    json!({"position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3}}),
                    json!(["position"]),
                ),
                "get_item_info" => (
                    json!({
                        "slot":{"type":"integer","minimum":0,"maximum":255},
                        "area":{"type":"string","enum":["inventory","armor","offhand","container"],"description":"Defaults to inventory"}
                    }),
                    json!(["slot"]),
                ),
                "unequip_item" => (
                    json!({
                        "target":{"type":"string","enum":["offhand","head","torso","legs","feet"]},
                        "slot":{"type":"integer","minimum":0,"maximum":35,"description":"Optional destination empty main-inventory slot (0..35); auto-selects the first empty slot if omitted"}
                    }),
                    json!(["target"]),
                ),
                "use_station" => (
                    json!({
                        "action":{"type":"string","enum":["anvil","grindstone","enchant","trade"]},
                        "destination_slot":{"type":"integer","minimum":0,"maximum":35,"description":"Empty main-inventory slot for the result"},
                        "option_id":{"type":"integer","minimum":0,"maximum":4294967295u64,"description":"Server-offered enchantment or trade ID; optional anvil recipe ID"},
                        "name":{"type":"string","minLength":1,"maxLength":50,"description":"New item name for an anvil rename"}
                    }),
                    json!(["action", "destination_slot"]),
                ),
                "get_scoreboard" => (
                    json!({"objective":{"type":"string","minLength":1}}),
                    json!([]),
                ),
                "execute_command" => (
                    json!({"command":{"type":"string","minLength":2,"maxLength":2048,"description":"Slash-prefixed Minecraft command"}}),
                    json!(["command"]),
                ),
                "player_info" | "get_player_inventory" => (
                    json!({
                        "name":{"type":"string","minLength":1,"description":"Player name; mutually exclusive with runtime_id"},
                        "runtime_id":{"type":"string","minLength":1,"description":"Decimal runtime ID of a currently visible player"}
                    }),
                    json!([]),
                ),
                "give_item" => (
                    json!({
                        "name":{"type":"string","minLength":1,"description":"Exact player name, case-insensitive"},
                        "slot":{"type":"integer","minimum":0,"maximum":35,"description":"Defaults to the selected hotbar slot"},
                        "count":{"type":"integer","minimum":1,"maximum":255,"description":"Defaults to the whole stack"}
                    }),
                    json!(["name"]),
                ),
                "transfer_inventory" => (
                    json!({
                        "from":{"type":"integer","minimum":0,"maximum":35},
                        "to":{"type":"integer","minimum":0,"maximum":35},
                        "count":{"type":"integer","minimum":1,"maximum":127}
                    }),
                    json!(["from", "to", "count"]),
                ),
                "transfer_container" => (
                    json!({
                        "inventory_slot":{"type":"integer","minimum":0,"maximum":35},
                        "container_slot":{"type":"integer","minimum":0,"maximum":127},
                        "to_container":{"type":"boolean","description":"true deposits into the container, false withdraws"},
                        "count":{"type":"integer","minimum":1,"maximum":127}
                    }),
                    json!(["inventory_slot", "container_slot", "to_container", "count"]),
                ),
                "move_inventory" => (
                    json!({
                        "from":{"type":"integer","minimum":0,"maximum":35,"description":"Source inventory slot 0..35"},
                        "to":{"type":"integer","minimum":0,"maximum":35,"description":"Destination empty slot 0..35"}
                    }),
                    json!(["from","to"]),
                ),
                "resync_inventory" => (
                    json!({
                        "wait":{"type":"boolean","description":"Wait until InventoryContent updates inventory revision/epoch (default false)"},
                        "timeout_ms":{"type":"integer","minimum":100,"maximum":10000,"description":"Sync wait timeout in milliseconds (default 2000)"}
                    }),
                    json!([]),
                ),
                "place_block" => (
                    json!({
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Target reference block [x, y, z]"},
                        "face":{"type":"integer","minimum":0,"maximum":5,"description":"Optional clicked block face: 0=bottom, 1=top (default), 2=north, 3=south, 4=west, 5=east"},
                        "click":{"type":"array","items":{"type":"number"},"minItems":3,"maxItems":3,"description":"Optional block-relative click offset [dx, dy, dz] in 0..1 (default [0.5,0.5,0.5])"},
                        "slot":{"type":"integer","minimum":0,"maximum":8,"description":"Hotbar slot 0..8"}
                    }),
                    json!(["position","slot"]),
                ),
                "place_block_at" => (
                    json!({
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Exact destination block coordinates [x, y, z] where the new block will be placed"},
                        "slot":{"type":"integer","minimum":0,"maximum":8,"description":"Optional hotbar slot 0..8 (defaults to selected slot or item lookup)"},
                        "item":{"type":"string","minLength":1,"description":"Optional block item name (e.g. cherry_planks) to auto-equip into main hand before placing"}
                    }),
                    json!(["position"]),
                ),
                "scan_layer" => (
                    json!({
                        "y":{"type":"integer","description":"World Y coordinate of the horizontal slice (defaults to player feet Y)"},
                        "min_x":{"type":"integer","description":"Optional minimum world X bound"},
                        "max_x":{"type":"integer","description":"Optional maximum world X bound"},
                        "min_z":{"type":"integer","description":"Optional minimum world Z bound"},
                        "max_z":{"type":"integer","description":"Optional maximum world Z bound"},
                        "radius":{"type":"integer","minimum":1,"maximum":32,"description":"Half-size around player when explicit bounds are omitted (default 8, max 32; area max 65x65)"}
                    }),
                    json!([]),
                ),
                "jump_place_block" => (
                    json!({"slot":{"type":"integer","minimum":0,"maximum":8,"description":"Optional slot, which must already be selected (defaults to the selected slot)"}}),
                    json!([]),
                ),
                "use_item" => (
                    json!({
                        "slot":{"type":"integer","minimum":0,"maximum":8,"description":"Optional hotbar slot 0..8"},
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Optional target block [x, y, z]"},
                        "face":{"type":"integer","minimum":0,"maximum":5,"description":"Optional clicked block face 0..5"},
                        "click":{"type":"array","items":{"type":"number"},"minItems":3,"maxItems":3,"description":"Optional relative click offset [dx, dy, dz]"}
                    }),
                    json!([]),
                ),
                "release_item" => (
                    json!({
                        "slot":{"type":"integer","minimum":0,"maximum":8,"description":"Optional hotbar slot 0..8"},
                        "consume":{"type":"boolean","description":"true to finish eating/drinking, false to shoot bow / release"}
                    }),
                    json!([]),
                ),
                "mine" => (
                    json!({
                        "phase":{"type":"string","enum":["start","abort","finish"],"description":"Mining lifecycle phase (default start)"},
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Target block [x, y, z] (optional for abort/finish or to mine block in view)"},
                        "face":{"type":"integer","minimum":0,"maximum":5,"description":"Optional target block face: 0=bottom, 1=top, 2=north, 3=south, 4=west, 5=east (auto-detected if omitted)"},
                        "wait":{"type":"boolean","default":false,"description":"When true with phase=start, ticks and waits until the block finishes breaking in one step"},
                        "timeout_ms":{"type":"integer","minimum":200,"maximum":60000,"description":"Optional max wait budget when wait=true"}
                    }),
                    json!([]),
                ),
                "attack" | "interact_actor" | "ride_actor" => (
                    json!({"runtime_id":{"type":"string","minLength":1,"description":"Target actor decimal runtime_id from status/observation actors"}}),
                    json!(["runtime_id"]),
                ),
                "repeat_interact" => (
                    json!({
                        "runtime_id":{"type":"string","minLength":1},
                        "count":{"type":"integer","minimum":1,"maximum":10},
                        "interval_ms":{"type":"integer","minimum":500,"maximum":5000,"description":"Defaults to 500"}
                    }),
                    json!(["runtime_id", "count"]),
                ),
                "equip_armor" => (
                    json!({
                        "slot":{"type":"integer","minimum":0,"maximum":35,"description":"Inventory slot (0..35) holding the armor item"},
                        "armor_slot":{"type":"string","enum":["head","torso","legs","feet"],"description":"Optional armor slot; auto-inferred from item name if omitted"}
                    }),
                    json!(["slot"]),
                ),
                "craft" => (
                    json!({
                        "item":{"type":"string","description":"Output item name (e.g. oak_planks, stick, crafting_table); omit both item and recipe_network_id to list known recipes"},
                        "recipe_network_id":{"type":"integer","minimum":1,"description":"Optional explicit recipe_network_id from CraftingData"},
                        "count":{"type":"integer","minimum":1,"maximum":64,"description":"Number of craft operations (default 1)"},
                        "destination_slot":{"type":"integer","minimum":0,"maximum":35,"description":"Optional empty inventory slot (0..35) for crafted output"},
                        "filter":{"type":"string","description":"Optional case-insensitive recipe filter when listing recipes"}
                    }),
                    json!([]),
                ),
                "drop_item" => (
                    json!({
                        "slot":{"type":"integer","minimum":0,"maximum":35,"description":"Inventory slot (0..35); defaults to selected hotbar slot"},
                        "count":{"type":"integer","minimum":1,"maximum":64,"description":"Number of items to drop (defaults to full stack)"},
                        "randomly":{"type":"boolean","description":"Randomly scatter drop velocity (default false)"}
                    }),
                    json!([]),
                ),
                "pickup_items" => (
                    json!({
                        "radius":{"type":"number","minimum":0.5,"maximum":16,"description":"Search radius in blocks around player (default 6.0)"},
                        "runtime_id":{"type":"string","minLength":1,"description":"Optional specific item entity runtime_id"}
                    }),
                    json!([]),
                ),
                "get_entity_attributes" | "get_entity_equipment" | "get_effects" => (
                    json!({
                        "runtime_id":{"type":"string","minLength":1,"description":"Optional target actor runtime_id; omit for local player"}
                    }),
                    json!([]),
                ),
                "get_block_entities" => (
                    json!({
                        "center":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Optional center [x, y, z]; defaults to player position"},
                        "radius":{"type":"integer","minimum":1,"maximum":32,"description":"Search radius in blocks (default 16, max 32)"},
                        "filter":{"type":"string","description":"Case-insensitive filter on block entity id or tags (e.g. Chest, Furnace)"},
                        "limit":{"type":"integer","minimum":1,"maximum":512,"description":"Maximum block entities to return (default 128)"}
                    }),
                    json!([]),
                ),
                "get_nearby_entities" => (
                    json!({
                        "radius":{"type":"number","minimum":0.5,"maximum":128,"description":"Search radius in blocks (default 32.0, max 128)"},
                        "category":{"type":"string","description":"Filter category (boss, crystal, player, hostile, passive, projectile, hazard, item, other)"},
                        "kind":{"type":"string","description":"Case-insensitive substring filter on entity kind"},
                        "include_items":{"type":"boolean","description":"Include dropped item entities (default true)"},
                        "limit":{"type":"integer","minimum":1,"maximum":256,"description":"Maximum entities to return (default 64)"}
                    }),
                    json!([]),
                ),
                "equip_item" => (
                    json!({
                        "slot":{"type":"integer","minimum":0,"maximum":35,"description":"Source inventory slot (0..35)"},
                        "item":{"type":"string","description":"Item name substring to search if slot is omitted (e.g. diamond_sword, totem, iron_chestplate)"},
                        "target":{"type":"string","enum":["main_hand","offhand","head","torso","legs","feet"],"description":"Destination equipment target; inferred from item name if omitted"},
                        "hotbar_slot":{"type":"integer","minimum":0,"maximum":8,"description":"Preferred hotbar slot 0..8 when equipping to main_hand"}
                    }),
                    json!([]),
                ),
                "track_entity" => (
                    json!({
                        "runtime_id":{"type":"string","minLength":1,"description":"Target actor runtime_id to track in status/observation.tracked_entity"},
                        "clear":{"type":"boolean","description":"Set true to stop tracking the current target entity"},
                        "aim":{"type":"boolean","description":"Also rotate the player view toward the target immediately"},
                        "lead_ticks":{"type":"number","minimum":0,"maximum":40,"description":"Fixed velocity lead in game ticks when aiming"},
                        "projectile_speed":{"type":"number","minimum":0.1,"maximum":10,"description":"Projectile speed in blocks/tick for dynamic lead & arc compensation"},
                        "projectile_gravity":{"type":"number","minimum":0,"maximum":0.5,"description":"Gravity acceleration per tick^2 (e.g. 0.05 for arrows)"}
                    }),
                    json!([]),
                ),
                "consume_item" => (
                    json!({
                        "slot":{"type":"integer","minimum":0,"maximum":35,"description":"Inventory slot (0..35) of edible/potable item"},
                        "item":{"type":"string","description":"Consumable name substring (e.g. cooked_beef, golden_apple, potion) if slot is omitted"},
                        "wait":{"type":"boolean","description":"Wait use_duration_ms and send release_item consume=true automatically (default true)"},
                        "use_duration_ms":{"type":"integer","minimum":100,"maximum":5000,"description":"Charge wait before release in ms (default 1650)"}
                    }),
                    json!([]),
                ),
                "find_end_crystals" => (
                    json!({
                        "radius":{"type":"number","minimum":1,"maximum":256,"description":"Search radius in blocks around player (default 128.0, max 256)"}
                    }),
                    json!([]),
                ),
                "track_ender_dragon" => (
                    json!({
                        "aim":{"type":"boolean","description":"Rotate view toward the Ender Dragon"},
                        "lead_ticks":{"type":"number","minimum":0,"maximum":40,"description":"Fixed velocity lead in ticks when aiming"},
                        "projectile_speed":{"type":"number","minimum":0.1,"maximum":10,"description":"Projectile speed in blocks/tick for dynamic lead"},
                        "projectile_gravity":{"type":"number","minimum":0,"maximum":0.5,"description":"Projectile gravity per tick^2"}
                    }),
                    json!([]),
                ),
                "poll_events" => (
                    json!({
                        "since_seq":{"type":"integer","minimum":0,"description":"Return events with seq greater than since_seq"},
                        "limit":{"type":"integer","minimum":1,"maximum":512,"description":"Maximum events to return (1..512)"},
                        "types":{"type":"array","items":{"type":"string"},"description":"Optional event type filter list"},
                        "clear":{"type":"boolean","description":"Clear queued events after reading"}
                    }),
                    json!([]),
                ),
                "wait_for_event" => (
                    json!({
                        "since_seq":{"type":"integer","minimum":0,"description":"Return events with seq greater than since_seq"},
                        "types":{"type":"array","items":{"type":"string"},"description":"Optional event type filter list"},
                        "timeout_ms":{"type":"integer","minimum":50,"maximum":15000,"description":"Wait timeout in milliseconds (50..15000)"}
                    }),
                    json!([]),
                ),
                "look_delta" => (
                    json!({
                        "delta_pitch":{"type":"number","description":"Relative pitch change in degrees"},
                        "delta_yaw":{"type":"number","description":"Relative yaw change in degrees"}
                    }),
                    json!(["delta_pitch","delta_yaw"]),
                ),
                "set_input" => (
                    json!({
                        "forward":{"type":"number","minimum":-1,"maximum":1,"description":"Forward/backward input (+1 forward, -1 backward)"},
                        "strafe":{"type":"number","minimum":-1,"maximum":1,"description":"Right/left strafe input (+1 right, -1 left)"},
                        "jump":{"type":"boolean","description":"Queue a jump if true"},
                        "sprint":{"type":"boolean","description":"Sprint flag"},
                        "sneak":{"type":"boolean","description":"Sneak flag"}
                    }),
                    json!([]),
                ),
                "drive_local" => (
                    json!({
                        "forward":{"type":"number","minimum":-1,"maximum":1,"description":"Camera-relative forward input"},
                        "strafe":{"type":"number","minimum":-1,"maximum":1,"description":"Camera-relative right strafe input"},
                        "pitch":{"type":"number","minimum":-90,"maximum":90,"description":"Optional camera pitch override"},
                        "yaw":{"type":"number","description":"Optional camera yaw override"},
                        "sprint":{"type":"boolean","description":"Sprint while moving"},
                        "sneak":{"type":"boolean","description":"Sneak while moving"}
                    }),
                    json!(["forward","strafe"]),
                ),
                "sprint" | "sneak" => (
                    json!({"enabled":{"type":"boolean","description":"Enable or disable state"}}),
                    json!(["enabled"]),
                ),
                "attack_at_view" => (
                    json!({"max_distance":{"type":"number","minimum":0.5,"maximum":3,"description":"Max raycast reach in blocks (MCP capped at 3.0)"}}),
                    json!([]),
                ),
                "interact_at_view" => (
                    json!({
                        "max_distance":{"type":"number","minimum":0.5,"maximum":16,"description":"Max raycast distance in blocks (default 5.0)"},
                        "slot":{"type":"integer","minimum":0,"maximum":8,"description":"Optional hotbar slot 0..8"}
                    }),
                    json!([]),
                ),
                "break_block_at_view" => (
                    json!({
                        "max_distance":{"type":"number","minimum":0.5,"maximum":3,"description":"Max raycast reach in blocks (MCP capped at 3.0)"},
                        "phase":{"type":"string","enum":["start","abort","finish"],"description":"Mining phase (default start)"}
                    }),
                    json!([]),
                ),
                "place_block_at_view" => (
                    json!({
                        "slot":{"type":"integer","minimum":0,"maximum":8,"description":"Optional hotbar slot 0..8"},
                        "max_distance":{"type":"number","minimum":0.5,"maximum":16,"description":"Max raycast distance in blocks (default 5.0)"}
                    }),
                    json!([]),
                ),
                "get_target_at_view" | "get_block_at_view" | "get_view_state" => (
                    json!({"max_distance":{"type":"number","minimum":0.5,"maximum":32,"description":"Max raycast distance in blocks (default 5.0)"}}),
                    json!([]),
                ),
                "cancel_action" => (
                    json!({"action":{"type":"string","enum":["all","mine","navigate","drive","use_item","track","interact"],"description":"Which active action to cancel (default all)"}}),
                    json!([]),
                ),
                "interact_block_at_view" => (
                    json!({
                        "max_distance":{"type":"number","minimum":0.5,"maximum":16,"description":"Max raycast distance in blocks (default 5.0)"},
                        "slot":{"type":"integer","minimum":0,"maximum":8,"description":"Optional hotbar slot 0..8"}
                    }),
                    json!([]),
                ),
                "get_entity_state" => (
                    json!({"runtime_id":{"type":"string","minLength":1,"description":"Target actor decimal runtime_id from status/observation actors"}}),
                    json!(["runtime_id"]),
                ),
                "swap_inventory_slots" => (
                    json!({
                        "slot_a":{"type":"integer","minimum":0,"maximum":35,"description":"First inventory slot 0..35"},
                        "slot_b":{"type":"integer","minimum":0,"maximum":35,"description":"Second inventory slot 0..35"}
                    }),
                    json!(["slot_a","slot_b"]),
                ),
                "move_item" => (
                    json!({
                        "from":{"type":"integer","minimum":0,"maximum":35,"description":"Source inventory slot 0..35"},
                        "to":{"type":"integer","minimum":0,"maximum":35,"description":"Destination inventory slot 0..35"},
                        "count":{"type":"integer","minimum":1,"maximum":64,"description":"Optional item count to transfer (full stack if omitted)"}
                    }),
                    json!(["from","to"]),
                ),
                "open_container" => (
                    json!({
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Container block [x, y, z]"},
                        "face":{"type":"integer","minimum":0,"maximum":5,"description":"Optional block face (default 1 = top)"}
                    }),
                    json!(["position"]),
                ),
                "follow_entity" => (
                    json!({
                        "runtime_id":{"type":"string","minLength":1,"description":"Target actor decimal runtime_id"},
                        "min_distance":{"type":"number","minimum":0.5,"maximum":16,"description":"Stop distance in blocks (default 2.5)"},
                        "max_distance":{"type":"number","minimum":1,"maximum":128,"description":"Max follow range in blocks (default 32.0)"},
                        "sprint":{"type":"boolean","description":"Sprint while following"}
                    }),
                    json!(["runtime_id"]),
                ),
                "avoid_obstacle" => (
                    json!({"distance":{"type":"number","minimum":0.5,"maximum":4,"description":"Forward lookahead distance in blocks (default 1.2)"}}),
                    json!([]),
                ),
                "scan_area" => (
                    json!({
                        "min":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Minimum corner [x, y, z]"},
                        "max":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Maximum corner [x, y, z] (each axis span <= 32)"},
                        "filter":{"type":"string","description":"Optional case-insensitive block name substring filter"},
                        "limit":{"type":"integer","minimum":1,"maximum":2048,"description":"Max blocks to return (default 512)"}
                    }),
                    json!(["min","max"]),
                ),
                "set_camera_mode" => (
                    json!({"mode":{"type":"string","enum":["first_person","third_person_back","third_person_front"],"description":"Camera perspective mode"}}),
                    json!(["mode"]),
                ),
                "subscribe_events" => (
                    json!({
                        "types":{"type":"array","items":{"type":"string"},"description":"Optional event type filter list"},
                        "since_seq":{"type":"integer","minimum":0,"description":"Return events with seq greater than since_seq"},
                        "limit":{"type":"integer","minimum":1,"maximum":512,"description":"Max buffered events to return (default 64)"}
                    }),
                    json!([]),
                ),
                "get_world_snapshot" => (
                    json!({
                        "radius":{"type":"integer","minimum":1,"maximum":12,"description":"Optional block scan horizontal radius (default 4, 1..12)"},
                        "entity_radius":{"type":"number","minimum":1,"maximum":64,"description":"Optional nearby entity radius in blocks (default 16, 1..64)"}
                    }),
                    json!([]),
                ),
                "get_game_snapshot" => (
                    json!({
                        "include":{"type":"array","items":{"type":"string","enum":["player","world","blocks","entities"]},"uniqueItems":true,"description":"Optional sections to return; defaults to all"},
                        "radius":{"type":"integer","minimum":1,"maximum":12,"description":"Block sample radius (default 6)"},
                        "entity_radius":{"type":"number","minimum":1,"maximum":64,"description":"Nearby entity radius (default 24)"}
                    }),
                    json!([]),
                ),
                "get_nearby_blocks" => (
                    json!({
                        "center":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Optional center block [x, y, z]; defaults to player position"},
                        "radius":{"type":"integer","minimum":1,"maximum":16,"description":"Horizontal radius in blocks (default 6, 1..16)"},
                        "height":{"type":"integer","minimum":1,"maximum":32,"description":"Vertical half-height in blocks (default 4, 1..32)"},
                        "filter":{"type":"string","description":"Case-insensitive substring filter on block name"},
                        "only_mineable":{"type":"boolean","description":"Only return non-air, non-indestructible blocks"},
                        "limit":{"type":"integer","minimum":1,"maximum":2048,"description":"Maximum blocks to return (default 128, 1..2048)"}
                    }),
                    json!([]),
                ),
                "execute_sequence" => (
                    json!({
                        "steps":{"type":"array","items":{"type":"object"},"minItems":1,"description":"Ordered list of API command objects (each containing an `op` field)"},
                        "stop_on_error":{"type":"boolean","description":"Stop executing remaining steps when a step fails (default true)"},
                        "step_delay_ms":{"type":"integer","minimum":0,"maximum":5000,"description":"Optional delay between steps in milliseconds (default 0)"},
                        "timeout_ms":{"type":"integer","minimum":100,"maximum":120000,"description":"Optional overall sequence timeout in milliseconds (default 30000)"}
                    }),
                    json!(["steps"]),
                ),
                "execute_actions" => (
                    json!({
                        "steps":{"type":"array","minItems":1,"maxItems":32,"items":{"type":"object","properties":{"op":{"type":"string","enum":["look","jump","drive","mine","attack","use_item","place_block","chat","stop","navigate"]}},"required":["op"],"additionalProperties":true},"description":"Ordered, sequential actions. Each step is deserialized as a typed API command before any action runs."},
                        "stop_on_error":{"type":"boolean","description":"Stop after the first failed action (default true); false continues with later steps"},
                        "step_delay_ms":{"type":"integer","minimum":0,"maximum":2000,"description":"Optional minimum delay between actions (default 0)"},
                        "timeout_ms":{"type":"integer","minimum":100,"maximum":60000,"description":"Overall batch time budget (default 15000)"}
                    }),
                    json!(["steps"]),
                ),
                "get_mcp_metrics" => (json!({}), json!([])),
                "wait_until" => (
                    json!({
                        "condition":{"type":"string","enum":["connected","initialized","on_ground","not_mining","mining_idle","navigation_idle","container_open","container_closed","item_count_at_least","health_at_least","health_at_most","near_position"],"description":"Condition to wait for"},
                        "item":{"type":"string","description":"Item name substring for item_count_at_least"},
                        "count":{"type":"integer","minimum":1,"description":"Minimum total item count for item_count_at_least (default 1)"},
                        "value":{"type":"number","description":"Threshold value for health_at_least or health_at_most"},
                        "position":{"type":"array","items":{"type":"number"},"minItems":3,"maxItems":3,"description":"Target [x, y, z] for near_position"},
                        "distance":{"type":"number","minimum":0.1,"maximum":64,"description":"Max distance in blocks for near_position (default 2.0)"},
                        "timeout_ms":{"type":"integer","minimum":50,"maximum":60000,"description":"Maximum wait duration in milliseconds (default 5000)"},
                        "poll_interval_ms":{"type":"integer","minimum":50,"maximum":2000,"description":"Polling interval in milliseconds (default 100)"}
                    }),
                    json!(["condition"]),
                ),
                "get_action_history" => (
                    json!({
                        "limit":{"type":"integer","minimum":1,"maximum":256,"description":"Maximum history entries to return (default 32, 1..256)"}
                    }),
                    json!([]),
                ),
                "start_task" => (
                    json!({
                        "task":{"type":"string","enum":["navigate"],"description":"Long-running action to start"},
                        "target":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Navigation target [x,y,z]"}
                    }),
                    json!(["task","target"]),
                ),
                "get_task_status" | "cancel_task" => (
                    json!({"task_id":{"type":"string","minLength":1,"description":"ID returned by start_task"}}),
                    json!(["task_id"]),
                ),
                "list_recipes" => (
                    json!({
                        "limit":{"type":"integer","minimum":1,"maximum":512,"description":"Maximum recipes to return (default 100, 1..512)"}
                    }),
                    json!([]),
                ),
                "search_recipes" => (
                    json!({
                        "query":{"type":"string","minLength":1,"description":"Case-insensitive item name substring to match in recipes"},
                        "limit":{"type":"integer","minimum":1,"maximum":256,"description":"Maximum recipes to return (default 50, 1..256)"}
                    }),
                    json!(["query"]),
                ),
                "respawn" => (json!({}), json!([])),
                "submit_form" => (
                    json!({
                        "form_id":{"type":"integer","minimum":0,"description":"Server modal form ID"},
                        "response_json":{"type":"string","description":"JSON-encoded form response"}
                    }),
                    json!(["form_id","response_json"]),
                ),
                "cancel_form" => (
                    json!({
                        "form_id":{"type":"integer","minimum":0,"description":"Server modal form ID"}
                    }),
                    json!(["form_id"]),
                ),
                "get_creative_items" => (
                    json!({
                        "category":{"type":"string","description":"Optional creative category filter"},
                        "query":{"type":"string","description":"Optional substring query"},
                        "limit":{"type":"integer","minimum":1,"maximum":1024,"description":"Max items to return (default 200)"}
                    }),
                    json!([]),
                ),
                "take_creative_item" => (
                    json!({
                        "creative_net_id":{"type":"integer","minimum":1,"description":"Creative item network ID (optional if `item` is given)"},
                        "item":{"type":"string","description":"Item or block name to look up in CreativeContent (e.g. 'diamond_sword', 'oak_planks')"},
                        "destination_slot":{"type":"integer","minimum":0,"maximum":35,"description":"Inventory slot 0..35 (optional; auto-picks empty/selected slot)"},
                        "count":{"type":"integer","minimum":1,"maximum":64,"description":"Stack count (default 64 for stackables, 1 for tools/armor)"}
                    }),
                    json!([]),
                ),
                "pick_block" => (
                    json!({
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Target block [x,y,z]"},
                        "with_data":{"type":"boolean","description":"Include block entity NBT data"}
                    }),
                    json!(["position"]),
                ),
                "get_available_commands" => (
                    json!({
                        "filter":{"type":"string","description":"Optional command prefix/substring filter"}
                    }),
                    json!([]),
                ),
                "get_server_commands" => (
                    json!({
                        "filter":{"type":"string","description":"Optional command name/description/alias substring filter"},
                        "limit":{"type":"integer","minimum":1,"maximum":2000,"description":"Maximum commands to return (default 200)"}
                    }),
                    json!([]),
                ),
                "get_actor_identifiers" => (
                    json!({
                        "filter":{"type":"string","description":"Optional entity identifier substring filter"},
                        "limit":{"type":"integer","minimum":1,"maximum":2000,"description":"Maximum identifiers to return (default 200)"}
                    }),
                    json!([]),
                ),
                "request_chunk_radius" => (
                    json!({
                        "radius":{"type":"integer","minimum":1,"maximum":96,"description":"Requested chunk view radius"}
                    }),
                    json!(["radius"]),
                ),
                "send_block_actor_data" => (
                    json!({
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Target block [x,y,z]"},
                        "nbt":{"type":"object","description":"JSON object encoded as BlockActorData NBT compound"}
                    }),
                    json!(["position","nbt"]),
                ),
                "send_network_latency" => (
                    json!({
                        "timestamp":{"type":"integer","minimum":0,"description":"Optional timestamp value (defaults to current unix epoch ms)"}
                    }),
                    json!([]),
                ),
                _ => (json!({}), json!([])),
            };
            json!({
                "name": name,
                "description": description,
                "inputSchema": {
                    "type": "object",
                    "properties": props,
                    "required": required,
                    "additionalProperties": false
                },
                "annotations": {
                    "readOnlyHint": is_read_only_tool(name)
                }
            })
        })
        .collect();
    json!({"tools":tools})
    })
}

const MCP_TOOL_NAMES: &[&str] = &[
    "api_ping",
    "api_controller",
    "api_command_help",
    "api_disconnect",
    "manage_custom_prompts",
];

/// Operations deprecated and removed from MCP `api_controller` because they are
/// unsuitable for AI agents (e.g. 20 Hz manual driving, huge raw terrain dumps,
/// low-level protocol/debug ops, or fragile view-relative clicks).
/// Returns an actionable migration hint pointing the AI to the recommended ops.
fn deprecated_mcp_op_guidance(op: &str) -> Option<&'static str> {
    match op {
        "drive" | "drive_local" | "drive_swim" | "drive_climb"
        | "drive_vehicle" | "steer_glide" | "set_input" | "look_delta" | "sprint"
        | "sneak" | "jump" | "set_auto_jump" | "set_camera_mode" | "walk_x"
        | "avoid_obstacle" => Some(
            "use `navigate_3d`, `drive_flight`, `set_locomotion`, `follow_entity`, `walk`, `look_at`, `look_at_actor`, or `stop` (camera auto-aims automatically)",
        ),
        "status" | "terrain" => Some(
            "use `observation`, `get_player_status`, `get_world_snapshot`, or `get_nearby_blocks` for compact AI-friendly state",
        ),
        "block_state" | "entity_hitbox" | "level_block" | "load_packs" | "get_packs"
        | "request_sub_chunk" | "get_chunks" | "get_chunk_publisher"
        | "request_chunk_radius" | "get_packet_violations" | "get_resource_packs"
        | "send_network_latency" | "send_block_actor_data" | "get_transfer" => Some(
            "low-level protocol/debug op; use `get_world_snapshot`, `get_nearby_blocks`, `get_block`, or `get_world_state` instead",
        ),
        "get_camera_state" | "get_input_state" | "get_movement_state"
        | "get_view_state" | "get_debug_state" | "subscribe_events"
        | "get_action_result" | "get_action_history" | "get_available_commands"
        | "api_info" => Some(
            "use `observation`, `get_player_status`, `get_action_status`, or `api_command_help` instead",
        ),
        "attack_at_view" | "interact_at_view" | "interact_block_at_view"
        | "break_block_at_view" | "place_block_at_view" | "get_target_at_view"
        | "get_block_at_view" | "pick_block" | "jump_place_block" | "repeat_interact" => Some(
            "view-relative/manual op; use coordinate or entity-ID ops (`attack`, `attack_nearest`, `interact_actor`, `mine`, `place_block`, `open_container`, `get_nearby_blocks`, `get_nearby_entities`) which auto-aim automatically",
        ),
        "move_inventory" | "transfer_inventory" | "swap_inventory_slots" | "give_item"
        | "get_player_inventory" | "player_info" => Some(
            "use `move_item`, `equip_item`, `equip_best_weapon`, `equip_armor`, `drop_item`, `get_inventory`, `get_player_list`, or `get_entity_state` instead",
        ),
        "get_player_state" | "get_player_status" | "get_player_position"
        | "get_player_rotation" | "get_player_vitals" | "get_hotbar"
        | "get_inventory_summary" | "get_effects" | "get_entity_attributes"
        | "get_navigation_status" | "get_combat_state" => Some(
            "consolidated duplicate query; use `observation`, `get_inventory`, `get_entity_state`, `get_action_status`, or `get_world_snapshot` instead",
        ),
        "scan_blocks" | "scan_area" => Some(
            "consolidated duplicate block scan; use `get_nearby_blocks` for block lists or `scan_layer` for compact 2D building grids",
        ),
        "get_world_info" | "get_world_time" | "get_time" | "get_weather" | "get_dimension" => Some(
            "consolidated duplicate world query; use `get_world_state` (or `get_world_snapshot`) instead",
        ),
        "cancel_all_actions" => Some(
            "consolidated duplicate stop op; use `stop` or `cancel_action` instead",
        ),
        "navigate" | "plan_path" | "plan_path_3d" | "look" => Some(
            "consolidated movement/aim op; use `navigate_3d`, `walk`, `look_at`, or `look_at_actor` instead",
        ),
        "player_list" | "get_container_contents" | "list_recipes" | "get_item_info" => Some(
            "consolidated alias; use `get_player_list`, `get_container`, `search_recipes`, or `get_inventory` instead",
        ),
        "get_actor_identifiers" | "get_server_commands" | "clear_account" | "reconnect"
        | "resync_inventory" | "check_dragon_defeated" | "find_end_crystals"
        | "track_ender_dragon" => Some(
            "specialized/low-frequency op removed from MCP surface to reduce tool choice overhead; use `connect`, `disconnect`, `get_nearby_entities`, or `track_entity` instead",
        ),
        _ => None,
    }
}

fn is_mcp_ai_op(op: &str) -> bool {
    op != "execute_sequence" && deprecated_mcp_op_guidance(op).is_none()
}

fn allowed_controller_ops() -> &'static HashSet<&'static str> {
    static ALLOWED: OnceLock<HashSet<&'static str>> = OnceLock::new();
    ALLOWED.get_or_init(|| mcbe_rs_types::command::OPERATIONS.iter().copied().collect())
}

fn ai_allowed_controller_ops() -> &'static HashSet<&'static str> {
    static ALLOWED: OnceLock<HashSet<&'static str>> = OnceLock::new();
    ALLOWED.get_or_init(|| {
        mcbe_rs_types::command::OPERATIONS
            .iter()
            .copied()
            .filter(|op| is_mcp_ai_op(op))
            .collect()
    })
}

fn tool_list() -> Value {
    static LIST: OnceLock<Value> = OnceLock::new();
    LIST.get_or_init(|| {
        let operations = mcbe_rs_types::command::OPERATIONS
            .iter()
            .copied()
            .filter(|op| is_mcp_ai_op(op))
            .map(|op| json!(op))
            .collect::<Vec<_>>();
        json!({
            "tools": [
                {
                    "name":"api_ping",
                    "description":"Check whether the mcbe-rs Controller API is responsive; does not require a Bedrock login.",
                    "inputSchema":{"type":"object","properties":{},"additionalProperties":false},
                    "annotations":{"readOnlyHint":true,"destructiveHint":false,"idempotentHint":true}
                },
                {
                    "name":"api_controller",
                    "description":"Queue and execute 1..=64 AI-friendly Controller API commands in order. Batch multiple steps in one call and set compact=true for faster responses and lower token usage. Use place_block_at for direct coordinate building, scan_layer for compact 2D building checks, and mine with wait=true for one-shot mining. Camera automatically aims at targets. Use api_command_help to inspect supported AI ops.",
                    "inputSchema":{
                        "type":"object",
                        "properties":{
                            "commands":{"type":"array","minItems":1,"maxItems":64,"items":{"type":"object","properties":{"op":{"type":"string","enum":operations}},"required":["op"],"additionalProperties":true},"description":"Ordered AI-friendly Controller API command objects. Use api_command_help to inspect operations and their arguments."},
                            "stop_on_error":{"type":"boolean","default":true,"description":"Stop at the first failed command; false continues with the remaining queue."},
                            "step_delay_ms":{"type":"integer","minimum":0,"maximum":5000,"default":0,"description":"Optional delay between commands."},
                            "timeout_ms":{"type":"integer","minimum":100,"maximum":120000,"default":60000,"description":"Overall queue execution budget."},
                            "compact":{"type":"boolean","default":false,"description":"Omit auto-inserted aim step results and redundant step metadata to minimize response tokens and speed up AI loops."}
                        },
                        "required":["commands"],
                        "additionalProperties":false
                    },
                    "annotations":{"readOnlyHint":false,"destructiveHint":true}
                },
                {
                    "name":"api_command_help",
                    "description":"List AI-friendly queueable Controller API commands and their argument schemas (deprecated/duplicate ops are excluded). Optionally filter by operation name or description.",
                    "inputSchema":{"type":"object","properties":{"query":{"type":"string","description":"Optional case-insensitive substring filter"}},"additionalProperties":false},
                    "annotations":{"readOnlyHint":true,"destructiveHint":false,"idempotentHint":true}
                },
                {
                    "name":"api_disconnect",
                    "description":"Disconnect the active Bedrock session owned by this Controller.",
                    "inputSchema":{"type":"object","properties":{},"additionalProperties":false},
                    "annotations":{"readOnlyHint":false,"destructiveHint":true}
                },
                {
                    "name":"manage_custom_prompts",
                    "description":"List, create/update (upsert), or delete custom MCP prompt commands (/mcbe-rs-api:<name>). Saved to MCBE_MCP_PROMPTS_FILE or ~/.config/mcbe-rs/mcp-prompts.json and immediately reflected in prompts/list and prompts/get.",
                    "inputSchema":{
                        "type":"object",
                        "properties":{
                            "action":{"type":"string","enum":["list","upsert","delete"],"description":"Operation to perform on custom prompts"},
                            "name":{"type":"string","description":"Prompt command name (1..=64 chars: ASCII alphanumeric, '_', or '-'). Required for upsert and delete."},
                            "description":{"type":"string","description":"Short description shown in /mcbe-rs-api:<name> command list (for upsert)."},
                            "prompt":{"type":"string","description":"Instruction text for the prompt. Supports {{arg_name}} placeholders (for upsert)."},
                            "arguments":{
                                "type":"array",
                                "description":"Optional prompt arguments for {{arg_name}} substitution (for upsert).",
                                "items":{
                                    "type":"object",
                                    "properties":{
                                        "name":{"type":"string"},
                                        "description":{"type":"string"},
                                        "required":{"type":"boolean"},
                                        "default":{"type":"string"}
                                    },
                                    "required":["name"],
                                    "additionalProperties":false
                                }
                            }
                        },
                        "required":["action"],
                        "additionalProperties":false
                    },
                    "annotations":{"readOnlyHint":false,"destructiveHint":false}
                }
            ]
        })
    })
    .clone()
}

fn controller_command_help(query: Option<&str>) -> Value {
    let catalog = controller_command_schemas();
    let Some(entries) = catalog["tools"].as_array() else {
        return json!({"count":0,"commands":[]});
    };
    let allowed = ai_allowed_controller_ops();
    let query = query.map(str::to_ascii_lowercase);
    let mut seen = HashSet::new();
    let commands = entries.iter().filter_map(|entry| {
        let op = entry["name"].as_str()?;
        if !allowed.contains(op) || !seen.insert(op.to_owned()) {
            return None;
        }
        let description = entry["description"].as_str().unwrap_or("");
        if query.as_ref().is_some_and(|q| !op.to_ascii_lowercase().contains(q) && !description.to_ascii_lowercase().contains(q)) {
            return None;
        }
        Some(json!({
            "op":op,
            "queueable":true,
            "description":description,
            "input_schema":entry["inputSchema"]
        }))
    }).collect::<Vec<_>>();
    json!({"count":commands.len(),"commands":commands})
}

fn resource_list() -> Value {
    json!({
        "resources": [
            {
                "uri": "mcbe://api-info",
                "name": "mcbe-rs API Info",
                "description": "Bedrock protocol version, endpoints, and supported operations",
                "mimeType": "application/json"
            },
            {
                "uri": "mcbe://observation",
                "name": "Player Observation",
                "description": "Live position, vitals, inventory, and tracked actors",
                "mimeType": "application/json"
            },
            {
                "uri": "mcbe://terrain",
                "name": "Local Terrain",
                "description": "Decoded block grid around the player",
                "mimeType": "application/json"
            },
            {
                "uri": "mcbe://events",
                "name": "Queued Events",
                "description": "Recent WebSocket session events received by the MCP bridge",
                "mimeType": "application/json"
            }
        ]
    })
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct CustomPromptArgument {
    name: String,
    #[serde(default)]
    description: String,
    #[serde(default)]
    required: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    default: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct CustomPrompt {
    name: String,
    #[serde(default)]
    description: String,
    #[serde(alias = "text", alias = "template")]
    prompt: String,
    #[serde(default)]
    arguments: Vec<CustomPromptArgument>,
}

#[derive(Debug, Serialize, Deserialize)]
struct CustomPromptFile {
    prompts: Vec<CustomPrompt>,
}

fn is_valid_prompt_name(name: &str) -> bool {
    !name.is_empty()
        && name.len() <= 64
        && name
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
}

fn custom_prompts_file_path() -> PathBuf {
    if let Ok(raw) = std::env::var(MCP_PROMPTS_FILE_ENV) {
        let trimmed = raw.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed);
        }
    }
    #[cfg(windows)]
    if let Ok(appdata) = std::env::var("APPDATA")
        && !appdata.trim().is_empty()
    {
        return PathBuf::from(appdata).join("mcbe-rs").join("mcp-prompts.json");
    }
    if let Ok(xdg) = std::env::var("XDG_CONFIG_HOME")
        && !xdg.trim().is_empty()
    {
        return PathBuf::from(xdg).join("mcbe-rs").join("mcp-prompts.json");
    }
    if let Ok(home) = std::env::var("HOME")
        && !home.trim().is_empty()
    {
        return PathBuf::from(home)
            .join(".config")
            .join("mcbe-rs")
            .join("mcp-prompts.json");
    }
    PathBuf::from("mcp-prompts.json")
}

fn parse_custom_prompts_json(raw: &str) -> Vec<CustomPrompt> {
    let parsed: Vec<CustomPrompt> = if let Ok(file) = serde_json::from_str::<CustomPromptFile>(raw)
    {
        file.prompts
    } else if let Ok(list) = serde_json::from_str::<Vec<CustomPrompt>>(raw) {
        list
    } else {
        return Vec::new();
    };
    parsed
        .into_iter()
        .filter(|p| is_valid_prompt_name(&p.name) && !p.prompt.trim().is_empty())
        .collect()
}

fn read_custom_prompts_from_path(path: &Path) -> Vec<CustomPrompt> {
    let Ok(raw) = std::fs::read_to_string(path) else {
        return Vec::new();
    };
    parse_custom_prompts_json(&raw)
}

fn load_custom_prompts() -> Vec<CustomPrompt> {
    let primary = custom_prompts_file_path();
    let mut merged: Vec<CustomPrompt> = read_custom_prompts_from_path(&primary);
    // Also merge ./mcp-prompts.json when running from a project directory (unless it's the same path).
    if std::env::var_os(MCP_PROMPTS_FILE_ENV).is_none() {
        let local = PathBuf::from("mcp-prompts.json");
        if local != primary && local.exists() {
            for prompt in read_custom_prompts_from_path(&local) {
                if let Some(existing) = merged.iter_mut().find(|p| p.name == prompt.name) {
                    *existing = prompt;
                } else {
                    merged.push(prompt);
                }
            }
        }
    }
    merged
}

fn save_custom_prompts_to_path(path: &Path, prompts: &[CustomPrompt]) -> std::io::Result<()> {
    if let Some(parent) = path.parent()
        && !parent.as_os_str().is_empty()
    {
        std::fs::create_dir_all(parent)?;
    }
    let payload = CustomPromptFile {
        prompts: prompts.to_vec(),
    };
    let json = serde_json::to_string_pretty(&payload)
        .map_err(|e| std::io::Error::new(std::io::ErrorKind::InvalidData, e))?;
    std::fs::write(path, json)
}

fn render_custom_prompt_template(prompt: &CustomPrompt, args: &Value) -> String {
    let mut rendered = prompt.prompt.clone();
    for arg in &prompt.arguments {
        let placeholder = format!("{{{{{}}}}}", arg.name);
        let value = args
            .get(&arg.name)
            .and_then(|v| v.as_str())
            .filter(|s| !s.is_empty())
            .or(arg.default.as_deref())
            .unwrap_or("");
        rendered = rendered.replace(&placeholder, value);
    }
    if let Some(map) = args.as_object() {
        for (key, val) in map {
            if let Some(s) = val.as_str() {
                rendered = rendered.replace(&format!("{{{{{key}}}}}"), s);
            }
        }
    }
    rendered
}

fn builtin_prompts() -> Vec<Value> {
    vec![
        json!({
            "name": "pvp_combat",
            "description": "Bedrock PvP combat decision loop using inventory, equipment, tracking, effects, and healing tools.",
            "arguments": [
                {
                    "name": "target",
                    "description": "Optional opponent player name or runtime_id to focus",
                    "required": false
                }
            ]
        }),
        json!({
            "name": "ender_dragon_fight",
            "description": "End dimension Ender Dragon fight loop: crystal destruction, dragon tracking, slow-falling/healing, and defeat detection.",
            "arguments": []
        }),
        json!({
            "name": "survival_preparation",
            "description": "Prepare gear, food, and crafted supplies with verified inventory synchronization.",
            "arguments": []
        }),
        json!({
            "name": "custom_instruction",
            "description": "Execute any custom user instruction in Bedrock using mcbe-rs MCP tools (use manage_custom_prompts to save reusable /mcbe-rs-api:<name> commands).",
            "arguments": [
                {
                    "name": "instruction",
                    "description": "Custom instruction or task for the bot to execute",
                    "required": true
                },
                {
                    "name": "context",
                    "description": "Optional extra constraints or target coordinates/items",
                    "required": false
                }
            ]
        }),
    ]
}

fn prompt_list() -> Value {
    let mut prompts = builtin_prompts();
    for custom in load_custom_prompts() {
        let entry = json!({
            "name": custom.name,
            "description": if custom.description.is_empty() {
                "Custom mcbe-rs instruction"
            } else {
                custom.description.as_str()
            },
            "arguments": custom.arguments.iter().map(|arg| json!({
                "name": arg.name,
                "description": arg.description,
                "required": arg.required
            })).collect::<Vec<_>>()
        });
        if let Some(existing) = prompts
            .iter_mut()
            .find(|p| p["name"].as_str() == Some(custom.name.as_str()))
        {
            *existing = entry;
        } else {
            prompts.push(entry);
        }
    }
    json!({ "prompts": prompts })
}

fn prompt_get(name: &str, args: &Value) -> Option<Value> {
    if let Some(custom) = load_custom_prompts().into_iter().find(|p| p.name == name) {
        let description = if custom.description.is_empty() {
            "Custom mcbe-rs instruction".to_string()
        } else {
            custom.description.clone()
        };
        let text = render_custom_prompt_template(&custom, args);
        return Some(json!({
            "description": description,
            "messages": [
                {
                    "role": "user",
                    "content": {
                        "type": "text",
                        "text": text
                    }
                }
            ]
        }));
    }
    let target = args
        .get("target")
        .and_then(|v| v.as_str())
        .filter(|s| !s.is_empty())
        .unwrap_or("nearest player");
    let (description, text) = match name {
        "pvp_combat" => (
            "Bedrock PvP combat decision loop",
            format!(
                "Engage in Bedrock PvP (focus: {target}) using mcbe-rs MCP tools:\n\
                 1. Verify gear: call `get_inventory` and `get_entity_equipment`. Use `equip_item` to equip best armor (`head`/`torso`/`legs`/`feet`), shield or totem (`offhand`), and primary weapon (`main_hand`).\n\
                 2. Scout threats: call `get_nearby_entities` (category='player'), inspect opponent armor/weapon via `get_entity_equipment`, and monitor `get_effects`.\n\
                 3. Track target: call `track_entity` on opponent `runtime_id` with `aim=true` so `status`/`observation` continuously reports `tracked_entity` distance, aim angles, and HP.\n\
                 4. Sustain & fight: watch vitals via `status` or `wait_for_event` (`vitals_changed`). Call `consume_item` (`golden_apple` or cooked food) when health or hunger drops, strafe/sprint via `drive`, and strike within ~3 blocks using `attack`."
            ),
        ),
        "ender_dragon_fight" => (
            "End dimension Ender Dragon boss strategy",
            "Defeat the Ender Dragon in Bedrock Edition using mcbe-rs MCP tools:\n\
             1. Confirm environment: call `get_dimension` (verify `the_end`) and `get_world_state`. Ensure gear via `get_inventory` + `equip_item` (bow, arrows, sword, slow-falling potion, food, blocks).\n\
             2. Destroy crystals first: call `find_end_crystals`. For each crystal, move to line-of-sight or pillar safely (`place_block`/`drive`), aim with `look_at` (ballistic arc if shooting bow), and shoot (`use_item` -> `release_item`) or break (`attack`).\n\
             3. Track the dragon: call `track_ender_dragon` with `aim=true` (`projectile_speed=3.0, projectile_gravity=0.05` when shooting, or melee lead when perched at fountain). Avoid `area_effect_cloud` / `dragon_fireball` hazards shown in `get_nearby_entities`.\n\
             4. Manage HP/hunger: monitor `vitals` and `get_effects`; call `consume_item` before dropping critically low.\n\
             5. Confirm victory: call `check_dragon_defeated` until `defeated == true`, then collect XP/loot with `pickup_items`."
                .to_string(),
        ),
        "survival_preparation" => (
            "Inventory sync, crafting, equipping, and sustenance workflow",
            "Prepare for combat or exploration using mcbe-rs MCP tools:\n\
             1. Synchronize state: call `resync_inventory` with `wait=true` if inventory looks stale, then read `get_inventory`.\n\
             2. Gather & craft: collect nearby drops with `pickup_items`, discard junk with `drop_item`, inspect recipes with `craft` (`filter`), and craft missing tools/weapons/armor/food.\n\
             3. Equip & sustain: use `equip_item` for weapon, shield/totem, and armor, and use `consume_item` whenever hunger < 18 or before entering combat."
                .to_string(),
        ),
        "custom_instruction" => {
            let instruction = args
                .get("instruction")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .unwrap_or("Inspect the current surroundings and await further instructions.");
            let extra = args
                .get("context")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty());
            let mut body = format!(
                "Execute the following custom instruction in Minecraft Bedrock Edition using mcbe-rs MCP tools (`api_controller` and `api_command_help`):\n\
                 Instruction: {instruction}\n"
            );
            if let Some(ctx) = extra {
                body.push_str(&format!("Context: {ctx}\n"));
            }
            body.push_str(
                "Guidelines:\n\
                 1. Check live state first (`observation`, `get_inventory`, `get_nearby_blocks`, `get_nearby_entities`).\n\
                 2. Queue AI-friendly operations via `api_controller` (camera auto-aims automatically for movement, mining, placement, combat, and containers).\n\
                 3. Verify completion and report concise progress.",
            );
            ("Custom mcbe-rs instruction", body)
        }
        _ => return None,
    };
    Some(json!({
        "description": description,
        "messages": [
            {
                "role": "user",
                "content": {
                    "type": "text",
                    "text": text
                }
            }
        ]
    }))
}

fn handle_manage_custom_prompts(args: &serde_json::Map<String, Value>) -> Result<Value, String> {
    let action = args
        .get("action")
        .and_then(|v| v.as_str())
        .ok_or_else(|| "action must be one of: list, upsert, delete".to_string())?;
    let path = custom_prompts_file_path();
    match action {
        "list" => {
            let custom = load_custom_prompts();
            let builtin_names: Vec<String> = builtin_prompts()
                .into_iter()
                .filter_map(|p| p["name"].as_str().map(ToOwned::to_owned))
                .collect();
            Ok(json!({
                "path": path.display().to_string(),
                "builtin_prompts": builtin_names,
                "custom_prompts": custom,
                "total_prompts": prompt_list()["prompts"].as_array().map_or(0, Vec::len)
            }))
        }
        "upsert" => {
            let name = args
                .get("name")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| is_valid_prompt_name(s))
                .ok_or_else(|| {
                    "name must be 1..=64 ASCII alphanumeric, '_' or '-' characters".to_string()
                })?;
            let prompt_text = args
                .get("prompt")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| "prompt must be a non-empty string".to_string())?;
            let description = args
                .get("description")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .unwrap_or("")
                .to_string();
            let arguments: Vec<CustomPromptArgument> = match args.get("arguments") {
                None | Some(Value::Null) => Vec::new(),
                Some(val) => serde_json::from_value(val.clone())
                    .map_err(|e| format!("invalid arguments: {e}"))?,
            };
            for arg in &arguments {
                if !is_valid_prompt_name(&arg.name) {
                    return Err(format!("invalid argument name '{}'", arg.name));
                }
            }
            let entry = CustomPrompt {
                name: name.to_string(),
                description,
                prompt: prompt_text.to_string(),
                arguments,
            };
            let mut stored = read_custom_prompts_from_path(&path);
            let replaced = if let Some(existing) = stored.iter_mut().find(|p| p.name == name) {
                *existing = entry.clone();
                true
            } else {
                stored.push(entry.clone());
                false
            };
            save_custom_prompts_to_path(&path, &stored)
                .map_err(|e| format!("failed to save custom prompts to {}: {e}", path.display()))?;
            Ok(json!({
                "saved": true,
                "replaced": replaced,
                "command": format!("/mcbe-rs-api:{name}"),
                "path": path.display().to_string(),
                "prompt": entry
            }))
        }
        "delete" => {
            let name = args
                .get("name")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| is_valid_prompt_name(s))
                .ok_or_else(|| {
                    "name must be 1..=64 ASCII alphanumeric, '_' or '-' characters".to_string()
                })?;
            let mut stored = read_custom_prompts_from_path(&path);
            let before = stored.len();
            stored.retain(|p| p.name != name);
            let deleted = stored.len() != before;
            if deleted {
                save_custom_prompts_to_path(&path, &stored).map_err(|e| {
                    format!("failed to save custom prompts to {}: {e}", path.display())
                })?;
            }
            Ok(json!({
                "deleted": deleted,
                "name": name,
                "path": path.display().to_string()
            }))
        }
        _ => Err("action must be one of: list, upsert, delete".to_string()),
    }
}

fn error(id: &Value, code: i32, message: &str) -> Value {
    json!({"jsonrpc":"2.0","id":id,"error":{"code":code,"message":message}})
}

struct QueuedEvent {
    seq: u64,
    event: Value,
}

#[derive(Default)]
struct EventBuffer {
    next_seq: u64,
    dropped: u64,
    items: VecDeque<QueuedEvent>,
}

impl EventBuffer {
    fn push(&mut self, event: Value) -> u64 {
        self.next_seq += 1;
        let seq = self.next_seq;
        if self.items.len() >= MAX_QUEUED_EVENTS {
            self.items.pop_front();
            self.dropped += 1;
        }
        self.items.push_back(QueuedEvent { seq, event });
        seq
    }

    fn snapshot(&mut self, since_seq: u64, limit: usize, types: &[String], clear: bool) -> Value {
        let mut matched = Vec::new();
        for item in &self.items {
            if item.seq <= since_seq {
                continue;
            }
            if !types.is_empty() {
                let ev_type = item.event.get("type").and_then(Value::as_str).unwrap_or("");
                if !types.iter().any(|t| t == ev_type) {
                    continue;
                }
            }
            matched.push(json!({ "seq": item.seq, "event": item.event }));
            if matched.len() >= limit {
                break;
            }
        }
        if clear {
            self.items.clear();
        }
        json!({
            "latest_seq": self.next_seq,
            "dropped": self.dropped,
            "events": matched,
        })
    }
}

struct WsConnection {
    tx: tokio::sync::mpsc::Sender<String>,
    pending: Mutex<HashMap<u64, oneshot::Sender<(bool, Value)>>>,
    next_id: Mutex<u64>,
}

struct SharedState {
    ws_slot: Mutex<Option<Arc<WsConnection>>>,
    events: Mutex<EventBuffer>,
    event_notify: Notify,
    metrics: McpMetrics,
    tasks: TaskManager,
}

impl SharedState {
    fn new() -> Arc<Self> {
        Arc::new(Self {
            ws_slot: Mutex::new(None),
            events: Mutex::new(EventBuffer::default()),
            event_notify: Notify::new(),
            metrics: McpMetrics::default(),
            tasks: TaskManager::default(),
        })
    }
}

#[derive(Clone)]
enum TaskBackend {
    Direct(Controller),
    Bridge {
        client: reqwest::Client,
        endpoint: String,
        token: String,
        shared: Arc<SharedState>,
    },
}

impl TaskBackend {
    async fn call(&self, command: Command) -> (bool, Value) {
        match self {
            Self::Direct(controller) => match controller.call(command).await {
                Ok(value) => (false, value),
                Err(error) => {
                    let code = match error.downcast_ref::<Failure>() {
                        Some(Failure::Input) => "invalid_input",
                        Some(Failure::NotFound) => "not_found",
                        Some(Failure::Unavailable) => "unavailable",
                        Some(Failure::Login) => "login_failed",
                        None => "session_error",
                    };
                    (true, json!({"code":code,"error":error.to_string()}))
                }
            },
            Self::Bridge { client, endpoint, token, shared } => {
                match serde_json::to_value(command) {
                    Ok(value) => bridge_call_api_command(client, endpoint, token, shared, value).await,
                    Err(error) => (true, json!({"error":format!("{error}")})),
                }
            }
        }
    }

    async fn call_timeout(&self, command: Command, timeout: Duration) -> (bool, Value) {
        match tokio::time::timeout(timeout, self.call(command)).await {
            Ok(result) => result,
            Err(_) => (true, json!({"code":"task_command_timeout","error":"task command timed out"})),
        }
    }
}

async fn run_ws_loop(ws_url: String, token: String, shared: Arc<SharedState>) {
    loop {
        let Ok(mut req) = ws_url.as_str().into_client_request() else {
            tokio::time::sleep(Duration::from_millis(500)).await;
            continue;
        };
        if let Ok(auth) = WsHeaderValue::from_str(&format!("Bearer {token}")) {
            req.headers_mut().insert(AUTHORIZATION, auth);
        }
        if let Ok(proto) = WsHeaderValue::from_str("mcbe-rs-v1") {
            req.headers_mut().insert("Sec-WebSocket-Protocol", proto);
        }
        let Ok((stream, _)) = tokio_tungstenite::connect_async(req).await else {
            tokio::time::sleep(Duration::from_millis(300)).await;
            continue;
        };
        let (mut write, mut read) = stream.split();
        let (tx, mut rx) = tokio::sync::mpsc::channel::<String>(64);
        let conn = Arc::new(WsConnection {
            tx,
            pending: Mutex::new(HashMap::new()),
            next_id: Mutex::new(1),
        });
        *shared.ws_slot.lock().await = Some(conn.clone());

        let writer = tokio::spawn(async move {
            while let Some(text) = rx.recv().await {
                if write.send(WsMessage::Text(text.into())).await.is_err() {
                    break;
                }
            }
        });

        while let Some(Ok(frame)) = read.next().await {
            if let WsMessage::Text(text) = frame {
                let Ok(msg) = serde_json::from_str::<Value>(&text) else { continue };
                if let Some(ev) = msg.get("event").cloned() {
                    let mut guard = shared.events.lock().await;
                    guard.push(ev);
                    drop(guard);
                    shared.event_notify.notify_waiters();
                    continue;
                }
                if let Some(id) = msg.get("id").and_then(Value::as_u64)
                    && let Some(waiter) = conn.pending.lock().await.remove(&id)
                {
                    if let Some(result) = msg.get("result") {
                        let _ = waiter.send((false, result.clone()));
                    } else {
                        let _ = waiter.send((true, msg));
                    }
                }
            }
        }

        *shared.ws_slot.lock().await = None;
        writer.abort();
        let mut pending = conn.pending.lock().await;
        for (_, tx_waiter) in pending.drain() {
            let _ = tx_waiter.send((true, json!({"error":"WebSocket connection closed"})));
        }
        tokio::time::sleep(Duration::from_millis(250)).await;
    }
}

#[derive(Default, Clone)]
struct McpMetrics {
    tools: Arc<StdMutex<HashMap<String, ToolMetric>>>,
}

#[derive(Default)]
struct ToolMetric {
    requests: u64,
    errors: u64,
    max_ns: u64,
    samples_ns: VecDeque<u64>,
}

impl McpMetrics {
    fn record(&self, tool: &str, elapsed: Duration, failed: bool) {
        let mut tools = self.tools.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        let metric = tools.entry(tool.to_owned()).or_default();
        metric.requests = metric.requests.saturating_add(1);
        metric.errors = metric.errors.saturating_add(u64::from(failed));
        let elapsed_ns = u64::try_from(elapsed.as_nanos()).unwrap_or(u64::MAX);
        metric.max_ns = metric.max_ns.max(elapsed_ns);
        if metric.samples_ns.len() == MAX_METRIC_SAMPLES_PER_TOOL {
            metric.samples_ns.pop_front();
        }
        metric.samples_ns.push_back(elapsed_ns);
    }

    fn snapshot(&self) -> Value {
        let tools = self.tools.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        let mut names: Vec<_> = tools.keys().collect();
        names.sort_unstable();
        let metrics = names.into_iter().filter_map(|name| {
            let metric = tools.get(name)?;
            let mut samples: Vec<_> = metric.samples_ns.iter().copied().collect();
            samples.sort_unstable();
            let percentile = |p: usize| -> u64 {
                samples.get(samples.len().saturating_mul(p).div_ceil(100).saturating_sub(1)).copied().unwrap_or(0)
            };
            Some(json!({
                "tool": name,
                "requests": metric.requests,
                "errors": metric.errors,
                "error_rate": if metric.requests == 0 { 0.0 } else { metric.errors as f64 / metric.requests as f64 },
                "sample_count": samples.len(),
                "sample_window": MAX_METRIC_SAMPLES_PER_TOOL,
                "p50_ns": percentile(50),
                "p95_ns": percentile(95),
                "p99_ns": percentile(99),
                "max_ns": metric.max_ns
            }))
        }).collect::<Vec<_>>();
        json!({"scope":"MCP handler and Core/API dispatch wall time", "tools":metrics})
    }
}

fn mcp_trace_enabled() -> bool {
    static ENABLED: OnceLock<bool> = OnceLock::new();
    *ENABLED.get_or_init(|| std::env::var(MCP_TRACE_ENV).is_ok_and(|value| value == "1"))
}

const MAX_ACTIVE_TASKS: usize = 8;
const MAX_TASK_HISTORY: usize = 64;
const TASK_RETENTION: Duration = Duration::from_secs(300);

fn navigation_task_summary(value: &Value) -> Value {
    let route = value.get("navigation").unwrap_or(value);
    json!({
        "active": value.get("active").cloned().unwrap_or(Value::Null),
        "feet": value.get("feet").cloned().unwrap_or(Value::Null),
        "walking_blocked": value.get("walking_blocked").cloned().unwrap_or(Value::Null),
        "navigation": {
            "status": route.get("status").cloned().unwrap_or(Value::Null),
            "next_waypoint": route.get("next_waypoint").cloned().unwrap_or(Value::Null),
            "waypoint_count": route.get("path").and_then(Value::as_array).map_or(0, Vec::len)
        }
    })
}

#[derive(Default, Clone)]
struct TaskManager {
    tasks: Arc<StdMutex<HashMap<String, ManagedTask>>>,
}

struct ManagedTask {
    task_type: &'static str,
    status: &'static str,
    phase: String,
    started_at_unix_ms: u128,
    finished_at: Option<Instant>,
    progress: Value,
    result: Option<Value>,
    error: Option<String>,
    cancel: tokio::sync::watch::Sender<bool>,
}

impl TaskManager {
    fn prune(tasks: &mut HashMap<String, ManagedTask>) {
        tasks.retain(|_, task| task.finished_at.is_none_or(|at| at.elapsed() < TASK_RETENTION));
        while tasks.len() >= MAX_TASK_HISTORY {
            let oldest = tasks.iter()
                .filter(|(_, task)| task.finished_at.is_some())
                .min_by_key(|(_, task)| task.started_at_unix_ms)
                .map(|(id, _)| id.clone());
            let Some(oldest) = oldest else { break };
            tasks.remove(&oldest);
        }
    }

    fn start_navigation(&self, backend: TaskBackend, target: [i32; 3]) -> Result<Value, &'static str> {
        let mut tasks = self.tasks.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        Self::prune(&mut tasks);
        if tasks.values().filter(|task| task.finished_at.is_none()).count() >= MAX_ACTIVE_TASKS {
            return Err("task capacity is full");
        }
        if tasks.len() >= MAX_TASK_HISTORY {
            return Err("task history is full; wait for retained tasks to expire");
        }

        let id = Uuid::new_v4().to_string();
        let (cancel, mut cancel_rx) = tokio::sync::watch::channel(false);
        let started_at_unix_ms = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis();
        tasks.insert(id.clone(), ManagedTask {
            task_type: "navigate",
            status: "queued",
            phase: "queued".into(),
            started_at_unix_ms,
            finished_at: None,
            progress: Value::Null,
            result: None,
            error: None,
            cancel,
        });
        drop(tasks);

        let manager = self.clone();
        let task_id = id.clone();
        tokio::spawn(async move {
            manager.update(&task_id, "running", "starting", Value::Null, None, None, false);
            let (failed, result) = backend.call_timeout(Command::Navigate { target: Some(target) }, Duration::from_secs(20)).await;
            if failed {
                manager.update(&task_id, "failed", "start_failed", Value::Null, Some(result.clone()), Some(result.to_string()), true);
                return;
            }
            let initial_progress = navigation_task_summary(&result);
            manager.update(&task_id, "running", "navigating", initial_progress.clone(), Some(initial_progress), None, false);
            let mut consecutive_poll_errors = 0u8;
            loop {
                tokio::select! {
                    changed = cancel_rx.changed() => {
                        if changed.is_err() || !*cancel_rx.borrow() { continue; }
                        let (cancel_failed, cancel_result) = backend.call_timeout(Command::CancelAction { action: Some("navigate".into()) }, Duration::from_secs(8)).await;
                        if cancel_failed {
                            manager.update(&task_id, "failed", "cancel_failed", Value::Null, Some(cancel_result.clone()), Some(cancel_result.to_string()), true);
                        } else if cancel_result["cancelled"].as_array().is_some_and(|items| items.iter().any(|item| item == "navigate")) {
                            manager.update(&task_id, "cancelled", "cancelled", Value::Null, Some(cancel_result), None, true);
                        } else {
                            manager.update(&task_id, "completed", "already_finished", Value::Null, Some(cancel_result), None, true);
                        }
                        return;
                    }
                    _ = tokio::time::sleep(Duration::from_millis(500)) => {}
                }
                let (failed, progress) = backend.call_timeout(Command::GetNavigationStatus, Duration::from_secs(8)).await;
                if failed {
                    consecutive_poll_errors = consecutive_poll_errors.saturating_add(1);
                    if consecutive_poll_errors < 3 {
                        continue;
                    }
                    manager.update(&task_id, "failed", "status_failed", Value::Null, Some(progress.clone()), Some(progress.to_string()), true);
                    return;
                }
                consecutive_poll_errors = 0;
                let summary = navigation_task_summary(&progress);
                if !progress["active"].as_bool().unwrap_or(false) {
                    let navigation_status = progress["navigation"]["status"].as_str().unwrap_or("idle");
                    match navigation_status {
                        "blocked" => manager.update(&task_id, "failed", "blocked", summary.clone(), Some(summary), Some("navigation was blocked by the world state".into()), true),
                        "cancelled" => manager.update(&task_id, "cancelled", "cancelled_externally", summary.clone(), Some(summary), None, true),
                        _ => manager.update(&task_id, "completed", "completed", summary.clone(), Some(summary), None, true),
                    }
                    return;
                }
                manager.update(&task_id, "running", "navigating", summary.clone(), Some(summary), None, false);
            }
        });

        Ok(json!({"task_id": id, "task_type": "navigate", "status": "queued", "cancel_note": "cancellation is confirmed only after the Core reports the navigation action stopped"}))
    }

    fn update(&self, id: &str, status: &'static str, phase: &str, progress: Value, result: Option<Value>, error: Option<String>, finished: bool) {
        let mut tasks = self.tasks.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        if let Some(task) = tasks.get_mut(id) {
            task.status = status;
            task.phase = phase.to_owned();
            task.progress = progress;
            if result.is_some() { task.result = result; }
            task.error = error;
            if finished { task.finished_at = Some(Instant::now()); }
        }
    }

    fn status(&self, id: &str) -> Option<Value> {
        let mut tasks = self.tasks.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        Self::prune(&mut tasks);
        let task = tasks.get(id)?;
        Some(json!({
            "task_id": id,
            "task_type": task.task_type,
            "status": task.status,
            "phase": task.phase,
            "started_at_unix_ms": task.started_at_unix_ms,
            "elapsed_ms": SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis().saturating_sub(task.started_at_unix_ms),
            "progress": task.progress,
            "result": task.result,
            "error": task.error
        }))
    }

    fn cancel(&self, id: &str) -> Result<Value, &'static str> {
        let tasks = self.tasks.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        let task = tasks.get(id).ok_or("task not found or expired")?;
        if task.finished_at.is_some() {
            return Err("task is already finished");
        }
        task.cancel.send(true).map_err(|_| "task cancellation channel closed")?;
        Ok(json!({"task_id":id,"status":"cancellation_requested","confirmed":false}))
    }

    fn cancel_all(&self) {
        let tasks = self.tasks.lock().unwrap_or_else(std::sync::PoisonError::into_inner);
        for task in tasks.values().filter(|task| task.finished_at.is_none()) {
            let _ = task.cancel.send(true);
        }
    }
}

/// Shared Streamable HTTP MCP state embedded in the main HTTP router (`/mcp`).
#[derive(Clone)]
pub struct McpHttpState {
    controller: Controller,
    events: Arc<Mutex<EventBuffer>>,
    event_notify: Arc<Notify>,
    sessions: Arc<Mutex<HashSet<String>>>,
    metrics: McpMetrics,
    tasks: TaskManager,
}

impl McpHttpState {
    pub fn new(controller: Controller) -> Self {
        let events = Arc::new(Mutex::new(EventBuffer::default()));
        let event_notify = Arc::new(Notify::new());
        let events_bg = events.clone();
        let notify_bg = event_notify.clone();
        let mut rx = controller.subscribe();
        if let Ok(handle) = tokio::runtime::Handle::try_current() {
            handle.spawn(async move {
                loop {
                    match rx.recv().await {
                        Ok(ev) => {
                            if let Ok(val) = serde_json::to_value(ev) {
                                events_bg.lock().await.push(val);
                                notify_bg.notify_waiters();
                            }
                        }
                        Err(RecvError::Lagged(skipped)) => {
                            events_bg
                                .lock()
                                .await
                                .push(json!({"type":"events_lagged","skipped":skipped}));
                            notify_bg.notify_waiters();
                        }
                        Err(RecvError::Closed) => break,
                    }
                }
            });
        }
        Self {
            controller,
            events,
            event_notify,
            sessions: Arc::new(Mutex::new(HashSet::new())),
            metrics: McpMetrics::default(),
            tasks: TaskManager::default(),
        }
    }

    async fn call_command(&self, cmd: Command) -> (bool, Value) {
        let started = Instant::now();
        let result = match self.controller.call(cmd).await {
            Ok(val) => (false, val),
            Err(err) => (true, format_controller_error(&err)),
        };
        self.metrics.record("core_dispatch", started.elapsed(), result.0);
        result
    }

    async fn call_sequence(
        &self,
        steps: Vec<(String, Command)>,
        stop_on_error: bool,
        step_delay_ms: u64,
        timeout_ms: u64,
    ) -> (bool, Value) {
        let started = Instant::now();
        let result = match self
            .controller
            .call_sequence(steps, stop_on_error, step_delay_ms, timeout_ms)
            .await
        {
            Ok(val) => (false, val),
            Err(err) => (true, format_controller_error(&err)),
        };
        self.metrics.record("core_dispatch", started.elapsed(), result.0);
        result
    }
}

fn format_controller_error(err: &anyhow::Error) -> Value {
    let code = match err.downcast_ref::<Failure>() {
        Some(Failure::Input) => "invalid_input",
        Some(Failure::NotFound) => "not_found",
        Some(Failure::Unavailable) => "unavailable",
        Some(Failure::Login) => "login_failed",
        None => "session_error",
    };
    json!({"code": code, "error": err.to_string()})
}

enum CommandBackend<'a> {
    Direct(&'a McpHttpState),
    Bridge {
        client: &'a reqwest::Client,
        endpoint: &'a str,
        token: &'a str,
        shared: &'a Arc<SharedState>,
    },
}

impl<'a> CommandBackend<'a> {
    fn event_bus(&self) -> (&Mutex<EventBuffer>, &Notify) {
        match self {
            Self::Direct(state) => (&state.events, &state.event_notify),
            Self::Bridge { shared, .. } => (&shared.events, &shared.event_notify),
        }
    }

    fn metrics(&self) -> &McpMetrics {
        match self {
            Self::Direct(state) => &state.metrics,
            Self::Bridge { shared, .. } => &shared.metrics,
        }
    }

    fn tasks(&self) -> &TaskManager {
        match self {
            Self::Direct(state) => &state.tasks,
            Self::Bridge { shared, .. } => &shared.tasks,
        }
    }

    fn owned_task_backend(&self) -> TaskBackend {
        match self {
            Self::Direct(state) => TaskBackend::Direct(state.controller.clone()),
            Self::Bridge { client, endpoint, token, shared } => TaskBackend::Bridge {
                client: (*client).clone(),
                endpoint: (*endpoint).to_owned(),
                token: (*token).to_owned(),
                shared: (*shared).clone(),
            },
        }
    }

    fn record_mcp_log(
        &self,
        tool: &str,
        raw_args: Option<&Value>,
        ok: bool,
        duration_ms: u64,
        response: &Value,
    ) {
        if let Self::Direct(state) = self {
            let (label, detail, is_read) = summarize_mcp_tool_call(tool, raw_args);
            let error = if ok {
                None
            } else {
                extract_mcp_error_summary(response)
            };
            state
                .controller
                .record_mcp_log(tool, label, detail, is_read, ok, duration_ms, error);
        }
    }

    async fn call_api_command(&self, cmd_val: Value) -> (bool, Value) {
        let started = Instant::now();
        let result = match self {
            Self::Direct(state) => match serde_json::from_value::<Command>(cmd_val) {
                Ok(cmd) => state.call_command(cmd).await,
                Err(_) => (true, json!({"code": "invalid_command", "error": "invalid tool arguments"})),
            },
            Self::Bridge {
                client,
                endpoint,
                token,
                shared,
            } => bridge_call_api_command(client, endpoint, token, shared, cmd_val).await,
        };
        self.metrics().record("api_dispatch", started.elapsed(), result.0);
        result
    }

    async fn call_typed_command(&self, cmd: Command) -> (bool, Value) {
        let started = Instant::now();
        let result = match self {
            Self::Direct(state) => state.call_command(cmd).await,
            Self::Bridge {
                client,
                endpoint,
                token,
                shared,
            } => match serde_json::to_value(cmd) {
                Ok(cmd_val) => bridge_call_api_command(client, endpoint, token, shared, cmd_val).await,
                Err(_) => (true, json!({"code": "encode_error", "error": "could not encode command"})),
            },
        };
        self.metrics().record("api_dispatch", started.elapsed(), result.0);
        result
    }

    async fn call_controller_queue(&self, queue: ApiControllerQueue) -> (bool, Value) {
        let started = Instant::now();
        let result = match self {
            Self::Direct(state) => {
                state
                    .call_sequence(
                        queue.typed_steps,
                        queue.stop_on_error,
                        queue.step_delay_ms,
                        queue.timeout_ms,
                    )
                    .await
            }
            Self::Bridge {
                client,
                endpoint,
                token,
                shared,
            } => {
                let cmd_val = json!({
                    "op": "execute_sequence",
                    "steps": queue.raw_steps,
                    "stop_on_error": queue.stop_on_error,
                    "step_delay_ms": queue.step_delay_ms,
                    "timeout_ms": queue.timeout_ms,
                });
                bridge_call_api_command(client, endpoint, token, shared, cmd_val).await
            }
        };
        self.metrics().record("api_dispatch", started.elapsed(), result.0);
        result
    }
}

fn parse_navigation_target(value: &Value) -> Result<[i32; 3], &'static str> {
    let coordinates = value.as_array().filter(|items| items.len() == 3).ok_or("target must be [x,y,z]")?;
    let mut target = [0; 3];
    for (index, coordinate) in coordinates.iter().enumerate() {
        let value = coordinate.as_i64().ok_or("target coordinates must be integers")?;
        target[index] = i32::try_from(value).map_err(|_| "target coordinate is outside the 32-bit block range")?;
    }
    Ok(target)
}

fn strip_optional_nulls(value: &mut Value) {
    match value {
        Value::Object(object) => {
            object.retain(|_, value| !value.is_null());
            for value in object.values_mut() {
                strip_optional_nulls(value);
            }
        }
        Value::Array(values) => values.iter_mut().for_each(strip_optional_nulls),
        _ => {}
    }
}

fn extract_vec3_f32(value: Option<&Value>) -> Option<[f32; 3]> {
    let arr = value?.as_array()?;
    if arr.len() != 3 {
        return None;
    }
    Some([
        arr[0].as_f64()? as f32,
        arr[1].as_f64()? as f32,
        arr[2].as_f64()? as f32,
    ])
}

/// Build an automatic camera-aim step (`look_at`, `look_at_actor`, or `look`)
/// to execute immediately before an MCP world-interaction or movement command.
fn mcp_auto_aim_step(cmd: &serde_json::Map<String, Value>) -> Option<Value> {
    let op = cmd.get("op").and_then(Value::as_str)?;
    match op {
        "place_block" => {
            let pos = extract_vec3_f32(cmd.get("position"))?;
            let click = extract_vec3_f32(cmd.get("click")).unwrap_or([0.5, 0.5, 0.5]);
            Some(json!({
                "op": "look_at",
                "target": [pos[0] + click[0], pos[1] + click[1], pos[2] + click[2]]
            }))
        }
        "mine" | "open_container" | "use_item" | "place_block_at" => {
            let pos = extract_vec3_f32(cmd.get("position"))?;
            Some(json!({
                "op": "look_at",
                "target": [pos[0] + 0.5, pos[1] + 0.5, pos[2] + 0.5]
            }))
        }
        "navigate" | "navigate_3d" => {
            let pos = extract_vec3_f32(cmd.get("target"))?;
            Some(json!({
                "op": "look_at",
                "target": [pos[0] + 0.5, pos[1] + 1.62, pos[2] + 0.5]
            }))
        }
        "walk" => {
            let distance = cmd.get("distance").and_then(Value::as_f64)? as f32;
            let yaw = if distance >= 0.0 { 0.0 } else { 180.0 };
            Some(json!({ "op": "look", "pitch": 0.0, "yaw": yaw }))
        }
        "attack" | "interact_actor" | "ride_actor" => {
            let runtime_id = cmd.get("runtime_id").and_then(Value::as_str)?;
            Some(json!({
                "op": "look_at_actor",
                "runtime_id": runtime_id
            }))
        }
        _ => None,
    }
}

struct ApiControllerQueue {
    typed_steps: Vec<(String, Command)>,
    raw_steps: Vec<Value>,
    auto_aim_indices: Vec<usize>,
    stop_on_error: bool,
    step_delay_ms: u64,
    timeout_ms: u64,
    compact: bool,
}

fn build_api_controller_queue_plan(
    args: &serde_json::Map<String, Value>,
    build_raw_steps: bool,
) -> Result<ApiControllerQueue, String> {
    let raw = args.get("commands").and_then(Value::as_array).ok_or("commands must be an array")?;
    if !(1..=64).contains(&raw.len()) {
        return Err("commands must contain 1..=64 operations".into());
    }
    let stop_on_error = match args.get("stop_on_error") {
        None => true,
        Some(value) => value.as_bool().ok_or("stop_on_error must be a boolean")?,
    };
    let step_delay_ms = match args.get("step_delay_ms") {
        None => 0,
        Some(value) => value.as_u64().ok_or("step_delay_ms must be an integer")?,
    };
    if step_delay_ms > 5_000 {
        return Err("step_delay_ms must be in 0..=5000".into());
    }
    let timeout_ms = match args.get("timeout_ms") {
        None => 60_000,
        Some(value) => value.as_u64().ok_or("timeout_ms must be an integer")?,
    };
    if !(100..=120_000).contains(&timeout_ms) {
        return Err("timeout_ms must be in 100..=120000".into());
    }
    let compact = match args.get("compact") {
        None => false,
        Some(value) => value.as_bool().ok_or("compact must be a boolean")?,
    };

    let allowed = allowed_controller_ops();
    let mut typed_steps = Vec::with_capacity(raw.len());
    let mut raw_steps = if build_raw_steps {
        Vec::with_capacity(raw.len())
    } else {
        Vec::new()
    };
    let mut auto_aim_indices = Vec::new();
    for (index, raw_command) in raw.iter().enumerate() {
        let mut command = raw_command.clone();
        strip_optional_nulls(&mut command);
        let op = command
            .get("op")
            .and_then(Value::as_str)
            .ok_or_else(|| format!("command {index} requires an op"))?
            .to_owned();
        if let Some(guidance) = deprecated_mcp_op_guidance(&op) {
            return Err(format!(
                "command {index} uses deprecated/removed MCP op `{op}` (unsuitable for AI): {guidance}"
            ));
        }
        if !allowed.contains(op.as_str()) {
            return Err(format!("command {index} uses an unknown Controller API op `{op}`"));
        }
        if op == "execute_sequence" {
            return Err(format!("command {index} cannot nest execute_sequence"));
        }
        let Value::Object(ref mut map) = command else {
            return Err(format!("command {index} must be an object"));
        };
        enforce_mcp_reach_and_aim(map);
        let aim_step = mcp_auto_aim_step(map);
        let parsed_cmd = if build_raw_steps {
            serde_json::from_value::<Command>(command.clone())
                .map_err(|error| format!("invalid command {index}: {error}"))?
        } else {
            serde_json::from_value::<Command>(command)
                .map_err(|error| format!("invalid command {index}: {error}"))?
        };
        let remaining_after = raw.len() - index;
        if typed_steps.len() + 1 + remaining_after <= 64
            && let Some(aim_val) = aim_step
        {
            let aim_op = aim_val
                .get("op")
                .and_then(Value::as_str)
                .unwrap_or("look_at")
                .to_owned();
            if let Ok(aim_cmd) = serde_json::from_value::<Command>(aim_val.clone()) {
                auto_aim_indices.push(typed_steps.len());
                typed_steps.push((aim_op, aim_cmd));
                if build_raw_steps {
                    raw_steps.push(aim_val);
                }
            }
        }
        typed_steps.push((op, parsed_cmd));
        if build_raw_steps {
            // Re-serialize only on bridge path where HTTP/WS transport needs JSON values.
            raw_steps.push(
                serde_json::to_value(&typed_steps.last().expect("just pushed").1)
                    .map_err(|error| format!("invalid command {index}: {error}"))?,
            );
        }
    }
    Ok(ApiControllerQueue {
        typed_steps,
        raw_steps,
        auto_aim_indices,
        stop_on_error,
        step_delay_ms,
        timeout_ms,
        compact,
    })
}

#[cfg(test)]
fn build_api_controller_queue(args: &serde_json::Map<String, Value>) -> Result<Command, String> {
    let plan = build_api_controller_queue_plan(args, true)?;
    Ok(Command::ExecuteSequence {
        steps: plan.raw_steps,
        stop_on_error: Some(plan.stop_on_error),
        step_delay_ms: Some(plan.step_delay_ms),
        timeout_ms: Some(plan.timeout_ms),
    })
}

fn compact_controller_queue_result(mut value: Value, auto_aim_indices: &[usize]) -> Value {
    let status = value["status"].as_str().unwrap_or("failed").to_owned();
    let ok = status == "completed";
    let mut compact_steps = Vec::new();
    if let Some(steps) = value.get_mut("steps").and_then(Value::as_array_mut) {
        for (idx, step) in steps.iter_mut().enumerate() {
            let step_ok = step["status"].as_str() == Some("completed");
            if step_ok && auto_aim_indices.binary_search(&idx).is_ok() {
                continue;
            }
            let op = step["op"].take();
            if step_ok {
                let res = step["result"].take();
                if res.is_null() || res == json!({"accepted": true}) {
                    compact_steps.push(json!({"op": op, "ok": true}));
                } else {
                    compact_steps.push(json!({"op": op, "result": res}));
                }
            } else {
                compact_steps.push(json!({
                    "op": op,
                    "error": step["error"].take()
                }));
            }
        }
    }
    let mut out = json!({
        "ok": ok,
        "status": status,
        "steps": compact_steps
    });
    if let Some(not_run) = value.get("not_run_indices").and_then(Value::as_array)
        && !not_run.is_empty()
    {
        out["not_run_indices"] = Value::Array(not_run.clone());
    }
    out
}

fn validate_execute_actions(args: &serde_json::Map<String, Value>) -> Result<(), String> {
    let steps = args.get("steps").and_then(Value::as_array).ok_or("steps must be an array")?;
    if !(1..=32).contains(&steps.len()) {
        return Err("steps must contain 1..=32 actions".into());
    }
    let delay = match args.get("step_delay_ms") {
        None => 0,
        Some(value) => value.as_u64().ok_or("step_delay_ms must be an integer")?,
    };
    if delay > 2_000 {
        return Err("step_delay_ms must be in 0..=2000".into());
    }
    let timeout = match args.get("timeout_ms") {
        None => 15_000,
        Some(value) => value.as_u64().ok_or("timeout_ms must be an integer")?,
    };
    if !(100..=60_000).contains(&timeout) {
        return Err("timeout_ms must be in 100..=60000".into());
    }
    const ALLOWED: &[&str] = &["look", "jump", "drive", "mine", "attack", "use_item", "place_block", "chat", "stop", "navigate"];
    for (index, step) in steps.iter().enumerate() {
        let op = step.get("op").and_then(Value::as_str).ok_or_else(|| format!("action {index} requires an op"))?;
        if !ALLOWED.contains(&op) {
            return Err(format!("action {index} uses unsupported op `{op}`"));
        }
        let mut step = step.clone();
        let Value::Object(ref mut map) = step else { return Err(format!("action {index} must be an object")) };
        enforce_mcp_reach_and_aim(map);
        serde_json::from_value::<Command>(step).map_err(|error| format!("invalid action {index}: {error}"))?;
    }
    Ok(())
}

fn mark_unrun_actions(mut value: Value, requested: usize) -> Value {
    let completed = value["steps"].as_array().map_or(0, Vec::len);
    value["not_run_indices"] = json!((completed..requested).collect::<Vec<_>>());
    value
}

fn select_game_snapshot_sections(mut data: Value, include: Option<&Value>) -> Value {
    let requested: Vec<&str> = include.and_then(Value::as_array).map(|items| {
        items.iter().filter_map(Value::as_str).collect()
    }).unwrap_or_else(|| vec!["player", "world", "blocks", "entities"]);
    let mut snapshot = serde_json::Map::new();
    if requested.contains(&"player") { snapshot.insert("player".into(), data["player"].take()); }
    if requested.contains(&"world") {
        for field in ["dimension", "difficulty", "time", "weather", "loaded_sub_chunks"] {
            if !data[field].is_null() { snapshot.insert(field.into(), data[field].take()); }
        }
    }
    if requested.contains(&"blocks") { snapshot.insert("nearby_block_counts".into(), data["nearby_block_counts"].take()); }
    if requested.contains(&"entities") { snapshot.insert("nearby_entities".into(), data["nearby_entities"].take()); }
    let captured_ms = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis();
    snapshot.insert("captured_at_unix_ms".into(), json!(captured_ms));
    snapshot.insert("source".into(), json!("live_core_snapshot"));
    Value::Object(snapshot)
}

fn sanitize_tool_arguments(raw: Option<&Value>) -> Result<serde_json::Map<String, Value>, ()> {
    match raw {
        None | Some(Value::Null) => Ok(serde_json::Map::new()),
        Some(Value::Object(map)) if !map.contains_key("op") => {
            // Strip explicit `null` optional fields often emitted by ChatGPT / Gemini tool callers.
            let cleaned = map
                .iter()
                .filter(|(_, v)| !v.is_null())
                .map(|(k, v)| (k.clone(), v.clone()))
                .collect();
            Ok(cleaned)
        }
        _ => Err(()),
    }
}

/// MCP tool calls always enforce 3-block reach and block-face auto-aim on mine/attack,
/// including nested steps inside `execute_sequence`.
fn enforce_mcp_reach_and_aim(cmd_args: &mut serde_json::Map<String, Value>) {
    let op = cmd_args.get("op").and_then(Value::as_str).unwrap_or("");
    if op == "mine" || op == "break_block_at_view" {
        cmd_args.insert("aim".into(), json!(true));
        cmd_args.insert("enforce_reach".into(), json!(true));
    } else if op == "attack" || op == "attack_at_view" {
        cmd_args.insert("enforce_reach".into(), json!(true));
    } else if op == "execute_sequence" {
        if let Some(Value::Array(steps)) = cmd_args.get_mut("steps") {
            for step in steps {
                if let Value::Object(map) = step {
                    enforce_mcp_reach_and_aim(map);
                }
            }
        }
    }
}

async fn handle_rpc(
    backend: &CommandBackend<'_>,
    initialized: &mut bool,
    require_initialize: bool,
    request: Value,
) -> Option<Value> {
    let id = &request["id"];
    let method = request["method"].as_str();
    if request["jsonrpc"] != "2.0" || method.is_none() {
        return Some(error(&Value::Null, -32600, "invalid JSON-RPC request"));
    }
    // Notifications (like `notifications/initialized`) have no id and expect no reply.
    let _ = request.get("id")?;
    if !(id.is_string() || id.is_i64() || id.is_u64()) {
        return Some(error(&Value::Null, -32600, "invalid request id"));
    }
    let result = match method.unwrap_or_default() {
        "initialize" => {
            if require_initialize && !request["params"]["protocolVersion"].is_string() {
                return Some(error(id, -32602, "protocolVersion required"));
            }
            let version = negotiate_protocol(request["params"]["protocolVersion"].as_str());
            *initialized = true;
            json!({
                "protocolVersion": version,
                "capabilities": {
                    "tools": { "listChanged": false },
                    "resources": { "subscribe": false, "listChanged": false },
                    "prompts": { "listChanged": true }
                },
                "serverInfo": {"name":"mcbe-rs-api","version":env!("CARGO_PKG_VERSION")}
            })
        }
        "ping" => json!({}),
        _ if require_initialize && !*initialized => {
            return Some(error(id, -32002, "initialize first"));
        }
        "tools/list" => tool_list(),
        "prompts/list" => prompt_list(),
        "prompts/get" => {
            let name = request["params"]["name"].as_str().unwrap_or("");
            let args = &request["params"]["arguments"];
            match prompt_get(name, args) {
                Some(p) => p,
                None => return Some(error(id, -32602, "unknown prompt")),
            }
        }
        "resources/list" => resource_list(),
        "resources/read" => {
            let uri = request["params"]["uri"].as_str().unwrap_or("");
            let (events, _) = backend.event_bus();
            let (failed, data) = match uri {
                "mcbe://api-info" => backend.call_api_command(json!({"op":"api_info"})).await,
                "mcbe://observation" => backend.call_api_command(json!({"op":"observation"})).await,
                "mcbe://terrain" => backend.call_api_command(json!({"op":"terrain"})).await,
                "mcbe://events" => {
                    let data = events.lock().await.snapshot(0, 128, &[], false);
                    (false, data)
                }
                _ => return Some(error(id, -32602, "unknown resource uri")),
            };
            if failed {
                return Some(error(id, -32000, &data.to_string()));
            }
            json!({
                "contents": [{
                    "uri": uri,
                    "mimeType": "application/json",
                    "text": data.to_string()
                }]
            })
        }
        "tools/call" => {
            let params = &request["params"];
            let Some(name) = params["name"]
                .as_str()
                .filter(|n| MCP_TOOL_NAMES.contains(n))
            else {
                return Some(error(id, -32602, "unknown tool"));
            };
            let call_started = Instant::now();
            let request_id = id.to_string();
            let raw_args_for_log = params.get("arguments").cloned();
            let Ok(args) = sanitize_tool_arguments(params.get("arguments")) else {
                backend.metrics().record(name, call_started.elapsed(), true);
                return Some(error(id, -32602, "invalid tool arguments"));
            };
            if name == "get_game_snapshot" {
                if let Some(include) = args.get("include") {
                    let Some(sections) = include.as_array() else {
                        backend.metrics().record(name, call_started.elapsed(), true);
                        return Some(error(id, -32602, "include must be an array"));
                    };
                    let mut seen = HashSet::new();
                    if sections.len() > 4 || sections.iter().any(|section| {
                        let Some(section) = section.as_str() else { return true };
                        !matches!(section, "player" | "world" | "blocks" | "entities") || !seen.insert(section)
                    }) {
                        backend.metrics().record(name, call_started.elapsed(), true);
                        return Some(error(id, -32602, "include contains an unsupported or duplicate section"));
                    }
                }
                if let Some(radius) = args.get("radius")
                    && !radius.as_u64().is_some_and(|value| (1..=12).contains(&value))
                {
                    backend.metrics().record(name, call_started.elapsed(), true);
                    return Some(error(id, -32602, "radius must be an integer in 1..=12"));
                }
                if let Some(radius) = args.get("entity_radius")
                    && !radius.as_f64().is_some_and(|value| value.is_finite() && (1.0..=64.0).contains(&value))
                {
                    backend.metrics().record(name, call_started.elapsed(), true);
                    return Some(error(id, -32602, "entity_radius must be a finite number in 1..=64"));
                }
            }
            let (events, event_notify) = backend.event_bus();
            let response = if name == "api_ping" || name == "api_disconnect" {
                if !args.is_empty() {
                    backend.metrics().record(name, call_started.elapsed(), true);
                    return Some(error(id, -32602, "this tool does not accept arguments"));
                }
                let cmd = if name == "api_ping" {
                    Command::Ping
                } else {
                    Command::Disconnect
                };
                let (failed, value) = backend.call_typed_command(cmd).await;
                json!({"isError":failed,"content":[{"type":"text","text":value.to_string()}]})
            } else if name == "api_command_help" {
                if args.keys().any(|key| key != "query") {
                    backend.metrics().record(name, call_started.elapsed(), true);
                    return Some(error(id, -32602, "unsupported api_command_help argument"));
                }
                let query = match args.get("query") {
                    None => None,
                    Some(Value::String(query)) => Some(query.as_str()),
                    Some(_) => {
                        backend.metrics().record(name, call_started.elapsed(), true);
                        return Some(error(id, -32602, "query must be a string"));
                    }
                };
                let help = controller_command_help(query);
                json!({"isError":false,"content":[{"type":"text","text":help.to_string()}]})
            } else if name == "manage_custom_prompts" {
                match handle_manage_custom_prompts(&args) {
                    Ok(value) => json!({"isError":false,"content":[{"type":"text","text":value.to_string()}]}),
                    Err(message) => {
                        backend.metrics().record(name, call_started.elapsed(), true);
                        return Some(error(id, -32602, &message));
                    }
                }
            } else if name == "api_controller" {
                if args.keys().any(|key| {
                    !matches!(
                        key.as_str(),
                        "commands" | "stop_on_error" | "step_delay_ms" | "timeout_ms" | "compact"
                    )
                }) {
                    backend.metrics().record(name, call_started.elapsed(), true);
                    return Some(error(id, -32602, "unsupported api_controller argument"));
                }
                let needs_raw = matches!(backend, CommandBackend::Bridge { .. });
                let queue = match build_api_controller_queue_plan(&args, needs_raw) {
                    Ok(queue) => queue,
                    Err(message) => {
                        backend.metrics().record(name, call_started.elapsed(), true);
                        return Some(error(id, -32602, &message));
                    }
                };
                let requested = args["commands"].as_array().map_or(0, Vec::len);
                let compact = queue.compact;
                let auto_aim_indices = queue.auto_aim_indices.clone();
                let (mut failed, mut value) = backend.call_controller_queue(queue).await;
                if !failed {
                    value = mark_unrun_actions(value, requested);
                    failed = value["status"].as_str() != Some("completed");
                    if compact {
                        value = compact_controller_queue_result(value, &auto_aim_indices);
                    }
                }
                json!({"isError":failed,"content":[{"type":"text","text":value.to_string()}]})
            } else if name == "get_mcp_metrics" {
                json!({"isError":false,"content":[{"type":"text","text":backend.metrics().snapshot().to_string()}]})
            } else if name == "start_task" {
                let result = if args.get("task").and_then(Value::as_str) != Some("navigate") {
                    Err("unsupported task type")
                } else {
                    args.get("target").ok_or("target is required")
                        .and_then(parse_navigation_target)
                        .and_then(|target| backend.tasks().start_navigation(backend.owned_task_backend(), target))
                };
                match result {
                    Ok(value) => json!({"isError":false,"content":[{"type":"text","text":value.to_string()}]}),
                    Err(message) => json!({"isError":true,"content":[{"type":"text","text":json!({"code":"invalid_or_unavailable_task","error":message}).to_string()}]}),
                }
            } else if name == "get_task_status" {
                match args.get("task_id").and_then(Value::as_str).and_then(|id| backend.tasks().status(id)) {
                    Some(value) => json!({"isError":false,"content":[{"type":"text","text":value.to_string()}]}),
                    None => json!({"isError":true,"content":[{"type":"text","text":json!({"code":"task_not_found","error":"task not found or expired"}).to_string()}]}),
                }
            } else if name == "cancel_task" {
                let result = args.get("task_id").and_then(Value::as_str)
                    .ok_or("task_id is required")
                    .and_then(|id| backend.tasks().cancel(id));
                match result {
                    Ok(value) => json!({"isError":false,"content":[{"type":"text","text":value.to_string()}]}),
                    Err(message) => json!({"isError":true,"content":[{"type":"text","text":json!({"code":"task_cancellation_failed","error":message}).to_string()}]}),
                }
            } else if name == "poll_events" {
                let since_seq = args.get("since_seq").and_then(Value::as_u64).unwrap_or(0);
                let limit = args
                    .get("limit")
                    .and_then(Value::as_u64)
                    .unwrap_or(64)
                    .clamp(1, 512) as usize;
                let clear = args.get("clear").and_then(Value::as_bool).unwrap_or(false);
                let types: Vec<String> = args
                    .get("types")
                    .and_then(Value::as_array)
                    .map(|arr| {
                        arr.iter()
                            .filter_map(Value::as_str)
                            .map(ToOwned::to_owned)
                            .collect()
                    })
                    .unwrap_or_default();
                let snapshot = events.lock().await.snapshot(since_seq, limit, &types, clear);
                json!({"isError":false,"content":[{"type":"text","text":snapshot.to_string()}]})
            } else if name == "wait_for_event" {
                let since_seq = args.get("since_seq").and_then(Value::as_u64).unwrap_or(0);
                let timeout_ms = args
                    .get("timeout_ms")
                    .and_then(Value::as_u64)
                    .unwrap_or(3000)
                    .clamp(50, 15000);
                let types: Vec<String> = args
                    .get("types")
                    .and_then(Value::as_array)
                    .map(|arr| {
                        arr.iter()
                            .filter_map(Value::as_str)
                            .map(ToOwned::to_owned)
                            .collect()
                    })
                    .unwrap_or_default();

                let deadline = tokio::time::Instant::now() + Duration::from_millis(timeout_ms);
                let mut result = json!({"matched": false, "latest_seq": 0, "events": []});
                loop {
                    let notified = event_notify.notified();
                    {
                        let mut buf = events.lock().await;
                        let snap = buf.snapshot(since_seq, 64, &types, false);
                        let has_match = snap["events"].as_array().is_some_and(|a| !a.is_empty());
                        if has_match {
                            result = json!({
                                "matched": true,
                                "latest_seq": snap["latest_seq"],
                                "events": snap["events"],
                            });
                            break;
                        }
                        result = json!({
                            "matched": false,
                            "latest_seq": snap["latest_seq"],
                            "events": [],
                        });
                    }
                    if tokio::time::timeout_at(deadline, notified).await.is_err() {
                        break;
                    }
                }
                json!({"isError":false,"content":[{"type":"text","text":result.to_string()}]})
            } else if name == "subscribe_events" {
                let since_seq = args.get("since_seq").and_then(Value::as_u64).unwrap_or(0);
                let limit = args
                    .get("limit")
                    .and_then(Value::as_u64)
                    .unwrap_or(64)
                    .clamp(1, 512) as usize;
                let types: Vec<String> = args
                    .get("types")
                    .and_then(Value::as_array)
                    .map(|arr| {
                        arr.iter()
                            .filter_map(Value::as_str)
                            .map(str::to_owned)
                            .collect()
                    })
                    .unwrap_or_default();
                let mut buf = events.lock().await;
                let snap = buf.snapshot(since_seq, limit, &types, false);
                let payload = json!({
                    "subscribed": true,
                    "types": types,
                    "latest_seq": snap["latest_seq"],
                    "events": snap["events"]
                });
                json!({"isError":false,"content":[{"type":"text","text":payload.to_string()}]})
            } else {
                let mut cmd_args = args;
                let include = if name == "get_game_snapshot" { cmd_args.remove("include") } else { None };
                if name == "execute_actions" {
                    if let Err(message) = validate_execute_actions(&cmd_args) {
                        backend.metrics().record(name, call_started.elapsed(), true);
                        return Some(error(id, -32602, &message));
                    }
                    cmd_args.entry("stop_on_error").or_insert(json!(true));
                    cmd_args.entry("step_delay_ms").or_insert(json!(0));
                    cmd_args.entry("timeout_ms").or_insert(json!(15_000));
                }
                let op = match name {
                    "execute_actions" => "execute_sequence",
                    "get_game_snapshot" => "get_world_snapshot",
                    other => other,
                };
                cmd_args.insert("op".into(), json!(op));
                enforce_mcp_reach_and_aim(&mut cmd_args);
                let cmd = Value::Object(cmd_args);
                let requested_actions = cmd["steps"].as_array().map_or(0, Vec::len);
                if let Err(err) = serde_json::from_value::<Command>(cmd.clone()) {
                    backend.metrics().record(name, call_started.elapsed(), true);
                    return Some(error(id, -32602, &format!("invalid tool arguments: {err}")));
                }
                let (mut failed, mut val) = backend.call_api_command(cmd).await;
                if name == "get_game_snapshot" && !failed {
                    val = select_game_snapshot_sections(val, include.as_ref());
                } else if name == "execute_actions" && !failed {
                    val = mark_unrun_actions(val, requested_actions);
                    failed = val["status"].as_str() != Some("completed");
                }
                json!({"isError":failed,"content":[{"type":"text","text":val.to_string()}]})
            };
            let failed = response["isError"].as_bool().unwrap_or(false);
            let elapsed = call_started.elapsed();
            backend.metrics().record(name, elapsed, failed);
            backend.record_mcp_log(
                name,
                raw_args_for_log.as_ref(),
                !failed,
                elapsed.as_millis() as u64,
                &response,
            );
            if mcp_trace_enabled() {
                let ops_summary = raw_args_for_log
                    .as_ref()
                    .and_then(|v| v.get("commands"))
                    .and_then(Value::as_array)
                    .map(|arr| {
                        arr.iter()
                            .take(6)
                            .filter_map(|c| c.get("op").and_then(Value::as_str))
                            .collect::<Vec<_>>()
                            .join(",")
                    })
                    .filter(|s| !s.is_empty());
                if let Some(ops) = ops_summary {
                    eprintln!("mcp_request request_id={request_id} tool={name} ops={ops} elapsed_us={} failed={failed}", elapsed.as_micros());
                } else {
                    eprintln!("mcp_request request_id={request_id} tool={name} elapsed_us={} failed={failed}", elapsed.as_micros());
                }
            }
            response
        }
        _ => return Some(error(id, -32601, "unknown method")),
    };
    Some(json!({"jsonrpc":"2.0","id":id,"result":result}))
}

async fn ensure_http_session(state: &McpHttpState, incoming: Option<&str>, has_init: bool) -> Option<String> {
    let mut sessions = state.sessions.lock().await;
    if has_init {
        let id = incoming
            .filter(|s| !s.trim().is_empty())
            .map(ToOwned::to_owned)
            .unwrap_or_else(|| Uuid::new_v4().to_string());
        if sessions.len() >= MAX_HTTP_SESSIONS {
            sessions.clear();
        }
        sessions.insert(id.clone());
        return Some(id);
    }
    incoming
        .filter(|s| !s.trim().is_empty())
        .map(ToOwned::to_owned)
}

/// MCP Streamable HTTP endpoint (`POST /mcp`) for ChatGPT, Gemini, Claude, and MCP SDKs.
pub async fn http_post(
    State(state): State<McpHttpState>,
    headers: HeaderMap,
    body: axum::body::Bytes,
) -> Response {
    let incoming_session = headers
        .get(MCP_SESSION_HEADER)
        .and_then(|v| v.to_str().ok())
        .map(str::to_owned);
    let accept = headers
        .get(header::ACCEPT)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    let wants_sse_only = accept.contains("text/event-stream")
        && !accept.contains("application/json")
        && !accept.contains("*/*");

    let Ok(payload) = serde_json::from_slice::<Value>(&body) else {
        return (
            StatusCode::BAD_REQUEST,
            [(header::CONTENT_TYPE, "application/json")],
            error(&Value::Null, -32700, "parse error").to_string(),
        )
            .into_response();
    };

    let (items, is_batch) = match payload {
        Value::Array(arr) if !arr.is_empty() && arr.len() <= MAX_BATCH_REQUESTS => (arr, true),
        obj @ Value::Object(_) => (vec![obj], false),
        _ => {
            return (
                StatusCode::BAD_REQUEST,
                [(header::CONTENT_TYPE, "application/json")],
                error(&Value::Null, -32600, "invalid JSON-RPC payload").to_string(),
            )
                .into_response();
        }
    };

    let has_init = items
        .iter()
        .any(|item| item.get("method").and_then(Value::as_str) == Some("initialize"));
    let session_id = ensure_http_session(&state, incoming_session.as_deref(), has_init).await;

    let backend = CommandBackend::Direct(&state);
    let mut initialized = true;
    let mut replies = Vec::new();
    for item in items {
        if let Some(reply) = handle_rpc(&backend, &mut initialized, false, item).await {
            replies.push(reply);
        }
    }

    let session_header_name = HeaderName::from_static(MCP_SESSION_HEADER);
    if replies.is_empty() {
        let mut res = StatusCode::ACCEPTED.into_response();
        if let Some(id) = session_id
            && let Ok(val) = HttpHeaderValue::from_str(&id)
        {
            res.headers_mut().insert(session_header_name, val);
        }
        return res;
    }

    let response_json = if is_batch {
        Value::Array(replies).to_string()
    } else {
        replies.into_iter().next().unwrap_or(Value::Null).to_string()
    };

    let mut res = if wants_sse_only {
        (
            StatusCode::OK,
            [
                (header::CONTENT_TYPE, "text/event-stream; charset=utf-8"),
                (header::CACHE_CONTROL, "no-cache"),
            ],
            format!("event: message\ndata: {response_json}\n\n"),
        )
            .into_response()
    } else {
        (
            StatusCode::OK,
            [
                (header::CONTENT_TYPE, "application/json"),
                (header::CACHE_CONTROL, "no-store"),
            ],
            response_json,
        )
            .into_response()
    };

    if let Some(id) = session_id
        && let Ok(val) = HttpHeaderValue::from_str(&id)
    {
        res.headers_mut().insert(session_header_name, val);
    }
    res
}

/// MCP Streamable HTTP SSE stream (`GET /mcp`) emitting live Bedrock session events.
pub async fn http_get(
    State(state): State<McpHttpState>,
    headers: HeaderMap,
) -> Response {
    let accept = headers
        .get(header::ACCEPT)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    if !accept.contains("text/event-stream") {
        return (
            StatusCode::METHOD_NOT_ALLOWED,
            [(header::ALLOW, "POST, DELETE, OPTIONS")],
        )
            .into_response();
    }

    let start_seq = headers
        .get(LAST_EVENT_ID_HEADER)
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.parse::<u64>().ok())
        .unwrap_or(state.events.lock().await.next_seq);

    let event_stream = stream::unfold((state, start_seq), |(state, mut cursor)| async move {
        loop {
            let notified = state.event_notify.notified();
            let batch = state.events.lock().await.snapshot(cursor, 32, &[], false);
            if let Some(items) = batch["events"].as_array()
                && !items.is_empty()
            {
                let mut chunks = Vec::with_capacity(items.len());
                for item in items {
                    let seq = item["seq"].as_u64().unwrap_or(cursor + 1);
                    cursor = seq;
                    let note = json!({
                        "jsonrpc": "2.0",
                        "method": "notifications/mcbe/event",
                        "params": { "seq": seq, "event": item["event"] }
                    });
                    chunks.push(Ok::<Event, Infallible>(
                        Event::default()
                            .id(seq.to_string())
                            .event("message")
                            .data(note.to_string()),
                    ));
                }
                drop(notified);
                return Some((stream::iter(chunks), (state, cursor)));
            }
            notified.await;
        }
    })
    .flatten();

    Sse::new(event_stream)
        .keep_alive(KeepAlive::new().interval(Duration::from_secs(15)).text("keepalive"))
        .into_response()
}

/// MCP Streamable HTTP session termination (`DELETE /mcp`).
pub async fn http_delete(
    State(state): State<McpHttpState>,
    headers: HeaderMap,
) -> StatusCode {
    if let Some(id) = headers.get(MCP_SESSION_HEADER).and_then(|v| v.to_str().ok()) {
        state.sessions.lock().await.remove(id);
    }
    StatusCode::NO_CONTENT
}

/// CORS preflight response for `/mcp` (actual origin headers attached in `web::authorize`).
pub async fn http_options() -> StatusCode {
    StatusCode::NO_CONTENT
}

fn sanitize_bridge_error(value: Value) -> Value {
    let source_code = value.get("code").and_then(Value::as_str).unwrap_or("");
    let (code, message) = match source_code {
        "invalid_input" | "invalid_command" => ("invalid_input", "invalid command arguments"),
        "not_found" => ("not_found", "requested game object was not found"),
        "unavailable" => ("unavailable", "game session is unavailable"),
        "login_failed" => ("login_failed", "game login failed"),
        "" if value["error"].as_str().is_some_and(|text| text.contains("timed out")) => ("transport_timeout", "API command timed out"),
        _ => ("session_error", "game command failed"),
    };
    json!({"code":code,"error":message})
}

async fn bridge_call_api_command(
    client: &reqwest::Client,
    endpoint: &str,
    token: &str,
    shared: &SharedState,
    cmd: Value,
) -> (bool, Value) {
    let Some(cmd_map) = cmd.as_object() else {
        return (true, json!({"error":"invalid command"}));
    };
    let ws = shared.ws_slot.lock().await.clone();
    if let Some(conn) = ws {
        let id = {
            let mut next = conn.next_id.lock().await;
            let id = *next;
            *next += 1;
            id
        };
        let mut payload = cmd_map.clone();
        payload.insert("id".into(), json!(id));
        let (tx, rx) = oneshot::channel();
        conn.pending.lock().await.insert(id, tx);
        if conn.tx.send(Value::Object(payload).to_string()).await.is_ok() {
            if let Ok(Ok((failed, value))) = tokio::time::timeout(Duration::from_secs(60), rx).await {
                return if failed { (true, sanitize_bridge_error(value)) } else { (false, value) };
            }
            conn.pending.lock().await.remove(&id);
            return (true, json!({"error":"WebSocket command timed out"}));
        }
        conn.pending.lock().await.remove(&id);
    }

    // Fallback to HTTP /command with short retry backoff on transient 503/network lag.
    let retry_delays_ms = [0u64, 150, 350];
    for (attempt, delay_ms) in retry_delays_ms.iter().enumerate() {
        if *delay_ms > 0 {
            tokio::time::sleep(Duration::from_millis(*delay_ms)).await;
        }
        let http_res: Result<(StatusCode, bool, Value)> = async {
            let res = client
                .post(endpoint)
                .bearer_auth(token)
                .json(&cmd)
                .send()
                .await?;
            let status = res.status();
            let failed = !status.is_success();
            let raw = res
                .json::<Value>()
                .await
                .unwrap_or_else(|_| json!({"error":status.to_string()}));
            let val = if !failed {
                raw.get("result").cloned().unwrap_or(raw)
            } else {
                sanitize_bridge_error(raw)
            };
            Ok((status, failed, val))
        }
        .await;
        match http_res {
            Ok((status, failed, val)) => {
                if status == StatusCode::SERVICE_UNAVAILABLE && attempt + 1 < retry_delays_ms.len() {
                    continue;
                }
                return (failed, val);
            }
            Err(_) if attempt + 1 < retry_delays_ms.len() => continue,
            Err(_) => return (true, json!({"error":"API service unavailable"})),
        }
    }
    (true, json!({"error":"API service unavailable"}))
}

fn truncate_text(s: &str, max_chars: usize) -> String {
    let mut out = String::new();
    for (idx, ch) in s.chars().enumerate() {
        if idx >= max_chars {
            out.push('…');
            break;
        }
        out.push(ch);
    }
    out
}

fn format_xyz(val: Option<&Value>) -> Option<String> {
    let arr = val?.as_array()?;
    if arr.len() < 3 {
        return None;
    }
    let fmt = |v: &Value| {
        if let Some(i) = v.as_i64() {
            i.to_string()
        } else if let Some(f) = v.as_f64() {
            format!("{f:.1}")
        } else {
            "?".to_owned()
        }
    };
    Some(format!("({}, {}, {})", fmt(&arr[0]), fmt(&arr[1]), fmt(&arr[2])))
}

fn extract_mcp_error_summary(response: &Value) -> Option<String> {
    let text = response
        .get("content")
        .and_then(Value::as_array)
        .and_then(|arr| arr.first())
        .and_then(|c| c.get("text"))
        .and_then(Value::as_str)?;
    if let Ok(parsed) = serde_json::from_str::<Value>(text) {
        if let Some(err) = parsed.get("error").and_then(Value::as_str) {
            return Some(truncate_text(err, 80));
        }
    }
    Some(truncate_text(text, 80))
}

fn friendly_op_name(op: &str) -> &'static str {
    match op {
        "chat" => "チャット",
        "send_command" => "コマンド",
        "mine" | "break_block" => "採掘",
        "place_block" | "place_block_at" => "設置",
        "use_item" | "use_item_on_block" => "アイテム使用",
        "navigate" => "自動移動",
        "drive" => "移動",
        "drive_flight" => "飛行移動",
        "set_flying" => "飛行切替",
        "jump" => "ジャンプ",
        "look_at" => "視線変更",
        "attack" => "攻撃",
        "interact_entity" => "話しかける/操作",
        "creative_take" => "クリエイティブ取得",
        "select_slot" => "持ち替え",
        "move_inventory_item" => "インベントリ整理",
        "drop_item" => "アイテムを捨てる",
        "craft_item" => "クラフト",
        "respawn" => "リスポーン",
        "connect" => "接続",
        "disconnect" => "切断",
        "list_friend_worlds" => "フレンドワールド一覧",
        "join_friend_world" => "フレンドワールド参加",
        "observation" | "status" => "状態確認",
        "scan_blocks" => "周囲検索",
        "raycast" => "視線チェック",
        _ => "操作",
    }
}

fn clean_item_name(raw: &str) -> String {
    let trimmed = raw.strip_prefix("minecraft:").unwrap_or(raw);
    truncate_text(trimmed, 28)
}

fn summarize_mcp_tool_call(tool: &str, raw_args: Option<&Value>) -> (String, String, bool) {
    let args = raw_args.and_then(Value::as_object);
    let str_arg = |k: &str| args.and_then(|m| m.get(k)).and_then(Value::as_str);
    let u64_arg = |k: &str| args.and_then(|m| m.get(k)).and_then(Value::as_u64);

    match tool {
        "api_controller" => {
            let cmds = args
                .and_then(|m| m.get("commands"))
                .and_then(Value::as_array);
            let count = cmds.map_or(0, Vec::len);
            let ops: Vec<&str> = cmds
                .into_iter()
                .flatten()
                .filter_map(|c| c.get("op").and_then(Value::as_str))
                .collect();
            let is_read = !ops.is_empty()
                && ops.iter().all(|op| {
                    matches!(
                        *op,
                        "observation"
                            | "status"
                            | "ping"
                            | "scan_blocks"
                            | "raycast"
                            | "get_player_position"
                            | "get_inventory_summary"
                            | "get_player_vitals"
                            | "get_world_snapshot"
                            | "get_navigation_status"
                    )
                });
            let friendly: Vec<&str> = ops.iter().take(3).map(|op| friendly_op_name(op)).collect();
            let detail = if friendly.is_empty() {
                format!("{count}件の操作を実行しました")
            } else if count == 1 {
                // Single command inside api_controller: summarize it directly for readability
                let first = cmds.and_then(|c| c.first());
                let first_op = ops[0];
                match first_op {
                    "chat" => first
                        .and_then(|c| c.get("message"))
                        .and_then(Value::as_str)
                        .map(|m| format!("「{}」と発言しました", truncate_text(m, 34)))
                        .unwrap_or_else(|| "チャットを送信しました".to_owned()),
                    "creative_take" => {
                        let item = first
                            .and_then(|c| c.get("item"))
                            .and_then(Value::as_str)
                            .map(clean_item_name)
                            .unwrap_or_else(|| "アイテム".to_owned());
                        let n = first.and_then(|c| c.get("count")).and_then(Value::as_u64).unwrap_or(1);
                        format!("クリエイティブから {item} を {n}個 取り出しました")
                    }
                    "place_block" => format_xyz(first.and_then(|c| c.get("position")))
                        .map(|xyz| format!("{xyz} にブロックを置きました"))
                        .unwrap_or_else(|| "ブロックを置きました".to_owned()),
                    "mine" | "break_block" => format_xyz(first.and_then(|c| c.get("position")))
                        .map(|xyz| format!("{xyz} のブロックを掘りました"))
                        .unwrap_or_else(|| "ブロックを掘りました".to_owned()),
                    "navigate" => format_xyz(first.and_then(|c| c.get("target")))
                        .map(|xyz| format!("{xyz} へ自動移動を開始しました"))
                        .unwrap_or_else(|| "自動移動を開始しました".to_owned()),
                    "set_flying" => {
                        let on = first.and_then(|c| c.get("flying")).and_then(Value::as_bool).unwrap_or(false);
                        if on {
                            "空を飛ぶモードを ON にしました".to_owned()
                        } else {
                            "空を飛ぶモードを OFF にしました".to_owned()
                        }
                    }
                    _ => format!("{} を実行しました", friendly[0]),
                }
            } else if count > friendly.len() {
                format!("{} など計{count}件を実行しました", friendly.join(" → "))
            } else {
                format!("{} を連続実行しました", friendly.join(" → "))
            };
            let label = if count == 1 && !friendly.is_empty() {
                friendly[0].to_owned()
            } else {
                "AI操作".to_owned()
            };
            (label, detail, is_read)
        }
        "execute_actions" | "execute_sequence" => {
            let count = args
                .and_then(|m| m.get("steps").or_else(|| m.get("actions")))
                .and_then(Value::as_array)
                .map_or(0, Vec::len);
            ("連続操作".to_owned(), format!("{count}ステップの行動を実行しました"), false)
        }
        "chat" => (
            "チャット".to_owned(),
            str_arg("message")
                .map(|m| format!("「{}」と発言しました", truncate_text(m, 36)))
                .unwrap_or_else(|| "チャットを送信しました".to_owned()),
            false,
        ),
        "send_command" => (
            "コマンド".to_owned(),
            str_arg("command")
                .map(|c| format!("「{}」を実行しました", truncate_text(c, 36)))
                .unwrap_or_else(|| "コマンドを実行しました".to_owned()),
            false,
        ),
        "mine" | "break_block" => (
            "採掘".to_owned(),
            format_xyz(args.and_then(|m| m.get("position")))
                .map(|xyz| format!("{xyz} のブロックを掘りました"))
                .unwrap_or_else(|| "ブロックを掘りました".to_owned()),
            false,
        ),
        "place_block" => (
            "設置".to_owned(),
            format_xyz(args.and_then(|m| m.get("position")))
                .map(|xyz| format!("{xyz} にブロックを置きました"))
                .unwrap_or_else(|| "ブロックを置きました".to_owned()),
            false,
        ),
        "use_item" | "use_item_on_block" => (
            "アイテム".to_owned(),
            format_xyz(args.and_then(|m| m.get("position")))
                .map(|xyz| format!("{xyz} でアイテムを使いました"))
                .unwrap_or_else(|| "持っているアイテムを使いました".to_owned()),
            false,
        ),
        "navigate" | "start_task" => (
            "移動".to_owned(),
            format_xyz(args.and_then(|m| m.get("target").or_else(|| m.get("position"))))
                .map(|xyz| format!("{xyz} へ自動移動を開始しました"))
                .unwrap_or_else(|| "自動移動を開始しました".to_owned()),
            false,
        ),
        "drive" => ("移動".to_owned(), "歩いて移動しました".to_owned(), false),
        "drive_flight" => ("飛行".to_owned(), "空を飛んで移動しました".to_owned(), false),
        "set_flying" => (
            "飛行".to_owned(),
            if args.and_then(|m| m.get("flying")).and_then(Value::as_bool).unwrap_or(false) {
                "飛行モードを ON にしました".to_owned()
            } else {
                "飛行モードを OFF にしました".to_owned()
            },
            false,
        ),
        "jump" => ("移動".to_owned(), "ジャンプしました".to_owned(), false),
        "look_at" => (
            "視線".to_owned(),
            format_xyz(args.and_then(|m| m.get("target").or_else(|| m.get("position"))))
                .map(|xyz| format!("{xyz} の方向を向きました"))
                .unwrap_or_else(|| "視線の向きを変えました".to_owned()),
            false,
        ),
        "attack" => (
            "攻撃".to_owned(),
            u64_arg("runtime_id")
                .map(|id| format!("エンティティ #{id} を攻撃しました"))
                .unwrap_or_else(|| "目の前の相手を攻撃しました".to_owned()),
            false,
        ),
        "interact_entity" => (
            "交流".to_owned(),
            u64_arg("runtime_id")
                .map(|id| format!("エンティティ #{id} に話しかけました"))
                .unwrap_or_else(|| "エンティティにアクションしました".to_owned()),
            false,
        ),
        "creative_take" => {
            let item = str_arg("item").map(clean_item_name).unwrap_or_else(|| "アイテム".to_owned());
            let count = u64_arg("count").unwrap_or(1);
            ("アイテム".to_owned(), format!("クリエイティブから {item} を {count}個 取り出しました"), false)
        }
        "select_slot" => (
            "持ち替え".to_owned(),
            u64_arg("slot")
                .map(|s| format!("ホットバー {}番 を手に取りました", s + 1))
                .unwrap_or_else(|| "持ち物を切り替えました".to_owned()),
            false,
        ),
        "move_inventory_item" => ("整理".to_owned(), "インベントリのアイテムを移動しました".to_owned(), false),
        "drop_item" => ("アイテム".to_owned(), "持っているアイテムを落としました".to_owned(), false),
        "craft_item" => (
            "クラフト".to_owned(),
            str_arg("item")
                .map(|s| format!("{} をクラフトしました", clean_item_name(s)))
                .unwrap_or_else(|| "アイテムをクラフトしました".to_owned()),
            false,
        ),
        "respawn" => ("システム".to_owned(), "リスポーンしました".to_owned(), false),
        "connect" => ("システム".to_owned(), "サーバーに接続しました".to_owned(), false),
        "api_disconnect" | "disconnect" => ("システム".to_owned(), "サーバーから切断しました".to_owned(), false),
        "list_friend_worlds" => ("フレンド".to_owned(), "フレンドワールド一覧を取得しました".to_owned(), true),
        "join_friend_world" => ("フレンド".to_owned(), "フレンドワールドに参加しました".to_owned(), false),
        "cancel_action" | "cancel_all_actions" | "cancel_task" => {
            ("中断".to_owned(), "実行中の行動をキャンセルしました".to_owned(), false)
        }
        "wait_until" => (
            "待機".to_owned(),
            str_arg("condition")
                .map(|c| format!("条件「{c}」になるまで待機しました"))
                .unwrap_or_else(|| "条件が満たされるまで待機しました".to_owned()),
            true,
        ),
        "get_game_snapshot" | "get_world_snapshot" => {
            ("確認".to_owned(), "周囲のワールド状況を確認しました".to_owned(), true)
        }
        "observation" | "status" => ("確認".to_owned(), "ボットの現在状態を確認しました".to_owned(), true),
        "scan_blocks" => (
            "探索".to_owned(),
            str_arg("block")
                .map(|b| format!("周囲の {} を探しました", clean_item_name(b)))
                .unwrap_or_else(|| "周囲のブロックをスキャンしました".to_owned()),
            true,
        ),
        "raycast" => ("確認".to_owned(), "視線の先のブロックを確認しました".to_owned(), true),
        "poll_events" | "wait_for_event" | "subscribe_events" => {
            ("監視".to_owned(), "サーバーのイベントを確認しました".to_owned(), true)
        }
        "get_mcp_metrics" | "api_ping" | "api_command_help" | "get_task_status" => {
            ("システム".to_owned(), format!("{tool} を確認しました"), true)
        }
        other => {
            let is_read = other.starts_with("get_") || other.starts_with("list_");
            (
                if is_read { "確認" } else { "操作" }.to_owned(),
                format!("{other} を実行しました"),
                is_read,
            )
        }
    }
}

struct Bridge {
    client: reqwest::Client,
    endpoint: String,
    token: String,
    shared: Arc<SharedState>,
    initialized: bool,
}

impl Bridge {
    async fn handle(&mut self, request: Value) -> Option<Value> {
        let backend = CommandBackend::Bridge {
            client: &self.client,
            endpoint: &self.endpoint,
            token: &self.token,
            shared: &self.shared,
        };
        handle_rpc(&backend, &mut self.initialized, true, request).await
    }
}

fn startup_banner(address: SocketAddr) -> String {
    format!("mcbe-rs-api MCP stdio bridge ready -> http://{address}/mcp (ws://{address}/ws)")
}

/// Proxy line-delimited MCP messages over WebSocket `/ws` (with HTTP fallback) and shared event queue.
pub async fn stdio(address: SocketAddr, token: String) -> Result<()> {
    ensure!(address.ip().is_loopback(), "MCP endpoint must be local");
    let shared = SharedState::new();
    let ws_url = format!("ws://{address}/ws");
    eprintln!("{}", startup_banner(address));
    let ws_task = tokio::spawn(run_ws_loop(ws_url, token.clone(), shared.clone()));

    let mut bridge = Bridge {
        client: reqwest::Client::builder()
            .no_proxy()
            .redirect(reqwest::redirect::Policy::none())
            .timeout(std::time::Duration::from_secs(120))
            .build()?,
        endpoint: format!("http://{address}/command"),
        token,
        shared,
        initialized: false,
    };
    let mut input = BufReader::new(tokio::io::stdin());
    let mut output = BufWriter::new(tokio::io::stdout());
    let mut line = Vec::with_capacity(4096);
    loop {
        line.clear();
        if (&mut input)
            .take(65537)
            .read_until(b'\n', &mut line)
            .await?
            == 0
        {
            bridge.shared.tasks.cancel_all();
            ws_task.abort();
            return Ok(());
        }
        ensure!(line.len() <= 65536, "MCP message too large");
        let reply = match serde_json::from_slice(&line) {
            Ok(value) => bridge.handle(value).await,
            Err(_) => Some(error(&Value::Null, -32700, "parse error")),
        };
        if let Some(reply) = reply {
            let encoded = serde_json::to_vec(&reply)?;
            output.write_all(&encoded).await?;
            output.write_all(b"\n").await?;
            output.flush().await?;
        }
    }
}

fn is_concurrent_safe_mcp_request(request: &Value) -> bool {
    match request.get("method").and_then(Value::as_str) {
        Some("ping" | "tools/list" | "prompts/list" | "prompts/get" | "resources/list") => true,
        Some("tools/call") => matches!(
            request["params"]["name"].as_str(),
            Some("api_ping" | "api_command_help" | "get_mcp_metrics" | "poll_events")
        ),
        _ => false,
    }
}

/// Serve MCP directly over stdio using one in-process shared Controller.
/// Unlike [`stdio`], this mode does not proxy commands through the local HTTP/WebSocket server,
/// and pipelines read-only/liveness RPCs concurrently so long queues never block pings or help calls.
pub async fn stdio_direct(controller: Controller) -> Result<()> {
    let state = Arc::new(McpHttpState::new(controller));
    let mut initialized = false;
    let mut input = BufReader::new(tokio::io::stdin());
    let (out_tx, mut out_rx) = mpsc::channel::<Vec<u8>>(128);
    let writer_task = tokio::spawn(async move {
        let mut output = BufWriter::new(tokio::io::stdout());
        while let Some(mut buf) = out_rx.recv().await {
            buf.push(b'\n');
            if output.write_all(&buf).await.is_err() {
                break;
            }
            // Drain any already-queued replies before flushing to coalesce syscalls.
            while let Ok(mut next) = out_rx.try_recv() {
                next.push(b'\n');
                if output.write_all(&next).await.is_err() {
                    return;
                }
            }
            if output.flush().await.is_err() {
                break;
            }
        }
    });
    let mut line = Vec::with_capacity(4096);
    eprintln!("mcbe-rs-api MCP stdio direct mode ready");
    loop {
        line.clear();
        if (&mut input).take(65537).read_until(b'\n', &mut line).await? == 0 {
            state.tasks.cancel_all();
            drop(out_tx);
            let _ = writer_task.await;
            return Ok(());
        }
        ensure!(line.len() <= 65536, "MCP message too large");
        match serde_json::from_slice::<Value>(&line) {
            Ok(value) if initialized && is_concurrent_safe_mcp_request(&value) => {
                let state = state.clone();
                let out_tx = out_tx.clone();
                tokio::spawn(async move {
                    let backend = CommandBackend::Direct(&state);
                    let mut init = true;
                    if let Some(reply) = handle_rpc(&backend, &mut init, true, value).await
                        && let Ok(encoded) = serde_json::to_vec(&reply)
                    {
                        let _ = out_tx.send(encoded).await;
                    }
                });
            }
            Ok(value) => {
                let backend = CommandBackend::Direct(&state);
                if let Some(reply) = handle_rpc(&backend, &mut initialized, true, value).await {
                    let encoded = serde_json::to_vec(&reply)?;
                    let _ = out_tx.send(encoded).await;
                }
            }
            Err(_) => {
                let encoded = serde_json::to_vec(&error(&Value::Null, -32700, "parse error"))?;
                let _ = out_tx.send(encoded).await;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mcp_startup_banner_displays_mcp_url_without_secrets() {
        let banner = startup_banner("127.0.0.1:8787".parse().unwrap());
        assert!(banner.contains("http://127.0.0.1:8787/mcp"));
        assert!(banner.contains("ws://127.0.0.1:8787/ws"));
        let v6 = startup_banner("[::1]:8787".parse().unwrap());
        assert!(v6.contains("http://[::1]:8787/mcp"));
        assert!(v6.contains("ws://[::1]:8787/ws"));
    }

    #[test]
    fn mcp_exposes_four_tools_and_command_help_covers_controller_operations() {
        let listed = tool_list();
        let tools = listed["tools"].as_array().unwrap();
        let names = tools.iter().filter_map(|tool| tool["name"].as_str()).collect::<HashSet<_>>();
        let expected = MCP_TOOL_NAMES.iter().copied().collect::<HashSet<_>>();
        assert_eq!(names, expected);
        assert_eq!(tools.len(), MCP_TOOL_NAMES.len());

        let help = controller_command_help(None);
        let commands = help["commands"].as_array().unwrap();
        let ops = commands.iter().filter_map(|command| command["op"].as_str()).collect::<HashSet<_>>();
        for operation in mcbe_rs_types::command::OPERATIONS.iter().copied().filter(|op| is_mcp_ai_op(op)) {
            assert!(ops.contains(operation), "CommandHelp is missing AI-friendly Controller op `{operation}`");
        }
        assert!(!ops.contains("execute_sequence"));
        assert!(!ops.contains("drive"));
        assert!(!ops.contains("status"));
        assert!(!ops.contains("terrain"));
        assert!(!ops.contains("get_debug_state"));
        assert!(!ops.contains("break_block_at_view"));
        assert_eq!(
            commands.len(),
            mcbe_rs_types::command::OPERATIONS
                .iter()
                .copied()
                .filter(|op| is_mcp_ai_op(op))
                .collect::<HashSet<_>>()
                .len()
        );
        assert_eq!(controller_command_help(Some("get_world_snapshot"))["count"], 1);
    }

    #[test]
    fn api_controller_requires_one_or_more_valid_non_nested_commands() {
        let one = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"commands":[{"op":"ping"}]})).unwrap();
        assert!(matches!(build_api_controller_queue(&one), Ok(Command::ExecuteSequence { steps, .. }) if steps.len() == 1));
        let nullable = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"commands":[{"op":"raycast","max_distance":null}]})).unwrap();
        assert!(build_api_controller_queue(&nullable).is_ok());

        let empty = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"commands":[]})).unwrap();
        assert!(build_api_controller_queue(&empty).unwrap_err().contains("1..=64"));

        let nested = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"commands":[{"op":"execute_sequence","steps":[{"op":"ping"}]}]})).unwrap();
        assert!(build_api_controller_queue(&nested).unwrap_err().contains("cannot nest"));

        // Deprecated AI-unfriendly ops are rejected with clear guidance
        for (bad_cmd, expected_hint) in [
            (json!({"op":"drive","x":1,"z":0,"pitch":0,"yaw":0}), "navigate"),
            (json!({"op":"status"}), "observation"),
            (json!({"op":"terrain"}), "get_world_snapshot"),
            (json!({"op":"break_block_at_view"}), "mine"),
            (json!({"op":"get_debug_state"}), "observation"),
            (json!({"op":"move_inventory","from":0,"to":1}), "move_item"),
        ] {
            let req = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"commands":[bad_cmd]})).unwrap();
            let err = build_api_controller_queue(&req).unwrap_err();
            assert!(err.contains("deprecated/removed"), "unexpected error: {err}");
            assert!(err.contains(expected_hint), "missing guidance `{expected_hint}` in: {err}");
        }

        // Auto-aim steps are automatically prepended for place_block, mine, navigate_3d, walk, attack
        let auto_aim = serde_json::from_value::<serde_json::Map<String, Value>>(json!({
            "commands": [
                {"op":"place_block","position":[1,64,2],"face":1,"click":[0.5,1.0,0.5],"slot":0},
                {"op":"mine","position":[3,64,4]},
                {"op":"navigate_3d","target":[-2,65,8]},
                {"op":"walk","distance":3.0},
                {"op":"attack","runtime_id":"42"}
            ]
        })).unwrap();
        let Ok(Command::ExecuteSequence { steps, .. }) = build_api_controller_queue(&auto_aim) else {
            panic!("expected ExecuteSequence");
        };
        assert_eq!(steps.len(), 10);
        assert_eq!(steps[0]["op"], "look_at");
        assert_eq!(steps[1]["op"], "place_block");
        assert_eq!(steps[2]["op"], "look_at");
        assert_eq!(steps[3]["op"], "mine");
        assert_eq!(steps[3]["aim"], true);
        assert_eq!(steps[4]["op"], "look_at");
        assert_eq!(steps[5]["op"], "navigate_3d");
        assert_eq!(steps[6]["op"], "look");
        assert_eq!(steps[7]["op"], "walk");
        assert_eq!(steps[8]["op"], "look_at_actor");
        assert_eq!(steps[9]["op"], "attack");

        let creative = serde_json::from_value::<serde_json::Map<String, Value>>(json!({
            "commands": [
                {"op": "get_creative_items", "query": "diamond", "limit": 20},
                {"op": "take_creative_item", "item": "diamond_sword"},
                {"op": "take_creative_item", "creative_net_id": 42, "destination_slot": 0, "count": 64}
            ]
        })).unwrap();
        let Ok(Command::ExecuteSequence { steps: creative_steps, .. }) = build_api_controller_queue(&creative) else {
            panic!("expected ExecuteSequence for creative ops");
        };
        assert_eq!(creative_steps.len(), 3);
        assert_eq!(creative_steps[0]["op"], "get_creative_items");
        assert_eq!(creative_steps[1]["op"], "take_creative_item");
        assert_eq!(creative_steps[1]["item"], "diamond_sword");
        assert_eq!(creative_steps[2]["creative_net_id"], 42);
    }

    #[test]
    fn execute_actions_validates_count_operation_and_typed_arguments() {
        let valid = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"steps":[{"op":"jump"},{"op":"look","pitch":0,"yaw":90}]})).unwrap();
        assert!(validate_execute_actions(&valid).is_ok());

        let unsupported = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"steps":[{"op":"connect"}]})).unwrap();
        assert!(validate_execute_actions(&unsupported).unwrap_err().contains("unsupported op"));

        let malformed = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"steps":[{"op":"look","pitch":0}]})).unwrap();
        assert!(validate_execute_actions(&malformed).unwrap_err().contains("invalid action"));

        let too_many = serde_json::from_value::<serde_json::Map<String, Value>>(json!({"steps":vec![json!({"op":"jump"}); 33]})).unwrap();
        assert!(validate_execute_actions(&too_many).unwrap_err().contains("1..=32"));
    }

    #[test]
    fn bridged_errors_are_short_and_do_not_leak_internal_details() {
        let error = sanitize_bridge_error(json!({"code":"login_failed","error":"private token / stack trace"}));
        assert_eq!(error["code"], "login_failed");
        assert!(!error["error"].as_str().unwrap().contains("private"));
    }

    #[test]
    fn snapshot_selection_keeps_only_requested_sections_and_marks_capture() {
        let selected = select_game_snapshot_sections(json!({
            "player":{"feet":[1,2,3]},
            "dimension":"overworld",
            "nearby_block_counts":{"minecraft:stone":4},
            "nearby_entities":[{"kind":"minecraft:cow"}]
        }), Some(&json!(["player","blocks"])));
        assert_eq!(selected["player"]["feet"], json!([1,2,3]));
        assert_eq!(selected["nearby_block_counts"]["minecraft:stone"], json!(4));
        assert!(selected.get("dimension").is_none());
        assert!(selected.get("nearby_entities").is_none());
        assert!(selected["captured_at_unix_ms"].as_u64().is_some());
        assert_eq!(selected["source"], "live_core_snapshot");
    }

    #[tokio::test]
    async fn navigation_task_records_failure_without_claiming_success() {
        let controller = Controller::start("127.0.0.1:19132".parse().unwrap(), crate::Login::Offline("McpTaskTest".into()));
        let manager = TaskManager::default();
        let started = manager.start_navigation(TaskBackend::Direct(controller), [0, 64, 0]).unwrap();
        let task_id = started["task_id"].as_str().unwrap().to_owned();
        let outcome = tokio::time::timeout(Duration::from_secs(2), async {
            loop {
                let status = manager.status(&task_id).unwrap();
                if status["status"] == "failed" { break status; }
                tokio::time::sleep(Duration::from_millis(10)).await;
            }
        }).await.unwrap();
        assert_eq!(outcome["task_type"], "navigate");
        assert_eq!(outcome["phase"], "start_failed");
        assert!(outcome["error"].as_str().is_some());
    }

    #[tokio::test]
    async fn direct_mcp_backend_reuses_controller_and_records_bounded_metrics() {
        let controller = Controller::start("127.0.0.1:19132".parse().unwrap(), crate::Login::Offline("McpDirectTest".into()));
        let state = McpHttpState::new(controller);
        let backend = CommandBackend::Direct(&state);
        let mut initialized = false;
        let init = handle_rpc(&backend, &mut initialized, true, json!({
            "jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":VERSION}
        })).await.unwrap();
        assert_eq!(init["result"]["protocolVersion"], VERSION);

        let ping = handle_rpc(&backend, &mut initialized, true, json!({
            "jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"api_ping","arguments":{}}
        })).await.unwrap();
        assert_eq!(ping["result"]["isError"], false);
        assert!(ping["result"]["content"][0]["text"].as_str().unwrap().contains("pong"));

        let samples = state.metrics.snapshot();
        let ping_metrics = samples["tools"].as_array().unwrap().iter().find(|item| item["tool"] == "api_ping").unwrap();
        assert_eq!(ping_metrics["requests"], 1);
        assert!(ping_metrics["p50_ns"].as_u64().is_some());

        let invalid_queue = handle_rpc(&backend, &mut initialized, true, json!({
            "jsonrpc":"2.0","id":3,"method":"tools/call",
            "params":{"name":"api_controller","arguments":{"commands":[]}}
        })).await.unwrap();
        assert_eq!(invalid_queue["error"]["code"], -32602);

        let help = handle_rpc(&backend, &mut initialized, true, json!({
            "jsonrpc":"2.0","id":4,"method":"tools/call",
            "params":{"name":"api_command_help","arguments":{"query":"get_world_snapshot"}}
        })).await.unwrap();
        let help_json: Value = serde_json::from_str(help["result"]["content"][0]["text"].as_str().unwrap()).unwrap();
        assert_eq!(help_json["commands"][0]["op"], "get_world_snapshot");
    }

    #[tokio::test]
    async fn mcp_direct_stdio_dispatch_has_transport_comparison_benchmark() {
        let controller = Controller::start("127.0.0.1:19132".parse().unwrap(), crate::Login::Offline("McpLatencyTest".into()));
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let address = listener.local_addr().unwrap();
        let app = crate::web::router(controller.clone(), "mcp-latency-token".into());
        let server = tokio::spawn(async move { axum::serve(listener, app).await.unwrap() });
        let shared = SharedState::new();
        let ws_task = tokio::spawn(run_ws_loop(format!("ws://{address}/ws"), "mcp-latency-token".into(), shared.clone()));
        tokio::time::timeout(Duration::from_secs(2), async {
            loop {
                if shared.ws_slot.lock().await.is_some() { break; }
                tokio::time::sleep(Duration::from_millis(5)).await;
            }
        }).await.unwrap();

        let mut bridge = Bridge {
            client: reqwest::Client::new(),
            endpoint: format!("http://{address}/command"),
            token: "mcp-latency-token".into(),
            shared,
            initialized: true,
        };
        let state = McpHttpState::new(controller);
        let direct_backend = CommandBackend::Direct(&state);
        let mut direct_initialized = true;
        let request = |id| json!({
            "jsonrpc":"2.0","id":id,"method":"tools/call",
            "params":{"name":"api_ping","arguments":{}}
        });
        for id in 0..10 {
            let _ = bridge.handle(request(id)).await.unwrap();
            let _ = handle_rpc(&direct_backend, &mut direct_initialized, true, request(id + 10)).await.unwrap();
        }
        let mut ws_samples = Vec::with_capacity(100);
        let mut direct_samples = Vec::with_capacity(100);
        for id in 10..110 {
            let started = Instant::now();
            let _ = bridge.handle(request(id)).await.unwrap();
            ws_samples.push(started.elapsed().as_nanos() as u64);
            let started = Instant::now();
            let _ = handle_rpc(&direct_backend, &mut direct_initialized, true, request(id + 100)).await.unwrap();
            direct_samples.push(started.elapsed().as_nanos() as u64);
        }
        let percentiles = |samples: &mut Vec<u64>| {
            samples.sort_unstable();
            [50usize, 95, 99].map(|p| samples[samples.len().saturating_mul(p).div_ceil(100).saturating_sub(1)])
        };
        let ws = percentiles(&mut ws_samples);
        let direct = percentiles(&mut direct_samples);
        eprintln!("mcp_latency_benchmark transport=local_ws n=100 p50_ns={} p95_ns={} p99_ns={}", ws[0], ws[1], ws[2]);
        eprintln!("mcp_latency_benchmark transport=direct_controller n=100 p50_ns={} p95_ns={} p99_ns={}", direct[0], direct[1], direct[2]);
        ws_task.abort();
        server.abort();
    }

    #[tokio::test]
    async fn mcp_bridge_handles_initialize_resources_prompts_and_command_help() {
        let mut bridge = Bridge {
            client: reqwest::Client::new(),
            endpoint: "http://127.0.0.1:0/command".into(),
            token: "test".into(),
            shared: SharedState::new(),
            initialized: false,
        };
        let init = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 1,
                "method": "initialize",
                "params": {"protocolVersion": VERSION}
            }))
            .await
            .unwrap();
        assert!(init["result"]["capabilities"]["resources"].is_object());
        assert!(init["result"]["capabilities"]["tools"].is_object());
        assert!(init["result"]["capabilities"]["prompts"].is_object());

        // Notifications without `id` return None without error
        assert!(
            bridge
                .handle(json!({"jsonrpc": "2.0", "method": "notifications/initialized"}))
                .await
                .is_none()
        );

        let resources = bridge
            .handle(json!({"jsonrpc": "2.0", "id": 2, "method": "resources/list"}))
            .await
            .unwrap();
        assert_eq!(resources["result"]["resources"].as_array().unwrap().len(), 4);

        let prompts = bridge
            .handle(json!({"jsonrpc": "2.0", "id": 21, "method": "prompts/list"}))
            .await
            .unwrap();
        let prompt_names: Vec<&str> = prompts["result"]["prompts"]
            .as_array()
            .unwrap()
            .iter()
            .filter_map(|p| p["name"].as_str())
            .collect();
        assert!(prompt_names.contains(&"pvp_combat"));
        assert!(prompt_names.contains(&"ender_dragon_fight"));
        assert!(prompt_names.contains(&"survival_preparation"));
        assert!(prompt_names.contains(&"custom_instruction"));

        let custom_inst = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 210,
                "method": "prompts/get",
                "params": {"name": "custom_instruction", "arguments": {"instruction": "Build a wooden house"}}
            }))
            .await
            .unwrap();
        assert!(
            custom_inst["result"]["messages"][0]["content"]["text"]
                .as_str()
                .unwrap()
                .contains("Build a wooden house")
        );

        let dragon_prompt = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 22,
                "method": "prompts/get",
                "params": {"name": "ender_dragon_fight", "arguments": {}}
            }))
            .await
            .unwrap();
        assert!(
            dragon_prompt["result"]["messages"][0]["content"]["text"]
                .as_str()
                .unwrap()
                .contains("find_end_crystals")
        );

        let listed_tools = bridge
            .handle(json!({"jsonrpc": "2.0", "id": 23, "method": "tools/list"}))
            .await
            .unwrap();
        let tool_names: Vec<&str> = listed_tools["result"]["tools"]
            .as_array()
            .unwrap()
            .iter()
            .filter_map(|t| t["name"].as_str())
            .collect();
        assert_eq!(tool_names.len(), MCP_TOOL_NAMES.len());
        for expected in MCP_TOOL_NAMES {
            assert!(tool_names.contains(expected), "missing MCP tool {expected}");
        }

        let help = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 3,
                "method": "tools/call",
                "params": {"name": "api_command_help", "arguments": {"query": "get_world_snapshot"}}
            }))
            .await
            .unwrap();
        let help_text = help["result"]["content"][0]["text"].as_str().unwrap();
        let parsed: Value = serde_json::from_str(help_text).unwrap();
        assert_eq!(parsed["count"], 1);
        assert_eq!(parsed["commands"][0]["op"], "get_world_snapshot");
    }

    #[tokio::test]
    async fn mcp_bridge_executes_commands_and_receives_events_over_live_websocket() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let controller = crate::Controller::start(
            "127.0.0.1:19132".parse().unwrap(),
            crate::Login::Offline("McpWsTest".into()),
        );
        let app = crate::web::router(controller, "mcp-secret".into());
        let server = tokio::spawn(async move {
            axum::serve(listener, app).await.unwrap();
        });

        let shared = SharedState::new();
        let ws_task = tokio::spawn(run_ws_loop(
            format!("ws://{addr}/ws"),
            "mcp-secret".into(),
            shared.clone(),
        ));

        for _ in 0..50 {
            if shared.ws_slot.lock().await.is_some() {
                break;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        assert!(
            shared.ws_slot.lock().await.is_some(),
            "MCP bridge should connect over authenticated WebSocket /ws"
        );

        let mut bridge = Bridge {
            client: reqwest::Client::new(),
            // Deliberately invalid HTTP endpoint to prove commands go over /ws, not HTTP fallback.
            endpoint: "http://127.0.0.1:0/command".into(),
            token: "mcp-secret".into(),
            shared: shared.clone(),
            initialized: false,
        };

        let init = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 1,
                "method": "initialize",
                "params": {"protocolVersion": VERSION}
            }))
            .await
            .unwrap();
        assert_eq!(init["result"]["protocolVersion"], VERSION);

        // WebSocket-backed tools/call: ping, api_info, observation, and session error forwarding.
        let ping_reply = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 2,
                "method": "tools/call",
                "params": {"name": "api_ping", "arguments": {}}
            }))
            .await
            .unwrap();
        assert_eq!(ping_reply["result"]["isError"], false);
        let ping_json: Value =
            serde_json::from_str(ping_reply["result"]["content"][0]["text"].as_str().unwrap())
                .unwrap();
        assert_eq!(ping_json["pong"], true);

        let info_res = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 3,
                "method": "resources/read",
                "params": {"uri": "mcbe://api-info"}
            }))
            .await
            .unwrap();
        let info_json: Value =
            serde_json::from_str(info_res["result"]["contents"][0]["text"].as_str().unwrap())
                .unwrap();
        assert!(info_json["operations"].is_array());
        assert_eq!(
            info_json["operations"].as_array().unwrap().len(),
            mcbe_rs_types::command::OPERATIONS.len()
        );

        let obs_res = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 4,
                "method": "resources/read",
                "params": {"uri": "mcbe://observation"}
            }))
            .await
            .unwrap();
        let obs_json: Value =
            serde_json::from_str(obs_res["result"]["contents"][0]["text"].as_str().unwrap())
                .unwrap();
        assert_eq!(obs_json["connected"], false);

        let chat_err = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 5,
                "method": "tools/call",
                "params": {"name": "api_controller", "arguments": {"commands": [{"op":"chat","text":"hello"}]}}
            }))
            .await
            .unwrap();
        assert_eq!(chat_err["result"]["isError"], true);

        let queued = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 6,
                "method": "tools/call",
                "params": {
                    "name": "api_controller",
                    "arguments": {"commands": [{"op":"ping"},{"op":"observation"}]}
                }
            }))
            .await
            .unwrap();
        assert_eq!(queued["result"]["isError"], false);
        let queued_json: Value =
            serde_json::from_str(queued["result"]["content"][0]["text"].as_str().unwrap())
                .unwrap();
        assert_eq!(queued_json["status"], "completed");
        assert_eq!(queued_json["executed_steps"], 2);

        shared.events.lock().await.push(json!({"type":"text_received","text":"queue event"}));
        let events_res = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 7,
                "method": "resources/read",
                "params": {"uri": "mcbe://events"}
            }))
            .await
            .unwrap();
        let events_json: Value =
            serde_json::from_str(events_res["result"]["contents"][0]["text"].as_str().unwrap())
                .unwrap();
        assert_eq!(events_json["latest_seq"], 1);

        ws_task.abort();
        server.abort();
    }

    #[tokio::test]
    async fn mcp_http_streamable_endpoint_supports_chatgpt_gemini_and_sse() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let controller = Controller::start(
            "127.0.0.1:19132".parse().unwrap(),
            crate::Login::Offline("HttpMcpTest".into()),
        );
        let app = crate::web::router(controller, "http-mcp-secret".into());
        let server = tokio::spawn(async move {
            axum::serve(listener, app).await.unwrap();
        });

        let client = reqwest::Client::builder().no_proxy().build().unwrap();
        let url = format!("http://{addr}/mcp");

        // Auth is required on POST/GET/DELETE /mcp, while OPTIONS CORS preflight succeeds for loopback origin.
        let unauth = client
            .post(&url)
            .json(&json!({"jsonrpc":"2.0","id":1,"method":"ping"}))
            .send()
            .await
            .unwrap();
        assert_eq!(unauth.status(), reqwest::StatusCode::UNAUTHORIZED);

        let preflight = client
            .request(reqwest::Method::OPTIONS, &url)
            .header("Origin", "http://127.0.0.1:6274")
            .send()
            .await
            .unwrap();
        assert_eq!(preflight.status(), reqwest::StatusCode::NO_CONTENT);
        assert_eq!(
            preflight
                .headers()
                .get("access-control-allow-origin")
                .and_then(|v| v.to_str().ok()),
            Some("http://127.0.0.1:6274")
        );

        // Initialize negotiates client version and returns Mcp-Session-Id.
        let init_res = client
            .post(&url)
            .bearer_auth("http-mcp-secret")
            .json(&json!({
                "jsonrpc": "2.0",
                "id": 1,
                "method": "initialize",
                "params": {"protocolVersion": "2024-11-05"}
            }))
            .send()
            .await
            .unwrap();
        assert_eq!(init_res.status(), reqwest::StatusCode::OK);
        let session_id = init_res
            .headers()
            .get(MCP_SESSION_HEADER)
            .and_then(|v| v.to_str().ok())
            .unwrap()
            .to_owned();
        let init_json: Value = init_res.json().await.unwrap();
        assert_eq!(init_json["result"]["protocolVersion"], "2024-11-05");

        // Notifications return 202 Accepted cleanly.
        let note_res = client
            .post(&url)
            .bearer_auth("http-mcp-secret")
            .header(MCP_SESSION_HEADER, &session_id)
            .json(&json!({"jsonrpc":"2.0","method":"notifications/initialized"}))
            .send()
            .await
            .unwrap();
        assert_eq!(note_res.status(), reqwest::StatusCode::ACCEPTED);

        // Stateless HTTP client (without initialize / Mcp-Session-Id) + explicit null optional params.
        let tools_res: Value = client
            .post(&url)
            .bearer_auth("http-mcp-secret")
            .json(&json!({"jsonrpc":"2.0","id":2,"method":"tools/list"}))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        let tools = tools_res["result"]["tools"].as_array().unwrap();
        assert_eq!(tools.len(), MCP_TOOL_NAMES.len());
        let names = tools.iter().filter_map(|tool| tool["name"].as_str()).collect::<HashSet<_>>();
        let expected = MCP_TOOL_NAMES.iter().copied().collect::<HashSet<_>>();
        assert_eq!(names, expected);

        let obs_call: Value = client
            .post(&url)
            .bearer_auth("http-mcp-secret")
            .json(&json!({
                "jsonrpc": "2.0",
                "id": 3,
                "method": "tools/call",
                "params": {"name": "api_controller", "arguments": {"commands":[{"op":"observation"}]}}
            }))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(obs_call["result"]["isError"], false);

        // Explicit null optional keys on scan_blocks/raycast do not fail strict Command parsing.
        let raycast_nulls: Value = client
            .post(&url)
            .bearer_auth("http-mcp-secret")
            .json(&json!({
                "jsonrpc": "2.0",
                "id": 4,
                "method": "tools/call",
                "params": {"name": "api_controller", "arguments": {"commands":[{"op":"raycast","max_distance":null}]}}
            }))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        // Returns clean tool response (either result or domain session error, never JSON-RPC -32602).
        assert!(raycast_nulls["error"].is_null());

        // Batch JSON-RPC request works cleanly.
        let batch_res: Value = client
            .post(&url)
            .bearer_auth("http-mcp-secret")
            .json(&json!([
                {"jsonrpc":"2.0","id":10,"method":"ping"},
                {"jsonrpc":"2.0","id":11,"method":"resources/list"}
            ]))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(batch_res.as_array().unwrap().len(), 2);

        // POST /mcp with SSE-only Accept returns text/event-stream message frame.
        let sse_post = client
            .post(&url)
            .bearer_auth("http-mcp-secret")
            .header("Accept", "text/event-stream")
            .json(&json!({"jsonrpc":"2.0","id":12,"method":"ping"}))
            .send()
            .await
            .unwrap();
        assert!(
            sse_post
                .headers()
                .get("content-type")
                .and_then(|v| v.to_str().ok())
                .unwrap_or("")
                .starts_with("text/event-stream")
        );
        let sse_body = sse_post.text().await.unwrap();
        assert!(sse_body.contains("event: message\ndata: "));

        // GET /mcp rejects non-SSE Accept with 405, accepts SSE stream otherwise.
        let bad_get = client
            .get(&url)
            .bearer_auth("http-mcp-secret")
            .header("Accept", "application/json")
            .send()
            .await
            .unwrap();
        assert_eq!(bad_get.status(), reqwest::StatusCode::METHOD_NOT_ALLOWED);

        let sse_get = client
            .get(&url)
            .bearer_auth("http-mcp-secret")
            .header("Accept", "text/event-stream")
            .send()
            .await
            .unwrap();
        assert_eq!(sse_get.status(), reqwest::StatusCode::OK);
        assert!(
            sse_get
                .headers()
                .get("content-type")
                .and_then(|v| v.to_str().ok())
                .unwrap_or("")
                .starts_with("text/event-stream")
        );

        let del = client
            .delete(&url)
            .bearer_auth("http-mcp-secret")
            .header(MCP_SESSION_HEADER, &session_id)
            .send()
            .await
            .unwrap();
        assert_eq!(del.status(), reqwest::StatusCode::NO_CONTENT);

        server.abort();
    }

    #[tokio::test]
    async fn mcp_exposes_four_api_tools_and_executes_controller_queues() {
        let required_tools = ["api_ping", "api_controller", "api_command_help", "api_disconnect"];

        let listed = tool_list();
        let tools = listed["tools"].as_array().expect("tools array");
        let names: std::collections::HashSet<&str> = tools
            .iter()
            .filter_map(|t| t["name"].as_str())
            .collect();
        for name in required_tools {
            assert!(names.contains(name), "missing requested MCP tool: {name}");
        }

        // Verify live MCP calls for get_debug_state, get_action_result, and subscribe_events
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let controller = Controller::start(
            "127.0.0.1:19132".parse().unwrap(),
            crate::Login::Offline("McpAll64".into()),
        );
        let app = crate::web::router_with_auth(controller, None);
        let server = tokio::spawn(async move {
            axum::serve(listener, app).await.unwrap();
        });
        let client = reqwest::Client::builder().no_proxy().build().unwrap();
        let url = format!("http://{addr}/mcp");

        let help: Value = client
            .post(&url)
            .json(&json!({
                "jsonrpc":"2.0","id":1,"method":"tools/call",
                "params":{"name":"api_command_help","arguments":{"query":"get_world_snapshot"}}
            }))
            .send().await.unwrap().json().await.unwrap();
        assert_eq!(help["result"]["isError"], false);
        let help_json: Value = serde_json::from_str(help["result"]["content"][0]["text"].as_str().unwrap()).unwrap();
        assert_eq!(help_json["commands"][0]["op"], "get_world_snapshot");

        let ping: Value = client
            .post(&url)
            .json(&json!({
                "jsonrpc":"2.0","id":2,"method":"tools/call",
                "params":{"name":"api_ping","arguments":{}}
            }))
            .send().await.unwrap().json().await.unwrap();
        assert_eq!(ping["result"]["isError"], false);
        let ping_json: Value = serde_json::from_str(ping["result"]["content"][0]["text"].as_str().unwrap()).unwrap();
        assert_eq!(ping_json["pong"], true);

        let queue: Value = client
            .post(&url)
            .json(&json!({
                "jsonrpc":"2.0","id":3,"method":"tools/call",
                "params":{"name":"api_controller","arguments":{"commands":[{"op":"ping"},{"op":"observation"}]}}
            }))
            .send().await.unwrap().json().await.unwrap();
        assert_eq!(queue["result"]["isError"], false);
        let queue_json: Value = serde_json::from_str(queue["result"]["content"][0]["text"].as_str().unwrap()).unwrap();
        assert_eq!(queue_json["status"], "completed");
        assert_eq!(queue_json["executed_steps"], 2);
        assert_eq!(queue_json["total_steps"], 2);

        let disconnect: Value = client
            .post(&url)
            .json(&json!({
                "jsonrpc":"2.0","id":4,"method":"tools/call",
                "params":{"name":"api_disconnect","arguments":{}}
            }))
            .send().await.unwrap().json().await.unwrap();
        assert_eq!(disconnect["result"]["isError"], false);

        server.abort();
    }

    #[test]
    fn custom_prompts_parse_render_and_roundtrip() {
        let array_json = r#"[
            {
                "name": "build_house",
                "description": "Build a small shelter",
                "prompt": "Build a {{size}} house with {{material}}.",
                "arguments": [
                    { "name": "size", "description": "House size", "required": false, "default": "small" },
                    { "name": "material", "description": "Block type", "required": true }
                ]
            },
            {
                "name": "bad name!",
                "prompt": "Should be ignored"
            }
        ]"#;
        let parsed = parse_custom_prompts_json(array_json);
        assert_eq!(parsed.len(), 1);
        assert_eq!(parsed[0].name, "build_house");

        let rendered = render_custom_prompt_template(
            &parsed[0],
            &json!({"material": "oak_planks"}),
        );
        assert_eq!(rendered, "Build a small house with oak_planks.");

        let rendered_override = render_custom_prompt_template(
            &parsed[0],
            &json!({"size": "large", "material": "stone_bricks"}),
        );
        assert_eq!(rendered_override, "Build a large house with stone_bricks.");

        let temp_path = std::env::temp_dir().join(format!(
            "mcbe-rs-custom-prompts-test-{}.json",
            Uuid::new_v4()
        ));
        save_custom_prompts_to_path(&temp_path, &parsed).unwrap();
        let reloaded = read_custom_prompts_from_path(&temp_path);
        let _ = std::fs::remove_file(&temp_path);
        assert_eq!(reloaded.len(), 1);
        assert_eq!(reloaded[0].name, "build_house");
        assert_eq!(reloaded[0].prompt, "Build a {{size}} house with {{material}}.");
    }

    #[test]
    fn api_controller_supports_equipment_operations() {
        let mut args = serde_json::Map::new();
        args.insert(
            "commands".into(),
            json!([
                {"op": "get_entity_equipment"},
                {"op": "equip_armor", "slot": 0, "armor_slot": "head"},
                {"op": "equip_item", "item": "diamond_chestplate", "target": "torso"},
                {"op": "equip_item", "item": "shield", "target": "offhand"},
                {"op": "equip_best_weapon"},
                {"op": "unequip_item", "target": "head"},
                {"op": "unequip_item", "target": "offhand", "slot": 12}
            ]),
        );
        let cmd = build_api_controller_queue(&args).expect("equipment ops should queue cleanly");
        let serialized = serde_json::to_value(cmd).unwrap();
        let steps = serialized["steps"].as_array().unwrap();
        assert_eq!(steps.len(), 7);
        assert_eq!(steps[5]["op"], "unequip_item");
        assert_eq!(steps[5]["target"], "head");
        assert!(steps[5].get("slot").is_none() || steps[5]["slot"].is_null());
        assert_eq!(steps[6]["slot"], 12);
    }

    #[tokio::test]
    async fn api_controller_compact_mode_reduces_payload_and_hides_auto_aim() {
        let controller = Controller::start(
            "127.0.0.1:19132".parse().unwrap(),
            crate::Login::Offline("CompactBot".into()),
        );
        let state = McpHttpState::new(controller);
        let backend = CommandBackend::Direct(&state);
        let mut initialized = true;

        let commands: Vec<Value> = (0..16).map(|_| json!({"op": "ping"})).collect();
        let full_reply = handle_rpc(
            &backend,
            &mut initialized,
            false,
            json!({
                "jsonrpc": "2.0",
                "id": 1,
                "method": "tools/call",
                "params": {
                    "name": "api_controller",
                    "arguments": { "commands": commands.clone(), "compact": false }
                }
            }),
        )
        .await
        .unwrap();
        let compact_reply = handle_rpc(
            &backend,
            &mut initialized,
            false,
            json!({
                "jsonrpc": "2.0",
                "id": 2,
                "method": "tools/call",
                "params": {
                    "name": "api_controller",
                    "arguments": { "commands": commands, "compact": true }
                }
            }),
        )
        .await
        .unwrap();

        let full_text = full_reply["result"]["content"][0]["text"].as_str().unwrap();
        let compact_text = compact_reply["result"]["content"][0]["text"].as_str().unwrap();
        assert_eq!(compact_reply["result"]["isError"], false);
        assert!(
            compact_text.len() < full_text.len(),
            "expected compact payload ({}) < full payload ({})",
            compact_text.len(),
            full_text.len()
        );

        // Verify auto-inserted aim step omission when auto_aim_indices marks index 0.
        let synthetic = json!({
            "completed": true,
            "status": "completed",
            "steps": [
                {"index": 0, "op": "look_at", "status": "completed", "duration_ms": 0, "result": {"accepted": true}},
                {"index": 1, "op": "place_block", "status": "completed", "duration_ms": 1, "result": {"accepted": true}}
            ]
        });
        let compacted = compact_controller_queue_result(synthetic, &[0]);
        assert_eq!(compacted["ok"], true);
        let steps = compacted["steps"].as_array().unwrap();
        assert_eq!(steps.len(), 1);
        assert_eq!(steps[0]["op"], "place_block");
        assert_eq!(steps[0]["ok"], true);
    }

    #[tokio::test]
    async fn api_controller_batch_direct_dispatch_executes_owner_batch_in_one_hop() {
        let controller = Controller::start(
            "127.0.0.1:19132".parse().unwrap(),
            crate::Login::Offline("BatchBot".into()),
        );
        let state = McpHttpState::new(controller);
        let backend = CommandBackend::Direct(&state);
        let mut initialized = true;

        let commands: Vec<Value> = (0..16)
            .map(|i| if i % 2 == 0 { json!({"op": "ping"}) } else { json!({"op": "observation"}) })
            .collect();
        let started = Instant::now();
        let reply = handle_rpc(
            &backend,
            &mut initialized,
            false,
            json!({
                "jsonrpc": "2.0",
                "id": 10,
                "method": "tools/call",
                "params": {
                    "name": "api_controller",
                    "arguments": { "commands": commands, "compact": true }
                }
            }),
        )
        .await
        .unwrap();
        let elapsed_us = started.elapsed().as_micros();
        eprintln!("api_controller_16_step_batch_direct_us={elapsed_us}");
        assert_eq!(reply["result"]["isError"], false);
        let body: Value =
            serde_json::from_str(reply["result"]["content"][0]["text"].as_str().unwrap()).unwrap();
        assert_eq!(body["ok"], true);
        assert_eq!(body["steps"].as_array().unwrap().len(), 16);
    }

    #[test]
    fn mcp_annotations_and_streamlined_ops_and_building_helpers() {
        let listed = tool_list();
        let tools = listed["tools"].as_array().unwrap();
        for tool_name in ["api_ping", "api_command_help"] {
            let tool = tools
                .iter()
                .find(|t| t["name"] == tool_name)
                .expect("tool should exist");
            assert_eq!(tool["annotations"]["readOnlyHint"], true);
            assert_eq!(tool["annotations"]["destructiveHint"], false);
        }

        let help = controller_command_help(None);
        let ops: HashSet<&str> = help["commands"]
            .as_array()
            .unwrap()
            .iter()
            .filter_map(|c| c["op"].as_str())
            .collect();
        assert!(
            (50..=66).contains(&ops.len()),
            "expected streamlined AI ops in 50..=66, got {}",
            ops.len()
        );
        assert!(ops.contains("place_block_at"));
        assert!(ops.contains("scan_layer"));
        assert!(!ops.contains("get_player_position"));
        assert!(!ops.contains("scan_blocks"));
        assert!(!ops.contains("get_world_info"));
        assert!(!ops.contains("cancel_all_actions"));
        assert!(!ops.contains("player_list"));
        assert!(!ops.contains("get_container_contents"));

        // Building helpers: place_block_at, scan_layer, mine with wait=true, place_block with default face/click
        let req = serde_json::from_value::<serde_json::Map<String, Value>>(json!({
            "commands": [
                {"op": "place_block_at", "position": [1, 65, 2], "item": "cherry_planks"},
                {"op": "place_block", "position": [1, 64, 2], "slot": 0},
                {"op": "mine", "position": [1, 65, 2], "wait": true, "timeout_ms": 5000},
                {"op": "scan_layer", "y": 65, "radius": 8}
            ]
        }))
        .unwrap();
        let plan = build_api_controller_queue_plan(&req, false)
            .expect("building helpers should validate cleanly");
        assert!(plan.typed_steps.iter().any(|(op, _)| op == "place_block_at"));
        assert!(plan.typed_steps.iter().any(|(op, _)| op == "scan_layer"));
    }
}
