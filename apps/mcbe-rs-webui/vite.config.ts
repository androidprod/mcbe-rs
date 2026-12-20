import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiTarget = process.env.MCBE_API_BASE ?? "http://127.0.0.1:8787";

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three/build/three.webgpu.nodes")) return "vendor-three-webgpu-nodes";
          if (id.includes("node_modules/three/build/three.webgpu")) return "vendor-three-webgpu";
          if (id.includes("node_modules/three/build/three.core")) return "vendor-three-core";
          if (id.includes("node_modules/three/examples/")) return "vendor-three-addons";
          if (id.includes("node_modules/three/")) return "vendor-three";
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/scheduler/")
          ) {
            return "vendor-react";
          }
          if (
            id.includes("/lib/mc/blockCatalog") ||
            id.includes("/lib/mc/blockVisuals") ||
            id.includes("/lib/mc/blocks")
          ) {
            return "mc-blocks";
          }
          if (
            id.includes("/lib/mc/remoteActors") ||
            id.includes("/lib/mc/vanillaActors") ||
            id.includes("/lib/mc/actorSkins") ||
            id.includes("/lib/mc/actorAppearance")
          ) {
            return "mc-actors";
          }
          return undefined;
        },
      },
    },
  },
  server: {
    port: 5174,
    proxy: {
      "/ws": {
        target: apiTarget,
        ws: true,
      },
      "/status": apiTarget,
      "/observation": apiTarget,
      "/api-info": apiTarget,
      "/command": apiTarget,
      "/terrain": apiTarget,
      "/terrain.bin": apiTarget,
      "/block-states": apiTarget,
      "/session-token": apiTarget,
      "/auth": apiTarget,
      "/skin": apiTarget,
      "/block-textures": apiTarget,
      "/gui-textures": apiTarget,
      "/block-textures.json": apiTarget,
    },
  },
});
