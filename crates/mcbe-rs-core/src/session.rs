//! Logged-in session ownership, packet processing and movement.

use crate::chat::ChatIdentity;
use crate::control::ClientCommand;
use crate::events::EventCursor;
use crate::lifecycle::Lifecycle;
use crate::state::{DisconnectInfo, PlayerSnapshot, SessionPhase, SessionSnapshot, SessionStatus};
use crate::world_init::WorldInit;
use crate::{Protocol, events::SessionUpdate, physics, subchunk};
use anyhow::{Context, Result, bail};
use bedrock::network::tokio::Connection;
use bedrock::protocol::v662::enums::{GameType, InputMode};
use bedrock::protocol::v662::types::ActorRuntimeID;
use bedrock::protocol::v827::enums::PredictionType;
use bedrock::protocol::v2168::enums::PlayerPositionMode;
use bedrock::protocol::v2168::enums::{NewInteractionModel, PlayerAuthInputData};
use bedrock::protocol::v2168::packets::MovePlayerPacket;
use bedrock::protocol::v2168::packets::ResourcePackClientResponsePacket;
use bedrock::protocol::v2193::packets::SubChunkRequestResult;
use bedrock::protocol::v2193::packets::{ClientPlayMode, PlayerAuthInputPacket};
use std::collections::VecDeque;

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
    walk_distance_z: Option<f32>,
    walk_goal_z: Option<f32>,
    walk_x: bool,
    look: Option<(f32, f32)>,
    walk_blocked: bool,
    movement_protocol: MovementProtocol,
    /// Whether auto-jump is enabled (walking into a solid block jumps up onto it).
    auto_jump: bool,
    /// A single jump requested by [`ClientCommand::Jump`], consumed on the next tick.
    jump_pending: bool,
    teleport_ack: Option<PlayerSnapshot>,
    events: EventCursor,
    lifecycle: Lifecycle,
    chat_identity: ChatIdentity,
}

