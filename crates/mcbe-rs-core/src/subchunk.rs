//! Bounded decoder for the network (not disk/NBT) sub-chunk block storages.

use anyhow::{Result, bail, ensure};
use serde::Serialize;
use serde_json::{Map, Value, json};
use std::collections::{BTreeMap, HashMap};
use std::sync::Arc;

use crate::physics::{BlockCollision, CollisionWorld};

const BLOCKS: usize = 16 * 16 * 16;

// Network hashes of minecraft:leaf_litter, sorted NBT states: growth (int
// 0..3), minecraft:cardinal_direction (string north/south/east/west).
// Leaf litter has no movement collision, including while airborne.
const LEAF_LITTER: [u32; 16] = [
    4221994522, 2202755068, 2881089219, 537536753, 3248259543, 2705939541, 3649828412, 1833559294,
    3947055068, 1466627666, 10836905, 2853226491, 3693557529, 1541214755, 1488016474, 90463784,
];

/// One network palette layer. Runtime IDs are opaque until a matching block
/// registry and collision geometry have been loaded.
#[derive(Debug, Clone)]
pub struct BlockStorage {
    palette: Vec<u32>,
    indices: Box<[u16; BLOCKS]>,
}

impl BlockStorage {
    /// Coordinates are local to the sub-chunk, in [0, 16).
    pub fn runtime_id(&self, x: u8, y: u8, z: u8) -> Option<u32> {
        if x >= 16 || y >= 16 || z >= 16 {
            return None;
        }
        let index = (x as usize * 16 + z as usize) * 16 + y as usize;
        self.palette.get(self.indices[index] as usize).copied()
    }

    pub fn palette(&self) -> &[u32] {
        &self.palette
    }
}

#[derive(Debug, Clone)]
pub struct SubChunk {
    /// Version 9 contains the absolute sub-chunk Y coordinate in its header.
    pub y: Option<i8>,
    pub layers: Vec<BlockStorage>,
}

impl SubChunk {
    pub(crate) fn all_air() -> Self {
        Self {
            y: None,
            layers: vec![BlockStorage::air()],
        }
    }
}

impl BlockStorage {
    fn air() -> Self {
        Self {
            palette: vec![hash_empty_state("minecraft:air")],
            indices: Box::new([0; BLOCKS]),
        }
    }
}

/// Normalize a chunk retention window width (in chunks) to an even value in `4..=12`.
pub fn normalize_chunk_window(window: i32) -> i32 {
    let clamped = window.clamp(4, 12);
    if clamped % 2 == 0 {
        clamped
    } else {
        (clamped + 1).min(12)
    }
}

/// The `window` relative chunk offsets (along X or Z) around a coordinate.
pub fn chunk_offsets_window(pos: f32, window: i32) -> Vec<i8> {
    let w = normalize_chunk_window(window);
    let half = w / 2;
    let center = (pos / 16.0).floor() as i32;
    let mid = (center * 16 + 8) as f32;
    let range = if pos >= mid {
        (-(half - 1))..=half
    } else {
        (-half)..=(half - 1)
    };
    range.map(|offset| offset as i8).collect()
}

/// The `window`-chunk range along an axis for a given coordinate.
pub fn chunk_range_window(pos: f32, window: i32) -> std::ops::RangeInclusive<i32> {
    let w = normalize_chunk_window(window);
    let half = w / 2;
    let center = (pos / 16.0).floor() as i32;
    let mid = (center * 16 + 8) as f32;
    if pos >= mid {
        (center - (half - 1))..=(center + half)
    } else {
        (center - half)..=(center + (half - 1))
    }
}

/// Returns whether chunk coordinate (chunk_x, chunk_z) is within the `window x window` area
/// around the player at (player_x, player_z).
pub fn is_chunk_in_window(
    chunk_x: i32,
    chunk_z: i32,
    player_x: f32,
    player_z: f32,
    window: i32,
) -> bool {
    chunk_range_window(player_x, window).contains(&chunk_x)
        && chunk_range_window(player_z, window).contains(&chunk_z)
}

/// The 4 relative chunk offsets (along X or Z) around a coordinate.
///
/// If `pos` is in the upper half of its chunk (>= chunk_mid), offsets are `[-1, 0, 1, 2]`.
/// Otherwise, offsets are `[-2, -1, 0, 1]`.
pub fn chunk_offsets_4(pos: f32) -> [i8; 4] {
    let center = (pos / 16.0).floor() as i32;
    let mid = (center * 16 + 8) as f32;
    if pos >= mid {
        [-1, 0, 1, 2]
    } else {
        [-2, -1, 0, 1]
    }
}

/// The 4-chunk range along an axis for a given coordinate.
pub fn chunk_range_4(pos: f32) -> std::ops::RangeInclusive<i32> {
    let center = (pos / 16.0).floor() as i32;
    let mid = (center * 16 + 8) as f32;
    if pos >= mid {
        (center - 1)..=(center + 2)
    } else {
        (center - 2)..=(center + 1)
    }
}

/// Returns whether chunk coordinate (chunk_x, chunk_z) is within the 4x4 area
/// (16 chunks) around the player at (player_x, player_z).
pub fn is_chunk_in_4x4(chunk_x: i32, chunk_z: i32, player_x: f32, player_z: f32) -> bool {
    chunk_range_4(player_x).contains(&chunk_x) && chunk_range_4(player_z).contains(&chunk_z)
}

/// Decoded Bedrock block entity (chest, furnace, sign, spawner, hopper, etc.).
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct BlockEntityRecord {
    pub position: [i32; 3],
    pub id: Option<String>,
    pub tags: Value,
}

/// Successfully decoded sub-chunks for one dimension. IDs are deliberately
/// not interpreted as collision until a matching server registry is known.
#[derive(Debug, Default)]
pub struct BlockWorld {
    dimension: Option<i32>,
    hashed_ids: bool,
    chunks: HashMap<(i32, i32, i32), SubChunk>,
    block_entities: BTreeMap<[i32; 3], BlockEntityRecord>,
    biome_columns: HashMap<(i32, i32), BiomeColumn>,
    biome_names: BTreeMap<u32, String>,
    dimensions: BTreeMap<i32, (String, i32, i32)>,
}

#[derive(Debug)]
struct BiomeColumn {
    bottom: i32,
    sections: Vec<Arc<BlockStorage>>,
}

impl BlockWorld {
    /// Describe the decoded sub-chunks retained for one column, or for the entire cache.
    pub fn chunk_info(&self, column: Option<[i32; 2]>) -> Value {
        let mut sections: Vec<_> = self.chunks.iter()
            .filter(|((x, _, z), _)| column.is_none_or(|[cx, cz]| *x == cx && *z == cz))
            .collect();
        sections.sort_unstable_by_key(|(position, _)| **position);
        let sub_chunks: Vec<_> = sections.into_iter().map(|(&(x, y, z), section)| json!({
            "position": [x, y, z],
            "layer_palette_sizes": section.layers.iter().map(|layer| layer.palette().len()).collect::<Vec<_>>(),
        })).collect();
        json!({
            "dimension": self.dimension,
            "column": column,
            "loaded": !sub_chunks.is_empty(),
            "sub_chunks": sub_chunks,
        })
    }

    pub(crate) fn observe_biome_definitions(&mut self, packet: &bedrock::protocol::v800::packets::BiomeDefinitionListPacket<crate::Protocol>) {
        self.biome_names = packet.biomes.iter().take(4096).filter_map(|entry| {
            let name = packet.strings.get(usize::from(entry.name_index))?;
            Some((u32::from(entry.definition.id), name.clone()))
        }).collect();
    }

    pub(crate) fn observe_dimensions(&mut self, packet: &bedrock::protocol::v662::packets::DimensionDataPacket<crate::Protocol>) {
        self.dimensions = packet.dimension_definition_group.definitions.iter().take(64).filter_map(|entry| {
            let dim = &entry.dimension_definition;
            if dim.minimum_y % 16 != 0 || dim.height_range <= 0
                || dim.height_range % 16 != 0 || dim.height_range > 1024
            {
                return None;
            }
            let max = dim.minimum_y.checked_add(dim.height_range)?;
            Some((dim.dimension_type, (entry.name.clone(), dim.minimum_y, max)))
        }).collect();
    }

    pub(crate) fn dimension_bounds(&self, id: i32) -> Option<(&str, i32, i32)> {
        self.dimensions.get(&id).map(|(name, min, max)| (name.as_str(), *min, *max)).or(match id {
            0 => Some(("overworld", -64, 320)),
            1 => Some(("nether", 0, 128)),
            2 => Some(("the_end", 0, 256)),
            _ => None,
        })
    }

