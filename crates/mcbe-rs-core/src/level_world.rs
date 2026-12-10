//! Bedrock Edition LevelDB world reader powered by `bedrock::level`.
//!
//! Opens a Bedrock world directory (`<world>/db`, plus optional `behavior_packs/`
//! and `resource_packs/`), reads subchunk block palettes via `bedrock::level`,
//! computes official FNV-1a V2225 block hashes, and resolves exact collision,
//! outline/selection, and visual bounding boxes.

use std::io::Cursor;
use std::path::{Path, PathBuf};

use anyhow::{Context, Result};
use bedrock::level::db::Database;
use bedrock::level::key::{Key, KeyVariant};
use bedrock::level::subchunk::{BlockDef, SubChunk};
use bedrock::level::types::{BlockPosition, ChunkPosition};
use bedrock::shared::world::dimension::Dimension;
use serde::{Deserialize, Serialize};

use crate::registry::{
    BlockStateProperty, DefinitionSource, PackOverlay, ResolvedBlockState, hash_block_state,
};

/// One block layer read from a LevelDB world subchunk.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LevelBlockLayer {
    pub layer: usize,
    pub runtime_id: u32,
    pub name: String,
    pub properties: serde_json::Value,
    pub collision_boxes: Vec<[f32; 6]>,
    pub outline_box: Option<[f32; 6]>,
    pub visual_box: Option<[f32; 6]>,
    pub hardness: f32,
    pub friction: f32,
    pub is_solid: bool,
    pub break_seconds: f32,
    pub source: DefinitionSource,
}

/// Complete block inspection result from a Bedrock LevelDB world.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LevelBlockInfo {
    pub world: String,
    pub dimension: String,
    pub position: [i32; 3],
    pub loaded: bool,
    pub layers: Vec<LevelBlockLayer>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub primary: Option<LevelBlockLayer>,
}

/// Inspect a single block at `[x, y, z]` in a Bedrock world directory using `bedrock::level`.
///
/// Automatically loads the world's `behavior_packs/` and `resource_packs/` (if present)
/// so custom blocks in the level resolve with their exact pack collision/selection/visual shapes.
pub fn inspect_level_block(
    world_dir: &Path,
    position: [i32; 3],
    dimension: &str,
) -> Result<LevelBlockInfo> {
    let db_path = resolve_db_path(world_dir)?;
    let dim = parse_dimension(dimension)?;
    let world_overlay = crate::packs::load_world_pack_overlay(world_dir).unwrap_or_default();

    let db_str = db_path
        .to_str()
        .context("LevelDB path contains non-UTF-8 characters")?;
    let db = Database::open(db_str)
        .map_err(|e| anyhow::anyhow!("failed to open Bedrock LevelDB {}: {e}", db_path.display()))?;

    let [wx, wy, wz] = position;
    let cx = wx.div_euclid(16);
    let cz = wz.div_euclid(16);
    let sy_i32 = wy.div_euclid(16);
    let sy = i8::try_from(sy_i32)
        .map_err(|_| anyhow::anyhow!("subchunk Y index {sy_i32} out of i8 range"))?;
    let lx = wx.rem_euclid(16) as u8;
    let ly = wy.rem_euclid(16) as u8;
    let lz = wz.rem_euclid(16) as u8;

    let key = Key {
        chunk: ChunkPosition(cx, cz),
        dimension: dim,
        data: KeyVariant::SubChunk { index: sy },
    };
    let mut key_bytes = Vec::with_capacity(key.size_hint());
    key.serialize(&mut key_bytes)
        .map_err(|e| anyhow::anyhow!("failed to encode LevelDB subchunk key: {e}"))?;

    let Some(raw) = db
        .get(&key_bytes)
        .map_err(|e| anyhow::anyhow!("failed to read LevelDB subchunk: {e}"))?
    else {
        return Ok(LevelBlockInfo {
            world: world_dir.display().to_string(),
            dimension: dimension_name(dim).to_owned(),
            position,
            loaded: false,
            layers: Vec::new(),
            primary: None,
        });
    };

    let mut cursor = Cursor::new(&*raw);
    let subchunk = SubChunk::from_disk_greedy(&mut cursor)
        .map_err(|e| anyhow::anyhow!("failed to decode Bedrock LevelDB subchunk: {e}"))?;

    let mut layers = Vec::new();
    let mut layer_idx = 0usize;
    while let Some(layer) = subchunk.get_layer(layer_idx) {
        if let Some(block_def) = layer.get(BlockPosition(lx, ly, lz)).and_then(|entry| entry.as_block()) {
            layers.push(resolve_level_block_def(layer_idx, block_def, &world_overlay));
        }
        layer_idx += 1;
    }

    let primary = layers
        .iter()
        .find(|l| l.name != "minecraft:air")
        .or_else(|| layers.first())
        .cloned();

    Ok(LevelBlockInfo {
        world: world_dir.display().to_string(),
        dimension: dimension_name(dim).to_owned(),
        position,
        loaded: true,
        layers,
        primary,
    })
}

