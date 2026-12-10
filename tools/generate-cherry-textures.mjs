#!/usr/bin/env node
/**
 * Generate 16x16 Minecraft-style pixel-art PNG textures for Cherry Grove blocks and items:
 *   Blocks: log_cherry, log_cherry_top, stripped_cherry_log, stripped_cherry_log_top,
 *           planks_cherry, leaves_cherry, sapling_cherry, door_cherry_upper, door_cherry_lower,
 *           cherry_trapdoor, pink_petals
 *   Items:  door_cherry, sign_cherry, boat_cherry, cherry_chest_boat
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { encodeRgbaToPng } from "./prepare-webui-textures.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const destRoots = [
  path.join(root, "apps/mcbe-rs-webui/public/mc-textures"),
  path.join(root, "apps/mcbe-rs-desktop/public/mc-textures"),
];

function createCanvas() {
  return Buffer.alloc(16 * 16 * 4, 0);
}

function setPx(buf, x, y, rgba) {
  if (x < 0 || x >= 16 || y < 0 || y >= 16) return;
  const i = (y * 16 + x) * 4;
  buf[i] = rgba[0];
  buf[i + 1] = rgba[1];
  buf[i + 2] = rgba[2];
  buf[i + 3] = rgba[3] ?? 255;
}

function hash2d(x, y, seed = 0) {
  let n = Math.imul(x + 37, 374761393) + Math.imul(y + 17, 668265263) + Math.imul(seed + 11, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 0xffffffff;
}

function makePlanksCherry() {
  const buf = createCanvas();
  const palette = [
    [226, 178, 172, 255],
    [234, 189, 184, 255],
    [217, 166, 160, 255],
    [241, 200, 196, 255],
  ];
  const groove = [191, 138, 134, 255];
  const darkGroove = [171, 118, 114, 255];
  for (let y = 0; y < 16; y++) {
    const isRowSeam = y === 0 || y === 4 || y === 8 || y === 12;
    const plankIdx = y >> 2;
    const vSeam = [5, 11, 3, 13][plankIdx];
    for (let x = 0; x < 16; x++) {
      if (isRowSeam) {
        setPx(buf, x, y, (x + y) % 3 === 0 ? darkGroove : groove);
      } else if (x === vSeam) {
        setPx(buf, x, y, groove);
      } else {
        const r = hash2d(x, y, 1);
        const c = palette[Math.min(palette.length - 1, Math.floor(r * palette.length))];
        setPx(buf, x, y, c);
      }
    }
  }
  return buf;
}

function makeLogCherry() {
  const buf = createCanvas();
  const bark = [
    [54, 33, 44, 255],
    [64, 39, 52, 255],
    [46, 27, 37, 255],
    [74, 46, 60, 255],
  ];
  const lenticel = [166, 118, 130, 255];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const r = hash2d(x, y, 2);
      setPx(buf, x, y, bark[Math.min(bark.length - 1, Math.floor(r * bark.length))]);
    }
  }
  // Signature horizontal cherry bark lenticels
  const marks = [
    [2, 2, 3], [10, 4, 4], [1, 7, 3], [8, 9, 4], [3, 12, 4], [11, 14, 3],
  ];
  for (const [sx, sy, len] of marks) {
    for (let dx = 0; dx < len; dx++) {
      setPx(buf, (sx + dx) % 16, sy, lenticel);
    }
  }
  return buf;
}

function makeLogCherryTop() {
  const buf = createCanvas();
  const outer = [58, 35, 47, 255];
  const outerHi = [72, 44, 58, 255];
  const ring1 = [228, 179, 174, 255];
  const ring2 = [212, 157, 152, 255];
  const core = [238, 195, 190, 255];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const border = x === 0 || x === 15 || y === 0 || y === 15;
      const inner = x === 1 || x === 14 || y === 1 || y === 14;
      if (border) {
        setPx(buf, x, y, hash2d(x, y, 3) > 0.5 ? outer : outerHi);
      } else if (inner) {
        setPx(buf, x, y, ring2);
      } else {
        const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
        if (d < 2.2) setPx(buf, x, y, core);
        else if (Math.floor(d) % 2 === 0) setPx(buf, x, y, ring1);
        else setPx(buf, x, y, ring2);
      }
    }
  }
  return buf;
}

function makeStrippedCherryLog() {
  const buf = createCanvas();
  const shades = [
    [216, 150, 155, 255],
    [224, 162, 167, 255],
    [206, 138, 144, 255],
    [232, 173, 177, 255],
  ];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const stripe = (x + Math.floor(hash2d(x, y >> 2, 4) * 2)) % shades.length;
      setPx(buf, x, y, shades[stripe]);
    }
  }
  return buf;
}

function makeStrippedCherryLogTop() {
  const buf = createCanvas();
  const ring1 = [225, 164, 168, 255];
  const ring2 = [208, 142, 148, 255];
  const core = [236, 183, 186, 255];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      if (d < 2.0) setPx(buf, x, y, core);
      else if (Math.floor(d) % 2 === 0) setPx(buf, x, y, ring1);
      else setPx(buf, x, y, ring2);
    }
  }
  return buf;
}

function makeLeavesCherry() {
  const buf = createCanvas();
  const pinks = [
    [247, 198, 217, 255],
    [242, 176, 203, 255],
    [232, 151, 186, 255],
    [253, 218, 232, 255],
    [214, 126, 165, 255],
  ];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const r = hash2d(x, y, 5);
      // Leave ~22% transparent gaps like vanilla fancy leaves
      if (r < 0.22) continue;
      const idx = Math.min(pinks.length - 1, Math.floor(((r - 0.22) / 0.78) * pinks.length));
      setPx(buf, x, y, pinks[idx]);
    }
  }
  return buf;
}

function makeSaplingCherry() {
  const buf = createCanvas();
  const trunk = [72, 42, 54, 255];
  const trunkDark = [52, 30, 40, 255];
  const leafLight = [252, 212, 228, 255];
  const leafMid = [242, 174, 202, 255];
  const leafDark = [219, 134, 172, 255];
  const grassTip = [120, 168, 86, 255];

  // Stem & subtle roots (y = 8..15)
  for (let y = 8; y <= 15; y++) {
    setPx(buf, 7, y, y % 2 === 0 ? trunk : trunkDark);
    setPx(buf, 8, y, y % 2 === 0 ? trunkDark : trunk);
  }
  setPx(buf, 6, 15, trunkDark);
  setPx(buf, 9, 15, trunkDark);
  // Small branches
  setPx(buf, 6, 10, trunk);
  setPx(buf, 9, 9, trunk);
  setPx(buf, 5, 9, grassTip);
  setPx(buf, 10, 8, grassTip);

  // Blossom canopy (y = 2..10, x = 3..12)
  for (let y = 2; y <= 10; y++) {
    for (let x = 3; x <= 12; x++) {
      const dx = (x - 7.5) / 4.8;
      const dy = (y - 5.8) / 4.0;
      const dist = dx * dx + dy * dy;
      if (dist <= 1.05) {
        const r = hash2d(x, y, 6);
        if (dist > 0.85 && r < 0.35) continue;
        if (y >= 9 && (x === 7 || x === 8)) continue;
        const c = r > 0.65 ? leafLight : r > 0.25 ? leafMid : leafDark;
        setPx(buf, x, y, c);
      }
    }
  }
  return buf;
}

function makeCherryDoorUpper() {
  const buf = makePlanksCherry();
  const frame = [184, 130, 126, 255];
  // Outer border
  for (let i = 0; i < 16; i++) {
    setPx(buf, i, 0, frame);
    setPx(buf, 0, i, frame);
    setPx(buf, 15, i, frame);
  }
  // Cut out 2x2 lattice window panes
  for (let y = 3; y <= 11; y++) {
    for (let x = 3; x <= 12; x++) {
      if (x === 7 || x === 8 || y === 7) {
        setPx(buf, x, y, frame);
      } else {
        setPx(buf, x, y, [0, 0, 0, 0]);
      }
    }
  }
  return buf;
}

function makeCherryDoorLower() {
  const buf = makePlanksCherry();
  const frame = [184, 130, 126, 255];
  const inset = [204, 152, 148, 255];
  for (let i = 0; i < 16; i++) {
    setPx(buf, i, 15, frame);
    setPx(buf, 0, i, frame);
    setPx(buf, 15, i, frame);
  }
  for (let y = 3; y <= 12; y++) {
    for (let x = 3; x <= 12; x++) {
      if (x === 3 || x === 12 || y === 3 || y === 12) {
        setPx(buf, x, y, inset);
      }
    }
  }
  // Handle
  setPx(buf, 13, 1, [90, 60, 68, 255]);
  setPx(buf, 13, 2, [90, 60, 68, 255]);
  return buf;
}

function makeCherryTrapdoor() {
  const buf = makePlanksCherry();
  const frame = [184, 130, 126, 255];
  for (let i = 0; i < 16; i++) {
    setPx(buf, i, 0, frame);
    setPx(buf, i, 15, frame);
    setPx(buf, 0, i, frame);
    setPx(buf, 15, i, frame);
  }
  // 4 inner cutout openings
  for (const [x0, y0] of [[3, 3], [9, 3], [3, 9], [9, 9]]) {
    for (let dy = 0; dy < 4; dy++) {
      for (let dx = 0; dx < 4; dx++) {
        setPx(buf, x0 + dx, y0 + dy, [0, 0, 0, 0]);
      }
    }
  }
  return buf;
}

function makePinkPetals() {
  const buf = createCanvas();
  const p1 = [252, 206, 224, 255];
  const p2 = [242, 168, 198, 255];
  const center = [247, 228, 148, 255];
  const stem = [104, 158, 72, 255];

  const blossoms = [
    [4, 4], [11, 3], [7, 10], [12, 12], [3, 12],
  ];
  for (const [cx, cy] of blossoms) {
    setPx(buf, cx, cy, center);
    setPx(buf, cx - 1, cy, p1);
    setPx(buf, cx + 1, cy, p2);
    setPx(buf, cx, cy - 1, p1);
    setPx(buf, cx, cy + 1, p2);
    setPx(buf, cx + 1, cy + 1, stem);
  }
  // Scattered loose petals
  for (const [x, y] of [[2, 8], [9, 7], [14, 7], [6, 14], [10, 15]]) {
    setPx(buf, x, y, p1);
  }
  return buf;
}

function makeDoorCherryItem() {
  const buf = createCanvas();
  const wood = [228, 179, 174, 255];
  const frame = [184, 130, 126, 255];
  for (let y = 1; y <= 14; y++) {
    for (let x = 4; x <= 11; x++) {
      const border = x === 4 || x === 11 || y === 1 || y === 14;
      if (border) setPx(buf, x, y, frame);
      else if (y >= 3 && y <= 6 && x >= 6 && x <= 9) setPx(buf, x, y, [0, 0, 0, 0]);
      else setPx(buf, x, y, wood);
    }
  }
  setPx(buf, 10, 8, [90, 60, 68, 255]);
  return buf;
}

function makeSignCherryItem() {
  const buf = createCanvas();
  const board = [232, 184, 178, 255];
  const border = [184, 130, 126, 255];
  const post = [168, 114, 112, 255];
  for (let y = 2; y <= 9; y++) {
    for (let x = 2; x <= 13; x++) {
      const edge = x === 2 || x === 13 || y === 2 || y === 9;
      setPx(buf, x, y, edge ? border : board);
    }
  }
  for (let y = 10; y <= 14; y++) {
    setPx(buf, 7, y, post);
    setPx(buf, 8, y, post);
  }
  return buf;
}

function makeBoatCherryItem(withChest) {
  const buf = createCanvas();
  const hull = [226, 176, 170, 255];
  const rim = [184, 130, 126, 255];
  const dark = [150, 102, 100, 255];
  for (let y = 8; y <= 12; y++) {
    const pad = y - 8;
    for (let x = 2 + pad; x <= 13 - pad; x++) {
      const isEdge = y === 8 || y === 12 || x === 2 + pad || x === 13 - pad;
      setPx(buf, x, y, isEdge ? rim : hull);
    }
  }
  // Oars
  for (let i = 0; i < 4; i++) {
    setPx(buf, 3 + i, 7 - (i >> 1), dark);
    setPx(buf, 12 - i, 7 - (i >> 1), dark);
  }
  if (withChest) {
    const chest = [176, 124, 54, 255];
    const latch = [232, 212, 140, 255];
    for (let y = 4; y <= 8; y++) {
      for (let x = 6; x <= 10; x++) {
        setPx(buf, x, y, chest);
      }
    }
    setPx(buf, 8, 6, latch);
  }
  return buf;
}

const blockTextures = {
  planks_cherry: makePlanksCherry(),
  log_cherry: makeLogCherry(),
  log_cherry_top: makeLogCherryTop(),
  stripped_cherry_log: makeStrippedCherryLog(),
  stripped_cherry_log_top: makeStrippedCherryLogTop(),
  leaves_cherry: makeLeavesCherry(),
  sapling_cherry: makeSaplingCherry(),
  door_cherry_upper: makeCherryDoorUpper(),
  door_cherry_lower: makeCherryDoorLower(),
  cherry_trapdoor: makeCherryTrapdoor(),
  pink_petals: makePinkPetals(),
};

const itemTextures = {
  door_cherry: makeDoorCherryItem(),
  sign_cherry: makeSignCherryItem(),
  boat_cherry: makeBoatCherryItem(false),
  cherry_chest_boat: makeBoatCherryItem(true),
};

let written = 0;
for (const base of destRoots) {
  const blocksDir = path.join(base, "blocks");
  const itemsDir = path.join(base, "items");
  fs.mkdirSync(blocksDir, { recursive: true });
  fs.mkdirSync(itemsDir, { recursive: true });
  for (const [name, rgba] of Object.entries(blockTextures)) {
    fs.writeFileSync(path.join(blocksDir, `${name}.png`), encodeRgbaToPng(16, 16, rgba));
    written++;
  }
  for (const [name, rgba] of Object.entries(itemTextures)) {
    fs.writeFileSync(path.join(itemsDir, `${name}.png`), encodeRgbaToPng(16, 16, rgba));
    written++;
  }
}
console.log(`Generated ${written} cherry block/item PNG textures across webui and desktop.`);
