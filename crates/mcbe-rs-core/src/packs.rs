//! Behavior Pack, Resource Pack, and server custom-block loader powered by
//! `bedrock::addon` and `bedrock::addon_std`.
//!
//! Extracts official Bedrock Edition 1.26.60 collision boxes, selection boxes,
//! voxel shapes, resource-pack geometry visual bounds, mining times, friction,
//! and entity hitboxes, then registers them in [`crate::registry`].

use std::collections::HashMap;
use std::path::Path;

use anyhow::{Context, Result};
use bedrock::addon::families::block_server::component::{
    CollisionBox as BlockCollisionBox, DestructibleByMining, Friction, Geometry as BlockGeometry,
    LightDampening, LightEmission, SelectionBox, Transformation,
};
use bedrock::addon::families::block_server::{Block, StateValues};
use bedrock::addon::families::entity_server::component::{
    CollisionBox as EntityCollisionBox, EntityComponent,
};
use bedrock::addon::families::geometry::Geometry as ResourceGeometry;
use bedrock::addon::document::ComponentRef;
use bedrock::addon::load::{LoadOptions, StackOptions};
use bedrock::addon::molang::Molang;
use bedrock::addon::pack::{Behavior, Pack, PackOrigin, PackStack, Resource, StackSet};
use bedrock::addon::shared::StateValue;
use bedrock::addon::visual::HasVisuals;
use bedrock::addon_std::{DirSource, Driver, Options, Strategy, read_world_packs};
use bedrock::protocol::v2168::packets::BlockProperty;

use crate::registry::{
    BlockStateProperty, DefinitionSource, GeometryBounds, LoadedPackSummary, PackOverlay,
    ResolvedBlockState, ResolvedEntityHitbox, hash_block_state,
};

const MAX_STATES_PER_CUSTOM_BLOCK: usize = 4096;

/// Load one or more Behavior Packs and/or Resource Packs (directories or `.mcpack`/`.zip`/`.mcaddon`
/// archives) using `bedrock::addon_std::Driver` and extract all official block/entity/geometry shapes.
pub fn load_packs_from_paths<P: AsRef<Path>>(paths: &[P]) -> Result<PackOverlay> {
    let mut driver = Driver::new(Options::default().with_strategy(Strategy::Sequential))
        .map_err(|e| anyhow::anyhow!("failed to initialize bedrock addon driver: {e}"))?;

    let mut behavior_packs: Vec<Pack> = Vec::new();
    let mut resource_packs: Vec<Pack> = Vec::new();
    let mut loaded_packs: Vec<LoadedPackSummary> = Vec::new();

    for path in paths {
        let p = path.as_ref();
        let pack = if p.is_dir() {
            driver
                .pack_dir(p)
                .map_err(|e| anyhow::anyhow!("failed to load pack dir {}: {e}", p.display()))?
        } else {
            driver
                .pack_archive(p)
                .map_err(|e| anyhow::anyhow!("failed to load pack archive {}: {e}", p.display()))?
        };
        let pack_type_name = format!("{:?}", pack.pack_type());
        let id = pack.id();
        let kind = match pack_type_name.as_str() {
            "Behavior" | "Data" => "behavior",
            "Resources" | "Resource" => "resource",
            _ => "other",
        };
        loaded_packs.push(LoadedPackSummary {
            name: pack.manifest().header.name.clone(),
            uuid: id.uuid.to_string(),
            version: format!("{}.{}.{}", id.version.major, id.version.minor, id.version.patch),
            kind: kind.to_owned(),
            path: p.display().to_string(),
        });
        match kind {
            "behavior" => behavior_packs.push(pack),
            "resource" => resource_packs.push(pack),
            _ => {}
        }
    }

    let load_opts = LoadOptions {
        upcoming_creator_features: true,
        ..LoadOptions::default()
    };
    let bp_stack = PackStack::<Behavior>::of(behavior_packs, load_opts.clone())
        .map_err(|e| anyhow::anyhow!("invalid behavior pack stack: {e}"))?;
    let rp_stack = PackStack::<Resource>::of(resource_packs, load_opts)
        .map_err(|e| anyhow::anyhow!("invalid resource pack stack: {e}"))?;
    let stacks = driver
        .load_stacks(
            StackSet {
                behavior: bp_stack,
                resource: rp_stack,
            },
            StackOptions::default(),
        )
        .map_err(|e| anyhow::anyhow!("failed to load pack stacks: {e}"))?;

    Ok(extract_overlay_from_stacks(&stacks, loaded_packs))
}

/// Load a Bedrock world directory's configured `behavior_packs/` and `resource_packs/`
/// (honoring `world_behavior_packs.json` and `world_resource_packs.json`, or falling back
/// to all packs present in `behavior_packs/` and `resource_packs/`).
pub fn load_world_pack_overlay(world_dir: &Path) -> Result<PackOverlay> {
    let bp_dir = world_dir.join("behavior_packs");
    let rp_dir = world_dir.join("resource_packs");
    let has_bp_dir = bp_dir.is_dir();
    let has_rp_dir = rp_dir.is_dir();
    if !has_bp_dir && !has_rp_dir {
        return Ok(PackOverlay::default());
    }

    let has_world_json = world_dir.join("world_behavior_packs.json").is_file()
        || world_dir.join("world_resource_packs.json").is_file();

    if has_world_json {
        let mut driver = Driver::new(Options::default().with_strategy(Strategy::Sequential))
            .map_err(|e| anyhow::anyhow!("failed to initialize bedrock addon driver: {e}"))?;
        let mut sources = Vec::new();
        if has_bp_dir {
            sources.push(DirSource::packs(&bp_dir, PackOrigin::World));
        }
        if has_rp_dir {
            sources.push(DirSource::packs(&rp_dir, PackOrigin::World));
        }
        let repo = driver
            .repository(sources)
            .map_err(|e| anyhow::anyhow!("failed to scan world pack directories: {e}"))?;
        let world_packs = read_world_packs(world_dir)
            .map_err(|e| anyhow::anyhow!("failed to read world_*_packs.json: {e}"))?;
        let load_opts = LoadOptions {
            upcoming_creator_features: true,
            ..LoadOptions::default()
        };
        let stacks = driver
            .load_stacks(
                repo.stacks(&world_packs, load_opts),
                StackOptions::default(),
            )
            .map_err(|e| anyhow::anyhow!("failed to load world pack stacks: {e}"))?;

        let mut loaded_packs = Vec::new();
        for pack in stacks.behavior.packs() {
            let id = pack.id();
            loaded_packs.push(LoadedPackSummary {
                name: pack.name().to_owned(),
                uuid: id.uuid.to_string(),
                version: format!("{}.{}.{}", id.version.major, id.version.minor, id.version.patch),
                kind: "behavior".to_owned(),
                path: bp_dir.display().to_string(),
            });
        }
        for pack in stacks.resource.packs() {
            let id = pack.id();
            loaded_packs.push(LoadedPackSummary {
                name: pack.name().to_owned(),
                uuid: id.uuid.to_string(),
                version: format!("{}.{}.{}", id.version.major, id.version.minor, id.version.patch),
                kind: "resource".to_owned(),
                path: rp_dir.display().to_string(),
            });
        }
        return Ok(extract_overlay_from_stacks(&stacks, loaded_packs));
    }

    // No world_*_packs.json: load every pack directory directly inside behavior_packs/ & resource_packs/.
    let mut paths = Vec::new();
    for dir in [&bp_dir, &rp_dir] {
        if let Ok(entries) = std::fs::read_dir(dir) {
            for entry in entries.flatten() {
                let p = entry.path();
                if p.is_dir() && p.join("manifest.json").is_file() {
                    paths.push(p);
                }
            }
        }
    }
    paths.sort();
    if paths.is_empty() {
        return Ok(PackOverlay::default());
    }
    load_packs_from_paths(&paths)
}