    /// Fast borrowed lookup of the decoded biome name at `(x, y, z)`, if available.
    pub fn biome_name_at(&self, x: i32, y: i32, z: i32) -> Option<&str> {
        let id = self
            .biome_columns
            .get(&(x.div_euclid(16), z.div_euclid(16)))
            .and_then(|column| {
                let section = usize::try_from(y.div_euclid(16).checked_sub(column.bottom)?).ok()?;
                column.sections.get(section)?.runtime_id(
                    x.rem_euclid(16) as u8,
                    y.rem_euclid(16) as u8,
                    z.rem_euclid(16) as u8,
                )
            })?;
        self.biome_names.get(&id).map(String::as_str)
    }

    /// Report a biome only if the server's corresponding palette is available.
    pub fn biome_info(&self, [x, y, z]: [i32; 3]) -> Value {
        let id = self.biome_columns.get(&(x.div_euclid(16), z.div_euclid(16))).and_then(|column| {
            let section = usize::try_from(y.div_euclid(16) - column.bottom).ok()?;
            column.sections.get(section)?.runtime_id(
                x.rem_euclid(16) as u8, y.rem_euclid(16) as u8, z.rem_euclid(16) as u8,
            )
        });
        json!({
            "position": [x, y, z],
            "known": id.is_some(),
            "id": id,
            "name": id.and_then(|id| self.biome_names.get(&id)),
        })
    }

    pub(crate) fn observe_chunk_biomes(&mut self, packet: &bedrock::protocol::v2225::packets::LevelChunkPacket<crate::Protocol>) {
        if packet.cache_enabled {
            return;
        }
        let Some((_, min, max)) = self.dimension_bounds(packet.dimension_id) else { return; };
        let bottom = min.div_euclid(16);
        let count = (max - min).div_euclid(16) as u32;
        if packet.sub_chunk_count > count {
            return;
        }
        let mut data = packet.serialized_chunk_data.as_slice();
        let mut inline_sections = Vec::new();
        for idx in 0..packet.sub_chunk_count {
            let Ok((sub, rest)) = decode_block_prefix(data) else { return; };
            inline_sections.push((bottom + idx as i32, sub));
            data = rest;
        }
        let Ok(sections) = decode_biome_sections(data, count) else { return; };
        if self.dimension != Some(packet.dimension_id) {
            self.reset_chunks();
            self.dimension = Some(packet.dimension_id);
        }
        for (sy, mut sub) in inline_sections {
            sub.y = i8::try_from(sy).ok();
            let _ = self.insert(
                packet.dimension_id,
                packet.chunk_position.x,
                sy,
                packet.chunk_position.z,
                sub,
            );
        }
        self.biome_columns.insert(
            (packet.chunk_position.x, packet.chunk_position.z),
            BiomeColumn { bottom, sections },
        );
    }

    /// Apply block-update and block-actor-data packets to retained terrain and block entities.
    pub(crate) fn observe_block_update(&mut self, packet: &crate::Protocol) {
        match packet {
            crate::Protocol::UpdateBlockPacket(update) => {
                let p = &update.block_position;
                self.update(p.x, p.y, p.z, update.layer, update.block_runtime_id);
                if update.layer == 0 && update.block_runtime_id == hash_empty_state("minecraft:air") {
                    self.block_entities.remove(&[p.x, p.y, p.z]);
                }
            }
            crate::Protocol::UpdateBlockSyncedPacket(update) => {
                let p = &update.block_position;
                // The upstream protocol field is named `later`, but represents layer.
                self.update(p.x, p.y, p.z, update.later, update.block_runtime_id);
                if update.later == 0 && update.block_runtime_id == hash_empty_state("minecraft:air") {
                    self.block_entities.remove(&[p.x, p.y, p.z]);
                }
            }
            crate::Protocol::UpdateSubChunkBlocksPacket(bulk) => {
                let air = hash_empty_state("minecraft:air");
                for entry in &bulk.standard_blocks_changed {
                    self.update(entry.pos.x, entry.pos.y, entry.pos.z, 0, entry.runtime_id);
                    if entry.runtime_id == air {
                        self.block_entities.remove(&[entry.pos.x, entry.pos.y, entry.pos.z]);
                    }
                }
                for entry in &bulk.extra_blocks_changed {
                    self.update(entry.pos.x, entry.pos.y, entry.pos.z, 1, entry.runtime_id);
                }
            }
            crate::Protocol::BlockActorDataPacket(pkt) => {
                let pos = [pkt.block_position.x, pkt.block_position.y, pkt.block_position.z];
                let mut tags = Map::new();
                for (key, value) in &pkt.actor_data_tags {
                    tags.insert(key.clone(), nbtx_value_to_json(value));
                }
                let id = tags
                    .get("id")
                    .and_then(Value::as_str)
                    .map(ToOwned::to_owned);
                self.block_entities.insert(
                    pos,
                    BlockEntityRecord {
                        position: pos,
                        id,
                        tags: Value::Object(tags),
                    },
                );
            }
            _ => {}
        }
    }

    pub fn insert_block_entities_from_trailer(&mut self, trailer: &[u8]) {
        for record in decode_block_entities_trailer(trailer) {
            self.block_entities.insert(record.position, record);
        }
    }

    pub fn block_entities(&self) -> impl Iterator<Item = &BlockEntityRecord> {
        self.block_entities.values()
    }

    /// Retain only the `window x window` chunks around the player's position,
    /// unloading any chunks outside this range.
    pub fn retain_window(&mut self, player_x: f32, player_y: f32, player_z: f32, window: i32) {
        let x_range = chunk_range_window(player_x, window);
        let z_range = chunk_range_window(player_z, window);
        let cy = (player_y / 16.0).floor() as i32;
        self.chunks.retain(|&(x, y, z), _| {
            x_range.contains(&x) && z_range.contains(&z) && y.abs_diff(cy) <= 3
        });
        self.biome_columns.retain(|&(x, z), _| x_range.contains(&x) && z_range.contains(&z));
        self.block_entities.retain(|&[bx, by, bz], _| {
            x_range.contains(&bx.div_euclid(16))
                && z_range.contains(&bz.div_euclid(16))
                && by.div_euclid(16).abs_diff(cy) <= 3
        });
    }

    /// Retain only the 4x4 chunks (16 chunk columns) around the player's position,
    /// unloading any chunks outside this range.
    pub fn retain_4x4(&mut self, player_x: f32, player_y: f32, player_z: f32) {
        self.retain_window(player_x, player_y, player_z, 4);
    }

    /// Whether retained runtime IDs identify hashed Bedrock block states.
    pub fn uses_hashed_ids(&self) -> bool {
        self.hashed_ids
    }

    pub fn clear(&mut self) {
        self.reset_chunks();
        self.biome_names.clear();
        self.dimensions.clear();
        self.hashed_ids = false;
    }

    /// Discard old terrain while retaining the block ID scheme of this world.
    pub fn reset_chunks(&mut self) {
        self.chunks.clear();
        self.biome_columns.clear();
        self.block_entities.clear();
        self.dimension = None;
    }

    /// Select the ID scheme advertised by StartGame; a new world discards old
    /// IDs even when it reuses the same dimension number.
    pub fn start_game(&mut self, hashed_ids: bool) {
        self.clear();
        self.hashed_ids = hashed_ids;
    }

    /// A dimension change invalidates every previously received sub-chunk.
    pub fn insert(
        &mut self,
        dimension: i32,
        x: i32,
        y: i32,
        z: i32,
        chunk: SubChunk,
    ) -> Result<()> {
        if let Some(header_y) = chunk.y {
            ensure!(
                i32::from(header_y) == y,
                "sub-chunk Y disagrees with response offset"
            );
        }
        if self.dimension != Some(dimension) {
            self.reset_chunks();
            self.dimension = Some(dimension);
        }
        self.chunks.insert((x, y, z), chunk);
        Ok(())
    }

    /// Returns IDs from every layer, bottom to top. `None` means missing
    /// chunk data, not air. Callers must not infer a solid floor from it.
    pub fn runtime_ids(&self, x: i32, y: i32, z: i32) -> Option<Vec<u32>> {
        let chunk = self
            .chunks
            .get(&(x.div_euclid(16), y.div_euclid(16), z.div_euclid(16)))?;
        let (x, y, z) = (
            x.rem_euclid(16) as u8,
            y.rem_euclid(16) as u8,
            z.rem_euclid(16) as u8,
        );
        Some(
            chunk
                .layers
                .iter()
                .filter_map(|layer| layer.runtime_id(x, y, z))
                .collect(),
        )
    }

