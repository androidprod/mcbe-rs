import * as THREE from "three";
import type { RemoteActorPayload } from "@mcbe-rs/api-types";
import { buildActorModel, type ActorGeometry } from "./vanillaActors";
import { applyBoxUV } from "./skin";

type SkinPayload = Pick<
  RemoteActorPayload,
  | "skin_width"
  | "skin_height"
  | "skin_rgba_base64"
  | "slim_arms"
  | "skin_revision"
  | "cape_rgba_base64"
  | "cape_width"
  | "cape_height"
  | "skin_geometry_json"
  | "skin_resource_patch_json"
>;

function asVec3(v: unknown): [number, number, number] | undefined {
  if (!Array.isArray(v) || v.length !== 3) return undefined;
  const a = Number(v[0]);
  const b = Number(v[1]);
  const c = Number(v[2]);
  return Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c) ? [a, b, c] : undefined;
}

function asVec2(v: unknown): [number, number] | undefined {
  if (!Array.isArray(v) || v.length !== 2) return undefined;
  const a = Number(v[0]);
  const b = Number(v[1]);
  return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : undefined;
}

/**
 * Parse a Bedrock 4D custom skin geometry JSON (supports both 1.12+ `minecraft:geometry`
 * and 1.8.0 `geometry.*` formats) into an `ActorGeometry` compatible with `buildActorModel`.
 */
export function parseCustomSkinGeometry(
  geometryJson: string | null | undefined,
  resourcePatchJson: string | null | undefined,
  fallbackWidth: number,
  fallbackHeight: number,
): ActorGeometry | undefined {
  if (!geometryJson?.trim()) return undefined;
  let root: unknown;
  try {
    root = JSON.parse(geometryJson);
  } catch {
    return undefined;
  }
  if (!root || typeof root !== "object") return undefined;
  const obj = root as Record<string, unknown>;

  let preferredName: string | undefined;
  if (resourcePatchJson?.trim()) {
    try {
      const patch = JSON.parse(resourcePatchJson) as { geometry?: { default?: unknown } };
      if (typeof patch?.geometry?.default === "string") {
        preferredName = patch.geometry.default;
      }
    } catch {
      // ignore malformed resource patch
    }
  }
  // Standard Bedrock humanoid geometries (including 128x128 / 256x256 HD skins)
  // are rendered cleanly by our built-in `humanoid(slim, legacy)` model, which
  // normalizes UVs across any 64x64 / 128x128 / 256x256 texture.
  if (
    preferredName === "geometry.humanoid.custom" ||
    preferredName === "geometry.humanoid.customSlim"
  ) {
    return undefined;
  }

  let rawBones: unknown[] | undefined;
  let texW = fallbackWidth;
  let texH = fallbackHeight;

  if (Array.isArray(obj["minecraft:geometry"])) {
    const list = obj["minecraft:geometry"].filter((g): g is Record<string, unknown> => !!g && typeof g === "object");
    const chosen =
      (preferredName
        ? list.find((g) => (g.description as Record<string, unknown> | undefined)?.identifier === preferredName)
        : undefined) ?? list[0];
    if (!chosen || !Array.isArray(chosen.bones)) return undefined;
    const desc = chosen.description as Record<string, unknown> | undefined;
    if (typeof desc?.texture_width === "number" && desc.texture_width > 0) texW = desc.texture_width;
    if (typeof desc?.texture_height === "number" && desc.texture_height > 0) texH = desc.texture_height;
    rawBones = chosen.bones;
  } else {
    const candidates = Object.entries(obj).filter(
      ([k, v]) => k.startsWith("geometry.") && !!v && typeof v === "object" && Array.isArray((v as Record<string, unknown>).bones),
    );
    const chosenEntry =
      (preferredName ? candidates.find(([k]) => k === preferredName) : undefined) ?? candidates[0];
    if (!chosenEntry) return undefined;
    const chosen = chosenEntry[1] as Record<string, unknown>;
    if (typeof chosen.texturewidth === "number" && chosen.texturewidth > 0) texW = chosen.texturewidth;
    if (typeof chosen.textureheight === "number" && chosen.textureheight > 0) texH = chosen.textureheight;
    rawBones = chosen.bones as unknown[];
  }

  if (!rawBones || rawBones.length === 0 || rawBones.length > 128) return undefined;

  let totalCubes = 0;
  const bones: ActorGeometry["bones"] = [];
  for (const rawBone of rawBones) {
    if (!rawBone || typeof rawBone !== "object") continue;
    const b = rawBone as Record<string, unknown>;
    if (typeof b.name !== "string" || !b.name) continue;
    const cubes: NonNullable<ActorGeometry["bones"][number]["cubes"]> = [];
    if (Array.isArray(b.cubes)) {
      for (const rawCube of b.cubes) {
        if (++totalCubes > 512) return undefined;
        if (!rawCube || typeof rawCube !== "object") continue;
        const c = rawCube as Record<string, unknown>;
        const origin = asVec3(c.origin);
        const size = asVec3(c.size);
        if (!origin || !size) continue;
        let uv: NonNullable<ActorGeometry["bones"][number]["cubes"]>[number]["uv"];
        const uv2 = asVec2(c.uv);
        if (uv2) {
          uv = uv2;
        } else if (c.uv && typeof c.uv === "object" && !Array.isArray(c.uv)) {
          const faceMap: Record<string, { uv: [number, number]; uv_size?: [number, number] }> = {};
          for (const [face, faceVal] of Object.entries(c.uv as Record<string, unknown>)) {
            if (!faceVal || typeof faceVal !== "object") continue;
            const fv = faceVal as Record<string, unknown>;
            const fuv = asVec2(fv.uv);
            if (!fuv) continue;
            const fsize = asVec2(fv.uv_size);
            faceMap[face] = fsize ? { uv: fuv, uv_size: fsize } : { uv: fuv };
          }
          if (Object.keys(faceMap).length > 0) uv = faceMap;
        }
        const cubePivot = asVec3(c.pivot);
        const cubeRot = asVec3(c.rotation);
        cubes.push({
          origin: [-(origin[0] + size[0]), origin[1], origin[2]],
          size,
          uv,
          inflate: typeof c.inflate === "number" && Number.isFinite(c.inflate) ? c.inflate : undefined,
          pivot: cubePivot ? [-cubePivot[0], cubePivot[1], cubePivot[2]] : undefined,
          rotation: cubeRot ? [cubeRot[0], -cubeRot[1], -cubeRot[2]] : undefined,
          mirror: typeof c.mirror === "boolean" ? c.mirror : undefined,
        });
      }
    }
    const bonePivot = asVec3(b.pivot);
    const boneRot = asVec3(b.rotation);
    const boneBindRot = asVec3(b.bind_pose_rotation);
    bones.push({
      name: b.name,
      parent: typeof b.parent === "string" && b.parent ? b.parent : undefined,
      pivot: bonePivot ? [-bonePivot[0], bonePivot[1], bonePivot[2]] : undefined,
      rotation: boneRot ? [boneRot[0], -boneRot[1], -boneRot[2]] : undefined,
      bind_pose_rotation: boneBindRot ? [boneBindRot[0], -boneBindRot[1], -boneBindRot[2]] : undefined,
      mirror: typeof b.mirror === "boolean" ? b.mirror : undefined,
      inflate: typeof b.inflate === "number" && Number.isFinite(b.inflate) ? b.inflate : undefined,
      neverRender: typeof b.neverRender === "boolean" ? b.neverRender : undefined,
      cubes,
    });
  }

  const hasCoreBody = bones.some(
    (b) =>
      (b.name === "head" || b.name === "body") &&
      Array.isArray(b.cubes) &&
      b.cubes.length > 0 &&
      !b.neverRender,
  );
  return bones.length > 0 && totalCubes > 0 && hasCoreBody
    ? { width: texW, height: texH, bones }
    : undefined;
}