/// Extract all voxel shapes, resource-pack geometries, custom block states, and entity hitboxes
/// from a loaded `bedrock::addon::pack::StackSet`.
pub fn extract_overlay_from_stacks(
    stacks: &StackSet,
    loaded_packs: Vec<LoadedPackSummary>,
) -> PackOverlay {
    let mut overlay = PackOverlay {
        loaded_packs,
        ..PackOverlay::default()
    };

    // 1. Voxel shapes (Behavior Pack `shapes/**/*.json`)
    for (id, shape) in stacks.behavior.voxel_shapes() {
        let boxes: Vec<[f32; 6]> = shape
            .shape
            .boxes
            .iter()
            .map(|b| {
                [
                    b.min[0] / 16.0,
                    b.min[1] / 16.0,
                    b.min[2] / 16.0,
                    b.max[0] / 16.0,
                    b.max[1] / 16.0,
                    b.max[2] / 16.0,
                ]
            })
            .collect();
        overlay.voxel_shapes.insert(id.as_str().to_owned(), boxes);
    }

    // 2. Resource Pack geometries (`models/**/*.geo.json`)
    for (id, geo) in stacks.resource.geometries() {
        if let Some(bounds) = compute_geometry_bounds(id.as_str(), geo) {
            overlay.geometries.insert(id.as_str().to_owned(), bounds);
        }
    }

    // 3. Behavior Pack custom blocks (`blocks/**/*.json`)
    for (id, block) in stacks.behavior.blocks_server() {
        let states = extract_block_states(id.as_str(), block, &overlay.geometries);
        let hashes: Vec<u32> = states.iter().map(|s| s.runtime_id).collect();
        for st in states {
            overlay.block_states.insert(st.runtime_id, st);
        }
        overlay.blocks_by_name.insert(id.as_str().to_owned(), hashes);
    }

    // 4. Resource Pack client entities -> geometry lookup map
    let mut entity_geo_map: HashMap<String, String> = HashMap::new();
    for (id, client_entity) in stacks.resource.entities_client() {
        let visuals = client_entity.visuals();
        if let Some(geo_map) = visuals.geometry {
            if let Some(default_geo) = geo_map.get("default").or_else(|| geo_map.values().next()) {
                entity_geo_map.insert(id.as_str().to_owned(), default_geo.as_str().to_owned());
            }
        }
    }

    // 5. Behavior Pack entities (`entities/**/*.json`)
    for (id, entity) in stacks.behavior.entities_server() {
        let cb = entity.components.get::<EntityCollisionBox>();
        let scale = extract_entity_scale(&entity.components).unwrap_or(1.0);
        let geometry_id = entity_geo_map.get(id.as_str()).cloned();
        let visual_bounds = geometry_id
            .as_deref()
            .and_then(|gid| overlay.geometries.get(gid))
            .map(|g| g.entity_space_box);

        if let Some(cb) = cb {
            let eff_scale = if scale.is_finite() && scale > 0.0 {
                scale
            } else {
                1.0
            };
            let eff_w = cb.width * eff_scale;
            let eff_h = cb.height * eff_scale;
            overlay.entities.insert(
                id.as_str().to_owned(),
                ResolvedEntityHitbox {
                    kind: id.as_str().to_owned(),
                    width: cb.width,
                    height: cb.height,
                    scale: eff_scale,
                    half_width: eff_w * 0.5,
                    effective_width: eff_w,
                    effective_height: eff_h,
                    visual_bounds,
                    geometry_id,
                    source: DefinitionSource::BehaviorPack,
                },
            );
        } else if let Some(vb) = visual_bounds {
            // Entity only has a resource-pack visual override; merge with vanilla hitbox if known.
            if let Some(vanilla) = crate::registry::vanilla_entity_hitbox(id.as_str()) {
                let (hw, eh) = vanilla.effective_dimensions();
                overlay.entities.insert(
                    id.as_str().to_owned(),
                    ResolvedEntityHitbox {
                        kind: id.as_str().to_owned(),
                        width: vanilla.width,
                        height: vanilla.height,
                        scale: vanilla.scale,
                        half_width: hw,
                        effective_width: hw * 2.0,
                        effective_height: eh,
                        visual_bounds: Some(vb),
                        geometry_id,
                        source: DefinitionSource::ResourcePack,
                    },
                );
            }
        }
    }

    // Also attach Resource Pack visual bounds to vanilla entities that only have a client_entity in RP.
    for (entity_id, geo_id) in &entity_geo_map {
        if overlay.entities.contains_key(entity_id) {
            continue;
        }
        let Some(bounds) = overlay.geometries.get(geo_id) else {
            continue;
        };
        if let Some(vanilla) = crate::registry::vanilla_entity_hitbox(entity_id) {
            let (hw, eh) = vanilla.effective_dimensions();
            overlay.entities.insert(
                entity_id.clone(),
                ResolvedEntityHitbox {
                    kind: entity_id.clone(),
                    width: vanilla.width,
                    height: vanilla.height,
                    scale: vanilla.scale,
                    half_width: hw,
                    effective_width: hw * 2.0,
                    effective_height: eh,
                    visual_bounds: Some(bounds.entity_space_box),
                    geometry_id: Some(geo_id.clone()),
                    source: DefinitionSource::ResourcePack,
                },
            );
        }
    }

    for finding in stacks.behavior.report().iter() {
        overlay.diagnostics.push(format!("[BP] {finding}"));
    }
    for finding in stacks.resource.report().iter() {
        overlay.diagnostics.push(format!("[RP] {finding}"));
    }

    overlay
}

