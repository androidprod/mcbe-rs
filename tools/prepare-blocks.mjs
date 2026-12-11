// Generate the offline Bedrock registries before building the Rust binaries.
// V2259 uses Geyser's 1.26.70 network palette and item IDs, with physics
// information supplemented by the V2225 registry from PrismarineJS and AllayMC.
import { createHash, randomUUID } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import nbt from "prismarine-nbt";

const PRISMARINE_REVISION = "68c9e840e127858e9548b0d477b992202120dfaa";
const BDS_REVISION = "915f9fc8185af45955c1f8aa9d30abfe52d99384";
const BEDROCK_VERSION = "1.26.60";
const BDS_VERSION = "1.26.60.6";
const SCHEMA = 2;

const argVersion = Number(process.argv.find((a) => a.startsWith("--version="))?.split("=")[1] ?? 2225);
if (argVersion !== 2225 && argVersion !== 2259) {
  throw Error(`Unsupported protocol version: ${argVersion}. Supported: 2225, 2259`);
}
const root = `https://raw.githubusercontent.com/PrismarineJS/minecraft-data/${PRISMARINE_REVISION}/data/bedrock/${BEDROCK_VERSION}/`;
const bdsRoot = `https://raw.githubusercontent.com/AllayMC/BedrockData/${BDS_REVISION}/${BDS_VERSION}/`;
const core = new URL("../crates/mcbe-rs-core/", import.meta.url);
const out = new URL("vanilla-2225.json", core);

async function source(base, name, blob, read = (bytes) => JSON.parse(bytes.toString())) {
  const res = await fetch(base + name);
  if (!res.ok) throw Error(`${name}: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const digest = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
  if (digest !== blob) throw Error(`Unexpected contents: ${name} (got ${digest})`);
  return read(bytes);
}

async function writeJson(output, data) {
  const tmp = new URL(`${output.href}.${randomUUID()}.tmp`);
  await writeFile(tmp, JSON.stringify(data));
  await rename(tmp, output);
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

async function prepare2225() {
  try {
    const old = JSON.parse(await readFile(out, "utf8"));
    if (
      old.revision === PRISMARINE_REVISION &&
      old.bds_revision === BDS_REVISION &&
      old.schema === SCHEMA &&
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
    table[2747170404]?.name !== "minecraft:oak_slab" ||
    bdsMatched < 23950
  ) {
    throw Error(`Palette/hash validation failed (bdsMatched=${bdsMatched})`);
  }

  await writeJson(out, {
    schema: SCHEMA,
    revision: PRISMARINE_REVISION,
    bds_revision: BDS_REVISION,
    bds_version: BDS_VERSION,
    states: table,
    shapes,
    boxes,
  });
  console.log(
    `Prepared ${states.length} Bedrock V2225 block states (${bdsMatched} BDS-matched, ${shapeIndex.size} collision shapes, ${boxIndex.size} outline/visual boxes).`,
  );
}

const geyserRevision = "2f9088c2c962b17ac7dbbbe81b6f8cda3e257f4b";
const geyserRoot = `https://raw.githubusercontent.com/GeyserMC/Geyser/${geyserRevision}/core/src/main/resources/bedrock/`;
const decodeNbt = (bytes) => nbt.simplify(nbt.parseUncompressed(gunzipSync(bytes), "big"));

async function prepare2259() {
  await prepare2225();
  const [previous, { blocks }, definitions, runtimeItems, components, oldItems] = await Promise.all([
    readFile(out, "utf8").then(JSON.parse),
    source(geyserRoot, "block_palette.26_70.nbt", "46a38b29e310fcd2b8f39ea1c2092776fc57e066", decodeNbt),
    source(geyserRoot, "data_driven_blocks.26_70.nbt", "4478c18ecac7efaf5756150a6af05a3d55bf7d69", decodeNbt),
    source(geyserRoot, "runtime_item_states.26_70.json", "80f102fcf0c915d82d1000fb320f561b5689bd97"),
    source(geyserRoot, "item_components.26_70.nbt", "40a2e7d94cdefaefbbab57907c51b0b1ff650572", decodeNbt),
    source(bdsRoot, "items.json", "07eaddbb7abaa68abf19f9d7e05cd4ec01b4e9c3"),
  ]);
  const { shapes, boxes } = previous;
  const previousByState = new Map(Object.values(previous.states).map((state) =>
    [stateKey(state.name, state.properties), state]));
  const states = {};
  for (const { name, states: properties, network_id } of blocks) {
    const id = network_id >>> 0;
    const exact = previous.states[id];
    if (exact) {
      states[id] = exact;
      continue;
    }
    const short = name.slice("minecraft:".length);
    const { bottom, locked, ...baseStates } = properties;
    const templateName = short.endsWith("_stairs") ? "stone_stairs"
      : short.endsWith("_double_slab") ? "oak_double_slab"
      : short.endsWith("_slab") ? "oak_slab"
      : short.endsWith("_wall") ? "cobblestone_wall"
      : short === "brittle_ice" ? "frosted_ice"
      : short === "calcite_pillar" ? "calcite"
      : definitions[name] ? "calcite"
      : short;
    if (short === "calcite_pillar") delete baseStates.pillar_axis;
    // The previous palette stores property values as JSON. Match by both
    // identifier and properties, independently of the NBT property order.
    const template = previousByState.get(stateKey(`minecraft:${templateName}`, baseStates));
    if (!template) throw Error(`Missing collision template for ${name}: ${JSON.stringify(properties)}`);
    const data = definitions[name];
    const metadata = data?.components;
    const state = { ...template, name, properties };
    if (metadata) {
      state.hardness = metadata["minecraft:destructible_by_mining"]?.value ?? state.hardness;
      state.requires_correct_tool = Boolean(data.vanilla_block_data.requires_correct_tool_for_drops);
      state.light_dampening = metadata["minecraft:light_dampening"]?.lightLevel ?? state.light_dampening;
      state.can_contain_liquid = metadata["minecraft:liquid_detection"]?.detectionRules
        .some((rule) => rule.canContainLiquid === 1) ?? false;
    }
    states[id] = state;
  }
  const items = {};
  for (const { id, name } of runtimeItems) {
    const data = components[name]?.components;
    const old = oldItems[name];
    items[id] = {
      name,
      max_stack: data?.item_properties?.max_stack_size ?? old?.maxStackSize ?? 64,
      max_damage: data?.["minecraft:durability"]?.max_durability || old?.maxDamage || undefined,
      defense: data?.["minecraft:wearable"]?.protection || old?.armorValue || undefined,
    };
  }
  if (Object.keys(states).length !== 25047 || Object.keys(items).length !== 2109 ||
      states[905120385]?.name !== "minecraft:polished_calcite_stairs" ||
      items[754]?.name !== "minecraft:copper_helmet") {
    throw Error("V2259 palette validation failed");
  }
  await Promise.all([
    writeJson(new URL("vanilla-2259.json", core), {
      schema: SCHEMA, revision: geyserRevision, bds_version: "1.26.70",
      physics_fallback: previous.bds_version, states, shapes, boxes,
    }),
    writeJson(new URL("vanilla-items-2259.json", core), { revision: geyserRevision, items }),
  ]);
  console.log(`Prepared ${blocks.length} V2259 block states and ${runtimeItems.length} item IDs.`);

  function stateKey(name, properties) {
    return JSON.stringify([name, Object.entries(properties).sort(([a], [b]) => a.localeCompare(b, "en"))]);
  }
}

if (argVersion === 2259) await prepare2259();
else await prepare2225();