    /// Update a retained layer (e.g. the floor was broken). Never synthesize
    /// terrain from an isolated block update.
    pub(crate) fn update(&mut self, x: i32, y: i32, z: i32, layer: u32, id: u32) {
        let key = (x.div_euclid(16), y.div_euclid(16), z.div_euclid(16));
        let Some(chunk) = self.chunks.get_mut(&key) else {
            return;
        };
        if self.hashed_ids && layer == 1 && chunk.layers.len() == 1 {
            // A retained single-layer column has no overlay until the first update.
            if id == hash_empty_state("minecraft:air") {
                return;
            }
            chunk.layers.push(BlockStorage::air());
        }
        let Some(storage) = chunk.layers.get_mut(layer as usize) else {
            // Unknown layer layout: old collision is no longer reliable.
            self.chunks.remove(&key);
            return;
        };
        let offset = ((x.rem_euclid(16) * 16 + z.rem_euclid(16)) * 16 + y.rem_euclid(16))
            as usize;
        let index = match storage.palette.iter().position(|&value| value == id) {
            Some(i) => i,
            None if storage.palette.len() < BLOCKS => {
                storage.palette.push(id);
                storage.palette.len() - 1
            }
            None => {
                // Reuse an entry no longer referenced after replacing this cell.
                // Repeated updates can fill the palette even in an otherwise
                // uniform sub-chunk.
                let mut used = [false; BLOCKS];
                for (cell, &index) in storage.indices.iter().enumerate() {
                    if cell != offset {
                        used[usize::from(index)] = true;
                    }
                }
                let Some(index) = used.iter().position(|&is_used| !is_used) else {
                    self.chunks.remove(&key);
                    return;
                };
                storage.palette[index] = id;
                index
            }
        };
        storage.indices[offset] = index as u16;
    }

    pub fn len(&self) -> usize {
        self.chunks.len()
    }

    pub fn has_sub_chunk(&self, cx: i32, cy: i32, cz: i32) -> bool {
        self.chunks.contains_key(&(cx, cy, cz))
    }

    /// Borrow a retained sub-chunk directly for zero-allocation bulk scanning.
    pub fn sub_chunk(&self, cx: i32, cy: i32, cz: i32) -> Option<&SubChunk> {
        self.chunks.get(&(cx, cy, cz))
    }

    /// Zero-allocation stack lookup of block layer runtime IDs (up to 4 layers).
    pub fn runtime_ids_into(&self, x: i32, y: i32, z: i32, out: &mut [u32; 4]) -> Option<usize> {
        let chunk = self
            .chunks
            .get(&(x.div_euclid(16), y.div_euclid(16), z.div_euclid(16)))?;
        let lx = x.rem_euclid(16) as u8;
        let ly = y.rem_euclid(16) as u8;
        let lz = z.rem_euclid(16) as u8;
        let mut count = 0usize;
        for layer in &chunk.layers {
            if let Some(id) = layer.runtime_id(lx, ly, lz) {
                if count < out.len() {
                    out[count] = id;
                    count += 1;
                }
            }
        }
        Some(count)
    }

    pub fn is_empty(&self) -> bool {
        self.chunks.is_empty()
    }
}

impl CollisionWorld for BlockWorld {
    fn block(&self, x: i32, y: i32, z: i32) -> BlockCollision {
        if !self.hashed_ids {
            return BlockCollision::Unknown;
        }
        let mut ids = [0u32; 4];
        self.runtime_ids_into(x, y, z, &mut ids)
            .map_or(BlockCollision::Unknown, |n| self.collision_for_ids(&ids[..n]))
    }
}

impl BlockWorld {
    /// Classify layers already looked up by the caller, using this world's ID scheme.
    pub fn collision_for_ids(&self, ids: &[u32]) -> BlockCollision {
        if !self.hashed_ids || ids.is_empty() {
            return BlockCollision::Unknown;
        }
        let mut unknown = false;
        let mut solid = false;
        let mut path = false;
        let mut passable = false;
        let mut fluid = false;
        let mut slab = None;
        for &id in ids {
            if let Some(resolved) = crate::registry::resolve_block(id) {
                let boxes = resolved.collision_boxes.as_slice();
                let vanilla_shape = if resolved.source == crate::registry::DefinitionSource::Vanilla
                {
                    crate::registry::state(id).map(|st| st.shape)
                } else {
                    None
                };
                match (resolved.name.as_str(), boxes) {
                    (
                        "minecraft:vine"
                        | "minecraft:ladder"
                        | "minecraft:weeping_vines"
                        | "minecraft:twisting_vines"
                        | "minecraft:cave_vines"
                        | "minecraft:cave_vines_body_with_berries"
                        | "minecraft:cave_vines_head_with_berries"
                        | "minecraft:web"
                        | "minecraft:powder_snow",
                        _,
                    ) => passable = true,
                    (
                        "minecraft:water"
                        | "minecraft:flowing_water"
                        | "minecraft:lava"
                        | "minecraft:flowing_lava"
                        | "minecraft:bubble_column",
                        _,
                    ) => fluid = true,
                    (_, []) => {}
                    (_, &[[0., 0., 0., 1., 1., 1.]]) => solid = true,
                    (_, &[[0., 0., 0., 1., 0.9375, 1.]]) => path = true,
                    (_, boxes)
                        if boxes.iter().all(|b| {
                            b.iter().enumerate().all(|(i, v)| {
                                (0.0..=if i == 4 { 1.5 } else { 1.0 }).contains(v)
                            })
                        }) =>
                    {
                        let kind = match boxes {
                            [[0., 0., 0., 1., 0.5, 1.]] => BlockCollision::BottomSlab,
                            [[0., 0.5, 0., 1., 1., 1.]] => BlockCollision::TopSlab,
                            _ => match vanilla_shape {
                                Some(shape) => BlockCollision::Shape(shape),
                                None => BlockCollision::Dynamic(id),
                            },
                        };
                        if slab.replace(kind).is_some() {
                            unknown = true;
                        }
                    }
                    _ => unknown = true,
                }
                continue;
            }
            if ["minecraft:short_grass", "minecraft:fern"]
                .iter()
                .any(|s| id == hash_empty_state(s))
            {
                continue;
            }
            if id == hash_empty_state("minecraft:air") || LEAF_LITTER.contains(&id) {
                continue;
            }
            if (0..=15).any(|direction| id == hash_vine_state(direction)) {
                passable = true;
                continue;
            }
            if id == hash_empty_state("minecraft:grass_path") {
                path = true;
                continue;
            }
            if let Some(&kind) = slab_states().get(&id) {
                if kind == BlockCollision::Solid {
                    solid = true;
                } else if slab.replace(kind).is_some() {
                    unknown = true;
                }
                continue;
            }
            if solid_empty_states().contains(&id) {
                solid = true;
            } else {
                unknown = true;
            }
        }
        if solid {
            BlockCollision::Solid
        } else if unknown {
            BlockCollision::Unknown
        } else if let Some(kind) = slab {
            if path || passable {
                BlockCollision::Unknown
            } else {
                kind
            }
        } else if path && !passable {
            BlockCollision::DirtPath
        } else if fluid {
            BlockCollision::Fluid
        } else if passable {
            BlockCollision::Passable
        } else {
            BlockCollision::Air
        }
    }

    pub(crate) fn water_only(&self, x: i32, y: i32, z: i32) -> bool {
        if !self.hashed_ids {
            return false;
        }
        let Some(ids) = self.runtime_ids(x, y, z) else { return false; };
        let mut water = false;
        for id in ids {
            if id == hash_empty_state("minecraft:air") {
                continue;
            }
            match crate::registry::state(id).map(|state| state.name.as_str()) {
                Some("minecraft:water" | "minecraft:flowing_water") => water = true,
                Some("minecraft:air") => {}
                _ => return false,
            }
        }
        water
    }

