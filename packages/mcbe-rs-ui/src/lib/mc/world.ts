import { AIR, type BlockId, BLOCKS, blockByName, symbolToBlock } from "./blocks";
import { FULL_BLOCK, type CollisionBox } from "./physics";

/** The bot's decoded surroundings, as returned by `/api/status`. */
export type OnlineTerrain = {
  /** A square column of layers, each row an equal-width symbol string. */
  layers: string[][];
  /** Runtime block ids per cell, indexed `(y * width + z) * width + x`. */
  cells?: (number[] | null)[] | null;
  /** Runtime id to block name/properties/boxes. */
  palette?: Record<string, { name?: string; boxes?: number[][] }> | null;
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
  private collisionOverrides = new Map<number, readonly CollisionBox[]>();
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

  set(x: number, y: number, z: number, id: BlockId): boolean {
    if (!this.inBounds(x, y, z)) return false;
    if (this.get(x, y, z) === 11 && id === AIR) return false;
    this.cells[this.index(x, y, z)] = id;
    return true;
  }

  breakBlock(x: number, y: number, z: number): BlockId | null {
    if (!this.inBounds(x, y, z)) return null;
    const id = this.get(x, y, z);
    if (id === AIR || id === 11) return null;
    this.cells[this.index(x, y, z)] = AIR;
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
    this.cells[this.index(x, y, z)] = id;
    return true;
  }

  isSolid(x: number, y: number, z: number): boolean {
    const id = this.get(x, y, z);
    return BLOCKS[id]?.solid ?? false;
  }

  collisionBoxes(x: number, y: number, z: number): readonly CollisionBox[] {
    if (!this.inBounds(x, y, z)) return EMPTY_COLLISION;
    return this.collisionOverrides.get(this.index(x, y, z)) ??
      (this.isSolid(x, y, z) ? FULL_BLOCK : EMPTY_COLLISION);
  }

  generate(): void {
    this.collisionOverrides.clear();
    this.renderBounds = FULL_RENDER_BOUNDS;
    this.cells.fill(0);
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

    // Online mode is a separate world snapshot. Never leave generated local
    // blocks outside the server-provided cross-section.
    const next = this.terrainBuffer;
    next.fill(AIR);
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
          const cell = cells?.[(y * width + z) * width + x];
          if (cell && palette) {
            for (const runtimeId of cell) {
              const name = palette[String(runtimeId)]?.name;
              if (name && name !== "minecraft:air") {
                id = blockByName(name);
                break;
              }
            }
          }
          const symbol = row[x] ?? " ";
          if (id === AIR) id = symbolToBlock(symbol);
          const index = this.index(px, py, pz);
          next[index] = id;
          if (symbol === "-") this.collisionOverrides.set(index, BOTTOM_SLAB);
          else if (symbol === "^") this.collisionOverrides.set(index, TOP_SLAB);
          else if (symbol === "=") this.collisionOverrides.set(index, DIRT_PATH);
          else if (symbol === "s" && cell && palette) {
            for (const runtimeId of cell) {
              let boxes = shapes.get(runtimeId);
              if (!boxes) {
                const source = palette[String(runtimeId)]?.boxes;
                if (!source?.length) continue;
                boxes = source.filter((box): box is [number, number, number, number, number, number] =>
                  box.length === 6 && box.every(Number.isFinite));
                shapes.set(runtimeId, boxes);
              }
              if (boxes.length) {
                this.collisionOverrides.set(index, boxes);
                break;
              }
            }
          } else if (BLOCKS[id].solid && ".+gu?".includes(symbol)) {
            // Visual proxies must not make passable cells into invisible walls.
            this.collisionOverrides.set(index, EMPTY_COLLISION);
          }
        }
      }
    }
    if (!next.some((id, index) => id !== this.cells[index])) return false;
    this.terrainBuffer = this.cells;
    this.cells = next;
    return true;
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
