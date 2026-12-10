//! Packet-driven world initialization, independent of transport and timing.
//!
//! The session applies responses to a cloned state and commits it only after
//! sending succeeds, so cancellation does not lose an acknowledgement.

use crate::{Protocol, state::PlayerSnapshot};
use bedrock::protocol::v662::enums::{PlayStatus, PlayerRespawnState};
use bedrock::protocol::v662::packets::{
    RequestChunkRadiusPacket, RespawnPacket, SetLocalPlayerAsInitializedPacket,
};
use bedrock::protocol::v662::types::SubChunkPosOffset;
use bedrock::protocol::v662::types::ActorRuntimeID;
use bedrock::protocol::v2259::{enums::PlayerActionType, packets::PlayerActionPacket};
use bedrock::protocol::v944::types::NetworkBlockPosition;
use bedrock::protocol::v975::enums::ActorEvent;
use bedrock::protocol::v1001::packets::SubChunkRequestPacket;
use serde_json::{Value, json};
use std::collections::BTreeMap;

#[derive(Clone, Copy, Default, Debug, Eq, PartialEq)]
pub(super) enum Life {
    #[default]
    Alive,
    Dead,
    Requested,
    AwaitingSpawn,
}

/// Survival HUD values last received from the Bedrock server.
pub type PlayerVitals = mcbe_rs_types::state::PlayerVitalsDto;

fn insert_game_rule(
    rules: &mut BTreeMap<String, Value>,
    rule: &bedrock::protocol::v844::types::GameRuleChanged,
) {
    use bedrock::protocol::v844::types::Type;
    let val = match rule.rule_type {
        Type::Bool(v) => json!(v),
        Type::Int(v) => json!(v),
        Type::Float(v) => json!(v),
    };
    rules.insert(rule.rule_name.clone(), val);
}

fn insert_legacy_game_rule(
    rules: &mut BTreeMap<String, Value>,
    rule: &bedrock::protocol::v2225::types::GameRuleLegacyChanged,
) {
    use bedrock::protocol::v2225::types::GameRuleLegacyType;
    let val = match rule.rule_type {
        GameRuleLegacyType::Bool(v) => json!(v),
        GameRuleLegacyType::Int(v) => json!(v),
        GameRuleLegacyType::Float(v) => json!(v),
        GameRuleLegacyType::Unknown(_) => return,
    };
    rules.insert(rule.rule_name.clone(), val);
}

fn observe_vital(vitals: &mut PlayerVitals, name: &str, value: f32, max: f32) {
    if !value.is_finite() {
        return;
    }
    match name {
        "minecraft:health" => {
            vitals.health = Some(value.max(0.0));
            if max.is_finite() && max > 0.0 {
                vitals.max_health = Some(max);
            }
        }
        "minecraft:absorption" => vitals.absorption = Some(value.max(0.0)),
        "minecraft:player.hunger" => vitals.hunger = Some(value.clamp(0.0, 20.0)),
        "minecraft:player.saturation" => vitals.saturation = Some(value.clamp(0.0, 20.0)),
        "minecraft:player.experience" => vitals.experience = Some(value.clamp(0.0, 1.0)),
        "minecraft:player.level" => vitals.level = Some(value.max(0.0).floor()),
        "minecraft:armor" => vitals.armor = Some(value.max(0.0).round() as u32),
        _ => {}
    }
}

/// Server chunk-publishing center and radius from `NetworkChunkPublisherUpdatePacket`.
#[derive(Clone, Debug, PartialEq, Eq, serde::Serialize)]
pub struct ChunkPublisherState {
    pub position: [i32; 3],
    pub radius: u32,
    pub saved_chunks: Vec<[i32; 2]>,
}

#[derive(Clone, Default)]
pub(super) struct WorldInit {
    pub(super) player: Option<PlayerSnapshot>,
    pub(super) player_unique_id: Option<i64>,
    pub(super) abilities: Option<bedrock::protocol::v776::types::SerializedAbilitiesData<Protocol>>,
    /// Dimension used for sub-chunk requests. Unlike `requested_center`, this
    /// survives a center reset when the server transfers the player.
    pub(super) dimension: Option<i32>,
    pub(super) requested_center: Option<(i32, i32, i32, i32)>,
    pub(super) requested_offsets: Option<(Vec<i8>, Vec<i8>)>,
    /// Width of the retained square chunk window (even, 4..=12). 0 uses the default (4).
    pub(super) chunk_window: i32,
    pub(super) radius_requested: bool,
    pub(super) radius_accepted: bool,
    pub(super) chunk_radius: Option<i32>,
    pub(super) chunk_publisher: Option<ChunkPublisherState>,
    pub(super) spawn_announced: bool,
    pub(super) initialized: bool,
    pub(super) life: Life,
    pub(super) vitals: PlayerVitals,
    pub(super) difficulty: Option<u32>,
    pub(super) last_server_time: Option<i32>,
    pub(super) start_level_time: Option<u64>,
    pub(super) world_name: Option<String>,
    pub(super) world_spawn: Option<[i32; 3]>,
    pub(super) player_spawn: Option<([i32; 3], i32)>,
    pub(super) world_seed: Option<u64>,
    pub(super) limited_world_size: Option<[i32; 2]>,
    pub(super) rain_level: f32,
    pub(super) lightning_level: f32,
    pub(super) raining: bool,
    pub(super) thundering: bool,
    pub(super) game_rules: BTreeMap<String, Value>,
}

