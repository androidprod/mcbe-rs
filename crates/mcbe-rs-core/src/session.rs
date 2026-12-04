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
use bedrock::network::tokio::Connection;
use bedrock::protocol::v662::enums::{GameType, InputMode, PlayerActionType};
use bedrock::protocol::v662::types::{ActorRuntimeID, BlockPos, InventoryTransaction, InventoryTransactionData, ItemUseTransactionWithActions};
use bedrock::protocol::v827::enums::PredictionType;
use bedrock::protocol::v2168::enums::PlayerPositionMode;
use bedrock::protocol::v2168::enums::{NewInteractionModel, PlayerAuthInputData};
use bedrock::protocol::v2168::packets::MovePlayerPacket;
use bedrock::protocol::v2168::packets::ResourcePackClientResponsePacket;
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
const SNEAK_STEP: f32 = 1.295 / 20.0;

struct Navigation {
    path: Vec<[i32; 3]>,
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
}

fn terrain_eye_position(
    standing_mode: bool,
    current: physics::VerticalMotion,
    server_position: (f32, f32, f32),
) -> (f32, f32, f32) {
    if standing_mode { current.eye_position() } else { server_position }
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

    fn observe(&mut self, packet: &Protocol) -> Option<bool> {
        match packet {
            Protocol::SetPlayerGameTypePacket(p) => self.player = Some(p.player_game_type.clone()),
            Protocol::SetDefaultGameTypePacket(p) => self.world = Some(p.default_game_type.clone()),
            _ => return None,
        }
        Some(self.standing())
    }

    fn standing(&self) -> bool {
        let mode = match self.player.as_ref() {
            Some(GameType::Default) => self.world.as_ref(),
            other => other,
        };
        matches!(mode, Some(GameType::Survival | GameType::Adventure))
    }

    fn name(&self) -> Option<&'static str> {
        let mode = match self.player.as_ref() {
            Some(GameType::Default) => self.world.as_ref(),
            other => other,
        }?;
        Some(match mode {
            GameType::Survival => "survival",
            GameType::Creative => "creative",
            GameType::Adventure => "adventure",
            GameType::Spectator => "spectator",
            _ => "unknown",
        })
    }
}

/// A logged-in session. Packets received alongside login success are retained.
pub struct Session {
    connection: Connection<Protocol>,
    pending: VecDeque<Protocol>,
    pack_phase: PackPhase,
    world_init: WorldInit,
    blocks: subchunk::BlockWorld,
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
    prev_sprinting: bool,
    prev_sneaking: bool,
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
    mining_expires_at: u64,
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
    events: EventCursor,
    lifecycle: Lifecycle,
    chat_identity: ChatIdentity,
}

pub use mcbe_rs_types::control::MovementProtocol;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum PackPhase {
    AwaitingInfo,
    AwaitingStack,
    Finished,
}

