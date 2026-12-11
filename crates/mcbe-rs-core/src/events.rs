//! Owned notifications for terminal and graphical frontends.

use crate::state::{DisconnectInfo, PlayerSnapshot, SessionPhase, SessionSnapshot, SessionStatus};
use crate::{Protocol, chat::TextMessage};

/// A post-processing notification delivered by [`crate::Session::recv_update`].
///
/// These events describe received state, not locally predicted movement.
#[derive(Clone, Debug, PartialEq)]
#[non_exhaustive]
pub enum SessionEvent {
    /// Received chat, system, translation or structured text, not locally echoed.
    TextReceived(TextMessage),
    /// Locally observed connection lifecycle changed during receive processing.
    StatusChanged(SessionStatus),
    /// The server ended the session. No more gameplay operations are permitted.
    Disconnected(DisconnectInfo),
    /// The post-login initialization phase changed.
    PhaseChanged(SessionPhase),
    /// The latest server-provided local-player state changed.
    PlayerChanged(Option<PlayerSnapshot>),
    /// The world was cleared by StartGame or a dimension change.
    WorldReset,
    /// A full main-inventory content packet was received. This is not proof
    /// that a particular resynchronization request has completed.
    InventoryContentReceived,
    InventoryRequestResult { request_id: i32, success: bool, synchronized: bool },
    /// Server roster entry added or removed. The initial roster also emits additions.
    PlayerRosterChanged { uuid: String, name: Option<String>, listed: bool },
    /// A server spawn packet made an entity visible to the client.
    EntitySpawned { runtime_id: u64, unique_id: i64, kind: String },
    /// A server removal packet. An ID lookup may be unavailable for untracked entities.
    EntityRemoved { runtime_id: Option<u64>, unique_id: i64 },
    /// An item entity appeared. Its original owner is not provided.
    ItemSpawned { runtime_id: u64, unique_id: i64, feet: (f32, f32, f32), item: Option<serde_json::Value> },
    /// The server reported collection by the specified actor.
    ItemPickedUp { runtime_id: u64, collector_runtime_id: u64, item: Option<serde_json::Value> },
    /// The server reported an entity death.
    EntityDied { runtime_id: u64 },
    /// The server returned the result of a command request.
    CommandOutput { request_id: String, success_count: u32, messages: Vec<serde_json::Value> },
    /// The server sent a world time value.
    TimeUpdated {
        /// Raw time value from the server, in game ticks.
        time: i32,
    },
    /// A sub-chunk response was processed (including empty or cached responses).
    ///
    /// The count is the total retained after processing, not the number of
    /// successful entries in this response.
    SubChunksReceived {
        /// Number of decoded sub-chunks currently retained.
        loaded_sub_chunks: usize,
    },
    /// A block storage layer was changed by the server. This notification is
    /// not itself a complete voxel snapshot: the chunk may not be retained.
    BlockUpdated {
        /// Block X coordinate.
        x: i32,
        /// Block Y coordinate.
        y: i32,
        /// Block Z coordinate.
        z: i32,
        /// Runtime block state ID after the change.
        runtime_id: u32,
        /// Storage layer from the packet; layer zero is the primary layer.
        layer: u32,
    },
    /// Weather state changed via LevelEventPacket.
    WeatherChanged {
        raining: bool,
        thundering: bool,
        rain_level: f32,
        lightning_level: f32,
    },
    /// Server sent SetTitlePacket (title, subtitle, actionbar, clear, reset, times).
    TitleReceived {
        kind: String,
        text: String,
        fade_in_ticks: i32,
        stay_ticks: i32,
        fade_out_ticks: i32,
    },
    /// Server sent ToastRequestPacket notification.
    ToastReceived {
        title: String,
        content: String,
    },
    /// Server sent PlaySoundPacket or LevelSoundEventPacket.
    SoundPlayed {
        name: String,
        position: [f32; 3],
        volume: f32,
        pitch: f32,
    },
    /// Server sent SpawnParticleEffectPacket.
    ParticleSpawned {
        name: String,
        position: [f32; 3],
    },
    /// Server broadcast block-cracking progress via LevelEventPacket (3600/3601/3602).
    BlockBreakProgress {
        position: [i32; 3],
        action: String,
        rate: i32,
    },
    /// Server reported an entity taking damage (ActorEvent::Hurt).
    EntityHurt {
        runtime_id: u64,
    },
    /// Server reported an entity animation (swing, critical_hit, wake_up, etc.).
    EntityAnimated {
        runtime_id: u64,
        action: String,
    },
    /// Server updated a boss bar via BossEventPacket.
    BossBarUpdated {
        boss_unique_id: i64,
        name: Option<String>,
        health_percent: Option<f32>,
        removed: bool,
    },
    /// Server requested a modal UI form (`SimpleForm`, `ModalForm`, `CustomForm`).
    ModalFormRequested {
        form_id: u32,
        form_json: String,
    },
    /// Server closed all active modal forms.
    ModalFormsClosed,
    /// Server opened a container/workstation window.
    ContainerOpened {
        container_id: i8,
        container_type: String,
        position: Option<[i32; 3]>,
    },
    /// Server closed a container window.
    ContainerClosed {
        container_id: i8,
    },
    /// Server updated container progress data (furnace cook/fuel, brewing timer).
    ContainerDataUpdated {
        container_id: i8,
        property_id: i32,
        value: i32,
    },
    /// Server started an item category cooldown (ender pearl, wind charge, shield, etc.).
    ItemCooldownStarted {
        category: String,
        duration_ticks: i32,
    },
    /// Server reported a packet format or protocol violation after login.
    PacketViolationWarning {
        violation_type: String,
        violation_severity: String,
        violating_packet_id: String,
        violation_context: String,
    },
    /// Server sent a `NetworkStackLatency` ping/echo packet.
    NetworkStackLatency {
        creation_time: u64,
        is_from_server: bool,
    },
    /// Server updated the chunk publishing center and radius.
    ChunkPublisherUpdated {
        position: [i32; 3],
        radius: u32,
        saved_chunks: usize,
    },
    /// Server sent the list of available slash commands.
    AvailableCommandsReceived {
        count: usize,
    },
    /// Server sent the list of available entity/actor identifiers.
    AvailableActorIdentifiersReceived {
        count: usize,
    },
    /// Server requested transferring the client to another server address.
    TransferRequested {
        server_address: String,
        server_port: u16,
        reload_world: bool,
    },
    /// A server resource pack finished downloading.
    ResourcePackDownloadCompleted {
        resource_name: String,
        total_bytes: u64,
    },
    /// Server updated a block entity's NBT tags via `BlockActorData`.
    BlockActorDataUpdated {
        position: [i32; 3],
        id: Option<String>,
    },
}