    /// Returns `Some(("water" | "lava" | "bubble_up" | "bubble_down", liquid_depth))` if any layer
    /// at `(x, y, z)` contains water, lava, or a bubble column (including waterlogged partial blocks!).
    pub fn fluid_at(&self, x: i32, y: i32, z: i32) -> Option<(&'static str, i32)> {
        if !self.hashed_ids {
            return None;
        }
        let ids = self.runtime_ids(x, y, z)?;
        for id in ids {
            let Some(st) = crate::registry::resolve_block(id) else {
                continue;
            };
            match st.name.as_str() {
                "minecraft:water" | "minecraft:flowing_water" => {
                    let depth = st
                        .properties
                        .get("liquid_depth")
                        .and_then(Value::as_i64)
                        .unwrap_or(0) as i32;
                    return Some(("water", depth));
                }
                "minecraft:lava" | "minecraft:flowing_lava" => {
                    let depth = st
                        .properties
                        .get("liquid_depth")
                        .and_then(Value::as_i64)
                        .unwrap_or(0) as i32;
                    return Some(("lava", depth));
                }
                "minecraft:bubble_column" => {
                    let drag_down = st
                        .properties
                        .get("drag_down")
                        .and_then(|v| v.as_bool().or_else(|| v.as_i64().map(|n| n != 0)))
                        .unwrap_or(false);
                    return Some((if drag_down { "bubble_down" } else { "bubble_up" }, 0));
                }
                _ => {}
            }
        }
        None
    }

    pub fn is_climbable_at(&self, x: i32, y: i32, z: i32) -> bool {
        if !self.hashed_ids {
            return false;
        }
        let Some(ids) = self.runtime_ids(x, y, z) else {
            return false;
        };
        ids.into_iter().any(|id| {
            if (0..=15).any(|d| id == hash_vine_state(d)) {
                return true;
            }
            crate::registry::resolve_block(id).is_some_and(|st| {
                matches!(
                    st.name.as_str(),
                    "minecraft:ladder"
                        | "minecraft:vine"
                        | "minecraft:scaffolding"
                        | "minecraft:weeping_vines"
                        | "minecraft:twisting_vines"
                        | "minecraft:cave_vines"
                        | "minecraft:cave_vines_body_with_berries"
                        | "minecraft:cave_vines_head_with_berries"
                )
            })
        })
    }

    pub fn has_cobweb_at(&self, x: i32, y: i32, z: i32) -> bool {
        self.hashed_ids
            && self.runtime_ids(x, y, z).is_some_and(|ids| {
                ids.into_iter().any(|id| {
                    crate::registry::resolve_block(id)
                        .is_some_and(|st| st.name == "minecraft:web")
                })
            })
    }

    pub fn has_powder_snow_at(&self, x: i32, y: i32, z: i32) -> bool {
        self.hashed_ids
            && self.runtime_ids(x, y, z).is_some_and(|ids| {
                ids.into_iter().any(|id| {
                    crate::registry::resolve_block(id)
                        .is_some_and(|st| st.name == "minecraft:powder_snow")
                })
            })
    }

    pub fn surface_friction_at(&self, x: i32, y: i32, z: i32) -> f32 {
        if !self.hashed_ids {
            return 0.6;
        }
        self.runtime_ids(x, y, z)
            .and_then(|ids| {
                ids.into_iter().find_map(|id| {
                    let st = crate::registry::resolve_block(id)?;
                    (st.name != "minecraft:air").then_some(st.friction)
                })
            })
            .unwrap_or(0.6)
    }

    pub fn primary_block_name_at(&self, x: i32, y: i32, z: i32) -> Option<String> {
        if !self.hashed_ids {
            return None;
        }
        self.runtime_ids(x, y, z)?.into_iter().find_map(|id| {
            let st = crate::registry::resolve_block(id)?;
            (st.name != "minecraft:air").then_some(st.name)
        })
    }
}

fn nbtx_value_to_json(val: &nbtx::Value) -> Value {
    match val {
        nbtx::Value::Byte(v) => json!(*v),
        nbtx::Value::Short(v) => json!(*v),
        nbtx::Value::Int(v) => json!(*v),
        nbtx::Value::Long(v) => json!(*v),
        nbtx::Value::Float(v) => json!(*v),
        nbtx::Value::Double(v) => json!(*v),
        nbtx::Value::ByteArray(v) => json!(v),
        nbtx::Value::String(s) => json!(String::from_utf8_lossy(s.as_slice())),
        nbtx::Value::IntArray(v) => json!(v),
        nbtx::Value::LongArray(v) => json!(v),
        nbtx::Value::Compound(map) => {
            let mut out = Map::new();
            for (k, v) in map.iter() {
                out.insert(String::from_utf8_lossy(k.as_slice()).into_owned(), nbtx_value_to_json(v));
            }
            Value::Object(out)
        }
        nbtx::Value::List(list) => match list {
            nbtx::ValueList::End => json!([]),
            nbtx::ValueList::Byte(v) => json!(v),
            nbtx::ValueList::Short(v) => json!(v),
            nbtx::ValueList::Int(v) => json!(v),
            nbtx::ValueList::Long(v) => json!(v),
            nbtx::ValueList::Float(v) => json!(v),
            nbtx::ValueList::Double(v) => json!(v),
            nbtx::ValueList::ByteArray(v) => json!(v),
            nbtx::ValueList::String(v) => json!(v.iter().map(|s| String::from_utf8_lossy(s.as_slice()).into_owned()).collect::<Vec<_>>()),
            nbtx::ValueList::IntArray(v) => json!(v),
            nbtx::ValueList::LongArray(v) => json!(v),
            nbtx::ValueList::List(v) => json!(v.iter().map(|sub| nbtx_value_to_json(&nbtx::Value::List(sub.clone()))).collect::<Vec<_>>()),
            nbtx::ValueList::Compound(v) => json!(v.iter().map(|c| nbtx_value_to_json(&nbtx::Value::Compound(c.clone()))).collect::<Vec<_>>()),
        },
    }
}

// Only empty-state IDs for blocks with a full collision cube. Other states
// (including snow layers, liquids and custom blocks) require their own shape.
fn solid_empty_states() -> &'static std::collections::HashSet<u32> {
    static IDS: std::sync::OnceLock<std::collections::HashSet<u32>> = std::sync::OnceLock::new();
    IDS.get_or_init(|| {
        "stone dirt bedrock grass_block cobblestone mossy_cobblestone gravel sand red_sand sandstone granite diorite andesite oak_planks spruce_planks birch_planks jungle_planks acacia_planks dark_oak_planks mangrove_planks cherry_planks cobbled_deepslate netherrack obsidian"
            .split_whitespace()
            .map(|name| hash_empty_state(&format!("minecraft:{name}")))
            .collect()
    })
}

// Bedrock single and double slabs both have a minecraft:vertical_half string
// property. Generate their network IDs once, not on each collision query.
fn slab_states() -> &'static HashMap<u32, BlockCollision> {
    static STATES: std::sync::OnceLock<HashMap<u32, BlockCollision>> = std::sync::OnceLock::new();
    STATES.get_or_init(|| {
        let mut states = HashMap::new();
        let mut add = |name: String, double: bool| {
            for (half, kind) in [("bottom", BlockCollision::BottomSlab), ("top", BlockCollision::TopSlab)] {
                let mut bytes = b"\x0a\0\0\x08\x04\0name".to_vec();
                let name = format!("minecraft:{name}");
                bytes.extend((name.len() as u16).to_le_bytes());
                bytes.extend(name.bytes());
                bytes.extend(b"\x0a\x06\0states\x08\x17\0minecraft:vertical_half");
                bytes.extend((half.len() as u16).to_le_bytes());
                bytes.extend(half.bytes());
                bytes.extend([0, 0]);
                states.insert(network_hash(bytes.into_iter()), if double { BlockCollision::Solid } else { kind });
            }
        };
        for material in "acacia andesite bamboo bamboo_mosaic birch blackstone brick cherry cinnabar cinnabar_brick cobbled_deepslate cobblestone crimson cut_red_sandstone cut_sandstone dark_oak dark_prismarine deepslate_brick deepslate_tile diorite end_stone_brick granite jungle mangrove mossy_cobblestone mossy_stone_brick mud_brick nether_brick normal_stone oak pale_oak petrified_oak polished_andesite polished_blackstone polished_blackstone_brick polished_cinnabar polished_deepslate polished_diorite polished_granite polished_sulfur polished_tuff poplar prismarine prismarine_brick purpur quartz red_nether_brick red_sandstone resin_brick sandstone smooth_quartz smooth_red_sandstone smooth_sandstone smooth_stone spruce stone_brick sulfur sulfur_brick tuff tuff_brick warped".split_whitespace() {
            add(format!("{material}_slab"), false);
            add(format!("{material}_double_slab"), true);
        }
        for color in "white orange magenta light_blue yellow lime pink gray light_gray cyan purple blue brown green red black".split_whitespace() {
            for material in ["concrete","wool"] {
                add(format!("{color}_{material}_slab"), false);
                add(format!("{color}_{material}_double_slab"), true);
            }
        }
        for wax in ["", "waxed_"] {
            for age in ["", "exposed_", "weathered_", "oxidized_"] {
                add(format!("{wax}{age}cut_copper_slab"), false);
                add(format!("{wax}{age}double_cut_copper_slab"), true);
            }
        }
        states
    })
}

