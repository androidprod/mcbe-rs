//! Unified, strongly-typed Observation schema aligned with `mcbe-rs-api`.
//!
//! Design invariants:
//! - Matches the actual JSON emitted by `mcbe-rs-runtime::build_status_payload`,
//!   `Command::Raycast`, and `Command::GetNearbyBlocks`.
//! - Missing or `null` fields stay `None` (never fabricated with default/fake values).
//! - Rejects type mismatches, non-finite floats (`NaN`/`inf`), and out-of-range metrics.
//! - Carries `observed_at_ms` and `connection_epoch` so stale observations are never
//!   treated as current world state.

use crate::minecraft::{ConnectionState, MinecraftAdapter};
use crate::protocol::AdapterError;
use mcbe_rs_types::command::Command;
use mcbe_rs_types::state::PlayerVitalsDto;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::fmt;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const OPTIONAL_QUERY_TIMEOUT: Duration = Duration::from_secs(3);

/// Errors produced when parsing, validating, or checking freshness of an [`Observation`].
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum ObservationError {
    /// Underlying transport/API call failed.
    Adapter(AdapterError),
    /// JSON schema or type mismatch.
    Parse(String),
    /// Non-finite (`NaN`/`Infinity`) or physically invalid number.
    InvalidNumber { field: String, reason: String },
    /// Observation is too old or came from an older connection epoch.
    Stale {
        observed_epoch: u64,
        current_epoch: u64,
        age_ms: u64,
        max_age_ms: u64,
    },
}

impl fmt::Display for ObservationError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Adapter(err) => write!(f, "observation adapter error: {err}"),
            Self::Parse(msg) => write!(f, "observation parse error: {msg}"),
            Self::InvalidNumber { field, reason } => {
                write!(f, "invalid numeric value in '{field}': {reason}")
            }
            Self::Stale {
                observed_epoch,
                current_epoch,
                age_ms,
                max_age_ms,
            } => write!(
                f,
                "stale observation (observed_epoch={observed_epoch}, current_epoch={current_epoch}, age_ms={age_ms}, max_age_ms={max_age_ms})"
            ),
        }
    }
}

impl std::error::Error for ObservationError {}

impl From<AdapterError> for ObservationError {
    fn from(value: AdapterError) -> Self {
        Self::Adapter(value)
    }
}

