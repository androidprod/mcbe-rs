import { BLOCK_CATALOG, type CompactBlockSpec } from "./blockCatalog";
import {
  AIR,
  BLOCKS,
  blockByName,
  itemTexturePath,
  type BlockId,
  type SoundType,
} from "./blocks";
import type { CollisionBox } from "./physics";

export type ResolvedBlockKind = "cube" | "boxes" | "cross" | "liquid" | "torch";

export type ResolvedBlockVisual = {
  key: string;
  name: string;
  blockId: BlockId;
  textures: readonly [string, string, string];
  kind: ResolvedBlockKind;
  transparent: boolean;
  alphaTest: boolean;
  emissive: boolean;
  tint: readonly [number, number, number] | null;
  sound: SoundType;
  breakSeconds: number;
  boxes: readonly CollisionBox[] | null;
  solid: boolean;
};

export const AIR_VISUAL: ResolvedBlockVisual = {
  key: "air",
  name: "air",
  blockId: AIR,
  textures: ["", "", ""],
  kind: "cube",
  transparent: false,
  alphaTest: false,
  emissive: false,
  tint: null,
  sound: "stone",
  breakSeconds: 0,
  boxes: null,
  solid: false,
};

export function normalizeBlockShortName(name: string | null | undefined): string {
  if (!name) return "air";
  const trimmed = name.trim().toLowerCase();
  if (!trimmed) return "air";
  return trimmed.startsWith("minecraft:") ? trimmed.slice("minecraft:".length) : trimmed;
}

export function isAirLikeBlockName(name: string | null | undefined): boolean {
  const short = normalizeBlockShortName(name);
  return (
    short === "air" ||
    short === "cave_air" ||
    short === "void_air" ||
    short === "structure_void"
  );
}

export function isLiquidBlockName(name: string | null | undefined): "water" | "lava" | null {
  const short = normalizeBlockShortName(name);
  if (short === "water" || short === "flowing_water" || short === "bubble_column") {
    return "water";
  }
  if (short === "lava" || short === "flowing_lava") {
    return "lava";
  }
  return null;
}

export function normalizeRawBoxes(
  rawBoxes: readonly number[][] | null | undefined,
): readonly CollisionBox[] | null {
  if (!rawBoxes || rawBoxes.length === 0) return null;
  const out: CollisionBox[] = [];
  for (const box of rawBoxes) {
    if (!box || box.length < 6) continue;
    const x0 = Math.max(0, Math.min(1, Number(box[0])));
    const y0 = Math.max(0, Math.min(1, Number(box[1])));
    const z0 = Math.max(0, Math.min(1, Number(box[2])));
    const x1 = Math.max(0, Math.min(1, Number(box[3])));
    const y1 = Math.max(0, Math.min(1, Number(box[4])));
    const z1 = Math.max(0, Math.min(1, Number(box[5])));
    if (
      !Number.isFinite(x0) ||
      !Number.isFinite(y0) ||
      !Number.isFinite(z0) ||
      !Number.isFinite(x1) ||
      !Number.isFinite(y1) ||
      !Number.isFinite(z1)
    ) {
      continue;
    }
    if (x1 - x0 <= 1e-4 || y1 - y0 <= 1e-4 || z1 - z0 <= 1e-4) continue;
    out.push([x0, y0, z0, x1, y1, z1]);
  }
  if (out.length === 0) return null;
  if (out.length === 1) {
    const [x0, y0, z0, x1, y1, z1] = out[0];
    if (
      Math.abs(x0) < 1e-4 &&
      Math.abs(y0) < 1e-4 &&
      Math.abs(z0) < 1e-4 &&
      Math.abs(x1 - 1) < 1e-4 &&
      Math.abs(y1 - 1) < 1e-4 &&
      Math.abs(z1 - 1) < 1e-4
    ) {
      return null;
    }
  }
  return out;
}

function propertyFallbackBoxes(
  shortName: string,
  properties: Record<string, unknown> | null | undefined,
): readonly CollisionBox[] | null {
  if (shortName === "dirt_path" || shortName === "grass_path" || shortName === "farmland") {
    return [[0, 0, 0, 1, 15 / 16, 1]];
  }
  if (shortName.endsWith("_carpet") || shortName === "moss_carpet" || shortName === "pale_moss_carpet") {
    return [[0, 0, 0, 1, 1 / 16, 1]];
  }
  if (shortName === "snow_layer") {
    const rawHeight = typeof properties?.height === "number" ? properties.height : 0;
    const layers = Math.max(1, Math.min(8, Math.trunc(rawHeight) + 1));
    if (layers >= 8) return null;
    return [[0, 0, 0, 1, layers / 8, 1]];
  }
  if (shortName.endsWith("_slab") && !shortName.includes("double")) {
    const top =
      properties?.["minecraft:vertical_half"] === "top" ||
      properties?.top_slot_bit === true ||
      properties?.top_slot_bit === 1;
    return top ? [[0, 0.5, 0, 1, 1, 1]] : [[0, 0, 0, 1, 0.5, 1]];
  }
  return null;
}

