import { AIR, type BlockId, BLOCKS, blockByName, symbolToBlock } from "./blocks";
import {
  AIR_VISUAL,
  isAirLikeBlockName,
  isLiquidBlockName,
  normalizeRawBoxes,
  resolveBlockVisual,
  type ResolvedBlockVisual,
} from "./blockVisuals";
import { FULL_BLOCK, type CollisionBox } from "./physics";

export type OnlinePaletteEntry = {
  name?: string | null;
  properties?: Record<string, unknown> | null;
  boxes?: number[][] | null;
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
  /** Player position relative to `origin`, supplied by the bot API. */
  player?: [number, number, number];
};

export const WORLD_W = 64;
export const WORLD_D = 64;
export const WORLD_H = 48;
const FULL_RENDER_BOUNDS = [0, 0, 0, WORLD_W, WORLD_H, WORLD_D] as const;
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
  renderBounds: readonly [number, number, number, number, number, number] = FULL_RENDER_BOUNDS;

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
    const id = this.get(x, y, z);
    if (BLOCKS[id]?.solid) return true;
    const runtimeId = this.runtimeIdAt(x, y, z);
    if (runtimeId === null) return false;
    return this.visualAt(x, y, z).solid;
  }

  collisionBoxes(x: number, y: number, z: number): readonly CollisionBox[] {
    if (!this.inBounds(x, y, z)) return EMPTY_COLLISION;
    const override = this.collisionOverrides.get(this.index(x, y, z));
    if (override) return override;
    const visual = this.visualAt(x, y, z);
    if (visual.name === "air" || !visual.solid) return EMPTY_COLLISION;
    if (visual.boxes && visual.boxes.length > 0) return visual.boxes;
    return FULL_BLOCK;
  }

  /** Raycast/selection boxes for a block cell (`null` for air or liquids). */
  targetBoxes(x: number, y: number, z: number): readonly CollisionBox[] | null {
    if (!this.inBounds(x, y, z)) return null;
    const visual = this.visualAt(x, y, z);
    if (visual.name === "air" || visual.kind === "liquid") return null;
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
    this.renderBounds = FULL_RENDER_BOUNDS;
    this.cells.fill(0);
    this.runtimeIds.fill(NO_RUNTIME);
    this.waterlogged.fill(0);
    for (let z = 0; z < WORLD_D; z++) {
      for (let x = 0; x < WORLD_W; x++) {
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
    const [ox, oy, oz] = this.botOrigin;
    const depth = layers[0]?.length ?? 0;
    const width = layers[0]?.[0]?.length ?? 0;
    if (!width || !depth) return false;
    this.renderBounds = [ox, oy, oz, Math.min(WORLD_W, ox + width),
      Math.min(WORLD_H, oy + layers.length), Math.min(WORLD_D, oz + depth)];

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
    const shapes = new Map<number, readonly CollisionBox[]>();
    this.onlineSpawn = terrain.player
      ? {
          x: ox + terrain.player[0],
          y: oy + terrain.player[1] + 1.62,
          z: oz + terrain.player[2],
        }
      : null;
    for (let y = 0; y < layers.length; y++) {
      const rows = layers[y];
      if (!rows) continue;
      for (let z = 0; z < rows.length; z++) {
        const row = rows[z];
        if (!row) continue;
        for (let x = 0; x < row.length; x++) {
          const px = ox + x;
          const py = oy + y;
          const pz = oz + z;
          if (!this.inBounds(px, py, pz)) continue;
          let id = AIR;
          let primaryRuntime = NO_RUNTIME;
          let isWaterlogged = 0;
          const cell = cells?.[(y * width + z) * width + x];
          if (cell && palette) {
            for (let layerIdx = 0; layerIdx < cell.length; layerIdx++) {
              const runtimeId = cell[layerIdx];
              const entry = palette[String(runtimeId)];
              const name = entry?.name;
              if (!name || isAirLikeBlockName(name)) continue;
              if (layerIdx > 0 && isLiquidBlockName(name) === "water") {
                isWaterlogged = 1;
                continue;
              }
              if (primaryRuntime === NO_RUNTIME) {
                primaryRuntime = runtimeId >>> 0;
                id = blockByName(name);
              }
            }
          }
          const symbol = row[x] ?? " ";
          if (id === AIR) id = symbolToBlock(symbol);
          const index = this.index(px, py, pz);
          next[index] = id;
          nextRuntime[index] = primaryRuntime;
          nextWaterlogged[index] = isWaterlogged;
          if (symbol === "-") this.collisionOverrides.set(index, BOTTOM_SLAB);
          else if (symbol === "^") this.collisionOverrides.set(index, TOP_SLAB);
          else if (symbol === "=") this.collisionOverrides.set(index, DIRT_PATH);
          else if (".+gu?".includes(symbol)) {
            // Visual proxies must not make passable cells into invisible walls.
            this.collisionOverrides.set(index, EMPTY_COLLISION);
          } else if (primaryRuntime !== NO_RUNTIME && palette) {
            let boxes = shapes.get(primaryRuntime);
            if (!boxes) {
              const normalized = normalizeRawBoxes(palette[String(primaryRuntime)]?.boxes);
              if (normalized) {
                boxes = normalized;
                shapes.set(primaryRuntime, boxes);
              }
            }
            if (boxes?.length) {
              this.collisionOverrides.set(index, boxes);
            }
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
      this.onlinePalette[String(runtimeId >>> 0)] = paletteEntry;
      this.visualCache.clear();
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
    if (nextRt !== NO_RUNTIME) {
      const entry = paletteEntry ?? this.onlinePalette[String(nextRt)];
      const normalized = normalizeRawBoxes(entry?.boxes);
      if (normalized) {
        this.collisionOverrides.set(idx, normalized);
      } else {
        const visual = this.visualAt(lx, ly, lz);
        if (!visual.solid) {
          this.collisionOverrides.set(idx, EMPTY_COLLISION);
        }
      }
    }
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

  resetOnlineTerrain(): void {
    this.onlineSpawn = null;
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
