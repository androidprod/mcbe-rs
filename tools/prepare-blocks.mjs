// Generate the offline V2225 block table once, before building the Rust binaries.
// Combines PrismarineJS block state properties with official BDS 1.26.60.6
// collision/outline/visual shapes and physics attributes from AllayMC/BedrockData.
import { createHash, randomUUID } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";

const revision = "68c9e840e127858e9548b0d477b992202120dfaa";
const root = `https://raw.githubusercontent.com/PrismarineJS/minecraft-data/${revision}/data/bedrock/1.26.60/`;
const bdsRevision = "915f9fc8185af45955c1f8aa9d30abfe52d99384";
const bdsRoot = `https://raw.githubusercontent.com/AllayMC/BedrockData/${bdsRevision}/1.26.60.6/`;
const out = new URL("../crates/mcbe-rs-core/vanilla-2225.json", import.meta.url);
const schema = 2;

async function source(base, name, blob) {
  const res = await fetch(base + name);
  if (!res.ok) throw Error(`${name}: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const digest = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
  if (digest !== blob) throw Error(`Unexpected contents: ${name} (got ${digest})`);
  return JSON.parse(bytes.toString());
}

function string(s) {
  const b = Buffer.from(s), len = Buffer.alloc(2);
  len.writeUInt16LE(b.length);
  return Buffer.concat([len, b]);
}

function hash(name, states) {
  const parts = [
    Buffer.from([10, 0, 0, 8]), string("name"), string(`minecraft:${name}`),
    Buffer.from([10]), string("states"),
  ];
  for (const [key, { type, value }] of Object.entries(states).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
    const tag = { byte: 1, int: 3, string: 8 }[type];
    if (!tag) throw Error(`Unknown NBT tag ${type}`);
    const data = tag === 8 ? string(value) : Buffer.alloc(tag === 1 ? 1 : 4);
    if (tag === 1) data.writeInt8(value);
    if (tag === 3) data.writeInt32LE(value);
    parts.push(Buffer.from([tag]), string(key), data);
  }
  let id = 0x811c9dc5;
  for (const b of Buffer.concat([...parts, Buffer.from([0, 0])])) id = Math.imul(id ^ b, 0x01000193);
  return id >>> 0;
}

function roundBox(b) {
  return b.map((v) => Math.round(v * 1e6) / 1e6);
}

function isNonEmptyBox(b) {
  return Array.isArray(b) && b.length === 6 && (b[3] > b[0] || b[4] > b[1] || b[5] > b[2]);
}

async function main() {
  try {
    const old = JSON.parse(await readFile(out, "utf8"));
    if (
      old.revision === revision &&
      old.bds_revision === bdsRevision &&
      old.schema === schema &&
      Object.keys(old.states).length === 23960
    ) {
      return;
    }
  } catch (e) {
    if (e.code !== "ENOENT" && !(e instanceof SyntaxError)) throw e;
  }

  const [states, blocks, collision, bdsStates] = await Promise.all([
    source(root, "blockStates.json", "a58a1e4d34b10e3a4e34506a2650f488d93eaa5a"),
    source(root, "blocks.json", "6900f1f7860fa815e94956ee490e6ea5e286ea65"),
    source(root, "blockCollisionShapes.json", "5bd5d9f1a88f7771fae2da5cb9961b13d4b0f883"),
    source(bdsRoot, "block_states.json", "47d7bc92ffb0d625b8bc926049b40033aa62cf41"),
  ]);

  const bdsByHash = new Map();
  for (const entry of bdsStates) {
    bdsByHash.set(entry.blockStateHash >>> 0, entry);
  }

  const shapeIndex = new Map();
  const shapes = {};
  const internShape = (boxes) => {
    const normalized = boxes.map(roundBox);
    const key = JSON.stringify(normalized);
    let idx = shapeIndex.get(key);
    if (idx === undefined) {
      idx = shapeIndex.size;
      shapeIndex.set(key, idx);
      shapes[idx] = normalized;
    }
    return idx;
  };
  // Reserve 0 for empty shape
  internShape([]);

  const boxIndex = new Map();
  const boxes = {};
  const internBox = (box) => {
    if (!isNonEmptyBox(box)) return undefined;
    const normalized = roundBox(box);
    const key = JSON.stringify(normalized);
    let idx = boxIndex.get(key);
    if (idx === undefined) {
      idx = boxIndex.size;
      boxIndex.set(key, idx);
      boxes[idx] = normalized;
    }
    return idx;
  };

  const table = {};
  let bdsMatched = 0;
  for (const block of blocks) {
    for (let i = block.minStateId; i <= block.maxStateId; i++) {
      const state = states[i];
      const fallbackShapes = collision.blocks[block.name];
      const fallbackShapeId = Array.isArray(fallbackShapes)
        ? fallbackShapes[i - block.minStateId]
        : fallbackShapes;
      if (state.name !== block.name || !collision.shapes[fallbackShapeId]) {
        throw Error(`Bad palette entry ${i}`);
      }
      const id = hash(state.name, state.states);
      if (Object.hasOwn(table, id)) throw Error(`Duplicate block hash at ${i}`);

      const bds = bdsByHash.get(id);
      const colBoxes = bds ? bds.collisionShape : collision.shapes[fallbackShapeId];
      if (bds) bdsMatched++;

      const entry = {
        name: `minecraft:${state.name}`,
        properties: Object.fromEntries(
          Object.entries(state.states).map(([k, v]) => [k, v.value]),
        ),
        shape: internShape(colBoxes),
      };

      if (bds) {
        const outlineIdx = internBox(bds.outlineShape);
        const visualIdx = internBox(bds.visualShape);
        if (outlineIdx !== undefined) entry.outline = outlineIdx;
        if (visualIdx !== undefined) entry.visual = visualIdx;
        entry.hardness = Math.round(bds.hardness * 1e4) / 1e4;
        entry.friction = Math.round(bds.friction * 1e4) / 1e4;
        entry.is_solid = Boolean(bds.isSolid);
        entry.requires_correct_tool = Boolean(bds.requiresCorrectToolForDrops);
        entry.light_dampening = bds.lightDampening | 0;
        entry.light_emission = bds.lightEmission | 0;
        entry.can_contain_liquid = Boolean(bds.canContainLiquidSource);
      }

      table[id] = entry;
    }
  }

  if (
    Object.keys(table).length !== states.length ||
    !table[2747170404] ||
    table[2747170404].name !== "minecraft:oak_slab" ||
    bdsMatched < 23950
  ) {
    throw Error(`Palette/hash validation failed (bdsMatched=${bdsMatched})`);
  }

  const tmp = new URL(`${out.href}.${randomUUID()}.tmp`);
  await writeFile(
    tmp,
    JSON.stringify({
      schema,
      revision,
      bds_revision: bdsRevision,
      bds_version: "1.26.60.6",
      states: table,
      shapes,
      boxes,
    }),
  );
  await rename(tmp, out);
  console.log(
    `Prepared ${states.length} Bedrock V2225 block states (${bdsMatched} BDS-matched, ${shapeIndex.size} collision shapes, ${boxIndex.size} outline/visual boxes).`,
  );
}

await main();
