import * as THREE from "three";
import type { ActorPoseDto, RemoteActorPayload } from "@mcbe-rs/api-types";
import { actorArmor, ActorSkins } from "./actorSkins";
import { createHeldItem3D, type HeldItem3DHandle } from "./heldItem3d";
import { actorKind } from "./actorAppearance";
import { itemTexturePath } from "./blocks";
import { resolveBlockVisual } from "./blockVisuals";
import { lookDirection, type PlayerBody } from "./physics";
import { buildActorModel, VanillaActors } from "./vanillaActors";

function isInvulnerableGameMode(mode?: string | null): boolean {
  return mode === "creative" || mode === "spectator";
}

type Joint = { joint: THREE.Object3D; base: THREE.Euler; sign: number };
type Model = {
  kind: string;
  template: THREE.Group | null;
  mesh: THREE.Group;
  visual: THREE.Group;
  size: THREE.Vector3;
  bounds: THREE.Box3;
  target: THREE.Vector3;
  velocity: THREE.Vector3;
  lastPoseAt: number;
  livePoseAt: number;
  emaIntervalSec: number;
  yaw: number;
  currentYaw: number;
  targetPitch: number;
  currentPitch: number;
  targetHeadYaw: number;
  currentHeadYaw: number;
  gait: Joint[];
  heads: Joint[];
  flaps: Joint[];
  gaitPhase: number;
  gaitAmount: number;
  hurtUntil: number;
  deathAt?: number;
  swing?: { started: number; arm: "leftarm" | "rightarm" };
  materials: Set<THREE.MeshLambertMaterial>;
  dyed: Set<THREE.MeshLambertMaterial>;
  actor?: RemoteActorPayload;
  label?: THREE.Sprite;
  labelText?: string;
  items: THREE.Group;
  equipmentKey?: string;
  itemVisualKey?: string;
  armor: THREE.Group;
  armorJoints: { source: THREE.Object3D; target: THREE.Object3D }[];
  fire?: THREE.Mesh;
};
const NO_ACTORS: RemoteActorPayload[] = [];

/**
 * Convert Bedrock actor head angles (degrees) into Three.js local head joint
 * rotations (radians). Models in `vanillaActors` / `actorSkins` face `-Z` in
 * local space (then rotated `Math.PI` around Y), so positive Bedrock pitch
 * (looking down) maps to negative X rotation.
 */
export function computeRemoteHeadRotation(
  pitchDeg: number,
  headYawDeg: number,
  bodyYawDeg: number,
): { pitchRad: number; headYawRad: number } {
  const pitchRad = -THREE.MathUtils.degToRad(pitchDeg);
  const relHeadYaw = THREE.MathUtils.degToRad(headYawDeg - bodyYawDeg);
  const headYawRad = -Math.atan2(Math.sin(relHeadYaw), Math.cos(relHeadYaw));
  return { pitchRad, headYawRad };
}

function lerpAngle(current: number, target: number, alpha: number): number {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + diff * alpha;
}
const DYE_COLORS = [
  0xffffff, 0xf9801d, 0xc74ebd, 0x3ab3da, 0xfed83d, 0x80c71f, 0xf38baa, 0x474f52,
  0x9d9d97, 0x169c9c, 0x8932b8, 0x3c44aa, 0x835432, 0x5e7c16, 0xb02e26, 0x1d1d21,
];

export class RemoteActors {
  readonly group = new THREE.Group();
  private readonly models = new Map<string, Model>();
  private readonly geometry = new THREE.BoxGeometry();
  private readonly itemPlane = new THREE.PlaneGeometry(1, 1);
  private readonly materials = new Map<number, THREE.MeshLambertMaterial>();
  private readonly itemMaterials = new Map<string, THREE.MeshLambertMaterial>();
  private readonly armorMeshes = new Map<string, ReturnType<typeof buildActorModel>>();
  private readonly ray = new THREE.Ray();
  private readonly box = new THREE.Box3();
  private readonly point = new THREE.Vector3();
  private readonly vanilla = new VanillaActors();
  private readonly skins: ActorSkins;
  private disposed = false;
  private armorRevision = 0;
  private assetRevision = -1;
  private snapshot: RemoteActorPayload[] | undefined;

  constructor(fetchSkin?: ConstructorParameters<typeof ActorSkins>[0]) {
    this.skins = new ActorSkins(fetchSkin);
  }

