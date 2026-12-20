//! Zero-per-cell-allocation terrain snapshot builder and zlib full/delta binary encoder.
//!
//! Scans retained Bedrock sub-chunks directly by caching `&SubChunk` across each
//! 16-block X span and resolving each unique block runtime ID only once per snapshot,
//! avoiding hundreds of thousands of `Vec<u32>`, `String`, and `serde_json::Value`
//! heap allocations per snapshot.

use flate2::Compression;
use flate2::write::ZlibEncoder;
use mcbe_rs_core::physics::BlockCollision;
use mcbe_rs_core::session::Session;
use mcbe_rs_core::subchunk::SubChunk;
use serde_json::{Value, json};
use std::collections::{BTreeMap, HashMap};
use std::io::Write;

pub const OP_TERRAIN_ZLIB: u8 = 0x04;
pub const OP_TERRAIN_DELTA_ZLIB: u8 = 0x05;

const SAMPLE_HEIGHT: i32 = 32;
const PALETTE_UNKNOWN: u16 = 0xFFFF;
const PALETTE_EMPTY: u16 = 0xFFFE;
const MAX_PALETTE_ENTRIES: usize = 0xFFFD;

#[derive(Clone, Copy)]
struct CachedBlockMeta {
    palette_idx: u16,
    is_air: bool,
    visible_kind: VisibleKind,
    collision: BlockCollision,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum VisibleKind {
    None,
    GrassBlock,
    Foliage,
    Other,
}

/// Compact, flat representation of a sampled terrain volume around the player.
#[derive(Clone, Debug)]
pub struct TerrainSnapshot {
    pub rev: u64,
    pub anchor_y: i32,
    pub bottom: i32,
    pub origin: [i32; 3],
    pub size: [u16; 3], // [size_x, size_y, size_z]
    pub player: [f32; 3],
    pub registry_size: u32,
    /// Pre-serialized palette entry JSON bytes per unique `runtime_id`.
    pub palette: Vec<(u32, Vec<u8>)>,
    /// Flat `[size_y * size_z * size_x]` primary palette index (`0xFFFF`=unknown, `0xFFFE`=empty).
    pub primary: Vec<u16>,
    /// Sparse `(cell_index, palette_index)` entries for overlay / waterlogged layers.
    pub extras: Vec<(u32, u16)>,
    /// Flat `[size_y * size_z * size_x]` ASCII symbol bytes for fallback/collision hints.
    pub layers: Vec<u8>,
    pub biome_palette: Vec<String>,
    pub biomes: Vec<u16>,
}

fn terrain_anchor(coord: f32) -> i32 {
    (coord.floor() as i32 + 4).div_euclid(8) * 8
}

#[inline]
fn symbol_for(
    collision: BlockCollision,
    visible: VisibleKind,
    hashed_ids: bool,
    known_ids: bool,
) -> u8 {
    match visible {
        VisibleKind::Foliage => return b'g',
        VisibleKind::GrassBlock => return b'b',
        _ => {}
    }
    match collision {
        BlockCollision::Solid => b'#',
        BlockCollision::DirtPath => b'=',
        BlockCollision::TopSlab => b'^',
        BlockCollision::BottomSlab => b'-',
        BlockCollision::Air if visible != VisibleKind::None => b'+',
        BlockCollision::Air => b'.',
        BlockCollision::Passable => b'+',
        BlockCollision::Fluid => b'~',
        BlockCollision::Shape(_) | BlockCollision::Dynamic(_) => b's',
        BlockCollision::Unknown if hashed_ids && known_ids => b'u',
        BlockCollision::Unknown => b'?',
    }
}

/// Build a flat `TerrainSnapshot` directly from `Session::blocks()` with zero per-cell
/// `Vec`/`String`/`Value` allocations.
pub fn build_terrain_snapshot(
    s: &Session,
    sample_radius: i32,
    rev: u64,
) -> Option<TerrainSnapshot> {
    let snap = s.snapshot();
    let (x, feet, z) = s
        .simulated_position()
        .map(|motion| motion.feet)
        .or_else(|| {
            snap.player.map(|p| {
                (
                    p.position.0,
                    p.position.1 - mcbe_rs_core::physics::STANDING_EYE_HEIGHT,
                    p.position.2,
                )
            })
        })
        .filter(|(x, y, z)| x.is_finite() && y.is_finite() && z.is_finite())?;

    let sample_radius = sample_radius.clamp(16, 64);
    let y = terrain_anchor(feet);
    let cx = terrain_anchor(x);
    let cz = terrain_anchor(z);
    let bottom = y.saturating_sub(SAMPLE_HEIGHT / 2);
    let origin = [
        cx.saturating_sub(sample_radius),
        bottom,
        cz.saturating_sub(sample_radius),
    ];

    let width = (sample_radius * 2 + 1) as usize;
    let height = SAMPLE_HEIGHT as usize;
    let total_cells = height * width * width;

    let blocks = s.blocks();
    let hashed_ids = blocks.uses_hashed_ids();

    let mut id_cache: HashMap<u32, CachedBlockMeta> = HashMap::with_capacity(256);
    let mut palette: Vec<(u32, Vec<u8>)> = Vec::with_capacity(256);
    let mut primary: Vec<u16> = vec![PALETTE_UNKNOWN; total_cells];
    let mut extras: Vec<(u32, u16)> = Vec::new();
    let mut layers: Vec<u8> = vec![b'?'; total_cells];

    let resolve_or_insert = |id: u32,
                             id_cache: &mut HashMap<u32, CachedBlockMeta>,
                             palette: &mut Vec<(u32, Vec<u8>)>|
     -> CachedBlockMeta {
        if let Some(&meta) = id_cache.get(&id) {
            return meta;
        }
        let mut is_air = false;
        let mut visible_kind = VisibleKind::None;
        let p_idx = if palette.len() < MAX_PALETTE_ENTRIES {
            let idx = palette.len() as u16;
            if hashed_ids {
                if let Some(state) = mcbe_rs_core::registry::resolve_block(id) {
                    is_air = state.name == "minecraft:air";
                    if !is_air {
                        visible_kind = match state.name.as_str() {
                            "minecraft:grass_block" => VisibleKind::GrassBlock,
                            "minecraft:short_grass"
                            | "minecraft:tall_grass"
                            | "minecraft:fern"
                            | "minecraft:large_fern" => VisibleKind::Foliage,
                            _ => VisibleKind::Other,
                        };
                    }
                    let json_bytes = serde_json::to_vec(&json!({
                        "name": state.name,
                        "properties": state.properties,
                        "boxes": state.collision_boxes,
                        "outline_box": state.outline_box,
                        "visual_box": state.visual_box,
                        "hardness": state.hardness,
                        "friction": state.friction,
                        "is_solid": state.is_solid,
                        "break_seconds": state.break_seconds,
                        "source": state.source
                    }))
                    .unwrap_or_else(|_| b"{}".to_vec());
                    palette.push((id, json_bytes));
                } else {
                    palette.push((id, b"{}".to_vec()));
                }
            } else {
                palette.push((id, b"{}".to_vec()));
            }
            idx
        } else {
            PALETTE_EMPTY
        };
        let collision = blocks.collision_for_ids(&[id]);
        let meta = CachedBlockMeta {
            palette_idx: p_idx,
            is_air,
            visible_kind,
            collision,
        };
        id_cache.insert(id, meta);
        meta
    };

    let mut cell_idx = 0usize;
    for dy in 0..SAMPLE_HEIGHT {
        let by = bottom.saturating_add(dy);
        let scy = by.div_euclid(16);
        let ly = by.rem_euclid(16) as u8;
        for dz in -sample_radius..=sample_radius {
            let bz = cz.saturating_add(dz);
            let scz = bz.div_euclid(16);
            let lz = bz.rem_euclid(16) as u8;

            // Cache `&SubChunk` across each 16-block X span (16x fewer HashMap lookups).
            let mut cached_scx = i32::MIN;
            let mut cached_chunk: Option<&SubChunk> = None;

            for dx in -sample_radius..=sample_radius {
                let bx = cx.saturating_add(dx);
                let scx = bx.div_euclid(16);
                if scx != cached_scx {
                    cached_scx = scx;
                    cached_chunk = blocks.sub_chunk(scx, scy, scz);
                }

                if let Some(chunk) = cached_chunk {
                    let lx = bx.rem_euclid(16) as u8;
                    let layer_count = chunk.layers.len();
                    if layer_count == 0 {
                        primary[cell_idx] = PALETTE_EMPTY;
                        layers[cell_idx] = b'?';
                    } else if layer_count == 1 {
                        if let Some(id0) = chunk.layers[0].runtime_id(lx, ly, lz) {
                            let meta = resolve_or_insert(id0, &mut id_cache, &mut palette);
                            primary[cell_idx] = meta.palette_idx;
                            layers[cell_idx] =
                                symbol_for(meta.collision, meta.visible_kind, hashed_ids, true);
                        } else {
                            primary[cell_idx] = PALETTE_EMPTY;
                            layers[cell_idx] = b'?';
                        }
                    } else {
                        let mut stack_ids = [0u32; 4];
                        let mut n = 0usize;
                        let mut visible = VisibleKind::None;
                        for layer in &chunk.layers {
                            if let Some(id) = layer.runtime_id(lx, ly, lz) {
                                let meta = resolve_or_insert(id, &mut id_cache, &mut palette);
                                if n == 0 {
                                    primary[cell_idx] = meta.palette_idx;
                                } else if meta.palette_idx < MAX_PALETTE_ENTRIES as u16 {
                                    extras.push((cell_idx as u32, meta.palette_idx));
                                }
                                if visible == VisibleKind::None && !meta.is_air {
                                    visible = meta.visible_kind;
                                }
                                if n < stack_ids.len() {
                                    stack_ids[n] = id;
                                }
                                n += 1;
                            }
                        }
                        if n == 0 {
                            primary[cell_idx] = PALETTE_EMPTY;
                            layers[cell_idx] = b'?';
                        } else {
                            let col = blocks.collision_for_ids(&stack_ids[..n.min(stack_ids.len())]);
                            layers[cell_idx] = symbol_for(col, visible, hashed_ids, true);
                        }
                    }
                }
                cell_idx += 1;
            }
        }
    }

    let mut biome_palette: Vec<String> = Vec::new();
    let mut biome_to_idx: HashMap<&str, u16> = HashMap::new();
    let mut biomes: Vec<u16> = Vec::with_capacity(width * width);
    for dz in -sample_radius..=sample_radius {
        let bz = cz.saturating_add(dz);
        for dx in -sample_radius..=sample_radius {
            let bx = cx.saturating_add(dx);
            if let Some(name) = blocks.biome_name_at(bx, y, bz) {
                let short = name.strip_prefix("minecraft:").unwrap_or(name);
                let idx = if let Some(&existing) = biome_to_idx.get(short) {
                    existing
                } else if biome_palette.len() < 0xFFFE {
                    let next_idx = biome_palette.len() as u16;
                    biome_palette.push(short.to_owned());
                    biome_to_idx.insert(short, next_idx);
                    next_idx
                } else {
                    0xFFFF
                };
                biomes.push(idx);
            } else {
                biomes.push(0xFFFF);
            }
        }
    }

    Some(TerrainSnapshot {
        rev,
        anchor_y: y,
        bottom,
        origin,
        size: [width as u16, height as u16, width as u16],
        player: [
            x - origin[0] as f32,
            feet - bottom as f32,
            z - origin[2] as f32,
        ],
        registry_size: mcbe_rs_core::registry::state_count() as u32,
        palette,
        primary,
        extras,
        layers,
        biome_palette,
        biomes,
    })
}

impl TerrainSnapshot {
    #[inline]
    pub fn total_cells(&self) -> usize {
        usize::from(self.size[0]) * usize::from(self.size[1]) * usize::from(self.size[2])
    }

