// Authentic Minecraft Bedrock / Java vanilla sound engine.
// Plays real .ogg sound files from /mc-sounds/ (prepared via `npm run prepare-sounds`)
// with Web Audio API decoding, variant randomization, pitch jitter, and distance attenuation.

import type { SoundType } from "./blocks";

interface SoundManifest {
  release?: string;
  sounds: Record<string, string[]>;
}

const SOUND_TYPE_TO_STEP: Record<string, string> = {
  grass: "step.grass",
  stone: "step.stone",
  wood: "step.wood",
  sand: "step.sand",
  glass: "step.stone",
  gravel: "step.gravel",
  snow: "step.snow",
  cloth: "step.cloth",
  wool: "step.cloth",
  metal: "step.stone",
  coral: "step.coral",
  wet_grass: "step.wet_grass",
  ladder: "step.ladder",
  scaffold: "step.scaffold",
  cherry_wood: "block.cherry_wood.step",
  cherry_leaves: "block.cherry_leaves.step",
};

const SOUND_TYPE_TO_DIG: Record<string, string> = {
  grass: "dig.grass",
  stone: "dig.stone",
  wood: "dig.wood",
  sand: "dig.sand",
  glass: "random.glass",
  gravel: "dig.gravel",
  snow: "dig.snow",
  cloth: "dig.cloth",
  wool: "dig.cloth",
  metal: "dig.stone",
  coral: "dig.coral",
  wet_grass: "dig.wet_grass",
  cherry_wood: "block.cherry_wood.break",
  cherry_leaves: "block.cherry_leaves.break",
};

const BEDROCK_EVENT_ALIASES: Record<string, string> = {
  "ui.click": "random.click",
  "random.pop2": "random.pop",
  "random.hurt": "damage.hit",
  "game.player.hurt": "damage.hit",
  "game.player.die": "damage.hit",
  "game.player.attack.strong": "damage.hit",
  "game.player.attack.nodamage": "damage.hit",
  "fall.big": "damage.fallbig",
  "fall.small": "damage.fallsmall",
  "cauldron.splash": "liquid.splash",
  "liquid.water": "liquid.water",
  "mob.player.hurt": "damage.hit",
  "mob.player.swim": "liquid.swim",
  "mob.player.splash": "liquid.splash",
  "random.chestopen": "random.chestopen",
  "random.chestclosed": "random.chestclosed",
  "open.wooden_door": "random.door_open",
  "close.wooden_door": "random.door_close",
  "open.iron_door": "random.door_open",
  "close.iron_door": "random.door_close",
  "open.trapdoor": "random.door_open",
  "close.trapdoor": "random.door_close",
  "fire.ignite": "fire.ignite",
  "block.end_portal.spawn": "block.end_portal.endportal",
  "block.end_portal_frame.fill": "block.end_portal.eyeplace",
};

// Preload these commonly used groups on first user interaction for zero-latency playback.
const PRELOAD_GROUPS = [
  "random.click",
  "damage.hit",
  "random.pop",
  "random.levelup",
  "random.glass",
  "step.grass",
  "step.stone",
  "step.wood",
  "dig.grass",
  "dig.stone",
  "dig.wood",
];

function jitter(base: number, spread = 0.08): number {
  return Math.max(0.25, Math.min(2.5, base + (Math.random() * 2 - 1) * spread));
}