  private create(kind: string, template: THREE.Group | null): Model {
    const mesh = new THREE.Group();
    const visual = new THREE.Group();
    const items = new THREE.Group();
    const armor = new THREE.Group();
    const instanceMaterials = new Set<THREE.MeshLambertMaterial>();
    const dyed = new Set<THREE.MeshLambertMaterial>();
    mesh.add(visual, items);
    const part = (color: number, size: number[], position: number[]) => {
      let material = this.materials.get(color);
      if (!material) {
        material = new THREE.MeshLambertMaterial({ color });
        this.materials.set(color, material);
      }
      const p = new THREE.Mesh(this.geometry, material);
      p.scale.set(size[0], size[1], size[2]);
      p.position.set(position[0], position[1], position[2]);
      visual.add(p);
    };
    const name = kind.replace(/^minecraft:/, "");
    let size: THREE.Vector3;
    const gait: Model["gait"] = [];
    const heads: Model["heads"] = [];
    const flaps: Model["flaps"] = [];
    if (template) {
      const figure = template.clone(true);
      figure.traverse((joint) => {
        const base = joint.rotation.clone();
        if (joint.userData.gait) gait.push({ joint, base, sign: joint.userData.gait });
        if (joint.userData.head) heads.push({ joint, base, sign: 1 });
        if (joint.userData.flap) flaps.push({ joint, base, sign: joint.userData.flap });
      });
      visual.add(figure);
      size = new THREE.Vector3(0.6, 1.8, 0.6);
    } else if (name === "item") {
      size = new THREE.Vector3(0.25, 0.25, 0.25);
    } else if (name === "xp_orb") {
      part(0xa4f023, [0.19, 0.19, 0.19], [0, 0.1, 0]);
      size = new THREE.Vector3(0.25, 0.25, 0.25);
    } else if (name === "falling_block" || name === "tnt") {
      part(name === "tnt" ? 0xcf4435 : 0xc6b08a, [0.98, 0.98, 0.98], [0, 0.49, 0]);
      size = new THREE.Vector3(0.98, 0.98, 0.98);
    } else if (name === "lightning_bolt") {
      part(0xeaf6ff, [0.08, 16, 0.08], [0, 8, 0]);
      size = new THREE.Vector3(0.08, 16, 0.08);
    } else if (["pig", "cow", "sheep", "wolf", "cat", "goat", "horse"].includes(name)) {
      const color = name === "pig" ? 0xf09d9c : name === "cow" ? 0x6b452c : 0xd8d3cb;
      part(color, [0.76, 0.57, 1.06], [0, 0.65, 0]);
      part(color, [0.48, 0.5, 0.5], [0, 0.81, 0.63]);
      for (const x of [-0.25, 0.25]) for (const z of [-0.35, 0.35]) {
        part(color, [0.2, 0.4, 0.2], [x, 0.2, z]);
      }
      size = new THREE.Vector3(0.88, 1.06, 1.7);
    } else if (["slime", "magma_cube", "spider", "cave_spider", "chicken", "bee"].includes(name)) {
      part(name === "slime" ? 0x6fb64a : name === "chicken" ? 0xeae6df : 0x665742,
        [0.8, 0.68, 0.8], [0, 0.34, 0]);
      size = new THREE.Vector3(0.8, 0.68, 0.8);
    } else {
      const player = name === "player";
      const head = player ? 0xa47859 : name === "skeleton" ? 0xd8d6ca : 0x6c8a51;
      const body = player ? 0x338e8a : name === "creeper" ? 0x549b43 : 0x506258;
      part(head, [0.48, 0.48, 0.48], [0, 1.56, 0]);
      part(body, [0.48, 0.66, 0.29], [0, 0.99, 0]);
      for (const x of [-0.36, 0.36]) part(body, [0.2, 0.64, 0.25], [x, 1, 0]);
      for (const x of [-0.12, 0.12]) part(0x3d425f, [0.23, 0.66, 0.28], [x, 0.33, 0]);
      size = new THREE.Vector3(0.94, 1.8, 0.54);
    }
    const materials = new Map<THREE.MeshLambertMaterial, THREE.MeshLambertMaterial>();
    const dyedSources = new Map<THREE.MeshLambertMaterial, THREE.MeshLambertMaterial>();
    visual.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || !(object.material instanceof THREE.MeshLambertMaterial)) return;
      const source = object.material;
      const wool = name === "sheep" && !!object.userData.inflated;
      const pool = wool ? dyedSources : materials;
      let instance = pool.get(source);
      if (!instance) {
        instance = source.clone();
        instance.emissive.setHex(0xff2222);
        pool.set(source, instance);
        instanceMaterials.add(instance);
        if (wool) dyed.add(instance);
      }
      object.material = instance;
    });
    visual.add(armor);
    this.group.add(mesh);
    return {
      kind, template, mesh, visual, items, size, bounds: new THREE.Box3(), target: new THREE.Vector3(),
      velocity: new THREE.Vector3(), lastPoseAt: 0, livePoseAt: 0, emaIntervalSec: 0.06,
      yaw: 0, currentYaw: 0, targetPitch: 0, currentPitch: 0, targetHeadYaw: 0, currentHeadYaw: 0,
      gait, heads, flaps, gaitPhase: 0, gaitAmount: 0, hurtUntil: 0, materials: instanceMaterials, dyed, armor, armorJoints: [],
    };
  }

  private material(path: string | null) {
    let material = this.itemMaterials.get(path ?? "");
    if (!material) {
      material = new THREE.MeshLambertMaterial({ color: 0xd3b17a, alphaTest: 0.5, side: THREE.DoubleSide });
      this.itemMaterials.set(path ?? "", material);
      if (path) {
        const target = material;
        new THREE.TextureLoader().load(path, (texture) => {
          if (this.disposed) { texture.dispose(); return; }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.magFilter = THREE.NearestFilter;
          texture.minFilter = THREE.NearestFilter;
          target.map = texture;
          target.color.setHex(0xffffff);
          target.needsUpdate = true;
          if (path.startsWith("/mc-textures/models/armor/")) this.armorRevision++;
        }, undefined, () => { /* Retain the item silhouette for an unavailable icon. */ });
      }
    }
    return material;
  }

  private item(name: string | null | undefined, block?: string | null) {
    if (block) {
      const faces = resolveBlockVisual(block).faceTextures;
      if (faces.every(Boolean)) {
        const materials = [4, 5, 0, 1, 2, 3].map((index) => {
          const stem = faces[index].split("/").map(encodeURIComponent).join("/");
          return this.material(`/mc-textures/blocks/${stem}.png`);
        });
        return new THREE.Mesh(this.geometry, materials);
      }
    }
    return new THREE.Mesh(block ? this.geometry : this.itemPlane, this.material(itemTexturePath(name, block)));
  }

  private refreshItems(model: Model, actor: RemoteActorPayload) {
    if (actor.kind === "minecraft:item" || actor.category === "item") {
      const key = JSON.stringify([actor.item_name, actor.item_block_name]);
      if (model.itemVisualKey === key) return;
      model.itemVisualKey = key;
      model.visual.clear();
      const item = this.item(actor.item_name, actor.item_block_name);
      item.scale.setScalar(actor.item_block_name ? 0.25 : 0.35);
      item.position.y = 0.22;
      model.visual.add(item);
      return;
    }
    if (["minecraft:tnt", "minecraft:falling_block"].includes(actorKind(actor.kind)) && actor.item_block_name) {
      if (model.itemVisualKey !== actor.item_block_name) {
        model.itemVisualKey = actor.item_block_name;
        for (const child of [...model.visual.children]) {
          if (child instanceof THREE.Mesh) model.visual.remove(child);
        }
        const block = this.item(actor.item_block_name, actor.item_block_name);
        block.position.y = 0.5;
        model.visual.add(block);
      }
      return;
    }
    const key = JSON.stringify([actor.equipment ?? null, this.armorRevision]);
    if (model.equipmentKey === key) return;
    for (const child of [...model.items.children]) model.items.remove(child);
    model.visual.traverse((object) => {
      const prev = object.userData.heldItemHandle as HeldItem3DHandle | undefined;
      if (prev) {
        object.remove(prev.object);
        prev.dispose();
        delete object.userData.heldItemHandle;
      }
      if (object.userData.heldItem instanceof THREE.Object3D) {
        object.remove(object.userData.heldItem);
        delete object.userData.heldItem;
      }
    });
    const prevFallbackHandles = (model.items.userData.heldItemHandles as HeldItem3DHandle[] | undefined) ?? [];
    for (const h of prevFallbackHandles) h.dispose();
    model.items.userData.heldItemHandles = [];
    model.equipmentKey = key;
    model.armor.clear();
    model.armorJoints.length = 0;
    if (actorKind(actor.kind) === "minecraft:player" && actor.equipment) {
      for (const slot of ["head", "torso", "legs", "feet"] as const) {
        const item = actor.equipment[slot];
        if (!item) continue;
        const asset = actorArmor(item, slot);
        if (!asset) continue;
        const cache = `${slot}:${asset.texture}`;
        let armor = this.armorMeshes.get(cache);
        const material = this.material(asset.texture);
        if (!armor && material.map) {
          armor = buildActorModel(asset.geometry, material.map);
          this.armorMeshes.set(cache, armor);
        }
        if (armor) {
          const layer = armor.model.clone();
          layer.traverse((target) => {
            if (!target.name) return;
            const source = model.visual.getObjectByName(target.name);
            if (source) model.armorJoints.push({ source, target });
          });
          model.armor.add(layer);
        }
      }
    }
    for (const [side, name] of [["right", actor.equipment?.main_hand], ["left", actor.equipment?.offhand]] as const) {
      if (!name) continue;
      let arm: THREE.Object3D | undefined;
      model.visual.traverse((object) => {
        if (!arm && object.name.toLowerCase().replaceAll("_", "") === `${side}arm`) arm = object;
      });
      const built = createHeldItem3D(name);
      if (!built) continue;
      const item = built.object;
      if (arm) {
        if (built.isBlock) {
          item.scale.setScalar(5.5);
          item.position.set(0, -10.5, -3.5);
          item.rotation.set(-0.35, Math.PI / 4, 0);
        } else {
          item.scale.setScalar(8.5);
          item.position.set(0, -10, -4);
          item.rotation.set(-Math.PI / 3, side === "right" ? Math.PI / 2 : -Math.PI / 2, 0);
        }
        arm.add(item);
        arm.userData.heldItem = item;
        arm.userData.heldItemHandle = built;
      } else {
        item.scale.setScalar(built.isBlock ? 0.35 : 0.45);
        item.position.set(side === "right" ? 0.4 : -0.4, 0.75, 0.2);
        item.rotation.x = -Math.PI / 3;
        model.items.add(item);
        (model.items.userData.heldItemHandles as HeldItem3DHandle[]).push(built);
      }
    }
  }

  private refreshLabel(model: Model, text: string | undefined) {
    if (model.labelText === text) return;
    if (model.label) {
      model.mesh.remove(model.label);
      model.label.material.map?.dispose();
      model.label.material.dispose();
      model.label = undefined;
    }
    model.labelText = text;
    if (!text) return;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const label = text.replace(/§[0-9a-z]/gi, "").slice(0, 96);
    ctx.font = "bold 22px sans-serif";
    canvas.width = Math.ceil(ctx.measureText(label).width + 16);
    canvas.height = 32;
    ctx.fillStyle = "rgba(0,0,0,0.68)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 22px sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 8, 16);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false }));
    sprite.scale.set(canvas.width / 100, 0.32, 1);
    model.mesh.add(sprite);
    model.label = sprite;
  }

  private remove(model: Model) {
    this.refreshLabel(model, undefined);
    for (const material of model.materials) material.dispose();
    this.group.remove(model.mesh);
  }

  /** Apply high-frequency (20 Hz) pose deltas pushed over WebSocket without waiting for full status polling. */
  applyLivePoses(poses: ActorPoseDto[]) {
    const now = performance.now();
    for (const pose of poses) {
      const model = this.models.get(pose.runtime_id);
      if (!model) continue;
      const prevHealth = model.actor?.health;
      if (pose.health != null && prevHealth != null && pose.health < prevHealth) {
        model.hurtUntil = now + 220;
      }
      if (pose.health === 0) model.deathAt ??= now;
      if (pose.health != null && pose.health > 0 && prevHealth === 0) model.deathAt = undefined;

      const prevX = model.target.x;
      const prevY = model.target.y;
      const prevZ = model.target.z;
      const dtPose = model.lastPoseAt > 0 ? (now - model.lastPoseAt) / 1000 : 0;
      model.target.set(pose.feet[0], pose.feet[1], pose.feet[2]);
      const jumped = model.mesh.position.distanceToSquared(model.target) > 64;
      if (jumped) {
        model.mesh.position.copy(model.target);
        model.velocity.set(0, 0, 0);
      } else if (dtPose >= 0.015 && dtPose <= 0.8) {
        model.emaIntervalSec = model.emaIntervalSec * 0.75 + Math.min(0.45, Math.max(0.045, dtPose)) * 0.25;
        const vx = (pose.feet[0] - prevX) / dtPose;
        const vy = (pose.feet[1] - prevY) / dtPose;
        const vz = (pose.feet[2] - prevZ) / dtPose;
        if (Math.hypot(vx, vy, vz) < 28) {
          model.velocity.set(vx, vy, vz);
        } else {
          model.velocity.set(0, 0, 0);
        }
      } else if (pose.velocity && pose.velocity.every(Number.isFinite)) {
        const [vx, vy, vz] = pose.velocity;
        if (Math.hypot(vx, vy, vz) < 28) {
          model.velocity.set(vx, vy, vz);
        }
      }
      model.lastPoseAt = now;
      model.livePoseAt = now;
      model.yaw = THREE.MathUtils.degToRad(-pose.yaw);
      const { pitchRad, headYawRad } = computeRemoteHeadRotation(
        pose.pitch,
        pose.head_yaw,
        pose.yaw,
      );
      model.targetPitch = pitchRad;
      model.targetHeadYaw = headYawRad;
      if (model.actor) {
        model.actor = {
          ...model.actor,
          feet: pose.feet,
          velocity: pose.velocity,
          yaw: pose.yaw,
          pitch: pose.pitch,
          head_yaw: pose.head_yaw,
          sneaking: pose.sneaking,
          swimming: pose.swimming,
          gliding: pose.gliding,
          on_fire: pose.on_fire,
          health: pose.health ?? model.actor.health,
        };
      }
    }
  }

  /** Flash the actor when it takes damage (skipped for creative/spectator players). */
  hurt(id: string, now: number) {
    const model = this.models.get(id);
    if (!model || isInvulnerableGameMode(model.actor?.game_mode)) return;
    model.hurtUntil = now + 220;
  }

  animate(id: string, action: string, now: number) {
    const model = this.models.get(id);
    if (model && (action === "swing" || action === "swing_offhand")) {
      model.swing = { started: now, arm: action === "swing" ? "rightarm" : "leftarm" };
    }
  }

  die(id: string, now: number) {
    const model = this.models.get(id);
    if (model) model.deathAt ??= now;
  }

  update(
    actors: RemoteActorPayload[] | undefined,
    origin: [number, number, number] | undefined,
    offset: [number, number, number],
    dt: number,
  ) {
    const snapshot = origin ? actors ?? NO_ACTORS : NO_ACTORS;
    if (origin) this.group.position.set(offset[0] - origin[0], offset[1] - origin[1], offset[2] - origin[2]);
    const revision = this.vanilla.revision + this.skins.revision + this.armorRevision;
    if (snapshot !== this.snapshot || this.assetRevision !== revision) {
      this.snapshot = snapshot;
      this.assetRevision = revision;
      this.skins.retain(snapshot);
      const seen = new Set<string>();
      for (const actor of snapshot) {
        const id = actor.runtime_id;
        seen.add(id);
        const existing = this.models.get(id);
        const data = this.vanilla.get(actor);
        const template = (actorKind(actor.kind) === "minecraft:player" ? this.skins.get(actor) : null) ?? data?.model ?? null;
        const model = existing?.kind === actor.kind && existing.template === template
          ? existing
          : this.create(actor.kind, template);
        if (existing && model !== existing) {
          model.mesh.position.copy(existing.mesh.position);
          model.hurtUntil = existing.hurtUntil;
          model.swing = existing.swing;
          model.deathAt = existing.deathAt;
          this.remove(existing);
        }
        const previousHealth = existing?.actor?.health;
        if (
          !isInvulnerableGameMode(actor.game_mode) &&
          actor.health != null &&
          previousHealth != null &&
          actor.health < previousHealth
        ) {
          model.hurtUntil = performance.now() + 220;
        }
        if (isInvulnerableGameMode(actor.game_mode)) {
          model.hurtUntil = 0;
        }
        model.actor = actor;
        if (actor.health === 0) model.deathAt ??= performance.now();
        if (actor.health != null && actor.health > 0 && previousHealth === 0) model.deathAt = undefined;
        const painting = actorKind(actor.kind) === "minecraft:painting" && !!data?.model;
        const width = (painting ? data.definition.hitWidth : actor.dimensions?.[0]) ?? data?.definition.hitWidth ?? model.size.x;
        const height = (painting ? data.definition.hitHeight : actor.dimensions?.[1]) ?? data?.definition.hitHeight ?? model.size.y;
        if (painting) {
          const acrossX = Math.abs(Math.cos(THREE.MathUtils.degToRad(actor.yaw))) > 0.5;
          model.bounds.min.set(acrossX ? -width / 2 : -0.04, -height / 2, acrossX ? -0.04 : -width / 2);
          model.bounds.max.set(acrossX ? width / 2 : 0.04, height / 2, acrossX ? 0.04 : width / 2);
        } else if (actor.bounding_box?.length === 6 && actor.bounding_box.every(Number.isFinite)) {
          const [x, y, z] = actor.feet;
          const [x0, y0, z0, x1, y1, z1] = actor.bounding_box;
          model.bounds.min.set(x0 - x, y0 - y, z0 - z);
          model.bounds.max.set(x1 - x, y1 - y, z1 - z);
        } else {
          model.bounds.min.set(-width / 2, 0, -width / 2);
          model.bounds.max.set(width / 2, height, width / 2);
        }
        const scale = typeof actor.scale === "number" && actor.scale > 0 ? actor.scale : 1;
        if (template || actor.category === "item" || actor.item_block_name) {
          model.visual.scale.setScalar(scale * ((data?.definition as { scale?: number } | undefined)?.scale ?? 1));
        } else {
          model.visual.scale.set(width / model.size.x, height / model.size.y, width / model.size.z);
        }
        for (const material of model.dyed) material.color.setHex(DYE_COLORS[actor.color_index ?? 0] ?? 0xffffff);
        model.visual.visible = !actor.invisible;
        model.items.visible = !actor.invisible;
        this.refreshItems(model, actor);
        if (actor.on_fire && !model.fire) {
          const flame = new THREE.Mesh(this.itemPlane, this.material("/mc-textures/blocks/fire_0.png"));
          const crossed = flame.clone();
          crossed.rotation.y = Math.PI / 2;
          flame.add(crossed);
          model.mesh.add(flame);
          model.fire = flame;
        }
        if (model.fire) {
          model.fire.visible = !!actor.on_fire && !actor.invisible;
          model.fire.position.y = height / 2;
          const size = Math.max(width, height);
          model.fire.scale.set(size, size, size);
        }
        this.refreshLabel(model, actor.invisible ? undefined : actor.nametag || actor.name || undefined);
        if (model.label) model.label.position.y = model.bounds.max.y + 0.26;
        const snapNow = performance.now();
        // Avoid rolling back a recently received live WebSocket pose with a delayed HTTP observation snapshot.
        const hasFreshLivePose = Boolean(existing) && snapNow - model.livePoseAt < 1200;
        if (!hasFreshLivePose) {
          const prevX = model.target.x;
          const prevY = model.target.y;
          const prevZ = model.target.z;
          const dtPose = model.lastPoseAt > 0 ? (snapNow - model.lastPoseAt) / 1000 : 0;
          model.target.set(...actor.feet);
          if (existing && dtPose >= 0.02 && dtPose <= 1.0 && model.mesh.position.distanceToSquared(model.target) <= 64) {
            model.emaIntervalSec = model.emaIntervalSec * 0.75 + Math.min(0.45, Math.max(0.05, dtPose)) * 0.25;
            const vx = (actor.feet[0] - prevX) / dtPose;
            const vy = (actor.feet[1] - prevY) / dtPose;
            const vz = (actor.feet[2] - prevZ) / dtPose;
            if (Math.hypot(vx, vy, vz) < 28) {
              model.velocity.set(vx, vy, vz);
            }
          }
          model.lastPoseAt = snapNow;
          model.yaw = THREE.MathUtils.degToRad(-actor.yaw);
          const { pitchRad, headYawRad } = computeRemoteHeadRotation(
            actor.pitch ?? 0,
            actor.head_yaw ?? actor.yaw,
            actor.yaw,
          );
          model.targetPitch = pitchRad;
          model.targetHeadYaw = headYawRad;
        }
        if (!existing || model.mesh.position.distanceToSquared(model.target) > 64) {
          model.mesh.position.copy(model.target);
          model.velocity.set(0, 0, 0);
          model.currentYaw = model.yaw;
          model.currentPitch = model.targetPitch;
          model.currentHeadYaw = model.targetHeadYaw;
        }
        this.models.set(id, model);
      }
      for (const [id, model] of this.models) {
        if (seen.has(id)) continue;
        this.remove(model);
        this.models.delete(id);
      }
    }
    const now = performance.now();
    const rotAlpha = 1 - Math.exp(-16 * dt);
    const predictedTarget = this.point;
    for (const model of this.models.values()) {
      const { x, z } = model.mesh.position;
      // Adaptive smoothing + short damped dead-reckoning bridges network lag spikes without stutter.
      const sincePose = model.lastPoseAt > 0 ? Math.max(0, (now - model.lastPoseAt) / 1000) : 1;
      const clampedSince = Math.min(0.24, sincePose);
      const lead = clampedSince * (1 - clampedSince / 0.48);
      predictedTarget.set(
        model.target.x + model.velocity.x * lead,
        model.target.y + model.velocity.y * lead,
        model.target.z + model.velocity.z * lead,
      );
      const adaptiveRate = Math.max(6.5, Math.min(18, 1.15 / Math.max(0.055, model.emaIntervalSec)));
      const posAlpha = 1 - Math.exp(-adaptiveRate * dt);
      model.mesh.position.lerp(predictedTarget, posAlpha);
      const actor = model.actor;
      model.currentYaw = lerpAngle(model.currentYaw, model.yaw, rotAlpha);
      model.currentPitch += (model.targetPitch - model.currentPitch) * rotAlpha;
      model.currentHeadYaw = lerpAngle(model.currentHeadYaw, model.targetHeadYaw, rotAlpha);
      model.mesh.rotation.y = model.currentYaw;
      model.visual.rotation.z = model.deathAt === undefined ? 0 : Math.min(1, (now - model.deathAt) / 420) * Math.PI / 2;
      const isPlayerModel = actorKind(actor?.kind ?? "") === "minecraft:player";
      model.visual.position.y = actor?.sneaking && !isPlayerModel ? -0.12 : 0;
      model.visual.rotation.x = actor?.swimming || actor?.gliding ? Math.PI / 2 : 0;
      const hurting = now < model.hurtUntil && !isInvulnerableGameMode(actor?.game_mode);
      const hurtAlpha = hurting ? (model.hurtUntil - now) / 220 : 0;
      const isSpectatorPlayer = isPlayerModel && actor?.game_mode === "spectator";
      const targetOpacity = isSpectatorPlayer ? 0.45 : 1;
      for (const material of model.materials) {
        material.emissiveIntensity = hurtAlpha;
        if (material.opacity !== targetOpacity || material.transparent !== isSpectatorPlayer) {
          material.transparent = isSpectatorPlayer;
          material.opacity = targetOpacity;
          material.depthWrite = !isSpectatorPlayer;
          material.needsUpdate = true;
        }
      }
      if (actor?.category === "item" || actor?.kind === "minecraft:item") {
        model.visual.rotation.y = now * 0.002;
        model.visual.position.y = Math.sin(now * 0.004) * 0.07;
      }
      for (const { joint, base } of model.heads) {
        joint.rotation.x = base.x + model.currentPitch;
        joint.rotation.y = base.y + model.currentHeadYaw;
      }
      const flap = Math.sin(now * 0.011) * 0.23;
      for (const { joint, base, sign } of model.flaps) joint.rotation.z = base.z + flap * sign;
      if (model.gait.length) {
        // Visual gait is driven by observed movement, never by local mob AI.
        const distance = Math.hypot(model.mesh.position.x - x, model.mesh.position.z - z);
        model.gaitPhase = (model.gaitPhase + distance * 6) % (2 * Math.PI);
        const target = actor?.sitting ? 0 : Math.min(0.65, distance / Math.max(dt, 0.01) * 0.3);
        model.gaitAmount += (target - model.gaitAmount) * (1 - Math.exp(-14 * dt));
        for (const { joint, base, sign } of model.gait) {
          joint.rotation.x = base.x + Math.sin(model.gaitPhase) * model.gaitAmount * sign;
        }
      }
      if (isPlayerModel) {
        const sneaking = Boolean(actor?.sneaking);
        const shiftBone = (boneName: string, dy: number, dz: number) => {
          const bone = model.visual.getObjectByName(boneName);
          if (!bone) return null;
          let basePos = bone.userData.basePos as THREE.Vector3 | undefined;
          if (!basePos) {
            basePos = bone.position.clone();
            bone.userData.basePos = basePos;
          }
          bone.position.set(basePos.x, basePos.y + (sneaking ? dy : 0), basePos.z + (sneaking ? dz : 0));
          return bone;
        };
        // Pack coordinates face -Z, so negative X rotation leans torso forward (-Z),
        // head & arms shift forward (-Z) and down (-Y), and legs shift slightly back (+Z)
        // to stay seamlessly joined at the waist with feet planted on the ground.
        const bodyBone = shiftBone("body", -1.2, 0.8);
        if (bodyBone) {
          bodyBone.rotation.x = sneaking ? -0.42 : 0;
          bodyBone.visible = !isSpectatorPlayer;
        }
        shiftBone("head", -2.2, -3.2);
        const leftArmBone = shiftBone("leftArm", -2.0, -2.6);
        const rightArmBone = shiftBone("rightArm", -2.0, -2.6);
        const leftLegBone = shiftBone("leftLeg", -0.5, 3.2);
        const rightLegBone = shiftBone("rightLeg", -0.5, 3.2);
        if (leftArmBone) leftArmBone.visible = !isSpectatorPlayer;
        if (rightArmBone) rightArmBone.visible = !isSpectatorPlayer;
        if (leftLegBone) leftLegBone.visible = !isSpectatorPlayer;
        if (rightLegBone) rightLegBone.visible = !isSpectatorPlayer;
        model.armor.visible = !isSpectatorPlayer;

        const capeBone = model.visual.getObjectByName("cape");
        if (capeBone) {
          capeBone.visible = !isSpectatorPlayer;
          const capeSwing = 0.14 + model.gaitAmount * 0.9 + (sneaking ? 0.25 : 0) + Math.sin(now * 0.003) * 0.03;
          capeBone.rotation.x = -capeSwing;
        }
        if (sneaking) {
          for (const { joint } of model.gait) {
            const jn = joint.name.toLowerCase().replaceAll("_", "");
            if (jn === "leftarm" || jn === "rightarm") {
              joint.rotation.x += 0.26;
            }
          }
        }
      }
      if (model.swing) {
        const phase = (now - model.swing.started) / 260;
        if (phase >= 1) {
          model.swing = undefined;
        } else {
          for (const { joint } of model.gait) {
            if (joint.name.toLowerCase().replaceAll("_", "") === model.swing.arm) {
              // Pack coordinates face -Z and arms hang toward -Y, so positive X rotation swings the arm forward (-Z).
              joint.rotation.x += Math.sin(phase * Math.PI) * 1.3;
            }
          }
        }
      }
      for (const { source, target } of model.armorJoints) target.rotation.copy(source.rotation);
    }
  }

  target(body: PlayerBody, reach: number) {
    const direction = lookDirection(body.yaw, body.pitch);
    this.ray.origin.set(body.pos.x, body.pos.y, body.pos.z).sub(this.group.position);
    this.ray.direction.set(direction.x, direction.y, direction.z);
    let closest: { id: string; distance: number } | null = null;
    for (const [id, { mesh, bounds, actor, deathAt }] of this.models) {
      if (!actor || actor.invisible || deathAt !== undefined || actor.category === "item"
        || ["minecraft:item", "minecraft:xp_orb", "minecraft:lightning_bolt"].includes(actorKind(actor.kind))) continue;
      this.box.copy(bounds).translate(mesh.position);
      const hit = this.ray.intersectBox(this.box, this.point);
      if (!hit) continue;
      const distance = this.ray.origin.distanceTo(hit);
      if (distance <= reach && distance < (closest?.distance ?? Infinity)) closest = { id, distance };
    }
    return closest;
  }

  dispose() {
    this.disposed = true;
    for (const model of this.models.values()) this.remove(model);
    this.skins.dispose();
    this.vanilla.dispose();
    this.geometry.dispose();
    this.itemPlane.dispose();
    for (const material of this.materials.values()) material.dispose();
    for (const material of this.itemMaterials.values()) {
      material.map?.dispose();
      material.dispose();
    }
    for (const { model, material } of this.armorMeshes.values()) {
      model.traverse((object) => { if (object instanceof THREE.Mesh) object.geometry.dispose(); });
      material.dispose();
    }
    this.group.clear();
    this.models.clear();
  }
}