// Bedrock's hashed block network IDs are FNV-1a of a little-endian NBT
// compound with sorted `name` and `states` tags. Only states with an EMPTY
// compound are supported here; parameterized states remain Unknown.
fn hash_empty_state(name: &str) -> u32 {
    let name_len = u16::try_from(name.len()).expect("built-in block names fit u16");
    let parts: [&[u8]; 7] = [
        &[10, 0, 0, 8, 4, 0],
        b"name",
        &name_len.to_le_bytes(),
        name.as_bytes(),
        &[10, 6, 0],
        b"states",
        &[0, 0],
    ];
    network_hash(parts.into_iter().flatten().copied())
}

// Vine states are network-hashed with an int32 `vine_direction_bits` property.
// The two observed IDs use directions 2 and 3, respectively.
fn hash_vine_state(bits: i32) -> u32 {
    let name = b"minecraft:vine";
    let parts: [&[u8]; 9] = [
        &[10, 0, 0, 8, 4, 0],
        b"name",
        &[name.len() as u8, 0],
        name,
        &[10, 6, 0],
        b"states",
        &[3, 19, 0],
        b"vine_direction_bits",
        &bits.to_le_bytes(),
    ];
    network_hash(parts.into_iter().flatten().copied().chain([0, 0]))
}

fn network_hash(bytes: impl Iterator<Item = u8>) -> u32 {
    bytes.fold(0x811c9dc5u32, |hash, byte| {
        (hash ^ u32::from(byte)).wrapping_mul(0x01000193)
    })
}

/// Decode exactly one block payload. Extra bytes are rejected rather than
/// silently accepting a misaligned or truncated palette.
pub fn decode(data: &[u8]) -> Result<SubChunk> {
    let (blocks, remaining) = decode_block_prefix(data)?;
    ensure!(
        remaining.is_empty(),
        "trailing bytes in sub-chunk block payload"
    );
    Ok(blocks)
}

/// Read the block storages from one already length-delimited network entry.
/// Bedrock can append block-entity data after the last storage. Its bytes
/// belong to this entry, not to another palette layer or the next sub-chunk.
pub(crate) fn decode_block_prefix(data: &[u8]) -> Result<(SubChunk, &[u8])> {
    let mut input = Input(data);
    let version = input.byte()?;
    ensure!(
        matches!(version, 8 | 9),
        "unsupported sub-chunk version {version}"
    );
    let layer_count = input.byte()? as usize;
    ensure!(layer_count <= 16, "too many sub-chunk layers");
    let y = if version == 9 {
        Some(input.byte()? as i8)
    } else {
        None
    };
    let mut layers = Vec::with_capacity(layer_count);
    for _ in 0..layer_count {
        layers.push(input.storage()?);
    }
    Ok((SubChunk { y, layers }, input.0))
}

struct Input<'a>(&'a [u8]);

fn decode_biome_sections(data: &[u8], count: u32) -> Result<Vec<Arc<BlockStorage>>> {
    // Like block palettes, except a 0x7f size points at the previous section.
    let mut input = Input(data);
    let mut sections: Vec<Arc<BlockStorage>> = Vec::with_capacity(count as usize);
    for _ in 0..count {
        if input.0.first().is_some_and(|header| header >> 1 == 0x7f) {
            input.byte()?;
            let previous = sections.last().ok_or_else(|| anyhow::anyhow!("first biome palette references its predecessor"))?;
            sections.push(Arc::clone(previous));
        } else {
            sections.push(Arc::new(input.storage()?));
        }
    }
    Ok(sections)
}

impl Input<'_> {
    fn take(&mut self, count: usize) -> Result<&[u8]> {
        ensure!(self.0.len() >= count, "truncated sub-chunk payload");
        let (head, tail) = self.0.split_at(count);
        self.0 = tail;
        Ok(head)
    }

    fn byte(&mut self) -> Result<u8> {
        Ok(self.take(1)?[0])
    }

    // Bedrock network signed varint: unsigned LEB128 followed by zigzag.
    fn var_i32(&mut self) -> Result<i32> {
        let mut value = 0u32;
        for shift in (0..=28).step_by(7) {
            let byte = self.byte()?;
            if shift == 28 && byte & 0xf0 != 0 {
                bail!("varint exceeds 32 bits");
            }
            value |= u32::from(byte & 0x7f) << shift;
            if byte & 0x80 == 0 {
                return Ok(((value >> 1) as i32) ^ (-((value & 1) as i32)));
            }
        }
        bail!("varint exceeds five bytes")
    }

    fn storage(&mut self) -> Result<BlockStorage> {
        let header = self.byte()?;
        ensure!(header & 1 == 1, "disk palette in network sub-chunk");
        let bits = header >> 1;
        ensure!(
            matches!(bits, 0..=6 | 8 | 16 | 32),
            "invalid palette bit width {bits}"
        );
        let mut indices = Box::new([0u16; BLOCKS]);
        if bits != 0 {
            let per_word = 32 / bits as usize;
            let word_count = BLOCKS.div_ceil(per_word);
            let words = self.take(word_count * 4)?;
            let mask = (1u64 << bits) - 1;
            for (i, index) in indices.iter_mut().enumerate() {
                let word_offset = (i / per_word) * 4;
                let word = u32::from_le_bytes(words[word_offset..word_offset + 4].try_into()?);
                let value = (u64::from(word) >> ((i % per_word) * bits as usize)) & mask;
                // Palette counts above 4096 are refused below, so no index
                // beyond u16 is useful even with a 32-bit storage.
                ensure!(value < BLOCKS as u64, "palette index too large");
                *index = value as u16;
            }
        }
        let count = if bits == 0 {
            1
        } else {
            self.var_i32()? as usize
        };
        ensure!(
            count > 0 && count <= BLOCKS && (bits == 0 || count <= (1usize << bits)),
            "invalid palette length"
        );
        let mut palette = Vec::with_capacity(count);
        for _ in 0..count {
            palette.push(self.var_i32()? as u32);
        }
        ensure!(
            indices.iter().all(|&i| usize::from(i) < count),
            "palette index out of range"
        );
        Ok(BlockStorage { palette, indices })
    }

    fn var_u32(&mut self) -> Result<u32> {
        let mut value = 0u32;
        for shift in (0..=28).step_by(7) {
            let byte = self.byte()?;
            if shift == 28 && byte & 0xf0 != 0 {
                bail!("varu32 exceeds 32 bits");
            }
            value |= u32::from(byte & 0x7f) << shift;
            if byte & 0x80 == 0 {
                return Ok(value);
            }
        }
        bail!("varu32 exceeds five bytes")
    }

    fn var_i64(&mut self) -> Result<i64> {
        let mut value = 0u64;
        for shift in (0..=63).step_by(7) {
            let byte = self.byte()?;
            if shift == 63 && byte > 1 {
                bail!("varint64 exceeds 64 bits");
            }
            value |= u64::from(byte & 0x7f) << shift;
            if byte & 0x80 == 0 {
                return Ok(((value >> 1) as i64) ^ (-((value & 1) as i64)));
            }
        }
        bail!("varint64 exceeds ten bytes")
    }

    fn nbt_string(&mut self, network: bool) -> Result<String> {
        let len = if network {
            self.var_u32()? as usize
        } else {
            usize::from(u16::from_le_bytes(self.take(2)?.try_into()?))
        };
        ensure!(len <= 16384, "nbt string too long");
        let bytes = self.take(len)?;
        Ok(String::from_utf8_lossy(bytes).into_owned())
    }

    fn nbt_i32(&mut self, network: bool) -> Result<i32> {
        if network { self.var_i32() } else { Ok(i32::from_le_bytes(self.take(4)?.try_into()?)) }
    }

    fn nbt_i64(&mut self, network: bool) -> Result<i64> {
        if network { self.var_i64() } else { Ok(i64::from_le_bytes(self.take(8)?.try_into()?)) }
    }

    fn nbt_payload(&mut self, tag: u8, depth: u8, network: bool) -> Result<Value> {
        ensure!(depth <= 16, "nbt depth limit exceeded");
        Ok(match tag {
            1 => json!(self.byte()? as i8),
            2 => json!(i16::from_le_bytes(self.take(2)?.try_into()?)),
            3 => json!(self.nbt_i32(network)?),
            4 => json!(self.nbt_i64(network)?),
            5 => json!(f32::from_le_bytes(self.take(4)?.try_into()?)),
            6 => json!(f64::from_le_bytes(self.take(8)?.try_into()?)),
            7 => {
                let len = self.nbt_i32(network)?;
                ensure!((0..=65536).contains(&len), "invalid byte array len");
                let bytes = self.take(len as usize)?;
                Value::Array(bytes.iter().map(|&b| json!(b as i8)).collect())
            }
            8 => Value::String(self.nbt_string(network)?),
            9 => {
                let elem_tag = self.byte()?;
                let len = self.nbt_i32(network)?;
                ensure!((0..=4096).contains(&len), "invalid nbt list len");
                let mut list = Vec::with_capacity(len as usize);
                for _ in 0..len {
                    if elem_tag == 0 {
                        list.push(Value::Null);
                    } else {
                        list.push(self.nbt_payload(elem_tag, depth + 1, network)?);
                    }
                }
                Value::Array(list)
            }
            10 => {
                let mut map = Map::new();
                loop {
                    let next_tag = self.byte()?;
                    if next_tag == 0 {
                        break;
                    }
                    let key = self.nbt_string(network)?;
                    let val = self.nbt_payload(next_tag, depth + 1, network)?;
                    map.insert(key, val);
                }
                Value::Object(map)
            }
            11 => {
                let len = self.nbt_i32(network)?;
                ensure!((0..=4096).contains(&len), "invalid nbt int array len");
                let mut vals = Vec::with_capacity(len as usize);
                for _ in 0..len {
                    vals.push(json!(self.nbt_i32(network)?));
                }
                Value::Array(vals)
            }
            12 => {
                let len = self.nbt_i32(network)?;
                ensure!((0..=4096).contains(&len), "invalid nbt long array len");
                let mut vals = Vec::with_capacity(len as usize);
                for _ in 0..len {
                    vals.push(json!(self.nbt_i64(network)?));
                }
                Value::Array(vals)
            }
            other => bail!("unknown nbt tag {other}"),
        })
    }
}

