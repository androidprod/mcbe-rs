import * as THREE from "three";

export type PaperDollState = {
  isMoving: boolean;
  isSprinting: boolean;
  isSneaking: boolean;
  isOnGround: boolean;
  isSwinging: boolean;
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
  private opacity = 0;
  private targetOpacity = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
    });
    this.renderer.setSize(canvas.clientWidth || 70, canvas.clientHeight || 100, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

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

    // Build Steve Model
    const skinMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
    });
    const loader = new THREE.TextureLoader();
    loader.load("/mc-textures/entity/steve.png", (tex) => {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      skinMat.map = tex;
      skinMat.needsUpdate = true;
    });

    // Steve Colors fallback if texture loading
    const tealMat = new THREE.MeshLambertMaterial({ color: 0x00a8aa });
    const blueMat = new THREE.MeshLambertMaterial({ color: 0x2e357d });
    const skinColorMat = new THREE.MeshLambertMaterial({ color: 0xdb9a76 });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x4a3219 });

    // Head (0.4 x 0.4 x 0.4)
    this.head = new THREE.Group();
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), [
      skinColorMat, skinColorMat, hairMat, skinColorMat, skinColorMat, hairMat,
    ]);
    headMesh.position.y = 0.2;
    this.head.position.y = 0.6;
    this.head.add(headMesh);
    this.modelRoot.add(this.head);

    // Body (0.38 x 0.58 x 0.2)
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
  }

  update(dt: number, state: PaperDollState) {
    const active = state.isMoving || state.isSprinting || state.isSneaking || !state.isOnGround || state.isSwinging;
    this.targetOpacity = active ? 1 : 0.25;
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

    // Sneaking pose (crouch)
    if (state.isSneaking) {
      this.modelRoot.position.y = -0.28;
      this.body.rotation.x = 0.35;
      this.head.rotation.x = -0.35;
      this.head.position.z = 0.1;
    } else if (state.isSprinting) {
      // Sprint lean forward
      this.modelRoot.position.y = -0.15;
      this.body.rotation.x = 0.2;
      this.head.rotation.x = -0.15;
      this.head.position.z = 0.05;
    } else {
      this.modelRoot.position.y = -0.15;
      this.body.rotation.x = 0;
      this.head.rotation.x = 0;
      this.head.position.z = 0;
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
      this.rightArm.rotation.y = 0;
    }

    this.renderer.render(this.scene, this.camera);
  }

  getOpacity() {
    return this.opacity;
  }

  dispose() {
    this.renderer.dispose();
  }
}
