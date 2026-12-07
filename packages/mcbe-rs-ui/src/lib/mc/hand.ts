import * as THREE from "three";
import { AIR, BLOCKS, blockByName, type BlockId } from "./blocks";
import {
  isCatalogBlockName,
  resolveAnyTexturePath,
  resolveBlockVisual,
  type ResolvedBlockVisual,
} from "./blockVisuals";
import { applySkinUV } from "./skin";

export class FirstPersonHand {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  private root = new THREE.Group();
  private itemGroup = new THREE.Group();
  private armMesh: THREE.Mesh | null = null;
  private armMat: THREE.MeshLambertMaterial | null = null;
  private sleeveMat: THREE.MeshLambertMaterial | null = null;
  private sleeveMesh: THREE.Mesh | null = null;
  private armSkinTex: THREE.Texture | null = null;
  private armSkinUrl = "";
  private blockMesh: THREE.Mesh | null = null;
  private spriteMesh: THREE.Mesh | null = null;

  private currentBlockId: BlockId = 1;
  private currentItemKey = "";
  private equipProgress = 1; // 1 = fully equipped, 0 = retracted
  private swingProgress = 1; // 0..1
  private isSwinging = false;
  private bobPhase = 0;

  // Base transforms
  private readonly baseX = 0.32;
  private readonly baseY = -0.26;
  private readonly baseZ = -0.48;

  constructor() {
    this.camera = new THREE.PerspectiveCamera(54, 1, 0.01, 10);
    this.camera.position.set(0, 0, 0);

    // Warm Bedrock-style hand lighting
    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    this.scene.add(amb);

    const dir = new THREE.DirectionalLight(0xffffff, 1.1);
    dir.position.set(1, 2, 1);
    this.scene.add(dir);

    this.root.add(this.itemGroup);
    this.scene.add(this.root);

    this.createSteveArm();
    this.setBlock(1);
  }

