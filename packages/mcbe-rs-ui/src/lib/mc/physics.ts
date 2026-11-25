import type { VoxelWorld } from "./world";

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
const WALK = 4.4;
const SPRINT = 5.8;
const SNEAK = 1.8;

function feetY(eyeY: number): number {
  return eyeY - EYE;
}

function collides(world: VoxelWorld, x: number, y: number, z: number): boolean {
  const minX = Math.floor(x - WIDTH / 2);
  const maxX = Math.floor(x + WIDTH / 2);
  const minY = Math.floor(y);
  const maxY = Math.floor(y + HEIGHT - 0.01);
  const minZ = Math.floor(z - WIDTH / 2);
  const maxZ = Math.floor(z + WIDTH / 2);
  for (let by = minY; by <= maxY; by++) {
    for (let bx = minX; bx <= maxX; bx++) {
      for (let bz = minZ; bz <= maxZ; bz++) {
        if (world.isSolid(bx, by, bz)) return true;
      }
    }
  }
  return false;
}

function moveAxis(
  world: VoxelWorld,
  pos: Vec3,
  axis: "x" | "y" | "z",
  delta: number,
): number {
  if (delta === 0) return 0;
  const next = { ...pos };
  next[axis] += delta;
  const feet = feetY(next.y);
  const probe = { x: next.x, y: feet, z: next.z };
  if (axis === "y") {
    if (!collides(world, probe.x, probe.y, probe.z)) {
      pos.y = next.y;
      return delta;
    }

    // Resolve against the actual block face that was crossed. The previous
    // implementation only returned zero and later used ceil(), which could
    // leave the player floating or inside a block on uneven terrain.
    const minX = Math.floor(probe.x - WIDTH / 2);
    const maxX = Math.floor(probe.x + WIDTH / 2);
    const minZ = Math.floor(probe.z - WIDTH / 2);
    const maxZ = Math.floor(probe.z + WIDTH / 2);
    if (delta < 0) {
      let landing = -Infinity;
      for (let by = Math.floor(feet); by <= Math.floor(feet + HEIGHT); by++) {
        for (let bx = minX; bx <= maxX; bx++) {
          for (let bz = minZ; bz <= maxZ; bz++) {
            if (world.isSolid(bx, by, bz) && by + 1 <= feetY(pos.y) + 0.001) {
              landing = Math.max(landing, by + 1);
            }
          }
        }
      }
      if (landing > -Infinity) pos.y = landing + EYE;
    } else {
      let ceiling = Infinity;
      for (let by = Math.floor(feet); by <= Math.floor(feet + HEIGHT); by++) {
        for (let bx = minX; bx <= maxX; bx++) {
          for (let bz = minZ; bz <= maxZ; bz++) {
            if (world.isSolid(bx, by, bz) && by >= feetY(pos.y) + HEIGHT - 0.001) {
              ceiling = Math.min(ceiling, by);
            }
          }
        }
      }
      if (ceiling < Infinity) pos.y = ceiling - HEIGHT + EYE;
    }
    return 0;
  }
  if (!collides(world, probe.x, probe.y, probe.z)) {
    pos[axis] = next[axis];
    return delta;
  }
  // step-up one block when moving horizontally
  if (!collides(world, probe.x, probe.y + 1, probe.z) &&
      !collides(world, pos.x, feetY(pos.y) + 1, pos.z)) {
    pos.y += 1;
    pos[axis] = next[axis];
    return delta;
  }
  return 0;
}

export type MoveInput = {
  forward: number;
  strafe: number;
  jump: boolean;
  sneak: boolean;
  sprint: boolean;
};

export function stepPlayer(
  world: VoxelWorld,
  body: PlayerBody,
  input: MoveInput,
  dt: number,
): void {
  const speed = input.sneak ? SNEAK : input.sprint ? SPRINT : WALK;
  const sin = Math.sin(body.yaw);
  const cos = Math.cos(body.yaw);
  const wishX = input.strafe * cos - input.forward * sin;
  const wishZ = -input.strafe * sin - input.forward * cos;
  const len = Math.hypot(wishX, wishZ);
  const nx = len > 0 ? (wishX / len) * speed : 0;
  const nz = len > 0 ? (wishZ / len) * speed : 0;

  body.vel.x = nx;
  body.vel.z = nz;
  body.vel.y -= GRAVITY * dt;
  body.sneaking = input.sneak;

  if (input.jump && body.onGround) {
    body.vel.y = JUMP;
    body.onGround = false;
  }

  moveAxis(world, body.pos, "x", body.vel.x * dt);
  moveAxis(world, body.pos, "z", body.vel.z * dt);
  const movedY = moveAxis(world, body.pos, "y", body.vel.y * dt);
  if (movedY === 0) {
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
  }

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

/** DDA voxel raycast from eye through look direction. */
export function raycast(
  world: VoxelWorld,
  origin: Vec3,
  yaw: number,
  pitch: number,
  maxDist = 5,
): Hit | null {
  const dx = -Math.sin(yaw) * Math.cos(pitch);
  const dy = -Math.sin(pitch);
  const dz = -Math.cos(yaw) * Math.cos(pitch);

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
