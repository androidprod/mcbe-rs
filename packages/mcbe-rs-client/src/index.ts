import type {
  ActorPoseDto,
  BlockStatePayload,
  Command,
  CommandResult,
  SessionEventDto,
  StatusPayload,
  TerrainPaletteEntry,
  TerrainPayload,
} from "@mcbe-rs/api-types";

const OP_MOTION_UPDATED = 0x01;
const OP_ACTORS_UPDATED = 0x02;
const OP_BLOCK_UPDATED = 0x03;
const OP_TERRAIN_ZLIB = 0x04;
const OP_TERRAIN_DELTA_ZLIB = 0x05;
const OP_TIME_UPDATED = 0x06;
const OP_SUBCHUNKS_RECEIVED = 0x07;
const OP_LOCAL_SWING = 0x08;
const OP_ENTITY_HURT = 0x09;
const OP_BLOCK_BREAK_PROGRESS = 0x0A;
const OP_C2S_DRIVE = 0x10;
const OP_C2S_DRIVE_FLIGHT = 0x11;
const OP_C2S_DRIVE_SWIM = 0x12;
const OP_C2S_DRIVE_CLIMB = 0x13;

const textDecoder = new TextDecoder();

/** Decode a compact little-endian binary WebSocket frame into a `SessionEventDto`. */
export function decodeBinaryEvent(buf: ArrayBuffer): SessionEventDto | null {
  if (buf.byteLength < 1) return null;
  const view = new DataView(buf);
  const op = view.getUint8(0);
  if (op === OP_MOTION_UPDATED) {
    if (buf.byteLength < 22) return null;
    const flags = view.getUint8(1);
    return {
      type: "motion_updated",
      feet: [view.getFloat32(2, true), view.getFloat32(6, true), view.getFloat32(10, true)],
      rotation: [view.getFloat32(14, true), view.getFloat32(18, true)],
      on_ground: (flags & 1) !== 0,
      sprinting: (flags & 2) !== 0,
      sneaking: (flags & 4) !== 0,
    };
  }
  if (op === OP_ACTORS_UPDATED) {
    if (buf.byteLength < 3) return null;
    const count = view.getUint16(1, true);
    const actors: ActorPoseDto[] = [];
    let offset = 3;
    for (let i = 0; i < count && offset + 37 <= buf.byteLength; i++) {
      const runtimeId = view.getBigUint64(offset, true).toString();
      const fx = view.getFloat32(offset + 8, true);
      const fy = view.getFloat32(offset + 12, true);
      const fz = view.getFloat32(offset + 16, true);
      const yaw = view.getFloat32(offset + 20, true);
      const pitch = view.getFloat32(offset + 24, true);
      const headYaw = view.getFloat32(offset + 28, true);
      const flags = view.getUint8(offset + 32);
      const rawHealth = view.getFloat32(offset + 33, true);
      actors.push({
        runtime_id: runtimeId,
        feet: [fx, fy, fz],
        velocity: [0, 0, 0],
        yaw,
        pitch,
        head_yaw: headYaw,
        sneaking: (flags & 1) !== 0,
        swimming: (flags & 2) !== 0,
        gliding: (flags & 4) !== 0,
        on_fire: (flags & 8) !== 0,
        health: (flags & 16) !== 0 && Number.isFinite(rawHealth) ? rawHealth : undefined,
      });
      offset += 37;
    }
    return { type: "actors_updated", actors };
  }
  if (op === OP_BLOCK_UPDATED) {
    if (buf.byteLength < 21) return null;
    return {
      type: "block_updated",
      x: view.getInt32(1, true),
      y: view.getInt32(5, true),
      z: view.getInt32(9, true),
      runtime_id: view.getUint32(13, true),
      layer: view.getUint32(17, true),
    };
  }
  if (op === OP_TIME_UPDATED) {
    if (buf.byteLength < 5) return null;
    return { type: "time_updated", time: view.getInt32(1, true) };
  }
  if (op === OP_SUBCHUNKS_RECEIVED) {
    if (buf.byteLength < 5) return null;
    return { type: "sub_chunks_received", loaded_sub_chunks: view.getUint32(1, true) };
  }
  if (op === OP_LOCAL_SWING) {
    return { type: "local_swing" };
  }
  if (op === OP_ENTITY_HURT) {
    if (buf.byteLength < 9) return null;
    return { type: "entity_hurt", runtime_id: view.getBigUint64(1, true).toString() };
  }
  if (op === OP_BLOCK_BREAK_PROGRESS) {
    if (buf.byteLength < 18) return null;
    const actionCode = view.getUint8(13);
    const action = actionCode === 1 ? "start" : actionCode === 2 ? "stop" : "update";
    return {
      type: "block_break_progress",
      position: [view.getInt32(1, true), view.getInt32(5, true), view.getInt32(9, true)],
      action,
      rate: view.getInt32(14, true),
    };
  }
  return null;
}

