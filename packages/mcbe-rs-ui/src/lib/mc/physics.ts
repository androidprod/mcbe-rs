export type CollisionBox = readonly [number, number, number, number, number, number];
type CollisionWorld = {
  isSolid(x: number, y: number, z: number): boolean;
  collisionBoxes?(x: number, y: number, z: number): readonly CollisionBox[];
};

export type Vec3 = { x: number; y: number; z: number };

export type PlayerBody = {
  /** eye position */
  pos: Vec3;
  vel: Vec3;
  yaw: number;
  pitch: number;
  onGround: boolean;
  sneaking: boolean;
};

const WIDTH = 0.6;
const HEIGHT = 1.8;
const EYE = 1.62;
const GRAVITY = 28;
const JUMP = 9.2;
const MAX_FALL_SPEED = 16;
// Match the Rust drive step over 20 ticks on unobstructed, level ground.
const WALK = 4.317;
const SPRINT = 5.8;
const SNEAK = 1.8;
const EPSILON = 0.0001;
export const FULL_BLOCK: readonly CollisionBox[] = [[0, 0, 0, 1, 1, 1]];
const NO_BOXES: readonly CollisionBox[] = [];

function moveAxis(
  world: CollisionWorld,
  pos: Vec3,
  axis: "x" | "y" | "z",
  delta: number,
): number {
  if (delta === 0) return 0;
  const i = axis === "x" ? 0 : axis === "y" ? 1 : 2;
  const j = (i + 1) % 3;
  const k = (i + 2) % 3;
  const min = [pos.x - WIDTH / 2, pos.y - EYE, pos.z - WIDTH / 2];
  const max = [pos.x + WIDTH / 2, pos.y - EYE + HEIGHT, pos.z + WIDTH / 2];
  const low = min.map((v, dim) => Math.floor(v + (dim === i ? Math.min(0, delta) : 0) - EPSILON));
  const high = max.map((v, dim) => Math.floor(v + (dim === i ? Math.max(0, delta) : 0) + EPSILON));
  let clipped = delta;
  for (let y = low[1]; y <= high[1]; y++) {
    for (let z = low[2]; z <= high[2]; z++) {
      for (let x = low[0]; x <= high[0]; x++) {
        const boxes = world.collisionBoxes?.(x, y, z) ?? (world.isSolid(x, y, z) ? FULL_BLOCK : NO_BOXES);
        const cell = [x, y, z];
        for (const box of boxes) {
          if (max[j] <= cell[j] + box[j] + EPSILON || min[j] >= cell[j] + box[j + 3] - EPSILON ||
              max[k] <= cell[k] + box[k] + EPSILON || min[k] >= cell[k] + box[k + 3] - EPSILON) continue;
          const near = cell[i] + box[i];
          const far = cell[i] + box[i + 3];
          if (delta > 0 && max[i] <= near + EPSILON) {
            clipped = Math.min(clipped, Math.max(0, near - max[i]));
          } else if (delta < 0 && min[i] >= far - EPSILON) {
            clipped = Math.max(clipped, Math.min(0, far - min[i]));
          }
        }
      }
    }
  }
  pos[axis] += clipped;
  return clipped;
}

export type MoveInput = {
  forward: number;
  strafe: number;
  jump: boolean;
  sneak: boolean;
  sprint: boolean;
};

export function movementDirection(forward: number, strafe: number, yaw: number) {
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const x = strafe * cos - forward * sin;
  const z = -strafe * sin - forward * cos;
  const length = Math.max(1, Math.hypot(x, z));
  return { x: x / length, z: z / length };
}

