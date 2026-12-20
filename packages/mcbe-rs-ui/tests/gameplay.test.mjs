import assert from "node:assert/strict";
import { test } from "node:test";
import { BoxGeometry } from "three";
import { blockClick, blockFace, bridgePlaceTarget, movementDirection, playerAabb, raycast, stepPlayer } from "../src/lib/mc/physics.ts";
import { applyBoxUV, applySkinUV } from "../src/lib/mc/skin.ts";
import { AIR, blockByName, itemTexturePath } from "../src/lib/mc/blocks.ts";
import { buildBlendedBiomeMap, resolveBiomeColors } from "../src/lib/mc/biomeColors.ts";
import { BLOCK_CATALOG } from "../src/lib/mc/blockCatalog.ts";
import {
  DEFAULT_UI_SETTINGS,
  loadUiSettings,
  resetUiSettings,
  saveUiSettings,
} from "../src/lib/mc/settings.ts";
import {
  DEFAULT_KEYBINDINGS,
  findConflicts,
  formatBindCode,
  rebindAction,
} from "../src/lib/mc/keybinds.ts";

const idle = { forward: 0, strafe: 0, jump: false, sneak: false, sprint: false };
const bodyOnFloor = () => ({
  pos: { x: 0.5, y: 2.62, z: 0.5 },
  vel: { x: 0, y: 0, z: 0 },
  yaw: 0,
  pitch: 0,
  onGround: true,
  sneaking: false,
});
const floor = { isSolid: (_x, y) => y === 0 };

test("jump launches from the floor, rejects a midair jump, and lands", () => {
  const body = bodyOnFloor();
  assert.equal(stepPlayer(floor, body, { ...idle, jump: true }, 1 / 60), true);
  assert.equal(body.onGround, false);
  assert.equal(stepPlayer(floor, body, { ...idle, jump: true }, 1 / 60), false);
  for (let tick = 0; tick < 120; tick++) stepPlayer(floor, body, idle, 1 / 60);
  assert.equal(body.onGround, true);
  assert.equal(body.pos.y, 2.62);
});

test("a full-height obstacle cannot be climbed without jumping", () => {
  const body = bodyOnFloor();
  const wall = { isSolid: (_x, y, z) => y === 0 || (y === 1 && z === -1) };
  for (let tick = 0; tick < 30; tick++) {
    stepPlayer(wall, body, { ...idle, forward: 1 }, 1 / 60);
  }
  assert.ok(body.pos.z >= 0.3);
  assert.equal(body.pos.y, 2.62);
});

test("rounding at a floor seam does not stop horizontal movement", () => {
  const body = bodyOnFloor();
  body.pos.y -= 0.00003;
  stepPlayer(floor, body, { ...idle, forward: 1 }, 1 / 60);
  assert.ok(body.pos.z < 0.5);
  assert.equal(body.onGround, true);
});

test("a half slab can be stepped onto without a jump", () => {
  const body = bodyOnFloor();
  const slabs = {
    isSolid: () => false,
    collisionBoxes: (_x, y, z) => {
      if (y === 0) return [[0, 0, 0, 1, 1, 1]];
      return y === 1 && z === -1 ? [[0, 0, 0, 1, 0.5, 1]] : [];
    },
  };
  for (let tick = 0; tick < 10; tick++) {
    stepPlayer(slabs, body, { ...idle, forward: 1 }, 1 / 60);
  }
  assert.ok(body.pos.z < 0);
  assert.ok(Math.abs(body.pos.y - 3.12) < 0.0001);
});

test("camera pitch aims at the ceiling or at a floor face for placement", () => {
  const world = { isSolid: (_x, y) => y === 0 || y === 4 };
  const eye = { x: 0.5, y: 2.5, z: 0.5 };
  const above = raycast(world, eye, 0, Math.PI / 2);
  const below = raycast(world, eye, 0, -Math.PI / 2);
  assert.equal(above.y, 4);
  assert.equal(above.ny, -1);
  assert.equal(blockFace(above), 0);
  assert.equal(below.y, 0);
  assert.equal(below.ny, 1);
  assert.equal(blockFace(below), 1);
  assert.equal(blockFace({ nx: -1, ny: 0, nz: 0 }), 4);
  assert.equal(blockFace({ nx: 1, ny: 0, nz: 0 }), 5);
  assert.equal(blockFace({ nx: 0, ny: 0, nz: 0 }), null);
});

