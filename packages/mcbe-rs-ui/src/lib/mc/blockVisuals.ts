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
import { FULL_BLOCK } from "./physics";

export type ResolvedBlockKind = "cube" | "boxes" | "cross" | "crop" | "liquid" | "torch";

export type ResolvedBlockVisual = {
  key: string;
  name: string;
  blockId: BlockId;
  textures: readonly [string, string, string];
  /** Up, down, south, north, east, west (world axes). */
  faceTextures: readonly [string, string, string, string, string, string];
  pillarAxis: "x" | "y" | "z";
  kind: ResolvedBlockKind;
  transparent: boolean;
  alphaTest: boolean;
  emissive: boolean;
  tint: readonly [number, number, number] | null;
  sound: SoundType;
  breakSeconds: number;
  boxes: readonly CollisionBox[] | null;
  collisionBoxes: readonly CollisionBox[] | null;
  outlineBox: CollisionBox | null;
  solid: boolean;
};

export const AIR_VISUAL: ResolvedBlockVisual = {
  key: "air",
  name: "air",
  blockId: AIR,
  textures: ["", "", ""],
  faceTextures: ["", "", "", "", "", ""],
  pillarAxis: "y",
  kind: "cube",
  transparent: false,
  alphaTest: false,
  emissive: false,
  tint: null,
  sound: "stone",
  breakSeconds: 0,
  boxes: null,
  collisionBoxes: [],
  outlineBox: null,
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

export function normalizeSingleBox(
  box: readonly number[] | null | undefined,
  maxY = 1.5,
): CollisionBox | null {
  if (!box || box.length < 6) return null;
  const x0 = Math.max(-0.5, Math.min(1.5, Number(box[0])));
  const y0 = Math.max(-0.5, Math.min(maxY, Number(box[1])));
  const z0 = Math.max(-0.5, Math.min(1.5, Number(box[2])));
  const x1 = Math.max(-0.5, Math.min(1.5, Number(box[3])));
  const y1 = Math.max(-0.5, Math.min(maxY, Number(box[4])));
  const z1 = Math.max(-0.5, Math.min(1.5, Number(box[5])));
  if (
    !Number.isFinite(x0) ||
    !Number.isFinite(y0) ||
    !Number.isFinite(z0) ||
    !Number.isFinite(x1) ||
    !Number.isFinite(y1) ||
    !Number.isFinite(z1)
  ) {
    return null;
  }
  if (x1 - x0 <= 1e-4 || y1 - y0 <= 1e-4 || z1 - z0 <= 1e-4) return null;
  return [x0, y0, z0, x1, y1, z1];
}

export function normalizeRawBoxes(
  rawBoxes: readonly number[][] | null | undefined,
  maxY = 1.5,
): readonly CollisionBox[] | null {
  if (!rawBoxes || rawBoxes.length === 0) return null;
  const out: CollisionBox[] = [];
  for (const box of rawBoxes) {
    const normalized = normalizeSingleBox(box, maxY);
    if (normalized) out.push(normalized);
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
  rawOutlineBox?: readonly number[] | null,
  rawVisualBox?: readonly number[] | null,
): ResolvedBlockVisual {
  const shortName = normalizeBlockShortName(name);
  if (isAirLikeBlockName(shortName) && fallbackBlockId === AIR) {
    return AIR_VISUAL;
  }

  const mappedId = shortName !== "air" ? blockByName(shortName) : fallbackBlockId;
  const effectiveId = mappedId !== AIR ? mappedId : fallbackBlockId;
  const legacyDef = effectiveId !== AIR ? BLOCKS[effectiveId] : undefined;
  const namedSpec = BLOCK_CATALOG[shortName];
  const catalogSpec: CompactBlockSpec | undefined =
    namedSpec ??
    (legacyDef ? BLOCK_CATALOG[normalizeBlockShortName(legacyDef.name)] : undefined);

  const outlineBox = normalizeSingleBox(rawOutlineBox, 1.5);
  const visualSingle = normalizeSingleBox(rawVisualBox, 1.0);
  const visualFromServer =
    visualSingle &&
    !(
      Math.abs(visualSingle[0]) < 1e-4 &&
      Math.abs(visualSingle[1]) < 1e-4 &&
      Math.abs(visualSingle[2]) < 1e-4 &&
      Math.abs(visualSingle[3] - 1) < 1e-4 &&
      Math.abs(visualSingle[4] - 1) < 1e-4 &&
      Math.abs(visualSingle[5] - 1) < 1e-4
    )
      ? [visualSingle]
      : null;

  const normalizedBoxes =
    normalizeRawBoxes(rawBoxes, 1.0) ??
    visualFromServer ??
    propertyFallbackBoxes(shortName, properties) ??
    defaultLegacyBoxes(legacyDef?.renderKind);

  // A compact sandbox ID may stand for many different Bedrock states.
  const materialDef = namedSpec && legacyDef?.name !== shortName ? undefined : legacyDef;
  let textures: readonly [string, string, string] = materialDef?.textures ??
    (catalogSpec ? [catalogSpec[0], catalogSpec[1], catalogSpec[2]] : ["stone", "stone", "stone"]);
  const growth = properties?.growth;
  if (typeof growth === "number" && Number.isInteger(growth) && growth >= 0 && growth <= 7 &&
      ["wheat", "carrots", "potatoes", "beetroot"].includes(shortName)) {
    const stage = shortName === "wheat" ? growth : [0, 0, 1, 1, 2, 2, 2, 3][growth];
    const stem = `${shortName === "beetroot" ? "beetroots" : shortName}_stage_${stage}`;
    textures = [stem, stem, stem];
  }
  const [top, side, bottom] = textures;
  const axis = properties?.pillar_axis;
  const pillarAxis = axis === "x" || axis === "z" ? axis : "y";
  const faceTextures: [string, string, string, string, string, string] =
    pillarAxis === "x" ? [side, side, side, side, top, bottom] :
    pillarAxis === "z" ? [side, side, top, bottom, side, side] :
    [top, bottom, side, side, side, side];
  if (shortName === "farmland" && Number(properties?.moisturized_amount) > 0) {
    faceTextures[0] = "farmland_wet";
  }
  const appliance = shortName.replace(/^lit_/, "");
  if (appliance === "furnace" || appliance === "blast_furnace" || appliance === "smoker") {
    const facing = properties?.["minecraft:cardinal_direction"];
    faceTextures.fill(`${appliance}_side`, 2);
    const front = facing === "east" ? 4 : facing === "west" ? 5 : facing === "south" ? 2 : 3;
    faceTextures[front] = `${appliance}_front_${shortName.startsWith("lit_") ? "on" : "off"}`;
  }
  if (shortName === "chest" || shortName === "trapped_chest" || shortName === "ender_chest") {
    const facing = properties?.["minecraft:cardinal_direction"] ?? properties?.facing_direction;
    const isEnder = shortName === "ender_chest";
    const topTex = isEnder ? "ender_chest_top" : "chest_top";
    const sideTex = isEnder ? "ender_chest_side" : "chest_side";
    const frontTex = isEnder
      ? "ender_chest_front"
      : shortName === "trapped_chest"
        ? "trapped_chest_front"
        : "chest_front";
    faceTextures[0] = topTex;
    faceTextures[1] = topTex;
    faceTextures.fill(sideTex, 2);
    const front =
      facing === "east" || facing === 5
        ? 4
        : facing === "west" || facing === 4
          ? 5
          : facing === "south" || facing === 3
            ? 2
            : 3;
    faceTextures[front] = frontTex;
  }

  const baseKind =
    materialDef
      ? materialDef.renderKind === "cross" ||
        materialDef.renderKind === "liquid" ||
        materialDef.renderKind === "torch"
        ? materialDef.renderKind
        : "cube"
      : catalogSpec?.[3] ?? "cube";

  const kind: ResolvedBlockKind =
    baseKind === "cross" || baseKind === "crop" || baseKind === "liquid" || baseKind === "torch"
      ? baseKind
      : normalizedBoxes
        ? "boxes"
        : "cube";

  const flags = catalogSpec?.[4] ?? 0;
  const transparent = materialDef
    ? Boolean(materialDef.transparent)
    : (flags & 1) !== 0;
  const alphaTest = materialDef
    ? Boolean(materialDef.alphaTest)
    : (flags & 2) !== 0;
  const emissive = (flags & 4) !== 0 || shortName.includes("glowstone") || shortName.includes("sea_lantern") || shortName.includes("shroomlight");
  const tint = materialDef?.tint ?? catalogSpec?.[5] ?? null;
  const sound: SoundType = materialDef?.soundType ?? catalogSpec?.[6] ?? legacyDef?.soundType ?? "stone";

  const breakSeconds =
    typeof serverBreakSeconds === "number" && Number.isFinite(serverBreakSeconds)
      ? serverBreakSeconds
      : catalogSpec?.[7] ?? legacyDef?.breakTime ?? 1.5;

  const solid = rawBoxes != null ? rawBoxes.length > 0 :
    kind === "cross" || kind === "crop" || kind === "liquid" || kind === "torch"
      ? false
      : legacyDef
        ? legacyDef.solid
        : true;

  const boxKey = normalizedBoxes
    ? normalizedBoxes
        .map((b) => b.map((n) => Math.round(n * 1000)).join(","))
        .join(";")
    : "full";

  const key = `${shortName}|${kind}|${faceTextures.join(",")}|${pillarAxis}|${transparent ? 1 : 0}${alphaTest ? 1 : 0}${emissive ? 1 : 0}|${tint ? tint.join(",") : "-"}|${boxKey}`;

  return {
    key,
    name: shortName,
    blockId: effectiveId,
    textures,
    faceTextures,
    pillarAxis,
    kind,
    transparent,
    alphaTest,
    emissive,
    tint,
    sound,
    breakSeconds,
    boxes: kind === "boxes" ? normalizedBoxes : null,
    collisionBoxes: rawBoxes == null ? null : rawBoxes.length === 0 ? [] : normalizeRawBoxes(rawBoxes) ?? FULL_BLOCK,
    outlineBox,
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
