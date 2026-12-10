//! Resource-pack negotiation and optional chunked pack download state machine.
//!
//! Handles `ResourcePacksInfo`, `ResourcePackClientResponse`, `ResourcePackStack`,
//! `ResourcePackDataInfo`, `ResourcePackChunkRequest`, and `ResourcePackChunkData`.

use crate::Protocol;
use anyhow::{Result, bail};
use bedrock::protocol::v662::packets::ResourcePackChunkRequestPacket;
use bedrock::protocol::v2168::packets::ResourcePackClientResponsePacket;
use serde::Serialize;
use serde_json::{Value, json};
use std::collections::{BTreeMap, VecDeque};

/// How the client handles server-advertised resource packs during login.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize)]
#[serde(rename_all = "snake_case")]
pub enum ResourcePackPolicy {
    /// Acknowledge pack info and stack without downloading pack archives.
    /// Suitable for headless bots and clients that do not need server assets.
    #[default]
    SkipDownloads,
    /// Download all packs advertised in `ResourcePacksInfo` via chunk requests
    /// before sending `DownloadingFinished`.
    DownloadAll,
    /// Refuse login if the server advertises any resource packs or stack entries.
    RejectRequired,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum PackPhase {
    AwaitingInfo,
    Downloading,
    AwaitingStack,
    Finished,
}

/// Summary of a resource pack advertised by the server in `ResourcePacksInfo`.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct AdvertisedPack {
    pub id: String,
    pub version: String,
    pub pack_key: String,
    pub size: u64,
    pub sub_pack_name: String,
    pub content_identity: String,
    pub has_scripts: bool,
    pub is_addon: bool,
    pub cdn_url: String,
}

/// Summary of an entry in `ResourcePackStack`.
#[derive(Clone, Debug, PartialEq, Eq, Serialize)]
pub struct StackPackEntry {
    pub id: String,
    pub version: String,
    pub sub_pack_name: String,
}

/// Completed resource-pack download held in memory.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct DownloadedPack {
    pub resource_name: String,
    pub file_size: u64,
    pub file_hash: Vec<u8>,
    pub data: Vec<u8>,
}

#[derive(Clone, Debug)]
struct ActiveDownload {
    resource_name: String,
    chunk_amount: u32,
    file_size: u64,
    file_hash: Vec<u8>,
    next_chunk: u32,
    chunks: BTreeMap<u32, Vec<u8>>,
}

/// Outcome of processing a resource-pack negotiation packet.
#[derive(Clone, Debug)]
pub(crate) struct PackStepOutcome {
    pub(crate) responses: Vec<Protocol>,
    pub(crate) completed_download: Option<(String, u64)>,
}

/// Stateful negotiation and download manager for server resource packs.
#[derive(Clone, Debug)]
pub(crate) struct ResourcePackNegotiation {
    policy: ResourcePackPolicy,
    phase: PackPhase,
    resource_pack_required: bool,
    has_addon_packs: bool,
    has_scripts: bool,
    advertised: Vec<AdvertisedPack>,
    base_game_version: Option<String>,
    texture_pack_required: bool,
    stack: Vec<StackPackEntry>,
    pending_pack_keys: VecDeque<String>,
    active_downloads: BTreeMap<String, ActiveDownload>,
    completed: BTreeMap<String, DownloadedPack>,
}

impl Default for ResourcePackNegotiation {
    fn default() -> Self {
        Self::new(ResourcePackPolicy::default())
    }
}

impl ResourcePackNegotiation {
    pub(crate) fn new(policy: ResourcePackPolicy) -> Self {
        Self {
            policy,
            phase: PackPhase::AwaitingInfo,
            resource_pack_required: false,
            has_addon_packs: false,
            has_scripts: false,
            advertised: Vec::new(),
            base_game_version: None,
            texture_pack_required: false,
            stack: Vec::new(),
            pending_pack_keys: VecDeque::new(),
            active_downloads: BTreeMap::new(),
            completed: BTreeMap::new(),
        }
    }

    pub(crate) fn is_finished(&self) -> bool {
        self.phase == PackPhase::Finished
    }

    #[cfg(test)]
    pub(crate) fn phase(&self) -> PackPhase {
        self.phase
    }

    pub(crate) fn completed_packs(&self) -> &BTreeMap<String, DownloadedPack> {
        &self.completed
    }

