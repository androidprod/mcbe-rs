use crate::Protocol;
use bedrock::protocol::v662::enums::ContainerID;
use bedrock::protocol::v898::packets::MobEffectEvent;
use bedrock::protocol::v975::enums::ActorEvent;
use bedrock::protocol::v2193::packets::BossEventUpdateType;
use serde::Serialize;
use std::collections::BTreeMap;
use std::time::{Duration, Instant};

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
    /// Live entity scale from `ActorDataIDs::Reserved038` (default `1.0`).
    pub scale: f32,
    /// Live unscaled bounding-box width from `ActorDataIDs::Reserved053`, if sent by the server.
    pub bb_width: Option<f32>,
    /// Live unscaled bounding-box height from `ActorDataIDs::Reserved054`, if sent by the server.
    pub bb_height: Option<f32>,
    pub(crate) unique_id: i64,
}

impl RemoteActor {
    /// Classify actor tactically for AI boss fights & PvP.
    pub fn category(&self) -> ActorCategory {
        classify_actor_kind(&self.kind)
    }

    /// Official Bedrock hitbox `(half_width, height)` for raycasting and melee AABB reach.
    ///
    /// Uses live server-sent `ActorData` (`BoundingBoxWidth`, `BoundingBoxHeight`, `Scale`)
    /// when available, otherwise falls back to Behavior Pack / Vanilla 1.26.60 `minecraft:collision_box`.
    pub fn dimensions(&self) -> (f32, f32) {
        let scale = if self.scale.is_finite() && self.scale > 0.0 {
            self.scale
        } else {
            1.0
        };
        if let (Some(w), Some(h)) = (self.bb_width, self.bb_height)
            && w.is_finite()
            && h.is_finite()
            && w > 0.0
            && h > 0.0
        {
            return ((w * scale) * 0.5, h * scale);
        }
        if let Some(hb) = crate::registry::resolve_entity_hitbox(&self.kind) {
            let eff_scale = if (scale - 1.0).abs() > 1e-4 {
                scale
            } else {
                hb.scale
            };
            return ((hb.width * eff_scale) * 0.5, hb.height * eff_scale);
        }
        let (hw, h) = actor_dimensions(&self.kind);
        (hw * scale, h * scale)
    }

    /// World-space AABB `[min_x, min_y, min_z, max_x, max_y, max_z]`.
    pub fn bounding_box(&self) -> [f32; 6] {
        let (hw, h) = self.dimensions();
        [
            self.feet.0 - hw,
            self.feet.1,
            self.feet.2 - hw,
            self.feet.0 + hw,
            self.feet.1 + h,
            self.feet.2 + hw,
        ]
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
    if let Some(hb) = crate::registry::resolve_entity_hitbox(kind) {
        return (hb.half_width, hb.effective_height);
    }
    match kind.strip_prefix("minecraft:").unwrap_or(kind) {
        "ender_dragon" => (6.5, 4.0),
        "ender_crystal" => (1.0, 2.0),
        "wither" => (0.5, 3.0),
        "warden" => (0.45, 2.9),
        "iron_golem" => (0.7, 2.9),
        "ravager" => (0.975, 2.2),
        "enderman" | "creaking" => (0.3, 2.9),
        "ghast" | "happy_ghast" => (2.0, 4.0),
        "elder_guardian" => (0.99875, 1.9975),
        "spider" => (0.7, 0.9),
        "cave_spider" => (0.35, 0.5),
        "dragon_fireball" | "fireball" | "wither_skull" | "wither_skull_dangerous" => (0.155, 0.31),
        "area_effect_cloud" => (1.0, 0.5),
        "arrow" | "thrown_trident" | "snowball" | "egg" | "ender_pearl" => (0.125, 0.25),
        "chicken" => (0.3, 0.8),
        "rabbit" | "bee" | "frog" | "endermite" | "silverfish" => (0.3, 0.5),
        "pig" | "sheep" | "wolf" | "cat" | "fox" | "goat" => (0.45, 0.9),
        "cow" | "mooshroom" => (0.45, 1.3),
        "horse" | "donkey" | "mule" | "llama" => (0.7, 1.6),
        "player" => (0.3, 1.8),
        _ => (0.3, 1.8),
    }
}

pub(crate) fn is_rideable(kind: &str) -> bool {
    let kind = kind.strip_prefix("minecraft:").unwrap_or(kind);
    matches!(kind, "boat" | "chest_boat" | "raft" | "chest_raft" | "minecart" | "horse" | "donkey"
        | "mule" | "skeleton_horse" | "zombie_horse" | "camel" | "strider" | "pig" | "llama" | "happy_ghast")
        || kind.ends_with("_boat") || kind.ends_with("_raft")
}

#[derive(Clone, Debug, Default)]
pub(crate) struct ActorExtraMetadata {
    pub pitch: f32,
    pub head_yaw: f32,
    pub nametag: Option<String>,
    pub variant: Option<i32>,
    pub mark_variant: Option<i32>,
    pub skin_id: Option<i32>,
    pub color_index: Option<i8>,
    pub swell: Option<i32>,
    pub painting: Option<String>,
    pub flags_extended: Option<i64>,
    pub game_mode: Option<&'static str>,
}

fn game_type_to_mode_name(gt: &bedrock::protocol::v662::enums::GameType) -> Option<&'static str> {
    use bedrock::protocol::v662::enums::GameType;
    match gt {
        GameType::Survival => Some("survival"),
        GameType::Creative => Some("creative"),
        GameType::Adventure => Some("adventure"),
        GameType::Spectator => Some("spectator"),
        _ => None,
    }
}

