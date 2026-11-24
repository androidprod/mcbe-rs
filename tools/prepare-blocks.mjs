// Generate the offline V2225 table once, before building the Rust binaries.
import { createHash } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const revision = "68c9e840e127858e9548b0d477b992202120dfaa";
const root = `https://raw.githubusercontent.com/PrismarineJS/minecraft-data/${revision}/data/bedrock/1.26.60/`;
const out = new URL("../crates/mcbe-rs-core/vanilla-2225.json", import.meta.url);
const schema = 1;

async function source(name, blob) {
  const res = await fetch(root + name);
  if (!res.ok) throw Error(`${name}: HTTP ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const digest = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
  if (digest !== blob) throw Error(`Unexpected contents: ${name}`);
  return JSON.parse(bytes.toString());
}
function string(s) {
  const b = Buffer.from(s), len = Buffer.alloc(2);
  len.writeUInt16LE(b.length);
  return Buffer.concat([len,b]);
}
function hash(name, states) {
  const parts = [Buffer.from([10,0,0,8]),string("name"),string(`minecraft:${name}`),
    Buffer.from([10]),string("states")];
  for (const [key,{type,value}] of Object.entries(states).sort(([a],[b])=>a<b?-1:a>b?1:0)) {
    const tag = {byte:1,int:3,string:8}[type];
    if (!tag) throw Error(`Unknown NBT tag ${type}`);
    const data = tag === 8 ? string(value) : Buffer.alloc(tag === 1 ? 1 : 4);
    if(tag===1) data.writeInt8(value);
    if(tag===3) data.writeInt32LE(value);
    parts.push(Buffer.from([tag]),string(key),data);
  }
  let id = 0x811c9dc5;
  for (const b of Buffer.concat([...parts,Buffer.from([0,0])])) id = Math.imul(id^b,0x01000193);
  return id>>>0;
}
async function main() {
  try {
    const old = JSON.parse(await readFile(out,"utf8"));
    if(old.revision===revision && old.schema===schema && Object.keys(old.states).length===23960) return;
  } catch(e) { if(e.code!=="ENOENT" && !(e instanceof SyntaxError)) throw e; }
  const [states,blocks,collision] = await Promise.all([
    source("blockStates.json","a58a1e4d34b10e3a4e34506a2650f488d93eaa5a"),
    source("blocks.json","6900f1f7860fa815e94956ee490e6ea5e286ea65"),
    source("blockCollisionShapes.json","5bd5d9f1a88f7771fae2da5cb9961b13d4b0f883"),
  ]);
  const table = {};
  for (const block of blocks) {
    for(let i=block.minStateId; i<=block.maxStateId; i++) {
      const state=states[i], shapes=collision.blocks[block.name];
      const shape=Array.isArray(shapes)?shapes[i-block.minStateId]:shapes;
      if(state.name!==block.name || !collision.shapes[shape]) throw Error(`Bad palette entry ${i}`);
      const id=hash(state.name,state.states);
      if(Object.hasOwn(table,id)) throw Error(`Duplicate block hash at ${i}`);
      table[id]={name:`minecraft:${state.name}`, properties:Object.fromEntries(
        Object.entries(state.states).map(([k,v])=>[k,v.value])), shape};
    }
  }
  if(Object.keys(table).length!==states.length || !table[2747170404] ||
     table[2747170404].name!=="minecraft:oak_slab") throw Error("Palette/hash validation failed");
  const tmp=new URL(`${out.href}.${randomUUID()}.tmp`);
  await writeFile(tmp,JSON.stringify({schema,revision,states:table,shapes:collision.shapes}));
  await rename(tmp,out);
  console.log(`Prepared ${states.length} Bedrock block states.`);
}
await main();
