import { execFile } from "node:child_process";
import { createWriteStream } from "node:fs";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

const resource = "MCBVanillaResourcePack/506f78278923375be1b2aac8c96ddadff8ad5090";
const behavior = "MCBVanillaBehaviorPack/408c62e8fc49e52058b1421b613e60eeb0da86ac";
function parseJsonc(text) {
  return JSON.parse(text.replace(/"(?:\\.|[^"\\])*"|\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g,
    (token) => token.startsWith('"') ? token : " ")
    .replace(/"(?:\\.|[^"\\])*"|,(?=\s*[\]}])/g, (token) => token === "," ? "" : token));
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

async function documents(pack, directory) {
  const root = join(pack, directory);
  const files = (await readdir(root, { recursive: true })).filter((name) => name.endsWith(".json")).sort();
  return Promise.all(files.map(async (file) => {
    try {
      return parseJsonc(await readFile(join(root, file), "utf8"));
    } catch (error) {
      throw new Error(`Cannot read Bedrock definition ${directory}/${file}`, { cause: error });
    }
  }));
}

function geometryIndex(documents) {
  const models = new Map();
  for (const doc of documents) {
    for (const [key, model] of Object.entries(doc)) {
      if (!key.startsWith("geometry.")) continue;
      const [identifier, parent] = key.split(":");
      models.set(identifier, { parent, width: model.texturewidth, height: model.textureheight, bones: model.bones });
    }
    for (const model of doc["minecraft:geometry"] ?? []) {
      const { identifier, texture_width: width, texture_height: height } = model.description;
      models.set(identifier, { width, height, bones: model.bones });
    }
  }
  function resolve(id, seen = new Set()) {
    const model = models.get(id);
    if (!model || seen.has(id)) return;
    seen.add(id);
    const parent = model.parent ? resolve(model.parent, seen) : undefined;
    const bones = new Map((parent?.bones ?? []).map((bone) => [bone.name, bone]));
    for (const bone of model.bones ?? []) {
      const inherited = bone.reset ? undefined : bones.get(bone.name);
      bones.set(bone.name, inherited
        ? { ...inherited, ...bone, cubes: [...(inherited.cubes ?? []), ...(bone.cubes ?? [])] }
        : bone);
    }
    const width = model.width ?? parent?.width;
    const height = model.height ?? parent?.height;
    if (bones.size) {
      return { width, height, bones: [...bones.values()] };
    }
  }
  return resolve;
}

const fsExec = promisify(execFile);

