import * as THREE from "three";
import { applyBoxUV } from "./skin";

type Vec = [number, number, number];
type Cube = {
  origin: Vec;
  size: Vec;
  uv: [number, number];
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
  mirror?: boolean;
  cubes?: Cube[];
};
type ActorDefinition = {
  width: number;
  height: number;
  hitWidth: number;
  hitHeight: number;
  bones: Bone[];
};
type Manifest = { version: number; actors: Record<string, ActorDefinition> };

const ROOT = "/vanilla-packs/";
const ZERO: Vec = [0, 0, 0];
const GAIT: Record<string, number> = {
  leg0: 1, leg1: -1, leg2: -1, leg3: 1, leftLeg: 1, rightLeg: -1,
};

function rotate(object: THREE.Object3D, rotation?: Vec) {
  if (!rotation) return;
  const rad = Math.PI / 180;
  object.rotation.set(-rotation[0] * rad, -rotation[1] * rad, rotation[2] * rad, "ZYX");
}

function buildModel(def: ActorDefinition, texture: THREE.Texture) {
  const material = new THREE.MeshLambertMaterial({ map: texture, alphaTest: 0.5 });
  const model = new THREE.Group();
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
    if (Object.hasOwn(GAIT, bone.name)) group.userData.gait = GAIT[bone.name];
    (bone.parent ? bones.get(bone.parent) ?? model : model).add(group);
    for (const cube of bone.cubes ?? []) {
      const [w, h, d] = cube.size;
      const center: Vec = [cube.origin[0] + w / 2, cube.origin[1] + h / 2, cube.origin[2] + d / 2];
      const padding = (cube.inflate ?? 0) * 2;
      const geometry = new THREE.BoxGeometry(w + padding, h + padding, d + padding);
      applyBoxUV(geometry, cube.size, cube.uv, def.width, def.height, cube.mirror ?? bone.mirror);
      geometry.rotateY(Math.PI); // Put the front rectangle on the pack's -Z face.
      const mesh = new THREE.Mesh(geometry, material);
      const joint = new THREE.Group();
      const rotationCenter = cube.pivot ?? center;
      joint.position.set(rotationCenter[0] - pivot[0], rotationCenter[1] - pivot[1], rotationCenter[2] - pivot[2]);
      rotate(joint, cube.rotation);
      mesh.position.set(center[0] - rotationCenter[0], center[1] - rotationCenter[1], center[2] - rotationCenter[2]);
      joint.add(mesh);
      group.add(joint);
    }
  }
  return { model, material };
}

/** Optional local assets. An unavailable pack leaves proxy models usable. */
export class VanillaActors {
  private readonly abort = new AbortController();
  private readonly textures = new Map<string, THREE.Texture>();
  private readonly models = new Map<string, ReturnType<typeof buildModel>>();
  private definitions: Record<string, ActorDefinition> = {};
  revision = 0;

  constructor() {
    void fetch(`${ROOT}actors.json`, { signal: this.abort.signal }).then(async (response) => {
      if (!response.ok || !response.headers.get("content-type")?.includes("json")) return;
      const manifest = (await response.json()) as Manifest;
      if (this.abort.signal.aborted || manifest.version !== 1 || !manifest.actors) return;
      this.definitions = manifest.actors;
      this.revision++;
    }).catch(() => { /* Vanilla assets are optional. */ });
  }

  get(kind: string) {
    const name = kind.replace(/^minecraft:/, "");
    if (!/^minecraft:[a-z_]+$/.test(kind) || !Object.hasOwn(this.definitions, kind)) return;
    const def = this.definitions[kind];
    if (!this.textures.has(kind)) {
      const texture = new THREE.TextureLoader().load(`${ROOT}${name}.png`, (loaded) => {
        if (this.abort.signal.aborted) return;
        this.models.set(kind, buildModel(def, loaded));
        this.revision++;
      });
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.NearestFilter;
      texture.colorSpace = THREE.SRGBColorSpace;
      this.textures.set(kind, texture);
    }
    return { definition: def, model: this.models.get(kind)?.model ?? null };
  }

  dispose() {
    this.abort.abort();
    for (const { model, material } of this.models.values()) {
      model.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      material.dispose();
    }
    for (const texture of this.textures.values()) texture.dispose();
    this.models.clear();
    this.textures.clear();
  }
}
