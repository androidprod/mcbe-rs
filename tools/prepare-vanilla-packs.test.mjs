import assert from "node:assert/strict";
import { test } from "node:test";
import { actorDefinition } from "./prepare-vanilla-packs.mjs";

const identifier = "minecraft:pig";
const geometryId = "geometry.pig.example";
const client = {
  "minecraft:client_entity": {
    description: { identifier, geometry: { default: geometryId }, textures: { default: "textures/entity/pig/example" } },
  },
};
const behavior = {
  "minecraft:entity": {
    description: { identifier },
    components: { "minecraft:collision_box": { width: 0.9, height: 0.9 } },
  },
};
const bones = [{ name: "head", cubes: [{ origin: [0, 0, 0], size: [8, 8, 8], uv: [0, 0] }] }];

test("combines the selected resource geometry with the behavior collision box", () => {
  const data = actorDefinition("pig", client, {
    "minecraft:geometry": [
      { description: { identifier: "geometry.other", texture_width: 1, texture_height: 1 }, bones: [] },
      { description: { identifier: geometryId, texture_width: 64, texture_height: 64 }, bones },
    ],
  }, behavior);
  assert.equal(data.kind, identifier);
  assert.equal(data.actor.height, 64);
  assert.deepEqual([data.actor.hitWidth, data.actor.hitHeight], [0.9, 0.9]);
  assert.deepEqual(data.actor.bones[0].cubes[0].uv, [0, 0]);
});

test("accepts a legacy geometry key and rejects mismatched behavior identifiers", () => {
  const geometry = { [geometryId]: { texturewidth: 64, textureheight: 32, bones } };
  assert.equal(actorDefinition("pig", client, geometry, behavior).actor.height, 32);
  assert.throws(() => actorDefinition("pig", client, geometry, {}), /Unexpected identifiers/);
});