    #[inline]
    fn primary_runtime_id(&self, cell_idx: usize) -> Option<u32> {
        let idx = self.primary[cell_idx];
        if idx >= PALETTE_EMPTY {
            None
        } else {
            self.palette.get(usize::from(idx)).map(|(rid, _)| *rid)
        }
    }

    /// Convert to the legacy JSON `TerrainPayload` for `/terrain` and `status` endpoints.
    pub fn to_json_value(&self) -> Value {
        let size_x = usize::from(self.size[0]);
        let size_y = usize::from(self.size[1]);
        let size_z = usize::from(self.size[2]);

        let mut layers_vec: Vec<Vec<String>> = Vec::with_capacity(size_y);
        for y in 0..size_y {
            let mut rows = Vec::with_capacity(size_z);
            for z in 0..size_z {
                let start = (y * size_z + z) * size_x;
                let row = String::from_utf8(self.layers[start..start + size_x].to_vec())
                    .unwrap_or_default();
                rows.push(row);
            }
            layers_vec.push(rows);
        }

        let mut palette_map: BTreeMap<u32, Value> = BTreeMap::new();
        for (rid, json_bytes) in &self.palette {
            if let Ok(val) = serde_json::from_slice::<Value>(json_bytes) {
                palette_map.insert(*rid, val);
            }
        }

        let total = self.total_cells();
        let mut cells: Vec<Option<Vec<u32>>> = Vec::with_capacity(total);
        for &p_idx in &self.primary {
            if p_idx == PALETTE_UNKNOWN {
                cells.push(None);
            } else if p_idx == PALETTE_EMPTY {
                cells.push(Some(Vec::new()));
            } else if let Some((rid, _)) = self.palette.get(usize::from(p_idx)) {
                cells.push(Some(vec![*rid]));
            } else {
                cells.push(Some(Vec::new()));
            }
        }
        for &(cell_idx, p_idx) in &self.extras {
            if let Some(Some(cell)) = cells.get_mut(cell_idx as usize)
                && let Some((rid, _)) = self.palette.get(usize::from(p_idx))
            {
                cell.push(*rid);
            }
        }

        let rows_5 = layers_vec.get(5).cloned().unwrap_or_default();
        json!({
            "y": self.anchor_y,
            "rows": rows_5,
            "layers": layers_vec,
            "bottom": self.bottom,
            "origin": self.origin,
            "cells": cells,
            "palette": palette_map,
            "biome_palette": self.biome_palette,
            "biomes": self.biomes,
            "registry_size": self.registry_size,
            "player": self.player,
        })
    }