/// Decode the little-endian compound at the start of a versioned item user-data buffer.
pub(crate) fn decode_item_nbt(user_data: &[u8]) -> Result<Option<Value>> {
    if user_data.is_empty() || user_data.starts_with(&[0, 0]) {
        return Ok(None);
    }
    let bytes = user_data.strip_prefix(&[0xff, 0xff, 1, 10])
        .ok_or_else(|| anyhow::anyhow!("unsupported item NBT header"))?;
    let mut input = Input(bytes);
    input.nbt_string(false)?;
    Ok(Some(input.nbt_payload(10, 0, false)?))
}

/// Read the block allowlists following the item NBT in a Bedrock item stack.
pub(crate) fn item_block_permissions(user_data: &[u8]) -> Result<(Vec<String>, Vec<String>)> {
    if user_data.is_empty() {
        return Ok((Vec::new(), Vec::new()));
    }
    let mut input = Input(user_data);
    let nbt_marker = i16::from_le_bytes(input.take(2)?.try_into()?);
    if nbt_marker != 0 {
        if nbt_marker == -1 {
            ensure!(input.byte()? == 1, "unsupported item data version");
        }
        ensure!(input.byte()? == 10, "expected item NBT compound");
        input.nbt_string(false)?;
        input.nbt_payload(10, 0, false)?;
    }
    if input.0.is_empty() {
        return Ok((Vec::new(), Vec::new()));
    }
    let mut read_list = || -> Result<Vec<String>> {
        let count = u32::from_le_bytes(input.take(4)?.try_into()?);
        ensure!(count <= 4096, "item block allowlist is too large");
        (0..count).map(|_| input.nbt_string(false)).collect()
    };
    let can_place_on = read_list()?;
    let can_destroy = read_list()?;
    Ok((can_place_on, can_destroy))
}

/// Decode consecutive network varint LE NBT root compounds trailing a sub-chunk block payload.
pub fn decode_block_entities_trailer(trailer: &[u8]) -> Vec<BlockEntityRecord> {
    let mut input = Input(trailer);
    let mut out = Vec::new();
    while !input.0.is_empty() && out.len() < 256 {
        let Ok(tag) = input.byte() else { break };
        if tag != 10 {
            break;
        }
        let Ok(_root_name) = input.nbt_string(true) else { break };
        let Ok(Value::Object(map)) = input.nbt_payload(10, 0, true) else { break };
        let (Some(x), Some(y), Some(z)) = (
            map.get("x").and_then(Value::as_i64).and_then(|v| i32::try_from(v).ok()),
            map.get("y").and_then(Value::as_i64).and_then(|v| i32::try_from(v).ok()),
            map.get("z").and_then(Value::as_i64).and_then(|v| i32::try_from(v).ok()),
        ) else {
            continue;
        };
        let id = map.get("id").and_then(Value::as_str).map(ToOwned::to_owned);
        out.push(BlockEntityRecord {
            position: [x, y, z],
            id,
            tags: Value::Object(map),
        });
    }
    out
}

#[cfg(test)]
mod tests {
    #[test]
    fn synced_block_packet_updates_retained_layer_without_creating_missing_chunks() {
        use bedrock::protocol::v662::{enums::ActorBlockSyncMessageID, packets::UpdateBlockSyncedPacket};
        use bedrock::protocol::v944::types::NetworkBlockPosition;

        let mut world = BlockWorld::default();
        world.start_game(true);
        world.insert(0, -1, 4, 0, SubChunk::all_air()).unwrap();
        let packet = |x, layer, id| crate::Protocol::UpdateBlockSyncedPacket(Box::new(
            UpdateBlockSyncedPacket {
                block_position: NetworkBlockPosition { x, y: 64, z: 0 },
                block_runtime_id: id,
                flags: 0,
                later: layer,
                unique_actor_id: 7,
                actor_sync_message: ActorBlockSyncMessageID::Create,
            }
        ));
        let stone = hash_empty_state("minecraft:stone");
        world.observe_block_update(&packet(-1, 0, stone));
        world.observe_block_update(&packet(-1, 1, 12345));
        world.observe_block_update(&packet(32, 0, stone));
        assert_eq!(world.runtime_ids(-1, 64, 0), Some(vec![stone, 12345]));
        assert_eq!(world.runtime_ids(-2, 64, 0), Some(vec![hash_empty_state("minecraft:air"), hash_empty_state("minecraft:air")]));
        assert_eq!(world.runtime_ids(32, 64, 0), None);
    }

    #[test]
    fn full_palette_reuses_unreferenced_entries_without_losing_terrain() {
        let mut world = BlockWorld::default();
        world.start_game(true);
        world.insert(0, 0, 0, 0, SubChunk::all_air()).unwrap();
        for id in 0..=BLOCKS as u32 {
            world.update(0, 0, 0, 0, id);
        }
        assert_eq!(world.runtime_ids(0, 0, 0), Some(vec![BLOCKS as u32]));
        assert_eq!(
            world.runtime_ids(0, 1, 0),
            Some(vec![hash_empty_state("minecraft:air")])
        );
        assert_eq!(world.len(), 1);
    }

    #[test]
    fn fluid_and_tall_grass_states_have_no_solid_collision() {
        let mut world = BlockWorld::default();
        world.start_game(true);

        // Water depth 5 and both tall-grass halves from the V2225 registry.
        assert_eq!(crate::registry::state(3_120_220_678).unwrap().name, "minecraft:tall_grass");
        assert_eq!(world.collision_for_ids(&[904_487_687]), BlockCollision::Fluid);
        assert_eq!(world.collision_for_ids(&[4_175_527_249]), BlockCollision::Air);
        assert_eq!(world.collision_for_ids(&[3_120_220_678]), BlockCollision::Air);
    }

