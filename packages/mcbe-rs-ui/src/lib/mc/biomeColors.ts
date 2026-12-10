/**
 * Bedrock biome color palette (grass, foliage, water) and separable 5x5 biome-blend
 * gradient smoother for seamless transitions across biome borders.
 */

export type Rgb = readonly [number, number, number];

export interface BiomeColorSet {
  readonly grass: Rgb;
  readonly foliage: Rgb;
  readonly water: Rgb;
}

export const DEFAULT_BIOME_COLORS: BiomeColorSet = {
  grass: [145, 189, 89],
  foliage: [119, 171, 47],
  water: [68, 175, 245],
};

const BIOME_TABLE: Record<string, BiomeColorSet> = {
  // Temperate / Plains / Forests
  plains: { grass: [145, 189, 89], foliage: [119, 171, 47], water: [68, 175, 245] },
  sunflower_plains: { grass: [145, 189, 89], foliage: [119, 171, 47], water: [68, 175, 245] },
  meadow: { grass: [131, 187, 109], foliage: [99, 169, 72], water: [14, 78, 207] },
  cherry_grove: { grass: [182, 219, 97], foliage: [182, 219, 97], water: [93, 183, 239] },
  forest: { grass: [121, 192, 90], foliage: [89, 174, 48], water: [30, 151, 242] },
  flower_forest: { grass: [121, 192, 90], foliage: [89, 174, 48], water: [32, 163, 204] },
  birch_forest: { grass: [136, 187, 103], foliage: [106, 169, 65], water: [6, 119, 206] },
  birch_forest_hills: { grass: [136, 187, 103], foliage: [106, 169, 65], water: [10, 116, 196] },
  birch_forest_mutated: { grass: [136, 187, 103], foliage: [106, 169, 65], water: [6, 119, 206] },
  dark_forest: { grass: [80, 122, 50], foliage: [89, 174, 48], water: [59, 108, 209] },
  roofed_forest: { grass: [80, 122, 50], foliage: [89, 174, 48], water: [59, 108, 209] },
  roofed_forest_mutated: { grass: [80, 122, 50], foliage: [89, 174, 48], water: [59, 108, 209] },
  pale_garden: { grass: [119, 130, 114], foliage: [135, 141, 118], water: [118, 136, 157] },

  // Jungle
  jungle: { grass: [89, 201, 60], foliage: [48, 187, 11], water: [20, 162, 197] },
  jungle_hills: { grass: [89, 201, 60], foliage: [48, 187, 11], water: [27, 158, 216] },
  jungle_edge: { grass: [100, 199, 63], foliage: [62, 184, 15], water: [13, 138, 227] },
  sparse_jungle: { grass: [100, 199, 63], foliage: [62, 184, 15], water: [13, 138, 227] },
  bamboo_jungle: { grass: [89, 201, 60], foliage: [48, 187, 11], water: [20, 162, 197] },
  bamboo_jungle_hills: { grass: [89, 201, 60], foliage: [48, 187, 11], water: [27, 158, 216] },

  // Swamp / Mangrove
  swamp: { grass: [106, 112, 57], foliage: [106, 112, 57], water: [76, 101, 89] },
  swampland: { grass: [106, 112, 57], foliage: [106, 112, 57], water: [76, 101, 89] },
  swampland_mutated: { grass: [106, 112, 57], foliage: [106, 112, 57], water: [76, 101, 89] },
  mangrove_swamp: { grass: [106, 112, 57], foliage: [141, 177, 39], water: [58, 122, 106] },

  // Warm / Arid / Badlands
  desert: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [50, 165, 152] },
  desert_hills: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [26, 122, 161] },
  savanna: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [44, 139, 156] },
  savanna_plateau: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [37, 144, 168] },
  savanna_mutated: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [37, 144, 168] },
  badlands: { grass: [144, 129, 77], foliage: [158, 129, 77], water: [78, 127, 129] },
  mesa: { grass: [144, 129, 77], foliage: [158, 129, 77], water: [78, 127, 129] },
  mesa_plateau: { grass: [144, 129, 77], foliage: [158, 129, 77], water: [85, 128, 158] },
  mesa_plateau_stone: { grass: [144, 129, 77], foliage: [158, 129, 77], water: [85, 128, 158] },
  mesa_bryce: { grass: [144, 129, 77], foliage: [158, 129, 77], water: [73, 127, 153] },
  wooded_badlands: { grass: [144, 129, 77], foliage: [158, 129, 77], water: [85, 128, 158] },

  // Cold / Taiga / Mountains / Snowy
  taiga: { grass: [134, 183, 131], foliage: [104, 164, 100], water: [40, 112, 130] },
  taiga_hills: { grass: [134, 183, 131], foliage: [104, 164, 100], water: [35, 101, 131] },
  taiga_mutated: { grass: [134, 183, 131], foliage: [104, 164, 100], water: [30, 107, 130] },
  mega_taiga: { grass: [134, 184, 127], foliage: [104, 165, 95], water: [45, 109, 119] },
  redwood_taiga_mutated: { grass: [134, 184, 127], foliage: [104, 165, 95], water: [45, 109, 119] },
  cold_taiga: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [32, 94, 131] },
  snowy_taiga: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [32, 94, 131] },
  ice_plains: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [20, 85, 155] },
  snowy_plains: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [20, 85, 155] },
  ice_plains_spikes: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [20, 85, 155] },
  grove: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [14, 78, 207] },
  snowy_slopes: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [14, 78, 207] },
  jagged_peaks: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [14, 78, 207] },
  frozen_peaks: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [14, 78, 207] },
  stony_peaks: { grass: [154, 190, 91], foliage: [130, 172, 30], water: [0, 123, 247] },
  extreme_hills: { grass: [138, 182, 137], foliage: [109, 163, 107], water: [0, 123, 247] },
  windswept_hills: { grass: [138, 182, 137], foliage: [109, 163, 107], water: [0, 123, 247] },

  // Mushroom / Caves / Aquatic
  mushroom_island: { grass: [85, 201, 63], foliage: [43, 187, 15], water: [138, 137, 151] },
  mushroom_island_shore: { grass: [85, 201, 63], foliage: [43, 187, 15], water: [129, 129, 151] },
  mushroom_fields: { grass: [85, 201, 63], foliage: [43, 187, 15], water: [138, 137, 151] },
  lush_caves: { grass: [145, 189, 89], foliage: [119, 171, 47], water: [68, 175, 245] },
  dripstone_caves: { grass: [145, 189, 89], foliage: [119, 171, 47], water: [68, 175, 245] },
  deep_dark: { grass: [145, 189, 89], foliage: [119, 171, 47], water: [68, 175, 245] },
  ocean: { grass: [142, 185, 113], foliage: [113, 167, 77], water: [23, 135, 212] },
  deep_ocean: { grass: [142, 185, 113], foliage: [113, 167, 77], water: [23, 135, 212] },
  warm_ocean: { grass: [142, 185, 113], foliage: [113, 167, 77], water: [2, 176, 229] },
  lukewarm_ocean: { grass: [142, 185, 113], foliage: [113, 167, 77], water: [13, 150, 219] },
  cold_ocean: { grass: [142, 185, 113], foliage: [113, 167, 77], water: [32, 128, 201] },
  frozen_ocean: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [37, 112, 179] },
  river: { grass: [142, 185, 113], foliage: [113, 167, 77], water: [0, 132, 255] },
  frozen_river: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [24, 83, 144] },
  beach: { grass: [145, 189, 89], foliage: [119, 171, 47], water: [21, 124, 171] },
  cold_beach: { grass: [128, 180, 151], foliage: [96, 161, 123], water: [20, 99, 165] },
  stone_beach: { grass: [138, 182, 137], foliage: [109, 163, 107], water: [13, 103, 187] },

  // Nether & End
  hell: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [144, 89, 87] },
  nether_wastes: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [144, 89, 87] },
  crimson_forest: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [144, 89, 87] },
  warped_forest: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [144, 89, 87] },
  soul_sand_valley: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [144, 89, 87] },
  basalt_deltas: { grass: [191, 183, 85], foliage: [174, 164, 42], water: [63, 118, 228] },
  the_end: { grass: [142, 185, 113], foliage: [113, 167, 77], water: [98, 82, 158] },
};

