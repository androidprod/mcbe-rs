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

export interface ViewportRendererOptions {
  /** Skip WebGPU and use WebGL2 directly (recommended for OBS CEF Browser Source). */
  preferWebGL?: boolean;
  /** Preserve the WebGL drawing buffer between frames (prevents black frames in offscreen compositors). */
  preserveDrawingBuffer?: boolean;
}

function createWebGLFallback(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  pixelRatio: number,
  preserveDrawingBuffer: boolean,
): ViewportRenderer {
  let gl: THREE.WebGLRenderer;
  try {
    gl = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      preserveDrawingBuffer,
      powerPreference: "high-performance",
    });
  } catch {
    // Retry with default power preference for software/embedded CEF WebGL contexts
    gl = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      preserveDrawingBuffer,
      powerPreference: "default",
    });
  }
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
      gl.setSize(Math.max(1, w), Math.max(1, h), false);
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
  options?: ViewportRendererOptions,
): Promise<ViewportRenderer> {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const preferWebGL = Boolean(options?.preferWebGL);
  const preserveDrawingBuffer = Boolean(options?.preserveDrawingBuffer);

  let targetCanvas = canvas;

  if (!preferWebGL && typeof navigator !== "undefined" && "gpu" in navigator) {
    try {
      const gpuApi = (
        navigator as Navigator & { gpu?: { requestAdapter?: () => Promise<unknown> } }
      ).gpu;
      const adapter = await gpuApi?.requestAdapter?.();
      if (adapter) {
        const mod = await import("three/webgpu");
        const gpu = new mod.WebGPURenderer({
          canvas: targetCanvas,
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
      }
    } catch {
      // Once getContext("webgpu") is touched on a canvas, HTML forbids getting a
      // "webgl2" context on that same element. Replace it with a fresh canvas before fallback.
      const fresh = targetCanvas.cloneNode(false) as HTMLCanvasElement;
      if (targetCanvas.parentNode) {
        targetCanvas.parentNode.replaceChild(fresh, targetCanvas);
      }
      targetCanvas = fresh;
    }
  }

  return createWebGLFallback(targetCanvas, w, h, pixelRatio, preserveDrawingBuffer);
}
