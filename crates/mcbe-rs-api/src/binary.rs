//! Compact binary wire codec for high-frequency WebSocket events and zlib-compressed terrain.
//!
//! All multi-byte integers and floats use little-endian byte order so browsers
//! can read frames directly with `DataView` / `Float32Array` without JSON parsing.

use flate2::Compression;
use flate2::write::ZlibEncoder;
use mcbe_rs_types::command::Command;
use mcbe_rs_types::events::SessionEventDto;
use serde_json::Value;
use std::collections::HashMap;
use std::io::Write;

pub const OP_MOTION_UPDATED: u8 = 0x01;
pub const OP_ACTORS_UPDATED: u8 = 0x02;
pub const OP_BLOCK_UPDATED: u8 = 0x03;
pub const OP_TERRAIN_ZLIB: u8 = 0x04;
pub const OP_TERRAIN_DELTA_ZLIB: u8 = 0x05;
pub const OP_TIME_UPDATED: u8 = 0x06;
pub const OP_SUBCHUNKS_RECEIVED: u8 = 0x07;
pub const OP_LOCAL_SWING: u8 = 0x08;
pub const OP_ENTITY_HURT: u8 = 0x09;
pub const OP_BLOCK_BREAK_PROGRESS: u8 = 0x0A;
pub const OP_C2S_DRIVE: u8 = 0x10;
pub const OP_C2S_DRIVE_FLIGHT: u8 = 0x11;
pub const OP_C2S_DRIVE_SWIM: u8 = 0x12;
pub const OP_C2S_DRIVE_CLIMB: u8 = 0x13;

/// Encode high-frequency `SessionEventDto` variants as compact binary frames.
/// Returns `None` for low-frequency control/chat events that remain JSON text.
pub fn encode_event_binary(event: &SessionEventDto) -> Option<Vec<u8>> {
    match event {
        SessionEventDto::MotionUpdated {
            feet,
            rotation,
            on_ground,
            sprinting,
            sneaking,
        } => {
            let mut buf = Vec::with_capacity(22);
            buf.push(OP_MOTION_UPDATED);
            let flags = u8::from(*on_ground)
                | (u8::from(*sprinting) << 1)
                | (u8::from(*sneaking) << 2);
            buf.push(flags);
            for v in feet {
                buf.extend_from_slice(&v.to_le_bytes());
            }
            buf.extend_from_slice(&rotation[0].to_le_bytes());
            buf.extend_from_slice(&rotation[1].to_le_bytes());
            Some(buf)
        }
        SessionEventDto::ActorsUpdated { actors } => {
            let count = actors.len().min(u16::MAX as usize);
            let mut buf = Vec::with_capacity(3 + count * 37);
            buf.push(OP_ACTORS_UPDATED);
            buf.extend_from_slice(&(count as u16).to_le_bytes());
            for actor in actors.iter().take(count) {
                let id = actor.runtime_id.parse::<u64>().unwrap_or(0);
                buf.extend_from_slice(&id.to_le_bytes());
                for v in &actor.feet {
                    buf.extend_from_slice(&v.to_le_bytes());
                }
                buf.extend_from_slice(&actor.yaw.to_le_bytes());
                buf.extend_from_slice(&actor.pitch.to_le_bytes());
                buf.extend_from_slice(&actor.head_yaw.to_le_bytes());
                let flags = u8::from(actor.sneaking)
                    | (u8::from(actor.swimming) << 1)
                    | (u8::from(actor.gliding) << 2)
                    | (u8::from(actor.on_fire) << 3)
                    | (u8::from(actor.health.is_some()) << 4);
                buf.push(flags);
                let health = actor.health.unwrap_or(f32::NAN);
                buf.extend_from_slice(&health.to_le_bytes());
            }
            Some(buf)
        }
        SessionEventDto::BlockUpdated {
            x,
            y,
            z,
            runtime_id,
            layer,
        } => {
            let mut buf = Vec::with_capacity(21);
            buf.push(OP_BLOCK_UPDATED);
            buf.extend_from_slice(&x.to_le_bytes());
            buf.extend_from_slice(&y.to_le_bytes());
            buf.extend_from_slice(&z.to_le_bytes());
            buf.extend_from_slice(&runtime_id.to_le_bytes());
            buf.extend_from_slice(&layer.to_le_bytes());
            Some(buf)
        }
        SessionEventDto::TimeUpdated { time } => {
            let mut buf = Vec::with_capacity(5);
            buf.push(OP_TIME_UPDATED);
            buf.extend_from_slice(&time.to_le_bytes());
            Some(buf)
        }
        SessionEventDto::SubChunksReceived { loaded_sub_chunks } => {
            let mut buf = Vec::with_capacity(5);
            buf.push(OP_SUBCHUNKS_RECEIVED);
            buf.extend_from_slice(&(*loaded_sub_chunks as u32).to_le_bytes());
            Some(buf)
        }
        SessionEventDto::LocalSwing => Some(vec![OP_LOCAL_SWING]),
        SessionEventDto::EntityHurt { runtime_id } => {
            let id = runtime_id.parse::<u64>().ok()?;
            let mut buf = Vec::with_capacity(9);
            buf.push(OP_ENTITY_HURT);
            buf.extend_from_slice(&id.to_le_bytes());
            Some(buf)
        }
        SessionEventDto::BlockBreakProgress {
            position,
            action,
            rate,
        } => {
            let action_code: u8 = match action.as_str() {
                "start" => 1,
                "stop" => 2,
                "update" => 3,
                _ => return None,
            };
            let mut buf = Vec::with_capacity(18);
            buf.push(OP_BLOCK_BREAK_PROGRESS);
            buf.extend_from_slice(&position[0].to_le_bytes());
            buf.extend_from_slice(&position[1].to_le_bytes());
            buf.extend_from_slice(&position[2].to_le_bytes());
            buf.push(action_code);
            buf.extend_from_slice(&rate.to_le_bytes());
            Some(buf)
        }
        _ => None,
    }
}