/** Encode a 20 Hz player movement update into an 18-byte binary frame (`OP_C2S_DRIVE`). */
export function encodeBinaryDrive(
  x: number,
  z: number,
  pitch: number,
  yaw: number,
  sprint: boolean,
  sneak: boolean,
): Uint8Array {
  const buf = new ArrayBuffer(18);
  const view = new DataView(buf);
  view.setUint8(0, OP_C2S_DRIVE);
  view.setUint8(1, (sprint ? 1 : 0) | (sneak ? 2 : 0));
  view.setFloat32(2, x, true);
  view.setFloat32(6, z, true);
  view.setFloat32(10, pitch, true);
  view.setFloat32(14, yaw, true);
  return new Uint8Array(buf);
}

/** Encode a 20 Hz 3D flight/swim/climb movement update into a 21-byte binary frame. */
export function encodeBinaryVerticalDrive(
  mode: "flight" | "swim" | "climb",
  x: number,
  y: number,
  z: number,
  pitch: number,
  yaw: number,
): Uint8Array {
  const buf = new ArrayBuffer(21);
  const view = new DataView(buf);
  view.setUint8(
    0,
    mode === "flight" ? OP_C2S_DRIVE_FLIGHT : mode === "swim" ? OP_C2S_DRIVE_SWIM : OP_C2S_DRIVE_CLIMB,
  );
  view.setFloat32(1, x, true);
  view.setFloat32(5, y, true);
  view.setFloat32(9, z, true);
  view.setFloat32(13, pitch, true);
  view.setFloat32(17, yaw, true);
  return new Uint8Array(buf);
}

export interface DecodedTerrainBinary {
  terrain: TerrainPayload;
  rev?: number;
}