fn extract_entity_scale(
    components: &bedrock::addon::document::ComponentMap<EntityComponent>,
) -> Option<f32> {
    for entry in components.iter() {
        if let ComponentRef::Dynamic {
            name: "minecraft:scale",
            json: val,
        }
        | ComponentRef::Unknown {
            name: "minecraft:scale",
            json: val,
        } = entry
        {
            if let Some(obj) = val.as_object() {
                if let Some(f) = obj.get("value").and_then(|n| n.as_number()).map(|n| n.as_f64()) {
                    let f = f as f32;
                    if f.is_finite() && f > 0.0 {
                        return Some(f);
                    }
                }
            }
        }
    }
    None
}

/// Compute exact visual bounding box from a Resource Pack `Geometry` (in block units, 16 px = 1 block).
pub fn compute_geometry_bounds(id: &str, geo: &ResourceGeometry) -> Option<GeometryBounds> {
    let mut min_x = f32::INFINITY;
    let mut min_y = f32::INFINITY;
    let mut min_z = f32::INFINITY;
    let mut max_x = f32::NEG_INFINITY;
    let mut max_y = f32::NEG_INFINITY;
    let mut max_z = f32::NEG_INFINITY;
    let mut cube_count = 0usize;

    if let Some(bones) = &geo.bones {
        for bone in bones {
            let bone_inflate = bone.inflate.unwrap_or(0.0);
            if let Some(cubes) = &bone.cubes {
                for cube in cubes {
                    let Some(origin) = cube.origin else { continue };
                    let Some(size) = cube.size else { continue };
                    let inflate = cube.inflate.unwrap_or(bone_inflate);
                    let x0 = origin[0] - inflate;
                    let y0 = origin[1] - inflate;
                    let z0 = origin[2] - inflate;
                    let x1 = origin[0] + size[0] + inflate;
                    let y1 = origin[1] + size[1] + inflate;
                    let z1 = origin[2] + size[2] + inflate;

                    let corners = cube_corners([x0, y0, z0], [x1, y1, z1], cube.rotation, cube.pivot);
                    for c in corners {
                        min_x = min_x.min(c[0]);
                        min_y = min_y.min(c[1]);
                        min_z = min_z.min(c[2]);
                        max_x = max_x.max(c[0]);
                        max_y = max_y.max(c[1]);
                        max_z = max_z.max(c[2]);
                    }
                    cube_count += 1;
                }
            }
        }
    }

    let vis_w = geo.description.visible_bounds_width.unwrap_or(1.0);
    let vis_h = geo.description.visible_bounds_height.unwrap_or(1.0);
    let vis_off = geo.description.visible_bounds_offset.unwrap_or([0.0; 3]);

    let entity_space_box = if cube_count > 0 && min_x.is_finite() {
        [
            round6(min_x / 16.0),
            round6(min_y / 16.0),
            round6(min_z / 16.0),
            round6(max_x / 16.0),
            round6(max_y / 16.0),
            round6(max_z / 16.0),
        ]
    } else {
        let hw = vis_w * 0.5;
        [
            round6(vis_off[0] - hw),
            round6(vis_off[1]),
            round6(vis_off[2] - hw),
            round6(vis_off[0] + hw),
            round6(vis_off[1] + vis_h),
            round6(vis_off[2] + hw),
        ]
    };

    // Bedrock block models are authored around bottom-center [-8..8, 0..16, -8..8] with X mirrored.
    let block_space_box = [
        round6(0.5 - entity_space_box[3]),
        entity_space_box[1],
        round6(entity_space_box[2] + 0.5),
        round6(0.5 - entity_space_box[0]),
        entity_space_box[4],
        round6(entity_space_box[5] + 0.5),
    ];

    Some(GeometryBounds {
        identifier: id.to_owned(),
        block_space_box,
        entity_space_box,
        visible_bounds_width: vis_w,
        visible_bounds_height: vis_h,
        visible_bounds_offset: vis_off,
        cube_count,
    })
}

fn cube_corners(
    lo: [f32; 3],
    hi: [f32; 3],
    rotation: Option<[f32; 3]>,
    pivot: Option<[f32; 3]>,
) -> [[f32; 3]; 8] {
    let mut pts = [
        [lo[0], lo[1], lo[2]],
        [hi[0], lo[1], lo[2]],
        [lo[0], hi[1], lo[2]],
        [hi[0], hi[1], lo[2]],
        [lo[0], lo[1], hi[2]],
        [hi[0], lo[1], hi[2]],
        [lo[0], hi[1], hi[2]],
        [hi[0], hi[1], hi[2]],
    ];
    let Some(rot) = rotation else { return pts };
    if rot[0].abs() < 1e-6 && rot[1].abs() < 1e-6 && rot[2].abs() < 1e-6 {
        return pts;
    }
    let piv = pivot.unwrap_or([
        (lo[0] + hi[0]) * 0.5,
        (lo[1] + hi[1]) * 0.5,
        (lo[2] + hi[2]) * 0.5,
    ]);
    let (sx, cx) = rot[0].to_radians().sin_cos();
    let (sy, cy) = rot[1].to_radians().sin_cos();
    let (sz, cz) = rot[2].to_radians().sin_cos();
    for p in &mut pts {
        let mut x = p[0] - piv[0];
        let mut y = p[1] - piv[1];
        let mut z = p[2] - piv[2];
        // Bedrock applies rotation X, then Y, then Z
        let (y1, z1) = (y * cx - z * sx, y * sx + z * cx);
        y = y1;
        z = z1;
        let (x2, z2) = (x * cy + z * sy, -x * sy + z * cy);
        x = x2;
        z = z2;
        let (x3, y3) = (x * cz - y * sz, x * sz + y * cz);
        p[0] = x3 + piv[0];
        p[1] = y3 + piv[1];
        p[2] = z + piv[2];
    }
    pts
}

fn extract_block_states(
    id: &str,
    block: &Block,
    geometries: &HashMap<String, GeometryBounds>,
) -> Vec<ResolvedBlockState> {
    let states_map = block.states_with_traits();
    let mut axes: Vec<(String, Vec<BlockStateProperty>)> = Vec::new();
    let mut total = 1usize;
    for (name, values) in &states_map {
        let props: Vec<BlockStateProperty> = StateValues::values(values)
            .into_iter()
            .map(state_value_to_prop)
            .collect();
        if !props.is_empty() {
            total = total.saturating_mul(props.len());
            axes.push((name.clone(), props));
        }
    }

    let combinations: Vec<Vec<(String, BlockStateProperty)>> =
        if axes.is_empty() || total > MAX_STATES_PER_CUSTOM_BLOCK {
            // Default state (first value of each axis) when state space is huge.
            vec![
                axes.iter()
                    .map(|(k, vs)| (k.clone(), vs[0].clone()))
                    .collect(),
            ]
        } else {
            let mut acc = vec![Vec::new()];
            for (k, vs) in &axes {
                let mut next = Vec::with_capacity(acc.len() * vs.len());
                for prefix in &acc {
                    for v in vs {
                        let mut item = prefix.clone();
                        item.push((k.clone(), v.clone()));
                        next.push(item);
                    }
                }
                acc = next;
            }
            acc
        };

    combinations
        .into_iter()
        .map(|props| resolve_single_block_state(id, block, &props, geometries))
        .collect()
}