impl Session {
    /// Take ownership after login, retaining packets received in the same batch.
    pub(crate) fn new(
        connection: Connection<Protocol>,
        pending: VecDeque<Protocol>,
        chat_identity: ChatIdentity,
    ) -> Self {
        Self {
            connection,
            pending,
            pack_phase: PackPhase::AwaitingInfo,
            world_init: WorldInit::default(),
            blocks: subchunk::BlockWorld::default(),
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
            prev_sprinting: false,
            prev_sneaking: false,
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
            mining_expires_at: 0,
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
            self.pack_phase == PackPhase::Finished,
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
                self.drive = None;
                self.walk_x = matches!(command, ClientCommand::WalkX(_));
                self.walk_distance_z = Some(distance);
                self.walk_goal_z = None;
                self.walk_blocked = false;
            }
            ClientCommand::StopWalking => {
                self.cancel_navigation();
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
            .map(|m| m.eye_position())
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
            .map(|m| m.eye_position())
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
            .map(|m| m.eye_position())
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

    /// Last locally simulated standing position, or None until movement starts.
    pub fn simulated_position(&self) -> Option<physics::VerticalMotion> {
        self.motion
    }

    /// Iterate over tracked server entities without including the local player.
    pub fn remote_actors(&self) -> impl Iterator<Item = &RemoteActor> {
        self.actors.iter()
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
        let eye = self.interaction_eye()?;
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

    fn interaction_eye(&self) -> Result<(f32, f32, f32)> {
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        self.motion.map(|motion| motion.eye_position())
            .or_else(|| self.player().map(|player| player.position))
            .context("player position is unavailable")
    }

    /// Queue an empty-hand mining action for the next PlayerAuthInput tick.
    pub fn mine(&mut self, phase: MinePhase, position: [i32; 3], face: u8) -> Result<()> {
        let target = (position, face);
        if phase == MinePhase::Abort && self.mining_target != Some(target) {
            return Ok(());
        }
        let eye = self.interaction_eye()?;
        ensure!(self.supports_mining(), "mining requires survival/adventure PlayerAuthInput");
        ensure!(face < 6, "invalid block face");
        ensure!(self.block_actions.len() < 16, "mining command queue is full");
        if phase != MinePhase::Abort {
            let [x, y, z] = position;
            let center = (x as f32 + 0.5, y as f32 + 0.5, z as f32 + 0.5);
            ensure!(distance_squared(eye, center) <= 36.0, "block is out of reach");
        }
        let action = match phase {
            MinePhase::Start => {
                ensure!(self.mining_target.is_none(), "abort the current mining target first");
                self.mining_target = Some(target);
                self.mining_expires_at = self.client_tick.saturating_add(700);
                PlayerActionType::StartDestroyBlock
            }
            MinePhase::Abort | MinePhase::Finish => {
                ensure!(self.mining_target == Some(target), "mining target has changed");
                self.mining_target = None;
                if phase == MinePhase::Abort { PlayerActionType::AbortDestroyBlock }
                else { PlayerActionType::PredictDestroyBlock }
            }
        };
        self.block_actions.push(block_action(action, target));
        Ok(())
    }

    /// Whether the current movement mode can carry mining requests.
    pub fn supports_mining(&self) -> bool {
        self.standing_mode && !self.world_init.possibly_flying()
            && self.movement_protocol == MovementProtocol::PlayerAuthInput
    }

    /// Send a main-hand swing and attack transaction against a tracked actor.
    pub async fn attack(&mut self, runtime_id: u64) -> Result<()> {
        self.entity_interaction(runtime_id, 1, Some(SwingSource::Attack))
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
                && actor.distance_squared_to_aabb(eye) <= 9.0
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
        self.interaction_eye()?;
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
        let active = now.saturating_duration_since(drive.received) <= Duration::from_millis(400);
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
        let eye = self.interaction_eye()?;
        let actor = self.actors.get(runtime_id).context("actor is no longer tracked")?;
        let (hw, h) = actor.dimensions();
        ensure!(actor.distance_squared_to_aabb(eye) <= 36.0, "actor is out of reach");
        let click_pos = (
            eye.0.clamp(actor.feet.0 - hw, actor.feet.0 + hw) - actor.feet.0,
            eye.1.clamp(actor.feet.1, actor.feet.1 + h) - actor.feet.1,
            eye.2.clamp(actor.feet.2 - hw, actor.feet.2 + hw) - actor.feet.2,
        );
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
        let eye = self.interaction_eye()?;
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
        let eye = self.interaction_eye()?;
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
        self.standing_mode.then(|| {
            let mut vitals = self.world_init.vitals;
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
        self.motion
            .or_else(|| self.world_init.player.map(|p| physics::VerticalMotion::from_eye_position(p.position)))
            .map(|m| m.aabb(self.sneaking))
    }

    /// Last difficulty received in a SetDifficulty packet, if any.
    pub fn difficulty(&self) -> Option<u32> {
        self.world_init.difficulty
    }

    /// Whether received ability layers unanimously permit flight.
    /// `None` means no value was received or the layers disagree.
    /// This does not enable flight movement.
    pub fn may_fly(&self) -> Option<bool> {
        self.world_init.unanimous_ability(1 << 10)
    }

    /// Whether received ability layers unanimously report flying.
    /// `None` means no value was received or the layers disagree.
    pub fn flying(&self) -> Option<bool> {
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
        self.interaction_eye()?;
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
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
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
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        if item.is_none() && recipe_network_id.is_none() {
            let recipes = self.inventory.recipes_summary(filter);
            return Ok(json!({
                "recipes": recipes,
                "count": recipes.len(),
            }));
        }
        let crafts = count.unwrap_or(1);
        let (request_id, packet, meta) = self.inventory.begin_craft(
            item,
            recipe_network_id,
            crafts,
            destination_slot.map(usize::from),
        )?;
        if let Err(error) = self.connection.send(&[packet]).await {
            self.inventory.move_send_uncertain(request_id);
            self.lifecycle.fail();
            return Err(error).context("sending craft request");
        }
        Ok(meta)
    }

    /// Unified equipment command supporting main hand, offhand, and armor slots.
    pub async fn equip_item(
        &mut self,
        slot: Option<u8>,
        item: Option<&str>,
        target: Option<EquipTarget>,
        hotbar_slot: Option<u8>,
    ) -> Result<Value> {
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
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
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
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
            subchunk::is_chunk_in_4x4(x, z, eye.0, eye.2)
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

    /// Return scoreboard displays and scores replicated to this client.
    pub fn scoreboard(&self, objective: Option<&str>) -> Value {
        self.scoreboard.snapshot(objective)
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
        self.transfer_inventory(from, to, None).await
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

    /// Move equipped armor or the offhand item into an empty inventory slot.
    pub async fn unequip_item(&mut self, target: EquipTarget, slot: u8) -> Result<i32> {
        let from = match target {
            EquipTarget::Head => TransferSlot::Armor(ArmorSlot::Head),
            EquipTarget::Torso => TransferSlot::Armor(ArmorSlot::Torso),
            EquipTarget::Legs => TransferSlot::Armor(ArmorSlot::Legs),
            EquipTarget::Feet => TransferSlot::Armor(ArmorSlot::Feet),
            EquipTarget::Offhand => TransferSlot::Offhand,
            EquipTarget::MainHand => bail!("select an empty hotbar slot to clear the main hand"),
        };
        self.send_slot_transfer(from, TransferSlot::Inventory(usize::from(slot)), None).await
    }

    async fn send_slot_transfer(&mut self, from: TransferSlot, to: TransferSlot, count: Option<u8>) -> Result<i32> {
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        let (id, packet) = self.inventory.begin_transfer(from, to, count)
            .context("inventory move unavailable or invalid")?;
        if let Err(error) = self.connection.send(&[packet]).await {
            self.inventory.move_send_uncertain(id);
            self.lifecycle.fail();
            return Err(error).context("sending inventory move");
        }
        Ok(id)
    }

    /// Queue a main-hand placement against a known server block (full, slab, stair, or replaceable).
    pub fn place_block(&mut self, position: [i32; 3], face: u8, click: [f32; 3], slot: u8) -> Result<()> {
        let eye = self.interaction_eye()?;
        ensure!(self.supports_mining(), "placement requires survival/adventure PlayerAuthInput");
        ensure!(slot == self.inventory.selected, "selected hotbar slot has changed");
        ensure!(self.placement.as_ref().is_none_or(|pending| pending.queued_at.elapsed() > Duration::from_millis(500)),
            "another placement is pending");
        let block = self.inventory.equipment(slot).context("inventory not received")?;
        ensure!(block.id != 0 && block.block_runtime_id != 0, "selected item is not a block");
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
        self.placement = Some(PendingPlacement { transaction, queued_at: Instant::now() });
        Ok(())
    }

    /// Equip a hotbar slot with its server-provided item descriptor.
    pub async fn select_hotbar(&mut self, slot: u8) -> Result<()> {
        self.lifecycle.ensure_active()?;
        ensure!(self.world_init.initialized && !self.is_respawning(), "world is not ready");
        let item = self.inventory.equipment(slot).context("invalid slot or inventory not received")?;
        if self.inventory.selected == slot {
            return Ok(());
        }
        let player = self.player().context("player is unavailable")?;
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
        self.placement = None;
        Ok(())
    }

    /// Explain when standing-mode driving cannot operate on this server.
    pub fn drive_unavailable_reason(&self) -> Option<&'static str> {
        if !self.world_init.initialized {
            Some("initializing")
        } else if !self.blocks.uses_hashed_ids() {
            Some("numeric_block_ids")
        } else if !self.standing_mode {
            Some("game_mode")
        } else if self.world_init.possibly_flying() {
            Some("flying")
        } else {
            None
        }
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
        self.cancel_navigation();
        self.vertical_drive = None;
        self.walk_distance_z = None;
        self.walk_goal_z = None;
        self.drive = (x != 0.0 || z != 0.0).then(|| ((x, z), Instant::now()));
        self.sneaking = sneak;
        self.sprinting = sprint && !sneak && (x != 0.0 || z != 0.0);
        if self.drive.is_none() {
            self.walk_blocked = false;
        }
        Ok(())
    }

    /// Request a mode transition; the server remains responsible for validating the action.
    pub async fn set_locomotion(&mut self, mode: Locomotion, enabled: bool) -> Result<()> {
        self.interaction_eye()?;
        ensure!(self.movement_protocol == MovementProtocol::PlayerAuthInput
            && self.teleport_ack.is_none() && self.mounted_on.is_none(), "locomotion control is unavailable");
        let player = self.player().context("player is unavailable")?;
        let motion = self.motion.unwrap_or_else(|| physics::VerticalMotion::from_eye_position(player.position));
        let flag = match (mode, enabled) {
            (Locomotion::Flight, true) => {
                ensure!(self.may_fly() == Some(true), "the server has not granted flight");
                PlayerAuthInputData::StartFlying
            }
            (Locomotion::Flight, false) => PlayerAuthInputData::StopFlying,
            (Locomotion::Swim, true) => PlayerAuthInputData::StartSwimming,
            (Locomotion::Swim, false) => PlayerAuthInputData::StopSwimming,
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
        let mut input = standing_input(self.look.unwrap_or(player.rotation), motion, motion, self.client_tick, false, false);
        input.input_data.push(flag);
        self.send_locomotion_input(input).await
    }

    async fn send_locomotion_input(&mut self, input: PlayerAuthInputPacket<Protocol>) -> Result<()> {
        if let Err(error) = self.connection.send(&[Protocol::PlayerAuthInputPacket(Box::new(input))]).await {
            self.lifecycle.fail();
            return Err(error).context("sending locomotion input");
        }
        self.client_tick = self.client_tick.saturating_add(1);
        Ok(())
    }

    /// Replace the short-lived movement intent for server-confirmed ability flight.
    pub fn drive_flight(&mut self, axes: [f32; 3], pitch: f32, yaw: f32) -> Result<()> {
        self.drive_vertical(VerticalMedium::Flight, axes, pitch, yaw)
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
        if self.movement_protocol != MovementProtocol::PlayerAuthInput || self.mounted_on.is_some() {
            return false;
        }
        let (x, y, z) = (x.floor() as i32, y.floor() as i32, z.floor() as i32);
        match medium {
            VerticalMedium::Flight => self.world_init.unanimous_ability(1 << 9) == Some(true),
            VerticalMedium::Swim => self.blocks.water_only(x, y, z),
            VerticalMedium::Climb => self.blocks.block(x, y, z) == physics::BlockCollision::Passable,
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
        let [x, y, z] = if now.saturating_duration_since(drive.received) <= Duration::from_millis(400) {
            drive.axes
        } else {
            [0.0; 3]
        };
        let norm = (x * x + y * y + z * z).sqrt().max(1.0);
        let speed = match drive.medium {
            VerticalMedium::Flight => 0.2,
            VerticalMedium::Swim => 0.12,
            VerticalMedium::Climb => 0.1,
        };
        let step = speed / norm;
        let proposed = (before.feet.0 + x * step, before.feet.1 + y * step, before.feet.2 + z * step);
        let moving = if drive.medium == VerticalMedium::Swim {
            body_clear_with_height(proposed, &SwimCollision(&self.blocks), physics::STANDING_HEIGHT).is_some()
        } else {
            body_clear_with_height(proposed, &self.blocks, physics::STANDING_HEIGHT).is_some()
        };
        if moving {
            next.feet = proposed;
        }
        let mut input = standing_input(self.look.unwrap_or(player.rotation), before, next, self.client_tick, moving, false);
        drive_input(&mut input, x, z, !moving && (x != 0.0 || z != 0.0));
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
        self.send_locomotion_input(input).await?;
        self.motion = Some(next);
        Ok(true)
    }

    fn ground_path(&self, target: [i32; 3]) -> Result<Option<Vec<[i32; 3]>>> {
        self.interaction_eye()?;
        let motion = self.motion.context("ground position has not been simulated")?;
        ensure!(self.standing_mode && !self.world_init.possibly_flying() && motion.on_ground,
            "ground pathfinding requires a standing player");
        let (x, y, z) = motion.feet;
        let start = [x.floor() as i32, y.round() as i32, z.floor() as i32];
        ensure!((y - y.round()).abs() <= 0.05, "ground pathfinding requires full-height support blocks");
        Ok(crate::navigation::flat_path(start, target, |cell| crate::navigation::walkable(&self.blocks, cell)))
    }

    /// Plan a route on known, level ground without changing movement.
    pub fn plan_path(&self, target: [i32; 3]) -> Result<Value> {
        let path = self.ground_path(target)?;
        Ok(json!({"found": path.is_some(), "target": target, "path": path}))
    }

    /// Begin following a route on the normal movement tick.
    pub fn navigate(&mut self, target: [i32; 3]) -> Result<Value> {
        let path = self.ground_path(target)?.context("no route on retained level ground")?;
        self.apply(ClientCommand::StopWalking)?;
        self.jump_pending = 0;
        self.sprinting = false;
        self.sneaking = false;
        self.navigation = Some(Navigation {
            path,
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

    fn step_navigation(&mut self, motion: physics::VerticalMotion, now: Instant) -> bool {
        let Some(route) = self.navigation.as_mut().filter(|route| route.status == "moving") else {
            return false;
        };
        let (x, y, z) = motion.feet;
        self.drive = None;
        while let Some(&[cx, cy, cz]) = route.path.get(route.next) {
            if (y - cy as f32).abs() > 0.2
                || !crate::navigation::walkable(&self.blocks, [cx, cy, cz])
                || !crate::navigation::walkable(&self.blocks, [x.floor() as i32, cy, z.floor() as i32])
            {
                route.status = "blocked";
                return true;
            }
            let dx = cx as f32 + 0.5 - x;
            let dz = cz as f32 + 0.5 - z;
            let distance = dx.hypot(dz);
            if distance <= 0.04 {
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
                return true;
            }
            let step = distance.max(DRIVE_STEP);
            self.drive = Some(((dx / step, dz / step), now));
            return true;
        }
        route.status = "arrived";
        true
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
                self.vertical_drive.is_some() || self.standing_mode && !self.world_init.possibly_flying(),
                current,
                player.position,
            );
            let center = (
                (x / 16.).floor() as i32,
                (y / 16.).floor() as i32,
                (z / 16.).floor() as i32,
            );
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
                self.blocks.retain_4x4(x, y, z);
            }
        }
        if let Some(drive) = self.vertical_drive && self.medium_available(drive.medium, current.feet)
        {
            self.cancel_navigation();
            return self.tick_vertical_drive(drive, player, current, now).await;
        }
        self.vertical_drive = None;
        if self.gliding() {
            self.cancel_navigation();
            return self.tick_glide(player, current).await;
        }
        if !self.standing_mode || self.world_init.possibly_flying() {
            self.cancel_navigation();
            return Ok(false);
        }
        let navigating = self.step_navigation(current, now);
        if let (Some(id), Some(aim)) = (self.tracked_entity, self.tracking_aim) {
            // Tracking may briefly lose the actor as it leaves the server's visibility range.
            let _ = self.look_at_actor(id, aim.lead_ticks, aim.speed, aim.gravity);
        }
        let coord = if self.walk_x {
            current.feet.0
        } else {
            current.feet.2
        };
        let rotation = self.look.unwrap_or(player.rotation);
        if self.drive.is_some_and(|(_, received)| received.elapsed() > Duration::from_millis(400)) {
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
        let requested_jump = self.jump_pending > 0;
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
        let effective_sneak = sneaking
            || (body_clear_with_height(current.feet, &self.blocks, physics::STANDING_HEIGHT).is_none()
                && body_clear_with_height(current.feet, &self.blocks, physics::SNEAKING_HEIGHT).is_some());
        let (next, moving, before) = if jump_now && current.on_ground {
            match choose_standing_step_with_sneak(base, proposed, &self.blocks, effective_sneak, true) {
                Some((next, moving)) => (next, moving, current),
                None => {
                    self.walk_blocked = true;
                    return Ok(false);
                }
            }
        } else {
            let Some((next, moving)) =
                choose_standing_step_with_sneak(base, proposed, &self.blocks, effective_sneak, false)
            else {
                self.walk_blocked = self.drive.is_some() || self.walk_goal_z.is_some();
                return Ok(false);
            };
            (next, moving, current)
        };
        let sneaking = effective_sneak;
        self.sneaking = effective_sneak;
        self.walk_blocked = !moving && !jump_now
            && (self.drive.is_some() || self.walk_goal_z.is_some_and(|goal| (goal - coord).abs() > 0.0001));
        let packet = match self.movement_protocol {
            MovementProtocol::PlayerAuthInput => {
                let mut input = standing_input(rotation, before, next, self.client_tick, moving, jump_now);
                if let Some(((x, z), _)) = self.drive {
                    drive_input(&mut input, x, z, self.walk_blocked);
                }
                apply_sprint_sneak_input(
                    &mut input,
                    sprinting,
                    self.prev_sprinting,
                    sneaking,
                    self.prev_sneaking,
                );
                let actions = if let Some(target) = self.mining_target
                    && self.block_actions.is_empty()
                {
                    let action = if self.client_tick >= self.mining_expires_at {
                        self.mining_target = None;
                        PlayerActionType::AbortDestroyBlock
                    } else {
                        PlayerActionType::ContinueDestroyBlock
                    };
                    vec![block_action(action, target)]
                } else {
                    std::mem::take(&mut self.block_actions)
                };
                if self.using_item.is_some_and(|(used_slot, started)| {
                    used_slot == self.inventory.selected && started.elapsed() < Duration::from_secs(5)
                }) {
                    input.input_data.push(PlayerAuthInputData::StartUsingItem);
                } else {
                    self.using_item = None;
                }
                if !actions.is_empty() {
                    input.input_data.push(PlayerAuthInputData::PerformBlockActions);
                    input.player_block_actions = Some(actions);
                }
                if let Some(PendingPlacement { mut transaction, queued_at }) = self.placement.take() {
                    let item = &transaction.item_use;
                    let pos = &item.block_position;
                    let eye = before.eye_position();
                    let (cx, cy, cz) = item.click_position;
                    if queued_at.elapsed() <= Duration::from_millis(500)
                        && distance_squared(eye, (pos.x as f32 + cx, pos.y as f32 + cy, pos.z as f32 + cz)) <= 36.0
                        && i32::from(self.inventory.selected) == item.hotbar_slot
                        && self.inventory.equipment(self.inventory.selected).is_some_and(|current| {
                            let queued = &item.held_item;
                            current.id == queued.id && current.net_id == queued.net_id
                                && current.stack_size == queued.stack_size && current.aux_value == queued.aux_value
                                && current.block_runtime_id == queued.block_runtime_id
                                && current.user_data_buffer == queued.user_data_buffer
                        })
                        && self.blocks.runtime_ids(pos.x, pos.y, pos.z).and_then(|ids| ids.first().copied())
                            == Some(item.block_runtime_id)
                    {
                        transaction.item_use.player_position = eye;
                        input.input_data.push(PlayerAuthInputData::PerformItemInteraction);
                        input.item_use_transaction = Some(transaction);
                    }
                }
                Protocol::PlayerAuthInputPacket(Box::new(input))
            }
            MovementProtocol::MovePlayer => {
                Protocol::MovePlayerPacket(Box::new(MovePlayerPacket {
                    player_runtime_id: ActorRuntimeID(player.runtime_id),
                    position: next.eye_position(),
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
        if let Err(error) = self
            .connection
            .send(&[packet])
            .await
            .context("sending player movement input")
        {
            self.lifecycle.fail();
            return Err(error);
        }
        self.client_tick = self.client_tick.saturating_add(1);
        self.motion = Some(next);
        self.prev_sprinting = sprinting;
        self.prev_sneaking = sneaking;
        if jump_now {
            self.jump_pending = 0;
        }
        Ok(true)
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
            let batch = self
                .connection
                .recv()
                .await
                .context("receiving Bedrock packets")?;
            self.pending.extend(batch);
        }
        // The CLI's 20 Hz timer may cancel recv(). Keep the packet queued
        // until every required async response has completed successfully.
        let packet = self.pending.front().expect("non-empty pending packets");
        // Disconnect must bypass world-init responses, even if a previous
        // packet left enough state to generate an initialization ACK.
        if let Protocol::DisconnectPacket(disconnect) = packet {
            self.lifecycle
                .disconnected(crate::lifecycle::disconnect_info_from_packet(disconnect));
            return Ok((self.pending.pop_front().expect("disconnect stays queued"), Vec::new()));
        }
        let mut pack_phase = self.pack_phase;
        if let Some(response) = pack_response(&mut pack_phase, packet)? {
            self.connection
                .send(&[response])
                .await
                .context("sending resource-pack response")?;
        }
        self.pack_phase = pack_phase;
        let mut world_init = self.world_init.clone();
        if let Some(responses) = world_init.response_batch(packet) {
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
        self.world_init = world_init;
        if matches!(packet, Protocol::UpdateAbilitiesPacket(_))
            && self.world_init.possibly_flying()
        {
            self.placement = None;
            self.motion = None;
            self.drive = None;
            self.walk_goal_z = None;
            self.walk_distance_z = None;
            self.walk_blocked = false;
            self.jump_pending = 0;
            self.mining_target = None;
            self.block_actions.clear();
        }
        let previous_inventory_response = self.inventory.last_response();
        self.inventory.observe(packet, self.world_init.player.map(|player| player.runtime_id));
        self.scoreboard.observe(packet);
        let mut events = if notify { self.actor_events(packet) } else { Vec::new() };
        if notify && let Some((request_id, success)) = self.inventory.last_response()
            && Some((request_id, success)) != previous_inventory_response
        {
            events.push(SessionEvent::InventoryRequestResult {
                request_id,
                success,
                synchronized: self.inventory.content_is_verified(),
            });
        }
        self.actors.observe(packet, self.world_init.player.map(|player| player.runtime_id));
        self.blocks.observe_block_update(packet);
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
                if !self.world_init.initialized
                    && self
                        .world_init
                        .player
                        .is_some_and(|p| p.runtime_id == respawn.player_runtime_id.0) =>
            {
                self.motion = None;
                self.walk_goal_z = None;
                self.walk_distance_z = None;
                self.walk_blocked = false;
                self.jump_pending = 0;
                self.mining_target = None;
                self.block_actions.clear();
                if let Some(player) = &mut self.world_init.player {
                    self.teleport_ack = None;
                    player.position = respawn.position;
                    self.actors.clear_effects_for(player.runtime_id);
                }
            }
            Protocol::SetPlayerGameTypePacket(_) | Protocol::SetDefaultGameTypePacket(_) => {
                self.placement = None;
                self.standing_mode = self.game_modes.observe(packet).unwrap_or(false);
                self.motion = None;
                self.drive = None;
                self.walk_goal_z = None;
                self.walk_distance_z = None;
                self.walk_blocked = false;
                self.jump_pending = 0;
                self.mining_target = None;
                self.block_actions.clear();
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
                motion.on_ground = correction.on_ground;
                self.motion = Some(motion);
                self.client_tick = self.client_tick.max(correction.tick);
            }
            Protocol::BiomeDefinitionListPacket(packet) => self.blocks.observe_biome_definitions(packet),
            Protocol::DimensionDataPacket(packet) => self.blocks.observe_dimensions(packet),
            Protocol::LevelChunkPacket(packet) if self.world_init.dimension == Some(packet.dimension_id) => {
                if self.world_init.player.is_some_and(|player| {
                    subchunk::is_chunk_in_4x4(
                        packet.chunk_position.x, packet.chunk_position.z,
                        player.position.0, player.position.2,
                    )
                }) {
                    self.blocks.observe_chunk_biomes(packet);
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
                        && !subchunk::is_chunk_in_4x4(x, z, px, pz)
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
            _ => return Vec::new(),
        };
        vec![event]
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
    let min_x = (x - physics::PLAYER_HALF_WIDTH).floor() as i32;
    let max_x = (x + physics::PLAYER_HALF_WIDTH).floor() as i32;
    let min_z = (z - physics::PLAYER_HALF_WIDTH).floor() as i32;
    let max_z = (z + physics::PLAYER_HALF_WIDTH).floor() as i32;
    let min_y = (y - 0.6).floor() as i32;
    let max_y = y.floor() as i32;
    for by in min_y..=max_y {
        for bx in min_x..=max_x {
            for bz in min_z..=max_z {
                let block = world.block(bx, by, bz);
                let mut found = false;
                if block
                    .intervals(x - bx as f32, z - bz as f32, |_, hi| {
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
    if (x_changed || z_changed)
        && allow_candidate(&proposed)
        && let Some(next) = walk_step_with_height(current, proposed, world, height)
    {
        return Some((next, true));
    }
    if x_changed || z_changed {
        let mut along_x = current;
        along_x.feet.0 = proposed.feet.0;
        let mut along_z = current;
        along_z.feet.2 = proposed.feet.2;
        let candidates = if (proposed.feet.0 - x).abs() >= (proposed.feet.2 - z).abs() {
            [along_x, along_z]
        } else {
            [along_z, along_x]
        };
        for candidate in candidates {
            if candidate.feet != current.feet
                && allow_candidate(&candidate)
                && let Some(next) = walk_step_with_height(current, candidate, world, height)
            {
                return Some((next, true));
            }
        }
    }
    // A wall or unknown destination must not stop normal stationary input
    // when the player's current position is still completely known.
    standing_step_with_height(current, world, height).map(|next| (next, false))
}

#[cfg(test)]
fn walk_step(
    current: physics::VerticalMotion,
    proposed: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
) -> Option<physics::VerticalMotion> {
    walk_step_with_height(current, proposed, world, physics::STANDING_HEIGHT)
}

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
    for bx in (x - physics::PLAYER_HALF_WIDTH).floor() as i32..=(x + physics::PLAYER_HALF_WIDTH).floor() as i32 {
        for bz in (z - physics::PLAYER_HALF_WIDTH).floor() as i32..=(z + physics::PLAYER_HALF_WIDTH).floor() as i32 {
            for by in y.floor() as i32..=(y + STEP_HEIGHT).floor() as i32 {
                match world.block(bx, by, bz) {
                    physics::BlockCollision::Air | physics::BlockCollision::Passable => {}
                    block => block.intervals(x - bx as f32, z - bz as f32, |_, top| {
                        let top = by as f32 + top;
                        if top <= y + STEP_HEIGHT {
                            step_top = step_top.max(top);
                        }
                    })?,
                }
            }
        }
    }
    if step_top - y <= 0.0001 {
        return None;
    }
    proposed.feet.1 = step_top;
    standing_step_with_height(proposed, world, height).filter(|next| next.on_ground)
}

fn body_clear_with_height(
    position: (f32, f32, f32),
    world: &impl physics::CollisionWorld,
    height: f32,
) -> Option<bool> {
    use physics::BlockCollision;
    let (x, feet_y, z) = position;
    if !x.is_finite() || !feet_y.is_finite() || !z.is_finite() {
        return None;
    }
    let x0 = (x - physics::PLAYER_HALF_WIDTH).floor() as i32;
    let x1 = (x + physics::PLAYER_HALF_WIDTH).floor() as i32;
    let z0 = (z - physics::PLAYER_HALF_WIDTH).floor() as i32;
    let z1 = (z + physics::PLAYER_HALF_WIDTH).floor() as i32;
    let y0 = (feet_y + 0.0001).floor() as i32;
    let y1 = (feet_y + height - 0.0001).floor() as i32;
    let mut passable = false;
    for x in x0..=x1 {
        for z in z0..=z1 {
            for y in y0..=y1 {
                match world.block(x, y, z) {
                    BlockCollision::Air => {}
                    BlockCollision::Passable => passable = true,
                    block => {
                        let mut overlaps = false;
                        block.intervals(
                            position.0 - x as f32,
                            position.2 - z as f32,
                            |lo, hi| {
                                overlaps |= feet_y + 0.0001 < y as f32 + hi
                                    && feet_y + height - 0.0001 > y as f32 + lo;
                            },
                        )?;
                        if overlaps {
                            return None;
                        }
                    }
                }
            }
        }
    }
    Some(passable)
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
    if current_passable && !current.on_ground {
        return None;
    }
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
                Some(false) => next.feet = destination,
                _ => {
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
    if next_passable && !next.on_ground {
        return None;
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
    (yaw, pitch)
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
                crate::registry::state(id).is_none_or(|s| s.name != "minecraft:air")
            }).or_else(|| list.first().copied())
        });
        let state = runtime_id.and_then(crate::registry::state);
        let name = state.map(|s| s.name.clone());
        let boxes = state
            .and_then(|s| crate::registry::boxes(s.shape))
            .map(|b| b.to_vec());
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
        if let Some(state) = crate::registry::state(id) {
            if matches!(
                state.name.as_str(),
                "minecraft:air"
                    | "minecraft:water"
                    | "minecraft:flowing_water"
                    | "minecraft:lava"
                    | "minecraft:flowing_lava"
                    | "minecraft:bubble_column"
            ) {
                continue;
            }
            if let Some(boxes) = crate::registry::boxes(state.shape)
                && !boxes.is_empty()
            {
                return Some(boxes.to_vec());
            }
            return Some(vec![[0.15, 0.0, 0.15, 0.85, 0.85, 0.85]]);
        }
    }
    match blocks.collision_for_ids(&ids) {
        physics::BlockCollision::Air | physics::BlockCollision::Unknown => None,
        physics::BlockCollision::BottomSlab => Some(vec![[0.0, 0.0, 0.0, 1.0, 0.5, 1.0]]),
        physics::BlockCollision::TopSlab => Some(vec![[0.0, 0.5, 0.0, 1.0, 1.0, 1.0]]),
        physics::BlockCollision::DirtPath => Some(vec![[0.0, 0.0, 0.0, 1.0, 0.9375, 1.0]]),
        physics::BlockCollision::Shape(shape) => crate::registry::boxes(shape).map(|b| b.to_vec()),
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
        player_position: after.eye_position(),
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

fn pack_response(phase: &mut PackPhase, packet: &Protocol) -> Result<Option<Protocol>> {
    match (phase, packet) {
        (phase @ PackPhase::AwaitingInfo, Protocol::ResourcePacksInfoPacket(info)) => {
            if !info.resource_packs.is_empty() {
                bail!("server requires resource packs; downloading them is not implemented");
            }
            *phase = PackPhase::AwaitingStack;
            Ok(Some(Protocol::ResourcePackClientResponsePacket(Box::new(
                ResourcePackClientResponsePacket::DownloadingFinished,
            ))))
        }
        (phase @ PackPhase::AwaitingStack, Protocol::ResourcePackStackPacket(stack)) => {
            if !stack.addon_list.is_empty() {
                bail!("server requires a resource-pack stack; applying it is not implemented");
            }
            *phase = PackPhase::Finished;
            Ok(Some(Protocol::ResourcePackClientResponsePacket(Box::new(
                ResourcePackClientResponsePacket::ResourcePackStackFinished,
            ))))
        }
        _ => Ok(None),
    }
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
        assert_eq!(terrain_eye_position(false, motion, server), server);
        assert_eq!(terrain_eye_position(true, motion, server), motion.eye_position());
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
        assert_eq!(modes.observe(&default(GameType::Creative)), Some(false));
        assert_eq!(modes.observe(&player(GameType::Adventure)), Some(true));
        assert_eq!(modes.observe(&default(GameType::Creative)), Some(true));
        assert_eq!(modes.observe(&player(GameType::Default)), Some(false));
        assert_eq!(modes.observe(&default(GameType::Survival)), Some(true));
        assert_eq!(modes.observe(&player(GameType::Spectator)), Some(false));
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
    use bedrock::protocol::v898::packets::ResourcePackStackPacket;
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
        assert!(walk_step(current, proposed, &Edge(BlockCollision::Solid)).is_none());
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
            151.7
        );
        let mut airborne = near_edge;
        airborne.on_ground = false;
        assert!(standing_step(airborne, &GroundedVines).is_none());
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
        let (stationary, moved) = choose_standing_step(at_step, blocked, &RaisedGrass).unwrap();
        assert!(!moved);
        assert_eq!(stationary.feet, at_step.feet);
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
        let mut phase = PackPhase::AwaitingInfo;
        let info = empty_pack_info();
        assert!(matches!(
            pack_response(&mut phase, &info).unwrap(),
            Some(Protocol::ResourcePackClientResponsePacket(response))
                if matches!(*response, ResourcePackClientResponsePacket::DownloadingFinished)
        ));
        assert_eq!(phase, PackPhase::AwaitingStack);
        assert!(pack_response(&mut phase, &info).unwrap().is_none());

        let stack = Protocol::ResourcePackStackPacket(Box::new(ResourcePackStackPacket {
            texture_pack_required: false,
            addon_list: vec![],
            base_game_version: BaseGameVersion("1.26.63".into()),
            experiments: Experiments {
                experiments: vec![],
                ever_toggled: false,
            },
            include_editor_packs: false,
        }));
        assert!(matches!(
            pack_response(&mut phase, &stack).unwrap(),
            Some(Protocol::ResourcePackClientResponsePacket(response))
                if matches!(*response, ResourcePackClientResponsePacket::ResourcePackStackFinished)
        ));
        assert_eq!(phase, PackPhase::Finished);
        assert!(pack_response(&mut phase, &stack).unwrap().is_none());
    }

    #[test]
    fn resource_pack_downloads_are_not_falsely_acknowledged() {
        let mut phase = PackPhase::AwaitingInfo;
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
        assert!(pack_response(&mut phase, &info).is_err());
        assert_eq!(phase, PackPhase::AwaitingInfo);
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
        });
        let actor_hit = raycast_actors(actors.iter(), (0.5, 65.5, 0.5), dir, 5.0).expect("actor hit");
        assert_eq!(actor_hit.0, 99);
        assert!(actor_hit.3 < hit.distance);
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
        // Standing (1.8 tall) hits ceiling at y=2.5 (since 1.0 + 1.8 = 2.8 > 2.5)
        assert!(!choose_standing_step_with_sneak(standing, into_low, &LowCeilingAndLedge, false, false).unwrap().1);
        // Sneaking (1.5 tall: 1.0 + 1.5 = 2.5) clears!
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
        });
        let dragon = actors.get(500).unwrap();
        // AABB extends 4 blocks around center -> eye at (15.5, 82.0, 0.0) has distance_sq to AABB <= 0.25 (hittable!)
        assert!(dragon.distance_squared_to_aabb((15.5, 82.0, 0.0)) <= 0.3);
        let dir = look_vector(0.0, 270.0); // look +X toward (20, 82, 0)
        let hit = raycast_actors(actors.iter(), (14.0, 82.0, 0.0), dir, 10.0).expect("hit dragon wing");
        assert_eq!(hit.0, 500);
        assert!(hit.3 <= 2.1);
    }
}
