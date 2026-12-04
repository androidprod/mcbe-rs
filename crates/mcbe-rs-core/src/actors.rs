use crate::Protocol;
use bedrock::protocol::v662::enums::ContainerID;
use bedrock::protocol::v898::packets::MobEffectEvent;
use bedrock::protocol::v975::enums::ActorEvent;
use bedrock::protocol::v2193::packets::BossEventUpdateType;
use serde::Serialize;
use std::collections::BTreeMap;

const MAX_TRACKED_ACTORS: usize = 2048;

/// High-level tactical category for nearby actors.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ActorCategory {
    Boss,
    Crystal,
    Player,
    Hostile,
    Projectile,
    Hazard,
    Passive,
    Item,
    Other,
}

impl ActorCategory {
    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Boss => "boss",
            Self::Crystal => "crystal",
            Self::Player => "player",
            Self::Hostile => "hostile",
            Self::Projectile => "projectile",
            Self::Hazard => "hazard",
            Self::Passive => "passive",
            Self::Item => "item",
            Self::Other => "other",
        }
    }
}

/// Server-reported actor attribute entry.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct TrackedAttribute {
    pub name: String,
    pub current: f32,
    pub min: f32,
    pub max: f32,
    pub default_value: f32,
}

/// Active status effect tracked from MobEffectPacket.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct TrackedEffect {
    pub effect_id: i32,
    pub name: &'static str,
    pub amplifier: i32,
    pub level: i32,
    pub duration_ticks: i32,
    pub show_particles: bool,
    pub ambient: bool,
    pub tick: u64,
}

#[derive(Clone, Debug, PartialEq)]
pub(crate) struct RawItemDescriptor {
    pub id: i16,
    pub count: u16,
    pub aux_value: u32,
    pub block_runtime_id: u32,
}

impl RawItemDescriptor {
    pub(crate) fn from_v1(item: &bedrock::protocol::v2168::types::NetworkItemStackDescriptor) -> Option<Self> {
        (item.id != 0 && item.stack_size != 0).then_some(Self {
            id: item.id,
            count: item.stack_size,
            aux_value: item.aux_value,
            block_runtime_id: item.block_runtime_id,
        })
    }

    fn from_v2(item: &bedrock::protocol::v2168::types::NetworkItemStackDescriptorV2) -> Option<Self> {
        (item.id != 0 && item.stack_size != 0).then_some(Self {
            id: item.id,
            count: item.stack_size,
            aux_value: item.aux_value,
            block_runtime_id: item.block_runtime_id,
        })
    }
}

#[derive(Clone, Debug, Default)]
pub(crate) struct ActorEquipmentRaw {
    pub main_hand: Option<RawItemDescriptor>,
    pub offhand: Option<RawItemDescriptor>,
    pub head: Option<RawItemDescriptor>,
    pub torso: Option<RawItemDescriptor>,
    pub legs: Option<RawItemDescriptor>,
    pub feet: Option<RawItemDescriptor>,
    pub body: Option<RawItemDescriptor>,
}

/// A dropped item entity spawned via AddItemActorPacket.
#[derive(Clone, Debug)]
pub struct TrackedItemActor {
    pub runtime_id: u64,
    pub unique_id: i64,
    pub item: Option<RawItemDescriptor>,
    pub feet: (f32, f32, f32),
    pub velocity: (f32, f32, f32),
}

pub fn effect_name(effect_id: i32) -> &'static str {
    match effect_id {
        1 => "speed",
        2 => "slowness",
        3 => "haste",
        4 => "mining_fatigue",
        5 => "strength",
        6 => "instant_health",
        7 => "instant_damage",
        8 => "jump_boost",
        9 => "nausea",
        10 => "regeneration",
        11 => "resistance",
        12 => "fire_resistance",
        13 => "water_breathing",
        14 => "invisibility",
        15 => "blindness",
        16 => "night_vision",
        17 => "hunger",
        18 => "weakness",
        19 => "poison",
        20 => "wither",
        21 => "health_boost",
        22 => "absorption",
        23 => "saturation",
        24 => "levitation",
        25 => "fatal_poison",
        26 => "conduit_power",
        27 => "slow_falling",
        28 => "bad_omen",
        29 => "village_hero",
        30 => "darkness",
        31 => "trial_omen",
        32 => "wind_charged",
        33 => "weaving",
        34 => "oozing",
        35 => "infested",
        36 => "raid_omen",
        _ => "unknown",
    }
}

/// A nearby actor last observed in server packets. Position is at its feet.
#[derive(Clone, Debug)]
pub struct RemoteActor {
    pub runtime_id: u64,
    pub kind: String,
    pub feet: (f32, f32, f32),
    pub velocity: (f32, f32, f32),
    pub yaw: f32,
    pub health: Option<f32>,
    pub max_health: Option<f32>,
    pub(crate) unique_id: i64,
}

impl RemoteActor {
    /// Classify actor tactically for AI boss fights & PvP.
    pub fn category(&self) -> ActorCategory {
        classify_actor_kind(&self.kind)
    }