impl WorldInit {
    /// Conservative guard: any layer reporting Flying may indicate that the
    /// local player is airborne, even if layer precedence is not yet known.
    pub(super) fn possibly_flying(&self) -> bool {
        const FLYING: u32 = 1 << 9;
        self.abilities.as_ref().is_some_and(|data| data.layers.iter().any(|layer| {
            layer.abilities_set & FLYING != 0 && layer.ability_values & FLYING != 0
        }))
    }

    /// Resolve only when all layers that specify a bit agree. Layer priority
    /// is not established, so conflicting or absent values stay unknown.
    pub(super) fn unanimous_ability(&self, bit: u32) -> Option<bool> {
        let data = self.abilities.as_ref()?;
        let mut result = None;
        for layer in &data.layers {
            if layer.abilities_set & bit == 0 {
                continue;
            }
            let value = layer.ability_values & bit != 0;
            if result.is_some_and(|previous| previous != value) {
                return None;
            }
            result = Some(value);
        }
        result
    }

    /// The initial load has no server-issued loading-screen ID. Send the
    /// readiness and loading-screen notifications together before committing
    /// the initialized state; dimension transfers have their own ID lifecycle.
    pub(super) fn response_batch(&mut self, packet: &Protocol) -> Option<Vec<Protocol>> {
        use bedrock::protocol::v712::packets::{
            ServerBoundLoadingScreenPacket, ServerBoundLoadingScreenPacketType,
        };
        let was_initialized = self.initialized;
        let response = self.response(packet)?;
        let mut batch = vec![response];
        if !was_initialized && self.initialized {
            batch.push(Protocol::ServerBoundLoadingScreenPacket(Box::new(
                ServerBoundLoadingScreenPacket {
                    packet_type: ServerBoundLoadingScreenPacketType::EndLoadingScreen,
                    loading_screen_id: None,
                },
            )));
        }
        Some(batch)
    }