export function stepPlayer(
  world: CollisionWorld & { spawnPoint(): Vec3 },
  body: PlayerBody,
  input: MoveInput,
  dt: number,
): boolean {
  if (dt <= 0) return false;
  const speed = input.sneak ? SNEAK : input.sprint ? SPRINT : WALK;
  const { x: wishX, z: wishZ } = movementDirection(input.forward, input.strafe, body.yaw);

  body.vel.x = wishX * speed;
  body.vel.z = wishZ * speed;
  body.vel.y = Math.max(-MAX_FALL_SPEED, body.vel.y - GRAVITY * dt);
  body.sneaking = input.sneak;

  const jumped = input.jump && body.onGround;
  if (jumped) {
    body.vel.y = JUMP;
    body.onGround = false;
  }

  const dx = body.vel.x * dt;
  const dz = body.vel.z * dt;
  const start = { ...body.pos };
  let movedX = moveAxis(world, body.pos, "x", dx);
  let movedZ = moveAxis(world, body.pos, "z", dz);
  if (body.onGround && (Math.abs(movedX - dx) > EPSILON || Math.abs(movedZ - dz) > EPSILON)) {
    const step = { ...start };
    const up = moveAxis(world, step, "y", 0.6);
    const stepX = moveAxis(world, step, "x", dx);
    const stepZ = moveAxis(world, step, "z", dz);
    if (up > EPSILON && Math.hypot(stepX, stepZ) > Math.hypot(movedX, movedZ) + EPSILON) {
      moveAxis(world, step, "y", -up);
      body.pos = step;
      movedX = stepX;
      movedZ = stepZ;
    }
  }
  body.vel.x = movedX / dt;
  body.vel.z = movedZ / dt;
  const wishY = body.vel.y * dt;
  const movedY = moveAxis(world, body.pos, "y", wishY);
  if (Math.abs(movedY - wishY) > 1e-8) {
    if (body.vel.y < 0) {
      body.onGround = true;
    }
    body.vel.y = 0;
  } else {
    body.onGround = false;
  }

  // prevent falling forever
  if (body.pos.y < -20) {
    const spawn = world.spawnPoint();
    body.pos = { ...spawn };
    body.vel = { x: 0, y: 0, z: 0 };
    body.onGround = false;
  }

  return jumped;
}

export function lookDirection(yaw: number, pitch: number): Vec3 {
  return {
    x: -Math.sin(yaw) * Math.cos(pitch),
    y: Math.sin(pitch),
    z: -Math.cos(yaw) * Math.cos(pitch),
  };
}

export type Hit = {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  distance: number;
};

/** Bedrock face numbers, from the ray's outward block-face normal. */
export function blockFace({ nx, ny, nz }: Pick<Hit, "nx" | "ny" | "nz">): number | null {
  if (ny) return ny > 0 ? 1 : 0;
  if (nz) return nz > 0 ? 3 : 2;
  if (nx) return nx > 0 ? 5 : 4;
  return null;
}

/** DDA voxel raycast from eye through look direction. */
export function raycast(
  world: CollisionWorld,
  origin: Vec3,
  yaw: number,
  pitch: number,
  maxDist = 5,
): Hit | null {
  const { x: dx, y: dy, z: dz } = lookDirection(yaw, pitch);

  let x = Math.floor(origin.x);
  let y = Math.floor(origin.y);
  let z = Math.floor(origin.z);

  const stepX = dx > 0 ? 1 : dx < 0 ? -1 : 0;
  const stepY = dy > 0 ? 1 : dy < 0 ? -1 : 0;
  const stepZ = dz > 0 ? 1 : dz < 0 ? -1 : 0;

  const tDeltaX = stepX === 0 ? Infinity : Math.abs(1 / dx);
  const tDeltaY = stepY === 0 ? Infinity : Math.abs(1 / dy);
  const tDeltaZ = stepZ === 0 ? Infinity : Math.abs(1 / dz);

  let tMaxX =
    stepX === 0
      ? Infinity
      : ((stepX > 0 ? x + 1 - origin.x : origin.x - x) / Math.abs(dx)) || 0;
  let tMaxY =
    stepY === 0
      ? Infinity
      : ((stepY > 0 ? y + 1 - origin.y : origin.y - y) / Math.abs(dy)) || 0;
  let tMaxZ =
    stepZ === 0
      ? Infinity
      : ((stepZ > 0 ? z + 1 - origin.z : origin.z - z) / Math.abs(dz)) || 0;

  let nx = 0;
  let ny = 0;
  let nz = 0;
  let dist = 0;

  for (let i = 0; i < 64; i++) {
    if (world.isSolid(x, y, z)) {
      return { x, y, z, nx, ny, nz, distance: dist };
    }
    if (tMaxX < tMaxY) {
      if (tMaxX < tMaxZ) {
        dist = tMaxX;
        if (dist > maxDist) return null;
        x += stepX;
        tMaxX += tDeltaX;
        nx = -stepX;
        ny = 0;
        nz = 0;
      } else {
        dist = tMaxZ;
        if (dist > maxDist) return null;
        z += stepZ;
        tMaxZ += tDeltaZ;
        nx = 0;
        ny = 0;
        nz = -stepZ;
      }
    } else if (tMaxY < tMaxZ) {
      dist = tMaxY;
      if (dist > maxDist) return null;
      y += stepY;
      tMaxY += tDeltaY;
      nx = 0;
      ny = -stepY;
      nz = 0;
    } else {
      dist = tMaxZ;
      if (dist > maxDist) return null;
      z += stepZ;
      tMaxZ += tDeltaZ;
      nx = 0;
      ny = 0;
      nz = -stepZ;
    }
  }
  return null;
}