function humanoid(slim: boolean, legacy: boolean): ActorGeometry {
  type Part = [string, [number, number, number], [number, number, number], [number, number, number], [number, number], [number, number]];
  const arm = slim ? 3 : 4;
  // `buildActorModel` applies `model.rotation.y = Math.PI` to face +Z in Three.js
  // right-handed space, negating local X. Place right limbs on +X and left limbs on -X
  // before rotation so right/left arms and legs match the player's actual right (-X) and left (+X).
  const parts: Part[] = [
    ["head", [0, 24, 0], [-4, 24, -4], [8, 8, 8], [0, 0], [32, 0]],
    ["body", [0, 12, 0], [-4, 12, -2], [8, 12, 4], [16, 16], [16, 32]],
    ["rightArm", [5, 22, 0], [4, 12, -2], [arm, 12, 4], [40, 16], [40, 32]],
    ["leftArm", [-5, 22, 0], [-4 - arm, 12, -2], [arm, 12, 4], legacy ? [40, 16] : [32, 48], [48, 48]],
    ["rightLeg", [2, 12, 0], [0, 0, -2], [4, 12, 4], [0, 16], [0, 32]],
    ["leftLeg", [-2, 12, 0], [-4, 0, -2], [4, 12, 4], legacy ? [0, 16] : [16, 48], [0, 48]],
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

export type ArmorSlotName = keyof typeof ARMOR_SLOTS;

export function armorTextureInfo(
  item: string,
  slot: ArmorSlotName,
): { texture: string; isLeather: boolean; isElytra: boolean } | undefined {
  const clean = item.replace(/^minecraft:/, "");
  if (clean === "elytra" && slot === "torso") {
    return { texture: "/mc-textures/models/armor/elytra.png", isLeather: false, isElytra: true };
  }
  const match = /^(leather|chainmail|copper|iron|golden|diamond|netherite|turtle)_(helmet|chestplate|leggings|boots)$/.exec(clean);
  if (!match) return undefined;
  const [, rawMat, piece] = match;
  if (piece !== { head: "helmet", torso: "chestplate", legs: "leggings", feet: "boots" }[slot]) return undefined;
  const material = ({ leather: "leather", chainmail: "chain", golden: "gold" } as Record<string, string>)[rawMat] ?? rawMat;
  const isLeggings = slot === "legs";
  return {
    texture: `/mc-textures/models/armor/${material}_${isLeggings ? 2 : 1}.png`,
    isLeather: rawMat === "leather",
    isElytra: false,
  };
}

export function actorArmor(item: string, slot: ArmorSlotName) {
  const info = armorTextureInfo(item, slot);
  if (!info) return;
  if (info.isElytra) {
    return {
      texture: info.texture,
      geometry: {
        width: 64,
        height: 32,
        bones: [
          {
            name: "body",
            pivot: [0, 24, 0] as [number, number, number],
            cubes: [
              { origin: [-9, 4, 2] as [number, number, number], size: [10, 20, 2] as [number, number, number], uv: [22, 0] as [number, number] },
              { origin: [-1, 4, 2] as [number, number, number], size: [10, 20, 2] as [number, number, number], uv: [22, 0] as [number, number], mirror: true },
            ],
          },
        ],
      },
    };
  }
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
    texture: info.texture,
    geometry: { width: 64, height: 32, bones },
  };
}

function buildSkin(
  texture: THREE.Texture,
  slim: boolean,
  legacy: boolean,
  customGeometry?: ActorGeometry,
  cape?: { texture: THREE.Texture; width: number; height: number },
) {
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  const geometry = customGeometry ?? humanoid(slim, legacy);
  const { model, material } = buildActorModel(geometry, texture);

  let capeMaterial: THREE.Material | undefined;
  let capeTexture: THREE.Texture | undefined;
  if (cape) {
    capeTexture = cape.texture;
    capeTexture.magFilter = THREE.NearestFilter;
    capeTexture.minFilter = THREE.NearestFilter;
    capeTexture.colorSpace = THREE.SRGBColorSpace;
    capeMaterial = new THREE.MeshLambertMaterial({
      map: capeTexture,
      alphaTest: 0.3,
      side: THREE.DoubleSide,
    });
    // Pack coordinates: -Z is front, +Z is back. applyBoxUV puts the front cape
    // pattern on +Z (outward back), so no Y flip is needed and negative X rotation
    // smoothly billows the cape backward (+Z) away from the player's back.
    const capeGeo = new THREE.BoxGeometry(10, 16, 1);
    applyBoxUV(capeGeo, [10, 16, 1], [0, 0], cape.width, cape.height, false);
    const capeMesh = new THREE.Mesh(capeGeo, capeMaterial);
    capeMesh.position.set(0, -8, 0.5);
    const capeBone = new THREE.Group();
    capeBone.name = "cape";
    capeBone.add(capeMesh);
    const bodyBone = model.getObjectByName("body");
    if (bodyBone) {
      // Anchor the cape at exact shoulder height (model Y = 24) regardless of whether
      // the skin's `body` bone pivot is at the waist (12), shoulders (24), or origin (0).
      let bodyX = 0;
      let bodyY = 0;
      let bodyZ = 0;
      let cur: THREE.Object3D | null = bodyBone;
      while (cur && cur !== model) {
        bodyX += cur.position.x;
        bodyY += cur.position.y;
        bodyZ += cur.position.z;
        cur = cur.parent;
      }
      capeBone.position.set(-bodyX, 24 - bodyY, 2.1 - bodyZ);
      bodyBone.add(capeBone);
    } else {
      capeBone.position.set(0, 24, 2.1);
      model.add(capeBone);
    }
  }

  return {
    model,
    dispose() {
      model.traverse((object) => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
      material.dispose();
      texture.dispose();
      capeMaterial?.dispose();
      capeTexture?.dispose();
    },
  };
}

function fromServer(skin: SkinPayload) {
  const { skin_width: width, skin_height: height, skin_rgba_base64: rgba } = skin;
  if (
    (width !== 64 && width !== 128 && width !== 256) ||
    (height !== width && height !== width / 2) ||
    !rgba
  ) {
    return;
  }
  const raw = atob(rgba);
  if (raw.length !== width * height * 4) return;
  const data = Uint8Array.from(raw, (value) => value.charCodeAt(0));
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.flipY = true;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  const customGeometry = parseCustomSkinGeometry(
    skin.skin_geometry_json,
    skin.skin_resource_patch_json,
    width,
    height,
  );

  let cape: { texture: THREE.Texture; width: number; height: number } | undefined;
  if (skin.cape_rgba_base64 && skin.cape_width && skin.cape_height) {
    const cw = skin.cape_width;
    const ch = skin.cape_height;
    const capeRaw = atob(skin.cape_rgba_base64);
    if (capeRaw.length === cw * ch * 4) {
      const capeData = Uint8Array.from(capeRaw, (value) => value.charCodeAt(0));
      const capeTex = new THREE.DataTexture(capeData, cw, ch);
      capeTex.flipY = true;
      capeTex.needsUpdate = true;
      cape = { texture: capeTex, width: cw, height: ch };
    }
  }

  return buildSkin(texture, !!skin.slim_arms, height === width / 2, customGeometry, cape);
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
