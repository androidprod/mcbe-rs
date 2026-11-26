import * as THREE from "three";
import { AIR, BLOCKS, type BlockId } from "./blocks";
import type { VoxelWorld } from "./world";
import type { Hit } from "./physics";
import { ParticleManager } from "./particles";

type Face = {
  dir: [number, number, number];
  corners: [number, number, number][];
  uvFace: 0 | 1 | 2;
};

const FACES: Face[] = [
  {
    dir: [0, 1, 0],
    corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
    uvFace: 0,
  },
  {
    dir: [0, -1, 0],
    corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
    uvFace: 2,
  },
  {
    dir: [0, 0, 1],
    corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
    uvFace: 1,
  },
  {
    dir: [0, 0, -1],
    corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]],
    uvFace: 1,
  },
  {
    dir: [1, 0, 0],
    corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]],
    uvFace: 1,
  },
  {
    dir: [-1, 0, 0],
    corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
    uvFace: 1,
  },
];
const HORIZONTAL_UVS = [[0, 1], [1, 1], [1, 0], [0, 0]] as const;
// Side vertices are wound from the bottom edge to the top edge.
const SIDE_UVS = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;

const textureCache = new Map<string, THREE.Texture | null>();
const textureWaiters = new Map<string, Set<(texture: THREE.Texture) => void>>();

function loadTexture(name: string, onLoad: (texture: THREE.Texture) => void): void {
  if (!name) return;
  const cached = textureCache.get(name);
  if (cached?.userData.loaded) {
    onLoad(cached);
    return;
  }
  if (cached) {
    const waiters = textureWaiters.get(name);
    if (waiters) waiters.add(onLoad);
    return;
  }
  const loader = new THREE.TextureLoader();
  const tex = loader.load(
    `/mc-textures/blocks/${name.split("/").map(encodeURIComponent).join("/")}.png`,
    (loaded) => {
      loaded.userData.loaded = true;
      for (const notify of textureWaiters.get(name) ?? []) notify(loaded);
      textureWaiters.delete(name);
    },
    undefined,
    () => {
      textureCache.delete(name);
      textureWaiters.delete(name);
    },
  );
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(name, tex);
  textureWaiters.set(name, new Set([onLoad]));
}

function makeMaterial(id: BlockId, face: 0 | 1 | 2): THREE.MeshLambertMaterial {
  const def = BLOCKS[id];
  const [r, g, b] = def.color;
  const mat = new THREE.MeshLambertMaterial({
    color: new THREE.Color(r / 255, g / 255, b / 255),
    transparent: id === 9,
    opacity: id === 9 ? 0.45 : 1,
    alphaTest: id === 7 ? 0.5 : 0,
    depthWrite: id !== 9,
    side: id === 7 || id === 9 ? THREE.DoubleSide : THREE.FrontSide,
  });
  loadTexture(def.textures[face], (map) => {
    mat.map = map;
    mat.color.set(0xffffff);
    mat.needsUpdate = true;
  });
  return mat;
}

type BucketKey = `${BlockId}-${0 | 1 | 2}`;

export class WorldRenderer {
  readonly group = new THREE.Group();
  readonly particles = new ParticleManager();
  private mesh: THREE.Mesh | null = null;
  private readonly materials = new Map<BucketKey, THREE.MeshLambertMaterial>();
  private highlight: THREE.LineSegments;
  private crackMesh: THREE.Mesh;
  private crackMaterials: THREE.MeshBasicMaterial[] = [];
  private dirty = true;

  // Sky elements
  private sunMesh: THREE.Mesh;
  private moonMesh: THREE.Mesh;

