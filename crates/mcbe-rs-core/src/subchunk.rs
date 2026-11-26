//! Bounded decoder for the network (not disk/NBT) sub-chunk block storages.

use anyhow::{Result, bail, ensure};
use std::collections::HashMap;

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

/// Successfully decoded sub-chunks for one dimension. IDs are deliberately
/// not interpreted as collision until a matching server registry is known.
#[derive(Debug, Default)]
pub struct BlockWorld {
    dimension: Option<i32>,
    hashed_ids: bool,
    chunks: HashMap<(i32, i32, i32), SubChunk>,
}

impl BlockWorld {
    /// Retain only the 4x4 chunks (16 chunk columns) around the player's position,
    /// unloading any chunks outside this range.
    pub fn retain_4x4(&mut self, player_x: f32, player_y: f32, player_z: f32) {
        let x_range = chunk_range_4(player_x);
        let z_range = chunk_range_4(player_z);
        let cy = (player_y / 16.0).floor() as i32;
        self.chunks.retain(|&(x, y, z), _| {
            x_range.contains(&x) && z_range.contains(&z) && y.abs_diff(cy) <= 3
        });
    }

    /// Whether retained runtime IDs identify hashed Bedrock block states.
    pub fn uses_hashed_ids(&self) -> bool {
        self.hashed_ids
    }

    pub fn clear(&mut self) {
        self.chunks.clear();
        self.dimension = None;
        self.hashed_ids = false;
    }

    /// Discard old terrain while retaining the block ID scheme of this world.
    pub fn reset_chunks(&mut self) {
        self.chunks.clear();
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
        let index = match storage.palette.iter().position(|&value| value == id) {
            Some(i) => i,
            None if storage.palette.len() < BLOCKS => {
                storage.palette.push(id);
                storage.palette.len() - 1
            }
            None => {
                self.chunks.remove(&key);
                return;
            }
        };
        let offset = (x.rem_euclid(16) * 16 + z.rem_euclid(16)) * 16 + y.rem_euclid(16);
        storage.indices[offset as usize] = index as u16;
    }

    pub fn len(&self) -> usize {
        self.chunks.len()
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
        self.runtime_ids(x, y, z)
            .map_or(BlockCollision::Unknown, |ids| self.collision_for_ids(&ids))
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
        let mut slab = None;
        for &id in ids {
            if let Some(state) = crate::registry::state(id) {
                let geometry = crate::registry::boxes(state.shape);
                match (state.name.as_str(), geometry) {
                    ("minecraft:vine" | "minecraft:ladder", _) => passable = true,
                    (
                        "minecraft:water"
                        | "minecraft:flowing_water"
                        | "minecraft:lava"
                        | "minecraft:flowing_lava"
                        | "minecraft:powder_snow"
                        | "minecraft:web"
                        | "minecraft:bubble_column",
                        _,
                    ) => unknown = true,
                    (_, Some([])) => {}
                    (_, Some(&[[0., 0., 0., 1., 1., 1.]])) => solid = true,
                    (_, Some(&[[0., 0., 0., 1., 0.9375, 1.]])) => path = true,
                    (_, Some(boxes))
                        if boxes
                            .iter()
                            .all(|b| b.iter().all(|v| (0.0..=1.0).contains(v))) =>
                    {
                        let kind = match boxes {
                            [[0., 0., 0., 1., 0.5, 1.]] => BlockCollision::BottomSlab,
                            [[0., 0.5, 0., 1., 1., 1.]] => BlockCollision::TopSlab,
                            _ => BlockCollision::Shape(state.shape),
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
        } else if passable {
            BlockCollision::Passable
        } else {
            BlockCollision::Air
        }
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
}

#[cfg(test)]
mod tests {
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
        assert_eq!(crate::registry::state_count(), 23960);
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
}
