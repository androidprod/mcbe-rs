import * as THREE from "three";
import { BLOCKS, type BlockId } from "./blocks";

export class FirstPersonHand {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  private root = new THREE.Group();
  private itemGroup = new THREE.Group();
  private armMesh: THREE.Mesh | null = null;
  private blockMesh: THREE.Mesh | null = null;

  private currentBlockId: BlockId = 1;
  private equipProgress = 1; // 1 = fully equipped, 0 = retracted
  private equipTarget = 1;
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
    // Steve's arm: width 0.12, height 0.38, depth 0.12
    const geo = new THREE.BoxGeometry(0.13, 0.42, 0.13);

    // Steve arm colors: top sleeve teal (0x00a8aa), forearm skin tone (0xc58c67)
    // Vertex colors for sleeve vs skin
    const pos = geo.attributes.position;
    const colors: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 0.05) {
        // Cyan sleeve
        colors.push(0x00 / 255, 0xaa / 255, 0xaa / 255);
      } else {
        // Skin
        colors.push(0xdb / 255, 0x9a / 255, 0x76 / 255);
      }
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

    const mat = new THREE.MeshLambertMaterial({
      vertexColors: true,
    });
    this.armMesh = new THREE.Mesh(geo, mat);
    this.armMesh.position.set(0.08, -0.06, 0.05);
    this.armMesh.rotation.set(-0.25, -0.3, 0.3);
    this.armMesh.visible = false;
    this.itemGroup.add(this.armMesh);
  }

  setBlock(id: BlockId) {
    if (this.currentBlockId === id && (id === 0 || this.blockMesh)) return;
    this.currentBlockId = id;

    // Start equip dip animation
    this.equipProgress = 0;

    this.disposeBlock();

    if (id === 0) {
      // Empty hand -> show arm
      if (this.armMesh) this.armMesh.visible = true;
      return;
    }

    if (this.armMesh) this.armMesh.visible = false;

    const def = BLOCKS[id];
    if (!def) return;

    // Create 3D held block cube
    const geo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    const loader = new THREE.TextureLoader();

    // 6 faces: px, nx, py, ny, pz, nz
    // textures order in def: [top, side, bottom]
    const texNames = [
      def.textures[1], // side
      def.textures[1], // side
      def.textures[0], // top
      def.textures[2], // bottom
      def.textures[1], // side
      def.textures[1], // side
    ];

    const materials: THREE.MeshLambertMaterial[] = texNames.map((texName) => {
      const [r, g, b] = def.color;
      const material = new THREE.MeshLambertMaterial({
        color: new THREE.Color(r / 255, g / 255, b / 255),
        transparent: id === 9,
        opacity: id === 9 ? 0.45 : 1,
        alphaTest: id === 7 ? 0.5 : 0,
        depthWrite: id !== 9,
      });
      const path = texName.split("/").map(encodeURIComponent).join("/");
      loader.load(`/mc-textures/blocks/${path}.png`, (tex) => {
        if (this.blockMesh?.material !== materials) {
          tex.dispose();
          return;
        }
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.colorSpace = THREE.SRGBColorSpace;
        material.map = tex;
        material.color.set(0xffffff);
        material.needsUpdate = true;
      });
      return material;
    });

    this.blockMesh = new THREE.Mesh(geo, materials);
    // Minecraft classic held block isometric angle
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
    // Equip dip transition
    if (this.equipProgress < 1) {
      this.equipProgress = Math.min(1, this.equipProgress + dt * 5);
    }

    // Walking bobbing
    if (isMoving) {
      this.bobPhase += dt * (isSprinting ? 14 : 9.5);
    } else {
      // Decay bobbing smoothly to 0
      this.bobPhase += dt * 2;
    }

    const bobX = Math.sin(this.bobPhase) * (isMoving ? 0.016 : 0.003);
    const bobY = Math.abs(Math.sin(this.bobPhase)) * (isMoving ? 0.016 : 0.003);

    // Swing animation progression
    let swingSin = 0;
    if (this.isSwinging) {
      this.swingProgress += dt * 4.2; // ~0.24s duration
      if (this.swingProgress >= 1) {
        this.swingProgress = 1;
        this.isSwinging = false;
      }
      swingSin = Math.sin(this.swingProgress * Math.PI);
    }

    // Equip dip curve
    const equipOffset = (1 - this.equipProgress) * -0.35;

    // Apply combined transforms to root
    this.root.position.x = this.baseX + bobX - swingSin * 0.08;
    this.root.position.y = this.baseY + bobY + equipOffset - swingSin * 0.12;
    this.root.position.z = this.baseZ + swingSin * 0.1;

    // Swing rotations
    this.root.rotation.x = swingSin * 0.75;
    this.root.rotation.y = -swingSin * 0.45;
    this.root.rotation.z = swingSin * 0.35;
  }

  render(renderer: THREE.WebGLRenderer) {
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

  dispose() {
    this.disposeBlock();
    if (this.armMesh) {
      this.armMesh.geometry.dispose();
      (this.armMesh.material as THREE.Material).dispose();
      this.itemGroup.remove(this.armMesh);
      this.armMesh = null;
    }
  }
}
