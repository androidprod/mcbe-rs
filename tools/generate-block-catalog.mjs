import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const regPath = path.join(root, "crates/mcbe-rs-core/vanilla-2225.json");
const texRoot = path.join(root, ".local/default-textures/textures/blocks");
const outPath = path.join(root, "packages/mcbe-rs-ui/src/lib/mc/blockCatalog.ts");

const reg = JSON.parse(fs.readFileSync(regPath, "utf8"));
const blockNames = [...new Set(Object.values(reg.states).map((s) => s.name.replace(/^minecraft:/, "")))].sort();

const texFiles = new Set();
function walk(dir, prefix = "") {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(path.join(dir, entry.name), rel);
    else if (entry.name.endsWith(".png")) texFiles.add(rel.slice(0, -4));
  }
}
walk(texRoot);

function pick(...candidates) {
  for (const c of candidates) {
    if (!c) continue;
    if (texFiles.has(c)) return c;
    if (texFiles.has(`deepslate/${c}`)) return `deepslate/${c}`;
    if (texFiles.has(`huge_fungus/${c}`)) return `huge_fungus/${c}`;
    if (texFiles.has(`candles/${c}`)) return `candles/${c}`;
  }
  return null;
}

const WOOD_TEX_NAME = {
  oak: "oak",
  spruce: "spruce",
  birch: "birch",
  jungle: "jungle",
  acacia: "acacia",
  dark_oak: "big_oak",
  mangrove: "mangrove",
  cherry: "birch",
  bamboo: "bamboo",
  bamboo_mosaic: "bamboo",
  pale_oak: "birch",
  crimson: "crimson",
  warped: "warped",
};

const COLOR_TEX_NAME = {
  light_gray: "silver",
};

