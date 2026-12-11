export type BlockId = number;

export type { CatalogSound as SoundType } from "./blockCatalog";
import type { CatalogSound as SoundType } from "./blockCatalog";
import itemIcons from "./itemCatalog.json" with { type: "json" };

const VANILLA_ITEM_ICONS: Readonly<Record<string, string>> = itemIcons;

export type BlockRenderKind =
  | "cube"
  | "cross"
  | "slab_bottom"
  | "slab_top"
  | "path"
  | "liquid"
  | "torch";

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
  renderKind?: BlockRenderKind;
  transparent?: boolean;
  alphaTest?: boolean;
  /** Optional vertex tint multiplied with texture (e.g. greyscale grass/water). */
  tint?: [number, number, number];
};

export const AIR: BlockId = 0;

export const BLOCKS: Record<number, BlockDef> = {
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
    alphaTest: true,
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
    transparent: true,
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
    breakTime: -1,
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
  15: {
    id: 15,
    name: "water",
    nameJa: "水",
    solid: false,
    color: [54, 128, 228],
    textures: ["water_still", "water_still", "water_still"],
    soundType: "glass",
    breakTime: -1,
    renderKind: "liquid",
    transparent: true,
    tint: [68, 140, 248],
  },
  16: {
    id: 16,
    name: "lava",
    nameJa: "溶岩",
    solid: false,
    color: [235, 96, 25],
    textures: ["lava_still", "lava_still", "lava_still"],
    soundType: "stone",
    breakTime: -1,
    renderKind: "liquid",
  },
  17: {
    id: 17,
    name: "deepslate",
    nameJa: "深層岩",
    solid: true,
    color: [78, 78, 84],
    textures: ["deepslate/deepslate_top", "deepslate/deepslate", "deepslate/deepslate_top"],
    soundType: "stone",
    breakTime: 0.9,
  },
  18: {
    id: 18,
    name: "cobbled_deepslate",
    nameJa: "深層岩の丸石",
    solid: true,
    color: [72, 72, 78],
    textures: ["deepslate/cobbled_deepslate", "deepslate/cobbled_deepslate", "deepslate/cobbled_deepslate"],
    soundType: "stone",
    breakTime: 0.95,
  },
  19: {
    id: 19,
    name: "granite",
    nameJa: "花崗岩",
    solid: true,
    color: [154, 108, 92],
    textures: ["stone_granite", "stone_granite", "stone_granite"],
    soundType: "stone",
    breakTime: 0.65,
  },
  20: {
    id: 20,
    name: "diorite",
    nameJa: "閃緑岩",
    solid: true,
    color: [188, 188, 192],
    textures: ["stone_diorite", "stone_diorite", "stone_diorite"],
    soundType: "stone",
    breakTime: 0.65,
  },
  21: {
    id: 21,
    name: "andesite",
    nameJa: "安山岩",
    solid: true,
    color: [136, 136, 138],
    textures: ["stone_andesite", "stone_andesite", "stone_andesite"],
    soundType: "stone",
    breakTime: 0.65,
  },
  22: {
    id: 22,
    name: "gravel",
    nameJa: "砂利",
    solid: true,
    color: [130, 127, 126],
    textures: ["gravel", "gravel", "gravel"],
    soundType: "sand",
    breakTime: 0.35,
  },
  23: {
    id: 23,
    name: "sandstone",
    nameJa: "砂岩",
    solid: true,
    color: [218, 208, 158],
    textures: ["sandstone_top", "sandstone_normal", "sandstone_bottom"],
    soundType: "stone",
    breakTime: 0.5,
  },
  24: {
    id: 24,
    name: "coal_ore",
    nameJa: "石炭鉱石",
    solid: true,
    color: [105, 105, 105],
    textures: ["coal_ore", "coal_ore", "coal_ore"],
    soundType: "stone",
    breakTime: 0.8,
  },
  25: {
    id: 25,
    name: "iron_ore",
    nameJa: "鉄鉱石",
    solid: true,
    color: [136, 130, 122],
    textures: ["iron_ore", "iron_ore", "iron_ore"],
    soundType: "stone",
    breakTime: 0.85,
  },
  26: {
    id: 26,
    name: "gold_ore",
    nameJa: "金鉱石",
    solid: true,
    color: [148, 142, 114],
    textures: ["gold_ore", "gold_ore", "gold_ore"],
    soundType: "stone",
    breakTime: 0.85,
  },
  27: {
    id: 27,
    name: "diamond_ore",
    nameJa: "ダイヤモンド鉱石",
    solid: true,
    color: [110, 148, 150],
    textures: ["diamond_ore", "diamond_ore", "diamond_ore"],
    soundType: "stone",
    breakTime: 0.95,
  },
  28: {
    id: 28,
    name: "copper_ore",
    nameJa: "銅鉱石",
    solid: true,
    color: [132, 122, 112],
    textures: ["copper_ore", "copper_ore", "copper_ore"],
    soundType: "stone",
    breakTime: 0.85,
  },
  29: {
    id: 29,
    name: "emerald_ore",
    nameJa: "エメラルド鉱石",
    solid: true,
    color: [105, 145, 115],
    textures: ["emerald_ore", "emerald_ore", "emerald_ore"],
    soundType: "stone",
    breakTime: 0.95,
  },
  30: {
    id: 30,
    name: "lapis_ore",
    nameJa: "ラピスラズリ鉱石",
    solid: true,
    color: [105, 116, 146],
    textures: ["lapis_ore", "lapis_ore", "lapis_ore"],
    soundType: "stone",
    breakTime: 0.85,
  },
  31: {
    id: 31,
    name: "redstone_ore",
    nameJa: "レッドストーン鉱石",
    solid: true,
    color: [140, 108, 108],
    textures: ["redstone_ore", "redstone_ore", "redstone_ore"],
    soundType: "stone",
    breakTime: 0.85,
  },
  32: {
    id: 32,
    name: "spruce_log",
    nameJa: "トウヒの原木",
    solid: true,
    color: [74, 52, 32],
    textures: ["log_spruce_top", "log_spruce", "log_spruce_top"],
    soundType: "wood",
    breakTime: 0.6,
  },
  33: {
    id: 33,
    name: "birch_log",
    nameJa: "シラカバの原木",
    solid: true,
    color: [212, 208, 200],
    textures: ["log_birch_top", "log_birch", "log_birch_top"],
    soundType: "wood",
    breakTime: 0.6,
  },
  34: {
    id: 34,
    name: "jungle_log",
    nameJa: "ジャングルの原木",
    solid: true,
    color: [86, 68, 38],
    textures: ["log_jungle_top", "log_jungle", "log_jungle_top"],
    soundType: "wood",
    breakTime: 0.6,
  },
  35: {
    id: 35,
    name: "acacia_log",
    nameJa: "アカシアの原木",
    solid: true,
    color: [104, 96, 88],
    textures: ["log_acacia_top", "log_acacia", "log_acacia_top"],
    soundType: "wood",
    breakTime: 0.6,
  },
  36: {
    id: 36,
    name: "dark_oak_log",
    nameJa: "ダークオークの原木",
    solid: true,
    color: [62, 46, 28],
    textures: ["log_big_oak_top", "log_big_oak", "log_big_oak_top"],
    soundType: "wood",
    breakTime: 0.6,
  },
  37: {
    id: 37,
    name: "spruce_planks",
    nameJa: "トウヒの木材",
    solid: true,
    color: [114, 84, 48],
    textures: ["planks_spruce", "planks_spruce", "planks_spruce"],
    soundType: "wood",
    breakTime: 0.5,
  },
  38: {
    id: 38,
    name: "birch_planks",
    nameJa: "シラカバの木材",
    solid: true,
    color: [196, 179, 123],
    textures: ["planks_birch", "planks_birch", "planks_birch"],
    soundType: "wood",
    breakTime: 0.5,
  },
  39: {
    id: 39,
    name: "jungle_planks",
    nameJa: "ジャングルの木材",
    solid: true,
    color: [160, 115, 80],
    textures: ["planks_jungle", "planks_jungle", "planks_jungle"],
    soundType: "wood",
    breakTime: 0.5,
  },
  40: {
    id: 40,
    name: "acacia_planks",
    nameJa: "アカシアの木材",
    solid: true,
    color: [168, 90, 50],
    textures: ["planks_acacia", "planks_acacia", "planks_acacia"],
    soundType: "wood",
    breakTime: 0.5,
  },
  41: {
    id: 41,
    name: "dark_oak_planks",
    nameJa: "ダークオークの木材",
    solid: true,
    color: [66, 43, 20],
    textures: ["planks_big_oak", "planks_big_oak", "planks_big_oak"],
    soundType: "wood",
    breakTime: 0.5,
  },
  42: {
    id: 42,
    name: "spruce_leaves",
    nameJa: "トウヒの葉",
    solid: true,
    color: [45, 86, 48],
    textures: ["leaves_spruce_opaque", "leaves_spruce_opaque", "leaves_spruce_opaque"],
    soundType: "grass",
    breakTime: 0.2,
  },
  43: {
    id: 43,
    name: "birch_leaves",
    nameJa: "シラカバの葉",
    solid: true,
    color: [86, 128, 66],
    textures: ["leaves_birch_opaque", "leaves_birch_opaque", "leaves_birch_opaque"],
    soundType: "grass",
    breakTime: 0.2,
  },
  44: {
    id: 44,
    name: "dark_oak_leaves",
    nameJa: "ダークオークの葉",
    solid: true,
    color: [52, 102, 42],
    textures: ["leaves_big_oak_opaque", "leaves_big_oak_opaque", "leaves_big_oak_opaque"],
    soundType: "grass",
    breakTime: 0.2,
  },
  45: {
    id: 45,
    name: "snow",
    nameJa: "雪",
    solid: true,
    color: [240, 245, 250],
    textures: ["snow", "snow", "snow"],
    soundType: "sand",
    breakTime: 0.25,
  },
  46: {
    id: 46,
    name: "ice",
    nameJa: "氷",
    solid: true,
    color: [148, 186, 245],
    textures: ["ice", "ice", "ice"],
    soundType: "glass",
    breakTime: 0.3,
    transparent: true,
  },
  47: {
    id: 47,
    name: "packed_ice",
    nameJa: "氷塊",
    solid: true,
    color: [136, 174, 232],
    textures: ["ice_packed", "ice_packed", "ice_packed"],
    soundType: "glass",
    breakTime: 0.35,
  },
  48: {
    id: 48,
    name: "dirt_path",
    nameJa: "草の道",
    solid: true,
    color: [152, 122, 72],
    textures: ["grass_path_top", "grass_path_side", "dirt"],
    soundType: "grass",
    breakTime: 0.35,
    renderKind: "path",
  },
  49: {
    id: 49,
    name: "farmland",
    nameJa: "耕地",
    solid: true,
    color: [108, 74, 46],
    textures: ["farmland_dry", "dirt", "dirt"],
    soundType: "sand",
    breakTime: 0.35,
    renderKind: "path",
  },
  50: {
    id: 50,
    name: "stone_bricks",
    nameJa: "石レンガ",
    solid: true,
    color: [122, 122, 122],
    textures: ["stonebrick", "stonebrick", "stonebrick"],
    soundType: "stone",
    breakTime: 0.65,
  },
  51: {
    id: 51,
    name: "mossy_cobblestone",
    nameJa: "苔むした丸石",
    solid: true,
    color: [98, 120, 94],
    textures: ["cobblestone_mossy", "cobblestone_mossy", "cobblestone_mossy"],
    soundType: "stone",
    breakTime: 0.7,
  },
  52: {
    id: 52,
    name: "obsidian",
    nameJa: "黒曜石",
    solid: true,
    color: [28, 22, 42],
    textures: ["obsidian", "obsidian", "obsidian"],
    soundType: "stone",
    breakTime: 4.5,
  },
  53: {
    id: 53,
    name: "netherrack",
    nameJa: "ネザーラック",
    solid: true,
    color: [110, 46, 46],
    textures: ["netherrack", "netherrack", "netherrack"],
    soundType: "stone",
    breakTime: 0.3,
  },
  54: {
    id: 54,
    name: "end_stone",
    nameJa: "エンドストーン",
    solid: true,
    color: [218, 222, 168],
    textures: ["end_stone", "end_stone", "end_stone"],
    soundType: "stone",
    breakTime: 0.8,
  },
  55: {
    id: 55,
    name: "glowstone",
    nameJa: "グロウストーン",
    solid: true,
    color: [228, 194, 112],
    textures: ["glowstone", "glowstone", "glowstone"],
    soundType: "glass",
    breakTime: 0.3,
  },
  56: {
    id: 56,
    name: "sea_lantern",
    nameJa: "シーランタン",
    solid: true,
    color: [188, 224, 218],
    textures: ["sea_lantern", "sea_lantern", "sea_lantern"],
    soundType: "glass",
    breakTime: 0.3,
  },
  57: {
    id: 57,
    name: "chest",
    nameJa: "チェスト",
    solid: true,
    color: [164, 116, 48],
    textures: ["chest_top", "chest_front", "chest_top"],
    soundType: "wood",
    breakTime: 0.6,
  },
  58: {
    id: 58,
    name: "furnace",
    nameJa: "かまど",
    solid: true,
    color: [118, 118, 118],
    textures: ["furnace_top", "furnace_front_off", "furnace_top"],
    soundType: "stone",
    breakTime: 0.75,
  },
  59: {
    id: 59,
    name: "bookshelf",
    nameJa: "本棚",
    solid: true,
    color: [148, 116, 76],
    textures: ["planks_oak", "bookshelf", "planks_oak"],
    soundType: "wood",
    breakTime: 0.5,
  },
  60: {
    id: 60,
    name: "clay",
    nameJa: "粘土",
    solid: true,
    color: [158, 164, 176],
    textures: ["clay", "clay", "clay"],
    soundType: "sand",
    breakTime: 0.35,
  },
  61: {
    id: 61,
    name: "pumpkin",
    nameJa: "カボチャ",
    solid: true,
    color: [204, 120, 32],
    textures: ["pumpkin_top", "pumpkin_side", "pumpkin_top"],
    soundType: "wood",
    breakTime: 0.4,
  },
  62: {
    id: 62,
    name: "melon",
    nameJa: "スイカ",
    solid: true,
    color: [120, 168, 48],
    textures: ["melon_top", "melon_side", "melon_top"],
    soundType: "wood",
    breakTime: 0.4,
  },
  63: {
    id: 63,
    name: "hay_block",
    nameJa: "干草の俵",
    solid: true,
    color: [192, 160, 56],
    textures: ["hay_block_top", "hay_block_side", "hay_block_top"],
    soundType: "grass",
    breakTime: 0.3,
  },
  64: {
    id: 64,
    name: "sponge",
    nameJa: "スポンジ",
    solid: true,
    color: [196, 192, 74],
    textures: ["sponge", "sponge", "sponge"],
    soundType: "grass",
    breakTime: 0.3,
  },
  65: {
    id: 65,
    name: "short_grass",
    nameJa: "草",
    solid: false,
    color: [98, 160, 58],
    textures: ["tallgrass", "tallgrass", "tallgrass"],
    soundType: "grass",
    breakTime: 0,
    renderKind: "cross",
    alphaTest: true,
    tint: [112, 182, 72],
  },
  66: {
    id: 66,
    name: "dandelion",
    nameJa: "タンポポ",
    solid: false,
    color: [240, 212, 48],
    textures: ["flower_dandelion", "flower_dandelion", "flower_dandelion"],
    soundType: "grass",
    breakTime: 0,
    renderKind: "cross",
    alphaTest: true,
  },
  67: {
    id: 67,
    name: "poppy",
    nameJa: "ポピー",
    solid: false,
    color: [220, 48, 48],
    textures: ["flower_rose", "flower_rose", "flower_rose"],
    soundType: "grass",
    breakTime: 0,
    renderKind: "cross",
    alphaTest: true,
  },
  68: {
    id: 68,
    name: "torch",
    nameJa: "たいまつ",
    solid: false,
    color: [245, 200, 88],
    textures: ["torch_on", "torch_on", "torch_on"],
    soundType: "wood",
    breakTime: 0,
    renderKind: "torch",
    alphaTest: true,
  },
  69: {
    id: 69,
    name: "oak_slab",
    nameJa: "オークのハーフブロック",
    solid: true,
    color: [162, 130, 78],
    textures: ["planks_oak", "planks_oak", "planks_oak"],
    soundType: "wood",
    breakTime: 0.5,
    renderKind: "slab_bottom",
  },
  70: {
    id: 70,
    name: "stone_slab",
    nameJa: "石のハーフブロック",
    solid: true,
    color: [148, 148, 148],
    textures: ["stone_slab_top", "stone_slab_side", "stone_slab_top"],
    soundType: "stone",
    breakTime: 0.65,
    renderKind: "slab_bottom",
  },
  71: {
    id: 71,
    name: "white_wool",
    nameJa: "白色の羊毛",
    solid: true,
    color: [232, 234, 236],
    textures: ["wool_colored_white", "wool_colored_white", "wool_colored_white"],
    soundType: "grass",
    breakTime: 0.3,
  },
  72: {
    id: 72,
    name: "red_wool",
    nameJa: "赤色の羊毛",
    solid: true,
    color: [168, 44, 40],
    textures: ["wool_colored_red", "wool_colored_red", "wool_colored_red"],
    soundType: "grass",
    breakTime: 0.3,
  },
  73: {
    id: 73,
    name: "deepslate_diamond_ore",
    nameJa: "深層ダイヤモンド鉱石",
    solid: true,
    color: [78, 118, 126],
    textures: ["deepslate/deepslate_diamond_ore", "deepslate/deepslate_diamond_ore", "deepslate/deepslate_diamond_ore"],
    soundType: "stone",
    breakTime: 1.2,
  },
  74: {
    id: 74,
    name: "deepslate_iron_ore",
    nameJa: "深層鉄鉱石",
    solid: true,
    color: [98, 92, 88],
    textures: ["deepslate/deepslate_iron_ore", "deepslate/deepslate_iron_ore", "deepslate/deepslate_iron_ore"],
    soundType: "stone",
    breakTime: 1.1,
  },
  75: {
    id: 75,
    name: "deepslate_gold_ore",
    nameJa: "深層金鉱石",
    solid: true,
    color: [110, 102, 74],
    textures: ["deepslate/deepslate_gold_ore", "deepslate/deepslate_gold_ore", "deepslate/deepslate_gold_ore"],
    soundType: "stone",
    breakTime: 1.1,
  },
  76: {
    id: 76,
    name: "crying_obsidian",
    nameJa: "泣く黒曜石",
    solid: true,
    color: [66, 32, 118],
    textures: ["crying_obsidian", "crying_obsidian", "crying_obsidian"],
    soundType: "stone",
    breakTime: 4.5,
  },
  77: {
    id: 77,
    name: "blue_ice",
    nameJa: "青氷",
    solid: true,
    color: [116, 168, 250],
    textures: ["blue_ice", "blue_ice", "blue_ice"],
    soundType: "glass",
    breakTime: 0.35,
  },
};