fn infer_mode_from_abilities(
    layers: &[bedrock::protocol::v776::types::SerializedLayer],
) -> Option<&'static str> {
    const INSTABUILD: u32 = 1 << 11;
    const NO_CLIP: u32 = 1 << 17;
    let mut no_clip = false;
    let mut instabuild = false;
    for layer in layers {
        if layer.abilities_set & NO_CLIP != 0 && layer.ability_values & NO_CLIP != 0 {
            no_clip = true;
        }
        if layer.abilities_set & INSTABUILD != 0 && layer.ability_values & INSTABUILD != 0 {
            instabuild = true;
        }
    }
    if no_clip {
        Some("spectator")
    } else if instabuild {
        Some("creative")
    } else {
        None
    }
}

#[derive(Clone, Debug, PartialEq)]
pub(crate) struct PlayerSkinRecord {
    pub rgba_base64: String,
    pub width: u32,
    pub height: u32,
    pub slim_arms: bool,
    pub cape_rgba_base64: Option<String>,
    pub cape_width: Option<u32>,
    pub cape_height: Option<u32>,
    pub skin_geometry_json: Option<String>,
    pub skin_resource_patch_json: Option<String>,
    pub revision: u32,
}

#[derive(Clone, Debug, Serialize)]
pub struct BossBarState {
    pub name: String,
    pub health_percent: f32,
    pub color: u8,
    pub overlay: u8,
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
    player_skins: BTreeMap<uuid::Uuid, PlayerSkinRecord>,
    skin_revision: u32,
    flags: BTreeMap<u64, i64>,
    extra: BTreeMap<u64, ActorExtraMetadata>,
    air_supply: BTreeMap<u64, (Option<i16>, Option<i16>)>,
    items: BTreeMap<u64, TrackedItemActor>,
    attributes: BTreeMap<u64, BTreeMap<String, TrackedAttribute>>,
    effects: BTreeMap<u64, BTreeMap<i32, TrackedEffect>>,
    equipment: BTreeMap<u64, ActorEquipmentRaw>,
    boss_bars: BTreeMap<i64, BossBarState>,
    next_xp_orb_id: u64,
    temporary_orbs: BTreeMap<u64, Instant>,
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

    pub(crate) fn extra(&self, id: u64) -> Option<&ActorExtraMetadata> {
        self.extra.get(&id)
    }

