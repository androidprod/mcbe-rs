import * as THREE from "three";
import { blockBiomeTintChannel, DEFAULT_BIOME_COLORS } from "./biomeColors";
import { isLiquidBlockName, type TorchFacing } from "./blockVisuals";
import type { VoxelWorld } from "./world";
import type { CollisionBox, Hit } from "./physics";
import { ParticleManager } from "./particles";

type Face = {
  dir: [number, number, number];
  corners: [number, number, number][];
  uvFace: 0 | 1 | 2;
  shade: number;
};

const FACES: Face[] = [
  {
    dir: [0, 1, 0],
    corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
    uvFace: 0,
    shade: 1.0,
  },
  {
    dir: [0, -1, 0],
    corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
    uvFace: 2,
    shade: 0.56,
  },
  {
    dir: [0, 0, 1],
    corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
    uvFace: 1,
    shade: 0.86,
  },
  {
    dir: [0, 0, -1],
    corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]],
    uvFace: 1,
    shade: 0.86,
  },
  {
    dir: [1, 0, 0],
    corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]],
    uvFace: 1,
    shade: 0.72,
  },
  {
    dir: [-1, 0, 0],
    corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
    uvFace: 1,
    shade: 0.72,
  },
];

const SIDE_UVS = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;
const DEFAULT_UNIT_BOX: CollisionBox = [0, 0, 0, 1, 1, 1];
const FULL_BOX_LIST: readonly CollisionBox[] = [DEFAULT_UNIT_BOX];

// Exact 2x10 px torch texture region inside 16x16 torch_on / soul_torch / redstone_torch textures
const TORCH_SIDE_UVS = [
  [7 / 16, 0],
  [9 / 16, 0],
  [9 / 16, 10 / 16],
  [7 / 16, 10 / 16],
] as const;
const TORCH_TOP_UVS = [
  [7 / 16, 10 / 16],
  [9 / 16, 10 / 16],
  [9 / 16, 8 / 16],
  [7 / 16, 8 / 16],
] as const;

function pushTorchGeometry(
  bucket: Bucket,
  x: number,
  y: number,
  z: number,
  facing: TorchFacing,
  tr: number,
  tg: number,
  tb: number,
  emitQuad: (
    b: Bucket,
    corners: [number, number, number][],
    normal: [number, number, number],
    uvs: readonly (readonly [number, number])[],
    r: number,
    g: number,
    bl: number,
  ) => void,
) {
  const half = 1 / 16; // 2/16 wide stick
  const h = 10 / 16;   // 10/16 tall stick
  // Bedrock torch_facing_direction points away from the supporting wall.
  let baseX = 0.5;
  let baseY = 0;
  let baseZ = 0.5;
  let tiltX = 0;
  let tiltZ = 0;
  const tilt = 0.4; // ~23 deg wall angle
  if (facing === "east") {
    baseX = 0.14;
    baseY = 0.2;
    tiltZ = -tilt;
  } else if (facing === "west") {
    baseX = 0.86;
    baseY = 0.2;
    tiltZ = tilt;
  } else if (facing === "south") {
    baseZ = 0.14;
    baseY = 0.2;
    tiltX = tilt;
  } else if (facing === "north") {
    baseZ = 0.86;
    baseY = 0.2;
    tiltX = -tilt;
  }

  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);
  const xform = (lx: number, ly: number, lz: number): [number, number, number] => {
    // Rotate around Z then X around local pivot (0, 0, 0)
    const rx = lx * cosZ - ly * sinZ;
    const ry1 = lx * sinZ + ly * cosZ;
    const ry = ry1 * cosX - lz * sinX;
    const rz = ry1 * sinX + lz * cosX;
    return [x + baseX + rx, y + baseY + ry, z + baseZ + rz];
  };

  for (let faceIdx = 0; faceIdx < FACES.length; faceIdx++) {
    if (faceIdx === 1) continue; // bottom hidden against floor/wall
    const face = FACES[faceIdx]!;
    const corners: [number, number, number][] = face.corners.map(([cx, cy, cz]) =>
      xform(cx ? half : -half, cy ? h : 0, cz ? half : -half),
    );
    const uvs = faceIdx === 0 ? TORCH_TOP_UVS : TORCH_SIDE_UVS;
    emitQuad(bucket, corners, face.dir, uvs, tr * face.shade, tg * face.shade, tb * face.shade);
  }
}