/// Unified Observation snapshot for System 0, System 1, and System 2.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct Observation {
    /// UTC epoch timestamp in milliseconds when this observation was captured.
    pub observed_at_ms: u64,
    /// WebSocket adapter connection epoch on which this observation was captured.
    pub connection_epoch: u64,
    /// Connection and world-level metadata.
    pub world: WorldObservation,
    /// Local player state (`None` when disconnected from Bedrock server).
    pub player: Option<PlayerObservation>,
    /// Local inventory snapshot (`None` when disconnected or not yet synced).
    pub inventory: Option<InventoryObservation>,
    /// Nearby tracked actors and dropped items (`None` when disconnected or omitted).
    pub entities: Option<Vec<EntityObservation>>,
    /// Optional crosshair raycast result (`None` if not queried).
    pub crosshair: Option<CrosshairTarget>,
    /// Optional nearby non-air block summary (`None` if not queried).
    pub voxels: Option<NearbyBlocksObservation>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct WorldObservation {
    pub connected: bool,
    pub last_error: Option<String>,
    pub phase: Option<String>,
    pub loaded_sub_chunks: Option<usize>,
    pub dimension: Option<i32>,
    pub game_mode: Option<String>,
    pub difficulty: Option<i32>,
    pub last_server_time: Option<i32>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct PlayerObservation {
    pub server_eye: Option<[f32; 3]>,
    pub predicted_feet: Option<[f32; 3]>,
    /// `[pitch, yaw]` in Bedrock degrees (`pitch` in `[-90, 90]`).
    pub rotation: Option<[f32; 2]>,
    pub on_ground: Option<bool>,
    pub respawning: Option<bool>,
    pub sprinting: Option<bool>,
    pub sneaking: Option<bool>,
    pub using_item: Option<bool>,
    pub walking_blocked: Option<bool>,
    pub drive_unavailable: Option<String>,
    pub may_fly: Option<bool>,
    pub flying: Option<bool>,
    pub can_mine: Option<bool>,
    pub can_place: Option<bool>,
    pub instant_mine: Option<bool>,
    pub player_box: Option<[f32; 6]>,
    pub vitals: Option<PlayerVitalsDto>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct InventoryObservation {
    pub selected: u8,
    pub slots: Vec<Option<ItemStackObservation>>,
    #[serde(default)]
    pub armor: Vec<Option<ItemStackObservation>>,
    #[serde(default)]
    pub offhand: Option<ItemStackObservation>,
    #[serde(default)]
    pub revision: Option<u64>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct ItemStackObservation {
    pub runtime_id: i16,
    #[serde(default)]
    pub name: Option<String>,
    #[serde(default)]
    pub block_name: Option<String>,
    pub count: u16,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct EntityObservation {
    pub runtime_id: String,
    pub kind: String,
    #[serde(default)]
    pub category: Option<String>,
    #[serde(default)]
    pub name: Option<String>,
    pub feet: [f32; 3],
    #[serde(default)]
    pub velocity: Option<[f32; 3]>,
    #[serde(default)]
    pub yaw: Option<f32>,
    #[serde(default)]
    pub pitch: Option<f32>,
    #[serde(default)]
    pub health: Option<f32>,
    #[serde(default)]
    pub max_health: Option<f32>,
    #[serde(default)]
    pub distance: Option<f32>,
    #[serde(default)]
    pub on_fire: Option<bool>,
    #[serde(default)]
    pub item_name: Option<String>,
    #[serde(default)]
    pub item_block_name: Option<String>,
    #[serde(default)]
    pub item_count: Option<u16>,
}

/// Crosshair hit matching `mcbe_rs_core::RaycastHit` (`#[serde(tag = "kind", rename_all = "snake_case")]`).
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum CrosshairTarget {
    Block {
        position: [i32; 3],
        face: u8,
        click: [f32; 3],
        distance: f32,
        #[serde(default)]
        runtime_id: Option<u32>,
        #[serde(default)]
        name: Option<String>,
    },
    Actor {
        runtime_id: String,
        actor_kind: String,
        feet: [f32; 3],
        distance: f32,
    },
    None,
}

/// Nearby blocks summary matching `Command::GetNearbyBlocks`.
#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct NearbyBlocksObservation {
    pub center: [i32; 3],
    pub radius: i32,
    pub count: usize,
    pub truncated: bool,
    pub blocks: Vec<NearbyBlockEntry>,
}

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct NearbyBlockEntry {
    pub position: [i32; 3],
    pub runtime_id: u32,
    #[serde(default)]
    pub name: Option<String>,
    #[serde(default)]
    pub collision: Option<String>,
    #[serde(default)]
    pub distance: Option<f32>,
    #[serde(default)]
    pub visible: Option<bool>,
    #[serde(default)]
    pub mineable: Option<bool>,
    #[serde(default)]
    pub face: Option<u8>,
    #[serde(default)]
    pub break_seconds: Option<f32>,
}

/// Raw deserialization mirror of `mcbe-rs-runtime::build_status_payload(s, false)`.
#[derive(Deserialize)]
struct RawApiObservation {
    connected: bool,
    #[serde(default)]
    last_error: Option<String>,
    #[serde(default)]
    phase: Option<String>,
    #[serde(default)]
    respawning: Option<bool>,
    #[serde(default)]
    loaded_sub_chunks: Option<usize>,
    #[serde(default)]
    server_eye: Option<[f32; 3]>,
    #[serde(default)]
    predicted_feet: Option<[f32; 3]>,
    #[serde(default)]
    on_ground: Option<bool>,
    #[serde(default)]
    sprinting: Option<bool>,
    #[serde(default)]
    sneaking: Option<bool>,
    #[serde(default)]
    using_item: Option<bool>,
    #[serde(default)]
    walking_blocked: Option<bool>,
    #[serde(default)]
    drive_unavailable: Option<String>,
    #[serde(default)]
    may_fly: Option<bool>,
    #[serde(default)]
    flying: Option<bool>,
    #[serde(default)]
    can_mine: Option<bool>,
    #[serde(default)]
    can_place: Option<bool>,
    #[serde(default)]
    instant_mine: Option<bool>,
    #[serde(default)]
    dimension: Option<i32>,
    #[serde(default)]
    game_mode: Option<String>,
    #[serde(default)]
    player_box: Option<[f32; 6]>,
    #[serde(default)]
    vitals: Option<PlayerVitalsDto>,
    #[serde(default)]
    difficulty: Option<i32>,
    #[serde(default)]
    last_server_time: Option<i32>,
    #[serde(default)]
    inventory: Option<RawInventory>,
    #[serde(default)]
    inventory_revision: Option<u64>,
    #[serde(default)]
    actors: Option<Vec<EntityObservation>>,
    #[serde(default)]
    rotation: Option<[f32; 2]>,
}

#[derive(Deserialize)]
struct RawInventory {
    selected: u8,
    slots: Vec<Option<ItemStackObservation>>,
    #[serde(default)]
    armor: Vec<Option<ItemStackObservation>>,
    #[serde(default)]
    offhand: Option<ItemStackObservation>,
}

impl Observation {
    /// Parse and strictly validate a raw `Command::Observation` JSON response from `mcbe-rs-api`.
    pub fn from_api_value(
        value: Value,
        observed_at_ms: u64,
        connection_epoch: u64,
    ) -> Result<Self, ObservationError> {
        let raw: RawApiObservation = serde_json::from_value(value)
            .map_err(|e| ObservationError::Parse(format!("failed to parse API observation: {e}")))?;

        let world = WorldObservation {
            connected: raw.connected,
            last_error: raw.last_error,
            phase: raw.phase,
            loaded_sub_chunks: raw.loaded_sub_chunks,
            dimension: raw.dimension,
            game_mode: raw.game_mode,
            difficulty: raw.difficulty,
            last_server_time: raw.last_server_time,
        };

        let player = if raw.connected {
            Some(PlayerObservation {
                server_eye: raw.server_eye,
                predicted_feet: raw.predicted_feet,
                rotation: raw.rotation,
                on_ground: raw.on_ground,
                respawning: raw.respawning,
                sprinting: raw.sprinting,
                sneaking: raw.sneaking,
                using_item: raw.using_item,
                walking_blocked: raw.walking_blocked,
                drive_unavailable: raw.drive_unavailable,
                may_fly: raw.may_fly,
                flying: raw.flying,
                can_mine: raw.can_mine,
                can_place: raw.can_place,
                instant_mine: raw.instant_mine,
                player_box: raw.player_box,
                vitals: raw.vitals,
            })
        } else {
            None
        };

        let inventory = raw.inventory.map(|inv| InventoryObservation {
            selected: inv.selected,
            slots: inv.slots,
            armor: inv.armor,
            offhand: inv.offhand,
            revision: raw.inventory_revision,
        });

        let entities = if raw.connected { raw.actors } else { None };

        let obs = Self {
            observed_at_ms,
            connection_epoch,
            world,
            player,
            inventory,
            entities,
            crosshair: None,
            voxels: None,
        };
        obs.validate()?;
        Ok(obs)
    }

    /// Attach a parsed `Command::Raycast` payload and validate its numeric fields.
    pub fn with_raycast_value(mut self, value: Value) -> Result<Self, ObservationError> {
        let target: CrosshairTarget = serde_json::from_value(value)
            .map_err(|e| ObservationError::Parse(format!("failed to parse raycast: {e}")))?;
        validate_crosshair(&target)?;
        self.crosshair = Some(target);
        Ok(self)
    }

    /// Attach a parsed `Command::GetNearbyBlocks` payload and validate its numeric fields.
    pub fn with_nearby_blocks_value(mut self, value: Value) -> Result<Self, ObservationError> {
        let nearby: NearbyBlocksObservation = serde_json::from_value(value).map_err(|e| {
            ObservationError::Parse(format!("failed to parse get_nearby_blocks: {e}"))
        })?;
        validate_nearby_blocks(&nearby)?;
        self.voxels = Some(nearby);
        Ok(self)
    }

    /// Validate all numeric fields (finiteness and physical ranges).
    pub fn validate(&self) -> Result<(), ObservationError> {
        if let Some(player) = &self.player {
            if let Some(eye) = player.server_eye {
                validate_vec3("player.server_eye", eye)?;
            }
            if let Some(feet) = player.predicted_feet {
                validate_vec3("player.predicted_feet", feet)?;
            }
            if let Some(rot) = player.rotation {
                validate_finite("player.rotation.pitch", rot[0])?;
                validate_finite("player.rotation.yaw", rot[1])?;
                if !(-90.5..=90.5).contains(&rot[0]) {
                    return Err(ObservationError::InvalidNumber {
                        field: "player.rotation.pitch".to_owned(),
                        reason: format!("pitch {} is outside [-90.5, 90.5]", rot[0]),
                    });
                }
            }
            if let Some(aabb) = player.player_box {
                for (idx, v) in aabb.iter().enumerate() {
                    validate_finite(&format!("player.player_box[{idx}]"), *v)?;
                }
            }
            if let Some(vitals) = &player.vitals {
                validate_vitals(vitals)?;
            }
        }

        if let Some(entities) = &self.entities {
            for (idx, ent) in entities.iter().enumerate() {
                validate_vec3(&format!("entities[{idx}].feet"), ent.feet)?;
                if let Some(vel) = ent.velocity {
                    validate_vec3(&format!("entities[{idx}].velocity"), vel)?;
                }
                if let Some(yaw) = ent.yaw {
                    validate_finite(&format!("entities[{idx}].yaw"), yaw)?;
                }
                if let Some(pitch) = ent.pitch {
                    validate_finite(&format!("entities[{idx}].pitch"), pitch)?;
                }
                if let Some(hp) = ent.health {
                    validate_non_negative(&format!("entities[{idx}].health"), hp)?;
                }
                if let Some(max_hp) = ent.max_health {
                    validate_positive(&format!("entities[{idx}].max_health"), max_hp)?;
                }
                if let Some(dist) = ent.distance {
                    validate_non_negative(&format!("entities[{idx}].distance"), dist)?;
                }
            }
        }

        if let Some(crosshair) = &self.crosshair {
            validate_crosshair(crosshair)?;
        }
        if let Some(voxels) = &self.voxels {
            validate_nearby_blocks(voxels)?;
        }
        Ok(())
    }

    /// Ensure this observation belongs to `current_epoch` and is not older than `max_age_ms`.
    pub fn ensure_fresh(
        &self,
        now_ms: u64,
        max_age_ms: u64,
        current_epoch: u64,
    ) -> Result<(), ObservationError> {
        let age_ms = now_ms.saturating_sub(self.observed_at_ms);
        if self.connection_epoch == 0
            || self.connection_epoch != current_epoch
            || age_ms > max_age_ms
        {
            return Err(ObservationError::Stale {
                observed_epoch: self.connection_epoch,
                current_epoch,
                age_ms,
                max_age_ms,
            });
        }
        Ok(())
    }

    /// Convenience helper returning `true` iff [`Self::ensure_fresh`] succeeds.
    pub fn is_fresh(&self, now_ms: u64, max_age_ms: u64, current_epoch: u64) -> bool {
        self.ensure_fresh(now_ms, max_age_ms, current_epoch).is_ok()
    }
}

/// Options controlling optional supplementary read-only queries during observation collection.
#[derive(Clone, Debug, PartialEq)]
pub struct ObserveOptions {
    pub include_raycast: bool,
    pub raycast_max_distance: f32,
    pub include_nearby_blocks: bool,
    pub nearby_blocks_radius: u8,
    pub nearby_blocks_height: u8,
    pub nearby_blocks_limit: u16,
}

impl Default for ObserveOptions {
    fn default() -> Self {
        Self {
            include_raycast: false,
            raycast_max_distance: 5.0,
            include_nearby_blocks: false,
            nearby_blocks_radius: 6,
            nearby_blocks_height: 8,
            nearby_blocks_limit: 256,
        }
    }
}

/// Read-only collector that builds validated [`Observation`] snapshots from a [`MinecraftAdapter`].
pub struct ObservationCollector;

impl ObservationCollector {
    pub async fn collect(
        adapter: &dyn MinecraftAdapter,
        options: &ObserveOptions,
    ) -> Result<Observation, ObservationError> {
        let status_before = adapter.connection_status();
        if status_before.state != ConnectionState::Connected || status_before.epoch == 0 {
            return Err(ObservationError::Adapter(AdapterError::Disconnected(
                "adapter is not connected".to_owned(),
            )));
        }

        let raw_obs = adapter.observe_raw().await?;
        let status_after = adapter.connection_status();
        if status_after.state != ConnectionState::Connected
            || status_after.epoch != status_before.epoch
        {
            return Err(ObservationError::Stale {
                observed_epoch: status_before.epoch,
                current_epoch: status_after.epoch,
                age_ms: 0,
                max_age_ms: 0,
            });
        }

        let now_ms = current_unix_ms();
        let mut obs = Observation::from_api_value(raw_obs, now_ms, status_after.epoch)?;

        if obs.world.connected && options.include_raycast {
            let ray_val = adapter
                .send_command(
                    Command::Raycast {
                        max_distance: Some(options.raycast_max_distance),
                    },
                    OPTIONAL_QUERY_TIMEOUT,
                )
                .await?;
            obs = obs.with_raycast_value(ray_val)?;
        }

        if obs.world.connected && options.include_nearby_blocks {
            let blocks_val = adapter
                .send_command(
                    Command::GetNearbyBlocks {
                        center: None,
                        radius: Some(options.nearby_blocks_radius),
                        height: Some(options.nearby_blocks_height),
                        filter: None,
                        only_mineable: None,
                        limit: Some(options.nearby_blocks_limit),
                    },
                    OPTIONAL_QUERY_TIMEOUT,
                )
                .await?;
            obs = obs.with_nearby_blocks_value(blocks_val)?;
        }

        Ok(obs)
    }
}

pub fn current_unix_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis().min(u64::MAX as u128) as u64)
        .unwrap_or(0)
}

fn validate_finite(field: &str, value: f32) -> Result<(), ObservationError> {
    if !value.is_finite() {
        return Err(ObservationError::InvalidNumber {
            field: field.to_owned(),
            reason: format!("non-finite float: {value}"),
        });
    }
    Ok(())
}

fn validate_non_negative(field: &str, value: f32) -> Result<(), ObservationError> {
    validate_finite(field, value)?;
    if value < 0.0 {
        return Err(ObservationError::InvalidNumber {
            field: field.to_owned(),
            reason: format!("expected >= 0.0, got {value}"),
        });
    }
    Ok(())
}

fn validate_positive(field: &str, value: f32) -> Result<(), ObservationError> {
    validate_finite(field, value)?;
    if value <= 0.0 {
        return Err(ObservationError::InvalidNumber {
            field: field.to_owned(),
            reason: format!("expected > 0.0, got {value}"),
        });
    }
    Ok(())
}

fn validate_vec3(field: &str, v: [f32; 3]) -> Result<(), ObservationError> {
    validate_finite(&format!("{field}[0]"), v[0])?;
    validate_finite(&format!("{field}[1]"), v[1])?;
    validate_finite(&format!("{field}[2]"), v[2])?;
    Ok(())
}

fn validate_vitals(v: &PlayerVitalsDto) -> Result<(), ObservationError> {
    if let Some(hp) = v.health {
        validate_non_negative("player.vitals.health", hp)?;
    }
    if let Some(max_hp) = v.max_health {
        validate_positive("player.vitals.max_health", max_hp)?;
    }
    if let Some(hunger) = v.hunger {
        validate_non_negative("player.vitals.hunger", hunger)?;
    }
    if let Some(exp) = v.experience {
        validate_non_negative("player.vitals.experience", exp)?;
    }
    if let Some(level) = v.level {
        validate_non_negative("player.vitals.level", level)?;
    }
    if let Some(abs) = v.absorption {
        validate_non_negative("player.vitals.absorption", abs)?;
    }
    if let Some(sat) = v.saturation {
        validate_non_negative("player.vitals.saturation", sat)?;
    }
    Ok(())
}

fn validate_crosshair(target: &CrosshairTarget) -> Result<(), ObservationError> {
    match target {
        CrosshairTarget::Block {
            click, distance, ..
        } => {
            validate_vec3("crosshair.click", *click)?;
            validate_non_negative("crosshair.distance", *distance)?;
        }
        CrosshairTarget::Actor { feet, distance, .. } => {
            validate_vec3("crosshair.feet", *feet)?;
            validate_non_negative("crosshair.distance", *distance)?;
        }
        CrosshairTarget::None => {}
    }
    Ok(())
}

fn validate_nearby_blocks(nearby: &NearbyBlocksObservation) -> Result<(), ObservationError> {
    if nearby.radius < 0 {
        return Err(ObservationError::InvalidNumber {
            field: "voxels.radius".to_owned(),
            reason: format!("negative radius: {}", nearby.radius),
        });
    }
    for (idx, b) in nearby.blocks.iter().enumerate() {
        if let Some(dist) = b.distance {
            validate_non_negative(&format!("voxels.blocks[{idx}].distance"), dist)?;
        }
        if let Some(bs) = b.break_seconds {
            validate_non_negative(&format!("voxels.blocks[{idx}].break_seconds"), bs)?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn realistic_api_observation_json() -> Value {
        // Exact structure produced by `mcbe-rs-runtime::build_status_payload(s, false)`.
        serde_json::from_str(
            r#"{
                "connected": true,
                "phase": "Initialized",
                "respawning": false,
                "loaded_sub_chunks": 128,
                "server_eye": [12.5, 65.62, -4.25],
                "predicted_feet": [12.5, 64.0, -4.25],
                "on_ground": true,
                "sprinting": false,
                "sneaking": false,
                "using_item": false,
                "walking_blocked": false,
                "drive_unavailable": null,
                "may_fly": false,
                "flying": false,
                "flight_control": false,
                "can_mine": true,
                "can_place": true,
                "instant_mine": false,
                "adventure_blocks": null,
                "dimension": 0,
                "game_mode": "survival",
                "player_box": [12.2, 64.0, -4.55, 12.8, 65.8, -3.95],
                "vitals": {
                    "health": 20.0,
                    "max_health": 20.0,
                    "hunger": 18.0,
                    "experience": 0.25,
                    "level": 3.0,
                    "saturation": 5.0,
                    "armor": 4,
                    "air": 300,
                    "max_air": 300
                },
                "boss_bars": [],
                "scoreboard_sidebar": null,
                "difficulty": 2,
                "last_server_time": 6000,
                "inventory": {
                    "selected": 0,
                    "slots": [
                        {
                            "runtime_id": 270,
                            "name": "minecraft:wooden_pickaxe",
                            "block_name": null,
                            "count": 1
                        },
                        null
                    ],
                    "offhand": {
                        "runtime_id": 50,
                        "name": "minecraft:torch",
                        "block_name": "minecraft:torch",
                        "count": 16
                    }
                },
                "inventory_revision": 7,
                "open_container": null,
                "actors": [
                    {
                        "runtime_id": "42",
                        "kind": "minecraft:zombie",
                        "category": "hostile",
                        "name": null,
                        "feet": [18.0, 64.0, -4.0],
                        "velocity": [0.0, 0.0, 0.0],
                        "yaw": 90.0,
                        "pitch": 0.0,
                        "health": 20.0,
                        "max_health": 20.0,
                        "on_fire": false,
                        "distance": 5.51
                    },
                    {
                        "runtime_id": "99",
                        "kind": "minecraft:item",
                        "category": "item",
                        "feet": [13.0, 64.0, -4.0],
                        "velocity": [0.0, 0.0, 0.0],
                        "yaw": 0,
                        "item_name": "minecraft:oak_log",
                        "item_block_name": "minecraft:oak_log",
                        "item_count": 3,
                        "distance": 0.56
                    }
                ],
                "rotation": [-5.0, 180.0]
            }"#,
        )
        .unwrap()
    }

    #[test]
    fn parses_realistic_api_observation_with_raycast_and_nearby_blocks() {
        let obs = Observation::from_api_value(realistic_api_observation_json(), 10_000, 1)
            .expect("realistic API observation must parse")
            .with_raycast_value(json!({
                "kind": "block",
                "position": [12, 64, -6],
                "face": 3,
                "click": [0.5, 0.5, 1.0],
                "distance": 1.75,
                "runtime_id": 12345,
                "name": "minecraft:oak_log",
                "boxes": [[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]]
            }))
            .expect("raycast block hit must parse")
            .with_nearby_blocks_value(json!({
                "center": [12, 64, -5],
                "radius": 6,
                "count": 1,
                "truncated": false,
                "blocks": [
                    {
                        "position": [12, 64, -6],
                        "runtime_id": 12345,
                        "name": "minecraft:oak_log",
                        "collision": "solid",
                        "distance": 1.75,
                        "visible": true,
                        "mineable": true,
                        "face": 3,
                        "break_seconds": 3.0
                    }
                ]
            }))
            .expect("nearby blocks must parse");

        assert!(obs.world.connected);
        assert_eq!(obs.world.game_mode.as_deref(), Some("survival"));
        assert_eq!(obs.world.loaded_sub_chunks, Some(128));

        let player = obs.player.as_ref().unwrap();
        assert_eq!(player.predicted_feet, Some([12.5, 64.0, -4.25]));
        assert_eq!(player.rotation, Some([-5.0, 180.0]));
        assert_eq!(player.vitals.unwrap().health, Some(20.0));

        let inv = obs.inventory.as_ref().unwrap();
        assert_eq!(inv.selected, 0);
        assert_eq!(inv.revision, Some(7));
        assert_eq!(inv.slots.len(), 2);
        assert!(inv.slots[1].is_none());
        assert_eq!(
            inv.offhand.as_ref().unwrap().name.as_deref(),
            Some("minecraft:torch")
        );

        let entities = obs.entities.as_ref().unwrap();
        assert_eq!(entities.len(), 2);
        assert_eq!(entities[0].kind, "minecraft:zombie");
        assert_eq!(entities[1].item_count, Some(3));

        assert!(matches!(
            obs.crosshair,
            Some(CrosshairTarget::Block { face: 3, .. })
        ));
        assert_eq!(obs.voxels.as_ref().unwrap().blocks.len(), 1);
    }

    #[test]
    fn disconnected_and_missing_fields_stay_none_without_fabrication() {
        let disconnected = Observation::from_api_value(
            json!({"connected": false, "last_error": "session closed"}),
            20_000,
            1,
        )
        .unwrap();
        assert!(!disconnected.world.connected);
        assert_eq!(
            disconnected.world.last_error.as_deref(),
            Some("session closed")
        );
        assert!(disconnected.player.is_none());
        assert!(disconnected.inventory.is_none());
        assert!(disconnected.entities.is_none());
        assert!(disconnected.crosshair.is_none());
        assert!(disconnected.voxels.is_none());

        // Connected but optional fields are null or omitted.
        let partial = Observation::from_api_value(
            json!({
                "connected": true,
                "phase": "LoadingWorld",
                "server_eye": null,
                "predicted_feet": null,
                "vitals": null,
                "inventory": null,
                "rotation": null
            }),
            20_500,
            1,
        )
        .unwrap();
        let player = partial.player.as_ref().unwrap();
        assert!(player.server_eye.is_none());
        assert!(player.predicted_feet.is_none());
        assert!(player.vitals.is_none());
        assert!(player.rotation.is_none());
        assert!(partial.inventory.is_none());
        assert!(partial.entities.is_none());
    }

    #[test]
    fn rejects_type_mismatches_and_missing_required_connected_flag() {
        // Missing required `connected`.
        let err = Observation::from_api_value(json!({"phase": "Initialized"}), 1000, 1).unwrap_err();
        assert!(matches!(err, ObservationError::Parse(_)));

        // Wrong type for `connected`.
        let err = Observation::from_api_value(json!({"connected": "yes"}), 1000, 1).unwrap_err();
        assert!(matches!(err, ObservationError::Parse(_)));

        // Wrong type for `loaded_sub_chunks`.
        let err = Observation::from_api_value(
            json!({"connected": true, "loaded_sub_chunks": "many"}),
            1000,
            1,
        )
        .unwrap_err();
        assert!(matches!(err, ObservationError::Parse(_)));

        // Wrong type for `rotation` tuple length.
        let err = Observation::from_api_value(
            json!({"connected": true, "rotation": [10.0]}),
            1000,
            1,
        )
        .unwrap_err();
        assert!(matches!(err, ObservationError::Parse(_)));
    }

    #[test]
    fn rejects_invalid_and_non_finite_numbers() {
        // Overflow to f32::INFINITY from JSON.
        let err = Observation::from_api_value(
            json!({"connected": true, "predicted_feet": [1e39, 64.0, 0.0]}),
            1000,
            1,
        )
        .unwrap_err();
        assert!(matches!(err, ObservationError::InvalidNumber { .. }));

        // Out-of-range pitch.
        let err = Observation::from_api_value(
            json!({"connected": true, "rotation": [120.0, 0.0]}),
            1000,
            1,
        )
        .unwrap_err();
        assert!(matches!(err, ObservationError::InvalidNumber { .. }));

        // Negative health.
        let err = Observation::from_api_value(
            json!({
                "connected": true,
                "vitals": { "health": -1.0, "max_health": 20.0 }
            }),
            1000,
            1,
        )
        .unwrap_err();
        assert!(matches!(err, ObservationError::InvalidNumber { .. }));

        // Zero max_health.
        let err = Observation::from_api_value(
            json!({
                "connected": true,
                "vitals": { "health": 0.0, "max_health": 0.0 }
            }),
            1000,
            1,
        )
        .unwrap_err();
        assert!(matches!(err, ObservationError::InvalidNumber { .. }));

        // Direct NaN in Rust struct is also rejected by validate().
        let mut obs = Observation::from_api_value(json!({"connected": true}), 1000, 1).unwrap();
        obs.player.as_mut().unwrap().predicted_feet = Some([f32::NAN, 64.0, 0.0]);
        assert!(matches!(
            obs.validate().unwrap_err(),
            ObservationError::InvalidNumber { .. }
        ));
    }

    #[test]
    fn stale_observation_is_rejected_by_age_or_epoch_mismatch() {
        let obs = Observation::from_api_value(realistic_api_observation_json(), 10_000, 2).unwrap();

        // Fresh on same epoch within max_age_ms.
        assert!(obs.is_fresh(11_500, 2_000, 2));

        // Stale by age.
        let age_err = obs.ensure_fresh(13_000, 2_000, 2).unwrap_err();
        assert!(matches!(
            age_err,
            ObservationError::Stale {
                age_ms: 3_000,
                max_age_ms: 2_000,
                ..
            }
        ));

        // Stale by connection epoch change (after reconnect).
        let epoch_err = obs.ensure_fresh(10_100, 2_000, 3).unwrap_err();
        assert!(matches!(
            epoch_err,
            ObservationError::Stale {
                observed_epoch: 2,
                current_epoch: 3,
                ..
            }
        ));
    }
}