fn resolve_single_block_state(
    id: &str,
    block: &Block,
    props: &[(String, BlockStateProperty)],
    geometries: &HashMap<String, GeometryBounds>,
) -> ResolvedBlockState {
    let mut collision_comp: Option<&BlockCollisionBox> = block.components.get::<BlockCollisionBox>();
    let mut selection_comp: Option<&SelectionBox> = block.components.get::<SelectionBox>();
    let mut transform_comp: Option<&Transformation> = block.components.get::<Transformation>();
    let mut geometry_comp: Option<&BlockGeometry> = block.components.get::<BlockGeometry>();
    let mut mining_comp: Option<&DestructibleByMining> =
        block.components.get::<DestructibleByMining>();
    let mut friction_comp: Option<&Friction> = block.components.get::<Friction>();
    let mut light_damp_comp: Option<&LightDampening> = block.components.get::<LightDampening>();
    let mut light_emit_comp: Option<&LightEmission> = block.components.get::<LightEmission>();

    for perm in &block.permutations {
        if eval_block_condition(&perm.condition, props) {
            if let Some(c) = perm.components.get::<BlockCollisionBox>() {
                collision_comp = Some(c);
            }
            if let Some(s) = perm.components.get::<SelectionBox>() {
                selection_comp = Some(s);
            }
            if let Some(t) = perm.components.get::<Transformation>() {
                transform_comp = Some(t);
            }
            if let Some(g) = perm.components.get::<BlockGeometry>() {
                geometry_comp = Some(g);
            }
            if let Some(m) = perm.components.get::<DestructibleByMining>() {
                mining_comp = Some(m);
            }
            if let Some(f) = perm.components.get::<Friction>() {
                friction_comp = Some(f);
            }
            if let Some(ld) = perm.components.get::<LightDampening>() {
                light_damp_comp = Some(ld);
            }
            if let Some(le) = perm.components.get::<LightEmission>() {
                light_emit_comp = Some(le);
            }
        }
    }

    // Default custom block collision box in Bedrock is the full unit cube.
    let mut collision_boxes: Vec<[f32; 6]> = match collision_comp {
        Some(cb) => cb
            .boxes()
            .into_iter()
            .map(|b| {
                let (lo, hi) = b.corners();
                [
                    round6(lo[0] / 16.0),
                    round6(lo[1] / 16.0),
                    round6(lo[2] / 16.0),
                    round6(hi[0] / 16.0),
                    round6(hi[1] / 16.0),
                    round6(hi[2] / 16.0),
                ]
            })
            .collect(),
        None => vec![[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]],
    };

    // Default selection box in Bedrock is the full unit cube.
    let mut outline_box: Option<[f32; 6]> = match selection_comp {
        Some(SelectionBox::Enabled(false)) => None,
        Some(SelectionBox::Enabled(true)) | None => Some([0.0, 0.0, 0.0, 1.0, 1.0, 1.0]),
        Some(SelectionBox::Box(bb)) => {
            let origin = bb.origin.unwrap_or([-8.0, 0.0, -8.0]);
            let size = bb.size.unwrap_or([16.0, 16.0, 16.0]);
            Some(legacy_origin_size_to_block_box(origin, size))
        }
    };

    let (geometry_id, culling_shape) = match geometry_comp {
        Some(BlockGeometry::Identifier(gid)) => (Some(gid.clone()), None),
        Some(BlockGeometry::Params(params)) => (
            Some(params.identifier.clone()),
            params.culling_shape.clone(),
        ),
        None => (None, None),
    };

    let mut visual_box: Option<[f32; 6]> = geometry_id
        .as_deref()
        .and_then(|gid| geometries.get(gid))
        .map(|g| g.block_space_box)
        .or(outline_box);

    if let Some(tr) = transform_comp {
        for b in &mut collision_boxes {
            *b = apply_block_transformation(*b, tr);
        }
        if let Some(ob) = outline_box {
            outline_box = Some(apply_block_transformation(ob, tr));
        }
        if let Some(vb) = visual_box {
            visual_box = Some(apply_block_transformation(vb, tr));
        }
    }

    let (break_seconds, hardness) = match mining_comp {
        Some(DestructibleByMining::Enabled(false)) => (-1.0, -1.0),
        Some(DestructibleByMining::Enabled(true)) | None => (1.5, 1.0),
        Some(DestructibleByMining::Params(p)) => (p.base_time_to_destroy, p.base_time_to_destroy / 1.5),
    };

    // Bedrock `minecraft:friction` is `1.0 - slipperiness` in block JSON (default 0.4 -> 0.6 friction),
    // Wait: in BDS `minecraft:friction` in JSON is 0.4 by default (which corresponds to 0.6 in engine).
    // Store the raw component value when present, or standard 0.6 when absent.
    let friction = friction_comp.map(|f| f.0).unwrap_or(0.6);
    let light_dampening = light_damp_comp.map(|l| l.0).unwrap_or(15);
    let light_emission = light_emit_comp.map(|l| l.0).unwrap_or(0);
    let is_solid = !collision_boxes.is_empty();

    let runtime_id = hash_block_state(id, props);
    let mut prop_map = serde_json::Map::new();
    for (k, v) in props {
        prop_map.insert(k.clone(), v.to_json());
    }

    ResolvedBlockState {
        runtime_id,
        name: id.to_owned(),
        properties: serde_json::Value::Object(prop_map),
        collision_boxes,
        outline_box,
        visual_box,
        hardness,
        friction,
        is_solid,
        requires_correct_tool: false,
        light_dampening,
        light_emission,
        can_contain_liquid: false,
        break_seconds,
        source: DefinitionSource::BehaviorPack,
        geometry_id,
        culling_shape,
    }
}

/// Convert legacy Bedrock block box `origin`/`size` (sixteenths from bottom-center, X mirrored)
/// into normalized `[min_x, min_y, min_z, max_x, max_y, max_z]` block coordinates.
pub fn legacy_origin_size_to_block_box(origin: [f32; 3], size: [f32; 3]) -> [f32; 6] {
    let ax = origin[0] + 8.0;
    let ay = origin[1];
    let az = origin[2] + 8.0;
    let bx = ax + size[0];
    let by = ay + size[1];
    let bz = az + size[2];
    let lo_x = ax.min(bx);
    let hi_x = ax.max(bx);
    let lo_y = ay.min(by);
    let hi_y = ay.max(by);
    let lo_z = az.min(bz);
    let hi_z = az.max(bz);
    [
        round6((16.0 - hi_x) / 16.0),
        round6(lo_y / 16.0),
        round6(lo_z / 16.0),
        round6((16.0 - lo_x) / 16.0),
        round6(hi_y / 16.0),
        round6(hi_z / 16.0),
    ]
}