  constructor() {
    // 1. Block outline highlight (Bedrock classic 0.002 thin border)
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.002, 1.002, 1.002));
    this.highlight = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.55 }),
    );
    this.highlight.visible = false;
    this.group.add(this.highlight);

    // 2. Crack overlay stages 0-9
    const crackLoader = new THREE.TextureLoader();
    for (let i = 0; i < 10; i++) {
      const tex = crackLoader.load(`/mc-textures/environment/destroy_stage_${i}.png`);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      this.crackMaterials.push(mat);
    }

    const crackGeo = new THREE.BoxGeometry(1.004, 1.004, 1.004);
    this.crackMesh = new THREE.Mesh(crackGeo, this.crackMaterials[0]);
    this.crackMesh.visible = false;
    this.group.add(this.crackMesh);

    // 3. Particles
    this.group.add(this.particles.group);

    // 4. Sun & Moon in the sky
    const sunTex = crackLoader.load("/mc-textures/environment/sun.png");
    sunTex.magFilter = THREE.NearestFilter;
    const sunMat = new THREE.MeshBasicMaterial({
      map: sunTex,
      transparent: true,
      side: THREE.DoubleSide,
    });
    this.sunMesh = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), sunMat);
    this.sunMesh.position.set(60, 110, 30);
    this.sunMesh.lookAt(0, 0, 0);
    this.group.add(this.sunMesh);

    const moonTex = crackLoader.load("/mc-textures/environment/moon_phases.png");
    moonTex.magFilter = THREE.NearestFilter;
    const moonMat = new THREE.MeshBasicMaterial({
      map: moonTex,
      transparent: true,
      side: THREE.DoubleSide,
    });
    this.moonMesh = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), moonMat);
    this.moonMesh.position.set(-60, -100, -30);
    this.moonMesh.lookAt(0, 0, 0);
    this.group.add(this.moonMesh);
  }

  markDirty(): void {
    this.dirty = true;
  }

  rebuild(world: VoxelWorld): void {
    if (!this.dirty) return;
    this.dirty = false;

    if (this.mesh) {
      this.group.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh = null;
    }

    const buckets = new Map<
      BucketKey,
      { positions: number[]; normals: number[]; uvs: number[]; indices: number[]; vertex: number }
    >();

    const ensure = (key: BucketKey) => {
      let b = buckets.get(key);
      if (!b) {
        b = { positions: [], normals: [], uvs: [], indices: [], vertex: 0 };
        buckets.set(key, b);
      }
      return b;
    };

    const [minX, minY, minZ, maxX, maxY, maxZ] = world.renderBounds;
    for (let y = minY; y < maxY; y++) {
      for (let z = minZ; z < maxZ; z++) {
        for (let x = minX; x < maxX; x++) {
          const id = world.get(x, y, z);
          if (id === AIR) continue;
          for (const face of FACES) {
            const [dx, dy, dz] = face.dir;
            const neighbor = world.get(x + dx, y + dy, z + dz);
            if (BLOCKS[neighbor]?.solid && neighbor !== 9 && id !== 9) continue;
            const key: BucketKey = `${id}-${face.uvFace}`;
            const b = ensure(key);
            const uvCorners = face.uvFace === 1 ? SIDE_UVS : HORIZONTAL_UVS;
            const base = b.vertex;
            for (let i = 0; i < 4; i++) {
              const [cx, cy, cz] = face.corners[i]!;
              b.positions.push(x + cx, y + cy, z + cz);
              b.normals.push(dx, dy, dz);
              b.uvs.push(...uvCorners[i]!);
            }
            b.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
            b.vertex += 4;
          }
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    let vertices = 0;
    let indexCount = 0;
    for (const bucket of buckets.values()) {
      vertices += bucket.vertex;
      indexCount += bucket.indices.length;
    }
    const allPos = new Float32Array(vertices * 3);
    const allNorm = new Float32Array(vertices * 3);
    const allUv = new Float32Array(vertices * 2);
    const allIdx = vertices <= 65_536 ? new Uint16Array(indexCount) : new Uint32Array(indexCount);
    const mats: THREE.MeshLambertMaterial[] = [];
    let vOffset = 0;
    let iOffset = 0;

    for (const [key, b] of buckets) {
      if (b.indices.length === 0) continue;
      const [idStr, faceStr] = key.split("-") as [string, string];
      const id = Number(idStr) as BlockId;
      const face = Number(faceStr) as 0 | 1 | 2;
      const start = iOffset;
      for (let i = 0; i < b.indices.length; i++) allIdx[iOffset + i] = b.indices[i] + vOffset;
      allPos.set(b.positions, vOffset * 3);
      allNorm.set(b.normals, vOffset * 3);
      allUv.set(b.uvs, vOffset * 2);
      const count = b.indices.length;
      geometry.addGroup(start, count, mats.length);
      let material = this.materials.get(key);
      if (!material) {
        material = makeMaterial(id, face);
        this.materials.set(key, material);
      }
      mats.push(material);
      vOffset += b.vertex;
      iOffset += count;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(allPos, 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(allNorm, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(allUv, 2));
    geometry.setIndex(new THREE.BufferAttribute(allIdx, 1));

    this.mesh = new THREE.Mesh(geometry, mats);
    this.group.add(this.mesh);
  }

  setHighlight(hit: Hit | null): void {
    if (!hit) {
      this.highlight.visible = false;
      return;
    }
    this.highlight.visible = true;
    this.highlight.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
  }

  /** Set cracking progress on target block (progress: 0..1, null = clear) */
  setBreakProgress(hit: Hit | null, progress: number | null): void {
    if (!hit || progress === null || progress < 0) {
      this.crackMesh.visible = false;
      return;
    }
    const stage = Math.min(9, Math.floor(progress * 10));
    this.crackMesh.visible = true;
    this.crackMesh.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
    const mat = this.crackMaterials[stage];
    if (mat) {
      this.crackMesh.material = mat;
    }
  }

  update(dt: number): void {
    this.particles.update(dt);
  }

  dispose(): void {
    if (this.mesh) {
      this.mesh.geometry.dispose();
    }
    for (const material of this.materials.values()) material.dispose();
    this.materials.clear();
    this.highlight.geometry.dispose();
    (this.highlight.material as THREE.Material).dispose();

    this.crackMesh.geometry.dispose();
    for (const m of this.crackMaterials) m.dispose();

    this.particles.dispose();

    this.sunMesh.geometry.dispose();
    (this.sunMesh.material as THREE.Material).dispose();
    this.moonMesh.geometry.dispose();
    (this.moonMesh.material as THREE.Material).dispose();
  }
}