/// Which player-movement packet the server expects. V2225 does not announce
/// its movement authority in StartGame; default to server-auth, with a manual
/// override for servers configured as client-auth.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum MovementProtocol {
    PlayerAuthInput,
    MovePlayer,
}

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
            walk_distance_z: None,
            walk_goal_z: None,
            walk_x: false,
            look: None,
            walk_blocked: false,
            movement_protocol: MovementProtocol::PlayerAuthInput,
            auto_jump: false,
            jump_pending: false,
            teleport_ack: None,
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
        match command {
            ClientCommand::WalkZ(distance) | ClientCommand::WalkX(distance) => {
                self.walk_x = matches!(command, ClientCommand::WalkX(_));
                self.walk_distance_z = Some(distance);
                self.walk_goal_z = None;
                self.walk_blocked = false;
            }
            ClientCommand::StopWalking => {
                self.walk_distance_z = None;
                self.walk_goal_z = None;
                self.walk_blocked = false;
            }
            ClientCommand::Jump => {
                // A single jump attempt; consumed whether or not the player is
                // currently able to jump (for example, mid-air jumps are ignored).
                self.jump_pending = true;
            }
            ClientCommand::SetAutoJump(enabled) => {
                self.auto_jump = enabled;
            }
            ClientCommand::Look { pitch, yaw } => {
                self.look = Some((pitch, yaw.rem_euclid(360.0)));
            }
            ClientCommand::SetMovementProtocol(protocol) => {
                if protocol == MovementProtocol::MovePlayer {
                    self.teleport_ack = None;
                }
                self.movement_protocol = protocol;
            }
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

    /// The requested walk cannot advance, but stationary input may continue.
    pub fn walking_blocked(&self) -> bool {
        self.walk_blocked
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
        if !self.world_init.initialized || !self.standing_mode {
            return Ok(false);
        }
        let Some(player) = self.world_init.player else {
            return Ok(false);
        };
        let current = self
            .motion
            .unwrap_or_else(|| physics::VerticalMotion::from_eye_position(player.position));
        if let Some(dim) = self.world_init.dimension {
            let (x, y, z) = current.eye_position();
            let center = (
                (x / 16.).floor() as i32,
                (y / 16.).floor() as i32,
                (z / 16.).floor() as i32,
            );
            if let Some(request) = self.world_init.request_neighborhood(dim, center) {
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
        let coord = if self.walk_x {
            current.feet.0
        } else {
            current.feet.2
        };
        let rotation = self.look.unwrap_or(player.rotation);
        if self.walk_goal_z.is_none()
            && let Some(distance) = self.walk_distance_z
        {
            self.walk_goal_z = Some(coord + distance);
        }
        // A single jump happens this tick: either an explicit request or
        // auto-jump when walking into a solid block while standing on the
        // ground. The server is authoritative for the jump itself.
        let mut jump_now = self.jump_pending;
        self.jump_pending = false;
        if !jump_now
            && self.auto_jump
            && current.on_ground
            && self.walk_goal_z.is_some()
            && matches!(
                block_ahead(&self.blocks, current.feet, rotation.1),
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
        let (next, moving, before) = if jump_now && current.on_ground {
            // Leaving the ground is not predicted by the conservative standing
            // model; step vertically once and let the server correct the result.
            match base.step(&self.blocks) {
                Ok(()) => (base, false, current),
                Err(_) => return Ok(false),
            }
        } else {
            let Some((next, moving)) = choose_standing_step(base, proposed, &self.blocks) else {
                return Ok(false);
            };
            (next, moving, current)
        };
        self.walk_blocked = !moving
            && self
                .walk_goal_z
                .is_some_and(|goal| (goal - coord).abs() > 0.0001);
        let packet = match self.movement_protocol {
            MovementProtocol::PlayerAuthInput => Protocol::PlayerAuthInputPacket(Box::new(
                standing_input(rotation, before, next, self.client_tick, moving, jump_now),
            )),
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
        let packet = self.recv().await?;
        let snapshot = self.snapshot();
        Ok(self.events.update(snapshot, packet))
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
        self.lifecycle.ensure_active()?;
        let result = self.recv_active().await;
        if result.is_err() {
            self.lifecycle.fail();
        }
        result
    }

    async fn recv_active(&mut self) -> Result<Protocol> {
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
                .disconnected(DisconnectInfo::from_packet(disconnect));
            return Ok(self.pending.pop_front().expect("disconnect stays queued"));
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
            self.motion = None;
            self.walk_goal_z = None;
            self.walk_distance_z = None;
            self.walk_blocked = false;
            self.jump_pending = false;
            self.teleport_ack = None;
            self.last_correction_tick = None;
        }
        self.world_init = world_init;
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
            Protocol::UpdateBlockPacket(update) => {
                let p = &update.block_position;
                self.blocks
                    .update(p.x, p.y, p.z, update.layer, update.block_runtime_id);
            }
            Protocol::StartGamePacket(start) => {
                self.teleport_ack = None;
                self.blocks.start_game(start.block_network_ids_are_hashes);
                self.motion = None;
                self.client_tick = 0;
                self.last_correction_tick = None;
                self.standing_mode = match start.actor_game_type {
                    GameType::Survival | GameType::Adventure => true,
                    GameType::Default => matches!(
                        start.settings.game_type,
                        GameType::Survival | GameType::Adventure
                    ),
                    _ => false,
                };
                self.walk_goal_z = None;
                self.walk_blocked = false;
                self.jump_pending = false;
            }
            Protocol::ChangeDimensionPacket(change) => {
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
                self.jump_pending = false;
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
                self.jump_pending = false;
                if let Some(player) = &mut self.world_init.player {
                    self.teleport_ack = None;
                    player.position = respawn.position;
                }
            }
            Protocol::SetPlayerGameTypePacket(mode) => {
                self.standing_mode = matches!(
                    mode.player_game_type,
                    GameType::Survival | GameType::Adventure
                );
                self.motion = None;
            }
            Protocol::MovePlayerPacket(movement)
                if self
                    .world_init
                    .player
                    .is_some_and(|player| player.runtime_id == movement.player_runtime_id.0) =>
            {
                self.motion = Some(physics::VerticalMotion::from_eye_position(
                    movement.position,
                ));
                self.client_tick = self.client_tick.max(movement.tick);
                if matches!(movement.position_mode, PlayerPositionMode::Teleport) {
                    self.teleport_ack = self
                        .world_init
                        .player
                        .filter(|_| self.movement_protocol == MovementProtocol::PlayerAuthInput);
                    self.walk_goal_z = None;
                    self.walk_distance_z = None;
                    self.walk_blocked = false;
                    self.jump_pending = false;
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
                self.motion = Some(physics::VerticalMotion::from_eye_position(
                    correction.position,
                ));
                self.client_tick = self.client_tick.max(correction.tick);
            }
            Protocol::SubChunkPacket(response) if !response.cache_enabled => {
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
                    // for collision; block entities are not simulated yet.
                    let (decoded, _) = subchunk::decode_block_prefix(bytes).with_context(|| {
                        format!(
                            "decoding sub-chunk blocks at ({x}, {y}, {z}), {} bytes",
                            bytes.len()
                        )
                    })?;
                    self.blocks
                        .insert(response.dimension_type, x, y, z, decoded)?;
                }
            }
            _ => {}
        }
        Ok(self
            .pending
            .pop_front()
            .expect("packet stays queued until processed"))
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

fn choose_standing_step(
    current: physics::VerticalMotion,
    proposed: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
) -> Option<(physics::VerticalMotion, bool)> {
    // A block update can fill the player's *current* feet cell after a
    // predicted fall. Resolve only grounded penetration, never a wall at the
    // proposed walk destination. Do not search upward through solid ceilings.
    let (x, y, z) = current.feet;
    if current.on_ground {
        let (bottom, height) = world
            .block(x.floor() as i32, y.floor() as i32, z.floor() as i32)
            .span()
            .unwrap_or((0.0, 0.0));
        let surface = y.floor() + height;
        if y >= y.floor() + bottom && y < surface {
            let mut lifted = current;
            lifted.feet.1 = surface;
            // standing_step checks the full body at the raised position and the
            // support below, including all cells under the footprint.
            return standing_step(lifted, world).map(|next| (next, false));
        }
    }
    if (proposed.feet.2 != current.feet.2 || proposed.feet.0 != current.feet.0)
        && let Some(next) = standing_step(proposed, world)
    {
        return Some((next, true));
    }
    // A wall or unknown destination must not stop normal stationary input
    // when the player's current position is still completely known.
    standing_step(current, world).map(|next| (next, false))
}

fn standing_step(
    current: physics::VerticalMotion,
    world: &impl physics::CollisionWorld,
) -> Option<physics::VerticalMotion> {
    use physics::BlockCollision;
    fn body_clear(position: (f32, f32, f32), world: &impl physics::CollisionWorld) -> Option<bool> {
        let (x, feet_y, z) = position;
        if !x.is_finite() || !feet_y.is_finite() || !z.is_finite() {
            return None;
        }
        let x0 = (x - 0.3).floor() as i32;
        let x1 = (x + 0.3).floor() as i32;
        let z0 = (z - 0.3).floor() as i32;
        let z1 = (z + 0.3).floor() as i32;
        let y0 = feet_y.floor() as i32;
        let y1 = (feet_y + 1.8 - 0.0001).floor() as i32;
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
                                    overlaps |= feet_y < y as f32 + hi
                                        && feet_y + 1.8 - 0.0001 > y as f32 + lo;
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
    let current_passable = body_clear(current.feet, world)?;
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
            match body_clear(destination, world) {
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
    next.step(world).ok()?;
    let next_passable = body_clear(next.feet, world)?;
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
    let (right, forward) = if moving && length > 0.0 {
        // At yaw zero the player faces +Z; screen-right is -X.
        (
            (-yaw.cos() * dx - yaw.sin() * dz) / length,
            (-yaw.sin() * dx + yaw.cos() * dz) / length,
        )
    } else {
        (0.0, 0.0)
    };
    let mut input_data = Vec::new();
    if after.on_ground {
        input_data.push(PlayerAuthInputData::VerticalCollision);
    }
    if jumping {
        input_data.push(PlayerAuthInputData::StartJumping);
    }
    if forward > 0.2 {
        input_data.push(PlayerAuthInputData::Up);
    }
    if forward < -0.2 {
        input_data.push(PlayerAuthInputData::Down);
    }
    if right > 0.2 {
        input_data.push(PlayerAuthInputData::Right);
    }
    if right < -0.2 {
        input_data.push(PlayerAuthInputData::Left);
    }
    PlayerAuthInputPacket {
        player_rotation: rotation,
        player_position: after.eye_position(),
        move_vector: (right, forward),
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
        analog_move_vector: (right, forward),
        camera_orientation: (
            -yaw.sin() * pitch.cos(),
            -pitch.sin(),
            yaw.cos() * pitch.cos(),
        ),
        raw_move_vector: (right, forward),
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
}