const SPECIAL_TEXTURES = {
  grass_block: ["grass_carried", "grass_side_carried", "dirt"],
  grass_path: ["grass_path_top", "grass_path_side", "dirt"],
  dirt_path: ["grass_path_top", "grass_path_side", "dirt"],
  mycelium: ["mycelium_top", "mycelium_side", "dirt"],
  podzol: ["dirt_podzol_top", "dirt_podzol_side", "dirt"],
  farmland: ["farmland_dry", "dirt", "dirt"],
  crimson_nylium: ["crimson_nylium_top", "crimson_nylium_side", "netherrack"],
  warped_nylium: ["warped_nylium_top", "warped_nylium_side", "netherrack"],
  crafting_table: ["crafting_table_top", "crafting_table_side", "planks_oak"],
  furnace: ["furnace_top", "furnace_front_off", "furnace_top"],
  lit_furnace: ["furnace_top", "furnace_front_on", "furnace_top"],
  blast_furnace: ["blast_furnace_top", "blast_furnace_front_off", "blast_furnace_top"],
  lit_blast_furnace: ["blast_furnace_top", "blast_furnace_front_on", "blast_furnace_top"],
  smoker: ["smoker_top", "smoker_front_off", "smoker_bottom"],
  lit_smoker: ["smoker_top", "smoker_front_on", "smoker_bottom"],
  barrel: ["barrel_top", "barrel_side", "barrel_bottom"],
  chest: ["chest_top", "chest_front", "chest_top"],
  trapped_chest: ["chest_top", "chest_front", "chest_top"],
  ender_chest: ["obsidian", "obsidian", "obsidian"],
  bookshelf: ["planks_oak", "bookshelf", "planks_oak"],
  chiseled_bookshelf: ["planks_oak", "bookshelf", "planks_oak"],
  pumpkin: ["pumpkin_top", "pumpkin_side", "pumpkin_top"],
  carved_pumpkin: ["pumpkin_top", "pumpkin_face_off", "pumpkin_top"],
  lit_pumpkin: ["pumpkin_top", "pumpkin_face_on", "pumpkin_top"],
  melon_block: ["melon_top", "melon_side", "melon_top"],
  hay_block: ["hay_block_top", "hay_block_side", "hay_block_top"],
  tnt: ["tnt_top", "tnt_side", "tnt_bottom"],
  sandstone: ["sandstone_top", "sandstone_normal", "sandstone_bottom"],
  chiseled_sandstone: ["sandstone_top", "sandstone_carved", "sandstone_bottom"],
  cut_sandstone: ["sandstone_top", "sandstone_smooth", "sandstone_bottom"],
  smooth_sandstone: ["sandstone_top", "sandstone_top", "sandstone_top"],
  red_sandstone: ["red_sandstone_top", "red_sandstone_normal", "red_sandstone_bottom"],
  chiseled_red_sandstone: ["red_sandstone_top", "red_sandstone_carved", "red_sandstone_bottom"],
  cut_red_sandstone: ["red_sandstone_top", "red_sandstone_smooth", "red_sandstone_bottom"],
  smooth_red_sandstone: ["red_sandstone_top", "red_sandstone_top", "red_sandstone_top"],
  quartz_block: ["quartz_block_top", "quartz_block_side", "quartz_block_bottom"],
  chiseled_quartz_block: ["quartz_block_chiseled_top", "quartz_block_chiseled", "quartz_block_chiseled_top"],
  quartz_pillar: ["quartz_block_lines_top", "quartz_block_lines", "quartz_block_lines_top"],
  smooth_quartz: ["quartz_block_bottom", "quartz_block_bottom", "quartz_block_bottom"],
  basalt: ["basalt_top", "basalt_side", "basalt_top"],
  polished_basalt: ["polished_basalt_top", "polished_basalt_side", "polished_basalt_top"],
  deepslate: ["deepslate/deepslate_top", "deepslate/deepslate", "deepslate/deepslate_top"],
  bone_block: ["bone_block_top", "bone_block_side", "bone_block_top"],
  ancient_debris: ["ancient_debris_top", "ancient_debris_side", "ancient_debris_top"],
  dried_kelp_block: ["dried_kelp_top", "dried_kelp_side_a", "dried_kelp_top"],
  jukebox: ["jukebox_top", "jukebox_side", "planks_oak"],
  noteblock: ["noteblock", "noteblock", "noteblock"],
  enchanting_table: ["enchanting_table_top", "enchanting_table_side", "enchanting_table_bottom"],
  end_portal_frame: ["endframe_top", "endframe_side", "end_stone"],
  smithing_table: ["smithing_table_top", "smithing_table_side", "smithing_table_bottom"],
  fletching_table: ["fletching_table_top", "fletching_table_side", "planks_birch"],
  cartography_table: ["cartography_table_top", "cartography_table_side1", "planks_big_oak"],
  loom: ["loom_top", "loom_front", "loom_bottom"],
  stonecutter_block: ["stonecutter2_top", "stonecutter2_side", "stonecutter2_bottom"],
  composter: ["composter_top", "composter_side", "composter_bottom"],
  bee_nest: ["bee_nest_top", "bee_nest_front", "bee_nest_bottom"],
  beehive: ["beehive_top", "beehive_front", "beehive_top"],
  observer: ["observer_top", "observer_front", "observer_south"],
  dispenser: ["furnace_top", "dispenser_front_horizontal", "furnace_top"],
  dropper: ["furnace_top", "dropper_front_horizontal", "furnace_top"],
  piston: ["piston_top_normal", "piston_side", "piston_bottom"],
  sticky_piston: ["piston_top_sticky", "piston_side", "piston_bottom"],
  cactus: ["cactus_top", "cactus_side", "cactus_bottom"],
  cake: ["cake_top", "cake_side", "cake_bottom"],
  anvil: ["anvil_top_damaged_0", "anvil_base", "anvil_base"],
  cauldron: ["cauldron_top", "cauldron_side", "cauldron_bottom"],
  hopper: ["hopper_top", "hopper_outside", "hopper_inside"],
  lectern: ["lectern_top", "lectern_front", "lectern_base"],
  bell: ["bell_top", "bell_side", "bell_bottom"],
  sculk_catalyst: ["sculk_catalyst_top", "sculk_catalyst_side", "sculk_catalyst_bottom"],
  sculk_sensor: ["sculk_sensor_top", "sculk_sensor_side", "sculk_sensor_bottom"],
  calibrated_sculk_sensor: ["sculk_sensor_top", "sculk_sensor_side", "sculk_sensor_bottom"],
  sculk_shrieker: ["sculk_shrieker_top", "sculk_shrieker_side", "sculk_shrieker_bottom"],
  lodestone: ["lodestone_top", "lodestone_side", "lodestone_top"],
  respawn_anchor: ["respawn_anchor_top_off", "respawn_anchor_side0", "respawn_anchor_bottom"],
  target: ["target_top", "target_side", "target_top"],
  muddy_mangrove_roots: ["muddy_mangrove_roots_top", "muddy_mangrove_roots_side", "muddy_mangrove_roots_top"],
  mangrove_roots: ["mangrove_roots_top", "mangrove_roots_side", "mangrove_roots_top"],
  brick_block: ["brick", "brick", "brick"],
  nether_brick: ["nether_brick", "nether_brick", "nether_brick"],
  red_nether_brick: ["red_nether_brick", "red_nether_brick", "red_nether_brick"],
  stonebrick: ["stonebrick", "stonebrick", "stonebrick"],
  stone_bricks: ["stonebrick", "stonebrick", "stonebrick"],
  mossy_stone_bricks: ["stonebrick_mossy", "stonebrick_mossy", "stonebrick_mossy"],
  cracked_stone_bricks: ["stonebrick_cracked", "stonebrick_cracked", "stonebrick_cracked"],
  chiseled_stone_bricks: ["stonebrick_carved", "stonebrick_carved", "stonebrick_carved"],
  end_bricks: ["end_bricks", "end_bricks", "end_bricks"],
  purpur_pillar: ["purpur_pillar_top", "purpur_pillar", "purpur_pillar_top"],
  prismarine: ["prismarine_rough", "prismarine_rough", "prismarine_rough"],
  prismarine_bricks: ["prismarine_bricks", "prismarine_bricks", "prismarine_bricks"],
  dark_prismarine: ["prismarine_dark", "prismarine_dark", "prismarine_dark"],
  magma: ["magma", "magma", "magma"],
  ice: ["ice", "ice", "ice"],
  packed_ice: ["ice_packed", "ice_packed", "ice_packed"],
  blue_ice: ["blue_ice", "blue_ice", "blue_ice"],
  frosted_ice: ["ice", "ice", "ice"],
  snow: ["snow", "snow", "snow"],
  snow_layer: ["snow", "snow", "snow"],
  powder_snow: ["powder_snow", "powder_snow", "powder_snow"],
  water: ["water_still", "water_still", "water_still"],
  flowing_water: ["water_still", "water_still", "water_still"],
  bubble_column: ["water_still", "water_still", "water_still"],
  lava: ["lava_still", "lava_still", "lava_still"],
  flowing_lava: ["lava_still", "lava_still", "lava_still"],
  short_grass: ["tallgrass", "tallgrass", "tallgrass"],
  tall_grass: ["double_plant_grass_carried", "double_plant_grass_carried", "double_plant_grass_carried"],
  fern: ["tallgrass", "tallgrass", "tallgrass"],
  large_fern: ["double_plant_fern_carried", "double_plant_fern_carried", "double_plant_fern_carried"],
  dandelion: ["flower_dandelion", "flower_dandelion", "flower_dandelion"],
  yellow_flower: ["flower_dandelion", "flower_dandelion", "flower_dandelion"],
  poppy: ["flower_rose", "flower_rose", "flower_rose"],
  red_flower: ["flower_rose", "flower_rose", "flower_rose"],
  blue_orchid: ["flower_blue_orchid", "flower_blue_orchid", "flower_blue_orchid"],
  allium: ["flower_allium", "flower_allium", "flower_allium"],
  azure_bluet: ["flower_houstonia", "flower_houstonia", "flower_houstonia"],
  red_tulip: ["flower_tulip_red", "flower_tulip_red", "flower_tulip_red"],
  orange_tulip: ["flower_tulip_orange", "flower_tulip_orange", "flower_tulip_orange"],
  white_tulip: ["flower_tulip_white", "flower_tulip_white", "flower_tulip_white"],
  pink_tulip: ["flower_tulip_pink", "flower_tulip_pink", "flower_tulip_pink"],
  oxeye_daisy: ["flower_oxeye_daisy", "flower_oxeye_daisy", "flower_oxeye_daisy"],
  cornflower: ["flower_cornflower", "flower_cornflower", "flower_cornflower"],
  lily_of_the_valley: ["flower_lily_of_the_valley", "flower_lily_of_the_valley", "flower_lily_of_the_valley"],
  wither_rose: ["flower_wither_rose", "flower_wither_rose", "flower_wither_rose"],
  sunflower: ["double_plant_sunflower_front", "double_plant_sunflower_front", "double_plant_sunflower_front"],
  lilac: ["double_plant_syringa_top", "double_plant_syringa_top", "double_plant_syringa_top"],
  rose_bush: ["double_plant_rose_top", "double_plant_rose_top", "double_plant_rose_top"],
  peony: ["double_plant_paeonia_top", "double_plant_paeonia_top", "double_plant_paeonia_top"],
  deadbush: ["deadbush", "deadbush", "deadbush"],
  sugar_cane: ["reeds", "reeds", "reeds"],
  reeds: ["reeds", "reeds", "reeds"],
  bamboo: ["bamboo_stem", "bamboo_stem", "bamboo_stem"],
  bamboo_sapling: ["bamboo_sapling", "bamboo_sapling", "bamboo_sapling"],
  torch: ["torch_on", "torch_on", "torch_on"],
  soul_torch: ["soul_torch", "soul_torch", "soul_torch"],
  redstone_torch: ["redstone_torch_on", "redstone_torch_on", "redstone_torch_on"],
  unlit_redstone_torch: ["redstone_torch_off", "redstone_torch_off", "redstone_torch_off"],
  redstone_lamp: ["redstone_lamp_off", "redstone_lamp_off", "redstone_lamp_off"],
  lit_redstone_lamp: ["redstone_lamp_on", "redstone_lamp_on", "redstone_lamp_on"],
  redstone_ore: ["redstone_ore", "redstone_ore", "redstone_ore"],
  lit_redstone_ore: ["redstone_ore", "redstone_ore", "redstone_ore"],
  deepslate_redstone_ore: ["deepslate/deepslate_redstone_ore", "deepslate/deepslate_redstone_ore", "deepslate/deepslate_redstone_ore"],
  lit_deepslate_redstone_ore: ["deepslate/deepslate_redstone_ore", "deepslate/deepslate_redstone_ore", "deepslate/deepslate_redstone_ore"],
  hardened_clay: ["hardened_clay", "hardened_clay", "hardened_clay"],
  terracotta: ["hardened_clay", "hardened_clay", "hardened_clay"],
  rail: ["rail_normal", "rail_normal", "rail_normal"],
  golden_rail: ["rail_golden", "rail_golden", "rail_golden"],
  detector_rail: ["rail_detector", "rail_detector", "rail_detector"],
  activator_rail: ["rail_activator", "rail_activator", "rail_activator"],
  web: ["web", "web", "web"],
  cobweb: ["web", "web", "web"],
  slime: ["slime", "slime", "slime"],
  honey_block: ["honey_top", "honey_side", "honey_bottom"],
  honeycomb_block: ["honeycomb", "honeycomb", "honeycomb"],
  lantern: ["lantern", "lantern", "lantern"],
  soul_lantern: ["soul_lantern", "soul_lantern", "soul_lantern"],
  iron_chain: ["chain1", "chain1", "chain1"],
  chain: ["chain1", "chain1", "chain1"],
  iron_bars: ["iron_bars", "iron_bars", "iron_bars"],
  glass_pane: ["glass", "glass", "glass"],
  tinted_glass: ["tinted_glass", "tinted_glass", "tinted_glass"],
  waterlily: ["waterlily", "waterlily", "waterlily"],
  lily_pad: ["waterlily", "waterlily", "waterlily"],
  brown_mushroom: ["mushroom_brown", "mushroom_brown", "mushroom_brown"],
  red_mushroom: ["mushroom_red", "mushroom_red", "mushroom_red"],
  brown_mushroom_block: ["mushroom_block_skin_brown", "mushroom_block_skin_brown", "mushroom_block_inside"],
  red_mushroom_block: ["mushroom_block_skin_red", "mushroom_block_skin_red", "mushroom_block_inside"],
  mushroom_stem: ["mushroom_block_skin_stem", "mushroom_block_skin_stem", "mushroom_block_inside"],
  campfire: ["campfire_log_lit", "campfire_log_lit", "campfire_log"],
  soul_campfire: ["soul_campfire_log_lit", "soul_campfire_log_lit", "campfire_log"],
  hay: ["hay_block_top", "hay_block_side", "hay_block_top"],
  smooth_stone: ["stone_slab_top", "stone_slab_top", "stone_slab_top"],
  smooth_stone_slab: ["stone_slab_top", "stone_slab_side", "stone_slab_top"],
  smooth_stone_double_slab: ["stone_slab_top", "stone_slab_side", "stone_slab_top"],
  stone_slab: ["stone_slab_top", "stone_slab_side", "stone_slab_top"],
  normal_stone_slab: ["stone", "stone", "stone"],
  normal_stone_double_slab: ["stone", "stone", "stone"],
  mossy_cobblestone: ["cobblestone_mossy", "cobblestone_mossy", "cobblestone_mossy"],
  granite: ["stone_granite", "stone_granite", "stone_granite"],
  polished_granite: ["stone_granite_smooth", "stone_granite_smooth", "stone_granite_smooth"],
  diorite: ["stone_diorite", "stone_diorite", "stone_diorite"],
  polished_diorite: ["stone_diorite_smooth", "stone_diorite_smooth", "stone_diorite_smooth"],
  andesite: ["stone_andesite", "stone_andesite", "stone_andesite"],
  polished_andesite: ["stone_andesite_smooth", "stone_andesite_smooth", "stone_andesite_smooth"],
  blackstone: ["blackstone_top", "blackstone", "blackstone_top"],
  polished_blackstone: ["polished_blackstone", "polished_blackstone", "polished_blackstone"],
  polished_blackstone_bricks: ["polished_blackstone_bricks", "polished_blackstone_bricks", "polished_blackstone_bricks"],
  chiseled_polished_blackstone: ["chiseled_polished_blackstone", "chiseled_polished_blackstone", "chiseled_polished_blackstone"],
  gilded_blackstone: ["gilded_blackstone", "gilded_blackstone", "gilded_blackstone"],
  cobbled_deepslate: ["deepslate/cobbled_deepslate", "deepslate/cobbled_deepslate", "deepslate/cobbled_deepslate"],
  polished_deepslate: ["deepslate/polished_deepslate", "deepslate/polished_deepslate", "deepslate/polished_deepslate"],
  deepslate_bricks: ["deepslate/deepslate_bricks", "deepslate/deepslate_bricks", "deepslate/deepslate_bricks"],
  cracked_deepslate_bricks: ["deepslate/cracked_deepslate_bricks", "deepslate/cracked_deepslate_bricks", "deepslate/cracked_deepslate_bricks"],
  deepslate_tiles: ["deepslate/deepslate_tiles", "deepslate/deepslate_tiles", "deepslate/deepslate_tiles"],
  cracked_deepslate_tiles: ["deepslate/cracked_deepslate_tiles", "deepslate/cracked_deepslate_tiles", "deepslate/cracked_deepslate_tiles"],
  chiseled_deepslate: ["deepslate/chiseled_deepslate", "deepslate/chiseled_deepslate", "deepslate/chiseled_deepslate"],
  reinforced_deepslate: ["reinforced_deepslate_top", "reinforced_deepslate_side", "reinforced_deepslate_bottom"],
  azalea: ["azalea_top", "azalea_side", "azalea_top"],
  flowering_azalea: ["flowering_azalea_top", "flowering_azalea_side", "azalea_top"],
  azalea_leaves_flowered: ["azalea_leaves_flowers_opaque", "azalea_leaves_flowers_opaque", "azalea_leaves_flowers_opaque"],
  bed: ["bed_head_top", "bed_head_side", "planks_oak"],
};

