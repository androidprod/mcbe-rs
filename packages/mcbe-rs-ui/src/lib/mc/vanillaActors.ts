import * as THREE from "three";
import { TGALoader } from "three/addons/loaders/TGALoader.js";
import type { RemoteActorPayload } from "@mcbe-rs/api-types";
import { actorKind, actorLayers, isActorPartVisible, type ActorLayer, type Appearance, type Controller } from "./actorAppearance";
import { applyBoxUV } from "./skin";

type Vec = [number, number, number];
type Cube = {
  origin: Vec;
  size: Vec;
  uv?: [number, number] | Record<string, { uv: [number, number]; uv_size?: [number, number] }>;
  inflate?: number;
  pivot?: Vec;
  rotation?: Vec;
  mirror?: boolean;
};
type Bone = {
  name: string;
  pivot?: Vec;
  parent?: string;
  rotation?: Vec;
  bind_pose_rotation?: Vec;
  mirror?: boolean;
  inflate?: number;
  neverRender?: boolean;
  cubes?: Cube[];
};
export type ActorGeometry = {
  width?: number;
  height?: number;
  bones: Bone[];
};
type LegacyActor = ActorGeometry & { hitWidth: number; hitHeight: number; texture?: string };
type Painting = { texture: string; width: number; height: number };
type Manifest =
  | { version: 1; actors: Record<string, LegacyActor> }
  | { version: 2; actors: Record<string, Appearance>; geometries: Record<string, ActorGeometry>; controllers: Record<string, Controller>; paintings?: Record<string, Painting> };

const ROOT = "/vanilla-packs/";
const ZERO: Vec = [0, 0, 0];
const FACES = ["west", "east", "up", "down", "north", "south"] as const;
const CLASSIC_PAINTINGS: Record<string, [number, number, number, number]> = {
  kebab: [0, 0, 16, 16], aztec: [16, 0, 16, 16], alban: [32, 0, 16, 16],
  aztec2: [48, 0, 16, 16], bomb: [64, 0, 16, 16], plant: [80, 0, 16, 16], wasteland: [96, 0, 16, 16],
  pool: [0, 32, 32, 16], courbet: [32, 32, 32, 16], sea: [64, 32, 32, 16],
  sunset: [96, 32, 32, 16], creebet: [128, 32, 32, 16],
  wanderer: [0, 64, 16, 32], graham: [16, 64, 16, 32],
  match: [0, 128, 32, 32], bust: [32, 128, 32, 32], stage: [64, 128, 32, 32],
  void: [96, 128, 32, 32], skullandroses: [128, 128, 32, 32], wither: [160, 128, 32, 32],
  fighters: [0, 96, 64, 32], pointer: [0, 192, 64, 64], pigscene: [64, 192, 64, 64],
  burningskull: [128, 192, 64, 64], skeleton: [192, 64, 64, 48], donkeykong: [192, 112, 64, 48],
};

function applyCubeUV(geometry: THREE.BoxGeometry, cube: Cube, width: number, height: number, mirror: boolean) {
  const mapping = cube.uv ?? [0, 0];
  if (Array.isArray(mapping)) {
    applyBoxUV(geometry, cube.size, mapping, width, height, mirror);
    return;
  }
  const [w, h, d] = cube.size;
  const sizes = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const uv = geometry.getAttribute("uv");
  // Draw only the faces the pack supplies. A missing face has no texture.
  const indices: number[] = [];
  for (const [index, face] of FACES.entries()) {
    const source = mirror && index < 2 ? 1 - index : index;
    const rect = mapping[FACES[source]];
    if (!rect) continue;
    const [x, y] = rect.uv;
    const [faceWidth, faceHeight] = rect.uv_size ?? sizes[source];
    const first = index * 4;
    indices.push(first, first + 2, first + 1, first + 2, first + 3, first + 1);
    for (let vertex = 0; vertex < 4; vertex++) {
      const right = (vertex % 2 === 1) !== mirror;
      const bottom = (vertex >= 2) !== (face === "down");
      uv.setXY(first + vertex, (x + (right ? faceWidth : 0)) / width, 1 - (y + (bottom ? faceHeight : 0)) / height);
    }
  }
  geometry.clearGroups();
  geometry.setIndex(indices);
}

function rotate(object: THREE.Object3D, rotation?: Vec) {
  if (!rotation) return;
  const rad = Math.PI / 180;
  object.rotation.set(-rotation[0] * rad, -rotation[1] * rad, rotation[2] * rad, "ZYX");
}