function defaultLegacyBoxes(
  kind: string | undefined,
): readonly CollisionBox[] | null {
  switch (kind) {
    case "slab_bottom":
      return [[0, 0, 0, 1, 0.5, 1]];
    case "slab_top":
      return [[0, 0.5, 0, 1, 1, 1]];
    case "path":
      return [[0, 0, 0, 1, 15 / 16, 1]];
    default:
      return null;
  }
}

export function resolveBlockVisual(
  name?: string | null,
  properties?: Record<string, unknown> | null,
  rawBoxes?: readonly number[][] | null,
  fallbackBlockId: BlockId = AIR,
  serverBreakSeconds?: number | null,
): ResolvedBlockVisual {
  const shortName = normalizeBlockShortName(name);
  if (isAirLikeBlockName(shortName) && fallbackBlockId === AIR) {
    return AIR_VISUAL;
  }

  const mappedId = shortName !== "air" ? blockByName(shortName) : fallbackBlockId;
  const effectiveId = mappedId !== AIR ? mappedId : fallbackBlockId;
  const legacyDef = effectiveId !== AIR ? BLOCKS[effectiveId] : undefined;
  const catalogSpec: CompactBlockSpec | undefined =
    BLOCK_CATALOG[shortName] ??
    (legacyDef ? BLOCK_CATALOG[normalizeBlockShortName(legacyDef.name)] : undefined);

  const normalizedBoxes =
    normalizeRawBoxes(rawBoxes) ??
    propertyFallbackBoxes(shortName, properties) ??
    defaultLegacyBoxes(legacyDef?.renderKind);

  const textures: readonly [string, string, string] =
    legacyDef && mappedId !== AIR
      ? legacyDef.textures
      : catalogSpec
        ? [catalogSpec[0], catalogSpec[1], catalogSpec[2]]
        : ["stone", "stone", "stone"];

  const baseKind =
    legacyDef && mappedId !== AIR
      ? legacyDef.renderKind === "cross" ||
        legacyDef.renderKind === "liquid" ||
        legacyDef.renderKind === "torch"
        ? legacyDef.renderKind
        : "cube"
      : catalogSpec?.[3] ?? "cube";

  const kind: ResolvedBlockKind =
    baseKind === "cross" || baseKind === "liquid" || baseKind === "torch"
      ? baseKind
      : normalizedBoxes
        ? "boxes"
        : "cube";

  const flags = catalogSpec?.[4] ?? 0;
  const transparent = legacyDef
    ? Boolean(legacyDef.transparent)
    : (flags & 1) !== 0;
  const alphaTest = legacyDef
    ? Boolean(legacyDef.alphaTest)
    : (flags & 2) !== 0;
  const emissive = (flags & 4) !== 0 || shortName.includes("glowstone") || shortName.includes("sea_lantern") || shortName.includes("shroomlight");
  const tint = legacyDef?.tint ?? catalogSpec?.[5] ?? null;
  const sound: SoundType = legacyDef?.soundType ?? catalogSpec?.[6] ?? "stone";

  const breakSeconds =
    typeof serverBreakSeconds === "number" && Number.isFinite(serverBreakSeconds)
      ? serverBreakSeconds
      : catalogSpec?.[7] ?? legacyDef?.breakTime ?? 1.5;

  const solid =
    kind === "cross" || kind === "liquid" || kind === "torch"
      ? false
      : legacyDef
        ? legacyDef.solid
        : true;

  const boxKey = normalizedBoxes
    ? normalizedBoxes
        .map((b) => b.map((n) => Math.round(n * 1000)).join(","))
        .join(";")
    : "full";

  const key = `${shortName}|${kind}|${textures.join(",")}|${transparent ? 1 : 0}${alphaTest ? 1 : 0}${emissive ? 1 : 0}|${tint ? tint.join(",") : "-"}|${boxKey}`;

  return {
    key,
    name: shortName,
    blockId: effectiveId,
    textures,
    kind,
    transparent,
    alphaTest,
    emissive,
    tint,
    sound,
    breakSeconds,
    boxes: kind === "boxes" ? normalizedBoxes : null,
    solid,
  };
}