    pub(crate) fn air_supply(&self, id: u64) -> (Option<u16>, Option<u16>) {
        let Some(&(air, max_air)) = self.air_supply.get(&id) else {
            return (None, None);
        };
        (
            air.map(|v| v.max(0) as u16),
            max_air.filter(|&v| v > 0).map(|v| v as u16),
        )
    }

    pub(crate) fn player_skin(&self, uuid: &uuid::Uuid) -> Option<&PlayerSkinRecord> {
        self.player_skins.get(uuid)
    }

    pub(crate) fn boss_bars(&self) -> impl Iterator<Item = (&i64, &BossBarState)> {
        self.boss_bars.iter()
    }

    fn record_skin(
        &mut self,
        uuid: uuid::Uuid,
        skin: &bedrock::protocol::v2225::types::SerializedSkin<Protocol>,
    ) {
        use base64::{Engine, engine::general_purpose::STANDARD};
        let w = skin.skin_image_width;
        let h = skin.skin_image_height;
        let expected = (w as usize).saturating_mul(h as usize).saturating_mul(4);
        if (w == 64 || w == 128 || w == 256)
            && (h == w || h == w / 2)
            && expected > 0
            && skin.skin_image_bytes.len() == expected
            && (self.player_skins.len() < 256 || self.player_skins.contains_key(&uuid))
        {
            let cw = skin.cape_image_width;
            let ch = skin.cape_image_height;
            let cape_expected = (cw as usize).saturating_mul(ch as usize).saturating_mul(4);
            let (cape_rgba_base64, cape_width, cape_height) =
                if cw > 0 && ch > 0 && cw <= 256 && ch <= 256 && skin.cape_image_bytes.len() == cape_expected {
                    (Some(STANDARD.encode(&skin.cape_image_bytes)), Some(cw), Some(ch))
                } else {
                    (None, None, None)
                };
            let skin_geometry_json = (!skin.geometry_data.trim().is_empty()
                && skin.geometry_data.len() <= 256 * 1024)
                .then(|| skin.geometry_data.clone());
            let skin_resource_patch_json = (!skin.skin_resource_patch.trim().is_empty()
                && skin.skin_resource_patch.len() <= 8 * 1024)
                .then(|| skin.skin_resource_patch.clone());
            let slim = format!("{:?}", skin.arm_size).to_ascii_lowercase().contains("slim")
                || skin
                    .skin_resource_patch
                    .to_ascii_lowercase()
                    .contains("customslim")
                || skin
                    .geometry_data
                    .to_ascii_lowercase()
                    .contains("customslim");
            let record = PlayerSkinRecord {
                rgba_base64: STANDARD.encode(&skin.skin_image_bytes),
                width: w,
                height: h,
                slim_arms: slim,
                cape_rgba_base64,
                cape_width,
                cape_height,
                skin_geometry_json,
                skin_resource_patch_json,
                revision: self.player_skins.get(&uuid).map_or(0, |skin| skin.revision),
            };
            if self.player_skins.get(&uuid) != Some(&record) {
                self.skin_revision = self.skin_revision.wrapping_add(1);
                eprintln!(
                    "[bedrock-skin] Recorded skin for {uuid}: {w}x{h} (slim={slim}, geom={}B, patch={}B)",
                    record.skin_geometry_json.as_deref().map_or(0, str::len),
                    record.skin_resource_patch_json.as_deref().map_or(0, str::len),
                );
                self.player_skins.insert(uuid, PlayerSkinRecord {
                    revision: self.skin_revision,
                    ..record
                });
            }
        } else {
            eprintln!(
                "[bedrock-skin] Ignored skin for {uuid}: {w}x{h} (bytes={}, expected={expected})",
                skin.skin_image_bytes.len()
            );
        }
    }