function resolveWoodTexture(name) {
  for (const [wood, texWood] of Object.entries(WOOD_TEX_NAME)) {
    const prefix = `${wood}_`;
    const strippedPrefix = `stripped_${wood}_`;
    if (name.startsWith(strippedPrefix)) {
      const rest = name.slice(strippedPrefix.length);
      if (rest === "log" || rest === "stem" || rest === "block") {
        const side = pick(`stripped_${texWood}_log`, `stripped_${texWood}_log_side`, `stripped_${texWood}_stem_side`, "stripped_oak_log");
        const top = pick(`stripped_${texWood}_log_top`, `stripped_${texWood}_stem_top`, side);
        return [top, side, top];
      }
      if (rest === "wood" || rest === "hyphae") {
        const side = pick(`stripped_${texWood}_log`, `stripped_${texWood}_log_side`, `stripped_${texWood}_stem_side`, "stripped_oak_log");
        return [side, side, side];
      }
    }
    if (name.startsWith(prefix)) {
      const rest = name.slice(prefix.length);
      if (rest === "log" || rest === "stem" || rest === "block") {
        const side = pick(`log_${texWood}`, `${texWood}_log_side`, `${texWood}_stem_side`, "bamboo_stem", "log_oak");
        const top = pick(`log_${texWood}_top`, `${texWood}_log_top`, `${texWood}_stem_top`, side);
        return [top, side, top];
      }
      if (rest === "wood" || rest === "hyphae") {
        const side = pick(`log_${texWood}`, `${texWood}_log_side`, `${texWood}_stem_side`, "log_oak");
        return [side, side, side];
      }
      if (rest === "leaves") {
        const t = pick(`leaves_${texWood}_opaque`, "azalea_leaves_opaque", "leaves_oak_opaque");
        return [t, t, t];
      }
      if (rest === "sapling") {
        const t = pick(`sapling_${texWood}`, texWood === "dark_oak" ? "sapling_roofed_oak" : null, "bamboo_sapling", "sapling_oak");
        return [t, t, t];
      }
      if (rest === "door") {
        const t = pick(`door_${texWood}_upper`, `door_${texWood === "oak" ? "wood" : texWood}_upper`, `${texWood}_door_top`, "door_wood_upper");
        return [t, t, t];
      }
      if (rest === "trapdoor") {
        const t = pick(`${texWood}_trapdoor`, "trapdoor");
        return [t, t, t];
      }
      if (["planks", "slab", "double_slab", "stairs", "fence", "fence_gate", "button", "pressure_plate", "standing_sign", "wall_sign", "hanging_sign", "shelf"].includes(rest)) {
        const t = pick(`planks_${texWood}`, `${texWood}_planks`, "bamboo_stem", "planks_oak");
        return [t, t, t];
      }
    }
  }
  return null;
}

