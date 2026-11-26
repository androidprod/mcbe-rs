import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiTarget = process.env.MCBE_API_BASE ?? "http://127.0.0.1:8787";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      "/ws": {
        target: apiTarget,
        ws: true,
      },
      "/status": apiTarget,
      "/api-info": apiTarget,
      "/command": apiTarget,
      "/terrain": apiTarget,
      "/block-states": apiTarget,
      "/session-token": apiTarget,
      "/block-textures": apiTarget,
      "/gui-textures": apiTarget,
      "/block-textures.json": apiTarget,
    },
  },
});