/// One received packet and its frontend-facing effects.
///
/// Updates are returned even when there are no events. Ignoring diagnostics
/// does not stop the receive loop from driving protocol acknowledgements.
pub struct SessionUpdate {
    /// Small owned view after processing the packet.
    pub snapshot: SessionSnapshot,
    /// Changes since the last delivered update, followed by packet-specific events.
    pub events: Vec<SessionEvent>,
    /// Raw packet retained for optional diagnostics, not needed to interpret events.
    pub packet: Protocol,
}

/// Tracks delivered state rather than the start of an async receive attempt.
///
/// A receive future may be cancelled after partial progress. Only advancing
/// this cursor when an update is returned avoids losing state notifications.
pub(crate) struct EventCursor {
    delivered: SessionSnapshot,
}

impl EventCursor {
    pub(crate) fn new(initial: SessionSnapshot) -> Self {
        Self { delivered: initial }
    }

    pub(crate) fn update(&mut self, snapshot: SessionSnapshot, packet: Protocol) -> SessionUpdate {
        let mut events = Vec::new();
        if self.delivered.status != snapshot.status {
            events.push(SessionEvent::StatusChanged(snapshot.status));
        }
        if self.delivered.phase != snapshot.phase {
            events.push(SessionEvent::PhaseChanged(snapshot.phase));
        }
        if self.delivered.player != snapshot.player {
            events.push(SessionEvent::PlayerChanged(snapshot.player));
        }
        match &packet {
            Protocol::CommandOutputPacket(output) => {
                events.push(SessionEvent::CommandOutput {
                    request_id: output.origin_data.command_uuid.to_string(),
                    success_count: output.success_count,
                    messages: output
                        .output_messages
                        .iter()
                        .map(|message| {
                            let mut obj = serde_json::json!({
                                "message_id": message.message_id,
                                "parameters": message.parameters,
                            });
                            if let Some(raw) = &message.raw_message {
                                obj["raw_message"] = serde_json::json!(raw);
                            }
                            obj
                        })
                        .collect(),
                });
            }
            Protocol::TextPacket(text) => {
                events.push(SessionEvent::TextReceived(TextMessage::from_packet(text)));
            }
            Protocol::ChatPacket(chat) => {
                events.push(SessionEvent::TextReceived(TextMessage::from_chat_packet(chat)));
            }
            Protocol::DisconnectPacket(disconnect) => {
                events.push(SessionEvent::Disconnected(
                    crate::lifecycle::disconnect_info_from_packet(disconnect),
                ));
            }
            Protocol::StartGamePacket(_) | Protocol::ChangeDimensionPacket(_) => {
                events.push(SessionEvent::WorldReset);
            }
            Protocol::SetTimePacket(time) => {
                events.push(SessionEvent::TimeUpdated { time: time.time });
            }
            Protocol::InventoryContentPacket(content) if content.inventory_id == 0 => {
                events.push(SessionEvent::InventoryContentReceived);
            }
            Protocol::SubChunkPacket(_) => {
                events.push(SessionEvent::SubChunksReceived {
                    loaded_sub_chunks: snapshot.loaded_sub_chunks,
                });
            }
            Protocol::UpdateBlockPacket(update) => {
                let p = &update.block_position;
                events.push(SessionEvent::BlockUpdated {
                    x: p.x,
                    y: p.y,
                    z: p.z,
                    runtime_id: update.block_runtime_id,
                    layer: update.layer,
                });
            }
            Protocol::UpdateBlockSyncedPacket(update) => {
                let p = &update.block_position;
                events.push(SessionEvent::BlockUpdated {
                    x: p.x,
                    y: p.y,
                    z: p.z,
                    runtime_id: update.block_runtime_id,
                    layer: update.later,
                });
            }
            Protocol::UpdateSubChunkBlocksPacket(bulk) => {
                for entry in &bulk.standard_blocks_changed {
                    events.push(SessionEvent::BlockUpdated {
                        x: entry.pos.x,
                        y: entry.pos.y,
                        z: entry.pos.z,
                        runtime_id: entry.runtime_id,
                        layer: 0,
                    });
                }
                for entry in &bulk.extra_blocks_changed {
                    events.push(SessionEvent::BlockUpdated {
                        x: entry.pos.x,
                        y: entry.pos.y,
                        z: entry.pos.z,
                        runtime_id: entry.runtime_id,
                        layer: 1,
                    });
                }
            }
            Protocol::LevelEventPacket(ev) => {
                match ev.event_id {
                    3001 => events.push(SessionEvent::WeatherChanged {
                        raining: true,
                        thundering: false,
                        rain_level: (ev.data as f32 / 65535.0).clamp(0.0, 1.0),
                        lightning_level: 0.0,
                    }),
                    3002 => events.push(SessionEvent::WeatherChanged {
                        raining: true,
                        thundering: true,
                        rain_level: 1.0,
                        lightning_level: (ev.data as f32 / 65535.0).clamp(0.0, 1.0),
                    }),
                    3003 => events.push(SessionEvent::WeatherChanged {
                        raining: false,
                        thundering: false,
                        rain_level: 0.0,
                        lightning_level: 0.0,
                    }),
                    3004 => events.push(SessionEvent::WeatherChanged {
                        raining: false,
                        thundering: false,
                        rain_level: 0.0,
                        lightning_level: 0.0,
                    }),
                    2001 => events.push(SessionEvent::ParticleSpawned {
                        name: "destroy_block".to_owned(),
                        position: [ev.position.0, ev.position.1, ev.position.2],
                    }),
                    3600 => events.push(SessionEvent::BlockBreakProgress {
                        position: [
                            ev.position.0.floor() as i32,
                            ev.position.1.floor() as i32,
                            ev.position.2.floor() as i32,
                        ],
                        action: "start".to_owned(),
                        rate: ev.data,
                    }),
                    3601 => events.push(SessionEvent::BlockBreakProgress {
                        position: [
                            ev.position.0.floor() as i32,
                            ev.position.1.floor() as i32,
                            ev.position.2.floor() as i32,
                        ],
                        action: "stop".to_owned(),
                        rate: 0,
                    }),
                    3602 => events.push(SessionEvent::BlockBreakProgress {
                        position: [
                            ev.position.0.floor() as i32,
                            ev.position.1.floor() as i32,
                            ev.position.2.floor() as i32,
                        ],
                        action: "update".to_owned(),
                        rate: ev.data,
                    }),
                    _ => {}
                }
            }
            Protocol::SetTitlePacket(title) => {
                use bedrock::protocol::v712::packets::TitleType;
                let kind = match title.title_type {
                    TitleType::Clear => "clear",
                    TitleType::Reset => "reset",
                    TitleType::Title | TitleType::TitleTextObject => "title",
                    TitleType::Subtitle | TitleType::SubtitleTextObject => "subtitle",
                    TitleType::Actionbar | TitleType::ActionbarTextObject => "actionbar",
                    TitleType::Times => "times",
                };
                let text = if !title.filtered_title_text.is_empty() {
                    title.filtered_title_text.clone()
                } else {
                    title.title_text.clone()
                };
                events.push(SessionEvent::TitleReceived {
                    kind: kind.to_owned(),
                    text,
                    fade_in_ticks: title.fade_in_time,
                    stay_ticks: title.stay_time,
                    fade_out_ticks: title.fade_out_time,
                });
            }
            Protocol::ToastRequestPacket(toast) => {
                events.push(SessionEvent::ToastReceived {
                    title: toast.title.clone(),
                    content: toast.content.clone(),
                });
            }
            Protocol::LevelSoundEventPacket(snd) => {
                events.push(SessionEvent::SoundPlayed {
                    name: snd.event_name.clone(),
                    position: [snd.position.0, snd.position.1, snd.position.2],
                    volume: 1.0,
                    pitch: 1.0,
                });
            }
            Protocol::PlaySoundPacket(snd) => {
                let (bx, by, bz) = snd.position.as_block_coords();
                events.push(SessionEvent::SoundPlayed {
                    name: snd.name.clone(),
                    position: [bx as f32, by as f32, bz as f32],
                    volume: snd.volume,
                    pitch: snd.pitch,
                });
            }
            Protocol::SpawnParticleEffectPacket(pt) => {
                events.push(SessionEvent::ParticleSpawned {
                    name: pt.effect_name.clone(),
                    position: [pt.position.0, pt.position.1, pt.position.2],
                });
            }
            Protocol::AnimatePacket(anim) => {
                use bedrock::protocol::v898::packets::AnimatePacketAction;
                let action = match anim.action {
                    AnimatePacketAction::Swing => Some("swing"),
                    AnimatePacketAction::WakeUp => Some("wake_up"),
                    AnimatePacketAction::CriticalHit => Some("critical_hit"),
                    AnimatePacketAction::MagicCriticalHit => Some("magic_critical_hit"),
                    AnimatePacketAction::NoAction => None,
                };
                if let Some(action) = action {
                    events.push(SessionEvent::EntityAnimated {
                        runtime_id: anim.target_runtime_id.0,
                        action: action.to_owned(),
                    });
                }
            }
            Protocol::ModalFormRequestPacket(form) => {
                events.push(SessionEvent::ModalFormRequested {
                    form_id: form.form_id,
                    form_json: form.form_ui_json.clone(),
                });
            }
            Protocol::ClientBoundCloseFormPacket(_) => {
                events.push(SessionEvent::ModalFormsClosed);
            }
            Protocol::ContainerOpenPacket(open) => {
                events.push(SessionEvent::ContainerOpened {
                    container_id: open.container_id.0,
                    container_type: format!("{:?}", open.container_type),
                    position: Some([open.position.x, open.position.y, open.position.z]),
                });
            }
            Protocol::ContainerClosePacket(close) => {
                events.push(SessionEvent::ContainerClosed {
                    container_id: close.container_id.0,
                });
            }
            Protocol::ContainerSetDataPacket(data) => {
                events.push(SessionEvent::ContainerDataUpdated {
                    container_id: data.container_id.0,
                    property_id: data.id,
                    value: data.value,
                });
            }
            Protocol::PlayerStartItemCooldownPacket(cd) => {
                events.push(SessionEvent::ItemCooldownStarted {
                    category: cd.item_category.clone(),
                    duration_ticks: cd.duration_ticks,
                });
            }
            Protocol::PacketViolationWarningPacket(warning) => {
                events.push(SessionEvent::PacketViolationWarning {
                    violation_type: format!("{:?}", warning.violation_type),
                    violation_severity: format!("{:?}", warning.violation_severity),
                    violating_packet_id: format!("{:?}", warning.violating_packet_id),
                    violation_context: warning.violation_context.clone(),
                });
            }
            Protocol::NetworkStackLatencyPacket(latency) => {
                events.push(SessionEvent::NetworkStackLatency {
                    creation_time: latency.creation_time,
                    is_from_server: latency.is_from_server,
                });
            }
            Protocol::NetworkChunkPublisherUpdatePacket(publisher) => {
                events.push(SessionEvent::ChunkPublisherUpdated {
                    position: [
                        publisher.new_view_position.x,
                        publisher.new_view_position.y,
                        publisher.new_view_position.z,
                    ],
                    radius: publisher.new_view_radius,
                    saved_chunks: publisher.server_built_chunks.len(),
                });
            }
            Protocol::AvailableCommandsPacket(commands) => {
                events.push(SessionEvent::AvailableCommandsReceived {
                    count: commands.commands.len(),
                });
            }
            Protocol::AvailableActorIdentifiersPacket(ids) => {
                let count = match ids.actor_info_list.get("idlist") {
                    Some(nbtx::Value::List(list)) => list.len(),
                    _ => ids.actor_info_list.len(),
                };
                events.push(SessionEvent::AvailableActorIdentifiersReceived { count });
            }
            Protocol::TransferPlayerPacket(transfer) => {
                events.push(SessionEvent::TransferRequested {
                    server_address: transfer.server_address.clone(),
                    server_port: transfer.server_port,
                    reload_world: transfer.reload_world,
                });
            }
            Protocol::BlockActorDataPacket(block_actor) => {
                let id = match block_actor.actor_data_tags.get("id") {
                    Some(nbtx::Value::String(s)) => Some(String::from_utf8_lossy(s.as_slice()).into_owned()),
                    _ => None,
                };
                events.push(SessionEvent::BlockActorDataUpdated {
                    position: [
                        block_actor.block_position.x,
                        block_actor.block_position.y,
                        block_actor.block_position.z,
                    ],
                    id,
                });
            }
            _ => {}
        }
        self.delivered = snapshot;
        SessionUpdate {
            snapshot,
            events,
            packet,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::control::ClientCommand;
    use bedrock::protocol::v662::packets::ChunkRadiusUpdatedPacket;
    use bedrock::protocol::v712::packets::ChangeDimensionPacket;
    use bedrock::protocol::v712::packets::{DisconnectMessage, DisconnectPacket};
    use bedrock::protocol::v2168::types::SubChunkPos;
    use bedrock::protocol::v2193::packets::SubChunkPacket;
    use bedrock::protocol::v2259::enums::ConnectionFailReason;

    fn initial() -> SessionSnapshot {
        SessionSnapshot {
            status: SessionStatus::Active,
            phase: SessionPhase::ResourcePacks,
            player: None,
            loaded_sub_chunks: 0,
        }
    }

    fn packet() -> Protocol {
        Protocol::ChunkRadiusUpdatedPacket(Box::new(ChunkRadiusUpdatedPacket { chunk_radius: 16 }))
    }

    #[test]
    fn inventory_content_event_only_reports_main_inventory() {
        use bedrock::protocol::v1001::packets::InventoryContentPacket;
        use bedrock::protocol::v729::types::FullContainerName;
        use bedrock::protocol::v2259::enums::ContainerEnumName;
        let mut cursor = EventCursor::new(initial());
        let packet = |inventory_id| Protocol::InventoryContentPacket(Box::new(
            InventoryContentPacket {
                inventory_id,
                slots: vec![],
                container_name_data: FullContainerName {
                    container: ContainerEnumName::CombinedHotbarAndInventoryContainer,
                    dynamic_id: None,
                },
                storage_item: crate::inventory::empty_stack(),
            }
        ));
        assert!(cursor.update(initial(), packet(120)).events.is_empty());
        for _ in 0..2 {
            assert_eq!(
                cursor.update(initial(), packet(0)).events,
                [SessionEvent::InventoryContentReceived]
            );
        }
    }

    #[test]
    fn block_update_event_preserves_packet_layer_and_position() {
        use bedrock::protocol::v662::packets::UpdateBlockPacket;
        use bedrock::protocol::v944::types::NetworkBlockPosition;

        let mut cursor = EventCursor::new(initial());
        let packet = Protocol::UpdateBlockPacket(Box::new(UpdateBlockPacket {
            block_position: NetworkBlockPosition { x: -17, y: -2, z: 32 },
            block_runtime_id: 42,
            flags: 0,
            layer: 1,
        }));
        assert_eq!(
            cursor.update(initial(), packet).events,
            [SessionEvent::BlockUpdated {
                x: -17,
                y: -2,
                z: 32,
                runtime_id: 42,
                layer: 1,
            }]
        );
    }

    #[test]
    fn synced_block_packet_emits_block_update_with_its_layer() {
        use bedrock::protocol::v662::{enums::ActorBlockSyncMessageID, packets::UpdateBlockSyncedPacket};
        use bedrock::protocol::v944::types::NetworkBlockPosition;

        let packet = Protocol::UpdateBlockSyncedPacket(Box::new(UpdateBlockSyncedPacket {
            block_position: NetworkBlockPosition { x: -1, y: 64, z: 0 },
            block_runtime_id: 42,
            flags: 0,
            later: 1,
            unique_actor_id: 7,
            actor_sync_message: ActorBlockSyncMessageID::Destroy,
        }));
        assert_eq!(
            EventCursor::new(initial()).update(initial(), packet).events,
            [SessionEvent::BlockUpdated { x: -1, y: 64, z: 0, runtime_id: 42, layer: 1 }]
        );
    }

    #[test]
    fn unchanged_state_does_not_emit_duplicate_notifications() {
        let mut cursor = EventCursor::new(initial());
        assert!(cursor.update(initial(), packet()).events.is_empty());
    }

    #[test]
    fn time_packets_emit_the_server_value_even_when_snapshot_is_unchanged() {
        use bedrock::protocol::v662::packets::SetTimePacket;

        let mut cursor = EventCursor::new(initial());
        for time in [-1, 0, 24_001] {
            let packet = Protocol::SetTimePacket(Box::new(SetTimePacket { time }));
            assert_eq!(
                cursor.update(initial(), packet).events,
                [SessionEvent::TimeUpdated { time }]
            );
        }
    }

    #[test]
    fn state_changes_are_delivered_once_in_stable_order() {
        let mut cursor = EventCursor::new(initial());
        let current = SessionSnapshot {
            status: SessionStatus::Active,
            phase: SessionPhase::Initialized,
            player: Some(PlayerSnapshot {
                runtime_id: 42,
                position: (0.5, 70.62, 0.5),
                rotation: (0.0, 0.0),
            }),
            loaded_sub_chunks: 3,
        };
        let update = cursor.update(current, packet());
        assert_eq!(update.snapshot, current);
        assert_eq!(
            update.events,
            [
                SessionEvent::PhaseChanged(current.phase),
                SessionEvent::PlayerChanged(current.player),
            ]
        );
        assert!(cursor.update(current, packet()).events.is_empty());
    }

    #[test]
    fn undelivered_progress_remains_visible_on_retry() {
        let mut cursor = EventCursor::new(initial());
        // Protocol handling may already have advanced when a receive is
        // cancelled. The cursor remains at the last *delivered* state.
        let progressed = SessionSnapshot {
            phase: SessionPhase::LoadingWorld,
            ..initial()
        };
        assert_eq!(cursor.delivered, initial());
        assert_eq!(
            cursor.update(progressed, packet()).events,
            [SessionEvent::PhaseChanged(SessionPhase::LoadingWorld)]
        );
    }

    #[test]
    fn repeated_sub_chunk_responses_notify_even_when_the_count_is_unchanged() {
        let current = SessionSnapshot {
            loaded_sub_chunks: 3,
            ..initial()
        };
        let mut cursor = EventCursor::new(current);
        for cache_enabled in [false, true] {
            let packet = Protocol::SubChunkPacket(Box::new(SubChunkPacket {
                cache_enabled,
                dimension_type: 0,
                center_pos: SubChunkPos { x: 0, y: 4, z: 0 },
                sub_chunk_data: vec![],
            }));
            let update = cursor.update(current, packet);
            assert_eq!(
                update.events,
                [SessionEvent::SubChunksReceived {
                    loaded_sub_chunks: 3,
                }]
            );
            assert!(matches!(update.packet, Protocol::SubChunkPacket(_)));
        }
    }

    #[test]
    fn dimension_change_notifies_reset_even_when_the_world_was_empty() {
        let mut cursor = EventCursor::new(initial());
        let packet = Protocol::ChangeDimensionPacket(Box::new(ChangeDimensionPacket {
            dimension_id: 1,
            position: (0.0, 70.0, 0.0),
            respawn: false,
            loading_screen_id: None,
        }));
        assert_eq!(
            cursor.update(initial(), packet).events,
            [SessionEvent::WorldReset]
        );
    }

    #[test]
    fn disconnect_update_includes_terminal_status_and_filtered_reason() {
        let mut cursor = EventCursor::new(initial());
        let snapshot = SessionSnapshot {
            status: SessionStatus::Disconnected,
            ..initial()
        };
        let packet = Protocol::DisconnectPacket(Box::new(DisconnectPacket {
            reason: ConnectionFailReason::ServerFull,
            message: Some(DisconnectMessage {
                kick_message: "unfiltered server text".into(),
                filtered_message: "server full".into(),
            }),
        }));
        let update = cursor.update(snapshot, packet);
        assert_eq!(update.snapshot.status, SessionStatus::Disconnected);
        assert_eq!(
            update.events,
            [
                SessionEvent::StatusChanged(SessionStatus::Disconnected),
                SessionEvent::Disconnected(DisconnectInfo {
                    reason_code: 25,
                    message: Some("server full".into()),
                }),
            ]
        );
        assert!(matches!(update.packet, Protocol::DisconnectPacket(_)));
    }

    #[test]
    fn hidden_or_empty_filtered_disconnect_text_is_not_replaced_with_raw_text() {
        for message in [
            None,
            Some(DisconnectMessage {
                kick_message: "must remain hidden".into(),
                filtered_message: String::new(),
            }),
        ] {
            let expected = message
                .as_ref()
                .map(|message| message.filtered_message.clone());
            let packet = DisconnectPacket::<Protocol> {
                reason: ConnectionFailReason::Unknown,
                message,
            };
            let info = crate::lifecycle::disconnect_info_from_packet(&packet);
            assert_eq!(info.reason_code, 0);
            assert_eq!(info.message, expected);
        }
    }

    #[test]
    fn notifications_and_commands_can_cross_threads() {
        fn assert_send_sync<T: Send + Sync>() {}
        assert_send_sync::<SessionEvent>();
        assert_send_sync::<ClientCommand>();
        assert_send_sync::<SessionUpdate>();
    }

    #[test]
    fn received_text_produces_one_owned_filtered_event() {
        use bedrock::protocol::v898::packets::TextPacket;
        use bedrock::protocol::v2259::enums::TextPacketType;

        let mut cursor = EventCursor::new(initial());
        let packet = Protocol::TextPacket(Box::new(TextPacket {
            localize: false,
            message_type: TextPacketType::Chat {
                player_name: "Alex".into(),
                message: "raw message".into(),
            },
            sender_xuid: "not identity proof".into(),
            platform_id: String::new(),
            filtered_message: Some("filtered message".into()),
        }));
        let update = cursor.update(initial(), packet);
        assert_eq!(update.events.len(), 1);
        assert!(matches!(
            &update.events[0],
            SessionEvent::TextReceived(text)
                if text.text == "filtered message" && text.source.as_deref() == Some("Alex")
        ));
        assert!(matches!(update.packet, Protocol::TextPacket(_)));
    }

    #[test]
    fn protocol_events_emit_for_latency_violation_publisher_transfer_and_block_actor() {
        use bedrock::protocol::v662::enums::{
            MinecraftPacketIds, PacketViolationSeverity, PacketViolationType,
        };
        use bedrock::protocol::v662::packets::{
            BlockActorDataPacket, NetworkChunkPublisherUpdatePacket, NetworkStackLatencyPacket,
            PacketViolationWarningPacket,
        };
        use bedrock::protocol::v662::types::{BlockPos, ChunkPos};
        use bedrock::protocol::v944::types::NetworkBlockPosition;
        use bedrock::protocol::v2259::packets::TransferPlayerPacket;

        let mut cursor = EventCursor::new(initial());

        let latency = Protocol::NetworkStackLatencyPacket(Box::new(NetworkStackLatencyPacket {
            creation_time: 42_000,
            is_from_server: true,
        }));
        assert_eq!(
            cursor.update(initial(), latency).events,
            [SessionEvent::NetworkStackLatency {
                creation_time: 42_000,
                is_from_server: true,
            }]
        );

        let violation = Protocol::PacketViolationWarningPacket(Box::new(
            PacketViolationWarningPacket {
                violation_type: PacketViolationType::PacketMalformed,
                violation_severity: PacketViolationSeverity::Warning,
                violating_packet_id: MinecraftPacketIds::PlayerInput,
                violation_context: "bad field".into(),
            },
        ));
        assert_eq!(
            cursor.update(initial(), violation).events,
            [SessionEvent::PacketViolationWarning {
                violation_type: "PacketMalformed".into(),
                violation_severity: "Warning".into(),
                violating_packet_id: "PlayerInput".into(),
                violation_context: "bad field".into(),
            }]
        );

        let publisher = Protocol::NetworkChunkPublisherUpdatePacket(Box::new(
            NetworkChunkPublisherUpdatePacket {
                new_view_position: BlockPos { x: 0, y: 64, z: 0 },
                new_view_radius: 128,
                server_built_chunks: vec![ChunkPos { x: 0, z: 0 }],
            },
        ));
        assert_eq!(
            cursor.update(initial(), publisher).events,
            [SessionEvent::ChunkPublisherUpdated {
                position: [0, 64, 0],
                radius: 128,
                saved_chunks: 1,
            }]
        );

        let transfer = Protocol::TransferPlayerPacket(Box::new(TransferPlayerPacket {
            server_address: "play.example.com".into(),
            server_port: 19132,
            reload_world: true,
            gatherings_config: None,
            ui_options: None,
        }));
        assert_eq!(
            cursor.update(initial(), transfer).events,
            [SessionEvent::TransferRequested {
                server_address: "play.example.com".into(),
                server_port: 19132,
                reload_world: true,
            }]
        );

        let mut tags = std::collections::HashMap::new();
        tags.insert("id".into(), nbtx::Value::String("Chest".into()));
        let block_actor = Protocol::BlockActorDataPacket(Box::new(BlockActorDataPacket {
            block_position: NetworkBlockPosition { x: 1, y: 65, z: -2 },
            actor_data_tags: tags,
        }));
        assert_eq!(
            cursor.update(initial(), block_actor).events,
            [SessionEvent::BlockActorDataUpdated {
                position: [1, 65, -2],
                id: Some("Chest".into()),
            }]
        );
    }

    #[test]
    fn v2259_chat_packet_and_command_output_raw_message_emit_events() {
        use bedrock::protocol::v2259::packets::{ChatPacket, SignedChat};

        let mut cursor = EventCursor::new(initial());
        let chat = Protocol::ChatPacket(Box::new(ChatPacket {
            signed_chat: SignedChat {
                key_id: "k1".into(),
                sender_id: "s1".into(),
                message_id: "m1".into(),
                scan_text: "hello world".into(),
                redacted_text: "hello *****".into(),
                author_name: "Alex".into(),
                signature: "sig".into(),
            },
            room_id: None,
            formatting: None,
        }));
        let update = cursor.update(initial(), chat);
        assert_eq!(update.events.len(), 1);
        assert!(matches!(
            &update.events[0],
            SessionEvent::TextReceived(text)
                if text.text == "hello *****"
                    && text.source.as_deref() == Some("Alex")
                    && text.filtered
        ));
    }
}