test("placement reports the clicked face and block-relative point without mirroring", () => {
  const eye = { x: 0.25, y: 2.75, z: 0.5 };
  const front = raycast({ isSolid: (_x, _y, z) => z === -2 }, eye, 0, 0);
  assert.deepEqual([front.x, front.y, front.z, blockFace(front)], [0, 2, -2, 3]);
  assert.deepEqual(blockClick(front, eye, 0, 0), [0.25, 0.75, 1]);
  const floor = raycast({ isSolid: (_x, y) => y === 0 }, eye, 0, -Math.PI / 2);
  const point = blockClick(floor, eye, 0, -Math.PI / 2);
  assert.equal(blockFace(floor), 1);
  assert.equal(point[1], 1);
  assert.ok(Math.abs(point[2] - 0.5) < 1e-9);
});

test("turning left or right changes the axis and sign sent to the server", () => {
  assert.equal(movementDirection(1, 0, 0).z, -1);
  assert.equal(movementDirection(1, 0, Math.PI / 2).x, -1);
  assert.equal(movementDirection(1, 0, -Math.PI / 2).x, 1);
});

test("forward and diagonal walking cover the same ground in one second", () => {
  const straight = bodyOnFloor();
  const diagonal = bodyOnFloor();
  const turned = { ...bodyOnFloor(), yaw: Math.PI / 4 };
  for (let tick = 0; tick < 120; tick++) {
    stepPlayer(floor, straight, { ...idle, forward: 1 }, 1 / 120);
    stepPlayer(floor, diagonal, { ...idle, forward: 1, strafe: 1 }, 1 / 120);
    stepPlayer(floor, turned, { ...idle, forward: 1, strafe: 1 }, 1 / 120);
  }
  for (const { pos } of [straight, diagonal, turned]) {
    assert.ok(Math.abs(Math.hypot(pos.x - 0.5, pos.z - 0.5) - 4.317) < 1e-8);
  }
  assert.ok(Math.abs(diagonal.pos.x - 0.5 - 4.317 / Math.SQRT2) < 1e-8);
});

test("modern and legacy skin UVs select a limb face and mirror the legacy left arm", () => {
  const geometry = new BoxGeometry();
  const part = { size: [4, 12, 4], base: [32, 48], legacyMirror: [40, 16] };
  const front = 4 * 4; // +Z, first face vertex
  applySkinUV(geometry, part, false);
  const uv = geometry.getAttribute("uv");
  assert.equal(uv.getX(front), 36 / 64);
  assert.equal(uv.getY(front), 1 - 52 / 64);
  applySkinUV(geometry, part, true);
  assert.equal(uv.getX(front), 48 / 64);
  assert.equal(uv.getY(front), 1 - 20 / 32);
  assert.ok(uv.getX(front) > uv.getX(front + 1));
  geometry.dispose();
});

test("pack UVs use the model atlas dimensions without assuming a player skin", () => {
  const geometry = new BoxGeometry();
  applyBoxUV(geometry, [4, 6, 4], [0, 16], 64, 32);
  const uv = geometry.getAttribute("uv");
  assert.equal(uv.getX(16), 4 / 64);
  assert.equal(uv.getY(16), 1 - 20 / 32);
  geometry.dispose();
});

test("blockByName and itemTexturePath resolve Bedrock block and item names", () => {
  assert.equal(AIR, 0);
  assert.equal(blockByName("minecraft:water"), 15);
  assert.equal(blockByName("minecraft:deepslate_diamond_ore"), 73);
  assert.equal(blockByName("minecraft:cherry_slab"), 69);
  assert.equal(itemTexturePath("minecraft:cooked_beef"), "/mc-textures/items/beef_cooked.png");
  assert.equal(itemTexturePath("minecraft:golden_apple"), "/mc-textures/items/apple_golden.png");
  assert.equal(itemTexturePath("minecraft:stone", "minecraft:stone"), "/mc-textures/blocks/stone.png");
});