export function resolveBiomeColors(biomeName: string | null | undefined): BiomeColorSet {
  if (!biomeName) return DEFAULT_BIOME_COLORS;
  const clean = biomeName.replace(/^minecraft:/, "").toLowerCase();
  const exact = BIOME_TABLE[clean];
  if (exact) return exact;
  if (clean.includes("cherry")) return BIOME_TABLE.cherry_grove;
  if (clean.includes("pale")) return BIOME_TABLE.pale_garden;
  if (clean.includes("mangrove")) return BIOME_TABLE.mangrove_swamp;
  if (clean.includes("swamp")) return BIOME_TABLE.swamp;
  if (clean.includes("jungle")) return BIOME_TABLE.jungle;
  if (clean.includes("badlands") || clean.includes("mesa")) return BIOME_TABLE.badlands;
  if (clean.includes("desert")) return BIOME_TABLE.desert;
  if (clean.includes("savanna")) return BIOME_TABLE.savanna;
  if (clean.includes("snow") || clean.includes("ice") || clean.includes("frozen")) return BIOME_TABLE.snowy_plains;
  if (clean.includes("taiga")) return BIOME_TABLE.taiga;
  if (clean.includes("dark") || clean.includes("roofed")) return BIOME_TABLE.dark_forest;
  if (clean.includes("birch")) return BIOME_TABLE.birch_forest;
  if (clean.includes("forest")) return BIOME_TABLE.forest;
  if (clean.includes("meadow")) return BIOME_TABLE.meadow;
  if (clean.includes("warm_ocean")) return BIOME_TABLE.warm_ocean;
  if (clean.includes("lukewarm_ocean")) return BIOME_TABLE.lukewarm_ocean;
  if (clean.includes("cold_ocean")) return BIOME_TABLE.cold_ocean;
  if (clean.includes("ocean")) return BIOME_TABLE.ocean;
  if (clean.includes("river")) return BIOME_TABLE.river;
  if (clean.includes("mushroom")) return BIOME_TABLE.mushroom_fields;
  if (clean.includes("end")) return BIOME_TABLE.the_end;
  return DEFAULT_BIOME_COLORS;
}