    pub(super) fn response(&mut self, packet: &Protocol) -> Option<Protocol> {
        match packet {
            Protocol::StartGamePacket(start) => {
                self.vitals = PlayerVitals::default();
                self.difficulty = None;
                self.last_server_time = None;
                self.start_level_time = Some(start.current_level_time);
                self.world_name = (!start.level_name.is_empty()).then(|| start.level_name.clone());
                self.world_seed = Some(start.settings.seed);
                self.player_spawn = None;
                self.limited_world_size = Some([
                    start.settings.limited_world_width,
                    start.settings.limited_world_depth,
                ]);
                self.world_spawn = Some([
                    start.settings.default_spawn_block_position.x,
                    start.settings.default_spawn_block_position.y,
                    start.settings.default_spawn_block_position.z,
                ]);
                self.rain_level = start.settings.rain_level.max(0.0);
                self.lightning_level = start.settings.lightning_level.max(0.0);
                self.raining = self.rain_level > 0.0;
                self.thundering = self.lightning_level > 0.0;
                self.game_rules.clear();
                for rule in &start.settings.rule_data.rules_list {
                    insert_legacy_game_rule(&mut self.game_rules, rule);
                }
                self.player_unique_id = Some(start.target_actor_id.0);
                self.abilities = None;
                self.chunk_publisher = None;
            }
            Protocol::GameRulesChangedPacket(p) => {
                for rule in &p.rules_data.rules_list {
                    insert_game_rule(&mut self.game_rules, rule);
                }
            }
            Protocol::SetSpawnPositionPacket(p) => {
                use bedrock::protocol::v662::enums::SpawnPositionType;
                let pos = [p.block_position.x, p.block_position.y, p.block_position.z];
                match p.spawn_position_type {
                    SpawnPositionType::WorldSpawn => self.world_spawn = Some(pos),
                    SpawnPositionType::PlayerRespawn => self.player_spawn = Some((pos, p.dimension_type)),
                }
            }
            Protocol::LevelEventPacket(p) => {
                match p.event_id {
                    3001 => {
                        self.raining = true;
                        self.rain_level = (p.data as f32 / 65535.0).clamp(0.0, 1.0);
                    }
                    3002 => {
                        self.thundering = true;
                        self.lightning_level = (p.data as f32 / 65535.0).clamp(0.0, 1.0);
                    }
                    3003 => {
                        self.raining = false;
                        self.rain_level = 0.0;
                    }
                    3004 => {
                        self.thundering = false;
                        self.lightning_level = 0.0;
                    }
                    _ => {}
                }
            }
            Protocol::UpdateAbilitiesPacket(p)
                if self.player_unique_id == Some(p.data.target_player_raw_id) =>
            {
                self.abilities = Some(p.data.clone());
            }
            Protocol::SetDifficultyPacket(p) => self.difficulty = Some(p.difficulty),
            Protocol::SetTimePacket(p) => self.last_server_time = Some(p.time),
            Protocol::SetHealthPacket(p) if self.player.is_some() => {
                observe_vital(&mut self.vitals, "minecraft:health", p.health as f32, 0.0);
            }
            Protocol::UpdateAttributesPacket(p)
                if self.player.is_some_and(|player| player.runtime_id == p.target_runtime_id.0) =>
            {
                for attribute in &p.attribute_list {
                    observe_vital(
                        &mut self.vitals,
                        &attribute.attribute_name,
                        attribute.current_value,
                        attribute.max_value,
                    );
                }
            }
            _ => {}
        }
        if self.initialized
            && let Some(player) = self.player
        {
            let id = player.runtime_id;
            match packet {
                Protocol::ActorEventPacket(p)
                    if p.target_runtime_id.0 == id
                        && matches!(p.event_id, ActorEvent::Death)
                        && self.life == Life::Alive =>
                {
                    self.life = Life::Dead
                }
                Protocol::DeathInfoPacket(_) if self.life == Life::Alive => self.life = Life::Dead,
                Protocol::SetHealthPacket(p) => self.observe_health(p.health as f32),
                Protocol::UpdateAttributesPacket(p) if p.target_runtime_id.0 == id => {
                    if let Some(hp) = p
                        .attribute_list
                        .iter()
                        .find(|a| a.attribute_name == "minecraft:health")
                    {
                        self.observe_health(hp.current_value);
                    }
                }
                Protocol::PlayStatusPacket(p)
                    if matches!(p.status, PlayStatus::PlayerSpawn)
                        && self.life == Life::AwaitingSpawn =>
                {
                    self.life = Life::Alive
                }
                Protocol::RespawnPacket(p) => {
                    if p.player_runtime_id.0 != 0 && p.player_runtime_id.0 != id {
                        return None;
                    }
                    match (&p.state, self.life) {
                        (PlayerRespawnState::SearchingForSpawn, Life::Dead | Life::Alive) => {
                            self.life = Life::Requested;
                            return Some(Protocol::RespawnPacket(Box::new(RespawnPacket {
                                position: p.position,
                                state: PlayerRespawnState::ClientReadyToSpawn,
                                player_runtime_id: ActorRuntimeID(id),
                            })));
                        }
                        (PlayerRespawnState::ReadyToSpawn, Life::Requested | Life::Dead | Life::Alive) => {
                            self.life = Life::AwaitingSpawn;
                            self.requested_center = None;
                            self.player = Some(PlayerSnapshot {
                                position: p.position,
                                ..player
                            });
                            let zero = NetworkBlockPosition { x: 0, y: 0, z: 0 };
                            return Some(Protocol::PlayerActionPacket(Box::new(
                                PlayerActionPacket {
                                    player_runtime_id: ActorRuntimeID(id),
                                    action: PlayerActionType::Respawn,
                                    block_position: zero.clone(),
                                    result_pos: zero,
                                    face: 0,
                                },
                            )));
                        }
                        _ => return None,
                    }
                }
                _ => {}
            }
        }
        match packet {
            Protocol::StartGamePacket(start) => {
                self.dimension = Some(start.settings.spawn_settings.dimension);
                self.requested_center = None;
                self.player = Some(PlayerSnapshot {
                    runtime_id: start.target_runtime_id.0,
                    position: start.position,
                    rotation: start.rotation,
                });
            }
            Protocol::ChangeDimensionPacket(change) => {
                self.dimension = Some(change.dimension_id);
                self.requested_center = None;
                self.chunk_publisher = None;
                use bedrock::protocol::v712::packets::{
                    ServerBoundLoadingScreenPacket, ServerBoundLoadingScreenPacketType,
                };
                return Some(Protocol::ServerBoundLoadingScreenPacket(Box::new(
                    ServerBoundLoadingScreenPacket {
                        packet_type: ServerBoundLoadingScreenPacketType::EndLoadingScreen,
                        loading_screen_id: change.loading_screen_id,
                    },
                )));
            }
            Protocol::MovePlayerPacket(movement) => {
                if let Some(player) = &mut self.player
                    && movement.player_runtime_id.0 == player.runtime_id
                {
                    player.position = movement.position;
                    player.rotation = movement.rotation;
                    if matches!(
                        movement.position_mode,
                        bedrock::protocol::v2168::enums::PlayerPositionMode::Teleport
                            | bedrock::protocol::v2168::enums::PlayerPositionMode::Respawn
                    ) {
                        self.requested_center = None;
                        if self.life == Life::AwaitingSpawn {
                            self.life = Life::Alive;
                        }
                    }
                }
            }
            Protocol::RespawnPacket(respawn)
                if matches!(respawn.state, PlayerRespawnState::ReadyToSpawn) =>
            {
                return Some(Protocol::RespawnPacket(Box::new(RespawnPacket {
                    position: respawn.position,
                    state: PlayerRespawnState::ClientReadyToSpawn,
                    player_runtime_id: respawn.player_runtime_id.clone(),
                })));
            }
            Protocol::LevelChunkPacket(chunk) if self.dimension.is_none_or(|dim| dim == chunk.dimension_id) => {
                self.dimension.get_or_insert(chunk.dimension_id);
                if chunk.sub_chunk_count == 0
                    && chunk.client_request_sub_chunk_limit.is_some()
                    && let Some(player) = self.player
                    && player.position.0.is_finite()
                    && player.position.1.is_finite()
                    && player.position.2.is_finite()
                {
                    if !crate::subchunk::is_chunk_in_window(
                        chunk.chunk_position.x,
                        chunk.chunk_position.z,
                        player.position.0,
                        player.position.2,
                        self.effective_chunk_window(),
                    ) {
                        return None;
                    }
                    let center = (
                        chunk.chunk_position.x,
                        (player.position.1 / 16.0).floor() as i32,
                        chunk.chunk_position.z,
                    );
                    if chunk.chunk_position.x == (player.position.0 / 16.0).floor() as i32
                        && chunk.chunk_position.z == (player.position.2 / 16.0).floor() as i32
                        && self.requested_center.is_none()
                    {
                        return self.request_neighborhood(chunk.dimension_id, center);
                    }
                }
            }
            Protocol::ItemComponentPacket(_) if self.player.is_some() && !self.radius_requested => {
                self.radius_requested = true;
                return Some(Protocol::RequestChunkRadiusPacket(Box::new(
                    RequestChunkRadiusPacket {
                        chunk_radius: 16,
                        max_chunk_radius: 16,
                    },
                )));
            }
            Protocol::ChunkRadiusUpdatedPacket(radius) if radius.chunk_radius > 0 => {
                self.radius_accepted = true;
                self.chunk_radius = Some(radius.chunk_radius);
            }
            Protocol::NetworkChunkPublisherUpdatePacket(publisher) => {
                self.chunk_publisher = Some(ChunkPublisherState {
                    position: [
                        publisher.new_view_position.x,
                        publisher.new_view_position.y,
                        publisher.new_view_position.z,
                    ],
                    radius: publisher.new_view_radius,
                    saved_chunks: publisher
                        .server_built_chunks
                        .iter()
                        .map(|c| [c.x, c.z])
                        .collect(),
                });
            }
            Protocol::PlayStatusPacket(status)
                if matches!(status.status, PlayStatus::PlayerSpawn) =>
            {
                self.spawn_announced = true;
            }
            _ => {}
        }
        if self.radius_accepted
            && self.spawn_announced
            && !self.initialized
            && let Some(player) = self.player
        {
            self.initialized = true;
            return Some(Protocol::SetLocalPlayerAsInitializedPacket(Box::new(
                SetLocalPlayerAsInitializedPacket {
                    player_id: bedrock::protocol::v662::types::ActorRuntimeID(player.runtime_id),
                },
            )));
        }
        None
    }