async function decompressZlibSlice(buf: ArrayBuffer, offset: number): Promise<ArrayBuffer | null> {
  if (typeof DecompressionStream === "undefined") return null;
  const compressedSlice = new Uint8Array(buf, offset);
  const stream = new Blob([compressedSlice]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Response(stream).arrayBuffer();
}

function decodeAsciiLayers(bytes: Uint8Array, off: number, sizeX: number, sizeY: number, sizeZ: number): string[][] {
  const layers: string[][] = new Array(sizeY);
  let cursor = off;
  for (let y = 0; y < sizeY; y++) {
    const rows: string[] = new Array(sizeZ);
    for (let z = 0; z < sizeZ; z++) {
      rows[z] = textDecoder.decode(bytes.subarray(cursor, cursor + sizeX));
      cursor += sizeX;
    }
    layers[y] = rows;
  }
  return layers;
}

/** Decompress and decode a zlib-compressed full (`0x04`) or delta (`0x05`) terrain binary frame. */
export async function decodeTerrainBinaryWithRev(
  buf: ArrayBuffer,
  base?: DecodedTerrainBinary | null,
): Promise<DecodedTerrainBinary | null> {
  if (buf.byteLength < 20) return null;
  const header = new DataView(buf, 0, 20);
  const op = header.getUint8(0);
  if (op !== OP_TERRAIN_ZLIB && op !== OP_TERRAIN_DELTA_ZLIB) return null;
  const compression = header.getUint8(1);
  const ox = header.getInt32(2, true);
  const oy = header.getInt32(6, true);
  const oz = header.getInt32(10, true);
  const sizeX = header.getUint16(14, true);
  const sizeY = header.getUint16(16, true);
  const sizeZ = header.getUint16(18, true);

  let rawBuf: ArrayBuffer;
  if (compression === 1 || compression === 2) {
    const decompressed = await decompressZlibSlice(buf, 20);
    if (!decompressed) return null;
    rawBuf = decompressed;
  } else {
    rawBuf = new Uint8Array(buf, 20).slice().buffer;
  }

  const view = new DataView(rawBuf);
  const bytes = new Uint8Array(rawBuf);
  let off = 0;

  if (op === OP_TERRAIN_DELTA_ZLIB) {
    const baseRev = Number(view.getBigUint64(off, true)); off += 8;
    const newRev = Number(view.getBigUint64(off, true)); off += 8;
    if (!base || base.rev !== baseRev || !base.terrain.origin || !base.terrain.layers || !base.terrain.cells) {
      return null;
    }
    const baseTerrain = base.terrain;
    const baseOrigin = base.terrain.origin;
    const baseLayers = base.terrain.layers;
    const baseCells = base.terrain.cells;
    const anchorY = view.getInt32(off, true); off += 4;
    const bottom = view.getInt32(off, true); off += 4;
    const px = view.getFloat32(off, true); off += 4;
    const py = view.getFloat32(off, true); off += 4;
    const pz = view.getFloat32(off, true); off += 4;
    const registrySize = view.getUint32(off, true); off += 4;

    const palette: Record<string, TerrainPaletteEntry> = { ...(baseTerrain.palette ?? {}) };
    const newPalCount = view.getUint16(off, true); off += 2;
    for (let i = 0; i < newPalCount; i++) {
      const rid = view.getUint32(off, true); off += 4;
      const jsonLen = view.getUint16(off, true); off += 2;
      const jsonStr = textDecoder.decode(bytes.subarray(off, off + jsonLen));
      off += jsonLen;
      try {
        palette[String(rid)] = JSON.parse(jsonStr) as TerrainPaletteEntry;
      } catch {
        palette[String(rid)] = {};
      }
    }

    const deltaRidCount = view.getUint16(off, true); off += 2;
    const deltaRids: number[] = new Array(deltaRidCount);
    for (let i = 0; i < deltaRidCount; i++) {
      deltaRids[i] = view.getUint32(off, true); off += 4;
    }

    const baseSy = baseLayers.length;
    const baseSz = baseLayers[0]?.length ?? 0;
    const baseSx = baseLayers[0]?.[0]?.length ?? 0;
    const [box, boy, boz] = baseOrigin;
    const shiftX = ox - box;
    const shiftY = oy - boy;
    const shiftZ = oz - boz;

    const totalCells = sizeX * sizeY * sizeZ;
    const cells: (number[] | null)[] = new Array(totalCells);
    const ascii = new Uint8Array(totalCells);
    ascii.fill(63); // '?'

    // Copy overlapping region from base snapshot in world-space coordinates.
    let dstIdx = 0;
    for (let y = 0; y < sizeY; y++) {
      const by = y + shiftY;
      const yOk = by >= 0 && by < baseSy;
      const baseLayer = yOk ? baseLayers[by] : undefined;
      for (let z = 0; z < sizeZ; z++) {
        const bz = z + shiftZ;
        const yzOk = yOk && bz >= 0 && bz < baseSz;
        const baseRow = yzOk ? baseLayer?.[bz] : undefined;
        const baseRowOff = yzOk ? (by * baseSz + bz) * baseSx : 0;
        for (let x = 0; x < sizeX; x++) {
          const bx = x + shiftX;
          if (yzOk && bx >= 0 && bx < baseSx) {
            const prevCell = baseCells[baseRowOff + bx];
            cells[dstIdx] = prevCell ? prevCell.slice() : null;
            ascii[dstIdx] = baseRow ? baseRow.charCodeAt(bx) : 63;
          } else {
            cells[dstIdx] = null;
          }
          dstIdx++;
        }
      }
    }

    // Apply sparse changed cells.
    const changedCount = view.getUint32(off, true); off += 4;
    for (let i = 0; i < changedCount; i++) {
      const ci = view.getUint32(off, true); off += 4;
      const pIdx = view.getUint16(off, true); off += 2;
      const sym = bytes[off++];
      if (ci < totalCells) {
        if (pIdx === 0xffff) {
          cells[ci] = null;
        } else if (pIdx === 0xfffe) {
          cells[ci] = [];
        } else {
          cells[ci] = [deltaRids[pIdx]];
        }
        ascii[ci] = sym;
      }
    }

    const extraCount = view.getUint32(off, true); off += 4;
    for (let i = 0; i < extraCount; i++) {
      const ci = view.getUint32(off, true); off += 4;
      const rid = view.getUint32(off, true); off += 4;
      const cell = cells[ci];
      if (cell) cell.push(rid);
    }

    let biome_palette = baseTerrain.biome_palette;
    let biomes = baseTerrain.biomes;
    if (off < bytes.byteLength) {
      const biomesChanged = bytes[off++];
      if (biomesChanged === 1 && off + 2 <= bytes.byteLength) {
        const bCount = view.getUint16(off, true); off += 2;
        if (bCount > 0) {
          biome_palette = new Array(bCount);
          for (let i = 0; i < bCount; i++) {
            if (off + 2 > bytes.byteLength) break;
            const nameLen = view.getUint16(off, true); off += 2;
            biome_palette[i] = textDecoder.decode(bytes.subarray(off, off + nameLen));
            off += nameLen;
          }
          const colCount = sizeX * sizeZ;
          if (off + colCount * 2 <= bytes.byteLength) {
            biomes = new Array(colCount);
            for (let i = 0; i < colCount; i++) {
              biomes[i] = view.getUint16(off, true); off += 2;
            }
          }
        }
      }
    }

    const layers = decodeAsciiLayers(ascii, 0, sizeX, sizeY, sizeZ);
    return {
      rev: newRev,
      terrain: {
        y: anchorY,
        bottom,
        origin: [ox, oy, oz],
        player: [px, py, pz],
        registry_size: registrySize,
        palette,
        cells,
        layers,
        rows: layers[5] ?? layers[0] ?? [],
        ...(biome_palette && biomes ? { biome_palette, biomes } : {}),
      },
    };
  }

  // Full terrain snapshot (`OP_TERRAIN_ZLIB = 0x04`): v2 starts with `rev: u64` and uses raw ASCII layers.
  let rev: number | undefined;
  if (compression === 2) {
    rev = Number(view.getBigUint64(off, true)); off += 8;
  }
  const anchorY = view.getInt32(off, true); off += 4;
  const bottom = view.getInt32(off, true); off += 4;
  const px = view.getFloat32(off, true); off += 4;
  const py = view.getFloat32(off, true); off += 4;
  const pz = view.getFloat32(off, true); off += 4;
  const registrySize = view.getUint32(off, true); off += 4;
  const paletteCount = view.getUint16(off, true); off += 2;

  const paletteIds: number[] = new Array(paletteCount);
  const palette: Record<string, TerrainPaletteEntry> = {};
  for (let i = 0; i < paletteCount; i++) {
    const rid = view.getUint32(off, true); off += 4;
    const jsonLen = view.getUint16(off, true); off += 2;
    const jsonStr = textDecoder.decode(bytes.subarray(off, off + jsonLen));
    off += jsonLen;
    paletteIds[i] = rid;
    try {
      palette[String(rid)] = JSON.parse(jsonStr) as TerrainPaletteEntry;
    } catch {
      palette[String(rid)] = {};
    }
  }

  const totalCells = sizeX * sizeY * sizeZ;
  const cells: (number[] | null)[] = new Array(totalCells);
  for (let i = 0; i < totalCells; i++) {
    const idx = view.getUint16(off, true); off += 2;
    if (idx === 0xffff) {
      cells[i] = null;
    } else if (idx === 0xfffe) {
      cells[i] = [];
    } else {
      cells[i] = [paletteIds[idx]];
    }
  }

  const extraCount = view.getUint32(off, true); off += 4;
  for (let i = 0; i < extraCount; i++) {
    const cellIdx = view.getUint32(off, true); off += 4;
    const pIdx = view.getUint16(off, true); off += 2;
    const cell = cells[cellIdx];
    if (cell && pIdx < paletteIds.length) {
      cell.push(paletteIds[pIdx]);
    }
  }

  const layersLen = view.getUint32(off, true); off += 4;
  let layers: string[][];
  if (compression === 2 && layersLen === totalCells) {
    layers = decodeAsciiLayers(bytes, off, sizeX, sizeY, sizeZ);
    off += layersLen;
  } else {
    const layersStr = textDecoder.decode(bytes.subarray(off, off + layersLen));
    off += layersLen;
    layers = JSON.parse(layersStr) as string[][];
  }

  let biome_palette: string[] | undefined;
  let biomes: number[] | undefined;
  if (off + 2 <= bytes.byteLength) {
    const bCount = view.getUint16(off, true); off += 2;
    if (bCount > 0) {
      biome_palette = new Array(bCount);
      for (let i = 0; i < bCount; i++) {
        if (off + 2 > bytes.byteLength) break;
        const nameLen = view.getUint16(off, true); off += 2;
        biome_palette[i] = textDecoder.decode(bytes.subarray(off, off + nameLen));
        off += nameLen;
      }
      const colCount = sizeX * sizeZ;
      if (off + colCount * 2 <= bytes.byteLength) {
        biomes = new Array(colCount);
        for (let i = 0; i < colCount; i++) {
          biomes[i] = view.getUint16(off, true); off += 2;
        }
      }
    }
  }

  return {
    rev,
    terrain: {
      y: anchorY,
      bottom,
      origin: [ox, oy, oz],
      player: [px, py, pz],
      registry_size: registrySize,
      palette,
      cells,
      layers,
      rows: layers[5] ?? layers[0] ?? [],
      ...(biome_palette && biomes ? { biome_palette, biomes } : {}),
    },
  };
}

/** Decompress and decode a zlib-compressed `/terrain.bin` response into `TerrainPayload`. */
export async function decodeTerrainBinary(buf: ArrayBuffer): Promise<TerrainPayload | null> {
  const decoded = await decodeTerrainBinaryWithRev(buf);
  return decoded?.terrain ?? null;
}

export interface SessionConfig {
  server: string;
  mode: "offline" | "online";
  playerName?: string;
}

export interface CustomSkinInfo {
  custom: boolean;
  path?: string;
  width: number;
  height: number;
  slim_arms: boolean;
  png_data_url?: string | null;
  saved?: boolean;
  cleared?: boolean;
  reconnected?: boolean;
}

export interface SetSkinPayload {
  width: number;
  height: number;
  slim_arms: boolean;
  rgba_base64: string;
  png_data_url: string;
  reconnect_if_connected?: boolean;
}

export interface MicrosoftAuthStatus {
  signed_in: boolean;
  gamertag?: string | null;
  state: "idle" | "pending" | "completed" | "error";
  verification_uri?: string | null;
  user_code?: string | null;
  error?: string | null;
}

export interface McbeClient {
  readonly mode: "tauri" | "websocket";
  getStatus(): Promise<StatusPayload>;
  getObservation?(): Promise<StatusPayload>;
  sendCommand(cmd: Command): Promise<unknown>;
  sendDriveBinary?(x: number, z: number, pitch: number, yaw: number, sprint: boolean, sneak: boolean): boolean;
  sendDriveVerticalBinary?(mode: "flight" | "swim" | "climb", x: number, y: number, z: number, pitch: number, yaw: number): boolean;
  getTerrain(): Promise<TerrainPayload | null>;
  getTerrainBinary?(radius?: number): Promise<TerrainPayload | null>;
  getBlockState(id: number): Promise<BlockStatePayload | null>;
  getSkin?(): Promise<CustomSkinInfo | null>;
  setSkin?(skin: SetSkinPayload): Promise<CustomSkinInfo>;
  resetSkin?(): Promise<CustomSkinInfo>;
  getMicrosoftAuthStatus?(): Promise<MicrosoftAuthStatus | null>;
  startMicrosoftSignIn?(): Promise<MicrosoftAuthStatus>;
  cancelMicrosoftSignIn?(): Promise<MicrosoftAuthStatus>;
  signOutMicrosoft?(): Promise<MicrosoftAuthStatus>;
  subscribeEvents(handler: (event: SessionEventDto) => void): () => void;
  configureSession?(config: SessionConfig): Promise<void>;
  dispose?(): void;
}

export interface WebSocketClientOptions {
  wsUrl?: string;
  httpBase?: string;
  token?: string;
  binary?: boolean;
}

function defaultWsUrl(): string {
  if (typeof window === "undefined") {
    return "ws://127.0.0.1:8787/ws";
  }
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${proto}//${window.location.host}/ws`;
}

function httpOriginFromWsUrl(url: string): string {
  try {
    return new URL(url).origin.replace(/^ws:/, "http:").replace(/^wss:/, "https:");
  } catch {
    return "";
  }
}

export function createWebSocketClient(options: WebSocketClientOptions = {}): McbeClient {
  const binaryMode = options.binary ?? true;
  const rawWsUrl = options.wsUrl ?? defaultWsUrl();
  const wsUrl = binaryMode
    ? `${rawWsUrl}${rawWsUrl.includes("?") ? "&" : "?"}binary=1`
    : rawWsUrl;
  const httpBase = options.httpBase ?? (options.wsUrl ? httpOriginFromWsUrl(options.wsUrl) : "");
  const lifetime = new AbortController();
  let token = options.token;
  let tokenRequest: Promise<string> | null = null;
  let lastTerrainBase: DecodedTerrainBinary | null = null;

  async function getToken(): Promise<string> {
    if (lifetime.signal.aborted) throw new Error("WebSocket client disposed");
    if (token) return token;
    if (!tokenRequest) {
      tokenRequest = fetch(`${httpBase}/session-token`, {
        cache: "no-store",
        signal: lifetime.signal,
      })
        .then(async (res) => {
          if (!res.ok) throw new Error(`API token request failed (HTTP ${res.status})`);
          const payload = (await res.json()) as { token?: unknown };
          if (typeof payload.token !== "string" || payload.token.length === 0) {
            throw new Error("API returned an invalid session token");
          }
          token = payload.token;
          return token;
        })
        .finally(() => {
          tokenRequest = null;
        });
    }
    return tokenRequest;
  }

  let ws: WebSocket | null = null;
  let nextId = 1;
  let disposed = false;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  const listeners = new Set<(event: SessionEventDto) => void>();
  const pending = new Map<
    number,
    { resolve: (val: unknown) => void; reject: (err: Error) => void; timer: ReturnType<typeof setTimeout> }
  >();

  function rejectPending(message: string) {
    for (const entry of pending.values()) {
      clearTimeout(entry.timer);
      entry.reject(new Error(message));
    }
    pending.clear();
  }

  function scheduleReconnect() {
    if (disposed || reconnectTimer !== null) return;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      void connect();
    }, 1000);
  }

  async function connect() {
    if (disposed || typeof WebSocket === "undefined") return;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    try {
      const apiToken = await getToken();
      if (disposed) return;
      const tokenHex = Array.from(new TextEncoder().encode(apiToken), (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
      const socket = new WebSocket(wsUrl, ["mcbe-rs-v1", `mcbe-rs-auth.${tokenHex}`]);
      if (binaryMode) socket.binaryType = "arraybuffer";
      ws = socket;
      let opened = false;
      socket.onopen = () => {
        opened = true;
      };

      socket.onmessage = (ev) => {
        if (disposed || ws !== socket) return;
        if (ev.data instanceof ArrayBuffer) {
          const event = decodeBinaryEvent(ev.data);
          if (event) {
            for (const listener of listeners) {
              listener(event);
            }
          }
          return;
        }
        try {
          const data = JSON.parse(String(ev.data)) as Record<string, unknown>;
          if ("event" in data && data.event) {
            const event = data.event as SessionEventDto;
            if (event.type === "world_reset" || event.type === "disconnected") {
              lastTerrainBase = null;
            }
            for (const listener of listeners) {
              listener(event);
            }
            return;
          }
          const id = typeof data.id === "number" ? data.id : null;
          if (id !== null && pending.has(id)) {
            const entry = pending.get(id)!;
            pending.delete(id);
            clearTimeout(entry.timer);
            if (typeof data.error === "string") {
              entry.reject(new Error(data.error));
            } else {
              entry.resolve(data.result);
            }
          }
        } catch {
          // ignore malformed frame
        }
      };

      socket.onclose = () => {
        if (ws !== socket) return;
        ws = null;
        lastTerrainBase = null;
        if (!opened && !options.token && token === apiToken) token = undefined;
        rejectPending("WebSocket disconnected");
        scheduleReconnect();
      };
    } catch {
      scheduleReconnect();
    }
  }

  function reconnectNowIfDisconnected() {
    if (disposed || typeof WebSocket === "undefined") return;
    if (typeof document !== "undefined" && document.hidden) return;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    void connect();
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", reconnectNowIfDisconnected);
  }
  if (typeof window !== "undefined") {
    window.addEventListener("online", reconnectNowIfDisconnected);
  }

  void connect();

  async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
    const apiToken = await getToken();
    const headers = new Headers(init?.headers);
    headers.set("Authorization", `Bearer ${apiToken}`);
    const res = await fetch(`${httpBase}${path}`, { ...init, headers, signal: lifetime.signal });
    if (res.status === 401 && !options.token && token === apiToken) token = undefined;
    const json = await res.json().catch(() => undefined);
    if (!res.ok) {
      throw new Error(typeof json?.error === "string" ? json.error : `HTTP ${res.status}`);
    }
    if (json === undefined) throw new Error(`Invalid JSON from ${path}`);
    return json;
  }

  async function callHttp(path: string, init?: RequestInit): Promise<unknown> {
    const json = (await requestJson(path, init)) as CommandResult | null;
    if (typeof json?.error === "string") throw new Error(json.error);
    if (!json || typeof json !== "object" || !("result" in json)) {
      throw new Error(`Invalid API response from ${path}`);
    }
    return json.result;
  }

  async function sendCommand(cmd: Command): Promise<unknown> {
    if (disposed) throw new Error("WebSocket client disposed");
    const socket = ws;
    if (socket && socket.readyState === WebSocket.OPEN) {
      const id = nextId++;
      const timeout = cmd.op === "connect" || cmd.op === "reconnect" ? 45_000 : 10_000;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`Command ${cmd.op} timed out`));
        }, timeout);
        pending.set(id, { resolve, reject, timer });
        try {
          socket.send(JSON.stringify({ id, ...cmd }));
        } catch (error) {
          clearTimeout(timer);
          pending.delete(id);
          reject(error);
        }
      });
    }
    if (cmd.op === "status") {
      return callHttp("/status");
    }
    if (cmd.op === "observation") {
      return callHttp("/observation");
    }
    if (cmd.op === "terrain") {
      return callHttp("/terrain");
    }
    if (cmd.op === "block_state") {
      const json = await requestJson(`/block-states/${cmd.runtime_id}`);
      return json && typeof json === "object" && "result" in json ? json.result : json;
    }
    return callHttp("/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cmd),
    });
  }

  return {
    mode: "websocket",
    async getStatus() {
      return (await sendCommand({ op: "status" })) as StatusPayload;
    },
    async getObservation() {
      return (await sendCommand({ op: "observation" })) as StatusPayload;
    },
    sendCommand,
    sendDriveBinary(x, z, pitch, yaw, sprint, sneak) {
      if (!binaryMode || disposed) return false;
      const socket = ws;
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      try {
        socket.send(encodeBinaryDrive(x, z, pitch, yaw, sprint, sneak));
        return true;
      } catch {
        return false;
      }
    },
    sendDriveVerticalBinary(mode, x, y, z, pitch, yaw) {
      if (!binaryMode || disposed) return false;
      const socket = ws;
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      try {
        socket.send(encodeBinaryVerticalDrive(mode, x, y, z, pitch, yaw));
        return true;
      } catch {
        return false;
      }
    },
    async getTerrain() {
      return (await sendCommand({ op: "terrain" })) as TerrainPayload | null;
    },
    async getTerrainBinary(radius?: number) {
      try {
        const apiToken = await getToken();
        const params: string[] = [];
        if (typeof radius === "number" && Number.isFinite(radius)) {
          params.push(`radius=${Math.max(16, Math.min(64, Math.round(radius)))}`);
        }
        if (lastTerrainBase?.rev) {
          params.push(`base_rev=${lastTerrainBase.rev}`);
        }
        const query = params.length > 0 ? `?${params.join("&")}` : "";
        const res = await fetch(`${httpBase}/terrain.bin${query}`, {
          headers: { Authorization: `Bearer ${apiToken}` },
          signal: lifetime.signal,
        });
        if (res.status === 204) return null;
        if (res.ok) {
          const decoded = await decodeTerrainBinaryWithRev(await res.arrayBuffer(), lastTerrainBase);
          if (decoded) {
            lastTerrainBase = decoded;
            return decoded.terrain;
          }
        }
      } catch {
        // Fallback to status terrain if binary decompression fails.
      }
      lastTerrainBase = null;
      const status = (await sendCommand({ op: "status" })) as StatusPayload | null;
      return status?.terrain ?? null;
    },
    async getBlockState(id: number) {
      try {
        return (await sendCommand({ op: "block_state", runtime_id: id })) as BlockStatePayload;
      } catch {
        return null;
      }
    },
    async getSkin() {
      try {
        return (await callHttp("/skin")) as CustomSkinInfo;
      } catch {
        return null;
      }
    },
    async setSkin(skin: SetSkinPayload) {
      return (await callHttp("/skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(skin),
      })) as CustomSkinInfo;
    },
    async resetSkin() {
      return (await callHttp("/skin", {
        method: "DELETE",
      })) as CustomSkinInfo;
    },
    async getMicrosoftAuthStatus() {
      try {
        return (await callHttp("/auth/microsoft/status")) as MicrosoftAuthStatus;
      } catch {
        return null;
      }
    },
    async startMicrosoftSignIn() {
      return (await callHttp("/auth/microsoft/start", {
        method: "POST",
      })) as MicrosoftAuthStatus;
    },
    async cancelMicrosoftSignIn() {
      return (await callHttp("/auth/microsoft/cancel", {
        method: "POST",
      })) as MicrosoftAuthStatus;
    },
    async signOutMicrosoft() {
      return (await callHttp("/auth/microsoft", {
        method: "DELETE",
      })) as MicrosoftAuthStatus;
    },
    subscribeEvents(handler) {
      listeners.add(handler);
      return () => {
        listeners.delete(handler);
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      lifetime.abort();
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", reconnectNowIfDisconnected);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("online", reconnectNowIfDisconnected);
      }
      if (reconnectTimer !== null) clearTimeout(reconnectTimer);
      reconnectTimer = null;
      rejectPending("WebSocket client disposed");
      listeners.clear();
      const socket = ws;
      ws = null;
      socket?.close();
    },
  };
}

