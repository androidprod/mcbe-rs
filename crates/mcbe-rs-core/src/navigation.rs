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
