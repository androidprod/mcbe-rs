import * as THREE from "three";
import { BLOCKS, type BlockId } from "./blocks";

type Particle = {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Vector3;
  rotVel: THREE.Vector3;
  scale: number;
  life: number;
  maxLife: number;
};

export class ParticleManager {
  readonly group = new THREE.Group();
  private particles: Particle[] = [];
  private instancedMesh: THREE.InstancedMesh;
  private maxParticles = 256;
  private dummy = new THREE.Object3D();
  private colorBuffer = new Float32Array(256 * 3);

  constructor() {
    const geo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.instancedMesh = new THREE.InstancedMesh(geo, mat, this.maxParticles);
    this.instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedMesh.count = 0;
    this.group.add(this.instancedMesh);
  }

  /** Spawn break particles (debris cubes) */
  spawnBreakParticles(
    x: number,
    y: number,
    z: number,
    blockId: BlockId,
    fallbackRgb?: readonly [number, number, number] | null,
  ) {
    const def = BLOCKS[blockId];
    if ((!def || blockId === 0) && !fallbackRgb) return;
    const [r, g, b] = fallbackRgb ?? def?.color ?? [140, 140, 140];
    const color = new THREE.Color(r / 255, g / 255, b / 255);

    const count = 14;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const px = x + 0.2 + Math.random() * 0.6;
      const py = y + 0.2 + Math.random() * 0.6;
      const pz = z + 0.2 + Math.random() * 0.6;

      const angle = Math.random() * Math.PI * 2;
      const speed = 1.2 + Math.random() * 2.2;
      const vx = Math.cos(angle) * speed;
      const vz = Math.sin(angle) * speed;
      const vy = 1.5 + Math.random() * 3.5;

      const idx = this.particles.length;
      this.instancedMesh.setColorAt(idx, color);

      this.particles.push({
        pos: new THREE.Vector3(px, py, pz),
        vel: new THREE.Vector3(vx, vy, vz),
        rot: new THREE.Vector3(
          Math.random() * Math.PI,
          Math.random() * Math.PI,
          Math.random() * Math.PI
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 10
        ),
        scale: 0.8 + Math.random() * 0.5,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
      });
    }

    if (this.instancedMesh.instanceColor) {
      this.instancedMesh.instanceColor.needsUpdate = true;
    }
  }

  /** Spawn placement puff */
  spawnPlaceParticles(x: number, y: number, z: number) {
    const color = new THREE.Color(0.85, 0.85, 0.85);
    const count = 8;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const px = x + 0.1 + Math.random() * 0.8;
      const py = y + 0.1 + Math.random() * 0.8;
      const pz = z + 0.1 + Math.random() * 0.8;

      const idx = this.particles.length;
      this.instancedMesh.setColorAt(idx, color);

      this.particles.push({
        pos: new THREE.Vector3(px, py, pz),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 1.5,
          0.8 + Math.random() * 1.2,
          (Math.random() - 0.5) * 1.5
        ),
        rot: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        scale: 0.6,
        life: 0,
        maxLife: 0.25,
      });
    }
    if (this.instancedMesh.instanceColor) {
      this.instancedMesh.instanceColor.needsUpdate = true;
    }
  }

  update(dt: number) {
    if (this.particles.length === 0) {
      this.instancedMesh.count = 0;
      return;
    }

    const gravity = -14;
    let writeIdx = 0;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) continue;

      p.vel.y += gravity * dt;
      p.pos.x += p.vel.x * dt;
      p.pos.y += p.vel.y * dt;
      p.pos.z += p.vel.z * dt;

      p.rot.x += p.rotVel.x * dt;
      p.rot.y += p.rotVel.y * dt;
      p.rot.z += p.rotVel.z * dt;

      const progress = p.life / p.maxLife;
      const currentScale = p.scale * (1 - progress * 0.7);

      this.dummy.position.copy(p.pos);
      this.dummy.rotation.set(p.rot.x, p.rot.y, p.rot.z);
      this.dummy.scale.setScalar(Math.max(0.001, currentScale));
      this.dummy.updateMatrix();

      this.instancedMesh.setMatrixAt(writeIdx, this.dummy.matrix);

      if (writeIdx !== i) {
        this.particles[writeIdx] = p;
        // copy color
        const col = new THREE.Color();
        this.instancedMesh.getColorAt(i, col);
        this.instancedMesh.setColorAt(writeIdx, col);
      }
      writeIdx++;
    }

    this.particles.length = writeIdx;
    this.instancedMesh.count = writeIdx;
    this.instancedMesh.instanceMatrix.needsUpdate = true;
    if (this.instancedMesh.instanceColor) {
      this.instancedMesh.instanceColor.needsUpdate = true;
    }
  }

  dispose() {
    this.instancedMesh.geometry.dispose();
    (this.instancedMesh.material as THREE.Material).dispose();
  }
}
