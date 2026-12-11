//! Offline Bedrock vanilla block, item and entity registries plus dynamic
//! overlays for Behavior Packs, Resource Packs, and server-sent custom blocks.
use serde::{Deserialize, Serialize};
use std::{
    collections::HashMap,
    sync::{OnceLock, RwLock},
};

/// Default Bedrock block friction (`0.6`).
fn default_friction() -> f32 {
    0.6
}

/// Default Bedrock block hardness (`1.5`).
fn default_hardness() -> f32 {
    1.5
}

/// One vanilla block state with collision and rendering metadata.
#[derive(Clone, Debug, Deserialize, Serialize)]
pub struct BlockState {
    pub name: String,
    pub properties: serde_json::Value,
    pub shape: u16,
    #[serde(default)]
    pub outline: Option<u16>,
    #[serde(default)]
    pub visual: Option<u16>,
    #[serde(default = "default_hardness")]
    pub hardness: f32,
    #[serde(default = "default_friction")]
    pub friction: f32,
    #[serde(default)]
    pub is_solid: bool,
    #[serde(default)]
    pub requires_correct_tool: bool,
    #[serde(default)]
    pub light_dampening: u8,
    #[serde(default)]
    pub light_emission: u8,
    #[serde(default)]
    pub can_contain_liquid: bool,
}

#[derive(Default, Deserialize)]
struct Registry {
    states: HashMap<u32, BlockState>,
    shapes: HashMap<u16, Vec<[f32; 6]>>,
    #[serde(default)]
    boxes: HashMap<u16, [f32; 6]>,
}

/// Official vanilla entity collision box & scale from Vanilla Behavior Pack 1.26.60.
#[derive(Clone, Copy, Debug, Deserialize, Serialize, PartialEq)]
pub struct EntityHitbox {
    pub width: f32,
    pub height: f32,
    #[serde(default = "default_scale")]
    pub scale: f32,
}

fn default_scale() -> f32 {
    1.0
}

impl EntityHitbox {
    /// Effective `(half_width, height)` after applying `scale`.
    pub fn effective_dimensions(self) -> (f32, f32) {
        let s = if self.scale.is_finite() && self.scale > 0.0 {
            self.scale
        } else {
            1.0
        };
        ((self.width * s) * 0.5, self.height * s)
    }
}

#[derive(Default, Deserialize)]
struct EntityRegistry {
    entities: HashMap<String, EntityHitbox>,
}

/// Where a resolved block or entity definition originated.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DefinitionSource {
    Vanilla,
    BehaviorPack,
    ResourcePack,
    Server,
}

/// Resolved block state combining vanilla BDS data, Behavior/Resource Packs, and server NBT.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ResolvedBlockState {
    pub runtime_id: u32,
    pub name: String,
    pub properties: serde_json::Value,
    pub collision_boxes: Vec<[f32; 6]>,
    pub outline_box: Option<[f32; 6]>,
    pub visual_box: Option<[f32; 6]>,
    pub hardness: f32,
    pub friction: f32,
    pub is_solid: bool,
    pub requires_correct_tool: bool,
    pub light_dampening: u8,
    pub light_emission: u8,
    pub can_contain_liquid: bool,
    pub break_seconds: f32,
    pub source: DefinitionSource,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub geometry_id: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub culling_shape: Option<String>,
}

/// Resolved entity hitbox & optional resource-pack visual bounds.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ResolvedEntityHitbox {
    pub kind: String,
    pub width: f32,
    pub height: f32,
    pub scale: f32,
    pub half_width: f32,
    pub effective_width: f32,
    pub effective_height: f32,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub visual_bounds: Option<[f32; 6]>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub geometry_id: Option<String>,
    pub source: DefinitionSource,
}