test("shape-aware raycast misses upper half of a bottom slab and hits its 0.5 top face", () => {
  const slabWorld = {
    isSolid: (x, y, z) => x === 0 && y === 1 && z === -2,
    targetBoxes: (x, y, z) => (x === 0 && y === 1 && z === -2 ? [[0, 0, 0, 1, 0.5, 1]] : null),
  };
  // Horizontal ray passing through the empty upper half (y = 1.75) misses the slab.
  const miss = raycast(slabWorld, { x: 0.5, y: 1.75, z: 0.5 }, 0, 0, 5);
  assert.equal(miss, null);

  // Pitch down toward the top surface of the bottom slab at (0.5, 1.5, -1.5).
  const dx = 0;
  const dy = -0.25;
  const dz = -2;
  const pitch = Math.atan2(dy, Math.hypot(dx, dz));
  const hit = raycast(slabWorld, { x: 0.5, y: 1.75, z: 0.5 }, 0, pitch, 5);
  assert.ok(hit);
  assert.equal(hit.x, 0);
  assert.equal(hit.y, 1);
  assert.equal(hit.z, -2);
  assert.equal(hit.ny, 1);
  assert.deepEqual(hit.box, [0, 0, 0, 1, 0.5, 1]);
  const click = blockClick(hit, { x: 0.5, y: 1.75, z: 0.5 }, 0, pitch);
  assert.equal(click[1], 0.5);
});

test("BLOCK_CATALOG covers vanilla Bedrock blocks with non-empty texture stems", () => {
  const keys = Object.keys(BLOCK_CATALOG);
  assert.ok(keys.length >= 1400, `expected >= 1400 catalog blocks, got ${keys.length}`);
  for (const name of ["oak_stairs", "cobblestone_wall", "chest", "anvil", "deepslate_bricks", "water", "lava"]) {
    const spec = BLOCK_CATALOG[name];
    assert.ok(spec, `missing catalog entry for ${name}`);
    assert.ok(spec[0].length > 0 && spec[1].length > 0 && spec[2].length > 0);
  }
});

test("sneak uses 1.5 hitbox height, prevents ledge falls, and locks crouch under low ceilings", () => {
  const worldWithLedgeAndCeiling = {
    isSolid: (_x, y, z) => y === 0 && z <= 1 && z >= -4,
    collisionBoxes: (_x, y, z) => {
      if (y === 0 && z <= 1 && z >= -4) return [[0, 0, 0, 1, 1, 1]];
      if (y === 2 && z === -2) return [[0, 0.5, 0, 1, 1, 1]]; // ceiling bottom at y=2.5 (1.5 above y=1 floor)
      return [];
    },
    spawnPoint: () => ({ x: 0.5, y: 2.62, z: 0.5 }),
  };

  // Start near z=1.9 edge (floor ends at z=2.0) and try walking +Z while sneaking
  const edgeBody = {
    pos: { x: 0.5, y: 2.62, z: 1.85 },
    vel: { x: 0, y: 0, z: 0 },
    yaw: Math.PI, // facing +Z
    pitch: 0,
    onGround: true,
    sneaking: false,
    eyeHeight: 1.62,
  };
  for (let i = 0; i < 60; i++) {
    stepPlayer(worldWithLedgeAndCeiling, edgeBody, { forward: 1, strafe: 0, jump: false, sneak: true, sprint: false }, 1 / 120);
  }
  assert.ok(edgeBody.pos.z <= 2.31, `expected sneak edge guard to keep player supported, z=${edgeBody.pos.z}`);
  assert.equal(edgeBody.onGround, true);
  assert.ok((edgeBody.eyeHeight ?? 1.62) < 1.35);

  // Under low ceiling (1.5 blocks clear), releasing sneak keeps crouch active until leaving ceiling
  const lowBody = {
    pos: { x: 0.5, y: 2.27, z: -1.5 },
    vel: { x: 0, y: 0, z: 0 },
    yaw: 0,
    pitch: 0,
    onGround: true,
    sneaking: true,
    eyeHeight: 1.27,
  };
  stepPlayer(worldWithLedgeAndCeiling, lowBody, { ...idle, sneak: false }, 1 / 120);
  assert.equal(lowBody.sneaking, true);
  const box = playerAabb(lowBody);
  assert.ok(Math.abs(box[4] - box[1] - 1.5) < 1e-6);
});

