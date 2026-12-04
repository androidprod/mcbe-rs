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
use serde_json::{Value, json};
use std::collections::{HashMap, HashSet, VecDeque};
use std::convert::Infallible;
use std::net::SocketAddr;
use std::sync::Arc;
use std::time::Duration;
use tokio::io::{AsyncBufReadExt, AsyncReadExt, AsyncWriteExt, BufReader};
use tokio::sync::{Mutex, Notify, broadcast::error::RecvError, oneshot};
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
const MCP_SESSION_HEADER: &str = "mcp-session-id";
const LAST_EVENT_ID_HEADER: &str = "last-event-id";

const TOOLS: &[(&str, &str)] = &[
    ("api_info", "Inspect API version, Bedrock protocol, schemas, and supported operations."),
    ("ping", "Liveness ping over the API transport (no Bedrock login required)."),
    ("status", "Read full session status including terrain voxel sample, vitals, inventory, and actors."),
    ("observation", "Read lightweight session observation (position, vitals, inventory, actors) without terrain dump."),
    ("connect", "Log in to the configured Bedrock server."),
    ("disconnect", "Close the current bot session."),
    ("reconnect", "Disconnect and log in again."),
    ("clear_account", "Disconnect and clear the cached local authentication token."),
    ("terrain", "Read the initialized world's decoded local terrain voxel grid."),
    ("block_state", "Look up a V2225 registered block state by unsigned 32-bit runtime_id."),
    ("get_block", "Inspect a loaded block at [x,y,z] including collision boxes and break duration."),
    ("scan_blocks", "Scan nearby loaded non-air blocks, optionally filtered by block name."),
    ("raycast", "Cast a ray along the current view direction against blocks and actors."),
    ("walk", "Request a short walk along world Z (signed blocks)."),
    ("walk_x", "Walk east (positive) or west (negative) in blocks."),
    ("plan_path", "Plan a route around obstacles on retained level ground without moving. Target is a feet block [x,y,z]."),
    ("navigate", "Follow a route through known level ground, or omit target to read progress. Use stop to cancel."),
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
    ("place_block", "Place the selected block against a target block face."),
    ("use_item", "Use or start charging the held item in air (bow/food/shield) or interact with a block."),
    ("release_item", "Release or consume a charged held item (shoot bow, throw trident, finish eating)."),
    ("mine", "Start, abort, or finish mining a block."),
    ("attack", "Attack a tracked nearby actor by runtime_id."),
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
    ("craft", "List known crafting recipes or craft an item / recipe_network_id from held ingredients."),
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
            | "get_chunks"
            | "get_biome"
            | "get_scoreboard"
            | "get_entity_attributes"
            | "get_entity_equipment"
            | "get_world_time"
            | "get_dimension"
            | "get_block_entities"
            | "get_nearby_entities"
            | "get_effects"
            | "get_world_state"
            | "find_end_crystals"
            | "check_dragon_defeated"
            | "poll_events"
            | "wait_for_event"
    )
}

fn negotiate_protocol(requested: Option<&str>) -> &'static str {
    requested
        .and_then(|req| SUPPORTED_VERSIONS.iter().copied().find(|v| *v == req))
        .unwrap_or(VERSION)
}

fn tool_list() -> Value {
    let tools: Vec<_> = TOOLS
        .iter()
        .map(|(name, description)| {
            let (props, required) = match *name {
                "block_state" => (
                    json!({"runtime_id":{"type":"integer","minimum":0,"description":"Unsigned 32-bit V2225 registered block runtime hash"}}),
                    json!(["runtime_id"]),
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
                "plan_path" | "navigate" => (
                    json!({"target":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3}}),
                    if *name == "plan_path" { json!(["target"]) } else { json!([]) },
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
                        "slot":{"type":"integer","minimum":0,"maximum":35}
                    }),
                    json!(["target","slot"]),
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
                        "face":{"type":"integer","minimum":0,"maximum":5,"description":"Clicked block face: 0=bottom, 1=top, 2=north, 3=south, 4=west, 5=east"},
                        "click":{"type":"array","items":{"type":"number"},"minItems":3,"maxItems":3,"description":"Block-relative click offset [dx, dy, dz] in 0..1"},
                        "slot":{"type":"integer","minimum":0,"maximum":8,"description":"Hotbar slot 0..8"}
                    }),
                    json!(["position","face","click","slot"]),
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
                        "phase":{"type":"string","enum":["start","abort","finish"],"description":"Mining lifecycle phase"},
                        "position":{"type":"array","items":{"type":"integer"},"minItems":3,"maxItems":3,"description":"Target block [x, y, z]"},
                        "face":{"type":"integer","minimum":0,"maximum":5,"description":"Target block face: 0=bottom, 1=top, 2=north, 3=south, 4=west, 5=east"}
                    }),
                    json!(["phase","position","face"]),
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