/// Loaded resource-pack geometry visual bounds (in block units, 16 px = 1 block).
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct GeometryBounds {
    pub identifier: String,
    /// Bounding box in block coordinates (`[min_x, min_y, min_z, max_x, max_y, max_z]`).
    /// For block models, shifted by `(+0.5, 0.0, +0.5)` so `[-8..8, 0..16, -8..8]` becomes `[0..1, 0..1, 0..1]`.
    pub block_space_box: [f32; 6],
    /// Bounding box in entity model space (centered on X/Z = 0, feet at Y = 0), in blocks.
    pub entity_space_box: [f32; 6],
    pub visible_bounds_width: f32,
    pub visible_bounds_height: f32,
    pub visible_bounds_offset: [f32; 3],
    pub cube_count: usize,
}

/// Loaded Behavior/Resource Pack overlay data.
#[derive(Clone, Debug, Default)]
pub struct PackOverlay {
    pub loaded_packs: Vec<LoadedPackSummary>,
    pub block_states: HashMap<u32, ResolvedBlockState>,
    pub blocks_by_name: HashMap<String, Vec<u32>>,
    pub voxel_shapes: HashMap<String, Vec<[f32; 6]>>,
    pub entities: HashMap<String, ResolvedEntityHitbox>,
    pub geometries: HashMap<String, GeometryBounds>,
    pub diagnostics: Vec<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LoadedPackSummary {
    pub name: String,
    pub uuid: String,
    pub version: String,
    pub kind: String,
    pub path: String,
}

#[derive(Default)]
struct DynamicOverlay {
    packs: PackOverlay,
    server_blocks: HashMap<u32, ResolvedBlockState>,
}

fn registry() -> &'static Registry {
    static DATA: OnceLock<Registry> = OnceLock::new();
    DATA.get_or_init(|| {
        #[cfg(vanilla_registry_2259)]
        {
            serde_json::from_str(include_str!("../vanilla-2259.json"))
                .expect("validated V2259 palette")
        }
        #[cfg(all(vanilla_registry, not(vanilla_registry_2259)))]
        {
            serde_json::from_str(include_str!("../vanilla-2225.json"))
                .expect("validated V2225 palette")
        }
        #[cfg(not(vanilla_registry))]
        {
            Registry::default()
        }
    })
}

#[derive(Deserialize)]
pub(crate) struct VanillaItem {
    pub(crate) name: String,
    pub(crate) max_stack: u8,
    pub(crate) max_damage: Option<i32>,
    pub(crate) defense: Option<u32>,
}

#[derive(Deserialize)]
struct ItemRegistry {
    items: HashMap<i16, VanillaItem>,
}

fn item_registry() -> &'static ItemRegistry {
    static DATA: OnceLock<ItemRegistry> = OnceLock::new();
    DATA.get_or_init(|| {
        serde_json::from_str(include_str!("../vanilla-items-2259.json"))
            .expect("validated V2259 item registry")
    })
}

pub(crate) fn vanilla_item(id: i16) -> Option<&'static VanillaItem> {
    item_registry().items.get(&id)
}

pub(crate) fn vanilla_item_by_name(name: &str) -> Option<&'static VanillaItem> {
    static INDEX: OnceLock<HashMap<&'static str, &'static VanillaItem>> = OnceLock::new();
    INDEX
        .get_or_init(|| item_registry().items.values().map(|item| (item.name.as_str(), item)).collect())
        .get(name)
        .copied()
}

fn vanilla_by_name() -> &'static HashMap<String, u32> {
    static INDEX: OnceLock<HashMap<String, u32>> = OnceLock::new();
    INDEX.get_or_init(|| {
        let mut map = HashMap::new();
        for (&hash, st) in &registry().states {
            map.entry(st.name.clone()).or_insert(hash);
        }
        map
    })
}

fn entity_registry() -> &'static EntityRegistry {
    static DATA: OnceLock<EntityRegistry> = OnceLock::new();
    DATA.get_or_init(|| {
        #[cfg(vanilla_entities)]
        {
            serde_json::from_str(include_str!("../vanilla-entities-2225.json"))
                .expect("validated V2225 entity hitbox table")
        }
        #[cfg(not(vanilla_entities))]
        {
            EntityRegistry::default()
        }
    })
}

