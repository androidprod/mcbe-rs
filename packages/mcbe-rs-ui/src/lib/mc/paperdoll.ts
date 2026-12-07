import * as THREE from "three";
import { applySkinUV, type SkinPart } from "./skin";
import { armorTextureInfo, type ArmorSlotName } from "./actorSkins";
import { itemTexturePath } from "./blocks";

const ARMOR_SLOT_NAMES: readonly ArmorSlotName[] = ["head", "torso", "legs", "feet"];

export type PaperDollState = {
  isMoving: boolean;
  isSprinting: boolean;
  isSneaking: boolean;
  isOnGround: boolean;
  isSwinging: boolean;
  pitch?: number;
  isSwimming?: boolean;
  isGliding?: boolean;
};

export class PaperDollRenderer {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;

  private head: THREE.Group;
  private body: THREE.Group;
  private leftArm: THREE.Group;
  private rightArm: THREE.Group;
  private leftLeg: THREE.Group;
  private rightLeg: THREE.Group;
  private modelRoot: THREE.Group;

  private walkPhase = 0;
  private swingPhase = 0;
  private sneakBlend = 0;
  private opacity = 0;
  private targetOpacity = 0;
  private disposed = false;
  private skinTexture: THREE.Texture | null = null;
  private skinMat!: THREE.MeshLambertMaterial;
  private overlayMat!: THREE.MeshLambertMaterial;
  private baseParts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart])[] = [];
  private layer2Parts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart, boolean])[] = [];
  private skinUrl = "";
  private readonly materials = new Set<THREE.Material>();
  private readonly armorTextures = new Map<string, THREE.Texture>();
  private readonly itemTextures = new Map<string, THREE.Texture>();
  private armorSlotMats: Record<ArmorSlotName, THREE.MeshLambertMaterial>;
  private armorSlotMeshes: Record<ArmorSlotName, THREE.Mesh[]>;
  private elytraMeshes: THREE.Mesh[] = [];
  private rightHandItem: THREE.Mesh;
  private leftHandItem: THREE.Mesh;
  private rightHandMat: THREE.MeshLambertMaterial;
  private leftHandMat: THREE.MeshLambertMaterial;
  private armorKey = "";
  private heldKey = "";

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
    });
    this.renderer.setSize(canvas.clientWidth || 70, canvas.clientHeight || 100, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(28, (canvas.clientWidth || 70) / (canvas.clientHeight || 100), 0.1, 20);
    this.camera.position.set(0, 0.2, 4.4);
    this.camera.lookAt(0, 0, 0);

    const amb = new THREE.AmbientLight(0xffffff, 0.95);
    this.scene.add(amb);
    const dir = new THREE.DirectionalLight(0xffffff, 0.95);
    dir.position.set(1.5, 3, 2);
    this.scene.add(dir);

    this.modelRoot = new THREE.Group();
    this.modelRoot.position.set(0, -0.15, 0);
    // Slight Bedrock paper doll diagonal angle
    this.modelRoot.rotation.y = 0.28;
    this.scene.add(this.modelRoot);

    // Render fallback colors until the skin atlas is ready.
    const skinMat = new THREE.MeshLambertMaterial({ alphaTest: 0.5 });
    const overlayMat = new THREE.MeshLambertMaterial({
      alphaTest: 0.5,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const tealMat = new THREE.MeshLambertMaterial({ color: 0x00a8aa });
    const blueMat = new THREE.MeshLambertMaterial({ color: 0x2e357d });
    const skinColorMat = new THREE.MeshLambertMaterial({ color: 0xdb9a76 });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x4a3219 });
    for (const material of [skinMat, overlayMat, tealMat, blueMat, skinColorMat, hairMat]) {
      this.materials.add(material);
    }

    // Head (0.38 x 0.38 x 0.38)
    this.head = new THREE.Group();
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), [
      skinColorMat, skinColorMat, hairMat, skinColorMat, skinColorMat, hairMat,
    ]);
    headMesh.position.y = 0.2;
    this.head.position.y = 0.6;
    this.head.add(headMesh);
    this.modelRoot.add(this.head);

    // Body (0.38 x 0.56 x 0.2)
    this.body = new THREE.Group();
    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.2), tealMat);
    this.body.position.y = 0.3;
    this.body.add(bodyMesh);
    this.modelRoot.add(this.body);

    // Right Arm
    this.rightArm = new THREE.Group();
    this.rightArm.position.set(-0.29, 0.54, 0);
    const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.56, 0.19), skinColorMat);
    rArmMesh.position.y = -0.24;
    this.rightArm.add(rArmMesh);
    this.modelRoot.add(this.rightArm);

    // Left Arm
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(0.29, 0.54, 0);
    const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.56, 0.19), skinColorMat);
    lArmMesh.position.y = -0.24;
    this.leftArm.add(lArmMesh);
    this.modelRoot.add(this.leftArm);

    // Right Leg
    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(-0.1, 0.02, 0);
    const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.58, 0.19), blueMat);
    rLegMesh.position.y = -0.26;
    this.rightLeg.add(rLegMesh);
    this.modelRoot.add(this.rightLeg);

    // Left Leg
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(0.1, 0.02, 0);
    const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.58, 0.19), blueMat);
    lLegMesh.position.y = -0.26;
    this.leftLeg.add(lLegMesh);
    this.modelRoot.add(this.leftLeg);

    // Skin Layer 2 overlays
    const hat = new THREE.Mesh(new THREE.BoxGeometry(0.425, 0.425, 0.425), overlayMat);
    hat.position.copy(headMesh.position);
    hat.visible = false;
    this.head.add(hat);

    const overlay = (part: THREE.Mesh<THREE.BoxGeometry>, padding: number) => {
      const { width, height, depth } = part.geometry.parameters;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width + padding, height + padding, depth + padding), overlayMat);
      mesh.position.copy(part.position);
      mesh.visible = false;
      part.parent?.add(mesh);
      return mesh;
    };
    const baseParts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart])[] = [
      [headMesh, { size: [8, 8, 8], base: [0, 0] }],
      [bodyMesh, { size: [8, 12, 4], base: [16, 16] }],
      [rArmMesh, { size: [4, 12, 4], base: [40, 16] }],
      [lArmMesh, { size: [4, 12, 4], base: [32, 48], legacyMirror: [40, 16] }],
      [rLegMesh, { size: [4, 12, 4], base: [0, 16] }],
      [lLegMesh, { size: [4, 12, 4], base: [16, 48], legacyMirror: [0, 16] }],
    ];
    const layer2Parts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart, boolean])[] = [
      [hat, { size: [8, 8, 8], base: [32, 0] }, false],
      [overlay(bodyMesh, 0.026), { size: [8, 12, 4], base: [16, 32] }, true],
      [overlay(rArmMesh, 0.026), { size: [4, 12, 4], base: [40, 32] }, true],
      [overlay(lArmMesh, 0.026), { size: [4, 12, 4], base: [48, 48] }, true],
      [overlay(rLegMesh, 0.026), { size: [4, 12, 4], base: [0, 32] }, true],
      [overlay(lLegMesh, 0.026), { size: [4, 12, 4], base: [0, 48] }, true],
    ];

    // 3D Armor meshes matching LocalAvatar & Bedrock 64x32 armor atlas
    const makeArmorMat = () => {
      const m = new THREE.MeshLambertMaterial({
        alphaTest: 0.5,
        transparent: true,
        side: THREE.DoubleSide,
      });
      this.materials.add(m);
      return m;
    };
    this.armorSlotMats = {
      head: makeArmorMat(),
      torso: makeArmorMat(),
      legs: makeArmorMat(),
      feet: makeArmorMat(),
    };

    const helmetMesh = new THREE.Mesh(new THREE.BoxGeometry(0.455, 0.455, 0.455), this.armorSlotMats.head);
    helmetMesh.position.copy(headMesh.position);
    applySkinUV(helmetMesh.geometry, { size: [8, 8, 8], base: [0, 0] }, true);
    helmetMesh.visible = false;
    this.head.add(helmetMesh);

    const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.62, 0.265), this.armorSlotMats.torso);
    chestMesh.position.copy(bodyMesh.position);
    applySkinUV(chestMesh.geometry, { size: [8, 12, 4], base: [16, 16] }, true);
    chestMesh.visible = false;
    this.body.add(chestMesh);

    const rShoulderMesh = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.62, 0.25), this.armorSlotMats.torso);
    rShoulderMesh.position.copy(rArmMesh.position);
    applySkinUV(rShoulderMesh.geometry, { size: [4, 12, 4], base: [40, 16] }, true);
    rShoulderMesh.visible = false;
    this.rightArm.add(rShoulderMesh);

    const lShoulderMesh = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.62, 0.25), this.armorSlotMats.torso);
    lShoulderMesh.position.copy(lArmMesh.position);
    applySkinUV(lShoulderMesh.geometry, { size: [4, 12, 4], base: [40, 16], legacyMirror: [40, 16] }, true);
    lShoulderMesh.visible = false;
    this.leftArm.add(lShoulderMesh);

    const elytraLeft = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.74, 0.07), this.armorSlotMats.torso);
    elytraLeft.position.set(0.15, -0.06, -0.15);
    elytraLeft.rotation.z = 0.18;
    elytraLeft.rotation.x = -0.14;
    applySkinUV(elytraLeft.geometry, { size: [10, 20, 2], base: [22, 0] }, true);
    elytraLeft.visible = false;
    const elytraRight = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.74, 0.07), this.armorSlotMats.torso);
    elytraRight.position.set(-0.15, -0.06, -0.15);
    elytraRight.rotation.z = -0.18;
    elytraRight.rotation.x = -0.14;
    applySkinUV(elytraRight.geometry, { size: [10, 20, 2], base: [22, 0], legacyMirror: [22, 0] }, true);
    elytraRight.visible = false;
    this.body.add(elytraLeft, elytraRight);
    this.elytraMeshes = [elytraLeft, elytraRight];

    const waistMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.59, 0.24), this.armorSlotMats.legs);
    waistMesh.position.copy(bodyMesh.position);
    applySkinUV(waistMesh.geometry, { size: [8, 12, 4], base: [16, 16] }, true);
    waistMesh.visible = false;
    this.body.add(waistMesh);

    const rLeggingMesh = new THREE.Mesh(new THREE.BoxGeometry(0.228, 0.60, 0.228), this.armorSlotMats.legs);
    rLeggingMesh.position.copy(rLegMesh.position);
    applySkinUV(rLeggingMesh.geometry, { size: [4, 12, 4], base: [0, 16] }, true);
    rLeggingMesh.visible = false;
    this.rightLeg.add(rLeggingMesh);

    const lLeggingMesh = new THREE.Mesh(new THREE.BoxGeometry(0.228, 0.60, 0.228), this.armorSlotMats.legs);
    lLeggingMesh.position.copy(lLegMesh.position);
    applySkinUV(lLeggingMesh.geometry, { size: [4, 12, 4], base: [0, 16], legacyMirror: [0, 16] }, true);
    lLeggingMesh.visible = false;
    this.leftLeg.add(lLeggingMesh);

    const rBootMesh = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.61, 0.25), this.armorSlotMats.feet);
    rBootMesh.position.copy(rLegMesh.position);
    applySkinUV(rBootMesh.geometry, { size: [4, 12, 4], base: [0, 16] }, true);
    rBootMesh.visible = false;
    this.rightLeg.add(rBootMesh);

    const lBootMesh = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.61, 0.25), this.armorSlotMats.feet);
    lBootMesh.position.copy(lLegMesh.position);
    applySkinUV(lBootMesh.geometry, { size: [4, 12, 4], base: [0, 16], legacyMirror: [0, 16] }, true);
    lBootMesh.visible = false;
    this.leftLeg.add(lBootMesh);

    this.armorSlotMeshes = {
      head: [helmetMesh],
      torso: [chestMesh, rShoulderMesh, lShoulderMesh],
      legs: [waistMesh, rLeggingMesh, lLeggingMesh],
      feet: [rBootMesh, lBootMesh],
    };

    // Held main-hand & offhand item planes
    this.rightHandMat = new THREE.MeshLambertMaterial({ alphaTest: 0.5, transparent: true, side: THREE.DoubleSide });
    this.leftHandMat = new THREE.MeshLambertMaterial({ alphaTest: 0.5, transparent: true, side: THREE.DoubleSide });
    this.materials.add(this.rightHandMat);
    this.materials.add(this.leftHandMat);

    this.rightHandItem = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), this.rightHandMat);
    this.rightHandItem.position.set(-0.02, -0.46, 0.16);
    this.rightHandItem.rotation.set(-Math.PI / 4, Math.PI / 2, 0);
    this.rightHandItem.visible = false;
    this.rightArm.add(this.rightHandItem);

    this.leftHandItem = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), this.leftHandMat);
    this.leftHandItem.position.set(0.02, -0.46, 0.16);
    this.leftHandItem.rotation.set(-Math.PI / 4, -Math.PI / 2, 0);
    this.leftHandItem.visible = false;
    this.leftArm.add(this.leftHandItem);

    this.skinMat = skinMat;
    this.overlayMat = overlayMat;
    this.baseParts = baseParts;
    this.layer2Parts = layer2Parts;
    this.setSkinUrl("/mc-textures/entity/droidprod.png");
  }

  setSlimArms(slim: boolean): void {
    const scaleX = slim ? 0.75 : 1.0;
    this.leftArm.scale.x = scaleX;
    this.rightArm.scale.x = scaleX;
    this.leftArm.position.x = slim ? 0.266 : 0.29;
    this.rightArm.position.x = slim ? -0.266 : -0.29;
  }

  setSkinUrl(url: string): void {
    const nextUrl = url || "/mc-textures/entity/droidprod.png";
    if (nextUrl === this.skinUrl) return;
    this.skinUrl = nextUrl;
    const loader = new THREE.TextureLoader();
    loader.load(nextUrl, (tex) => {
      if (this.disposed || this.skinUrl !== nextUrl) {
        tex.dispose();
        return;
      }
      const { width, height } = tex.image;
      if (width !== height && width !== height * 2) {
        tex.dispose();
        return;
      }
      const legacy = width === height * 2;
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      this.skinTexture?.dispose();
      this.skinTexture = tex;
      this.skinMat.map = tex;
      this.skinMat.needsUpdate = true;
      this.overlayMat.map = tex;
      this.overlayMat.needsUpdate = true;
      for (const [mesh, part] of this.baseParts) {
        applySkinUV(mesh.geometry, part, legacy);
        mesh.material = this.skinMat;
        mesh.visible = true;
      }
      for (const [mesh, part, modernOnly] of this.layer2Parts) {
        if (legacy && modernOnly) {
          mesh.visible = false;
          continue;
        }
        applySkinUV(mesh.geometry, part, legacy);
        mesh.material = this.overlayMat;
        mesh.visible = true;
      }
    });
  }

  setArmor(armorItems?: (string | null | undefined)[]): void {
    const key = ARMOR_SLOT_NAMES.map((_, i) => armorItems?.[i] ?? "").join("|");
    if (key === this.armorKey) return;
    this.armorKey = key;

    for (let i = 0; i < ARMOR_SLOT_NAMES.length; i++) {
      const slot = ARMOR_SLOT_NAMES[i];
      const item = armorItems?.[i];
      const info = item ? armorTextureInfo(item, slot) : undefined;
      const mat = this.armorSlotMats[slot];
      const meshes = this.armorSlotMeshes[slot];
      if (!info) {
        for (const m of meshes) m.visible = false;
        if (slot === "torso") {
          for (const w of this.elytraMeshes) w.visible = false;
        }
        continue;
      }
      mat.color.setHex(info.isLeather ? 0xa06540 : 0xffffff);
      const showMeshes = () => {
        if (slot === "torso" && info.isElytra) {
          for (const m of meshes) m.visible = false;
          for (const w of this.elytraMeshes) w.visible = true;
        } else {
          for (const m of meshes) m.visible = true;
          if (slot === "torso") {
            for (const w of this.elytraMeshes) w.visible = false;
          }
        }
      };
      const cached = this.armorTextures.get(info.texture);
      if (cached) {
        mat.map = cached;
        mat.needsUpdate = true;
        showMeshes();
      } else {
        new THREE.TextureLoader().load(info.texture, (tex) => {
          if (this.disposed) {
            tex.dispose();
            return;
          }
          tex.magFilter = THREE.NearestFilter;
          tex.minFilter = THREE.NearestFilter;
          tex.colorSpace = THREE.SRGBColorSpace;
          this.armorTextures.set(info.texture, tex);
          if (this.armorKey === key) {
            mat.map = tex;
            mat.needsUpdate = true;
            showMeshes();
          }
        });
      }
    }
  }

  setHeldItems(
    mainHand?: { name?: string | null; block_name?: string | null } | null,
    offhand?: { name?: string | null; block_name?: string | null } | null,
  ): void {
    const mainPath = mainHand ? itemTexturePath(mainHand.name, mainHand.block_name) : null;
    const offPath = offhand ? itemTexturePath(offhand.name, offhand.block_name) : null;
    const key = `${mainPath ?? ""}|${offPath ?? ""}`;
    if (key === this.heldKey) return;
    this.heldKey = key;

    const applyHand = (
      path: string | null,
      mesh: THREE.Mesh,
      mat: THREE.MeshLambertMaterial,
    ) => {
      if (!path) {
        mesh.visible = false;
        return;
      }
      const cached = this.itemTextures.get(path);
      if (cached) {
        mat.map = cached;
        mat.needsUpdate = true;
        mesh.visible = true;
      } else {
        new THREE.TextureLoader().load(path, (tex) => {
          if (this.disposed) {
            tex.dispose();
            return;
          }
          tex.magFilter = THREE.NearestFilter;
          tex.minFilter = THREE.NearestFilter;
          tex.colorSpace = THREE.SRGBColorSpace;
          this.itemTextures.set(path, tex);
          if (this.heldKey === key) {
            mat.map = tex;
            mat.needsUpdate = true;
            mesh.visible = true;
          }
        });
      }
    };
    applyHand(mainPath, this.rightHandItem, this.rightHandMat);
    applyHand(offPath, this.leftHandItem, this.leftHandMat);
  }

  update(dt: number, state: PaperDollState) {
    const active =
      state.isMoving ||
      state.isSprinting ||
      state.isSneaking ||
      !state.isOnGround ||
      state.isSwinging ||
      Boolean(state.isSwimming) ||
      Boolean(state.isGliding);
    this.targetOpacity = active ? 1 : 0.45;
    this.opacity += (this.targetOpacity - this.opacity) * Math.min(1, dt * 7);

    // Animate walking
    if (state.isMoving) {
      this.walkPhase += dt * (state.isSprinting ? 14 : 9);
    } else {
      // Return gently to rest pose
      this.walkPhase = this.walkPhase % (Math.PI * 2);
      this.walkPhase += (0 - this.walkPhase) * Math.min(1, dt * 5);
    }

    const legAngle = Math.sin(this.walkPhase) * (state.isSprinting ? 0.85 : 0.55);
    this.leftLeg.rotation.x = legAngle;
    this.rightLeg.rotation.x = -legAngle;
    this.leftArm.rotation.x = -legAngle * 0.8;
    this.rightArm.rotation.x = legAngle * 0.8;

    const headPitch = typeof state.pitch === "number" ? Math.max(-0.8, Math.min(0.8, -state.pitch * 0.6)) : 0;
    const sneakTarget = state.isSneaking && !state.isSwimming && !state.isGliding ? 1 : 0;
    this.sneakBlend += (sneakTarget - this.sneakBlend) * Math.min(1, dt * 16);
    const sb = this.sneakBlend;

    // Swimming / Gliding / Minecraft-style Sneaking / Sprinting pose
    if (state.isSwimming || state.isGliding) {
      this.modelRoot.position.y = -0.15;
      this.modelRoot.rotation.x = 1.05;
      this.body.rotation.x = 0;
      this.body.position.set(0, 0.3, 0);
      this.head.rotation.x = -0.65 + headPitch * 0.5;
      this.head.position.set(0, 0.6, 0);
      this.leftArm.position.y = 0.54;
      this.leftArm.position.z = 0;
      this.rightArm.position.y = 0.54;
      this.rightArm.position.z = 0;
      this.leftLeg.position.y = 0.02;
      this.leftLeg.position.z = 0;
      this.rightLeg.position.y = 0.02;
      this.rightLeg.position.z = 0;
    } else if (sb > 0.01) {
      this.modelRoot.rotation.x = 0;
      this.modelRoot.position.y = -0.15;
      this.body.rotation.x = 0.38 * sb;
      this.body.position.set(0, 0.3 - 0.05 * sb, -0.04 * sb);
      this.head.rotation.x = headPitch;
      this.head.position.set(0, 0.6 - 0.12 * sb, 0.09 * sb);
      this.leftArm.position.y = 0.54 - 0.10 * sb;
      this.leftArm.position.z = 0.06 * sb;
      this.rightArm.position.y = 0.54 - 0.10 * sb;
      this.rightArm.position.z = 0.06 * sb;
      this.leftArm.rotation.x -= 0.28 * sb;
      this.rightArm.rotation.x -= 0.28 * sb;
      this.leftLeg.position.y = 0.02 - 0.02 * sb;
      this.leftLeg.position.z = -0.06 * sb;
      this.rightLeg.position.y = 0.02 - 0.02 * sb;
      this.rightLeg.position.z = -0.06 * sb;
    } else if (state.isSprinting) {
      // Sprint lean forward
      this.modelRoot.rotation.x = 0;
      this.modelRoot.position.y = -0.15;
      this.body.rotation.x = 0.2;
      this.body.position.set(0, 0.3, 0);
      this.head.rotation.x = -0.1 + headPitch;
      this.head.position.set(0, 0.6, 0.05);
      this.leftArm.position.y = 0.54;
      this.leftArm.position.z = 0;
      this.rightArm.position.y = 0.54;
      this.rightArm.position.z = 0;
      this.leftLeg.position.y = 0.02;
      this.leftLeg.position.z = 0;
      this.rightLeg.position.y = 0.02;
      this.rightLeg.position.z = 0;
    } else {
      this.modelRoot.rotation.x = 0;
      this.modelRoot.position.y = -0.15;
      this.body.rotation.x = 0;
      this.body.position.set(0, 0.3, 0);
      this.head.rotation.x = headPitch;
      this.head.position.set(0, 0.6, 0);
      this.leftArm.position.y = 0.54;
      this.leftArm.position.z = 0;
      this.rightArm.position.y = 0.54;
      this.rightArm.position.z = 0;
      this.leftLeg.position.y = 0.02;
      this.leftLeg.position.z = 0;
      this.rightLeg.position.y = 0.02;
      this.rightLeg.position.z = 0;
    }

    // Punch swing
    if (state.isSwinging) {
      this.swingPhase += dt * 8;
      const s = Math.sin(Math.min(Math.PI, this.swingPhase));
      this.rightArm.rotation.x = -s * 1.2;
      this.rightArm.rotation.y = -s * 0.4;
      if (this.swingPhase >= Math.PI) {
        this.swingPhase = 0;
      }
    } else {
      this.swingPhase = 0;
      this.rightArm.rotation.y = 0;
    }

    this.renderer.render(this.scene, this.camera);
  }

  setPreviewYaw(yaw: number): void {
    this.modelRoot.rotation.y = yaw;
  }

  getOpacity() {
    return this.opacity;
  }

  dispose() {
    this.disposed = true;
    this.modelRoot.traverse((object) => {
      if (object instanceof THREE.Mesh) object.geometry.dispose();
    });
    for (const material of this.materials) material.dispose();
    for (const tex of this.armorTextures.values()) tex.dispose();
    this.armorTextures.clear();
    for (const tex of this.itemTextures.values()) tex.dispose();
    this.itemTextures.clear();
    this.skinTexture?.dispose();
    this.renderer.dispose();
  }
}