    fn observe_health(&mut self, hp: f32) {
        if hp <= 0.0 && self.life == Life::Alive {
            self.life = Life::Dead;
        } else if hp > 0.0 && self.life != Life::Alive {
            self.life = Life::Alive;
        }
    }

    pub(super) fn request_neighborhood(
        &mut self,
        dim: i32,
        center: (i32, i32, i32),
    ) -> Option<Protocol> {
        let position = self.player.map(|player| (player.position.0, player.position.2));
        self.request_neighborhood_at(dim, center, position)
    }

    pub(super) fn effective_chunk_window(&self) -> i32 {
        if self.chunk_window <= 0 {
            4
        } else {
            crate::subchunk::normalize_chunk_window(self.chunk_window)
        }
    }

    pub(super) fn set_chunk_window(&mut self, window: i32) -> bool {
        let normalized = crate::subchunk::normalize_chunk_window(window);
        if self.effective_chunk_window() == normalized {
            return false;
        }
        self.chunk_window = normalized;
        self.requested_offsets = None;
        true
    }

    pub(super) fn request_neighborhood_at(
        &mut self,
        dim: i32,
        center: (i32, i32, i32),
        position: Option<(f32, f32)>,
    ) -> Option<Protocol> {
        self.dimension = Some(dim);
        let window = self.effective_chunk_window();
        let key = (dim, center.0, center.1, center.2);
        let (x_offsets, z_offsets) = match position {
            Some((x, z)) => (
                crate::subchunk::chunk_offsets_window(x, window),
                crate::subchunk::chunk_offsets_window(z, window),
            ),
            None => (
                crate::subchunk::chunk_offsets_window(0.0, window),
                crate::subchunk::chunk_offsets_window(0.0, window),
            ),
        };
        if self.requested_center == Some(key)
            && self.requested_offsets.as_ref() == Some(&(x_offsets.clone(), z_offsets.clone()))
        {
            return None;
        }
        self.requested_center = Some(key);
        self.requested_offsets = Some((x_offsets.clone(), z_offsets.clone()));
        let mut sub_chunk_pos_offsets = Vec::with_capacity(x_offsets.len() * z_offsets.len() * 3);
        for &offset_x in &x_offsets {
            for &offset_z in &z_offsets {
                for offset_y in -1..=1 {
                    sub_chunk_pos_offsets.push(SubChunkPosOffset {
                        offset_x,
                        offset_y,
                        offset_z,
                    });
                }
            }
        }
        sub_chunk_pos_offsets.sort_by_key(|o| {
            let dx = i32::from(o.offset_x);
            let dz = i32::from(o.offset_z);
            let dy = i32::from(o.offset_y).abs();
            (dx * dx + dz * dz, dy)
        });
        Some(Protocol::SubChunkRequestPacket(Box::new(
            SubChunkRequestPacket {
                dimension_type: dim,
                center_pos: center,
                sub_chunk_pos_offsets,
            },
        )))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use bedrock::protocol::v662::packets::PlayStatusPacket;
    use bedrock::protocol::v776::packets::ItemComponentPacket;

    #[test]
    fn time_packets_keep_the_latest_raw_value_for_late_observers() {
        use bedrock::protocol::v662::packets::SetTimePacket;

        let mut init = WorldInit::default();
        assert_eq!(init.last_server_time, None);
        for time in [-1, 0, 24_001] {
            assert!(init.response(&Protocol::SetTimePacket(Box::new(SetTimePacket { time }))).is_none());
            assert_eq!(init.last_server_time, Some(time));
        }
        assert_eq!(init.clone().last_server_time, Some(24_001));
    }

    #[test]
    fn difficulty_packets_replace_last_server_value_without_a_player() {
        use bedrock::protocol::v662::packets::SetDifficultyPacket;

        let mut init = WorldInit::default();
        assert_eq!(init.difficulty, None);
        for difficulty in [0, 3, 1] {
            let packet = Protocol::SetDifficultyPacket(Box::new(SetDifficultyPacket { difficulty }));
            assert!(init.response(&packet).is_none());
            assert_eq!(init.difficulty, Some(difficulty));
        }
        assert_eq!(init.clone().difficulty, Some(1));
    }

    #[test]
    fn abilities_are_retained_only_for_the_local_unique_id() {
        use bedrock::protocol::v662::{enums::CommandPermissionLevel, packets::UpdateAbilitiesPacket};
        use bedrock::protocol::v776::types::{SerializedAbilitiesData, SerializedAbilitiesLayer, SerializedLayer};

        let packet = |id, values| Protocol::UpdateAbilitiesPacket(Box::new(UpdateAbilitiesPacket {
            data: SerializedAbilitiesData {
                target_player_raw_id: id,
                player_permissions: 0,
                command_permissions: CommandPermissionLevel::Any,
                layers: vec![SerializedLayer {
                    serialized_layer: SerializedAbilitiesLayer::Base,
                    abilities_set: 1 << 10,
                    ability_values: values,
                    fly_speed: 0.05,
                    vertical_fly_speed: 0.05,
                    walk_speed: 0.1,
                }],
            },
        }));
        let mut world = WorldInit::default();
        assert!(!world.possibly_flying());
        world.response(&packet(42, 1 << 10));
        assert!(world.abilities.is_none());
        world.player_unique_id = Some(42);
        world.response(&packet(99, 1 << 10));
        assert!(world.abilities.is_none());
        world.response(&packet(42, 1 << 10));
        assert_eq!(world.abilities.as_ref().unwrap().layers[0].ability_values, 1 << 10);
        assert_eq!(world.unanimous_ability(1 << 10), Some(true));
        assert_eq!(world.unanimous_ability(1 << 9), None);
        world.response(&packet(99, 0));
        assert_eq!(world.abilities.as_ref().unwrap().layers[0].ability_values, 1 << 10);
        world.response(&packet(42, 0));
        assert_eq!(world.abilities.as_ref().unwrap().layers[0].ability_values, 0);
        assert_eq!(world.unanimous_ability(1 << 10), Some(false));
        let mut conflicting = world.abilities.as_ref().unwrap().layers[0].clone();
        conflicting.ability_values = 1 << 10;
        world.abilities.as_mut().unwrap().layers.push(conflicting);
        assert_eq!(world.unanimous_ability(1 << 10), None);
        world.abilities.as_mut().unwrap().layers[0].ability_values |= 1 << 9;
        assert!(!world.possibly_flying()); // Values outside the set mask are not active.
        world.abilities.as_mut().unwrap().layers[0].abilities_set |= 1 << 9;
        assert!(world.possibly_flying());
    }

    #[test]
    fn neighborhood_is_requested_again_when_crossing_a_chunk_midpoint() {
        let mut init = WorldInit {
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (7.9, 70.0, -8.1),
                rotation: (0.0, 0.0),
            }),
            ..Default::default()
        };
        let center = (0, 4, -1);
        let first = init.request_neighborhood(0, center).unwrap();
        let Protocol::SubChunkRequestPacket(first) = first else { panic!("expected request") };
        assert!(first.sub_chunk_pos_offsets.iter().any(|offset| offset.offset_x == -2));
        assert!(init.request_neighborhood(0, center).is_none());