test("1.5-tall fence blocks horizontal walking at ground level and in its upper half", () => {
  const fenceWorld = {
    isSolid: () => false,
    collisionBoxes: (x, y, z) => {
      if (y === 0) return [[0, 0, 0, 1, 1, 1]];
      if (x === 0 && y === 1 && z === -1) return [[0.375, 0, 0.375, 0.625, 1.5, 0.625]];
      return [];
    },
    spawnPoint: () => ({ x: 0.5, y: 2.62, z: 0.5 }),
  };

  // Grounded player walking into the fence cannot step up onto 1.5-tall fence.
  const groundBody = bodyOnFloor();
  for (let i = 0; i < 60; i++) {
    stepPlayer(fenceWorld, groundBody, { ...idle, forward: 1 }, 1 / 120);
  }
  assert.ok(groundBody.pos.z >= -0.0751, `expected grounded fence collision, z=${groundBody.pos.z}`);

  // Airborne player at y=2.0 (above fence cell y=1) is still blocked by the fence's 1.5 upper half.
  const airBody = {
    pos: { x: 0.5, y: 3.62, z: 0.2 },
    vel: { x: 0, y: 0, z: 0 },
    yaw: 0,
    pitch: 0,
    onGround: false,
    sneaking: false,
  };
  for (let i = 0; i < 30; i++) {
    stepPlayer(fenceWorld, airBody, { ...idle, forward: 1 }, 1 / 120);
  }
  assert.ok(airBody.pos.z >= -0.0751, `expected upper half of fence to block player, z=${airBody.pos.z}`);
});

test("water swim-up and climbable ladder physics work without falling", () => {
  const poolWorld = {
    isSolid: (_x, y) => y === 0,
    isLiquidAt: (_x, y) => (y >= 1 && y <= 5 ? "water" : null),
    spawnPoint: () => ({ x: 0.5, y: 2.62, z: 0.5 }),
  };
  const swimmer = bodyOnFloor();
  const startY = swimmer.pos.y;
  for (let i = 0; i < 60; i++) {
    stepPlayer(poolWorld, swimmer, { forward: 0, strafe: 0, jump: true, sneak: false, sprint: false }, 1 / 120);
  }
  assert.equal(swimmer.inLiquid, "water");
  assert.ok(swimmer.pos.y > startY + 0.5);

  const ladderWorld = {
    isSolid: (_x, y) => y === 0,
    isClimbable: (x, y, z) => x === 0 && z === 0 && y >= 1 && y <= 5,
    spawnPoint: () => ({ x: 0.5, y: 2.62, z: 0.5 }),
  };
  const climber = bodyOnFloor();
  for (let i = 0; i < 60; i++) {
    stepPlayer(ladderWorld, climber, { forward: 0, strafe: 0, jump: true, sneak: false, sprint: false }, 1 / 120);
  }
  assert.equal(climber.climbing, true);
  assert.ok(climber.pos.y > startY + 0.5);
});

test("Bedrock keybindings support all actions, conflict swapping, and readable formatting", () => {
  assert.equal(DEFAULT_KEYBINDINGS.toggleDebugHud, "F3");
  assert.equal(DEFAULT_KEYBINDINGS.togglePerspective, "F5");
  assert.equal(DEFAULT_KEYBINDINGS.toggleHud, "F1");
  assert.equal(DEFAULT_KEYBINDINGS.pickBlock, "Mouse1");
  assert.equal(DEFAULT_KEYBINDINGS.command, "Slash");

  const { next, swappedWith } = rebindAction(DEFAULT_KEYBINDINGS, "toggleDebugHud", "KeyG");
  assert.equal(next.toggleDebugHud, "KeyG");
  assert.equal(swappedWith, null);

  const swapRes = rebindAction(next, "inventory", "KeyG");
  assert.equal(swapRes.next.inventory, "KeyG");
  assert.equal(swapRes.next.toggleDebugHud, "KeyE");
  assert.equal(swapRes.swappedWith, "toggleDebugHud");
  assert.equal(findConflicts(swapRes.next).size, 0);

  assert.equal(formatBindCode("Mouse0"), "左クリック");
  assert.equal(formatBindCode("ShiftLeft"), "左 Shift");
  assert.equal(formatBindCode("Slash"), "/");
});