function resolveColorTexture(name) {
  const colors = [
    "white", "orange", "magenta", "light_blue", "yellow", "lime", "pink", "gray",
    "light_gray", "cyan", "purple", "blue", "brown", "green", "red", "black",
  ];
  for (const color of colors) {
    if (!name.startsWith(`${color}_`)) continue;
    const rest = name.slice(color.length + 1);
    const tc = COLOR_TEX_NAME[color] ?? color;
    if (rest === "wool" || rest === "carpet" || rest === "wool_slab" || rest === "wool_double_slab") {
      const t = pick(`wool_colored_${tc}`, "wool_colored_white");
      return [t, t, t];
    }
    if (rest === "concrete" || rest === "concrete_slab" || rest === "concrete_double_slab") {
      const t = pick(`concrete_${tc}`, "concrete_white");
      return [t, t, t];
    }
    if (rest === "concrete_powder") {
      const t = pick(`concrete_powder_${tc}`, "concrete_powder_white");
      return [t, t, t];
    }
    if (rest === "terracotta") {
      const t = pick(`hardened_clay_stained_${tc}`, "hardened_clay");
      return [t, t, t];
    }
    if (rest === "glazed_terracotta") {
      const t = pick(`glazed_terracotta_${tc}`, "hardened_clay");
      return [t, t, t];
    }
    if (rest === "stained_glass" || rest === "stained_glass_pane") {
      const t = pick(`glass_${tc}`, "glass");
      return [t, t, t];
    }
    if (rest === "candle" || rest === "candle_cake") {
      const t = pick(`candles/${color}_candle`, "candles/candle");
      return [t, t, t];
    }
    if (rest === "shulker_box") {
      const t = pick(`shulker_top_${tc}`, "shulker_top_undyed");
      return [t, t, t];
    }
  }
  return null;
}

