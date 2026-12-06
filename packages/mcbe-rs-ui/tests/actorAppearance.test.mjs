import assert from "node:assert/strict";
import { test } from "node:test";
import { actorKind, actorLayers, isActorPartVisible } from "../src/lib/mc/actorAppearance.ts";

const actor = { runtime_id: "9007199254740995", kind: "minecraft:cat", feet: [1, 64, -2], yaw: 90 };
const appearance = {
  geometry: { default: "adult", baby: "kitten" },
  textures: { black: "black.png", red: "red.png", black_tame: "black_tame.tga", red_tame: "red_tame.tga" },
  layers: ["cat"],
};
const controllers = {
  cat: {
    geometry: "query.is_baby ? Geometry.baby : Geometry.default",
    textures: ["query.is_tamed ? Array.tame[query.variant] : Array.wild[query.variant]"],
    arrays: {
      textures: { "Array.tame": ["Texture.black_tame", "Texture.red_tame"], "Array.wild": ["Texture.black", "Texture.red"] },
    },
    part_visibility: [{ collar: "query.is_tamed" }],
  },
};

test("selects the geometry, TGA variant and visible parts from replicated actor state", () => {
  assert.deepEqual(actorLayers(appearance, controllers, actor), [
    { geometry: "adult", texture: "black.png", visibility: [["collar", false]] },
  ]);
  assert.deepEqual(actorLayers(appearance, controllers, { ...actor, baby: true, tamed: true, variant: 1 }), [
    { geometry: "kitten", texture: "red_tame.tga", visibility: [["collar", true]] },
  ]);
});

test("a specific part can override a wildcard even when geometry uses different case", () => {
  const visibility = [["*", false], ["bodypart_*", true], ["bodypart_4", false]];
  assert.equal(isActorPartVisible("bodyPart_3", visibility), true);
  assert.equal(isActorPartVisible("bodyPart_4", visibility), false);
  assert.equal(isActorPartVisible("armor", visibility), false);
});

test("uses the typed Bedrock boat name to select the hull texture", () => {
  const boat = { ...actor, kind: "minecraft:pale_oak_chest_boat" };
  const spec = { geometry: { default: "hull" }, textures: { default: "oak.png", paleoak: "pale.png" } };
  assert.equal(actorKind(boat.kind), "minecraft:chest_boat");
  assert.equal(actorLayers(spec, {}, boat)[0].texture, "pale.png");
  assert.equal(actorKind("other:oak_boat"), "other:oak_boat");
});
