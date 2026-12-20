import { AIR, type BlockId, BLOCKS, blockByName, symbolToBlock } from "./blocks";
import {
  buildBlendedBiomeMap,
  type BiomeTintChannel,
  type BlendedBiomeMap,
} from "./biomeColors";
import {
  AIR_VISUAL,
  isAirLikeBlockName,
  isLiquidBlockName,
  resolveBlockVisual,
  type ResolvedBlockVisual,
} from "./blockVisuals";
import { FULL_BLOCK, type CollisionBox } from "./physics";

export type OnlinePaletteEntry = {
  name?: string | null;
  properties?: Record<string, unknown> | null;
  boxes?: number[][] | null;
  outline_box?: number[] | null;
  visual_box?: number[] | null;
  break_seconds?: number | null;
};

/** The bot's decoded surroundings, as returned by `/api/status`. */
export type OnlineTerrain = {
  /** A square column of layers, each row an equal-width symbol string. */
  layers: string[][];
  /** Runtime block ids per cell, indexed `(y * width + z) * width + x`. */
  cells?: (number[] | null)[] | null;
  /** Runtime id to block name/properties/boxes. */
  palette?: Record<string, OnlinePaletteEntry> | null;
  /** Distinct biome short names referenced by `biomes`. */
  biome_palette?: string[] | null;
  /** 2D biome palette index per column `(z * width + x)`. */
  biomes?: number[] | null;
  /** Player position relative to `origin`, supplied by the bot API. */
  player?: [number, number, number];
};

export const WORLD_W = 144;
export const WORLD_D = 144;
export const WORLD_H = 48;
const OFFLINE_SPAN = 64;
const OFFLINE_MIN_X = Math.floor((WORLD_W - OFFLINE_SPAN) / 2);
const OFFLINE_MIN_Z = Math.floor((WORLD_D - OFFLINE_SPAN) / 2);
const OFFLINE_RENDER_BOUNDS = [
  OFFLINE_MIN_X,
  0,
  OFFLINE_MIN_Z,
  OFFLINE_MIN_X + OFFLINE_SPAN,
  WORLD_H,
  OFFLINE_MIN_Z + OFFLINE_SPAN,
] as const;
const EMPTY_COLLISION: readonly CollisionBox[] = [];
const BOTTOM_SLAB: readonly CollisionBox[] = [[0, 0, 0, 1, 0.5, 1]];
const TOP_SLAB: readonly CollisionBox[] = [[0, 0.5, 0, 1, 1, 1]];
const DIRT_PATH: readonly CollisionBox[] = [[0, 0, 0, 1, 15 / 16, 1]];
const TORCH_TARGET_BOX: readonly CollisionBox[] = [[0.375, 0, 0.375, 0.625, 0.625, 0.625]];
const CROSS_TARGET_BOX: readonly CollisionBox[] = [[0.15, 0, 0.15, 0.85, 0.85, 0.85]];
const NO_RUNTIME = 0xffffffff;

function hash2(x: number, z: number): number {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n >>> 0) / 4294967296;
}

function heightAt(x: number, z: number): number {
  const a = Math.sin(x * 0.17) * Math.cos(z * 0.13) * 3;
  const b = Math.sin((x + z) * 0.09) * 2;
  const c = hash2(x, z) * 1.4;
  return Math.floor(8 + a + b + c);
}

export class VoxelWorld {
  readonly sizeX = WORLD_W;
  readonly sizeY = WORLD_H;
  readonly sizeZ = WORLD_D;
  private cells = new Uint8Array(WORLD_W * WORLD_H * WORLD_D);
  private terrainBuffer = new Uint8Array(WORLD_W * WORLD_H * WORLD_D);
  private runtimeIds = new Uint32Array(WORLD_W * WORLD_H * WORLD_D).fill(NO_RUNTIME);
  private runtimeBuffer = new Uint32Array(WORLD_W * WORLD_H * WORLD_D).fill(NO_RUNTIME);
  private waterlogged = new Uint8Array(WORLD_W * WORLD_H * WORLD_D);
  private waterloggedBuffer = new Uint8Array(WORLD_W * WORLD_H * WORLD_D);
  private collisionOverrides = new Map<number, readonly CollisionBox[]>();
  private onlinePalette: Record<string, OnlinePaletteEntry> = {};
  private visualCache = new Map<string, ResolvedBlockVisual>();
  private biomeMap: BlendedBiomeMap | null = null;
  private biomeTintScratch: [number, number, number] = [255, 255, 255];
  renderBounds: readonly [number, number, number, number, number, number] = OFFLINE_RENDER_BOUNDS;