export const HOTBAR_BLOCKS: BlockId[] = [1, 2, 3, 4, 5, 6, 12, 13, 14];

/** All inventory blocks available in creative/inventory picker */
export const INVENTORY_BLOCKS: BlockId[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
  17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27,
  32, 33, 37, 38, 45, 46, 50, 52, 53, 55, 57, 58, 59, 61, 62, 68, 71, 72,
];

/** Map ASCII terrain symbols from the bot API into local block ids. */
export function symbolToBlock(ch: string): BlockId {
  switch (ch) {
    case "#":
    case "b":
      return 1;
    case "=":
      return 48;
    case "-":
      return 69;
    case "^":
      return 70;
    case "+":
      return AIR;
    case "u":
      return 4;
    case "g":
      return 65;
    case "s":
      return 5;
    default:
      return AIR;
  }
}

const NAME_TO_BLOCK: Record<string, BlockId> = {
  "minecraft:grass_block": 1,
  "minecraft:mycelium": 1,
  "minecraft:podzol": 1,
  "minecraft:dirt": 2,
  "minecraft:coarse_dirt": 2,
  "minecraft:rooted_dirt": 2,
  "minecraft:mud": 2,
  "minecraft:farmland": 49,
  "minecraft:grass_path": 48,
  "minecraft:dirt_path": 48,
  "minecraft:stone": 3,
  "minecraft:smooth_stone": 3,
  "minecraft:deepslate": 17,
  "minecraft:cobbled_deepslate": 18,
  "minecraft:polished_deepslate": 18,
  "minecraft:granite": 19,
  "minecraft:polished_granite": 19,
  "minecraft:diorite": 20,
  "minecraft:polished_diorite": 20,
  "minecraft:andesite": 21,
  "minecraft:polished_andesite": 21,
  "minecraft:tuff": 17,
  "minecraft:basalt": 17,
  "minecraft:polished_basalt": 17,
  "minecraft:blackstone": 18,
  "minecraft:netherrack": 53,
  "minecraft:end_stone": 54,
  "minecraft:obsidian": 52,
  "minecraft:crying_obsidian": 76,
  "minecraft:reinforced_deepslate": 17,
  "minecraft:cobblestone": 4,
  "minecraft:mossy_cobblestone": 51,
  "minecraft:stonebrick": 50,
  "minecraft:stone_bricks": 50,
  "minecraft:oak_planks": 5,
  "minecraft:spruce_planks": 37,
  "minecraft:birch_planks": 38,
  "minecraft:jungle_planks": 39,
  "minecraft:acacia_planks": 40,
  "minecraft:dark_oak_planks": 41,
  "minecraft:mangrove_planks": 5,
  "minecraft:cherry_planks": 5,
  "minecraft:bamboo_planks": 5,
  "minecraft:bamboo_mosaic": 5,
  "minecraft:crimson_planks": 5,
  "minecraft:warped_planks": 5,
  "minecraft:oak_log": 6,
  "minecraft:spruce_log": 32,
  "minecraft:birch_log": 33,
  "minecraft:jungle_log": 34,
  "minecraft:acacia_log": 35,
  "minecraft:dark_oak_log": 36,
  "minecraft:mangrove_log": 6,
  "minecraft:cherry_log": 33,
  "minecraft:crimson_stem": 53,
  "minecraft:warped_stem": 6,
  "minecraft:bamboo_block": 6,
  "minecraft:oak_leaves": 7,
  "minecraft:spruce_leaves": 42,
  "minecraft:birch_leaves": 43,
  "minecraft:jungle_leaves": 7,
  "minecraft:acacia_leaves": 7,
  "minecraft:dark_oak_leaves": 44,
  "minecraft:mangrove_leaves": 7,
  "minecraft:cherry_leaves": 43,
  "minecraft:azalea_leaves": 7,
  "minecraft:flowering_azalea_leaves": 7,
  "minecraft:sand": 8,
  "minecraft:red_sand": 8,
  "minecraft:gravel": 22,
  "minecraft:sandstone": 23,
  "minecraft:red_sandstone": 23,
  "minecraft:suspicious_sand": 8,
  "minecraft:suspicious_gravel": 22,
  "minecraft:clay": 60,
  "minecraft:snow": 45,
  "minecraft:snow_layer": 45,
  "minecraft:powder_snow": 45,
  "minecraft:glass": 9,
  "minecraft:tinted_glass": 9,
  "minecraft:ice": 46,
  "minecraft:packed_ice": 47,
  "minecraft:blue_ice": 77,
  "minecraft:water": 15,
  "minecraft:flowing_water": 15,
  "minecraft:lava": 16,
  "minecraft:flowing_lava": 16,
  "minecraft:brick_block": 10,
  "minecraft:bricks": 10,
  "minecraft:bedrock": 11,
  "minecraft:crafting_table": 12,
  "minecraft:chest": 57,
  "minecraft:trapped_chest": 57,
  "minecraft:furnace": 58,
  "minecraft:lit_furnace": 58,
  "minecraft:bookshelf": 59,
  "minecraft:glowstone": 55,
  "minecraft:sea_lantern": 56,
  "minecraft:pumpkin": 61,
  "minecraft:carved_pumpkin": 61,
  "minecraft:lit_pumpkin": 61,
  "minecraft:melon_block": 62,
  "minecraft:hay_block": 63,
  "minecraft:sponge": 64,
  "minecraft:diamond_block": 13,
  "minecraft:coal_ore": 24,
  "minecraft:iron_ore": 25,
  "minecraft:gold_ore": 26,
  "minecraft:diamond_ore": 27,
  "minecraft:copper_ore": 28,
  "minecraft:emerald_ore": 29,
  "minecraft:lapis_ore": 30,
  "minecraft:redstone_ore": 31,
  "minecraft:lit_redstone_ore": 31,
  "minecraft:deepslate_diamond_ore": 73,
  "minecraft:deepslate_iron_ore": 74,
  "minecraft:deepslate_gold_ore": 75,
  "minecraft:deepslate_coal_ore": 24,
  "minecraft:deepslate_copper_ore": 28,
  "minecraft:deepslate_emerald_ore": 29,
  "minecraft:deepslate_lapis_ore": 30,
  "minecraft:deepslate_redstone_ore": 31,
  "minecraft:tnt": 14,
  "minecraft:short_grass": 65,
  "minecraft:tall_grass": 65,
  "minecraft:fern": 65,
  "minecraft:large_fern": 65,
  "minecraft:dandelion": 66,
  "minecraft:yellow_flower": 66,
  "minecraft:poppy": 67,
  "minecraft:red_flower": 67,
  "minecraft:torch": 68,
  "minecraft:oak_slab": 69,
  "minecraft:stone_slab": 70,
  "minecraft:white_wool": 71,
  "minecraft:red_wool": 72,
};