export function blockThumbnailPath(
  name: string | null | undefined,
): string | null {
  const shortName = normalizeBlockShortName(name);
  if (isAirLikeBlockName(shortName)) return null;
  const visual = resolveBlockVisual(shortName);
  const stem = visual.textures[1] || visual.textures[0];
  if (!stem) return null;
  return `/mc-textures/blocks/${stem.split("/").map(encodeURIComponent).join("/")}.png`;
}

export function isCatalogBlockName(name: string | null | undefined): boolean {
  const shortName = normalizeBlockShortName(name);
  if (isAirLikeBlockName(shortName)) return false;
  return Boolean(BLOCK_CATALOG[shortName] || blockByName(shortName) !== AIR);
}

const ITEM_ICON_FIRST_RE = /(?:_door|_bed|_sign|banner|cake|campfire|cauldron|brewing_stand|flower_pot|hopper|repeater|comparator|item_frame|candle)$/;

/**
 * Resolve any inventory item or block name to a texture URL, supporting all 1,480
 * catalog blocks as well as `/mc-textures/items/` sprites.
 */
export function resolveAnyTexturePath(
  itemName: string | null | undefined,
  blockName?: string | null | undefined,
): string | null {
  const legacyId = blockByName(blockName ?? itemName ?? undefined);
  if (legacyId !== AIR) {
    return itemTexturePath(itemName, blockName);
  }
  const shortBlock = normalizeBlockShortName(blockName);
  if (blockName && isCatalogBlockName(shortBlock) && !ITEM_ICON_FIRST_RE.test(shortBlock)) {
    return blockThumbnailPath(shortBlock);
  }
  const shortItem = normalizeBlockShortName(itemName);
  if (isCatalogBlockName(shortItem) && !ITEM_ICON_FIRST_RE.test(shortItem)) {
    return blockThumbnailPath(shortItem);
  }
  return itemTexturePath(itemName, blockName);
}

type ToolKind = "pickaxe" | "axe" | "shovel" | "hoe" | "sword" | "shears" | null;
type ToolTier = "wooden" | "stone" | "iron" | "golden" | "diamond" | "netherite" | null;

function parseHeldTool(heldItemName: string | null | undefined): {
  kind: ToolKind;
  tier: ToolTier;
  speed: number;
} {
  const short = normalizeBlockShortName(heldItemName);
  if (short === "shears") {
    return { kind: "shears", tier: null, speed: 5 };
  }
  const match = /^(wooden|stone|iron|golden|diamond|netherite)_(pickaxe|axe|shovel|hoe|sword)$/.exec(
    short,
  );
  if (!match) {
    return { kind: null, tier: null, speed: 1 };
  }
  const tier = match[1] as Exclude<ToolTier, null>;
  const kind = match[2] as Exclude<ToolKind, null>;
  const speed =
    tier === "wooden"
      ? 2
      : tier === "stone"
        ? 4
        : tier === "iron"
          ? 6
          : tier === "diamond"
            ? 8
            : tier === "netherite"
              ? 9
              : 12;
  return { kind, tier, speed };
}