    #[test]
    fn confirmed_air_and_overlay_updates_preserve_known_neighbors() {
        let mut world = BlockWorld::default();
        world.start_game(true);
        world.insert(0, -1, 4, 0, SubChunk::all_air()).unwrap();
        world.update(-1, 64, 0, 0, hash_empty_state("minecraft:stone"));
        world.update(-1, 64, 0, 1, hash_empty_state("minecraft:air"));
        world.update(-2, 64, 0, 1, 12345);
        assert_eq!(world.block(-1, 64, 0), BlockCollision::Solid);
        assert_eq!(world.block(-2, 64, 0), BlockCollision::Unknown);
        assert_eq!(world.block(-3, 64, 0), BlockCollision::Air);
        assert_eq!(world.block(0, 64, 0), BlockCollision::Unknown);
    }
    use super::*;
    use crate::physics::VerticalMotion;

    fn var(value: i32) -> Vec<u8> {
        let mut n = ((value << 1) ^ (value >> 31)) as u32;
        let mut out = Vec::new();
        while n >= 128 {
            out.push((n as u8) | 128);
            n >>= 7;
        }
        out.push(n as u8);
        out
    }

    #[test]
    fn single_value_version_nine_and_signed_y() {
        let mut data = vec![9, 1, 0xfd, 1];
        data.extend(var(12345));
        let decoded = decode(&data).unwrap();
        assert_eq!(decoded.y, Some(-3));
        assert_eq!(decoded.layers[0].runtime_id(15, 15, 15), Some(12345));
        assert_eq!(decoded.layers[0].runtime_id(16, 0, 0), None);
    }

    #[test]
    fn padded_three_bit_words_and_multiple_layers() {
        let mut data = vec![8, 2, 7]; // 3 bits per index, network format.
        let mut words = vec![0u32; BLOCKS.div_ceil(10)];
        words[0] = 5 << 27; // tenth value; two padding bits remain.
        for word in words {
            data.extend(word.to_le_bytes());
        }
        data.extend(var(6));
        for id in 0..6 {
            data.extend(var(id));
        }
        data.push(1); // second layer: one constant runtime ID.
        data.extend(var(99));
        let sub = decode(&data).unwrap();
        assert_eq!(sub.layers[0].runtime_id(0, 9, 0), Some(5));
        assert_eq!(sub.layers[0].runtime_id(0, 10, 0), Some(0));
        assert_eq!(sub.layers[1].runtime_id(0, 0, 0), Some(99));
    }

    #[test]
    fn network_entry_separates_blocks_from_block_entity_data() {
        // V9, Y=4, two single-valued layers, followed by a network NBT
        // compound with an "id" string. No NBT interpretation is needed for collision.
        let mut entry = vec![9, 2, 4, 1];
        entry.extend(var(12345));
        entry.push(1);
        entry.extend(var(678));
        let end = entry.len();
        entry.extend_from_slice(b"\x0a\x00\x08\x02id\x05Chest\x00");
        let (blocks, remaining) = decode_block_prefix(&entry).unwrap();
        assert_eq!(blocks.y, Some(4));
        assert_eq!(blocks.layers[0].runtime_id(0, 0, 0), Some(12345));
        assert_eq!(blocks.layers[1].runtime_id(15, 15, 15), Some(678));
        assert_eq!(remaining, &entry[end..]);
        assert!(decode(&entry).is_err());
        assert!(decode_block_prefix(&entry[..end - 1]).is_err());
    }

    #[test]
    fn malformed_payloads_fail_closed() {
        assert!(decode(&[9, 1]).is_err());
        assert!(decode(&[9, 1, 4, 0]).is_err());
        assert!(decode(&[8, 1, 1, 0, 0]).is_err());
        assert!(decode(&[8, 1, 1, 0, 5]).is_err());
        assert!(decode(&[8, 1, 3]).is_err());
        let mut data = vec![8, 1, 3];
        data.extend([0xff; 512]);
        data.extend(var(1));
        data.extend(var(0));
        assert!(decode(&data).is_err());
    }

    #[test]
    fn world_handles_negative_coordinates_and_rejects_wrong_y() {
        let mut world = BlockWorld::default();
        let sub = decode(&[9, 1, 0xff, 1, 84]).unwrap(); // Y=-1, runtime ID=42
        assert!(world.insert(0, -1, 0, 0, sub.clone()).is_err());
        assert!(world.is_empty());
        world.insert(0, -1, -1, 0, sub).unwrap();
        assert_eq!(world.runtime_ids(-1, -1, 0), Some(vec![42]));
        assert_eq!(world.runtime_ids(0, -1, 0), None);
        assert_eq!(world.block(-1, -1, 0), BlockCollision::Unknown);
        world.insert(1, 0, 0, 0, decode(&[8, 0]).unwrap()).unwrap();
        assert_eq!(world.runtime_ids(-1, -1, 0), None);
    }

    #[test]
    fn hashed_air_matches_observed_server_id_only_when_enabled() {
        assert_eq!(hash_empty_state("minecraft:air"), 3690217760);
        assert_eq!(hash_empty_state("minecraft:stone"), 2150698529);
        assert_eq!(hash_empty_state("minecraft:grass_block"), 3727763636);
        assert_eq!(hash_vine_state(2), 1407680646);
        assert_eq!(hash_vine_state(3), 1346205823);
        let mut world = BlockWorld::default();
        let mut data = vec![9, 1, 4, 1];
        data.extend(var(3690217760u32 as i32));
        world.insert(0, 0, 4, 9, decode(&data).unwrap()).unwrap();
        assert_eq!(world.block(0, 69, 151), BlockCollision::Unknown);
        world.start_game(true);
        world.insert(0, 0, 4, 9, decode(&data).unwrap()).unwrap();
        assert_eq!(world.block(0, 69, 151), BlockCollision::Air);
        assert_eq!(world.block(0, 68, 151), BlockCollision::Air);
        assert_eq!(world.block(0, 52, 151), BlockCollision::Unknown);
        let mut stone = vec![9, 1, 3, 1];
        stone.extend(var(hash_empty_state("minecraft:stone") as i32));
        world.insert(0, 0, 3, 9, decode(&stone).unwrap()).unwrap();
        assert_eq!(world.block(0, 55, 151), BlockCollision::Solid);
        let mut grass = vec![9, 1, 4, 1];
        grass.extend(var(3727763636u32 as i32));
        world.insert(0, 0, 4, 9, decode(&grass).unwrap()).unwrap();
        assert_eq!(world.block(0, 68, 151), BlockCollision::Solid);
        let mut unrecognized = vec![9, 1, 2, 1];
        unrecognized.extend(var(123));
        world
            .insert(0, 0, 2, 9, decode(&unrecognized).unwrap())
            .unwrap();
        assert_eq!(world.block(0, 39, 151), BlockCollision::Unknown);
        let mut vines = vec![9, 1, 4, 3];
        let mut words = [0u32; BLOCKS / 32];
        words[0] = 1;
        for word in words {
            vines.extend(word.to_le_bytes());
        }
        vines.extend(var(2));
        vines.extend(var(hash_vine_state(2) as i32));
        vines.extend(var(hash_vine_state(3) as i32));
        world.insert(0, 0, 4, 9, decode(&vines).unwrap()).unwrap();
        assert_eq!(world.block(0, 64, 144), BlockCollision::Passable);
        assert_eq!(world.block(0, 65, 144), BlockCollision::Passable);
    }

    #[test]
    #[cfg(vanilla_registry)]
    fn vegetation_keeps_its_identity_but_does_not_stop_a_falling_player() {
        let mut world = BlockWorld::default();
        world.start_game(true);
        world.insert(0, 0, 4, 0, SubChunk::all_air()).unwrap();
        world.update(1, 66, 1, 0, 3727763636);
        for (id, name) in [
            (2827903781, "short_grass"),
            (4175527249, "tall_grass"),
            (3120220678, "tall_grass"),
        ] {
            world.update(1, 67, 1, 0, id);
            assert_eq!(
                crate::registry::state(id).unwrap().name,
                format!("minecraft:{name}")
            );
            assert_eq!(world.block(1, 67, 1), BlockCollision::Air);
            let mut player = VerticalMotion::from_eye_position((1.5, 69.5, 1.5));
            for _ in 0..15 {
                player.step(&world).unwrap();
            }
            assert_eq!(player.feet.1, 67.0);
            assert!(player.on_ground);
        }
    }

    #[test]
    #[cfg(vanilla_registry_2259)]
    fn v2259_palette_resolves_calcite_stairs_with_collision() {
        let id = 905120385;
        let block = crate::registry::state(id).expect("V2259 polished calcite stairs");
        assert_eq!(crate::registry::state_count(), 25_047);
        assert_eq!(block.name, "minecraft:polished_calcite_stairs");
        assert_eq!(block.properties["minecraft:corner"], "none");
        assert_eq!(crate::registry::boxes(block.shape).unwrap().len(), 2);
    }