    /// Encode directly into zlib-compressed binary (`OP_TERRAIN_ZLIB = 0x04`, v2 with `rev: u64`)
    /// without constructing any intermediate `serde_json::Value` tree.
    pub fn encode_binary_full(&self) -> Option<Vec<u8>> {
        let size_x = usize::from(self.size[0]);
        let size_y = usize::from(self.size[1]);
        let size_z = usize::from(self.size[2]);
        if size_x == 0 || size_y == 0 || size_z == 0 {
            return None;
        }
        let total_cells = size_x * size_y * size_z;

        let mut raw = Vec::with_capacity(
            96 + total_cells * 3 + self.extras.len() * 6 + self.palette.len() * 128,
        );
        // v2 prefix: monotonic snapshot revision for subsequent delta requests
        raw.extend_from_slice(&self.rev.to_le_bytes());
        raw.extend_from_slice(&self.anchor_y.to_le_bytes());
        raw.extend_from_slice(&self.bottom.to_le_bytes());
        raw.extend_from_slice(&self.player[0].to_le_bytes());
        raw.extend_from_slice(&self.player[1].to_le_bytes());
        raw.extend_from_slice(&self.player[2].to_le_bytes());
        raw.extend_from_slice(&self.registry_size.to_le_bytes());
        raw.extend_from_slice(&(self.palette.len() as u16).to_le_bytes());
        for (rid, json_bytes) in &self.palette {
            raw.extend_from_slice(&rid.to_le_bytes());
            let len = json_bytes.len().min(u16::MAX as usize) as u16;
            raw.extend_from_slice(&len.to_le_bytes());
            raw.extend_from_slice(&json_bytes[..usize::from(len)]);
        }
        for &idx in &self.primary {
            raw.extend_from_slice(&idx.to_le_bytes());
        }
        raw.extend_from_slice(&(self.extras.len() as u32).to_le_bytes());
        for &(cell_idx, p_idx) in &self.extras {
            raw.extend_from_slice(&cell_idx.to_le_bytes());
            raw.extend_from_slice(&p_idx.to_le_bytes());
        }
        // Raw flat ASCII layer bytes (`total_cells` bytes instead of JSON array of Strings!)
        raw.extend_from_slice(&(self.layers.len() as u32).to_le_bytes());
        raw.extend_from_slice(&self.layers);

        if !self.biome_palette.is_empty() && self.biomes.len() == size_z * size_x {
            let count = self.biome_palette.len().min(u16::MAX as usize) as u16;
            raw.extend_from_slice(&count.to_le_bytes());
            for name in self.biome_palette.iter().take(usize::from(count)) {
                let s = name.as_bytes();
                let len = s.len().min(u16::MAX as usize) as u16;
                raw.extend_from_slice(&len.to_le_bytes());
                raw.extend_from_slice(&s[..usize::from(len)]);
            }
            for &idx in &self.biomes {
                raw.extend_from_slice(&idx.to_le_bytes());
            }
        }

        let mut encoder = ZlibEncoder::new(Vec::with_capacity(raw.len() / 8), Compression::fast());
        encoder.write_all(&raw).ok()?;
        let compressed = encoder.finish().ok()?;

        let mut out = Vec::with_capacity(20 + compressed.len());
        out.push(OP_TERRAIN_ZLIB);
        out.push(2); // zlib v2 (includes rev: u64 + raw ASCII layers)
        out.extend_from_slice(&self.origin[0].to_le_bytes());
        out.extend_from_slice(&self.origin[1].to_le_bytes());
        out.extend_from_slice(&self.origin[2].to_le_bytes());
        out.extend_from_slice(&self.size[0].to_le_bytes());
        out.extend_from_slice(&self.size[1].to_le_bytes());
        out.extend_from_slice(&self.size[2].to_le_bytes());
        out.extend_from_slice(&compressed);
        Some(out)
    }