fn dynamic_overlay() -> &'static RwLock<DynamicOverlay> {
    static OVERLAY: OnceLock<RwLock<DynamicOverlay>> = OnceLock::new();
    OVERLAY.get_or_init(|| RwLock::new(DynamicOverlay::default()))
}

/// Replace the active Behavior/Resource Pack overlay.
pub fn set_pack_overlay(overlay: PackOverlay) {
    if let Ok(mut guard) = dynamic_overlay().write() {
        guard.packs = overlay;
    }
}

/// Clear the active Behavior/Resource Pack overlay.
pub fn clear_pack_overlay() {
    if let Ok(mut guard) = dynamic_overlay().write() {
        guard.packs = PackOverlay::default();
    }
}

/// Snapshot the active Behavior/Resource Pack overlay.
pub fn pack_overlay_snapshot() -> PackOverlay {
    dynamic_overlay()
        .read()
        .map(|g| g.packs.clone())
        .unwrap_or_default()
}

/// Register custom block states received from a Bedrock server (`StartGamePacket.block_properties`).
pub fn set_server_block_states(states: HashMap<u32, ResolvedBlockState>) {
    if let Ok(mut guard) = dynamic_overlay().write() {
        guard.server_blocks = states;
    }
}

/// Clear server-sent custom block states (e.g. on disconnect).
pub fn clear_server_block_states() {
    if let Ok(mut guard) = dynamic_overlay().write() {
        guard.server_blocks.clear();
    }
}

/// Look up a vanilla block state by its network ID.
pub fn state(hash: u32) -> Option<&'static BlockState> {
    registry().states.get(&hash)
}

/// Look up vanilla collision boxes by shape ID.
pub fn boxes(shape: u16) -> Option<&'static [[f32; 6]]> {
    registry().shapes.get(&shape).map(Vec::as_slice)
}

/// Look up a deduplicated vanilla outline/visual box by box ID.
pub fn box_by_id(id: u16) -> Option<[f32; 6]> {
    registry().boxes.get(&id).copied()
}

/// Look up a vanilla block state's official outline (selection) box.
pub fn outline_box(state: &BlockState) -> Option<[f32; 6]> {
    state.outline.and_then(box_by_id)
}

/// Look up a vanilla block state's official visual bounding box.
pub fn visual_box(state: &BlockState) -> Option<[f32; 6]> {
    state.visual.and_then(box_by_id)
}

pub fn state_count() -> usize {
    registry().states.len()
}

/// Resolve a block state by V2225 hash across:
/// 1. Server-sent custom blocks (`StartGamePacket.block_properties`)
/// 2. Loaded Behavior/Resource Packs (`bedrock::addon`)
/// 3. Official Vanilla BDS 1.26.60.6 registry
pub fn resolve_block(hash: u32) -> Option<ResolvedBlockState> {
    if let Ok(guard) = dynamic_overlay().read() {
        if let Some(st) = guard.server_blocks.get(&hash) {
            return Some(st.clone());
        }
        if let Some(st) = guard.packs.block_states.get(&hash) {
            return Some(st.clone());
        }
    }
    let st = state(hash)?;
    let collision_boxes = boxes(st.shape).map(|b| b.to_vec()).unwrap_or_default();
    let ob = outline_box(st);
    let vb = visual_box(st);
    let break_seconds = empty_hand_break_seconds_for_state(st);
    Some(ResolvedBlockState {
        runtime_id: hash,
        name: st.name.clone(),
        properties: st.properties.clone(),
        collision_boxes,
        outline_box: ob,
        visual_box: vb,
        hardness: st.hardness,
        friction: st.friction,
        is_solid: st.is_solid,
        requires_correct_tool: st.requires_correct_tool,
        light_dampening: st.light_dampening,
        light_emission: st.light_emission,
        can_contain_liquid: st.can_contain_liquid,
        break_seconds,
        source: DefinitionSource::Vanilla,
        geometry_id: None,
        culling_shape: None,
    })
}

