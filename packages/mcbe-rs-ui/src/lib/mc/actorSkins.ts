import * as THREE from "three";
import type { RemoteActorPayload } from "@mcbe-rs/api-types";
import { buildActorModel, type ActorGeometry } from "./vanillaActors";

type SkinPayload = Pick<RemoteActorPayload, "skin_width" | "skin_height" | "skin_rgba_base64" | "slim_arms" | "skin_revision">;

function humanoid(slim: boolean, legacy: boolean): ActorGeometry {
  type Part = [string, [number, number, number], [number, number, number], [number, number, number], [number, number], [number, number]];
  const arm = slim ? 3 : 4;
  const parts: Part[] = [
    ["head", [0, 24, 0], [-4, 24, -4], [8, 8, 8], [0, 0], [32, 0]],
    ["body", [0, 12, 0], [-4, 12, -2], [8, 12, 4], [16, 16], [16, 32]],
    ["rightArm", [-5, 22, 0], [-4 - arm, 12, -2], [arm, 12, 4], [40, 16], [40, 32]],
    ["leftArm", [5, 22, 0], [4, 12, -2], [arm, 12, 4], legacy ? [40, 16] : [32, 48], [48, 48]],
    ["rightLeg", [-2, 12, 0], [-4, 0, -2], [4, 12, 4], [0, 16], [0, 32]],
    ["leftLeg", [2, 12, 0], [0, 0, -2], [4, 12, 4], legacy ? [0, 16] : [16, 48], [0, 48]],
  ];
  return {
    width: 64,
    height: legacy ? 32 : 64,
    bones: parts.map(([name, pivot, origin, size, uv, overlay]) => ({
      name, pivot,
      cubes: [
        { origin, size, uv, mirror: legacy && name.startsWith("left") },
        ...(!legacy || name === "head" ? [{ origin, size, uv: overlay, inflate: name === "head" ? 0.5 : 0.25 }] : []),
      ],
    })),
  };
}

const ARMOR_SLOTS = {
  head: ["head"],
  torso: ["body", "leftArm", "rightArm"],
  legs: ["body", "leftLeg", "rightLeg"],
  feet: ["leftLeg", "rightLeg"],
} as const;

export function actorArmor(item: string, slot: keyof typeof ARMOR_SLOTS) {
  const match = /^minecraft:(leather|chainmail|iron|golden|diamond|netherite|turtle)_(helmet|chestplate|leggings|boots)$/.exec(item);
  if (!match) return;
  const material = ({ leather: "leather", chainmail: "chain", golden: "gold" } as Record<string, string>)[match[1]] ?? match[1];
  const isLeggings = slot === "legs";
  const bones = humanoid(false, true).bones
    .filter((bone) => (ARMOR_SLOTS[slot] as readonly string[]).includes(bone.name))
    .map((bone) => ({
      ...bone,
      cubes: (bone.cubes ?? []).slice(0, 1).map((cube) => ({
        ...cube,
        inflate: isLeggings ? 0.25 : 0.6,
      })),
    }));
  return {
    texture: `/mc-textures/models/armor/${material}_${isLeggings ? 2 : 1}.png`,
    geometry: { width: 64, height: 32, bones },
  };
}

function buildSkin(texture: THREE.Texture, slim: boolean, legacy: boolean) {
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  const { model, material } = buildActorModel(humanoid(slim, legacy), texture);
  return {
    model,
    dispose() {
      model.traverse((object) => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
      material.dispose();
      texture.dispose();
    },
  };
}

function fromServer(skin: SkinPayload) {
  const { skin_width: width, skin_height: height, skin_rgba_base64: rgba } = skin;
  if ((width !== 64 && width !== 128) || (height !== width && height !== width / 2) || !rgba) return;
  const raw = atob(rgba);
  if (raw.length !== width * height * 4) return;
  const data = Uint8Array.from(raw, (value) => value.charCodeAt(0));
  const texture = new THREE.DataTexture(data, width, height);
  texture.flipY = true;
  texture.needsUpdate = true;
  return buildSkin(texture, !!skin.slim_arms, height === width / 2);
}

export class ActorSkins {
  private fallback?: ReturnType<typeof buildSkin>;
  private readonly skins = new Map<string, ReturnType<typeof buildSkin>>();
  private readonly active = new Map<string, { revision: number; requestedAt: number }>();
  private closed = false;
  revision = 0;

  constructor(private readonly fetchSkin?: (id: string) => Promise<SkinPayload>) {
    new THREE.TextureLoader().load("/mc-textures/entity/steve.png", (texture) => {
      if (this.closed) { texture.dispose(); return; }
      this.fallback = buildSkin(texture, false, texture.image?.height === texture.image?.width / 2);
      this.revision++;
    });
  }

  get(actor: RemoteActorPayload) {
    const { uuid, skin_revision: revision, runtime_id: id } = actor;
    if (!uuid || revision == null) return this.fallback?.model;
    const key = `${uuid}:${revision}`;
    const request = this.active.get(uuid);
    const now = performance.now();
    if (this.fetchSkin && !this.skins.has(key) && (request?.revision !== revision || now - request.requestedAt > 5000)) {
      const attempt = { revision, requestedAt: now };
      this.active.set(uuid, attempt);
      void this.fetchSkin(id).then((skin) => {
        if (this.closed || this.active.get(uuid) !== attempt || skin.skin_revision !== revision) return;
        const model = fromServer(skin);
        if (!model) return;
        this.skins.get(key)?.dispose();
        this.skins.set(key, model);
        this.revision++;
      }).catch(() => { /* The default Steve skin remains available. */ });
    }
    return this.skins.get(key)?.model ?? this.fallback?.model;
  }

  retain(actors: RemoteActorPayload[]) {
    const visible = new Map(actors.filter((actor) => actor.uuid && actor.skin_revision != null)
      .map((actor) => [actor.uuid!, actor.skin_revision!]));
    for (const [uuid, request] of this.active) {
      if (visible.get(uuid) !== request.revision) this.active.delete(uuid);
    }
    const keys = new Set(Array.from(visible, ([uuid, revision]) => `${uuid}:${revision}`));
    for (const [key, skin] of this.skins) {
      if (!keys.has(key)) {
        skin.dispose();
        this.skins.delete(key);
      }
    }
  }

  dispose() {
    this.closed = true;
    this.fallback?.dispose();
    for (const skin of this.skins.values()) skin.dispose();
    this.skins.clear();
    this.active.clear();
  }
}