    /// Approximate Bedrock hitbox `(half_width, height)` for raycasting and melee AABB reach.
    pub fn dimensions(&self) -> (f32, f32) {
        actor_dimensions(&self.kind)
    }

    /// Center of this actor's bounding box `(x, feet_y + height/2, z)`.
    pub fn center(&self) -> (f32, f32, f32) {
        let (_, h) = self.dimensions();
        (self.feet.0, self.feet.1 + h * 0.5, self.feet.2)
    }

    /// Squared Euclidean distance from `point` to the closest point on this actor's AABB.
    pub fn distance_squared_to_aabb(&self, point: (f32, f32, f32)) -> f32 {
        let (hw, h) = self.dimensions();
        let cx = point.0.clamp(self.feet.0 - hw, self.feet.0 + hw);
        let cy = point.1.clamp(self.feet.1, self.feet.1 + h);
        let cz = point.2.clamp(self.feet.2 - hw, self.feet.2 + hw);
        (point.0 - cx).powi(2) + (point.1 - cy).powi(2) + (point.2 - cz).powi(2)
    }
}

pub fn classify_actor_kind(kind: &str) -> ActorCategory {
    match kind.strip_prefix("minecraft:").unwrap_or(kind) {
        "ender_dragon" | "wither" | "elder_guardian" | "warden" => ActorCategory::Boss,
        "ender_crystal" => ActorCategory::Crystal,
        "player" => ActorCategory::Player,
        "dragon_fireball" | "area_effect_cloud" | "tnt" | "lightning_bolt" => ActorCategory::Hazard,
        "arrow" | "thrown_trident" | "fireball" | "small_fireball" | "wither_skull"
        | "wither_skull_dangerous" | "shulker_bullet" | "breeze_wind_charge_projectile"
        | "wind_charge_projectile" | "llama_spit" | "evocation_fang"
        | "ender_pearl" | "snowball" | "egg" | "splash_potion" | "lingering_potion" => {
            ActorCategory::Projectile
        }
        "zombie" | "husk" | "drowned" | "zombie_villager" | "zombie_villager_v2"
        | "skeleton" | "stray" | "wither_skeleton" | "bogged"
        | "creeper" | "spider" | "cave_spider" | "slime" | "magma_cube"
        | "enderman" | "endermite" | "silverfish" | "shulker" | "phantom"
        | "witch" | "pillager" | "vindicator" | "evoker" | "evocation_illager" | "ravager" | "vex"
        | "blaze" | "ghast" | "piglin" | "piglin_brute" | "zombified_piglin" | "hoglin" | "zoglin"
        | "guardian" | "breeze" | "creaking" | "iron_golem" => ActorCategory::Hostile,
        "pig" | "cow" | "sheep" | "chicken" | "wolf" | "cat" | "villager" | "villager_v2"
        | "horse" | "donkey" | "mule" | "llama" | "trader_llama" | "wandering_trader"
        | "rabbit" | "goat" | "bee" | "snow_golem" | "fox" | "axolotl" | "squid" | "glow_squid"
        | "dolphin" | "turtle" | "panda" | "mooshroom" | "allay" | "frog" | "sniffer"
        | "armadillo" | "ocelot" | "parrot" | "polar_bear" | "strider" | "camel"
        | "camel_husk" | "happy_ghast" => ActorCategory::Passive,
        _ => ActorCategory::Other,
    }
}

pub fn actor_dimensions(kind: &str) -> (f32, f32) {
    match kind.strip_prefix("minecraft:").unwrap_or(kind) {
        "ender_dragon" => (4.0, 4.0),
        "ender_crystal" => (1.0, 2.0),
        "wither" => (0.9, 3.5),
        "warden" => (0.7, 2.9),
        "iron_golem" | "ravager" => (0.95, 2.7),
        "enderman" | "creaking" => (0.4, 2.9),
        "ghast" | "happy_ghast" => (2.0, 4.0),
        "elder_guardian" => (1.0, 2.0),
        "spider" | "cave_spider" => (0.7, 0.9),
        "dragon_fireball" | "fireball" | "wither_skull" | "wither_skull_dangerous" => (0.5, 1.0),
        "area_effect_cloud" => (2.0, 0.6),
        "arrow" | "thrown_trident" | "snowball" | "egg" | "ender_pearl" => (0.25, 0.5),
        "chicken" | "rabbit" | "bee" | "frog" | "endermite" | "silverfish" => (0.3, 0.7),
        "pig" | "sheep" | "wolf" | "cat" | "fox" | "goat" => (0.45, 0.95),
        "cow" | "mooshroom" | "horse" | "donkey" | "mule" | "llama" => (0.55, 1.5),
        "player" => (0.35, 1.8),
        _ => (0.45, 1.8),
    }
}

fn should_track_actor(kind: &str, has_health: bool) -> bool {
    has_health || is_rideable(kind) || !matches!(classify_actor_kind(kind), ActorCategory::Other)
}

