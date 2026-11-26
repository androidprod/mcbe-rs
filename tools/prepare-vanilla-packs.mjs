import { mkdir, rename, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const resource = "MCBVanillaResourcePack/506f78278923375be1b2aac8c96ddadff8ad5090";
const behavior = "MCBVanillaBehaviorPack/408c62e8fc49e52058b1421b613e60eeb0da86ac";
const root = "https://raw.githubusercontent.com/YozakuraStudios";
const output = new URL("../apps/mcbe-rs-webui/public/vanilla-packs/", import.meta.url);
const models = {
  pig: "pig.v3",
  cow: "cow.v2",
  chicken: "chicken",
  zombie: "zombie",
  creeper: "creeper",
  skeleton: "skeleton",
};

async function download(pack, path) {
  const response = await fetch(`${root}/${pack}/${path}`, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response;
}

function parseJsonc(text) {
  return JSON.parse(text.replace(/"(?:\\.|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g,
    (token) => token.startsWith('"') ? token : " "));
}

async function json(pack, path) {
  return parseJsonc(await (await download(pack, path)).text());
}

export function actorDefinition(name, client, geometries, server) {
  const visual = client["minecraft:client_entity"]?.description;
  const entity = server["minecraft:entity"];
  const kind = `minecraft:${name}`;
  if (visual?.identifier !== kind || entity?.description?.identifier !== kind) {
    throw new Error(`Unexpected identifiers for ${name}`);
  }
  const identifier = visual.geometry?.default;
  const model = geometries["minecraft:geometry"]?.find((entry) =>
    entry.description.identifier === identifier) ?? geometries[identifier];
  const width = model?.description?.texture_width ?? model?.texturewidth;
  const height = model?.description?.texture_height ?? model?.textureheight;
  const { width: hitWidth, height: hitHeight } = entity.components?.["minecraft:collision_box"] ?? {};
  const texture = visual.textures?.default;
  if (![width, height, hitWidth, hitHeight].every((n) => Number.isFinite(n) && n > 0) ||
      !Array.isArray(model?.bones) || !/^textures\/entity\/[a-z0-9_/-]+$/.test(texture ?? "")) {
    throw new Error(`Unsupported model, texture or collision box for ${name}`);
  }
  const bones = model.bones.map(({ name, pivot, parent, rotation, mirror, cubes }) => ({
    name, pivot, parent, rotation, mirror,
    cubes: cubes?.map(({ origin, size, uv, inflate, pivot, rotation, mirror }) => {
      if (!Array.isArray(uv) || uv.length !== 2) throw new Error(`Unsupported cube UV for ${kind}`);
      return { origin, size, uv, inflate, pivot, rotation, mirror };
    }),
  }));
  return { kind, texture, actor: { width, height, hitWidth, hitHeight, bones } };
}

async function readActor(name, model) {
  const [client, geometry, server] = await Promise.all([
    json(resource, `entity/${name}.entity.json`),
    json(resource, `models/entity/${model}.geo.json`),
    json(behavior, `entities/${name}.json`),
  ]);
  const { kind, texture, actor } = actorDefinition(name, client, geometry, server);
  const png = Buffer.from(await (await download(resource, `${texture}.png`)).arrayBuffer());
  if (png.length < 24 || png.toString("hex", 0, 8) !== "89504e470d0a1a0a" ||
      png.readUInt32BE(16) !== actor.width || png.readUInt32BE(20) !== actor.height) {
    throw new Error(`PNG does not match the UV atlas for ${name}`);
  }
  return { kind, name, actor, png };
}

async function main() {
  const [actors, language] = await Promise.all([
    Promise.all(Object.entries(models).map(([name, model]) => readActor(name, model))),
    download(resource, "texts/ja_JP.lang").then((response) => response.text()),
  ]);
  const translations = Object.fromEntries(language.split(/\r?\n/).flatMap((line) => {
    const end = line.indexOf("=");
    if (end < 1 || !/^(death\.|multiplayer\.player\.|entity\.|chat\.type\.|item\.|commands\.)/.test(line)) return [];
    return [[line.slice(0, end), line.slice(end + 1).split("\t#")[0].trimEnd()]];
  }));
  await mkdir(output, { recursive: true });
  await Promise.all(actors.map(({ name, png }) => writeFile(new URL(`${name}.png`, output), png)));
  const manifest = {
    version: 1,
    sources: { resource, behavior },
    actors: Object.fromEntries(actors.map(({ kind, actor }) => [kind, actor])),
  };
  const temp = new URL("actors.json.tmp", output);
  await writeFile(temp, JSON.stringify(manifest));
  await rename(temp, new URL("actors.json", output));
  await writeFile(new URL("ja_JP.json", output), JSON.stringify(translations));
  console.log(`Prepared ${actors.length} vanilla mob models (Bedrock 1.26.60).`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
