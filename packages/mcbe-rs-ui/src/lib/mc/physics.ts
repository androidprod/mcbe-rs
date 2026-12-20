export type CollisionBox = readonly [number, number, number, number, number, number];
export type CollisionWorld = {
  isSolid(x: number, y: number, z: number): boolean;
  collisionBoxes?(x: number, y: number, z: number): readonly CollisionBox[];
  targetBoxes?(x: number, y: number, z: number): readonly CollisionBox[] | null;
  isLiquidAt?(x: number, y: number, z: number): "water" | "lava" | null;
  isClimbable?(x: number, y: number, z: number): boolean;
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
  swimming?: boolean;
  crawling?: boolean;
  eyeHeight?: number;
  inLiquid?: "water" | "lava" | null;
  climbing?: boolean;
};

export const WIDTH = 0.6;
export const STANDING_HEIGHT = 1.8;
export const SNEAKING_HEIGHT = 1.5;
export const SWIM_CRAWL_HEIGHT = 0.6;
export const STANDING_EYE = 1.62;
export const SNEAKING_EYE = 1.27;
export const SWIM_CRAWL_EYE = 0.4;
const GRAVITY = 28;
const JUMP = 9.2;
const MAX_FALL_SPEED = 16;
// Match the Rust drive step over 20 ticks on unobstructed, level ground.
const WALK = 4.317;
const SPRINT = 5.8;
const SNEAK = 1.8;
const CRAWL = 1.3;
const WATER_SPEED = 2.4;
const SWIM_SPEED = 4.5;
const LAVA_SPEED = 1.35;
const EPSILON = 0.0001;
export const FULL_BLOCK: readonly CollisionBox[] = [[0, 0, 0, 1, 1, 1]];
const NO_BOXES: readonly CollisionBox[] = [];

export function playerAabb(body: PlayerBody): CollisionBox {
  const prone = Boolean(body.swimming || body.crawling);
  const eye = body.eyeHeight ?? (prone ? SWIM_CRAWL_EYE : body.sneaking ? SNEAKING_EYE : STANDING_EYE);
  const h = prone ? SWIM_CRAWL_HEIGHT : body.sneaking ? SNEAKING_HEIGHT : STANDING_HEIGHT;
  const feetY = body.pos.y - eye;
  return [
    body.pos.x - WIDTH / 2,
    feetY,
    body.pos.z - WIDTH / 2,
    body.pos.x + WIDTH / 2,
    feetY + h,
    body.pos.z + WIDTH / 2,
  ];
}

function boxesAt(world: CollisionWorld, x: number, y: number, z: number): readonly CollisionBox[] {
  return world.collisionBoxes?.(x, y, z) ?? (world.isSolid(x, y, z) ? FULL_BLOCK : NO_BOXES);
}