pub(crate) fn is_rideable(kind: &str) -> bool {
    let kind = kind.strip_prefix("minecraft:").unwrap_or(kind);
    matches!(kind, "boat" | "chest_boat" | "raft" | "chest_raft" | "minecart" | "horse" | "donkey"
        | "mule" | "skeleton_horse" | "zombie_horse" | "camel" | "strider" | "pig" | "llama" | "happy_ghast")
        || kind.ends_with("_boat") || kind.ends_with("_raft")
}

#[derive(Clone, Debug)]
pub struct BossBarState {
    pub name: String,
    pub health_percent: f32,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub(crate) struct PlayerIdentity {
    pub uuid: uuid::Uuid,
    pub name: String,
    pub unique_id: i64,
}

#[derive(Default)]
pub(crate) struct Actors {
    actors: BTreeMap<u64, RemoteActor>,
    player_identities: BTreeMap<u64, PlayerIdentity>,
    player_roster: BTreeMap<uuid::Uuid, PlayerIdentity>,
    flags: BTreeMap<u64, i64>,
    items: BTreeMap<u64, TrackedItemActor>,
    attributes: BTreeMap<u64, BTreeMap<String, TrackedAttribute>>,
    effects: BTreeMap<u64, BTreeMap<i32, TrackedEffect>>,
    equipment: BTreeMap<u64, ActorEquipmentRaw>,
    boss_bars: BTreeMap<i64, BossBarState>,
    pub(crate) dragon_ever_seen: bool,
    pub(crate) dragon_death_observed: bool,
    pub(crate) dragon_boss_percent: Option<f32>,
}

impl Actors {
    pub(crate) fn player_identity(&self, id: u64) -> Option<&PlayerIdentity> {
        self.player_identities.get(&id)
    }

    pub(crate) fn player_roster(&self) -> impl Iterator<Item = &PlayerIdentity> {
        self.player_roster.values()
    }

    pub(crate) fn flags(&self, id: u64) -> Option<i64> {
        self.flags.get(&id).copied()
    }

    fn observe_flags(&mut self, id: u64, metadata: &[bedrock::protocol::v662::types::DataItem<Protocol>]) {
        use bedrock::protocol::v924::enums::ActorDataIDs;
        use bedrock::protocol::v2168::enums::DataItemType;
        let flags = metadata.iter().find_map(|entry| match (&entry.data_item_id, &entry.data_item_type) {
            // Metadata property 0 is the low-order entity flags word.
            (ActorDataIDs::Reserved0, DataItemType::Int64(flags)) => Some(*flags),
            _ => None,
        });
        if let Some(flags) = flags {
            self.flags.insert(id, flags);
        }
    }

    pub(crate) fn iter(&self) -> impl Iterator<Item = &RemoteActor> {
        self.actors.values()
    }

    pub(crate) fn get(&self, id: u64) -> Option<&RemoteActor> {
        self.actors.get(&id)
    }

    pub(crate) fn items(&self) -> impl Iterator<Item = &TrackedItemActor> {
        self.items.values()
    }

    pub(crate) fn item(&self, id: u64) -> Option<&TrackedItemActor> {
        self.items.get(&id)
    }

    pub(crate) fn attributes_for(&self, id: u64) -> Vec<TrackedAttribute> {
        self.attributes
            .get(&id)
            .map(|m| m.values().cloned().collect())
            .unwrap_or_default()
    }

    pub(crate) fn has_attribute_record(&self, id: u64) -> bool {
        self.attributes.contains_key(&id) || self.actors.contains_key(&id)
    }

    pub(crate) fn effects_for(&self, id: u64) -> Vec<TrackedEffect> {
        self.effects
            .get(&id)
            .map(|m| m.values().cloned().collect())
            .unwrap_or_default()
    }

    pub(crate) fn equipment_for(&self, id: u64) -> Option<&ActorEquipmentRaw> {
        self.equipment.get(&id)
    }

    pub(crate) fn clear_effects_for(&mut self, id: u64) {
        self.effects.remove(&id);
    }

    pub(crate) fn insert(&mut self, actor: RemoteActor) {
        if [
            actor.feet.0,
            actor.feet.1,
            actor.feet.2,
            actor.velocity.0,
            actor.velocity.1,
            actor.velocity.2,
            actor.yaw,
        ]
        .into_iter()
        .all(f32::is_finite)
            && (self.actors.len() < MAX_TRACKED_ACTORS || self.actors.contains_key(&actor.runtime_id))
        {
            self.player_identities.remove(&actor.runtime_id);
            self.flags.remove(&actor.runtime_id);
            self.actors.insert(actor.runtime_id, actor);
        }
    }

    fn insert_attribute(
        &mut self,
        id: u64,
        name: &str,
        current: f32,
        min: f32,
        max: f32,
        default_value: f32,
    ) {
        if !current.is_finite() {
            return;
        }
        if self.attributes.len() >= MAX_TRACKED_ACTORS && !self.attributes.contains_key(&id) {
            return;
        }
        self.attributes.entry(id).or_default().insert(
            name.to_owned(),
            TrackedAttribute {
                name: name.to_owned(),
                current,
                min,
                max,
                default_value,
            },
        );
    }

