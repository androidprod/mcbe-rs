import assert from "node:assert/strict";
import { test } from "node:test";
import { BoxGeometry } from "three";
import { blockFace, movementDirection, raycast, stepPlayer } from "../src/lib/mc/physics.ts";
import { applyBoxUV, applySkinUV } from "../src/lib/mc/skin.ts";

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