/// Resolve collision boxes for any registered block hash (server, pack, or vanilla).
pub fn resolve_collision_boxes(hash: u32) -> Option<Vec<[f32; 6]>> {
    if let Ok(guard) = dynamic_overlay().read() {
        if let Some(st) = guard.server_blocks.get(&hash) {
            return Some(st.collision_boxes.clone());
        }
        if let Some(st) = guard.packs.block_states.get(&hash) {
            return Some(st.collision_boxes.clone());
        }
    }
    let st = state(hash)?;
    boxes(st.shape).map(|b| b.to_vec())
}

/// Resolve a voxel shape by identifier (including built-ins `minecraft:empty` and `minecraft:unit_cube`).
pub fn resolve_voxel_shape(id: &str) -> Option<Vec<[f32; 6]>> {
    match id {
        "minecraft:empty" => return Some(Vec::new()),
        "minecraft:unit_cube" => return Some(vec![[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]]),
        _ => {}
    }
    dynamic_overlay()
        .read()
        .ok()
        .and_then(|g| g.packs.voxel_shapes.get(id).cloned())
}

/// Look up a vanilla entity's official Behavior Pack collision box.
pub fn vanilla_entity_hitbox(kind: &str) -> Option<EntityHitbox> {
    let canonical = if kind.contains(':') {
        kind.to_owned()
    } else {
        format!("minecraft:{kind}")
    };
    entity_registry().entities.get(&canonical).copied()
}

/// Resolve an entity's hitbox across loaded Behavior/Resource Packs and Vanilla 1.26.60.
pub fn resolve_entity_hitbox(kind: &str) -> Option<ResolvedEntityHitbox> {
    let canonical = if kind.contains(':') {
        kind.to_owned()
    } else {
        format!("minecraft:{kind}")
    };
    if let Ok(guard) = dynamic_overlay().read() {
        if let Some(ent) = guard.packs.entities.get(&canonical) {
            return Some(ent.clone());
        }
    }
    let hb = entity_registry().entities.get(&canonical).copied()?;
    let (half_width, effective_height) = hb.effective_dimensions();
    Some(ResolvedEntityHitbox {
        kind: canonical,
        width: hb.width,
        height: hb.height,
        scale: hb.scale,
        half_width,
        effective_width: half_width * 2.0,
        effective_height,
        visual_bounds: None,
        geometry_id: None,
        source: DefinitionSource::Vanilla,
    })
}

/// Official Bedrock empty-hand break duration in seconds (`-1.0` = unbreakable).
pub fn empty_hand_break_seconds_for_state(state: &BlockState) -> f32 {
    let short = state.name.strip_prefix("minecraft:").unwrap_or(&state.name);
    if matches!(
        short,
        "air"
            | "cave_air"
            | "void_air"
            | "water"
            | "flowing_water"
            | "lava"
            | "flowing_lava"
            | "bubble_column"
            | "portal"
            | "end_portal"
            | "end_gateway"
    ) {
        return -1.0;
    }
    if state.hardness < 0.0 {
        return -1.0;
    }
    if state.hardness == 0.0 {
        return 0.0;
    }
    let multiplier = if state.requires_correct_tool { 5.0 } else { 1.5 };
    (state.hardness * multiplier * 1000.0).round() / 1000.0
}