    fn record_attributes(&mut self, id: u64, list: &[bedrock::protocol::v729::packets::AttributeData<Protocol>]) {
        for attr in list {
            self.insert_attribute(
                id,
                &attr.attribute_name,
                attr.current_value,
                attr.min_value,
                attr.max_value,
                attr.default_value,
            );
        }
    }

    fn record_attribute_entries(&mut self, id: u64, list: &[bedrock::protocol::v662::packets::AttributeEntry]) {
        for attr in list {
            self.insert_attribute(
                id,
                &attr.attribute_name,
                attr.current_value,
                attr.min_value,
                attr.max_value,
                attr.max_value,
            );
        }
    }

    fn relocate(&mut self, id: u64, axes: (Option<f32>, Option<f32>, Option<f32>), yaw: Option<f32>) {
        if let Some(item) = self.items.get_mut(&id) {
            let (x, y, z) = axes;
            let prev = item.feet;
            if let Some(x) = x.filter(|v| v.is_finite()) {
                item.feet.0 = x;
            }
            if let Some(y) = y.filter(|v| v.is_finite()) {
                item.feet.1 = y;
            }
            if let Some(z) = z.filter(|v| v.is_finite()) {
                item.feet.2 = z;
            }
            let (dx, dy, dz) = (item.feet.0 - prev.0, item.feet.1 - prev.1, item.feet.2 - prev.2);
            if dx != 0.0 || dy != 0.0 || dz != 0.0 {
                item.velocity = (dx, dy, dz);
            }
            return;
        }
        let Some(actor) = self.actors.get_mut(&id) else { return };
        let (x, y, z) = axes;
        let prev = actor.feet;
        if let Some(x) = x.filter(|v| v.is_finite()) {
            actor.feet.0 = x;
        }
        if let Some(y) = y.filter(|v| v.is_finite()) {
            actor.feet.1 = actor_y(&actor.kind, y);
        }
        if let Some(z) = z.filter(|v| v.is_finite()) {
            actor.feet.2 = z;
        }
        let dx = actor.feet.0 - prev.0;
        let dy = actor.feet.1 - prev.1;
        let dz = actor.feet.2 - prev.2;
        if dx != 0.0 || dy != 0.0 || dz != 0.0 {
            // Smooth per-tick velocity estimate (blocks/tick) when SetActorMotion isn't sent for deltas.
            actor.velocity = (dx, dy, dz);
        }
        if let Some(yaw) = yaw.filter(|v| v.is_finite()) {
            actor.yaw = yaw;
        }
    }