function canPaneConnectTo(world: VoxelWorld, x: number, y: number, z: number): boolean {
  if (world.isOpaqueFullCube(x, y, z)) return true;
  const v = world.visualAt(x, y, z);
  if (v.name === "air") return false;
  return (
    v.kind === "pane" ||
    v.name === "glass" ||
    v.name === "tinted_glass" ||
    v.name.endsWith("_stained_glass") ||
    v.name.endsWith("_wall")
  );
}

function subBoxUVs(
  faceIndex: number,
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
): readonly [number, number][] {
  const face = FACES[faceIndex]!;
  return face.corners.map(([cx, cy, cz]) => {
    const px = cx ? x1 : x0;
    const py = cy ? y1 : y0;
    const pz = cz ? z1 : z0;
    switch (faceIndex) {
      case 0: // +Y top
        return [px, pz];
      case 1: // -Y bottom
        return [px, 1 - pz];
      case 2: // +Z
        return [px, py];
      case 3: // -Z
        return [1 - px, py];
      case 4: // +X
        return [1 - pz, py];
      default: // -X
        return [pz, py];
    }
  });
}

type AnimatedStrip = {
  texture: THREE.Texture;
  frames: number;
  frame: number;
};

const textureCache = new Map<string, THREE.Texture | null>();
const textureWaiters = new Map<string, Set<(texture: THREE.Texture) => void>>();
const animatedStrips = new Map<string, AnimatedStrip>();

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
      const img = loaded.image as { width?: number; height?: number } | undefined;
      if (img?.width && img?.height && img.height > img.width && img.height % img.width === 0) {
        const frames = Math.floor(img.height / img.width);
        loaded.repeat.set(1, 1 / frames);
        loaded.offset.set(0, (frames - 1) / frames);
        loaded.wrapT = THREE.RepeatWrapping;
        animatedStrips.set(name, { texture: loaded, frames, frame: 0 });
      }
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

type MaterialSpec = {
  texture: string;
  transparent: boolean;
  alphaTest: boolean;
  emissive: boolean;
  doubleSide: boolean;
  liquid: "water" | "lava" | null;
};

function makeMaterialFromSpec(spec: MaterialSpec): THREE.MeshLambertMaterial {
  const tex = spec.texture;
  const isWater = spec.liquid === "water";
  const isLava = spec.liquid === "lava";
  const isClearGlass = tex === "glass" || tex === "glass_pane_top";
  const isTintedGlass = tex === "tinted_glass";
  const isStainedGlass =
    isTintedGlass ||
    (tex.startsWith("glass_") && tex !== "glass_pane_top");
  const isTranslucent = isWater || isStainedGlass || (spec.transparent && !spec.alphaTest);
  const opacity = isWater
    ? 0.78
    : isTintedGlass
      ? 0.78
      : isStainedGlass
        ? 0.72
        : 1;
  const alphaTest = isTranslucent ? 0 : spec.alphaTest || isClearGlass ? 0.5 : 0;
  const mat = new THREE.MeshLambertMaterial({
    color: new THREE.Color(isWater ? 0x3b76d4 : isLava ? 0xe85a1c : 0xcfcfcf),
    vertexColors: true,
    transparent: isTranslucent,
    opacity,
    alphaTest,
    depthWrite: !isTranslucent,
    side: spec.doubleSide || isTranslucent || alphaTest > 0 ? THREE.DoubleSide : THREE.FrontSide,
    emissive: isLava
      ? new THREE.Color(0xd04010)
      : spec.emissive
        ? new THREE.Color(0x443318)
        : new THREE.Color(0x000000),
    emissiveIntensity: isLava ? 0.6 : spec.liquid ? 0.2 : 0.35,
  });
  loadTexture(tex, (map) => {
    mat.map = map;
    mat.color.set(0xffffff);
    mat.needsUpdate = true;
  });
  return mat;
}

type BucketKey = string;
type Bucket = {
  spec: MaterialSpec;
  positions: number[];
  normals: number[];
  uvs: number[];
  colors: number[];
  indices: number[];
  vertex: number;
};