/** Resolve a Bedrock block name to the closest sandbox block id. */
export function blockByName(name: string | undefined): BlockId {
  if (!name) return AIR;
  const short = name.replace(/^minecraft:/, "");
  const qualified = `minecraft:${short}`;
  if (Object.hasOwn(NAME_TO_BLOCK, qualified)) return NAME_TO_BLOCK[qualified]!;
  if (short.endsWith("_slab")) return short.includes("stone") || short.includes("brick") ? 70 : 69;
  if (short.endsWith("_planks") || short.endsWith("_stairs") || short.endsWith("_fence") || short.endsWith("_door") || short.endsWith("_trapdoor")) {
    if (short.includes("stone") || short.includes("cobble") || short.includes("brick")) return 50;
    if (short.includes("spruce")) return 37;
    if (short.includes("birch")) return 38;
    if (short.includes("dark_oak")) return 41;
    return 5;
  }
  if (short.endsWith("_log") || short.endsWith("_wood")) return 6;
  if (short.endsWith("_leaves")) return 7;
  if (short.endsWith("_wool")) return short.includes("red") ? 72 : 71;
  if (short.endsWith("_glass") || short.endsWith("_glass_pane")) return 9;
  if (short.endsWith("_ore")) return 25;
  if (short.includes("flower") || short.includes("tulip") || short.includes("orchid")) return 67;
  if (short.includes("torch")) return 68;
  return AIR;
}

