import assert from "node:assert/strict";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const vite = await createServer({
  root: fileURLToPath(new URL("../", import.meta.url)),
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
});
after(() => vite.close());
const { resolveBlockVisual, resolveAnyTexturePath } = await vite.ssrLoadModule("/src/lib/mc/blockVisuals.ts");
const { VoxelWorld } = await vite.ssrLoadModule("/src/lib/mc/world.ts");

test("blue wool retains its dye colour in the world and inventory", () => {
  assert.equal(resolveBlockVisual("minecraft:blue_wool").textures[1], "wool_colored_blue");
  assert.equal(resolveAnyTexturePath("minecraft:blue_wool"), "/mc-textures/blocks/wool_colored_blue.png");
});

test("pillar axis and furnace facing select the corresponding world faces", () => {
  const log = resolveBlockVisual("minecraft:oak_log", { pillar_axis: "x" });
  assert.deepEqual(log.faceTextures, ["log_oak", "log_oak", "log_oak", "log_oak", "log_oak_top", "log_oak_top"]);
  const furnace = resolveBlockVisual("minecraft:lit_furnace", { "minecraft:cardinal_direction": "west" });
  assert.deepEqual(furnace.faceTextures.slice(2), ["furnace_side", "furnace_side", "furnace_side", "furnace_front_on"]);
});

test("waterlogging updates leave the primary block and its collision intact", () => {
  const world = new VoxelWorld();
  const origin = [0, 0, 0];
  const pos = world.botOrigin;
  const boxes = [[0, 0.5, 0, 1, 1, 1]];
  world.applyOnlineTerrain({
    layers: [["#"]], cells: [[1]], palette: { 1: { name: "minecraft:oak_slab", boxes } },
  });
  world.applyOnlineBlockUpdate(...origin, 15, origin, 2, { name: "minecraft:water" }, 1);
  assert.equal(world.isWaterloggedAt(...pos), true);
  assert.deepEqual(world.collisionBoxes(...pos), boxes);
  world.applyOnlineBlockUpdate(...origin, 0, origin, 3, { name: "minecraft:air" }, 1);
  assert.equal(world.isWaterloggedAt(...pos), false);
  assert.equal(world.visualAt(...pos).name, "oak_slab");
  world.applyOnlineBlockUpdate(...origin, 5, origin, 4, { name: "pack:passable", boxes: [] });
  assert.equal(world.isSolid(...pos), false);
  assert.deepEqual(world.collisionBoxes(...pos), []);
});

test("wheat grows through eight texture stages without becoming a solid cube", () => {
  for (let growth = 0; growth <= 7; growth++) {
    const wheat = resolveBlockVisual("minecraft:wheat", { growth });
    assert.equal(wheat.kind, "crop");
    assert.equal(wheat.solid, false);
    assert.equal(wheat.textures[1], `wheat_stage_${growth}`);
  }
});