export type SkyEnvironment = {
  skyColor: THREE.Color;
  fogColor: THREE.Color;
  fogNear: number;
  fogFar: number;
  hemiIntensity: number;
  sunIntensity: number;
  sunPosition: THREE.Vector3;
};

export class WorldRenderer {
  readonly group = new THREE.Group();
  readonly particles = new ParticleManager();
  private mesh: THREE.Mesh | null = null;
  private readonly materials = new Map<BucketKey, THREE.MeshLambertMaterial>();
  private highlight: THREE.LineSegments;
  private crackMesh: THREE.Mesh;
  private remoteCrackMeshes: THREE.Mesh[] = [];
  private crackMaterials: THREE.MeshBasicMaterial[] = [];
  private dirty = true;

  // Sky elements
  private skyGroup = new THREE.Group();
  private sunMesh: THREE.Mesh;
  private moonMesh: THREE.Mesh;
  private moonTex: THREE.Texture;
  private starPoints: THREE.Points;
  private cloudMesh: THREE.Mesh;
  private cloudTex: THREE.Texture;
  private animTimer = 0;
  private worldTimeTicks = 6000;
  private underwater: "water" | "lava" | null = null;
  private readonly skyResult: SkyEnvironment = {
    skyColor: new THREE.Color(0x78a7ff),
    fogColor: new THREE.Color(0x78a7ff),
    fogNear: 28,
    fogFar: 72,
    hemiIntensity: 0.9,
    sunIntensity: 0.85,
    sunPosition: new THREE.Vector3(24, 48, 16),
  };

