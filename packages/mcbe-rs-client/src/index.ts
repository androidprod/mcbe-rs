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
const OP_C2S_DRIVE = 0x10;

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

/** Decompress and decode a zlib-compressed `/terrain.bin` response into `TerrainPayload`. */
export async function decodeTerrainBinary(buf: ArrayBuffer): Promise<TerrainPayload | null> {
  if (buf.byteLength < 20) return null;
  const header = new DataView(buf, 0, 20);
  if (header.getUint8(0) !== OP_TERRAIN_ZLIB) return null;
  const compression = header.getUint8(1);
  const ox = header.getInt32(2, true);
  const oy = header.getInt32(6, true);
  const oz = header.getInt32(10, true);
  const sizeX = header.getUint16(14, true);
  const sizeY = header.getUint16(16, true);
  const sizeZ = header.getUint16(18, true);

  let rawBuf: ArrayBuffer;
  const compressedSlice = new Uint8Array(buf, 20);
  if (compression === 1) {
    if (typeof DecompressionStream === "undefined") return null;
    const stream = new Blob([compressedSlice]).stream().pipeThrough(new DecompressionStream("deflate"));
    rawBuf = await new Response(stream).arrayBuffer();
  } else {
    rawBuf = compressedSlice.slice().buffer;
  }

  const view = new DataView(rawBuf);
  const bytes = new Uint8Array(rawBuf);
  let off = 0;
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
  const layersStr = textDecoder.decode(bytes.subarray(off, off + layersLen));
  off += layersLen;
  const layers = JSON.parse(layersStr) as string[][];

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
  };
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
    async getTerrain() {
      return (await sendCommand({ op: "terrain" })) as TerrainPayload | null;
    },
    async getTerrainBinary(radius?: number) {
      try {
        const apiToken = await getToken();
        const query =
          typeof radius === "number" && Number.isFinite(radius)
            ? `?radius=${Math.max(16, Math.min(64, Math.round(radius)))}`
            : "";
        const res = await fetch(`${httpBase}/terrain.bin${query}`, {
          headers: { Authorization: `Bearer ${apiToken}` },
          signal: lifetime.signal,
        });
        if (res.status === 204) return null;
        if (res.ok) {
          const decoded = await decodeTerrainBinary(await res.arrayBuffer());
          if (decoded) return decoded;
        }
      } catch {
        // Fallback to status terrain if binary decompression fails.
      }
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

  async function getTauriCore() {
    return import("@tauri-apps/api/core");
  }

  async function ensureListening() {
    if (unlistenPromise) return;
    const { listen } = await import("@tauri-apps/api/event");
    unlistenPromise = listen<SessionEventDto>("mcbe://session-event", (event) => {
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