    fn observe_flags(&mut self, id: u64, metadata: &[bedrock::protocol::v662::types::DataItem<Protocol>]) {
        use bedrock::protocol::v924::enums::ActorDataIDs;
        use bedrock::protocol::v2168::enums::DataItemType;
        let mut flags = None;
        let mut flags_ext = None;
        let mut scale = None;
        let mut bb_width = None;
        let mut bb_height = None;
        let mut air_cur = None;
        let mut air_max = None;
        let mut nametag = None;
        let mut variant = None;
        let mut mark_variant = None;
        let mut skin_id = None;
        let mut color_idx = None;
        let mut swell = None;
        for entry in metadata {
            match (&entry.data_item_id, &entry.data_item_type) {
                // Metadata property 0 is the low-order entity flags word.
                (ActorDataIDs::Reserved0, DataItemType::Int64(v)) => flags = Some(*v),
                // Metadata property 92 is the extended flags word (bits 64..127).
                (ActorDataIDs::Reserved092, DataItemType::Int64(v)) => flags_ext = Some(*v),
                // Property 2 is entity variant (Int).
                (ActorDataIDs::Variant, DataItemType::Int(v)) => variant = Some(*v),
                (ActorDataIDs::MarkVariant, DataItemType::Int(v)) => mark_variant = Some(*v),
                (ActorDataIDs::SkinId, DataItemType::Int(v)) => skin_id = Some(*v),
                // Property 3 is color index (Byte, e.g. sheep wool / collar color).
                (ActorDataIDs::ColorIndex, DataItemType::Byte(v)) => color_idx = Some(*v),
                // Property 4 is custom nametag (String).
                (ActorDataIDs::Name, DataItemType::String(s)) => nametag = Some(s.clone()),
                // Property 7 & 42 are AirSupply and AirSupplyMax (Short, in ticks).
                (ActorDataIDs::AirSupply, DataItemType::Short(v)) => air_cur = Some(*v),
                (ActorDataIDs::AirSupplyMax, DataItemType::Short(v)) => air_max = Some(*v),
                // Property 19 / 55 is creeper swell / TNT fuse ticks.
                (ActorDataIDs::Swell | ActorDataIDs::FuseTime, DataItemType::Int(v)) => {
                    swell = Some(*v);
                }
                // Property 38 is entity scale (Float).
                (ActorDataIDs::Reserved038, DataItemType::Float(v))
                    if v.is_finite() && *v > 0.0 =>
                {
                    scale = Some(*v);
                }
                // Property 53 is unscaled bounding box width (Float).
                (ActorDataIDs::Reserved053, DataItemType::Float(v))
                    if v.is_finite() && *v > 0.0 =>
                {
                    bb_width = Some(*v);
                }
                // Property 54 is unscaled bounding box height (Float).
                (ActorDataIDs::Reserved054, DataItemType::Float(v))
                    if v.is_finite() && *v > 0.0 =>
                {
                    bb_height = Some(*v);
                }
                _ => {}
            }
        }
        if let Some(flags) = flags {
            self.flags.insert(id, flags);
        }
        if air_cur.is_some() || air_max.is_some() {
            let record = self.air_supply.entry(id).or_insert((None, None));
            if let Some(c) = air_cur {
                record.0 = Some(c);
            }
            if let Some(m) = air_max {
                record.1 = Some(m);
            }
        }
        if flags_ext.is_some()
            || nametag.is_some()
            || variant.is_some()
            || mark_variant.is_some()
            || skin_id.is_some()
            || color_idx.is_some()
            || swell.is_some()
        {
            if self.extra.len() < MAX_TRACKED_ACTORS || self.extra.contains_key(&id) {
                let ex = self.extra.entry(id).or_default();
                if let Some(fe) = flags_ext {
                    ex.flags_extended = Some(fe);
                }
                if let Some(nt) = nametag {
                    ex.nametag = (!nt.is_empty()).then_some(nt);
                }
                if let Some(v) = variant {
                    ex.variant = Some(v);
                }
                if let Some(v) = mark_variant {
                    ex.mark_variant = Some(v);
                }
                if let Some(v) = skin_id {
                    ex.skin_id = Some(v);
                }
                if let Some(c) = color_idx {
                    ex.color_index = Some(c);
                }
                if let Some(sw) = swell {
                    ex.swell = Some(sw);
                }
            }
        }
        if let Some(actor) = self.actors.get_mut(&id) {
            if let Some(s) = scale {
                actor.scale = s;
            }
            if let Some(w) = bb_width {
                actor.bb_width = Some(w);
            }
            if let Some(h) = bb_height {
                actor.bb_height = Some(h);
            }
        }
    }

