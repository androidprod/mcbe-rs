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
use bedrock::protocol::v662::{
    enums::PlayerActionType, packets::PlayerActionPacket, types::ActorRuntimeID,
};
use bedrock::protocol::v944::types::NetworkBlockPosition;
use bedrock::protocol::v975::enums::ActorEvent;
use bedrock::protocol::v1001::packets::SubChunkRequestPacket;

#[derive(Clone, Copy, Default, Debug, Eq, PartialEq)]
pub(super) enum Life {
    #[default]
    Alive,
    Dead,
    Requested,
    AwaitingSpawn,
}

#[derive(Clone, Default)]
pub(super) struct WorldInit {
    pub(super) player: Option<PlayerSnapshot>,
    /// Dimension used for sub-chunk requests. Unlike `requested_center`, this
    /// survives a center reset when the server transfers the player.
    pub(super) dimension: Option<i32>,
    pub(super) requested_center: Option<(i32, i32, i32, i32)>,
    pub(super) radius_requested: bool,
    pub(super) radius_accepted: bool,
    pub(super) spawn_announced: bool,
    pub(super) initialized: bool,
    pub(super) life: Life,
}

impl WorldInit {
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
                        (PlayerRespawnState::ReadyToSpawn, Life::Requested | Life::Dead) => {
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
                self.dimension = None;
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
                    ) {
                        self.requested_center = None;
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
            Protocol::LevelChunkPacket(chunk) => {
                self.dimension = Some(chunk.dimension_id);
                if chunk.sub_chunk_count == 0
                    && chunk.client_request_sub_chunk_limit.is_some()
                    && let Some(player) = self.player
                    && player.position.0.is_finite()
                    && player.position.1.is_finite()
                    && player.position.2.is_finite()
                {
                    if !crate::subchunk::is_chunk_in_4x4(
                        chunk.chunk_position.x,
                        chunk.chunk_position.z,
                        player.position.0,
                        player.position.2,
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
        } else if hp > 0.0 && self.life == Life::AwaitingSpawn {
            self.life = Life::Alive;
        }
    }

    pub(super) fn request_neighborhood(
        &mut self,
        dim: i32,
        center: (i32, i32, i32),
    ) -> Option<Protocol> {
        self.dimension = Some(dim);
        let key = (dim, center.0, center.1, center.2);
        if self.requested_center == Some(key) {
            return None;
        }
        self.requested_center = Some(key);
        let (x_offsets, z_offsets) = match self.player {
            Some(player) => (
                crate::subchunk::chunk_offsets_4(player.position.0),
                crate::subchunk::chunk_offsets_4(player.position.2),
            ),
            None => ([-2, -1, 0, 1], [-2, -1, 0, 1]),
        };
        let mut sub_chunk_pos_offsets = Vec::with_capacity(16 * 3);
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
}