const ITEM_STEM_OVERRIDES: Record<string, string> = {
  // Food & fish
  cooked_beef: "beef_cooked",
  beef: "beef_raw",
  cooked_porkchop: "porkchop_cooked",
  porkchop: "porkchop_raw",
  cooked_chicken: "chicken_cooked",
  chicken: "chicken_raw",
  cooked_mutton: "mutton_cooked",
  mutton: "mutton_raw",
  cooked_rabbit: "rabbit_cooked",
  rabbit: "rabbit_raw",
  cooked_cod: "fish_cooked",
  cod: "fish_raw",
  cooked_salmon: "fish_salmon_cooked",
  salmon: "fish_salmon_raw",
  pufferfish: "fish_pufferfish_raw",
  tropical_fish: "fish_clownfish_raw",
  golden_apple: "apple_golden",
  enchanted_golden_apple: "apple_golden",
  golden_carrot: "carrot_golden",
  melon_slice: "melon",
  glistering_melon_slice: "melon_speckled",
  baked_potato: "potato_baked",
  poisonous_potato: "potato_poisonous",
  popped_chorus_fruit: "chorus_fruit_popped",
  fermented_spider_eye: "spider_eye_fermented",
  // Tools & armor
  wooden_sword: "wood_sword",
  wooden_pickaxe: "wood_pickaxe",
  wooden_axe: "wood_axe",
  wooden_shovel: "wood_shovel",
  wooden_hoe: "wood_hoe",
  golden_sword: "gold_sword",
  golden_pickaxe: "gold_pickaxe",
  golden_axe: "gold_axe",
  golden_shovel: "gold_shovel",
  golden_hoe: "gold_hoe",
  golden_helmet: "gold_helmet",
  golden_chestplate: "gold_chestplate",
  golden_leggings: "gold_leggings",
  golden_boots: "gold_boots",
  golden_horse_armor: "gold_horse_armor",
  turtle_helmet: "turtle_helmet",
  elytra: "elytra",
  broken_elytra: "broken_elytra",
  shield: "empty_armor_slot_shield",
  trident: "trident",
  bow: "bow_standby",
  crossbow: "crossbow_standby",
  fishing_rod: "fishing_rod_uncast",
  // Buckets
  bucket: "bucket_empty",
  water_bucket: "bucket_water",
  lava_bucket: "bucket_lava",
  milk_bucket: "bucket_milk",
  powder_snow_bucket: "bucket_powder_snow",
  cod_bucket: "bucket_cod",
  salmon_bucket: "bucket_salmon",
  pufferfish_bucket: "bucket_pufferfish",
  tropical_fish_bucket: "bucket_tropical",
  axolotl_bucket: "bucket_axolotl",
  tadpole_bucket: "bucket_tadpole",
  // Books & maps
  book: "book_normal",
  writable_book: "book_writable",
  written_book: "book_written",
  enchanted_book: "book_enchanted",
  filled_map: "map_filled",
  empty_map: "map_empty",
  // Potions & brewing
  potion: "potion_bottle_drinkable",
  splash_potion: "potion_bottle_splash",
  lingering_potion: "potion_bottle_lingering",
  glass_bottle: "potion_bottle_empty",
  // Redstone, rails, minecarts, utility
  redstone: "redstone_dust",
  clock: "clock_item",
  compass: "compass_item",
  recovery_compass: "recovery_compass_item",
  minecart: "minecart_normal",
  chest_minecart: "minecart_chest",
  hopper_minecart: "minecart_hopper",
  tnt_minecart: "minecart_tnt",
  furnace_minecart: "minecart_furnace",
  command_block_minecart: "minecart_command_block",
  // Dyes & pigments
  ink_sac: "dye_powder_black",
  glow_ink_sac: "dye_powder_glow",
  bone_meal: "dye_powder_white",
  cocoa_beans: "dye_powder_brown",
  lapis_lazuli: "dye_powder_blue",
  // Doors, signs, boats, candles, banners, seeds, misc
  oak_door: "door_wood",
  wooden_door: "door_wood",
  iron_door: "door_iron",
  spruce_door: "door_spruce",
  birch_door: "door_birch",
  jungle_door: "door_jungle",
  acacia_door: "door_acacia",
  dark_oak_door: "door_dark_oak",
  crimson_door: "crimson_door",
  warped_door: "warped_door",
  mangrove_door: "mangrove_door",
  cherry_door: "door_cherry",
  bamboo_door: "door_wood",
  pale_oak_door: "door_birch",
  poplar_door: "door_birch",
  copper_door: "door_iron",
  exposed_copper_door: "door_iron",
  weathered_copper_door: "door_iron",
  oxidized_copper_door: "door_iron",
  waxed_copper_door: "door_iron",
  waxed_exposed_copper_door: "door_iron",
  waxed_weathered_copper_door: "door_iron",
  waxed_oxidized_copper_door: "door_iron",
  oak_sign: "sign",
  standing_sign: "sign",
  wall_sign: "sign",
  dark_oak_sign: "sign_darkoak",
  mangrove_sign: "mangrove_sign",
  cherry_sign: "sign_cherry",
  cherry_standing_sign: "sign_cherry",
  cherry_wall_sign: "sign_cherry",
  cherry_hanging_sign: "sign_cherry",
  bamboo_sign: "sign",
  pale_oak_sign: "sign_birch",
  mangrove_boat: "mangrove_boat",
  cherry_boat: "boat_cherry",
  pale_oak_boat: "boat_birch",
  bamboo_raft: "boat_oak",
  bamboo_chest_raft: "oak_chest_boat",
  cherry_chest_boat: "cherry_chest_boat",
  pale_oak_chest_boat: "birch_chest_boat",
  banner: "banner_pattern",
  brush: "feather",
  mace: "iron_axe",
  wind_charge: "snowball",
  breeze_rod: "blaze_rod",
  trial_key: "gold_nugget",
  ominous_trial_key: "diamond",
  heavy_core: "iron_ingot",
  wheat_seeds: "seeds_wheat",
  pumpkin_seeds: "seeds_pumpkin",
  melon_seeds: "seeds_melon",
  beetroot_seeds: "seeds_beetroot",
  sugar_cane: "reeds",
  nether_brick: "netherbrick",
  netherbrick: "netherbrick",
  slime_ball: "slimeball",
  totem_of_undying: "totem",
  fire_charge: "fireball",
  firework_rocket: "fireworks",
  firework_star: "fireworks_charge",
  heart_of_the_sea: "heartofthesea_closed",
  nautilus_shell: "nautilus",
  scute: "turtle_shell_piece",
  turtle_scute: "turtle_shell_piece",
  bell: "villagebell",
  ender_pearl: "ender_pearl",
  gunpowder: "gunpowder",
  string: "string",
  bone: "bone",
  feather: "feather",
  flint_and_steel: "flint_and_steel",
  shears: "shears",
};

