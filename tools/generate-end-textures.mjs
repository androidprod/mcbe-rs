#!/usr/bin/env node
/**
 * Generate crisp 16x16 pixel-art PNG textures for End blocks:
 *   - end_portal.png  (replaces non-square 16x17 shader noise with cosmic End Portal starfield)
 *   - end_gateway.png (replaces non-square 16x17 shader noise with magenta/cyan End Gateway void)
 *   - dragon_egg.png  (obsidian-black scales with purple/magenta dragon egg flecks)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { encodeRgbaToPng } from "./prepare-webui-textures.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const destRoots = [
  path.join(root, "apps/mcbe-rs-webui/public/mc-textures/blocks"),
  path.join(root, "apps/mcbe-rs-desktop/public/mc-textures/blocks"),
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
  let n = Math.imul(x + 29, 374761393) + Math.imul(y + 43, 668265263) + Math.imul(seed + 7, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 0xffffffff;
}

function makeEndPortal() {
  const buf = createCanvas();
  const voidBase = [
    [6, 10, 18, 255],
    [10, 16, 28, 255],
    [4, 8, 14, 255],
    [14, 24, 38, 255],
  ];
  const nebula = [
    [26, 78, 92, 255],
    [44, 126, 134, 255],
    [76, 52, 118, 255],
  ];
  const stars = [
    [116, 224, 218, 255],
    [176, 132, 245, 255],
    [224, 250, 255, 255],
  ];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const r = hash2d(x, y, 101);
      if (r > 0.91) {
        setPx(buf, x, y, stars[Math.floor(hash2d(x, y, 102) * stars.length)]);
      } else if (r > 0.72) {
        setPx(buf, x, y, nebula[Math.floor(hash2d(x, y, 103) * nebula.length)]);
      } else {
        setPx(buf, x, y, voidBase[Math.floor(r * 10) % voidBase.length]);
      }
    }
  }
  return buf;
}

function makeEndGateway() {
  const buf = createCanvas();
  const base = [
    [12, 6, 22, 255],
    [20, 10, 34, 255],
    [8, 4, 16, 255],
  ];
  const swirl = [
    [98, 42, 146, 255],
    [142, 62, 186, 255],
    [52, 138, 162, 255],
  ];
  const sparks = [
    [240, 160, 255, 255],
    [150, 242, 255, 255],
    [255, 232, 255, 255],
  ];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const r = hash2d(x, y, 201);
      if (r > 0.89) {
        setPx(buf, x, y, sparks[Math.floor(hash2d(x, y, 202) * sparks.length)]);
      } else if (r > 0.65) {
        setPx(buf, x, y, swirl[Math.floor(hash2d(x, y, 203) * swirl.length)]);
      } else {
        setPx(buf, x, y, base[Math.floor(r * 10) % base.length]);
      }
    }
  }
  return buf;
}

function makeDragonEgg() {
  const buf = createCanvas();
  const dark = [
    [12, 9, 16, 255],
    [18, 13, 24, 255],
    [26, 18, 34, 255],
    [9, 7, 13, 255],
  ];
  const purple = [
    [45, 22, 62, 255],
    [68, 28, 92, 255],
    [102, 42, 132, 255],
  ];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const r = hash2d(x, y, 301);
      if (r > 0.78) {
        setPx(buf, x, y, purple[Math.floor(hash2d(x, y, 302) * purple.length)]);
      } else {
        setPx(buf, x, y, dark[Math.floor(hash2d(x, y, 303) * dark.length)]);
      }
    }
  }
  return buf;
}

const textures = {
  end_portal: makeEndPortal(),
  end_gateway: makeEndGateway(),
  dragon_egg: makeDragonEgg(),
};

let written = 0;
for (const dir of destRoots) {
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, rgba] of Object.entries(textures)) {
    fs.writeFileSync(path.join(dir, `${name}.png`), encodeRgbaToPng(16, 16, rgba));
    written++;
  }
}
console.log(`Generated ${written} End block PNG textures (16x16) across webui and desktop.`);