  /** Local coordinates where the current online snapshot is displayed. */
  readonly botOrigin: [number, number, number];
  private onlineSpawn: { x: number; y: number; z: number } | null = null;

  constructor() {
    this.generate();
    this.botOrigin = [Math.floor((WORLD_W - 33) / 2), 8, Math.floor((WORLD_D - 33) / 2)];
  }

  private index(x: number, y: number, z: number): number {
    return (y * WORLD_D + z) * WORLD_W + x;
  }

  inBounds(x: number, y: number, z: number): boolean {
    return (
      x >= 0 &&
      y >= 0 &&
      z >= 0 &&
      x < WORLD_W &&
      y < WORLD_H &&
      z < WORLD_D
    );
  }

  get(x: number, y: number, z: number): BlockId {
    if (!this.inBounds(x, y, z)) return AIR;
    return this.cells[this.index(x, y, z)] as BlockId;
  }

  runtimeIdAt(x: number, y: number, z: number): number | null {
    if (!this.inBounds(x, y, z)) return null;
    const id = this.runtimeIds[this.index(x, y, z)];
    return id === NO_RUNTIME ? null : id;
  }

  paletteEntryAt(x: number, y: number, z: number): OnlinePaletteEntry | null {
    const runtimeId = this.runtimeIdAt(x, y, z);
    if (runtimeId === null) return null;
    return this.onlinePalette[String(runtimeId)] ?? null;
  }

  isWaterloggedAt(x: number, y: number, z: number): boolean {
    if (!this.inBounds(x, y, z)) return false;
    return this.waterlogged[this.index(x, y, z)] === 1;
  }

  visualAt(x: number, y: number, z: number): ResolvedBlockVisual {
    if (!this.inBounds(x, y, z)) return AIR_VISUAL;
    const index = this.index(x, y, z);
    const runtimeId = this.runtimeIds[index];
    const fallbackId = this.cells[index] as BlockId;

    if (runtimeId !== NO_RUNTIME) {
      const entry = this.onlinePalette[String(runtimeId)];
      if (entry) {
        if (isAirLikeBlockName(entry.name) && fallbackId === AIR) {
          return AIR_VISUAL;
        }
        const cacheKey = `rt:${runtimeId}:${fallbackId}`;
        const cached = this.visualCache.get(cacheKey);
        if (cached) return cached;
        const resolved = resolveBlockVisual(
          entry.name,
          entry.properties,
          entry.boxes,
          fallbackId,
          entry.break_seconds,
          entry.outline_box,
          entry.visual_box,
        );
        this.visualCache.set(cacheKey, resolved);
        return resolved;
      }
    }

    if (fallbackId === AIR) return AIR_VISUAL;
    const cacheKey = `id:${fallbackId}`;
    const cached = this.visualCache.get(cacheKey);
    if (cached) return cached;
    const resolved = resolveBlockVisual(
      BLOCKS[fallbackId]?.name ?? null,
      null,
      null,
      fallbackId,
    );
    this.visualCache.set(cacheKey, resolved);
    return resolved;
  }

  set(x: number, y: number, z: number, id: BlockId): boolean {
    if (!this.inBounds(x, y, z)) return false;
    if (this.get(x, y, z) === 11 && id === AIR) return false;
    const idx = this.index(x, y, z);
    this.cells[idx] = id;
    this.runtimeIds[idx] = NO_RUNTIME;
    this.waterlogged[idx] = 0;
    this.collisionOverrides.delete(idx);
    return true;
  }

  breakBlock(x: number, y: number, z: number): BlockId | null {
    if (!this.inBounds(x, y, z)) return null;
    const id = this.get(x, y, z);
    if (id === AIR || id === 11) return null;
    const idx = this.index(x, y, z);
    this.cells[idx] = AIR;
    this.runtimeIds[idx] = NO_RUNTIME;
    this.waterlogged[idx] = 0;
    this.collisionOverrides.delete(idx);
    return id;
  }

  placeBlock(
    x: number,
    y: number,
    z: number,
    id: BlockId,
    playerEye?: { x: number; y: number; z: number },
  ): boolean {
    if (!this.inBounds(x, y, z) || id === AIR || !BLOCKS[id] || this.get(x, y, z) !== AIR) {
      return false;
    }
    if (playerEye) {
      const feetY = playerEye.y - 1.62;
      const overlapsPlayer =
        x + 1 > playerEye.x - 0.3 && x < playerEye.x + 0.3 &&
        y + 1 > feetY && y < feetY + 1.8 &&
        z + 1 > playerEye.z - 0.3 && z < playerEye.z + 0.3;
      if (overlapsPlayer) return false;
    }
    const idx = this.index(x, y, z);
    this.cells[idx] = id;
    this.runtimeIds[idx] = NO_RUNTIME;
    this.waterlogged[idx] = 0;
    this.collisionOverrides.delete(idx);
    return true;
  }