function resolveStoneDerivative(name) {
  const suffixes = ["_double_slab", "_slab", "_stairs", "_wall", "_button", "_pressure_plate"];
  for (const suf of suffixes) {
    if (!name.endsWith(suf)) continue;
    const base = name.slice(0, -suf.length);
    if (SPECIAL_TEXTURES[base]) return SPECIAL_TEXTURES[base];
    const direct = pick(
      base,
      `${base}s`,
      base.replace(/brick$/, "bricks"),
      base === "stone_brick" ? "stonebrick" : null,
      base === "mossy_stone_brick" ? "stonebrick_mossy" : null,
      base === "end_stone_brick" ? "end_bricks" : null,
      base === "cut_copper" ? "cut_copper" : null,
    );
    if (direct) return [direct, direct, direct];
    // Handle waxed_ / weathered_ / oxidized_ / exposed_ copper slabs & stairs
    const unwaxed = base.replace(/^waxed_/, "");
    const cDirect = pick(unwaxed, unwaxed.replace(/_cut_/, "_"), "copper_block");
    if (base.includes("copper") && cDirect) return [cDirect, cDirect, cDirect];
  }
  return null;
}

function resolveTextures(name) {
  if (name === "air") return ["", "", ""];
  if (SPECIAL_TEXTURES[name]) {
    const [t, s, b] = SPECIAL_TEXTURES[name];
    return [pick(t, "stone"), pick(s, "stone"), pick(b, "stone")];
  }
  const wood = resolveWoodTexture(name);
  if (wood) return wood;
  const colored = resolveColorTexture(name);
  if (colored) return colored;
  const deriv = resolveStoneDerivative(name);
  if (deriv) return deriv;

  const unwaxed = name.replace(/^waxed_/, "");
  const exact = pick(
    name,
    unwaxed,
    `${name}_side`,
    `${name}_front`,
    `${name}_top`,
    `${name}_normal`,
    `${name}_0`,
    `${name}_stage_0`,
    `${name}_stage0`,
    name.replace(/^lit_/, ""),
    name.replace(/s$/, ""),
  );
  if (exact) {
    const top = pick(`${name}_top`, `${unwaxed}_top`, exact);
    const bot = pick(`${name}_bottom`, `${unwaxed}_bottom`, top, exact);
    return [top, exact, bot];
  }

  // Fallback by material keywords (guaranteed existing PNG)
  if (name.includes("deepslate")) return ["deepslate/deepslate", "deepslate/deepslate", "deepslate/deepslate"];
  if (name.includes("copper")) return ["copper_block", "copper_block", "copper_block"];
  if (name.includes("quartz")) return ["quartz_block_top", "quartz_block_side", "quartz_block_bottom"];
  if (name.includes("amethyst")) return ["amethyst_block", "amethyst_block", "amethyst_block"];
  if (name.includes("sculk")) return ["sculk", "sculk", "sculk"];
  if (name.includes("prismarine")) return ["prismarine_rough", "prismarine_rough", "prismarine_rough"];
  if (name.includes("purpur")) return ["purpur_block", "purpur_block", "purpur_block"];
  if (name.includes("blackstone")) return ["blackstone", "blackstone", "blackstone"];
  if (name.includes("nether")) return ["netherrack", "netherrack", "netherrack"];
  if (name.includes("end_")) return ["end_stone", "end_stone", "end_stone"];
  if (name.includes("sand")) return ["sand", "sand", "sand"];
  if (name.includes("dirt") || name.includes("mud")) return ["dirt", "dirt", "dirt"];
  if (name.includes("glass")) return ["glass", "glass", "glass"];
  if (name.includes("ice")) return ["ice", "ice", "ice"];
  if (name.includes("snow")) return ["snow", "snow", "snow"];
  if (name.includes("leaves")) return ["leaves_oak_opaque", "leaves_oak_opaque", "leaves_oak_opaque"];
  if (name.includes("planks") || name.includes("wood") || name.includes("sign") || name.includes("shelf") || name.includes("door") || name.includes("trapdoor") || name.includes("fence") || name.includes("gate")) {
    return ["planks_oak", "planks_oak", "planks_oak"];
  }
  if (name.includes("coral")) return ["coral_pink", "coral_pink", "coral_pink"];
  if (name.includes("iron") || name.includes("chain") || name.includes("anvil") || name.includes("rail")) return ["iron_block", "iron_block", "iron_block"];
  if (name.includes("gold")) return ["gold_block", "gold_block", "gold_block"];
  if (name.includes("diamond")) return ["diamond_block", "diamond_block", "diamond_block"];
  if (name.includes("emerald")) return ["emerald_block", "emerald_block", "emerald_block"];
  if (name.includes("redstone")) return ["redstone_block", "redstone_block", "redstone_block"];
  if (name.includes("candle")) return ["candles/candle", "candles/candle", "candles/candle"];
  if (name.includes("flower") || name.includes("rose") || name.includes("tulip") || name.includes("daisy")) return ["flower_rose", "flower_rose", "flower_rose"];
  if (name.includes("sapling")) return ["sapling_oak", "sapling_oak", "sapling_oak"];
  if (name.includes("coral")) return ["stone", "stone", "stone"];
  return ["stone", "stone", "stone"];
}