        // Predicted motion can move ahead of the last server position.
        let second = init.request_neighborhood_at(0, center, Some((8.0, -8.1))).unwrap();
        let Protocol::SubChunkRequestPacket(second) = second else { panic!("expected request") };
        assert!(second.sub_chunk_pos_offsets.iter().any(|offset| offset.offset_x == 2));
        assert!(!second.sub_chunk_pos_offsets.iter().any(|offset| offset.offset_x == -2));
        assert!(init.request_neighborhood_at(0, center, Some((8.0, -8.1))).is_none());
    }

    #[test]
    fn survival_hud_updates_only_from_the_local_players_attributes() {
        use bedrock::protocol::v729::packets::{AttributeData, UpdateAttributesPacket};
        let mut world = WorldInit {
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (0.0, 70.0, 0.0),
                rotation: (0.0, 0.0),
            }),
            ..Default::default()
        };
        let packet = |id| {
            let attribute = |name: &str, current, max| AttributeData {
                min_value: 0.0,
                max_value: max,
                current_value: current,
                default_min: 0.0,
                default_max: max,
                default_value: max,
                attribute_name: name.into(),
                attribute_modifiers: Vec::new(),
            };
            Protocol::UpdateAttributesPacket(Box::new(UpdateAttributesPacket {
                target_runtime_id: ActorRuntimeID(id),
                attribute_list: vec![
                    attribute("minecraft:health", 13.0, 24.0),
                    attribute("minecraft:player.hunger", 15.0, 20.0),
                    attribute("minecraft:player.experience", 0.5, 1.0),
                    attribute("minecraft:player.level", 3.0, 100.0),
                ],
                ticks_since_sim_started: 0,
            }))
        };
        world.response(&packet(17));
        assert_eq!(world.vitals.health, None);
        world.response(&packet(42));
        assert_eq!(world.vitals.health, Some(13.0));
        assert_eq!(world.vitals.max_health, Some(24.0));
        assert_eq!(world.vitals.hunger, Some(15.0));
        assert_eq!(world.vitals.experience, Some(0.5));
        assert_eq!(world.vitals.level, Some(3.0));
    }

    #[test]
    fn death_search_requests_respawn_once_and_rebases_on_server_ready() {
        let mut init = WorldInit {
            initialized: true,
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (1., 71., 1.),
                rotation: (0., 0.),
            }),
            requested_center: Some((0, 0, 4, 0)),
            ..Default::default()
        };
        init.observe_health(0.);
        let pos = (100., 80., -50.);
        let respawn = |state, id| {
            Protocol::RespawnPacket(Box::new(RespawnPacket {
                state,
                position: pos,
                player_runtime_id: ActorRuntimeID(id),
            }))
        };
        assert!(
            init.response_batch(&respawn(PlayerRespawnState::SearchingForSpawn, 13))
                .is_none()
        );
        let search = respawn(PlayerRespawnState::SearchingForSpawn, 0);
        let batch = init.response_batch(&search).unwrap();
        assert!(
            matches!(&batch[..], [Protocol::RespawnPacket(p)] if p.player_runtime_id.0 == 42 && matches!(p.state, PlayerRespawnState::ClientReadyToSpawn))
        );
        assert!(init.response_batch(&search).is_none());
        let ready = respawn(PlayerRespawnState::ReadyToSpawn, 0);
        let batch = init.response_batch(&ready).unwrap();
        assert!(
            matches!(&batch[..], [Protocol::PlayerActionPacket(p)] if matches!(p.action,PlayerActionType::Respawn) && p.player_runtime_id.0 == 42)
        );
        assert_eq!(init.player.unwrap().position, pos);
        assert!(init.requested_center.is_none());
        assert_eq!(init.life, Life::AwaitingSpawn);
        assert!(init.response_batch(&ready).is_none());
        init.observe_health(20.);
        assert_eq!(init.life, Life::Alive);
        assert!(init.initialized);
    }

    #[test]
    fn initial_spawn_finishes_loading_once_and_without_a_dimension_id() {
        let mut init = WorldInit {
            player: Some(PlayerSnapshot {
                runtime_id: 178,
                position: (679.53516, 74.73283, -311.43677),
                rotation: (0.0, 0.0),
            }),
            radius_accepted: true,
            ..Default::default()
        };
        let spawn = Protocol::PlayStatusPacket(Box::new(PlayStatusPacket {
            status: PlayStatus::PlayerSpawn,
        }));
        let response = init.response_batch(&spawn).unwrap();
        assert!(
            matches!(response.as_slice(), [Protocol::SetLocalPlayerAsInitializedPacket(ack), Protocol::ServerBoundLoadingScreenPacket(end)]
            if ack.player_id.0 == 178 && end.loading_screen_id.is_none() && matches!(end.packet_type, bedrock::protocol::v712::packets::ServerBoundLoadingScreenPacketType::EndLoadingScreen))
        );
        assert!(init.response_batch(&spawn).is_none());
    }

    #[test]
    fn discarded_candidate_does_not_lose_radius_request() {
        let original = WorldInit {
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (0.5, 70.62, 0.5),
                rotation: (0.0, 0.0),
            }),
            ..WorldInit::default()
        };
        let items = Protocol::ItemComponentPacket(Box::new(ItemComponentPacket { items: vec![] }));
        let mut candidate = original.clone();
        assert!(matches!(
            candidate.response(&items),
            Some(Protocol::RequestChunkRadiusPacket(_))
        ));
        assert!(!original.radius_requested);

        // A failed/cancelled send discards the candidate. Retrying from the
        // committed state must produce the same response.
        let mut retry = original.clone();
        assert!(matches!(
            retry.response(&items),
            Some(Protocol::RequestChunkRadiusPacket(_))
        ));
        assert!(retry.response(&items).is_none());
    }

    #[test]
    fn dimension_transfer_replies_and_keeps_the_new_chunk_request_dimension() {
        let mut init = WorldInit {
            initialized: true,
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (32.5, 70.0, -16.5),
                rotation: (0.0, 0.0),
            }),
            dimension: Some(0),
            requested_center: Some((0, 0, 4, 0)),
            ..Default::default()
        };
        let transfer = Protocol::ChangeDimensionPacket(Box::new(
            bedrock::protocol::v712::packets::ChangeDimensionPacket {
                dimension_id: 1,
                position: (48.5, 70.0, -16.5),
                respawn: false,
                loading_screen_id: Some(7),
            },
        ));

        assert!(matches!(
            init.response(&transfer),
            Some(Protocol::ServerBoundLoadingScreenPacket(packet))
                if packet.loading_screen_id == Some(7)
        ));
        assert_eq!(init.dimension, Some(1));
        assert_eq!(init.requested_center, None);

        let request = init.request_neighborhood(1, (3, 4, -2));
        assert!(matches!(
            request,
            Some(Protocol::SubChunkRequestPacket(packet))
                if packet.dimension_type == 1 && packet.center_pos == (3, 4, -2)
        ));
    }

    #[test]
    fn discarded_candidate_does_not_lose_initialization_ack() {
        let mut committed = WorldInit {
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (0.5, 70.62, 0.5),
                rotation: (0.0, 0.0),
            }),
            radius_accepted: true,
            ..WorldInit::default()
        };
        let spawn = Protocol::PlayStatusPacket(Box::new(PlayStatusPacket {
            status: PlayStatus::PlayerSpawn,
        }));
        let mut candidate = committed.clone();
        assert!(matches!(
            candidate.response(&spawn),
            Some(Protocol::SetLocalPlayerAsInitializedPacket(_))
        ));
        assert!(!committed.initialized);

        let mut retry = committed.clone();
        assert!(matches!(
            retry.response(&spawn),
            Some(Protocol::SetLocalPlayerAsInitializedPacket(ack)) if ack.player_id.0 == 42
        ));
        // A successful send commits the candidate; repeated packets no longer
        // produce another acknowledgement.
        committed = retry;
        assert!(committed.initialized);
        assert!(committed.response(&spawn).is_none());
    }

    #[test]
    fn tracks_world_state_weather_and_game_rules() {
        use bedrock::protocol::v662::packets::{GameRulesChangedPacket, LevelEventPacket};
        use bedrock::protocol::v844::types::{GameRuleChanged, GameRulesChangedPacketData, Type};

        let mut world = WorldInit::default();
        let rain_start = Protocol::LevelEventPacket(Box::new(LevelEventPacket {
            event_id: 3001,
            position: (0.0, 0.0, 0.0),
            data: 32768,
        }));
        assert!(world.response(&rain_start).is_none());
        assert!(world.raining);
        assert!((world.rain_level - 0.5).abs() < 0.01);

        let thunder_start = Protocol::LevelEventPacket(Box::new(LevelEventPacket {
            event_id: 3002,
            position: (0.0, 0.0, 0.0),
            data: 65535,
        }));
        assert!(world.response(&thunder_start).is_none());
        assert!(world.thundering);
        assert!((world.lightning_level - 1.0).abs() < 0.01);

        let rules = Protocol::GameRulesChangedPacket(Box::new(GameRulesChangedPacket {
            rules_data: GameRulesChangedPacketData {
                rules_list: vec![
                    GameRuleChanged {
                        rule_name: "keepInventory".into(),
                        can_be_modified_by_player: true,
                        rule_type: Type::Bool(true),
                    },
                    GameRuleChanged {
                        rule_name: "randomTickSpeed".into(),
                        can_be_modified_by_player: true,
                        rule_type: Type::Int(3),
                    },
                ],
            },
        }));
        assert!(world.response(&rules).is_none());
        assert_eq!(world.game_rules.get("keepInventory"), Some(&serde_json::json!(true)));
        assert_eq!(world.game_rules.get("randomTickSpeed"), Some(&serde_json::json!(3)));

        let rain_stop = Protocol::LevelEventPacket(Box::new(LevelEventPacket {
            event_id: 3003,
            position: (0.0, 0.0, 0.0),
            data: 0,
        }));
        let thunder_stop = Protocol::LevelEventPacket(Box::new(LevelEventPacket {
            event_id: 3004,
            position: (0.0, 0.0, 0.0),
            data: 0,
        }));
        world.response(&rain_stop);
        world.response(&thunder_stop);
        assert!(!world.raining);
        assert!(!world.thundering);
        assert_eq!(world.rain_level, 0.0);
        assert_eq!(world.lightning_level, 0.0);
    }

    #[test]
    fn chunk_radius_and_publisher_updates_are_retained() {
        use bedrock::protocol::v662::packets::{
            ChunkRadiusUpdatedPacket, NetworkChunkPublisherUpdatePacket,
        };
        use bedrock::protocol::v662::types::{BlockPos, ChunkPos};

        let mut world = WorldInit::default();
        let radius = Protocol::ChunkRadiusUpdatedPacket(Box::new(ChunkRadiusUpdatedPacket {
            chunk_radius: 12,
        }));
        assert!(world.response(&radius).is_none());
        assert_eq!(world.chunk_radius, Some(12));

        let publisher = Protocol::NetworkChunkPublisherUpdatePacket(Box::new(
            NetworkChunkPublisherUpdatePacket {
                new_view_position: BlockPos { x: 16, y: 64, z: -32 },
                new_view_radius: 192,
                server_built_chunks: vec![ChunkPos { x: 1, z: -2 }, ChunkPos { x: 2, z: -2 }],
            },
        ));
        assert!(world.response(&publisher).is_none());
        let state = world.chunk_publisher.as_ref().expect("publisher stored");
        assert_eq!(state.position, [16, 64, -32]);
        assert_eq!(state.radius, 192);
        assert_eq!(state.saved_chunks, vec![[1, -2], [2, -2]]);
    }
}