/// Official Bedrock Survival/Creative break duration in seconds (`-1.0` = unbreakable, `0.0` = instant).
///
/// Accounts for tool category, tool tier speed, harvest tier requirement (`1.5x` vs `5.0x`),
/// Efficiency (`level^2 + 1`), Haste / Conduit Power (`+20%/lvl`), Mining Fatigue (`0.3^lvl`),
/// underwater without Aqua Affinity (`0.2x`), airborne (`0.2x`), and Creative instant break.
pub fn compute_break_seconds(
    state: &ResolvedBlockState,
    tool_name: Option<&str>,
    efficiency_level: u8,
    haste_level: u8,
    fatigue_level: u8,
    in_water_without_aqua: bool,
    on_ground: bool,
    creative: bool,
) -> f32 {
    let short = state.name.strip_prefix("minecraft:").unwrap_or(&state.name);
    if matches!(
        short,
        "air"
            | "cave_air"
            | "void_air"
            | "water"
            | "flowing_water"
            | "lava"
            | "flowing_lava"
            | "bubble_column"
    ) {
        return -1.0;
    }
    if creative {
        return 0.0;
    }
    if state.hardness < 0.0 {
        return -1.0;
    }
    if state.hardness == 0.0 {
        return 0.0;
    }

    let tool = tool_name
        .map(|t| t.strip_prefix("minecraft:").unwrap_or(t))
        .unwrap_or("");
    let (tier_speed, tier_rank, tool_kind) = parse_tool_spec(tool);
    let matches_category = block_matches_tool_kind(short, tool_kind);

    let mut speed = 1.0_f32;
    if tool_kind == "shears" {
        if short == "web" || short.ends_with("_leaves") || short.contains("azalea_leaves") {
            speed = 15.0;
        } else if short.ends_with("_wool") {
            speed = 5.0;
        } else if short == "vine" || short == "glow_lichen" {
            speed = 2.0;
        }
    } else if tool_kind == "sword" {
        if short == "web" || short == "bamboo" {
            speed = 15.0;
        } else if short.contains("leaves")
            || short.contains("melon")
            || short.contains("pumpkin")
            || short == "hay_block"
        {
            speed = 1.5;
        }
    } else if matches_category {
        speed = tier_speed;
    }

    if speed > 1.0 && efficiency_level > 0 {
        let eff = f32::from(efficiency_level);
        speed += eff * eff + 1.0;
    }
    if haste_level > 0 {
        speed *= 1.0 + 0.2 * f32::from(haste_level);
    }
    if fatigue_level > 0 {
        speed *= 0.3_f32.powi(i32::from(fatigue_level.min(4)));
    }
    if in_water_without_aqua {
        speed *= 0.2;
    }
    if !on_ground {
        speed *= 0.2;
    }

    let can_harvest = if !state.requires_correct_tool {
        true
    } else if tool_kind == "shears" && (short == "web" || short.ends_with("_leaves")) {
        true
    } else if tool_kind == "sword" && short == "web" {
        true
    } else if !matches_category {
        false
    } else {
        tier_rank >= required_harvest_rank(short)
    };

    let damage_per_tick = (speed / state.hardness) / if can_harvest { 30.0 } else { 100.0 };
    if damage_per_tick >= 1.0 {
        return 0.0;
    }
    let ticks = (1.0 / damage_per_tick).ceil();
    ((ticks / 20.0) * 1000.0).round() / 1000.0
}

fn parse_tool_spec(tool: &str) -> (f32, u8, &'static str) {
    if tool == "shears" {
        return (1.0, 1, "shears");
    }
    let kind = if tool.ends_with("_pickaxe") {
        "pickaxe"
    } else if tool.ends_with("_axe") {
        "axe"
    } else if tool.ends_with("_shovel") {
        "shovel"
    } else if tool.ends_with("_hoe") {
        "hoe"
    } else if tool.ends_with("_sword") {
        "sword"
    } else {
        return (1.0, 0, "");
    };
    let prefix = tool.split('_').next().unwrap_or("");
    let (speed, rank) = match prefix {
        "wooden" => (2.0, 1),
        "stone" => (4.0, 2),
        "copper" => (5.0, 2),
        "iron" => (6.0, 3),
        "diamond" => (8.0, 4),
        "netherite" => (9.0, 5),
        "golden" => (12.0, 1),
        _ => (1.0, 0),
    };
    (speed, rank, kind)
}

fn required_harvest_rank(short: &str) -> u8 {
    if short.contains("obsidian")
        || short == "ancient_debris"
        || short == "netherite_block"
        || short == "respawn_anchor"
    {
        4 // diamond+
    } else if short.contains("diamond_ore")
        || short == "diamond_block"
        || short.contains("emerald_ore")
        || short == "emerald_block"
        || short.contains("gold_ore")
        || short == "gold_block"
        || short.contains("redstone_ore")
    {
        3 // iron+
    } else if short.contains("iron_ore")
        || short == "iron_block"
        || short.contains("copper_ore")
        || short.contains("copper")
        || short.contains("lapis_ore")
        || short == "lapis_block"
    {
        2 // stone+
    } else {
        1 // wooden+
    }
}