function classifyRender(name) {
  if (name === "air") return { kind: "cube", transparent: false, alphaTest: false, emissive: false, tint: null };
  if (name === "water" || name === "flowing_water" || name === "bubble_column") {
    return { kind: "liquid", transparent: true, alphaTest: false, emissive: false, tint: [68, 140, 248] };
  }
  if (name === "lava" || name === "flowing_lava") {
    return { kind: "liquid", transparent: false, alphaTest: false, emissive: true, tint: null };
  }
  if (name === "torch" || name === "soul_torch" || name === "redstone_torch" || name === "unlit_redstone_torch") {
    return { kind: "torch", transparent: false, alphaTest: true, emissive: name !== "unlit_redstone_torch", tint: null };
  }
  if (
    name === "short_grass" || name === "tall_grass" || name === "fern" || name === "large_fern" ||
    name === "deadbush" || name === "sugar_cane" || name === "reeds" || name === "web" || name === "cobweb" ||
    name === "dandelion" || name === "yellow_flower" || name === "poppy" || name === "red_flower" ||
    name === "blue_orchid" || name === "allium" || name === "azure_bluet" || name === "oxeye_daisy" ||
    name === "cornflower" || name === "lily_of_the_valley" || name === "wither_rose" || name === "sunflower" ||
    name === "lilac" || name === "rose_bush" || name === "peony" || name === "brown_mushroom" || name === "red_mushroom" ||
    name === "crimson_fungus" || name === "warped_fungus" || name === "crimson_roots" || name === "warped_roots" ||
    name === "nether_sprouts" || name === "wheat" || name === "carrots" || name === "potatoes" || name === "beetroot" ||
    name.endsWith("_tulip") || name.endsWith("_sapling") || name === "bamboo_sapling" || name === "seagrass" || name === "kelp"
  ) {
    const tint = (name === "short_grass" || name === "fern") ? [112, 182, 72] : null;
    return { kind: "cross", transparent: false, alphaTest: true, emissive: false, tint };
  }
  const transparent = name.includes("glass") || name === "ice" || name === "frosted_ice" || name === "slime" || name === "honey_block" || name === "barrier";
  const alphaTest = name.endsWith("_leaves") || name.includes("azalea_leaves") || name.endsWith("_door") || name.endsWith("_trapdoor") || name.includes("rail") || name === "ladder" || name === "iron_bars" || name.includes("vine") || name.includes("waterlily") || name.includes("lantern") || name.includes("chain") || name === "spawner" || name === "mob_spawner";
  const emissive = name === "glowstone" || name === "sea_lantern" || name === "shroomlight" || name === "magma" || name === "lit_redstone_lamp" || name === "jack_o_lantern" || name === "lit_pumpkin" || name === "beacon" || name === "end_rod";
  return { kind: "cube", transparent, alphaTest, emissive, tint: null };
}

