//! Conservative vertical player physics. World/chunk decoding must supply
//! collision information before this state can be used to send movement.

/// Collision status of a block position. Missing chunks must return `Unknown`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum BlockCollision {
    Air,
    /// No collision box, but may affect motion (for example, climbable vines).
    Passable,
    Solid,
    /// Full horizontal footprint, with the surface one sixteenth below a cube.
    DirtPath,
    BottomSlab,
    TopSlab,
    /// A vanilla state with one or more collision boxes inside this cell.
    Shape(u16),
    Unknown,
}

pub(crate) const PATH_HEIGHT: f32 = 15.0 / 16.0;

/// Upward impulse applied to a standing player when jumping (blocks per tick).
/// The server is authoritative for the real jump; this is only used for local
/// prediction so the bot's simulated position does not freeze mid-jump.
pub(crate) const JUMP_VELOCITY: f32 = 0.42;

impl BlockCollision {
    /// Invoke `visit` for each vertical interval overlapping the player's footprint.
    pub(crate) fn intervals(self, x: f32, z: f32, mut visit: impl FnMut(f32, f32)) -> Option<()> {
        if let Self::Shape(id) = self {
            for &[x0, y0, z0, x1, y1, z1] in crate::registry::boxes(id)? {
                if x + 0.3 > x0 && x - 0.3 < x1 && z + 0.3 > z0 && z - 0.3 < z1 {
                    visit(y0, y1);
                }
            }
        } else {
            let (lo, hi) = self.span()?;
            visit(lo, hi);
        }
        Some(())
    }
    /// Vertical interval occupied over the full horizontal footprint.
    pub(crate) fn span(self) -> Option<(f32, f32)> {
        match self {
            Self::Solid => Some((0.0, 1.0)),
            Self::DirtPath => Some((0.0, PATH_HEIGHT)),
            Self::BottomSlab => Some((0.0, 0.5)),
            Self::TopSlab => Some((0.5, 1.0)),
            _ => None,
        }
    }
}

/// Supplies collision information for the area surrounding the player.
pub trait CollisionWorld {
    fn block(&self, x: i32, y: i32, z: i32) -> BlockCollision;
}

/// Standard standing-player eye offset. Sneaking, swimming and riding require
/// different offsets and are not modeled by the standing physics state.
pub const STANDING_EYE_HEIGHT: f32 = 1.62;

/// The world has not supplied enough block data to advance physics safely.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct MissingCollisionData;

/// Vertical motion of a standing player, measured at the feet in blocks/tick.
/// Horizontal motion, liquids, partial blocks, and special abilities are not
/// modeled yet; this state must not be treated as a complete Bedrock player.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct VerticalMotion {
    pub feet: (f32, f32, f32),
    /// External motion, independent of directional input.
    pub velocity_xz: (f32, f32),
    pub velocity_y: f32,
    pub on_ground: bool,
}

impl VerticalMotion {
    /// Construct a standing physics state from a packet's eye-level position.
    pub fn from_eye_position(position: (f32, f32, f32)) -> Self {
        Self {
            feet: (position.0, position.1 - STANDING_EYE_HEIGHT, position.2),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: false,
        }
    }

    /// Position to report in an eye-level movement packet.
    pub fn eye_position(&self) -> (f32, f32, f32) {
        (self.feet.0, self.feet.1 + STANDING_EYE_HEIGHT, self.feet.2)
    }