  isSolid(x: number, y: number, z: number): boolean {
    return this.collisionBoxes(x, y, z).length > 0;
  }

  collisionBoxes(x: number, y: number, z: number): readonly CollisionBox[] {
    if (!this.inBounds(x, y, z)) return EMPTY_COLLISION;
    const override = this.collisionOverrides.get(this.index(x, y, z));
    if (override) return override;
    const visual = this.visualAt(x, y, z);
    if (visual.collisionBoxes) return visual.collisionBoxes;
    if (visual.name === "air" || !visual.solid) return EMPTY_COLLISION;
    if (visual.boxes && visual.boxes.length > 0) return visual.boxes;
    return FULL_BLOCK;
  }

  /** Raycast/selection boxes for a block cell (`null` for air or liquids). */
  targetBoxes(x: number, y: number, z: number): readonly CollisionBox[] | null {
    if (!this.inBounds(x, y, z)) return null;
    const visual = this.visualAt(x, y, z);
    if (visual.name === "air" || visual.kind === "liquid") return null;
    if (visual.outlineBox) return [visual.outlineBox];
    if (visual.boxes && visual.boxes.length > 0) return visual.boxes;
    if (visual.kind === "torch") return TORCH_TARGET_BOX;
    if (visual.kind === "cross") return CROSS_TARGET_BOX;
    return FULL_BLOCK;
  }

  /** True when this cell is an opaque full unit cube that hides adjacent cube faces. */
  isOpaqueFullCube(x: number, y: number, z: number): boolean {
    if (!this.inBounds(x, y, z)) return false;
    const visual = this.visualAt(x, y, z);
    return (
      visual.name !== "air" &&
      visual.kind === "cube" &&
      !visual.transparent &&
      !visual.alphaTest
    );
  }

