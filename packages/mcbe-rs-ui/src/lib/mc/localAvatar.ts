import * as THREE from "three";
import { applySkinUV, type SkinPart } from "./skin";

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
  private materials = new Set<THREE.Material>();
  private walkPhase = 0;
  private swingPhase = 0;

  constructor() {
    const skinMat = new THREE.MeshLambertMaterial({ alphaTest: 0.5 });
    const tealMat = new THREE.MeshLambertMaterial({ color: 0x00a8aa });
    const blueMat = new THREE.MeshLambertMaterial({ color: 0x2e357d });
    const skinColorMat = new THREE.MeshLambertMaterial({ color: 0xdb9a76 });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x4a3219 });
    for (const m of [skinMat, tealMat, blueMat, skinColorMat, hairMat]) {
      this.materials.add(m);
    }

    // Standard Bedrock 1.8-block player model
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), [
      skinColorMat, skinColorMat, hairMat, skinColorMat, skinColorMat, hairMat,
    ]);
    headMesh.position.y = 0.225;
    this.head.position.y = 1.35;
    this.head.add(headMesh);
    this.bodyGroup.add(this.head);

    const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.675, 0.225), tealMat);
    torsoMesh.position.y = 0.3375;
    this.torso.position.y = 0.675;
    this.torso.add(torsoMesh);
    this.bodyGroup.add(this.torso);

    this.rightArm.position.set(-0.3375, 1.32, 0);
    const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.675, 0.225), skinColorMat);
    rArmMesh.position.y = -0.3;
    this.rightArm.add(rArmMesh);
    this.bodyGroup.add(this.rightArm);

    this.leftArm.position.set(0.3375, 1.32, 0);
    const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.675, 0.225), skinColorMat);
    lArmMesh.position.y = -0.3;
    this.leftArm.add(lArmMesh);
    this.bodyGroup.add(this.leftArm);

    this.rightLeg.position.set(-0.1125, 0.675, 0);
    const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.675, 0.225), blueMat);
    rLegMesh.position.y = -0.3375;
    this.rightLeg.add(rLegMesh);
    this.bodyGroup.add(this.rightLeg);

    this.leftLeg.position.set(0.1125, 0.675, 0);
    const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.225, 0.675, 0.225), blueMat);
    lLegMesh.position.y = -0.3375;
    this.leftLeg.add(lLegMesh);
    this.bodyGroup.add(this.leftLeg);

    const parts: readonly (readonly [THREE.Mesh<THREE.BoxGeometry>, SkinPart])[] = [
      [headMesh, { size: [8, 8, 8], base: [0, 0] }],
      [torsoMesh, { size: [8, 12, 4], base: [16, 16] }],
      [rArmMesh, { size: [4, 12, 4], base: [40, 16] }],
      [lArmMesh, { size: [4, 12, 4], base: [32, 48], legacyMirror: [40, 16] }],
      [rLegMesh, { size: [4, 12, 4], base: [0, 16] }],
      [lLegMesh, { size: [4, 12, 4], base: [16, 48], legacyMirror: [0, 16] }],
    ];

    new THREE.TextureLoader().load("/mc-textures/entity/droidprod.png", (tex) => {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      this.skinTex = tex;
      skinMat.map = tex;
      skinMat.needsUpdate = true;
      const legacy = tex.image?.height === 32;
      for (const [mesh, part] of parts) {
        applySkinUV(mesh.geometry, part, legacy);
        mesh.material = skinMat;
      }
    });

    this.group.add(this.bodyGroup);
    this.group.visible = false;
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
      isSwinging: boolean;
    },
  ): void {
    this.group.visible = opts.visible;
    if (!opts.visible) return;

    this.group.position.set(opts.feetX, opts.feetY, opts.feetZ);
    // In Three.js +Z is player back and -Z is camera look forward, so rotate model by yaw + PI
    this.group.rotation.y = opts.yaw + Math.PI;
    this.head.rotation.x = -opts.pitch;

    if (opts.isMoving) {
      this.walkPhase += dt * (opts.isSprinting ? 14 : opts.isSneaking ? 6 : 10);
      const amp = opts.isSprinting ? 0.72 : opts.isSneaking ? 0.3 : 0.55;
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

    if (opts.isSneaking) {
      this.bodyGroup.position.y = -0.18;
      this.torso.rotation.x = 0.4;
      this.head.position.y = 1.24;
    } else {
      this.bodyGroup.position.y = 0;
      this.torso.rotation.x = 0;
      this.head.position.y = 1.35;
    }

    if (opts.isSwinging) {
      this.swingPhase = Math.min(1, this.swingPhase + dt * 6);
      this.rightArm.rotation.x -= Math.sin(this.swingPhase * Math.PI) * 1.4;
    } else {
      this.swingPhase = 0;
    }
  }

  dispose(): void {
    this.skinTex?.dispose();
    for (const m of this.materials) m.dispose();
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.geometry.dispose();
    });
  }
}
