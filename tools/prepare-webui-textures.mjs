import { cp, mkdir, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = path.join(root, ".local/default-textures/textures");
const destination = path.join(root, "apps/mcbe-rs-webui/public/mc-textures");

try {
  await readdir(source);
} catch {
  throw new Error(`Default Bedrock textures are missing: ${source}`);
}

await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true, force: true });
console.log(`Prepared complete texture tree from ${source}`);