export function buildActorModel(def: ActorGeometry, texture: THREE.Texture, visibility: ActorLayer["visibility"] = [], layer = 0) {
  const material = new THREE.MeshLambertMaterial({
    map: texture, alphaTest: 0.3, side: THREE.DoubleSide,
    polygonOffset: layer > 0, polygonOffsetFactor: -layer, polygonOffsetUnits: -layer,
  });
  const model = new THREE.Group();
  const image = texture.image as { width?: number; height?: number } | null;
  const width = def.width ?? image?.width ?? 64;
  const height = def.height ?? image?.height ?? 64;
  // Pack coordinates face -Z. The parent actor faces +Z at Bedrock yaw zero.
  model.rotation.y = Math.PI;
  model.scale.setScalar(1 / 16);
  const pivots = new Map(def.bones.map((bone) => [bone.name, bone.pivot ?? ZERO]));
  const bones = new Map(def.bones.map((bone) => [bone.name, new THREE.Group()]));
  for (const bone of def.bones) {
    const group = bones.get(bone.name)!;
    const pivot = pivots.get(bone.name)!;
    const parentPivot = bone.parent ? pivots.get(bone.parent) ?? ZERO : ZERO;
    group.position.set(pivot[0] - parentPivot[0], pivot[1] - parentPivot[1], pivot[2] - parentPivot[2]);
    rotate(group, bone.rotation);
    const name = bone.name.toLowerCase().replaceAll("_", "");
    group.name = bone.name;
    const limb = /^(?:(left|right)(leg|arm)|(?:leg|arm|foot)([0-7])|(front|back)(left|right)(?:leg|foot))$/.exec(name);
    if (limb) {
      group.userData.gait = limb[1] ? (limb[1] === "left") !== (limb[2] === "arm") ? 1 : -1
        : limb[3] ? [1, -1, -1, 1][Number(limb[3]) % 4]
          : (limb[4] === "front") === (limb[5] === "left") ? 1 : -1;
    }
    if (/^(head|head0)$/.test(name)) group.userData.head = true;
    if (/(wing|fin|tail)/.test(name)) group.userData.flap = /right|1$/.test(name) ? -1 : 1;
    (bone.parent ? bones.get(bone.parent) ?? model : model).add(group);
    if (bone.neverRender || !isActorPartVisible(bone.name, visibility)) continue;
    // Polar bear adult (`geometry.polarbear`) stores its two torso cubes vertically
    // (Y=14..40) and relies on animation-time +90° X rotation to lay the body horizontal.
    const polarBearUprightBody =
      name === "body" &&
      !bone.bind_pose_rotation &&
      !bone.rotation &&
      (bone.cubes?.length ?? 0) === 2 &&
      bone.cubes!.some((c) => c.origin[1] >= 26 && c.size[1] >= 10) &&
      (pivots.get("head")?.[2] ?? 0) <= -14;
    const bindPoseRot: Vec | undefined = bone.bind_pose_rotation ?? (polarBearUprightBody ? [90, 0, 0] : undefined);
    const cubeRoot = bindPoseRot ? new THREE.Group() : group;
    if (cubeRoot !== group) {
      rotate(cubeRoot, bindPoseRot);
      group.add(cubeRoot);
    }
    for (const cube of bone.cubes ?? []) {
      const [w, h, d] = cube.size;
      const center: Vec = [cube.origin[0] + w / 2, cube.origin[1] + h / 2, cube.origin[2] + d / 2];
      const inflate = cube.inflate ?? bone.inflate ?? 0;
      const padding = inflate * 2;
      const geometry = new THREE.BoxGeometry(Math.max(0, w + padding), Math.max(0, h + padding), Math.max(0, d + padding));
      applyCubeUV(geometry, cube, width, height, cube.mirror ?? bone.mirror ?? false);
      geometry.rotateY(Math.PI); // Put the front rectangle on the pack's -Z face.
      const mesh = new THREE.Mesh(geometry, material);
      if (inflate > 0) mesh.userData.inflated = true;
      const joint = new THREE.Group();
      const rotationCenter = cube.pivot ?? center;
      joint.position.set(rotationCenter[0] - pivot[0], rotationCenter[1] - pivot[1], rotationCenter[2] - pivot[2]);
      rotate(joint, cube.rotation);
      mesh.position.set(center[0] - rotationCenter[0], center[1] - rotationCenter[1], center[2] - rotationCenter[2]);
      joint.add(mesh);
      cubeRoot.add(joint);
    }
  }
  return { model, material };
}

/** Optional local assets. An unavailable pack leaves proxy models usable. */
export class VanillaActors {
  private readonly abort = new AbortController();
  private readonly textures = new Map<string, { image: THREE.Texture | null; ready: boolean }>();
  private readonly models = new Map<string, ReturnType<typeof buildActorModel>>();
  private readonly layerSets = new Map<string, THREE.Group>();
  private manifest: Manifest | null = null;
  revision = 0;

