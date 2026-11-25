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
  let token = options.token;
  let tokenRequest: Promise<string> | null = null;

  async function getToken(): Promise<string> {
    if (token) return token;
    if (!tokenRequest) {
      tokenRequest = fetch(`${httpBase}/session-token`, { cache: "no-store" })
        .then(async (res) => {
          if (!res.ok) throw new Error(`API token request failed (HTTP ${res.status})`);
          const payload = (await res.json()) as { token?: unknown };
          if (typeof payload.token !== "string" || payload.token.length === 0) {
            throw new Error("API returned an invalid session token");
          }
          token = payload.token;
          return token;
        })
        .catch((error: unknown) => {
          tokenRequest = null;
          throw error;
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
      const socket = new WebSocket(wsUrl, [`mcbe-rs-auth.${tokenHex}`]);
      ws = socket;

      socket.onmessage = (ev) => {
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
        if (ws === socket) ws = null;
        for (const [id, entry] of pending) {
          clearTimeout(entry.timer);
          entry.reject(new Error("WebSocket disconnected"));
          pending.delete(id);
        }
        if (!disposed) {
          reconnectTimer = setTimeout(() => void connect(), 1000);
        }
      };
      socket.onerror = () => socket.close();
    } catch {
      if (!disposed) {
        reconnectTimer = setTimeout(() => void connect(), 1000);
      }
    }
  }

  connect();

  async function callHttp(path: string, init?: RequestInit): Promise<unknown> {
    const apiToken = await getToken();
    const headers: Record<string, string> = {
      ...(init?.headers as Record<string, string> | undefined),
    };
    headers.Authorization = `Bearer ${apiToken}`;
    const res = await fetch(`${httpBase}${path}`, { ...init, headers });
    const json = (await res.json()) as CommandResult;
    if (!res.ok || json.error) {
      throw new Error(json.error ?? `HTTP ${res.status}`);
    }
    return json.result;
  }

  async function sendCommand(cmd: Command): Promise<unknown> {
    if (ws && ws.readyState === WebSocket.OPEN) {
      const id = nextId++;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error(`Command ${cmd.op} timed out`));
        }, 10_000);
        pending.set(id, { resolve, reject, timer });
        ws!.send(JSON.stringify({ id, ...cmd }));
      });
    }
    if (cmd.op === "status") {
      return callHttp("/status");
    }
    if (cmd.op === "terrain") {
      return callHttp("/terrain");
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
    sendCommand,
    async getTerrain() {
      return (await sendCommand({ op: "terrain" })) as TerrainPayload | null;
    },
    async getBlockState(id: number) {
      try {
        return (await callHttp(`/block-states/${id}`)) as BlockStatePayload;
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
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (ws) ws.close();
      ws = null;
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