    /// Advance one 20 Hz tick, stopping at a known floor surface. If any block
    /// needed for the step is unknown, leave the state unchanged.
    pub fn step(&mut self, world: &impl CollisionWorld) -> Result<(), MissingCollisionData> {
        let (x, y, z) = self.feet;
        if !x.is_finite() || !y.is_finite() || !z.is_finite() || !self.velocity_y.is_finite() {
            return Err(MissingCollisionData);
        }
        let velocity = ((self.velocity_y - 0.08) * 0.98).max(-3.92);
        let next_y = y + velocity;
        let (min_x, max_x) = ((x - 0.3).floor() as i32, (x + 0.3).floor() as i32);
        let (min_z, max_z) = ((z - 0.3).floor() as i32, (z + 0.3).floor() as i32);

        if velocity < 0.0 {
            // Check every block top crossed in this tick, from highest to lowest.
            for block_y in ((next_y.floor() as i32)..=(y.floor() as i32)).rev() {
                let mut landing: Option<f32> = None;
                for block_x in min_x..=max_x {
                    for block_z in min_z..=max_z {
                        match world.block(block_x, block_y, block_z) {
                            BlockCollision::Unknown => {
                                return Err(MissingCollisionData);
                            }
                            BlockCollision::Passable | BlockCollision::Air => continue,
                            block => block
                                .intervals(x - block_x as f32, z - block_z as f32, |_, hi| {
                                    let top = block_y as f32 + hi;
                                    if next_y <= top && top <= y + 0.0001 {
                                        landing = Some(landing.map_or(top, |prev| prev.max(top)));
                                    }
                                })
                                .ok_or(MissingCollisionData)?,
                        }
                    }
                }
                if let Some(top) = landing {
                    self.feet.1 = top;
                    self.velocity_y = 0.0;
                    self.on_ground = true;
                    return Ok(());
                }
            }
        }
        if velocity > 0.0 {
            let head = y + 1.8;
            for ceiling in (head.floor() as i32)..=((next_y + 1.8).floor() as i32) {
                let mut lowest: Option<f32> = None;
                for bx in min_x..=max_x {
                    for bz in min_z..=max_z {
                        match world.block(bx, ceiling, bz) {
                            BlockCollision::Air | BlockCollision::Passable => {}
                            block => {
                                block
                                    .intervals(x - bx as f32, z - bz as f32, |lo, _| {
                                        let bottom = ceiling as f32 + lo;
                                        if head <= bottom && bottom <= next_y + 1.8 {
                                            lowest =
                                                Some(lowest.map_or(bottom, |old| old.min(bottom)));
                                        }
                                    })
                                    .ok_or(MissingCollisionData)?;
                            }
                        }
                    }
                }
                if let Some(bottom) = lowest {
                    self.feet.1 = bottom - 1.8;
                    self.velocity_y = 0.0;
                    self.on_ground = false;
                    return Ok(());
                }
            }
        }
        self.feet.1 = next_y;
        self.velocity_y = velocity;
        self.on_ground = false;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    struct FlatFloor;

    impl CollisionWorld for FlatFloor {
        fn block(&self, _x: i32, y: i32, _z: i32) -> BlockCollision {
            if y <= 0 {
                BlockCollision::Solid
            } else {
                BlockCollision::Air
            }
        }
    }

    #[test]
    fn falling_player_lands_on_a_known_full_block() {
        let mut player = VerticalMotion {
            feet: (0.5, 3.0, 0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: false,
        };
        for _ in 0..30 {
            player.step(&FlatFloor).unwrap();
        }
        assert_eq!(player.feet.1, 1.0);
        assert_eq!(player.velocity_y, 0.0);
        assert!(player.on_ground);
    }

    #[test]
    fn jumping_player_leaves_ground_and_lands_back() {
        let mut player = VerticalMotion {
            feet: (0.5, 1.0, 0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: 0.0,
            on_ground: true,
        };
        player.velocity_y = JUMP_VELOCITY;
        player.on_ground = false;
        let mut rose = false;
        let start_y = player.feet.1;
        for _ in 0..60 {
            player.step(&FlatFloor).unwrap();
            if player.feet.1 > start_y {
                rose = true;
            }
            if player.on_ground {
                break;
            }
        }
        assert!(rose, "jump should lift the player off the ground");
        assert!(player.on_ground, "jumping player should land again");
        assert!(
            (player.feet.1 - start_y).abs() < 0.01,
            "should return to start height"
        );
    }

    #[test]
    fn jumping_through_passable_blocks_does_not_abort() {
        struct FloorWithPassable;
        impl CollisionWorld for FloorWithPassable {
            fn block(&self, _x: i32, y: i32, _z: i32) -> BlockCollision {
                if y <= 0 {
                    BlockCollision::Solid
                } else if y == 2 {
                    BlockCollision::Passable
                } else {
                    BlockCollision::Air
                }
            }
        }
        let mut player = VerticalMotion {
            feet: (0.5, 1.0, 0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: JUMP_VELOCITY,
            on_ground: false,
        };
        let mut rose = false;
        for _ in 0..60 {
            player.step(&FloorWithPassable).unwrap();
            if player.feet.1 > 1.0 {
                rose = true;
            }
            if player.on_ground {
                break;
            }
        }
        assert!(rose);
        assert!(player.on_ground);
        assert!((player.feet.1 - 1.0).abs() < 0.01);
    }

    #[test]
    fn missing_blocks_never_turn_into_invented_ground() {
        struct Missing;
        impl CollisionWorld for Missing {
            fn block(&self, _x: i32, _y: i32, _z: i32) -> BlockCollision {
                BlockCollision::Unknown
            }
        }
        let mut player = VerticalMotion {
            feet: (0.5, 1.02, 0.5),
            velocity_xz: (0.0, 0.0),
            velocity_y: -0.2,
            on_ground: false,
        };
        let before = player;
        assert_eq!(player.step(&Missing), Err(MissingCollisionData));
        assert_eq!(player, before);
    }
}
