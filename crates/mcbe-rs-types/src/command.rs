//! High-level control commands shared across HTTP, WebSocket, MCP, and Tauri frontends.

use serde::{Deserialize, Deserializer, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum MinePhase {
    Start,
    Abort,
    Finish,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ArmorSlot {
    Head,
    Torso,
    Legs,
    Feet,
}

impl ArmorSlot {
    pub const fn index(self) -> usize {
        match self {
            Self::Head => 0,
            Self::Torso => 1,
            Self::Legs => 2,
            Self::Feet => 3,
        }
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Head => "head",
            Self::Torso => "torso",
            Self::Legs => "legs",
            Self::Feet => "feet",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum EquipTarget {
    MainHand,
    Offhand,
    Head,
    Torso,
    Legs,
    Feet,
}

/// Modes with explicit start and stop flags in PlayerAuthInput.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Locomotion {
    Flight,
    Swim,
    Glide,
}

/// Supported result-producing workstations.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum StationAction {
    Enchant,
    Grindstone,
    Anvil,
    Trade,
}

#[derive(Clone, Debug, Serialize)]
#[serde(tag = "op", rename_all = "snake_case")]
pub enum Command {
    ApiInfo,
    Ping,
    Status,
    Observation,
    Connect,
    Disconnect,
    Reconnect,
    ClearAccount,
    Terrain,
    BlockState { runtime_id: u32 },
    GetBlock { position: [i32; 3] },
    ScanBlocks {
        center: Option<[i32; 3]>,
        radius: Option<u8>,
        height: Option<u8>,
        filter: Option<String>,
        limit: Option<u16>,
    },
    Raycast { max_distance: Option<f32> },
    Walk { distance: f32 },
    WalkX { distance: f32 },
    Drive {
        x: f32,
        z: f32,
        pitch: f32,
        yaw: f32,
        #[serde(default)]
        sprint: bool,
        #[serde(default)]
        sneak: bool,
    },
    Look { pitch: f32, yaw: f32 },
    LookAt { target: [f32; 3] },
    LookAtActor {
        runtime_id: String,
        #[serde(default)]
        lead_ticks: Option<f32>,
        #[serde(default)]
        projectile_speed: Option<f32>,
        #[serde(default)]
        projectile_gravity: Option<f32>,
    },
    Jump,
    SetAutoJump { enabled: bool },
    Stop,
    ResyncInventory {
        wait: Option<bool>,
        timeout_ms: Option<u64>,
    },
    SelectHotbar { slot: u8 },
    MoveInventory { from: u8, to: u8 },
    TransferInventory { from: u8, to: u8, count: u8 },
    PlayerInfo { name: Option<String>, runtime_id: Option<String> },
    PlayerList,
    GiveItem { name: String, slot: Option<u8>, count: Option<u8> },
    GetChunks { column: Option<[i32; 2]> },
    GetScoreboard { objective: Option<String> },
    ExecuteCommand { command: String },
    GetItemInfo { slot: u8, area: Option<String> },
    GetContainer,
    CloseContainer,
    TransferContainer { inventory_slot: u8, container_slot: u8, to_container: bool, count: u8 },
    PlanPath { target: [i32; 3] },
    Navigate { target: Option<[i32; 3]> },
    GetBiome { position: [i32; 3] },
    RequestSubChunk { position: [i32; 3] },
    RideActor { runtime_id: String },
    Dismount,
    EquipBestWeapon,
    AttackNearest { category: Option<String>, cooldown_ms: Option<u64>, auto_equip: Option<bool> },
    SetLocomotion { mode: Locomotion, enabled: bool },
    DriveFlight { x: f32, y: f32, z: f32, pitch: f32, yaw: f32 },
    DriveSwim { x: f32, y: f32, z: f32, pitch: f32, yaw: f32 },
    DriveClimb { x: f32, y: f32, z: f32, pitch: f32, yaw: f32 },
    UnequipItem { target: EquipTarget, slot: u8 },
    UseStation { action: StationAction, destination_slot: u8, option_id: Option<u32>, name: Option<String> },
    DriveVehicle { forward: f32, turn: f32, pitch: f32, yaw: f32 },
    SteerGlide { pitch: f32, yaw: f32 },
    GetPlayerInventory { name: Option<String>, runtime_id: Option<String> },
    RepeatInteract { runtime_id: String, count: u8, interval_ms: Option<u64> },
    PlaceBlock { position: [i32; 3], face: u8, click: [f32; 3], slot: u8 },
    UseItem {
        slot: Option<u8>,
        position: Option<[i32; 3]>,
        face: Option<u8>,
        click: Option<[f32; 3]>,
    },
    ReleaseItem {
        slot: Option<u8>,
        consume: Option<bool>,
    },
    Mine { phase: MinePhase, position: [i32; 3], face: u8 },
    Attack { runtime_id: String },
    InteractActor { runtime_id: String },
    Chat { text: String },
    GetInventory,
    EquipArmor {
        slot: u8,
        armor_slot: Option<ArmorSlot>,
    },
    Craft {
        item: Option<String>,
        recipe_network_id: Option<u32>,
        count: Option<u8>,
        destination_slot: Option<u8>,
        filter: Option<String>,
    },
    DropItem {
        slot: Option<u8>,
        count: Option<u8>,
        randomly: Option<bool>,
    },
    PickupItems {
        radius: Option<f32>,
        runtime_id: Option<String>,
    },
    GetEntityAttributes {
        runtime_id: Option<String>,
    },
    GetEntityEquipment {
        runtime_id: Option<String>,
    },
    GetWorldTime,
    GetDimension,
    GetBlockEntities {
        center: Option<[i32; 3]>,
        radius: Option<u8>,
        filter: Option<String>,
        limit: Option<u16>,
    },
    GetNearbyEntities {
        radius: Option<f32>,
        category: Option<String>,
        kind: Option<String>,
        include_items: Option<bool>,
        limit: Option<u16>,
    },
    GetEffects {
        runtime_id: Option<String>,
    },
    EquipItem {
        slot: Option<u8>,
        item: Option<String>,
        target: Option<EquipTarget>,
        hotbar_slot: Option<u8>,
    },
    TrackEntity {
        runtime_id: Option<String>,
        clear: Option<bool>,
        aim: Option<bool>,
        lead_ticks: Option<f32>,
        projectile_speed: Option<f32>,
        projectile_gravity: Option<f32>,
    },
    ConsumeItem {
        slot: Option<u8>,
        item: Option<String>,
        wait: Option<bool>,
        use_duration_ms: Option<u64>,
    },
    GetWorldState,
    FindEndCrystals {
        radius: Option<f32>,
    },
    TrackEnderDragon {
        aim: Option<bool>,
        lead_ticks: Option<f32>,
        projectile_speed: Option<f32>,
        projectile_gravity: Option<f32>,
    },
    CheckDragonDefeated,
}

// Internally tagged unit variants in serde ignore `deny_unknown_fields`, so we
// deserialize via empty-struct variants first and convert into `Command`.
#[derive(Deserialize)]
#[serde(tag = "op", rename_all = "snake_case", deny_unknown_fields)]
enum StrictCommand {
    ApiInfo {},
    Ping {},
    Status {},
    Observation {},
    Connect {},
    Disconnect {},
    Reconnect {},
    ClearAccount {},
    Terrain {},
    BlockState { runtime_id: u32 },
    GetBlock { position: [i32; 3] },
    ScanBlocks {
        #[serde(default)]
        center: Option<[i32; 3]>,
        #[serde(default)]
        radius: Option<u8>,
        #[serde(default)]
        height: Option<u8>,
        #[serde(default)]
        filter: Option<String>,
        #[serde(default)]
        limit: Option<u16>,
    },
    Raycast {
        #[serde(default)]
        max_distance: Option<f32>,
    },
    Walk { distance: f32 },
    WalkX { distance: f32 },
    Drive {
        x: f32,
        z: f32,
        pitch: f32,
        yaw: f32,
        #[serde(default)]
        sprint: bool,
        #[serde(default)]
        sneak: bool,
    },
    Look { pitch: f32, yaw: f32 },
    LookAt { target: [f32; 3] },
    LookAtActor {
        runtime_id: String,
        #[serde(default)]
        lead_ticks: Option<f32>,
        #[serde(default)]
        projectile_speed: Option<f32>,
        #[serde(default)]
        projectile_gravity: Option<f32>,
    },
    Jump {},
    SetAutoJump { enabled: bool },
    Stop {},
    ResyncInventory {
        #[serde(default)]
        wait: Option<bool>,
        #[serde(default)]
        timeout_ms: Option<u64>,
    },
    SelectHotbar { slot: u8 },
    MoveInventory { from: u8, to: u8 },
    TransferInventory { from: u8, to: u8, count: u8 },
    PlayerInfo { name: Option<String>, runtime_id: Option<String> },
    PlayerList {},
    GiveItem { name: String, slot: Option<u8>, count: Option<u8> },
    GetChunks { column: Option<[i32; 2]> },
    GetScoreboard { objective: Option<String> },
    ExecuteCommand { command: String },
    GetItemInfo { slot: u8, area: Option<String> },
    GetContainer {},
    CloseContainer {},
    TransferContainer { inventory_slot: u8, container_slot: u8, to_container: bool, count: u8 },
    PlanPath { target: [i32; 3] },
    Navigate { target: Option<[i32; 3]> },
    GetBiome { position: [i32; 3] },
    RequestSubChunk { position: [i32; 3] },
    RideActor { runtime_id: String },
    Dismount {},
    EquipBestWeapon {},
    AttackNearest { category: Option<String>, cooldown_ms: Option<u64>, auto_equip: Option<bool> },
    SetLocomotion { mode: Locomotion, enabled: bool },
    DriveFlight { x: f32, y: f32, z: f32, pitch: f32, yaw: f32 },
    DriveSwim { x: f32, y: f32, z: f32, pitch: f32, yaw: f32 },
    DriveClimb { x: f32, y: f32, z: f32, pitch: f32, yaw: f32 },
    UnequipItem { target: EquipTarget, slot: u8 },
    UseStation { action: StationAction, destination_slot: u8, option_id: Option<u32>, name: Option<String> },
    DriveVehicle { forward: f32, turn: f32, pitch: f32, yaw: f32 },
    SteerGlide { pitch: f32, yaw: f32 },
    GetPlayerInventory { name: Option<String>, runtime_id: Option<String> },
    RepeatInteract { runtime_id: String, count: u8, interval_ms: Option<u64> },
    PlaceBlock { position: [i32; 3], face: u8, click: [f32; 3], slot: u8 },
    UseItem {
        #[serde(default)]
        slot: Option<u8>,
        #[serde(default)]
        position: Option<[i32; 3]>,
        #[serde(default)]
        face: Option<u8>,
        #[serde(default)]
        click: Option<[f32; 3]>,
    },
    ReleaseItem {
        #[serde(default)]
        slot: Option<u8>,
        #[serde(default)]
        consume: Option<bool>,
    },
    Mine { phase: MinePhase, position: [i32; 3], face: u8 },
    Attack { runtime_id: String },
    InteractActor { runtime_id: String },
    Chat { text: String },
    GetInventory {},
    EquipArmor {
        slot: u8,
        #[serde(default)]
        armor_slot: Option<ArmorSlot>,
    },
    Craft {
        #[serde(default)]
        item: Option<String>,
        #[serde(default)]
        recipe_network_id: Option<u32>,
        #[serde(default)]
        count: Option<u8>,
        #[serde(default)]
        destination_slot: Option<u8>,
        #[serde(default)]
        filter: Option<String>,
    },
    DropItem {
        #[serde(default)]
        slot: Option<u8>,
        #[serde(default)]
        count: Option<u8>,
        #[serde(default)]
        randomly: Option<bool>,
    },
    PickupItems {
        #[serde(default)]
        radius: Option<f32>,
        #[serde(default)]
        runtime_id: Option<String>,
    },
    GetEntityAttributes {
        #[serde(default)]
        runtime_id: Option<String>,
    },
    GetEntityEquipment {
        #[serde(default)]
        runtime_id: Option<String>,
    },
    GetWorldTime {},
    GetDimension {},
    GetBlockEntities {
        #[serde(default)]
        center: Option<[i32; 3]>,
        #[serde(default)]
        radius: Option<u8>,
        #[serde(default)]
        filter: Option<String>,
        #[serde(default)]
        limit: Option<u16>,
    },
    GetNearbyEntities {
        #[serde(default)]
        radius: Option<f32>,
        #[serde(default)]
        category: Option<String>,
        #[serde(default)]
        kind: Option<String>,
        #[serde(default)]
        include_items: Option<bool>,
        #[serde(default)]
        limit: Option<u16>,
    },
    GetEffects {
        #[serde(default)]
        runtime_id: Option<String>,
    },
    EquipItem {
        #[serde(default)]
        slot: Option<u8>,
        #[serde(default)]
        item: Option<String>,
        #[serde(default)]
        target: Option<EquipTarget>,
        #[serde(default)]
        hotbar_slot: Option<u8>,
    },
    TrackEntity {
        #[serde(default)]
        runtime_id: Option<String>,
        #[serde(default)]
        clear: Option<bool>,
        #[serde(default)]
        aim: Option<bool>,
        #[serde(default)]
        lead_ticks: Option<f32>,
        #[serde(default)]
        projectile_speed: Option<f32>,
        #[serde(default)]
        projectile_gravity: Option<f32>,
    },
    ConsumeItem {
        #[serde(default)]
        slot: Option<u8>,
        #[serde(default)]
        item: Option<String>,
        #[serde(default)]
        wait: Option<bool>,
        #[serde(default)]
        use_duration_ms: Option<u64>,
    },
    GetWorldState {},
    FindEndCrystals {
        #[serde(default)]
        radius: Option<f32>,
    },
    TrackEnderDragon {
        #[serde(default)]
        aim: Option<bool>,
        #[serde(default)]
        lead_ticks: Option<f32>,
        #[serde(default)]
        projectile_speed: Option<f32>,
        #[serde(default)]
        projectile_gravity: Option<f32>,
    },
    CheckDragonDefeated {},
}

impl<'de> Deserialize<'de> for Command {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        // Parse via Value first so `#[serde(tag = "op")]` does not break `Option<f32>`
        // when workspace sibling crates enable `serde_json/arbitrary_precision`.
        let value = serde_json::Value::deserialize(deserializer)?;
        let strict = StrictCommand::deserialize(value).map_err(serde::de::Error::custom)?;
        Ok(match strict {
            StrictCommand::ApiInfo {} => Self::ApiInfo,
            StrictCommand::Ping {} => Self::Ping,
            StrictCommand::Status {} => Self::Status,
            StrictCommand::Observation {} => Self::Observation,
            StrictCommand::Connect {} => Self::Connect,
            StrictCommand::Disconnect {} => Self::Disconnect,
            StrictCommand::Reconnect {} => Self::Reconnect,
            StrictCommand::ClearAccount {} => Self::ClearAccount,
            StrictCommand::Terrain {} => Self::Terrain,
            StrictCommand::BlockState { runtime_id } => Self::BlockState { runtime_id },
            StrictCommand::GetBlock { position } => Self::GetBlock { position },
            StrictCommand::ScanBlocks { center, radius, height, filter, limit } => {
                Self::ScanBlocks { center, radius, height, filter, limit }
            }
            StrictCommand::Raycast { max_distance } => Self::Raycast { max_distance },
            StrictCommand::Walk { distance } => Self::Walk { distance },
            StrictCommand::WalkX { distance } => Self::WalkX { distance },
            StrictCommand::Drive { x, z, pitch, yaw, sprint, sneak } => {
                Self::Drive { x, z, pitch, yaw, sprint, sneak }
            }
            StrictCommand::Look { pitch, yaw } => Self::Look { pitch, yaw },
            StrictCommand::LookAt { target } => Self::LookAt { target },
            StrictCommand::LookAtActor { runtime_id, lead_ticks, projectile_speed, projectile_gravity } => {
                Self::LookAtActor { runtime_id, lead_ticks, projectile_speed, projectile_gravity }
            }
            StrictCommand::Jump {} => Self::Jump,
            StrictCommand::SetAutoJump { enabled } => Self::SetAutoJump { enabled },
            StrictCommand::Stop {} => Self::Stop,
            StrictCommand::ResyncInventory { wait, timeout_ms } => Self::ResyncInventory { wait, timeout_ms },
            StrictCommand::SelectHotbar { slot } => Self::SelectHotbar { slot },
            StrictCommand::MoveInventory { from, to } => Self::MoveInventory { from, to },
            StrictCommand::TransferInventory { from, to, count } => Self::TransferInventory { from, to, count },
            StrictCommand::PlayerInfo { name, runtime_id } => Self::PlayerInfo { name, runtime_id },
            StrictCommand::PlayerList {} => Self::PlayerList,
            StrictCommand::GiveItem { name, slot, count } => Self::GiveItem { name, slot, count },
            StrictCommand::GetChunks { column } => Self::GetChunks { column },
            StrictCommand::GetScoreboard { objective } => Self::GetScoreboard { objective },
            StrictCommand::ExecuteCommand { command } => Self::ExecuteCommand { command },
            StrictCommand::GetItemInfo { slot, area } => Self::GetItemInfo { slot, area },
            StrictCommand::GetContainer {} => Self::GetContainer,
            StrictCommand::CloseContainer {} => Self::CloseContainer,
            StrictCommand::TransferContainer { inventory_slot, container_slot, to_container, count } => {
                Self::TransferContainer { inventory_slot, container_slot, to_container, count }
            }
            StrictCommand::PlanPath { target } => Self::PlanPath { target },
            StrictCommand::Navigate { target } => Self::Navigate { target },
            StrictCommand::GetBiome { position } => Self::GetBiome { position },
            StrictCommand::RequestSubChunk { position } => Self::RequestSubChunk { position },
            StrictCommand::RideActor { runtime_id } => Self::RideActor { runtime_id },
            StrictCommand::Dismount {} => Self::Dismount,
            StrictCommand::EquipBestWeapon {} => Self::EquipBestWeapon,
            StrictCommand::AttackNearest { category, cooldown_ms, auto_equip } => {
                Self::AttackNearest { category, cooldown_ms, auto_equip }
            }
            StrictCommand::SetLocomotion { mode, enabled } => Self::SetLocomotion { mode, enabled },
            StrictCommand::DriveFlight { x, y, z, pitch, yaw } => Self::DriveFlight { x, y, z, pitch, yaw },
            StrictCommand::DriveSwim { x, y, z, pitch, yaw } => Self::DriveSwim { x, y, z, pitch, yaw },
            StrictCommand::DriveClimb { x, y, z, pitch, yaw } => Self::DriveClimb { x, y, z, pitch, yaw },
            StrictCommand::UnequipItem { target, slot } => Self::UnequipItem { target, slot },
            StrictCommand::UseStation { action, destination_slot, option_id, name } => {
                Self::UseStation { action, destination_slot, option_id, name }
            }
            StrictCommand::DriveVehicle { forward, turn, pitch, yaw } => Self::DriveVehicle { forward, turn, pitch, yaw },
            StrictCommand::SteerGlide { pitch, yaw } => Self::SteerGlide { pitch, yaw },
            StrictCommand::GetPlayerInventory { name, runtime_id } => Self::GetPlayerInventory { name, runtime_id },
            StrictCommand::RepeatInteract { runtime_id, count, interval_ms } => Self::RepeatInteract { runtime_id, count, interval_ms },
            StrictCommand::PlaceBlock { position, face, click, slot } => {
                Self::PlaceBlock { position, face, click, slot }
            }
            StrictCommand::UseItem { slot, position, face, click } => {
                Self::UseItem { slot, position, face, click }
            }
            StrictCommand::ReleaseItem { slot, consume } => Self::ReleaseItem { slot, consume },
            StrictCommand::Mine { phase, position, face } => Self::Mine { phase, position, face },
            StrictCommand::Attack { runtime_id } => Self::Attack { runtime_id },
            StrictCommand::InteractActor { runtime_id } => Self::InteractActor { runtime_id },
            StrictCommand::Chat { text } => Self::Chat { text },
            StrictCommand::GetInventory {} => Self::GetInventory,
            StrictCommand::EquipArmor { slot, armor_slot } => Self::EquipArmor { slot, armor_slot },
            StrictCommand::Craft { item, recipe_network_id, count, destination_slot, filter } => {
                Self::Craft { item, recipe_network_id, count, destination_slot, filter }
            }
            StrictCommand::DropItem { slot, count, randomly } => {
                Self::DropItem { slot, count, randomly }
            }
            StrictCommand::PickupItems { radius, runtime_id } => {
                Self::PickupItems { radius, runtime_id }
            }
            StrictCommand::GetEntityAttributes { runtime_id } => {
                Self::GetEntityAttributes { runtime_id }
            }
            StrictCommand::GetEntityEquipment { runtime_id } => {
                Self::GetEntityEquipment { runtime_id }
            }
            StrictCommand::GetWorldTime {} => Self::GetWorldTime,
            StrictCommand::GetDimension {} => Self::GetDimension,
            StrictCommand::GetBlockEntities { center, radius, filter, limit } => {
                Self::GetBlockEntities { center, radius, filter, limit }
            }
            StrictCommand::GetNearbyEntities { radius, category, kind, include_items, limit } => {
                Self::GetNearbyEntities { radius, category, kind, include_items, limit }
            }
            StrictCommand::GetEffects { runtime_id } => Self::GetEffects { runtime_id },
            StrictCommand::EquipItem { slot, item, target, hotbar_slot } => {
                Self::EquipItem { slot, item, target, hotbar_slot }
            }
            StrictCommand::TrackEntity { runtime_id, clear, aim, lead_ticks, projectile_speed, projectile_gravity } => {
                Self::TrackEntity { runtime_id, clear, aim, lead_ticks, projectile_speed, projectile_gravity }
            }
            StrictCommand::ConsumeItem { slot, item, wait, use_duration_ms } => {
                Self::ConsumeItem { slot, item, wait, use_duration_ms }
            }
            StrictCommand::GetWorldState {} => Self::GetWorldState,
            StrictCommand::FindEndCrystals { radius } => Self::FindEndCrystals { radius },
            StrictCommand::TrackEnderDragon { aim, lead_ticks, projectile_speed, projectile_gravity } => {
                Self::TrackEnderDragon { aim, lead_ticks, projectile_speed, projectile_gravity }
            }
            StrictCommand::CheckDragonDefeated {} => Self::CheckDragonDefeated,
        })
    }
}

/// Operations available on both `/command` and `/ws`.
pub const OPERATIONS: &[&str] = &[
    "api_info", "ping", "status", "observation", "connect", "disconnect", "reconnect",
    "clear_account", "terrain", "block_state", "get_block", "scan_blocks", "raycast",
    "walk", "walk_x", "drive", "look", "look_at", "look_at_actor", "jump", "set_auto_jump", "stop",
    "resync_inventory", "select_hotbar", "move_inventory", "place_block", "use_item", "release_item",
    "transfer_inventory", "player_info", "player_list", "give_item",
    "get_chunks", "get_scoreboard", "execute_command",
    "get_item_info", "get_container", "close_container", "transfer_container",
    "plan_path", "navigate",
    "get_biome", "request_sub_chunk",
    "ride_actor", "dismount",
    "equip_best_weapon", "attack_nearest", "set_locomotion", "drive_flight",
    "drive_swim", "drive_climb", "unequip_item", "use_station",
    "drive_vehicle", "steer_glide",
    "get_player_inventory", "repeat_interact",
    "mine", "attack", "interact_actor", "chat",
    "get_inventory", "equip_armor", "equip_item", "craft", "drop_item", "pickup_items",
    "get_entity_attributes", "get_entity_equipment", "track_entity", "get_nearby_entities",
    "get_effects", "consume_item", "get_world_time", "get_dimension", "get_world_state",
    "get_block_entities", "find_end_crystals", "track_ender_dragon", "check_dragon_defeated",
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn inventory_resync_command_has_no_arguments() {
        let command: Command = serde_json::from_str(r#"{"op":"resync_inventory"}"#).unwrap();
        assert!(matches!(command, Command::ResyncInventory { .. }));
        assert!(OPERATIONS.contains(&"resync_inventory"));
        assert!(serde_json::from_str::<Command>(r#"{"op":"resync_inventory","slot":1}"#).is_err());
    }

    #[test]
    fn drive_accepts_optional_sprint_and_sneak() {
        let legacy: Command = serde_json::from_str(r#"{"op":"drive","x":1,"z":0,"pitch":0,"yaw":90}"#).unwrap();
        assert!(matches!(legacy, Command::Drive { sprint: false, sneak: false, .. }));
        let full: Command = serde_json::from_str(r#"{"op":"drive","x":1,"z":0,"pitch":0,"yaw":90,"sprint":true,"sneak":false}"#).unwrap();
        assert!(matches!(full, Command::Drive { sprint: true, sneak: false, .. }));
    }

    #[test]
    fn extended_gameplay_and_world_commands_round_trip() {
        for raw in [
            r#"{"op":"get_inventory"}"#,
            r#"{"op":"resync_inventory","wait":true,"timeout_ms":1500}"#,
            r#"{"op":"equip_armor","slot":0,"armor_slot":"torso"}"#,
            r#"{"op":"equip_item","item":"diamond_sword","target":"main_hand"}"#,
            r#"{"op":"craft","item":"oak_planks","count":2}"#,
            r#"{"op":"drop_item","slot":1,"count":1,"randomly":false}"#,
            r#"{"op":"player_info","name":"droidprod"}"#,
            r#"{"op":"player_list"}"#,
            r#"{"op":"give_item","name":"droidprod","slot":1,"count":1}"#,
            r#"{"op":"transfer_inventory","from":3,"to":9,"count":2}"#,
            r#"{"op":"get_chunks","column":[-2,4]}"#,
            r#"{"op":"get_scoreboard","objective":"points"}"#,
            r#"{"op":"execute_command","command":"/help"}"#,
            r#"{"op":"get_item_info","area":"offhand","slot":0}"#,
            r#"{"op":"get_container"}"#,
            r#"{"op":"close_container"}"#,
            r#"{"op":"transfer_container","inventory_slot":5,"container_slot":0,"to_container":true,"count":2}"#,
            r#"{"op":"plan_path","target":[-5,64,10]}"#,
            r#"{"op":"navigate"}"#,
            r#"{"op":"get_biome","position":[-5,64,10]}"#,
            r#"{"op":"request_sub_chunk","position":[-1,4,0]}"#,
            r#"{"op":"ride_actor","runtime_id":"512"}"#,
            r#"{"op":"dismount"}"#,
            r#"{"op":"equip_best_weapon"}"#,
            r#"{"op":"attack_nearest","category":"hostile","cooldown_ms":550}"#,
            r#"{"op":"set_locomotion","mode":"flight","enabled":true}"#,
            r#"{"op":"drive_flight","x":0,"y":1,"z":0,"pitch":0,"yaw":0}"#,
            r#"{"op":"drive_swim","x":0,"y":-1,"z":0,"pitch":0,"yaw":0}"#,
            r#"{"op":"drive_climb","x":0,"y":1,"z":0,"pitch":0,"yaw":0}"#,
            r#"{"op":"unequip_item","target":"offhand","slot":8}"#,
            r#"{"op":"use_station","action":"anvil","destination_slot":8,"name":"Acacia Axe"}"#,
            r#"{"op":"use_station","action":"trade","destination_slot":8,"option_id":2}"#,
            r#"{"op":"drive_vehicle","forward":1,"turn":0,"pitch":0,"yaw":90}"#,
            r#"{"op":"steer_glide","pitch":10,"yaw":90}"#,
            r#"{"op":"get_player_inventory","name":"droidprod"}"#,
            r#"{"op":"repeat_interact","runtime_id":"512","count":3}"#,
            r#"{"op":"pickup_items","radius":5.0}"#,
            r#"{"op":"get_entity_attributes"}"#,
            r#"{"op":"get_entity_equipment","runtime_id":"42"}"#,
            r#"{"op":"track_entity","runtime_id":"42","aim":true}"#,
            r#"{"op":"consume_item","item":"cooked_beef","wait":true}"#,
            r#"{"op":"get_world_time"}"#,
            r#"{"op":"get_dimension"}"#,
            r#"{"op":"get_world_state"}"#,
            r#"{"op":"get_block_entities","radius":12,"filter":"Chest"}"#,
            r#"{"op":"get_nearby_entities","radius":16.0,"category":"hostile"}"#,
            r#"{"op":"get_effects"}"#,
            r#"{"op":"find_end_crystals","radius":96.0}"#,
            r#"{"op":"track_ender_dragon","aim":true}"#,
            r#"{"op":"check_dragon_defeated"}"#,
        ] {
            let parsed: Command = serde_json::from_str(raw)
                .unwrap_or_else(|e| panic!("failed {raw}: {e}"));
            let round = serde_json::to_string(&parsed).unwrap();
            assert!(!round.is_empty());
        }
        assert_eq!(OPERATIONS.len(), 80);
    }
}
