//! Bounded ground navigation through retained, known terrain.

use crate::physics::{BlockCollision, CollisionWorld};
use crate::subchunk::BlockWorld;
use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap};

const MAX_EXPANSIONS: usize = 4096;
type Cell = [i32; 3];

pub(crate) fn flat_path(
    start: Cell,
    goal: Cell,
    mut walkable: impl FnMut(Cell) -> bool,
) -> Option<Vec<Cell>> {
    if start[1] != goal[1] || !walkable(start) || !walkable(goal) {
        return None;
    }
    let heuristic =
        |[x, _, z]: Cell| u64::from(x.abs_diff(goal[0])) + u64::from(z.abs_diff(goal[2]));
    let mut frontier = BinaryHeap::from([Reverse((heuristic(start), 0, start))]);
    let mut nodes = HashMap::from([(start, (0, start))]);
    for _ in 0..MAX_EXPANSIONS {
        let Reverse((_, cost, current)) = frontier.pop()?;
        if nodes[&current].0 != cost {
            continue;
        }
        if current == goal {
            let mut path = vec![current];
            while let Some(&last) = path.last().filter(|&&last| last != start) {
                path.push(nodes[&last].1);
            }
            path.reverse();
            return Some(path);
        }
        let [x, y, z] = current;
        for (dx, dz) in [(1, 0), (-1, 0), (0, 1), (0, -1)] {
            let (Some(x), Some(z)) = (x.checked_add(dx), z.checked_add(dz)) else {
                continue;
            };
            let next = [x, y, z];
            let next_cost = cost + 1;
            if nodes.get(&next).is_none_or(|&(known, _)| next_cost < known) && walkable(next) {
                nodes.insert(next, (next_cost, current));
                frontier.push(Reverse((next_cost + heuristic(next), next_cost, next)));
            }
        }
    }
    None
}

pub(crate) fn walkable(world: &BlockWorld, [x, y, z]: Cell) -> bool {
    let (Some(floor), Some(head)) = (y.checked_sub(1), y.checked_add(1)) else {
        return false;
    };
    world.block(x, floor, z) == BlockCollision::Solid
        && matches!(
            world.block(x, y, z),
            BlockCollision::Air | BlockCollision::Passable
        )
        && matches!(
            world.block(x, head, z),
            BlockCollision::Air | BlockCollision::Passable
        )
        && [floor, y, head].into_iter().all(|y| {
            world.runtime_ids(x, y, z).is_some_and(|ids| {
                ids.into_iter().all(|id| {
                    crate::registry::state(id).is_none_or(|state| {
                        !matches!(
                            state.name.as_str(),
                            "minecraft:magma"
                                | "minecraft:magma_block"
                                | "minecraft:cactus"
                                | "minecraft:campfire"
                                | "minecraft:soul_campfire"
                                | "minecraft:fire"
                                | "minecraft:soul_fire"
                                | "minecraft:sweet_berry_bush"
                                | "minecraft:lava"
                                | "minecraft:flowing_lava"
                                | "minecraft:powder_snow"
                        )
                    })
                })
            })
        })
}

fn is_safe_cell(world: &BlockWorld, x: i32, y: i32, z: i32) -> bool {
    world.runtime_ids(x, y, z).is_some_and(|ids| {
        ids.into_iter().all(|id| {
            crate::registry::resolve_block(id).is_none_or(|state| {
                !matches!(
                    state.name.as_str(),
                    "minecraft:magma"
                        | "minecraft:magma_block"
                        | "minecraft:cactus"
                        | "minecraft:campfire"
                        | "minecraft:soul_campfire"
                        | "minecraft:fire"
                        | "minecraft:soul_fire"
                        | "minecraft:sweet_berry_bush"
                        | "minecraft:lava"
                        | "minecraft:flowing_lava"
                        | "minecraft:powder_snow"
                        | "minecraft:web"
                )
            })
        })
    })
}

fn body_passable(col: BlockCollision) -> bool {
    matches!(col, BlockCollision::Air | BlockCollision::Passable | BlockCollision::Fluid)
}

fn has_floor_support(world: &BlockWorld, x: i32, y: i32, z: i32) -> bool {
    let Some(below) = y.checked_sub(1) else {
        return false;
    };
    let foot_col = world.block(x, y, z);
    // Standing on top of a bottom slab / stair / carpet inside cell y, or solid/slab/water below.
    if matches!(
        foot_col,
        BlockCollision::BottomSlab | BlockCollision::DirtPath | BlockCollision::Shape(_)
    ) {
        return true;
    }
    matches!(
        world.block(x, below, z),
        BlockCollision::Solid
            | BlockCollision::DirtPath
            | BlockCollision::TopSlab
            | BlockCollision::BottomSlab
            | BlockCollision::Shape(_)
    ) || matches!(world.fluid_at(x, below, z), Some(("water", _)))
}

pub(crate) fn standable_3d(world: &BlockWorld, [x, y, z]: Cell) -> bool {
    let (Some(floor), Some(head)) = (y.checked_sub(1), y.checked_add(1)) else {
        return false;
    };
    if !has_floor_support(world, x, y, z) {
        return false;
    }
    let foot_col = world.block(x, y, z);
    let foot_ok = body_passable(foot_col)
        || matches!(foot_col, BlockCollision::BottomSlab | BlockCollision::DirtPath);
    foot_ok
        && body_passable(world.block(x, head, z))
        && is_safe_cell(world, x, floor, z)
        && is_safe_cell(world, x, y, z)
        && is_safe_cell(world, x, head, z)
}