    #[test]
    fn logged_leaf_litter_allows_motion_and_removing_support_starts_fall() {
        let mut world = BlockWorld::default();
        world.start_game(true);
        let mut data = vec![9, 1, 4, 1];
        data.extend(var(hash_empty_state("minecraft:air") as i32));
        world.insert(0, 23, 4, -15, decode(&data).unwrap()).unwrap();
        let (x, z) = (375, -232);
        world.update(x, 77, z, 0, 2853226491);
        world.update(x, 76, z, 0, hash_empty_state("minecraft:grass_block"));
        assert_eq!(world.block(x, 77, z), BlockCollision::Air);
        let mut player = VerticalMotion::from_eye_position((375.5, 78.62001, -231.5));
        player.step(&world).unwrap();
        assert!(player.on_ground);
        world.update(x, 76, z, 0, hash_empty_state("minecraft:air"));
        player.step(&world).unwrap();
        assert!(!player.on_ground && player.feet.1 < 77.0);
    }

    #[test]
    fn observed_spawn_eye_height_lands_at_known_grass_top() {
        let mut data = vec![9, 1, 4, 3]; // version 9, Y=4, one 1-bit layer.
        // The layer's local y=4 (world y=68) is grass; all other positions air.
        for word_index in 0..(BLOCKS / 32) {
            let mut word = 0u32;
            for bit in 0..32 {
                if (word_index * 32 + bit) % 16 == 4 {
                    word |= 1 << bit;
                }
            }
            data.extend(word.to_le_bytes());
        }
        data.extend(var(2));
        data.extend(var(hash_empty_state("minecraft:air") as i32));
        data.extend(var(hash_empty_state("minecraft:grass_block") as i32));
        let mut world = BlockWorld::default();
        world.start_game(true);
        world.insert(0, 0, 4, 9, decode(&data).unwrap()).unwrap();
        let mut player = VerticalMotion::from_eye_position((0.5, 70.62001, 151.5));
        for _ in 0..20 {
            player.step(&world).unwrap();
        }
        assert_eq!(player.feet.1, 69.0);
        assert!((player.eye_position().1 - 70.62).abs() < 0.0001);
        assert!(player.on_ground);
        assert_eq!(world.block(0, 69, 151), BlockCollision::Air);
        assert_eq!(world.block(0, 68, 151), BlockCollision::Solid);
    }

    #[test]
    fn four_by_four_chunk_range_and_unloading() {
        let range_x = chunk_range_4(0.0);
        let range_z = chunk_range_4(0.0);
        assert_eq!(range_x.count(), 4);
        assert_eq!(range_z.count(), 4);

        // Count how many chunks match in a region around the player
        let mut count = 0;
        for cx in -10..=10 {
            for cz in -10..=10 {
                if is_chunk_in_4x4(cx, cz, 0.0, 0.0) {
                    count += 1;
                }
            }
        }
        assert_eq!(count, 16); // Exactly 4x4 = 16 chunks

        let mut world = BlockWorld::default();
        world.start_game(true);

        // Insert chunks inside and outside 4x4 area (player at 0.0, 70.0, 0.0)
        for cx in -5..=5 {
            for cz in -5..=5 {
                world.insert(0, cx, 4, cz, SubChunk::all_air()).unwrap();
            }
        }
        assert_eq!(world.chunks.len(), 121); // 11x11 = 121

        // Retain 4x4 around (0.0, 70.0, 0.0)
        world.retain_4x4(0.0, 70.0, 0.0);
        assert_eq!(world.chunks.len(), 16); // Only the 16 chunks in 4x4 remain!

        // All 16 chunks must be in the 4x4 range
        for &(cx, _, cz) in world.chunks.keys() {
            assert!(is_chunk_in_4x4(cx, cz, 0.0, 0.0));
        }

        // When player moves to (64.0, 70.0, 64.0) (chunk 4, 4), old chunks are unloaded
        world.retain_4x4(64.0, 70.0, 64.0);
        // All previously loaded chunks were around (0, 0), so none are in range of (4, 4)
        assert_eq!(world.chunks.len(), 0);

        // Insert chunks around (4, 4)
        for cx in 2..=7 {
            for cz in 2..=7 {
                world.insert(0, cx, 4, cz, SubChunk::all_air()).unwrap();
            }
        }
        world.retain_4x4(64.0, 70.0, 64.0);
        assert_eq!(world.chunks.len(), 16);
        for &(cx, _, cz) in world.chunks.keys() {
            assert!(is_chunk_in_4x4(cx, cz, 64.0, 64.0));
        }
    }

    #[test]
    fn retain_window_supports_larger_chunk_distances() {
        assert_eq!(chunk_offsets_window(0.0, 8), vec![-4, -3, -2, -1, 0, 1, 2, 3]);
        assert_eq!(chunk_offsets_window(8.0, 8), vec![-3, -2, -1, 0, 1, 2, 3, 4]);
        let mut world = BlockWorld::default();
        for cx in -6..=6 {
            for cz in -6..=6 {
                world.insert(0, cx, 4, cz, SubChunk::all_air()).unwrap();
            }
        }
        world.retain_window(0.0, 70.0, 0.0, 8);
        assert_eq!(world.chunks.len(), 64);
        for &(cx, _, cz) in world.chunks.keys() {
            assert!(is_chunk_in_window(cx, cz, 0.0, 0.0, 8));
        }
    }

    #[test]
    fn decodes_block_entity_nbt_trailer_and_prunes_on_air_replace() {
        let mut trailer = Vec::new();
        // Root TAG_Compound (10) with empty name
        trailer.extend([10, 0]);
        // id: String "Chest"
        trailer.extend([8, 2]);
        trailer.extend(b"id");
        trailer.push(5);
        trailer.extend(b"Chest");
        // x=3, y=64, z=-2 as zigzag varint (3->6, 64->128(0x80,0x01), -2->3)
        trailer.extend([3, 1, b'x', 6]);
        trailer.extend([3, 1, b'y', 0x80, 0x01]);
        trailer.extend([3, 1, b'z', 3]);
        // TAG_End
        trailer.push(0);

        let decoded = decode_block_entities_trailer(&trailer);
        assert_eq!(decoded.len(), 1);
        assert_eq!(decoded[0].position, [3, 64, -2]);
        assert_eq!(decoded[0].id.as_deref(), Some("Chest"));

        let mut world = BlockWorld::default();
        world.start_game(true);
        world.insert(0, 0, 4, -1, SubChunk::all_air()).unwrap();
        world.insert_block_entities_from_trailer(&trailer);
        assert_eq!(world.block_entities().count(), 1);

        let air = hash_empty_state("minecraft:air");
        world.observe_block_update(&crate::Protocol::UpdateBlockPacket(Box::new(
            bedrock::protocol::v662::packets::UpdateBlockPacket {
                block_position: bedrock::protocol::v944::types::NetworkBlockPosition { x: 3, y: 64, z: -2 },
                block_runtime_id: air,
                flags: 0,
                layer: 0,
            },
        )));
        assert_eq!(world.block_entities().count(), 0);
    }

    #[test]
    fn biome_palettes_reuse_previous_section_without_guessing_a_missing_first_palette() {
        let sections = decode_biome_sections(&[1, 4, 0xff, 1, 6], 3).unwrap();
        assert!(Arc::ptr_eq(&sections[0], &sections[1]));
        assert_eq!(sections[1].runtime_id(1, 2, 3), Some(2));
        assert_eq!(sections[2].runtime_id(15, 15, 15), Some(3));
        assert!(decode_biome_sections(&[0xff], 1).is_err());
        assert!(decode_biome_sections(&[1], 1).is_err());
    }

    #[test]
    fn item_nbt_decodes_little_endian_data_with_a_version_header() {
        let bytes = [
            0xff, 0xff, 1, 10, 0, 0, // Header and unnamed compound.
            3, 6, 0, b'D', b'a', b'm', b'a', b'g', b'e', 42, 0, 0, 0,
            0, // End of compound.
        ];
        assert_eq!(decode_item_nbt(&bytes).unwrap(), Some(json!({"Damage": 42})));
        assert!(decode_item_nbt(&bytes[..bytes.len() - 1]).is_err());
        assert_eq!(decode_item_nbt(&[0, 0]).unwrap(), None);
    }
}