fn block_matches_tool_kind(short: &str, kind: &str) -> bool {
    match kind {
        "pickaxe" => {
            short.contains("stone")
                || short.contains("cobble")
                || short.contains("deepslate")
                || short.contains("ore")
                || short.contains("brick")
                || short.contains("iron")
                || short.contains("gold")
                || short.contains("diamond")
                || short.contains("emerald")
                || short.contains("netherite")
                || short.contains("copper")
                || short.contains("quartz")
                || short.contains("terracotta")
                || short.contains("concrete") && !short.ends_with("powder")
                || short.contains("obsidian")
                || short.contains("netherrack")
                || short.contains("basalt")
                || short.contains("prismarine")
                || short.contains("purpur")
                || short.contains("granite")
                || short.contains("diorite")
                || short.contains("andesite")
                || short.contains("tuff")
                || short.contains("furnace")
                || short.contains("smoker")
                || short.contains("anvil")
                || short.contains("rail")
                || short.contains("ice")
                || short.contains("amethyst")
                || short == "hopper"
                || short == "cauldron"
                || short == "enchanting_table"
                || short == "ender_chest"
                || short == "ancient_debris"
                || short == "chain"
                || short.contains("lantern") && short != "sea_lantern"
        }
        "axe" => {
            short.contains("planks")
                || short.contains("_log")
                || short.contains("_wood")
                || short.contains("_stem")
                || short.contains("_hyphae")
                || short.contains("chest") && short != "ender_chest"
                || short == "barrel"
                || short == "crafting_table"
                || short == "bookshelf"
                || short == "chiseled_bookshelf"
                || short == "lectern"
                || short == "loom"
                || short == "cartography_table"
                || short == "fletching_table"
                || short == "smithing_table"
                || short == "composter"
                || short == "ladder"
                || short.contains("fence") && !short.contains("nether_brick")
                || short.contains("sign")
                || short.contains("door") && !short.contains("iron") && !short.contains("copper")
                || short.contains("bamboo")
                || short.contains("pumpkin")
                || short.contains("melon")
                || short.contains("campfire")
        }
        "shovel" => {
            short.contains("dirt")
                || short == "grass_block"
                || short == "grass_path"
                || short == "mycelium"
                || short == "podzol"
                || short == "farmland"
                || short.contains("sand") && !short.contains("sandstone")
                || short.contains("gravel")
                || short == "clay"
                || short.contains("snow")
                || short.contains("soul_sand")
                || short.contains("soul_soil")
                || short.contains("mud") && !short.contains("brick")
                || short.ends_with("concrete_powder")
        }
        "hoe" => {
            short.ends_with("_leaves")
                || short.contains("azalea_leaves")
                || short == "hay_block"
                || short == "target"
                || short == "sponge"
                || short == "wet_sponge"
                || short.contains("sculk")
                || short.contains("moss_block")
                || short == "shroomlight"
                || short.contains("wart_block")
        }
        _ => false,
    }
}

/// Official Bedrock empty-hand break duration in seconds by block name (`-1.0` = unbreakable).
pub fn empty_hand_break_seconds(name: &str) -> f32 {
    let canonical = if name.contains(':') {
        name.to_owned()
    } else {
        format!("minecraft:{name}")
    };
    if let Ok(guard) = dynamic_overlay().read() {
        if let Some(hashes) = guard.packs.blocks_by_name.get(&canonical) {
            if let Some(&first) = hashes.first() {
                if let Some(st) = guard.packs.block_states.get(&first) {
                    return st.break_seconds;
                }
            }
        }
    }
    if let Some(&hash) = vanilla_by_name().get(&canonical) {
        if let Some(st) = state(hash) {
            return empty_hand_break_seconds_for_state(st);
        }
    }
    let short = canonical.strip_prefix("minecraft:").unwrap_or(&canonical);
    if matches!(
        short,
        "air" | "bedrock" | "barrier" | "water" | "flowing_water" | "lava" | "flowing_lava"
    ) {
        return -1.0;
    }
    1.5
}