fn apply_block_transformation(box_: [f32; 6], tr: &Transformation) -> [f32; 6] {
    let scale = tr.scale.unwrap_or([1.0, 1.0, 1.0]);
    let scale_pivot = tr.scale_pivot.unwrap_or([0.0, 0.0, 0.0]);
    let rot = tr.rotation.unwrap_or([0.0, 0.0, 0.0]);
    let rot_pivot = tr.rotation_pivot.unwrap_or([0.0, 0.0, 0.0]);
    let trans = tr.translation.unwrap_or([0.0, 0.0, 0.0]);

    // Convert to centered block space [-0.5..0.5, -0.5..0.5, -0.5..0.5]
    let lo = [box_[0] - 0.5, box_[1] - 0.5, box_[2] - 0.5];
    let hi = [box_[3] - 0.5, box_[4] - 0.5, box_[5] - 0.5];
    let mut pts = [
        [lo[0], lo[1], lo[2]],
        [hi[0], lo[1], lo[2]],
        [lo[0], hi[1], lo[2]],
        [hi[0], hi[1], lo[2]],
        [lo[0], lo[1], hi[2]],
        [hi[0], lo[1], hi[2]],
        [lo[0], hi[1], hi[2]],
        [hi[0], hi[1], hi[2]],
    ];

    let (sx, cx) = rot[0].to_radians().sin_cos();
    let (sy, cy) = rot[1].to_radians().sin_cos();
    let (sz, cz) = rot[2].to_radians().sin_cos();

    let mut min_x = f32::INFINITY;
    let mut min_y = f32::INFINITY;
    let mut min_z = f32::INFINITY;
    let mut max_x = f32::NEG_INFINITY;
    let mut max_y = f32::NEG_INFINITY;
    let mut max_z = f32::NEG_INFINITY;

    for p in &mut pts {
        // 1. Scale around scale_pivot
        let mut x = (p[0] - scale_pivot[0]) * scale[0] + scale_pivot[0];
        let mut y = (p[1] - scale_pivot[1]) * scale[1] + scale_pivot[1];
        let mut z = (p[2] - scale_pivot[2]) * scale[2] + scale_pivot[2];
        // 2. Rotate around rot_pivot
        x -= rot_pivot[0];
        y -= rot_pivot[1];
        z -= rot_pivot[2];
        let (y1, z1) = (y * cx - z * sx, y * sx + z * cx);
        y = y1;
        z = z1;
        let (x2, z2) = (x * cy + z * sy, -x * sy + z * cy);
        x = x2;
        z = z2;
        let (x3, y3) = (x * cz - y * sz, x * sz + y * cz);
        x = x3 + rot_pivot[0] + trans[0] + 0.5;
        y = y3 + rot_pivot[1] + trans[1] + 0.5;
        z = z + rot_pivot[2] + trans[2] + 0.5;

        min_x = min_x.min(x);
        min_y = min_y.min(y);
        min_z = min_z.min(z);
        max_x = max_x.max(x);
        max_y = max_y.max(y);
        max_z = max_z.max(z);
    }

    [
        round6(min_x),
        round6(min_y),
        round6(min_z),
        round6(max_x),
        round6(max_y),
        round6(max_z),
    ]
}

fn state_value_to_prop(v: StateValue) -> BlockStateProperty {
    match v {
        StateValue::Bool(b) => BlockStateProperty::Byte(i8::from(b)),
        StateValue::Int(i) => BlockStateProperty::Int(i),
        StateValue::String(s) => BlockStateProperty::String(s),
        _ => BlockStateProperty::String(String::new()),
    }
}

/// Evaluate common Bedrock block permutation Molang conditions over `query.block_state(...)`.
fn eval_block_condition(cond: &Molang, props: &[(String, BlockStateProperty)]) -> bool {
    match cond {
        Molang::Bool(b) => *b,
        Molang::Const(v) => *v != 0.0,
        Molang::Expr(src) => eval_simple_molang_bool(src.as_str(), props),
        _ => false,
    }
}

fn eval_simple_molang_bool(expr: &str, props: &[(String, BlockStateProperty)]) -> bool {
    let trimmed = expr.trim();
    if trimmed.is_empty() {
        return false;
    }
    if let Some(inner) = strip_outer_parens(trimmed) {
        return eval_simple_molang_bool(inner, props);
    }
    // Split on top-level `||`
    if let Some(idx) = find_top_level_op(trimmed, "||") {
        return eval_simple_molang_bool(&trimmed[..idx], props)
            || eval_simple_molang_bool(&trimmed[idx + 2..], props);
    }
    // Split on top-level `&&`
    if let Some(idx) = find_top_level_op(trimmed, "&&") {
        return eval_simple_molang_bool(&trimmed[..idx], props)
            && eval_simple_molang_bool(&trimmed[idx + 2..], props);
    }
    if let Some(rest) = trimmed.strip_prefix('!') {
        return !eval_simple_molang_bool(rest, props);
    }
    if let Some(idx) = find_top_level_op(trimmed, "==") {
        let lhs = eval_molang_atom(&trimmed[..idx], props);
        let rhs = eval_molang_atom(&trimmed[idx + 2..], props);
        return lhs.is_some() && lhs == rhs;
    }
    if let Some(idx) = find_top_level_op(trimmed, "!=") {
        let lhs = eval_molang_atom(&trimmed[..idx], props);
        let rhs = eval_molang_atom(&trimmed[idx + 2..], props);
        return lhs.is_some() && rhs.is_some() && lhs != rhs;
    }
    match eval_molang_atom(trimmed, props) {
        Some(MolangAtom::Num(n)) => n != 0.0,
        Some(MolangAtom::Str(s)) => !s.is_empty() && s != "false" && s != "0",
        None => false,
    }
}

#[derive(PartialEq)]
enum MolangAtom {
    Num(f64),
    Str(String),
}

