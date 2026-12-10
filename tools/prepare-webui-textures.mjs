import { execFileSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { deflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = path.join(root, ".local/default-textures/textures");
const webuiDest = path.join(root, "apps/mcbe-rs-webui/public/mc-textures");
const desktopDest = path.join(root, "apps/mcbe-rs-desktop/public/mc-textures");
const webuiVanillaPacks = path.join(root, "apps/mcbe-rs-webui/public/vanilla-packs");
const desktopVanillaPacks = path.join(root, "apps/mcbe-rs-desktop/public/vanilla-packs");

// Precompute CRC32 table for PNG chunk writing.
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

export function encodeRgbaToPng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA color type
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type 0 (None)
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const compressed = deflateSync(raw, { level: 6 });
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

export function decodeTga(buf) {
  if (buf.length < 18) throw new Error("TGA header too short");
  const idLen = buf[0];
  const colorMapType = buf[1];
  const imageType = buf[2];
  const colorMapLen = buf.readUInt16LE(5);
  const colorMapDepth = buf[7];
  const width = buf.readUInt16LE(12);
  const height = buf.readUInt16LE(14);
  const pixelDepth = buf[16];
  const descriptor = buf[17];

  if (width <= 0 || height <= 0) throw new Error(`Invalid TGA dimensions ${width}x${height}`);
  if (![2, 3, 10, 11].includes(imageType)) {
    throw new Error(`Unsupported TGA imageType ${imageType}`);
  }
  const bytesPerPixel = pixelDepth >> 3;
  if (![1, 3, 4].includes(bytesPerPixel)) {
    throw new Error(`Unsupported TGA pixelDepth ${pixelDepth}`);
  }

  let offset = 18 + idLen;
  if (colorMapType === 1) {
    offset += colorMapLen * Math.ceil(colorMapDepth / 8);
  }

  const totalPixels = width * height;
  const pixels = Buffer.alloc(totalPixels * 4);
  const isRle = imageType === 10 || imageType === 11;

  function readPixel(pos) {
    if (bytesPerPixel === 4) {
      return [buf[pos + 2], buf[pos + 1], buf[pos], buf[pos + 3]];
    }
    if (bytesPerPixel === 3) {
      return [buf[pos + 2], buf[pos + 1], buf[pos], 255];
    }
    const v = buf[pos];
    return [v, v, v, 255];
  }

  let pixIdx = 0;
  if (!isRle) {
    for (let i = 0; i < totalPixels; i++) {
      const [r, g, b, a] = readPixel(offset);
      offset += bytesPerPixel;
      const dst = i * 4;
      pixels[dst] = r;
      pixels[dst + 1] = g;
      pixels[dst + 2] = b;
      pixels[dst + 3] = a;
    }
  } else {
    while (pixIdx < totalPixels && offset < buf.length) {
      const header = buf[offset++];
      const count = (header & 0x7f) + 1;
      if (header & 0x80) {
        const [r, g, b, a] = readPixel(offset);
        offset += bytesPerPixel;
        for (let j = 0; j < count && pixIdx < totalPixels; j++, pixIdx++) {
          const dst = pixIdx * 4;
          pixels[dst] = r;
          pixels[dst + 1] = g;
          pixels[dst + 2] = b;
          pixels[dst + 3] = a;
        }
      } else {
        for (let j = 0; j < count && pixIdx < totalPixels; j++, pixIdx++) {
          const [r, g, b, a] = readPixel(offset);
          offset += bytesPerPixel;
          const dst = pixIdx * 4;
          pixels[dst] = r;
          pixels[dst + 1] = g;
          pixels[dst + 2] = b;
          pixels[dst + 3] = a;
        }
      }
    }
  }

  const topOrigin = (descriptor & 0x20) !== 0;
  const rightOrigin = (descriptor & 0x10) !== 0;
  const rgba = Buffer.alloc(totalPixels * 4);
  for (let y = 0; y < height; y++) {
    const srcY = topOrigin ? y : height - 1 - y;
    for (let x = 0; x < width; x++) {
      const srcX = rightOrigin ? width - 1 - x : x;
      const srcIdx = (srcY * width + srcX) * 4;
      const dstIdx = (y * width + x) * 4;
      rgba[dstIdx] = pixels[srcIdx];
      rgba[dstIdx + 1] = pixels[srcIdx + 1];
      rgba[dstIdx + 2] = pixels[srcIdx + 2];
      rgba[dstIdx + 3] = pixels[srcIdx + 3];
    }
  }

  return { width, height, rgba };
}

async function collectTgaFiles(dir, rel = "") {
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const subRel = rel ? path.join(rel, entry.name) : entry.name;
    if (entry.isDirectory()) {
      out.push(...(await collectTgaFiles(path.join(dir, entry.name), subRel)));
    } else if (entry.name.toLowerCase().endsWith(".tga")) {
      out.push(subRel);
    }
  }
  return out;
}

async function main() {
  const fallbackSource = process.env.MCBE_RESOURCE_PACK_DIR
    ? path.join(path.resolve(process.env.MCBE_RESOURCE_PACK_DIR), "textures")
    : null;
  let activeSource = null;
  for (const candidate of [source, fallbackSource].filter(Boolean)) {
    try {
      await readdir(candidate);
      activeSource = candidate;
      break;
    } catch {
      // try next candidate
    }
  }

  await mkdir(webuiDest, { recursive: true });
  await mkdir(desktopDest, { recursive: true });

  let convertedCount = 0;
  if (activeSource) {
    await cp(activeSource, webuiDest, { recursive: true, force: true });
    await cp(activeSource, desktopDest, { recursive: true, force: true });

    const tgaRelPaths = await collectTgaFiles(activeSource);
    for (const relTga of tgaRelPaths) {
      const srcFile = path.join(activeSource, relTga);
      const pngRel = relTga.slice(0, -4) + ".png";
      const { width, height, rgba } = decodeTga(await readFile(srcFile));
      const pngBytes = encodeRgbaToPng(width, height, rgba);
      await writeFile(path.join(webuiDest, pngRel), pngBytes);
      await writeFile(path.join(desktopDest, pngRel), pngBytes);
      convertedCount++;
    }
  } else {
    console.log(
      `Note: ${source} not present; keeping existing public/mc-textures and applying procedural textures.`,
    );
  }

  const defaultSkinSrc = path.join(root, "assets/droidprod.png");
  try {
    const skinBytes = await readFile(defaultSkinSrc);
    await mkdir(path.join(webuiDest, "entity"), { recursive: true });
    await mkdir(path.join(desktopDest, "entity"), { recursive: true });
    await writeFile(path.join(webuiDest, "entity/droidprod.png"), skinBytes);
    await writeFile(path.join(desktopDest, "entity/droidprod.png"), skinBytes);
  } catch {
    // assets/droidprod.png is optional
  }

  try {
    await readdir(webuiVanillaPacks);
    await mkdir(desktopVanillaPacks, { recursive: true });
    await cp(webuiVanillaPacks, desktopVanillaPacks, { recursive: true, force: true });
  } catch {
    // vanilla-packs is optional if not generated yet
  }

  // Apply procedural 16x16 Cherry Grove & End block/item textures on top of default pack.
  execFileSync(process.execPath, [path.join(root, "tools/generate-cherry-textures.mjs")], {
    stdio: "inherit",
  });
  execFileSync(process.execPath, [path.join(root, "tools/generate-end-textures.mjs")], {
    stdio: "inherit",
  });

  // Sync cached vanilla Minecraft .ogg sounds to webui & desktop if available locally.
  try {
    await readFile(path.join(root, ".local/vanilla-sounds/manifest.json"), "utf8");
    execFileSync(process.execPath, [path.join(root, "tools/prepare-vanilla-sounds.mjs")], {
      stdio: "inherit",
    });
  } catch {
    // Sounds not yet fetched locally; run `npm run prepare-sounds` when online.
  }

  console.log(
    `Prepared complete Bedrock texture tree to webui & desktop (${convertedCount} TGA textures converted to PNG).`,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