class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7;
  private manifest: Record<string, string[]> | null = null;
  private manifestPromise: Promise<Record<string, string[]> | null> | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private loading = new Map<string, Promise<AudioBuffer | null>>();
  private preloaded = false;

  private initCtx(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    if (!this.preloaded && this.ctx) {
      this.preloaded = true;
      void this.preloadCommon();
    }
    return this.ctx;
  }

  private async loadManifest(): Promise<Record<string, string[]> | null> {
    if (this.manifest) return this.manifest;
    if (typeof window === "undefined" || typeof fetch !== "function") return null;
    if (!this.manifestPromise) {
      this.manifestPromise = fetch("/mc-sounds/manifest.json")
        .then(async (res) => {
          if (!res.ok) return null;
          const data = (await res.json()) as SoundManifest;
          this.manifest = data.sounds ?? {};
          return this.manifest;
        })
        .catch(() => null);
    }
    return this.manifestPromise;
  }

  private async preloadCommon(): Promise<void> {
    const manifest = await this.loadManifest();
    if (!manifest) return;
    for (const key of PRELOAD_GROUPS) {
      const urls = manifest[key];
      if (!urls || urls.length === 0) continue;
      // Warm up the first variant of each common group so the first action is immediate.
      void this.loadBuffer(urls[0]);
    }
  }

  private async loadBuffer(url: string): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(url);
    if (cached) return cached;
    const inflight = this.loading.get(url);
    if (inflight) return inflight;

    const ctx = this.initCtx();
    if (!ctx) return null;

    const task = fetch(url)
      .then(async (res) => {
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        this.buffers.set(url, decoded);
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        this.loading.delete(url);
      });

    this.loading.set(url, task);
    return task;
  }

  private playBuffer(buffer: AudioBuffer, gainScale: number, pitch: number): void {
    const ctx = this.initCtx();
    if (!ctx || !this.enabled) return;
    const finalGain = Math.max(0, Math.min(1.5, gainScale * this.volume));
    if (finalGain <= 0.001) return;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = Math.max(0.25, Math.min(2.5, pitch));

    const gain = ctx.createGain();
    gain.gain.value = finalGain;

    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(ctx.currentTime);
  }

  private playGroup(groupKey: string, gainScale = 1.0, pitch = 1.0): void {
    if (!this.enabled) return;
    if (!this.initCtx()) return;

    const urls = this.manifest?.[groupKey];
    if (urls && urls.length > 0) {
      const url = urls[Math.floor(Math.random() * urls.length)];
      const cached = this.buffers.get(url);
      if (cached) {
        this.playBuffer(cached, gainScale, pitch);
        return;
      }
      void this.loadBuffer(url).then((buf) => {
        if (buf) this.playBuffer(buf, gainScale, pitch);
      });
      return;
    }

    // Manifest still loading: resolve and play once ready.
    void this.loadManifest().then((manifest) => {
      const list = manifest?.[groupKey];
      if (!list || list.length === 0) return;
      const url = list[Math.floor(Math.random() * list.length)];
      void this.loadBuffer(url).then((buf) => {
        if (buf) this.playBuffer(buf, gainScale, pitch);
      });
    });
  }

  private resolveBedrockEventKey(rawName: string): string | null {
    const normalized = rawName.trim().toLowerCase().replace(/^minecraft:/, "");
    if (!normalized) return null;
    if (BEDROCK_EVENT_ALIASES[normalized]) {
      return BEDROCK_EVENT_ALIASES[normalized];
    }
    if (this.manifest?.[normalized]) {
      return normalized;
    }
    // Map Bedrock "place.<mat>" -> "dig.<mat>", "hit.<mat>" -> "step.<mat>", "break.<mat>" -> "dig.<mat>".
    if (normalized.startsWith("place.")) {
      const mat = normalized.slice("place.".length);
      const digKey = `dig.${mat}`;
      if (this.manifest?.[digKey]) return digKey;
    }
    if (normalized.startsWith("hit.")) {
      const mat = normalized.slice("hit.".length);
      const stepKey = `step.${mat}`;
      if (this.manifest?.[stepKey]) return stepKey;
    }
    if (normalized.startsWith("break.")) {
      const mat = normalized.slice("break.".length);
      const digKey = mat === "glass" ? "random.glass" : `dig.${mat}`;
      if (this.manifest?.[digKey]) return digKey;
    }
    // Fallback: strip trailing numeric suffix if present.
    const stripped = normalized.replace(/\d+$/, "");
    if (this.manifest?.[stripped]) return stripped;
    return null;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  getEnabled(): boolean {
    return this.enabled;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  getVolume(): number {
    return this.volume;
  }

  /** Authentic Bedrock UI button click (`random/click.ogg`) */
  playClick() {
    this.playGroup("random.click", 0.55, 1.0);
  }

  /** Hotbar slot switch tick using authentic UI click sample at higher pitch */
  playSlotSwitch() {
    this.playGroup("random.click", 0.22, 1.35);
  }

  /** Authentic footstep sound for the block material underfoot */
  playStep(blockType: SoundType = "grass") {
    const key = SOUND_TYPE_TO_STEP[blockType] ?? "step.stone";
    this.playGroup(key, 0.28, jitter(1.0, 0.1));
  }

  /** Authentic block placement sound (Bedrock plays dig sample at ~0.8 pitch) */
  playPlace(blockType: SoundType = "grass") {
    const key = blockType === "glass" ? "step.stone" : (SOUND_TYPE_TO_DIG[blockType] ?? "dig.stone");
    this.playGroup(key, 0.78, jitter(0.8, 0.06));
  }

  /** Authentic block breaking sound */
  playBreak(blockType: SoundType = "grass") {
    const key = SOUND_TYPE_TO_DIG[blockType] ?? "dig.stone";
    this.playGroup(key, 0.88, jitter(0.95, 0.08));
  }

  /** Authentic melee / entity hit sound (`damage/hit*.ogg`) */
  playHit() {
    this.playGroup("damage.hit", 0.72, jitter(1.0, 0.1));
  }

  /** Authentic level-up chime (`random/levelup.ogg`) */
  playLevelUp() {
    this.playGroup("random.levelup", 0.75, 1.0);
  }

  /** Authentic player hurt sound (`damage/hit*.ogg`) */
  playHurt() {
    this.playGroup("damage.hit", 0.85, jitter(0.92, 0.08));
  }

  /** Authentic item pickup pop (`random/pop.ogg`) */
  playPop() {
    this.playGroup("random.pop", 0.5, jitter(1.25, 0.2));
  }

  /** Authentic mining scrape hit (Bedrock plays step sample at ~0.55 pitch) */
  playMiningTick(blockType: SoundType = "stone") {
    const key = SOUND_TYPE_TO_STEP[blockType] ?? "step.stone";
    this.playGroup(key, 0.28, jitter(0.55, 0.07));
  }

  /** Play a server-sent Bedrock sound event (`sound_played`) with distance attenuation */
  playBedrockSound(name: string, volume = 1.0, pitch = 1.0, distance = 0) {
    if (!this.enabled) return;
    const maxDist = Math.max(16, volume * 16);
    if (distance > maxDist) return;
    const atten = Math.max(0, 1 - distance / maxDist);
    const gainScale = Math.min(1.2, Math.max(0.05, volume) * atten);
    if (gainScale <= 0.01) return;

    const run = () => {
      const key = this.resolveBedrockEventKey(name);
      if (!key) return;
      this.playGroup(key, gainScale, pitch > 0 ? pitch : 1.0);
    };

    if (this.manifest) {
      run();
    } else {
      void this.loadManifest().then(() => run());
    }
  }
}

export const sound = new SoundManager();