  constructor() {
    // 1. Block outline highlight (Bedrock classic 0.002 thin border)
    const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.002, 1.002, 1.002));
    this.highlight = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.6 }),
    );
    this.highlight.visible = false;
    this.group.add(this.highlight);

    // 2. Crack overlay stages 0-9
    const texLoader = new THREE.TextureLoader();
    for (let i = 0; i < 10; i++) {
      const tex = texLoader.load(`/mc-textures/environment/destroy_stage_${i}.png`);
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

    // 4. Sky dome (Sun, Moon with phases, Stars, Clouds)
    this.group.add(this.skyGroup);

    const sunTex = texLoader.load("/mc-textures/environment/sun.png");
    sunTex.magFilter = THREE.NearestFilter;
    sunTex.minFilter = THREE.NearestFilter;
    sunTex.colorSpace = THREE.SRGBColorSpace;
    this.sunMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshBasicMaterial({
        map: sunTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
      }),
    );
    this.skyGroup.add(this.sunMesh);

    this.moonTex = texLoader.load("/mc-textures/environment/moon_phases.png");
    this.moonTex.magFilter = THREE.NearestFilter;
    this.moonTex.minFilter = THREE.NearestFilter;
    this.moonTex.colorSpace = THREE.SRGBColorSpace;
    this.moonTex.repeat.set(0.25, 0.5);
    this.moonTex.offset.set(0, 0.5);
    this.moonMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({
        map: this.moonTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
      }),
    );
    this.skyGroup.add(this.moonMesh);

    // Stars
    const starPositions: number[] = [];
    for (let i = 0; i < 360; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 112;
      starPositions.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta),
      );
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
    this.starPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.75,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
      }),
    );
    this.skyGroup.add(this.starPoints);

    // Clouds
    this.cloudTex = texLoader.load("/mc-textures/environment/clouds.png");
    this.cloudTex.magFilter = THREE.NearestFilter;
    this.cloudTex.minFilter = THREE.NearestFilter;
    this.cloudTex.wrapS = THREE.RepeatWrapping;
    this.cloudTex.wrapT = THREE.RepeatWrapping;
    this.cloudTex.repeat.set(2, 2);
    this.cloudMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshBasicMaterial({
        map: this.cloudTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: true,
      }),
    );
    this.cloudMesh.rotation.x = -Math.PI / 2;
    this.cloudMesh.position.y = 58;
    this.skyGroup.add(this.cloudMesh);
  }

  markDirty(): void {
    this.dirty = true;
  }

  setWorldTime(ticks: number | null | undefined): void {
    if (typeof ticks === "number" && Number.isFinite(ticks)) {
      this.worldTimeTicks = ticks;
    }
  }

  setUnderwater(liquid: "water" | "lava" | null): void {
    this.underwater = liquid;
  }

  computeSky(playerPos: { x: number; y: number; z: number }): SkyEnvironment {
    this.skyGroup.position.set(playerPos.x, playerPos.y, playerPos.z);
    const dayTicks = ((this.worldTimeTicks % 24000) + 24000) % 24000;
    // 0 = sunrise (horizon east), 6000 = noon (zenith), 12000 = sunset, 18000 = midnight
    const angle = (dayTicks / 24000) * Math.PI * 2;
    const sunY = Math.sin(angle);
    const sunX = Math.cos(angle);

    const orbit = 105;
    this.sunMesh.position.set(sunX * orbit, sunY * orbit, 18);
    this.sunMesh.lookAt(playerPos.x, playerPos.y, playerPos.z);
    this.moonMesh.position.set(-sunX * orbit, -sunY * orbit, -18);
    this.moonMesh.lookAt(playerPos.x, playerPos.y, playerPos.z);

    const moonPhase = Math.floor(((this.worldTimeTicks / 24000) % 8 + 8) % 8);
    this.moonTex.offset.set((moonPhase % 4) * 0.25, moonPhase < 4 ? 0.5 : 0);

    const daylight = THREE.MathUtils.clamp((sunY + 0.25) / 0.6, 0, 1);
    const twilight = Math.max(0, 1 - Math.abs(sunY) / 0.28);

    const daySky = new THREE.Color(0x78a7ff);
    const nightSky = new THREE.Color(0x0a0f1f);
    const sunsetSky = new THREE.Color(0xd97348);

    const sky = nightSky.clone().lerp(daySky, daylight).lerp(sunsetSky, twilight * 0.45);
    const fog = sky.clone();

    const starMat = this.starPoints.material as THREE.PointsMaterial;
    starMat.opacity = THREE.MathUtils.clamp(1 - daylight * 1.4, 0, 0.9);
    this.starPoints.rotation.z = angle;

    const cloudMat = this.cloudMesh.material as THREE.MeshBasicMaterial;
    const cloudShade = 0.25 + 0.75 * daylight;
    cloudMat.color.setRGB(cloudShade, cloudShade, cloudShade);

    if (this.underwater === "water") {
      this.skyResult.skyColor.set(0x16427a);
      this.skyResult.fogColor.set(0x16427a);
      this.skyResult.fogNear = 1.5;
      this.skyResult.fogFar = 18;
    } else if (this.underwater === "lava") {
      this.skyResult.skyColor.set(0x8c2408);
      this.skyResult.fogColor.set(0x8c2408);
      this.skyResult.fogNear = 0.5;
      this.skyResult.fogFar = 7;
    } else {
      this.skyResult.skyColor.copy(sky);
      this.skyResult.fogColor.copy(fog);
      this.skyResult.fogNear = 28;
      this.skyResult.fogFar = 72;
    }
    this.skyResult.hemiIntensity = 0.35 + 0.62 * daylight;
    this.skyResult.sunIntensity = 0.2 + 0.75 * daylight;
    this.skyResult.sunPosition.set(
      playerPos.x + sunX * 48,
      playerPos.y + Math.max(8, Math.abs(sunY) * 56),
      playerPos.z + 18,
    );
    return this.skyResult;
  }

  rebuild(world: VoxelWorld): void {
    if (!this.dirty) return;
    this.dirty = false;

    if (this.mesh) {
      this.group.remove(this.mesh);
      this.mesh.geometry.dispose();
      this.mesh = null;
    }

    const buckets = new Map<BucketKey, Bucket>();
    const ensure = (spec: MaterialSpec): Bucket => {
      const key = `${spec.texture}|${spec.transparent ? 1 : 0}${spec.alphaTest ? 1 : 0}${spec.emissive ? 1 : 0}${spec.doubleSide ? 1 : 0}|${spec.liquid ?? "-"}`;
      let b = buckets.get(key);
      if (!b) {
        b = { spec, positions: [], normals: [], uvs: [], colors: [], indices: [], vertex: 0 };
        buckets.set(key, b);
      }
      return b;
    };

    const pushQuad = (
      b: Bucket,
      corners: readonly [number, number, number][],
      normal: readonly [number, number, number],
      uvs: readonly (readonly [number, number])[],
      r: number,
      g: number,
      cBlue: number,
    ) => {
      const base = b.vertex;
      for (let i = 0; i < 4; i++) {
        const [px, py, pz] = corners[i]!;
        b.positions.push(px, py, pz);
        b.normals.push(normal[0], normal[1], normal[2]);
        b.uvs.push(uvs[i]![0], uvs[i]![1]);
        b.colors.push(r, g, cBlue);
      }
      b.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      b.vertex += 4;
    };

    const [minX, minY, minZ, maxX, maxY, maxZ] = world.renderBounds;
    for (let y = minY; y < maxY; y++) {
      for (let z = minZ; z < maxZ; z++) {
        for (let x = minX; x < maxX; x++) {
          const visual = world.visualAt(x, y, z);
          if (visual.name === "air") continue;
          const isGrassBlock = visual.name === "grass_block" || visual.name === "grass";
          const biomeChannel = blockBiomeTintChannel(visual.name);
          const biomeTint = biomeChannel ? world.biomeTintAt(x, z, biomeChannel) : null;
          const tint = isGrassBlock
            ? [255, 255, 255]
            : (biomeTint ?? visual.tint ?? [255, 255, 255]);
          const grassTopTint = isGrassBlock ? (biomeTint ?? DEFAULT_BIOME_COLORS.grass) : null;
          const tr = tint[0]! / 255;
          const tg = tint[1]! / 255;
          const tb = tint[2]! / 255;

          if (visual.kind === "cross" || visual.kind === "crop") {
            const b = ensure({
              texture: visual.textures[1],
              transparent: visual.transparent,
              alphaTest: true,
              emissive: visual.emissive,
              doubleSide: true,
              liquid: null,
            });
            const shade = 0.92;
            const r = tr * shade;
            const g = tg * shade;
            const bl = tb * shade;
            if (visual.kind === "crop") {
              for (const offset of [0.25, 0.75]) {
                pushQuad(b, [[x, y, z + offset], [x + 1, y, z + offset],
                  [x + 1, y + 1, z + offset], [x, y + 1, z + offset]], [0, 0, 1], SIDE_UVS, r, g, bl);
                pushQuad(b, [[x + offset, y, z + 1], [x + offset, y, z],
                  [x + offset, y + 1, z], [x + offset, y + 1, z + 1]], [1, 0, 0], SIDE_UVS, r, g, bl);
              }
              continue;
            }
            pushQuad(
              b,
              [[x + 0.15, y, z + 0.15], [x + 0.85, y, z + 0.85], [x + 0.85, y + 0.88, z + 0.85], [x + 0.15, y + 0.88, z + 0.15]],
              [0, 1, 0],
              SIDE_UVS,
              r,
              g,
              bl,
            );
            pushQuad(
              b,
              [[x + 0.85, y, z + 0.15], [x + 0.15, y, z + 0.85], [x + 0.15, y + 0.88, z + 0.85], [x + 0.85, y + 0.88, z + 0.15]],
              [0, 1, 0],
              SIDE_UVS,
              r,
              g,
              bl,
            );
          } else if (visual.kind === "torch") {
            const b = ensure({
              texture: visual.faceTextures[2] || visual.textures[1] || "torch_on",
              transparent: false,
              alphaTest: true,
              emissive: visual.emissive,
              doubleSide: true,
              liquid: null,
            });
            pushTorchGeometry(b, x, y, z, visual.torchFacing ?? "top", tr, tg, tb, pushQuad);
          } else if (visual.kind === "pane") {
            const p0 = 7 / 16;
            const p1 = 9 / 16;
            const connN = canPaneConnectTo(world, x, y, z - 1);
            const connS = canPaneConnectTo(world, x, y, z + 1);
            const connE = canPaneConnectTo(world, x + 1, y, z);
            const connW = canPaneConnectTo(world, x - 1, y, z);
            const paneBoxes: CollisionBox[] = [];
            if (!connN && !connS && !connE && !connW) {
              paneBoxes.push([p0, 0, p0, p1, 1, p1]);
            } else {
              if (connN || connS) {
                paneBoxes.push([p0, 0, connN ? 0 : p0, p1, 1, connS ? 1 : p1]);
              }
              if (connE || connW) {
                paneBoxes.push([connW ? 0 : p0, 0, p0, connE ? 1 : p1, 1, p1]);
              }
            }
            const doubleSide = visual.transparent || visual.alphaTest;
            for (const [x0, y0, z0, x1, y1, z1] of paneBoxes) {
              for (let faceIdx = 0; faceIdx < FACES.length; faceIdx++) {
                const face = FACES[faceIdx]!;
                const [dx, dy, dz] = face.dir;
                const neighborVisual = world.visualAt(x + dx, y + dy, z + dz);
                // Cull shared top/bottom seam between vertically stacked panes of the same kind
                if ((faceIdx === 0 || faceIdx === 1) && neighborVisual.name === visual.name) continue;
                const b = ensure({
                  texture: visual.faceTextures[faceIdx] || visual.textures[1],
                  transparent: visual.transparent,
                  alphaTest: visual.alphaTest,
                  emissive: visual.emissive,
                  doubleSide,
                  liquid: null,
                });
                const uvs = subBoxUVs(faceIdx, x0, y0, z0, x1, y1, z1);
                const corners: [number, number, number][] = face.corners.map(([cx, cy, cz]) => [
                  x + (cx === 0 ? x0 : x1),
                  y + (cy === 0 ? y0 : y1),
                  z + (cz === 0 ? z0 : z1),
                ]);
                const faceTr = grassTopTint && faceIdx === 0 ? grassTopTint[0] / 255 : tr;
                const faceTg = grassTopTint && faceIdx === 0 ? grassTopTint[1] / 255 : tg;
                const faceTb = grassTopTint && faceIdx === 0 ? grassTopTint[2] / 255 : tb;
                pushQuad(
                  b,
                  corners,
                  face.dir,
                  uvs,
                  faceTr * face.shade,
                  faceTg * face.shade,
                  faceTb * face.shade,
                );
              }
            }
          } else {
            const liquidKind = isLiquidBlockName(visual.name);
            let boxes: readonly CollisionBox[];
            if (visual.kind === "liquid") {
              const above = world.visualAt(x, y + 1, z);
              const aboveSame =
                isLiquidBlockName(above.name) === liquidKind ||
                (liquidKind === "water" && world.isWaterloggedAt(x, y + 1, z));
              boxes = [[0, 0, 0, 1, aboveSame ? 1 : 0.875, 1]];
            } else if (visual.boxes && visual.boxes.length > 0) {
              boxes = visual.boxes;
            } else {
              boxes = FULL_BOX_LIST;
            }

            const doubleSide = visual.transparent || visual.alphaTest;

            for (const [x0, y0, z0, x1, y1, z1] of boxes) {
              const isFull =
                x0 <= 1e-4 &&
                y0 <= 1e-4 &&
                z0 <= 1e-4 &&
                x1 >= 1 - 1e-4 &&
                y1 >= 1 - 1e-4 &&
                z1 >= 1 - 1e-4;

              for (let faceIdx = 0; faceIdx < FACES.length; faceIdx++) {
                const face = FACES[faceIdx]!;
                const [dx, dy, dz] = face.dir;
                if (isFull && !visual.transparent && !visual.alphaTest && world.isOpaqueFullCube(x + dx, y + dy, z + dz)) {
                  continue;
                }
                const neighborVisual = world.visualAt(x + dx, y + dy, z + dz);
                if (visual.kind === "liquid") {
                  const neighborLiquid =
                    isLiquidBlockName(neighborVisual.name) ??
                    (world.isWaterloggedAt(x + dx, y + dy, z + dz) ? "water" : null);
                  if (neighborLiquid === liquidKind) continue;
                }
                if ((visual.transparent || visual.name === "glass") && neighborVisual.name === visual.name) continue;

                const b = ensure({
                  texture: visual.faceTextures[faceIdx] || visual.textures[1],
                  transparent: visual.transparent,
                  alphaTest: visual.alphaTest,
                  emissive: visual.emissive,
                  doubleSide,
                  liquid: visual.kind === "liquid" ? liquidKind : null,
                });
                const baseUvs = isFull
                  ? face.uvFace === 1
                    ? SIDE_UVS
                    : [[0, 1], [1, 1], [1, 0], [0, 0]] as const
                  : subBoxUVs(faceIdx, x0, y0, z0, x1, y1, z1);
                // Side grain runs along local Y in the texture, along the pillar in the world.
                const rotateGrain = (visual.pillarAxis === "x" && faceIdx < 4) ||
                  (visual.pillarAxis === "z" && faceIdx >= 4);
                const uvs = rotateGrain ? baseUvs.map(([u, v]) => [1 - v, u] as const) : baseUvs;
                const corners: [number, number, number][] = face.corners.map(([cx, cy, cz]) => [
                  x + (cx === 0 ? x0 : x1),
                  y + (cy === 0 ? y0 : y1),
                  z + (cz === 0 ? z0 : z1),
                ]);
                const faceTr = grassTopTint && faceIdx === 0 ? grassTopTint[0] / 255 : tr;
                const faceTg = grassTopTint && faceIdx === 0 ? grassTopTint[1] / 255 : tg;
                const faceTb = grassTopTint && faceIdx === 0 ? grassTopTint[2] / 255 : tb;
                pushQuad(
                  b,
                  corners,
                  face.dir,
                  uvs,
                  faceTr * face.shade,
                  faceTg * face.shade,
                  faceTb * face.shade,
                );
              }
            }
          }

          if (world.isWaterloggedAt(x, y, z) && visual.kind !== "liquid") {
            const aboveWater =
              world.isWaterloggedAt(x, y + 1, z) ||
              isLiquidBlockName(world.visualAt(x, y + 1, z).name) === "water";
            const wy1 = aboveWater ? 1 : 0.875;
            const b = ensure({
              texture: "water_still",
              transparent: true,
              alphaTest: false,
              emissive: false,
              doubleSide: true,
              liquid: "water",
            });
            const wlTint = world.biomeTintAt(x, z, "water") ?? DEFAULT_BIOME_COLORS.water;
            for (let faceIdx = 0; faceIdx < FACES.length; faceIdx++) {
              const face = FACES[faceIdx]!;
              const [dx, dy, dz] = face.dir;
              const nWater =
                world.isWaterloggedAt(x + dx, y + dy, z + dz) ||
                isLiquidBlockName(world.visualAt(x + dx, y + dy, z + dz).name) === "water";
              if (nWater || world.isOpaqueFullCube(x + dx, y + dy, z + dz)) continue;
              const uvs = subBoxUVs(faceIdx, 0.002, 0.002, 0.002, 0.998, wy1, 0.998);
              const corners: [number, number, number][] = face.corners.map(([cx, cy, cz]) => [
                x + (cx === 0 ? 0.002 : 0.998),
                y + (cy === 0 ? 0.002 : wy1),
                z + (cz === 0 ? 0.002 : 0.998),
              ]);
              pushQuad(
                b,
                corners,
                face.dir,
                uvs,
                (wlTint[0] / 255) * face.shade,
                (wlTint[1] / 255) * face.shade,
                (wlTint[2] / 255) * face.shade,
              );
            }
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
    const allColor = new Float32Array(vertices * 3);
    const allIdx = vertices <= 65_536 ? new Uint16Array(indexCount) : new Uint32Array(indexCount);
    const mats: THREE.MeshLambertMaterial[] = [];
    let vOffset = 0;
    let iOffset = 0;

    for (const [key, b] of buckets) {
      if (b.indices.length === 0) continue;
      const start = iOffset;
      for (let i = 0; i < b.indices.length; i++) allIdx[iOffset + i] = b.indices[i] + vOffset;
      allPos.set(b.positions, vOffset * 3);
      allNorm.set(b.normals, vOffset * 3);
      allUv.set(b.uvs, vOffset * 2);
      allColor.set(b.colors, vOffset * 3);
      const count = b.indices.length;
      geometry.addGroup(start, count, mats.length);
      let material = this.materials.get(key);
      if (!material) {
        material = makeMaterialFromSpec(b.spec);
        this.materials.set(key, material);
      }
      mats.push(material);
      vOffset += b.vertex;
      iOffset += count;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(allPos, 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(allNorm, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(allUv, 2));
    geometry.setAttribute("color", new THREE.BufferAttribute(allColor, 3));
    geometry.setIndex(new THREE.BufferAttribute(allIdx, 1));

    this.mesh = new THREE.Mesh(geometry, mats);
    this.group.add(this.mesh);
  }

  setHighlight(hit: Hit | null): void {
    if (!hit) {
      this.highlight.visible = false;
      return;
    }
    const [x0, y0, z0, x1, y1, z1] = hit.box ?? DEFAULT_UNIT_BOX;
    this.highlight.visible = true;
    this.highlight.position.set(
      hit.x + (x0 + x1) * 0.5,
      hit.y + (y0 + y1) * 0.5,
      hit.z + (z0 + z1) * 0.5,
    );
    this.highlight.scale.set(
      Math.max(0.05, x1 - x0),
      Math.max(0.05, y1 - y0),
      Math.max(0.05, z1 - z0),
    );
  }

  /** Set cracking progress on target block (progress: 0..1, null = clear) */
  setBreakProgress(hit: Hit | null, progress: number | null): void {
    if (!hit || progress === null || progress < 0) {
      this.crackMesh.visible = false;
      return;
    }
    const [x0, y0, z0, x1, y1, z1] = hit.box ?? DEFAULT_UNIT_BOX;
    const stage = Math.min(9, Math.floor(progress * 10));
    this.crackMesh.visible = true;
    this.crackMesh.position.set(
      hit.x + (x0 + x1) * 0.5,
      hit.y + (y0 + y1) * 0.5,
      hit.z + (z0 + z1) * 0.5,
    );
    this.crackMesh.scale.set(
      Math.max(0.05, x1 - x0),
      Math.max(0.05, y1 - y0),
      Math.max(0.05, z1 - z0),
    );
    const mat = this.crackMaterials[stage];
    if (mat) {
      this.crackMesh.material = mat;
    }
  }

  /** Render cracking overlays for blocks currently being broken by remote players or MCP. */
  setRemoteCracks(cracks: ReadonlyArray<{ x: number; y: number; z: number; progress: number }>): void {
    const count = Math.min(cracks.length, 32);
    while (this.remoteCrackMeshes.length < count) {
      const mesh = new THREE.Mesh(this.crackMesh.geometry, this.crackMaterials[0]);
      mesh.visible = false;
      this.group.add(mesh);
      this.remoteCrackMeshes.push(mesh);
    }
    for (let i = 0; i < this.remoteCrackMeshes.length; i++) {
      const mesh = this.remoteCrackMeshes[i]!;
      if (i >= count) {
        mesh.visible = false;
        continue;
      }
      const c = cracks[i]!;
      const stage = Math.min(9, Math.max(0, Math.floor(c.progress * 10)));
      mesh.visible = true;
      mesh.position.set(c.x + 0.5, c.y + 0.5, c.z + 0.5);
      mesh.scale.set(1, 1, 1);
      const mat = this.crackMaterials[stage];
      if (mat) mesh.material = mat;
    }
  }

  update(dt: number): void {
    this.particles.update(dt);
    this.cloudTex.offset.x = (this.cloudTex.offset.x + dt * 0.004) % 1;
    this.animTimer += dt;
    if (this.animTimer >= 0.1) {
      this.animTimer = 0;
      for (const strip of animatedStrips.values()) {
        strip.frame = (strip.frame + 1) % strip.frames;
        strip.texture.offset.y = (strip.frames - 1 - strip.frame) / strip.frames;
      }
    }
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
    for (const mesh of this.remoteCrackMeshes) {
      this.group.remove(mesh);
    }
    this.remoteCrackMeshes.length = 0;
    for (const m of this.crackMaterials) m.dispose();

    this.particles.dispose();

    this.sunMesh.geometry.dispose();
    (this.sunMesh.material as THREE.Material).dispose();
    this.moonMesh.geometry.dispose();
    (this.moonMesh.material as THREE.Material).dispose();
    this.moonTex.dispose();
    this.starPoints.geometry.dispose();
    (this.starPoints.material as THREE.Material).dispose();
    this.cloudMesh.geometry.dispose();
    (this.cloudMesh.material as THREE.Material).dispose();
    this.cloudTex.dispose();
  }
}
