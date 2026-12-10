#!/usr/bin/env node
/**
 * Downloads authentic vanilla Minecraft sound effects (.ogg) from Mojang's
 * official asset index into apps/mcbe-rs-webui/public/mc-sounds and
 * apps/mcbe-rs-desktop/public/mc-sounds, and writes a manifest mapping
 * Bedrock/Java sound event names to their .ogg variants.
 *
 * Uses a local cache under .local/vanilla-sounds so repeat builds are instant
 * and work offline once fetched.
 */

import { cp, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const cacheDir = process.env.MCBE_SOUNDS_DIR
  ? path.resolve(process.env.MCBE_SOUNDS_DIR)
  : path.join(root, ".local/vanilla-sounds");
const webuiDest = path.join(root, "apps/mcbe-rs-webui/public/mc-sounds");
const desktopDest = path.join(root, "apps/mcbe-rs-desktop/public/mc-sounds");

const MANIFEST_URL = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
const RESOURCES_BASE = "https://resources.download.minecraft.net";

// Curated prefixes of authentic Minecraft sound effects (excludes multi-MB music tracks
// to keep the embedded WebUI binary lean while covering UI, steps, dig/place, combat,
// items, water, doors/chests, explosions, portals, and common mobs).
const SOUND_PREFIXES = [
  "minecraft/sounds/random/click.ogg",
  "minecraft/sounds/random/levelup.ogg",
  "minecraft/sounds/random/orb.ogg",
  "minecraft/sounds/random/pop.ogg",
  "minecraft/sounds/random/glass",
  "minecraft/sounds/random/bow.ogg",
  "minecraft/sounds/random/bowhit",
  "minecraft/sounds/random/eat",
  "minecraft/sounds/random/burp.ogg",
  "minecraft/sounds/random/drink.ogg",
  "minecraft/sounds/random/explode",
  "minecraft/sounds/random/splash.ogg",
  "minecraft/sounds/random/door_",
  "minecraft/sounds/random/chest",
  "minecraft/sounds/random/wood_click.ogg",
  "minecraft/sounds/random/break.ogg",
  "minecraft/sounds/random/anvil_",
  "minecraft/sounds/random/fizz.ogg",
  "minecraft/sounds/random/fuse.ogg",
  "minecraft/sounds/random/totem.ogg",
  "minecraft/sounds/damage/hit",
  "minecraft/sounds/damage/fallbig.ogg",
  "minecraft/sounds/damage/fallsmall.ogg",
  "minecraft/sounds/step/",
  "minecraft/sounds/dig/",
  "minecraft/sounds/liquid/splash",
  "minecraft/sounds/liquid/swim",
  "minecraft/sounds/liquid/water.ogg",
  "minecraft/sounds/liquid/lava",
  "minecraft/sounds/portal/portal.ogg",
  "minecraft/sounds/portal/travel.ogg",
  "minecraft/sounds/portal/trigger.ogg",
  "minecraft/sounds/fire/ignite.ogg",
  "minecraft/sounds/block/cherry_wood/",
  "minecraft/sounds/block/cherry_leaves/",
  "minecraft/sounds/block/pink_petals/",
  "minecraft/sounds/block/end_portal/",
  "minecraft/sounds/mob/enderdragon/growl",
  "minecraft/sounds/mob/enderdragon/hit",
  "minecraft/sounds/mob/enderdragon/wings",
  "minecraft/sounds/mob/enderdragon/end.ogg",
  "minecraft/sounds/mob/endermen/portal",
  "minecraft/sounds/mob/zombie/say",
  "minecraft/sounds/mob/zombie/hurt",
  "minecraft/sounds/mob/zombie/death",
  "minecraft/sounds/mob/skeleton/say",
  "minecraft/sounds/mob/skeleton/hurt",
  "minecraft/sounds/mob/skeleton/death",
  "minecraft/sounds/mob/creeper/say",
  "minecraft/sounds/mob/creeper/death",
  "minecraft/sounds/mob/cow/say",
  "minecraft/sounds/mob/cow/hurt",
  "minecraft/sounds/mob/sheep/say",
  "minecraft/sounds/mob/pig/say",
  "minecraft/sounds/mob/chicken/say",
];

function wantsSound(assetPath) {
  if (!assetPath.endsWith(".ogg")) return false;
  return SOUND_PREFIXES.some((prefix) => assetPath.startsWith(prefix));
}

async function fileExists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function downloadWithConcurrency(items, concurrency, worker) {
  let idx = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (idx < items.length) {
      const current = items[idx++];
      await worker(current);
    }
  });
  await Promise.all(workers);
}

