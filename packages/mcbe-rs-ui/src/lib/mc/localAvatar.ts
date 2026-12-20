import * as THREE from "three";
import { applySkinUV, type SkinPart } from "./skin";
import { armorTextureInfo, type ArmorSlotName } from "./actorSkins";
import { createHeldItem3D, type HeldItem3DHandle } from "./heldItem3d";

const ARMOR_SLOT_NAMES: readonly ArmorSlotName[] = ["head", "torso", "legs", "feet"];

export class LocalAvatar {
  readonly group = new THREE.Group();
  private bodyGroup = new THREE.Group();
  private head = new THREE.Group();
  private torso = new THREE.Group();
  private leftArm = new THREE.Group();
  private rightArm = new THREE.Group();
  private leftLeg = new THREE.Group();
  private rightLeg = new THREE.Group();
  private skinTex: THREE.Texture | null = null;
  private skinMat!: THREE.MeshLambertMaterial;
  private overlayMat!: THREE.MeshLambertMaterial;
  private skinBaseParts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart])[] = [];
  private skinOverlayParts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart, boolean])[] = [];
  private skinUrl = "";
  private materials = new Set<THREE.Material>();
  private armorTextures = new Map<string, THREE.Texture>();
  private armorSlotMats: Record<ArmorSlotName, THREE.MeshLambertMaterial>;
  private armorSlotMeshes: Record<ArmorSlotName, THREE.Mesh[]>;
  private elytraMeshes: THREE.Mesh[] = [];
  private rightHandMount = new THREE.Group();
  private leftHandMount = new THREE.Group();
  private rightHandHandle: HeldItem3DHandle | null = null;
  private leftHandHandle: HeldItem3DHandle | null = null;
  private heldKey = "";
  private armorKey = "";
  private walkPhase = 0;
  private swingPhase = 0;
  private sneakBlend = 0;
  private proneBlend = 0;

  constructor() {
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
    for (const m of [skinMat, overlayMat, tealMat, blueMat, skinColorMat, hairMat]) {
      this.materials.add(m);
    }

    // Standard Bedrock 1.8-block player model (Layer 1 base + Layer 2 overlays)
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), [
      skinColorMat, skinColorMat, hairMat, skinColorMat, skinColorMat, hairMat,
    ]);
    headMesh.position.y = 0.225;
    const hatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.506, 0.506, 0.506), overlayMat);
    hatMesh.position.y = 0.225;
    hatMesh.visible = false;
    this.head.position.y = 1.35;
    this.head.add(headMesh, hatMesh);
    this.bodyGroup.add(this.head);

    const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.675, 0.225), tealMat);
    torsoMesh.position.y = 0.3375;
    const jacketMesh = new THREE.Mesh(new THREE.BoxGeometry(0.478, 0.703, 0.253), overlayMat);
    jacketMesh.position.y = 0.3375;
    jacketMesh.visible = false;
    this.torso.position.y = 0.675;
    this.torso.add(torsoMesh, jacketMesh);
    this.bodyGroup.add(this.torso);

    this.rightArm.position.set(-0.3375, 1.32, 0);
    const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.675, 0.225), skinColorMat);
    rArmMesh.position.y = -0.3;
    const rSleeveMesh = new THREE.Mesh(new THREE.BoxGeometry(0.253, 0.703, 0.253), overlayMat);
    rSleeveMesh.position.y = -0.3;
    rSleeveMesh.visible = false;
    this.rightArm.add(rArmMesh, rSleeveMesh);
    this.rightHandMount.position.set(-0.02, -0.54, 0.18);
    this.rightArm.add(this.rightHandMount);
    this.bodyGroup.add(this.rightArm);

    this.leftArm.position.set(0.3375, 1.32, 0);
    const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.675, 0.225), skinColorMat);
    lArmMesh.position.y = -0.3;
    const lSleeveMesh = new THREE.Mesh(new THREE.BoxGeometry(0.253, 0.703, 0.253), overlayMat);
    lSleeveMesh.position.y = -0.3;
    lSleeveMesh.visible = false;
    this.leftArm.add(lArmMesh, lSleeveMesh);
    this.leftHandMount.position.set(0.02, -0.54, 0.18);
    this.leftArm.add(this.leftHandMount);
    this.bodyGroup.add(this.leftArm);

    this.rightLeg.position.set(-0.1125, 0.675, 0);
    const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.675, 0.225), blueMat);
    rLegMesh.position.y = -0.3375;
    const rPantsMesh = new THREE.Mesh(new THREE.BoxGeometry(0.253, 0.703, 0.253), overlayMat);
    rPantsMesh.position.y = -0.3375;
    rPantsMesh.visible = false;
    this.rightLeg.add(rLegMesh, rPantsMesh);
    this.bodyGroup.add(this.rightLeg);

    this.leftLeg.position.set(0.1125, 0.675, 0);
    const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.675, 0.225), blueMat);
    lLegMesh.position.y = -0.3375;
    const lPantsMesh = new THREE.Mesh(new THREE.BoxGeometry(0.253, 0.703, 0.253), overlayMat);
    lPantsMesh.position.y = -0.3375;
    lPantsMesh.visible = false;
    this.leftLeg.add(lLegMesh, lPantsMesh);
    this.bodyGroup.add(this.leftLeg);

    const parts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart])[] = [
      [headMesh, { size: [8, 8, 8], base: [0, 0] }],
      [torsoMesh, { size: [8, 12, 4], base: [16, 16] }],
      [rArmMesh, { size: [4, 12, 4], base: [40, 16] }],
      [lArmMesh, { size: [4, 12, 4], base: [32, 48], legacyMirror: [40, 16] }],
      [rLegMesh, { size: [4, 12, 4], base: [0, 16] }],
      [lLegMesh, { size: [4, 12, 4], base: [16, 48], legacyMirror: [0, 16] }],
    ];
    const overlayParts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart, boolean])[] = [
      [hatMesh, { size: [8, 8, 8], base: [32, 0] }, true],
      [jacketMesh, { size: [8, 12, 4], base: [16, 32] }, false],
      [rSleeveMesh, { size: [4, 12, 4], base: [40, 32] }, false],
      [lSleeveMesh, { size: [4, 12, 4], base: [48, 48] }, false],
      [rPantsMesh, { size: [4, 12, 4], base: [0, 32] }, false],
      [lPantsMesh, { size: [4, 12, 4], base: [0, 48] }, false],
    ];

    this.skinMat = skinMat;
    this.overlayMat = overlayMat;
    this.skinBaseParts = parts;
    this.skinOverlayParts = overlayParts;
    this.setSkinUrl("/mc-textures/entity/droidprod.png");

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

    // 3D Armor overlay meshes mapped to Bedrock 64x32 armor atlas (layer 1 & layer 2)
    const helmetMesh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), this.armorSlotMats.head);
    helmetMesh.position.y = 0.225;
    applySkinUV(helmetMesh.geometry, { size: [8, 8, 8], base: [0, 0] }, true);
    helmetMesh.visible = false;
    this.head.add(helmetMesh);

    const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.74, 0.30), this.armorSlotMats.torso);
    chestMesh.position.y = 0.3375;
    applySkinUV(chestMesh.geometry, { size: [8, 12, 4], base: [16, 16] }, true);
    chestMesh.visible = false;
    this.torso.add(chestMesh);

    const rShoulderMesh = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.74, 0.295), this.armorSlotMats.torso);
    rShoulderMesh.position.y = -0.3;
    applySkinUV(rShoulderMesh.geometry, { size: [4, 12, 4], base: [40, 16] }, true);
    rShoulderMesh.visible = false;
    this.rightArm.add(rShoulderMesh);

    const lShoulderMesh = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.74, 0.295), this.armorSlotMats.torso);
    lShoulderMesh.position.y = -0.3;
    applySkinUV(lShoulderMesh.geometry, { size: [4, 12, 4], base: [40, 16], legacyMirror: [40, 16] }, true);
    lShoulderMesh.visible = false;
    this.leftArm.add(lShoulderMesh);

    const elytraLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.86, 0.08), this.armorSlotMats.torso);
    elytraLeft.position.set(0.18, 0.22, 0.18);
    elytraLeft.rotation.z = 0.18;
    elytraLeft.rotation.x = 0.14;
    applySkinUV(elytraLeft.geometry, { size: [10, 20, 2], base: [22, 0] }, true);
    elytraLeft.visible = false;
    const elytraRight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.86, 0.08), this.armorSlotMats.torso);
    elytraRight.position.set(-0.18, 0.22, 0.18);
    elytraRight.rotation.z = -0.18;
    elytraRight.rotation.x = 0.14;
    applySkinUV(elytraRight.geometry, { size: [10, 20, 2], base: [22, 0], legacyMirror: [22, 0] }, true);
    elytraRight.visible = false;
    this.torso.add(elytraLeft, elytraRight);
    this.elytraMeshes = [elytraLeft, elytraRight];

    const waistMesh = new THREE.Mesh(new THREE.BoxGeometry(0.495, 0.71, 0.27), this.armorSlotMats.legs);
    waistMesh.position.y = 0.3375;
    applySkinUV(waistMesh.geometry, { size: [8, 12, 4], base: [16, 16] }, true);
    waistMesh.visible = false;
    this.torso.add(waistMesh);

    const rLeggingMesh = new THREE.Mesh(new THREE.BoxGeometry(0.268, 0.70, 0.268), this.armorSlotMats.legs);
    rLeggingMesh.position.y = -0.3375;
    applySkinUV(rLeggingMesh.geometry, { size: [4, 12, 4], base: [0, 16] }, true);
    rLeggingMesh.visible = false;
    this.rightLeg.add(rLeggingMesh);

    const lLeggingMesh = new THREE.Mesh(new THREE.BoxGeometry(0.268, 0.70, 0.268), this.armorSlotMats.legs);
    lLeggingMesh.position.y = -0.3375;
    applySkinUV(lLeggingMesh.geometry, { size: [4, 12, 4], base: [0, 16], legacyMirror: [0, 16] }, true);
    lLeggingMesh.visible = false;
    this.leftLeg.add(lLeggingMesh);

    const rBootMesh = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.72, 0.295), this.armorSlotMats.feet);
    rBootMesh.position.y = -0.3375;
    applySkinUV(rBootMesh.geometry, { size: [4, 12, 4], base: [0, 16] }, true);
    rBootMesh.visible = false;
    this.rightLeg.add(rBootMesh);

    const lBootMesh = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.72, 0.295), this.armorSlotMats.feet);
    lBootMesh.position.y = -0.3375;
    applySkinUV(lBootMesh.geometry, { size: [4, 12, 4], base: [0, 16], legacyMirror: [0, 16] }, true);
    lBootMesh.visible = false;
    this.leftLeg.add(lBootMesh);

    this.armorSlotMeshes = {
      head: [helmetMesh],
      torso: [chestMesh, rShoulderMesh, lShoulderMesh],
      legs: [waistMesh, rLeggingMesh, lLeggingMesh],
      feet: [rBootMesh, lBootMesh],
    };

    this.group.add(this.bodyGroup);
    this.group.visible = false;
  }

  setSlimArms(slim: boolean): void {
    const scaleX = slim ? 0.75 : 1.0;
    this.leftArm.scale.x = scaleX;
    this.rightArm.scale.x = scaleX;
    this.leftArm.position.x = slim ? 0.309 : 0.3375;
    this.rightArm.position.x = slim ? -0.309 : -0.3375;
  }

  setSkinUrl(url: string): void {
    const nextUrl = url || "/mc-textures/entity/droidprod.png";
    if (nextUrl === this.skinUrl) return;
    this.skinUrl = nextUrl;
    new THREE.TextureLoader().load(nextUrl, (tex) => {
      if (this.skinUrl !== nextUrl) {
        tex.dispose();
        return;
      }
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      this.skinTex?.dispose();
      this.skinTex = tex;
      this.skinMat.map = tex;
      this.skinMat.needsUpdate = true;
      this.overlayMat.map = tex;
      this.overlayMat.needsUpdate = true;
      const legacy = tex.image?.height === tex.image?.width / 2;
      for (const [mesh, part] of this.skinBaseParts) {
        applySkinUV(mesh.geometry, part, legacy);
        mesh.material = this.skinMat;
      }
      for (const [mesh, part, allowLegacy] of this.skinOverlayParts) {
        if (!legacy || allowLegacy) {
          applySkinUV(mesh.geometry, part, legacy);
          mesh.visible = true;
        } else {
          mesh.visible = false;
        }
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

  update(
    dt: number,
    opts: {
      visible: boolean;
      feetX: number;
      feetY: number;
      feetZ: number;
      yaw: number;
      pitch: number;
      isMoving: boolean;
      isSprinting: boolean;
      isSneaking: boolean;
      isSwimming?: boolean;
      isCrawling?: boolean;
      isSwinging: boolean;
    },
  ): void {
    this.group.visible = opts.visible;
    if (!opts.visible) return;

    this.group.position.set(opts.feetX, opts.feetY, opts.feetZ);
    // In Three.js +Z is player back and -Z is camera look forward, so rotate model by yaw + PI
    this.group.rotation.y = opts.yaw + Math.PI;
    const isProne = Boolean(opts.isSwimming || opts.isCrawling);
    const proneTarget = isProne ? 1 : 0;
    this.proneBlend += (proneTarget - this.proneBlend) * Math.min(1, dt * 14);
    const pb = this.proneBlend;

    if (opts.isMoving) {
      this.walkPhase += dt * (opts.isSwimming ? 12 : opts.isCrawling ? 8 : opts.isSprinting ? 14 : opts.isSneaking ? 6 : 10);
      const amp = opts.isSwimming ? 0.85 : opts.isCrawling ? 0.45 : opts.isSprinting ? 0.72 : opts.isSneaking ? 0.3 : 0.55;
      const s = Math.sin(this.walkPhase) * amp;
      this.leftLeg.rotation.x = s;
      this.rightLeg.rotation.x = -s;
      this.leftArm.rotation.x = -s * 0.75;
      this.rightArm.rotation.x = s * 0.75;
    } else {
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.leftArm.rotation.x *= 0.85;
      this.rightArm.rotation.x *= 0.85;
    }

    // Smooth Minecraft-style sneak crouch & horizontal swim/crawl prone posture
    const sneakTarget = opts.isSneaking && !isProne ? 1 : 0;
    this.sneakBlend += (sneakTarget - this.sneakBlend) * Math.min(1, dt * 16);
    const sb = this.sneakBlend;

    this.bodyGroup.rotation.x = (Math.PI / 2) * pb;
    this.bodyGroup.position.y = 0.24 * pb;
    this.bodyGroup.position.z = -0.62 * pb;
    this.head.rotation.x = -opts.pitch * (1 - 0.4 * pb) - 0.85 * pb;

    this.torso.rotation.x = 0.38 * sb;
    this.torso.position.y = 0.675 - 0.06 * sb;
    this.torso.position.z = -0.05 * sb;

    this.head.position.y = 1.35 - 0.14 * sb;
    this.head.position.z = 0.11 * sb;

    this.leftArm.position.y = 1.32 - 0.12 * sb;
    this.leftArm.position.z = 0.08 * sb;
    this.rightArm.position.y = 1.32 - 0.12 * sb;
    this.rightArm.position.z = 0.08 * sb;
    this.leftArm.rotation.x -= 0.28 * sb + 2.6 * pb;
    this.rightArm.rotation.x -= 0.28 * sb + 2.6 * pb;

    this.leftLeg.position.y = 0.675 - 0.03 * sb;
    this.leftLeg.position.z = -0.08 * sb;
    this.rightLeg.position.y = 0.675 - 0.03 * sb;
    this.rightLeg.position.z = -0.08 * sb;

    if (opts.isSwinging) {
      this.swingPhase = Math.min(1, this.swingPhase + dt * 6);
      this.rightArm.rotation.x -= Math.sin(this.swingPhase * Math.PI) * 1.4;
    } else {
      this.swingPhase = 0;
    }
  }

  setHeldItems(
    mainHand?: { name?: string | null; block_name?: string | null } | null,
    offhand?: { name?: string | null; block_name?: string | null } | null,
  ): void {
    const key = `${mainHand?.name ?? ""}:${mainHand?.block_name ?? ""}|${offhand?.name ?? ""}:${offhand?.block_name ?? ""}`;
    if (key === this.heldKey) return;
    this.heldKey = key;

    const rebuild = (
      item: { name?: string | null; block_name?: string | null } | null | undefined,
      mount: THREE.Group,
      prev: HeldItem3DHandle | null,
      isLeft: boolean,
    ): HeldItem3DHandle | null => {
      if (prev) {
        mount.remove(prev.object);
        prev.dispose();
      }
      if (!item || (!item.name && !item.block_name)) return null;
      const built = createHeldItem3D(item.name, item.block_name);
      if (!built) return null;
      if (built.isBlock) {
        built.object.scale.setScalar(0.30);
        built.object.rotation.set(-0.35, isLeft ? -Math.PI / 4 : Math.PI / 4, 0);
      } else {
        built.object.scale.setScalar(0.46);
        built.object.rotation.set(-Math.PI / 4, isLeft ? -Math.PI / 2 : Math.PI / 2, 0);
      }
      mount.add(built.object);
      return built;
    };

    this.rightHandHandle = rebuild(mainHand, this.rightHandMount, this.rightHandHandle, false);
    this.leftHandHandle = rebuild(offhand, this.leftHandMount, this.leftHandHandle, true);
  }

  dispose(): void {
    if (this.rightHandHandle) {
      this.rightHandMount.remove(this.rightHandHandle.object);
      this.rightHandHandle.dispose();
      this.rightHandHandle = null;
    }
    if (this.leftHandHandle) {
      this.leftHandMount.remove(this.leftHandHandle.object);
      this.leftHandHandle.dispose();
      this.leftHandHandle = null;
    }
    this.skinTex?.dispose();
    for (const tex of this.armorTextures.values()) tex.dispose();
    this.armorTextures.clear();
    for (const m of this.materials) m.dispose();
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
  }
}