    /// Encode a world-space differential binary frame (`OP_TERRAIN_DELTA_ZLIB = 0x05`)
    /// relative to `base`. Returns `None` if >= 45% of cells changed (caller should
    /// fall back to `encode_binary_full`).
    pub fn encode_binary_delta(&self, base: &TerrainSnapshot) -> Option<Vec<u8>> {
        let size_x = usize::from(self.size[0]);
        let size_y = usize::from(self.size[1]);
        let size_z = usize::from(self.size[2]);
        let base_sx = usize::from(base.size[0]);
        let base_sy = usize::from(base.size[1]);
        let base_sz = usize::from(base.size[2]);
        if size_x == 0 || size_y == 0 || size_z == 0 {
            return None;
        }
        let total_cells = size_x * size_y * size_z;
        let max_changed = (total_cells * 45) / 100;

        // Build fast lookup for base extras per cell_idx (sparse).
        let mut base_extras_map: HashMap<u32, Vec<u32>> = HashMap::new();
        for &(ci, pi) in &base.extras {
            if let Some((rid, _)) = base.palette.get(usize::from(pi)) {
                base_extras_map.entry(ci).or_default().push(*rid);
            }
        }
        let mut new_extras_map: HashMap<u32, Vec<u32>> = HashMap::new();
        for &(ci, pi) in &self.extras {
            if let Some((rid, _)) = self.palette.get(usize::from(pi)) {
                new_extras_map.entry(ci).or_default().push(*rid);
            }
        }

        // Track runtime IDs already present in `base.palette` so we only send NEW palette entries.
        let base_rids: std::collections::HashSet<u32> =
            base.palette.iter().map(|(rid, _)| *rid).collect();
        let mut new_palette_entries: Vec<(u32, &[u8])> = Vec::new();
        for (rid, json_bytes) in &self.palette {
            if !base_rids.contains(rid) {
                new_palette_entries.push((*rid, json_bytes.as_slice()));
            }
        }

        // Local compact palette table for runtime IDs referenced by changed cells.
        let mut delta_rids: Vec<u32> = Vec::new();
        let mut delta_rid_to_idx: HashMap<u32, u16> = HashMap::new();
        let mut intern_rid = |rid: u32| -> u16 {
            if let Some(&idx) = delta_rid_to_idx.get(&rid) {
                return idx;
            }
            let idx = delta_rids.len() as u16;
            delta_rids.push(rid);
            delta_rid_to_idx.insert(rid, idx);
            idx
        };

        let shift_x = self.origin[0] - base.origin[0];
        let shift_y = self.origin[1] - base.origin[1];
        let shift_z = self.origin[2] - base.origin[2];

        // Each changed cell: (cell_idx, delta_palette_idx_or_sentinel, ascii_symbol)
        let mut changed_cells: Vec<(u32, u16, u8)> = Vec::new();
        let mut changed_extras: Vec<(u32, u32)> = Vec::new();

        let mut cell_idx = 0usize;
        for y in 0..size_y {
            let by = y as i32 + shift_y;
            let y_in_base = by >= 0 && (by as usize) < base_sy;
            for z in 0..size_z {
                let bz = z as i32 + shift_z;
                let yz_in_base = y_in_base && bz >= 0 && (bz as usize) < base_sz;
                let base_row_offset = if yz_in_base {
                    ((by as usize) * base_sz + (bz as usize)) * base_sx
                } else {
                    0
                };
                for x in 0..size_x {
                    let bx = x as i32 + shift_x;
                    let new_p = self.primary[cell_idx];
                    let new_sym = self.layers[cell_idx];
                    let new_ext = new_extras_map.get(&(cell_idx as u32));

                    let same = if yz_in_base && bx >= 0 && (bx as usize) < base_sx {
                        let base_idx = base_row_offset + (bx as usize);
                        let base_p = base.primary[base_idx];
                        let base_sym = base.layers[base_idx];
                        let primary_same = if new_p >= PALETTE_EMPTY || base_p >= PALETTE_EMPTY {
                            new_p == base_p
                        } else {
                            self.primary_runtime_id(cell_idx) == base.primary_runtime_id(base_idx)
                        };
                        primary_same
                            && new_sym == base_sym
                            && new_ext == base_extras_map.get(&(base_idx as u32))
                    } else {
                        false
                    };

                    if !same {
                        if changed_cells.len() >= max_changed {
                            return None;
                        }
                        let encoded_p = if new_p >= PALETTE_EMPTY {
                            new_p
                        } else if let Some((rid, _)) = self.palette.get(usize::from(new_p)) {
                            intern_rid(*rid)
                        } else {
                            PALETTE_EMPTY
                        };
                        changed_cells.push((cell_idx as u32, encoded_p, new_sym));
                        if let Some(ext_rids) = new_ext {
                            for &rid in ext_rids {
                                changed_extras.push((cell_idx as u32, rid));
                            }
                        }
                    }
                    cell_idx += 1;
                }
            }
        }

        let biomes_changed = self.origin != base.origin
            || self.size != base.size
            || self.biome_palette != base.biome_palette
            || self.biomes != base.biomes;

        let mut raw = Vec::with_capacity(
            128 + changed_cells.len() * 7
                + changed_extras.len() * 8
                + new_palette_entries.len() * 128,
        );
        raw.extend_from_slice(&base.rev.to_le_bytes());
        raw.extend_from_slice(&self.rev.to_le_bytes());
        raw.extend_from_slice(&self.anchor_y.to_le_bytes());
        raw.extend_from_slice(&self.bottom.to_le_bytes());
        raw.extend_from_slice(&self.player[0].to_le_bytes());
        raw.extend_from_slice(&self.player[1].to_le_bytes());
        raw.extend_from_slice(&self.player[2].to_le_bytes());
        raw.extend_from_slice(&self.registry_size.to_le_bytes());

        // New palette entries not present in `base`
        raw.extend_from_slice(&(new_palette_entries.len() as u16).to_le_bytes());
        for (rid, json_bytes) in &new_palette_entries {
            raw.extend_from_slice(&rid.to_le_bytes());
            let len = json_bytes.len().min(u16::MAX as usize) as u16;
            raw.extend_from_slice(&len.to_le_bytes());
            raw.extend_from_slice(&json_bytes[..usize::from(len)]);
        }

        // Compact delta runtime ID table for changed cells
        raw.extend_from_slice(&(delta_rids.len() as u16).to_le_bytes());
        for rid in &delta_rids {
            raw.extend_from_slice(&rid.to_le_bytes());
        }

        // Changed cells: (cell_idx: u32, encoded_p: u16, symbol: u8)
        raw.extend_from_slice(&(changed_cells.len() as u32).to_le_bytes());
        for (ci, p_idx, sym) in &changed_cells {
            raw.extend_from_slice(&ci.to_le_bytes());
            raw.extend_from_slice(&p_idx.to_le_bytes());
            raw.push(*sym);
        }

        // Changed extras: (cell_idx: u32, rid: u32)
        raw.extend_from_slice(&(changed_extras.len() as u32).to_le_bytes());
        for (ci, rid) in &changed_extras {
            raw.extend_from_slice(&ci.to_le_bytes());
            raw.extend_from_slice(&rid.to_le_bytes());
        }

        // Biomes flag + optional biome map
        if biomes_changed && !self.biome_palette.is_empty() && self.biomes.len() == size_z * size_x
        {
            raw.push(1);
            let count = self.biome_palette.len().min(u16::MAX as usize) as u16;
            raw.extend_from_slice(&count.to_le_bytes());
            for name in self.biome_palette.iter().take(usize::from(count)) {
                let s = name.as_bytes();
                let len = s.len().min(u16::MAX as usize) as u16;
                raw.extend_from_slice(&len.to_le_bytes());
                raw.extend_from_slice(&s[..usize::from(len)]);
            }
            for &idx in &self.biomes {
                raw.extend_from_slice(&idx.to_le_bytes());
            }
        } else {
            raw.push(0);
        }

        let mut encoder = ZlibEncoder::new(Vec::with_capacity(raw.len() / 4), Compression::fast());
        encoder.write_all(&raw).ok()?;
        let compressed = encoder.finish().ok()?;

        let mut out = Vec::with_capacity(20 + compressed.len());
        out.push(OP_TERRAIN_DELTA_ZLIB);
        out.push(1); // zlib
        out.extend_from_slice(&self.origin[0].to_le_bytes());
        out.extend_from_slice(&self.origin[1].to_le_bytes());
        out.extend_from_slice(&self.origin[2].to_le_bytes());
        out.extend_from_slice(&self.size[0].to_le_bytes());
        out.extend_from_slice(&self.size[1].to_le_bytes());
        out.extend_from_slice(&self.size[2].to_le_bytes());
        out.extend_from_slice(&compressed);
        Some(out)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_snapshot(rev: u64, origin: [i32; 3], primary_fill: u16) -> TerrainSnapshot {
        let size = [8u16, 4u16, 8u16];
        let total = 8 * 4 * 8;
        TerrainSnapshot {
            rev,
            anchor_y: 64,
            bottom: 48,
            origin,
            size,
            player: [4.0, 16.0, 4.0],
            registry_size: 1000,
            palette: vec![
                (100, br#"{"name":"minecraft:air"}"#.to_vec()),
                (200, br#"{"name":"minecraft:stone"}"#.to_vec()),
            ],
            primary: vec![primary_fill; total],
            extras: Vec::new(),
            layers: vec![if primary_fill == 1 { b'#' } else { b'.' }; total],
            biome_palette: vec!["plains".to_owned()],
            biomes: vec![0; 64],
        }
    }

    #[test]
    fn full_and_delta_binary_encode_compactly() {
        let base = sample_snapshot(1, [0, 48, 0], 0);
        let full = base.encode_binary_full().expect("full encode");
        assert_eq!(full[0], OP_TERRAIN_ZLIB);
        assert_eq!(full[1], 2);

        let mut next = sample_snapshot(2, [0, 48, 0], 0);
        next.primary[10] = 1;
        next.layers[10] = b'#';
        let delta = next.encode_binary_delta(&base).expect("delta encode");
        assert_eq!(delta[0], OP_TERRAIN_DELTA_ZLIB);
        assert_eq!(delta[1], 1);
        assert!(delta.len() < full.len());
    }

    #[test]
    fn delta_falls_back_to_none_when_over_half_changed() {
        let base = sample_snapshot(1, [0, 48, 0], 0);
        let next = sample_snapshot(2, [0, 48, 0], 1);
        assert!(next.encode_binary_delta(&base).is_none());
    }
}