export interface BlendedBiomeMap {
  readonly ox: number;
  readonly oz: number;
  readonly width: number;
  readonly depth: number;
  readonly grass: Uint8Array;
  readonly foliage: Uint8Array;
  readonly water: Uint8Array;
}

function boxBlurRgb(src: Uint8Array, width: number, depth: number, radius: number): Uint8Array {
  const tmp = new Uint8Array(width * depth * 3);
  const dst = new Uint8Array(width * depth * 3);

  // Horizontal pass
  for (let z = 0; z < depth; z++) {
    const row = z * width;
    for (let x = 0; x < width; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(width - 1, x + radius);
      for (let kx = x0; kx <= x1; kx++) {
        const i = (row + kx) * 3;
        r += src[i]!;
        g += src[i + 1]!;
        b += src[i + 2]!;
        count++;
      }
      const o = (row + x) * 3;
      tmp[o] = Math.round(r / count);
      tmp[o + 1] = Math.round(g / count);
      tmp[o + 2] = Math.round(b / count);
    }
  }

  // Vertical pass
  for (let z = 0; z < depth; z++) {
    const z0 = Math.max(0, z - radius);
    const z1 = Math.min(depth - 1, z + radius);
    const count = z1 - z0 + 1;
    for (let x = 0; x < width; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let kz = z0; kz <= z1; kz++) {
        const i = (kz * width + x) * 3;
        r += tmp[i]!;
        g += tmp[i + 1]!;
        b += tmp[i + 2]!;
      }
      const o = (z * width + x) * 3;
      dst[o] = Math.round(r / count);
      dst[o + 1] = Math.round(g / count);
      dst[o + 2] = Math.round(b / count);
    }
  }
  return dst;
}

/**
 * Build a 5x5 biome-blended (radius = 2) RGB lookup table for grass, foliage, and water
 * across the active terrain footprint so biome borders render as smooth gradients.
 */
export function buildBlendedBiomeMap(
  ox: number,
  oz: number,
  width: number,
  depth: number,
  biomePalette: readonly string[],
  biomes: readonly number[],
  radius = 2,
): BlendedBiomeMap | null {
  const total = width * depth;
  if (!total || biomePalette.length === 0 || biomes.length < total) return null;

  const paletteColors = biomePalette.map((name) => resolveBiomeColors(name));
  const rawGrass = new Uint8Array(total * 3);
  const rawFoliage = new Uint8Array(total * 3);
  const rawWater = new Uint8Array(total * 3);

  for (let i = 0; i < total; i++) {
    const idx = biomes[i]!;
    const set = idx < paletteColors.length ? paletteColors[idx]! : DEFAULT_BIOME_COLORS;
    const o = i * 3;
    rawGrass[o] = set.grass[0];
    rawGrass[o + 1] = set.grass[1];
    rawGrass[o + 2] = set.grass[2];
    rawFoliage[o] = set.foliage[0];
    rawFoliage[o + 1] = set.foliage[1];
    rawFoliage[o + 2] = set.foliage[2];
    rawWater[o] = set.water[0];
    rawWater[o + 1] = set.water[1];
    rawWater[o + 2] = set.water[2];
  }

  return {
    ox,
    oz,
    width,
    depth,
    grass: boxBlurRgb(rawGrass, width, depth, radius),
    foliage: boxBlurRgb(rawFoliage, width, depth, radius),
    water: boxBlurRgb(rawWater, width, depth, radius),
  };
}

export type BiomeTintChannel = "grass" | "foliage" | "water";

export function blockBiomeTintChannel(shortName: string): BiomeTintChannel | null {
  switch (shortName) {
    case "grass_block":
    case "grass":
    case "short_grass":
    case "tall_grass":
    case "fern":
    case "large_fern":
    case "bush":
    case "sugar_cane":
    case "reeds":
      return "grass";
    case "oak_leaves":
    case "jungle_leaves":
    case "acacia_leaves":
    case "dark_oak_leaves":
    case "mangrove_leaves":
    case "vine":
    case "waterlily":
    case "lily_pad":
      return "foliage";
    case "water":
    case "flowing_water":
    case "bubble_column":
      return "water";
    default:
      return null;
  }
}