function soundFor(name) {
  if (name.includes("glass") || name.includes("ice") || name === "glowstone" || name === "sea_lantern" || name.includes("amethyst")) return "glass";
  if (name.includes("sand") || name.includes("gravel") || name.includes("dirt") || name.includes("mud") || name.includes("clay") || name.includes("snow") || name.includes("soul")) return "sand";
  if (name.includes("wood") || name.includes("planks") || name.includes("log") || name.includes("stem") || name.includes("chest") || name.includes("barrel") || name.includes("bookshelf") || name.includes("crafting_table") || name.includes("sign") || name.includes("door") || name.includes("fence") || name.includes("bamboo")) return "wood";
  if (name.includes("grass") || name.includes("leaves") || name.includes("wool") || name.includes("flower") || name.includes("moss") || name.includes("hay") || name.includes("sponge") || name === "tnt") return "grass";
  return "stone";
}

function breakTimeFor(name) {
  if (name === "air" || name === "bedrock" || name === "barrier" || name.includes("command_block") || name.includes("water") || name.includes("lava") || name.includes("portal") || name === "end_gateway" || name === "reinforced_deepslate" || name === "light_block") return -1;
  if (name === "short_grass" || name === "tall_grass" || name === "fern" || name === "large_fern" || name === "deadbush" || name === "tnt" || name === "slime" || name === "honey_block" || name.includes("torch") || name.includes("flower") || name.includes("tulip") || name.includes("sapling") || name === "poppy" || name === "dandelion" || name === "allium" || name === "cornflower" || name === "azure_bluet" || name === "oxeye_daisy" || name === "blue_orchid" || name === "lily_of_the_valley" || name === "wither_rose" || name === "sugar_cane" || name === "wheat" || name === "carrots" || name === "potatoes" || name === "beetroot") return 0;
  if (name.includes("obsidian") || name === "respawn_anchor" || name === "ancient_debris" || name === "netherite_block") return 250;
  if (name.includes("glass") || name === "glowstone" || name === "sea_lantern" || name.includes("redstone_lamp")) return 0.45;
  if (name.includes("leaves") || name.includes("snow")) return 0.3;
  if (name.includes("wool") || name.endsWith("_carpet")) return 1.2;
  if (name === "grass_block" || name === "mycelium" || name === "podzol" || name.includes("path") || name === "farmland") return 0.9;
  if (name.includes("dirt") || name.includes("sand") || name === "gravel" || name === "clay" || name.includes("ice")) return 0.75;
  if (name.includes("wood") || name.includes("log") || name.includes("planks") || name.includes("chest") || name.includes("barrel") || name.includes("crafting_table") || name.includes("bookshelf") || name.includes("fence") || name.includes("door")) return 3.0;
  if (name.includes("deepslate") || name.includes("ore") || name === "iron_block" || name === "gold_block" || name === "diamond_block" || name === "emerald_block" || name === "end_stone") return 15.0;
  if (name.includes("cobblestone") || name.includes("furnace")) return 10.0;
  if (name === "netherrack") return 2.0;
  if (name.includes("stone") || name.includes("brick") || name.includes("granite") || name.includes("diorite") || name.includes("andesite") || name.includes("concrete") || name.includes("terracotta")) return 7.5;
  return 1.5;
}

