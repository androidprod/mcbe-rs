import * as THREE from "three";
import type { RemoteActorPayload } from "@mcbe-rs/api-types";
import { lookDirection, type PlayerBody } from "./physics";
import { VanillaActors } from "./vanillaActors";

type Model = {
  kind: string;
  template: THREE.Group | null;
  mesh: THREE.Group;
  size: THREE.Vector3;
  target: THREE.Vector3;
  yaw: number;
  gait: { joint: THREE.Object3D; base: number; sign: number }[];
  gaitPhase: number;
  gaitAmount: number;
  hurtUntil: number;
};
const NO_ACTORS: RemoteActorPayload[] = [];

export class RemoteActors {
  readonly group = new THREE.Group();
  private readonly models = new Map<string, Model>();
  private readonly geometry = new THREE.BoxGeometry();
  private readonly materials = new Map<number, THREE.MeshLambertMaterial>();
  private readonly ray = new THREE.Ray();
  private readonly box = new THREE.Box3();
  private readonly point = new THREE.Vector3();
  private readonly vanilla = new VanillaActors();
  private assetRevision = -1;
  private snapshot: RemoteActorPayload[] | undefined;

  private create(kind: string, template: THREE.Group | null): Model {
    const mesh = new THREE.Group();
    const part = (color: number, size: number[], position: number[]) => {
      let material = this.materials.get(color);
      if (!material) {
        material = new THREE.MeshLambertMaterial({ color });
        this.materials.set(color, material);
      }
      const p = new THREE.Mesh(this.geometry, material);
      p.scale.set(size[0], size[1], size[2]);
      p.position.set(position[0], position[1], position[2]);
      mesh.add(p);
    };
    const name = kind.replace(/^minecraft:/, "");
    let size: THREE.Vector3;
    const gait: Model["gait"] = [];
    if (template) {
      const visual = template.clone(true);
      visual.traverse((joint) => {
        const sign = joint.userData.gait as number | undefined;
        if (sign) gait.push({ joint, sign, base: joint.rotation.x });
      });
      mesh.add(visual);
      size = new THREE.Vector3();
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
    this.group.add(mesh);
    return { kind, template, mesh, size, target: new THREE.Vector3(), yaw: 0, gait, gaitPhase: 0, gaitAmount: 0, hurtUntil: 0 };
  }

  /** Flash the actor white when it takes damage. `now` is performance.now(). */
  hurt(id: string, now: number) {
    const model = this.models.get(id);
    if (model) model.hurtUntil = now + 220;
  }

  update(
    actors: RemoteActorPayload[] | undefined,
    origin: [number, number, number] | undefined,
    offset: [number, number, number],
    dt: number,
  ) {
    const snapshot = origin ? actors ?? NO_ACTORS : NO_ACTORS;
    if (origin) this.group.position.set(offset[0] - origin[0], offset[1] - origin[1], offset[2] - origin[2]);
    if (snapshot !== this.snapshot || this.assetRevision !== this.vanilla.revision) {
      this.snapshot = snapshot;
      this.assetRevision = this.vanilla.revision;
      const seen = new Set<string>();
      for (const actor of snapshot) {
        const id = actor.runtime_id;
        seen.add(id);
        const existing = this.models.get(id);
        const data = this.vanilla.get(actor.kind);
        const template = data?.model ?? null;
        const model = existing?.kind === actor.kind && existing.template === template
          ? existing
          : this.create(actor.kind, template);
        if (existing && model !== existing) {
          model.mesh.position.copy(existing.mesh.position);
          this.group.remove(existing.mesh);
        }
        if (data) {
          const { hitWidth, hitHeight } = data.definition;
          model.size.set(hitWidth, hitHeight, hitWidth);
        }
        model.target.set(...actor.feet);
        model.yaw = THREE.MathUtils.degToRad(-actor.yaw);
        if (!existing || model.mesh.position.distanceToSquared(model.target) > 36) model.mesh.position.copy(model.target);
        this.models.set(id, model);
      }
      for (const [id, model] of this.models) {
        if (seen.has(id)) continue;
        this.group.remove(model.mesh);
        this.models.delete(id);
      }
    }
    const now = performance.now();
    for (const model of this.models.values()) {
      const { x, z } = model.mesh.position;
      model.mesh.position.lerp(model.target, 1 - Math.exp(-14 * dt));
      model.mesh.rotation.y = model.yaw;
      const hurting = now < model.hurtUntil;
      const hurtAlpha = hurting ? (model.hurtUntil - now) / 220 : 0;
      model.mesh.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material) {
          child.material.emissive.setHex(0xff2222);
          child.material.emissiveIntensity = hurtAlpha;
        }
      });
      if (model.gait.length) {
        // Visual gait is driven by observed movement, never by local mob AI.
        const distance = Math.hypot(model.mesh.position.x - x, model.mesh.position.z - z);
        model.gaitPhase = (model.gaitPhase + distance * 6) % (2 * Math.PI);
        const target = Math.min(0.55, distance / Math.max(dt, 0.01) * 0.3);
        model.gaitAmount += (target - model.gaitAmount) * (1 - Math.exp(-14 * dt));
        for (const { joint, base, sign } of model.gait) {
          joint.rotation.x = base + Math.sin(model.gaitPhase) * model.gaitAmount * sign;
        }
      }
    }
  }

  target(body: PlayerBody, reach: number) {
    const direction = lookDirection(body.yaw, body.pitch);
    this.ray.origin.set(body.pos.x, body.pos.y, body.pos.z).sub(this.group.position);
    this.ray.direction.set(direction.x, direction.y, direction.z);
    let closest: { id: string; distance: number } | null = null;
    for (const [id, { mesh, size }] of this.models) {
      const { x, y, z } = mesh.position;
      const radius = Math.max(size.x, size.z) / 2;
      this.box.min.set(x - radius, y, z - radius);
      this.box.max.set(x + radius, y + size.y, z + radius);
      const hit = this.ray.intersectBox(this.box, this.point);
      if (!hit) continue;
      const distance = this.ray.origin.distanceTo(hit);
      if (distance <= reach && distance < (closest?.distance ?? Infinity)) closest = { id, distance };
    }
    return closest;
  }

  dispose() {
    this.vanilla.dispose();
    this.geometry.dispose();
    for (const material of this.materials.values()) material.dispose();
    this.group.clear();
    this.models.clear();
  }
}