fn prompt_list() -> Value {
    json!({
        "prompts": [
            {
                "name": "pvp_combat",
                "description": "Bedrock PvP combat decision loop using inventory, equipment, tracking, effects, and healing tools.",
                "arguments": [
                    {
                        "name": "target",
                        "description": "Optional opponent player name or runtime_id to focus",
                        "required": false
                    }
                ]
            },
            {
                "name": "ender_dragon_fight",
                "description": "End dimension Ender Dragon fight loop: crystal destruction, dragon tracking, slow-falling/healing, and defeat detection.",
                "arguments": []
            },
            {
                "name": "survival_preparation",
                "description": "Prepare gear, food, and crafted supplies with verified inventory synchronization.",
                "arguments": []
            }
        ]
    })
}

fn prompt_get(name: &str, args: &Value) -> Option<Value> {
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
}

impl SharedState {
    fn new() -> Arc<Self> {
        Arc::new(Self {
            ws_slot: Mutex::new(None),
            events: Mutex::new(EventBuffer::default()),
            event_notify: Notify::new(),
        })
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

/// Shared Streamable HTTP MCP state embedded in the main HTTP router (`/mcp`).
#[derive(Clone)]
pub struct McpHttpState {
    controller: Controller,
    events: Arc<Mutex<EventBuffer>>,
    event_notify: Arc<Notify>,
    sessions: Arc<Mutex<HashSet<String>>>,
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
        }
    }

    async fn call_command(&self, cmd: Command) -> (bool, Value) {
        match self.controller.call(cmd).await {
            Ok(val) => (false, val),
            Err(err) => {
                let code = match err.downcast_ref::<Failure>() {
                    Some(Failure::Input) => "invalid_input",
                    Some(Failure::NotFound) => "not_found",
                    Some(Failure::Unavailable) => "unavailable",
                    Some(Failure::Login) => "login_failed",
                    None => "session_error",
                };
                (true, json!({"code": code, "error": err.to_string()}))
            }
        }
    }
}

enum CommandBackend<'a> {
    Direct(&'a McpHttpState),
    Bridge {
        client: &'a reqwest::Client,
        endpoint: &'a str,
        token: &'a str,
        shared: &'a SharedState,
    },
}

impl<'a> CommandBackend<'a> {
    fn event_bus(&self) -> (&Mutex<EventBuffer>, &Notify) {
        match self {
            Self::Direct(state) => (&state.events, &state.event_notify),
            Self::Bridge { shared, .. } => (&shared.events, &shared.event_notify),
        }
    }