    pub(crate) fn iter(&self) -> impl Iterator<Item = &RemoteActor> {
        self.actors.values()
    }

    pub(crate) fn expire_visuals(&mut self, now: Instant) {
        self.temporary_orbs.retain(|id, expires| {
            if now < *expires {
                true
            } else {
                self.actors.remove(id);
                false
            }
        });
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
            self.extra.remove(&actor.runtime_id);
            self.air_supply.remove(&actor.runtime_id);
            self.equipment.remove(&actor.runtime_id);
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
                self.temporary_orbs.clear();
                self.player_identities.clear();
                self.player_roster.clear();
                self.player_skins.clear();
                self.flags.clear();
                self.extra.clear();
                self.air_supply.clear();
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
                self.temporary_orbs.clear();
                self.player_identities.clear();
                self.flags.clear();
                self.extra.clear();
                self.air_supply.clear();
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
                                self.record_skin(entry.uuid, &entry.serialized_skin);
                            }
                        }
                        PlayerListEntry::Remove { uuid } => {
                            self.player_roster.remove(uuid);
                            self.player_skins.remove(uuid);
                        }
                    }
                }
            }
            Protocol::PlayerSkinPacket(packet) => {
                self.record_skin(packet.uuid, &packet.serialized_skin);
            }
            Protocol::SpawnExperienceOrbPacket(orb) => {
                if [orb.position.0, orb.position.1, orb.position.2].iter().all(|v| v.is_finite())
                    && self.actors.len() < MAX_TRACKED_ACTORS
                {
                    self.next_xp_orb_id = self.next_xp_orb_id.wrapping_add(1);
                    let synthetic_id = (1u64 << 62) | self.next_xp_orb_id;
                    self.insert(RemoteActor {
                        runtime_id: synthetic_id,
                        unique_id: -(synthetic_id as i64),
                        kind: "minecraft:xp_orb".to_owned(),
                        feet: orb.position,
                        velocity: (0.0, 0.0, 0.0),
                        yaw: 0.0,
                        health: None,
                        max_health: None,
                        scale: (0.4 + (orb.xp_value.clamp(1, 2477) as f32).ln() * 0.12).clamp(0.4, 1.4),
                        bb_width: Some(0.25),
                        bb_height: Some(0.25),
                    });
                    self.temporary_orbs.insert(synthetic_id, Instant::now() + Duration::from_secs(5));
                }
            }
            Protocol::AddPaintingPacket(p) if Some(p.target_runtime_id.0) != local_id => {
                let id = p.target_runtime_id.0;
                if p.motif.is_empty() || p.motif.len() > 128 {
                    return;
                }
                self.insert(RemoteActor {
                    runtime_id: id,
                    unique_id: p.target_actor_id.0,
                    kind: "minecraft:painting".to_owned(),
                    feet: p.position,
                    velocity: (0.0, 0.0, 0.0),
                    yaw: p.direction.rem_euclid(4) as f32 * 90.0,
                    health: None,
                    max_health: None,
                    scale: 1.0,
                    bb_width: Some(1.0),
                    bb_height: Some(1.0),
                });
                if self.actors.contains_key(&id) {
                    self.extra.entry(id).or_default().painting = Some(p.motif.clone());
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
                if !kind.is_empty() && kind.len() <= 256 {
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
                        scale: 1.0,
                        bb_width: None,
                        bb_height: None,
                    });
                    if self.actors.contains_key(&p.target_runtime_id.0) {
                        let ex = self.extra.entry(p.target_runtime_id.0).or_default();
                        if p.rotation.0.is_finite() {
                            ex.pitch = p.rotation.0;
                        }
                        if p.y_head_rotation.is_finite() {
                            ex.head_yaw = p.y_head_rotation;
                        }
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
                    scale: 1.0,
                    bb_width: None,
                    bb_height: None,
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
                    let ex = self.extra.entry(p.target_runtime_id.0).or_default();
                    if p.rotation.0.is_finite() {
                        ex.pitch = p.rotation.0;
                    }
                    if p.y_head_rotation.is_finite() {
                        ex.head_yaw = p.y_head_rotation;
                    }
                    ex.game_mode = infer_mode_from_abilities(&p.abilities_data.layers);
                    self.observe_flags(p.target_runtime_id.0, &p.entity_data);
                }
            }
            Protocol::UpdatePlayerGameTypePacket(p) => {
                if let Some(mode) = game_type_to_mode_name(&p.player_game_type) {
                    let target_uid = p.target_player.0;
                    let matched_ids: Vec<u64> = self
                        .actors
                        .values()
                        .filter(|a| a.unique_id == target_uid)
                        .map(|a| a.runtime_id)
                        .collect();
                    for rid in matched_ids {
                        self.extra.entry(rid).or_default().game_mode = Some(mode);
                    }
                }
            }
            Protocol::UpdateAbilitiesPacket(p) => {
                let target_uid = p.data.target_player_raw_id;
                let inferred = infer_mode_from_abilities(&p.data.layers);
                let matched_ids: Vec<u64> = self
                    .actors
                    .values()
                    .filter(|a| a.unique_id == target_uid)
                    .map(|a| a.runtime_id)
                    .collect();
                for rid in matched_ids {
                    let ex = self.extra.entry(rid).or_default();
                    if let Some(mode) = inferred {
                        ex.game_mode = Some(mode);
                    } else if matches!(ex.game_mode, Some("spectator" | "creative")) {
                        ex.game_mode = Some("survival");
                    }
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
                    self.temporary_orbs.remove(&id);
                    self.player_identities.remove(&id);
                    self.flags.remove(&id);
                    self.extra.remove(&id);
                    self.air_supply.remove(&id);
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
                            color: p.color,
                            overlay: p.overlay,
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
                    BossEventUpdateType::UpdateStyle => {
                        if let Some(bar) = self.boss_bars.get_mut(&uid) {
                            bar.color = p.color;
                            bar.overlay = p.overlay;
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
                if self.actors.contains_key(&data.actor_runtime_id.0) {
                    let ex = self.extra.entry(data.actor_runtime_id.0).or_default();
                    ex.pitch = angle(data.rotation_x);
                    ex.head_yaw = angle(data.rotation_y_head);
                }
            }
            Protocol::MoveActorDeltaPacket(p) => {
                let data = &p.move_data;
                self.relocate(
                    data.actor_runtime_id.0,
                    (data.position_x, data.position_y, data.position_z),
                    data.rotation_y.map(angle),
                );
                if self.actors.contains_key(&data.actor_runtime_id.0) {
                    let ex = self.extra.entry(data.actor_runtime_id.0).or_default();
                    if let Some(rx) = data.rotation_x {
                        ex.pitch = angle(rx);
                    }
                    if let Some(rh) = data.rotation_y_head {
                        ex.head_yaw = angle(rh);
                    }
                }
            }
            Protocol::MovePlayerPacket(p) => {
                let (x, y, z) = p.position;
                self.relocate(
                    p.player_runtime_id.0,
                    (Some(x), Some(y), Some(z)),
                    Some(p.rotation.1),
                );
                if self.actors.contains_key(&p.player_runtime_id.0) {
                    let ex = self.extra.entry(p.player_runtime_id.0).or_default();
                    if p.rotation.0.is_finite() {
                        ex.pitch = p.rotation.0;
                    }
                    if p.y_head_rotation.is_finite() {
                        ex.head_yaw = p.y_head_rotation;
                    }
                }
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
    fn paintings_follow_unique_id_removal_and_packet_only_orbs_expire() {
        use bedrock::protocol::v662::{
            packets::{AddPaintingPacket, SpawnExperienceOrbPacket},
            types::ActorRuntimeID,
        };

        let mut actors = Actors::default();
        let start = Instant::now();
        actors.observe(&Protocol::AddPaintingPacket(Box::new(AddPaintingPacket {
            target_actor_id: ActorUniqueID(-7),
            target_runtime_id: ActorRuntimeID(77),
            position: (3.0, 64.0, -2.0),
            direction: 3,
            motif: "Kebab".to_owned(),
        })), Some(1));
        assert_eq!(actors.get(77).unwrap().kind, "minecraft:painting");
        assert_eq!(actors.extra(77).and_then(|actor| actor.painting.as_deref()), Some("Kebab"));

        actors.observe(&Protocol::SpawnExperienceOrbPacket(Box::new(SpawnExperienceOrbPacket {
            position: (4.0, 64.0, -2.0),
            xp_value: 3,
        })), Some(1));
        assert!(actors.iter().any(|actor| actor.kind == "minecraft:xp_orb"));
        actors.expire_visuals(start + Duration::from_secs(6));
        assert_eq!(actors.iter().count(), 1);
        actors.observe(&Protocol::RemoveActorPacket(Box::new(RemoveActorPacket {
            target_actor_id: ActorUniqueID(-7),
        })), Some(1));
        assert!(actors.get(77).is_none() && actors.extra(77).is_none());
    }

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
            scale: 1.0,
            bb_width: None,
            bb_height: None,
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
            scale: 1.0,
            bb_width: None,
            bb_height: None,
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
            scale: 1.0,
            bb_width: None,
            bb_height: None,
        });
        let dragon = actors.get(101).unwrap();
        assert_eq!(dragon.category(), ActorCategory::Boss);
        assert_eq!(dragon.dimensions(), (6.5, 4.0));
        // Eye 5m from dragon center is inside its official 6.5 half-width box!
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
            scale: 1.0,
            bb_width: None,
            bb_height: None,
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

    #[test]
    fn live_actor_data_scale_and_bounding_box_override_vanilla_dimensions() {
        use bedrock::protocol::v662::types::{ActorRuntimeID, DataItem};
        use bedrock::protocol::v924::enums::ActorDataIDs;
        use bedrock::protocol::v2168::enums::DataItemType;

        let mut actors = Actors::default();
        actors.insert(RemoteActor {
            runtime_id: 301,
            unique_id: -301,
            kind: "minecraft:zombie".into(),
            feet: (10.0, 64.0, 20.0),
            velocity: (0.0, 0.0, 0.0),
            yaw: 0.0,
            health: Some(20.0),
            max_health: Some(20.0),
            scale: 1.0,
            bb_width: None,
            bb_height: None,
        });
        // Official vanilla adult zombie from Vanilla Behavior Pack: width=0.6, height=1.9
        assert_eq!(actors.get(301).unwrap().dimensions(), (0.3, 1.9));

        // Apply official Bedrock baby zombie ActorData: scale=0.5, bb_width=0.98, bb_height=1.96
        actors.observe_flags(
            301,
            &[
                DataItem {
                    data_item_id: ActorDataIDs::Reserved038,
                    data_item_type: DataItemType::Float(0.5),
                },
                DataItem {
                    data_item_id: ActorDataIDs::Reserved053,
                    data_item_type: DataItemType::Float(0.98),
                },
                DataItem {
                    data_item_id: ActorDataIDs::Reserved054,
                    data_item_type: DataItemType::Float(1.96),
                },
            ],
        );
        let baby = actors.get(301).unwrap();
        let (hw, h) = baby.dimensions();
        assert!((hw - 0.245).abs() < 1e-5);
        assert!((h - 0.98).abs() < 1e-5);
        let bb = baby.bounding_box();
        assert!((bb[0] - 9.755).abs() < 1e-5);
        assert!((bb[1] - 64.0).abs() < 1e-5);
        assert!((bb[4] - 64.98).abs() < 1e-5);
        let _ = ActorRuntimeID(301);
    }
}