/// Decode a compact client-to-server binary frame into a `Command`.
pub fn decode_c2s_binary(bytes: &[u8]) -> Result<Command, &'static str> {
    let Some(&op) = bytes.first() else {
        return Err("empty binary frame");
    };
    match op {
        OP_C2S_DRIVE => {
            if bytes.len() != 18 {
                return Err("drive binary frame must be 18 bytes");
            }
            let flags = bytes[1];
            let read_f32 = |offset: usize| {
                f32::from_le_bytes(bytes[offset..offset + 4].try_into().expect("4 bytes"))
            };
            Ok(Command::Drive {
                x: read_f32(2),
                z: read_f32(6),
                pitch: read_f32(10),
                yaw: read_f32(14),
                sprint: (flags & 1) != 0,
                sneak: (flags & 2) != 0,
            })
        }
        OP_C2S_DRIVE_FLIGHT | OP_C2S_DRIVE_SWIM | OP_C2S_DRIVE_CLIMB => {
            if bytes.len() != 21 {
                return Err("vertical drive binary frame must be 21 bytes");
            }
            let read_f32 = |offset: usize| {
                f32::from_le_bytes(bytes[offset..offset + 4].try_into().expect("4 bytes"))
            };
            let (x, y, z, pitch, yaw) = (
                read_f32(1),
                read_f32(5),
                read_f32(9),
                read_f32(13),
                read_f32(17),
            );
            Ok(match op {
                OP_C2S_DRIVE_FLIGHT => Command::DriveFlight { x, y, z, pitch, yaw },
                OP_C2S_DRIVE_SWIM => Command::DriveSwim { x, y, z, pitch, yaw },
                _ => Command::DriveClimb { x, y, z, pitch, yaw },
            })
        }
        _ => Err("unsupported binary command opcode"),
    }
}