function preferredToolForBlock(blockName: string): {
  tool: ToolKind;
  requiresProperForNormalSpeed: boolean;
  minPickaxeTier: number;
} {
  const b = normalizeBlockShortName(blockName);
  if (b === "cobweb" || b === "web") {
    return { tool: "shears", requiresProperForNormalSpeed: true, minPickaxeTier: 0 };
  }
  if (b.includes("leaves") || b.endsWith("_wool") || b.includes("wool")) {
    return { tool: "shears", requiresProperForNormalSpeed: false, minPickaxeTier: 0 };
  }
  if (
    b.includes("dirt") ||
    b.includes("grass_block") ||
    b === "grass" ||
    b.includes("sand") && !b.includes("sandstone") ||
    b.includes("gravel") ||
    b === "clay" ||
    b.includes("snow") ||
    b.includes("mud") ||
    b === "mycelium" ||
    b === "podzol" ||
    b.includes("concrete_powder")
  ) {
    return { tool: "shovel", requiresProperForNormalSpeed: false, minPickaxeTier: 0 };
  }
  if (
    b.includes("wood") ||
    b.includes("planks") ||
    b.includes("_log") ||
    b.includes("_stem") ||
    b.includes("chest") ||
    b.includes("barrel") ||
    b.includes("crafting_table") ||
    b.includes("bookshelf") ||
    b.includes("fence") ||
    b.includes("sign") ||
    b.includes("door") && !b.includes("iron_") && !b.includes("copper_") ||
    b.includes("trapdoor") && !b.includes("iron_") && !b.includes("copper_") ||
    b.includes("oak_") ||
    b.includes("spruce_") ||
    b.includes("birch_") ||
    b.includes("jungle_") ||
    b.includes("acacia_") ||
    b.includes("dark_oak_") ||
    b.includes("mangrove_") ||
    b.includes("cherry_") ||
    b.includes("bamboo") ||
    b.includes("crimson_") ||
    b.includes("warped_")
  ) {
    return { tool: "axe", requiresProperForNormalSpeed: false, minPickaxeTier: 0 };
  }
  if (
    b.includes("obsidian") ||
    b === "crying_obsidian" ||
    b === "ancient_debris" ||
    b === "respawn_anchor" ||
    b === "netherite_block"
  ) {
    return { tool: "pickaxe", requiresProperForNormalSpeed: true, minPickaxeTier: 3 };
  }
  if (
    b.includes("diamond_") ||
    b.includes("emerald_") ||
    b.includes("gold_") ||
    b.includes("redstone_ore")
  ) {
    return { tool: "pickaxe", requiresProperForNormalSpeed: true, minPickaxeTier: 2 };
  }
  if (b.includes("iron_") || b.includes("copper_") || b.includes("lapis_")) {
    return { tool: "pickaxe", requiresProperForNormalSpeed: true, minPickaxeTier: 1 };
  }
  if (
    b.includes("stone") ||
    b.includes("deepslate") ||
    b.includes("_ore") ||
    b.includes("brick") ||
    b.includes("terracotta") ||
    b.includes("concrete") ||
    b.includes("prismarine") ||
    b.includes("quartz") ||
    b.includes("blackstone") ||
    b.includes("basalt") ||
    b.includes("granite") ||
    b.includes("diorite") ||
    b.includes("andesite") ||
    b.includes("tuff") ||
    b.includes("furnace") ||
    b.includes("anvil") ||
    b.includes("rail") ||
    b === "netherrack" ||
    b === "end_stone"
  ) {
    return { tool: "pickaxe", requiresProperForNormalSpeed: true, minPickaxeTier: 0 };
  }
  return { tool: null, requiresProperForNormalSpeed: false, minPickaxeTier: 0 };
}

function tierRank(tier: ToolTier): number {
  switch (tier) {
    case "wooden":
    case "golden":
      return 0;
    case "stone":
      return 1;
    case "iron":
      return 2;
    case "diamond":
      return 3;
    case "netherite":
      return 4;
    default:
      return -1;
  }
}

/**
 * Compute realistic Bedrock mining duration in seconds given empty-hand break seconds
 * and held item name (e.g. `minecraft:diamond_pickaxe`).
 */
export function computeToolBreakSeconds(
  baseBreakSeconds: number,
  blockName: string,
  heldItemName?: string | null,
): number {
  if (!Number.isFinite(baseBreakSeconds) || baseBreakSeconds < 0) return -1;
  if (baseBreakSeconds === 0) return 0;

  const held = parseHeldTool(heldItemName);
  const pref = preferredToolForBlock(blockName);
  if (!held.kind) {
    return baseBreakSeconds;
  }

  if (held.kind === "sword") {
    if (normalizeBlockShortName(blockName).includes("bamboo")) return 0.05;
    if (normalizeBlockShortName(blockName).includes("web")) return 0.4;
    return Math.max(0.05, baseBreakSeconds / 1.5);
  }

  if (held.kind === "shears") {
    const short = normalizeBlockShortName(blockName);
    if (short.includes("leaves") || short.includes("web")) return 0.15;
    if (short.includes("wool")) return Math.max(0.05, baseBreakSeconds / 5);
    return baseBreakSeconds;
  }

  if (pref.tool !== held.kind) {
    return baseBreakSeconds;
  }

  if (pref.requiresProperForNormalSpeed) {
    const canHarvest = tierRank(held.tier) >= pref.minPickaxeTier;
    const adjusted = canHarvest
      ? (baseBreakSeconds * 0.3) / held.speed
      : baseBreakSeconds / held.speed;
    return Math.max(0.05, adjusted);
  }

  return Math.max(0.05, baseBreakSeconds / held.speed);
}
