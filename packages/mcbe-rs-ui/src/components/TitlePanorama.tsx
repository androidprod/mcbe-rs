import { useEffect, useRef } from "react";
import * as THREE from "three";

const PANORAMA_FACES = [
  "/mc-textures/ui/panorama_3.png", // +X (Three.js flips X on CubeTexture background -> world -X / left)
  "/mc-textures/ui/panorama_1.png", // -X (world +X / right)
  "/mc-textures/ui/panorama_4.png", // +Y (top)
  "/mc-textures/ui/panorama_5.png", // -Y (bottom)
  "/mc-textures/ui/panorama_2.png", // +Z (back)
  "/mc-textures/ui/panorama_0.png", // -Z (front)
];

export function TitlePanorama() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x78a7ff);

    const loader = new THREE.CubeTextureLoader();
    const cubeTexture = loader.load(PANORAMA_FACES);
    cubeTexture.colorSpace = THREE.SRGBColorSpace;
    cubeTexture.minFilter = THREE.LinearFilter;
    cubeTexture.magFilter = THREE.LinearFilter;
    scene.background = cubeTexture;

    const camera = new THREE.PerspectiveCamera(
      82,
      Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight),
      0.1,
      100,
    );
    // Stand at a single fixed point and pan 360 degrees in place like Minecraft's title screen.
    camera.position.set(0, 0, 0);
    camera.rotation.order = "YXZ";

    const resize = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let angle = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      angle += dt * 0.06;

      camera.rotation.y = -angle;
      camera.rotation.x = Math.sin(angle * 0.35) * 0.06 - 0.12;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      cubeTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="ore-title-canvas" aria-hidden="true" />;
}
