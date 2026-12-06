//! Scoreboard state replicated by the server to this client.

use crate::Protocol;
use bedrock::protocol::v2168::packets::ScorePacketEntry;
use serde::Serialize;
use serde_json::{Value, json};
use std::collections::BTreeMap;

#[derive(Default)]
pub(crate) struct Scoreboard {
    displays: BTreeMap<String, Display>,
    scores: BTreeMap<(i64, String), Score>,
    identities: BTreeMap<i64, i64>,
}

#[derive(Serialize)]
struct Display {
    objective: String,
    label: String,
    criteria: String,
    ascending: bool,
}

#[derive(Serialize)]
struct Score {
    score: i32,
    #[serde(flatten)]
    identity: Identity,
}

#[derive(Serialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
enum Identity {
    Player { unique_id: String },
    Entity { unique_id: String },
    FakePlayer { name: String },
}

impl Scoreboard {
    pub(crate) fn observe(&mut self, packet: &Protocol) {
        const MAX_SCORES: usize = 4096;
        match packet {
            Protocol::StartGamePacket(_) => *self = Self::default(),
            Protocol::SetDisplayObjectivePacket(packet) => {
                if packet.objective_name.is_empty() {
                    self.displays.remove(&packet.display_slot_name);
                } else if self.displays.len() < 64
                    || self.displays.contains_key(&packet.display_slot_name)
                {
                    self.displays.insert(
                        packet.display_slot_name.clone(),
                        Display {
                            objective: packet.objective_name.clone(),
                            label: packet.objective_display_name.clone(),
                            criteria: packet.criteria_name.clone(),
                            ascending: matches!(
                                packet.sort_order,
                                bedrock::protocol::v662::enums::ObjectiveSortOrder::Ascending
                            ),
                        },
                    );
                }
            }
            Protocol::RemoveObjectivePacket(packet) => {
                self.displays
                    .retain(|_, display| display.objective != packet.objective_name);
                self.scores
                    .retain(|(_, objective), _| *objective != packet.objective_name);
            }
            Protocol::SetScorePacket(packet) => {
                for entry in &packet.score_info {
                    let (id, objective, score, identity) = match entry {
                        ScorePacketEntry::Remove {
                            scoreboard_id,
                            objective_name,
                        } => {
                            self.scores.retain(|(id, objective), _| {
                                *id != scoreboard_id.id
                                    || objective_name
                                        .as_ref()
                                        .is_some_and(|name| name != objective)
                            });
                            continue;
                        }
                        ScorePacketEntry::ChangePlayer {
                            scoreboard_id,
                            objective_name,
                            score_value,
                            player_unique_id,
                        } => (
                            scoreboard_id.id,
                            objective_name,
                            *score_value,
                            Identity::Player {
                                unique_id: player_unique_id.to_string(),
                            },
                        ),
                        ScorePacketEntry::ChangeEntity {
                            scoreboard_id,
                            objective_name,
                            score_value,
                            actor_id,
                        } => (
                            scoreboard_id.id,
                            objective_name,
                            *score_value,
                            Identity::Entity {
                                unique_id: actor_id.to_string(),
                            },
                        ),
                        ScorePacketEntry::ChangeFakePlayer {
                            scoreboard_id,
                            objective_name,
                            score_value,
                            fake_player_name,
                        } => (
                            scoreboard_id.id,
                            objective_name,
                            *score_value,
                            Identity::FakePlayer {
                                name: fake_player_name.clone(),
                            },
                        ),
                    };
                    let key = (id, objective.clone());
                    if self.scores.len() < MAX_SCORES || self.scores.contains_key(&key) {
                        self.scores.insert(key, Score { score, identity });
                    }
                }
            }
            Protocol::SetScoreboardIdentityPacket(packet) => {
                use bedrock::protocol::v2168::packets::SetScoreboardIdentityPacket;
                match packet.as_ref() {
                    SetScoreboardIdentityPacket::Update(entries) => {
                        for entry in entries {
                            if let Some(uid) = entry.player_unique_id
                                && (self.identities.len() < MAX_SCORES
                                    || self.identities.contains_key(&entry.scoreboard_id.id))
                            {
                                self.identities.insert(entry.scoreboard_id.id, uid);
                            }
                        }
                    }
                    SetScoreboardIdentityPacket::Remove(entries) => {
                        for entry in entries {
                            self.identities.remove(&entry.scoreboard_id.id);
                        }
                    }
                }
            }
            _ => {}
        }
    }

    pub(crate) fn sidebar_summary(&self, actors: &crate::actors::Actors) -> Option<Value> {
        let display = self.displays.get("sidebar")?;
        let mut entries: Vec<(i32, String)> = self
            .scores
            .iter()
            .filter(|((_, obj), _)| obj == &display.objective)
            .map(|((sb_id, _), score)| {
                let name = match &score.identity {
                    Identity::FakePlayer { name } => name.clone(),
                    Identity::Player { unique_id } => {
                        let parsed_uid = unique_id
                            .parse::<i64>()
                            .ok()
                            .or_else(|| self.identities.get(sb_id).copied());
                        parsed_uid
                            .and_then(|uid| {
                                actors
                                    .player_roster()
                                    .find(|p| p.unique_id == uid)
                                    .map(|p| p.name.clone())
                            })
                            .unwrap_or_else(|| format!("Player#{unique_id}"))
                    }
                    Identity::Entity { unique_id } => format!("Entity#{unique_id}"),
                };
                (score.score, name)
            })
            .collect();
        if display.ascending {
            entries.sort_by(|a, b| a.0.cmp(&b.0).then_with(|| a.1.cmp(&b.1)));
        } else {
            entries.sort_by(|a, b| b.0.cmp(&a.0).then_with(|| a.1.cmp(&b.1)));
        }
        entries.truncate(15);
        Some(json!({
            "objective": display.objective,
            "label": display.label,
            "entries": entries
                .into_iter()
                .map(|(score, name)| json!({"name": name, "score": score}))
                .collect::<Vec<_>>(),
        }))
    }

    pub(crate) fn snapshot(&self, objective: Option<&str>) -> Value {
        let scores: Vec<_> = self.scores.iter()
            .filter(|((_, name), _)| objective.is_none_or(|objective| name == objective))
            .map(|((id, name), score)| json!({"id": id.to_string(), "objective": name, "entry": score}))
            .collect();
        json!({"displays": self.displays, "scores": scores})
    }
}