/// Compress a terrain payload into a compact zlib-compressed binary buffer (`OP_TERRAIN_ZLIB`).
///
/// Header (20 bytes, uncompressed):
/// - `u8`  opcode (`0x04`)
/// - `u8`  compression (`1` = zlib/deflate)
/// - `i32` origin_x, `i32` origin_y, `i32` origin_z
/// - `u16` size_x, `u16` size_y, `u16` size_z
///
/// Zlib payload:
/// - `i32` anchor_y, `i32` bottom
/// - `f32` player_x, `f32` player_y, `f32` player_z
/// - `u32` registry_size
/// - `u16` palette_count
///   - repeated: `u32` runtime_id, `u16` json_len, `[u8; json_len]` palette entry JSON
/// - `u16[size_y * size_z * size_x]` primary palette index (`0xFFFF` = unknown/missing, `0xFFFE` = empty)
/// - `u32` extra_count
///   - repeated: `u32` cell_index, `u16` palette_index (overlay/waterlogged layers)
/// - `u32` layers_json_len, `[u8; layers_json_len]` ASCII layers summary (for fallback rendering)
pub fn encode_terrain_binary(terrain: &Value) -> Option<Vec<u8>> {
    if terrain.is_null() {
        return None;
    }
    let origin = terrain.get("origin")?.as_array()?;
    if origin.len() != 3 {
        return None;
    }
    let ox = origin[0].as_i64()? as i32;
    let oy = origin[1].as_i64()? as i32;
    let oz = origin[2].as_i64()? as i32;

    let layers = terrain.get("layers")?.as_array()?;
    let size_y = layers.len();
    let size_z = layers.first()?.as_array()?.len();
    let size_x = layers.first()?.as_array()?.first()?.as_str()?.len();
    if size_x == 0 || size_y == 0 || size_z == 0 {
        return None;
    }

    let anchor_y = terrain.get("y").and_then(Value::as_i64).unwrap_or(0) as i32;
    let bottom = terrain.get("bottom").and_then(Value::as_i64).unwrap_or(i64::from(oy)) as i32;
    let registry_size = terrain.get("registry_size").and_then(Value::as_u64).unwrap_or(0) as u32;
    let player = terrain.get("player").and_then(Value::as_array);
    let px = player.and_then(|p| p.first()).and_then(Value::as_f64).unwrap_or(0.0) as f32;
    let py = player.and_then(|p| p.get(1)).and_then(Value::as_f64).unwrap_or(0.0) as f32;
    let pz = player.and_then(|p| p.get(2)).and_then(Value::as_f64).unwrap_or(0.0) as f32;

    // Build compact u16 palette index table for all runtime IDs appearing in palette or cells.
    let palette_obj = terrain.get("palette").and_then(Value::as_object);
    let mut id_to_idx: HashMap<u32, u16> = HashMap::new();
    let mut palette_entries: Vec<(u32, Vec<u8>)> = Vec::new();
    if let Some(map) = palette_obj {
        for (key, val) in map {
            if let Ok(rid) = key.parse::<u32>()
                && palette_entries.len() < 0xFFFD
            {
                let idx = palette_entries.len() as u16;
                id_to_idx.insert(rid, idx);
                let json_bytes = serde_json::to_vec(val).unwrap_or_else(|_| b"{}".to_vec());
                palette_entries.push((rid, json_bytes));
            }
        }
    }

    let total_cells = size_y * size_z * size_x;
    let mut primary = vec![0xFFFFu16; total_cells];
    let mut extras: Vec<(u32, u16)> = Vec::new();

    if let Some(cells) = terrain.get("cells").and_then(Value::as_array) {
        for (cell_idx, cell) in cells.iter().take(total_cells).enumerate() {
            let Some(arr) = cell.as_array() else {
                primary[cell_idx] = 0xFFFF;
                continue;
            };
            if arr.is_empty() {
                primary[cell_idx] = 0xFFFE;
                continue;
            }
            for (layer_idx, rid_val) in arr.iter().enumerate() {
                let Some(rid) = rid_val.as_u64().map(|v| v as u32) else {
                    continue;
                };
                let p_idx = match id_to_idx.get(&rid) {
                    Some(&idx) => idx,
                    None if palette_entries.len() < 0xFFFD => {
                        let idx = palette_entries.len() as u16;
                        id_to_idx.insert(rid, idx);
                        palette_entries.push((rid, b"{}".to_vec()));
                        idx
                    }
                    None => continue,
                };
                if layer_idx == 0 {
                    primary[cell_idx] = p_idx;
                } else {
                    extras.push((cell_idx as u32, p_idx));
                }
            }
        }
    }

    let layers_bytes = serde_json::to_vec(layers).unwrap_or_else(|_| b"[]".to_vec());

    let mut raw = Vec::with_capacity(64 + total_cells * 2 + extras.len() * 6 + layers_bytes.len());
    raw.extend_from_slice(&anchor_y.to_le_bytes());
    raw.extend_from_slice(&bottom.to_le_bytes());
    raw.extend_from_slice(&px.to_le_bytes());
    raw.extend_from_slice(&py.to_le_bytes());
    raw.extend_from_slice(&pz.to_le_bytes());
    raw.extend_from_slice(&registry_size.to_le_bytes());
    raw.extend_from_slice(&(palette_entries.len() as u16).to_le_bytes());
    for (rid, json_bytes) in &palette_entries {
        raw.extend_from_slice(&rid.to_le_bytes());
        let len = json_bytes.len().min(u16::MAX as usize) as u16;
        raw.extend_from_slice(&len.to_le_bytes());
        raw.extend_from_slice(&json_bytes[..usize::from(len)]);
    }
    for &idx in &primary {
        raw.extend_from_slice(&idx.to_le_bytes());
    }
    raw.extend_from_slice(&(extras.len() as u32).to_le_bytes());
    for (cell_idx, p_idx) in extras {
        raw.extend_from_slice(&cell_idx.to_le_bytes());
        raw.extend_from_slice(&p_idx.to_le_bytes());
    }
    raw.extend_from_slice(&(layers_bytes.len() as u32).to_le_bytes());
    raw.extend_from_slice(&layers_bytes);

    // Optional trailing 2D biome column map (backward compatible with older decoders):
    // u16 biome_palette_count, repeated (u16 name_len, [u8; name_len]), u16[size_z * size_x]
    if let (Some(b_pal), Some(b_grid)) = (
        terrain.get("biome_palette").and_then(Value::as_array),
        terrain.get("biomes").and_then(Value::as_array),
    ) && !b_pal.is_empty()
        && b_grid.len() == size_z * size_x
    {
        let count = b_pal.len().min(u16::MAX as usize) as u16;
        raw.extend_from_slice(&count.to_le_bytes());
        for entry in b_pal.iter().take(usize::from(count)) {
            let s = entry.as_str().unwrap_or("").as_bytes();
            let len = s.len().min(u16::MAX as usize) as u16;
            raw.extend_from_slice(&len.to_le_bytes());
            raw.extend_from_slice(&s[..usize::from(len)]);
        }
        for val in b_grid {
            let idx = val.as_u64().map(|v| v as u16).unwrap_or(0xFFFF);
            raw.extend_from_slice(&idx.to_le_bytes());
        }
    }

    let mut encoder = ZlibEncoder::new(Vec::with_capacity(20 + raw.len() / 8), Compression::fast());
    encoder.write_all(&raw).ok()?;
    let compressed = encoder.finish().ok()?;

    let mut out = Vec::with_capacity(20 + compressed.len());
    out.push(OP_TERRAIN_ZLIB);
    out.push(1); // zlib
    out.extend_from_slice(&ox.to_le_bytes());
    out.extend_from_slice(&oy.to_le_bytes());
    out.extend_from_slice(&oz.to_le_bytes());
    out.extend_from_slice(&(size_x as u16).to_le_bytes());
    out.extend_from_slice(&(size_y as u16).to_le_bytes());
    out.extend_from_slice(&(size_z as u16).to_le_bytes());
    out.extend_from_slice(&compressed);
    Some(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use mcbe_rs_types::events::ActorPoseDto;
    use serde_json::json;

    #[test]
    fn motion_and_actors_and_block_encode_compact_binary() {
        let motion = SessionEventDto::MotionUpdated {
            feet: [1.5, 64.0, -2.25],
            rotation: [12.5, 180.0],
            on_ground: true,
            sprinting: true,
            sneaking: false,
        };
        let bytes = encode_event_binary(&motion).unwrap();
        assert_eq!(bytes.len(), 22);
        assert_eq!(bytes[0], OP_MOTION_UPDATED);
        assert_eq!(bytes[1], 0b011);

        let actors = SessionEventDto::ActorsUpdated {
            actors: vec![ActorPoseDto {
                runtime_id: "42".into(),
                feet: [10.0, 65.0, -5.0],
                velocity: [0.0, 0.0, 0.0],
                yaw: 90.0,
                pitch: -15.0,
                head_yaw: 95.0,
                sneaking: false,
                swimming: false,
                gliding: false,
                on_fire: true,
                health: Some(18.0),
            }],
        };
        let ab = encode_event_binary(&actors).unwrap();
        assert_eq!(ab.len(), 3 + 37);
        assert_eq!(ab[0], OP_ACTORS_UPDATED);
        assert_eq!(u16::from_le_bytes([ab[1], ab[2]]), 1);

        let block = SessionEventDto::BlockUpdated {
            x: -10,
            y: 64,
            z: 20,
            runtime_id: 999,
            layer: 1,
        };
        let bb = encode_event_binary(&block).unwrap();
        assert_eq!(bb.len(), 21);
        assert_eq!(bb[0], OP_BLOCK_UPDATED);
    }

    #[test]
    fn c2s_drive_binary_decodes_to_drive_command() {
        let mut frame = Vec::with_capacity(18);
        frame.push(OP_C2S_DRIVE);
        frame.push(0b01); // sprint = true, sneak = false
        frame.extend_from_slice(&0.5f32.to_le_bytes());
        frame.extend_from_slice(&(-1.0f32).to_le_bytes());
        frame.extend_from_slice(&10.0f32.to_le_bytes());
        frame.extend_from_slice(&270.0f32.to_le_bytes());
        let cmd = decode_c2s_binary(&frame).unwrap();
        assert!(matches!(
            cmd,
            Command::Drive {
                x,
                z,
                pitch,
                yaw,
                sprint: true,
                sneak: false,
            } if (x - 0.5).abs() < 1e-6 && (z + 1.0).abs() < 1e-6 && (pitch - 10.0).abs() < 1e-6 && (yaw - 270.0).abs() < 1e-6
        ));
    }

    #[test]
    fn terrain_binary_compresses_and_writes_valid_header() {
        let terrain = json!({
            "y": 64,
            "bottom": 48,
            "origin": [-16, 48, -16],
            "player": [16.5, 16.0, 16.5],
            "registry_size": 1000,
            "layers": [["##", ".."], ["..", ".."]],
            "palette": {
                "100": {"name": "minecraft:stone", "is_solid": true},
                "200": {"name": "minecraft:water", "is_solid": false}
            },
            "cells": [[100], [100, 200], [], null, [], [], [], []]
        });
        let encoded = encode_terrain_binary(&terrain).expect("encoded terrain");
        assert_eq!(encoded[0], OP_TERRAIN_ZLIB);
        assert_eq!(encoded[1], 1);
        assert_eq!(i32::from_le_bytes(encoded[2..6].try_into().unwrap()), -16);
        assert_eq!(i32::from_le_bytes(encoded[6..10].try_into().unwrap()), 48);
        assert_eq!(i32::from_le_bytes(encoded[10..14].try_into().unwrap()), -16);
        assert_eq!(u16::from_le_bytes(encoded[14..16].try_into().unwrap()), 2);
        assert_eq!(u16::from_le_bytes(encoded[16..18].try_into().unwrap()), 2);
        assert_eq!(u16::from_le_bytes(encoded[18..20].try_into().unwrap()), 2);
    }
}
