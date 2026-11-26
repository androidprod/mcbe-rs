import type { BoxGeometry } from "three";

type Point = readonly [number, number];
export type SkinPart = {
  size: readonly [number, number, number];
  base: Point;
  legacyMirror?: Point;
};

/** Map Minecraft's unfolded cuboid to Three.js faces (+X, -X, +Y, -Y, +Z, -Z). */
export function applySkinUV(geometry: BoxGeometry, part: SkinPart, legacy: boolean) {
  const mirror = legacy && part.legacyMirror !== undefined;
  const base = legacy ? part.legacyMirror ?? part.base : part.base;
  applyBoxUV(geometry, part.size, base, 64, legacy ? 32 : 64, mirror);
}

export function applyBoxUV(
  geometry: BoxGeometry,
  [width, height, depth]: readonly [number, number, number],
  [x, y]: Point,
  atlasWidth: number,
  atlasHeight: number,
  mirror = false,
) {
  const sideY = y + depth;
  const faces = [
    [x + depth + width, sideY, depth, height],
    [x, sideY, depth, height],
    [x + depth, y, width, depth],
    [x + depth + width, y, width, depth],
    [x + depth, sideY, width, height],
    [x + 2 * depth + width, sideY, width, height],
  ];
  const uv = geometry.getAttribute("uv");
  for (let face = 0; face < faces.length; face++) {
    const [left, top, w, h] = faces[mirror && face < 2 ? 1 - face : face];
    for (let vertex = 0; vertex < 4; vertex++) {
      const right = (vertex % 2 === 1) !== mirror;
      const bottom = (vertex >= 2) !== (face === 3);
      uv.setXY(face * 4 + vertex, (left + (right ? w : 0)) / atlasWidth, 1 - (top + (bottom ? h : 0)) / atlasHeight);
    }
  }
  uv.needsUpdate = true;
}
