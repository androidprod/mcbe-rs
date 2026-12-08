import * as THREE from "three";
import { AIR, blockByName } from "./blocks";
import {
  isCatalogBlockName,
  resolveAnyTexturePath,
  resolveBlockVisual,
} from "./blockVisuals";

const FLAT_ITEM_BLOCK_RE =
  /(?:^bed$|_door|_bed|_sign|banner|cake|campfire|cauldron|brewing_stand|flower_pot|hopper|repeater|comparator|item_frame|candle|torch|lever|sapling|flower|poppy|dandelion|orchid|allium|bluet|tulip|oxeye|cornflower|lily|rose|sunflower|lilac|peony|tall_grass|short_grass|fern|rail|ladder|vine|web|seagrass|kelp|sugar_cane|wheat|carrots|potatoes|beetroot|bamboo|chain|lantern|bar|pane|carpet|pressure_plate|button)$/;

const textureCache = new Map<string, THREE.Texture>();
const extrudedGeoCache = new Map<string, THREE.BufferGeometry>();
const pendingExtrudeCallbacks = new Map<string, Array<(geo: THREE.BufferGeometry) => void>>();
const sharedLoader = new THREE.TextureLoader();

function loadCachedTexture(url: string, onLoad?: (tex: THREE.Texture) => void): THREE.Texture {
  const existing = textureCache.get(url);
  if (existing) {
    if (existing.image && onLoad) onLoad(existing);
    return existing;
  }
  const tex = sharedLoader.load(url, (loaded) => {
    loaded.magFilter = THREE.NearestFilter;
    loaded.minFilter = THREE.NearestFilter;
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.needsUpdate = true;
    onLoad?.(loaded);
  });
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(url, tex);
  return tex;
}

/**
 * Returns true if the given item/block name should be rendered as a 6-face 3D cube.
 */
export function is3DBlockItem(itemName?: string | null, blockName?: string | null): boolean {
  const candidate = blockName ?? itemName;
  if (!candidate) return false;
  const clean = candidate.replace(/^minecraft:/, "");
  if (FLAT_ITEM_BLOCK_RE.test(clean)) return false;
  if (isCatalogBlockName(candidate)) return true;
  return blockByName(candidate) !== AIR;
}

/**
 * Build an authentic Minecraft-style 6-face extruded 3D geometry from an item's 2D texture
 * (front, back, and exposed 1-pixel rim faces along +X, -X, +Y, -Y).
 */
