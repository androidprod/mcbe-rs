import { useEffect, useRef } from "react";
import * as THREE from "three";
import { WorldRenderer } from "../lib/mc/renderer";
import { VoxelWorld } from "../lib/mc/world";

export function TitlePanorama() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "low-power" });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x78a7ff);
    scene.fog = new THREE.Fog(0x78a7ff, 22, 60);

    const camera = new THREE.PerspectiveCamera(
      70,
      Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight),
      0.1,
      140,
    );
    const hemi = new THREE.HemisphereLight(0xffffff, 0x444455, 0.9);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff5e0, 0.85);
    scene.add(sun);

    const world = new VoxelWorld();
    const worldRenderer = new WorldRenderer();
    worldRenderer.setWorldTime(4500);
    worldRenderer.rebuild(world);
    scene.add(worldRenderer.group);

    const resize = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      renderer.setSize(w, h, false);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let angle = 0;
    let last = performance.now();
    const center = { x: 32, y: 18, z: 32 };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      angle += dt * 0.08;

      const camPos = {
        x: center.x + Math.cos(angle) * 14,
        y: center.y + Math.sin(angle * 0.5) * 1.5,
        z: center.z + Math.sin(angle) * 14,
      };
      camera.position.set(camPos.x, camPos.y, camPos.z);
      camera.lookAt(center.x, center.y - 4, center.z);

      const sky = worldRenderer.computeSky(camPos);
      (scene.background as THREE.Color).copy(sky.skyColor);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(sky.fogColor);
        scene.fog.near = 20;
        scene.fog.far = 56;
      }
      hemi.intensity = sky.hemiIntensity;
      sun.intensity = sky.sunIntensity;
      sun.position.copy(sky.sunPosition);

      worldRenderer.update(dt);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      worldRenderer.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="ore-title-canvas" aria-hidden="true" />;
}