    pub(crate) fn observe(&mut self, packet: &Protocol, local_id: Option<u64>) {
        match packet {
            Protocol::StartGamePacket(_) => {
                self.actors.clear();
                self.player_identities.clear();
                self.player_roster.clear();
                self.flags.clear();
                self.items.clear();
                self.attributes.clear();
                self.effects.clear();
                self.equipment.clear();
                self.boss_bars.clear();
                self.dragon_ever_seen = false;
                self.dragon_death_observed = false;
                self.dragon_boss_percent = None;
            }
            Protocol::ChangeDimensionPacket(_) => {
                self.actors.clear();
                self.player_identities.clear();
                self.flags.clear();
                self.items.clear();
                self.attributes.clear();
                self.effects.clear();
                self.equipment.clear();
                self.boss_bars.clear();
            }
            Protocol::PlayerListPacket(packet) => {
                use bedrock::protocol::v2225::packets::PlayerListEntry;
                for entry in &packet.entries {
                    match entry {
                        PlayerListEntry::Add(entry) => {
                            if self.player_roster.len() < MAX_TRACKED_ACTORS
                                || self.player_roster.contains_key(&entry.uuid)
                            {
                                self.player_roster.insert(entry.uuid, PlayerIdentity {
                                    uuid: entry.uuid,
                                    name: entry.player_name.clone(),
                                    unique_id: entry.target_actor_id.0,
                                });
                            }
                        }
                        PlayerListEntry::Remove { uuid } => {
                            self.player_roster.remove(uuid);
                        }
                    }
                }
            }
            Protocol::AddActorPacket(p) if Some(p.target_runtime_id.0) != local_id => {
                let kind = p.actor_type.as_str();
                if kind == "minecraft:ender_dragon" || kind == "ender_dragon" {
                    self.dragon_ever_seen = true;
                    self.dragon_death_observed = false;
                }
                self.record_attribute_entries(p.target_runtime_id.0, &p.attributes);
                let health_attr = p
                    .attributes
                    .iter()
                    .find(|attr| attr.attribute_name == "minecraft:health");
                if should_track_actor(kind, health_attr.is_some()) {
                    let vel = p.velocity;
                    let velocity = if vel.0.is_finite() && vel.1.is_finite() && vel.2.is_finite() {
                        vel
                    } else {
                        (0.0, 0.0, 0.0)
                    };
                    self.insert(RemoteActor {
                        runtime_id: p.target_runtime_id.0,
                        unique_id: p.target_actor_id.0,
                        kind: kind.to_owned(),
                        feet: p.position,
                        velocity,
                        yaw: p.y_body_rotation,
                        health: health_attr.map(|a| a.current_value.max(0.0)),
                        max_health: health_attr
                            .map(|a| a.max_value)
                            .filter(|v| v.is_finite() && *v > 0.0),
                    });
                    if self.actors.contains_key(&p.target_runtime_id.0) {
                        self.observe_flags(p.target_runtime_id.0, &p.actor_data);
                    }
                }
            }
            Protocol::AddPlayerPacket(p) if Some(p.target_runtime_id.0) != local_id => {
                let vel = p.velocity;
                let velocity = if vel.0.is_finite() && vel.1.is_finite() && vel.2.is_finite() {
                    vel
                } else {
                    (0.0, 0.0, 0.0)
                };
                self.insert(RemoteActor {
                    runtime_id: p.target_runtime_id.0,
                    unique_id: p.abilities_data.target_player_raw_id,
                    kind: "minecraft:player".to_owned(),
                    // AddPlayer spawns at the feet. Movement packets for players
                    // use a vertical offset and are normalized separately.
                    feet: p.position,
                    velocity,
                    yaw: p.rotation.1,
                    health: None,
                    max_health: None,
                });
                if self.actors.get(&p.target_runtime_id.0).is_some_and(|actor| {
                    actor.unique_id == p.abilities_data.target_player_raw_id
                        && actor.category() == ActorCategory::Player
                }) {
                    self.player_identities.insert(p.target_runtime_id.0, PlayerIdentity {
                        uuid: p.uuid,
                        name: p.player_name.clone(),
                        unique_id: p.abilities_data.target_player_raw_id,
                    });
                }
                let eq = self.equipment.entry(p.target_runtime_id.0).or_default();
                eq.main_hand = RawItemDescriptor::from_v1(&p.carried_item);
                if self.actors.contains_key(&p.target_runtime_id.0) {
                    self.observe_flags(p.target_runtime_id.0, &p.entity_data);
                }
            }
            Protocol::SetActorDataPacket(packet) if Some(packet.target_runtime_id.0) == local_id
                || self.actors.contains_key(&packet.target_runtime_id.0) => {
                self.observe_flags(packet.target_runtime_id.0, &packet.actor_data);
            }
            Protocol::AddItemActorPacket(p) => {
                if [
                    p.position.0,
                    p.position.1,
                    p.position.2,
                    p.velocity.0,
                    p.velocity.1,
                    p.velocity.2,
                ]
                .into_iter()
                .all(f32::is_finite)
                    && (self.items.len() < MAX_TRACKED_ACTORS
                        || self.items.contains_key(&p.target_runtime_id.0))
                {
                    self.items.insert(
                        p.target_runtime_id.0,
                        TrackedItemActor {
                            runtime_id: p.target_runtime_id.0,
                            unique_id: p.target_actor_id.0,
                            item: RawItemDescriptor::from_v1(&p.item),
                            feet: p.position,
                            velocity: p.velocity,
                        },
                    );
                }
            }
            Protocol::TakeItemActorPacket(p) => {
                self.items.remove(&p.item_runtime_id.0);
            }
            Protocol::RemoveActorPacket(p) => {
                let mut removed_ids = Vec::new();
                self.actors.retain(|id, actor| {
                    let keep = actor.unique_id != p.target_actor_id.0;
                    if !keep {
                        removed_ids.push(*id);
                    }
                    keep
                });
                self.items.retain(|id, item| {
                    let keep = item.unique_id != p.target_actor_id.0;
                    if !keep {
                        removed_ids.push(*id);
                    }
                    keep
                });
                for id in removed_ids {
                    self.player_identities.remove(&id);
                    self.flags.remove(&id);
                    self.attributes.remove(&id);
                    self.effects.remove(&id);
                    self.equipment.remove(&id);
                }
            }
            Protocol::SetActorMotionPacket(p) if Some(p.target_runtime_id.0) != local_id => {
                if let Some(actor) = self.actors.get_mut(&p.target_runtime_id.0)
                    && p.motion.0.is_finite()
                    && p.motion.1.is_finite()
                    && p.motion.2.is_finite()
                {
                    actor.velocity = p.motion;
                }
            }
            Protocol::UpdateAttributesPacket(p) => {
                self.record_attributes(p.target_runtime_id.0, &p.attribute_list);
                if Some(p.target_runtime_id.0) != local_id
                    && let Some(actor) = self.actors.get_mut(&p.target_runtime_id.0)
                    && let Some(hp) = p
                        .attribute_list
                        .iter()
                        .find(|a| a.attribute_name == "minecraft:health")
                {
                    if hp.current_value.is_finite() {
                        actor.health = Some(hp.current_value.max(0.0));
                        if (actor.kind == "minecraft:ender_dragon" || actor.kind == "ender_dragon")
                            && hp.current_value <= 0.0
                        {
                            self.dragon_death_observed = true;
                        }
                    }
                    if hp.max_value.is_finite() && hp.max_value > 0.0 {
                        actor.max_health = Some(hp.max_value);
                    }
                }
            }
            Protocol::ActorEventPacket(p) if matches!(p.event_id, ActorEvent::Death) => {
                if let Some(actor) = self.actors.get_mut(&p.target_runtime_id.0) {
                    actor.health = Some(0.0);
                    if actor.kind == "minecraft:ender_dragon" || actor.kind == "ender_dragon" {
                        self.dragon_death_observed = true;
                    }
                }
            }
            Protocol::BossEventPacket(p) => {
                let uid = p.target_actor_id.0;
                let is_dragon_uid = self.actors.values().any(|a| {
                    a.unique_id == uid
                        && (a.kind == "minecraft:ender_dragon" || a.kind == "ender_dragon")
                }) || p.name.to_lowercase().contains("ender dragon")
                    || self.boss_bars.get(&uid).is_some_and(|b| b.name.to_lowercase().contains("ender dragon"));
                match p.event_type {
                    BossEventUpdateType::Add => {
                        let name = if p.name.is_empty() { p.filtered_name.clone() } else { p.name.clone() };
                        if is_dragon_uid {
                            self.dragon_ever_seen = true;
                            self.dragon_boss_percent = Some(p.health_percent);
                            if p.health_percent > 0.0 {
                                self.dragon_death_observed = false;
                            }
                        }
                        self.boss_bars.insert(uid, BossBarState {
                            name,
                            health_percent: p.health_percent,
                        });
                    }
                    BossEventUpdateType::UpdatePercent => {
                        if let Some(bar) = self.boss_bars.get_mut(&uid) {
                            bar.health_percent = p.health_percent;
                        }
                        if is_dragon_uid {
                            self.dragon_ever_seen = true;
                            self.dragon_boss_percent = Some(p.health_percent);
                            if p.health_percent <= 0.0 {
                                self.dragon_death_observed = true;
                            }
                        }
                    }
                    BossEventUpdateType::UpdateName => {
                        let name = if p.name.is_empty() { p.filtered_name.clone() } else { p.name.clone() };
                        if let Some(bar) = self.boss_bars.get_mut(&uid) {
                            bar.name = name;
                        }
                    }
                    BossEventUpdateType::Remove => {
                        self.boss_bars.remove(&uid);
                        if is_dragon_uid && self.dragon_ever_seen {
                            self.dragon_boss_percent = Some(0.0);
                            self.dragon_death_observed = true;
                        }
                    }
                    _ => {}
                }
            }
            Protocol::MobArmorEquipmentPacket(p) => {
                if self.equipment.len() < MAX_TRACKED_ACTORS
                    || self.equipment.contains_key(&p.target_runtime_id.0)
                {
                    let eq = self.equipment.entry(p.target_runtime_id.0).or_default();
                    eq.head = RawItemDescriptor::from_v2(&p.head);
                    eq.torso = RawItemDescriptor::from_v2(&p.torso);
                    eq.legs = RawItemDescriptor::from_v2(&p.legs);
                    eq.feet = RawItemDescriptor::from_v2(&p.feet);
                    eq.body = RawItemDescriptor::from_v2(&p.body);
                }
            }
            Protocol::MobEquipmentPacket(p) => {
                if self.equipment.len() < MAX_TRACKED_ACTORS
                    || self.equipment.contains_key(&p.target_runtime_id.0)
                {
                    let eq = self.equipment.entry(p.target_runtime_id.0).or_default();
                    if p.container_id == ContainerID::OFFHAND {
                        eq.offhand = RawItemDescriptor::from_v2(&p.item);
                    } else if p.container_id == ContainerID::INVENTORY {
                        eq.main_hand = RawItemDescriptor::from_v2(&p.item);
                    }
                }
            }
            Protocol::MobEffectPacket(p) => {
                let id = p.target_runtime_id.0;
                if self.effects.len() < MAX_TRACKED_ACTORS || self.effects.contains_key(&id) {
                    let map = self.effects.entry(id).or_default();
                    match p.event_id {
                        MobEffectEvent::Remove => {
                            map.remove(&p.effect_id);
                        }
                        MobEffectEvent::Add | MobEffectEvent::Update => {
                            map.insert(
                                p.effect_id,
                                TrackedEffect {
                                    effect_id: p.effect_id,
                                    name: effect_name(p.effect_id),
                                    amplifier: p.effect_amplifier,
                                    level: p.effect_amplifier.saturating_add(1),
                                    duration_ticks: p.effect_duration_ticks,
                                    show_particles: p.show_particles,
                                    ambient: p.ambient,
                                    tick: p.tick,
                                },
                            );
                        }
                        MobEffectEvent::Invalid => {}
                    }
                }
            }
            Protocol::MoveActorAbsolutePacket(p) => {
                let data = &p.move_data;
                let (x, y, z) = data.position;
                self.relocate(
                    data.actor_runtime_id.0,
                    (Some(x), Some(y), Some(z)),
                    Some(angle(data.rotation_y)),
                );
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
                self.relocate(
                    p.player_runtime_id.0,
                    (Some(x), Some(y), Some(z)),
                    Some(p.rotation.1),
                );
            }
            _ => {}
        }
    }
}

fn actor_y(kind: &str, y: f32) -> f32 {
    if kind == "minecraft:player" {
        y - crate::physics::STANDING_EYE_HEIGHT
    } else {
        y
    }
}

fn angle(value: i8) -> f32 {
    f32::from(u8::from_ne_bytes(value.to_ne_bytes())) * (360.0 / 256.0)
}

#[cfg(test)]
mod tests {
    use super::*;
    use bedrock::protocol::v662::{packets::RemoveActorPacket, types::ActorUniqueID};