/// Value of a Bedrock block state property for FNV-1a network NBT hashing.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum BlockStateProperty {
    Byte(i8),
    Int(i32),
    String(String),
}

impl BlockStateProperty {
    pub fn to_json(&self) -> serde_json::Value {
        match self {
            Self::Byte(v) => serde_json::Value::from(*v),
            Self::Int(v) => serde_json::Value::from(*v),
            Self::String(s) => serde_json::Value::String(s.clone()),
        }
    }
}

/// Compute the official Bedrock network block state hash (FNV-1a 32-bit over
/// little-endian NBT compound `{name: <name>, states: <sorted properties>}`).
pub fn hash_block_state(name: &str, properties: &[(String, BlockStateProperty)]) -> u32 {
    let mut sorted: Vec<(&str, &BlockStateProperty)> = properties
        .iter()
        .map(|(k, v)| (k.as_str(), v))
        .collect();
    sorted.sort_by_key(|(k, _)| *k);

    let mut buf = Vec::with_capacity(64 + name.len());
    // Root compound tag (10), empty name (len 0)
    buf.extend_from_slice(&[10, 0, 0]);
    // Tag String (8), "name", value
    buf.push(8);
    push_nbt_string(&mut buf, "name");
    push_nbt_string(&mut buf, name);
    // Tag Compound (10), "states"
    buf.push(10);
    push_nbt_string(&mut buf, "states");
    for (k, v) in sorted {
        match v {
            BlockStateProperty::Byte(b) => {
                buf.push(1);
                push_nbt_string(&mut buf, k);
                buf.push(*b as u8);
            }
            BlockStateProperty::Int(i) => {
                buf.push(3);
                push_nbt_string(&mut buf, k);
                buf.extend_from_slice(&i.to_le_bytes());
            }
            BlockStateProperty::String(s) => {
                buf.push(8);
                push_nbt_string(&mut buf, k);
                push_nbt_string(&mut buf, s);
            }
        }
    }
    // End of "states" compound + End of root compound
    buf.extend_from_slice(&[0, 0]);

    let mut hash: u32 = 0x811c_9dc5;
    for byte in buf {
        hash ^= u32::from(byte);
        hash = hash.wrapping_mul(0x0100_0193);
    }
    hash
}

fn push_nbt_string(buf: &mut Vec<u8>, s: &str) {
    let bytes = s.as_bytes();
    buf.extend_from_slice(&(bytes.len() as u16).to_le_bytes());
    buf.extend_from_slice(bytes);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hash_block_state_matches_official_vanilla_hashes() {
        assert_eq!(hash_block_state("minecraft:air", &[]), 3_690_217_760);
        assert_eq!(
            hash_block_state(
                "minecraft:oak_slab",
                &[(
                    "minecraft:vertical_half".to_owned(),
                    BlockStateProperty::String("bottom".to_owned()),
                )]
            ),
            2_747_170_404
        );
    }

    #[test]
    fn vanilla_official_shapes_and_break_times() {
        let slab = resolve_block(2_747_170_404).expect("oak_slab present");
        assert_eq!(slab.name, "minecraft:oak_slab");
        assert_eq!(slab.collision_boxes, vec![[0.0, 0.0, 0.0, 1.0, 0.5, 1.0]]);
        assert_eq!(slab.outline_box, Some([0.0, 0.0, 0.0, 1.0, 0.5, 1.0]));
        assert_eq!(slab.hardness, 2.0);
        assert_eq!(slab.break_seconds, 3.0);

        let player = resolve_entity_hitbox("minecraft:player").expect("player hitbox");
        assert_eq!(player.width, 0.6);
        assert_eq!(player.height, 1.8);
        assert_eq!(player.half_width, 0.3);
    }
}