fn eval_molang_atom(raw: &str, props: &[(String, BlockStateProperty)]) -> Option<MolangAtom> {
    let s = raw.trim();
    if let Some(inner) = strip_outer_parens(s) {
        return eval_molang_atom(inner, props);
    }
    if s.eq_ignore_ascii_case("true") {
        return Some(MolangAtom::Num(1.0));
    }
    if s.eq_ignore_ascii_case("false") {
        return Some(MolangAtom::Num(0.0));
    }
    if let Ok(n) = s.parse::<f64>() {
        return Some(MolangAtom::Num(n));
    }
    if (s.starts_with('\'') && s.ends_with('\'')) || (s.starts_with('"') && s.ends_with('"')) {
        if s.len() >= 2 {
            return Some(MolangAtom::Str(s[1..s.len() - 1].to_owned()));
        }
    }
    // Match `q.block_state('name')` or `query.block_state('name')`
    let rest = s
        .strip_prefix("query.block_state(")
        .or_else(|| s.strip_prefix("q.block_state("))?;
    let arg = rest.strip_suffix(')')?.trim();
    let key = arg.trim_matches('\'').trim_matches('"');
    let (_, prop) = props.iter().find(|(k, _)| k == key)?;
    Some(match prop {
        BlockStateProperty::Byte(b) => MolangAtom::Num(f64::from(*b)),
        BlockStateProperty::Int(i) => MolangAtom::Num(f64::from(*i)),
        BlockStateProperty::String(v) => MolangAtom::Str(v.clone()),
    })
}

fn strip_outer_parens(s: &str) -> Option<&str> {
    if !s.starts_with('(') || !s.ends_with(')') {
        return None;
    }
    let mut depth = 0i32;
    let mut in_quote: Option<char> = None;
    for (i, ch) in s.char_indices() {
        if let Some(q) = in_quote {
            if ch == q {
                in_quote = None;
            }
            continue;
        }
        match ch {
            '\'' | '"' => in_quote = Some(ch),
            '(' => depth += 1,
            ')' => {
                depth -= 1;
                if depth == 0 && i + 1 < s.len() {
                    return None;
                }
            }
            _ => {}
        }
    }
    if depth == 0 {
        Some(&s[1..s.len() - 1])
    } else {
        None
    }
}

fn find_top_level_op(s: &str, op: &str) -> Option<usize> {
    let bytes = s.as_bytes();
    let op_bytes = op.as_bytes();
    let mut depth = 0i32;
    let mut in_quote: Option<u8> = None;
    let mut i = 0;
    while i + op_bytes.len() <= bytes.len() {
        let b = bytes[i];
        if let Some(q) = in_quote {
            if b == q {
                in_quote = None;
            }
            i += 1;
            continue;
        }
        match b {
            b'\'' | b'"' => in_quote = Some(b),
            b'(' => depth += 1,
            b')' => depth -= 1,
            _ if depth == 0 && &bytes[i..i + op_bytes.len()] == op_bytes => return Some(i),
            _ => {}
        }
        i += 1;
    }
    None
}

/// Parse server-sent custom blocks from `StartGamePacket.block_properties` (NBT compounds)
/// into resolved block states keyed by their official FNV-1a network NBT hash.
pub fn parse_server_block_properties(
    block_properties: &[BlockProperty],
) -> HashMap<u32, ResolvedBlockState> {
    let mut out = HashMap::new();
    for prop in block_properties {
        let name = if prop.block_name.contains(':') {
            prop.block_name.clone()
        } else {
            format!("minecraft:{}", prop.block_name)
        };
        let def = &prop.block_definition;
        let base_components = def.get("components");

        // Extract state axes from `properties` list in NBT if present.
        let mut axes: Vec<(String, Vec<BlockStateProperty>)> = Vec::new();
        let mut total = 1usize;
        if let Some(nbtx::Value::List(list)) = def.get("properties") {
            for item in list.iter() {
                let Some(nbtx::Value::String(prop_name)) = nbt_get(&item, "name") else {
                    continue;
                };
                let mut vals = Vec::new();
                if let Some(nbtx::Value::List(enum_list)) = nbt_get(&item, "enum") {
                    for ev in enum_list.iter() {
                        match ev {
                            nbtx::Value::Byte(b) => vals.push(BlockStateProperty::Byte(b)),
                            nbtx::Value::Int(i) => vals.push(BlockStateProperty::Int(i)),
                            nbtx::Value::String(s) => {
                                vals.push(BlockStateProperty::String(s.to_string()))
                            }
                            _ => {}
                        }
                    }
                }
                if !vals.is_empty() {
                    total = total.saturating_mul(vals.len());
                    axes.push((prop_name.to_string(), vals));
                }
            }
        }

        let combinations: Vec<Vec<(String, BlockStateProperty)>> =
            if axes.is_empty() || total > MAX_STATES_PER_CUSTOM_BLOCK {
                vec![
                    axes.iter()
                        .map(|(k, vs)| (k.clone(), vs[0].clone()))
                        .collect(),
                ]
            } else {
                let mut acc = vec![Vec::new()];
                for (k, vs) in &axes {
                    let mut next = Vec::with_capacity(acc.len() * vs.len());
                    for prefix in &acc {
                        for v in vs {
                            let mut item = prefix.clone();
                            item.push((k.clone(), v.clone()));
                            next.push(item);
                        }
                    }
                    acc = next;
                }
                acc
            };

        let perms: Vec<(String, nbtx::Value)> =
            if let Some(nbtx::Value::List(list)) = def.get("permutations") {
                list.iter()
                    .filter_map(|p| {
                        let nbtx::Value::String(cond) = nbt_get(&p, "condition")? else {
                            return None;
                        };
                        let comps = nbt_get(&p, "components")?.clone();
                        Some((cond.to_string(), comps))
                    })
                    .collect()
            } else {
                Vec::new()
            };

        for state_props in combinations {
            let mut merged_col = base_components
                .and_then(|c| nbt_get(c, "minecraft:collision_box"))
                .and_then(parse_nbt_collision_box);
            let mut merged_sel = base_components
                .and_then(|c| nbt_get(c, "minecraft:selection_box"))
                .and_then(parse_nbt_selection_box);
            let mut merged_mining = base_components
                .and_then(|c| nbt_get(c, "minecraft:destructible_by_mining"))
                .and_then(parse_nbt_mining);
            let mut merged_friction = base_components
                .and_then(|c| nbt_get(c, "minecraft:friction"))
                .and_then(parse_nbt_friction);
            let mut merged_light_damp = base_components
                .and_then(|c| nbt_get(c, "minecraft:light_dampening"))
                .and_then(parse_nbt_u8);
            let mut merged_light_emit = base_components
                .and_then(|c| nbt_get(c, "minecraft:light_emission"))
                .and_then(parse_nbt_u8);

            for (cond, comps) in &perms {
                if eval_simple_molang_bool(cond, &state_props) {
                    if let Some(v) = nbt_get(comps, "minecraft:collision_box")
                        .and_then(parse_nbt_collision_box)
                    {
                        merged_col = Some(v);
                    }
                    if let Some(v) = nbt_get(comps, "minecraft:selection_box")
                        .and_then(parse_nbt_selection_box)
                    {
                        merged_sel = Some(v);
                    }
                    if let Some(v) = nbt_get(comps, "minecraft:destructible_by_mining")
                        .and_then(parse_nbt_mining)
                    {
                        merged_mining = Some(v);
                    }
                    if let Some(v) = nbt_get(comps, "minecraft:friction")
                        .and_then(parse_nbt_friction)
                    {
                        merged_friction = Some(v);
                    }
                    if let Some(v) = nbt_get(comps, "minecraft:light_dampening").and_then(parse_nbt_u8) {
                        merged_light_damp = Some(v);
                    }
                    if let Some(v) = nbt_get(comps, "minecraft:light_emission").and_then(parse_nbt_u8) {
                        merged_light_emit = Some(v);
                    }
                }
            }

            let collision_boxes = merged_col.unwrap_or_else(|| vec![[0.0, 0.0, 0.0, 1.0, 1.0, 1.0]]);
            let outline_box = merged_sel.unwrap_or(Some([0.0, 0.0, 0.0, 1.0, 1.0, 1.0]));
            let break_seconds = merged_mining.unwrap_or(1.5);
            let hardness = if break_seconds < 0.0 {
                -1.0
            } else {
                break_seconds / 1.5
            };
            let runtime_id = hash_block_state(&name, &state_props);
            let mut prop_map = serde_json::Map::new();
            for (k, v) in &state_props {
                prop_map.insert(k.clone(), v.to_json());
            }

            out.insert(
                runtime_id,
                ResolvedBlockState {
                    runtime_id,
                    name: name.clone(),
                    properties: serde_json::Value::Object(prop_map),
                    is_solid: !collision_boxes.is_empty(),
                    collision_boxes,
                    outline_box,
                    visual_box: outline_box,
                    hardness,
                    friction: merged_friction.unwrap_or(0.6),
                    requires_correct_tool: false,
                    light_dampening: merged_light_damp.unwrap_or(15),
                    light_emission: merged_light_emit.unwrap_or(0),
                    can_contain_liquid: false,
                    break_seconds,
                    source: DefinitionSource::Server,
                    geometry_id: None,
                    culling_shape: None,
                },
            );
        }
    }
    out
}