    #[test]
    fn player_spawn_keeps_the_server_name_uuid_and_feet_until_removed() {
        use bedrock::protocol::v662::{
            enums::{BuildPlatform, CommandPermissionLevel, GameType},
            types::{ActorRuntimeID, PropertySyncData},
        };
        use bedrock::protocol::v776::types::SerializedAbilitiesData;
        use bedrock::protocol::v2168::types::NetworkItemStackDescriptor;
        use bedrock::protocol::v2225::packets::AddPlayerPacket;

        let uuid = uuid::Uuid::from_u128(17);
        let mut actors = Actors::default();
        actors.observe(&Protocol::AddPlayerPacket(Box::new(AddPlayerPacket {
            uuid, player_name: "droidprod".to_owned(), target_runtime_id: ActorRuntimeID(55),
            platform_chat_id: String::new(), position: (3.0, 64.0, -2.0), velocity: (0.0, 0.0, 0.0),
            rotation: (0.0, 90.0), y_head_rotation: 90.0,
            carried_item: NetworkItemStackDescriptor {
                id: 0, stack_size: 0, aux_value: 0, net_id: None,
                block_runtime_id: 0, user_data_buffer: Vec::new(),
            },
            player_game_type: GameType::Survival,
            entity_data: Vec::new(),
            synced_properties: PropertySyncData { int_entries_list: Vec::new(), float_entries_list: Vec::new() },
            abilities_data: SerializedAbilitiesData {
                target_player_raw_id: -55, player_permissions: 0,
                command_permissions: CommandPermissionLevel::Any, layers: Vec::new(),
            },
            actor_links: Vec::new(), passenger_of_block_data: None,
            device_id: String::new(), build_platform: BuildPlatform::Win32,
        })), Some(1));
        assert_eq!(actors.get(55).unwrap().feet, (3.0, 64.0, -2.0));
        let identity = actors.player_identity(55).unwrap();
        assert_eq!(identity.name, "droidprod");
        assert_eq!(identity.uuid, uuid);
        actors.observe(&Protocol::RemoveActorPacket(Box::new(RemoveActorPacket {
            target_actor_id: ActorUniqueID(-55),
        })), Some(1));
        assert!(actors.player_identity(55).is_none());
    }

