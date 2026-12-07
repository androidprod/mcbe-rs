import * as THREE from "three";

export interface ViewportRenderer {
  readonly backend: "webgpu" | "webgl";
  readonly domElement: HTMLCanvasElement;
  autoClear: boolean;
  setPixelRatio(ratio: number): void;
  setSize(width: number, height: number): void;
  clearDepth(): void;
  render(scene: THREE.Scene, camera: THREE.Camera): void;
  dispose(): void;
}

function createWebGLFallback(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  pixelRatio: number,
): ViewportRenderer {
  const gl = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
  });
  gl.setPixelRatio(pixelRatio);
  gl.setSize(width, height, false);
  return {
    backend: "webgl",
    domElement: gl.domElement,
    get autoClear() {
      return gl.autoClear;
    },
    set autoClear(v: boolean) {
      gl.autoClear = v;
    },
    setPixelRatio(r: number) {
      gl.setPixelRatio(r);
    },
    setSize(w: number, h: number) {
      gl.setSize(w, h, false);
    },
    clearDepth() {
      gl.clearDepth();
    },
    render(scene: THREE.Scene, camera: THREE.Camera) {
      gl.render(scene, camera);
    },
    dispose() {
      gl.dispose();
    },
  };
}

/**
 * Initialize Three.js WebGPURenderer when supported by the browser for lower CPU overhead
 * and faster draw submission, transparently falling back to WebGL2 if unavailable.
 */
export async function createViewportRenderer(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
): Promise<ViewportRenderer> {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = Math.max(1, width);
  const h = Math.max(1, height);

  if (typeof navigator !== "undefined" && "gpu" in navigator) {
    try {
      const mod = await import("three/webgpu");
      const gpu = new mod.WebGPURenderer({
        canvas,
        antialias: false,
        powerPreference: "high-performance",
      });
      gpu.setPixelRatio(pixelRatio);
      gpu.setSize(w, h, false);
      await gpu.init();
      return {
        backend: "webgpu",
        domElement: gpu.domElement,
        get autoClear() {
          return gpu.autoClear;
        },
        set autoClear(v: boolean) {
          gpu.autoClear = v;
        },
        setPixelRatio(r: number) {
          gpu.setPixelRatio(r);
        },
        setSize(nextW: number, nextH: number) {
          gpu.setSize(Math.max(1, nextW), Math.max(1, nextH), false);
        },
        clearDepth() {
          gpu.clearDepth();
        },
        render(scene: THREE.Scene, camera: THREE.Camera) {
          gpu.render(scene, camera);
        },
        dispose() {
          gpu.dispose();
        },
      };
    } catch {
      // Fall back to WebGL2 cleanly if WebGPU adapter/device init fails.
    }
  }

  return createWebGLFallback(canvas, w, h, pixelRatio);
}
