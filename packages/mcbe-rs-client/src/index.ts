import type {
  BlockStatePayload,
  Command,
  CommandResult,
  SessionEventDto,
  StatusPayload,
  TerrainPayload,
} from "@mcbe-rs/api-types";

export interface SessionConfig {
  server: string;
  mode: "offline" | "online";
  playerName?: string;
}

export interface McbeClient {
  readonly mode: "tauri" | "websocket";
  getStatus(): Promise<StatusPayload>;
  getObservation?(): Promise<StatusPayload>;
  sendCommand(cmd: Command): Promise<unknown>;
  getTerrain(): Promise<TerrainPayload | null>;
  getBlockState(id: number): Promise<BlockStatePayload | null>;
  subscribeEvents(handler: (event: SessionEventDto) => void): () => void;
  configureSession?(config: SessionConfig): Promise<void>;
  dispose?(): void;
}

export interface WebSocketClientOptions {
  wsUrl?: string;
  httpBase?: string;
  token?: string;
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
  const wsUrl = options.wsUrl ?? defaultWsUrl();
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
      ws = socket;
      let opened = false;
      socket.onopen = () => {
        opened = true;
      };

      socket.onmessage = (ev) => {
        if (disposed || ws !== socket) return;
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
    async getTerrain() {
      return (await sendCommand({ op: "terrain" })) as TerrainPayload | null;
    },
    async getBlockState(id: number) {
      try {
        return (await sendCommand({ op: "block_state", runtime_id: id })) as BlockStatePayload;
      } catch {
        return null;
      }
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