  constructor() {
    void fetch(`${ROOT}actors.json`, { signal: this.abort.signal }).then(async (response) => {
      if (!response.ok || !response.headers.get("content-type")?.includes("json")) return;
      const manifest = (await response.json()) as Manifest;
      if (this.abort.signal.aborted || ![1, 2].includes(manifest.version) || !manifest.actors) return;
      this.manifest = manifest;
      this.revision++;
    }).catch(() => { /* Vanilla assets are optional. */ });
  }

  private texture(path: string) {
    // Prefer pre-converted PNG in /mc-textures/ for TGA vanilla entity textures (e.g. dragon.tga)
    // to avoid slow or alpha-quirky client-side TGA decoding in WebGL.
    const resolvedPath =
      path.endsWith(".tga") && path.startsWith(`${ROOT}textures/`)
        ? `/mc-textures/${path.slice(`${ROOT}textures/`.length, -4)}.png`
        : path;
    let record = this.textures.get(resolvedPath);
    if (!record) {
      record = { ready: false, image: null };
      const entry = record;
      this.textures.set(resolvedPath, record);
      const loader = resolvedPath.endsWith(".tga") ? new TGALoader() : new THREE.TextureLoader();
      loader.load(resolvedPath, (loaded) => {
        if (this.abort.signal.aborted) {
          loaded.dispose();
          return;
        }
        loaded.magFilter = THREE.NearestFilter;
        loaded.minFilter = THREE.NearestFilter;
        loaded.colorSpace = THREE.SRGBColorSpace;
        entry.image = loaded;
        entry.ready = true;
        this.revision++;
      }, undefined, () => {
        if (this.abort.signal.aborted) return;
        entry.ready = true;
        this.revision++;
      });
    }
    return record;
  }

  get(actor: RemoteActorPayload) {
    const manifest = this.manifest;
    if (!manifest) return;
    const kind = actorKind(actor.kind);
    if (kind === "minecraft:painting" && manifest.version === 2 && actor.painting) {
      const motif = actor.painting.toLowerCase().replace(/^minecraft:/, "").replace(/[^a-z0-9]/g, "");
      const classic = CLASSIC_PAINTINGS[motif];
      const image = manifest.paintings?.[classic ? "kz" : motif];
      if (!image) return;
      const [x, y, w, h] = classic ?? [0, 0, image.width, image.height];
      const texture = this.texture(`${ROOT}${image.texture}`).image;
      const key = `painting:${motif}`;
      let visual = this.models.get(key);
      if (texture && !visual) {
        const geometry = new THREE.PlaneGeometry(w / 16, h / 16);
        const uv = geometry.getAttribute("uv");
        for (let vertex = 0; vertex < 4; vertex++) {
          uv.setXY(vertex, (x + (vertex % 2 ? w : 0)) / image.width, 1 - (y + (vertex >= 2 ? h : 0)) / image.height);
        }
        const material = new THREE.MeshLambertMaterial({ map: texture, side: THREE.DoubleSide });
        const plane = new THREE.Mesh(geometry, material);
        const model = new THREE.Group();
        model.add(plane);
        visual = { model, material };
        this.models.set(key, visual);
      }
      return { definition: { hitWidth: w / 16, hitHeight: h / 16 }, model: visual?.model ?? null };
    }
    if (!/^minecraft:[a-z0-9_]+$/.test(kind) || !Object.hasOwn(manifest.actors, kind)) return;
    const def = manifest.actors[kind];
    const layers: ActorLayer[] = manifest.version === 1
      ? [{ geometry: kind, texture: (def as LegacyActor).texture ?? `${ROOT}${kind.slice(10)}.png`, visibility: [] }]
      : actorLayers(def as Appearance, manifest.controllers, actor);
    const key = JSON.stringify(layers);
    let model = this.layerSets.get(key) ?? null;
    if (!model) {
      const assets = layers.map((layer) => this.texture(
        layer.texture.startsWith("/") ? layer.texture : `${ROOT}${layer.texture}`,
      ));
      if (assets.every((asset) => asset.ready)) {
        const group = new THREE.Group();
        for (const [index, layer] of layers.entries()) {
          const texture = assets[index].image;
          const geometry = manifest.version === 1 ? def as LegacyActor : manifest.geometries[layer.geometry];
          if (!geometry || !texture) continue;
          const partKey = JSON.stringify([index, layer]);
          let part = this.models.get(partKey);
          if (!part) {
            part = buildActorModel(geometry, texture, layer.visibility, index);
            this.models.set(partKey, part);
          }
          group.add(part.model.clone());
        }
        this.layerSets.set(key, group);
        if (group.children.length) model = group;
      }
    }
    return { definition: def, model: model?.children.length ? model : null };
  }

  dispose() {
    this.abort.abort();
    for (const { model, material } of this.models.values()) {
      model.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      material.dispose();
    }
    for (const texture of this.textures.values()) texture.image?.dispose();
    this.models.clear();
    this.textures.clear();
    this.layerSets.clear();
  }
}
