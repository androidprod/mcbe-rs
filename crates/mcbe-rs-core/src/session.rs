//! Logged-in session ownership, packet processing and movement.

use crate::actors::{ActorCategory, Actors, RawItemDescriptor, RemoteActor};
use crate::inventory::{EquipArmorPrep, EquipItemPrep, Inventory, TransferSlot, empty_stack};
pub use crate::inventory::InventorySnapshot;
use crate::chat::ChatIdentity;
use crate::control::ClientCommand;
use crate::events::{EventCursor, SessionEvent};
use crate::lifecycle::Lifecycle;
use crate::physics::CollisionWorld;
use crate::state::{DisconnectInfo, PlayerSnapshot, SessionPhase, SessionSnapshot, SessionStatus};
use crate::world_init::WorldInit;
use crate::{Protocol, events::SessionUpdate, physics, subchunk};
pub use crate::world_init::PlayerVitals;
use anyhow::{Context, Result, bail, ensure};
use crate::transport::BedrockConnection;
use bedrock::protocol::v662::enums::{GameType, PlayerActionType};
use bedrock::protocol::v2259::enums::{InputMode, PlayerAuthInputData};
use bedrock::protocol::v662::types::{ActorRuntimeID, BlockPos, InventoryTransaction, InventoryTransactionData, ItemUseTransactionWithActions};
use bedrock::protocol::v827::enums::PredictionType;
use bedrock::protocol::v2168::enums::PlayerPositionMode;
use bedrock::protocol::v2168::enums::NewInteractionModel;
use bedrock::protocol::v2168::packets::MovePlayerPacket;
use bedrock::protocol::v662::packets::{
    AvailableActorIdentifiersPacket, BlockActorDataPacket, NetworkStackLatencyPacket,
    RequestChunkRadiusPacket,
};
use bedrock::protocol::v898::packets::AvailableCommandsPacket;
use bedrock::protocol::v2168::types::{NetworkItemStackDescriptorV2, PlayerBlockActionData};
use bedrock::protocol::v944::types::NetworkBlockPosition;
use bedrock::protocol::v662::enums::ContainerID;
use bedrock::protocol::v975::packets::MobEquipmentPacket;
use bedrock::protocol::v898::packets::{AnimatePacketAction, SwingSource};
use bedrock::protocol::v2193::packets::SubChunkRequestResult;
use bedrock::protocol::v2193::packets::{ClientPlayMode, PlayerAuthInputPacket};
use bedrock::protocol::v2193::packets::InventoryTransactionPacket;
use bedrock::protocol::v2193::types::{ItemUseTransactionData, PackedItemUseLegacyInventoryTransaction};
use bedrock::protocol::v2225::{packets::AnimatePacket, types::ItemUseOnEntityTransactionData};
use mcbe_rs_types::command::{ArmorSlot, EquipTarget, Locomotion, MinePhase, StationAction};
use serde_json::{Value, json};
use std::collections::VecDeque;
use std::time::{Duration, Instant};

// Nominal flat-ground speeds in blocks per 20 Hz movement tick.
const DRIVE_STEP: f32 = 4.317 / 20.0;
const SPRINT_STEP: f32 = 5.612 / 20.0;
const MELEE_REACH: f32 = 3.0;
const ENTITY_INTERACTION_REACH: f32 = 6.0;
const DRIVE_INTENT_TIMEOUT: Duration = Duration::from_millis(400);
const DRIVE_DIRECTION_CHANGE_EPSILON: f32 = 0.05;
const SNEAK_STEP: f32 = 1.295 / 20.0;
const PLACEMENT_EXPIRY: Duration = Duration::from_millis(500);
const ABILITY_BUILD: u32 = 1;
const ABILITY_MINE: u32 = 1 << 1;
const ABILITY_OPEN_CONTAINERS: u32 = 1 << 3;
const ABILITY_ATTACK_PLAYERS: u32 = 1 << 4;
const ABILITY_ATTACK_MOBS: u32 = 1 << 5;
const ABILITY_NO_CLIP: u32 = 1 << 17;

struct Navigation {
    path: Vec<[i32; 3]>,
    spatial: bool,
    next: usize,
    status: &'static str,
    progress_at: Instant,
    best_distance: f32,
}

#[derive(Clone, Copy)]
struct TrackingAim {
    lead_ticks: Option<f32>,
    speed: Option<f32>,
    gravity: Option<f32>,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum VerticalMedium {
    Flight,
    Swim,
    Climb,
}

#[derive(Clone, Copy)]
struct VerticalDrive {
    medium: VerticalMedium,
    axes: [f32; 3],
    received: Instant,
}

#[derive(Clone, Copy)]
struct VehicleDrive {
    forward: f32,
    turn: f32,
    received: Instant,
}

#[derive(Clone, Copy)]
struct RepeatInteraction {
    runtime_id: u64,
    remaining: u8,
    interval: Duration,
    next_at: Instant,
}

struct SwimCollision<'a>(&'a subchunk::BlockWorld);

impl physics::CollisionWorld for SwimCollision<'_> {
    fn block(&self, x: i32, y: i32, z: i32) -> physics::BlockCollision {
        if self.0.water_only(x, y, z) {
            physics::BlockCollision::Air
        } else {
            self.0.block(x, y, z)
        }
    }
}

impl Navigation {
    fn cancel(&mut self) {
        if self.status == "moving" {
            self.status = "cancelled";
        }
    }
}

#[derive(Clone, Debug, PartialEq, serde::Serialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum RaycastHit {
    Block {
        position: [i32; 3],
        face: u8,
        click: [f32; 3],
        distance: f32,
        runtime_id: Option<u32>,
        name: Option<String>,
        boxes: Option<Vec<[f32; 6]>>,
    },
    Actor {
        runtime_id: String,
        actor_kind: String,
        feet: [f32; 3],
        distance: f32,
    },
    None,
}

struct PendingPlacement {
    transaction: PackedItemUseLegacyInventoryTransaction<Protocol>,
    queued_at: Instant,
    timing: PlacementTiming,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum PlacementTiming {
    Immediate,
    BeforeJump,
    Airborne,
}

fn terrain_eye_position(
    standing_mode: bool,
    current: physics::VerticalMotion,
    server_position: (f32, f32, f32),
    sneaking: bool,
) -> (f32, f32, f32) {
    if standing_mode {
        let eye_height = if sneaking {
            physics::SNEAKING_EYE_HEIGHT
        } else {
            physics::STANDING_EYE_HEIGHT
        };
        current.eye_position_with_offset(eye_height)
    } else {
        server_position
    }
}

fn mode_allows_drive(initialized: bool, standing_mode: bool, x: f32, z: f32) -> bool {
    !initialized || standing_mode || (x == 0.0 && z == 0.0)
}

fn requires_grounded_motion(command: &ClientCommand) -> bool {
    matches!(command, ClientCommand::WalkX(_) | ClientCommand::WalkZ(_) | ClientCommand::Jump)
}

#[derive(Default)]
struct GameModes {
    world: Option<GameType>,
    player: Option<GameType>,
}

impl GameModes {
    fn start(&mut self, world: &GameType, player: &GameType) -> bool {
        self.world = Some(world.clone());
        self.player = Some(player.clone());
        self.standing()
    }

    fn observe(&mut self, packet: &Protocol, local_unique_id: Option<i64>) -> Option<bool> {
        match packet {
            Protocol::SetPlayerGameTypePacket(p) => self.player = Some(p.player_game_type.clone()),
            Protocol::SetDefaultGameTypePacket(p) => self.world = Some(p.default_game_type.clone()),
            Protocol::UpdatePlayerGameTypePacket(p) if Some(p.target_player.0) == local_unique_id => {
                self.player = Some(p.player_game_type.clone());
            }
            _ => return None,
        }
        Some(self.standing())
    }

    fn effective(&self) -> Option<&GameType> {
        match &self.player {
            Some(GameType::Default) => self.world.as_ref(),
            other => other.as_ref(),
        }
    }

    fn standing(&self) -> bool {
        matches!(self.effective(), Some(GameType::Survival | GameType::Creative | GameType::Adventure))
    }

    fn name(&self) -> Option<&'static str> {
        Some(match self.effective()? {
            GameType::Survival => "survival",
            GameType::Creative => "creative",
            GameType::Adventure => "adventure",
            GameType::Spectator => "spectator",
            _ => "unknown",
        })
    }
}

const MAX_PACKET_VIOLATIONS: usize = 64;

/// Recorded `PacketViolationWarning` received after login.
#[derive(Clone, Debug, PartialEq, Eq, serde::Serialize)]
pub struct PacketViolationRecord {
    pub violation_type: String,
    pub violation_severity: String,
    pub violating_packet_id: String,
    pub violation_context: String,
}

/// Summary of a server command parsed from `AvailableCommandsPacket`.
#[derive(Clone, Debug, PartialEq, Eq, serde::Serialize)]
pub struct ServerCommandInfo {
    pub name: String,
    pub description: String,
    pub flags: u16,
    pub permission_level: String,
    pub aliases: Vec<String>,
    pub overloads: Vec<Vec<String>>,
}

/// Summary of an entity identifier parsed from `AvailableActorIdentifiersPacket`.
#[derive(Clone, Debug, PartialEq, Eq, serde::Serialize)]
pub struct ActorIdentifierInfo {
    pub id: String,
    pub runtime_id: Option<i32>,
    pub base_id: Option<String>,
    pub has_spawn_egg: bool,
    pub summonable: bool,
}

/// Server transfer destination received from `TransferPlayerPacket`.
#[derive(Clone, Debug, PartialEq, Eq, serde::Serialize)]
pub struct TransferTarget {
    pub server_address: String,
    pub server_port: u16,
    pub reload_world: bool,
}

/// A logged-in session. Packets received alongside login success are retained.
pub struct Session {
    connection: BedrockConnection,
    pending: VecDeque<Protocol>,
    resource_packs: crate::resource_packs::ResourcePackNegotiation,
    world_init: WorldInit,
    blocks: subchunk::BlockWorld,
    last_chunk_retry: Option<Instant>,
    chunk_retry_count: u8,
    motion: Option<physics::VerticalMotion>,
    client_tick: u64,
    last_correction_tick: Option<u64>,
    standing_mode: bool,
    game_modes: GameModes,
    walk_distance_z: Option<f32>,
    walk_goal_z: Option<f32>,
    walk_x: bool,
    drive: Option<((f32, f32), Instant)>,
    vertical_drive: Option<VerticalDrive>,
    sprinting: bool,
    sneaking: bool,
    swimming: bool,
    crawling: bool,
    prev_sprinting: bool,
    prev_sneaking: bool,
    prev_crawling: bool,
    look: Option<(f32, f32)>,
    walk_blocked: bool,
    movement_protocol: MovementProtocol,
    /// Whether auto-jump is enabled (walking into a solid block jumps up onto it).
    auto_jump: bool,
    /// Remaining 20 Hz ticks in which a single jump request can be consumed.
    jump_pending: u8,
    actors: Actors,
    scoreboard: crate::scoreboard::Scoreboard,
    navigation: Option<Navigation>,
    inventory: Inventory,
    placement: Option<PendingPlacement>,
    mining_target: Option<([i32; 3], u8)>,
    mining_auto_aim: bool,
    mining_enforce_reach: bool,
    mining_expires_at: u64,
    mining_swing_pending: bool,
    last_broadcast_held: Option<(u8, i16, u32)>,
    local_flying: bool,
    flight_start_pending: bool,
    camera_mode: String,
    block_actions: Vec<PlayerBlockActionData<Protocol>>,
    using_item: Option<(u8, Instant)>,
    teleport_ack: Option<PlayerSnapshot>,
    tracked_entity: Option<u64>,
    tracking_aim: Option<TrackingAim>,
    mounted_on: Option<i64>,
    controlling_mount: bool,
    vehicle_drive: Option<VehicleDrive>,
    last_attack: Option<Instant>,
    repeat_interaction: Option<RepeatInteraction>,
    dragon_egg_seen: bool,
    packet_violations: VecDeque<PacketViolationRecord>,
    server_commands: Vec<ServerCommandInfo>,
    actor_identifiers: Vec<ActorIdentifierInfo>,
    last_transfer: Option<TransferTarget>,
    last_server_latency_ts: Option<u64>,
    logged_decode_errors: std::collections::HashSet<u16>,
    events: EventCursor,
    lifecycle: Lifecycle,
    chat_identity: ChatIdentity,
}

pub use mcbe_rs_types::control::MovementProtocol;

impl Session {
    /// Take ownership after login, retaining packets received in the same batch.
    #[allow(dead_code)]
    pub(crate) fn new(
        connection: BedrockConnection,
        pending: VecDeque<Protocol>,
        chat_identity: ChatIdentity,
    ) -> Self {
        Self::new_with_policy(
            connection,
            pending,
            chat_identity,
            crate::resource_packs::ResourcePackPolicy::default(),
        )
    }

    /// Take ownership after login with an explicit resource-pack policy.
    pub(crate) fn new_with_policy(
        mut connection: BedrockConnection,
        pending: VecDeque<Protocol>,
        chat_identity: ChatIdentity,
        resource_pack_policy: crate::resource_packs::ResourcePackPolicy,
    ) -> Self {
        connection.bad_packets = bedrock::network::tokio::BadPacketPolicy::Skip;
        Self {
            connection,
            pending,
            resource_packs: crate::resource_packs::ResourcePackNegotiation::new(resource_pack_policy),
            world_init: WorldInit::default(),
            blocks: subchunk::BlockWorld::default(),
            last_chunk_retry: None,
            chunk_retry_count: 0,
            motion: None,
            client_tick: 0,
            last_correction_tick: None,
            standing_mode: false,
            game_modes: GameModes::default(),
            walk_distance_z: None,
            walk_goal_z: None,
            walk_x: false,
            drive: None,
            vertical_drive: None,
            sprinting: false,
            sneaking: false,
            swimming: false,
            crawling: false,
            prev_sprinting: false,
            prev_sneaking: false,
            prev_crawling: false,
            look: None,
            walk_blocked: false,
            movement_protocol: MovementProtocol::PlayerAuthInput,
            auto_jump: true,
            jump_pending: 0,
            actors: Actors::default(),
            scoreboard: Default::default(),
            navigation: None,
            inventory: Inventory::default(),
            placement: None,
            mining_target: None,
            mining_auto_aim: true,
            mining_enforce_reach: true,
            mining_expires_at: 0,
            mining_swing_pending: false,
            last_broadcast_held: None,
            local_flying: false,
            flight_start_pending: false,
            camera_mode: "first_person".to_owned(),
            block_actions: Vec::new(),
            using_item: None,
            teleport_ack: None,
            tracked_entity: None,
            tracking_aim: None,
            mounted_on: None,
            controlling_mount: false,
            vehicle_drive: None,
            last_attack: None,
            repeat_interaction: None,
            dragon_egg_seen: false,
            packet_violations: VecDeque::new(),
            server_commands: Vec::new(),
            actor_identifiers: Vec::new(),
            last_transfer: None,
            last_server_latency_ts: None,
            logged_decode_errors: std::collections::HashSet::new(),
            events: EventCursor::new(SessionSnapshot {
                status: SessionStatus::Active,
                phase: SessionPhase::ResourcePacks,
                player: None,
                loaded_sub_chunks: 0,
            }),
            lifecycle: Lifecycle::default(),
            chat_identity,
        }
    }

    /// Current post-login initialization phase.
    pub fn phase(&self) -> SessionPhase {
        SessionPhase::from_progress(
            self.resource_packs.is_finished(),
            self.world_init.initialized,
        )
    }

    /// Copy the current presentation state without exposing transport details.
    ///
    /// State advances when the caller drives [`Self::recv`] and [`Self::tick`].
    /// This is not a liveness check and does not include local prediction.
    pub fn snapshot(&self) -> SessionSnapshot {
        SessionSnapshot {
            status: self.status(),
            phase: self.phase(),
            player: self.player(),
            loaded_sub_chunks: self.blocks.len(),
        }
    }

    /// Locally known lifecycle state, independent of world initialization.
    pub fn status(&self) -> SessionStatus {
        self.lifecycle.status()
    }

    /// First server disconnect reason, retained even after local closure.
    pub fn disconnect_info(&self) -> Option<&DisconnectInfo> {
        self.lifecycle.disconnect_info()
    }

    /// Send validated plain chat using the identity fixed during login.
    ///
    /// No local echo is generated. Success only means the packet was sent, not
    /// that the server accepted or delivered it. If this future is cancelled,
    /// delivery may be ambiguous; do not automatically retry.
    ///
    /// # Errors
    ///
    /// Rejects terminal or uninitialized sessions. Transport send errors mark
    /// the session failed; the caller must then close it.
    pub async fn send_chat(&mut self, text: &crate::chat::ChatText) -> Result<()> {
        self.lifecycle.ensure_active()?;
        anyhow::ensure!(
            self.world_init.initialized,
            "chat requires world initialization"
        );
        let packet = self.chat_identity.packet(text);
        if let Err(error) = self
            .connection
            .send(&[packet])
            .await
            .context("sending chat message")
        {
            self.lifecycle.fail();
            return Err(error);
        }
        Ok(())
    }

    /// Apply a local control request, without waiting for or sending a packet.
    ///
    /// A walk request starts when the session can safely send movement ticks.
    /// Stopping a walk does not stop ordinary stationary movement input.
    ///
    /// # Errors
    ///
    /// Returns an error without modifying the session if validation fails or the
    /// session is no longer active.
    pub fn apply(&mut self, command: ClientCommand) -> Result<()> {
        self.lifecycle.ensure_active()?;
        command.validate()?;
        if requires_grounded_motion(&command) {
            ensure!(
                !self.world_init.initialized
                    || (self.standing_mode && !self.world_init.possibly_flying()),
                "ground movement is not supported in the current state"
            );
        }
        match command {
            ClientCommand::WalkZ(distance) | ClientCommand::WalkX(distance) => {
                self.cancel_navigation();
                self.cancel_jump_placement();
                self.drive = None;
                self.walk_x = matches!(command, ClientCommand::WalkX(_));
                self.walk_distance_z = Some(distance);
                self.walk_goal_z = None;
                self.walk_blocked = false;
            }
            ClientCommand::StopWalking => {
                self.cancel_navigation();
                self.cancel_jump_placement();
                self.drive = None;
                self.vertical_drive = None;
                self.vehicle_drive = None;
                self.repeat_interaction = None;
                self.walk_distance_z = None;
                self.walk_goal_z = None;
                self.walk_blocked = false;
            }
            ClientCommand::Jump => {
                self.cancel_navigation();
                self.cancel_jump_placement();
                self.jump_pending = 3;
            }
            ClientCommand::SetAutoJump(enabled) => {
                self.auto_jump = enabled;
            }
            ClientCommand::Look { pitch, yaw } => {
                self.look = Some((pitch, yaw.rem_euclid(360.0)));
            }
            ClientCommand::SetMovementProtocol(protocol) => {
                if protocol == MovementProtocol::MovePlayer {
                    self.cancel_navigation();
                    self.teleport_ack = None;
                    self.mining_target = None;
                    self.block_actions.clear();
                    self.placement = None;
                }
                self.movement_protocol = protocol;
            }
            _ => bail!("unsupported client command"),
        }
        Ok(())
    }

    /// Explicitly select client-authoritative movement when the server is
    /// configured with `server-authoritative-movement=client-auth`.
    pub fn use_client_authoritative_movement(&mut self) {
        self.teleport_ack = None;
        self.cancel_jump_placement();
        self.movement_protocol = MovementProtocol::MovePlayer;
    }

    pub fn movement_protocol(&self) -> MovementProtocol {
        self.movement_protocol
    }

    pub fn view_rotation(&self) -> Option<(f32, f32)> {
        self.look.or_else(|| self.player().map(|p| p.rotation))
    }

    pub fn is_sprinting(&self) -> bool {
        self.sprinting
    }

    pub fn is_sneaking(&self) -> bool {
        self.sneaking
    }

    pub fn is_swimming(&self) -> bool {
        self.swimming
    }

    pub fn is_crawling(&self) -> bool {
        self.crawling
    }

    pub fn set_sprinting(&mut self, enabled: bool) {
        self.sprinting = enabled && !self.sneaking;
    }

    pub fn set_sneaking(&mut self, enabled: bool) {
        self.sneaking = enabled;
        if enabled {
            self.sprinting = false;
        }
    }

    pub fn camera_mode(&self) -> &str {
        &self.camera_mode
    }

    pub fn set_camera_mode(&mut self, mode: &str) -> Result<String> {
        let normalized = match mode.trim().to_ascii_lowercase().as_str() {
            "first_person" | "first" | "1st" | "0" => "first_person",
            "third_person_back" | "third_person" | "third_back" | "3rd" | "1" => "third_person_back",
            "third_person_front" | "third_front" | "front" | "2" => "third_person_front",
            other => bail!("unsupported camera mode `{other}` (expected first_person, third_person_back, or third_person_front)"),
        };
        self.camera_mode = normalized.to_owned();
        Ok(self.camera_mode.clone())
    }

    pub fn eye_position(&self) -> Option<(f32, f32, f32)> {
        self.motion
            .map(|motion| self.eye_position_for_motion(motion))
            .or_else(|| self.player().map(|p| p.position))
    }

    pub fn look_direction_vec(&self) -> Option<[f32; 3]> {
        let (pitch, yaw) = self.view_rotation()?;
        let (x, y, z) = look_vector(pitch, yaw);
        Some([x, y, z])
    }

    pub fn client_tick(&self) -> u64 {
        self.client_tick
    }

    pub fn last_attack_elapsed_ms(&self) -> Option<u128> {
        self.last_attack.map(|t| t.elapsed().as_millis())
    }

    pub fn mining_target(&self) -> Option<([i32; 3], u8)> {
        self.mining_target
    }

    pub fn navigation_active(&self) -> bool {
        self.navigation.is_some()
    }

    pub fn tracked_counts(&self) -> (usize, usize) {
        (self.actors.iter().count(), self.actors.items().count())
    }

    pub fn recipes_list(&self, filter: Option<&str>, limit: usize) -> Value {
        let mut items = self.inventory.recipes_summary(filter);
        let total = items.len();
        let truncated = total > limit;
        items.truncate(limit);
        json!({
            "count": items.len(),
            "total": total,
            "truncated": truncated,
            "recipes": items
        })
    }

    pub fn drive_axes(&self) -> Option<(f32, f32)> {
        self.drive
            .filter(|(_, received)| received.elapsed() <= DRIVE_INTENT_TIMEOUT)
            .map(|(axes, _)| axes)
    }

    pub fn jump_pending(&self) -> bool {
        self.jump_pending > 0
    }

    pub fn has_repeat_interaction(&self) -> bool {
        self.repeat_interaction.is_some()
    }

    pub fn mounted_on(&self) -> Option<i64> {
        self.mounted_on
    }

    pub fn cancel_mining(&mut self) -> Result<bool> {
        let Some((pos, face)) = self.mining_target else {
            return Ok(false);
        };
        self.mine_with_options(MinePhase::Abort, pos, face, false, false)?;
        Ok(true)
    }

    /// Pick the best visible face (0..=5) on `position` from the local player's eye,
    /// falling back to the dominant face turned toward the player if not yet visible.
    pub fn preferred_mine_face(&self, position: [i32; 3], max_dist: f32) -> u8 {
        let Ok(eye) = self.interaction_eye() else {
            return 1;
        };
        if let Some((hit, _)) = visible_block_target(&self.blocks, eye, position, None, max_dist) {
            return hit.face;
        }
        let dx = eye.0 - (position[0] as f32 + 0.5);
        let dy = eye.1 - (position[1] as f32 + 0.5);
        let dz = eye.2 - (position[2] as f32 + 0.5);
        if dy.abs() >= dx.abs() && dy.abs() >= dz.abs() {
            if dy >= 0.0 { 1 } else { 0 }
        } else if dz.abs() >= dx.abs() {
            if dz >= 0.0 { 3 } else { 2 }
        } else if dx >= 0.0 {
            5
        } else {
            4
        }
    }

    pub fn cancel_repeat_interaction(&mut self) -> bool {
        self.repeat_interaction.take().is_some()
    }

    pub fn cancel_tracking(&mut self) -> bool {
        let had = self.tracked_entity.take().is_some();
        self.tracking_aim = None;
        had
    }

    pub fn cancel_navigation_public(&mut self) -> bool {
        let had = self.navigation.is_some();
        self.cancel_navigation();
        had
    }

    /// Convert world `(wx, wz)` movement vector back to camera-relative `(forward, strafe)`.
    pub fn world_to_local_move(wx: f32, wz: f32, yaw_deg: f32) -> (f32, f32) {
        let rad = yaw_deg.to_radians();
        let (sin_y, cos_y) = rad.sin_cos();
        let forward = wx * (-sin_y) + wz * cos_y;
        let strafe = wx * (-cos_y) + wz * (-sin_y);
        (forward, strafe)
    }

    /// Consolidated state snapshot for one tracked entity by runtime ID.
    pub fn entity_state(&self, runtime_id: u64) -> Option<Value> {
        let actor = self.actors.get(runtime_id)?;
        let (hw, h) = actor.dimensions();
        let center = actor.center();
        let identity = self.remote_player_identity(runtime_id);
        let skin = identity.and_then(|(_, uuid)| self.actors.player_skin(&uuid));
        let extra = self.actors.extra(runtime_id);
        let eye = self.eye_position();
        let distance = eye.map(|e| (distance_squared(e, center).sqrt() * 100.0).round() / 100.0);
        let aabb_distance = eye.map(|e| (actor.distance_squared_to_aabb(e).sqrt() * 100.0).round() / 100.0);
        Some(json!({
            "runtime_id": actor.runtime_id.to_string(),
            "kind": actor.kind,
            "category": actor.category().as_str(),
            "name": identity.map(|(name, _)| name),
            "uuid": identity.map(|(_, uuid)| uuid.to_string()),
            "alive": actor.health.is_none_or(|hp| hp > 0.0),
            "feet": [actor.feet.0, actor.feet.1, actor.feet.2],
            "center": [center.0, center.1, center.2],
            "velocity": [actor.velocity.0, actor.velocity.1, actor.velocity.2],
            "yaw": actor.yaw,
            "pitch": extra.map(|m| m.pitch),
            "head_yaw": extra.map(|m| m.head_yaw),
            "variant": extra.and_then(|m| m.variant),
            "color_index": extra.and_then(|m| m.color_index),
            "skin_rgba_base64": skin.map(|s| &s.rgba_base64),
            "skin_revision": skin.map(|s| s.revision),
            "skin_width": skin.map(|s| s.width),
            "skin_height": skin.map(|s| s.height),
            "slim_arms": skin.map(|s| s.slim_arms),
            "cape_rgba_base64": skin.and_then(|s| s.cape_rgba_base64.as_deref()),
            "cape_width": skin.and_then(|s| s.cape_width),
            "cape_height": skin.and_then(|s| s.cape_height),
            "skin_geometry_json": skin.and_then(|s| s.skin_geometry_json.as_deref()),
            "skin_resource_patch_json": skin.and_then(|s| s.skin_resource_patch_json.as_deref()),
            "health": actor.health,
            "max_health": actor.max_health,
            "scale": actor.scale,
            "dimensions": [hw * 2.0, h],
            "bounding_box": actor.bounding_box(),
            "distance": distance,
            "aabb_distance": aabb_distance,
            "state": self.actor_state(runtime_id),
            "attributes": self.entity_attributes(Some(runtime_id)).ok(),
            "equipment": self.entity_equipment(Some(runtime_id)).ok(),
            "effects": self.effects_info(Some(runtime_id)).ok()
        }))
    }

    /// Convert camera-relative `(forward, strafe)` into Bedrock world `(x, z)` axes.
    /// `forward > 0` moves along view yaw; `strafe > 0` moves to the player's right.
    pub fn local_to_world_move(forward: f32, strafe: f32, yaw_deg: f32) -> (f32, f32) {
        let rad = yaw_deg.to_radians();
        let (sin_y, cos_y) = rad.sin_cos();
        let fx = -sin_y;
        let fz = cos_y;
        let rx = -cos_y;
        let rz = -sin_y;
        let x = forward * fx + strafe * rx;
        let z = forward * fz + strafe * rz;
        let len = x.hypot(z).max(1.0);
        (x / len, z / len)
    }

    pub fn inventory_revision(&self) -> u64 {
        self.inventory.revision()
    }

    pub fn inventory_selected(&self) -> u8 {
        self.inventory.selected
    }

    /// Aim the player's camera toward a world-space coordinate `[x, y, z]`.
    pub fn look_at(&mut self, target: [f32; 3]) -> Result<(f32, f32)> {
        self.lifecycle.ensure_active()?;
        ensure!(target.iter().all(|v| v.is_finite()), "target coordinates must be finite");
        let eye = self
            .motion
            .map(|motion| self.eye_position_for_motion(motion))
            .or_else(|| self.player().map(|p| p.position))
            .context("player position is unavailable")?;
        let (pitch, yaw) = compute_look_angles(eye, (target[0], target[1], target[2]));
        let dx = target[0] - eye.0;
        let dy = target[1] - eye.1;
        let dz = target[2] - eye.2;
        ensure!(dx != 0.0 || dy != 0.0 || dz != 0.0, "target matches current eye position");
        self.apply(ClientCommand::Look { pitch, yaw })?;
        Ok((pitch, yaw))
    }

    /// Aim the player's camera toward a tracked actor, optionally solving lead & projectile gravity.
    pub fn look_at_actor(
        &mut self,
        runtime_id: u64,
        lead_ticks: Option<f32>,
        projectile_speed: Option<f32>,
        projectile_gravity: Option<f32>,
    ) -> Result<(f32, f32, f32, [f32; 3])> {
        self.lifecycle.ensure_active()?;
        let eye = self
            .motion
            .map(|motion| self.eye_position_for_motion(motion))
            .or_else(|| self.player().map(|p| p.position))
            .context("player position is unavailable")?;
        let actor = self.actors.get(runtime_id).context("actor is no longer tracked")?;
        let (tx, ty, tz) = actor.center();
        let (vx, vy, vz) = actor.velocity;
        let speed = projectile_speed.filter(|s| s.is_finite() && *s > 0.05);
        let gravity = projectile_gravity.filter(|g| g.is_finite() && *g >= 0.0).unwrap_or(0.05);

        let mut aim = [tx, ty, tz];
        let mut t = lead_ticks.filter(|l| l.is_finite() && *l >= 0.0).unwrap_or(0.0);
        if let Some(v) = speed {
            for _ in 0..3 {
                let dx = tx + vx * t - eye.0;
                let dy = ty + vy * t - eye.1;
                let dz = tz + vz * t - eye.2;
                t = (dx * dx + dy * dy + dz * dz).sqrt() / v;
            }
            aim = [
                tx + vx * t,
                ty + vy * t + 0.5 * gravity * t * t,
                tz + vz * t,
            ];
        } else if t > 0.0 {
            aim = [tx + vx * t, ty + vy * t, tz + vz * t];
        }
        let dist = ((aim[0] - eye.0).powi(2) + (aim[1] - eye.1).powi(2) + (aim[2] - eye.2).powi(2)).sqrt();
        let (pitch, yaw) = self.look_at(aim)?;
        Ok((pitch, yaw, dist, aim))
    }

    pub fn is_using_item(&self) -> bool {
        self.using_item.is_some_and(|(_, started)| started.elapsed() < Duration::from_secs(5))
    }

    /// Cast a ray from the player's eye along the current view direction against
    /// known server blocks and nearby tracked actors.
    pub fn raycast(&self, max_distance: f32) -> Result<RaycastHit> {
        self.lifecycle.ensure_active()?;
        ensure!(max_distance.is_finite(), "max_distance must be finite");
        let max_dist = max_distance.clamp(0.5, 16.0);
        let eye = self
            .motion
            .map(|motion| self.eye_position_for_motion(motion))
            .or_else(|| self.player().map(|p| p.position))
            .context("player position is unavailable")?;
        let (pitch_deg, yaw_deg) = self.view_rotation().unwrap_or((0.0, 0.0));
        let (dx, dy, dz) = look_vector(pitch_deg, yaw_deg);
        let actor_hit = raycast_actors(self.actors.iter(), eye, (dx, dy, dz), max_dist);
        let block_hit = raycast_blocks(&self.blocks, eye, (dx, dy, dz), max_dist);
        match (actor_hit, block_hit) {
            (Some(a), Some(b)) => {
                if a.3 < b.distance {
                    Ok(RaycastHit::Actor {
                        runtime_id: a.0.to_string(),
                        actor_kind: a.1,
                        feet: a.2,
                        distance: a.3,
                    })
                } else {
                    Ok(b.into_hit(&self.blocks))
                }
            }
            (Some(a), None) => Ok(RaycastHit::Actor {
                runtime_id: a.0.to_string(),
                actor_kind: a.1,
                feet: a.2,
                distance: a.3,
            }),
            (None, Some(b)) => Ok(b.into_hit(&self.blocks)),
            (None, None) => Ok(RaycastHit::None),
        }
    }

    /// Most recently transmitted packet tick, if any movement was sent.
    pub fn last_sent_movement_tick(&self) -> Option<u64> {
        self.client_tick.checked_sub(1)
    }
    /// Request a short walk along world Z, once initialized. Positive is +Z.
    /// Movement stops at the goal or when nearby collision data is unknown.
    pub fn walk_z(&mut self, distance: f32) -> Result<()> {
        self.apply(ClientCommand::WalkZ(distance))
    }

    /// Decoded block runtime IDs, if a sub-chunk was received. No collision
    /// assumption can be made from these IDs without a server block registry.
    pub fn blocks(&self) -> &subchunk::BlockWorld {
        &self.blocks
    }

    /// Return the latest server-provided local player position, if StartGame arrived.
    pub fn player(&self) -> Option<PlayerSnapshot> {
        self.world_init.player
    }

    /// Whether the final world-initialization acknowledgement has been sent.
    pub fn initialization_sent(&self) -> bool {
        self.world_init.initialized
    }

    /// True from observed local death until the server confirms the new life.
    pub fn is_respawning(&self) -> bool {
        self.world_init.life != crate::world_init::Life::Alive
    }

    /// Last locally simulated player position at the feet, or None until movement starts.
    pub fn simulated_position(&self) -> Option<physics::VerticalMotion> {
        self.motion
    }

    /// Last locally simulated eye position, accounting for the current sneak height.
    pub fn simulated_eye_position(&self) -> Option<(f32, f32, f32)> {
        self.motion.map(|motion| self.eye_position_for_motion(motion))
    }

    /// Iterate over tracked server entities without including the local player.
    pub fn remote_actors(&self) -> impl Iterator<Item = &RemoteActor> {
        self.actors.iter()
    }

    /// Lightweight real-time pose snapshots for nearby remote actors (used for 20 Hz delta push).
    pub fn remote_actor_poses(
        &self,
        center: (f32, f32, f32),
    ) -> Vec<(u64, mcbe_rs_types::events::ActorPoseDto)> {
        use bedrock::protocol::v975::enums::ActorFlags;
        let max_dist_sq = 96.0f32.powi(2);
        let mut out = Vec::new();
        for actor in self.actors.iter() {
            let priority = matches!(
                actor.category(),
                ActorCategory::Boss | ActorCategory::Crystal | ActorCategory::Player
            );
            if !priority && distance_squared(center, actor.feet) > max_dist_sq {
                continue;
            }
            let id = actor.runtime_id;
            let extra = self.actors.extra(id);
            let flags = self.actors.flags(id).unwrap_or_default();
            let has = |flag: ActorFlags| flags & (1i64 << flag as u32) != 0;
            out.push((
                id,
                mcbe_rs_types::events::ActorPoseDto {
                    runtime_id: id.to_string(),
                    feet: [actor.feet.0, actor.feet.1, actor.feet.2],
                    velocity: [actor.velocity.0, actor.velocity.1, actor.velocity.2],
                    yaw: actor.yaw,
                    pitch: extra.map_or(0.0, |m| m.pitch),
                    head_yaw: extra.map_or(actor.yaw, |m| m.head_yaw),
                    sneaking: has(ActorFlags::Sneaking),
                    swimming: has(ActorFlags::Swimming),
                    gliding: has(ActorFlags::Gliding),
                    on_fire: has(ActorFlags::OnFire),
                    health: actor.health,
                },
            ));
        }
        out
    }

    /// Compact entity snapshots for the game view. Skin bytes are fetched separately.
    pub fn render_entities(&self, center: (f32, f32, f32)) -> Vec<Value> {
        use bedrock::protocol::v975::enums::ActorFlags;

        enum Entity<'a> {
            Actor(&'a RemoteActor),
            Item(&'a crate::actors::TrackedItemActor),
        }
        let mut nearby = Vec::new();
        for actor in self.actors.iter() {
            let distance = distance_squared(center, actor.feet);
            let priority = matches!(actor.category(), ActorCategory::Boss | ActorCategory::Crystal | ActorCategory::Player);
            if priority || distance <= 96.0f32.powi(2) {
                nearby.push((!priority, distance, Entity::Actor(actor)));
            }
        }
        for item in self.actors.items() {
            let distance = distance_squared(center, item.feet);
            if distance <= 96.0f32.powi(2) {
                nearby.push((true, distance, Entity::Item(item)));
            }
        }
        nearby.sort_by(|a, b| a.0.cmp(&b.0).then(a.1.total_cmp(&b.1)));
        nearby.into_iter().take(256).map(|(_, distance, entity)| {
            let distance = (distance.sqrt() * 100.0).round() / 100.0;
            match entity {
                Entity::Actor(actor) => {
                    let id = actor.runtime_id;
                    let identity = self.remote_player_identity(id);
                    let extra = self.actors.extra(id);
                    let flags = self.actors.flags(id).unwrap_or_default();
                    let has = |flag: ActorFlags| flags & (1i64 << flag as u32) != 0;
                    let name = |item: Option<&RawItemDescriptor>| item.and_then(|item| {
                        self.inventory.item_name(item.id)
                            .or_else(|| crate::registry::state(item.block_runtime_id).map(|block| block.name.as_str()))
                    });
                    let equipment = self.actors.equipment_for(id).map(|eq| json!({
                        "main_hand": name(eq.main_hand.as_ref()),
                        "offhand": name(eq.offhand.as_ref()),
                        "head": name(eq.head.as_ref()),
                        "torso": name(eq.torso.as_ref()),
                        "legs": name(eq.legs.as_ref()),
                        "feet": name(eq.feet.as_ref())
                    }));
                    let (hw, height) = actor.dimensions();
                    let block = match actor.kind.as_str() {
                        "minecraft:falling_block" | "falling_block" => extra
                            .and_then(|m| m.variant)
                            .and_then(|id| crate::registry::state(id as u32))
                            .map(|block| block.name.as_str()),
                        "minecraft:tnt" | "tnt" => Some("minecraft:tnt"),
                        _ => None,
                    };
                    json!({
                        "runtime_id": id.to_string(),
                        "kind": actor.kind,
                        "category": actor.category().as_str(),
                        "name": identity.map(|(name, _)| name),
                        "uuid": identity.map(|(_, uuid)| uuid.to_string()),
                        "game_mode": extra.and_then(|m| m.game_mode),
                        "skin_revision": identity.and_then(|(_, uuid)| self.actors.player_skin(&uuid)).map(|skin| skin.revision),
                        "nametag": extra.and_then(|m| m.nametag.as_deref()),
                        "feet": actor.feet,
                        "velocity": actor.velocity,
                        "yaw": actor.yaw,
                        "pitch": extra.map(|m| m.pitch),
                        "head_yaw": extra.map(|m| m.head_yaw),
                        "variant": extra.and_then(|m| m.variant),
                        "mark_variant": extra.and_then(|m| m.mark_variant),
                        "skin_id": extra.and_then(|m| m.skin_id),
                        "color_index": extra.and_then(|m| m.color_index),
                        "swell": extra.and_then(|m| m.swell),
                        "painting": extra.and_then(|m| m.painting.as_deref()),
                        "item_block_name": block,
                        "baby": has(ActorFlags::Baby),
                        "sneaking": has(ActorFlags::Sneaking),
                        "sprinting": has(ActorFlags::Sprinting),
                        "swimming": has(ActorFlags::Swimming),
                        "gliding": has(ActorFlags::Gliding),
                        "on_fire": has(ActorFlags::OnFire),
                        "charged": has(ActorFlags::Powered) || has(ActorFlags::Charged),
                        "sheared": has(ActorFlags::Sheared),
                        "sitting": has(ActorFlags::Sitting),
                        "tamed": has(ActorFlags::Tamed),
                        "saddled": has(ActorFlags::Saddled),
                        "invisible": has(ActorFlags::Invisible),
                        "equipment": equipment,
                        "health": actor.health,
                        "max_health": actor.max_health,
                        "scale": actor.scale,
                        "dimensions": [hw * 2.0, height],
                        "bounding_box": actor.bounding_box(),
                        "distance": distance
                    })
                }
                Entity::Item(item) => {
                    let stack = item.item.as_ref();
                    json!({
                        "runtime_id": item.runtime_id.to_string(),
                        "kind": "minecraft:item",
                        "category": "item",
                        "feet": item.feet,
                        "velocity": item.velocity,
                        "yaw": 0,
                        "item_name": stack.and_then(|item| self.inventory.item_name(item.id)),
                        "item_block_name": stack.and_then(|item| crate::registry::state(item.block_runtime_id)).map(|block| block.name.as_str()),
                        "item_count": stack.map(|item| item.count),
                        "dimensions": [0.25, 0.25],
                        "distance": distance
                    })
                }
            }
        }).collect()
    }

    /// Server-reported name and UUID for a currently visible remote player.
    pub fn remote_player_identity(&self, runtime_id: u64) -> Option<(&str, uuid::Uuid)> {
        let identity = self.actors.player_identity(runtime_id)?;
        Some((&identity.name, identity.uuid))
    }

    fn remote_player_info(&self, actor: &RemoteActor) -> Value {
        let identity = self.remote_player_identity(actor.runtime_id);
        json!({
            "name": identity.map(|(name, _)| name),
            "uuid": identity.map(|(_, uuid)| uuid.to_string()),
            "runtime_id": actor.runtime_id.to_string(),
            "visible": true,
            "local": false,
            "feet": actor.feet,
            "velocity": actor.velocity,
            "yaw": actor.yaw,
            "health": actor.health,
            "max_health": actor.max_health,
            "alive": actor.health.map(|hp| hp > 0.0),
            "state": self.actor_state(actor.runtime_id),
        })
    }

    fn actor_state(&self, runtime_id: u64) -> Option<Value> {
        let flags = self.actors.flags(runtime_id)?;
        let has = |bit: u32| (flags & (1i64 << bit)) != 0;
        Some(json!({
            "on_fire": has(0),
            "sneaking": has(1),
            "riding": has(2),
            "sprinting": has(3),
            "using_item": has(4),
            "invisible": has(5),
            "gliding": has(32),
            "swimming": has(56),
        }))
    }

    fn player_candidates(&self, name: &str) -> impl Iterator<Item = &RemoteActor> {
        self.actors.iter().filter(move |actor| {
            self.remote_player_identity(actor.runtime_id)
                .is_some_and(|(candidate, _)| candidate.eq_ignore_ascii_case(name))
        })
    }

    /// Return the local player or the server-observed details of a named player / runtime ID.
    pub fn player_info(&self, name: Option<&str>, runtime_id: Option<u64>) -> Result<Value> {
        ensure!(name.is_none() || runtime_id.is_none(), "specify either name or runtime_id");
        let local = self.player().context("local player is unavailable")?;
        if runtime_id == Some(local.runtime_id)
            || (runtime_id.is_none() && name.is_none_or(|n| n.eq_ignore_ascii_case(&self.chat_identity.player_name)))
        {
            let feet = self.motion.map(|motion| motion.feet).unwrap_or((
                local.position.0, local.position.1 - physics::STANDING_EYE_HEIGHT, local.position.2
            ));
            let uuid = self.actors.player_roster()
                .find(|identity| Some(identity.unique_id) == self.world_init.player_unique_id)
                .map(|identity| identity.uuid.to_string());
            return Ok(json!({
                "name": self.chat_identity.player_name,
                "uuid": uuid,
                "runtime_id": local.runtime_id.to_string(),
                "visible": true,
                "local": true,
                "feet": feet,
                "rotation": self.look.unwrap_or(local.rotation),
                "respawning": self.is_respawning(),
                "on_ground": self.motion.map(|motion| motion.on_ground),
                "sprinting": self.sprinting,
                "sneaking": self.sneaking,
                "swimming": self.swimming,
                "crawling": self.crawling,
                "using_item": self.using_item.is_some(),
                "mount": self.mount_info(),
                "may_fly": self.may_fly(),
                "flying": self.world_init.unanimous_ability(1 << 9),
                "state": self.actor_state(local.runtime_id),
                "vitals": self.player_vitals(),
            }));
        }
        if let Some(id) = runtime_id {
            let actor = self.actors.get(id).filter(|a| a.category() == ActorCategory::Player)
                .context("player runtime_id is not visible")?;
            return Ok(self.remote_player_info(actor));
        }
        let name = name.context("player name is required")?;
        let mut matches = self.player_list().into_iter().filter(|entry| {
            entry["name"].as_str().is_some_and(|candidate| candidate.eq_ignore_ascii_case(name))
        });
        let player = matches.next().context("player name was not observed")?;
        ensure!(matches.next().is_none(), "player name is ambiguous; use runtime_id");
        Ok(player)
    }

    /// Merge the latest server roster with entities visible in the current dimension.
    pub fn player_list(&self) -> Vec<Value> {
        let mut visible = std::collections::BTreeMap::new();
        let mut players = Vec::new();
        if let Ok(local) = self.player_info(None, None) {
            players.push(local);
        }
        for actor in self.actors.iter().filter(|a| a.category() == ActorCategory::Player) {
            let info = self.remote_player_info(actor);
            if let Some((_, uuid)) = self.remote_player_identity(actor.runtime_id) {
                visible.insert(uuid, info);
            } else {
                players.push(info);
            }
        }
        for identity in self.actors.player_roster() {
            if players.first().is_some_and(|p| p["local"] == true && p["uuid"] == identity.uuid.to_string()) {
                continue;
            }
            players.push(visible.remove(&identity.uuid).unwrap_or_else(|| json!({
                "uuid": identity.uuid.to_string(),
                "name": identity.name,
                "runtime_id": null,
                "visible": false,
                "local": false,
                "feet": null,
            })));
        }
        players.extend(visible.into_values());
        players
    }

    /// Return the local inventory or visible equipment for another player.
    pub fn player_inventory(&self, name: Option<&str>, runtime_id: Option<u64>) -> Result<Value> {
        let player = self.player_info(name, runtime_id)?;
        let local = player["local"] == true;
        let equipment = player["runtime_id"].as_str().and_then(|id| id.parse::<u64>().ok())
            .and_then(|id| self.entity_equipment(Some(id)).ok());
        Ok(json!({
            "player": player,
            "complete": local && self.inventory.content_is_verified(),
            "inventory": local.then(|| self.detailed_inventory()),
            "equipment": equipment,
        }))
    }

    /// Face a nearby named player and drop an existing stack for them to collect.
    /// This does not claim delivery; wait for `ItemPickedUp` from the server.
    pub async fn give_item(&mut self, name: &str, slot: Option<u8>, count: Option<u8>) -> Result<Value> {
        let eye = self.gameplay_eye()?;
        self.inventory.drop_source(slot.map(usize::from), count)?;
        ensure!(self.teleport_ack.is_none(), "wait for teleport acknowledgement before dropping");
        let (id, center) = {
            let mut matches = self.player_candidates(name);
            let player = matches.next().context("target player is not visible")?;
            ensure!(matches.next().is_none(), "target player name is ambiguous");
            ensure!(player.health.is_none_or(|health| health > 0.0), "target player is dead");
            (player.runtime_id, player.center())
        };
        let delta = (center.0 - eye.0, center.1 - eye.1, center.2 - eye.2);
        let distance = (delta.0.powi(2) + delta.1.powi(2) + delta.2.powi(2)).sqrt();
        ensure!((0.01..=3.0).contains(&distance), "target player must be within 3 blocks");
        let direction = (delta.0 / distance, delta.1 / distance, delta.2 / distance);
        ensure!(raycast_blocks(&self.blocks, eye, direction, distance).is_none(), "target player is obstructed");
        self.apply(ClientCommand::StopWalking)?;
        self.tracking_aim = None;
        self.look_at(center.into())?;
        ensure!(self.tick().await?, "could not send handoff orientation");
        let mut result = self.drop_item(slot, count, false).await?;
        result["method"] = json!("ground_drop");
        result["recipient_runtime_id"] = json!(id.to_string());
        result["delivery_confirmed"] = json!(false);
        Ok(result)
    }

    fn eye_height(&self) -> f32 {
        if self.swimming || self.crawling {
            physics::CRAWLING_EYE_HEIGHT
        } else if self.sneaking {
            physics::SNEAKING_EYE_HEIGHT
        } else {
            physics::STANDING_EYE_HEIGHT
        }
    }

    fn eye_position_for_motion(&self, motion: physics::VerticalMotion) -> (f32, f32, f32) {
        motion.eye_position_with_offset(self.eye_height())
    }

    fn interaction_eye(&self) -> Result<(f32, f32, f32)> {
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        self.motion.map(|motion| self.eye_position_for_motion(motion))
            .or_else(|| self.player().map(|player| player.position))
            .context("player position is unavailable")
    }

    fn gameplay_eye(&self) -> Result<(f32, f32, f32)> {
        ensure!(!self.is_spectator(), "spectators cannot interact with the world or inventory");
        self.interaction_eye()
    }

    fn is_spectator(&self) -> bool {
        matches!(self.game_modes.effective(), Some(GameType::Spectator))
    }

    fn is_adventure(&self) -> bool {
        matches!(self.game_modes.effective(), Some(GameType::Adventure))
    }

    /// Whether the server has put the player in Creative mode.
    pub fn is_creative(&self) -> bool {
        matches!(self.game_modes.effective(), Some(GameType::Creative))
    }

    fn ability_not_denied(&self, ability: u32) -> bool {
        self.world_init.unanimous_ability(ability) != Some(false)
    }

    fn check_adventure_block(
        &self,
        position: [i32; 3],
        held_item: &NetworkItemStackDescriptorV2,
        placing: bool,
    ) -> Result<()> {
        if !self.is_adventure() {
            return Ok(());
        }
        let (can_place_on, can_destroy) = subchunk::item_block_permissions(&held_item.user_data_buffer)?;
        let [x, y, z] = position;
        let id = self.blocks.runtime_ids(x, y, z).and_then(|ids| ids.first().copied())
            .context("adventure mode requires a known target block")?;
        let block = crate::registry::resolve_block(id).context("unknown target block")?;
        let allowed = if placing { &can_place_on } else { &can_destroy };
        ensure!(adventure_allows_block(allowed, &block.name), "selected item does not permit this block in adventure mode");
        Ok(())
    }

    /// Aim the player's camera at the visible part of a block (falls back to its center).
    fn face_block(&mut self, position: [i32; 3], face: u8) {
        let Ok(eye) = self.interaction_eye() else { return };
        let target = visible_block_target(&self.blocks, eye, position, Some(face), MINING_REACH)
            .map(|(_, point)| point)
            .or_else(|| mine_aim_target(eye, position));
        if let Some(target) = target
            && distance_squared(eye, (target[0], target[1], target[2])) > 1e-6
        {
            let _ = self.look_at(target);
        }
    }

    /// Report how the block at `position` relates to the eye: closest distance to
    /// its shape, whether it is visible (unobstructed line of sight within 16 blocks),
    /// whether it is mineable (visible within [`MINING_REACH`]) and the face seen.
    pub fn inspect_block_visibility(&self, position: [i32; 3]) -> BlockVisibility {
        let Some(eye) = self.motion.map(|motion| self.eye_position_for_motion(motion)).or_else(|| self.player().map(|p| p.position)) else {
            return BlockVisibility::default();
        };
        let Some(boxes) = target_boxes_for_cell(&self.blocks, position[0], position[1], position[2]) else {
            return BlockVisibility::default();
        };
        let distance = block_aabb_distance(eye, position, &boxes);
        if distance > 16.0 {
            return BlockVisibility { distance: Some(distance), ..BlockVisibility::default() };
        }
        let mut hit = visible_block_target(&self.blocks, eye, position, None, 16.0);
        if distance <= MINING_REACH
            && hit.as_ref().is_some_and(|(h, _)| h.distance > MINING_REACH)
            && let Some(near) = visible_block_target(&self.blocks, eye, position, None, MINING_REACH)
        {
            hit = Some(near);
        }
        BlockVisibility {
            distance: Some(distance),
            visible: hit.is_some(),
            mineable: hit.as_ref().is_some_and(|(h, _)| h.distance <= MINING_REACH),
            face: hit.as_ref().map(|(h, _)| h.face),
            hit_distance: hit.as_ref().map(|(h, _)| h.distance),
        }
    }

    /// Queue an empty-hand mining action for the next PlayerAuthInput tick with
    /// default AI/MCP rules (auto-aim at the block face and 3-block reach limit).
    pub fn mine(&mut self, phase: MinePhase, position: [i32; 3], face: u8) -> Result<()> {
        self.mine_with_options(phase, position, face, true, true)
    }

    /// Queue a mining action with explicit control over auto-aim and the 3-block reach check.
    ///
    /// - MCP / AI callers pass `auto_aim = true, enforce_reach = true` so the bot faces the block
    ///   and only mines visible blocks within [`MINING_REACH`] (3 blocks).
    /// - WebUI / human callers pass `auto_aim = false, enforce_reach = false` so camera aim is
    ///   never hijacked and standard Bedrock reach is not artificially capped at 3 blocks.
    pub fn mine_with_options(
        &mut self,
        phase: MinePhase,
        position: [i32; 3],
        face: u8,
        auto_aim: bool,
        enforce_reach: bool,
    ) -> Result<()> {
        let target = (position, face);
        if phase == MinePhase::Abort {
            let Some(active) = self.mining_target else {
                return Ok(());
            };
            ensure!(self.movement_protocol == MovementProtocol::PlayerAuthInput, "mining requires PlayerAuthInput");
            ensure!(self.block_actions.len() < 16, "mining command queue is full");
            self.mining_target = None;
            self.mining_auto_aim = true;
            self.mining_enforce_reach = true;
            self.block_actions.push(block_action(PlayerActionType::AbortDestroyBlock, active));
            return Ok(());
        }
        let eye = self.gameplay_eye()?;
        ensure!(self.supports_mining(), "mining is not permitted in the current state");
        ensure!(face < 6, "invalid block face");
        ensure!(self.block_actions.len() < 15, "mining command queue is full");
        if self.is_creative() && phase == MinePhase::Finish {
            return Ok(()); // Creative Start queues the complete destruction.
        }
        // For Finish, if the block is already gone and nothing is actively being mined,
        // treat it as already finished instead of failing with a stale target error.
        if phase == MinePhase::Finish
            && self.mining_target.is_none()
            && target_boxes_for_cell(&self.blocks, position[0], position[1], position[2]).is_none()
        {
            return Ok(());
        }
        let mut aim = None;
        let [x, y, z] = position;
        if self.is_adventure() {
            let item = self.inventory.equipment(self.inventory.selected).context("no adventure tool selected")?;
            self.check_adventure_block(position, &item, false)?;
        }
        if enforce_reach {
            match target_boxes_for_cell(&self.blocks, x, y, z) {
                Some(boxes) => {
                    ensure!(
                        block_aabb_distance(eye, position, &boxes) <= MINING_REACH,
                        "block is out of {MINING_REACH}-block mining reach"
                    );
                    let (_, point) = visible_block_target(&self.blocks, eye, position, Some(face), MINING_REACH)
                        .context("block is not visible within 3 blocks (line of sight is blocked)")?;
                    if auto_aim {
                        aim = Some(point);
                    }
                }
                None => {
                    // Already broken (Finish after the server removed it) or not loaded.
                    ensure!(phase == MinePhase::Finish, "no mineable block is loaded at this position");
                    let full = [[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]];
                    ensure!(
                        block_aabb_distance(eye, position, &full) <= MINING_REACH,
                        "block is out of {MINING_REACH}-block mining reach"
                    );
                }
            }
        } else if auto_aim {
            aim = visible_block_target(&self.blocks, eye, position, Some(face), 16.0)
                .map(|(_, point)| point)
                .or_else(|| mine_aim_target(eye, position));
        }
        if self.is_creative() {
            let id = self.blocks.runtime_ids(x, y, z).and_then(|ids| ids.first().copied())
                .context("block is not loaded")?;
            ensure!(target_boxes_for_cell(&self.blocks, x, y, z).is_some(), "no block at the target");
            ensure!(self.placement.as_ref().is_none_or(|pending| pending.queued_at.elapsed() > PLACEMENT_EXPIRY),
                "another block interaction is pending");
            let slot = self.inventory.selected;
            let held = self.inventory.equipment(slot).unwrap_or_else(empty_stack);
            let click = aim.map(|[px, py, pz]| [
                (px - x as f32).clamp(0.0, 1.0),
                (py - y as f32).clamp(0.0, 1.0),
                (pz - z as f32).clamp(0.0, 1.0),
            ]).unwrap_or([0.5f32; 3]);
            let transaction = creative_destroy_transaction(position, face, click, slot, held, id, eye)?;
            self.placement = Some(PendingPlacement {
                transaction, queued_at: Instant::now(), timing: PlacementTiming::Immediate,
            });
            self.mining_swing_pending = true;
            if let Some(point) = aim {
                let _ = self.look_at([point[0], point[1], point[2]]);
            }
            return Ok(());
        }
        let (action, effective_target) = match phase {
            MinePhase::Start => {
                if self.mining_target == Some(target) {
                    // Already mining this exact target: refresh expiry and re-aim cleanly.
                    self.mining_auto_aim = auto_aim;
                    self.mining_enforce_reach = enforce_reach;
                    self.mining_expires_at = self.client_tick.saturating_add(700);
                    if let Some(point) = aim
                        && distance_squared(eye, (point[0], point[1], point[2])) > 1e-6
                    {
                        let _ = self.look_at(point);
                    }
                    return Ok(());
                }
                if let Some(prev) = self.mining_target.take() {
                    // Cleanly abort the previous mining target before switching to a new block.
                    self.block_actions.push(block_action(PlayerActionType::AbortDestroyBlock, prev));
                }
                self.mining_target = Some(target);
                self.mining_auto_aim = auto_aim;
                self.mining_enforce_reach = enforce_reach;
                self.mining_expires_at = self.client_tick.saturating_add(700);
                self.mining_swing_pending = true;
                (PlayerActionType::StartDestroyBlock, target)
            }
            MinePhase::Finish => {
                let active = match self.mining_target {
                    Some((cur_pos, cur_face)) if cur_pos == position => (cur_pos, cur_face),
                    Some((cur_pos, _)) => {
                        anyhow::bail!(
                            "mining target has changed (active {:?}, requested {:?})",
                            cur_pos,
                            position
                        );
                    }
                    None => {
                        anyhow::bail!("mining target is not active (was aborted or never started)");
                    }
                };
                self.mining_target = None;
                self.mining_auto_aim = true;
                self.mining_enforce_reach = true;
                (PlayerActionType::PredictDestroyBlock, active)
            }
            MinePhase::Abort => unreachable!("handled above"),
        };
        self.block_actions.push(block_action(action, effective_target));
        if let Some(point) = aim
            && distance_squared(eye, (point[0], point[1], point[2])) > 1e-6
        {
            let _ = self.look_at(point);
        }
        Ok(())
    }

    /// Whether the current movement mode can carry mining requests.
    pub fn supports_mining(&self) -> bool {
        self.can_send_block_interactions() && self.ability_not_denied(ABILITY_MINE)
            && (!self.is_adventure() || self.adventure_has_allowlist(false))
    }

    /// Whether placement can be attempted with the current held item.
    pub fn supports_placement(&self) -> bool {
        self.can_send_block_interactions() && self.ability_not_denied(ABILITY_BUILD)
            && (!self.is_adventure() || self.adventure_has_allowlist(true))
    }

    fn can_send_block_interactions(&self) -> bool {
        self.standing_mode && (!self.world_init.possibly_flying() || self.supports_flight())
            && self.movement_protocol == MovementProtocol::PlayerAuthInput
    }

    fn adventure_has_allowlist(&self, placing: bool) -> bool {
        self.inventory.equipment(self.inventory.selected)
            .and_then(|item| subchunk::item_block_permissions(&item.user_data_buffer).ok())
            .is_some_and(|(place, destroy)| if placing { !place.is_empty() } else { !destroy.is_empty() })
    }

    /// Send a main-hand swing and attack transaction against a tracked actor
    /// with default AI/MCP 3-block reach enforcement.
    pub async fn attack(&mut self, runtime_id: u64) -> Result<()> {
        self.attack_with_options(runtime_id, true).await
    }

    /// Send a main-hand swing and attack transaction against a tracked actor,
    /// optionally enforcing the 3-block melee reach & line-of-sight limit.
    pub async fn attack_with_options(&mut self, runtime_id: u64, enforce_reach: bool) -> Result<()> {
        self.entity_interaction_with_options(runtime_id, 1, Some(SwingSource::Attack), enforce_reach)
            .await
            .context("sending actor attack")?;
        self.last_attack = Some(Instant::now());
        Ok(())
    }

    /// Pick and equip a melee weapon from the current hotbar by base damage.
    pub async fn equip_best_weapon(&mut self) -> Result<Value> {
        let slot = self.inventory.best_hotbar_weapon().context("no known melee weapon in the ready hotbar")?;
        self.select_hotbar(slot).await?;
        Ok(json!({"slot": slot, "item": self.inventory.equipment(slot).map(|stack| self.inventory.item_json(&stack))}))
    }

    /// Pick one visible actor in melee range and attack it once, with a client-side minimum interval.
    pub async fn attack_nearest(&mut self, category: &str, cooldown_ms: u64, auto_equip: bool) -> Result<Value> {
        let eye = self.interaction_eye()?;
        ensure!(matches!(category, "hostile" | "passive" | "player" | "boss" | "crystal"), "unsupported attack category");
        ensure!((50..=5000).contains(&cooldown_ms), "cooldown_ms must be in 50..=5000");
        if let Some(remaining) = self.last_attack.and_then(|last| Duration::from_millis(cooldown_ms).checked_sub(last.elapsed())) {
            return Ok(json!({"attacked": false, "cooldown_remaining_ms": remaining.as_millis()}));
        }
        let id = self.actors.iter().filter(|actor| {
            actor.category().as_str() == category && actor.health.is_none_or(|health| health > 0.0)
                && actor.distance_squared_to_aabb(eye) <= MELEE_REACH * MELEE_REACH
        }).filter_map(|actor| {
            let center = actor.center();
            let delta = (center.0 - eye.0, center.1 - eye.1, center.2 - eye.2);
            let distance = distance_squared(eye, center).sqrt();
            let unobstructed = distance <= f32::EPSILON || raycast_blocks(&self.blocks, eye, (
                delta.0 / distance, delta.1 / distance, delta.2 / distance,
            ), distance).is_none();
            unobstructed.then_some((actor.runtime_id, actor.distance_squared_to_aabb(eye)))
        }).min_by(|a, b| a.1.total_cmp(&b.1)).map(|(id, _)| id);
        let Some(id) = id else { return Ok(json!({"attacked": false, "reason": "no_target"})); };
        if auto_equip {
            self.equip_best_weapon().await?;
        }
        self.attack(id).await?;
        Ok(json!({"attacked": true, "runtime_id": id.to_string()}))
    }

    /// Send a right-click interact transaction against a tracked actor.
    pub async fn interact_actor(&mut self, runtime_id: u64) -> Result<()> {
        self.entity_interaction(runtime_id, 0, Some(SwingSource::Interact))
            .await
            .context("sending actor interaction")
    }

    /// Interact once and schedule a bounded number of further interactions on movement ticks.
    pub async fn repeat_interact(&mut self, runtime_id: u64, count: u8, interval_ms: u64) -> Result<Value> {
        ensure!((1..=10).contains(&count) && (500..=5000).contains(&interval_ms),
            "count must be in 1..=10 and interval_ms in 500..=5000");
        self.interact_actor(runtime_id).await?;
        let interval = Duration::from_millis(interval_ms);
        self.repeat_interaction = (count > 1).then(|| RepeatInteraction {
            runtime_id, remaining: count - 1, interval, next_at: Instant::now() + interval,
        });
        Ok(json!({"accepted": true, "runtime_id": runtime_id.to_string(), "remaining": count - 1}))
    }

    async fn tick_repeat_interaction(&mut self, now: Instant) -> Result<()> {
        let Some(mut repeat) = self.repeat_interaction.filter(|repeat| now >= repeat.next_at) else { return Ok(()); };
        self.repeat_interaction = None;
        match self.interact_actor(repeat.runtime_id).await {
            Ok(()) if repeat.remaining > 1 => {
                repeat.remaining -= 1;
                repeat.next_at = Instant::now() + repeat.interval;
                self.repeat_interaction = Some(repeat);
            }
            Err(error) if self.status() != SessionStatus::Active => return Err(error),
            _ => {}
        }
        Ok(())
    }

    /// Use the normal interaction transaction to request mounting a nearby vehicle or animal.
    pub async fn ride_actor(&mut self, runtime_id: u64) -> Result<()> {
        self.gameplay_eye()?;
        ensure!(self.mounted_on.is_none(), "dismount before interacting with another mount");
        let mount = self.actors.get(runtime_id).context("mount is not visible")?;
        ensure!(crate::actors::is_rideable(&mount.kind), "target is not a known mount");
        self.interact_actor(runtime_id).await
    }

    /// Report the local player's most recent server-confirmed mount link.
    pub fn mount_info(&self) -> Option<Value> {
        let id = self.mounted_on?;
        let actor = self.actors.iter().find(|actor| actor.unique_id == id);
        Some(json!({
            "unique_id": id.to_string(),
            "runtime_id": actor.map(|actor| actor.runtime_id.to_string()),
            "kind": actor.map(|actor| actor.kind.as_str()),
            "controlling": self.controlling_mount,
        }))
    }

    /// Request release from the current server-confirmed mount.
    pub async fn dismount(&mut self) -> Result<()> {
        use bedrock::protocol::v898::packets::{InteractPacket, InteractPacketAction};
        let eye = self.interaction_eye()?;
        let id = self.mounted_on.context("player does not have a confirmed mount")?;
        let mount = self.actors.iter().find(|actor| actor.unique_id == id).context("mount is not visible")?;
        let packet = Protocol::InteractPacket(Box::new(InteractPacket {
            action: InteractPacketAction::StopRiding,
            target_runtime_id: ActorRuntimeID(mount.runtime_id),
            mouse_position: Some(eye),
        }));
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("requesting dismount");
        }
        Ok(())
    }

    /// Submit short-lived forward and steering input to a controlled boat or minecart.
    pub fn drive_vehicle(&mut self, forward: f32, turn: f32, pitch: f32, yaw: f32) -> Result<()> {
        self.gameplay_eye()?;
        ensure!(self.movement_protocol == MovementProtocol::PlayerAuthInput
            && self.teleport_ack.is_none() && self.controlling_mount, "a server-confirmed driving seat is required");
        let mount = self.actors.iter().find(|a| Some(a.unique_id) == self.mounted_on).context("mount is not visible")?;
        ensure!(mount.kind.ends_with("boat") || mount.kind.ends_with("raft") || mount.kind.ends_with("minecart"),
            "vehicle control requires a boat, raft, or minecart");
        ensure!((-1.0..=1.0).contains(&forward) && (-1.0..=1.0).contains(&turn), "invalid vehicle axes");
        self.apply(ClientCommand::Look { pitch, yaw })?;
        self.vehicle_drive = Some(VehicleDrive { forward, turn, received: Instant::now() });
        Ok(())
    }

    async fn tick_vehicle(&mut self, now: Instant) -> Result<bool> {
        let Some(drive) = self.vehicle_drive else { return Ok(false); };
        let Some(mount) = self.actors.iter().find(|a| Some(a.unique_id) == self.mounted_on) else { return Ok(false); };
        let player = self.player().context("player is unavailable")?;
        let left = -drive.turn;
        let forward = drive.forward;
        let active = now.saturating_duration_since(drive.received) <= DRIVE_INTENT_TIMEOUT;
        let motion = physics::VerticalMotion::from_eye_position(player.position);
        let mut input = standing_input(self.look.unwrap_or(player.rotation), motion, motion, self.client_tick, false, false);
        input.vehicle_rotation = Some((0.0, mount.yaw));
        input.client_predicted_vehicle = Some(bedrock::protocol::v662::types::ActorUniqueID(mount.unique_id));
        input.input_data.push(PlayerAuthInputData::IsInClientPredictedVehicle);
        if active {
            let axes = (left, forward);
            input.move_vector = axes;
            input.analog_move_vector = axes;
            input.raw_move_vector = axes;
            for (pressed, flag) in [
                (forward > 0.2, PlayerAuthInputData::Up),
                (forward < -0.2, PlayerAuthInputData::Down),
                (left > 0.2, PlayerAuthInputData::Left),
                (left < -0.2, PlayerAuthInputData::Right),
            ] {
                if pressed {
                    input.input_data.push(flag);
                }
            }
            if mount.kind.ends_with("boat") || mount.kind.ends_with("raft") {
                if left < -0.2 || forward > 0.2 && left <= 0.2 {
                    input.input_data.push(PlayerAuthInputData::PaddlingLeft);
                }
                if left > 0.2 || forward > 0.2 && left >= -0.2 {
                    input.input_data.push(PlayerAuthInputData::PaddlingRight);
                }
            }
        } else {
            self.vehicle_drive = None;
        }
        self.send_locomotion_input(input).await?;
        Ok(true)
    }

    /// Steer an elytra glide already reported by the server.
    pub fn steer_glide(&mut self, pitch: f32, yaw: f32) -> Result<()> {
        self.interaction_eye()?;
        ensure!(self.gliding(), "the server has not reported an active glide");
        self.tracking_aim = None;
        self.apply(ClientCommand::Look { pitch, yaw })
    }

    fn gliding(&self) -> bool {
        self.player().and_then(|player| self.actors.flags(player.runtime_id))
            .is_some_and(|flags| flags & (1i64 << 32) != 0)
            && self.movement_protocol == MovementProtocol::PlayerAuthInput
            && !self.world_init.possibly_flying()
    }

    async fn tick_glide(&mut self, player: PlayerSnapshot, before: physics::VerticalMotion) -> Result<bool> {
        let rotation = self.look.unwrap_or(player.rotation);
        let (x, y, z) = physics::glide_velocity(
            (before.velocity_xz.0, before.velocity_y, before.velocity_xz.1), rotation.0, rotation.1,
        );
        let mut next = before;
        for (axis, velocity) in [x, y, z].into_iter().enumerate() {
            let delta = velocity.clamp(-4.0, 4.0);
            let steps = (delta.abs() / 0.2).ceil().max(1.0) as u8;
            for _ in 0..steps {
                let mut feet: [f32; 3] = next.feet.into();
                feet[axis] += delta / f32::from(steps);
                if body_clear_with_height(feet.into(), &self.blocks, physics::STANDING_HEIGHT).is_none() {
                    break;
                }
                next.feet = feet.into();
            }
        }
        next.velocity_xz = (next.feet.0 - before.feet.0, next.feet.2 - before.feet.2);
        next.velocity_y = next.feet.1 - before.feet.1;
        next.on_ground = y < 0.0 && has_ground_support(next.feet, &self.blocks);
        let mut input = standing_input(rotation, before, next, self.client_tick, false, false);
        if next.on_ground {
            input.input_data.push(PlayerAuthInputData::StopGliding);
        }
        self.send_locomotion_input(input).await?;
        self.motion = Some(next);
        Ok(true)
    }

    async fn entity_interaction(
        &mut self,
        runtime_id: u64,
        action_type: i32,
        swing_source: Option<SwingSource>,
    ) -> Result<()> {
        self.entity_interaction_with_options(runtime_id, action_type, swing_source, true)
            .await
    }

    async fn entity_interaction_with_options(
        &mut self,
        runtime_id: u64,
        action_type: i32,
        swing_source: Option<SwingSource>,
        enforce_reach: bool,
    ) -> Result<()> {
        let eye = self.gameplay_eye()?;
        let reach = entity_interaction_reach(action_type).context("unsupported actor interaction")?;
        let actor = self.actors.get(runtime_id).context("actor is no longer tracked")?;
        if action_type == 1 {
            let ability = if actor.category() == ActorCategory::Player { ABILITY_ATTACK_PLAYERS } else { ABILITY_ATTACK_MOBS };
            ensure!(self.ability_not_denied(ability), "the server disallows this attack");
            ensure!(actor.health.is_none_or(|health| health > 0.0), "target actor is dead");
        }
        let (hw, h) = actor.dimensions();
        if enforce_reach {
            ensure!(
                actor.distance_squared_to_aabb(eye) <= reach * reach,
                "actor is out of reach"
            );
        }
        let click_pos = (
            eye.0.clamp(actor.feet.0 - hw, actor.feet.0 + hw) - actor.feet.0,
            eye.1.clamp(actor.feet.1, actor.feet.1 + h) - actor.feet.1,
            eye.2.clamp(actor.feet.2 - hw, actor.feet.2 + hw) - actor.feet.2,
        );
        if action_type == 1 && enforce_reach {
            let target = (
                actor.feet.0 + click_pos.0,
                actor.feet.1 + click_pos.1,
                actor.feet.2 + click_pos.2,
            );
            let delta = (target.0 - eye.0, target.1 - eye.1, target.2 - eye.2);
            let distance = (delta.0 * delta.0 + delta.1 * delta.1 + delta.2 * delta.2).sqrt();
            if distance > f32::EPSILON {
                ensure!(
                    raycast_blocks(
                        &self.blocks,
                        eye,
                        (delta.0 / distance, delta.1 / distance, delta.2 / distance),
                        distance,
                    )
                    .is_none(),
                    "target actor is obstructed"
                );
            }
        }
        let player = self.player().context("player is unavailable")?;
        let packets = [
            Protocol::AnimatePacket(Box::new(AnimatePacket {
                action: AnimatePacketAction::Swing,
                target_runtime_id: ActorRuntimeID(player.runtime_id),
                data: 0.0,
                swing_source,
                hand: 0,
            })),
            Protocol::InventoryTransactionPacket(Box::new(InventoryTransactionPacket {
                legacy_request_id: 0,
                legacy_set_item_slots: None,
                actions: Vec::new(),
                data: InventoryTransactionData::ItemUseOnEntity(ItemUseOnEntityTransactionData {
                    actor_runtime_id: runtime_id,
                    action_type,
                    hotbar_slot: i32::from(self.inventory.selected),
                    hand: 0,
                    held_item: self.inventory.equipment(self.inventory.selected).unwrap_or_else(empty_stack),
                    player_position: eye,
                    click_position: click_pos,
                }),
            })),
        ];
        if let Err(error) = self.connection.send(&packets).await {
            self.lifecycle.fail();
            return Err(error.into());
        }
        Ok(())
    }

    /// Right-click use held item in air (e.g. food/tool) or interact with a block.
    pub async fn use_item(
        &mut self,
        slot: Option<u8>,
        position: Option<[i32; 3]>,
        face: Option<u8>,
        click: Option<[f32; 3]>,
    ) -> Result<()> {
        let eye = self.gameplay_eye()?;
        let slot = slot.unwrap_or(self.inventory.selected);
        if slot != self.inventory.selected {
            self.select_hotbar(slot).await?;
        }
        let held_item = self.inventory.equipment(slot).unwrap_or_else(empty_stack);
        let player = self.player().context("player is unavailable")?;
        let item_use = if let Some([x, y, z]) = position {
            let face = face.unwrap_or(1);
            ensure!(face < 6, "invalid block face");
            let [cx, cy, cz] = click.unwrap_or([0.5, 0.5, 0.5]);
            ensure!(
                [cx, cy, cz].iter().all(|v| v.is_finite() && (0.0..=1.0).contains(v)),
                "invalid click position"
            );
            ensure!(
                distance_squared(eye, (x as f32 + cx, y as f32 + cy, z as f32 + cz)) <= 36.0,
                "block is out of reach"
            );
            let target_id = self
                .blocks
                .runtime_ids(x, y, z)
                .and_then(|ids| ids.first().copied())
                .unwrap_or(0);
            ItemUseTransactionData {
                action_type: 0, // ClickBlock / interact
                trigger_type: 1, // PlayerInput
                block_position: NetworkBlockPosition { x, y, z },
                block_face: face,
                hotbar_slot: i32::from(slot),
                hand: 0,
                held_item,
                player_position: eye,
                click_position: (cx, cy, cz),
                block_runtime_id: target_id,
                client_prediction: 1,
                client_cooldown_state: 0,
            }
        } else {
            ItemUseTransactionData {
                action_type: 1, // ClickAir / use item
                trigger_type: 0,
                block_position: NetworkBlockPosition { x: 0, y: 0, z: 0 },
                block_face: 255,
                hotbar_slot: i32::from(slot),
                hand: 0,
                held_item,
                player_position: eye,
                click_position: (0.0, 0.0, 0.0),
                block_runtime_id: 0,
                client_prediction: 0,
                client_cooldown_state: 0,
            }
        };
        let packets = [
            Protocol::AnimatePacket(Box::new(AnimatePacket {
                action: AnimatePacketAction::Swing,
                target_runtime_id: ActorRuntimeID(player.runtime_id),
                data: 0.0,
                swing_source: Some(SwingSource::Interact),
                hand: 0,
            })),
            Protocol::InventoryTransactionPacket(Box::new(InventoryTransactionPacket {
                legacy_request_id: 0,
                legacy_set_item_slots: None,
                actions: Vec::new(),
                data: InventoryTransactionData::ItemUse(item_use),
            })),
        ];
        if position.is_none() {
            self.using_item = Some((slot, Instant::now()));
        } else {
            self.using_item = None;
        }
        if let Err(error) = self.connection.send(&packets).await {
            self.using_item = None;
            self.lifecycle.fail();
            return Err(error).context("sending item use");
        }
        Ok(())
    }

    /// Release or consume a charged held item (bow, trident, food, potion, shield).
    pub async fn release_item(&mut self, slot: Option<u8>, consume: bool) -> Result<()> {
        let eye = self.gameplay_eye()?;
        let slot = slot.unwrap_or(self.inventory.selected);
        if slot != self.inventory.selected {
            self.select_hotbar(slot).await?;
        }
        let held_item = self.inventory.equipment(slot).unwrap_or_else(empty_stack);
        self.using_item = None;
        let packets = [Protocol::InventoryTransactionPacket(Box::new(
            InventoryTransactionPacket {
                legacy_request_id: 0,
                legacy_set_item_slots: None,
                actions: Vec::new(),
                data: InventoryTransactionData::ItemRelease(
                    bedrock::protocol::v2225::types::ItemReleaseTransactionData {
                        action_type: i32::from(consume),
                        hotbar_slot: i32::from(slot),
                        hand: 0,
                        held_item,
                        head_position: eye,
                    },
                ),
            },
        ))];
        if let Err(error) = self.connection.send(&packets).await {
            self.lifecycle.fail();
            return Err(error).context("releasing held item");
        }
        Ok(())
    }

    /// The requested walk cannot advance, but stationary input may continue.
    pub fn walking_blocked(&self) -> bool {
        self.walk_blocked
    }

    /// Last server-reported values for the local survival HUD.
    pub fn player_vitals(&self) -> Option<PlayerVitals> {
        matches!(self.game_modes.effective(), Some(GameType::Survival | GameType::Adventure)).then(|| {
            let mut vitals = self.world_init.vitals;
            if let Some(player) = self.player() {
                let (air, max_air) = self.actors.air_supply(player.runtime_id);
                vitals.air = air.or(vitals.air);
                vitals.max_air = max_air.or(vitals.max_air);
            }
            if let Some(points) = self.inventory.armor_points() {
                vitals.armor = Some(points);
            }
            vitals
        })
    }

    /// Current dimension ID if received from the server (0=Overworld, 1=Nether, 2=End).
    pub fn dimension(&self) -> Option<i32> {
        self.world_init.dimension
    }

    /// Current resolved game mode name (`survival`, `creative`, `adventure`, `spectator`).
    pub fn game_mode_name(&self) -> Option<&'static str> {
        self.game_modes.name()
    }

    /// Player world-space bounding box `[min_x, min_y, min_z, max_x, max_y, max_z]`.
    pub fn player_aabb(&self) -> Option<[f32; 6]> {
        let height = if self.swimming || self.crawling {
            physics::CRAWLING_HEIGHT
        } else if self.sneaking {
            physics::SNEAKING_HEIGHT
        } else {
            physics::STANDING_HEIGHT
        };
        self.motion
            .or_else(|| self.world_init.player.map(|p| physics::VerticalMotion::from_eye_position(p.position)))
            .map(|m| m.aabb_with_height(height))
    }

    /// Last difficulty received in a SetDifficulty packet, if any.
    pub fn difficulty(&self) -> Option<u32> {
        self.world_init.difficulty
    }

    /// Whether received ability layers permit flight (or the player is in Creative/Spectator mode).
    pub fn may_fly(&self) -> Option<bool> {
        if self.is_creative() || self.is_spectator() {
            return Some(true);
        }
        self.world_init.unanimous_ability(1 << 10)
    }

    /// Whether the player is currently flying (either confirmed by server abilities or locally toggled when permitted).
    pub fn flying(&self) -> Option<bool> {
        if self.local_flying && (self.may_fly() == Some(true) || self.is_spectator()) {
            return Some(true);
        }
        self.world_init.unanimous_ability(1 << 9)
    }

    /// Last SetTime value; this is not interpolated since its receipt.
    pub fn last_server_time(&self) -> Option<i32> {
        self.world_init.last_server_time
    }

    /// Last known main inventory, including the selected hotbar slot.
    pub fn inventory(&self) -> Option<InventorySnapshot<'_>> {
        self.inventory.snapshot()
    }

    /// Detailed inventory view including slots, hotbar, armor slots, offhand, and crafting ready state.
    pub fn detailed_inventory(&self) -> Value {
        self.inventory.detailed_snapshot()
    }

    /// Read detailed NBT and item metadata for the specified inventory area and slot.
    pub fn item_info(&self, area: &str, slot: u8) -> Result<Value> {
        self.inventory.item_info(area, usize::from(slot))
    }

    /// Read the currently open container window and contents received from the server.
    pub fn open_container_info(&self) -> Value {
        self.inventory.open_container_info()
    }

    /// Close the currently open container window.
    pub async fn close_container(&mut self) -> Result<bool> {
        self.lifecycle.ensure_active()?;
        let Some((id, packet)) = self.inventory.container_close_packet() else { return Ok(false); };
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("closing container");
        }
        self.inventory.container_closed(id);
        Ok(true)
    }

    /// Submit a result-producing action for the currently open workstation.
    pub async fn use_station(
        &mut self, action: StationAction, destination_slot: u8, option_id: Option<u32>, name: Option<&str>,
    ) -> Result<i32> {
        self.gameplay_eye()?;
        let (id, packet) = self.inventory.begin_station(action, destination_slot, option_id, name)?;
        if let Err(error) = self.connection.send(&[packet]).await {
            self.inventory.move_send_uncertain(id);
            self.lifecycle.fail();
            return Err(error).context("sending workstation request");
        }
        Ok(id)
    }

    /// Equip an armor item from main inventory/hotbar (0..35) into head/torso/legs/feet.
    pub async fn equip_armor(&mut self, slot: u8, armor_slot: Option<ArmorSlot>) -> Result<Value> {
        self.gameplay_eye()?;
        ensure!(usize::from(slot) < 36, "slot must be in 0..35");
        match self.inventory.begin_equip_armor(usize::from(slot), armor_slot)? {
            EquipArmorPrep::StackRequest { request_id, packet, armor_slot } => {
                if let Err(error) = self.connection.send(&[packet]).await {
                    self.inventory.move_send_uncertain(request_id);
                    self.lifecycle.fail();
                    return Err(error).context("sending equip_armor request");
                }
                Ok(json!({
                    "accepted": true,
                    "slot": slot,
                    "armor_slot": armor_slot.as_str(),
                    "request_id": request_id,
                }))
            }
            EquipArmorPrep::HotbarUse { slot: hotbar_slot, armor_slot } => {
                self.use_item(Some(hotbar_slot), None, None, None).await?;
                Ok(json!({
                    "accepted": true,
                    "slot": slot,
                    "armor_slot": armor_slot.as_str(),
                    "method": "use_item",
                }))
            }
        }
    }

    /// List known crafting recipes or craft a recipe matching `item` / `recipe_network_id`.
    pub async fn craft(
        &mut self,
        item: Option<&str>,
        recipe_network_id: Option<u32>,
        count: Option<u8>,
        destination_slot: Option<u8>,
        filter: Option<&str>,
    ) -> Result<Value> {
        self.craft_with_events(item, recipe_network_id, count, destination_slot, filter, &mut Vec::new()).await
    }

    /// Craft a recipe and wait for server confirmation, forwarding events received meanwhile.
    ///
    /// Ingredients are first placed into the crafting grid (2x2 player inventory or 3x3
    /// crafting table), then a `CraftRecipe` request consumes them and places the result
    /// into the inventory. Every step waits for the matching `ItemStackResponse`.
    pub async fn craft_with_events(
        &mut self,
        item: Option<&str>,
        recipe_network_id: Option<u32>,
        count: Option<u8>,
        destination_slot: Option<u8>,
        filter: Option<&str>,
        forward_events: &mut Vec<crate::events::SessionEvent>,
    ) -> Result<Value> {
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        if item.is_none() && recipe_network_id.is_none() {
            let recipes = self.inventory.recipes_summary(filter);
            return Ok(json!({
                "recipes": recipes,
                "count": recipes.len(),
            }));
        }
        self.gameplay_eye()?;
        let crafts = count.unwrap_or(1);
        let plan = self.inventory.prepare_craft_plan(
            item,
            recipe_network_id,
            crafts,
            destination_slot.map(usize::from),
        )?;

        let mut opened_real_inventory = false;
        if plan.needs_player_inventory_open {
            opened_real_inventory = self.open_player_inventory(forward_events).await?;
            if opened_real_inventory {
                ensure!(
                    self.inventory.open_container_is_inventory_or_workbench(),
                    "server opened an unexpected container while crafting"
                );
            } else {
                self.inventory.ensure_synthetic_player_inventory();
            }
        }

        for &(src_slot, grid_slot, take) in &plan.stages {
            let staged = match self.inventory.begin_craft_stage(src_slot, grid_slot, take) {
                Ok(v) => v,
                Err(error) => {
                    self.abort_craft(opened_real_inventory, forward_events).await;
                    return Err(error).context("staging crafting ingredient");
                }
            };
            let (stage_id, packet) = staged;
            if let Err(error) = self.connection.send(&[packet]).await {
                self.inventory.move_send_uncertain(stage_id);
                self.inventory.clear_synthetic_container();
                self.lifecycle.fail();
                return Err(error).context("sending crafting ingredient placement");
            }
            match self.wait_stack_response(stage_id, 2500, forward_events).await? {
                Some(true) => {}
                outcome => {
                    self.abort_craft(opened_real_inventory, forward_events).await;
                    if outcome.is_none() {
                        bail!("server did not confirm crafting ingredient placement in time");
                    }
                    bail!("server rejected crafting ingredient placement");
                }
            }
        }

        let (craft_id, packet, mut meta) = match self.inventory.begin_craft_execute(&plan) {
            Ok(v) => v,
            Err(error) => {
                self.abort_craft(opened_real_inventory, forward_events).await;
                return Err(error).context("preparing craft request");
            }
        };
        if let Err(error) = self.connection.send(&[packet]).await {
            self.inventory.move_send_uncertain(craft_id);
            self.inventory.clear_synthetic_container();
            self.lifecycle.fail();
            return Err(error).context("sending craft request");
        }
        let outcome = self.wait_stack_response(craft_id, 2500, forward_events).await?;
        self.inventory.clear_synthetic_container();
        if opened_real_inventory {
            let _ = self.close_container().await;
        }
        match outcome {
            Some(true) => {
                if !self.inventory.content_is_verified() && self.lifecycle.ensure_active().is_ok() {
                    self.resync_inventory_verified(true, 1500, forward_events).await?;
                }
            }
            Some(false) => {
                if self.lifecycle.ensure_active().is_ok() {
                    let _ = self.resync_inventory_verified(true, 1500, forward_events).await;
                }
                bail!("server rejected craft request");
            }
            None => {
                if self.lifecycle.ensure_active().is_ok() {
                    let _ = self.resync_inventory_verified(true, 1500, forward_events).await;
                }
                bail!("server did not confirm craft request in time");
            }
        }
        meta["confirmed"] = json!(self.inventory.content_is_verified());
        if let Some(dest) = meta["destination_slot"].as_u64().and_then(|d| usize::try_from(d).ok()) {
            meta["slot_item"] = self.inventory.slot_item_json(dest).unwrap_or(Value::Null);
        }
        Ok(meta)
    }

    /// Ask the server to open the player inventory and process its response.
    /// Some servers accept stack requests without sending a ContainerOpen.
    async fn open_player_inventory(&mut self, forward_events: &mut Vec<SessionEvent>) -> Result<bool> {
        use bedrock::protocol::v898::packets::{InteractPacket, InteractPacketAction};

        let player = self.player().context("player is unavailable")?;
        let packet = Protocol::InteractPacket(Box::new(InteractPacket {
            action: InteractPacketAction::OpenInventory,
            target_runtime_id: ActorRuntimeID(player.runtime_id),
            mouse_position: None,
        }));
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("opening player inventory");
        }
        let deadline = tokio::time::Instant::now() + Duration::from_millis(500);
        while !self.inventory.has_open_real_container() {
            match tokio::time::timeout_at(deadline, self.recv_update()).await {
                Ok(Ok(update)) => forward_events.extend(update.events),
                Ok(Err(error)) => return Err(error),
                Err(_) => return Ok(false),
            }
        }
        Ok(true)
    }

    /// Wait until the server responds to `request_id`; `None` on timeout.
    async fn wait_stack_response(
        &mut self,
        request_id: i32,
        timeout_ms: u64,
        forward_events: &mut Vec<crate::events::SessionEvent>,
    ) -> Result<Option<bool>> {
        let deadline = tokio::time::Instant::now() + Duration::from_millis(timeout_ms);
        loop {
            if let Some((id, ok)) = self.inventory.last_response() {
                if id == request_id {
                    return Ok(Some(ok));
                }
            }
            let remaining = deadline.saturating_duration_since(tokio::time::Instant::now());
            if remaining.is_zero() {
                return Ok(None);
            }
            match tokio::time::timeout(remaining, self.recv_update()).await {
                Ok(Ok(update)) => forward_events.extend(update.events),
                Ok(Err(err)) => return Err(err),
                Err(_) => return Ok(None),
            }
        }
    }

    /// Clean up after a failed crafting step: close temporary windows and resync.
    async fn abort_craft(&mut self, opened_real_inventory: bool, forward_events: &mut Vec<crate::events::SessionEvent>) {
        self.inventory.clear_synthetic_container();
        if opened_real_inventory {
            let _ = self.close_container().await;
        }
        if self.lifecycle.ensure_active().is_ok() {
            let _ = self.resync_inventory_verified(true, 1500, forward_events).await;
        }
    }

    /// Unified equipment command supporting main hand, offhand, and armor slots.
    pub async fn equip_item(
        &mut self,
        slot: Option<u8>,
        item: Option<&str>,
        target: Option<EquipTarget>,
        hotbar_slot: Option<u8>,
    ) -> Result<Value> {
        self.gameplay_eye()?;
        let prep = self.inventory.begin_equip_item(
            slot.map(usize::from),
            item,
            target,
            hotbar_slot.map(usize::from),
        )?;
        match prep {
            EquipItemPrep::ArmorStackRequest {
                request_id,
                packet,
                slot,
                armor_slot,
            } => {
                if let Err(error) = self.connection.send(&[packet]).await {
                    self.inventory.move_send_uncertain(request_id);
                    self.lifecycle.fail();
                    return Err(error).context("sending equip_item armor request");
                }
                Ok(json!({
                    "accepted": true,
                    "slot": slot,
                    "target": armor_slot.as_str(),
                    "request_id": request_id,
                }))
            }
            EquipItemPrep::ArmorHotbarUse { slot, armor_slot } => {
                self.use_item(Some(slot), None, None, None).await?;
                Ok(json!({
                    "accepted": true,
                    "slot": slot,
                    "target": armor_slot.as_str(),
                    "method": "use_item",
                }))
            }
            EquipItemPrep::OffhandStackRequest {
                request_id,
                packet,
                slot,
            } => {
                if let Err(error) = self.connection.send(&[packet]).await {
                    self.inventory.move_send_uncertain(request_id);
                    self.lifecycle.fail();
                    return Err(error).context("sending equip_item offhand request");
                }
                Ok(json!({
                    "accepted": true,
                    "slot": slot,
                    "target": "offhand",
                    "request_id": request_id,
                }))
            }
            EquipItemPrep::MoveToHotbarAndSelect {
                request_id,
                packet,
                from_slot,
                hotbar_slot,
            } => {
                if let Err(error) = self.connection.send(&[packet]).await {
                    self.inventory.move_send_uncertain(request_id);
                    self.lifecycle.fail();
                    return Err(error).context("moving item to hotbar");
                }
                self.select_hotbar(hotbar_slot).await?;
                Ok(json!({
                    "accepted": true,
                    "slot": from_slot,
                    "hotbar_slot": hotbar_slot,
                    "target": "main_hand",
                    "request_id": request_id,
                }))
            }
            EquipItemPrep::SelectHotbar { slot, hotbar_slot } => {
                self.select_hotbar(hotbar_slot).await?;
                Ok(json!({
                    "accepted": true,
                    "slot": slot,
                    "hotbar_slot": hotbar_slot,
                    "target": "main_hand",
                }))
            }
        }
    }

    /// Drop items from an inventory slot (default: selected hotbar slot).
    pub async fn drop_item(&mut self, slot: Option<u8>, count: Option<u8>, randomly: bool) -> Result<Value> {
        self.gameplay_eye()?;
        let prep = self
            .inventory
            .begin_drop_item(slot.map(usize::from), count, randomly)?;
        if let Err(error) = self.connection.send(&[prep.packet]).await {
            if let Some(id) = prep.request_id {
                self.inventory.move_send_uncertain(id);
            }
            self.lifecycle.fail();
            return Err(error).context("sending drop_item request");
        }
        Ok(json!({
            "accepted": true,
            "slot": prep.slot,
            "count": prep.count,
            "item": prep.item,
            "randomly": randomly,
            "request_id": prep.request_id,
        }))
    }

    /// Find nearby dropped item entities and optionally steer toward the nearest target to pick them up.
    pub fn pickup_items(&mut self, radius: Option<f32>, runtime_id: Option<u64>) -> Result<Value> {
        self.gameplay_eye()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        let radius = radius.unwrap_or(6.0);
        ensure!(radius.is_finite() && (0.5..=16.0).contains(&radius), "radius must be in [0.5, 16]");
        let feet = self
            .simulated_position()
            .map(|m| m.feet)
            .or_else(|| {
                self.player()
                    .map(|p| (p.position.0, p.position.1 - physics::STANDING_EYE_HEIGHT, p.position.2))
            })
            .context("player position unavailable")?;

        let mut nearby: Vec<(f32, Value)> = self
            .actors
            .items()
            .filter_map(|item| {
                if let Some(target_id) = runtime_id
                    && item.runtime_id != target_id
                {
                    return None;
                }
                let dx = item.feet.0 - feet.0;
                let dy = item.feet.1 - feet.1;
                let dz = item.feet.2 - feet.2;
                let dist = (dx * dx + dy * dy + dz * dz).sqrt();
                if runtime_id.is_none() && dist > radius {
                    return None;
                }
                let item_json = item.item.as_ref().map(|raw| self.raw_item_json(raw));
                Some((
                    dist,
                    json!({
                        "runtime_id": item.runtime_id.to_string(),
                        "feet": [item.feet.0, item.feet.1, item.feet.2],
                        "velocity": [item.velocity.0, item.velocity.1, item.velocity.2],
                        "distance": (dist * 100.0).round() / 100.0,
                        "within_pickup_range": dist <= 1.75,
                        "item": item_json,
                    }),
                ))
            })
            .collect();
        nearby.sort_by(|a, b| a.0.total_cmp(&b.0));

        let mut moving = false;
        let mut drive_error = None;
        let mut target_info = Value::Null;
        if let Some((dist, top)) = nearby.first() {
            target_info = top.clone();
            if *dist > 1.0
                && let Some(target_id) = top["runtime_id"].as_str().and_then(|s| s.parse::<u64>().ok())
                && let Some(item_actor) = self.actors.item(target_id).cloned()
            {
                let dx = item_actor.feet.0 - feet.0;
                let dz = item_actor.feet.2 - feet.2;
                let horiz = (dx * dx + dz * dz).sqrt();
                let (pitch, yaw) = self.look_at([item_actor.feet.0, item_actor.feet.1, item_actor.feet.2]).unwrap_or((15.0, 0.0));
                if horiz > 0.15 {
                    let nx = dx / horiz;
                    let nz = dz / horiz;
                    match self.drive_with_options(nx, nz, pitch, yaw, false, false) {
                        Ok(()) => moving = true,
                        Err(e) => drive_error = Some(e.to_string()),
                    }
                }
            }
        }
        let items: Vec<Value> = nearby.into_iter().map(|(_, v)| v).collect();
        Ok(json!({
            "found": !items.is_empty(),
            "count": items.len(),
            "moving": moving,
            "drive_error": drive_error,
            "target": target_info,
            "nearby_items": items,
        }))
    }

    fn raw_item_json(&self, raw: &RawItemDescriptor) -> Value {
        json!({
            "runtime_id": raw.id,
            "name": self.inventory.item_name(raw.id),
            "block_name": crate::registry::state(raw.block_runtime_id).map(|b| b.name.as_str()),
            "count": raw.count,
            "aux_value": raw.aux_value,
        })
    }

    /// Return tracked Bedrock attributes (health, movement, attack damage, hunger, etc.) for local or remote actor.
    pub fn entity_attributes(&self, runtime_id: Option<u64>) -> Result<Value> {
        let local_id = self.player().map(|p| p.runtime_id);
        let id = runtime_id.or(local_id).context("player runtime_id unavailable")?;
        if runtime_id.is_some()
            && Some(id) != local_id
            && !self.actors.has_attribute_record(id)
        {
            bail!("unknown entity runtime_id {id}");
        }
        let mut attrs = self.actors.attributes_for(id);
        if attrs.is_empty() && Some(id) == local_id && let Some(v) = self.player_vitals() {
            if let Some(hp) = v.health {
                attrs.push(crate::actors::TrackedAttribute {
                    name: "minecraft:health".into(),
                    current: hp,
                    min: 0.0,
                    max: v.max_health.unwrap_or(20.0),
                    default_value: v.max_health.unwrap_or(20.0),
                });
            }
            if let Some(hunger) = v.hunger {
                attrs.push(crate::actors::TrackedAttribute {
                    name: "minecraft:player.hunger".into(),
                    current: hunger,
                    min: 0.0,
                    max: 20.0,
                    default_value: 20.0,
                });
            }
        }
        Ok(json!({
            "runtime_id": id.to_string(),
            "is_local": Some(id) == local_id,
            "count": attrs.len(),
            "attributes": attrs,
        }))
    }

    /// Return main hand, offhand, and armor slots for local player or tracked remote actor.
    pub fn entity_equipment(&self, runtime_id: Option<u64>) -> Result<Value> {
        let local_id = self.player().map(|p| p.runtime_id);
        let id = runtime_id.or(local_id).context("player runtime_id unavailable")?;
        if Some(id) == local_id {
            let main_hand = self
                .inventory
                .equipment(self.inventory.selected)
                .filter(|s| s.id != 0 && s.stack_size != 0)
                .map(|s| self.inventory.item_json(&s));
            let offhand = self
                .inventory
                .offhand_slot()
                .map(|s| self.inventory.item_json(s));
            let armor_slots = self.inventory.armor_slots();
            return Ok(json!({
                "runtime_id": id.to_string(),
                "is_local": true,
                "main_hand": main_hand,
                "offhand": offhand,
                "armor": {
                    "head": armor_slots[0].as_ref().map(|s| self.inventory.item_json(s)),
                    "torso": armor_slots[1].as_ref().map(|s| self.inventory.item_json(s)),
                    "legs": armor_slots[2].as_ref().map(|s| self.inventory.item_json(s)),
                    "feet": armor_slots[3].as_ref().map(|s| self.inventory.item_json(s)),
                    "body": Value::Null,
                }
            }));
        }
        ensure!(
            self.actors.get(id).is_some() || self.actors.equipment_for(id).is_some(),
            "unknown entity runtime_id {id}"
        );
        let eq = self.actors.equipment_for(id);
        Ok(json!({
            "runtime_id": id.to_string(),
            "is_local": false,
            "main_hand": eq.and_then(|e| e.main_hand.as_ref()).map(|r| self.raw_item_json(r)),
            "offhand": eq.and_then(|e| e.offhand.as_ref()).map(|r| self.raw_item_json(r)),
            "armor": {
                "head": eq.and_then(|e| e.head.as_ref()).map(|r| self.raw_item_json(r)),
                "torso": eq.and_then(|e| e.torso.as_ref()).map(|r| self.raw_item_json(r)),
                "legs": eq.and_then(|e| e.legs.as_ref()).map(|r| self.raw_item_json(r)),
                "feet": eq.and_then(|e| e.feet.as_ref()).map(|r| self.raw_item_json(r)),
                "body": eq.and_then(|e| e.body.as_ref()).map(|r| self.raw_item_json(r)),
            }
        }))
    }

    /// Return last received world time metadata (server_time, day_time, day, phase).
    pub fn world_time_info(&self) -> Value {
        let server_time = self.world_init.last_server_time;
        let day_time = server_time.map(|t| t.rem_euclid(24000));
        let day = server_time.map(|t| i64::from(t).div_euclid(24000));
        let phase = day_time.map(|dt| match dt {
            0..=11999 => "day",
            12000..=12999 => "sunset",
            13000..=22999 => "night",
            _ => "sunrise",
        });
        json!({
            "server_time": server_time,
            "start_level_time": self.world_init.start_level_time,
            "day_time": day_time,
            "day": day,
            "phase": phase,
        })
    }

    /// Return current dimension ID and human-readable Bedrock dimension name.
    pub fn dimension_info(&self) -> Value {
        let id = self.world_init.dimension;
        let bounds = id.and_then(|id| self.blocks.dimension_bounds(id));
        json!({
            "dimension_id": id,
            "name": bounds.map(|(name, _, _)| name).or(id.map(|_| "unknown")),
            "min_y": bounds.map(|(_, min, _)| min),
            "max_y_exclusive": bounds.map(|(_, _, max)| max),
        })
    }

    /// Ask the server for one sub-chunk within the retained neighborhood.
    pub async fn request_sub_chunk(&mut self, [x, y, z]: [i32; 3]) -> Result<()> {
        use bedrock::protocol::v662::types::SubChunkPosOffset;
        use bedrock::protocol::v1001::packets::SubChunkRequestPacket;
        let eye = self.interaction_eye()?;
        let dim = self.world_init.dimension.context("dimension is unavailable")?;
        ensure!(
            subchunk::is_chunk_in_window(x, z, eye.0, eye.2, self.world_init.effective_chunk_window())
                && y.abs_diff((eye.1 / 16.0).floor() as i32) <= 3
                && self.blocks.dimension_bounds(dim).is_some_and(|(_, min, max)| {
                    (min.div_euclid(16)..max.div_euclid(16)).contains(&y)
                }),
            "sub-chunk is outside the supported neighborhood or dimension bounds",
        );
        let packet = Protocol::SubChunkRequestPacket(Box::new(SubChunkRequestPacket {
            dimension_type: dim,
            center_pos: (x, y, z),
            sub_chunk_pos_offsets: vec![SubChunkPosOffset { offset_x: 0, offset_y: 0, offset_z: 0 }],
        }));
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("requesting sub-chunk");
        }
        Ok(())
    }

    /// Return decoded loaded block entities near `center` (or player position).
    pub fn block_entities(
        &self,
        center: Option<[i32; 3]>,
        radius: u8,
        filter: Option<&str>,
        limit: usize,
    ) -> Value {
        let center = center.unwrap_or_else(|| {
            let feet = self
                .simulated_position()
                .map(|m| m.feet)
                .or_else(|| {
                    self.player().map(|p| {
                        (
                            p.position.0,
                            p.position.1 - physics::STANDING_EYE_HEIGHT,
                            p.position.2,
                        )
                    })
                })
                .unwrap_or((0.0, 64.0, 0.0));
            [
                feet.0.floor() as i32,
                feet.1.floor() as i32,
                feet.2.floor() as i32,
            ]
        });
        let r = i32::from(radius.min(32));
        let max_items = limit.min(512);
        let filter_lc = filter.map(str::to_lowercase);
        let mut results: Vec<(i32, &subchunk::BlockEntityRecord)> = self
            .blocks
            .block_entities()
            .filter(|be| {
                (be.position[0] - center[0]).abs() <= r
                    && (be.position[1] - center[1]).abs() <= r
                    && (be.position[2] - center[2]).abs() <= r
            })
            .filter(|be| {
                let Some(pat) = filter_lc.as_deref() else {
                    return true;
                };
                if pat == "*" || pat.is_empty() {
                    return true;
                }
                be.id
                    .as_deref()
                    .is_some_and(|id| id.to_lowercase().contains(pat))
                    || be.tags.to_string().to_lowercase().contains(pat)
            })
            .map(|be| {
                let d2 = (be.position[0] - center[0]).saturating_pow(2)
                    + (be.position[1] - center[1]).saturating_pow(2)
                    + (be.position[2] - center[2]).saturating_pow(2);
                (d2, be)
            })
            .collect();
        results.sort_by_key(|(d2, _)| *d2);
        let truncated = results.len() > max_items;
        let entries: Vec<Value> = results
            .into_iter()
            .take(max_items)
            .map(|(_, be)| json!(be))
            .collect();
        json!({
            "center": center,
            "radius": r,
            "count": entries.len(),
            "truncated": truncated,
            "block_entities": entries,
        })
    }

    /// Search tracked nearby entities (and optionally dropped items) sorted by distance.
    pub fn nearby_entities(
        &self,
        radius: f32,
        category: Option<&str>,
        kind: Option<&str>,
        include_items: bool,
        limit: usize,
    ) -> Result<Value> {
        ensure!(
            radius.is_finite() && (0.5..=128.0).contains(&radius),
            "radius must be in [0.5, 128]"
        );
        let origin = self
            .simulated_position()
            .map(|m| m.feet)
            .or_else(|| {
                self.player().map(|p| {
                    (
                        p.position.0,
                        p.position.1 - physics::STANDING_EYE_HEIGHT,
                        p.position.2,
                    )
                })
            })
            .context("player position unavailable")?;
        let cat_lc = category.map(str::to_lowercase);
        let kind_lc = kind.map(str::to_lowercase);
        let max_items = limit.min(256);

        let mut list: Vec<(f32, Value)> = Vec::new();
        for actor in self.actors.iter() {
            let cat = actor.category().as_str();
            if let Some(filter_cat) = cat_lc.as_deref()
                && cat != filter_cat
            {
                continue;
            }
            if let Some(filter_kind) = kind_lc.as_deref()
                && !actor.kind.to_lowercase().contains(filter_kind)
            {
                continue;
            }
            let dist = ((actor.feet.0 - origin.0).powi(2)
                + (actor.feet.1 - origin.1).powi(2)
                + (actor.feet.2 - origin.2).powi(2))
            .sqrt();
            if dist > radius {
                continue;
            }
            let aabb_dist = actor.distance_squared_to_aabb(origin).sqrt();
            let (hw, h) = actor.dimensions();
            list.push((
                dist,
                json!({
                    "runtime_id": actor.runtime_id.to_string(),
                    "kind": actor.kind,
                    "category": cat,
                    "name": self.remote_player_identity(actor.runtime_id).map(|(name, _)| name),
                    "uuid": self.remote_player_identity(actor.runtime_id).map(|(_, uuid)| uuid.to_string()),
                    "feet": [actor.feet.0, actor.feet.1, actor.feet.2],
                    "velocity": [actor.velocity.0, actor.velocity.1, actor.velocity.2],
                    "yaw": actor.yaw,
                    "health": actor.health,
                    "max_health": actor.max_health,
                    "state": self.actor_state(actor.runtime_id),
                    "dimensions": [hw * 2.0, h],
                    "distance": (dist * 100.0).round() / 100.0,
                    "aabb_distance": (aabb_dist * 100.0).round() / 100.0,
                }),
            ));
        }

        if include_items {
            for item in self.actors.items() {
                if let Some(filter_cat) = cat_lc.as_deref()
                    && filter_cat != "item"
                {
                    continue;
                }
                let item_json = item.item.as_ref().map(|raw| self.raw_item_json(raw));
                let item_name = item_json
                    .as_ref()
                    .and_then(|v| v["name"].as_str())
                    .unwrap_or("minecraft:item");
                if let Some(filter_kind) = kind_lc.as_deref()
                    && !item_name.to_lowercase().contains(filter_kind)
                    && !"minecraft:item".contains(filter_kind)
                {
                    continue;
                }
                let dist = ((item.feet.0 - origin.0).powi(2)
                    + (item.feet.1 - origin.1).powi(2)
                    + (item.feet.2 - origin.2).powi(2))
                .sqrt();
                if dist > radius {
                    continue;
                }
                list.push((
                    dist,
                    json!({
                        "runtime_id": item.runtime_id.to_string(),
                        "kind": "minecraft:item",
                        "category": "item",
                        "feet": [item.feet.0, item.feet.1, item.feet.2],
                        "velocity": [item.velocity.0, item.velocity.1, item.velocity.2],
                        "distance": (dist * 100.0).round() / 100.0,
                        "item": item_json,
                    }),
                ));
            }
        }

        list.sort_by(|a, b| a.0.total_cmp(&b.0));
        let truncated = list.len() > max_items;
        let entities: Vec<Value> = list.into_iter().take(max_items).map(|(_, v)| v).collect();
        Ok(json!({
            "center": [origin.0, origin.1, origin.2],
            "radius": radius,
            "count": entities.len(),
            "truncated": truncated,
            "entities": entities,
        }))
    }

    /// Return active status effects (MobEffectPacket) for local player or tracked actor.
    pub fn effects_info(&self, runtime_id: Option<u64>) -> Result<Value> {
        let local_id = self.player().map(|p| p.runtime_id);
        let id = runtime_id.or(local_id).context("player runtime_id unavailable")?;
        if runtime_id.is_some()
            && Some(id) != local_id
            && self.actors.get(id).is_none()
            && self.actors.effects_for(id).is_empty()
        {
            bail!("unknown entity runtime_id {id}");
        }
        let effects: Vec<Value> = self
            .actors
            .effects_for(id)
            .into_iter()
            .map(|e| json!({
                "effect_id": e.effect_id,
                "name": e.name,
                "amplifier": e.amplifier,
                "level": e.level,
                "duration_ticks": e.duration_ticks,
                "duration_seconds": (f64::from(e.duration_ticks.max(0)) / 20.0 * 100.0).round() / 100.0,
                "show_particles": e.show_particles,
                "ambient": e.ambient,
                "tick": e.tick,
            }))
            .collect();
        Ok(json!({
            "runtime_id": id.to_string(),
            "is_local": Some(id) == local_id,
            "count": effects.len(),
            "effects": effects,
        }))
    }

    /// Track a specific entity continuously (`runtime_id`), query active target, or clear (`clear: true`).
    pub fn track_entity(
        &mut self,
        runtime_id: Option<u64>,
        clear: bool,
        aim: bool,
        lead_ticks: Option<f32>,
        projectile_speed: Option<f32>,
        projectile_gravity: Option<f32>,
    ) -> Result<Value> {
        if clear {
            self.tracked_entity = None;
            self.tracking_aim = None;
            return Ok(json!({"tracking": false}));
        }
        if let Some(id) = runtime_id {
            self.tracked_entity = Some(id);
        }
        let Some(target_id) = self.tracked_entity else {
            return Ok(json!({"tracking": false, "present": false}));
        };
        self.tracking_aim = aim.then_some(TrackingAim {
            lead_ticks, speed: projectile_speed, gravity: projectile_gravity,
        });
        let Some(mut summary) = self.entity_tracking_view(target_id) else {
            return Ok(json!({
                "tracking": true,
                "runtime_id": target_id.to_string(),
                "present": false,
                "alive": false,
            }));
        };
        if aim {
            let (pitch, yaw, _, predicted_target) =
                self.look_at_actor(target_id, lead_ticks, projectile_speed, projectile_gravity)?;
            summary["aimed"] = json!(true);
            summary["aim"] = json!([pitch, yaw]);
            summary["predicted_target"] = json!(predicted_target);
        }
        Ok(summary)
    }

    pub fn tracked_entity_summary(&self) -> Option<Value> {
        let id = self.tracked_entity?;
        Some(self.entity_tracking_view(id).unwrap_or_else(|| {
            json!({
                "tracking": true,
                "runtime_id": id.to_string(),
                "present": false,
                "alive": false,
            })
        }))
    }

    fn entity_tracking_view(&self, target_id: u64) -> Option<Value> {
        let actor = self.actors.get(target_id)?;
        let eye = self.interaction_eye().ok()?;
        let center = actor.center();
        let dx = center.0 - eye.0;
        let dy = center.1 - eye.1;
        let dz = center.2 - eye.2;
        let dist = (dx * dx + dy * dy + dz * dz).sqrt();
        let horiz = (dx * dx + dz * dz).sqrt();
        let aim = compute_look_angles(eye, center);
        let aabb_dist = actor.distance_squared_to_aabb(eye).sqrt();
        Some(json!({
            "tracking": true,
            "present": true,
            "alive": actor.health.is_none_or(|h| h > 0.0),
            "runtime_id": actor.runtime_id.to_string(),
            "kind": actor.kind,
            "category": actor.category().as_str(),
            "state": self.actor_state(actor.runtime_id),
            "feet": [actor.feet.0, actor.feet.1, actor.feet.2],
            "center": [center.0, center.1, center.2],
            "velocity": [actor.velocity.0, actor.velocity.1, actor.velocity.2],
            "yaw": actor.yaw,
            "health": actor.health,
            "max_health": actor.max_health,
            "distance": (dist * 100.0).round() / 100.0,
            "horizontal_distance": (horiz * 100.0).round() / 100.0,
            "aabb_distance": (aabb_dist * 100.0).round() / 100.0,
            "aim": [aim.0, aim.1],
            "dimensions": actor.dimensions(),
        }))
    }

    /// Consume a food/drink/potion item cleanly, optionally charging for `use_duration_ms` at 20Hz.
    pub async fn consume_item(
        &mut self,
        slot: Option<u8>,
        item: Option<&str>,
        wait: bool,
        use_duration_ms: u64,
        forward_events: &mut Vec<crate::events::SessionEvent>,
    ) -> Result<Value> {
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        let target_slot = self.inventory.find_consumable_slot(slot, item)?;
        let item_info = self
            .inventory
            .equipment(target_slot)
            .map(|s| self.inventory.item_json(&s));
        let before = self.player_vitals();
        self.use_item(Some(target_slot), None, None, None).await?;
        if !wait {
            return Ok(json!({
                "accepted": true,
                "consumed": false,
                "charging": true,
                "slot": target_slot,
                "item": item_info,
            }));
        }

        let duration = Duration::from_millis(use_duration_ms.clamp(100, 4000));
        let deadline = tokio::time::Instant::now() + duration;
        let mut ticker = tokio::time::interval(Duration::from_millis(50));
        ticker.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Skip);
        while tokio::time::Instant::now() < deadline {
            tokio::select! {
                _ = ticker.tick() => {
                    self.tick().await?;
                }
                update = self.recv_update() => {
                    let update = update?;
                    forward_events.extend(update.events);
                    if self.status() != SessionStatus::Active {
                        bail!("session ended while consuming item");
                    }
                }
            }
        }

        self.release_item(Some(target_slot), true).await?;
        let after = self.player_vitals();
        Ok(json!({
            "accepted": true,
            "consumed": true,
            "slot": target_slot,
            "item": item_info,
            "hunger_before": before.and_then(|v| v.hunger),
            "hunger_after": after.and_then(|v| v.hunger),
            "health_before": before.and_then(|v| v.health),
            "health_after": after.and_then(|v| v.health),
        }))
    }

    /// Return comprehensive world state: dimension, time, weather, spawn, difficulty, and game rules.
    pub fn world_state_info(&self) -> Value {
        json!({
            "world_name": self.world_init.world_name,
            "dimension": self.dimension_info(),
            "game_mode": self.game_mode_name(),
            "difficulty": self.difficulty(),
            "spawn": self.world_init.world_spawn,
            "player_spawn": self.world_init.player_spawn.map(|(position, dimension)| json!({
                "position": position, "dimension": dimension,
            })),
            "seed": self.world_init.world_seed.map(|seed| (seed as i64).to_string()),
            "limited_world_size": self.world_init.limited_world_size,
            "chunk_radius": self.world_init.chunk_radius,
            "chunk_publisher": self.chunk_publisher_info(),
            "time": self.world_time_info(),
            "weather": {
                "raining": self.world_init.raining,
                "thundering": self.world_init.thundering,
                "rain_level": self.world_init.rain_level,
                "lightning_level": self.world_init.lightning_level,
            },
            "game_rules": self.world_init.game_rules,
        })
    }

    /// Server-granted chunk radius from `ChunkRadiusUpdatedPacket`.
    pub fn chunk_radius(&self) -> Option<i32> {
        self.world_init.chunk_radius
    }

    /// Latest `NetworkChunkPublisherUpdatePacket` view center and radius.
    pub fn chunk_publisher_info(&self) -> Option<Value> {
        self.world_init.chunk_publisher.as_ref().map(|pub_state| {
            json!({
                "position": pub_state.position,
                "radius": pub_state.radius,
                "saved_chunks_count": pub_state.saved_chunks.len(),
                "saved_chunks": pub_state.saved_chunks,
            })
        })
    }

    /// Update the retained square chunk window width (even, 4..=12 chunks).
    /// Expanding the window triggers immediate sub-chunk requests on the next tick.
    pub fn set_chunk_window(&mut self, window: i32) {
        if self.world_init.set_chunk_window(window) {
            self.chunk_retry_count = 0;
            self.last_chunk_retry = None;
        }
    }

    /// Current retained square chunk window width (in chunks).
    pub fn chunk_window(&self) -> i32 {
        self.world_init.effective_chunk_window()
    }

    /// Send a `RequestChunkRadiusPacket` to update the client's view distance.
    pub async fn request_chunk_radius(&mut self, radius: i32) -> Result<()> {
        self.lifecycle.ensure_active()?;
        ensure!(
            (1..=96).contains(&radius),
            "chunk radius must be between 1 and 96"
        );
        let packet = Protocol::RequestChunkRadiusPacket(Box::new(RequestChunkRadiusPacket {
            chunk_radius: radius,
            max_chunk_radius: i8::try_from(radius).unwrap_or(i8::MAX),
        }));
        if let Err(error) = self
            .connection
            .send(&[packet])
            .await
            .context("sending RequestChunkRadius")
        {
            self.lifecycle.fail();
            return Err(error);
        }
        Ok(())
    }

    /// Recent `PacketViolationWarning` records received after login.
    pub fn packet_violations(&self) -> Value {
        json!({
            "count": self.packet_violations.len(),
            "violations": self.packet_violations,
        })
    }

    /// Summary of server resource-pack negotiation, stack, and downloaded archives.
    pub fn resource_packs_info(&self) -> Value {
        self.resource_packs.summary_json()
    }

    /// Completed resource packs downloaded from the server (when `ResourcePackPolicy::DownloadAll` is active).
    pub fn downloaded_resource_packs(
        &self,
    ) -> &std::collections::BTreeMap<String, crate::resource_packs::DownloadedPack> {
        self.resource_packs.completed_packs()
    }

    /// Server slash commands advertised by `AvailableCommandsPacket`.
    pub fn server_commands(&self, filter: Option<&str>, limit: usize) -> Value {
        let needle = filter.map(|s| s.trim().to_ascii_lowercase());
        let mut matched: Vec<&ServerCommandInfo> = self
            .server_commands
            .iter()
            .filter(|cmd| {
                needle.as_deref().is_none_or(|q| {
                    q.is_empty()
                        || cmd.name.to_ascii_lowercase().contains(q)
                        || cmd.description.to_ascii_lowercase().contains(q)
                        || cmd
                            .aliases
                            .iter()
                            .any(|alias| alias.to_ascii_lowercase().contains(q))
                })
            })
            .collect();
        let total = matched.len();
        let truncated = total > limit;
        matched.truncate(limit);
        json!({
            "count": matched.len(),
            "total": total,
            "truncated": truncated,
            "commands": matched,
        })
    }

    /// Entity identifiers advertised by `AvailableActorIdentifiersPacket`.
    pub fn actor_identifiers(&self, filter: Option<&str>, limit: usize) -> Value {
        let needle = filter.map(|s| s.trim().to_ascii_lowercase());
        let mut matched: Vec<&ActorIdentifierInfo> = self
            .actor_identifiers
            .iter()
            .filter(|entry| {
                needle.as_deref().is_none_or(|q| {
                    q.is_empty() || entry.id.to_ascii_lowercase().contains(q)
                })
            })
            .collect();
        let total = matched.len();
        let truncated = total > limit;
        matched.truncate(limit);
        json!({
            "count": matched.len(),
            "total": total,
            "truncated": truncated,
            "identifiers": matched,
        })
    }

    /// Latest `TransferPlayerPacket` destination, if the server requested a transfer.
    pub fn last_transfer(&self) -> Option<&TransferTarget> {
        self.last_transfer.as_ref()
    }

    /// Most recent timestamp received from a server `NetworkStackLatencyPacket`.
    pub fn last_server_latency_ts(&self) -> Option<u64> {
        self.last_server_latency_ts
    }

    /// Send a client-initiated `NetworkStackLatencyPacket` (ping probe).
    pub async fn send_network_stack_latency(&mut self, timestamp: u64) -> Result<()> {
        self.lifecycle.ensure_active()?;
        let packet = Protocol::NetworkStackLatencyPacket(Box::new(NetworkStackLatencyPacket {
            creation_time: timestamp,
            is_from_server: false,
        }));
        if let Err(error) = self
            .connection
            .send(&[packet])
            .await
            .context("sending NetworkStackLatency")
        {
            self.lifecycle.fail();
            return Err(error);
        }
        Ok(())
    }

    /// Send a `BlockActorDataPacket` (e.g., sign text or block-entity NBT update) to the server.
    pub async fn send_block_actor_data(
        &mut self,
        position: [i32; 3],
        nbt: &Value,
    ) -> Result<()> {
        self.lifecycle.ensure_active()?;
        ensure!(
            self.world_init.initialized,
            "sending BlockActorData requires world initialization"
        );
        let tags = json_to_nbt_map(nbt)?;
        let packet = Protocol::BlockActorDataPacket(Box::new(BlockActorDataPacket {
            block_position: NetworkBlockPosition {
                x: position[0],
                y: position[1],
                z: position[2],
            },
            actor_data_tags: tags,
        }));
        if let Err(error) = self
            .connection
            .send(&[packet])
            .await
            .context("sending BlockActorData")
        {
            self.lifecycle.fail();
            return Err(error);
        }
        Ok(())
    }

    /// Return scoreboard displays and scores replicated to this client.
    pub fn scoreboard(&self, objective: Option<&str>) -> Value {
        self.scoreboard.snapshot(objective)
    }

    /// Sidebar objective and visible rows in the server's requested sort order.
    pub fn scoreboard_sidebar(&self) -> Option<Value> {
        self.scoreboard.sidebar_summary(&self.actors)
    }

    /// Current boss bars, preserving 64-bit IDs for JavaScript clients.
    pub fn boss_bars(&self) -> Vec<Value> {
        self.actors.boss_bars().map(|(id, bar)| json!({
            "unique_id": id.to_string(),
            "name": bar.name,
            "health_percent": bar.health_percent,
            "color": bar.color,
            "overlay": bar.overlay,
        })).collect()
    }

    /// Send a command using the logged-in player's permissions.
    /// The matching `command_output` event carries the server's result.
    pub async fn execute_command(&mut self, command: &str) -> Result<uuid::Uuid> {
        use bedrock::protocol::v898::{
            enums::CommandOriginType, packets::CommandRequestPacket, types::CommandOriginData,
        };
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized, "world is not ready");
        let command = command.trim();
        ensure!(
            command.strip_prefix('/').is_some_and(|body| !body.trim().is_empty())
                && command.len() <= 2048 && !command.chars().any(char::is_control),
            "expected one slash-prefixed command of at most 2048 bytes",
        );
        let id = uuid::Uuid::new_v4();
        let packet = Protocol::CommandRequestPacket(Box::new(CommandRequestPacket {
            command: command.to_owned(),
            command_origin: CommandOriginData {
                command_type: CommandOriginType::Player,
                command_uuid: id,
                request_id: id.to_string(),
                player_id: 0,
            },
            internal: false,
            version: "latest".to_owned(),
        }));
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("sending command request");
        }
        Ok(id)
    }

    /// Detect End Crystals (`minecraft:ender_crystal`), sorted by distance with aim and cage heuristic.
    pub fn find_end_crystals(&self, radius: Option<f32>) -> Result<Value> {
        let radius = radius.unwrap_or(128.0);
        ensure!(radius.is_finite() && (1.0..=256.0).contains(&radius), "radius must be in [1, 256]");
        let eye = self.interaction_eye().ok();
        let mut items: Vec<(f32, Value)> = self
            .actors
            .iter()
            .filter(|a| matches!(a.category(), ActorCategory::Crystal))
            .filter_map(|c| {
                let center = c.center();
                let (dist, aim) = match eye {
                    Some(e) => {
                        let d = ((center.0 - e.0).powi(2) + (center.1 - e.1).powi(2) + (center.2 - e.2).powi(2)).sqrt();
                        (d, Some(compute_look_angles(e, center)))
                    }
                    None => (0.0, None),
                };
                if eye.is_some() && dist > radius {
                    return None;
                }
                // Check adjacent loaded blocks around crystal center for iron bars / obsidian cage.
                let bx = c.feet.0.floor() as i32;
                let by = (c.feet.1 + 1.0).floor() as i32;
                let bz = c.feet.2.floor() as i32;
                let caged_hint = [(1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 0, -1), (0, 1, 0)]
                    .into_iter()
                    .any(|(dx, dy, dz)| {
                        self.blocks
                            .runtime_ids(bx + dx, by + dy, bz + dz)
                            .is_some_and(|ids| {
                                ids.into_iter().any(|id| {
                                    crate::registry::state(id).is_some_and(|s| {
                                        matches!(s.name.as_str(), "minecraft:iron_bars" | "minecraft:obsidian")
                                    })
                                })
                            })
                    });
                Some((
                    dist,
                    json!({
                        "runtime_id": c.runtime_id.to_string(),
                        "feet": [c.feet.0, c.feet.1, c.feet.2],
                        "center": [center.0, center.1, center.2],
                        "distance": (dist * 100.0).round() / 100.0,
                        "aim": aim.map(|(p, y)| [p, y]),
                        "caged_hint": caged_hint,
                    }),
                ))
            })
            .collect();
        items.sort_by(|a, b| a.0.total_cmp(&b.0));
        let crystals: Vec<Value> = items.into_iter().map(|(_, v)| v).collect();
        Ok(json!({
            "count": crystals.len(),
            "crystals": crystals,
        }))
    }

    /// Track the Ender Dragon's position, health, phase hint, melee reach, crystals, and hazards.
    pub fn track_ender_dragon(
        &mut self,
        aim: bool,
        lead_ticks: Option<f32>,
        projectile_speed: Option<f32>,
        projectile_gravity: Option<f32>,
    ) -> Result<Value> {
        let crystal_count = self
            .actors
            .iter()
            .filter(|a| matches!(a.category(), ActorCategory::Crystal))
            .count();
        let eye = self.interaction_eye().ok();
        let hazards: Vec<Value> = self
            .actors
            .iter()
            .filter(|a| matches!(a.category(), ActorCategory::Hazard))
            .filter_map(|h| {
                let d = eye.map(|e| {
                    ((h.feet.0 - e.0).powi(2) + (h.feet.1 - e.1).powi(2) + (h.feet.2 - e.2).powi(2)).sqrt()
                })?;
                (d <= 16.0).then(|| {
                    json!({
                        "runtime_id": h.runtime_id.to_string(),
                        "kind": h.kind,
                        "feet": [h.feet.0, h.feet.1, h.feet.2],
                        "distance": (d * 100.0).round() / 100.0,
                    })
                })
            })
            .collect();

        let dragon = self
            .actors
            .iter()
            .find(|a| a.kind == "minecraft:ender_dragon" || a.kind == "ender_dragon")
            .cloned();
        let Some(dragon) = dragon else {
            return Ok(json!({
                "present": false,
                "defeated": self.actors.dragon_death_observed || self.dragon_egg_seen,
                "ever_seen": self.actors.dragon_ever_seen,
                "boss_bar_percent": self.actors.dragon_boss_percent,
                "remaining_crystals": crystal_count,
                "hazards": hazards,
            }));
        };

        let center = dragon.center();
        let speed = (dragon.velocity.0.powi(2) + dragon.velocity.1.powi(2) + dragon.velocity.2.powi(2)).sqrt();
        let fountain_horiz = (dragon.feet.0.powi(2) + dragon.feet.2.powi(2)).sqrt();
        let alive = !self.actors.dragon_death_observed && dragon.health.is_none_or(|h| h > 0.0);
        let phase_hint = if !alive {
            "defeated"
        } else if speed < 0.08 && fountain_horiz < 8.0 {
            "perching"
        } else if dragon.velocity.1 < -0.15 {
            "swooping"
        } else {
            "circling"
        };

        let (dist, aabb_dist) = match eye {
            Some(e) => (
                ((center.0 - e.0).powi(2) + (center.1 - e.1).powi(2) + (center.2 - e.2).powi(2)).sqrt(),
                dragon.distance_squared_to_aabb(e).sqrt(),
            ),
            None => (0.0, 0.0),
        };
        let mut aim_angles = eye.map(|e| compute_look_angles(e, center));
        let mut predicted_target = None;
        if aim && eye.is_some() {
            let (p, y, _, pred) =
                self.look_at_actor(dragon.runtime_id, lead_ticks, projectile_speed, projectile_gravity)?;
            aim_angles = Some((p, y));
            predicted_target = Some(pred);
        }

        Ok(json!({
            "present": true,
            "alive": alive,
            "defeated": !alive,
            "runtime_id": dragon.runtime_id.to_string(),
            "health": dragon.health,
            "max_health": dragon.max_health,
            "boss_bar_percent": self.actors.dragon_boss_percent,
            "feet": [dragon.feet.0, dragon.feet.1, dragon.feet.2],
            "center": [center.0, center.1, center.2],
            "velocity": [dragon.velocity.0, dragon.velocity.1, dragon.velocity.2],
            "speed": (speed * 100.0).round() / 100.0,
            "yaw": dragon.yaw,
            "distance": (dist * 100.0).round() / 100.0,
            "aabb_distance": (aabb_dist * 100.0).round() / 100.0,
            "in_melee_reach": aabb_dist <= 3.0,
            "phase_hint": phase_hint,
            "aim": aim_angles.map(|(p, y)| [p, y]),
            "aimed": aim,
            "predicted_target": predicted_target,
            "remaining_crystals": crystal_count,
            "hazards": hazards,
        }))
    }

    /// Check whether the Ender Dragon has been defeated based on death events, health, boss bar, and dragon egg.
    pub fn check_dragon_defeated(&self) -> Value {
        let dragon = self
            .actors
            .iter()
            .find(|a| a.kind == "minecraft:ender_dragon" || a.kind == "ender_dragon");
        let dragon_present = dragon.is_some();
        let dragon_health = dragon.and_then(|d| d.health);
        let boss_zero = self.actors.dragon_boss_percent.is_some_and(|p| p <= 0.0);
        let dragon_dead = self.actors.dragon_death_observed
            || self.dragon_egg_seen
            || dragon_health.is_some_and(|h| h <= 0.0)
            || (self.actors.dragon_ever_seen && !dragon_present && boss_zero);
        let remaining_crystals = self
            .actors
            .iter()
            .filter(|a| matches!(a.category(), ActorCategory::Crystal))
            .count();

        json!({
            "defeated": dragon_dead,
            "dragon_present": dragon_present,
            "ever_seen": self.actors.dragon_ever_seen,
            "death_event_observed": self.actors.dragon_death_observed,
            "dragon_egg_seen": self.dragon_egg_seen,
            "dragon_health": dragon_health,
            "boss_bar_percent": self.actors.dragon_boss_percent,
            "remaining_crystals": remaining_crystals,
            "dimension": self.dimension_info(),
        })
    }

    /// Request an inventory resend. Success only confirms the packet was sent;
    /// the server may ignore it and no inventory state is unlocked here.
    pub async fn request_inventory_resync(&mut self) -> Result<()> {
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        self.inventory.note_resync_request();
        if let Err(error) = self.connection.send(&[inventory_resync_packet()]).await {
            self.lifecycle.fail();
            return Err(error).context("requesting inventory resynchronization");
        }
        Ok(())
    }

    /// Request an inventory resend and optionally wait for server InventoryContent confirmation.
    pub async fn resync_inventory_verified(
        &mut self,
        wait: bool,
        timeout_ms: u64,
        forward_events: &mut Vec<crate::events::SessionEvent>,
    ) -> Result<Value> {
        let start_epoch = self.inventory.content_epoch();
        self.request_inventory_resync().await?;
        let mut timed_out = false;
        if wait {
            let deadline = tokio::time::Instant::now() + Duration::from_millis(timeout_ms.clamp(100, 10000));
            while self.inventory.content_epoch() == start_epoch {
                let remaining = deadline.saturating_duration_since(tokio::time::Instant::now());
                if remaining.is_zero() {
                    timed_out = true;
                    break;
                }
                match tokio::time::timeout(remaining, self.recv_update()).await {
                    Ok(Ok(update)) => {
                        forward_events.extend(update.events);
                    }
                    Ok(Err(err)) => return Err(err),
                    Err(_) => {
                        timed_out = true;
                        break;
                    }
                }
            }
        }
        let synced = self.inventory.content_epoch() > start_epoch && self.inventory.content_is_verified();
        Ok(json!({
            "accepted": true,
            "synchronized": synced,
            "timed_out": timed_out,
            "ready": self.inventory.content_is_verified(),
            "revision": self.inventory.revision(),
            "content_epoch": self.inventory.content_epoch(),
            "sync_state": self.inventory.sync_state_json(),
        }))
    }

    /// Send a full-stack move into an empty main-inventory slot.
    ///
    /// Returns the request ID, not confirmation of server acceptance. Inventory
    /// operations remain blocked unless a fully validated success is received
    /// before a timeout; other outcomes require reconciliation or ending the session.
    pub async fn move_inventory_to_empty(&mut self, from: usize, to: usize) -> Result<i32> {
        self.gameplay_eye()?;
        self.transfer_inventory(from, to, None).await
    }

    /// Request an atomic swap of two occupied main-inventory slots.
    pub async fn swap_inventory_slots(&mut self, from: usize, to: usize) -> Result<i32> {
        self.gameplay_eye()?;
        let request = self.inventory.begin_swap_slots(from, to)?;
        self.send_inventory_request(request).await
    }

    /// List matching entries advertised by the server's creative inventory.
    pub fn creative_items(&self, category: Option<&str>, query: Option<&str>, limit: usize) -> Value {
        self.inventory.creative_items_list(category, query, limit)
    }

    /// Request an advertised creative item for a main-inventory slot.
    /// Accepts either `creative_net_id` or an item/block name (`item`), and auto-selects
    /// an empty (or currently selected) slot when `slot` is omitted.
    ///
    /// Returns the destination stack after the server confirms the request.
    pub async fn take_creative_item(
        &mut self,
        id: Option<u32>,
        item: Option<&str>,
        slot: Option<u8>,
        count: Option<u8>,
        forward_events: &mut Vec<SessionEvent>,
    ) -> Result<Value> {
        self.gameplay_eye()?;
        ensure!(self.is_creative(), "creative mode required");
        ensure!(count.is_none_or(|n| (1..=64).contains(&n)), "count must be in 1..64");
        let resolved_id = match (id, item) {
            (Some(net_id), _) => net_id,
            (None, Some(query)) => self
                .inventory
                .resolve_creative_net_id(query)
                .with_context(|| format!("creative item `{query}` not found in CreativeContent"))?,
            (None, None) => anyhow::bail!("take_creative_item requires `creative_net_id` or `item`"),
        };
        // Bedrock Dedicated Server rejects CraftCreative outside the inventory screen.
        let requested_open = !self.inventory.has_open_real_container();
        if requested_open {
            self.open_player_inventory(forward_events).await?;
        }
        ensure!(
            !self.inventory.has_open_real_container() || self.inventory.has_open_player_inventory(),
            "close the current container before taking a creative item"
        );

        let result = async {
            let resolved_slot = slot.unwrap_or_else(|| self.inventory.default_creative_destination());
            let request = self.inventory.begin_take_creative(resolved_id, resolved_slot, count)?;
            let req_id = self.send_inventory_request(request).await?;
            match self.wait_stack_response(req_id, 1500, forward_events).await? {
                Some(true) => {}
                Some(false) => bail!("server rejected creative item request"),
                None => {
                    self.inventory.move_send_uncertain(req_id);
                    bail!("server did not confirm creative item request in time");
                }
            }
            if !self.inventory.content_is_verified() {
                self.resync_inventory_verified(true, 1500, forward_events).await?;
            }
            ensure!(self.inventory.content_is_verified(), "could not verify inventory after creative item request");
            let slot_item = self.inventory.creative_slot_item(resolved_id, usize::from(resolved_slot))
                .context("could not verify the creative item in the destination slot")?;
            Ok(json!({
                "accepted": true,
                "confirmed": true,
                "request_id": req_id,
                "creative_net_id": resolved_id,
                "destination_slot": resolved_slot,
                "slot_item": slot_item,
            }))
        }.await;

        if requested_open && self.inventory.has_open_player_inventory() {
            let _ = self.close_container().await;
        }
        result
    }

    /// Request respawn when dead or in credits.
    pub async fn respawn(&mut self) -> Result<Value> {
        use bedrock::protocol::v2259::{
            enums::PlayerActionType, packets::PlayerActionPacket,
        };
        use bedrock::protocol::v944::types::NetworkBlockPosition;
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized, "world is not ready");
        let player = self.player().context("player is unavailable")?;
        let zero = NetworkBlockPosition { x: 0, y: 0, z: 0 };
        let packets = [
            Protocol::RespawnPacket(Box::new(bedrock::protocol::v662::packets::RespawnPacket {
                position: player.position,
                state: bedrock::protocol::v662::enums::PlayerRespawnState::ClientReadyToSpawn,
                player_runtime_id: ActorRuntimeID(player.runtime_id),
            })),
            Protocol::PlayerActionPacket(Box::new(PlayerActionPacket {
                player_runtime_id: ActorRuntimeID(player.runtime_id),
                action: PlayerActionType::Respawn,
                block_position: zero.clone(),
                result_pos: zero,
                face: 0,
            })),
        ];
        if let Err(error) = self.connection.send(&packets).await {
            self.lifecycle.fail();
            return Err(error).context("sending respawn request");
        }
        if self.world_init.life != crate::world_init::Life::Alive {
            self.world_init.life = crate::world_init::Life::AwaitingSpawn;
        }
        self.reset_transient_actions();
        Ok(json!({"accepted": true}))
    }

    fn reset_transient_actions(&mut self) {
        self.navigation = None;
        self.drive = None;
        self.vertical_drive = None;
        self.vehicle_drive = None;
        self.repeat_interaction = None;
        self.placement = None;
        self.using_item = None;
        self.mining_target = None;
        self.block_actions.clear();
        self.motion = None;
        self.walk_goal_z = None;
        self.walk_distance_z = None;
        self.walk_blocked = false;
        self.jump_pending = 0;
        self.teleport_ack = None;
        self.last_chunk_retry = None;
        self.chunk_retry_count = 0;
    }

    /// Submit a JSON response string to an open Bedrock server modal form.
    pub async fn submit_form(&mut self, form_id: u32, response_json: String) -> Result<Value> {
        self.lifecycle.ensure_active()?;
        let packet = Protocol::ModalFormResponsePacket(Box::new(
            bedrock::protocol::v662::packets::ModalFormResponsePacket {
                form_id,
                json_response: Some(response_json),
                form_cancel_reason: None,
            },
        ));
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("sending form response");
        }
        Ok(json!({"accepted": true, "form_id": form_id}))
    }

    /// Close/cancel an open Bedrock server modal form.
    pub async fn cancel_form(&mut self, form_id: u32) -> Result<Value> {
        self.lifecycle.ensure_active()?;
        let packet = Protocol::ModalFormResponsePacket(Box::new(
            bedrock::protocol::v662::packets::ModalFormResponsePacket {
                form_id,
                json_response: None,
                form_cancel_reason: Some(
                    bedrock::protocol::v662::enums::ModalFormCancelReason::UserClosed,
                ),
            },
        ));
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("sending form cancel");
        }
        Ok(json!({"accepted": true, "form_id": form_id}))
    }

    /// Send a transfer of `count` items to an empty or compatible main-inventory slot.
    /// Omitting count preserves the full-stack, empty-destination behavior.
    pub async fn transfer_inventory(&mut self, from: usize, to: usize, count: Option<u8>) -> Result<i32> {
        self.send_slot_transfer(TransferSlot::Inventory(from), TransferSlot::Inventory(to), count).await
    }

    /// Move a stack between main inventory and a supported open container.
    pub async fn transfer_container(
        &mut self, inventory_slot: u8, container_slot: u8, to_container: bool, count: u8,
    ) -> Result<i32> {
        let inventory = TransferSlot::Inventory(usize::from(inventory_slot));
        let container = TransferSlot::Container(usize::from(container_slot));
        let (from, to) = if to_container { (inventory, container) } else { (container, inventory) };
        self.send_slot_transfer(from, to, Some(count)).await
    }

    /// Move equipped armor or the offhand item into an empty inventory slot
    /// (auto-selecting the first empty slot when `slot` is omitted).
    pub async fn unequip_item(&mut self, target: EquipTarget, slot: Option<u8>) -> Result<i32> {
        let from = match target {
            EquipTarget::Head => TransferSlot::Armor(ArmorSlot::Head),
            EquipTarget::Torso => TransferSlot::Armor(ArmorSlot::Torso),
            EquipTarget::Legs => TransferSlot::Armor(ArmorSlot::Legs),
            EquipTarget::Feet => TransferSlot::Armor(ArmorSlot::Feet),
            EquipTarget::Offhand => TransferSlot::Offhand,
            EquipTarget::MainHand => bail!("select an empty hotbar slot to clear the main hand"),
        };
        let dst = match slot {
            Some(s) => usize::from(s),
            None => self
                .inventory
                .first_empty_slot()
                .context("no empty inventory slot available to unequip item")?,
        };
        self.send_slot_transfer(from, TransferSlot::Inventory(dst), None).await
    }

    async fn send_slot_transfer(&mut self, from: TransferSlot, to: TransferSlot, count: Option<u8>) -> Result<i32> {
        self.gameplay_eye()?;
        let request = self.inventory.begin_transfer(from, to, count)
            .context("inventory move unavailable or invalid")?;
        self.send_inventory_request(request).await
    }

    async fn send_inventory_request(&mut self, (id, packet): (i32, Protocol)) -> Result<i32> {
        if let Err(error) = self.connection.send(&[packet]).await {
            self.inventory.move_send_uncertain(id);
            self.lifecycle.fail();
            return Err(error).context("sending inventory request");
        }
        Ok(id)
    }

    /// Queue a main-hand placement against a known server block (full, slab, stair, or replaceable).
    pub fn place_block(&mut self, position: [i32; 3], face: u8, click: [f32; 3], slot: u8) -> Result<()> {
        self.placement = Some(self.prepare_placement(position, face, click, slot)?);
        Ok(())
    }

    fn prepare_placement(
        &self,
        position: [i32; 3],
        face: u8,
        click: [f32; 3],
        slot: u8,
    ) -> Result<PendingPlacement> {
        let eye = self.gameplay_eye()?;
        ensure!(self.supports_placement(), "placement is not permitted in the current state");
        ensure!(slot == self.inventory.selected, "selected hotbar slot has changed");
        ensure!(self.placement.as_ref().is_none_or(|pending| pending.queued_at.elapsed() > PLACEMENT_EXPIRY),
            "another placement is pending");
        let block = self.inventory.equipment(slot).context("inventory not received")?;
        ensure!(block.id != 0 && block.block_runtime_id != 0, "selected item is not a block");
        self.check_adventure_block(position, &block, true)?;
        let [x, y, z] = position;
        let ids = self.blocks.runtime_ids(x, y, z).context("target block is not loaded")?;
        let collision = self.blocks.collision_for_ids(&ids);
        let has_targetable = ids.iter().any(|&id| {
            crate::registry::state(id).is_some_and(|st| {
                !matches!(
                    st.name.as_str(),
                    "minecraft:air"
                        | "minecraft:water"
                        | "minecraft:flowing_water"
                        | "minecraft:lava"
                        | "minecraft:flowing_lava"
                        | "minecraft:bubble_column"
                )
            })
        });
        ensure!(
            collision != physics::BlockCollision::Unknown
                && (collision != physics::BlockCollision::Air || has_targetable),
            "placement requires a known target block"
        );
        let target_id = ids
            .iter()
            .copied()
            .find(|&id| {
                crate::registry::state(id).is_none_or(|st| st.name != "minecraft:air")
            })
            .or_else(|| ids.first().copied())
            .context("target has no block state")?;
        let transaction = if collision == physics::BlockCollision::Solid {
            placement_transaction(position, face, click, slot, block, target_id, eye)?
        } else {
            placement_transaction_partial(position, face, click, slot, block, target_id, eye)?
        };
        Ok(PendingPlacement {
            transaction,
            queued_at: Instant::now(),
            timing: PlacementTiming::Immediate,
        })
    }

    /// Queue a jump and place against the top of the block directly below the player.
    ///
    /// # Errors
    ///
    /// Requires ready ground movement, a selected block, known support and jump clearance.
    pub fn jump_place_block(&mut self, slot: Option<u8>) -> Result<[i32; 3]> {
        let [x, y, z] = self.ground_path_start()?;
        ensure!(
            self.supports_placement() && self.mounted_on.is_none() && !self.gliding(),
            "jump placement requires grounded PlayerAuthInput"
        );
        let motion = self.motion.context("ground position has not been simulated")?;
        let floor = y.checked_sub(1).context("support position is out of range")?;
        ensure!(jump_placement_clear(&self.blocks, [x, y, z], motion.feet),
            "jump placement requires known full-height support, an empty destination and headroom");
        let click = [motion.feet.0 - x as f32, 1.0, motion.feet.2 - z as f32];
        let placement = self.prepare_placement([x, floor, z], 1, click, slot.unwrap_or(self.inventory.selected))?;
        self.apply(ClientCommand::StopWalking)?;
        self.jump_pending = 0;
        self.sprinting = false;
        self.sneaking = false;
        self.placement = Some(PendingPlacement { timing: PlacementTiming::BeforeJump, ..placement });
        Ok([x, y, z])
    }

    fn cancel_jump_placement(&mut self) {
        if self.placement.as_ref().is_some_and(|placement| placement.timing != PlacementTiming::Immediate) {
            self.placement = None;
        }
    }

    fn placement_still_valid(&self, placement: &PendingPlacement, eye: (f32, f32, f32)) -> bool {
        let item = &placement.transaction.item_use;
        let pos = &item.block_position;
        let (cx, cy, cz) = item.click_position;
        placement.queued_at.elapsed() <= PLACEMENT_EXPIRY
            && distance_squared(eye, (pos.x as f32 + cx, pos.y as f32 + cy, pos.z as f32 + cz)) <= 36.0
            && i32::from(self.inventory.selected) == item.hotbar_slot
            && {
                let current = self.inventory.equipment(self.inventory.selected).unwrap_or_else(empty_stack);
                let queued = &item.held_item;
                current.id == queued.id && current.net_id == queued.net_id
                    && current.stack_size == queued.stack_size && current.aux_value == queued.aux_value
                    && current.block_runtime_id == queued.block_runtime_id
                    && current.user_data_buffer == queued.user_data_buffer
            }
            && self.blocks.runtime_ids(pos.x, pos.y, pos.z).and_then(|ids| ids.first().copied())
                == Some(item.block_runtime_id)
    }

    fn step_jump_placement(&mut self, current: physics::VerticalMotion) -> bool {
        let Some(placement) = self.placement.as_ref()
            .filter(|placement| placement.timing != PlacementTiming::Immediate)
        else { return false };
        let started = placement.timing == PlacementTiming::Airborne;
        let pos = &placement.transaction.item_use.block_position;
        // Support Y is one below the destination Y by construction.
        let destination = [pos.x, pos.y + 1, pos.z];
        let valid_phase = if started {
            !current.on_ground
        } else {
            current.on_ground && (current.feet.1 - destination[1] as f32).abs() <= 0.05
        };
        if !self.placement_still_valid(placement, self.eye_position_for_motion(current))
            || !jump_placement_clear(&self.blocks, destination, current.feet)
            || !valid_phase
        {
            self.cancel_jump_placement();
            return false;
        }
        if let Some(placement) = &mut self.placement {
            placement.timing = PlacementTiming::Airborne;
        }
        !started
    }

    /// Equip a hotbar slot with its server-provided item descriptor.
    pub async fn select_hotbar(&mut self, slot: u8) -> Result<()> {
        self.gameplay_eye()?;
        let item = self.inventory.equipment(slot).context("invalid slot or inventory not received")?;
        if self.inventory.selected == slot {
            return Ok(());
        }
        let player = self.player().context("player is unavailable")?;
        let held_key = (slot, item.id, item.block_runtime_id);
        let packet = Protocol::MobEquipmentPacket(Box::new(MobEquipmentPacket {
            target_runtime_id: ActorRuntimeID(player.runtime_id),
            item,
            slot: slot as i8,
            selected_slot: slot as i8,
            container_id: ContainerID::INVENTORY,
        }));
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("sending hotbar selection");
        }
        self.inventory.selected = slot;
        self.last_broadcast_held = Some(held_key);
        self.placement = None;
        Ok(())
    }

    /// Explain when standing-mode driving cannot operate on this server.
    pub fn drive_unavailable_reason(&self) -> Option<&'static str> {
        if !self.world_init.initialized {
            Some("initializing")
        } else if !self.blocks.uses_hashed_ids() {
            Some("numeric_block_ids")
        } else if !self.supports_flight() && !self.standing_mode {
            Some("game_mode")
        } else if !self.supports_flight() && self.world_init.possibly_flying() {
            Some("flying")
        } else {
            None
        }
    }

    /// Ask the server to select or acquire the targeted block.
    pub async fn pick_block(&mut self, position: [i32; 3], with_data: bool) -> Result<()> {
        let eye = self.gameplay_eye()?;
        ensure!(!with_data || self.is_creative(), "picking block data requires creative mode");
        let [x, y, z] = position;
        let boxes = target_boxes_for_cell(&self.blocks, x, y, z).context("no known block to pick")?;
        ensure!(block_aabb_distance(eye, position, &boxes) <= 6.0, "block is out of pick reach");
        use bedrock::protocol::v662::packets::BlockPickRequestPacket;
        let packet = Protocol::BlockPickRequestPacket(Box::new(BlockPickRequestPacket {
            position: BlockPos { x, y, z },
            with_data,
            max_slots: 9,
        }));
        if let Err(error) = self.connection.send(&[packet]).await {
            self.lifecycle.fail();
            return Err(error).context("sending block pick request");
        }
        Ok(())
    }

    /// Request to use a container, respecting the server's open-container ability.
    pub async fn open_container_at(&mut self, position: [i32; 3], face: u8) -> Result<()> {
        ensure!(self.ability_not_denied(ABILITY_OPEN_CONTAINERS), "the server disallows opening containers");
        self.use_item(None, Some(position), Some(face), Some([0.5; 3])).await
    }

    /// Replace the continuous movement intent. It expires if the UI stops refreshing it.
    pub fn drive(&mut self, x: f32, z: f32, pitch: f32, yaw: f32) -> Result<()> {
        self.drive_with_options(x, z, pitch, yaw, false, false)
    }

    /// Replace continuous movement intent with optional sprint/sneak flags.
    pub fn drive_with_options(
        &mut self,
        x: f32,
        z: f32,
        pitch: f32,
        yaw: f32,
        sprint: bool,
        sneak: bool,
    ) -> Result<()> {
        ensure!((-1.0..=1.0).contains(&x) && (-1.0..=1.0).contains(&z), "invalid move axes");
        if self.supports_flight() {
            return self.drive_flight([x, 0.0, z], pitch, yaw);
        }
        ensure!(
            mode_allows_drive(
                self.world_init.initialized,
                self.standing_mode && !self.world_init.possibly_flying(),
                x,
                z,
            ),
            "movement is not supported for this game mode"
        );
        self.apply(ClientCommand::Look { pitch, yaw })?;
        let now = Instant::now();
        let next_sprinting = sprint && !sneak && (x != 0.0 || z != 0.0);
        if drive_intent_changed(self.drive, (x, z), now)
            || self.sneaking != sneak
            || self.sprinting != next_sprinting
        {
            // `blocked` describes the previous movement tick; a changed intent
            // has not been tested against collision yet.
            self.walk_blocked = false;
        }
        self.cancel_navigation();
        self.cancel_jump_placement();
        self.vertical_drive = None;
        self.walk_distance_z = None;
        self.walk_goal_z = None;
        self.drive = (x != 0.0 || z != 0.0).then_some(((x, z), now));
        self.sneaking = sneak;
        self.sprinting = next_sprinting;
        Ok(())
    }

    /// Request a mode transition; the server remains responsible for validating the action.
    pub async fn set_locomotion(&mut self, mode: Locomotion, enabled: bool) -> Result<()> {
        self.interaction_eye()?;
        ensure!(!self.is_spectator(), "spectator flight cannot be toggled");
        ensure!(self.movement_protocol == MovementProtocol::PlayerAuthInput
            && self.teleport_ack.is_none() && self.mounted_on.is_none(), "locomotion control is unavailable");
        let player = self.player().context("player is unavailable")?;
        let motion = self.motion.unwrap_or_else(|| physics::VerticalMotion::from_eye_position(player.position));
        let flag = match (mode, enabled) {
            (Locomotion::Flight, true) => {
                ensure!(
                    self.may_fly() == Some(true) || self.is_creative(),
                    "the server has not granted flight"
                );
                PlayerAuthInputData::StartFlying
            }
            (Locomotion::Flight, false) => PlayerAuthInputData::StopFlying,
            (Locomotion::Swim, true) => PlayerAuthInputData::StartSwimming,
            (Locomotion::Swim, false) => PlayerAuthInputData::StopSwimming,
            (Locomotion::Crawl, true) => PlayerAuthInputData::StartCrawling,
            (Locomotion::Crawl, false) => PlayerAuthInputData::StopCrawling,
            (Locomotion::Glide, true) => {
                let elytra = self.inventory.armor_slots()[ArmorSlot::Torso.index()].as_ref()
                    .and_then(|stack| self.inventory.item_name(stack.id));
                ensure!(elytra == Some("minecraft:elytra") && !motion.on_ground,
                    "start gliding while airborne with an equipped elytra");
                PlayerAuthInputData::StartGliding
            }
            (Locomotion::Glide, false) => PlayerAuthInputData::StopGliding,
        };
        self.apply(ClientCommand::StopWalking)?;
        let mut input = standing_input_with_eye_height(
            self.look.unwrap_or(player.rotation),
            motion,
            motion,
            self.client_tick,
            false,
            false,
            self.eye_height(),
        );
        input.input_data.push(flag);
        if mode == Locomotion::Flight {
            use bedrock::protocol::v662::packets::{RequestAbilityPacket, RequestAbilityType};
            use bedrock::protocol::v776::enums::AbilitiesIndex;
            let ability_pkt = Protocol::RequestAbilityPacket(Box::new(RequestAbilityPacket {
                ability: AbilitiesIndex::Flying,
                value_type: RequestAbilityType::Bool {
                    variable_value: enabled,
                    default_value: 0.0,
                },
            }));
            if let Err(error) = self
                .connection
                .send(&[ability_pkt, Protocol::PlayerAuthInputPacket(Box::new(input))])
                .await
            {
                self.lifecycle.fail();
                return Err(error).context("sending flight locomotion input");
            }
            self.client_tick = self.client_tick.saturating_add(1);
            self.local_flying = enabled;
            self.flight_start_pending = false;
            if enabled {
                let mut airborne = motion;
                airborne.on_ground = false;
                airborne.velocity_y = 0.0;
                self.motion = Some(airborne);
            } else {
                self.vertical_drive = None;
            }
            return Ok(());
        }
        self.send_locomotion_input(input).await?;
        match mode {
            Locomotion::Swim => {
                self.swimming = enabled;
                if enabled {
                    self.sneaking = false;
                }
            }
            Locomotion::Crawl => {
                self.crawling = enabled;
                self.prev_crawling = enabled;
                if enabled {
                    self.sprinting = false;
                    self.sneaking = false;
                }
            }
            _ => {}
        }
        Ok(())
    }

    async fn send_locomotion_input(&mut self, input: PlayerAuthInputPacket<Protocol>) -> Result<()> {
        if let Err(error) = self.connection.send(&[Protocol::PlayerAuthInputPacket(Box::new(input))]).await {
            self.lifecycle.fail();
            return Err(error).context("sending locomotion input");
        }
        self.client_tick = self.client_tick.saturating_add(1);
        Ok(())
    }

    /// Replace the short-lived movement intent for server-confirmed or creative ability flight.
    /// In Creative mode (or when `may_fly` is granted), calling `drive_flight` automatically
    /// activates local flight if not yet flying so bots can take off in one step.
    pub fn drive_flight(&mut self, axes: [f32; 3], pitch: f32, yaw: f32) -> Result<()> {
        if !self.is_spectator()
            && !self.local_flying
            && (self.is_creative() || self.may_fly() == Some(true))
        {
            self.local_flying = true;
            self.flight_start_pending = true;
            if let Some(m) = &mut self.motion {
                m.on_ground = false;
                m.velocity_y = 0.0;
            }
        }
        self.drive_vertical(VerticalMedium::Flight, axes, pitch, yaw)
    }

    /// Whether flight input is available for the current mode and server abilities.
    pub fn supports_flight(&self) -> bool {
        self.world_init.initialized && !self.is_respawning() && self.mounted_on.is_none()
            && (self.is_spectator() || (self.standing_mode && self.flying() == Some(true)))
    }

    /// Adventure-mode block allowlists on the selected stack, as advertised by the server.
    pub fn adventure_block_permissions(&self) -> Option<Value> {
        if !self.is_adventure() {
            return None;
        }
        let (place_on, destroy) = self.inventory.equipment(self.inventory.selected)
            .and_then(|item| subchunk::item_block_permissions(&item.user_data_buffer).ok())
            .unwrap_or_default();
        Some(json!({"place_on": place_on, "destroy": destroy}))
    }

    /// Move in server-provided water blocks using a short-lived input intent.
    pub fn drive_swim(&mut self, axes: [f32; 3], pitch: f32, yaw: f32) -> Result<()> {
        self.drive_vertical(VerticalMedium::Swim, axes, pitch, yaw)
    }

    /// Move along a detected ladder or vine using a short-lived input intent.
    pub fn drive_climb(&mut self, axes: [f32; 3], pitch: f32, yaw: f32) -> Result<()> {
        self.drive_vertical(VerticalMedium::Climb, axes, pitch, yaw)
    }

    fn medium_available(&self, medium: VerticalMedium, (x, y, z): (f32, f32, f32)) -> bool {
        if medium == VerticalMedium::Flight {
            return self.supports_flight();
        }
        if self.movement_protocol != MovementProtocol::PlayerAuthInput || self.mounted_on.is_some() || self.is_spectator() {
            return false;
        }
        let (bx, by, bz) = (x.floor() as i32, y.floor() as i32, z.floor() as i32);
        match medium {
            VerticalMedium::Flight => self.supports_flight(),
            VerticalMedium::Swim => {
                self.blocks.water_only(bx, by, bz)
                    || self.blocks.water_only(bx, (y + 0.4).floor() as i32, bz)
            }
            VerticalMedium::Climb => self.blocks.block(bx, by, bz) == physics::BlockCollision::Passable,
        }
    }

    fn drive_vertical(&mut self, medium: VerticalMedium, axes: [f32; 3], pitch: f32, yaw: f32) -> Result<()> {
        let eye = self.interaction_eye()?;
        let feet = self.motion.map_or((eye.0, eye.1 - physics::STANDING_EYE_HEIGHT, eye.2), |m| m.feet);
        ensure!(self.teleport_ack.is_none() && self.medium_available(medium, feet),
            "the requested movement medium is not available at the player's position");
        ensure!(axes.iter().all(|axis| (-1.0..=1.0).contains(axis)), "invalid movement axes");
        self.apply(ClientCommand::Look { pitch, yaw })?;
        self.apply(ClientCommand::StopWalking)?;
        self.vertical_drive = Some(VerticalDrive { medium, axes, received: Instant::now() });
        Ok(())
    }

    async fn tick_vertical_drive(
        &mut self, drive: VerticalDrive, player: PlayerSnapshot, before: physics::VerticalMotion, now: Instant,
    ) -> Result<bool> {
        let mut next = before;
        next.on_ground = false;
        next.velocity_xz = (0.0, 0.0);
        next.velocity_y = 0.0;
        let [x, y, z] = if now.saturating_duration_since(drive.received) <= DRIVE_INTENT_TIMEOUT {
            drive.axes
        } else {
            [0.0; 3]
        };
        let horiz_norm = (x * x + z * z).sqrt().max(1.0);
        let (horiz_speed, vert_speed) = match drive.medium {
            VerticalMedium::Flight => (if self.sprinting { 0.8 } else { 0.45 }, 0.35),
            VerticalMedium::Swim => if self.swimming { (0.22, 0.20) } else { (0.12, 0.12) },
            VerticalMedium::Climb => (0.1, 0.1),
        };
        let dx = (x / horiz_norm) * horiz_speed;
        let dy = y.clamp(-1.0, 1.0) * vert_speed;
        let dz = (z / horiz_norm) * horiz_speed;
        let no_clip = drive.medium == VerticalMedium::Flight
            && (self.is_spectator() || self.world_init.unanimous_ability(ABILITY_NO_CLIP) == Some(true));
        let swim_height = if self.swimming {
            physics::SWIMMING_HEIGHT
        } else {
            physics::STANDING_HEIGHT
        };
        let is_clear = |pos: (f32, f32, f32)| -> bool {
            if no_clip {
                true
            } else if drive.medium == VerticalMedium::Swim {
                body_clear_with_height(pos, &SwimCollision(&self.blocks), swim_height).is_some()
            } else {
                body_clear_with_height(pos, &self.blocks, physics::STANDING_HEIGHT).is_some()
            }
        };
        // Resolve X, Y, Z axes independently so flying along walls or the floor slides smoothly.
        let mut cur = before.feet;
        let mut blocked_any = false;
        if dx.abs() > 1e-6 {
            let try_x = (cur.0 + dx, cur.1, cur.2);
            if is_clear(try_x) {
                cur = try_x;
            } else {
                blocked_any = true;
            }
        }
        if dz.abs() > 1e-6 {
            let try_z = (cur.0, cur.1, cur.2 + dz);
            if is_clear(try_z) {
                cur = try_z;
            } else {
                blocked_any = true;
            }
        }
        let mut touched_ground = false;
        if dy.abs() > 1e-6 {
            let try_y = (cur.0, cur.1 + dy, cur.2);
            if is_clear(try_y) {
                cur = try_y;
            } else {
                blocked_any = true;
                if dy < 0.0 && drive.medium == VerticalMedium::Flight && !self.is_spectator() {
                    touched_ground = true;
                }
            }
        }
        let moving = (cur.0 - before.feet.0).abs() > 1e-5
            || (cur.1 - before.feet.1).abs() > 1e-5
            || (cur.2 - before.feet.2).abs() > 1e-5;
        next.feet = cur;
        next.on_ground = touched_ground;
        self.walk_blocked = blocked_any && !moving && (x != 0.0 || y != 0.0 || z != 0.0);
        let rotation = self.look.unwrap_or(player.rotation);
        if self.movement_protocol == MovementProtocol::MovePlayer {
            let packet = Protocol::MovePlayerPacket(Box::new(MovePlayerPacket {
                player_runtime_id: ActorRuntimeID(player.runtime_id),
                position: next.eye_position(),
                rotation,
                y_head_rotation: rotation.1,
                position_mode: PlayerPositionMode::Normal,
                on_ground: false,
                riding_runtime_id: ActorRuntimeID(0),
                teleport_data: None,
                tick: self.client_tick,
            }));
            if let Err(error) = self.connection.send(&[packet]).await {
                self.lifecycle.fail();
                return Err(error).context("sending flight movement");
            }
            self.client_tick = self.client_tick.saturating_add(1);
            self.motion = Some(next);
            return Ok(true);
        }
        let mut input = standing_input_with_eye_height(
            rotation,
            before,
            next,
            self.client_tick,
            moving,
            false,
            self.eye_height(),
        );
        drive_input(&mut input, x, z, self.walk_blocked && (x != 0.0 || z != 0.0));
        if y > 0.0 {
            input.input_data.extend([PlayerAuthInputData::Ascend, PlayerAuthInputData::WantUp]);
            if drive.medium == VerticalMedium::Climb {
                input.input_data.push(PlayerAuthInputData::AscendBlock);
            }
        } else if y < 0.0 {
            input.input_data.extend([PlayerAuthInputData::Descend, PlayerAuthInputData::WantDown]);
            if drive.medium == VerticalMedium::Climb {
                input.input_data.push(PlayerAuthInputData::DescendBlock);
            }
        }
        let start_flight_now = self.flight_start_pending && drive.medium == VerticalMedium::Flight;
        if start_flight_now {
            self.flight_start_pending = false;
            input.input_data.push(PlayerAuthInputData::StartFlying);
        }
        if touched_ground {
            input.input_data.push(PlayerAuthInputData::StopFlying);
            self.local_flying = false;
            self.flight_start_pending = false;
            self.vertical_drive = None;
        }
        let placement = self.placement.take()
            .filter(|pending| pending.timing == PlacementTiming::Immediate
                && self.placement_still_valid(pending, self.eye_position_for_motion(before)));
        self.attach_gameplay_actions(&mut input, before, placement);
        let mut outbound = Vec::with_capacity(3);
        if start_flight_now {
            use bedrock::protocol::v662::packets::{RequestAbilityPacket, RequestAbilityType};
            use bedrock::protocol::v776::enums::AbilitiesIndex;
            outbound.push(Protocol::RequestAbilityPacket(Box::new(RequestAbilityPacket {
                ability: AbilitiesIndex::Flying,
                value_type: RequestAbilityType::Bool {
                    variable_value: true,
                    default_value: 0.0,
                },
            })));
        }
        outbound.push(Protocol::PlayerAuthInputPacket(Box::new(input)));
        if touched_ground {
            use bedrock::protocol::v662::packets::{RequestAbilityPacket, RequestAbilityType};
            use bedrock::protocol::v776::enums::AbilitiesIndex;
            outbound.push(Protocol::RequestAbilityPacket(Box::new(RequestAbilityPacket {
                ability: AbilitiesIndex::Flying,
                value_type: RequestAbilityType::Bool {
                    variable_value: false,
                    default_value: 0.0,
                },
            })));
        }
        let swing_for_mine = self.mining_swing_pending
            || (self.mining_target.is_some() && self.client_tick % 5 == 0);
        if swing_for_mine {
            self.mining_swing_pending = false;
            outbound.push(Protocol::AnimatePacket(Box::new(AnimatePacket {
                action: AnimatePacketAction::Swing,
                target_runtime_id: ActorRuntimeID(player.runtime_id),
                data: 0.0,
                swing_source: Some(SwingSource::Mine),
                hand: 0,
            })));
        }
        let selected_slot = self.inventory.selected;
        if let Some(held) = self.inventory.equipment(selected_slot) {
            let held_key = (selected_slot, held.id, held.block_runtime_id);
            if self.last_broadcast_held != Some(held_key) {
                self.last_broadcast_held = Some(held_key);
                outbound.push(Protocol::MobEquipmentPacket(Box::new(MobEquipmentPacket {
                    target_runtime_id: ActorRuntimeID(player.runtime_id),
                    item: held,
                    slot: selected_slot as i8,
                    selected_slot: selected_slot as i8,
                    container_id: ContainerID::INVENTORY,
                })));
            }
        }
        if let Err(error) = self.connection.send(&outbound).await {
            self.lifecycle.fail();
            return Err(error).context("sending vertical locomotion input");
        }
        self.client_tick = self.client_tick.saturating_add(1);
        self.motion = Some(next);
        Ok(true)
    }

    fn ground_path_start(&self) -> Result<[i32; 3]> {
        self.interaction_eye()?;
        let motion = self.motion.context("ground position has not been simulated")?;
        ensure!(self.standing_mode && !self.world_init.possibly_flying() && motion.on_ground,
            "ground pathfinding requires a standing player");
        let (x, y, z) = motion.feet;
        let start = [x.floor() as i32, y.round() as i32, z.floor() as i32];
        ensure!((y - y.round()).abs() <= 0.05, "ground pathfinding requires full-height support blocks");
        Ok(start)
    }

    /// Plan a ground route without moving; elevation changes use the 3D planner.
    pub fn plan_path(&self, target: [i32; 3]) -> Result<Value> {
        let start = self.ground_path_start()?;
        let path = if start[1] == target[1] {
            crate::navigation::flat_path(start, target, |cell| crate::navigation::walkable(&self.blocks, cell))
        } else {
            crate::navigation::path_3d(start, target, &self.blocks)
        };
        Ok(json!({"found": path.is_some(), "target": target, "path": path}))
    }

    /// Plan a 3D route over known full-height terrain without moving.
    ///
    /// # Errors
    ///
    /// Requires a ready player standing on the ground.
    pub fn plan_path_3d(&self, target: [i32; 3]) -> Result<Value> {
        let start = self.ground_path_start()?;
        let path = crate::navigation::ground_path_3d(start, target, &self.blocks);
        Ok(json!({"found": path.is_some(), "target": target, "path": path}))
    }

    /// Begin following a route on the normal movement tick.
    pub fn navigate(&mut self, target: [i32; 3]) -> Result<Value> {
        let start = self.ground_path_start()?;
        let path = crate::navigation::flat_path(start, target, |cell| crate::navigation::walkable(&self.blocks, cell))
            .context("no route on retained level ground")?;
        self.follow_ground_path(path, false)
    }

    /// Begin following a 3D route on the normal movement tick.
    ///
    /// # Errors
    ///
    /// Requires a standing player and a route through retained terrain.
    pub fn navigate_3d(&mut self, target: [i32; 3]) -> Result<Value> {
        let start = self.ground_path_start()?;
        ensure!(self.mounted_on.is_none() && !self.gliding(), "ground navigation is unavailable");
        let path = crate::navigation::ground_path_3d(start, target, &self.blocks)
            .context("no 3D route through retained ground")?;
        self.follow_ground_path(path, true)
    }

    fn follow_ground_path(&mut self, path: Vec<[i32; 3]>, spatial: bool) -> Result<Value> {
        self.apply(ClientCommand::StopWalking)?;
        self.jump_pending = 0;
        self.sprinting = false;
        self.sneaking = false;
        self.navigation = Some(Navigation {
            path,
            spatial,
            next: 0,
            status: "moving",
            progress_at: Instant::now(),
            best_distance: f32::INFINITY,
        });
        Ok(self.navigation_status())
    }

    /// Report the current or most recently followed route.
    pub fn navigation_status(&self) -> Value {
        self.navigation.as_ref().map_or_else(|| json!({"status": "idle"}), |route| json!({
            "status": route.status,
            "path": route.path,
            "next_waypoint": route.next,
        }))
    }

    fn cancel_navigation(&mut self) {
        if let Some(route) = &mut self.navigation
            && route.status == "moving"
        {
            route.cancel();
            self.drive = None;
        }
    }

    fn step_navigation(
        route: &mut Navigation,
        blocks: &subchunk::BlockWorld,
        motion: physics::VerticalMotion,
        now: Instant,
    ) -> (Option<(f32, f32)>, bool) {
        let (x, y, z) = motion.feet;
        while let Some(&target @ [cx, cy, cz]) = route.path.get(route.next) {
            let previous = route.next.checked_sub(1).map_or(target, |i| route.path[i]);
            let at_target_height = (y - cy as f32).abs() <= 0.2;
            let valid_approach = if route.spatial {
                let lower = previous[1].min(cy) as f32 - 0.2;
                let upper = previous[1].max(cy) as f32 + 1.4;
                let player_x = x.floor() as i32;
                let player_z = z.floor() as i32;
                (lower..=upper).contains(&y)
                    && (previous[0].min(cx)..=previous[0].max(cx)).contains(&player_x)
                    && (previous[2].min(cz)..=previous[2].max(cz)).contains(&player_z)
                    && crate::navigation::walkable(blocks, previous)
                    && crate::navigation::edge_clear_3d(blocks, previous, target)
            } else {
                at_target_height
                    && crate::navigation::walkable(blocks, [x.floor() as i32, cy, z.floor() as i32])
            };
            if !valid_approach || !crate::navigation::walkable(blocks, target) {
                route.status = "blocked";
                return (None, false);
            }
            let dx = cx as f32 + 0.5 - x;
            let dz = cz as f32 + 0.5 - z;
            let distance = dx.hypot(dz);
            if distance <= 0.04 && at_target_height && (!route.spatial || motion.on_ground) {
                route.next += 1;
                route.progress_at = now;
                route.best_distance = f32::INFINITY;
                continue;
            }
            if distance + 0.02 < route.best_distance {
                route.best_distance = distance;
                route.progress_at = now;
            } else if now.saturating_duration_since(route.progress_at) >= Duration::from_secs(2) {
                route.status = "blocked";
                return (None, false);
            }
            let step = distance.max(DRIVE_STEP);
            let axes = (distance > 0.04).then_some((dx / step, dz / step));
            let jump = route.spatial && cy > previous[1] && motion.on_ground
                && (y - previous[1] as f32).abs() <= 0.2;
            return (axes, jump);
        }
        route.status = "arrived";
        (None, false)
    }

    /// Send one standing, server-authoritative movement input at 20 Hz.
    /// The caller supplies timing. Unknown collision geometry prevents sending
    /// guessed positions; only short world-Z walking and standing are supported.
    /// Terminal sessions return `Ok(false)` without sending. Send errors mark
    /// the session failed and must be followed by transport closure.
    pub async fn tick(&mut self) -> Result<bool> {
        if self.status() != SessionStatus::Active
            || self.world_init.life != crate::world_init::Life::Alive
        {
            return Ok(false);
        }
        let now = Instant::now();
        self.actors.expire_visuals(now);
        self.inventory.expire_pending_move(now);
        if self.world_init.initialized && self.inventory.take_resync_attempt(now) {
            self.request_inventory_resync().await?;
        }
        if let Some(player) = self.teleport_ack
            && self.movement_protocol == MovementProtocol::PlayerAuthInput
        {
            let input = teleport_input(player, self.client_tick);
            if let Err(error) = self
                .connection
                .send(&[Protocol::PlayerAuthInputPacket(Box::new(input))])
                .await
            {
                self.lifecycle.fail();
                return Err(error).context("acknowledging server teleport");
            }
            self.teleport_ack = None;
            self.client_tick = self.client_tick.saturating_add(1);
            return Ok(true);
        }
        if !self.world_init.initialized {
            return Ok(false);
        }
        self.tick_repeat_interaction(now).await?;
        if self.mounted_on.is_some() {
            self.cancel_jump_placement();
            return self.tick_vehicle(now).await;
        }
        let Some(player) = self.world_init.player else {
            return Ok(false);
        };
        let current = self
            .motion
            .unwrap_or_else(|| physics::VerticalMotion::from_eye_position(player.position));
        if let Some(dim) = self.world_init.dimension {
            let (x, y, z) = terrain_eye_position(
                self.vertical_drive.is_some() || self.supports_flight() || self.standing_mode && !self.world_init.possibly_flying(),
                current,
                player.position,
                self.sneaking,
            );
            let center = (
                (x / 16.).floor() as i32,
                (y / 16.).floor() as i32,
                (z / 16.).floor() as i32,
            );
            let window = self.world_init.effective_chunk_window();
            if let Some(request) = self.world_init.request_neighborhood_at(dim, center, Some((x, z))) {
                if let Err(e) = self
                    .connection
                    .send(&[request])
                    .await
                    .context("requesting terrain after movement")
                {
                    self.lifecycle.fail();
                    return Err(e);
                }
                self.blocks.retain_window(x, y, z, window);
                self.last_chunk_retry = Some(now);
                self.chunk_retry_count = 0;
            } else if self.chunk_retry_count < 8
                && self
                    .last_chunk_retry
                    .is_none_or(|t| now.duration_since(t) >= Duration::from_millis(1000))
            {
                use bedrock::protocol::v662::types::SubChunkPosOffset;
                use bedrock::protocol::v1001::packets::SubChunkRequestPacket;
                let x_offsets = subchunk::chunk_offsets_window(x, window);
                let z_offsets = subchunk::chunk_offsets_window(z, window);
                let mut missing = Vec::new();
                for &ox in &x_offsets {
                    for &oz in &z_offsets {
                        for oy in -1..=1i8 {
                            if !self.blocks.has_sub_chunk(
                                center.0 + i32::from(ox),
                                center.1 + i32::from(oy),
                                center.2 + i32::from(oz),
                            ) {
                                missing.push(SubChunkPosOffset {
                                    offset_x: ox,
                                    offset_y: oy,
                                    offset_z: oz,
                                });
                            }
                        }
                    }
                }
                self.last_chunk_retry = Some(now);
                if !missing.is_empty() {
                    missing.sort_by_key(|o| {
                        let dx = i32::from(o.offset_x);
                        let dz = i32::from(o.offset_z);
                        let dy = i32::from(o.offset_y).abs();
                        (dx * dx + dz * dz, dy)
                    });
                    missing.truncate(96);
                    self.chunk_retry_count = self.chunk_retry_count.saturating_add(1);
                    let retry = Protocol::SubChunkRequestPacket(Box::new(SubChunkRequestPacket {
                        dimension_type: dim,
                        center_pos: center,
                        sub_chunk_pos_offsets: missing,
                    }));
                    if let Err(e) = self
                        .connection
                        .send(&[retry])
                        .await
                        .context("retrying missing sub-chunks")
                    {
                        self.lifecycle.fail();
                        return Err(e);
                    }
                }
            }
        }
        if let Some(drive) = self.vertical_drive && self.medium_available(drive.medium, current.feet)
        {
            self.cancel_navigation();
            self.cancel_jump_placement();
            return self.tick_vertical_drive(drive, player, current, now).await;
        }
        self.vertical_drive = None;
        // Hover in place with zero gravity whenever ability flight is active.
        if self.supports_flight() {
            self.cancel_navigation();
            self.cancel_jump_placement();
            let hover = VerticalDrive {
                medium: VerticalMedium::Flight,
                axes: [0.0; 3],
                received: now,
            };
            return self.tick_vertical_drive(hover, player, current, now).await;
        }

        if self.gliding() {
            self.cancel_navigation();
            self.cancel_jump_placement();
            return self.tick_glide(player, current).await;
        }
        if !self.supports_flight() && (!self.standing_mode || self.world_init.possibly_flying()) {
            self.cancel_navigation();
            self.cancel_jump_placement();
            return Ok(false);
        }
        let mut navigation_jump = false;
        let mut navigation_waypoint: Option<[i32; 3]> = None;
        let navigating = if let Some(route) = self.navigation.as_mut().filter(|route| route.status == "moving") {
            let (axes, jump) = Self::step_navigation(route, &self.blocks, current, now);
            self.drive = axes.map(|axes| (axes, now));
            navigation_jump = jump;
            navigation_waypoint = route.path.get(route.next).copied();
            true
        } else {
            false
        };
        let placement_jump = self.step_jump_placement(current);
        if let (Some(id), Some(aim)) = (self.tracked_entity, self.tracking_aim) {
            // Tracking may briefly lose the actor as it leaves the server's visibility range.
            let _ = self.look_at_actor(id, aim.lead_ticks, aim.speed, aim.gravity);
        } else if self.drive.is_none()
            && self.mining_auto_aim
            && let Some((pos, face)) = self.mining_target
        {
            self.face_block(pos, face);
        } else if navigating
            && let Some([wx, wy, wz]) = navigation_waypoint
        {
            let _ = self.look_at([
                wx as f32 + 0.5,
                wy as f32 + physics::STANDING_EYE_HEIGHT,
                wz as f32 + 0.5,
            ]);
        }
        let coord = if self.walk_x {
            current.feet.0
        } else {
            current.feet.2
        };
        let rotation = self.look.unwrap_or(player.rotation);
        if self.drive.is_some_and(|(_, received)| received.elapsed() > DRIVE_INTENT_TIMEOUT) {
            self.drive = None;
            self.sprinting = false;
            self.sneaking = false;
        }
        let sneaking = self.sneaking;
        let sprinting = self.sprinting && !sneaking && self.drive.is_some();
        if self.walk_goal_z.is_none()
            && let Some(distance) = self.walk_distance_z
        {
            self.walk_goal_z = Some(coord + distance);
        }
        // A single jump happens this tick: either an explicit request or
        // auto-jump when walking into a solid block while standing on the
        // ground. The server is authoritative for the jump itself.
        let requested_jump = self.jump_pending > 0 || navigation_jump || placement_jump;
        self.jump_pending = self.jump_pending.saturating_sub(1);
        let mut jump_now = requested_jump && current.on_ground;
        let move_yaw = self.drive.map_or(rotation.1, |((x, z), _)| (-x).atan2(z).to_degrees());
        if !jump_now
            && !navigating
            && self.auto_jump
            && current.on_ground
            && (self.walk_goal_z.is_some() || self.drive.is_some())
            && matches!(
                block_ahead(&self.blocks, current.feet, move_yaw),
                Some(physics::BlockCollision::Solid)
            )
        {
            jump_now = true;
        }
        let mut base = current;
        if jump_now && current.on_ground {
            base.velocity_y = physics::JUMP_VELOCITY;
        }
        let mut proposed = base;
        if let Some(((x, z), _)) = self.drive {
            let step = if sneaking {
                SNEAK_STEP
            } else if sprinting {
                SPRINT_STEP
            } else {
                DRIVE_STEP
            };
            let (dx, dz) = drive_displacement_step(x, z, step);
            proposed.feet.0 += dx;
            proposed.feet.2 += dz;
        }
        if let Some(goal) = self.walk_goal_z {
            let remaining = goal - coord;
            if remaining.abs() > 0.0001 {
                let target = if self.walk_x {
                    &mut proposed.feet.0
                } else {
                    &mut proposed.feet.2
                };
                *target += remaining.clamp(-0.1, 0.1);
            }
        }
        // `before` is the state at the start of the tick (used for pos_delta);
        // `next` is the predicted state after the tick.
        let standing_clear =
            body_clear_with_height(current.feet, &self.blocks, physics::STANDING_HEIGHT).is_some();
        let sneaking_clear = standing_clear
            || body_clear_with_height(current.feet, &self.blocks, physics::SNEAKING_HEIGHT)
                .is_some();
        let crawling_clear = sneaking_clear
            || body_clear_with_height(current.feet, &self.blocks, physics::CRAWLING_HEIGHT)
                .is_some();
        let ceiling_forces_crawl = !standing_clear && !sneaking_clear && crawling_clear;
        let effective_crawl = self.crawling || ceiling_forces_crawl;
        let effective_sneak = !effective_crawl && (sneaking || (!standing_clear && sneaking_clear));
        let step_height = if effective_crawl {
            physics::CRAWLING_HEIGHT
        } else if effective_sneak {
            physics::SNEAKING_HEIGHT
        } else {
            physics::STANDING_HEIGHT
        };
        let (next, moving, before) = if jump_now && current.on_ground && !effective_crawl {
            match choose_standing_step_with_height(base, proposed, &self.blocks, step_height, effective_sneak, true) {
                Some((next, moving)) => (next, moving, current),
                None => {
                    self.walk_blocked = true;
                    return Ok(false);
                }
            }
        } else {
            let Some((next, moving)) =
                choose_standing_step_with_height(base, proposed, &self.blocks, step_height, effective_sneak, false)
            else {
                self.walk_blocked = self.drive.is_some() || self.walk_goal_z.is_some();
                return Ok(false);
            };
            (next, moving, current)
        };
        let sneaking = effective_sneak;
        self.sneaking = effective_sneak;
        self.crawling = effective_crawl;
        let eye_height = if effective_crawl {
            physics::CRAWLING_EYE_HEIGHT
        } else if sneaking {
            physics::SNEAKING_EYE_HEIGHT
        } else {
            physics::STANDING_EYE_HEIGHT
        };
        self.walk_blocked = !moving && !jump_now
            && (self.drive.is_some() || self.walk_goal_z.is_some_and(|goal| (goal - coord).abs() > 0.0001));
        let packet = match self.movement_protocol {
            MovementProtocol::PlayerAuthInput => {
                let eye = before.eye_position_with_offset(eye_height);
                let placement_ready = self.placement.as_ref().is_some_and(|placement| {
                    placement.timing == PlacementTiming::Immediate
                        || jump_placement_ready(placement.transaction.item_use.block_position.y, before, next)
                });
                let placement = if placement_ready {
                    self.placement.take().filter(|placement| self.placement_still_valid(placement, eye))
                } else {
                    None
                };
                let rotation = placement.as_ref()
                    .filter(|placement| placement.timing == PlacementTiming::Airborne)
                    .map_or(rotation, |placement| {
                        let item = &placement.transaction.item_use;
                        let pos = &item.block_position;
                        let (x, y, z) = item.click_position;
                        let (pitch, yaw) = compute_look_angles(
                            next.eye_position_with_offset(eye_height),
                            (pos.x as f32 + x, pos.y as f32 + y, pos.z as f32 + z),
                        );
                        (pitch, yaw.rem_euclid(360.0))
                    });
                let mut input = standing_input_with_eye_height(
                    rotation,
                    before,
                    next,
                    self.client_tick,
                    moving,
                    jump_now,
                    eye_height,
                );
                if let Some(((x, z), _)) = self.drive {
                    drive_input(&mut input, x, z, self.walk_blocked);
                }
                apply_sprint_sneak_input(
                    &mut input,
                    sprinting && !effective_crawl,
                    self.prev_sprinting,
                    sneaking,
                    self.prev_sneaking,
                );
                if effective_crawl && !self.prev_crawling {
                    input.input_data.push(PlayerAuthInputData::StartCrawling);
                } else if !effective_crawl && self.prev_crawling {
                    input.input_data.push(PlayerAuthInputData::StopCrawling);
                }
                self.attach_gameplay_actions(&mut input, before, placement);
                Protocol::PlayerAuthInputPacket(Box::new(input))
            }
            MovementProtocol::MovePlayer => {
                Protocol::MovePlayerPacket(Box::new(MovePlayerPacket {
                    player_runtime_id: ActorRuntimeID(player.runtime_id),
                    position: next.eye_position_with_offset(eye_height),
                    rotation,
                    y_head_rotation: rotation.1,
                    position_mode: PlayerPositionMode::Normal,
                    on_ground: next.on_ground,
                    riding_runtime_id: ActorRuntimeID(0),
                    teleport_data: None,
                    tick: self.client_tick,
                }))
            }
        };
        let mut outbound = vec![packet];
        let swing_for_mine = self.mining_swing_pending
            || (self.mining_target.is_some() && self.client_tick % 5 == 0);
        if swing_for_mine {
            self.mining_swing_pending = false;
            outbound.push(Protocol::AnimatePacket(Box::new(AnimatePacket {
                action: AnimatePacketAction::Swing,
                target_runtime_id: ActorRuntimeID(player.runtime_id),
                data: 0.0,
                swing_source: Some(SwingSource::Mine),
                hand: 0,
            })));
        }
        let selected_slot = self.inventory.selected;
        if let Some(held) = self.inventory.equipment(selected_slot) {
            let held_key = (selected_slot, held.id, held.block_runtime_id);
            if self.last_broadcast_held != Some(held_key) {
                self.last_broadcast_held = Some(held_key);
                outbound.push(Protocol::MobEquipmentPacket(Box::new(MobEquipmentPacket {
                    target_runtime_id: ActorRuntimeID(player.runtime_id),
                    item: held,
                    slot: selected_slot as i8,
                    selected_slot: selected_slot as i8,
                    container_id: ContainerID::INVENTORY,
                })));
            }
        }
        if let Err(error) = self
            .connection
            .send(&outbound)
            .await
            .context("sending player movement input")
        {
            self.lifecycle.fail();
            return Err(error);
        }
        self.client_tick = self.client_tick.saturating_add(1);
        self.motion = Some(next);
        self.prev_sprinting = sprinting && !effective_crawl;
        self.prev_sneaking = sneaking;
        self.prev_crawling = effective_crawl;
        if jump_now {
            self.jump_pending = 0;
        }
        Ok(true)
    }

    fn attach_gameplay_actions(
        &mut self,
        input: &mut PlayerAuthInputPacket<Protocol>,
        before: physics::VerticalMotion,
        pending: Option<PendingPlacement>,
    ) {
        if self.is_spectator() {
            return;
        }
        let eye = self.eye_position_for_motion(before);
        let mut actions = std::mem::take(&mut self.block_actions);
        if let Some(target) = self.mining_target && actions.is_empty() {
            let lost_sight = self.mining_enforce_reach && mining_target_lost(&self.blocks, eye, target);
            let can_continue = self.supports_mining() && (!self.is_adventure()
                || self.inventory.equipment(self.inventory.selected)
                    .is_some_and(|item| self.check_adventure_block(target.0, &item, false).is_ok()));
            let action = if self.client_tick >= self.mining_expires_at || lost_sight || !can_continue {
                self.mining_target = None;
                PlayerActionType::AbortDestroyBlock
            } else {
                PlayerActionType::ContinueDestroyBlock
            };
            actions.push(block_action(action, target));
        }
        if self.using_item.is_some_and(|(slot, started)| {
            slot == self.inventory.selected && started.elapsed() < Duration::from_secs(5)
        }) {
            input.input_data.push(PlayerAuthInputData::StartUsingItem);
        } else {
            self.using_item = None;
        }
        if let Some(PendingPlacement { mut transaction, .. }) = pending {
            let item = &mut transaction.item_use;
            let pos = [item.block_position.x, item.block_position.y, item.block_position.z];
            // Creative has no hold-to-mine phase. Send the start and destruction together.
            let permitted = if item.action_type == 2 {
                if self.is_creative() && self.supports_mining() {
                    actions.push(block_action(PlayerActionType::StartDestroyBlock, (pos, item.block_face)));
                    true
                } else {
                    false
                }
            } else {
                self.supports_placement() && self.check_adventure_block(pos, &item.held_item, true).is_ok()
            };
            if permitted {
                item.player_position = eye;
                input.input_data.push(PlayerAuthInputData::PerformItemInteraction);
                input.item_use_transaction = Some(transaction);
            }
        }
        if !actions.is_empty() {
            input.input_data.push(PlayerAuthInputData::PerformBlockActions);
            input.player_block_actions = Some(actions);
        }
    }

    fn clear_mode_actions(&mut self) {
        self.cancel_navigation();
        self.placement = None;
        self.drive = None;
        self.vertical_drive = None;
        self.vehicle_drive = None;
        self.repeat_interaction = None;
        self.walk_goal_z = None;
        self.walk_distance_z = None;
        self.walk_blocked = false;
        self.jump_pending = 0;
        self.mining_target = None;
        self.block_actions.clear();
        self.using_item = None;
        self.sprinting = false;
        self.sneaking = false;
        if let Some(motion) = &mut self.motion {
            motion.velocity_xz = (0.0, 0.0);
            motion.velocity_y = 0.0;
            motion.on_ground = false;
        }
    }

    /// Receive one packet and its owned frontend notifications.
    ///
    /// Uses the same protocol processing as [`Self::recv`]. State changes are
    /// compared with the last delivered update, including progress made during
    /// cancelled receive attempts. There is no await between consuming the
    /// packet and returning the update.
    ///
    /// Prefer using this method consistently: interleaving raw `recv` calls
    /// coalesces state changes and omits packet-specific events for raw reads.
    /// The initial state is available from [`Self::snapshot`].
    ///
    /// # Errors
    ///
    /// Returns the same transport, protocol and decoding errors as [`Self::recv`].
    pub async fn recv_update(&mut self) -> Result<SessionUpdate> {
        let (packet, events) = self.recv_with_events(true).await?;
        let snapshot = self.snapshot();
        let mut update = self.events.update(snapshot, packet);
        for event in &mut update.events {
            if let SessionEvent::TextReceived(message) = event {
                message.received_by = Some(self.chat_identity.player_name.clone());
            }
        }
        update.events.extend(events);
        Ok(update)
    }

    /// Receive the next Bedrock packet, including packets buffered during login.
    /// Automatically acknowledge the empty resource-pack exchange; servers with
    /// packs that require downloading are not supported yet.
    ///
    /// A server Disconnect is returned once and makes the session terminal.
    /// Subsequent reads fail without draining buffered packets or doing I/O.
    /// Processing errors mark the session failed; cancellation alone does not.
    /// Call [`Self::close`] after a disconnect or error to shut down transport.
    pub async fn recv(&mut self) -> Result<Protocol> {
        self.recv_with_events(false).await.map(|(packet, _)| packet)
    }

    async fn recv_with_events(&mut self, notify: bool) -> Result<(Protocol, Vec<SessionEvent>)> {
        self.lifecycle.ensure_active()?;
        let result = self.recv_active(notify).await;
        if result.is_err() {
            self.lifecycle.fail();
        }
        result
    }

    async fn recv_active(&mut self, notify: bool) -> Result<(Protocol, Vec<SessionEvent>)> {
        while self.pending.is_empty() {
            let raw_batch = self
                .connection
                .recv_batch()
                .await
                .context("receiving Bedrock packets")?;
            let frames = bedrock::network::codec::split_batch(&raw_batch)
                .context("splitting Bedrock packet batch")?;
            for frame in frames {
                match bedrock::network::codec::decode_packet::<Protocol>(
                    frame,
                    bedrock::network::codec::UnreadBytes::Warn,
                ) {
                    Ok((_, pkt)) => self.pending.push_back(pkt),
                    Err(err) => {
                        let packet_id = <bedrock::protocol::codec::PacketHeader as bedrock::protocol::codec::ProtoCodec>::deserialize(
                            &mut std::io::Cursor::new(frame),
                        )
                        .map(|h| h.packet_id)
                        .unwrap_or(0);
                        if packet_id == 5
                            && let Ok(info) = crate::lifecycle::decode_disconnect_tolerant(frame)
                        {
                            use bedrock::protocol::v712::packets::{DisconnectMessage, DisconnectPacket};
                            use bedrock::protocol::v2259::enums::ConnectionFailReason;
                            eprintln!(
                                "[bedrock-session] Decoded DisconnectPacket via tolerant fallback (reason_code={}, message={:?})",
                                info.reason_code, info.message
                            );
                            let msg = info.message.unwrap_or_else(|| format!("disconnect reason {}", info.reason_code));
                            self.pending.push_back(Protocol::DisconnectPacket(Box::new(
                                DisconnectPacket {
                                    reason: ConnectionFailReason::Unknown,
                                    message: Some(DisconnectMessage {
                                        kick_message: msg.clone(),
                                        filtered_message: msg,
                                    }),
                                },
                            )));
                            continue;
                        }
                        if packet_id == 11 {
                            match decode_start_game_tolerant(frame) {
                                Ok(pkt) => {
                                    self.pending.push_back(Protocol::StartGamePacket(Box::new(pkt)));
                                    continue;
                                }
                                Err(fallback_err) => {
                                    eprintln!(
                                        "[bedrock-session] StartGamePacket tolerant decode failed ({fallback_err:#}); frame_len={}",
                                        frame.len()
                                    );
                                }
                            }
                        }
                        if self.logged_decode_errors.insert(packet_id) {
                            eprintln!(
                                "[bedrock-session] Skipped undecodable packet id={packet_id} (len={}): {err:?}",
                                frame.len()
                            );
                        }
                    }
                }
            }
        }
        // The CLI's 20 Hz timer may cancel recv(). Keep the packet queued
        // until every required async response has completed successfully.
        let packet = self.pending.front().expect("non-empty pending packets").clone();
        if !self.world_init.initialized {
            match &packet {
                Protocol::ResourcePacksInfoPacket(p) => eprintln!(
                    "[bedrock-session] Received ResourcePacksInfo (required={}, packs={})",
                    p.resource_pack_required,
                    p.resource_packs.len()
                ),
                Protocol::ResourcePackStackPacket(p) => eprintln!(
                    "[bedrock-session] Received ResourcePackStack (required={}, addons={})",
                    p.texture_pack_required,
                    p.addon_list.len()
                ),
                Protocol::StartGamePacket(p) => eprintln!(
                    "[bedrock-session] Received StartGame (world={:?}, runtime_id={})",
                    p.level_name, p.target_runtime_id.0
                ),
                Protocol::PlayStatusPacket(p) => eprintln!(
                    "[bedrock-session] Received PlayStatus ({:?})",
                    p.status
                ),
                Protocol::ChunkRadiusUpdatedPacket(p) => eprintln!(
                    "[bedrock-session] Received ChunkRadiusUpdated (radius={})",
                    p.chunk_radius
                ),
                Protocol::DisconnectPacket(p) => eprintln!(
                    "[bedrock-session] Received DisconnectPacket (reason={:?}, message={:?})",
                    p.reason, p.message
                ),
                _ => {}
            }
        }
        // Disconnect must bypass world-init responses, even if a previous
        // packet left enough state to generate an initialization ACK.
        if let Protocol::DisconnectPacket(disconnect) = &packet {
            self.lifecycle
                .disconnected(crate::lifecycle::disconnect_info_from_packet(disconnect));
            return Ok((self.pending.pop_front().expect("disconnect stays queued"), Vec::new()));
        }
        if let Some(reply) = network_stack_latency_reply(&packet) {
            self.connection
                .send(&[reply])
                .await
                .context("sending NetworkStackLatency reply")?;
        }
        let completed_pack_download = if !self.resource_packs.is_finished() {
            let mut resource_packs = self.resource_packs.clone();
            let outcome = resource_packs.handle(&packet)?;
            if !outcome.responses.is_empty() {
                self.connection
                    .send(&outcome.responses)
                    .await
                    .context("sending resource-pack response")?;
            }
            self.resource_packs = resource_packs;
            outcome.completed_download
        } else {
            None
        };
        let mut world_init = self.world_init.clone();
        if let Some(responses) = world_init.response_batch(&packet) {
            self.connection
                .send(&responses)
                .await
                .context("sending world initialization response")?;
        }
        if world_init.life != self.world_init.life {
            if let Some(route) = &mut self.navigation {
                route.cancel();
            }
            self.placement = None;
            self.repeat_interaction = None;
            self.motion = None;
            self.vertical_drive = None;
            self.walk_goal_z = None;
            self.walk_distance_z = None;
            self.drive = None;
            self.walk_blocked = false;
            self.jump_pending = 0;
            self.mining_target = None;
            self.block_actions.clear();
            self.teleport_ack = None;
            self.last_correction_tick = None;
        }
        let was_initialized = self.world_init.initialized;
        let was_flying = self.world_init.possibly_flying();
        self.world_init = world_init;
        if !was_initialized && self.world_init.initialized {
            eprintln!("[bedrock-session] World initialized! Spawning player...");
        }
        if matches!(packet, Protocol::UpdateAbilitiesPacket(_)) {
            if !self.is_creative()
                && !self.is_spectator()
                && self.world_init.unanimous_ability(1 << 10) == Some(false)
            {
                self.local_flying = false;
                self.flight_start_pending = false;
            } else if let Some(server_flying) = self.world_init.unanimous_ability(1 << 9) {
                if server_flying {
                    self.local_flying = true;
                } else if was_flying {
                    self.local_flying = false;
                }
            }
            if was_flying != self.world_init.possibly_flying() {
                self.clear_mode_actions();
            }
        }
        let previous_inventory_response = self.inventory.last_response();
        self.inventory.observe(&packet, self.world_init.player.map(|player| player.runtime_id));
        self.scoreboard.observe(&packet);
        let mut events = if notify { self.actor_events(&packet) } else { Vec::new() };
        if notify
            && let Some((resource_name, total_bytes)) = completed_pack_download
        {
            events.push(SessionEvent::ResourcePackDownloadCompleted {
                resource_name,
                total_bytes,
            });
        }
        if notify && let Some((request_id, success)) = self.inventory.last_response()
            && Some((request_id, success)) != previous_inventory_response
        {
            events.push(SessionEvent::InventoryRequestResult {
                request_id,
                success,
                synchronized: self.inventory.content_is_verified(),
            });
        }
        let prev_actor_count = self.actors.iter().count();
        self.actors.observe(&packet, self.world_init.player.map(|player| player.runtime_id));
        let new_actor_count = self.actors.iter().count();
        if prev_actor_count == 0 && new_actor_count > 0 {
            eprintln!(
                "[bedrock-session] First remote entity observed (tracked_actors={new_actor_count})"
            );
        }
        self.blocks.observe_block_update(&packet);
        match packet {
            Protocol::SetActorMotionPacket(packet) => {
                if let Some(player) = self.world_init.player
                    && player.runtime_id == packet.target_runtime_id.0
                {
                    let (x, y, z) = packet.motion;
                    // Bound the collision sweep for this standing simulation.
                    if [x, y, z].iter().all(|v| v.is_finite() && v.abs() <= 4.0) {
                        let motion = self.motion.get_or_insert_with(|| {
                            physics::VerticalMotion::from_eye_position(player.position)
                        });
                        motion.velocity_xz = (x, z);
                        motion.velocity_y = y;
                        if y > 0.0 {
                            motion.on_ground = false;
                        }
                    }
                }
            }
            Protocol::StartGamePacket(start) => {
                self.navigation = None;
                self.mounted_on = None;
                self.controlling_mount = false;
                self.vehicle_drive = None;
                self.vertical_drive = None;
                self.last_attack = None;
                self.repeat_interaction = None;
                self.placement = None;
                self.drive = None;
                self.teleport_ack = None;
                self.tracked_entity = None;
                self.tracking_aim = None;
                self.dragon_egg_seen = false;
                self.last_transfer = None;
                if start.block_properties.is_empty() {
                    crate::registry::clear_server_block_states();
                } else {
                    let custom = crate::packs::parse_server_block_properties(&start.block_properties);
                    crate::registry::set_server_block_states(custom);
                }
                self.blocks.start_game(start.block_network_ids_are_hashes);
                self.motion = None;
                self.client_tick = 0;
                self.last_correction_tick = None;
                self.standing_mode = self.game_modes.start(&start.settings.game_type, &start.actor_game_type);
                self.walk_goal_z = None;
                self.walk_blocked = false;
                self.jump_pending = 0;
                self.mining_target = None;
                self.block_actions.clear();
            }
            Protocol::UpdateBlockPacket(update) => {
                if crate::registry::state(update.block_runtime_id)
                    .is_some_and(|st| st.name == "minecraft:dragon_egg")
                {
                    self.dragon_egg_seen = true;
                }
            }
            Protocol::ChangeDimensionPacket(change) => {
                self.navigation = None;
                self.mounted_on = None;
                self.controlling_mount = false;
                self.vehicle_drive = None;
                self.vertical_drive = None;
                self.repeat_interaction = None;
                self.placement = None;
                self.drive = None;
                self.tracked_entity = None;
                self.tracking_aim = None;
                self.blocks.reset_chunks();
                self.world_init.requested_center = None;
                self.last_chunk_retry = None;
                self.chunk_retry_count = 0;
                self.teleport_ack = None;
                if let Some(player) = &mut self.world_init.player {
                    player.position = change.position;
                }
                self.motion = None;
                self.walk_goal_z = None;
                self.walk_distance_z = None;
                self.walk_blocked = false;
                self.jump_pending = 0;
                self.mining_target = None;
                self.block_actions.clear();
            }
            Protocol::SetActorLinkPacket(packet) if Some(packet.link.actor_unique_id_b.0) == self.world_init.player_unique_id => {
                use bedrock::protocol::v662::enums::ActorLinkType;
                match packet.link.link_type {
                    ActorLinkType::Riding | ActorLinkType::Passenger => {
                        self.mounted_on = Some(packet.link.actor_unique_id_a.0);
                        self.controlling_mount = matches!(packet.link.link_type, ActorLinkType::Riding);
                        self.vehicle_drive = None;
                        if let Some(route) = &mut self.navigation {
                            route.cancel();
                        }
                        self.drive = None;
                        self.walk_goal_z = None;
                        self.walk_distance_z = None;
                        self.jump_pending = 0;
                        self.motion = None;
                    }
                    ActorLinkType::None if self.mounted_on == Some(packet.link.actor_unique_id_a.0) => {
                        self.mounted_on = None;
                        self.controlling_mount = false;
                        self.vehicle_drive = None;
                        self.motion = None;
                    }
                    _ => {}
                }
            }
            Protocol::RemoveActorPacket(packet) if self.mounted_on == Some(packet.target_actor_id.0) => {
                self.mounted_on = None;
                self.controlling_mount = false;
                self.vehicle_drive = None;
                self.motion = None;
            }
            Protocol::RespawnPacket(respawn)
                if respawn.player_runtime_id.0 == 0
                    || self
                        .world_init
                        .player
                        .is_some_and(|p| p.runtime_id == respawn.player_runtime_id.0) =>
            {
                self.reset_transient_actions();
                self.local_flying = false;
                self.mounted_on = None;
                self.controlling_mount = false;
                if matches!(
                    respawn.state,
                    bedrock::protocol::v662::enums::PlayerRespawnState::ReadyToSpawn
                ) {
                    self.world_init.requested_center = None;
                }
                if let Some(player) = &mut self.world_init.player {
                    player.position = respawn.position;
                    self.actors.clear_effects_for(player.runtime_id);
                }
            }
            Protocol::SetPlayerGameTypePacket(_) | Protocol::SetDefaultGameTypePacket(_) | Protocol::UpdatePlayerGameTypePacket(_) => {
                let previous = self.game_mode_name();
                if let Some(standing) = self.game_modes.observe(&packet, self.world_init.player_unique_id) {
                    self.standing_mode = standing;
                    if previous != self.game_mode_name() {
                        self.clear_mode_actions();
                        if !self.is_creative() && !self.is_spectator() && self.world_init.unanimous_ability(1 << 10) != Some(true) {
                            self.local_flying = false;
                        }
                        if self.is_spectator() {
                            self.mounted_on = None;
                            self.controlling_mount = false;
                        }
                    }
                }
            }
            Protocol::MovePlayerPacket(movement)
                if self
                    .world_init
                    .player
                    .is_some_and(|player| player.runtime_id == movement.player_runtime_id.0) =>
            {
                let mut motion = physics::VerticalMotion::from_eye_position(movement.position);
                motion.on_ground = movement.on_ground;
                self.motion = Some(motion);
                self.client_tick = self.client_tick.max(movement.tick);
                if matches!(movement.position_mode, PlayerPositionMode::Teleport) {
                    self.cancel_navigation();
                    self.placement = None;
                    self.drive = None;
                    self.teleport_ack = self
                        .world_init
                        .player
                        .filter(|_| self.movement_protocol == MovementProtocol::PlayerAuthInput);
                    self.walk_goal_z = None;
                    self.walk_distance_z = None;
                    self.walk_blocked = false;
                    self.jump_pending = 0;
                    self.mining_target = None;
                    self.block_actions.clear();
                }
            }
            Protocol::CorrectPlayerMovePredictionPacket(correction)
                if matches!(correction.prediction_type, PredictionType::Player)
                    && self
                        .last_correction_tick
                        .is_none_or(|last| correction.tick >= last) =>
            {
                self.last_correction_tick = Some(correction.tick);
                if let Some(player) = &mut self.world_init.player {
                    player.position = correction.position;
                }
                let mut motion = physics::VerticalMotion::from_eye_position(correction.position);
                apply_prediction_correction(
                    &mut motion,
                    correction.velocity,
                    correction.on_ground,
                );
                self.motion = Some(motion);
                self.client_tick = self.client_tick.max(correction.tick);
            }
            Protocol::NetworkStackLatencyPacket(latency) => {
                if latency.is_from_server {
                    self.last_server_latency_ts = Some(latency.creation_time);
                }
            }
            Protocol::PacketViolationWarningPacket(warning) => {
                if self.packet_violations.len() >= MAX_PACKET_VIOLATIONS {
                    self.packet_violations.pop_front();
                }
                self.packet_violations.push_back(PacketViolationRecord {
                    violation_type: format!("{:?}", warning.violation_type),
                    violation_severity: format!("{:?}", warning.violation_severity),
                    violating_packet_id: format!("{:?}", warning.violating_packet_id),
                    violation_context: warning.violation_context,
                });
            }
            Protocol::AvailableCommandsPacket(commands) => {
                self.server_commands = parse_available_commands(&commands);
            }
            Protocol::AvailableActorIdentifiersPacket(ids) => {
                self.actor_identifiers = parse_available_actor_identifiers(&ids);
            }
            Protocol::TransferPlayerPacket(transfer) => {
                self.last_transfer = Some(TransferTarget {
                    server_address: transfer.server_address,
                    server_port: transfer.server_port,
                    reload_world: transfer.reload_world,
                });
            }
            Protocol::BiomeDefinitionListPacket(packet) => self.blocks.observe_biome_definitions(&packet),
            Protocol::DimensionDataPacket(packet) => self.blocks.observe_dimensions(&packet),
            Protocol::LevelChunkPacket(packet) if self.world_init.dimension == Some(packet.dimension_id) => {
                let window = self.world_init.effective_chunk_window();
                if let Some(player) = self.world_init.player
                    && subchunk::is_chunk_in_window(
                        packet.chunk_position.x, packet.chunk_position.z,
                        player.position.0, player.position.2,
                        window,
                    )
                {
                    self.blocks.observe_chunk_biomes(&packet);
                    if packet.sub_chunk_count == 0
                        && packet.client_request_sub_chunk_limit.is_some()
                        && self.world_init.requested_center.is_some()
                        && player.position.1.is_finite()
                    {
                        use bedrock::protocol::v662::types::SubChunkPosOffset;
                use bedrock::protocol::v1001::packets::SubChunkRequestPacket;
                        let cy = (player.position.1 / 16.0).floor() as i32;
                        let mut missing = Vec::new();
                        for oy in -1..=1i8 {
                            if !self.blocks.has_sub_chunk(
                                packet.chunk_position.x,
                                cy + i32::from(oy),
                                packet.chunk_position.z,
                            ) {
                                missing.push(SubChunkPosOffset {
                                    offset_x: 0,
                                    offset_y: oy,
                                    offset_z: 0,
                                });
                            }
                        }
                        if !missing.is_empty() {
                            let req = Protocol::SubChunkRequestPacket(Box::new(SubChunkRequestPacket {
                                dimension_type: packet.dimension_id,
                                center_pos: (packet.chunk_position.x, cy, packet.chunk_position.z),
                                sub_chunk_pos_offsets: missing,
                            }));
                            let _ = self.connection.send(&[req]).await;
                        }
                    }
                }
            }
            Protocol::SubChunkPacket(response) if !response.cache_enabled
                && self.world_init.dimension.is_none_or(|dim| dim == response.dimension_type) => {
                let player_pos = self.world_init.player.map(|p| (p.position.0, p.position.2));
                for entry in &response.sub_chunk_data {
                    if !matches!(
                        entry.sub_chunk_request_result,
                        SubChunkRequestResult::Success | SubChunkRequestResult::SuccessAllAir
                    ) {
                        continue;
                    }
                    let offset = &entry.sub_chunk_pos_offset;
                    let x = response
                        .center_pos
                        .x
                        .checked_add(i32::from(offset.offset_x));
                    let y = response
                        .center_pos
                        .y
                        .checked_add(i32::from(offset.offset_y));
                    let z = response
                        .center_pos
                        .z
                        .checked_add(i32::from(offset.offset_z));
                    let (Some(x), Some(y), Some(z)) = (x, y, z) else {
                        bail!("sub-chunk response coordinates overflowed");
                    };
                    if let Some((px, pz)) = player_pos
                        && !subchunk::is_chunk_in_window(
                            x,
                            z,
                            px,
                            pz,
                            self.world_init.effective_chunk_window(),
                        )
                    {
                        continue;
                    }
                    if entry.sub_chunk_request_result == SubChunkRequestResult::SuccessAllAir {
                        self.blocks.insert(
                            response.dimension_type,
                            x,
                            y,
                            z,
                            subchunk::SubChunk::all_air(),
                        )?;
                        continue;
                    }
                    let Some(bytes) = &entry.serialized_sub_chunk else {
                        continue;
                    };
                    // `bytes` is one framed entry. Consume its block layers
                    // and decode any trailing block-entity NBT compounds.
                    let (decoded, trailer) = subchunk::decode_block_prefix(bytes).with_context(|| {
                        format!(
                            "decoding sub-chunk blocks at ({x}, {y}, {z}), {} bytes",
                            bytes.len()
                        )
                    })?;
                    self.blocks
                        .insert(response.dimension_type, x, y, z, decoded)?;
                    if !trailer.is_empty() {
                        self.blocks.insert_block_entities_from_trailer(trailer);
                    }
                }
            }
            _ => {}
        }
        Ok((self.pending.pop_front().expect("packet stays queued until processed"), events))
    }

    // Run before Actors::observe removes the item or entity referenced by the packet.
    fn actor_events(&self, packet: &Protocol) -> Vec<SessionEvent> {
        use bedrock::protocol::v975::enums::ActorEvent;
        use bedrock::protocol::v2225::packets::PlayerListEntry;

        let event = match packet {
            Protocol::PlayerListPacket(packet) => return packet.entries.iter().map(|entry| {
                let (uuid, name, listed) = match entry {
                    PlayerListEntry::Add(entry) => (entry.uuid, Some(entry.player_name.clone()), true),
                    PlayerListEntry::Remove { uuid } => (*uuid, None, false),
                };
                SessionEvent::PlayerRosterChanged { uuid: uuid.to_string(), name, listed }
            }).collect(),
            Protocol::AddPlayerPacket(packet) => SessionEvent::EntitySpawned {
                runtime_id: packet.target_runtime_id.0,
                unique_id: packet.abilities_data.target_player_raw_id,
                kind: "minecraft:player".to_owned(),
            },
            Protocol::AddActorPacket(packet) => SessionEvent::EntitySpawned {
                runtime_id: packet.target_runtime_id.0,
                unique_id: packet.target_actor_id.0,
                kind: packet.actor_type.clone(),
            },
            Protocol::AddPaintingPacket(packet) => SessionEvent::EntitySpawned {
                runtime_id: packet.target_runtime_id.0,
                unique_id: packet.target_actor_id.0,
                kind: "minecraft:painting".to_owned(),
            },
            Protocol::AddItemActorPacket(packet) => SessionEvent::ItemSpawned {
                runtime_id: packet.target_runtime_id.0,
                unique_id: packet.target_actor_id.0,
                feet: packet.position,
                item: RawItemDescriptor::from_v1(&packet.item)
                    .as_ref().map(|raw| self.raw_item_json(raw)),
            },
            Protocol::TakeItemActorPacket(packet) => SessionEvent::ItemPickedUp {
                runtime_id: packet.item_runtime_id.0,
                collector_runtime_id: packet.actor_runtime_id.0,
                item: self.actors.item(packet.item_runtime_id.0)
                    .and_then(|item| item.item.as_ref()).map(|raw| self.raw_item_json(raw)),
            },
            Protocol::RemoveActorPacket(packet) => {
                let unique_id = packet.target_actor_id.0;
                let runtime_id = self.actors.iter()
                    .filter(|actor| actor.unique_id == unique_id)
                    .map(|actor| actor.runtime_id)
                    .chain(self.actors.items()
                        .filter(|item| item.unique_id == unique_id)
                        .map(|item| item.runtime_id))
                    .next();
                SessionEvent::EntityRemoved { runtime_id, unique_id }
            }
            Protocol::ActorEventPacket(packet) if matches!(packet.event_id, ActorEvent::Death) => {
                SessionEvent::EntityDied { runtime_id: packet.target_runtime_id.0 }
            }
            Protocol::ActorEventPacket(packet)
                if matches!(packet.event_id, ActorEvent::Hurt | ActorEvent::HurtWithoutReceivingDamage) =>
            {
                SessionEvent::EntityHurt { runtime_id: packet.target_runtime_id.0 }
            }
            Protocol::AnimatePacket(packet) if matches!(packet.action, AnimatePacketAction::Swing) => {
                SessionEvent::EntityAnimated {
                    runtime_id: packet.target_runtime_id.0,
                    action: if packet.hand == 1 { "swing_offhand" } else { "swing" }.to_owned(),
                }
            }
            _ => return Vec::new(),
        };
        vec![event]
    }

    /// Send a best-effort client disconnect notice when active, yield briefly so
    /// the transport can flush it, and close the underlying connection.
    pub async fn disconnect_and_close(&mut self) {
        use bedrock::protocol::v712::packets::DisconnectPacket;
        use bedrock::protocol::v2259::enums::ConnectionFailReason;
        if self.status() == SessionStatus::Active {
            let packet = Protocol::DisconnectPacket(Box::new(DisconnectPacket {
                reason: ConnectionFailReason::Disconnected,
                message: None,
            }));
            if self.connection.send(&[packet]).await.is_ok() {
                // Allow RakNet/NetherNet enough time to flush and deliver the disconnect packet.
                tokio::time::sleep(Duration::from_millis(250)).await;
            }
        }
        self.close().await;
        tokio::time::sleep(Duration::from_millis(50)).await;
    }

    /// Mark the session locally closed before awaiting transport shutdown.
    ///
    /// Repeated calls are allowed. If cancelled during shutdown, the session
    /// remains terminal; call again to finish closing the transport.
    pub async fn close(&self) {
        self.lifecycle.close();
        self.connection.close().await;
    }
}

/// Block at the leading edge of the player's footprint, at foot level, in the
/// direction the player is facing. Used to detect the solid block ahead that
/// auto-jump climbs onto. Returns `None` only if the position is not finite.
fn block_ahead(
    world: &impl physics::CollisionWorld,
    (x, y, z): (f32, f32, f32),
    yaw: f32,
) -> Option<physics::BlockCollision> {
    if !x.is_finite() || !y.is_finite() || !z.is_finite() || !yaw.is_finite() {
        return None;
    }
    // At yaw zero the player faces +Z; screen-right is -X. Look past the
    // leading edge of the footprint to the block the player would walk into.
    let forward_x = -yaw.to_radians().sin();
    let forward_z = yaw.to_radians().cos();
    let bx = (x + forward_x * 0.6).round() as i32;
    let by = y.floor() as i32;
    let bz = (z + forward_z * 0.6).round() as i32;
    Some(world.block(bx, by, bz))
}

fn has_ground_support(position: (f32, f32, f32), world: &impl physics::CollisionWorld) -> bool {
    let (x, y, z) = position;
    if !x.is_finite() || !y.is_finite() || !z.is_finite() {
        return false;
    }
    let (min_x, max_x) = physics::footprint_bounds(x);
    let (min_z, max_z) = physics::footprint_bounds(z);
    let min_y = (y - 0.6).floor() as i32;
    let max_y = y.floor() as i32;
    for by in min_y..=max_y {
        for bx in min_x..=max_x {
            for bz in min_z..=max_z {
                let mut found = false;
                if physics::cell_intervals(world, [bx, by, bz], x - bx as f32, z - bz as f32, |_, hi| {
                        let top = by as f32 + hi;
                        if top >= y - 0.6 - 0.001 && top <= y + 0.05 {
                            found = true;
                        }
                    })
                    .is_none()
                {
                    return false;
                }
                if found {
                    return true;
                }
            }
        }
    }
    false
}

#[cfg(test)]
fn choose_standing_step(
    current: physics::VerticalMotion,
    proposed: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
) -> Option<(physics::VerticalMotion, bool)> {
    choose_standing_step_with_sneak(current, proposed, world, false, false)
}

#[cfg(test)]
fn choose_standing_step_with_sneak(
    current: physics::VerticalMotion,
    proposed: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
    sneaking: bool,
    jumping: bool,
) -> Option<(physics::VerticalMotion, bool)> {
    let height = if sneaking {
        physics::SNEAKING_HEIGHT
    } else {
        physics::STANDING_HEIGHT
    };
    choose_standing_step_with_height(current, proposed, world, height, sneaking, jumping)
}

fn choose_standing_step_with_height(
    current: physics::VerticalMotion,
    proposed: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
    height: f32,
    sneaking: bool,
    jumping: bool,
) -> Option<(physics::VerticalMotion, bool)> {
    // A block update can fill the player's *current* feet cell after a
    // predicted fall. Resolve only grounded penetration, never a wall at the
    // proposed walk destination. Do not search upward through solid ceilings.
    let (x, y, z) = current.feet;
    if current.on_ground {
        let (bottom, span_height) = world
            .block(x.floor() as i32, y.floor() as i32, z.floor() as i32)
            .span()
            .unwrap_or((0.0, 0.0));
        let surface = y.floor() + span_height;
        if y >= y.floor() + bottom && y < surface {
            let mut lifted = current;
            lifted.feet.1 = surface;
            // standing_step checks the full body at the raised position and the
            // support below, including all cells under the footprint.
            return standing_step_with_height(lifted, world, height).map(|next| (next, false));
        }
    }
    let allow_candidate = |candidate: &physics::VerticalMotion| -> bool {
        if sneaking && current.on_ground && !jumping {
            has_ground_support(candidate.feet, world)
        } else {
            true
        }
    };
    let x_changed = proposed.feet.0 != current.feet.0;
    let z_changed = proposed.feet.2 != current.feet.2;
    let dx = proposed.feet.0 - current.feet.0;
    let dz = proposed.feet.2 - current.feet.2;
    if (x_changed || z_changed)
        && allow_candidate(&proposed)
        && let Some(next) = standing_step_with_height(proposed, world, height)
    {
        return Some((next, true));
    }
    // Grounded step-up (slabs/stairs <= 0.6) at the full proposed destination.
    if (x_changed || z_changed)
        && current.on_ground
        && current.velocity_y <= 0.0
        && let Some(next) = try_grounded_step_up(current, proposed, world, height)
        && allow_candidate(&next)
    {
        return Some((next, true));
    }
    // Official Bedrock-style axis-separated horizontal slide with Y-first when jumping/rising.
    // Moving diagonally against a wall clips the blocked axis cleanly to the wall face and
    // preserves full motion along the free axis, and jumping over a ledge lifts Y before
    // sweeping X/Z so the player never snags on the ledge corner.
    if x_changed || z_changed {
        if let Some(next) = resolve_axis_separated_walk(
            current,
            dx,
            dz,
            world,
            height,
            sneaking,
            jumping,
            &allow_candidate,
        ) {
            return Some((next, true));
        }
    }
    // A wall or unknown destination must not stop normal stationary input
    // when the player's current position is still completely known.
    if let Some(next) = standing_step_with_height(current, world, height) {
        return Some((next, false));
    }
    resolve_shape_overlap(current, world, height, sneaking, jumping)
        .map(|next| (next, false))
}

fn try_grounded_step_up(
    current: physics::VerticalMotion,
    mut proposed: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
    height: f32,
) -> Option<physics::VerticalMotion> {
    if !current.on_ground || current.velocity_y > 0.0 {
        return None;
    }
    const STEP_HEIGHT: f32 = 0.6;
    let (x, y, z) = proposed.feet;
    let mut step_top = y;
    let (min_x, max_x) = physics::footprint_bounds(x);
    let (min_z, max_z) = physics::footprint_bounds(z);
    for bx in min_x..=max_x {
        for bz in min_z..=max_z {
            for by in y.floor() as i32..=(y + STEP_HEIGHT).floor() as i32 {
                physics::cell_intervals(world, [bx, by, bz], x - bx as f32, z - bz as f32, |_, top| {
                    let top = by as f32 + top;
                    if top <= y + STEP_HEIGHT {
                        step_top = step_top.max(top);
                    }
                })?;
            }
        }
    }
    if step_top - y > 0.0001 {
        proposed.feet.1 = step_top;
        if let Some(next) =
            standing_step_with_height(proposed, world, height).filter(|next| next.on_ground)
        {
            return Some(next);
        }
    }
    None
}

fn sweep_single_axis_clear(
    base: physics::VerticalMotion,
    axis_x: bool,
    delta: f32,
    world: &impl physics::CollisionWorld,
    height: f32,
    allow_candidate: &impl Fn(&physics::VerticalMotion) -> bool,
) -> physics::VerticalMotion {
    if delta.abs() <= 1e-6 {
        return base;
    }
    let is_clear = |cand: &physics::VerticalMotion| -> bool {
        // Passable blocks (vines, ladders, webs) have no solid collision box and must not trap
        // the player horizontally, whether grounded or airborne.
        body_clear_with_height(cand.feet, world, height).is_some()
    };
    let mut full = base;
    if axis_x {
        full.feet.0 += delta;
    } else {
        full.feet.2 += delta;
    }
    // Never creep toward a drop-off when sneaking edge-protection rejects the step.
    if !allow_candidate(&full) {
        return base;
    }
    if is_clear(&full) {
        return full;
    }
    // Binary search the farthest clear point along this single axis up to the wall face.
    let mut low = 0.0_f32;
    let mut high = 1.0_f32;
    let mut best = base;
    for _ in 0..12 {
        let mid = (low + high) * 0.5;
        let mut cand = base;
        if axis_x {
            cand.feet.0 += delta * mid;
        } else {
            cand.feet.2 += delta * mid;
        }
        if allow_candidate(&cand) && is_clear(&cand) {
            low = mid;
            best = cand;
        } else {
            high = mid;
        }
    }
    best
}

fn resolve_axis_separated_walk(
    current: physics::VerticalMotion,
    dx: f32,
    dz: f32,
    world: &impl physics::CollisionWorld,
    height: f32,
    _sneaking: bool,
    jumping: bool,
    allow_candidate: &impl Fn(&physics::VerticalMotion) -> bool,
) -> Option<physics::VerticalMotion> {
    let axes = if dx.abs() >= dz.abs() {
        [(true, dx), (false, dz)]
    } else {
        [(false, dz), (true, dx)]
    };

    // 1. When rising / jumping, resolve Y FIRST (official Minecraft order: Y -> X -> Z),
    //    then sweep X and Z independently at the elevated Y so jumping diagonally onto a
    //    block never snags on the ledge below.
    if jumping || current.velocity_y > 0.0 {
        let after_y = standing_step_with_height(current, world, height)?;
        let mut slid = after_y;
        for (axis_x, delta) in axes {
            slid = sweep_single_axis_clear(slid, axis_x, delta, world, height, allow_candidate);
        }
        if (slid.feet.0 - current.feet.0).hypot(slid.feet.2 - current.feet.2) > 0.0001 {
            return Some(slid);
        }
        return None;
    }

    // 2. When grounded or falling, sweep X and Z independently (with grounded step-up if
    //    an axis hits a slab/stair) and then apply vertical physics once at the slid XZ.
    let mut slid = current;
    for (axis_x, delta) in axes {
        if delta.abs() <= 1e-6 {
            continue;
        }
        let next_axis =
            sweep_single_axis_clear(slid, axis_x, delta, world, height, allow_candidate);
        let moved = if axis_x {
            (next_axis.feet.0 - slid.feet.0).abs()
        } else {
            (next_axis.feet.2 - slid.feet.2).abs()
        };
        if moved + 0.0005 < delta.abs() && slid.on_ground && slid.velocity_y <= 0.0 {
            let mut stepped = slid;
            if axis_x {
                stepped.feet.0 += delta;
            } else {
                stepped.feet.2 += delta;
            }
            if let Some(up) = try_grounded_step_up(slid, stepped, world, height)
                && allow_candidate(&up)
            {
                slid = up;
                continue;
            }
        }
        slid = next_axis;
    }

    if (slid.feet.0 - current.feet.0).hypot(slid.feet.2 - current.feet.2) > 0.0001 {
        if let Some(next) = standing_step_with_height(slid, world, height) {
            return Some(next);
        }
        // If descending onto a lower surface cleared an overhang, fall back to Y-first slide.
        if !current.on_ground {
            let after_y = standing_step_with_height(current, world, height)?;
            let mut y_slid = after_y;
            for (axis_x, delta) in axes {
                y_slid =
                    sweep_single_axis_clear(y_slid, axis_x, delta, world, height, allow_candidate);
            }
            if (y_slid.feet.0 - current.feet.0).hypot(y_slid.feet.2 - current.feet.2) > 0.0001 {
                return Some(y_slid);
            }
        }
    }
    None
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum BodyClearance {
    Clear { passable: bool },
    Blocked { has_shape: bool },
    Unknown,
}

fn body_clearance_status(
    position: (f32, f32, f32),
    world: &impl physics::CollisionWorld,
    height: f32,
) -> BodyClearance {
    use physics::BlockCollision;
    let (x, feet_y, z) = position;
    if !x.is_finite() || !feet_y.is_finite() || !z.is_finite() {
        return BodyClearance::Unknown;
    }
    let (x0, x1) = physics::footprint_bounds(x);
    let (z0, z1) = physics::footprint_bounds(z);
    let y0 = (feet_y + 0.0001).floor() as i32;
    let y1 = (feet_y + height - 0.0001).floor() as i32;
    let mut passable = false;
    let mut blocked = false;
    let mut has_shape = false;
    for bx in x0..=x1 {
        for bz in z0..=z1 {
            for by in y0..=y1 {
                let here = world.block(bx, by, bz);
                passable |= here == BlockCollision::Passable;
                let mut overlaps = false;
                let Some(()) = physics::cell_intervals(
                    world,
                    [bx, by, bz],
                    x - bx as f32,
                    z - bz as f32,
                    |lo, hi| {
                        overlaps |= feet_y + 0.0001 < by as f32 + hi
                            && feet_y + height - 0.0001 > by as f32 + lo;
                    },
                ) else {
                    return BodyClearance::Unknown;
                };
                if overlaps {
                    blocked = true;
                    let below_shape = by.checked_sub(1).is_some_and(|below| {
                        matches!(world.block(bx, below, bz), BlockCollision::Shape(_))
                    });
                    has_shape |= matches!(here, BlockCollision::Shape(_)) || below_shape;
                }
            }
        }
    }
    if blocked {
        BodyClearance::Blocked { has_shape }
    } else {
        BodyClearance::Clear { passable }
    }
}

/// Resolve a known `BlockCollision::Shape` overlap (such as a fence, wall, or
/// gate boundary rounding or server correction) without inventing missing terrain.
fn resolve_shape_overlap(
    current: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
    height: f32,
    sneaking: bool,
    jumping: bool,
) -> Option<physics::VerticalMotion> {
    let BodyClearance::Blocked { has_shape: true } =
        body_clearance_status(current.feet, world, height)
    else {
        return None;
    };
    let (px, py, pz) = current.feet;
    let hw = physics::PLAYER_HALF_WIDTH;
    let (bx0, bx1) = physics::footprint_bounds(px);
    let (bz0, bz1) = physics::footprint_bounds(pz);
    let by0 = (py + 0.0001).floor() as i32;
    let by1 = (py + height - 0.0001).floor() as i32;

    if current.on_ground {
        let mut lift_top: Option<f32> = None;
        for bx in bx0..=bx1 {
            for bz in bz0..=bz1 {
                for by in by0.saturating_sub(1)..=by0 {
                    if let physics::BlockCollision::Shape(_) = world.block(bx, by, bz) {
                        let _ = world.block(bx, by, bz).intervals(px - bx as f32, pz - bz as f32, |_, hi| {
                            let top = by as f32 + hi;
                            if top > py && top <= py + 0.55 {
                                lift_top = Some(lift_top.map_or(top, |prev| prev.max(top)));
                            }
                        });
                    }
                }
            }
        }
        if let Some(surface) = lift_top {
            let mut lifted = current;
            lifted.feet.1 = surface;
            if let Some(next) = standing_step_with_height(lifted, world, height) {
                return Some(next);
            }
        }
    }

    const EPS: f32 = 0.0005;
    const MAX_NUDGE: f32 = 0.65;
    let mut x_candidates: Vec<f32> = Vec::new();
    let mut z_candidates: Vec<f32> = Vec::new();
    let mut candidates: Vec<(f32, f32, f32)> = Vec::new();
    for bx in bx0..=bx1 {
        for bz in bz0..=bz1 {
            for by in by0.saturating_sub(1)..=by1 {
                let boxes: Vec<[f32; 6]> = match world.block(bx, by, bz) {
                    physics::BlockCollision::Shape(shape_id) => {
                        let Some(b) = crate::registry::boxes(shape_id) else {
                            continue;
                        };
                        b.to_vec()
                    }
                    physics::BlockCollision::Dynamic(hash) => {
                        let Some(b) = crate::registry::resolve_collision_boxes(hash) else {
                            continue;
                        };
                        b
                    }
                    _ => continue,
                };
                for [x0, y0, z0, x1, y1, z1] in boxes {
                    let wx0 = bx as f32 + x0;
                    let wy0 = by as f32 + y0;
                    let wz0 = bz as f32 + z0;
                    let wx1 = bx as f32 + x1;
                    let wy1 = by as f32 + y1;
                    let wz1 = bz as f32 + z1;
                    if px + hw > wx0
                        && px - hw < wx1
                        && py + height - 0.0001 > wy0
                        && py + 0.0001 < wy1
                        && pz + hw > wz0
                        && pz - hw < wz1
                    {
                        for nx in [wx0 - hw - EPS, wx1 + hw + EPS] {
                            let dist = (nx - px).abs();
                            if dist <= MAX_NUDGE {
                                x_candidates.push(nx);
                                candidates.push((dist, nx, pz));
                            }
                        }
                        for nz in [wz0 - hw - EPS, wz1 + hw + EPS] {
                            let dist = (nz - pz).abs();
                            if dist <= MAX_NUDGE {
                                z_candidates.push(nz);
                                candidates.push((dist, px, nz));
                            }
                        }
                    }
                }
            }
        }
    }
    for &nx in x_candidates.iter().take(4) {
        for &nz in z_candidates.iter().take(4) {
            let dist = (nx - px).hypot(nz - pz);
            if dist <= MAX_NUDGE {
                candidates.push((dist, nx, nz));
            }
        }
    }
    candidates.sort_by(|a, b| a.0.total_cmp(&b.0));
    for (_, nx, nz) in candidates {
        let mut adjusted = current;
        adjusted.feet.0 = nx;
        adjusted.feet.2 = nz;
        adjusted.velocity_xz = (0.0, 0.0);
        if sneaking && current.on_ground && !jumping && !has_ground_support(adjusted.feet, world) {
            continue;
        }
        if let Some(next) = standing_step_with_height(adjusted, world, height) {
            return Some(next);
        }
    }
    None
}

#[cfg(test)]
fn walk_step(
    current: physics::VerticalMotion,
    proposed: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
) -> Option<physics::VerticalMotion> {
    walk_step_with_height(current, proposed, world, physics::STANDING_HEIGHT)
}

#[cfg(test)]
fn walk_step_with_height(
    current: physics::VerticalMotion,
    mut proposed: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
    height: f32,
) -> Option<physics::VerticalMotion> {
    if let Some(next) = standing_step_with_height(proposed, world, height) {
        return Some(next);
    }
    if !current.on_ground || current.velocity_y > 0.0 {
        return None;
    }
    // A partial block can be stepped onto, but a full block still requires a jump.
    const STEP_HEIGHT: f32 = 0.6;
    let (x, y, z) = proposed.feet;
    let mut step_top = y;
    let (min_x, max_x) = physics::footprint_bounds(x);
    let (min_z, max_z) = physics::footprint_bounds(z);
    for bx in min_x..=max_x {
        for bz in min_z..=max_z {
            for by in y.floor() as i32..=(y + STEP_HEIGHT).floor() as i32 {
                physics::cell_intervals(world, [bx, by, bz], x - bx as f32, z - bz as f32, |_, top| {
                        let top = by as f32 + top;
                        if top <= y + STEP_HEIGHT {
                            step_top = step_top.max(top);
                        }
                    })?;
            }
        }
    }
    if step_top - y > 0.0001 {
        proposed.feet.1 = step_top;
        if let Some(next) = standing_step_with_height(proposed, world, height).filter(|next| next.on_ground) {
            return Some(next);
        }
    }

    // Clip a drive step at the last known-clear point instead of rejecting the
    // whole tick. This avoids early `walking_blocked` reports near narrow shapes
    // and block edges when only the endpoint overlaps a collision box.
    let dx = proposed.feet.0 - current.feet.0;
    let dz = proposed.feet.2 - current.feet.2;
    let mut low = 0.0_f32;
    let mut high = 1.0_f32;
    let mut best = None;
    for _ in 0..12 {
        let fraction = (low + high) * 0.5;
        let mut candidate = current;
        candidate.feet.0 += dx * fraction;
        candidate.feet.2 += dz * fraction;
        if let Some(next) = standing_step_with_height(candidate, world, height) {
            low = fraction;
            best = Some(next);
        } else {
            high = fraction;
        }
    }
    best.filter(|next: &physics::VerticalMotion| {
        (next.feet.0 - current.feet.0).hypot(next.feet.2 - current.feet.2) > 0.0001
    })
}

fn body_clear_with_height(
    position: (f32, f32, f32),
    world: &impl physics::CollisionWorld,
    height: f32,
) -> Option<bool> {
    match body_clearance_status(position, world, height) {
        BodyClearance::Clear { passable } => Some(passable),
        BodyClearance::Blocked { .. } | BodyClearance::Unknown => None,
    }
}

fn jump_placement_clear(
    world: &subchunk::BlockWorld,
    [x, y, z]: [i32; 3],
    (feet_x, _, feet_z): (f32, f32, f32),
) -> bool {
    let (Some(floor), Some(top)) = (y.checked_sub(1), y.checked_add(1)) else {
        return false;
    };
    feet_x.floor() as i32 == x && feet_z.floor() as i32 == z
        && world.block(x, floor, z) == physics::BlockCollision::Solid
        && world.block(x, y, z) == physics::BlockCollision::Air
        && world.runtime_ids(x, y, z).is_some_and(|ids| ids.into_iter().all(|id| {
            crate::registry::state(id).is_some_and(|state| state.name == "minecraft:air")
        }))
        && body_clear_with_height((feet_x, top as f32, feet_z), world, physics::STANDING_HEIGHT).is_some()
}

fn jump_placement_ready(
    support_y: i32,
    before: physics::VerticalMotion,
    next: physics::VerticalMotion,
) -> bool {
    let top = support_y as f32 + 2.0;
    !before.on_ground && before.feet.1 >= top && next.feet.1 >= top
}

#[cfg(test)]
fn standing_step(
    current: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
) -> Option<physics::VerticalMotion> {
    standing_step_with_height(current, world, physics::STANDING_HEIGHT)
}

fn standing_step_with_height(
    current: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
    height: f32,
) -> Option<physics::VerticalMotion> {
    let current_passable = body_clear_with_height(current.feet, world, height)?;
    let mut next = current;
    // Sweep each axis in short increments; never tunnel across a wall. A
    // blocked horizontal component must not freeze vertical gravity.
    for (axis_x, velocity) in [
        (true, current.velocity_xz.0),
        (false, current.velocity_xz.1),
    ] {
        if velocity == 0.0 {
            continue;
        }
        let steps = (velocity.abs() / 0.1).ceil() as u32;
        let mut retained = velocity * if current.on_ground { 0.546 } else { 0.91 };
        for _ in 0..steps {
            let mut destination = next.feet;
            let axis = if axis_x {
                &mut destination.0
            } else {
                &mut destination.2
            };
            *axis += velocity / steps as f32;
            match body_clear_with_height(destination, world, height) {
                Some(_) => next.feet = destination,
                None => {
                    retained = 0.0;
                    break;
                }
            }
        }
        if retained.abs() < 0.003 {
            retained = 0.0;
        }
        if axis_x {
            next.velocity_xz.0 = retained;
        } else {
            next.velocity_xz.1 = retained;
        }
    }
    next.step_with_height(world, height).ok()?;
    let next_passable = body_clear_with_height(next.feet, world, height)?;
    if (current_passable || next_passable) && !next.on_ground {
        // Clamp downward fall speed inside climbable vines/ladders without freezing movement.
        next.velocity_y = next.velocity_y.max(-0.15);
        next.velocity_xz.0 = next.velocity_xz.0.clamp(-0.15, 0.15);
        next.velocity_xz.1 = next.velocity_xz.1.clamp(-0.15, 0.15);
    }
    Some(next)
}

// This is an acknowledgement of server coordinates, not a predicted physics
// step. It must not wait for collision data from the destination chunk.
fn teleport_input(player: PlayerSnapshot, tick: u64) -> PlayerAuthInputPacket<Protocol> {
    let state = physics::VerticalMotion::from_eye_position(player.position);
    let mut input = standing_input(player.rotation, state, state, tick, false, false);
    input.player_position = player.position;
    input.input_data.push(PlayerAuthInputData::HandleTeleport);
    input
}

fn distance_squared(a: (f32, f32, f32), b: (f32, f32, f32)) -> f32 {
    (a.0 - b.0).powi(2) + (a.1 - b.1).powi(2) + (a.2 - b.2).powi(2)
}

fn inventory_resync_packet() -> Protocol {
    Protocol::InventoryTransactionPacket(Box::new(InventoryTransactionPacket {
        legacy_request_id: 0,
        legacy_set_item_slots: None,
        actions: Vec::new(),
        data: InventoryTransactionData::InventoryMismatch,
    }))
}

fn placement_transaction_partial(
    [x, y, z]: [i32; 3],
    face: u8,
    [cx, cy, cz]: [f32; 3],
    slot: u8,
    held_item: NetworkItemStackDescriptorV2,
    target_id: u32,
    eye: (f32, f32, f32),
) -> Result<PackedItemUseLegacyInventoryTransaction<Protocol>> {
    ensure!(face < 6, "invalid block face");
    ensure!(
        [cx, cy, cz].iter().all(|value| value.is_finite() && (0.0..=1.0).contains(value)),
        "invalid click position"
    );
    ensure!(
        distance_squared(eye, (x as f32 + cx, y as f32 + cy, z as f32 + cz)) <= 36.0,
        "block is out of reach"
    );
    Ok(ItemUseTransactionWithActions {
        legacy_request_id: 0,
        legacy_set_item_slots: None,
        actions: InventoryTransaction { action: Vec::new() },
        item_use: ItemUseTransactionData {
            action_type: 0, // Place
            trigger_type: 1, // PlayerInput
            block_position: NetworkBlockPosition { x, y, z },
            block_face: face,
            hotbar_slot: i32::from(slot),
            hand: 0,
            held_item,
            player_position: eye,
            click_position: (cx, cy, cz),
            block_runtime_id: target_id,
            client_prediction: 1,
            client_cooldown_state: 0,
        },
    })
}

fn adventure_allows_block(allowed: &[String], block: &str) -> bool {
    allowed.iter().any(|name| name == block
        || block.strip_prefix("minecraft:").is_some_and(|vanilla| name == vanilla))
}

fn creative_destroy_transaction(
    position: [i32; 3],
    face: u8,
    click: [f32; 3],
    slot: u8,
    item: NetworkItemStackDescriptorV2,
    target: u32,
    eye: (f32, f32, f32),
) -> Result<PackedItemUseLegacyInventoryTransaction<Protocol>> {
    let mut transaction = placement_transaction_partial(position, face, click, slot, item, target, eye)?;
    transaction.item_use.action_type = 2;
    Ok(transaction)
}

fn placement_transaction(
    [x, y, z]: [i32; 3],
    face: u8,
    [cx, cy, cz]: [f32; 3],
    slot: u8,
    held_item: NetworkItemStackDescriptorV2,
    target_id: u32,
    eye: (f32, f32, f32),
) -> Result<PackedItemUseLegacyInventoryTransaction<Protocol>> {
    ensure!([cx, cy, cz].iter().all(|value| (0.0..=1.0).contains(value)), "invalid click position");
    let face_coordinate = match face {
        0 => cy, 1 => 1.0 - cy,
        2 => cz, 3 => 1.0 - cz,
        4 => cx, 5 => 1.0 - cx,
        _ => bail!("invalid block face"),
    };
    ensure!(face_coordinate <= 0.001, "click does not match the block face");
    ensure!(distance_squared(eye, (x as f32 + cx, y as f32 + cy, z as f32 + cz)) <= 36.0,
        "block is out of reach");
    Ok(ItemUseTransactionWithActions {
        legacy_request_id: 0,
        legacy_set_item_slots: None,
        actions: InventoryTransaction { action: Vec::new() },
        item_use: ItemUseTransactionData {
            action_type: 0, // Place
            trigger_type: 1, // PlayerInput
            block_position: NetworkBlockPosition { x, y, z },
            block_face: face,
            hotbar_slot: i32::from(slot),
            hand: 0,
            held_item,
            player_position: eye,
            click_position: (cx, cy, cz),
            block_runtime_id: target_id,
            client_prediction: 1, // Expected success; actual terrain still comes from the server.
            client_cooldown_state: 0,
        },
    })
}

fn block_action(
    action_type: PlayerActionType,
    ([x, y, z], face): ([i32; 3], u8),
) -> PlayerBlockActionData<Protocol> {
    PlayerBlockActionData {
        action_type,
        position: BlockPos { x, y, z },
        facing: i32::from(face),
    }
}

fn entity_interaction_reach(action_type: i32) -> Option<f32> {
    match action_type {
        0 => Some(ENTITY_INTERACTION_REACH),
        1 => Some(MELEE_REACH),
        _ => None,
    }
}

fn drive_intent_changed(
    previous: Option<((f32, f32), Instant)>,
    next: (f32, f32),
    now: Instant,
) -> bool {
    let Some((previous_axes, received)) = previous else {
        return true;
    };
    now.saturating_duration_since(received) > DRIVE_INTENT_TIMEOUT
        || (previous_axes.0 - next.0).hypot(previous_axes.1 - next.1)
            > DRIVE_DIRECTION_CHANGE_EPSILON
}

fn drive_displacement_step(x: f32, z: f32, step: f32) -> (f32, f32) {
    let scale = step / x.hypot(z).max(1.0);
    (x * scale, z * scale)
}

#[cfg(test)]
fn drive_displacement(x: f32, z: f32) -> (f32, f32) {
    drive_displacement_step(x, z, DRIVE_STEP)
}

fn apply_sprint_sneak_input(
    input: &mut PlayerAuthInputPacket<Protocol>,
    sprinting: bool,
    prev_sprinting: bool,
    sneaking: bool,
    prev_sneaking: bool,
) {
    if sprinting {
        input.input_data.push(PlayerAuthInputData::Sprinting);
        input.input_data.push(PlayerAuthInputData::SprintDown);
    }
    if sprinting && !prev_sprinting {
        input.input_data.push(PlayerAuthInputData::StartSprinting);
    }
    if !sprinting && prev_sprinting {
        input.input_data.push(PlayerAuthInputData::StopSprinting);
    }
    if sneaking {
        input.input_data.push(PlayerAuthInputData::Sneaking);
        input.input_data.push(PlayerAuthInputData::SneakDown);
        input.input_data.push(PlayerAuthInputData::SneakCurrentRaw);
    }
    if sneaking && !prev_sneaking {
        input.input_data.push(PlayerAuthInputData::StartSneaking);
        input.input_data.push(PlayerAuthInputData::SneakPressedRaw);
    }
    if !sneaking && prev_sneaking {
        input.input_data.push(PlayerAuthInputData::StopSneaking);
        input.input_data.push(PlayerAuthInputData::SneakReleasedRaw);
    }
}

fn mine_aim_target(eye: (f32, f32, f32), [x, y, z]: [i32; 3]) -> Option<[f32; 3]> {
    let target = [x as f32 + 0.5, y as f32 + 0.5, z as f32 + 0.5];
    (distance_squared(eye, (target[0], target[1], target[2])) > 1e-6).then_some(target)
}

/// Maximum distance (from the eye to the hit point) for mining a block.
pub const MINING_REACH: f32 = 3.0;

/// Visibility of a block relative to the local player's eye.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct BlockVisibility {
    /// Closest distance from the eye to the block's shape.
    pub distance: Option<f32>,
    /// Unobstructed line of sight to some part of the block.
    pub visible: bool,
    /// Visible and the visible point is within [`MINING_REACH`].
    pub mineable: bool,
    /// Face hit by the line of sight.
    pub face: Option<u8>,
    /// Distance along the line of sight to the visible point.
    pub hit_distance: Option<f32>,
}

/// Closest distance from `eye` to any of the block's boxes.
fn block_aabb_distance(eye: (f32, f32, f32), [x, y, z]: [i32; 3], boxes: &[[f32; 6]]) -> f32 {
    boxes
        .iter()
        .map(|b| {
            let axis = |p: f32, lo: f32, hi: f32| (lo - p).max(0.0).max(p - hi);
            let dx = axis(eye.0, x as f32 + b[0], x as f32 + b[3]);
            let dy = axis(eye.1, y as f32 + b[1], y as f32 + b[4]);
            let dz = axis(eye.2, z as f32 + b[2], z as f32 + b[5]);
            (dx * dx + dy * dy + dz * dz).sqrt()
        })
        .fold(f32::INFINITY, f32::min)
}

/// Find an unobstructed point on the block at `position` seen from `eye` within
/// `max_dist`. Sample points on the faces turned toward the eye (the preferred face
/// first) and return the first whose ray hits this block before anything else.
fn visible_block_target(
    blocks: &subchunk::BlockWorld,
    eye: (f32, f32, f32),
    position: [i32; 3],
    preferred_face: Option<u8>,
    max_dist: f32,
) -> Option<(BlockRayHit, [f32; 3])> {
    let [x, y, z] = position;
    let boxes = target_boxes_for_cell(blocks, x, y, z)?;
    if block_aabb_distance(eye, position, &boxes) > max_dist {
        return None;
    }
    const FRACTIONS: [f32; 3] = [0.5, 0.12, 0.88];
    let mut candidates: Vec<(bool, f32, [f32; 3])> = Vec::new();
    for b in &boxes {
        let min = [x as f32 + b[0], y as f32 + b[1], z as f32 + b[2]];
        let max = [x as f32 + b[3], y as f32 + b[4], z as f32 + b[5]];
        let e = [eye.0, eye.1, eye.2];
        for face in 0u8..6 {
            let axis = match face { 0 | 1 => 1, 2 | 3 => 2, _ => 0 };
            let positive = matches!(face, 1 | 3 | 5);
            let plane = if positive { max[axis] } else { min[axis] };
            // Only faces turned toward the eye can be seen.
            if (positive && e[axis] <= plane) || (!positive && e[axis] >= plane) {
                continue;
            }
            // A face flush with the cell boundary is hidden by a full-cube neighbor.
            let boundary = if positive { (b[axis + 3] - 1.0).abs() < 1e-4 } else { b[axis].abs() < 1e-4 };
            if boundary {
                let mut n = position;
                n[axis] += if positive { 1 } else { -1 };
                if target_boxes_for_cell(blocks, n[0], n[1], n[2])
                    .is_some_and(|nb| nb.iter().any(|c| c[..3] == [0.0; 3] && c[3..] == [1.0; 3]))
                {
                    continue;
                }
            }
            let (u, v) = match axis { 0 => (1, 2), 1 => (0, 2), _ => (0, 1) };
            // Also include the closest clamped interior point on this face so blocks right at
            // the edge of MINING_REACH are not missed by the coarse 3x3 sample grid.
            let eps_u = ((max[u] - min[u]) * 0.02).min(0.02);
            let eps_v = ((max[v] - min[v]) * 0.02).min(0.02);
            let mut closest = [0.0; 3];
            closest[axis] = plane;
            closest[u] = e[u].clamp(min[u] + eps_u, max[u] - eps_u);
            closest[v] = e[v].clamp(min[v] + eps_v, max[v] - eps_v);
            let d_closest = distance_squared(eye, (closest[0], closest[1], closest[2])).sqrt();
            candidates.push((false, d_closest, closest));
            for (i, fu) in FRACTIONS.iter().enumerate() {
                for (j, fv) in FRACTIONS.iter().enumerate() {
                    let mut p = [0.0; 3];
                    p[axis] = plane;
                    p[u] = min[u] + (max[u] - min[u]) * fu;
                    p[v] = min[v] + (max[v] - min[v]) * fv;
                    let center = i == 0 && j == 0;
                    let preferred = preferred_face == Some(face) && center;
                    let d = distance_squared(eye, (p[0], p[1], p[2])).sqrt();
                    // Prefer the requested face center, then face centers, then by distance.
                    let rank = if preferred { -2.0 } else if center { d - 1.0 } else { d };
                    candidates.push((preferred, rank, p));
                }
            }
        }
    }
    candidates.sort_by(|a, b| a.1.total_cmp(&b.1));
    candidates.into_iter().find_map(|(_, _, p)| {
        let (dx, dy, dz) = (p[0] - eye.0, p[1] - eye.1, p[2] - eye.2);
        let len = (dx * dx + dy * dy + dz * dz).sqrt();
        if len < 1e-4 {
            return None;
        }
        let dir = (dx / len, dy / len, dz / len);
        let hit = raycast_blocks(blocks, eye, dir, max_dist)?;
        (hit.position == position && hit.distance <= max_dist).then_some((hit, p))
    })
}

/// Whether an in-progress mining target is no longer visible within reach.
/// A block that already disappeared is not considered lost (the server broke it).
fn mining_target_lost(blocks: &subchunk::BlockWorld, eye: (f32, f32, f32), (pos, face): ([i32; 3], u8)) -> bool {
    target_boxes_for_cell(blocks, pos[0], pos[1], pos[2]).is_some()
        && visible_block_target(blocks, eye, pos, Some(face), MINING_REACH).is_none()
}

fn compute_look_angles(eye: (f32, f32, f32), target: (f32, f32, f32)) -> (f32, f32) {
    let dx = target.0 - eye.0;
    let dy = target.1 - eye.1;
    let dz = target.2 - eye.2;
    if dx == 0.0 && dy == 0.0 && dz == 0.0 {
        return (0.0, 0.0);
    }
    let horiz = dx.hypot(dz);
    let yaw = (-dx).atan2(dz).to_degrees().rem_euclid(360.0);
    let pitch = (-dy).atan2(horiz).to_degrees().clamp(-90.0, 90.0);
    (pitch, yaw)
}

fn look_vector(pitch_deg: f32, yaw_deg: f32) -> (f32, f32, f32) {
    let yaw = yaw_deg.to_radians();
    let pitch = pitch_deg.to_radians();
    (
        -yaw.sin() * pitch.cos(),
        -pitch.sin(),
        yaw.cos() * pitch.cos(),
    )
}

struct BlockRayHit {
    position: [i32; 3],
    face: u8,
    click: [f32; 3],
    distance: f32,
}

impl BlockRayHit {
    fn into_hit(self, blocks: &subchunk::BlockWorld) -> RaycastHit {
        let ids = blocks.runtime_ids(self.position[0], self.position[1], self.position[2]);
        let runtime_id = ids.as_ref().and_then(|list| {
            list.iter().copied().find(|&id| {
                crate::registry::resolve_block(id).is_none_or(|s| s.name != "minecraft:air")
            }).or_else(|| list.first().copied())
        });
        let resolved = runtime_id.and_then(crate::registry::resolve_block);
        let name = resolved.as_ref().map(|s| s.name.clone());
        let boxes = resolved.map(|s| {
            if let Some(ob) = s.outline_box {
                vec![ob]
            } else {
                s.collision_boxes
            }
        });
        RaycastHit::Block {
            position: self.position,
            face: self.face,
            click: self.click,
            distance: self.distance,
            runtime_id,
            name,
            boxes,
        }
    }
}

fn target_boxes_for_cell(blocks: &subchunk::BlockWorld, x: i32, y: i32, z: i32) -> Option<Vec<[f32; 6]>> {
    let ids = blocks.runtime_ids(x, y, z)?;
    for &id in &ids {
        if let Some(state) = crate::registry::resolve_block(id) {
            if matches!(
                state.name.as_str(),
                "minecraft:air"
                    | "minecraft:cave_air"
                    | "minecraft:void_air"
                    | "minecraft:water"
                    | "minecraft:flowing_water"
                    | "minecraft:lava"
                    | "minecraft:flowing_lava"
                    | "minecraft:bubble_column"
            ) {
                continue;
            }
            // Prefer official Bedrock outline/selection box, then collision boxes, then visual box.
            if let Some(ob) = state.outline_box {
                return Some(vec![ob]);
            }
            if !state.collision_boxes.is_empty() {
                return Some(state.collision_boxes);
            }
            if let Some(vb) = state.visual_box {
                return Some(vec![vb]);
            }
            return Some(vec![[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]]);
        }
    }
    match blocks.collision_for_ids(&ids) {
        physics::BlockCollision::Air | physics::BlockCollision::Fluid | physics::BlockCollision::Unknown => None,
        physics::BlockCollision::BottomSlab => Some(vec![[0.0, 0.0, 0.0, 1.0, 0.5, 1.0]]),
        physics::BlockCollision::TopSlab => Some(vec![[0.0, 0.5, 0.0, 1.0, 1.0, 1.0]]),
        physics::BlockCollision::DirtPath => Some(vec![[0.0, 0.0, 0.0, 1.0, 0.9375, 1.0]]),
        physics::BlockCollision::Shape(shape) => crate::registry::boxes(shape).map(|b| b.to_vec()),
        physics::BlockCollision::Dynamic(hash) => crate::registry::resolve_collision_boxes(hash),
        physics::BlockCollision::Solid | physics::BlockCollision::Passable => {
            Some(vec![[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]])
        }
    }
}

fn ray_aabb_hit(
    origin: (f32, f32, f32),
    dir: (f32, f32, f32),
    min: [f32; 3],
    max: [f32; 3],
) -> Option<(f32, u8)> {
    let orig = [origin.0, origin.1, origin.2];
    let d = [dir.0, dir.1, dir.2];
    let mut tmin = 0.0_f32;
    let mut tmax = f32::INFINITY;
    let mut hit_face = 1_u8;
    for i in 0..3 {
        if d[i].abs() < 1e-7 {
            if orig[i] < min[i] || orig[i] > max[i] {
                return None;
            }
        } else {
            let inv = 1.0 / d[i];
            let mut t1 = (min[i] - orig[i]) * inv;
            let mut t2 = (max[i] - orig[i]) * inv;
            let mut face = match i {
                0 => if inv > 0.0 { 4 } else { 5 },
                1 => if inv > 0.0 { 0 } else { 1 },
                _ => if inv > 0.0 { 2 } else { 3 },
            };
            if t1 > t2 {
                std::mem::swap(&mut t1, &mut t2);
                face = match i {
                    0 => if inv > 0.0 { 5 } else { 4 },
                    1 => if inv > 0.0 { 1 } else { 0 },
                    _ => if inv > 0.0 { 3 } else { 2 },
                };
            }
            if t1 > tmin {
                tmin = t1;
                hit_face = face;
            }
            tmax = tmax.min(t2);
            if tmin > tmax {
                return None;
            }
        }
    }
    Some((tmin, hit_face))
}

fn raycast_blocks(
    blocks: &subchunk::BlockWorld,
    origin: (f32, f32, f32),
    dir: (f32, f32, f32),
    max_dist: f32,
) -> Option<BlockRayHit> {
    let (ox, oy, oz) = origin;
    let (dx, dy, dz) = dir;
    let mut x = ox.floor() as i32;
    let mut y = oy.floor() as i32;
    let mut z = oz.floor() as i32;

    let step_x = if dx > 0.0 { 1 } else if dx < 0.0 { -1 } else { 0 };
    let step_y = if dy > 0.0 { 1 } else if dy < 0.0 { -1 } else { 0 };
    let step_z = if dz > 0.0 { 1 } else if dz < 0.0 { -1 } else { 0 };

    let t_delta_x = if step_x == 0 { f32::INFINITY } else { (1.0 / dx).abs() };
    let t_delta_y = if step_y == 0 { f32::INFINITY } else { (1.0 / dy).abs() };
    let t_delta_z = if step_z == 0 { f32::INFINITY } else { (1.0 / dz).abs() };

    let mut t_max_x = if step_x == 0 {
        f32::INFINITY
    } else {
        (if step_x > 0 { x as f32 + 1.0 - ox } else { ox - x as f32 }) / dx.abs()
    };
    let mut t_max_y = if step_y == 0 {
        f32::INFINITY
    } else {
        (if step_y > 0 { y as f32 + 1.0 - oy } else { oy - y as f32 }) / dy.abs()
    };
    let mut t_max_z = if step_z == 0 {
        f32::INFINITY
    } else {
        (if step_z > 0 { z as f32 + 1.0 - oz } else { oz - z as f32 }) / dz.abs()
    };

    let mut cell_dist = 0.0_f32;
    for _ in 0..64 {
        if let Some(boxes) = target_boxes_for_cell(blocks, x, y, z) {
            let mut best: Option<(f32, u8)> = None;
            for b in boxes {
                let min = [x as f32 + b[0], y as f32 + b[1], z as f32 + b[2]];
                let max = [x as f32 + b[3], y as f32 + b[4], z as f32 + b[5]];
                if let Some((d, f)) = ray_aabb_hit(origin, dir, min, max)
                    && d <= max_dist
                    && best.is_none_or(|(prev_d, _)| d < prev_d)
                {
                    best = Some((d, f));
                }
            }
            if let Some((dist, face)) = best {
                let hx = (ox + dx * dist - x as f32).clamp(0.0, 1.0);
                let hy = (oy + dy * dist - y as f32).clamp(0.0, 1.0);
                let hz = (oz + dz * dist - z as f32).clamp(0.0, 1.0);
                return Some(BlockRayHit {
                    position: [x, y, z],
                    face,
                    click: [hx, hy, hz],
                    distance: dist,
                });
            }
        }
        if t_max_x < t_max_y {
            if t_max_x < t_max_z {
                cell_dist = t_max_x;
                if cell_dist > max_dist { return None; }
                x += step_x;
                t_max_x += t_delta_x;
            } else {
                cell_dist = t_max_z;
                if cell_dist > max_dist { return None; }
                z += step_z;
                t_max_z += t_delta_z;
            }
        } else if t_max_y < t_max_z {
            cell_dist = t_max_y;
            if cell_dist > max_dist { return None; }
            y += step_y;
            t_max_y += t_delta_y;
        } else {
            cell_dist = t_max_z;
            if cell_dist > max_dist { return None; }
            z += step_z;
            t_max_z += t_delta_z;
        }
    }
    let _ = cell_dist;
    None
}

fn ray_aabb_distance(
    origin: (f32, f32, f32),
    dir: (f32, f32, f32),
    min: [f32; 3],
    max: [f32; 3],
) -> Option<f32> {
    let orig = [origin.0, origin.1, origin.2];
    let d = [dir.0, dir.1, dir.2];
    let mut tmin = 0.0_f32;
    let mut tmax = f32::INFINITY;
    for i in 0..3 {
        if d[i].abs() < 1e-7 {
            if orig[i] < min[i] || orig[i] > max[i] {
                return None;
            }
        } else {
            let inv = 1.0 / d[i];
            let mut t1 = (min[i] - orig[i]) * inv;
            let mut t2 = (max[i] - orig[i]) * inv;
            if t1 > t2 {
                std::mem::swap(&mut t1, &mut t2);
            }
            tmin = tmin.max(t1);
            tmax = tmax.min(t2);
            if tmin > tmax {
                return None;
            }
        }
    }
    Some(tmin)
}

fn raycast_actors<'a>(
    actors: impl Iterator<Item = &'a RemoteActor>,
    origin: (f32, f32, f32),
    dir: (f32, f32, f32),
    max_dist: f32,
) -> Option<(u64, String, [f32; 3], f32)> {
    let mut best: Option<(u64, String, [f32; 3], f32)> = None;
    for actor in actors {
        let (half_w, height) = actor.dimensions();
        let min = [actor.feet.0 - half_w, actor.feet.1, actor.feet.2 - half_w];
        let max = [actor.feet.0 + half_w, actor.feet.1 + height, actor.feet.2 + half_w];
        if let Some(dist) = ray_aabb_distance(origin, dir, min, max)
            && dist <= max_dist
            && best.as_ref().is_none_or(|prev| dist < prev.3)
        {
            best = Some((
                actor.runtime_id,
                actor.kind.clone(),
                [actor.feet.0, actor.feet.1, actor.feet.2],
                dist,
            ));
        }
    }
    best
}

fn world_to_move_input(yaw: f32, x: f32, z: f32) -> (f32, f32) {
    let (sin, cos) = yaw.to_radians().sin_cos();
    // Bedrock's packet X is positive to the player's left, negative to the right.
    // At yaw zero, forward is world +Z and left is world +X.
    (cos * x + sin * z, -sin * x + cos * z)
}

fn drive_input(input: &mut PlayerAuthInputPacket<Protocol>, x: f32, z: f32, blocked: bool) {
    let norm = x.hypot(z).max(1.0);
    let (left, forward) = world_to_move_input(input.player_rotation.1, x / norm, z / norm);
    input.move_vector = (left, forward);
    input.analog_move_vector = (left, forward);
    input.raw_move_vector = (left, forward);
    input.input_data.retain(|flag| !matches!(
        flag,
        PlayerAuthInputData::Up | PlayerAuthInputData::Down
            | PlayerAuthInputData::Left | PlayerAuthInputData::Right
    ));
    if forward > 0.2 { input.input_data.push(PlayerAuthInputData::Up); }
    if forward < -0.2 { input.input_data.push(PlayerAuthInputData::Down); }
    if left > 0.2 { input.input_data.push(PlayerAuthInputData::Left); }
    if left < -0.2 { input.input_data.push(PlayerAuthInputData::Right); }
    if blocked { input.input_data.push(PlayerAuthInputData::HorizontalCollision); }
}

fn standing_input(
    rotation: (f32, f32),
    before: physics::VerticalMotion,
    after: physics::VerticalMotion,
    tick: u64,
    moving: bool,
    jumping: bool,
) -> PlayerAuthInputPacket<Protocol> {
    standing_input_with_eye_height(
        rotation,
        before,
        after,
        tick,
        moving,
        jumping,
        physics::STANDING_EYE_HEIGHT,
    )
}

fn standing_input_with_eye_height(
    rotation: (f32, f32),
    before: physics::VerticalMotion,
    after: physics::VerticalMotion,
    tick: u64,
    moving: bool,
    jumping: bool,
    eye_height: f32,
) -> PlayerAuthInputPacket<Protocol> {
    let dz = after.feet.2 - before.feet.2;
    let yaw = rotation.1.to_radians();
    let pitch = rotation.0.to_radians();
    let dx = after.feet.0 - before.feet.0;
    let length = dx.hypot(dz);
    let (left, forward) = if moving && length > 0.0 {
        world_to_move_input(rotation.1, dx / length, dz / length)
    } else {
        (0.0, 0.0)
    };
    let mut input_data = Vec::new();
    if after.on_ground {
        input_data.push(PlayerAuthInputData::VerticalCollision);
    }
    if jumping {
        input_data.push(PlayerAuthInputData::JumpDown);
        input_data.push(PlayerAuthInputData::Jumping);
        input_data.push(PlayerAuthInputData::StartJumping);
    }
    if forward > 0.2 {
        input_data.push(PlayerAuthInputData::Up);
    }
    if forward < -0.2 {
        input_data.push(PlayerAuthInputData::Down);
    }
    if left > 0.2 {
        input_data.push(PlayerAuthInputData::Left);
    }
    if left < -0.2 {
        input_data.push(PlayerAuthInputData::Right);
    }
    PlayerAuthInputPacket {
        player_rotation: rotation,
        player_position: after.eye_position_with_offset(eye_height),
        move_vector: (left, forward),
        player_head_rotation: rotation.1,
        input_data,
        input_mode: InputMode::Mouse,
        play_mode: ClientPlayMode::Normal,
        new_interaction_model: NewInteractionModel::Crosshair,
        interact_rotation: rotation,
        client_tick: tick,
        pos_delta: (
            after.feet.0 - before.feet.0,
            after.feet.1 - before.feet.1,
            dz,
        ),
        item_use_transaction: None,
        item_stack_request: None,
        player_block_actions: None,
        vehicle_rotation: None,
        client_predicted_vehicle: None,
        analog_move_vector: (left, forward),
        camera_orientation: (
            -yaw.sin() * pitch.cos(),
            -pitch.sin(),
            yaw.cos() * pitch.cos(),
        ),
        raw_move_vector: (left, forward),
    }
}

fn network_stack_latency_reply(packet: &Protocol) -> Option<Protocol> {
    let Protocol::NetworkStackLatencyPacket(latency) = packet else {
        return None;
    };
    if !latency.is_from_server {
        return None;
    }
    Some(Protocol::NetworkStackLatencyPacket(Box::new(
        NetworkStackLatencyPacket {
            creation_time: latency.creation_time,
            is_from_server: false,
        },
    )))
}

fn apply_prediction_correction(
    motion: &mut physics::VerticalMotion,
    velocity: (f32, f32, f32),
    on_ground: bool,
) {
    motion.on_ground = on_ground;
    let (vx, vy, vz) = velocity;
    if [vx, vy, vz].iter().all(|v| v.is_finite() && v.abs() <= 4.0) {
        motion.velocity_xz = (vx, vz);
        motion.velocity_y = vy;
    }
}

fn parse_available_commands(packet: &AvailableCommandsPacket) -> Vec<ServerCommandInfo> {
    packet
        .commands
        .iter()
        .map(|entry| {
            let aliases = usize::try_from(entry.alias_enum)
                .ok()
                .and_then(|idx| packet.enum_data.get(idx))
                .map(|enum_entry| {
                    enum_entry
                        .values
                        .iter()
                        .filter_map(|&val_idx| packet.enum_values.get(val_idx as usize).cloned())
                        .collect()
                })
                .unwrap_or_default();
            let overloads = entry
                .overloads
                .iter()
                .map(|overload| {
                    overload
                        .parameter_data
                        .iter()
                        .map(|param| {
                            if param.is_optional {
                                format!("[{}]", param.name)
                            } else {
                                format!("<{}>", param.name)
                            }
                        })
                        .collect()
                })
                .collect();
            ServerCommandInfo {
                name: entry.name.clone(),
                description: entry.description.clone(),
                flags: entry.flags,
                permission_level: String::from(entry.permission_level.clone()),
                aliases,
                overloads,
            }
        })
        .collect()
}

fn parse_available_actor_identifiers(
    packet: &AvailableActorIdentifiersPacket,
) -> Vec<ActorIdentifierInfo> {
    let Some(nbtx::Value::List(nbtx::ValueList::Compound(list))) =
        packet.actor_info_list.get("idlist")
    else {
        return Vec::new();
    };
    let mut out = Vec::with_capacity(list.len());
    for map in list {
        let Some(nbtx::Value::String(id)) = map.get(b"id".as_slice()) else {
            continue;
        };
        let runtime_id = match map.get(b"rid".as_slice()) {
            Some(nbtx::Value::Int(v)) => Some(*v),
            Some(nbtx::Value::Short(v)) => Some(i32::from(*v)),
            Some(nbtx::Value::Byte(v)) => Some(i32::from(*v)),
            _ => None,
        };
        let base_id = match map.get(b"bid".as_slice()) {
            Some(nbtx::Value::String(s)) if !s.is_empty() => {
                Some(String::from_utf8_lossy(s.as_slice()).into_owned())
            }
            _ => None,
        };
        let has_spawn_egg =
            matches!(map.get(b"hasspawnegg".as_slice()), Some(nbtx::Value::Byte(v)) if *v != 0);
        let summonable =
            matches!(map.get(b"summonable".as_slice()), Some(nbtx::Value::Byte(v)) if *v != 0);
        out.push(ActorIdentifierInfo {
            id: String::from_utf8_lossy(id.as_slice()).into_owned(),
            runtime_id,
            base_id,
            has_spawn_egg,
            summonable,
        });
    }
    out
}

fn json_to_nbt_value(value: &Value) -> Result<nbtx::Value> {
    Ok(match value {
        Value::Null => nbtx::Value::Byte(0),
        Value::Bool(b) => nbtx::Value::Byte(i8::from(*b)),
        Value::Number(n) => {
            if let Some(i) = n.as_i64() {
                if let Ok(i32_val) = i32::try_from(i) {
                    nbtx::Value::Int(i32_val)
                } else {
                    nbtx::Value::Long(i)
                }
            } else if let Some(u) = n.as_u64() {
                if let Ok(i32_val) = i32::try_from(u) {
                    nbtx::Value::Int(i32_val)
                } else {
                    nbtx::Value::Long(u as i64)
                }
            } else if let Some(f) = n.as_f64() {
                nbtx::Value::Double(f)
            } else {
                bail!("unsupported numeric value in NBT payload");
            }
        }
        Value::String(s) => nbtx::Value::String(s.as_str().into()),
        Value::Array(items) => {
            let mut list = Vec::with_capacity(items.len());
            for item in items {
                list.push(json_to_nbt_value(item)?);
            }
            let typed = nbtx::ValueList::try_from(list)
                .map_err(|_| anyhow::anyhow!("NBT list elements must have uniform tag types"))?;
            nbtx::Value::List(typed)
        }
        Value::Object(map) => {
            let mut compound = nbtx::Compound::with_capacity(map.len());
            for (k, v) in map {
                compound.insert(k.as_str().into(), json_to_nbt_value(v)?);
            }
            nbtx::Value::Compound(compound)
        }
    })
}

fn json_to_nbt_map(value: &Value) -> Result<std::collections::HashMap<String, nbtx::Value>> {
    let Value::Object(map) = value else {
        bail!("BlockActorData NBT payload must be a JSON object");
    };
    let mut out = std::collections::HashMap::with_capacity(map.len());
    for (k, v) in map {
        out.insert(k.clone(), json_to_nbt_value(v)?);
    }
    Ok(out)
}

fn decode_start_game_tolerant(
    frame: &[u8],
) -> Result<bedrock::protocol::v2259::packets::StartGamePacket<Protocol>> {
    use bedrock::protocol::codec::{PacketHeader, ProtoCodec, ProtoCodecLE, ProtoCodecVAR};
    use bedrock::protocol::{ProtoVersionEnums, ProtoVersionTypes};
    use std::io::Cursor;

    let mut cur = Cursor::new(frame);
    let _header = PacketHeader::deserialize(&mut cur).context("StartGame.header")?;
    let target_actor_id =
        <<Protocol as ProtoVersionTypes>::ActorUniqueID as ProtoCodec>::deserialize(&mut cur)
            .context("StartGame.target_actor_id")?;
    let target_runtime_id =
        <<Protocol as ProtoVersionTypes>::ActorRuntimeID as ProtoCodec>::deserialize(&mut cur)
            .context("StartGame.target_runtime_id")?;
    let actor_game_type =
        <<Protocol as ProtoVersionEnums>::GameType as ProtoCodec>::deserialize(&mut cur)
            .context("StartGame.actor_game_type")?;
    let position = <(f32, f32, f32) as ProtoCodecLE>::deserialize(&mut cur)
        .context("StartGame.position")?;
    let rotation =
        <(f32, f32) as ProtoCodecLE>::deserialize(&mut cur).context("StartGame.rotation")?;
    let settings =
        <<Protocol as ProtoVersionTypes>::LevelSettings as ProtoCodec>::deserialize(&mut cur)
            .with_context(|| {
                let pos = cur.position() as usize;
                let tail: Vec<u8> = frame[pos.min(frame.len())..].iter().take(24).copied().collect();
                format!("StartGame.settings at offset {pos}/{} (next={tail:02x?})", frame.len())
            })?;
    let level_id = <String as ProtoCodec>::deserialize(&mut cur).context("StartGame.level_id")?;
    let level_name =
        <String as ProtoCodec>::deserialize(&mut cur).context("StartGame.level_name")?;
    let template_content_identity = <String as ProtoCodec>::deserialize(&mut cur)
        .context("StartGame.template_content_identity")?;
    let is_trial = <bool as ProtoCodec>::deserialize(&mut cur).context("StartGame.is_trial")?;
    let movement_settings =
        <<Protocol as ProtoVersionTypes>::SyncedPlayerMovementSettings as ProtoCodec>::deserialize(
            &mut cur,
        )
        .context("StartGame.movement_settings")?;
    let current_level_time = <u64 as ProtoCodecLE>::deserialize(&mut cur)
        .context("StartGame.current_level_time")?;
    let enchantment_seed =
        <i32 as ProtoCodecVAR>::deserialize(&mut cur).context("StartGame.enchantment_seed")?;
    let block_properties =
        <Vec<bedrock::protocol::v2168::packets::BlockProperty> as ProtoCodec>::deserialize(
            &mut cur,
        )
        .context("StartGame.block_properties")?;
    let multiplayer_correlation_id = <String as ProtoCodec>::deserialize(&mut cur)
        .context("StartGame.multiplayer_correlation_id")?;
    let enable_item_stack_net_manager = <bool as ProtoCodec>::deserialize(&mut cur)
        .context("StartGame.enable_item_stack_net_manager")?;
    let server_version =
        <String as ProtoCodec>::deserialize(&mut cur).context("StartGame.server_version")?;
    let player_property_data: std::collections::HashMap<String, nbtx::Value> =
        nbtx::from_varint_bytes(&mut cur).context("StartGame.player_property_data")?;
    let server_block_type_registry_checksum = <u64 as ProtoCodecLE>::deserialize(&mut cur)
        .context("StartGame.server_block_type_registry_checksum")?;
    let world_template_id =
        <uuid::Uuid as ProtoCodec>::deserialize(&mut cur).context("StartGame.world_template_id")?;
    let server_enabled_client_side_generation = <bool as ProtoCodec>::deserialize(&mut cur)
        .context("StartGame.server_enabled_client_side_generation")?;
    let block_network_ids_are_hashes = <bool as ProtoCodec>::deserialize(&mut cur)
        .context("StartGame.block_network_ids_are_hashes")?;
    let network_permissions =
        <<Protocol as ProtoVersionTypes>::NetworkPermissions as ProtoCodec>::deserialize(&mut cur)
            .context("StartGame.network_permissions")?;

    // Parse Bedrock 1.26.70 (V2259) trailing fields accurately:
    // In real Bedrock 1.26.70 wire format, `ManagedChatJoinInfo.enabled` is a 1-byte `bool`
    // (whereas bedrock-rs's generated struct expects `Option<bool>` = 2 bytes).
    let mut server_join_information = None;
    let mut server_id = String::new();
    let mut scenario_id = String::new();
    let mut world_id = String::new();
    let mut owner_id = String::new();
    let saved_pos = cur.position();
    if let Ok((join_info, sid, scid, wid, oid)) = decode_start_game_v2259_tail(&mut cur) {
        server_join_information = join_info;
        server_id = sid;
        scenario_id = scid;
        world_id = wid;
        owner_id = oid;
    } else {
        cur.set_position(saved_pos);
        let tail_pos = cur.position() as usize;
        let remaining = frame.len().saturating_sub(tail_pos);
        if remaining > 0 {
            let tail: Vec<u8> = frame[tail_pos..].iter().take(32).copied().collect();
            eprintln!(
                "[bedrock-session] StartGamePacket trailing {remaining} bytes ignored (head={tail:02x?})"
            );
        }
    }

    Ok(bedrock::protocol::v2259::packets::StartGamePacket {
        target_actor_id,
        target_runtime_id,
        actor_game_type,
        position,
        rotation,
        settings,
        level_id,
        level_name,
        template_content_identity,
        is_trial,
        movement_settings,
        current_level_time,
        enchantment_seed,
        block_properties,
        multiplayer_correlation_id,
        enable_item_stack_net_manager,
        server_version,
        player_property_data,
        server_block_type_registry_checksum,
        world_template_id,
        server_enabled_client_side_generation,
        block_network_ids_are_hashes,
        network_permissions,
        server_join_information,
        server_id,
        scenario_id,
        world_id,
        owner_id,
    })
}

fn decode_start_game_v2259_tail(
    cur: &mut std::io::Cursor<&[u8]>,
) -> Result<(
    Option<bedrock::protocol::v2259::packets::ServerJoinInformation<Protocol>>,
    String,
    String,
    String,
    String,
)> {
    use bedrock::protocol::codec::ProtoCodec;
    use bedrock::protocol::v2168::packets::{PresenceInfo, StoreEntryPointInfo};
    use bedrock::protocol::v2259::packets::{ManagedChatJoinInfo, ServerJoinInformation};
    use bedrock::protocol::ProtoVersionTypes;

    let has_join_info = <bool as ProtoCodec>::deserialize(cur)?;
    let server_join_information = if has_join_info {
        let gathering_join_info =
            <Option<<Protocol as ProtoVersionTypes>::GatheringsConfig> as ProtoCodec>::deserialize(
                cur,
            )?;
        let store_entry_point_info =
            <Option<StoreEntryPointInfo> as ProtoCodec>::deserialize(cur)?;
        let presence_info = <Option<PresenceInfo> as ProtoCodec>::deserialize(cur)?;
        let has_managed_chat = <bool as ProtoCodec>::deserialize(cur)?;
        let managed_chat_join_info = if has_managed_chat {
            let enabled = <bool as ProtoCodec>::deserialize(cur)?;
            Some(ManagedChatJoinInfo {
                enabled: Some(enabled),
            })
        } else {
            None
        };
        Some(ServerJoinInformation {
            gathering_join_info,
            store_entry_point_info,
            presence_info,
            managed_chat_join_info,
        })
    } else {
        None
    };
    let server_id = <String as ProtoCodec>::deserialize(cur)?;
    let scenario_id = <String as ProtoCodec>::deserialize(cur)?;
    let world_id = <String as ProtoCodec>::deserialize(cur)?;
    let owner_id = <String as ProtoCodec>::deserialize(cur)?;
    Ok((server_join_information, server_id, scenario_id, world_id, owner_id))
}

#[cfg(test)]
mod tests {
    #[test]
    fn only_ground_motion_commands_require_ground_movement() {
        assert!(requires_grounded_motion(&ClientCommand::WalkX(1.0)));
        assert!(requires_grounded_motion(&ClientCommand::WalkZ(1.0)));
        assert!(requires_grounded_motion(&ClientCommand::Jump));
        assert!(!requires_grounded_motion(&ClientCommand::StopWalking));
        assert!(!requires_grounded_motion(&ClientCommand::Look { pitch: 0.0, yaw: 0.0 }));
    }

    #[test]
    fn unsupported_game_mode_rejects_drive_but_allows_stop() {
        assert!(!mode_allows_drive(true, false, 1.0, 0.0));
        assert!(!mode_allows_drive(true, false, 0.0, -1.0));
        assert!(mode_allows_drive(true, false, 0.0, 0.0));
        assert!(mode_allows_drive(true, true, 1.0, 0.0));
        assert!(mode_allows_drive(false, false, 1.0, 0.0));
    }

    #[test]
    fn terrain_requests_use_server_position_when_movement_mode_is_unsupported() {
        let motion = physics::VerticalMotion::from_eye_position((17.0, 70.0, 2.0));
        let server = (-9.0, 80.0, 4.0);
        assert_eq!(terrain_eye_position(false, motion, server, false), server);
        assert_eq!(
            terrain_eye_position(true, motion, server, false),
            motion.eye_position()
        );
        assert_eq!(
            terrain_eye_position(true, motion, server, true),
            motion.eye_position_with_offset(physics::SNEAKING_EYE_HEIGHT)
        );
    }

    #[test]
    fn resync_request_contains_only_an_inventory_mismatch() {
        let Protocol::InventoryTransactionPacket(packet) = inventory_resync_packet() else {
            panic!("expected inventory transaction")
        };
        assert_eq!(packet.legacy_request_id, 0);
        assert!(packet.legacy_set_item_slots.is_none());
        assert!(packet.actions.is_empty());
        assert!(matches!(packet.data, InventoryTransactionData::InventoryMismatch));
    }

    #[test]
    fn game_mode_packets_resolve_world_default_and_explicit_player_mode() {
        use bedrock::protocol::v662::packets::{SetDefaultGameTypePacket, SetPlayerGameTypePacket};

        let mut modes = GameModes::default();
        assert!(modes.start(&GameType::Survival, &GameType::Default));
        let default = |mode| Protocol::SetDefaultGameTypePacket(Box::new(
            SetDefaultGameTypePacket { default_game_type: mode }
        ));
        let player = |mode| Protocol::SetPlayerGameTypePacket(Box::new(
            SetPlayerGameTypePacket { player_game_type: mode }
        ));
        assert_eq!(modes.observe(&default(GameType::Creative), None), Some(true));
        assert_eq!(modes.observe(&player(GameType::Adventure), None), Some(true));
        assert_eq!(modes.observe(&default(GameType::Creative), None), Some(true));
        assert_eq!(modes.observe(&player(GameType::Default), None), Some(true));
        assert_eq!(modes.observe(&default(GameType::Survival), None), Some(true));
        assert_eq!(modes.observe(&player(GameType::Spectator), None), Some(false));
    }

    #[test]
    fn oak_slab_states_land_at_their_actual_surface() {
        for (id, height, kind) in [
            (2747170404, 0.5, BlockCollision::BottomSlab),
            (1728771929, 1.0, BlockCollision::TopSlab),
            (173263259, 1.0, BlockCollision::Solid),
        ] {
            let mut world = subchunk::BlockWorld::default();
            world.start_game(true);
            let air = subchunk::decode(&[9, 1, 4, 1, 191, 251, 221, 192, 4]).unwrap();
            world.insert(0, 0, 4, 0, air).unwrap();
            world.update(1, 68, 1, 0, id);
            assert_eq!(world.block(1, 68, 1), kind);
            let mut state = VerticalMotion::from_eye_position((1.5, 75.0, 1.5));
            for _ in 0..40 {
                state = choose_standing_step(state, state, &world).unwrap().0;
            }
            assert!(state.on_ground);
            assert_eq!(state.feet.1, 68.0 + height);
        }
    }

    #[test]
    fn upward_motion_hits_the_underside_of_a_top_slab() {
        struct Ceiling;
        impl CollisionWorld for Ceiling {
            fn block(&self, _: i32, y: i32, _: i32) -> BlockCollision {
                if y == 70 {
                    BlockCollision::TopSlab
                } else {
                    BlockCollision::Air
                }
            }
        }
        let mut state = VerticalMotion::from_eye_position((0.5, 70.0, 0.5));
        state.velocity_y = 0.7;
        let next = standing_step(state, &Ceiling).unwrap();
        assert_eq!(next.feet.1, 70.5 - 1.8);
        assert_eq!(next.velocity_y, 0.0);
    }

    #[test]
    fn logged_fall_lands_and_keeps_ticking_on_dirt_path() {
        let mut world = subchunk::BlockWorld::default();
        world.start_game(true);
        // Constant palette: network signed varint encoding of hashed air.
        let air = subchunk::decode(&[9, 1, 4, 1, 191, 251, 221, 192, 4]).unwrap();
        world.insert(0, 42, 4, -20, air).unwrap();
        world.update(679, 68, -312, 0, 1942424059);
        assert_eq!(world.block(679, 68, -312), BlockCollision::DirtPath);
        let mut state = VerticalMotion::from_eye_position((679.53516, 74.73283, -311.43677));
        for _ in 0..40 {
            state = standing_step(state, &world).unwrap();
        }
        assert_eq!(state.feet.1, 68.9375);
        assert!(state.on_ground);
        // Replay removal and replacement of the path under the bot. The
        // underlying full block is test terrain, not a server position claim.
        world.update(679, 67, -312, 0, 3727763636);
        world.update(679, 68, -312, 0, 3690217760);
        for _ in 0..20 {
            state = choose_standing_step(state, state, &world).unwrap().0;
        }
        assert_eq!(state.feet.1, 68.0);
        world.update(679, 68, -312, 0, 1942424059);
        for _ in 0..20 {
            state = choose_standing_step(state, state, &world).unwrap().0;
            assert_eq!(state.feet.1, 68.9375);
            assert!(state.on_ground);
        }
    }

    #[test]
    fn logged_teleport_requests_destination_and_acknowledges_server_position() {
        let player = PlayerSnapshot {
            runtime_id: 792,
            position: (375.5, 78.62001, -231.5),
            rotation: (0.0, 0.0),
        };
        let mut init = WorldInit {
            player: Some(player),
            requested_center: Some((0, 23, 4, -15)),
            initialized: true,
            ..Default::default()
        };
        let pos = (679.53516, 74.73283, -311.43677);
        let announcement = Protocol::LevelChunkPacket(Box::new(LevelChunkPacket {
            chunk_position: bedrock::protocol::v662::types::ChunkPos { x: 42, z: -20 },
            dimension_id: 0,
            sub_chunk_count: 0,
            client_request_sub_chunk_limit: Some(9),
            cache_enabled: false,
            cache_blobs: vec![],
            serialized_chunk_data: vec![],
            is_client_biome_update: false,
        }));
        let teleport = |id| {
            Protocol::MovePlayerPacket(Box::new(MovePlayerPacket {
                player_runtime_id: ActorRuntimeID(id),
                position: pos,
                rotation: (0.0, -98.66301),
                y_head_rotation: 0.0,
                position_mode: PlayerPositionMode::Teleport,
                on_ground: false,
                riding_runtime_id: ActorRuntimeID(0),
                teleport_data: None,
                tick: 0,
            }))
        };
        init.response(&teleport(13));
        assert!(init.response(&announcement).is_none());
        init.response(&teleport(792));
        let input = teleport_input(init.player.unwrap(), 212);
        assert_eq!(input.player_position, pos);
        assert_eq!(input.client_tick, 212);
        assert_eq!(input.pos_delta, (0.0, 0.0, 0.0));
        assert_eq!(input.input_data, [PlayerAuthInputData::HandleTeleport]);
        assert!(
            matches!(init.response(&announcement), Some(Protocol::SubChunkRequestPacket(r)) if r.center_pos == (42, 4, -20))
        );
        assert!(init.response(&announcement).is_none());
    }

    #[test]
    fn restoring_the_logged_floor_after_a_fall_does_not_freeze_prediction() {
        struct Column {
            top: i32,
            overhead: BlockCollision,
        }
        impl CollisionWorld for Column {
            fn block(&self, x: i32, y: i32, z: i32) -> BlockCollision {
                if (x, z) == (375, -232) && y <= self.top {
                    BlockCollision::Solid
                } else if y == self.top + 2 {
                    self.overhead
                } else {
                    BlockCollision::Air
                }
            }
        }
        let mut world = Column {
            top: 76,
            overhead: BlockCollision::Air,
        };
        let mut state = VerticalMotion::from_eye_position((375.5, 78.62001, -231.5));
        state = choose_standing_step(state, state, &world).unwrap().0;
        world.top = 73;
        for _ in 0..20 {
            state = choose_standing_step(state, state, &world).unwrap().0;
        }
        assert!(state.on_ground && state.feet.1 == 74.0);
        for top in 74..=76 {
            world.top = top;
            for blocked in [BlockCollision::Solid, BlockCollision::Unknown] {
                world.overhead = blocked;
                assert!(choose_standing_step(state, state, &world).is_none());
            }
            world.overhead = BlockCollision::Air;
            let (next, walking) = choose_standing_step(state, state, &world).unwrap();
            let packet = standing_input((0.0, 0.0), state, next, 400, walking, false);
            assert_eq!(packet.pos_delta, (0.0, 1.0, 0.0));
            assert!(next.on_ground && next.feet.1 == (top + 1) as f32);
            assert!(!walking);
            state = next;
        }
    }

    #[test]
    fn external_motion_pushes_without_walk_input_then_falls_and_lands() {
        struct FloorAndWall;
        impl CollisionWorld for FloorAndWall {
            fn block(&self, x: i32, y: i32, _: i32) -> BlockCollision {
                if x >= 2 || y <= 0 {
                    BlockCollision::Solid
                } else {
                    BlockCollision::Air
                }
            }
        }
        let mut state = VerticalMotion::from_eye_position((0.5, 2.62, 0.5));
        state.feet.1 = 1.0;
        state.velocity_xz = (1.0, 0.3);
        state.velocity_y = 0.45;
        let (next, walking) = choose_standing_step(state, state, &FloorAndWall).unwrap();
        assert!(!walking);
        assert!(
            next.feet.0 > state.feet.0 && next.feet.1 > state.feet.1 && next.feet.2 > state.feet.2
        );
        let packet = standing_input((0.0, 0.0), state, next, 1, walking, false);
        assert!(packet.pos_delta.0 > 0.0);
        assert_eq!(packet.move_vector, (0.0, 0.0));
        state = next;
        for _ in 0..40 {
            state = standing_step(state, &FloorAndWall).unwrap();
            assert!(state.feet.0 + 0.3 <= 2.0);
        }
        assert!(state.on_ground);
        assert_eq!(state.feet.1, 1.0);
    }

    #[test]
    fn block_ahead_reports_solid_block_in_walking_direction() {
        struct WallAhead;
        impl CollisionWorld for WallAhead {
            fn block(&self, x: i32, y: i32, z: i32) -> BlockCollision {
                // At yaw zero the player faces +Z; a wall at z == 1 blocks ahead.
                if (x, y, z) == (0, 0, 1) {
                    BlockCollision::Solid
                } else {
                    BlockCollision::Air
                }
            }
        }
        let world = WallAhead;
        // Feet at origin, facing +Z (yaw 0): the block at (0, 0, 1) is ahead.
        assert!(matches!(
            block_ahead(&world, (0.0, 0.0, 0.0), 0.0),
            Some(BlockCollision::Solid)
        ));
        // Facing -Z (yaw 180): nothing solid ahead.
        assert!(matches!(
            block_ahead(&world, (0.0, 0.0, 0.0), 180.0),
            Some(BlockCollision::Air)
        ));
        // Non-finite input yields None.
        assert!(block_ahead(&world, (f32::NAN, 0.0, 0.0), 0.0).is_none());
    }

    #[test]
    fn spatial_navigation_jumps_and_lands_after_a_three_block_drop() {
        const STONE: u32 = 3_727_763_636;
        let mut world = subchunk::BlockWorld::default();
        world.start_game(true);
        world.insert(0, 0, 4, 0, subchunk::SubChunk::all_air()).unwrap();
        for (x, floor) in [(0, 66), (1, 67), (2, 64)] {
            world.update(x, floor, 0, 0, STONE);
        }
        let path = crate::navigation::ground_path_3d([0, 67, 0], [2, 65, 0], &world).unwrap();
        assert_eq!(path, [[0, 67, 0], [1, 68, 0], [2, 65, 0]]);

        let start = Instant::now();
        let mut route = Navigation {
            path,
            spatial: true,
            next: 0,
            status: "moving",
            progress_at: start,
            best_distance: f32::INFINITY,
        };
        let mut state = physics::VerticalMotion::from_eye_position((0.5, 68.62, 0.5));
        state.feet.1 = 67.0;
        state.on_ground = true;
        let mut jumps = 0;
        for tick in 0..40 {
            let now = start + Duration::from_millis(tick * 50);
            let (axes, jump) = Session::step_navigation(&mut route, &world, state, now);
            if route.status != "moving" {
                break;
            }
            if jump {
                jumps += 1;
                state.velocity_y = physics::JUMP_VELOCITY;
            }
            let mut proposed = state;
            if let Some((x, z)) = axes {
                let (dx, dz) = drive_displacement_step(x, z, DRIVE_STEP);
                proposed.feet.0 += dx;
                proposed.feet.2 += dz;
            }
            (state, _) = choose_standing_step_with_sneak(state, proposed, &world, false, jump).unwrap();
        }
        assert_eq!(route.status, "arrived");
        assert_eq!(jumps, 1);
        assert!(state.on_ground);
        assert!((state.feet.1 - 65.0).abs() < 0.01);

        world.update(0, 69, 0, 0, STONE);
        assert!(crate::navigation::ground_path_3d([0, 67, 0], [2, 65, 0], &world).is_none());
    }

    #[test]
    fn jump_placement_waits_until_the_body_clears_the_new_block() {
        const STONE: u32 = 3_727_763_636;
        let mut world = subchunk::BlockWorld::default();
        world.start_game(true);
        world.insert(0, 0, 4, 0, subchunk::SubChunk::all_air()).unwrap();
        world.update(0, 64, 0, 0, STONE);
        let mut state = physics::VerticalMotion {
            feet: (0.5, 65.0, 0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: physics::JUMP_VELOCITY,
            on_ground: true,
        };
        let destination = [0, 65, 0];
        assert!(jump_placement_clear(&world, destination, state.feet));
        let mut sent_at = None;
        for tick in 0..20 {
            let next = choose_standing_step_with_sneak(state, state, &world, false, tick == 0)
                .unwrap().0;
            if sent_at.is_none() && jump_placement_ready(64, state, next) {
                sent_at = Some(tick);
                world.update(0, 65, 0, 0, STONE);
            }
            state = next;
            if state.on_ground {
                break;
            }
        }
        assert_eq!(sent_at, Some(3));
        assert!(state.on_ground && (state.feet.1 - 66.0).abs() < 0.01);
        assert!(!jump_placement_clear(&world, destination, state.feet));
        world.update(0, 68, 0, 0, STONE);
        assert!(!jump_placement_clear(&world, [0, 66, 0], state.feet));
    }

    #[test]
    fn jump_prediction_leaves_ground_and_lands_back() {
        let mut state = VerticalMotion {
            feet: (0.5, 1.0, 0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: true,
        };
        struct FlatFloor;
        impl CollisionWorld for FlatFloor {
            fn block(&self, _x: i32, y: i32, _z: i32) -> BlockCollision {
                if y <= 0 {
                    BlockCollision::Solid
                } else {
                    BlockCollision::Air
                }
            }
        }
        let world = FlatFloor;
        state.velocity_y = physics::JUMP_VELOCITY;
        let mut rose = false;
        let start_y = state.feet.1;
        for _ in 0..60 {
            if state.step(&world).is_err() {
                break;
            }
            if state.feet.1 > start_y {
                rose = true;
            }
            if state.on_ground {
                break;
            }
        }
        assert!(rose, "jump should lift the player off the ground");
        assert!(state.on_ground, "jumping player should land again");
        assert!(
            (state.feet.1 - start_y).abs() < 0.01,
            "should return to start height"
        );
    }
    use super::*;
    use bedrock::protocol::v662::enums::PlayStatus;
    use bedrock::protocol::v662::enums::PlayerRespawnState;
    use bedrock::protocol::v662::packets::RespawnPacket;
    use uuid::Uuid;

    #[test]
    fn acknowledges_only_ready_to_spawn_respawn() {
        let mut world = WorldInit::default();
        let ready = Protocol::RespawnPacket(Box::new(RespawnPacket {
            position: (0.5, 70.62, 151.5),
            state: PlayerRespawnState::ReadyToSpawn,
            player_runtime_id: ActorRuntimeID(0),
        }));
        assert!(
            matches!(world.response(&ready), Some(Protocol::RespawnPacket(reply))
            if matches!(reply.state, PlayerRespawnState::ClientReadyToSpawn)
                && reply.position == (0.5, 70.62, 151.5)
                && reply.player_runtime_id.0 == 0)
        );
        let searching = Protocol::RespawnPacket(Box::new(RespawnPacket {
            position: (0.5, 70.62, 151.5),
            state: PlayerRespawnState::SearchingForSpawn,
            player_runtime_id: ActorRuntimeID(0),
        }));
        assert!(world.response(&searching).is_none());
    }
    use crate::physics::{BlockCollision, CollisionWorld, VerticalMotion};
    use bedrock::protocol::codec::ProtoCodec;
    use bedrock::protocol::v662::packets::{ChunkRadiusUpdatedPacket, PlayStatusPacket};
    use bedrock::protocol::v662::types::{BaseGameVersion, Experiments};
    use bedrock::protocol::v776::packets::ItemComponentPacket;
    use bedrock::protocol::v2168::enums::PlayerPositionMode;
    use bedrock::protocol::v2168::packets::MovePlayerPacket;
    use bedrock::protocol::v2168::packets::ResourcePacksInfoPacket;
    use bedrock::protocol::v2225::packets::LevelChunkPacket;

    fn empty_pack_info() -> Protocol {
        Protocol::ResourcePacksInfoPacket(Box::new(ResourcePacksInfoPacket {
            resource_pack_required: false,
            has_addon_packs: false,
            has_scripts: false,
            force_disable_vibrant_visuals: false,
            world_template_uuid: Uuid::nil(),
            world_template_version: "0.0.0".into(),
            resource_packs: vec![],
        }))
    }

    #[test]
    fn grounded_drive_steps_onto_a_bottom_slab_but_not_a_full_wall() {
        struct Edge(BlockCollision);
        impl CollisionWorld for Edge {
            fn block(&self, _x: i32, y: i32, z: i32) -> BlockCollision {
                match (y, z) {
                    (0, _) => BlockCollision::Solid,
                    (1, 1) => self.0,
                    _ => BlockCollision::Air,
                }
            }
        }
        let mut current = VerticalMotion::from_eye_position((0.5, 2.62, 0.69));
        current.feet.1 = 1.0;
        current.on_ground = true;
        let mut proposed = current;
        proposed.feet.2 += DRIVE_STEP;
        let slab = walk_step(current, proposed, &Edge(BlockCollision::BottomSlab)).unwrap();
        assert_eq!(slab.feet.1, 1.5);
        let wall = walk_step(current, proposed, &Edge(BlockCollision::Solid)).unwrap();
        assert!(wall.feet.2 > current.feet.2);
        assert!(wall.feet.2 + physics::PLAYER_HALF_WIDTH <= 1.0);
    }

    #[test]
    fn attack_range_is_shorter_than_entity_interaction_range() {
        assert_eq!(entity_interaction_reach(1), Some(3.0));
        assert_eq!(entity_interaction_reach(0), Some(6.0));
        assert_eq!(entity_interaction_reach(2), None);
    }

    #[test]
    fn blocked_drive_status_resets_for_a_new_direction_but_not_refreshes() {
        let now = Instant::now();
        let active = Some(((1.0, 0.0), now - Duration::from_millis(100)));

        assert!(!drive_intent_changed(active, (1.0, 0.0), now));
        assert!(!drive_intent_changed(active, (0.98, 0.0), now));
        assert!(drive_intent_changed(active, (0.0, 1.0), now));
        assert!(drive_intent_changed(
            Some(((1.0, 0.0), now - DRIVE_INTENT_TIMEOUT - Duration::from_millis(1))),
            (1.0, 0.0),
            now,
        ));
        assert!(drive_intent_changed(None, (1.0, 0.0), now));
    }

    #[test]
    fn drive_covers_the_same_distance_straight_and_diagonally() {
        let (x, z) = drive_displacement(0.0, 1.0);
        assert!((x.hypot(z) * 20.0 - 4.317).abs() < 1e-5);
        let (dx, dz) = drive_displacement(1.0, 1.0);
        assert!((dx.hypot(dz) - z).abs() < 1e-6);
        assert!((dx - z / std::f32::consts::SQRT_2).abs() < 1e-6);
    }

    #[test]
    fn strafe_packet_uses_positive_x_for_left_at_each_cardinal_heading() {
        let state = VerticalMotion::from_eye_position((0.5, 70.62, 151.5));
        for (yaw, right_x, right_z) in [
            (0.0, -1.0, 0.0),
            (90.0, 0.0, -1.0),
            (180.0, 1.0, 0.0),
            (270.0, 0.0, 1.0),
        ] {
            let mut input = standing_input((0.0, yaw), state, state, 27, false, false);
            for (x, z, expected_x, expected_flag) in [
                (right_x, right_z, -1.0, PlayerAuthInputData::Right),
                (-right_x, -right_z, 1.0, PlayerAuthInputData::Left),
            ] {
                drive_input(&mut input, x, z, false);
                assert!((input.move_vector.0 - expected_x).abs() < 1e-6);
                assert!(input.move_vector.1.abs() < 1e-6);
                assert_eq!(input.analog_move_vector, input.move_vector);
                assert_eq!(input.raw_move_vector, input.move_vector);
                assert_eq!(input.input_data, [expected_flag]);
            }
        }

        let mut right_of_state = state;
        right_of_state.feet.0 -= 0.1;
        let walk = standing_input((0.0, 0.0), state, right_of_state, 27, true, false);
        assert_eq!(walk.move_vector, (-1.0, 0.0));
        assert!(walk.input_data.contains(&PlayerAuthInputData::Right));
    }

    #[test]
    fn drive_keeps_diagonal_keys_when_movement_hits_a_wall() {
        let state = VerticalMotion::from_eye_position((0.5, 70.62, 151.5));
        let mut input = standing_input((0.0, 0.0), state, state, 27, false, false);
        drive_input(&mut input, -1.0, 1.0, true);
        assert!(input.move_vector.0 < -0.7 && input.move_vector.1 > 0.7);
        assert!(input.input_data.contains(&PlayerAuthInputData::Right));
        assert!(input.input_data.contains(&PlayerAuthInputData::Up));
        assert!(input.input_data.contains(&PlayerAuthInputData::HorizontalCollision));
    }

    #[test]
    fn block_placement_packet_keeps_clicked_face_and_selected_stack() {
        let state = VerticalMotion::from_eye_position((1.5, 65.6, 1.5));
        let tx = placement_transaction(
            [1, 64, 1], 1, [0.25, 1.0, 0.75], 4,
            NetworkItemStackDescriptorV2 {
                id: 12, stack_size: 32, net_id: Some(48), block_runtime_id: 456,
                ..empty_stack()
            },
            123, state.eye_position(),
        ).unwrap();
        let mut input = standing_input((0.0, 0.0), state, state, 27, false, false);
        input.input_data.push(PlayerAuthInputData::PerformItemInteraction);
        input.item_use_transaction = Some(tx);
        let mut encoded = Vec::new();
        input.serialize(&mut encoded).unwrap();
        let decoded = PlayerAuthInputPacket::<Protocol>::deserialize(&mut encoded.as_slice()).unwrap();
        assert!(decoded.input_data.contains(&PlayerAuthInputData::PerformItemInteraction));
        let item = decoded.item_use_transaction.unwrap().item_use;
        assert_eq!((item.block_position.x, item.block_position.y, item.block_position.z), (1, 64, 1));
        assert_eq!(item.block_face, 1);
        assert_eq!(item.click_position, (0.25, 1.0, 0.75));
        assert_eq!(item.hotbar_slot, 4);
        assert_eq!(item.held_item.net_id, Some(48));
        assert_eq!(item.held_item.stack_size, 32);
        assert_eq!(item.held_item.block_runtime_id, 456);
        assert_eq!(item.block_runtime_id, 123);

        assert!(placement_transaction([1, 64, 1], 1, [0.25, 0.5, 0.75], 4,
            empty_stack(), 123, state.eye_position()).is_err());
    }

    #[test]
    fn jump_and_mining_actions_round_trip_in_a_movement_tick() {
        let before = VerticalMotion::from_eye_position((0.5, 70.62, 151.5));
        let after = VerticalMotion::from_eye_position((0.5, 70.95, 151.5));
        let mut input = standing_input((0.0, 0.0), before, after, 27, false, true);
        input.input_data.push(PlayerAuthInputData::PerformBlockActions);
        input.player_block_actions = Some(vec![block_action(
            PlayerActionType::StartDestroyBlock,
            ([0, 67, 151], 1),
        )]);
        let mut encoded = Vec::new();
        input.serialize(&mut encoded).unwrap();
        let decoded =
            PlayerAuthInputPacket::<Protocol>::deserialize(&mut encoded.as_slice()).unwrap();
        assert!(decoded.input_data.contains(&PlayerAuthInputData::StartJumping));
        assert!(decoded.input_data.contains(&PlayerAuthInputData::JumpDown));
        let actions = decoded.player_block_actions.unwrap();
        assert!(matches!(actions[0].action_type, PlayerActionType::StartDestroyBlock));
        assert_eq!(actions[0].position.y, 67);
        assert_eq!(actions[0].facing, 1);
    }

    #[test]
    fn sneaking_movement_packet_uses_sneaking_eye_height() {
        let motion = VerticalMotion::from_eye_position((0.5, 70.62, 151.5));
        let packet = standing_input_with_eye_height(
            (0.0, 0.0),
            motion,
            motion,
            27,
            false,
            false,
            physics::SNEAKING_EYE_HEIGHT,
        );

        assert!((packet.player_position.1 - (motion.feet.1 + 1.27)).abs() < 1e-5);
        assert!((packet.player_position.1 - 70.27).abs() < 1e-5);
    }

    #[test]
    fn standing_input_uses_eye_coordinates_and_monotonic_tick() {
        struct GrassFloor;
        impl CollisionWorld for GrassFloor {
            fn block(&self, _x: i32, y: i32, _z: i32) -> BlockCollision {
                if y == 68 {
                    BlockCollision::Solid
                } else if y >= 69 {
                    BlockCollision::Air
                } else {
                    BlockCollision::Unknown
                }
            }
        }
        let original = VerticalMotion::from_eye_position((0.5, 70.62001, 151.5));
        let next = standing_step(original, &GrassFloor).unwrap();
        assert_eq!(next.feet.1, 69.0);
        assert!(next.on_ground);
        let input = standing_input((10.0, 20.0), original, next, 27, false, false);
        assert_eq!(input.client_tick, 27);
        assert_eq!(input.player_position, (0.5, 70.62, 151.5));
        assert!(input.camera_orientation.2 > 0.9);
        assert_eq!(input.pos_delta.1, next.feet.1 - original.feet.1);
        assert!(
            input
                .input_data
                .contains(&PlayerAuthInputData::VerticalCollision)
        );
        let mut encoded = Vec::new();
        input.serialize(&mut encoded).unwrap();
        // Current Bedrock encodes flags as a VarUInt count followed by
        // signed VarInt flag indices (not a bitset).
        assert_eq!(&encoded[32..34], &[1, 100]);
        let decoded =
            PlayerAuthInputPacket::<Protocol>::deserialize(&mut encoded.as_slice()).unwrap();
        assert_eq!(decoded.player_position, input.player_position);
        assert_eq!(decoded.client_tick, 27);
        struct Missing;
        impl CollisionWorld for Missing {
            fn block(&self, _x: i32, _y: i32, _z: i32) -> BlockCollision {
                BlockCollision::Unknown
            }
        }
        assert!(standing_step(original, &Missing).is_none());
        struct MissingFloor;
        impl CollisionWorld for MissingFloor {
            fn block(&self, _x: i32, y: i32, _z: i32) -> BlockCollision {
                if y >= 69 {
                    BlockCollision::Air
                } else {
                    BlockCollision::Unknown
                }
            }
        }
        assert!(standing_step(original, &MissingFloor).is_none());

        let mut walk = next;
        walk.feet.2 += 0.1;
        let advanced = standing_step(walk, &GrassFloor).unwrap();
        assert_eq!(advanced.feet.2, walk.feet.2);
        assert_eq!(advanced.feet.1, 69.0);
        let walk_input = standing_input((0.0, 0.0), next, advanced, 28, true, false);
        assert!(walk_input.pos_delta.2 > 0.0);
        assert!(walk_input.input_data.contains(&PlayerAuthInputData::Up));
        assert!(walk_input.move_vector.1 > 0.0);
        struct UnloadedNeighbor;
        impl CollisionWorld for UnloadedNeighbor {
            fn block(&self, _x: i32, y: i32, z: i32) -> BlockCollision {
                if z >= 152 {
                    BlockCollision::Unknown
                } else if y == 68 {
                    BlockCollision::Solid
                } else {
                    BlockCollision::Air
                }
            }
        }
        let mut near_edge = next;
        near_edge.feet.2 = 151.7;
        assert!(standing_step(near_edge, &UnloadedNeighbor).is_some());
        near_edge.feet.2 = 151.71;
        assert!(standing_step(near_edge, &UnloadedNeighbor).is_none());
        struct GroundedVines;
        impl CollisionWorld for GroundedVines {
            fn block(&self, _x: i32, y: i32, z: i32) -> BlockCollision {
                if y == 68 {
                    BlockCollision::Solid
                } else if z == 152 && (69..=70).contains(&y) {
                    BlockCollision::Passable
                } else {
                    BlockCollision::Air
                }
            }
        }
        assert_eq!(
            standing_step(near_edge, &GroundedVines).unwrap().feet.2,
            near_edge.feet.2
        );
        let mut airborne = near_edge;
        airborne.on_ground = false;
        airborne.velocity_xz = (0.0, 0.2);
        let airborne_next = standing_step(airborne, &GroundedVines)
            .expect("airborne player in vines should not get stuck");
        assert!(airborne_next.feet.2 > airborne.feet.2);
        assert!(airborne_next.velocity_y >= -0.15);
        struct RaisedGrass;
        impl CollisionWorld for RaisedGrass {
            fn block(&self, _x: i32, y: i32, z: i32) -> BlockCollision {
                if (z == 153 && y == 69) || y == 68 {
                    BlockCollision::Solid
                } else if z == 152 && (69..=70).contains(&y) {
                    BlockCollision::Passable
                } else {
                    BlockCollision::Air
                }
            }
        }
        let mut at_step = next;
        at_step.feet.2 = 152.6;
        let mut blocked = at_step;
        blocked.feet.2 = 152.7;
        let (clipped, moved) = choose_standing_step(at_step, blocked, &RaisedGrass).unwrap();
        assert!(moved);
        assert!(clipped.feet.2 > at_step.feet.2);
        assert!(clipped.feet.2 <= 152.7);
        assert!(choose_standing_step(at_step, blocked, &Missing).is_none());
    }

    #[test]
    fn world_init_waits_for_radius_and_spawn_in_either_order() {
        for radius_first in [true, false] {
            let mut init = WorldInit {
                player: Some(PlayerSnapshot {
                    runtime_id: 42,
                    position: (1.0, 70.0, 2.0),
                    rotation: (0.0, 0.0),
                }),
                radius_requested: true,
                ..WorldInit::default()
            };
            let radius = Protocol::ChunkRadiusUpdatedPacket(Box::new(ChunkRadiusUpdatedPacket {
                chunk_radius: 16,
            }));
            let spawn = Protocol::PlayStatusPacket(Box::new(PlayStatusPacket {
                status: PlayStatus::PlayerSpawn,
            }));
            let (first, last) = if radius_first {
                (&radius, &spawn)
            } else {
                (&spawn, &radius)
            };
            assert!(init.response(first).is_none());
            assert!(matches!(
                init.response(last),
                Some(Protocol::SetLocalPlayerAsInitializedPacket(ack)) if ack.player_id.0 == 42
            ));
            assert!(init.response(last).is_none());
        }
    }

    #[test]
    fn chunk_radius_is_requested_once_after_start_game() {
        let mut init = WorldInit::default();
        let items = Protocol::ItemComponentPacket(Box::new(ItemComponentPacket { items: vec![] }));
        assert!(init.response(&items).is_none());
        init.player = Some(PlayerSnapshot {
            runtime_id: 42,
            position: (0.0, 70.0, 0.0),
            rotation: (0.0, 0.0),
        });
        assert!(matches!(
            init.response(&items),
            Some(Protocol::RequestChunkRadiusPacket(radius))
                if radius.chunk_radius == 16 && radius.max_chunk_radius == 16
        ));
        assert!(init.response(&items).is_none());
    }

    #[test]
    fn requests_only_spawn_sub_chunks_when_server_uses_client_requests() {
        let mut init = WorldInit {
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (0.5, 70.62, 151.5),
                rotation: (0.0, 0.0),
            }),
            ..WorldInit::default()
        };
        let mut chunk = LevelChunkPacket {
            chunk_position: bedrock::protocol::v662::types::ChunkPos { x: 0, z: 8 },
            dimension_id: 0,
            sub_chunk_count: 0,
            client_request_sub_chunk_limit: Some(8),
            cache_enabled: false,
            cache_blobs: vec![],
            serialized_chunk_data: vec![],
            is_client_biome_update: false,
        };
        assert!(
            init.response(&Protocol::LevelChunkPacket(Box::new(chunk.clone())))
                .is_none()
        );
        chunk.chunk_position.z = 9;
        assert!(matches!(
            init.response(&Protocol::LevelChunkPacket(Box::new(chunk.clone()))),
            Some(Protocol::SubChunkRequestPacket(request))
                if request.dimension_type == 0
                    && request.center_pos == (0, 4, 9)
                    && request.sub_chunk_pos_offsets.len() == 48
                    && (-2..=1).all(|x| (-1..=1).all(|y| (-2..=1).all(|z|
                        request.sub_chunk_pos_offsets.iter().any(|o|
                            (o.offset_x, o.offset_y, o.offset_z) == (x, y, z)))))
        ));
        assert!(
            init.response(&Protocol::LevelChunkPacket(Box::new(chunk)))
                .is_none()
        );
    }

    #[test]
    fn only_local_player_corrections_update_the_snapshot() {
        let initial = PlayerSnapshot {
            runtime_id: 42,
            position: (1.0, 70.0, 2.0),
            rotation: (0.0, 0.0),
        };
        let mut init = WorldInit {
            player: Some(initial),
            ..WorldInit::default()
        };
        let movement = |runtime_id| {
            Protocol::MovePlayerPacket(Box::new(MovePlayerPacket {
                player_runtime_id: bedrock::protocol::v662::types::ActorRuntimeID(runtime_id),
                position: (3.0, 64.0, 4.0),
                rotation: (10.0, 20.0),
                y_head_rotation: 20.0,
                position_mode: PlayerPositionMode::Normal,
                on_ground: true,
                riding_runtime_id: bedrock::protocol::v662::types::ActorRuntimeID(0),
                teleport_data: None,
                tick: 1,
            }))
        };
        init.response(&movement(41));
        assert_eq!(init.player, Some(initial));
        init.response(&movement(42));
        assert_eq!(init.player.unwrap().position, (3.0, 64.0, 4.0));
        assert_eq!(init.player.unwrap().rotation, (10.0, 20.0));
    }

    #[test]
    fn empty_resource_pack_exchange_acknowledges_both_stages() {
        use crate::resource_packs::{PackPhase, ResourcePackNegotiation, ResourcePackPolicy};
        use bedrock::protocol::v2168::packets::ResourcePackClientResponsePacket;

        let mut neg = ResourcePackNegotiation::new(ResourcePackPolicy::RejectRequired);
        let info = empty_pack_info();
        assert!(matches!(
            neg.handle(&info).unwrap().responses.as_slice(),
            [Protocol::ResourcePackClientResponsePacket(response)]
                if matches!(**response, ResourcePackClientResponsePacket::DownloadingFinished)
        ));
        assert_eq!(neg.phase(), PackPhase::AwaitingStack);
        assert!(neg.handle(&info).unwrap().responses.is_empty());

        let stack = Protocol::ResourcePackStackPacket(Box::new(
            bedrock::protocol::v2259::packets::ResourcePackStackPacket {
                texture_pack_required: false,
                addon_list: vec![],
                base_game_version: BaseGameVersion(crate::GAME_VERSION.into()),
                experiments: Experiments {
                    experiments: vec![],
                    ever_toggled: false,
                },
                editor_pack_types: 0,
            },
        ));
        assert!(matches!(
            neg.handle(&stack).unwrap().responses.as_slice(),
            [Protocol::ResourcePackClientResponsePacket(response)]
                if matches!(**response, ResourcePackClientResponsePacket::ResourcePackStackFinished)
        ));
        assert_eq!(neg.phase(), PackPhase::Finished);
        assert!(neg.handle(&stack).unwrap().responses.is_empty());
    }

    #[test]
    fn resource_pack_downloads_are_not_falsely_acknowledged_under_reject_policy() {
        use crate::resource_packs::{PackPhase, ResourcePackNegotiation, ResourcePackPolicy};

        let mut neg = ResourcePackNegotiation::new(ResourcePackPolicy::RejectRequired);
        let mut info = empty_pack_info();
        let Protocol::ResourcePacksInfoPacket(ref mut body) = info else {
            unreachable!();
        };
        body.resource_packs
            .push(bedrock::protocol::v2168::packets::ResourcePackEntry {
                id: Uuid::new_v4(),
                version: "1.0.0".into(),
                size: 1,
                content_key: String::new(),
                sub_pack_name: String::new(),
                content_identity: String::new(),
                has_scripts: false,
                is_addon: false,
                is_ray_tracing_capable: false,
                cdn_url: String::new(),
            });
        assert!(neg.handle(&info).is_err());
        assert_eq!(neg.phase(), PackPhase::AwaitingInfo);
    }

    #[test]
    fn network_stack_latency_replies_only_when_from_server() {
        let ping = Protocol::NetworkStackLatencyPacket(Box::new(NetworkStackLatencyPacket {
            creation_time: 987_654_321,
            is_from_server: true,
        }));
        let reply = network_stack_latency_reply(&ping).expect("must echo server ping");
        assert!(matches!(
            reply,
            Protocol::NetworkStackLatencyPacket(p)
                if p.creation_time == 987_654_321 && !p.is_from_server
        ));

        let client_echo = Protocol::NetworkStackLatencyPacket(Box::new(NetworkStackLatencyPacket {
            creation_time: 123,
            is_from_server: false,
        }));
        assert!(network_stack_latency_reply(&client_echo).is_none());
    }

    #[test]
    fn prediction_correction_applies_bounded_velocity_and_ground_flag() {
        let mut motion = physics::VerticalMotion::from_eye_position((0.0, 65.62, 0.0));
        apply_prediction_correction(&mut motion, (0.25, -0.5, -0.1), false);
        assert!(!motion.on_ground);
        assert_eq!(motion.velocity_xz, (0.25, -0.1));
        assert_eq!(motion.velocity_y, -0.5);

        // Non-finite or absurd velocities are ignored rather than corrupting motion.
        apply_prediction_correction(&mut motion, (f32::NAN, 99.0, 0.0), true);
        assert!(motion.on_ground);
        assert_eq!(motion.velocity_xz, (0.25, -0.1));
        assert_eq!(motion.velocity_y, -0.5);
    }

    #[test]
    fn available_commands_parser_resolves_aliases_and_overloads() {
        use bedrock::protocol::v898::packets::{
            CommandPermissionLevelString, CommandsEntry, EnumDataEntry, OverloadsEntry,
            ParameterDataEntry,
        };

        let pkt = AvailableCommandsPacket {
            enum_values: vec!["tp".into(), "teleport".into()],
            sub_command_values: vec![],
            post_fixes: vec![],
            enum_data: vec![EnumDataEntry {
                name: "tpAliases".into(),
                values: vec![0, 1],
            }],
            chained_sub_command_data: vec![],
            commands: vec![CommandsEntry {
                name: "tp".into(),
                description: "Teleports entities".into(),
                flags: 0,
                permission_level: CommandPermissionLevelString::GameDirectors,
                alias_enum: 0,
                chained_sub_command_indices: vec![],
                overloads: vec![OverloadsEntry {
                    is_chaining: false,
                    parameter_data: vec![
                        ParameterDataEntry {
                            name: "destination".into(),
                            parse_symbol: 0,
                            is_optional: false,
                            options: 0,
                        },
                        ParameterDataEntry {
                            name: "checkForBlocks".into(),
                            parse_symbol: 0,
                            is_optional: true,
                            options: 0,
                        },
                    ],
                }],
            }],
            soft_enums: vec![],
            constraints: vec![],
        };
        let parsed = parse_available_commands(&pkt);
        assert_eq!(parsed.len(), 1);
        assert_eq!(parsed[0].name, "tp");
        assert_eq!(parsed[0].permission_level, "gamedirectors");
        assert_eq!(parsed[0].aliases, vec!["tp", "teleport"]);
        assert_eq!(
            parsed[0].overloads,
            vec![vec!["<destination>", "[checkForBlocks]"]]
        );
    }

    #[test]
    fn available_actor_identifiers_parser_extracts_idlist_entries() {
        let mut zombie = nbtx::Compound::new();
        zombie.insert("id".into(), nbtx::Value::String("minecraft:zombie".into()));
        zombie.insert("rid".into(), nbtx::Value::Int(32));
        zombie.insert("bid".into(), nbtx::Value::String("".into()));
        zombie.insert("hasspawnegg".into(), nbtx::Value::Byte(1));
        zombie.insert("summonable".into(), nbtx::Value::Byte(1));

        let mut root = std::collections::HashMap::new();
        root.insert(
            "idlist".into(),
            nbtx::Value::List(nbtx::ValueList::Compound(vec![zombie])),
        );
        let pkt = AvailableActorIdentifiersPacket {
            actor_info_list: root,
        };
        let parsed = parse_available_actor_identifiers(&pkt);
        assert_eq!(
            parsed,
            vec![ActorIdentifierInfo {
                id: "minecraft:zombie".into(),
                runtime_id: Some(32),
                base_id: None,
                has_spawn_egg: true,
                summonable: true,
            }]
        );
    }

    #[test]
    fn json_to_nbt_map_converts_nested_values_and_rejects_non_objects() {
        assert!(json_to_nbt_map(&json!([1, 2, 3])).is_err());
        let map = json_to_nbt_map(&json!({
            "id": "Sign",
            "x": 10,
            "isWaxed": true,
            "Text": "Hello"
        }))
        .unwrap();
        assert_eq!(map.get("id"), Some(&nbtx::Value::String("Sign".into())));
        assert_eq!(map.get("x"), Some(&nbtx::Value::Int(10)));
        assert_eq!(map.get("isWaxed"), Some(&nbtx::Value::Byte(1)));
        assert_eq!(map.get("Text"), Some(&nbtx::Value::String("Hello".into())));
    }

    #[test]
    fn raycast_blocks_and_actors_returns_closest_hit_and_face() {
        let mut world = subchunk::BlockWorld::default();
        world.start_game(true);
        let air = subchunk::decode(&[9, 1, 4, 1, 191, 251, 221, 192, 4]).unwrap();
        world.insert(0, 0, 4, 0, air).unwrap();
        // Place solid stone at (0, 65, 3) (south of origin looking +Z at yaw=0)
        world.update(0, 65, 3, 0, 3727763636);
        let dir = look_vector(0.0, 0.0);
        let hit = raycast_blocks(&world, (0.5, 65.5, 0.5), dir, 5.0).expect("block hit");
        assert_eq!(hit.position, [0, 65, 3]);
        assert_eq!(hit.face, 2); // north face (-Z) when ray travels +Z
        assert!((hit.distance - 2.5).abs() < 0.01);

        let mut actors = Actors::default();
        actors.insert(RemoteActor {
            runtime_id: 99,
            unique_id: 99,
            kind: "minecraft:pig".into(),
            feet: (0.5, 64.8, 2.0),
            velocity: (0.0, 0.0, 0.0),
            yaw: 0.0,
            health: Some(10.0),
            max_health: Some(10.0),
            scale: 1.0,
            bb_width: None,
            bb_height: None,
        });
        let actor_hit = raycast_actors(actors.iter(), (0.5, 65.5, 0.5), dir, 5.0).expect("actor hit");
        assert_eq!(actor_hit.0, 99);
        assert!(actor_hit.3 < hit.distance);
    }

    #[test]
    fn visible_block_target_requires_line_of_sight_within_three_blocks() {
        const STONE: u32 = 3727763636;
        let mut world = subchunk::BlockWorld::default();
        world.start_game(true);
        let air = subchunk::decode(&[9, 1, 4, 1, 191, 251, 221, 192, 4]).unwrap();
        world.insert(0, 0, 4, 0, air).unwrap();
        let eye = (0.5, 65.62, 0.5);

        // Third block ahead: near face at 2.5 (center is just over 3.0) is reachable.
        world.update(3, 65, 0, 0, STONE);
        let (hit, point) = visible_block_target(&world, eye, [3, 65, 0], Some(4), MINING_REACH).expect("visible");
        assert_eq!(hit.position, [3, 65, 0]);
        assert_eq!(hit.face, 4);
        assert!(hit.distance <= MINING_REACH);
        assert!((point[0] - 3.0).abs() < 1e-4);
        assert!(!mining_target_lost(&world, eye, ([3, 65, 0], 4)));

        // Fourth block ahead (near face at 3.5) is out of reach but still visible farther.
        world.update(3, 65, 0, 0, 0);
        world.update(4, 65, 0, 0, STONE);
        assert!(visible_block_target(&world, eye, [4, 65, 0], Some(4), MINING_REACH).is_none());
        assert!(visible_block_target(&world, eye, [4, 65, 0], Some(4), 16.0).is_some());
        assert!(mining_target_lost(&world, eye, ([4, 65, 0], 4)));

        // A block hidden behind another block is not a mining target.
        world.update(1, 65, 0, 0, STONE);
        world.update(2, 65, 0, 0, STONE);
        world.update(1, 64, 0, 0, STONE);
        world.update(1, 66, 0, 0, STONE);
        world.update(2, 66, 0, 0, STONE);
        world.update(2, 64, 0, 0, STONE);
        world.update(2, 65, 1, 0, STONE);
        world.update(2, 65, -1, 0, STONE);
        assert!(visible_block_target(&world, eye, [1, 65, 0], Some(4), MINING_REACH).is_some());
        assert!(visible_block_target(&world, eye, [2, 65, 0], Some(4), MINING_REACH).is_none());
        assert!(visible_block_target(&world, eye, [2, 65, 0], None, 16.0).is_none());

        // An adjacent block whose only exposed face is visible gets aimed at that face.
        world.update(1, 65, 0, 0, 0);
        let (hit, _) = visible_block_target(&world, eye, [2, 65, 0], Some(1), MINING_REACH).expect("west face visible");
        assert_eq!((hit.position, hit.face), ([2, 65, 0], 4));

        // Already-broken blocks do not count as lost.
        world.update(2, 65, 0, 0, 0);
        assert!(!mining_target_lost(&world, eye, ([2, 65, 0], 4)));
        assert!((block_aabb_distance(eye, [3, 65, 0], &[[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]]) - 2.5).abs() < 1e-4);
    }

    #[test]
    fn sprint_and_sneak_flags_emit_start_and_stop_transitions() {
        let state = physics::VerticalMotion::from_eye_position((0.5, 65.62, 0.5));
        let mut input = standing_input((0.0, 0.0), state, state, 1, true, false);
        apply_sprint_sneak_input(&mut input, true, false, false, false);
        assert!(input.input_data.contains(&PlayerAuthInputData::Sprinting));
        assert!(input.input_data.contains(&PlayerAuthInputData::StartSprinting));
        assert!(!input.input_data.contains(&PlayerAuthInputData::StopSprinting));

        let mut stop_input = standing_input((0.0, 0.0), state, state, 2, true, false);
        apply_sprint_sneak_input(&mut stop_input, false, true, true, false);
        assert!(stop_input.input_data.contains(&PlayerAuthInputData::StopSprinting));
        assert!(stop_input.input_data.contains(&PlayerAuthInputData::StartSneaking));
        assert!(stop_input.input_data.contains(&PlayerAuthInputData::Sneaking));
    }

    #[test]
    fn shape_aware_raycast_misses_upper_half_of_bottom_slab_and_hits_lower_half() {
        let mut world = subchunk::BlockWorld::default();
        world.start_game(true);
        let air = subchunk::decode(&[9, 1, 4, 1, 191, 251, 221, 192, 4]).unwrap();
        world.insert(0, 0, 4, 0, air).unwrap();
        // Bottom oak slab (2747170404) at (0, 65, 3) and stone behind it at (0, 65, 4)
        world.update(0, 65, 3, 0, 2747170404);
        world.update(0, 65, 4, 0, 3727763636);

        let dir = look_vector(0.0, 0.0);
        // Ray at y=65.75 passes over the bottom slab [0..0.5] and hits stone at z=4
        let over = raycast_blocks(&world, (0.5, 65.75, 0.5), dir, 6.0).expect("stone hit");
        assert_eq!(over.position, [0, 65, 4]);

        // Ray at y=65.25 hits the bottom slab at z=3
        let slab = raycast_blocks(&world, (0.5, 65.25, 0.5), dir, 6.0).expect("slab hit");
        assert_eq!(slab.position, [0, 65, 3]);
        assert_eq!(slab.face, 2);

        // Partial placement accepts clicking top of bottom slab (cy = 0.5)
        assert!(placement_transaction_partial(
            [0, 65, 3], 1, [0.5, 0.5, 0.5], 0, empty_stack(), 2747170404, (0.5, 66.62, 0.5)
        ).is_ok());
    }

    #[test]
    fn sneaking_uses_crouch_height_and_prevents_stepping_off_a_ledge() {
        struct LowCeilingAndLedge;
        impl physics::CollisionWorld for LowCeilingAndLedge {
            fn block(&self, x: i32, y: i32, z: i32) -> physics::BlockCollision {
                if y == 0 && z <= 0 {
                    physics::BlockCollision::Solid
                } else if y == 2 && z == 0 && x == 0 {
                    // Bottom half of y=2 blocks ceiling at y=2.5? Here bottom is y=2.0 -> gap y=1.0..2.0 (1.0)
                    // Wait: use TopSlab at y=2 -> span [0.5, 1.0], ceiling bottom = 2.5 => gap height 1.5!
                    physics::BlockCollision::TopSlab
                } else if y == 2 && z == -1 {
                    // Wait: TopSlab at y=2 gives bottom y=2.5 (1.5 height from feet y=1.0).
                    physics::BlockCollision::Air
                } else {
                    physics::BlockCollision::Air
                }
            }
        }
        let standing = physics::VerticalMotion {
            feet: (0.5, 1.0, -0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: true,
        };
        let mut into_low = standing;
        into_low.feet.2 = 0.2;
        // Standing clips at the low ceiling; sneaking (1.5 tall) clears it.
        let (standing_clip, standing_moved) =
            choose_standing_step_with_sneak(standing, into_low, &LowCeilingAndLedge, false, false).unwrap();
        assert!(standing_moved);
        assert!(standing_clip.feet.2 > standing.feet.2);
        assert!(standing_clip.feet.2 < into_low.feet.2);
        assert!(choose_standing_step_with_sneak(standing, into_low, &LowCeilingAndLedge, true, false).unwrap().1);

        // Moving past ledge z=1 while sneaking on ground does not step off edge
        let near_edge = physics::VerticalMotion {
            feet: (0.5, 1.0, 1.25),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: true,
        };
        let mut off_ledge = near_edge;
        off_ledge.feet.2 = 1.45; // footprint [1.15..1.75], well past z<=0 edge [..1.0]
        let (clamped, moved) = choose_standing_step_with_sneak(near_edge, off_ledge, &LowCeilingAndLedge, true, false).unwrap();
        assert!(!moved);
        assert_eq!(clamped.feet.2, near_edge.feet.2);
    }

    #[test]
    fn ballistic_aim_leads_moving_ender_dragon_and_raycast_hits_huge_aabb() {
        let mut actors = Actors::default();
        actors.insert(RemoteActor {
            runtime_id: 500,
            unique_id: 500,
            kind: "minecraft:ender_dragon".into(),
            feet: (20.0, 80.0, 0.0),
            velocity: (0.0, 0.0, 0.6),
            yaw: 0.0,
            health: Some(200.0),
            max_health: Some(200.0),
            scale: 1.0,
            bb_width: None,
            bb_height: None,
        });
        let dragon = actors.get(500).unwrap();
        // AABB extends 4 blocks around center -> eye at (15.5, 82.0, 0.0) has distance_sq to AABB <= 0.25 (hittable!)
        assert!(dragon.distance_squared_to_aabb((15.5, 82.0, 0.0)) <= 0.3);
        let dir = look_vector(0.0, 270.0); // look +X toward (20, 82, 0)
        let hit = raycast_actors(actors.iter(), (14.0, 82.0, 0.0), dir, 10.0).expect("hit dragon wing");
        assert_eq!(hit.0, 500);
        assert!(hit.3 <= 2.1);
    }

    #[test]
    fn horizontal_drive_moves_through_known_water_without_marking_collision_blocked() {
        struct Water;
        impl physics::CollisionWorld for Water {
            fn block(&self, _x: i32, y: i32, _z: i32) -> BlockCollision {
                match y {
                    64 => BlockCollision::Solid,
                    65 => BlockCollision::Fluid,
                    _ => BlockCollision::Air,
                }
            }
        }

        let current = VerticalMotion {
            feet: (0.5, 65.0, 0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: true,
        };
        let mut proposed = current;
        proposed.feet.0 += DRIVE_STEP;

        let (next, moved) = choose_standing_step(current, proposed, &Water).unwrap();
        assert!(moved);
        assert!(next.feet.0 > current.feet.0);
        assert_eq!(next.feet.1, current.feet.1);
    }

    #[test]
    fn horizontal_drive_moves_through_registry_tall_grass() {
        const TALL_GRASS_LOWER: u32 = 4_175_527_249;
        let mut world = subchunk::BlockWorld::default();
        world.start_game(true);
        let air = subchunk::decode(&[9, 1, 4, 1, 191, 251, 221, 192, 4]).unwrap();
        world.insert(0, 0, 4, 0, air).unwrap();
        for x in 0..=2 {
            world.update(x, 64, 0, 0, 3_727_763_636); // grass-block floor
        }
        world.update(1, 65, 0, 0, TALL_GRASS_LOWER);

        let current = VerticalMotion {
            feet: (0.5, 65.0, 0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: true,
        };
        let mut proposed = current;
        proposed.feet.0 += DRIVE_STEP;

        let (next, moved) = choose_standing_step(current, proposed, &world).unwrap();
        assert!(moved);
        assert!(next.feet.0 > current.feet.0);
        assert_eq!(world.block(1, 65, 0), BlockCollision::Air);
    }

    #[test]
    fn fence_collision_blocks_horizontal_walk_and_recovers_from_edge_penetration() {
        // Unconnected oak_fence state hash in vanilla-2225.json (shape 87: [0.375, 0, 0.375, 0.625, 1.5, 0.625]).
        const OAK_FENCE_HASH: u32 = 425458381;
        let mut world = subchunk::BlockWorld::default();
        world.start_game(true);
        let air = subchunk::decode(&[9, 1, 4, 1, 191, 251, 221, 192, 4]).unwrap();
        world.insert(0, 0, 4, 0, air).unwrap();
        for x in 0..=3 {
            for z in 0..=3 {
                world.update(x, 64, z, 0, 3727763636); // stone floor
            }
        }
        world.update(1, 65, 2, 0, OAK_FENCE_HASH);
        assert!(matches!(world.block(1, 65, 2), BlockCollision::Shape(_)));

        // Movement clips to the fence's real collision edge instead of stopping
        // one whole drive tick early, then reports blocked on the following tick.
        let mut state = VerticalMotion {
            feet: (1.5, 65.0, 1.9),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: true,
        };
        let mut into_fence = state;
        into_fence.feet.2 += DRIVE_STEP;
        let (at_edge, moved) = choose_standing_step(state, into_fence, &world).unwrap();
        assert!(moved);
        assert!((at_edge.feet.2 - 2.075).abs() < 0.001);
        let mut further_into_fence = at_edge;
        further_into_fence.feet.2 += DRIVE_STEP;
        let (blocked, moved) = choose_standing_step(at_edge, further_into_fence, &world).unwrap();
        assert!(!moved);
        assert_eq!(blocked.feet, at_edge.feet);

        // Even if server correction or float rounding leaves feet slightly overlapping the fence,
        // choose_standing_step nudges cleanly clear rather than returning None and stalling tick().
        state.feet.2 = 2.07505;
        let (recovered, _) = choose_standing_step(state, state, &world).unwrap();
        assert!(body_clear_with_height(recovered.feet, &world, physics::STANDING_HEIGHT).is_some());
        assert!(recovered.feet.2 + physics::PLAYER_HALF_WIDTH <= 2.375);

        // Landing from above rests on top of the 1.5-tall fence (y = 66.5).
        let mut above = VerticalMotion {
            feet: (1.5, 67.2, 2.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: false,
        };
        for _ in 0..30 {
            above = choose_standing_step(above, above, &world).unwrap().0;
        }
        assert!(above.on_ground);
        assert_eq!(above.feet.1, 66.5);
    }

    #[test]
    fn compute_look_angles_returns_pitch_then_yaw_and_matches_look_vector() {
        let eye = (0.5, 65.62, 0.5);
        for target in [
            (0.5, 65.62, 4.5),   // +Z (south) -> pitch 0, yaw 0
            (4.5, 65.62, 0.5),   // +X (east) -> pitch 0, yaw 270
            (0.5, 65.62, -3.5),  // -Z (north) -> pitch 0, yaw 180
            (-3.5, 65.62, 0.5),  // -X (west) -> pitch 0, yaw 90
            (2.5, 68.62, 2.5),   // elevated diagonal
        ] {
            let (pitch, yaw) = compute_look_angles(eye, target);
            assert!((-90.0..=90.0).contains(&pitch), "pitch {pitch} out of range");
            assert!((0.0..360.0).contains(&yaw), "yaw {yaw} out of range");
            let dir = look_vector(pitch, yaw);
            let dx = target.0 - eye.0;
            let dy = target.1 - eye.1;
            let dz = target.2 - eye.2;
            let len = (dx * dx + dy * dy + dz * dz).sqrt();
            assert!((dir.0 - dx / len).abs() < 1e-4);
            assert!((dir.1 - dy / len).abs() < 1e-4);
            assert!((dir.2 - dz / len).abs() < 1e-4);
        }
    }

    #[test]
    fn mining_aim_target_faces_block_and_skips_coincident_eye() {
        let eye = (0.5, 65.62, 0.5);
        let target = mine_aim_target(eye, [2, 65, 0]).unwrap();
        let (pitch, yaw) = compute_look_angles(eye, (target[0], target[1], target[2]));
        assert!((-90.0..=90.0).contains(&pitch));
        assert!((yaw - 270.0).abs() < 0.5, "expected yaw ~270 (+X), got {yaw}");
        assert!(mine_aim_target((2.5, 65.5, 0.5), [2, 65, 0]).is_none());
    }

    #[test]
    fn diagonal_walk_into_wall_slides_full_speed_along_open_axis() {
        struct WallWorld;
        impl physics::CollisionWorld for WallWorld {
            fn block(&self, x: i32, y: i32, _z: i32) -> physics::BlockCollision {
                if y <= 63 || (x >= 1 && y <= 65) {
                    physics::BlockCollision::Solid
                } else {
                    physics::BlockCollision::Air
                }
            }
        }
        let world = WallWorld;
        let current = physics::VerticalMotion {
            feet: (0.65, 64.0, 0.5),
            velocity_y: 0.0,
            velocity_xz: (0.0, 0.0),
            on_ground: true,
        };
        let mut proposed = current;
        proposed.feet.0 += 0.15;
        proposed.feet.2 += 0.15;

        let (next, moving) =
            choose_standing_step_with_sneak(current, proposed, &world, false, false)
                .expect("diagonal slide should succeed");
        assert!(moving);
        // X must clip cleanly up against the wall face (1.0 - 0.3 = 0.7)
        assert!(next.feet.0 > 0.69 && next.feet.0 <= 0.7001, "x={}", next.feet.0);
        // Z must slide the FULL +0.15 along the wall without being truncated by X's clip!
        assert!(
            (next.feet.2 - 0.65).abs() < 1e-4,
            "expected full Z slide to 0.65, got {}",
            next.feet.2
        );
    }

    #[test]
    fn diagonal_jump_onto_one_block_ledge_does_not_stick() {
        struct LedgeWorld;
        impl physics::CollisionWorld for LedgeWorld {
            fn block(&self, x: i32, y: i32, _z: i32) -> physics::BlockCollision {
                if y <= 63 || (x >= 1 && y == 64) {
                    physics::BlockCollision::Solid
                } else {
                    physics::BlockCollision::Air
                }
            }
        }
        let world = LedgeWorld;
        let mut state = physics::VerticalMotion {
            feet: (0.69, 64.0, 0.5),
            velocity_y: physics::JUMP_VELOCITY,
            velocity_xz: (0.0, 0.0),
            on_ground: true,
        };
        let mut landed_on_ledge = false;
        for tick in 0..16 {
            let mut proposed = state;
            proposed.feet.0 += 0.15;
            proposed.feet.2 += 0.15;
            let jumping = tick == 0;
            let (next, moving) =
                choose_standing_step_with_sneak(state, proposed, &world, false, jumping)
                    .expect("jump tick should succeed");
            assert!(moving, "tick {tick} should keep moving diagonally while jumping");
            state = next;
            if state.on_ground && state.feet.1 >= 64.99 && state.feet.0 > 0.75 {
                landed_on_ledge = true;
                break;
            }
        }
        assert!(
            landed_on_ledge,
            "player failed to climb 1-block ledge diagonally: final state = {state:?}"
        );
        assert!(state.feet.2 > 1.5, "should keep sliding along Z while climbing: z={}", state.feet.2);
    }

    #[test]
    fn decode_start_game_v2259_tail_parses_live_1_26_70_wire_bytes() {
        // Exact 10-byte tail captured from a live Bedrock 1.26.70 (V2259) Friend World:
        // server_join_information=Some(None, None, None, Some(enabled=true)), 4 empty strings.
        let tail = [0x01u8, 0x00, 0x00, 0x00, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00];
        let mut cur = std::io::Cursor::new(tail.as_slice());
        let (join_info, server_id, scenario_id, world_id, owner_id) =
            decode_start_game_v2259_tail(&mut cur).expect("decode live V2259 StartGame tail");
        assert_eq!(cur.position() as usize, tail.len());
        let join = join_info.expect("server_join_information present");
        assert!(join.gathering_join_info.is_none());
        assert!(join.store_entry_point_info.is_none());
        assert!(join.presence_info.is_none());
        assert_eq!(join.managed_chat_join_info.and_then(|m| m.enabled), Some(true));
        assert!(server_id.is_empty());
        assert!(scenario_id.is_empty());
        assert!(world_id.is_empty());
        assert!(owner_id.is_empty());
    }
}
