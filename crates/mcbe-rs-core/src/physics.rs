//! Conservative vertical player physics. World/chunk decoding must supply
//! collision information before this state can be used to send movement.

/// Collision status of a block position. Missing chunks must return `Unknown`.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum BlockCollision {
    Air,
    /// No collision box, but may affect motion (for example, climbable vines).
    Passable,
    /// A known fluid volume with no solid collision box.
    Fluid,
    Solid,
    /// Full horizontal footprint, with the surface one sixteenth below a cube.
    DirtPath,
    BottomSlab,
    TopSlab,
    /// A vanilla state with one or more collision boxes inside this cell.
    Shape(u16),
    /// A custom/pack/server block state keyed by its V2225 runtime hash.
    Dynamic(u32),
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
        if matches!(self, Self::Air | Self::Passable | Self::Fluid) {
            return Some(());
        }
        if let Self::Shape(id) = self {
            for &[x0, y0, z0, x1, y1, z1] in crate::registry::boxes(id)? {
                if x + PLAYER_HALF_WIDTH > x0
                    && x - PLAYER_HALF_WIDTH < x1
                    && z + PLAYER_HALF_WIDTH > z0
                    && z - PLAYER_HALF_WIDTH < z1
                {
                    visit(y0, y1);
                }
            }
        } else if let Self::Dynamic(hash) = self {
            for [x0, y0, z0, x1, y1, z1] in crate::registry::resolve_collision_boxes(hash)? {
                if x + PLAYER_HALF_WIDTH > x0
                    && x - PLAYER_HALF_WIDTH < x1
                    && z + PLAYER_HALF_WIDTH > z0
                    && z - PLAYER_HALF_WIDTH < z1
                {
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

/// Visit shapes occupying this cell, including the upper half of a known
/// fence or wall in the cell below. Do not invent geometry for missing terrain.
pub(crate) fn cell_intervals(
    world: &impl CollisionWorld,
    [x, y, z]: [i32; 3],
    local_x: f32,
    local_z: f32,
    mut visit: impl FnMut(f32, f32),
) -> Option<()> {
    match world.block(x, y, z) {
        BlockCollision::Air | BlockCollision::Passable | BlockCollision::Fluid => {}
        block => block.intervals(local_x, local_z, &mut visit)?,
    }
    if let Some(below) = y.checked_sub(1)
        && let shape @ (BlockCollision::Shape(_) | BlockCollision::Dynamic(_)) =
            world.block(x, below, z)
    {
        shape.intervals(local_x, local_z, |lo, hi| {
            if hi > 1.0 {
                visit((lo - 1.0).max(0.0), hi - 1.0);
            }
        })?;
    }
    Some(())
}

/// Standard player bounding-box dimensions (Bedrock Edition).
pub const PLAYER_HALF_WIDTH: f32 = 0.3;

/// First and last cells overlapped by the player's half-open horizontal extent.
pub(crate) fn footprint_bounds(center: f32) -> (i32, i32) {
    let first = (center - PLAYER_HALF_WIDTH).floor() as i32;
    let last = (center + PLAYER_HALF_WIDTH).next_down().floor() as i32;
    (first, last.max(first))
}

pub const STANDING_HEIGHT: f32 = 1.8;
pub const SNEAKING_HEIGHT: f32 = 1.5;
pub const SWIMMING_HEIGHT: f32 = 0.6;
pub const CRAWLING_HEIGHT: f32 = 0.6;

/// Standard standing, sneaking, swimming, and crawling player eye offsets (Bedrock Edition).
pub const STANDING_EYE_HEIGHT: f32 = 1.62;
pub const SWIMMING_EYE_HEIGHT: f32 = 0.4;
pub const CRAWLING_EYE_HEIGHT: f32 = 0.4;

/// Advance elytra velocity by one tick from the current view and velocity.
pub(crate) fn glide_velocity((mut x, mut y, mut z): (f32, f32, f32), pitch: f32, yaw: f32) -> (f32, f32, f32) {
    let (sin_pitch, cos_pitch) = pitch.to_radians().sin_cos();
    let (sin_yaw, cos_yaw) = yaw.to_radians().sin_cos();
    let (forward_x, forward_z) = (-sin_yaw, cos_yaw);
    let horizontal_speed = x.hypot(z);
    let lift = cos_pitch * cos_pitch;
    y += lift * 0.06 - 0.08;
    if y < 0.0 && cos_pitch > f32::EPSILON {
        let dive = -y * 0.1 * lift;
        x += forward_x * dive;
        y += dive;
        z += forward_z * dive;
    }
    if sin_pitch < 0.0 && cos_pitch > f32::EPSILON {
        let climb = horizontal_speed * -sin_pitch * 0.04;
        x -= forward_x * climb;
        y += climb * 3.2;
        z -= forward_z * climb;
    }
    if cos_pitch > f32::EPSILON {
        x += (forward_x * horizontal_speed - x) * 0.1;
        z += (forward_z * horizontal_speed - z) * 0.1;
    }
    (x * 0.99, y * 0.98, z * 0.99)
}
pub const SNEAKING_EYE_HEIGHT: f32 = 1.27;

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
        self.eye_position_with_offset(STANDING_EYE_HEIGHT)
    }

    /// Position to report in an eye-level movement packet with explicit eye height offset.
    pub fn eye_position_with_offset(&self, eye_offset: f32) -> (f32, f32, f32) {
        (self.feet.0, self.feet.1 + eye_offset, self.feet.2)
    }

    /// World-space bounding box `[min_x, min_y, min_z, max_x, max_y, max_z]` at current feet.
    pub fn aabb(&self, sneaking: bool) -> [f32; 6] {
        self.aabb_with_height(if sneaking { SNEAKING_HEIGHT } else { STANDING_HEIGHT })
    }

    /// World-space bounding box with an explicit hitbox height (`1.8` standing, `1.5` sneaking, `0.6` swimming/crawling).
    pub fn aabb_with_height(&self, height: f32) -> [f32; 6] {
        [
            self.feet.0 - PLAYER_HALF_WIDTH,
            self.feet.1,
            self.feet.2 - PLAYER_HALF_WIDTH,
            self.feet.0 + PLAYER_HALF_WIDTH,
            self.feet.1 + height,
            self.feet.2 + PLAYER_HALF_WIDTH,
        ]
    }

    /// Advance one 20 Hz tick with explicit hitbox height (`1.8` standing, `1.5` sneaking).
    pub fn step(&mut self, world: &impl CollisionWorld) -> Result<(), MissingCollisionData> {
        self.step_with_height(world, STANDING_HEIGHT)
    }

    /// Advance one 20 Hz tick, stopping at a known floor surface or ceiling using `height`.
    /// If any block needed for the step is unknown, leave the state unchanged.
    pub fn step_with_height(
        &mut self,
        world: &impl CollisionWorld,
        height: f32,
    ) -> Result<(), MissingCollisionData> {
        let (x, y, z) = self.feet;
        if !x.is_finite() || !y.is_finite() || !z.is_finite() || !self.velocity_y.is_finite() {
            return Err(MissingCollisionData);
        }
        let (velocity, next_velocity) = if self.velocity_y > 0.0 {
            (
                self.velocity_y,
                ((self.velocity_y - 0.08) * 0.98).max(-3.92),
            )
        } else {
            let v = ((self.velocity_y - 0.08) * 0.98).max(-3.92);
            (v, v)
        };
        let next_y = y + velocity;
        let (min_x, max_x) = footprint_bounds(x);
        let (min_z, max_z) = footprint_bounds(z);

        if velocity < 0.0 {
            // Check every block top crossed in this tick, from highest to lowest.
            for block_y in ((next_y.floor() as i32)..=(y.floor() as i32)).rev() {
                let mut landing: Option<f32> = None;
                for block_x in min_x..=max_x {
                    for block_z in min_z..=max_z {
                        cell_intervals(world, [block_x, block_y, block_z], x - block_x as f32, z - block_z as f32, |_, hi| {
                                    let top = block_y as f32 + hi;
                                    if next_y <= top && top <= y + 0.0001 {
                                        landing = Some(landing.map_or(top, |prev| prev.max(top)));
                                    }
                                })
                                .ok_or(MissingCollisionData)?;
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
            let head = y + height;
            for ceiling in (head.floor() as i32)..=((next_y + height).floor() as i32) {
                let mut lowest: Option<f32> = None;
                for bx in min_x..=max_x {
                    for bz in min_z..=max_z {
                        cell_intervals(world, [bx, ceiling, bz], x - bx as f32, z - bz as f32, |lo, _| {
                                        let bottom = ceiling as f32 + lo;
                                        if head <= bottom && bottom <= next_y + height {
                                            lowest =
                                                Some(lowest.map_or(bottom, |old| old.min(bottom)));
                                        }
                                    })
                                    .ok_or(MissingCollisionData)?;
                    }
                }
                if let Some(bottom) = lowest {
                    self.feet.1 = bottom - height;
                    self.velocity_y = 0.0;
                    self.on_ground = false;
                    return Ok(());
                }
            }
        }
        self.feet.1 = next_y;
        self.velocity_y = next_velocity;
        self.on_ground = false;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    struct FlatFloor;

    #[test]
    fn touching_the_side_of_a_block_does_not_support_the_player() {
        struct Ledge;
        impl CollisionWorld for Ledge {
            fn block(&self, x: i32, y: i32, _: i32) -> BlockCollision {
                if x >= 0 && y == 0 {
                    BlockCollision::Solid
                } else {
                    BlockCollision::Air
                }
            }
        }
        let mut player = VerticalMotion::from_eye_position((-0.3, 2.62, 0.5));
        player.step(&Ledge).unwrap();
        assert!(!player.on_ground);
        assert!(player.feet.1 < 0.99);
    }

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

    #[test]
    fn elytra_converts_a_level_descent_to_forward_speed() {
        let (x, y, z) = glide_velocity((0.0, 0.0, 0.0), 0.0, 0.0);
        assert_eq!(x, 0.0);
        assert!(y < 0.0 && z > 0.0);
        let (x, _, z) = glide_velocity((0.0, 0.0, 0.0), 0.0, 90.0);
        assert!(x < 0.0 && z.abs() < 0.00001);
    }
}