/// Full 3D A* pathfinder supporting 8-directional walking, slabs/stairs, 1-block jump-ups,
/// and safe 1..=3 block drops across loaded sub-chunks.
pub(crate) fn path_3d(start: Cell, goal: Cell, world: &BlockWorld) -> Option<Vec<Cell>> {
    find_path_3d(start, goal, world, standable_3d)
}

/// Find a 3D route on full-height supports that the ground movement tick can follow.
pub(crate) fn ground_path_3d(start: Cell, goal: Cell, world: &BlockWorld) -> Option<Vec<Cell>> {
    find_path_3d(start, goal, world, walkable)
}

fn clear_cell(world: &BlockWorld, x: i32, y: i32, z: i32) -> bool {
    matches!(world.block(x, y, z), BlockCollision::Air | BlockCollision::Passable)
        && is_safe_cell(world, x, y, z)
}

/// Check the swept cells of one planned edge, including jump headroom and drop clearance.
pub(crate) fn edge_clear_3d(world: &BlockWorld, [x, y, z]: Cell, [nx, ny, nz]: Cell) -> bool {
    let diagonal = nx != x && nz != z;
    let Some(head) = y.checked_add(1) else {
        return false;
    };
    match i64::from(ny) - i64::from(y) {
        0 if diagonal => {
            [y, head].into_iter().all(|h| {
                clear_cell(world, nx, h, z) && clear_cell(world, x, h, nz)
            })
        }
        0 => true,
        1 if !diagonal => head.checked_add(1).is_some_and(|h| clear_cell(world, x, h, z)),
        -3..=-1 if !diagonal => (ny + 1..=head).all(|h| clear_cell(world, nx, h, nz)),
        _ => false,
    }
}

fn find_path_3d(
    start: Cell,
    goal: Cell,
    world: &BlockWorld,
    standable: fn(&BlockWorld, Cell) -> bool,
) -> Option<Vec<Cell>> {
    if !standable(world, start) || !standable(world, goal) {
        return None;
    }
    let heuristic = |[x, y, z]: Cell| -> u64 {
        let dx = u64::from(x.abs_diff(goal[0]));
        let dz = u64::from(z.abs_diff(goal[2]));
        let dy = u64::from(y.abs_diff(goal[1]));
        let diag = dx.min(dz);
        let straight = dx.max(dz) - diag;
        diag * 14 + straight * 10 + dy * 5
    };
    let mut frontier = BinaryHeap::from([Reverse((heuristic(start), 0u64, start))]);
    let mut nodes: HashMap<Cell, (u64, Cell)> = HashMap::from([(start, (0, start))]);

    const DIRS: [(i32, i32, u64); 8] = [
        (1, 0, 10),
        (-1, 0, 10),
        (0, 1, 10),
        (0, -1, 10),
        (1, 1, 14),
        (1, -1, 14),
        (-1, 1, 14),
        (-1, -1, 14),
    ];

    for _ in 0..MAX_EXPANSIONS {
        let Reverse((_, cost, current)) = frontier.pop()?;
        if nodes[&current].0 != cost {
            continue;
        }
        if current == goal {
            let mut path = vec![current];
            while let Some(&last) = path.last().filter(|&&last| last != start) {
                path.push(nodes[&last].1);
            }
            path.reverse();
            return Some(path);
        }
        let [cx, cy, cz] = current;
        for (dx, dz, base_cost) in DIRS {
            let (Some(nx), Some(nz)) = (cx.checked_add(dx), cz.checked_add(dz)) else {
                continue;
            };
            for dy in [0, 1, -1, -2, -3] {
                let Some(ny) = cy.checked_add(dy) else {
                    continue;
                };
                let next = [nx, ny, nz];
                if !edge_clear_3d(world, current, next) || !standable(world, next) {
                    continue;
                }
                let step_penalty = match dy {
                    0 => 0,
                    1 => 8,
                    _ => u64::from(dy.unsigned_abs()) * 5,
                };
                let next_cost = cost + base_cost + step_penalty;
                if nodes.get(&next).is_none_or(|&(known, _)| next_cost < known) {
                    nodes.insert(next, (next_cost, current));
                    frontier.push(Reverse((next_cost + heuristic(next), next_cost, next)));
                }
            }
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn flat_path_detours_around_blocked_cells_and_rejects_other_levels() {
        let clear =
            |[x, _, z]: Cell| (0..=2).contains(&x) && (0..=1).contains(&z) && (x, z) != (1, 0);
        assert_eq!(
            flat_path([0, 64, 0], [2, 64, 0], clear),
            Some(vec![
                [0, 64, 0],
                [0, 64, 1],
                [1, 64, 1],
                [2, 64, 1],
                [2, 64, 0],
            ])
        );
        assert!(flat_path([0, 64, 0], [1, 64, 0], clear).is_none());
        assert!(flat_path([0, 64, 0], [2, 65, 0], clear).is_none());
    }
}