  generate(): void {
    this.collisionOverrides.clear();
    this.onlinePalette = {};
    this.visualCache.clear();
    this.renderBounds = OFFLINE_RENDER_BOUNDS;
    this.cells.fill(0);
    this.runtimeIds.fill(NO_RUNTIME);
    this.waterlogged.fill(0);
    for (let z = OFFLINE_MIN_Z; z < OFFLINE_MIN_Z + OFFLINE_SPAN; z++) {
      for (let x = OFFLINE_MIN_X; x < OFFLINE_MIN_X + OFFLINE_SPAN; x++) {
        const h = heightAt(x, z);
        for (let y = 0; y <= h && y < WORLD_H; y++) {
          let id: BlockId = 3;
          if (y === 0) id = 11;
          else if (y === h) id = 1;
          else if (y >= h - 3) id = 2;
          this.set(x, y, z, id);
        }
        // sparse trees
        if (h > 6 && h < WORLD_H - 6 && hash2(x * 3, z * 7) > 0.97) {
          const trunk = 3 + Math.floor(hash2(x, z) * 2);
          for (let t = 1; t <= trunk; t++) this.set(x, h + t, z, 6);
          for (let dy = 0; dy < 3; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              for (let dz = -2; dz <= 2; dz++) {
                if (Math.abs(dx) + Math.abs(dz) + dy > 4) continue;
                if (dx === 0 && dz === 0 && dy < 2) continue;
                this.set(x + dx, h + trunk + dy, z + dz, 7);
              }
            }
          }
        }
      }
    }
  }

  /**
   * Merge the bot's decoded surroundings into the sandbox as a faithful
   * cross-section. The target column is cleared first so blocks the bot sees
   * as air do not leave generated terrain behind.
   */
  applyOnlineTerrain(terrain: OnlineTerrain): boolean {
    const { layers, cells, palette } = terrain;
    const depth = layers[0]?.length ?? 0;
    const width = layers[0]?.[0]?.length ?? 0;
    if (!width || !depth) return false;
    const ox = Math.max(0, Math.floor((WORLD_W - width) / 2));
    const oy = 8;
    const oz = Math.max(0, Math.floor((WORLD_D - depth) / 2));
    this.botOrigin[0] = ox;
    this.botOrigin[1] = oy;
    this.botOrigin[2] = oz;
    this.renderBounds = [ox, oy, oz, Math.min(WORLD_W, ox + width),
      Math.min(WORLD_H, oy + layers.length), Math.min(WORLD_D, oz + depth)];

    this.biomeMap =
      terrain.biome_palette && terrain.biomes
        ? buildBlendedBiomeMap(ox, oz, width, depth, terrain.biome_palette, terrain.biomes, 2)
        : null;

    if (palette) {
      for (const [k, v] of Object.entries(palette)) {
        const existing = this.onlinePalette[k];
        this.onlinePalette[k] = existing ? { ...existing, ...v } : v;
      }
      this.visualCache.clear();
    }

    // Online mode is a separate world snapshot. Never leave generated local
    // blocks outside the server-provided cross-section.
    const next = this.terrainBuffer;
    const nextRuntime = this.runtimeBuffer;
    const nextWaterlogged = this.waterloggedBuffer;
    next.fill(AIR);
    nextRuntime.fill(NO_RUNTIME);
    nextWaterlogged.fill(0);
    this.collisionOverrides.clear();
    this.onlineSpawn = terrain.player
      ? {
          x: ox + terrain.player[0],
          y: oy + terrain.player[1] + 1.62,
          z: oz + terrain.player[2],
        }
      : null;
    // Pre-index palette by numeric runtimeId once (~100 entries) to avoid
    // 500k+ String(runtimeId) allocations and blockByName() lookups in the cell loop.
    type ResolvedPaletteMeta = {
      blockId: BlockId;
      isAir: boolean;
      isWater: boolean;
      hasBoxes: boolean;
    };
    const fastPalette = palette ? new Map<number, ResolvedPaletteMeta>() : null;
    if (palette && fastPalette) {
      for (const [k, v] of Object.entries(palette)) {
        const rid = Number(k) >>> 0;
        const name = v?.name;
        const isAir = !name || isAirLikeBlockName(name);
        fastPalette.set(rid, {
          blockId: isAir ? AIR : blockByName(name),
          isAir,
          isWater: !isAir && isLiquidBlockName(name) === "water",
          hasBoxes: v?.boxes != null,
        });
      }
    }

    for (let y = 0; y < layers.length; y++) {
      const rows = layers[y];
      if (!rows) continue;
      for (let z = 0; z < rows.length; z++) {
        const row = rows[z];
        if (!row) continue;
        const py = oy + y;
        const pz = oz + z;
        const cellRowBase = (y * depth + z) * width;
        for (let x = 0; x < row.length; x++) {
          const px = ox + x;
          if (!this.inBounds(px, py, pz)) continue;
          let id = AIR;
          let primaryRuntime = NO_RUNTIME;
          let primaryHasBoxes = false;
          let isWaterlogged = 0;
          const cell = cells?.[cellRowBase + x];
          if (cell && fastPalette) {
            for (let layerIdx = 0; layerIdx < cell.length; layerIdx++) {
              const runtimeId = cell[layerIdx] >>> 0;
              const meta = fastPalette.get(runtimeId);
              if (!meta || meta.isAir) continue;
              if (layerIdx > 0 && meta.isWater) {
                isWaterlogged = 1;
                continue;
              }
              if (primaryRuntime === NO_RUNTIME) {
                primaryRuntime = runtimeId;
                id = meta.blockId;
                primaryHasBoxes = meta.hasBoxes;
              }
            }
          }
          const symbol = row[x] ?? " ";
          if (id === AIR) id = symbolToBlock(symbol);
          const index = this.index(px, py, pz);
          next[index] = id;
          nextRuntime[index] = primaryRuntime;
          nextWaterlogged[index] = isWaterlogged;
          if (primaryRuntime !== NO_RUNTIME && primaryHasBoxes) continue;
          if (symbol === "-") this.collisionOverrides.set(index, BOTTOM_SLAB);
          else if (symbol === "^") this.collisionOverrides.set(index, TOP_SLAB);
          else if (symbol === "=") this.collisionOverrides.set(index, DIRT_PATH);
          else if (".+gu?".includes(symbol)) {
            // Visual proxies must not make passable cells into invisible walls.
            this.collisionOverrides.set(index, EMPTY_COLLISION);
          }
        }
      }
    }
    let changed = false;
    for (let i = 0; i < next.length; i++) {
      if (
        next[i] !== this.cells[i] ||
        nextRuntime[i] !== this.runtimeIds[i] ||
        nextWaterlogged[i] !== this.waterlogged[i]
      ) {
        changed = true;
        break;
      }
    }
    if (!changed) return false;
    this.terrainBuffer = this.cells;
    this.cells = next;
    this.runtimeBuffer = this.runtimeIds;
    this.runtimeIds = nextRuntime;
    this.waterloggedBuffer = this.waterlogged;
    this.waterlogged = nextWaterlogged;
    return true;
  }

  /** Apply an incremental server `block_updated` event inside the local online window. */
  applyOnlineBlockUpdate(
    wx: number,
    wy: number,
    wz: number,
    blockId: BlockId,
    origin: [number, number, number],
    runtimeId?: number | null,
    paletteEntry?: OnlinePaletteEntry | null,
    layer = 0,
  ): BlockId | null {
    const [ox, oy, oz] = this.botOrigin;
    const lx = wx - origin[0] + ox;
    const ly = wy - origin[1] + oy;
    const lz = wz - origin[2] + oz;
    if (!this.inBounds(lx, ly, lz)) return null;
    const idx = this.index(lx, ly, lz);

    if (typeof runtimeId === "number" && Number.isFinite(runtimeId) && paletteEntry) {
      const key = String(runtimeId >>> 0);
      if (this.onlinePalette[key] !== paletteEntry) {
        this.onlinePalette[key] = paletteEntry;
        this.visualCache.clear();
      }
    }

    if (layer > 0) {
      const nextWater =
        paletteEntry && isLiquidBlockName(paletteEntry.name) === "water" ? 1 : 0;
      if (this.waterlogged[idx] === nextWater) return null;
      this.waterlogged[idx] = nextWater;
      return this.cells[idx] as BlockId;
    }

    const prev = this.cells[idx] as BlockId;
    const nextRt =
      typeof runtimeId === "number" && Number.isFinite(runtimeId)
        ? (runtimeId >>> 0)
        : NO_RUNTIME;
    const prevRt = this.runtimeIds[idx];
    if (prev === blockId && prevRt === nextRt) return null;

    this.cells[idx] = blockId;
    this.runtimeIds[idx] = nextRt;
    this.collisionOverrides.delete(idx);
    return prev;
  }

  isLiquidAt(x: number, y: number, z: number): "water" | "lava" | null {
    const fx = Math.floor(x);
    const fy = Math.floor(y);
    const fz = Math.floor(z);
    if (this.isWaterloggedAt(fx, fy, fz)) return "water";
    const id = this.get(fx, fy, fz);
    if (id === 15) return "water";
    if (id === 16) return "lava";
    if (this.runtimeIdAt(fx, fy, fz) !== null) {
      return isLiquidBlockName(this.visualAt(fx, fy, fz).name);
    }
    return null;
  }

  isClimbable(x: number, y: number, z: number): boolean {
    const fx = Math.floor(x);
    const fy = Math.floor(y);
    const fz = Math.floor(z);
    if (!this.inBounds(fx, fy, fz)) return false;
    const name = this.visualAt(fx, fy, fz).name;
    return (
      name === "ladder" ||
      name === "vine" ||
      name === "weeping_vines" ||
      name === "twisting_vines" ||
      name === "scaffolding" ||
      name === "cave_vines" ||
      name === "cave_vines_body_with_berries" ||
      name === "cave_vines_head_with_berries"
    );
  }

  /** Return 5x5 blended biome RGB tint for `(x, z)` if online biome data is loaded. */
  biomeTintAt(x: number, z: number, channel: BiomeTintChannel): readonly [number, number, number] | null {
    const map = this.biomeMap;
    if (!map) return null;
    const lx = Math.max(0, Math.min(map.width - 1, Math.floor(x) - map.ox));
    const lz = Math.max(0, Math.min(map.depth - 1, Math.floor(z) - map.oz));
    const o = (lz * map.width + lx) * 3;
    const arr = channel === "grass" ? map.grass : channel === "foliage" ? map.foliage : map.water;
    this.biomeTintScratch[0] = arr[o]!;
    this.biomeTintScratch[1] = arr[o + 1]!;
    this.biomeTintScratch[2] = arr[o + 2]!;
    return this.biomeTintScratch;
  }

  resetOnlineTerrain(): void {
    this.onlineSpawn = null;
    this.biomeMap = null;
    this.generate();
  }

  spawnPoint(): { x: number; y: number; z: number } {
    if (this.onlineSpawn) return { ...this.onlineSpawn };
    const x = Math.floor(WORLD_W / 2);
    const z = Math.floor(WORLD_D / 2);
    let y = WORLD_H - 2;
    while (y > 1 && !this.isSolid(x, y - 1, z)) y--;
    return { x: x + 0.5, y: y + 1.62, z: z + 0.5 };
  }
}