fn resolve_db_path(world_dir: &Path) -> Result<PathBuf> {
    let db = world_dir.join("db");
    if db.is_dir() {
        return Ok(db);
    }
    if world_dir.join("CURRENT").is_file() {
        return Ok(world_dir.to_path_buf());
    }
    anyhow::bail!(
        "not a Bedrock world directory (expected `{}/db`): {}",
        world_dir.display(),
        world_dir.display()
    );
}

fn parse_dimension(name: &str) -> Result<Dimension> {
    match name.trim().to_ascii_lowercase().as_str() {
        "" | "overworld" | "minecraft:overworld" | "0" => Ok(Dimension::Overworld),
        "nether" | "minecraft:nether" | "the_nether" | "1" => Ok(Dimension::Nether),
        "end" | "the_end" | "minecraft:the_end" | "2" => Ok(Dimension::End),
        other => anyhow::bail!("unknown dimension `{other}` (expected overworld, nether, or end)"),
    }
}

fn dimension_name(dim: Dimension) -> &'static str {
    match dim {
        Dimension::Overworld => "overworld",
        Dimension::Nether => "nether",
        Dimension::End => "end",
        _ => "unknown",
    }
}

/// Convert a `bedrock::level::subchunk::BlockDef` into its official V2225 FNV-1a hash
/// and resolved collision/outline/visual shapes.
pub fn resolve_level_block_def(
    layer: usize,
    def: &BlockDef,
    world_overlay: &PackOverlay,
) -> LevelBlockLayer {
    let mut props = Vec::with_capacity(def.states.len());
    let mut prop_json = serde_json::Map::new();
    for (k, v) in &def.states {
        if let Some(p) = nbt_value_to_state_prop(v) {
            prop_json.insert(k.clone(), p.to_json());
            props.push((k.clone(), p));
        }
    }
    let canonical_name = if def.name.contains(':') {
        def.name.clone()
    } else {
        format!("minecraft:{}", def.name)
    };
    let runtime_id = hash_block_state(&canonical_name, &props);

    let resolved: Option<ResolvedBlockState> = world_overlay
        .block_states
        .get(&runtime_id)
        .cloned()
        .or_else(|| crate::registry::resolve_block(runtime_id));

    if let Some(r) = resolved {
        return LevelBlockLayer {
            layer,
            runtime_id,
            name: r.name,
            properties: r.properties,
            collision_boxes: r.collision_boxes,
            outline_box: r.outline_box,
            visual_box: r.visual_box,
            hardness: r.hardness,
            friction: r.friction,
            is_solid: r.is_solid,
            break_seconds: r.break_seconds,
            source: r.source,
        };
    }

    // Fallback when a level block comes from an older schema or unloaded pack
    let is_air = matches!(
        canonical_name.as_str(),
        "minecraft:air" | "minecraft:cave_air" | "minecraft:void_air"
    );
    LevelBlockLayer {
        layer,
        runtime_id,
        name: canonical_name.clone(),
        properties: serde_json::Value::Object(prop_json),
        collision_boxes: if is_air {
            Vec::new()
        } else {
            vec![[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]]
        },
        outline_box: if is_air {
            None
        } else {
            Some([0.0, 0.0, 0.0, 1.0, 1.0, 1.0])
        },
        visual_box: if is_air {
            None
        } else {
            Some([0.0, 0.0, 0.0, 1.0, 1.0, 1.0])
        },
        hardness: if is_air { -1.0 } else { 1.5 },
        friction: 0.6,
        is_solid: !is_air,
        break_seconds: crate::registry::empty_hand_break_seconds(&canonical_name),
        source: DefinitionSource::Vanilla,
    }
}

fn nbt_value_to_state_prop(v: &nbtx::Value) -> Option<BlockStateProperty> {
    match v {
        nbtx::Value::Byte(b) => Some(BlockStateProperty::Byte(*b)),
        nbtx::Value::Int(i) => Some(BlockStateProperty::Int(*i)),
        nbtx::Value::String(s) => Some(BlockStateProperty::String(s.to_string())),
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;

    #[test]
    fn resolves_level_block_def_to_official_slab_shape() {
        let mut states = HashMap::new();
        states.insert(
            "minecraft:vertical_half".to_owned(),
            nbtx::Value::String("bottom".to_owned().into()),
        );
        let def = BlockDef {
            name: "minecraft:oak_slab".to_owned(),
            version: None,
            states: states.into_iter().collect(),
        };
        let layer = resolve_level_block_def(0, &def, &PackOverlay::default());
        assert_eq!(layer.runtime_id, 2_747_170_404);
        assert_eq!(layer.collision_boxes, vec![[0.0, 0.0, 0.0, 1.0, 0.5, 1.0]]);
        assert_eq!(layer.outline_box, Some([0.0, 0.0, 0.0, 1.0, 0.5, 1.0]));
        assert_eq!(layer.break_seconds, 3.0);
    }
}
