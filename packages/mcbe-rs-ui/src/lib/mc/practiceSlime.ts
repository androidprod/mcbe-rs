import * as THREE from "three";
import { lookDirection, type PlayerBody } from "./physics";
import type { VoxelWorld } from "./world";

/** Local training target; it is not a server entity. */
export class PracticeSlime {
  readonly mesh = new THREE.Group();
  private readonly shell = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.8, 0.8),
    new THREE.MeshLambertMaterial({ color: 0x72cc43 }),
  );
  private readonly eyeGeometry = new THREE.BoxGeometry(0.11, 0.11, 0.025);
  private readonly eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x243a18 });
  private readonly box = new THREE.Box3();
  private readonly ray = new THREE.Ray();
  private readonly hitPoint = new THREE.Vector3();
  private health = 3;
  private flashUntil = 0;
  private respawnAt = 0;
  private anchor: { x: number; z: number };

  constructor(world: VoxelWorld) {
    const spawn = world.spawnPoint();
    this.anchor = { x: spawn.x, z: spawn.z - 4 };
    this.mesh.add(this.shell);
    for (const x of [-0.19, 0.19]) {
      const eye = new THREE.Mesh(this.eyeGeometry, this.eyeMaterial);
      eye.position.set(x, 0.1, 0.4);
      this.mesh.add(eye);
    }
  }

  update(world: VoxelWorld, now: number) {
    if (this.health === 0 && now < this.respawnAt) return;
    if (this.health === 0) this.health = 3;
    const { x, z } = this.anchor;
    let floor = world.sizeY - 2;
    while (floor >= 0 && !world.isSolid(Math.floor(x), floor, Math.floor(z))) floor--;
    this.mesh.visible = floor >= 0 && floor + 1 < world.sizeY;
    const hop = Math.abs(Math.sin(now / 520)) * 0.38;
    this.mesh.position.set(x, floor + 1.4 + hop, z);
    this.shell.material.color.setHex(now < this.flashUntil ? 0xf39a73 : 0x72cc43);
    this.box.setFromCenterAndSize(this.mesh.position, SLIME_SIZE);
  }

  hitDistance(body: PlayerBody): number {
    if (!this.mesh.visible) return Infinity;
    const direction = lookDirection(body.yaw, body.pitch);
    this.ray.origin.set(body.pos.x, body.pos.y, body.pos.z);
    this.ray.direction.set(direction.x, direction.y, direction.z);
    const hit = this.ray.intersectBox(this.box, this.hitPoint);
    return hit ? hit.distanceTo(this.ray.origin) : Infinity;
  }

  occupies(x: number, y: number, z: number): boolean {
    const { min, max } = this.box;
    return this.mesh.visible && min.x < x + 1 && max.x > x &&
      min.y < y + 1 && max.y > y && min.z < z + 1 && max.z > z;
  }

  punch(now: number) {
    if (!this.mesh.visible || now < this.flashUntil) return;
    this.flashUntil = now + 260;
    if (--this.health === 0) {
      this.mesh.visible = false;
      this.respawnAt = now + 3500;
    }
  }

  dispose() {
    this.shell.geometry.dispose();
    this.shell.material.dispose();
    this.eyeGeometry.dispose();
    this.eyeMaterial.dispose();
  }
}

const SLIME_SIZE = new THREE.Vector3(0.8, 0.8, 0.8);