fn nbt_get<'a>(v: &'a nbtx::Value, key: &str) -> Option<&'a nbtx::Value> {
    match v {
        nbtx::Value::Compound(map) => map
            .iter()
            .find_map(|(k, val)| (k.as_slice() == key.as_bytes()).then_some(val)),
        _ => None,
    }
}

fn nbt_f32(v: &nbtx::Value) -> Option<f32> {
    match v {
        nbtx::Value::Float(f) => Some(*f),
        nbtx::Value::Double(d) => Some(*d as f32),
        nbtx::Value::Int(i) => Some(*i as f32),
        nbtx::Value::Short(s) => Some(f32::from(*s)),
        nbtx::Value::Byte(b) => Some(f32::from(*b)),
        _ => None,
    }
}

fn nbt_vec3(v: &nbtx::Value) -> Option<[f32; 3]> {
    let nbtx::Value::List(list) = v else {
        return None;
    };
    let mut iter = list.iter();
    let a = iter.next()?;
    let b = iter.next()?;
    let c = iter.next()?;
    if iter.next().is_some() {
        return None;
    }
    Some([nbt_f32(&a)?, nbt_f32(&b)?, nbt_f32(&c)?])
}

fn parse_nbt_collision_box(v: &nbtx::Value) -> Option<Vec<[f32; 6]>> {
    if !matches!(v, nbtx::Value::Compound(_)) {
        return None;
    }
    if let Some(nbtx::Value::Byte(0)) = nbt_get(v, "enabled") {
        return Some(Vec::new());
    }
    if let Some(nbtx::Value::List(boxes)) = nbt_get(v, "boxes") {
        let mut out = Vec::new();
        for item in boxes.iter() {
            if let (Some(min_x), Some(min_y), Some(min_z), Some(max_x), Some(max_y), Some(max_z)) = (
                nbt_get(&item, "minX").and_then(nbt_f32),
                nbt_get(&item, "minY").and_then(nbt_f32),
                nbt_get(&item, "minZ").and_then(nbt_f32),
                nbt_get(&item, "maxX").and_then(nbt_f32),
                nbt_get(&item, "maxY").and_then(nbt_f32),
                nbt_get(&item, "maxZ").and_then(nbt_f32),
            ) {
                out.push([
                    round6(min_x / 16.0),
                    round6(min_y / 16.0),
                    round6(min_z / 16.0),
                    round6(max_x / 16.0),
                    round6(max_y / 16.0),
                    round6(max_z / 16.0),
                ]);
            }
        }
        return Some(out);
    }
    let origin = nbt_get(v, "origin")
        .and_then(nbt_vec3)
        .unwrap_or([-8.0, 0.0, -8.0]);
    let size = nbt_get(v, "size")
        .and_then(nbt_vec3)
        .unwrap_or([16.0, 16.0, 16.0]);
    Some(vec![legacy_origin_size_to_block_box(origin, size)])
}

fn parse_nbt_selection_box(v: &nbtx::Value) -> Option<Option<[f32; 6]>> {
    if !matches!(v, nbtx::Value::Compound(_)) {
        return None;
    }
    if let Some(nbtx::Value::Byte(0)) = nbt_get(v, "enabled") {
        return Some(None);
    }
    let origin = nbt_get(v, "origin")
        .and_then(nbt_vec3)
        .unwrap_or([-8.0, 0.0, -8.0]);
    let size = nbt_get(v, "size")
        .and_then(nbt_vec3)
        .unwrap_or([16.0, 16.0, 16.0]);
    Some(Some(legacy_origin_size_to_block_box(origin, size)))
}

fn parse_nbt_mining(v: &nbtx::Value) -> Option<f32> {
    if let Some(nbtx::Value::Byte(0)) = nbt_get(v, "enabled") {
        return Some(-1.0);
    }
    nbt_get(v, "value").and_then(nbt_f32)
}

fn parse_nbt_friction(v: &nbtx::Value) -> Option<f32> {
    nbt_get(v, "value").and_then(nbt_f32)
}

fn parse_nbt_u8(v: &nbtx::Value) -> Option<u8> {
    match nbt_get(v, "value")? {
        nbtx::Value::Byte(b) => Some((*b).clamp(0, 15) as u8),
        nbtx::Value::Int(i) => Some((*i).clamp(0, 15) as u8),
        _ => None,
    }
}

fn round6(v: f32) -> f32 {
    (v * 1_000_000.0).round() / 1_000_000.0
}