async function fetchVanillaSoundsToCache() {
  const versionManifest = await fetch(MANIFEST_URL, { signal: AbortSignal.timeout(30_000) }).then((r) => {
    if (!r.ok) throw new Error(`version_manifest_v2 HTTP ${r.status}`);
    return r.json();
  });
  const latestReleaseId = versionManifest.latest.release;
  const versionEntry = versionManifest.versions.find((v) => v.id === latestReleaseId);
  if (!versionEntry) throw new Error(`Release ${latestReleaseId} not found in Mojang manifest`);

  const versionMeta = await fetch(versionEntry.url, { signal: AbortSignal.timeout(30_000) }).then((r) => {
    if (!r.ok) throw new Error(`version metadata HTTP ${r.status}`);
    return r.json();
  });
  const assetIndex = await fetch(versionMeta.assetIndex.url, { signal: AbortSignal.timeout(30_000) }).then((r) => {
    if (!r.ok) throw new Error(`asset index HTTP ${r.status}`);
    return r.json();
  });

  const matched = Object.entries(assetIndex.objects)
    .filter(([key]) => wantsSound(key))
    .map(([key, info]) => ({
      rel: key.slice("minecraft/sounds/".length),
      hash: info.hash,
    }));

  console.log(`Found ${matched.length} vanilla Minecraft .ogg sounds (release ${latestReleaseId}).`);
  let downloaded = 0;
  let cached = 0;

  await downloadWithConcurrency(matched, 12, async ({ rel, hash }) => {
    const dest = path.join(cacheDir, rel);
    if (await fileExists(dest)) {
      cached++;
      return;
    }
    await mkdir(path.dirname(dest), { recursive: true });
    const url = `${RESOURCES_BASE}/${hash.slice(0, 2)}/${hash}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`Failed downloading ${rel} (${url}): HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(dest, buf);
    downloaded++;
  });

  // Build manifest mapping normalized sound keys (e.g. "step.grass", "dig.stone", "random.click")
  // to arrays of relative URLs under /mc-sounds/.
  const groups = {};
  for (const { rel } of matched) {
    const noExt = rel.replace(/\.ogg$/i, "");
    const baseKey = noExt.replace(/\d+$/, "").replace(/\//g, ".");
    const exactKey = noExt.replace(/\//g, ".");
    const webUrl = `/mc-sounds/${rel}`;
    (groups[baseKey] ??= []).push(webUrl);
    if (exactKey !== baseKey) {
      (groups[exactKey] ??= []).push(webUrl);
    }
  }
  for (const key of Object.keys(groups)) {
    groups[key].sort();
  }
  await mkdir(cacheDir, { recursive: true });
  await writeFile(
    path.join(cacheDir, "manifest.json"),
    JSON.stringify({ release: latestReleaseId, sounds: groups }, null, 2),
  );
  console.log(`Vanilla sounds ready in cache: ${downloaded} downloaded, ${cached} already cached.`);
}

async function syncCacheToPublic() {
  const manifestPath = path.join(cacheDir, "manifest.json");
  if (!(await fileExists(manifestPath))) {
    await fetchVanillaSoundsToCache();
  } else {
    const parsed = JSON.parse(await readFile(manifestPath, "utf8"));
    console.log(`Using cached vanilla sounds (${Object.keys(parsed.sounds ?? {}).length} sound groups, release ${parsed.release ?? "local"}).`);
  }

  for (const dest of [webuiDest, desktopDest]) {
    await mkdir(dest, { recursive: true });
    await cp(cacheDir, dest, { recursive: true, force: true });
  }
  console.log("Synced authentic vanilla .ogg sounds to webui & desktop public/mc-sounds.");
}

const forceFetch = process.argv.includes("--fetch");
if (forceFetch) {
  await fetchVanillaSoundsToCache();
}
await syncCacheToPublic();
