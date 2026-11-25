export type BlockId =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14;

export type SoundType = "grass" | "stone" | "wood" | "sand" | "glass";

export type BlockDef = {
  id: BlockId;
  name: string;
  nameJa: string;
  solid: boolean;
  color: [number, number, number];
  /** top / side / bottom texture stem under /mc-textures/blocks */
  textures: [string, string, string];
  hotbar?: boolean;
  soundType: SoundType;
  /** Break time in seconds (0 = instant, -1 = unbreakable) */
  breakTime: number;
};

export const AIR: BlockId = 0;

export const BLOCKS: Record<BlockId, BlockDef> = {
  0: {
    id: 0,
    name: "air",
    nameJa: "空気",
    solid: false,
    color: [0, 0, 0],
    textures: ["", "", ""],
    soundType: "stone",
    breakTime: 0,
  },
  1: {
    id: 1,
    name: "grass",
    nameJa: "草ブロック",
    solid: true,
    color: [91, 156, 63],
    textures: ["grass_carried", "grass_side_carried", "dirt"],
    hotbar: true,
    soundType: "grass",
    breakTime: 0.35,
  },
  2: {
    id: 2,
    name: "dirt",
    nameJa: "土",
    solid: true,
    color: [134, 96, 67],
    textures: ["dirt", "dirt", "dirt"],
    hotbar: true,
    soundType: "sand",
    breakTime: 0.3,
  },
  3: {
    id: 3,
    name: "stone",
    nameJa: "石",
    solid: true,
    color: [125, 125, 125],
    textures: ["stone", "stone", "stone"],
    hotbar: true,
    soundType: "stone",
    breakTime: 0.65,
  },
  4: {
    id: 4,
    name: "cobblestone",
    nameJa: "丸石",
    solid: true,
    color: [112, 112, 112],
    textures: ["cobblestone", "cobblestone", "cobblestone"],
    hotbar: true,
    soundType: "stone",
    breakTime: 0.7,
  },
  5: {
    id: 5,
    name: "oak_planks",
    nameJa: "オークの木材",
    solid: true,
    color: [162, 130, 78],
    textures: ["planks_oak", "planks_oak", "planks_oak"],
    hotbar: true,
    soundType: "wood",
    breakTime: 0.5,
  },
  6: {
    id: 6,
    name: "oak_log",
    nameJa: "オークの原木",
    solid: true,
    color: [102, 81, 51],
    textures: ["log_oak_top", "log_oak", "log_oak_top"],
    hotbar: true,
    soundType: "wood",
    breakTime: 0.6,
  },
  7: {
    id: 7,
    name: "oak_leaves",
    nameJa: "オークの葉",
    solid: true,
    color: [60, 120, 50],
    textures: ["leaves_oak_opaque", "leaves_oak_opaque", "leaves_oak_opaque"],
    hotbar: true,
    soundType: "grass",
    breakTime: 0.2,
  },
  8: {
    id: 8,
    name: "sand",
    nameJa: "砂",
    solid: true,
    color: [219, 211, 160],
    textures: ["sand", "sand", "sand"],
    hotbar: true,
    soundType: "sand",
    breakTime: 0.3,
  },
  9: {
    id: 9,
    name: "glass",
    nameJa: "ガラス",
    solid: true,
    color: [180, 220, 230],
    textures: ["glass", "glass", "glass"],
    hotbar: true,
    soundType: "glass",
    breakTime: 0.15,
  },
  10: {
    id: 10,
    name: "brick",
    nameJa: "レンガ",
    solid: true,
    color: [150, 97, 83],
    textures: ["brick", "brick", "brick"],
    hotbar: true,
    soundType: "stone",
    breakTime: 0.65,
  },
  11: {
    id: 11,
    name: "bedrock",
    nameJa: "岩盤",
    solid: true,
    color: [40, 40, 40],
    textures: ["bedrock", "bedrock", "bedrock"],
    soundType: "stone",
    breakTime: -1, // Unbreakable
  },
  12: {
    id: 12,
    name: "crafting_table",
    nameJa: "作業台",
    solid: true,
    color: [140, 100, 60],
    textures: ["crafting_table_top", "crafting_table_side", "planks_oak"],
    hotbar: true,
    soundType: "wood",
    breakTime: 0.5,
  },
  13: {
    id: 13,
    name: "diamond_block",
    nameJa: "ダイヤブロック",
    solid: true,
    color: [90, 230, 220],
    textures: ["diamond_block", "diamond_block", "diamond_block"],
    hotbar: true,
    soundType: "stone",
    breakTime: 0.8,
  },
  14: {
    id: 14,
    name: "tnt",
    nameJa: "TNT",
    solid: true,
    color: [200, 50, 40],
    textures: ["tnt_top", "tnt_side", "tnt_bottom"],
    hotbar: true,
    soundType: "grass",
    breakTime: 0.1,
  },
};