/// Convenience helper: load packs from paths and install them into the global pack overlay.
pub fn load_and_install_packs<P: AsRef<Path>>(paths: &[P]) -> Result<PackOverlay> {
    let overlay = load_packs_from_paths(paths).context("loading Bedrock packs")?;
    crate::registry::set_pack_overlay(overlay.clone());
    Ok(overlay)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn loads_behavior_and_resource_packs_via_bedrock_rs() {
        let dir = std::env::temp_dir().join(format!("mcbe-rs-pack-test-{}", uuid::Uuid::new_v4()));
        let bp = dir.join("bp");
        let rp = dir.join("rp");
        std::fs::create_dir_all(bp.join("blocks")).unwrap();
        std::fs::create_dir_all(bp.join("shapes")).unwrap();
        std::fs::create_dir_all(bp.join("entities")).unwrap();
        std::fs::create_dir_all(rp.join("models/blocks")).unwrap();
        std::fs::create_dir_all(rp.join("models/entity")).unwrap();
        std::fs::create_dir_all(rp.join("entity")).unwrap();

        std::fs::write(
            bp.join("manifest.json"),
            r#"{
              "format_version": 2,
              "header": {
                "name": "Test BP",
                "description": "Test",
                "uuid": "11111111-1111-4111-8111-111111111111",
                "version": [1, 0, 0],
                "min_engine_version": [1, 26, 60]
              },
              "modules": [{
                "type": "data",
                "uuid": "22222222-2222-4222-8222-222222222222",
                "version": [1, 0, 0]
              }]
            }"#,
        )
        .unwrap();

        std::fs::write(
            rp.join("manifest.json"),
            r#"{
              "format_version": 2,
              "header": {
                "name": "Test RP",
                "description": "Test",
                "uuid": "33333333-3333-4333-8333-333333333333",
                "version": [1, 0, 0],
                "min_engine_version": [1, 26, 60]
              },
              "modules": [{
                "type": "resources",
                "uuid": "44444444-4444-4444-8444-444444444444",
                "version": [1, 0, 0]
              }]
            }"#,
        )
        .unwrap();

        std::fs::write(
            bp.join("shapes/demo_step.json"),
            r#"{
              "format_version": "1.21.110",
              "minecraft:voxel_shape": {
                "description": { "identifier": "demo:step_shape" },
                "shape": {
                  "boxes": [
                    { "min": [0, 0, 0], "max": [16, 8, 16] },
                    { "min": [8, 8, 0], "max": [16, 16, 16] }
                  ]
                }
              }
            }"#,
        )
        .unwrap();

        std::fs::write(
            bp.join("blocks/pedestal.json"),
            r#"{
              "format_version": "1.26.70",
              "minecraft:block": {
                "description": {
                  "identifier": "demo:pedestal",
                  "states": {
                    "demo:tall": [false, true]
                  }
                },
                "components": {
                  "minecraft:collision_box": [
                    { "min": [2, 0, 2], "max": [14, 12, 14] }
                  ],
                  "minecraft:selection_box": {
                    "origin": [-6, 0, -6],
                    "size": [12, 12, 12]
                  },
                  "minecraft:geometry": {
                    "identifier": "geometry.demo_pedestal",
                    "culling_shape": "demo:step_shape"
                  },
                  "minecraft:material_instances": {
                    "*": { "texture": "stone" }
                  },
                  "minecraft:destructible_by_mining": {
                    "base_time_to_destroy": 2.25
                  },
                  "minecraft:friction": 0.4
                },
                "permutations": [
                  {
                    "condition": "q.block_state('demo:tall') == true",
                    "components": {
                      "minecraft:collision_box": [
                        { "min": [2, 0, 2], "max": [14, 24, 14] }
                      ]
                    }
                  }
                ]
              }
            }"#,
        )
        .unwrap();

        std::fs::write(
            bp.join("entities/golem.json"),
            r#"{
              "format_version": "1.26.60",
              "minecraft:entity": {
                "description": {
                  "identifier": "demo:mini_golem",
                  "is_spawnable": true,
                  "is_summonable": true
                },
                "components": {
                  "minecraft:collision_box": { "width": 1.2, "height": 2.0 },
                  "minecraft:scale": { "value": 0.5 }
                }
              }
            }"#,
        )
        .unwrap();

        std::fs::write(
            rp.join("models/blocks/pedestal.geo.json"),
            r#"{
              "format_version": "1.12.0",
              "minecraft:geometry": [
                {
                  "description": {
                    "identifier": "geometry.demo_pedestal",
                    "texture_width": 16,
                    "texture_height": 16
                  },
                  "bones": [
                    {
                      "name": "base",
                      "cubes": [
                        { "origin": [-6, 0, -6], "size": [12, 12, 12] }
                      ]
                    }
                  ]
                }
              ]
            }"#,
        )
        .unwrap();

        let overlay = load_packs_from_paths(&[&bp, &rp]).expect("load packs");
        assert_eq!(overlay.loaded_packs.len(), 2);
        assert_eq!(
            overlay.voxel_shapes.get("demo:step_shape"),
            Some(&vec![
                [0.0, 0.0, 0.0, 1.0, 0.5, 1.0],
                [0.5, 0.5, 0.0, 1.0, 1.0, 1.0]
            ])
        );
        let short_hash = hash_block_state(
            "demo:pedestal",
            &[("demo:tall".to_owned(), BlockStateProperty::Byte(0))],
        );
        let tall_hash = hash_block_state(
            "demo:pedestal",
            &[("demo:tall".to_owned(), BlockStateProperty::Byte(1))],
        );
        let short_state = overlay
            .block_states
            .get(&short_hash)
            .unwrap_or_else(|| {
                panic!(
                    "short state missing; blocks_by_name={:?}; diagnostics={:?}",
                    overlay.blocks_by_name, overlay.diagnostics
                )
            });
        let tall_state = overlay.block_states.get(&tall_hash).expect("tall state");
        assert_eq!(short_state.collision_boxes, vec![[0.125, 0.0, 0.125, 0.875, 0.75, 0.875]]);
        assert_eq!(short_state.outline_box, Some([0.125, 0.0, 0.125, 0.875, 0.75, 0.875]));
        assert_eq!(short_state.visual_box, Some([0.125, 0.0, 0.125, 0.875, 0.75, 0.875]));
        assert_eq!(short_state.break_seconds, 2.25);
        assert_eq!(tall_state.collision_boxes, vec![[0.125, 0.0, 0.125, 0.875, 1.5, 0.875]]);

        let golem = overlay.entities.get("demo:mini_golem").expect("golem");
        assert_eq!(golem.width, 1.2);
        assert_eq!(golem.height, 2.0);
        assert_eq!(golem.scale, 0.5);
        assert_eq!(golem.effective_width, 0.6);
        assert_eq!(golem.effective_height, 1.0);
        assert_eq!(golem.half_width, 0.3);

        let _ = std::fs::remove_dir_all(&dir);
    }
}