function aabbOverlapsWorld(
  world: CollisionWorld,
  x: number,
  feetY: number,
  z: number,
  height: number,
): boolean {
  const minX = x - WIDTH / 2 + EPSILON;
  const maxX = x + WIDTH / 2 - EPSILON;
  const minY = feetY + EPSILON;
  const maxY = feetY + height - EPSILON;
  const minZ = z - WIDTH / 2 + EPSILON;
  const maxZ = z + WIDTH / 2 - EPSILON;

  // Include y - 1 to cover 1.5-tall blocks such as fences, fence gates, and walls.
  for (let by = Math.floor(minY) - 1; by <= Math.floor(maxY); by++) {
    for (let bz = Math.floor(minZ); bz <= Math.floor(maxZ); bz++) {
      for (let bx = Math.floor(minX); bx <= Math.floor(maxX); bx++) {
        for (const box of boxesAt(world, bx, by, bz)) {
          if (
            maxX > bx + box[0] &&
            minX < bx + box[3] &&
            maxY > by + box[1] &&
            minY < by + box[4] &&
            maxZ > bz + box[2] &&
            minZ < bz + box[5]
          ) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

function hasGroundBelow(
  world: CollisionWorld,
  x: number,
  feetY: number,
  z: number,
): boolean {
  const minX = x - WIDTH / 2 + EPSILON;
  const maxX = x + WIDTH / 2 - EPSILON;
  const minZ = z - WIDTH / 2 + EPSILON;
  const maxZ = z + WIDTH / 2 - EPSILON;
  const lowY = Math.floor(feetY - 0.6 - EPSILON) - 1;
  const highY = Math.floor(feetY);

  for (let by = highY; by >= lowY; by--) {
    for (let bz = Math.floor(minZ); bz <= Math.floor(maxZ); bz++) {
      for (let bx = Math.floor(minX); bx <= Math.floor(maxX); bx++) {
        for (const box of boxesAt(world, bx, by, bz)) {
          if (
            maxX > bx + box[0] &&
            minX < bx + box[3] &&
            maxZ > bz + box[2] &&
            minZ < bz + box[5]
          ) {
            const top = by + box[4];
            if (top >= feetY - 0.6 - 0.01 && top <= feetY + 0.05) {
              return true;
            }
          }
        }
      }
    }
  }
  return false;
}

function moveAxis(
  world: CollisionWorld,
  pos: Vec3,
  axis: "x" | "y" | "z",
  delta: number,
  height = STANDING_HEIGHT,
  eye = STANDING_EYE,
): number {
  if (delta === 0) return 0;
  const i = axis === "x" ? 0 : axis === "y" ? 1 : 2;
  const j = (i + 1) % 3;
  const k = (i + 2) % 3;
  const min = [pos.x - WIDTH / 2, pos.y - eye, pos.z - WIDTH / 2];
  const max = [pos.x + WIDTH / 2, pos.y - eye + height, pos.z + WIDTH / 2];
  const low = min.map((v, dim) => Math.floor(v + (dim === i ? Math.min(0, delta) : 0) - EPSILON) - (dim === 1 ? 1 : 0));
  const high = max.map((v, dim) => Math.floor(v + (dim === i ? Math.max(0, delta) : 0) + EPSILON));
  let clipped = delta;
  for (let y = low[1]; y <= high[1]; y++) {
    for (let z = low[2]; z <= high[2]; z++) {
      for (let x = low[0]; x <= high[0]; x++) {
        const boxes = boxesAt(world, x, y, z);
        const cell = [x, y, z];
        for (const box of boxes) {
          if (max[j] <= cell[j] + box[j] + EPSILON || min[j] >= cell[j] + box[j + 3] - EPSILON ||
              max[k] <= cell[k] + box[k] + EPSILON || min[k] >= cell[k] + box[k + 3] - EPSILON) continue;
          const near = cell[i] + box[i];
          const far = cell[i] + box[i + 3];
          if (delta > 0 && max[i] <= near + EPSILON) {
            const dist = near - max[i];
            clipped = Math.min(clipped, Math.max(0, dist > 1e-5 ? dist - 1e-5 : dist));
          } else if (delta < 0 && min[i] >= far - EPSILON) {
            const dist = far - min[i];
            // Land on the support surface; the horizontal clearance must not lift the feet.
            clipped = Math.max(clipped, Math.min(0, axis !== "y" && dist < -1e-5 ? dist + 1e-5 : dist));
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
  crawl?: boolean;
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

  const prevEye = body.eyeHeight ?? STANDING_EYE;
  const feetY = body.pos.y - prevEye;

  const bx = Math.floor(body.pos.x);
  const bz = Math.floor(body.pos.z);
  const liquid =
    world.isLiquidAt?.(bx, Math.floor(feetY + 0.15), bz) ??
    world.isLiquidAt?.(bx, Math.floor(feetY + 0.55), bz) ??
    null;

  const standingBlocked = aabbOverlapsWorld(world, body.pos.x, feetY, body.pos.z, STANDING_HEIGHT);
  const sneakingBlocked =
    standingBlocked && aabbOverlapsWorld(world, body.pos.x, feetY, body.pos.z, SNEAKING_HEIGHT);
  const crawlingClear = !aabbOverlapsWorld(world, body.pos.x, feetY, body.pos.z, SWIM_CRAWL_HEIGHT);

  const waterAtHead = world.isLiquidAt?.(bx, Math.floor(feetY + 0.75), bz) === "water";
  const swimming =
    liquid === "water" &&
    ((input.sprint && input.forward > 0) ||
      (Boolean(body.swimming) && (input.forward > 0 || waterAtHead || (standingBlocked && crawlingClear))));
  const ceilingForcesCrawl = !swimming && sneakingBlocked && crawlingClear;
  const crawling = !swimming && !liquid && (ceilingForcesCrawl || Boolean(input.crawl));
  const ceilingForcesSneak = !swimming && !crawling && !input.sneak && standingBlocked && !sneakingBlocked;
  const effectiveSneak = !swimming && !crawling && (input.sneak || ceilingForcesSneak);

  const prone = swimming || crawling;
  const hitboxHeight = prone ? SWIM_CRAWL_HEIGHT : effectiveSneak ? SNEAKING_HEIGHT : STANDING_HEIGHT;
  const targetEye = prone ? SWIM_CRAWL_EYE : effectiveSneak ? SNEAKING_EYE : STANDING_EYE;
  const nextEye =
    Math.abs(targetEye - prevEye) < 0.002
      ? targetEye
      : prevEye + (targetEye - prevEye) * Math.min(1, dt * 16);
  body.eyeHeight = nextEye;
  body.pos.y = feetY + nextEye;
  body.sneaking = effectiveSneak;
  body.swimming = swimming;
  body.crawling = crawling;

  const climbing =
    !liquid &&
    !crawling &&
    Boolean(
      world.isClimbable?.(bx, Math.floor(feetY + 0.15), bz) ||
        world.isClimbable?.(bx, Math.floor(feetY + 0.9), bz),
    );
  body.inLiquid = liquid;
  body.climbing = climbing;

  const speed = liquid === "lava"
    ? LAVA_SPEED
    : swimming
      ? SWIM_SPEED
      : liquid === "water"
        ? WATER_SPEED
        : crawling
          ? CRAWL
          : effectiveSneak
            ? SNEAK
            : input.sprint
              ? SPRINT
              : WALK;
  const { x: wishX, z: wishZ } = movementDirection(input.forward, input.strafe, body.yaw);

  body.vel.x = wishX * speed;
  body.vel.z = wishZ * speed;

  let jumped = false;
  if (swimming) {
    const look = lookDirection(body.yaw, body.pitch);
    if (input.jump) {
      body.vel.y = 3.2;
    } else if (input.sneak) {
      body.vel.y = -3.0;
    } else if (input.forward > 0) {
      body.vel.y = look.y * SWIM_SPEED * input.forward;
    } else {
      body.vel.y *= Math.max(0, 1 - 6 * dt);
    }
    body.onGround = false;
  } else if (liquid) {
    const buoyGravity = liquid === "lava" ? GRAVITY * 0.14 : GRAVITY * 0.2;
    const sinkCap = liquid === "lava" ? -1.4 : -2.6;
    if (input.jump) {
      body.vel.y = liquid === "lava" ? 1.8 : 2.8;
    } else if (effectiveSneak) {
      body.vel.y = Math.max(sinkCap, body.vel.y - GRAVITY * 0.38 * dt);
    } else {
      body.vel.y = Math.max(sinkCap, body.vel.y - buoyGravity * dt);
    }
    body.onGround = false;
  } else if (climbing) {
    if (input.jump || input.forward > 0) {
      body.vel.y = 2.4;
    } else if (effectiveSneak) {
      body.vel.y = 0;
    } else {
      body.vel.y = Math.max(-1.8, body.vel.y - GRAVITY * 0.35 * dt);
    }
  } else {
    body.vel.y = Math.max(-MAX_FALL_SPEED, body.vel.y - GRAVITY * dt);
    jumped = input.jump && body.onGround && !ceilingForcesCrawl;
    if (jumped) {
      body.vel.y = JUMP;
      body.onGround = false;
    }
  }

  let dx = body.vel.x * dt;
  let dz = body.vel.z * dt;
  if (body.onGround && effectiveSneak && !jumped && !liquid && !climbing) {
    const curFeetY = body.pos.y - nextEye;
    if (dx !== 0 && !hasGroundBelow(world, body.pos.x + dx, curFeetY, body.pos.z)) {
      dx = 0;
    }
    if (dz !== 0 && !hasGroundBelow(world, body.pos.x + dx, curFeetY, body.pos.z + dz)) {
      dz = 0;
    }
  }

  const wishY = body.vel.y * dt;
  let movedY: number;
  let movedX: number;
  let movedZ: number;
  const xFirst = Math.abs(dx) >= Math.abs(dz);

  if (wishY > 0) {
    // Official Minecraft order when rising/jumping: resolve Y FIRST so jumping
    // diagonally onto a ledge clears the block top before sweeping X/Z.
    movedY = moveAxis(world, body.pos, "y", wishY, hitboxHeight, nextEye);
    if (xFirst) {
      movedX = moveAxis(world, body.pos, "x", dx, hitboxHeight, nextEye);
      movedZ = moveAxis(world, body.pos, "z", dz, hitboxHeight, nextEye);
    } else {
      movedZ = moveAxis(world, body.pos, "z", dz, hitboxHeight, nextEye);
      movedX = moveAxis(world, body.pos, "x", dx, hitboxHeight, nextEye);
    }
  } else {
    const start = { ...body.pos };
    if (xFirst) {
      movedX = moveAxis(world, body.pos, "x", dx, hitboxHeight, nextEye);
      movedZ = moveAxis(world, body.pos, "z", dz, hitboxHeight, nextEye);
    } else {
      movedZ = moveAxis(world, body.pos, "z", dz, hitboxHeight, nextEye);
      movedX = moveAxis(world, body.pos, "x", dx, hitboxHeight, nextEye);
    }
    if (body.onGround && (Math.abs(movedX - dx) > EPSILON || Math.abs(movedZ - dz) > EPSILON)) {
      const step = { ...start };
      const up = moveAxis(world, step, "y", 0.6, hitboxHeight, nextEye);
      const stepX = xFirst
        ? moveAxis(world, step, "x", dx, hitboxHeight, nextEye)
        : 0;
      const stepZ = moveAxis(world, step, "z", dz, hitboxHeight, nextEye);
      const finalStepX = xFirst
        ? stepX
        : moveAxis(world, step, "x", dx, hitboxHeight, nextEye);
      if (up > EPSILON && Math.hypot(finalStepX, stepZ) > Math.hypot(movedX, movedZ) + EPSILON) {
        const canStepWithoutDrop =
          !effectiveSneak || hasGroundBelow(world, step.x, step.y - nextEye, step.z);
        if (canStepWithoutDrop) {
          moveAxis(world, step, "y", -up, hitboxHeight, nextEye);
          body.pos = step;
          movedX = finalStepX;
          movedZ = stepZ;
        }
      }
    }
    movedY = moveAxis(world, body.pos, "y", wishY, hitboxHeight, nextEye);
  }
  body.vel.x = movedX / dt;
  body.vel.z = movedZ / dt;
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
    body.eyeHeight = STANDING_EYE;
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
  box?: CollisionBox;
};

/** Bedrock face numbers, from the ray's outward block-face normal. */
export function blockFace({ nx, ny, nz }: Pick<Hit, "nx" | "ny" | "nz">): number | null {
  if (ny) return ny > 0 ? 1 : 0;
  if (nz) return nz > 0 ? 3 : 2;
  if (nx) return nx > 0 ? 5 : 4;
  return null;
}

/** Click coordinates relative to the targeted block cell, before origin rebasing. */
export function blockClick(hit: Hit, eye: Vec3, yaw: number, pitch: number): [number, number, number] {
  const look = lookDirection(yaw, pitch);
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const box = hit.box;
  return [
    hit.nx
      ? box
        ? hit.nx > 0
          ? box[3]
          : box[0]
        : (hit.nx + 1) / 2
      : clamp(eye.x + look.x * hit.distance - hit.x),
    hit.ny
      ? box
        ? hit.ny > 0
          ? box[4]
          : box[1]
        : (hit.ny + 1) / 2
      : clamp(eye.y + look.y * hit.distance - hit.y),
    hit.nz
      ? box
        ? hit.nz > 0
          ? box[5]
          : box[2]
        : (hit.nz + 1) / 2
      : clamp(eye.z + look.z * hit.distance - hit.z),
  ];
}

function intersectSubBox(
  origin: Vec3,
  dx: number,
  dy: number,
  dz: number,
  wx: number,
  wy: number,
  wz: number,
  box: CollisionBox,
  fallbackNx: number,
  fallbackNy: number,
  fallbackNz: number,
): { distance: number; nx: number; ny: number; nz: number } | null {
  const minX = wx + box[0];
  const minY = wy + box[1];
  const minZ = wz + box[2];
  const maxX = wx + box[3];
  const maxY = wy + box[4];
  const maxZ = wz + box[5];

  let tMin = 0;
  let tMax = Infinity;
  let nx = fallbackNx;
  let ny = fallbackNy;
  let nz = fallbackNz;

  const axes: readonly [number, number, number, number, number, number, number][] = [
    [origin.x, dx, minX, maxX, 1, 0, 0],
    [origin.y, dy, minY, maxY, 0, 1, 0],
    [origin.z, dz, minZ, maxZ, 0, 0, 1],
  ];

  for (const [o, d, lo, hi, ax, ay, az] of axes) {
    if (Math.abs(d) < 1e-8) {
      if (o < lo || o > hi) return null;
      continue;
    }
    const inv = 1 / d;
    let t1 = (lo - o) * inv;
    let t2 = (hi - o) * inv;
    let s = -1;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      s = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      nx = ax * s;
      ny = ay * s;
      nz = az * s;
    }
    if (t2 < tMax) {
      tMax = t2;
    }
    if (tMin > tMax) return null;
  }

  return { distance: tMin, nx, ny, nz };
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
    if (world.targetBoxes) {
      const boxes = world.targetBoxes(x, y, z);
      if (boxes && boxes.length > 0) {
        let best: Hit | null = null;
        for (const box of boxes) {
          const sub = intersectSubBox(origin, dx, dy, dz, x, y, z, box, nx, ny, nz);
          if (!sub || sub.distance > maxDist) continue;
          if (!best || sub.distance < best.distance) {
            best = {
              x,
              y,
              z,
              nx: sub.nx,
              ny: sub.ny,
              nz: sub.nz,
              distance: sub.distance,
              box,
            };
          }
        }
        if (best) return best;
      }
    } else if (world.isSolid(x, y, z)) {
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

/**
 * Bedrock-style downward bridge-placement helper: when looking downward past
 * the edge of the block under the player's feet, target the side face of that
 * supporting block facing the player's horizontal look direction so blocks can
 * be bridged continuously without turning around.
 */
export function bridgePlaceTarget(
  world: CollisionWorld,
  body: Pick<PlayerBody, "pos" | "yaw" | "pitch" | "eyeHeight">,
): Hit | null {
  // Negative pitch looks downward in this renderer (`lookDirection.y = sin(pitch)`).
  if (body.pitch > -0.22) return null;
  const eyeHeight = body.eyeHeight ?? STANDING_EYE;
  const feetY = body.pos.y - eyeHeight;
  const by = Math.floor(feetY - 0.05);
  const bx = Math.floor(body.pos.x);
  const bz = Math.floor(body.pos.z);

  const lx = -Math.sin(body.yaw);
  const lz = -Math.cos(body.yaw);
  const nx = Math.abs(lx) >= Math.abs(lz) ? (lx >= 0 ? 1 : -1) : 0;
  const nz = nx === 0 ? (lz >= 0 ? 1 : -1) : 0;

  // Prefer the block directly under feet; if already stepping slightly over the
  // edge into air, check the block one step behind along the look axis.
  const candidates: Array<[number, number]> = [
    [bx, bz],
    [bx - nx, bz - nz],
  ];
  for (const [sx, sz] of candidates) {
    if (!world.isSolid(sx, by, sz)) continue;
    const tx = sx + nx;
    const tz = sz + nz;
    if (world.isSolid(tx, by, tz)) continue;
    const faceX = sx + 0.5 + nx * 0.5;
    const faceY = by + 0.5;
    const faceZ = sz + 0.5 + nz * 0.5;
    const distance = Math.hypot(
      faceX - body.pos.x,
      faceY - body.pos.y,
      faceZ - body.pos.z,
    );
    if (distance <= 4.5) {
      return { x: sx, y: by, z: sz, nx, ny: 0, nz, distance };
    }
  }
  return null;
}