test("WebUI settings persist, clamp out-of-range values, and reset via localStorage", () => {
  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };

  assert.deepEqual(loadUiSettings(mockStorage), DEFAULT_UI_SETTINGS);

  saveUiSettings(
    {
      ...DEFAULT_UI_SETTINGS,
      fov: 105,
      sensitivity: 1.8,
      soundVolume: 0.35,
      soundEnabled: false,
      autoJump: false,
      cameraMode: "third_back",
      touchMode: "on",
      touchScale: 1.25,
      toggleSneakMode: true,
    },
    mockStorage,
  );

  const loaded = loadUiSettings(mockStorage);
  assert.equal(loaded.fov, 105);
  assert.equal(loaded.sensitivity, 1.8);
  assert.equal(loaded.soundVolume, 0.35);
  assert.equal(loaded.soundEnabled, false);
  assert.equal(loaded.autoJump, false);
  assert.equal(loaded.cameraMode, "third_back");
  assert.equal(loaded.touchMode, "on");
  assert.equal(loaded.touchScale, 1.25);
  assert.equal(loaded.toggleSneakMode, true);

  // Corrupted or out-of-range values fall back / clamp safely
  mockStorage.setItem("mcbe-rs.ui-settings.v1", JSON.stringify({ fov: 999, sensitivity: -5, cameraMode: "bogus" }));
  const clamped = loadUiSettings(mockStorage);
  assert.equal(clamped.fov, 110);
  assert.equal(clamped.sensitivity, 0.3);
  assert.equal(clamped.cameraMode, "first");

  const reset = resetUiSettings(mockStorage);
  assert.deepEqual(reset, DEFAULT_UI_SETTINGS);
  assert.equal(store.size, 0);
});

test("bridgePlaceTarget targets the side face of the supporting block while looking down", () => {
  const solid = new Set(["0,63,0"]);
  const world = {
    isSolid: (x, y, z) => solid.has(`${x},${y},${z}`),
  };
  // Looking down (-0.8 rad) and facing -Z (yaw = 0)
  const hit = bridgePlaceTarget(world, {
    pos: { x: 0.5, y: 65.62, z: 0.2 },
    yaw: 0,
    pitch: -0.8,
  });
  assert.ok(hit);
  assert.equal(hit.x, 0);
  assert.equal(hit.y, 63);
  assert.equal(hit.z, 0);
  assert.equal(hit.nx, 0);
  assert.equal(hit.ny, 0);
  assert.equal(hit.nz, -1);

  // Not triggered when looking horizontally
  assert.equal(
    bridgePlaceTarget(world, { pos: { x: 0.5, y: 65.62, z: 0.2 }, yaw: 0, pitch: 0 }),
    null,
  );
});

test("itemTexturePath resolves Bedrock item overrides and patterns", () => {
  assert.equal(itemTexturePath("minecraft:clock"), "/mc-textures/items/clock_item.png");
  assert.equal(itemTexturePath("minecraft:compass"), "/mc-textures/items/compass_item.png");
  assert.equal(itemTexturePath("minecraft:potion"), "/mc-textures/items/potion_bottle_drinkable.png");
  assert.equal(itemTexturePath("minecraft:splash_potion"), "/mc-textures/items/potion_bottle_splash.png");
  assert.equal(itemTexturePath("minecraft:totem_of_undying"), "/mc-textures/items/totem.png");
  assert.equal(itemTexturePath("minecraft:light_gray_dye"), "/mc-textures/items/dye_powder_silver.png");
  assert.equal(itemTexturePath("minecraft:blue_bed"), "/mc-textures/items/bed_blue.png");
  assert.equal(itemTexturePath("minecraft:oak_boat"), "/mc-textures/items/boat_oak.png");
  assert.equal(itemTexturePath("minecraft:music_disc_pigstep"), "/mc-textures/items/record_pigstep.png");
  assert.equal(itemTexturePath("minecraft:zombie_spawn_egg"), "/mc-textures/items/spawn_eggs/spawn_egg_zombie.png");
  assert.equal(itemTexturePath("minecraft:chest_minecart"), "/mc-textures/items/minecart_chest.png");
  assert.equal(itemTexturePath("minecraft:sugar_cane"), "/mc-textures/items/reeds.png");
});

