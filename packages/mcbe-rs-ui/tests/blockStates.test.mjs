import assert from "node:assert/strict";
import { existsSync } from "node:fs";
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
const { armorTextureInfo } = await vite.ssrLoadModule("/src/lib/mc/actorSkins.ts");

test("V2259 block variants, spears and copper armor use packaged textures", () => {
  const ice = resolveBlockVisual("minecraft:brittle_ice", { age: 3 });
  assert.equal(ice.faceTextures[0], "brittle_ice_3");
  assert.equal(resolveBlockVisual("minecraft:chiseled_soulshale").textures[1], "chiseled_soulshale");
  const spear = resolveAnyTexturePath("minecraft:diamond_spear");
  assert.equal(spear, "/mc-textures/items/spear/diamond_spear.png");
  const armor = armorTextureInfo("minecraft:copper_leggings", "legs")?.texture;
  assert.equal(armor, "/mc-textures/models/armor/copper_2.png");
  for (const app of ["mcbe-rs-webui", "mcbe-rs-desktop"]) {
    for (const path of [spear, armor, `/mc-textures/blocks/${ice.faceTextures[0]}.png`]) {
      assert.ok(existsSync(new URL(`../../../apps/${app}/public${path}`, import.meta.url)), path);
    }
  }
});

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

test("glass, stained glass panes, wall torches, lanterns, and campfires resolve textures and states", () => {
  const clearGlass = resolveBlockVisual("minecraft:glass");
  assert.equal(clearGlass.faceTextures[2], "glass");
  assert.equal(clearGlass.alphaTest, true);
  assert.equal(clearGlass.transparent, false);

  const silverGlass = resolveBlockVisual("minecraft:light_gray_stained_glass");
  assert.equal(silverGlass.faceTextures[2], "glass_silver");
  assert.equal(silverGlass.transparent, true);
  assert.equal(silverGlass.alphaTest, false);

  const bluePane = resolveBlockVisual("minecraft:blue_stained_glass_pane");
  assert.equal(bluePane.kind, "pane");
  assert.equal(bluePane.faceTextures[0], "glass_pane_top_blue");
  assert.equal(bluePane.faceTextures[2], "glass_blue");
  assert.equal(bluePane.transparent, true);

  const wallTorch = resolveBlockVisual("minecraft:soul_torch", { torch_facing_direction: "east" });
  assert.equal(wallTorch.kind, "torch");
  assert.equal(wallTorch.torchFacing, "east");
  assert.equal(wallTorch.faceTextures[2], "soul_torch");
  assert.equal(wallTorch.emissive, true);

  const unlitRedstone = resolveBlockVisual("minecraft:unlit_redstone_torch", { torch_facing_direction: "north" });
  assert.equal(unlitRedstone.faceTextures[2], "redstone_torch_off");
  assert.equal(unlitRedstone.emissive, false);

  const hangingLantern = resolveBlockVisual("minecraft:soul_lantern", { hanging: true });
  assert.equal(hangingLantern.faceTextures[2], "soul_lantern");
  assert.equal(hangingLantern.boxes?.length, 3);

  const unlitCampfire = resolveBlockVisual("minecraft:campfire", { extinguished: true });
  assert.equal(unlitCampfire.faceTextures[2], "campfire_log");
  assert.equal(unlitCampfire.emissive, false);
});