  private createSteveArm() {
    // Crisp Minecraft 4x12x4 boxy arm (square 0.18x0.18 cross-section extended to 0.54 length)
    const geo = new THREE.BoxGeometry(0.18, 0.54, 0.18);
    applySkinUV(geo, { size: [4, 12, 4], base: [40, 16] }, false);
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, alphaTest: 0.5 });

    const sleeveGeo = new THREE.BoxGeometry(0.198, 0.558, 0.198);
    applySkinUV(sleeveGeo, { size: [4, 12, 4], base: [40, 32] }, false);
    const sleeveMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      alphaTest: 0.5,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const sleeveMesh = new THREE.Mesh(sleeveGeo, sleeveMat);
    sleeveMesh.visible = false;

    this.armMat = mat;
    this.sleeveMat = sleeveMat;
    this.sleeveMesh = sleeveMesh;
    this.armMesh = new THREE.Mesh(geo, mat);
    this.armMesh.add(sleeveMesh);
    this.armMesh.position.set(0.06, -0.14, 0.06);
    this.armMesh.rotation.set(-0.95, 0.42, 0.52);
    this.armMesh.visible = false;
    this.itemGroup.add(this.armMesh);
    this.setSkinUrl("/mc-textures/entity/droidprod.png");
  }

  setSlimArms(slim: boolean) {
    if (this.armMesh) {
      this.armMesh.scale.x = slim ? 0.75 : 1.0;
    }
  }

  setSkinUrl(url: string) {
    const nextUrl = url || "/mc-textures/entity/droidprod.png";
    if (nextUrl === this.armSkinUrl || !this.armMat || !this.sleeveMat || !this.sleeveMesh) return;
    this.armSkinUrl = nextUrl;
    const mat = this.armMat;
    const sleeveMat = this.sleeveMat;
    const sleeveMesh = this.sleeveMesh;
    new THREE.TextureLoader().load(nextUrl, (tex) => {
      if (this.armSkinUrl !== nextUrl) {
        tex.dispose();
        return;
      }
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      this.armSkinTex?.dispose();
      this.armSkinTex = tex;
      mat.map = tex;
      mat.needsUpdate = true;
      const legacy = tex.image?.height === tex.image?.width / 2;
      if (!legacy) {
        sleeveMat.map = tex;
        sleeveMat.needsUpdate = true;
        sleeveMesh.visible = true;
      } else {
        sleeveMesh.visible = false;
      }
    });
  }

  /** Equip either a 3D block or a 2D Bedrock item sprite (or empty Steve arm). */
  setHeldItem(itemName?: string | null, blockName?: string | null) {
    const blockId = blockByName(blockName ?? itemName ?? undefined);
    const candidateBlock = blockName ?? itemName;
    if (candidateBlock && isCatalogBlockName(candidateBlock) && !/(?:_door|_bed|_sign|banner|cake|campfire|cauldron|brewing_stand|flower_pot|hopper|repeater|comparator|item_frame|candle)$/.test(candidateBlock.replace(/^minecraft:/, ""))) {
      const key = `block:${candidateBlock}`;
      if (key === this.currentItemKey && this.blockMesh) return;
      this.setVisualBlock(resolveBlockVisual(candidateBlock), key);
      return;
    }
    if (blockId !== AIR) {
      this.setBlock(blockId);
      return;
    }
    const key = itemName ?? "";
    if (key === this.currentItemKey && (key === "" || this.spriteMesh)) return;
    this.currentItemKey = key;
    this.currentBlockId = AIR;
    this.equipProgress = 0;
    this.disposeBlock();
    this.disposeSprite();

    const texUrl = resolveAnyTexturePath(itemName, blockName);
    if (!texUrl) {
      if (this.armMesh) this.armMesh.visible = true;
      return;
    }
    if (this.armMesh) this.armMesh.visible = false;

    const geo = new THREE.PlaneGeometry(0.32, 0.32);
    const mat = new THREE.MeshBasicMaterial({
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
      color: 0xffffff,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0.02, 0.03, 0.02);
    mesh.rotation.set(-0.2, -0.75, 0.15);
    mesh.visible = false;
    this.spriteMesh = mesh;
    this.itemGroup.add(mesh);

    new THREE.TextureLoader().load(
      texUrl,
      (tex) => {
        if (this.spriteMesh !== mesh) {
          tex.dispose();
          return;
        }
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        mat.map = tex;
        mat.needsUpdate = true;
        mesh.visible = true;
      },
      undefined,
      () => {
        if (this.spriteMesh === mesh) {
          this.disposeSprite();
          if (this.armMesh) this.armMesh.visible = true;
        }
      },
    );
  }

  setBlock(id: BlockId) {
    if (!this.currentItemKey && this.currentBlockId === id && !this.spriteMesh && (id === 0 || this.blockMesh)) return;
    this.currentBlockId = id;
    this.currentItemKey = "";
    this.equipProgress = 0;

    this.disposeBlock();
    this.disposeSprite();

    if (id === 0) {
      if (this.armMesh) this.armMesh.visible = true;
      return;
    }

    if (this.armMesh) this.armMesh.visible = false;

    const def = BLOCKS[id];
    if (!def) return;

    const height =
      def.renderKind === "slab_bottom" || def.renderKind === "slab_top"
        ? 0.12
        : def.renderKind === "path"
          ? 0.22
          : 0.24;
    const geo = new THREE.BoxGeometry(0.24, height, 0.24);
    const loader = new THREE.TextureLoader();

    const texNames = [
      def.textures[1],
      def.textures[1],
      def.textures[0],
      def.textures[2],
      def.textures[1],
      def.textures[1],
    ];

    const materials: THREE.MeshLambertMaterial[] = texNames.map((texName) => {
      const [r, g, b] = def.color;
      const material = new THREE.MeshLambertMaterial({
        color: new THREE.Color(r / 255, g / 255, b / 255),
        transparent: Boolean(def.transparent) || id === 9 || id === 15,
        opacity: id === 9 ? 0.45 : id === 15 ? 0.78 : 1,
        alphaTest: def.alphaTest || id === 7 ? 0.5 : 0,
        depthWrite: id !== 9 && id !== 15,
      });
      if (!texName) return material;
      const path = texName.split("/").map(encodeURIComponent).join("/");
      loader.load(`/mc-textures/blocks/${path}.png`, (tex) => {
        if (this.blockMesh?.material !== materials) {
          tex.dispose();
          return;
        }
        const img = tex.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height && img.height > img.width && img.height % img.width === 0) {
          const frames = Math.floor(img.height / img.width);
          tex.repeat.set(1, 1 / frames);
          tex.offset.set(0, (frames - 1) / frames);
        }
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        material.map = tex;
        const tint = def.tint;
        if (tint) {
          material.color.setRGB(tint[0] / 255, tint[1] / 255, tint[2] / 255);
        } else {
          material.color.set(0xffffff);
        }
        material.needsUpdate = true;
      });
      return material;
    });

    this.blockMesh = new THREE.Mesh(geo, materials);
    this.blockMesh.position.set(0.02, 0, 0);
    this.blockMesh.rotation.set(0.35, -0.65, 0.15);
    this.itemGroup.add(this.blockMesh);
  }

  private setVisualBlock(visual: ResolvedBlockVisual, key: string) {
    this.currentBlockId = AIR;
    this.currentItemKey = key;
    this.equipProgress = 0;
    this.disposeBlock();
    this.disposeSprite();
    if (this.armMesh) this.armMesh.visible = false;

    const firstBox = visual.boxes?.[0];
    const height = firstBox ? Math.max(0.05, Math.min(0.24, (firstBox[4] - firstBox[1]) * 0.24)) : 0.24;
    const geo = new THREE.BoxGeometry(0.24, height, 0.24);
    const loader = new THREE.TextureLoader();
    const [up, down, south, north, east, west] = visual.faceTextures;
    const texNames = [east, west, up, down, south, north];
    const materials: THREE.MeshLambertMaterial[] = texNames.map((texName) => {
      const tint = visual.tint ?? [200, 200, 200];
      const material = new THREE.MeshLambertMaterial({
        color: new THREE.Color(tint[0] / 255, tint[1] / 255, tint[2] / 255),
        transparent: visual.transparent,
        alphaTest: visual.alphaTest ? 0.5 : 0,
        depthWrite: !visual.transparent,
      });
      if (!texName) return material;
      const path = texName.split("/").map(encodeURIComponent).join("/");
      loader.load(`/mc-textures/blocks/${path}.png`, (tex) => {
        if (this.blockMesh?.material !== materials) {
          tex.dispose();
          return;
        }
        const img = tex.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height && img.height > img.width && img.height % img.width === 0) {
          const frames = Math.floor(img.height / img.width);
          tex.repeat.set(1, 1 / frames);
          tex.offset.set(0, (frames - 1) / frames);
        }
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        material.map = tex;
        material.color.set(
          visual.tint ? new THREE.Color(visual.tint[0] / 255, visual.tint[1] / 255, visual.tint[2] / 255) : 0xffffff,
        );
        material.needsUpdate = true;
      });
      return material;
    });

    this.blockMesh = new THREE.Mesh(geo, materials);
    this.blockMesh.position.set(0.02, 0, 0);
    this.blockMesh.rotation.set(0.35, -0.65, 0.15);
    this.itemGroup.add(this.blockMesh);
  }

  /** Trigger Minecraft punch / arm swing animation */
  swing() {
    this.isSwinging = true;
    this.swingProgress = 0;
  }

  resize(w: number, h: number) {
    this.camera.aspect = w / Math.max(h, 1);
    this.camera.updateProjectionMatrix();
  }

  update(dt: number, isMoving: boolean, isSprinting: boolean) {
    if (this.equipProgress < 1) {
      this.equipProgress = Math.min(1, this.equipProgress + dt * 5);
    }

    if (isMoving) {
      this.bobPhase += dt * (isSprinting ? 14 : 9.5);
    } else {
      this.bobPhase += dt * 2;
    }

    const bobX = Math.sin(this.bobPhase) * (isMoving ? 0.016 : 0.003);
    const bobY = Math.abs(Math.sin(this.bobPhase)) * (isMoving ? 0.016 : 0.003);

    let swingSin = 0;
    if (this.isSwinging) {
      this.swingProgress += dt * 4.2;
      if (this.swingProgress >= 1) {
        this.swingProgress = 1;
        this.isSwinging = false;
      }
      swingSin = Math.sin(this.swingProgress * Math.PI);
    }

    const equipOffset = (1 - this.equipProgress) * -0.35;

    this.root.position.x = this.baseX + bobX - swingSin * 0.08;
    this.root.position.y = this.baseY + bobY + equipOffset - swingSin * 0.12;
    this.root.position.z = this.baseZ + swingSin * 0.1;

    this.root.rotation.x = swingSin * 0.75;
    this.root.rotation.y = -swingSin * 0.45;
    this.root.rotation.z = swingSin * 0.35;
  }

  render(renderer: { autoClear: boolean; clearDepth(): void; render(scene: THREE.Scene, camera: THREE.Camera): void }) {
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(this.scene, this.camera);
    renderer.autoClear = true;
  }

  private disposeBlock() {
    const mesh = this.blockMesh;
    if (!mesh) return;
    this.blockMesh = null;
    this.itemGroup.remove(mesh);
    mesh.geometry.dispose();
    const materials = mesh.material as THREE.MeshLambertMaterial[];
    for (const material of materials) {
      material.map?.dispose();
      material.dispose();
    }
  }

  private disposeSprite() {
    const mesh = this.spriteMesh;
    if (!mesh) return;
    this.spriteMesh = null;
    this.itemGroup.remove(mesh);
    mesh.geometry.dispose();
    const mat = mesh.material as THREE.MeshBasicMaterial;
    mat.map?.dispose();
    mat.dispose();
  }

  dispose() {
    this.disposeBlock();
    this.disposeSprite();
    if (this.armMesh) {
      this.armMesh.geometry.dispose();
      (this.armMesh.material as THREE.Material).dispose();
      this.itemGroup.remove(this.armMesh);
      this.armMesh = null;
    }
  }
}