async function withPinnedPack(run) {
  if (process.env.MCBE_RESOURCE_PACK_DIR) return run(process.env.MCBE_RESOURCE_PACK_DIR);
  const temp = await mkdtemp(join(tmpdir(), "mcbe-resource-pack-"));
  try {
    const [repo, revision] = resource.split("/");
    const response = await fetch(`https://codeload.github.com/YozakuraStudios/${repo}/tar.gz/${revision}`, {
      signal: AbortSignal.timeout(120_000),
    });
    if (!response.ok || !response.body) throw new Error(`Resource pack download returned HTTP ${response.status}`);
    const archive = join(temp, "pack.tar.gz");
    await pipeline(Readable.fromWeb(response.body), createWriteStream(archive));
    await fsExec("tar", ["-xzf", archive, "-C", temp, "--strip-components=1"]);
    return await run(temp);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

async function prepare(pack) {
  const [clients, models, controllerDocs, language, hitboxes] = await Promise.all([
    documents(pack, "entity"),
    documents(pack, "models"),
    documents(pack, "render_controllers"),
    readFile(join(pack, "texts/ja_JP.lang"), "utf8"),
    readFile(new URL("../crates/mcbe-rs-core/vanilla-entities-2225.json", import.meta.url), "utf8")
      .then((text) => JSON.parse(text).entities)
      .catch((error) => { if (error.code === "ENOENT") return {}; throw error; }),
  ]);
  const translations = Object.fromEntries(language.split(/\r?\n/).flatMap((line) => {
    const end = line.indexOf("=");
    if (end < 1 || !/^(death\.|multiplayer\.player\.|entity\.|chat\.type\.|item\.|commands\.)/.test(line)) return [];
    return [[line.slice(0, end), line.slice(end + 1).split("\t#")[0].trimEnd()]];
  }));
  const resolveGeometry = geometryIndex(models);
  const controllers = Object.assign({}, ...controllerDocs.map((doc) => doc.render_controllers ?? {}));
  const textures = new Set();
  const geometries = {};
  const actors = {};
  const paintings = {};
  const versions = new Map();
  const usedControllers = {};
  // Bedrock uses a native renderer for boats; the client JSON only names the
  // native geometry. Supply a cuboid hull using its texture atlas.
  const hull = [
    { origin: [-9, 0, -14], size: [18, 3, 28], uv: [0, 0] },
    { origin: [-9, 3, -14], size: [2, 6, 28], uv: [0, 35] },
    { origin: [7, 3, -14], size: [2, 6, 28], uv: [0, 35] },
    { origin: [-7, 3, -14], size: [14, 6, 2], uv: [0, 19] },
    { origin: [-7, 3, 12], size: [14, 6, 2], uv: [0, 27] },
  ];
  geometries["geometry.boat"] = { bones: [{ name: "body", cubes: hull }] };
  geometries["geometry.chest_boat"] = {
    bones: [{ name: "body", cubes: [...hull, { origin: [-5, 3, -9], size: [10, 8, 9], uv: [48, 32] }] }],
  };
  for (const doc of clients) {
    const entity = doc["minecraft:client_entity"]?.description;
    if (!entity?.identifier) continue;
    const { identifier, min_engine_version: version = "0", geometry = {}, textures: aliases = {} } = entity;
    if (versions.has(identifier) && version.localeCompare(versions.get(identifier), "en", { numeric: true }) < 0) continue;
    const available = {};
    for (const [alias, id] of Object.entries(geometry)) {
      const model = geometries[id] ?? resolveGeometry(id);
      if (!model) continue;
      geometries[id] = model;
      available[alias.toLowerCase()] = id;
    }
    if (!Object.values(available).some((id) => geometries[id].bones.some((bone) => bone.cubes?.length))) continue;
    const maps = {};
    for (const [alias, relative] of Object.entries(aliases)) {
      if (!/^textures\/[a-z0-9_./-]+$/i.test(relative) || relative.split("/").includes("..")) continue;
      const png = `${relative}.png`;
      const tga = `${relative}.tga`;
      const file = (await stat(join(pack, png)).catch(() => null))?.isFile() ? png
        : (await stat(join(pack, tga)).catch(() => null))?.isFile() ? tga : null;
      if (!file) continue;
      textures.add(file);
      maps[alias.toLowerCase()] = file;
    }
    if (!Object.keys(maps).length) continue;
    const layers = (entity.render_controllers ?? []).filter((entry) => {
      const key = typeof entry === "string" ? entry : Object.keys(entry)[0];
      if (!controllers[key]) return false;
      const { geometry, textures, arrays, part_visibility } = controllers[key];
      usedControllers[key] = { geometry, textures, arrays, part_visibility };
      return true;
    });
    const hitbox = hitboxes[identifier];
    actors[identifier] = {
      geometry: available, textures: maps, layers,
      hitWidth: hitbox?.width, hitHeight: hitbox?.height,
      scale: Number(entity.scripts?.scale) || 1,
    };
    versions.set(identifier, version);
  }
  for (const file of (await readdir(join(pack, "textures/painting"))).filter((name) => name.endsWith(".png"))) {
    const relative = `textures/painting/${file}`;
    const bytes = await readFile(join(pack, relative));
    if (bytes.length < 24) continue;
    paintings[file.slice(0, -4)] = { texture: relative, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
    textures.add(relative);
  }
  const manifest = { version: 2, sources: { resource, behavior }, actors, geometries, controllers: usedControllers, paintings };
  const outputs = process.env.MCBE_ACTOR_OUTPUT_DIR
    ? [pathToFileURL(`${process.env.MCBE_ACTOR_OUTPUT_DIR}/`)]
    : ["mcbe-rs-webui", "mcbe-rs-desktop"].map((app) => new URL(`../apps/${app}/public/vanilla-packs/`, import.meta.url));
  for (const output of outputs) {
    const folders = new Set([...textures].map((file) => dirname(file)));
    await mkdir(output, { recursive: true });
    await Promise.all([...folders].map((dir) => mkdir(new URL(`${dir}/`, output), { recursive: true })));
    await Promise.all([...textures].map((file) => copyFile(join(pack, file), new URL(file, output))));
    const temp = new URL("actors.json.tmp", output);
    await writeFile(temp, JSON.stringify(manifest));
    await rename(temp, new URL("actors.json", output));
    await writeFile(new URL("ja_JP.json", output), JSON.stringify(translations));
  }
  console.log(`Prepared ${Object.keys(actors).length} Bedrock 1.26.60 entity definitions and ${textures.size} unique textures.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await withPinnedPack(prepare);