function buildExtrudedItemGeometry(image: CanvasImageSource, width: number, height: number): THREE.BufferGeometry {
  const w = Math.min(32, Math.max(1, width));
  const h = Math.min(32, Math.max(1, height));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.BoxGeometry(1, 1, 0.0625);
  }
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(image, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  const opaque = (px: number, py: number): boolean => {
    if (px < 0 || py < 0 || px >= w || py >= h) return false;
    return data[(py * w + px) * 4 + 3] >= 128;
  };

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let vertCount = 0;

  const pushQuad = (
    c0: [number, number, number],
    c1: [number, number, number],
    c2: [number, number, number],
    c3: [number, number, number],
    n: [number, number, number],
    u0: number,
    v0: number,
    u1: number,
    v1: number,
  ) => {
    const base = vertCount;
    positions.push(...c0, ...c1, ...c2, ...c3);
    normals.push(...n, ...n, ...n, ...n);
    uvs.push(u0, v0, u1, v0, u1, v1, u0, v1);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    vertCount += 4;
  };

  const halfD = 0.035;
  // Front (+Z) and Back (-Z) faces cover the full sprite with alphaTest
  pushQuad(
    [-0.5, -0.5, halfD],
    [0.5, -0.5, halfD],
    [0.5, 0.5, halfD],
    [-0.5, 0.5, halfD],
    [0, 0, 1],
    0, 0, 1, 1,
  );
  pushQuad(
    [0.5, -0.5, -halfD],
    [-0.5, -0.5, -halfD],
    [-0.5, 0.5, -halfD],
    [0.5, 0.5, -halfD],
    [0, 0, -1],
    1, 0, 0, 1,
  );

  // Exposed pixel-rim faces (+X, -X, +Y, -Y)
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      if (!opaque(px, py)) continue;
      const x0 = px / w - 0.5;
      const x1 = (px + 1) / w - 0.5;
      const y1 = 0.5 - py / h;
      const y0 = 0.5 - (py + 1) / h;
      const u = (px + 0.5) / w;
      const v = 1 - (py + 0.5) / h;

      if (!opaque(px - 1, py)) {
        pushQuad(
          [x0, y0, -halfD],
          [x0, y0, halfD],
          [x0, y1, halfD],
          [x0, y1, -halfD],
          [-1, 0, 0],
          u, v, u, v,
        );
      }
      if (!opaque(px + 1, py)) {
        pushQuad(
          [x1, y0, halfD],
          [x1, y0, -halfD],
          [x1, y1, -halfD],
          [x1, y1, halfD],
          [1, 0, 0],
          u, v, u, v,
        );
      }
      if (!opaque(px, py - 1)) {
        pushQuad(
          [x0, y1, halfD],
          [x1, y1, halfD],
          [x1, y1, -halfD],
          [x0, y1, -halfD],
          [0, 1, 0],
          u, v, u, v,
        );
      }
      if (!opaque(px, py + 1)) {
        pushQuad(
          [x0, y0, -halfD],
          [x1, y0, -halfD],
          [x1, y0, halfD],
          [x0, y0, halfD],
          [0, -1, 0],
          u, v, u, v,
        );
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

export interface HeldItem3DHandle {
  object: THREE.Object3D;
  isBlock: boolean;
  dispose(): void;
}

/**
 * Create a 6-face 3D mesh for a held block (with per-face top/bottom/side/front textures & tint)
 * or a 6-face pixel-extruded 3D mesh for a held item (sword, pickaxe, food, etc.).
 */
export function createHeldItem3D(
  itemName?: string | null,
  blockName?: string | null,
): HeldItem3DHandle | null {
  const candidateBlock = blockName ?? itemName;
  if (candidateBlock && is3DBlockItem(itemName, blockName)) {
    const visual = resolveBlockVisual(candidateBlock);
    const [up, down, south, north, east, west] = visual.faceTextures;
    const toBlockUrl = (stem: string) =>
      stem.startsWith("/") ? stem : `/mc-textures/blocks/${stem}.png`;
    const fallbackSide = visual.textures[1] || visual.textures[0];
    const faceUrls = [
      toBlockUrl(east || fallbackSide),  // +X right
      toBlockUrl(west || fallbackSide),  // -X left
      toBlockUrl(up || visual.textures[0] || fallbackSide),    // +Y top
      toBlockUrl(down || visual.textures[2] || fallbackSide),  // -Y bottom
      toBlockUrl(south || fallbackSide), // +Z front
      toBlockUrl(north || fallbackSide), // -Z back
    ];
    const tint = visual.tint;
    const isGrass = visual.name.includes("grass_block");
    const mats = faceUrls.map((url, idx) => {
      const mat = new THREE.MeshLambertMaterial({
        map: loadCachedTexture(url),
        transparent: visual.transparent,
        alphaTest: visual.transparent ? 0.3 : 0,
        side: visual.transparent ? THREE.DoubleSide : THREE.FrontSide,
      });
      if (tint && (!isGrass || idx === 2)) {
        mat.color.setRGB(tint[0] / 255, tint[1] / 255, tint[2] / 255);
      }
      return mat;
    });
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mesh = new THREE.Mesh(geo, mats);
    return {
      object: mesh,
      isBlock: true,
      dispose() {
        geo.dispose();
        for (const m of mats) m.dispose();
      },
    };
  }

  const texUrl = resolveAnyTexturePath(itemName, blockName);
  if (!texUrl) return null;

  const mat = new THREE.MeshLambertMaterial({
    transparent: true,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
    color: 0xffffff,
  });

  const cachedGeo = extrudedGeoCache.get(texUrl);
  const fallbackGeo = cachedGeo ? null : new THREE.PlaneGeometry(1, 1);
  const mesh = new THREE.Mesh(cachedGeo ?? fallbackGeo!, mat);
  let disposed = false;

  const applyExtruded = (geo: THREE.BufferGeometry) => {
    if (disposed) return;
    mesh.geometry = geo;
    if (fallbackGeo) {
      fallbackGeo.dispose();
    }
  };

  const tex = loadCachedTexture(texUrl, (loaded) => {
    if (disposed) return;
    mat.map = loaded;
    mat.needsUpdate = true;
    const img = loaded.image as (CanvasImageSource & { width?: number; height?: number }) | undefined;
    if (!extrudedGeoCache.has(texUrl) && img && img.width && img.height) {
      const built = buildExtrudedItemGeometry(img, img.width, img.height);
      extrudedGeoCache.set(texUrl, built);
      const waiters = pendingExtrudeCallbacks.get(texUrl);
      if (waiters) {
        pendingExtrudeCallbacks.delete(texUrl);
        for (const fn of waiters) fn(built);
      }
    }
    const ready = extrudedGeoCache.get(texUrl);
    if (ready && mesh.geometry !== ready) {
      applyExtruded(ready);
    }
  });
  mat.map = tex;

  if (!cachedGeo) {
    const img = tex.image as (CanvasImageSource & { width?: number; height?: number }) | undefined;
    if (img && img.width && img.height) {
      const built = buildExtrudedItemGeometry(img, img.width, img.height);
      extrudedGeoCache.set(texUrl, built);
      applyExtruded(built);
    } else {
      let waiters = pendingExtrudeCallbacks.get(texUrl);
      if (!waiters) {
        waiters = [];
        pendingExtrudeCallbacks.set(texUrl, waiters);
      }
      waiters.push(applyExtruded);
    }
  }

  return {
    object: mesh,
    isBlock: false,
    dispose() {
      disposed = true;
      if (fallbackGeo && mesh.geometry === fallbackGeo) {
        fallbackGeo.dispose();
      }
      mat.dispose();
    },
  };
}