test("biome color blending produces smooth gradients across biome borders", () => {
  const desert = resolveBiomeColors("minecraft:desert");
  const jungle = resolveBiomeColors("minecraft:jungle");
  assert.ok(desert.grass[0] > jungle.grass[0]);

  // 10x1 strip: left half desert (0), right half jungle (1)
  const biomes = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
  const map = buildBlendedBiomeMap(0, 0, 10, 1, ["desert", "jungle"], biomes, 2);
  assert.ok(map);
  const rAt = (x) => map.grass[x * 3];
  // Far interior keeps pure biome tint; border columns transition monotonically.
  assert.equal(rAt(0), desert.grass[0]);
  assert.equal(rAt(9), jungle.grass[0]);
  assert.ok(rAt(3) > rAt(4) && rAt(4) > rAt(5) && rAt(5) > rAt(6));
});

test("sprinting forward in water enters swimming with 0.6 hitbox and 0.4 eye height", () => {
  const pool = {
    isSolid: (_x, y) => y === 0,
    isLiquidAt: (_x, y) => (y >= 1 && y <= 3 ? "water" : null),
  };
  const body = {
    pos: { x: 0.5, y: 2.62, z: 0.5 },
    vel: { x: 0, y: 0, z: 0 },
    yaw: 0,
    pitch: 0.35,
    onGround: false,
    sneaking: false,
  };
  for (let tick = 0; tick < 60; tick++) {
    stepPlayer(pool, body, { ...idle, forward: 1, sprint: true }, 1 / 60);
  }
  assert.equal(body.swimming, true);
  assert.equal(body.crawling, false);
  assert.ok(Math.abs((body.eyeHeight ?? 1.62) - 0.4) < 0.02);
  const box = playerAabb(body);
  assert.ok(Math.abs(box[4] - box[1] - 0.6) < 0.001);
  assert.ok(body.pos.z < 0.5);
});

test("1-block-tall tunnel automatically triggers crawling and allows passage", () => {
  // Floor at y=0, ceiling at y=2 -> 1-block gap at y=1
  const tunnel = {
    isSolid: (_x, y) => y === 0 || y === 2,
  };
  const body = {
    pos: { x: 0.5, y: 1.4, z: 0.5 },
    vel: { x: 0, y: 0, z: 0 },
    yaw: 0,
    pitch: 0,
    onGround: true,
    sneaking: false,
    eyeHeight: 0.4,
  };
  for (let tick = 0; tick < 30; tick++) {
    stepPlayer(tunnel, body, { ...idle, forward: 1 }, 1 / 60);
  }
  assert.equal(body.crawling, true);
  assert.equal(body.sneaking, false);
  assert.ok(Math.abs((body.eyeHeight ?? 1.62) - 0.4) < 0.01);
  const box = playerAabb(body);
  assert.ok(Math.abs(box[4] - box[1] - 0.6) < 0.001);
  assert.ok(body.pos.z < 0.2);
});

test("manual crawl input lowers hitbox and eye height on open ground", () => {
  const body = bodyOnFloor();
  for (let tick = 0; tick < 60; tick++) {
    stepPlayer(floor, body, { ...idle, forward: 1, crawl: true }, 1 / 60);
  }
  assert.equal(body.crawling, true);
  assert.ok(Math.abs((body.eyeHeight ?? 1.62) - 0.4) < 0.02);
  assert.ok(body.pos.z < 0.5);
});