function resolveItemTextureStem(stem: string): string {
  const direct = ITEM_STEM_OVERRIDES[stem];
  if (direct) return direct;

  // *_dye -> dye_powder_<color>
  if (stem.endsWith("_dye")) {
    const color = stem.slice(0, -4);
    return `dye_powder_${color === "light_gray" ? "silver" : color}`;
  }
  // bed / *_bed -> bed_<color>
  if (stem === "bed") {
    return "bed_red";
  }
  if (stem.endsWith("_bed")) {
    const color = stem.slice(0, -4);
    return `bed_${color === "light_gray" ? "silver" : color}`;
  }
  // *_boat (non-chest) -> boat_<wood>
  if (stem.endsWith("_boat") && !stem.endsWith("_chest_boat")) {
    const wood = stem.slice(0, -5);
    return `boat_${wood}`;
  }
  // *_hanging_sign -> sign_<wood>
  if (stem.endsWith("_hanging_sign")) {
    const wood = stem.slice(0, -"_hanging_sign".length);
    if (wood === "oak" || wood === "bamboo") return "sign";
    if (wood === "dark_oak") return "sign_darkoak";
    if (wood === "mangrove") return "mangrove_sign";
    if (wood === "cherry") return "sign_cherry";
    if (wood === "pale_oak") return "sign_birch";
    return `sign_${wood}`;
  }
  // *_sign -> sign_<wood>
  if (stem.endsWith("_sign")) {
    const wood = stem.slice(0, -5);
    if (wood === "oak") return "sign";
    if (wood === "dark_oak") return "sign_darkoak";
    if (wood === "mangrove") return "mangrove_sign";
    return `sign_${wood}`;
  }
  // *_banner -> banner_pattern
  if (stem.endsWith("_banner")) {
    return "banner_pattern";
  }
  // candle / *_candle -> candles/<stem>
  if (stem === "candle" || stem.endsWith("_candle")) {
    return `candles/${stem}`;
  }
  // music_disc_* -> record_<name>
  if (stem.startsWith("music_disc_")) {
    return `record_${stem.slice("music_disc_".length)}`;
  }
  // *_spawn_egg -> egg_<mob>
  if (stem.endsWith("_spawn_egg")) {
    const mob = stem.slice(0, -"_spawn_egg".length);
    return `egg_${mob}`;
  }
  return stem;
}