export function createTauriClient(): McbeClient {
  const listeners = new Set<(event: SessionEventDto) => void>();
  let unlistenPromise: Promise<() => void> | null = null;
  let lastTerrainBase: DecodedTerrainBinary | null = null;

  async function getTauriCore() {
    return import("@tauri-apps/api/core");
  }

  async function ensureListening() {
    if (unlistenPromise) return;
    const { listen } = await import("@tauri-apps/api/event");
    unlistenPromise = listen<SessionEventDto>("mcbe://session-event", (event) => {
      if (event.payload.type === "world_reset" || event.payload.type === "disconnected") {
        lastTerrainBase = null;
      }
      for (const listener of listeners) {
        listener(event.payload);
      }
    });
  }

  return {
    mode: "tauri",
    async configureSession(config: SessionConfig) {
      const { invoke } = await getTauriCore();
      await invoke("configure_session", { config });
    },
    async getStatus() {
      const { invoke } = await getTauriCore();
      return invoke<StatusPayload>("get_status");
    },
    async sendCommand(cmd: Command) {
      const { invoke } = await getTauriCore();
      return invoke<unknown>("execute_command", { cmd });
    },
    async getTerrain() {
      const { invoke } = await getTauriCore();
      return invoke<TerrainPayload | null>("get_terrain");
    },
    async getTerrainBinary(radius?: number) {
      try {
        const { invoke } = await getTauriCore();
        const clamped =
          typeof radius === "number" && Number.isFinite(radius)
            ? Math.max(16, Math.min(64, Math.round(radius)))
            : undefined;
        const buf = await invoke<ArrayBuffer>("get_terrain_binary", {
          radius: clamped,
          baseRev: lastTerrainBase?.rev ?? null,
        });
        if (buf && buf.byteLength >= 20) {
          const decoded = await decodeTerrainBinaryWithRev(buf, lastTerrainBase);
          if (decoded) {
            lastTerrainBase = decoded;
            return decoded.terrain;
          }
        }
      } catch {
        // Fallback to JSON terrain if binary decode fails.
      }
      lastTerrainBase = null;
      const { invoke } = await getTauriCore();
      return invoke<TerrainPayload | null>("get_terrain");
    },
    async getBlockState(id: number) {
      const { invoke } = await getTauriCore();
      return invoke<BlockStatePayload | null>("get_block_state", { id });
    },
    async getMicrosoftAuthStatus() {
      try {
        const { invoke } = await getTauriCore();
        return await invoke<MicrosoftAuthStatus>("ms_auth_status");
      } catch {
        return null;
      }
    },
    async startMicrosoftSignIn() {
      const { invoke } = await getTauriCore();
      return invoke<MicrosoftAuthStatus>("ms_auth_start");
    },
    async cancelMicrosoftSignIn() {
      const { invoke } = await getTauriCore();
      return invoke<MicrosoftAuthStatus>("ms_auth_cancel");
    },
    async signOutMicrosoft() {
      const { invoke } = await getTauriCore();
      return invoke<MicrosoftAuthStatus>("ms_auth_sign_out");
    },
    subscribeEvents(handler) {
      listeners.add(handler);
      void ensureListening();
      return () => {
        listeners.delete(handler);
      };
    },
    dispose() {
      if (unlistenPromise) {
        void unlistenPromise.then((unlisten) => unlisten());
        unlistenPromise = null;
      }
    },
  };
}