const catalog = {};
let verifiedCount = 0;
for (const name of blockNames) {
  const tex = resolveTextures(name);
  for (const t of tex) {
    if (t && !texFiles.has(t)) {
      throw new Error(`Missing texture stem "${t}" for block "${name}"`);
    }
  }
  const cls = classifyRender(name);
  const sound = soundFor(name);
  const breakSeconds = breakTimeFor(name);
  const flags = (cls.transparent ? 1 : 0) | (cls.alphaTest ? 2 : 0) | (cls.emissive ? 4 : 0);
  catalog[name] = [
    tex[0], tex[1], tex[2],
    cls.kind,
    flags,
    cls.tint,
    sound,
    breakSeconds,
  ];
  verifiedCount++;
}

const ts = `// Auto-generated by tools/generate-block-catalog.mjs from vanilla-2225.json + default-textures.
// Every texture stem is verified on disk (${verifiedCount} Bedrock blocks).

export type CatalogRenderKind = "cube" | "cross" | "liquid" | "torch";
export type CatalogSound = "grass" | "stone" | "wood" | "sand" | "glass";

/** [top, side, bottom, kind, flags(1=transparent,2=alphaTest,4=emissive), tint, sound, breakSeconds] */
export type CompactBlockSpec = readonly [
  string,
  string,
  string,
  CatalogRenderKind,
  number,
  readonly [number, number, number] | null,
  CatalogSound,
  number,
];

export const BLOCK_CATALOG: Readonly<Record<string, CompactBlockSpec>> = ${JSON.stringify(catalog)};
`;

fs.writeFileSync(outPath, ts);
console.log(`Generated ${outPath} with ${verifiedCount} verified blocks.`);