    #[test]
    fn position_updates_preserve_absent_axes_and_removal_uses_unique_id() {
        let mut actors = Actors::default();
        actors.insert(RemoteActor {
            runtime_id: u64::MAX,
            unique_id: -20,
            kind: "minecraft:pig".into(),
            feet: (1.0, 63.0, 3.0),
            velocity: (0.0, 0.0, 0.0),
            yaw: 0.0,
            health: Some(10.0),
            max_health: Some(10.0),
        });
        actors.relocate(u64::MAX, (Some(2.0), None, Some(f32::NAN)), Some(angle(-64)));
        let pig = actors.get(u64::MAX).unwrap();
        assert_eq!(pig.feet, (2.0, 63.0, 3.0));
        assert_eq!(pig.velocity, (1.0, 0.0, 0.0));
        assert_eq!(pig.yaw, 270.0);
        actors.observe(
            &Protocol::RemoveActorPacket(Box::new(RemoveActorPacket {
                target_actor_id: ActorUniqueID(-20),
            })),
            None,
        );
        assert!(actors.get(u64::MAX).is_none());
    }

    #[test]
    fn tracks_ender_dragon_crystal_and_hazards_with_combat_dimensions() {
        let mut actors = Actors::default();
        actors.insert(RemoteActor {
            runtime_id: 101,
            unique_id: 101,
            kind: "minecraft:ender_dragon".into(),
            feet: (0.0, 80.0, 0.0),
            velocity: (0.5, 0.0, 0.0),
            yaw: 90.0,
            health: Some(200.0),
            max_health: Some(200.0),
        });
        actors.insert(RemoteActor {
            runtime_id: 102,
            unique_id: 102,
            kind: "minecraft:ender_crystal".into(),
            feet: (42.0, 95.0, 0.0),
            velocity: (0.0, 0.0, 0.0),
            yaw: 0.0,
            health: None,
            max_health: None,
        });
        let dragon = actors.get(101).unwrap();
        assert_eq!(dragon.category(), ActorCategory::Boss);
        assert_eq!(dragon.dimensions(), (4.0, 4.0));
        // Eye 5m from dragon center is well within melee reach of its 4.0 half-width box!
        assert!(dragon.distance_squared_to_aabb((5.0, 82.0, 0.0)) <= 1.1);

        let crystal = actors.get(102).unwrap();
        assert_eq!(crystal.category(), ActorCategory::Crystal);
        assert_eq!(crystal.dimensions(), (1.0, 2.0));
        assert_eq!(classify_actor_kind("minecraft:dragon_fireball"), ActorCategory::Hazard);
        assert_eq!(classify_actor_kind("minecraft:area_effect_cloud"), ActorCategory::Hazard);
        assert_eq!(classify_actor_kind("minecraft:arrow"), ActorCategory::Projectile);
    }