    pub(crate) fn summary_json(&self) -> Value {
        let downloaded: Vec<Value> = self
            .completed
            .values()
            .map(|pack| {
                json!({
                    "resource_name": pack.resource_name,
                    "file_size": pack.file_size,
                    "bytes_received": pack.data.len(),
                })
            })
            .collect();
        json!({
            "policy": self.policy,
            "phase": match self.phase {
                PackPhase::AwaitingInfo => "awaiting_info",
                PackPhase::Downloading => "downloading",
                PackPhase::AwaitingStack => "awaiting_stack",
                PackPhase::Finished => "finished",
            },
            "resource_pack_required": self.resource_pack_required,
            "texture_pack_required": self.texture_pack_required,
            "has_addon_packs": self.has_addon_packs,
            "has_scripts": self.has_scripts,
            "base_game_version": self.base_game_version,
            "advertised": self.advertised,
            "stack": self.stack,
            "downloading_count": self.active_downloads.len(),
            "downloaded": downloaded,
        })
    }

    /// Process a packet and return any outgoing responses.
    /// Callers may clone `self` before calling and commit only after sending succeeds.
    pub(crate) fn handle(&mut self, packet: &Protocol) -> Result<PackStepOutcome> {
        let mut outcome = PackStepOutcome {
            responses: Vec::new(),
            completed_download: None,
        };
        match (self.phase, packet) {
            (PackPhase::AwaitingInfo, Protocol::ResourcePacksInfoPacket(info)) => {
                self.resource_pack_required = info.resource_pack_required;
                self.has_addon_packs = info.has_addon_packs;
                self.has_scripts = info.has_scripts;
                self.advertised = info
                    .resource_packs
                    .iter()
                    .map(|entry| {
                        let id = entry.id.to_string();
                        let pack_key = if entry.version.is_empty() {
                            id.clone()
                        } else {
                            format!("{id}_{}", entry.version)
                        };
                        AdvertisedPack {
                            id,
                            version: entry.version.clone(),
                            pack_key,
                            size: entry.size,
                            sub_pack_name: entry.sub_pack_name.clone(),
                            content_identity: entry.content_identity.clone(),
                            has_scripts: entry.has_scripts,
                            is_addon: entry.is_addon,
                            cdn_url: entry.cdn_url.clone(),
                        }
                    })
                    .collect();

                if self.advertised.is_empty() {
                    self.phase = PackPhase::AwaitingStack;
                    outcome.responses.push(Protocol::ResourcePackClientResponsePacket(Box::new(
                        ResourcePackClientResponsePacket::DownloadingFinished,
                    )));
                    return Ok(outcome);
                }

                match self.policy {
                    ResourcePackPolicy::RejectRequired => {
                        bail!("server requires resource packs; downloading them is disabled by policy");
                    }
                    ResourcePackPolicy::SkipDownloads => {
                        self.phase = PackPhase::AwaitingStack;
                        outcome.responses.push(Protocol::ResourcePackClientResponsePacket(Box::new(
                            ResourcePackClientResponsePacket::DownloadingFinished,
                        )));
                    }
                    ResourcePackPolicy::DownloadAll => {
                        let pack_keys: Vec<String> =
                            self.advertised.iter().map(|p| p.pack_key.clone()).collect();
                        self.pending_pack_keys = pack_keys.iter().cloned().collect();
                        self.phase = PackPhase::Downloading;
                        outcome.responses.push(Protocol::ResourcePackClientResponsePacket(Box::new(
                            ResourcePackClientResponsePacket::Downloading(pack_keys),
                        )));
                    }
                }
            }
            (PackPhase::Downloading, Protocol::ResourcePackDataInfoPacket(data_info)) => {
                let name = data_info.resource_name.clone();
                if data_info.chunk_amount == 0 || data_info.file_size == 0 {
                    self.pending_pack_keys.retain(|key| key != &name);
                    self.completed.insert(
                        name.clone(),
                        DownloadedPack {
                            resource_name: name.clone(),
                            file_size: data_info.file_size,
                            file_hash: data_info.file_hash.clone(),
                            data: Vec::new(),
                        },
                    );
                    outcome.completed_download = Some((name, data_info.file_size));
                    if self.pending_pack_keys.is_empty() && self.active_downloads.is_empty() {
                        self.phase = PackPhase::AwaitingStack;
                        outcome.responses.push(Protocol::ResourcePackClientResponsePacket(Box::new(
                            ResourcePackClientResponsePacket::DownloadingFinished,
                        )));
                    }
                } else {
                    self.active_downloads.insert(
                        name.clone(),
                        ActiveDownload {
                            resource_name: name.clone(),
                            chunk_amount: data_info.chunk_amount,
                            file_size: data_info.file_size,
                            file_hash: data_info.file_hash.clone(),
                            next_chunk: 1,
                            chunks: BTreeMap::new(),
                        },
                    );
                    outcome.responses.push(Protocol::ResourcePackChunkRequestPacket(Box::new(
                        ResourcePackChunkRequestPacket {
                            resource_name: name,
                            chunk: 0,
                        },
                    )));
                }
            }
            (PackPhase::Downloading, Protocol::ResourcePackChunkDataPacket(chunk)) => {
                let name = chunk.resource_name.clone();
                if let Some(active) = self.active_downloads.get_mut(&name) {
                    active.chunks.insert(chunk.chunk_id, chunk.chunk_data.clone());
                    if active.chunks.len() as u32 >= active.chunk_amount {
                        let finished = self
                            .active_downloads
                            .remove(&name)
                            .expect("active download present");
                        let total_len = finished
                            .chunks
                            .values()
                            .map(Vec::len)
                            .sum::<usize>();
                        let mut data = Vec::with_capacity(total_len);
                        for bytes in finished.chunks.into_values() {
                            data.extend_from_slice(&bytes);
                        }
                        let file_size = finished.file_size.max(data.len() as u64);
                        self.pending_pack_keys.retain(|key| key != &name);
                        self.completed.insert(
                            name.clone(),
                            DownloadedPack {
                                resource_name: finished.resource_name,
                                file_size,
                                file_hash: finished.file_hash,
                                data,
                            },
                        );
                        outcome.completed_download = Some((name, file_size));
                        if self.pending_pack_keys.is_empty() && self.active_downloads.is_empty() {
                            self.phase = PackPhase::AwaitingStack;
                            outcome.responses.push(Protocol::ResourcePackClientResponsePacket(
                                Box::new(ResourcePackClientResponsePacket::DownloadingFinished),
                            ));
                        }
                    } else if active.next_chunk < active.chunk_amount {
                        let req_chunk = active.next_chunk;
                        active.next_chunk += 1;
                        outcome.responses.push(Protocol::ResourcePackChunkRequestPacket(Box::new(
                            ResourcePackChunkRequestPacket {
                                resource_name: name,
                                chunk: req_chunk,
                            },
                        )));
                    }
                }
            }
            (PackPhase::AwaitingStack, Protocol::ResourcePackStackPacket(stack)) => {
                self.texture_pack_required = stack.texture_pack_required;
                self.base_game_version = Some(stack.base_game_version.0.clone());
                self.stack = stack
                    .addon_list
                    .iter()
                    .map(|entry| StackPackEntry {
                        id: entry.id.clone(),
                        version: entry.version.clone(),
                        sub_pack_name: entry.sub_pack_name.clone(),
                    })
                    .collect();

                if self.policy == ResourcePackPolicy::RejectRequired && !self.stack.is_empty() {
                    bail!("server requires a resource-pack stack; applying it is disabled by policy");
                }
                self.phase = PackPhase::Finished;
                outcome.responses.push(Protocol::ResourcePackClientResponsePacket(Box::new(
                    ResourcePackClientResponsePacket::ResourcePackStackFinished,
                )));
            }
            _ => {}
        }
        Ok(outcome)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use bedrock::protocol::v662::enums::PackType;
    use bedrock::protocol::v662::packets::{
        ResourcePackChunkDataPacket, ResourcePackDataInfoPacket,
    };
    use bedrock::protocol::v662::types::{BaseGameVersion, Experiments};
    use bedrock::protocol::v2259::packets::{PackEntry, ResourcePackStackPacket};
    use bedrock::protocol::v2168::packets::{ResourcePackEntry, ResourcePacksInfoPacket};
    use uuid::Uuid;

    fn sample_pack_entry(id: Uuid, version: &str, size: u64) -> ResourcePackEntry {
        ResourcePackEntry {
            id,
            version: version.into(),
            size,
            content_key: String::new(),
            sub_pack_name: String::new(),
            content_identity: String::new(),
            has_scripts: false,
            is_addon: false,
            is_ray_tracing_capable: false,
            cdn_url: String::new(),
        }
    }

    fn sample_info(packs: Vec<ResourcePackEntry>) -> Protocol {
        Protocol::ResourcePacksInfoPacket(Box::new(ResourcePacksInfoPacket {
            resource_pack_required: !packs.is_empty(),
            has_addon_packs: false,
            has_scripts: false,
            force_disable_vibrant_visuals: false,
            world_template_uuid: Uuid::nil(),
            world_template_version: "0.0.0".into(),
            resource_packs: packs,
        }))
    }

    fn sample_stack(entries: Vec<PackEntry>) -> Protocol {
        Protocol::ResourcePackStackPacket(Box::new(ResourcePackStackPacket {
            texture_pack_required: !entries.is_empty(),
            addon_list: entries,
            base_game_version: BaseGameVersion(crate::GAME_VERSION.into()),
            experiments: Experiments {
                experiments: vec![],
                ever_toggled: false,
            },
            editor_pack_types: 0,
        }))
    }

    #[test]
    fn skip_downloads_completes_even_when_server_advertises_packs() {
        let id = Uuid::new_v4();
        let mut neg = ResourcePackNegotiation::new(ResourcePackPolicy::SkipDownloads);
        let out = neg
            .handle(&sample_info(vec![sample_pack_entry(id, "1.0.0", 2048)]))
            .unwrap();
        assert_eq!(neg.phase(), PackPhase::AwaitingStack);
        assert!(matches!(
            out.responses.as_slice(),
            [Protocol::ResourcePackClientResponsePacket(r)]
                if matches!(**r, ResourcePackClientResponsePacket::DownloadingFinished)
        ));

        let out = neg
            .handle(&sample_stack(vec![PackEntry {
                id: id.to_string(),
                version: "1.0.0".into(),
                sub_pack_name: String::new(),
            }]))
            .unwrap();
        assert!(neg.is_finished());
        assert!(matches!(
            out.responses.as_slice(),
            [Protocol::ResourcePackClientResponsePacket(r)]
                if matches!(**r, ResourcePackClientResponsePacket::ResourcePackStackFinished)
        ));
        let summary = neg.summary_json();
        assert_eq!(summary["base_game_version"], crate::GAME_VERSION);
        assert_eq!(summary["advertised"].as_array().unwrap().len(), 1);
        assert_eq!(summary["stack"].as_array().unwrap().len(), 1);
    }

    #[test]
    fn reject_required_refuses_non_empty_pack_info() {
        let id = Uuid::new_v4();
        let mut neg = ResourcePackNegotiation::new(ResourcePackPolicy::RejectRequired);
        assert!(
            neg.handle(&sample_info(vec![sample_pack_entry(id, "1.0.0", 128)]))
                .is_err()
        );
        assert_eq!(neg.phase(), PackPhase::AwaitingInfo);
    }

    #[test]
    fn download_all_fetches_chunks_and_assembles_pack() {
        let id = Uuid::new_v4();
        let key = format!("{id}_1.0.0");
        let mut neg = ResourcePackNegotiation::new(ResourcePackPolicy::DownloadAll);

        let step1 = neg
            .handle(&sample_info(vec![sample_pack_entry(id, "1.0.0", 8)]))
            .unwrap();
        assert_eq!(neg.phase(), PackPhase::Downloading);
        assert!(matches!(
            step1.responses.as_slice(),
            [Protocol::ResourcePackClientResponsePacket(r)]
                if matches!(&**r, ResourcePackClientResponsePacket::Downloading(ids) if ids == &[key.clone()])
        ));

        let data_info = Protocol::ResourcePackDataInfoPacket(Box::new(ResourcePackDataInfoPacket {
            resource_name: key.clone(),
            chunk_size: 4,
            chunk_amount: 2,
            file_size: 8,
            file_hash: vec![1, 2, 3, 4],
            is_premium: false,
            pack_type: PackType::Resources,
        }));
        let step2 = neg.handle(&data_info).unwrap();
        assert!(matches!(
            step2.responses.as_slice(),
            [Protocol::ResourcePackChunkRequestPacket(req)]
                if req.resource_name == key && req.chunk == 0
        ));

        let chunk0 = Protocol::ResourcePackChunkDataPacket(Box::new(ResourcePackChunkDataPacket {
            resource_name: key.clone(),
            chunk_id: 0,
            byte_offset: 0,
            chunk_data: b"hell".to_vec(),
        }));
        let step3 = neg.handle(&chunk0).unwrap();
        assert!(step3.completed_download.is_none());
        assert!(matches!(
            step3.responses.as_slice(),
            [Protocol::ResourcePackChunkRequestPacket(req)]
                if req.resource_name == key && req.chunk == 1
        ));

        let chunk1 = Protocol::ResourcePackChunkDataPacket(Box::new(ResourcePackChunkDataPacket {
            resource_name: key.clone(),
            chunk_id: 1,
            byte_offset: 4,
            chunk_data: b"o!!!".to_vec(),
        }));
        let step4 = neg.handle(&chunk1).unwrap();
        assert_eq!(step4.completed_download, Some((key.clone(), 8)));
        assert_eq!(neg.phase(), PackPhase::AwaitingStack);
        assert!(matches!(
            step4.responses.as_slice(),
            [Protocol::ResourcePackClientResponsePacket(r)]
                if matches!(**r, ResourcePackClientResponsePacket::DownloadingFinished)
        ));
        assert_eq!(neg.completed_packs().get(&key).unwrap().data, b"hello!!!");
    }
}