export const HOTBAR_BLOCKS: BlockId[] = [1, 2, 3, 4, 5, 6, 12, 13, 14];

/** All inventory blocks available in creative/inventory picker */
export const INVENTORY_BLOCKS: BlockId[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
];

/** Map ASCII terrain symbols from the bot API into local block ids. */
export function symbolToBlock(ch: string): BlockId {
  switch (ch) {
    case "#":
    case "b":
      return 1;
    case "=":
      return 2;
    case "-":
      return 8;
    case "^":
      return 3;
    case "+":
      return AIR;
    case "u":
      return 4;
    case "g":
      return AIR;
    case "s":
      return 5;
    default:
      return AIR;
  }
}

/**
 * Closest sandbox block for a Bedrock block name. The sandbox only ships a
 * handful of block types, so this is a deliberate approximation for the
 * online-terrain overlay; unknown names fall back to the ASCII symbol.
 */
const NAME_TO_BLOCK: Record<string, BlockId> = {
  "minecraft:grass_block": 1,
  "minecraft:dirt": 2,
  "minecraft:coarse_dirt": 2,
  "minecraft:rooted_dirt": 2,
  "minecraft:farmland": 2,
  "minecraft:grass_path": 2,
  "minecraft:dirt_path": 2,
  "minecraft:stone": 3,
  "minecraft:deepslate": 3,
  "minecraft:andesite": 3,
  "minecraft:diorite": 3,
  "minecraft:granite": 3,
  "minecraft:basalt": 3,
  "minecraft:polished_basalt": 3,
  "minecraft:blackstone": 3,
  "minecraft:netherrack": 3,
  "minecraft:end_stone": 3,
  "minecraft:obsidian": 3,
  "minecraft:crying_obsidian": 3,
  "minecraft:reinforced_deepslate": 3,
  "minecraft:cobblestone": 4,
  "minecraft:oak_planks": 5,
  "minecraft:spruce_planks": 5,
  "minecraft:birch_planks": 5,
  "minecraft:jungle_planks": 5,
  "minecraft:acacia_planks": 5,
  "minecraft:dark_oak_planks": 5,
  "minecraft:mangrove_planks": 5,
  "minecraft:cherry_planks": 5,
  "minecraft:bamboo_planks": 5,
  "minecraft:bamboo_mosaic": 5,
  "minecraft:oak_log": 6,
  "minecraft:spruce_log": 6,
  "minecraft:birch_log": 6,
  "minecraft:jungle_log": 6,
  "minecraft:acacia_log": 6,
  "minecraft:dark_oak_log": 6,
  "minecraft:mangrove_log": 6,
  "minecraft:cherry_log": 6,
  "minecraft:crimson_stem": 6,
  "minecraft:warped_stem": 6,
  "minecraft:bamboo_block": 6,
  "minecraft:oak_leaves": 7,
  "minecraft:spruce_leaves": 7,
  "minecraft:birch_leaves": 7,
  "minecraft:jungle_leaves": 7,
  "minecraft:acacia_leaves": 7,
  "minecraft:dark_oak_leaves": 7,
  "minecraft:mangrove_leaves": 7,
  "minecraft:cherry_leaves": 7,
  "minecraft:azalea_leaves": 7,
  "minecraft:flowering_azalea_leaves": 7,
  "minecraft:sand": 8,
  "minecraft:red_sand": 8,
  "minecraft:gravel": 8,
  "minecraft:suspicious_sand": 8,
  "minecraft:suspicious_gravel": 8,
  "minecraft:glass": 9,
  "minecraft:ice": 9,
  "minecraft:packed_ice": 9,
  "minecraft:blue_ice": 9,
  "minecraft:brick_block": 10,
  "minecraft:bedrock": 11,
  "minecraft:crafting_table": 12,
  "minecraft:diamond_block": 13,
  "minecraft:diamond_ore": 13,
  "minecraft:tnt": 14,
};

/** Resolve a Bedrock block name to the closest sandbox block id. */
export function blockByName(name: string | undefined): BlockId {
  if (!name) return AIR;
  return NAME_TO_BLOCK[name] ?? AIR;
}