    #[test]
    fn tracks_item_actors_attributes_equipment_and_effects() {
        use bedrock::protocol::v662::{
            packets::{AddItemActorPacket, TakeItemActorPacket},
            types::{ActorRuntimeID, ActorUniqueID},
        };
        use bedrock::protocol::v898::packets::MobEffectPacket;
        use bedrock::protocol::v2168::types::NetworkItemStackDescriptor;

        let mut actors = Actors::default();
        actors.observe(
            &Protocol::AddItemActorPacket(Box::new(AddItemActorPacket {
                target_actor_id: ActorUniqueID(-50),
                target_runtime_id: ActorRuntimeID(50),
                item: NetworkItemStackDescriptor {
                    id: 264,
                    stack_size: 3,
                    aux_value: 0,
                    net_id: Some(9),
                    block_runtime_id: 0,
                    user_data_buffer: Vec::new(),
                },
                position: (4.0, 64.0, 2.0),
                velocity: (0.0, 0.0, 0.0),
                entity_data: Vec::new(),
                from_fishing: false,
            })),
            Some(1),
        );
        assert_eq!(actors.items().count(), 1);
        assert_eq!(actors.item(50).unwrap().item.as_ref().unwrap().count, 3);

        actors.observe(
            &Protocol::MobEffectPacket(Box::new(MobEffectPacket {
                target_runtime_id: ActorRuntimeID(1),
                event_id: MobEffectEvent::Add,
                effect_id: 5,
                effect_amplifier: 1,
                show_particles: true,
                effect_duration_ticks: 600,
                tick: 100,
                ambient: false,
            })),
            Some(1),
        );
        let effs = actors.effects_for(1);
        assert_eq!(effs.len(), 1);
        assert_eq!(effs[0].name, "strength");
        assert_eq!(effs[0].level, 2);

        actors.observe(
            &Protocol::TakeItemActorPacket(Box::new(TakeItemActorPacket {
                item_runtime_id: ActorRuntimeID(50),
                actor_runtime_id: ActorRuntimeID(1),
            })),
            Some(1),
        );
        assert_eq!(actors.items().count(), 0);
    }

    #[test]
    fn tracks_boss_event_and_dragon_defeat() {
        use bedrock::protocol::v662::types::{ActorRuntimeID, ActorUniqueID};
        use bedrock::protocol::v975::{enums::ActorEvent, packets::ActorEventPacket};
        use bedrock::protocol::v2193::packets::{BossEventPacket, BossEventUpdateType};

        let mut actors = Actors::default();
        actors.insert(RemoteActor {
            runtime_id: 201,
            unique_id: -201,
            kind: "minecraft:ender_dragon".into(),
            feet: (0.0, 75.0, 0.0),
            velocity: (0.0, 0.0, 0.0),
            yaw: 0.0,
            health: Some(200.0),
            max_health: Some(200.0),
        });

        actors.observe(
            &Protocol::BossEventPacket(Box::new(BossEventPacket {
                target_actor_id: ActorUniqueID(-201),
                event_type: BossEventUpdateType::Add,
                name: "Ender Dragon".into(),
                filtered_name: String::new(),
                health_percent: 0.75,
                color: 5,
                overlay: 0,
            })),
            Some(1),
        );
        assert!(actors.dragon_ever_seen);
        assert_eq!(actors.dragon_boss_percent, Some(0.75));
        assert!(!actors.dragon_death_observed);

        actors.observe(
            &Protocol::BossEventPacket(Box::new(BossEventPacket {
                target_actor_id: ActorUniqueID(-201),
                event_type: BossEventUpdateType::UpdatePercent,
                name: String::new(),
                filtered_name: String::new(),
                health_percent: 0.25,
                color: 5,
                overlay: 0,
            })),
            Some(1),
        );
        assert_eq!(actors.dragon_boss_percent, Some(0.25));
        assert!(!actors.dragon_death_observed);

        actors.observe(
            &Protocol::ActorEventPacket(Box::new(ActorEventPacket {
                target_runtime_id: ActorRuntimeID(201),
                event_id: ActorEvent::Death,
                data: 0,
                fire_at_position: None,
            })),
            Some(1),
        );
        assert!(actors.dragon_death_observed);
    }
}
