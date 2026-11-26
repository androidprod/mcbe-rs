use crate::Protocol;
use std::collections::BTreeMap;

const MAX_TRACKED_ACTORS: usize = 2048;

/// A nearby actor last observed in server packets. Position is at its feet.
#[derive(Clone, Debug)]
pub struct RemoteActor {
    pub runtime_id: u64,
    pub kind: String,
    pub feet: (f32, f32, f32),
    pub yaw: f32,
    unique_id: i64,
}

#[derive(Default)]
pub(crate) struct Actors(BTreeMap<u64, RemoteActor>);

impl Actors {
    pub(crate) fn iter(&self) -> impl Iterator<Item = &RemoteActor> {
        self.0.values()
    }

    pub(crate) fn get(&self, id: u64) -> Option<&RemoteActor> {
        self.0.get(&id)
    }

    fn insert(&mut self, actor: RemoteActor) {
        if [actor.feet.0, actor.feet.1, actor.feet.2, actor.yaw].into_iter().all(f32::is_finite)
            && (self.0.len() < MAX_TRACKED_ACTORS || self.0.contains_key(&actor.runtime_id))
        {
            self.0.insert(actor.runtime_id, actor);
        }
    }

    fn relocate(&mut self, id: u64, axes: (Option<f32>, Option<f32>, Option<f32>), yaw: Option<f32>) {
        let Some(actor) = self.0.get_mut(&id) else { return };
        let (x, y, z) = axes;
        if let Some(x) = x.filter(|v| v.is_finite()) { actor.feet.0 = x; }
        if let Some(y) = y.filter(|v| v.is_finite()) {
            actor.feet.1 = actor_y(&actor.kind, y);
        }
        if let Some(z) = z.filter(|v| v.is_finite()) { actor.feet.2 = z; }
        if let Some(yaw) = yaw.filter(|v| v.is_finite()) { actor.yaw = yaw; }
    }

    pub(crate) fn observe(&mut self, packet: &Protocol, local_id: Option<u64>) {
        match packet {
            Protocol::StartGamePacket(_) | Protocol::ChangeDimensionPacket(_) => self.0.clear(),
            Protocol::AddActorPacket(p) if Some(p.target_runtime_id.0) != local_id => {
                // Item drops and projectiles are not melee targets.
                let kind = p.actor_type.as_str();
                if p.attributes.iter().any(|attr| attr.attribute_name == "minecraft:health")
                    || matches!(kind.strip_prefix("minecraft:"), Some(
                        "zombie" | "husk" | "drowned" | "skeleton" | "stray" | "creeper" |
                        "spider" | "cave_spider" | "slime" | "magma_cube" | "enderman" |
                        "pig" | "cow" | "sheep" | "chicken" | "wolf" | "cat" | "villager_v2" |
                        "witch" | "pillager" | "horse" | "rabbit" | "goat" | "bee"
                    ))
                {
                    self.insert(RemoteActor {
                        runtime_id: p.target_runtime_id.0,
                        unique_id: p.target_actor_id.0,
                        kind: kind.to_owned(),
                        feet: p.position,
                        yaw: p.y_body_rotation,
                    });
                }
            }
            Protocol::AddPlayerPacket(p) if Some(p.target_runtime_id.0) != local_id => {
                self.insert(RemoteActor {
                    runtime_id: p.target_runtime_id.0,
                    unique_id: p.abilities_data.target_player_raw_id,
                    kind: "minecraft:player".to_owned(),
                    feet: (p.position.0, actor_y("minecraft:player", p.position.1), p.position.2),
                    yaw: p.rotation.1,
                });
            }
            Protocol::RemoveActorPacket(p) => {
                self.0.retain(|_, actor| actor.unique_id != p.target_actor_id.0);
            }
            Protocol::MoveActorAbsolutePacket(p) => {
                let data = &p.move_data;
                let (x, y, z) = data.position;
                self.relocate(data.actor_runtime_id.0, (Some(x), Some(y), Some(z)), Some(angle(data.rotation_y)));
            }
            Protocol::MoveActorDeltaPacket(p) => {
                let data = &p.move_data;
                self.relocate(
                    data.actor_runtime_id.0,
                    (data.position_x, data.position_y, data.position_z),
                    data.rotation_y.map(angle),
                );
            }
            Protocol::MovePlayerPacket(p) => {
                let (x, y, z) = p.position;
                self.relocate(p.player_runtime_id.0, (Some(x), Some(y), Some(z)), Some(p.rotation.1));
            }
            _ => {}
        }
    }
}

fn actor_y(kind: &str, y: f32) -> f32 {
    if kind == "minecraft:player" { y - crate::physics::STANDING_EYE_HEIGHT } else { y }
}

fn angle(value: i8) -> f32 {
    f32::from(u8::from_ne_bytes(value.to_ne_bytes())) * (360.0 / 256.0)
}

#[cfg(test)]
mod tests {
    use super::*;
    use bedrock::protocol::v662::{packets::RemoveActorPacket, types::ActorUniqueID};

    #[test]
    fn position_updates_preserve_absent_axes_and_removal_uses_unique_id() {
        let mut actors = Actors::default();
        actors.insert(RemoteActor {
            runtime_id: u64::MAX,
            unique_id: -20,
            kind: "minecraft:pig".into(),
            feet: (1.0, 63.0, 3.0),
            yaw: 0.0,
        });
        actors.relocate(u64::MAX, (Some(2.0), None, Some(f32::NAN)), Some(angle(-64)));
        let pig = actors.get(u64::MAX).unwrap();
        assert_eq!(pig.feet, (2.0, 63.0, 3.0));
        assert_eq!(pig.yaw, 270.0);
        actors.observe(
            &Protocol::RemoveActorPacket(Box::new(RemoveActorPacket {
                target_actor_id: ActorUniqueID(-20),
            })),
            None,
        );
        assert!(actors.get(u64::MAX).is_none());
    }
}
