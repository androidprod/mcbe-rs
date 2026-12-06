// Generate the offline V2225 vanilla entity hitbox table from the official
// 1.26.60 Vanilla Behavior Pack (`entities/*.json`).
import { randomUUID } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";

const behavior = "MCBVanillaBehaviorPack/408c62e8fc49e52058b1421b613e60eeb0da86ac";
const treeUrl = `https://api.github.com/repos/YozakuraStudios/MCBVanillaBehaviorPack/git/trees/408c62e8fc49e52058b1421b613e60eeb0da86ac?recursive=1`;
const rawRoot = `https://raw.githubusercontent.com/YozakuraStudios/${behavior}/`;
const out = new URL("../crates/mcbe-rs-core/vanilla-entities-2225.json", import.meta.url);
const schema = 1;

function parseJsonc(text) {
  const stripped = text.replace(
    /"(?:\\.|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g,
    (token) => (token.startsWith('"') ? token : " "),
  );
  // Also tolerate trailing commas before ] or }
  return JSON.parse(stripped.replace(/,\s*([}\]])/g, "$1"));
}

async function fetchJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return parseJsonc(await res.text());
}

function extractCollisionBox(obj) {
  const cb = obj?.["minecraft:collision_box"];
  if (!cb || typeof cb !== "object") return null;
  const width = Number(cb.width);
  const height = Number(cb.height);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  return {
    width: Math.round(width * 1e4) / 1e4,
    height: Math.round(height * 1e4) / 1e4,
  };
}

function extractScale(obj) {
  const sc = obj?.["minecraft:scale"];
  if (!sc || typeof sc !== "object") return null;
  const value = Number(sc.value);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 1e4) / 1e4 : null;
}

async function main() {
  try {
    const old = JSON.parse(await readFile(out, "utf8"));
    if (old.schema === schema && old.source === behavior && Object.keys(old.entities).length >= 100) {
      return;
    }
  } catch (e) {
    if (e.code !== "ENOENT" && !(e instanceof SyntaxError)) throw e;
  }

  const tree = await fetchJson(treeUrl);
  const paths = tree.tree
    .filter((entry) => entry.type === "blob" && /^entities\/[^/]+\.json$/.test(entry.path))
    .map((entry) => entry.path)
    .sort();

  const entities = {};
  const batchSize = 12;
  for (let i = 0; i < paths.length; i += batchSize) {
    const batch = paths.slice(i, i + batchSize);
    const docs = await Promise.all(batch.map((p) => fetchJson(rawRoot + p).then((doc) => ({ p, doc }))));
    for (const { doc } of docs) {
      const entity = doc["minecraft:entity"];
      const id = entity?.description?.identifier;
      if (!id) continue;

      const baseComponents = entity.components ?? {};
      let box = extractCollisionBox(baseComponents);
      let scale = extractScale(baseComponents) ?? 1.0;

      // Some entities (e.g. adult/baby split) define collision_box in an adult component group.
      if (!box && entity.component_groups) {
        for (const [groupName, group] of Object.entries(entity.component_groups)) {
          if (groupName.includes("adult") || groupName.includes("normal") || groupName.includes("medium")) {
            const candidate = extractCollisionBox(group);
            if (candidate) {
              box = candidate;
              const gs = extractScale(group);
              if (gs !== null) scale = gs;
              break;
            }
          }
        }
        if (!box) {
          for (const group of Object.values(entity.component_groups)) {
            const candidate = extractCollisionBox(group);
            if (candidate) {
              box = candidate;
              const gs = extractScale(group);
              if (gs !== null) scale = gs;
              break;
            }
          }
        }
      }

      if (box) {
        entities[id] = {
          width: box.width,
          height: box.height,
          scale,
        };
      }
    }
  }

  // Official Bedrock player collision box is 0.6 x 1.8 (half_width = 0.3).
  if (!entities["minecraft:player"]) {
    entities["minecraft:player"] = { width: 0.6, height: 1.8, scale: 1.0 };
  }
  // Ender dragon is hardcoded in Bedrock engine (16x8 overall, main body 4x4 / 8x4).
  // Keep official vanilla behavior pack value if present.

  const tmp = new URL(`${out.href}.${randomUUID()}.tmp`);
  await writeFile(
    tmp,
    JSON.stringify({
      schema,
      source: behavior,
      entities,
    }),
  );
  await rename(tmp, out);
  console.log(`Prepared ${Object.keys(entities).length} vanilla Bedrock entity hitboxes.`);
}

await main();