/** Resolve an inventory item or block name to its texture URL under `/mc-textures/`. */
export function itemTexturePath(
  itemName: string | null | undefined,
  blockName?: string | null | undefined,
): string | null {
  const stem = itemName?.match(/^(?:minecraft:)?([a-z0-9_]+)$/)?.[1];
  if (stem === "air") return null;
  if (stem && Object.hasOwn(VANILLA_ITEM_ICONS, stem)) {
    return `/mc-textures/${VANILLA_ITEM_ICONS[stem].split("/").map(encodeURIComponent).join("/")}`;
  }
  const encodeItemPath = (rel: string) =>
    `/mc-textures/items/${rel.split("/").map(encodeURIComponent).join("/")}.png`;
  // Prefer item-specific icon when an explicit override or item-icon pattern exists (e.g. doors, beds, signs, candles, banners, armor, tools, sugar_cane, cake).
  if (
    stem &&
    (stem in ITEM_STEM_OVERRIDES ||
      stem === "bed" ||
      stem === "candle" ||
      /(?:_dye|_bed|_boat|_sign|_spawn_egg|_door|_candle|_banner|_helmet|_chestplate|_leggings|_boots|_horse_armor|_sword|_pickaxe|_axe|_shovel|_hoe)$/.test(stem) ||
      stem.startsWith("music_disc_"))
  ) {
    return encodeItemPath(resolveItemTextureStem(stem));
  }
  const block = blockByName(blockName ?? itemName ?? undefined);
  if (block !== AIR && BLOCKS[block]) {
    const tex = BLOCKS[block].textures[1];
    if (tex) {
      return `/mc-textures/blocks/${tex.split("/").map(encodeURIComponent).join("/")}.png`;
    }
  }
  if (!stem) return null;
  const resolved = resolveItemTextureStem(stem);
  return encodeItemPath(resolved);
}