    async fn call_api_command(&self, cmd_val: Value) -> (bool, Value) {
        match self {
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
        }
    }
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
                    "prompts": { "listChanged": false }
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
                .filter(|n| TOOLS.iter().any(|(t, _)| t == n))
            else {
                return Some(error(id, -32602, "unknown tool"));
            };
            let Ok(args) = sanitize_tool_arguments(params.get("arguments")) else {
                return Some(error(id, -32602, "invalid tool arguments"));
            };
            let (events, event_notify) = backend.event_bus();
            if name == "poll_events" {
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
            } else {
                let mut cmd_args = args;
                cmd_args.insert("op".into(), json!(name));
                let cmd = Value::Object(cmd_args);
                if serde_json::from_value::<Command>(cmd.clone()).is_err() {
                    return Some(error(id, -32602, "invalid tool arguments"));
                }
                let (failed, val) = backend.call_api_command(cmd).await;
                json!({"isError":failed,"content":[{"type":"text","text":val.to_string()}]})
            }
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
            if let Ok(Ok(res)) = tokio::time::timeout(Duration::from_secs(60), rx).await {
                return res;
            }
            conn.pending.lock().await.remove(&id);
            return (true, json!({"error":"WebSocket command timed out"}));
        }
        conn.pending.lock().await.remove(&id);
    }

    // Fallback to HTTP /command when WebSocket is not yet open (e.g. unit test mocks or cold start)
    let http_res: Result<(bool, Value)> = async {
        let res = client
            .post(endpoint)
            .bearer_auth(token)
            .json(&cmd)
            .send()
            .await?;
        let failed = !res.status().is_success();
        let status = res.status();
        let raw = res
            .json::<Value>()
            .await
            .unwrap_or_else(|_| json!({"error":status.to_string()}));
        let val = if !failed {
            raw.get("result").cloned().unwrap_or(raw)
        } else {
            raw
        };
        Ok((failed, val))
    }
    .await;
    http_res.unwrap_or_else(|_| (true, json!({"error":"API service unavailable"})))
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
    let mut output = tokio::io::stdout();
    let mut line = Vec::new();
    loop {
        line.clear();
        if (&mut input)
            .take(65537)
            .read_until(b'\n', &mut line)
            .await?
            == 0
        {
            ws_task.abort();
            return Ok(());
        }
        ensure!(line.len() <= 65536, "MCP message too large");
        let reply = match serde_json::from_slice(&line) {
            Ok(value) => bridge.handle(value).await,
            Err(_) => Some(error(&Value::Null, -32700, "parse error")),
        };
        if let Some(reply) = reply {
            output.write_all(reply.to_string().as_bytes()).await?;
            output.write_all(b"\n").await?;
            output.flush().await?;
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
    fn mcp_tools_cover_every_websocket_operation() {
        let listed: Vec<&str> = TOOLS.iter().map(|(name, _)| *name).collect();
        for op in mcbe_rs_types::command::OPERATIONS {
            assert!(
                listed.contains(op),
                "MCP TOOLS missing WebSocket API operation '{op}'"
            );
        }
        assert!(listed.contains(&"poll_events"));
        assert!(listed.contains(&"wait_for_event"));
        let schema_list = tool_list();
        assert_eq!(schema_list["tools"].as_array().unwrap().len(), TOOLS.len());
    }

    #[tokio::test]
    async fn mcp_bridge_handles_initialize_resources_and_event_polling() {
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
        assert_eq!(prompts["result"]["prompts"].as_array().unwrap().len(), 3);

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
        for expected in [
            "equip_item",
            "track_entity",
            "consume_item",
            "get_world_state",
            "find_end_crystals",
            "track_ender_dragon",
            "check_dragon_defeated",
        ] {
            assert!(tool_names.contains(&expected), "missing MCP tool {expected}");
        }

        bridge.shared.events.lock().await.push(json!({"type": "vitals_changed", "vitals": {"health": 18}}));
        let poll = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 3,
                "method": "tools/call",
                "params": {"name": "poll_events", "arguments": {"types": ["vitals_changed"]}}
            }))
            .await
            .unwrap();
        let text = poll["result"]["content"][0]["text"].as_str().unwrap();
        let parsed: Value = serde_json::from_str(text).unwrap();
        assert_eq!(parsed["latest_seq"], 1);
        assert_eq!(parsed["events"][0]["event"]["type"], "vitals_changed");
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
                "params": {"name": "ping"}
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
                "params": {"name": "chat", "arguments": {"text": "hello"}}
            }))
            .await
            .unwrap();
        assert_eq!(chat_err["result"]["isError"], true);

        // wait_for_event wakes promptly when an event is pushed into SharedState.
        let shared_push = shared.clone();
        tokio::spawn(async move {
            tokio::time::sleep(Duration::from_millis(30)).await;
            shared_push.events.lock().await.push(json!({
                "type": "text_received",
                "text": "mcp-ws-event"
            }));
            shared_push.event_notify.notify_waiters();
        });
        let waited = bridge
            .handle(json!({
                "jsonrpc": "2.0",
                "id": 6,
                "method": "tools/call",
                "params": {
                    "name": "wait_for_event",
                    "arguments": {"since_seq": 0, "timeout_ms": 1000, "types": ["text_received"]}
                }
            }))
            .await
            .unwrap();
        let waited_json: Value =
            serde_json::from_str(waited["result"]["content"][0]["text"].as_str().unwrap())
                .unwrap();
        assert_eq!(waited_json["matched"], true);
        assert_eq!(waited_json["events"][0]["event"]["text"], "mcp-ws-event");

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
        assert_eq!(tools.len(), TOOLS.len());
        assert_eq!(
            tools
                .iter()
                .find(|t| t["name"] == "observation")
                .unwrap()["annotations"]["readOnlyHint"],
            true
        );

        let obs_call: Value = client
            .post(&url)
            .bearer_auth("http-mcp-secret")
            .json(&json!({
                "jsonrpc": "2.0",
                "id": 3,
                "method": "tools/call",
                "params": {"name": "observation", "arguments": null}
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
                "params": {"name": "raycast", "arguments": {"max_distance": null}}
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
}
