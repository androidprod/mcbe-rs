import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { SessionEventDto, StatusPayload } from "@mcbe-rs/api-types";
import { decodeTerrainBinary } from "@mcbe-rs/client";
import { createViewportRenderer, type ViewportRenderer } from "../lib/mc/gpuRenderer";
import { FirstPersonHand } from "../lib/mc/hand";
import { LocalAvatar } from "../lib/mc/localAvatar";
import { RemoteActors } from "../lib/mc/remoteActors";
import { WorldRenderer } from "../lib/mc/renderer";
import { DEFAULT_SKIN_URL } from "../lib/mc/settings";
import { VoxelWorld, type OnlinePaletteEntry } from "../lib/mc/world";
import { blockByName, type BlockId } from "../lib/mc/blocks";
import { STANDING_EYE, SNEAKING_EYE } from "../lib/mc/physics";
import {
  CAMERA_PRESET_LABELS,
  type CameraPreset,
  type McpLogEntry,
  type McpLogPosition,
  type StreamState,
} from "./StreamControlPanel";

function formatLogTime(timestampMs: number): string {
  const d = new Date(timestampMs);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

function tagColorForLabel(label: string, ok: boolean): string {
  if (!ok) return "#ff7878";
  switch (label) {
    case "チャット":
    case "交流":
      return "#55ffff";
    case "採掘":
    case "設置":
    case "クラフト":
      return "#ffd866";
    case "移動":
    case "飛行":
    case "視線":
      return "#80ff20";
    case "アイテム":
    case "持ち替え":
    case "整理":
      return "#d8a6ff";
    case "攻撃":
      return "#ff7878";
    default:
      return "#9fd8ff";
  }
}

function McpLogOverlay({
  position,
  logs,
  hasTopLeftHud,
  hasTopRightBadge,
}: {
  position: McpLogPosition;
  logs: McpLogEntry[];
  hasTopLeftHud: boolean;
  hasTopRightBadge: boolean;
}) {
  if (position === "off") return null;

  const isHorizontal = position === "top" || position === "bottom";
  // Vertical console/chat shows oldest -> newest (newest at bottom, like Minecraft chat/console).
  // Horizontal ticker shows newest first so the latest action is always visible on the left.
  const ordered = isHorizontal ? [...logs].reverse() : logs;

  const extraStyle: React.CSSProperties =
    position === "top"
      ? { top: hasTopLeftHud || hasTopRightBadge ? 50 : 12 }
      : {};

  return (
    <div
      className={`ore-mcp-console ore-mcp-console--${position}`}
      style={extraStyle}
      aria-live="polite"
    >
      <div className="ore-mcp-console__header">
        <span className="ore-mcp-console__title">
          <span
            className={`ore-mcp-console__dot ${ordered.length === 0 ? "ore-mcp-console__dot--idle" : ""}`}
          />
          AI コンソール
        </span>
        {!isHorizontal && (
          <span className="ore-mcp-console__count">{ordered.length}</span>
        )}
      </div>

      <div className="ore-mcp-console__body">
        {ordered.length === 0 ? (
          <div className="ore-mcp-console__empty">
            &gt; AI (MCP) の操作を待機しています...
          </div>
        ) : (
          ordered.map((entry, idx) => {
            const isLatest = isHorizontal ? idx === 0 : idx === ordered.length - 1;
            const tagColor = tagColorForLabel(entry.label, entry.ok);
            const message = entry.detail || entry.label;
            const lineClass = [
              "ore-mcp-console__line",
              isLatest ? "ore-mcp-console__line--latest" : "",
              !entry.ok ? "ore-mcp-console__line--error" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <div
                key={entry.id}
                className={lineClass}
                style={{ borderLeftColor: tagColor }}
              >
                <div className="ore-mcp-console__row">
                  <span className="ore-mcp-console__time">
                    [{formatLogTime(entry.timestamp_ms)}]
                  </span>
                  <span
                    className="ore-mcp-console__tag"
                    style={{ color: tagColor }}
                  >
                    {entry.ok ? entry.label : "失敗"}
                  </span>
                  <span className="ore-mcp-console__msg">{message}</span>
                  {!isHorizontal && (
                    <span className="ore-mcp-console__meta">
                      {entry.duration_ms}ms
                    </span>
                  )}
                </div>
                {!isHorizontal && !entry.ok && entry.error && (
                  <div className="ore-mcp-console__err">↳ {entry.error}</div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/**
 * Full-screen OBS Browser Source 3D viewport served at `http://127.0.0.1:8788/view`.
 * Connects to `/ws` (stream camera mode) and `/bot/ws` + `/bot/terrain.bin` (read-only bot mirror).
 */
export function StreamViewport() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [streamState, setStreamState] = useState<StreamState | null>(null);
  const [coords, setCoords] = useState<[number, number, number] | null>(null);
  const [connected, setConnected] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const streamStateRef = useRef<StreamState | null>(null);
  const statusRef = useRef<StatusPayload | null>(null);
  const externalMotionRef = useRef<{
    feet: [number, number, number];
    rotation: [number, number];
    vel: [number, number, number];
    emaIntervalSec: number;
    on_ground: boolean;
    sneaking: boolean;
    sprinting: boolean;
    at: number;
    source: "ws" | "poll";
  } | null>(null);
  const lastWsMotionAtRef = useRef(0);
  const externalSwingUntilRef = useRef(0);

  // 1. Subscribe to /ws for live stream camera state
  useEffect(() => {
    let active = true;
    let ws: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      if (!active) return;
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      ws = new WebSocket(`${proto}//${window.location.host}/ws`);
      ws.onmessage = (ev) => {
        if (!active) return;
        try {
          const snap = JSON.parse(String(ev.data)) as StreamState;
          streamStateRef.current = snap;
          setStreamState(snap);
        } catch {
          // ignore
        }
      };
      ws.onclose = () => {
        if (!active) return;
        retry = setTimeout(connect, 1500);
      };
    };
    connect();
    return () => {
      active = false;
      if (retry) clearTimeout(retry);
      ws?.close();
    };
  }, []);

  // 2. Main 3D WebGPU/WebGL2 render loop + /bot/* bridge
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let active = true;

    const world = new VoxelWorld();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x78a7ff);
    scene.fog = new THREE.Fog(0x78a7ff, 28, 72);

    const camera = new THREE.PerspectiveCamera(
      72,
      Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight),
      0.08,
      200,
    );

    const hemi = new THREE.HemisphereLight(0xd8ebff, 0x5c5346, 0.9);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff5e0, 0.95);
    sun.position.set(28, 52, 22);
    scene.add(sun);

    const worldRenderer = new WorldRenderer();
    scene.add(worldRenderer.group);
    worldRenderer.rebuild(world);
    const localAvatar = new LocalAvatar();
    scene.add(localAvatar.group);
    const remoteActors = new RemoteActors(async (runtimeId) => {
      try {
        const res = await fetch(`/bot/entity-state/${encodeURIComponent(runtimeId)}`);
        if (!res.ok) return {};
        return (await res.json()) as Record<string, unknown>;
      } catch {
        return {};
      }
    });
    scene.add(remoteActors.group);
    const hand = new FirstPersonHand();

    // Load saved custom skin if any
    void fetch("/bot/skin")
      .then((r) => (r.ok ? r.json() : null))
      .then((skin: { has_custom?: boolean; png_data_url?: string | null; slim?: boolean } | null) => {
        if (!active || !skin) return;
        const url =
          skin.has_custom && skin.png_data_url
            ? skin.png_data_url
            : DEFAULT_SKIN_URL;
        localAvatar.setSkinUrl(url);
        localAvatar.setSlimArms(Boolean(skin.slim));
        hand.setSkinUrl(url);
        hand.setSlimArms(Boolean(skin.slim));
      })
      .catch(() => {});

    let renderer: ViewportRenderer | null = null;
    let activeCanvas: HTMLCanvasElement = document.createElement("canvas");
    activeCanvas.style.width = "100%";
    activeCanvas.style.height = "100%";
    activeCanvas.style.display = "block";
    host.appendChild(activeCanvas);

    // OBS Browser Source (CEF) frequently renders WebGPU as a black frame even when
    // navigator.gpu is exposed. Default to WebGL2 + preserveDrawingBuffer unless ?renderer=webgpu.
    const params = new URLSearchParams(window.location.search);
    const preferWebGL = params.get("renderer") !== "webgpu";

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      if (active) setRenderError("WebGL context lost — waiting for OBS Browser Source to restore...");
    };
    const onContextRestored = () => {
      if (active) setRenderError(null);
    };

    void createViewportRenderer(
      activeCanvas,
      host.clientWidth || 1280,
      host.clientHeight || 720,
      { preferWebGL, preserveDrawingBuffer: true },
    )
      .then((r) => {
        if (!active) {
          r.dispose();
          return;
        }
        renderer = r;
        activeCanvas = r.domElement;
        activeCanvas.addEventListener("webglcontextlost", onContextLost);
        activeCanvas.addEventListener("webglcontextrestored", onContextRestored);
        const w = host.clientWidth || 1280;
        const h = host.clientHeight || 720;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        hand.resize(w, h);
        r.setSize(w, h);
        setRenderError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : String(err);
        setRenderError(
          `3D レンダラーの初期化に失敗しました (${msg})。OBS の「設定 → 詳細設定 → ブラウザソースのハードウェアアクセラレーションを有効にする」を確認してください。`,
        );
      });

    const onResize = () => {
      const w = host.clientWidth || 1280;
      const h = host.clientHeight || 720;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      hand.resize(w, h);
      renderer?.setSize(w, h);
    };
    window.addEventListener("resize", onResize);
    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => onResize()) : null;
    resizeObserver?.observe(host);

    // Bot state polling + /bot/ws events
    let onlineOrigin: [number, number, number] | undefined;
    let lastTerrainKey = "";
    let terrainInFlight = false;
    let terrainNeedsRebuild = false;
    let terrainImmediateRebuild = false;
    let lastTerrainRebuildAt = 0;
    let syncDebounceTimer: ReturnType<typeof setTimeout> | null = null;
    let actionFocus: {
      x: number;
      y: number;
      z: number;
      until: number;
      kind: "break" | "place";
    } | null = null;
    let lastExplicitRot: { pitch: number; yaw: number; changedAt: number } | null = null;
    const setActionFocusIfNear = (bx: number, by: number, bz: number, kind: "break" | "place", durationMs: number) => {
      const ext = externalMotionRef.current;
      if (!ext) return;
      const dx = bx + 0.5 - ext.feet[0];
      const dy = by + 0.5 - (ext.feet[1] + 1.2);
      const dz = bz + 0.5 - ext.feet[2];
      if (dx * dx + dy * dy + dz * dz <= 7.5 * 7.5) {
        actionFocus = {
          x: bx + 0.5,
          y: by + 0.5,
          z: bz + 0.5,
          until: performance.now() + durationMs,
          kind,
        };
      }
    };
    const blockStates = new Map<number, OnlinePaletteEntry>();
    const remoteCracks = new Map<
      string,
      { x: number; y: number; z: number; rate: number; progress: number; updatedAt: number }
    >();

    const fetchTerrain = (obs: StatusPayload, force = false) => {
      if (!obs.connected || terrainInFlight) return;
      const feet =
        obs.predicted_feet ??
        (obs.server_eye ? [obs.server_eye[0], obs.server_eye[1] - 1.62, obs.server_eye[2]] : null);
      if (!feet) return;
      const rd = streamStateRef.current?.config.render_distance ?? 6;
      const radius = Math.max(16, Math.min(64, Math.round(rd * 8)));
      const anchor = (c: number) => Math.floor((Math.floor(c) + 4) / 8) * 8;
      const key = `${anchor(feet[0])},${anchor(feet[1])},${anchor(feet[2])}:${obs.loaded_sub_chunks ?? 0}:r${radius}`;
      if (!force && key === lastTerrainKey) return;
      terrainInFlight = true;
      void fetch(`/bot/terrain.bin?radius=${radius}`)
        .then(async (res) => {
          if (!active || !res.ok || res.status === 204) return;
          const decoded = await decodeTerrainBinary(await res.arrayBuffer());
          if (!active || !decoded?.layers?.length) return;
          lastTerrainKey = key;
          onlineOrigin = decoded.origin;
          const changed = world.applyOnlineTerrain({
            layers: decoded.layers,
            player: decoded.player,
            cells: decoded.cells,
            palette: decoded.palette,
          });
          if (changed) {
            worldRenderer.markDirty();
            terrainNeedsRebuild = true;
          }
        })
        .catch(() => {})
        .finally(() => {
          terrainInFlight = false;
        });
    };

    let obsInFlight = false;
    const pollObs = async () => {
      if (obsInFlight) return;
      obsInFlight = true;
      const controller = new AbortController();
      const abortTimer = setTimeout(() => controller.abort(), 6000);
      try {
        const res = await fetch("/bot/observation", { signal: controller.signal });
        if (!active || !res.ok) return;
        const json = (await res.json()) as { result?: StatusPayload };
        const obs = json.result;
        if (!obs) return;
        statusRef.current = obs;
        setConnected(Boolean(obs.connected));
        if (obs.connected) {
          const feet =
            obs.predicted_feet ??
            (obs.server_eye ? [obs.server_eye[0], obs.server_eye[1] - 1.62, obs.server_eye[2]] : null);
          const nowMs = performance.now();
          // Never overwrite recent live WebSocket motion with a delayed HTTP observation snapshot.
          if (feet && obs.rotation && nowMs - lastWsMotionAtRef.current > 1500) {
            const prev = externalMotionRef.current;
            const dtSec = prev ? (nowMs - prev.at) / 1000 : 0;
            let vel: [number, number, number] = [0, 0, 0];
            if (prev && dtSec >= 0.04 && dtSec <= 1.5) {
              const vx = (feet[0] - prev.feet[0]) / dtSec;
              const vy = (feet[1] - prev.feet[1]) / dtSec;
              const vz = (feet[2] - prev.feet[2]) / dtSec;
              if (Math.hypot(vx, vy, vz) < 28) vel = [vx, vy, vz];
            }
            externalMotionRef.current = {
              feet: [feet[0], feet[1], feet[2]],
              rotation: [obs.rotation[0], obs.rotation[1]],
              vel,
              emaIntervalSec: prev?.emaIntervalSec ?? 0.12,
              on_ground: Boolean(obs.on_ground),
              sneaking: Boolean(obs.sneaking),
              sprinting: Boolean(obs.sprinting),
              at: nowMs,
              source: "poll",
            };
          }
          fetchTerrain(obs);
        }
      } catch {
        // ignore transient poll error
      } finally {
        clearTimeout(abortTimer);
        obsInFlight = false;
      }
    };
    void pollObs();
    const pollTimer = setInterval(() => void pollObs(), 1000);

    const scheduleDebouncedSync = (forceTerrain: boolean) => {
      if (syncDebounceTimer) return;
      syncDebounceTimer = setTimeout(() => {
        syncDebounceTimer = null;
        if (!active) return;
        void pollObs();
        if (forceTerrain && statusRef.current) fetchTerrain(statusRef.current, true);
      }, 260);
    };

    let botWs: WebSocket | null = null;
    let botWsRetry: ReturnType<typeof setTimeout> | null = null;
    const connectBotWs = () => {
      if (!active) return;
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      botWs = new WebSocket(`${proto}//${window.location.host}/bot/ws`);
      botWs.onmessage = (ev) => {
        if (!active) return;
        try {
          const msg = JSON.parse(String(ev.data)) as { event?: SessionEventDto };
          const event = msg.event;
          if (!event) return;
          switch (event.type) {
            case "motion_updated": {
              const nowMs = performance.now();
              const prev = externalMotionRef.current;
              const dtSec = prev ? (nowMs - prev.at) / 1000 : 0;
              let vel: [number, number, number] = [0, 0, 0];
              let emaIntervalSec = prev?.emaIntervalSec ?? 0.06;
              if (prev && dtSec >= 0.015 && dtSec <= 0.8) {
                emaIntervalSec = emaIntervalSec * 0.75 + Math.min(0.45, Math.max(0.045, dtSec)) * 0.25;
                const vx = (event.feet[0] - prev.feet[0]) / dtSec;
                const vy = (event.feet[1] - prev.feet[1]) / dtSec;
                const vz = (event.feet[2] - prev.feet[2]) / dtSec;
                if (Math.hypot(vx, vy, vz) < 28) {
                  vel = [vx, vy, vz];
                }
              }
              lastWsMotionAtRef.current = nowMs;
              if (
                !lastExplicitRot ||
                Math.abs(event.rotation[0] - lastExplicitRot.pitch) > 2.5 ||
                Math.abs((((event.rotation[1] - lastExplicitRot.yaw) % 360) + 540) % 360 - 180) > 2.5
              ) {
                lastExplicitRot = {
                  pitch: event.rotation[0],
                  yaw: event.rotation[1],
                  changedAt: nowMs,
                };
              }
              externalMotionRef.current = {
                feet: event.feet,
                rotation: event.rotation,
                vel,
                emaIntervalSec,
                on_ground: event.on_ground,
                sneaking: event.sneaking,
                sprinting: event.sprinting,
                at: nowMs,
                source: "ws",
              };
              break;
            }
            case "actors_updated":
              remoteActors.applyLivePoses(event.actors);
              break;
            case "local_swing":
              externalSwingUntilRef.current = performance.now() + 260;
              hand.swing();
              break;
            case "entity_animated":
              remoteActors.animate(event.runtime_id, event.action, performance.now());
              break;
            case "entity_hurt":
              remoteActors.hurt(event.runtime_id, performance.now());
              break;
            case "entity_died":
              remoteActors.die(event.runtime_id, performance.now());
              break;
            case "sub_chunks_received":
            case "world_reset":
            case "inventory_updated":
            case "entity_spawned":
            case "entity_removed":
            case "player_roster_changed":
            case "events_lagged":
              if (event.type === "world_reset") {
                remoteCracks.clear();
              }
              scheduleDebouncedSync(
                event.type === "sub_chunks_received" ||
                  event.type === "world_reset" ||
                  event.type === "events_lagged",
              );
              break;
            case "time_updated":
              worldRenderer.setWorldTime(event.time);
              break;
            case "block_break_progress": {
              const [bx, by, bz] = event.position;
              const k = `${bx},${by},${bz}`;
              const nowMs = performance.now();
              if (event.action === "stop") {
                remoteCracks.delete(k);
              } else if (event.action === "start") {
                setActionFocusIfNear(bx, by, bz, "break", 1400);
                remoteCracks.set(k, {
                  x: bx,
                  y: by,
                  z: bz,
                  rate: Math.max(1, event.rate),
                  progress: 0,
                  updatedAt: nowMs,
                });
              } else {
                setActionFocusIfNear(bx, by, bz, "break", 1200);
                const cur = remoteCracks.get(k);
                if (cur) {
                  cur.rate = Math.max(1, event.rate);
                  cur.updatedAt = nowMs;
                } else {
                  remoteCracks.set(k, {
                    x: bx,
                    y: by,
                    z: bz,
                    rate: Math.max(1, event.rate),
                    progress: 0,
                    updatedAt: nowMs,
                  });
                }
              }
              break;
            }
            case "block_updated": {
              remoteCracks.delete(`${event.x},${event.y},${event.z}`);
              if (!onlineOrigin) break;
              const originSnap = onlineOrigin;
              const applyBlock = (entry: OnlinePaletteEntry) => {
                const [ox, oy, oz] = world.botOrigin;
                const lx = event.x - originSnap[0] + ox;
                const ly = event.y - originSnap[1] + oy;
                const lz = event.z - originSnap[2] + oz;
                const prevVisual = world.visualAt(lx, ly, lz);
                const prev = world.applyOnlineBlockUpdate(
                  event.x,
                  event.y,
                  event.z,
                  blockByName(entry.name ?? undefined) as BlockId,
                  originSnap,
                  event.runtime_id,
                  entry,
                  event.layer ?? 0,
                );
                if (prev !== null) {
                  worldRenderer.markDirty();
                  terrainNeedsRebuild = true;
                  terrainImmediateRebuild = true;
                  if ((event.layer ?? 0) === 0) {
                    const nextVisual = world.visualAt(lx, ly, lz);
                    if (nextVisual.name === "air" && prevVisual.name !== "air") {
                      setActionFocusIfNear(event.x, event.y, event.z, "break", 1100);
                      worldRenderer.particles.spawnBreakParticles(
                        lx,
                        ly,
                        lz,
                        prev,
                        prevVisual.tint ?? [155, 155, 155],
                      );
                    } else if (nextVisual.name !== "air" && prevVisual.name === "air") {
                      setActionFocusIfNear(event.x, event.y, event.z, "place", 1150);
                      worldRenderer.particles.spawnPlaceParticles(lx, ly, lz);
                    }
                  }
                }
              };
              const cached = blockStates.get(event.runtime_id);
              if (cached) {
                applyBlock(cached);
              } else {
                void fetch(`/bot/block-state/${event.runtime_id}`)
                  .then((r) => (r.ok ? r.json() : null))
                  .then((res: { result?: OnlinePaletteEntry } | null) => {
                    if (!active || !res?.result) return;
                    blockStates.set(event.runtime_id, res.result);
                    applyBlock(res.result);
                  })
                  .catch(() => {});
              }
              break;
            }
            default:
              break;
          }
        } catch {
          // ignore
        }
      };
      botWs.onclose = () => {
        if (!active) return;
        botWsRetry = setTimeout(connectBotWs, 1500);
      };
    };
    connectBotWs();

    // Smooth camera & avatar state
    const botLocalPos = new THREE.Vector3(72, 16, 72);
    let botYaw = 0;
    let botPitch = 0;
    let orbitAngle = 0;
    let lastPos = new THREE.Vector3();
    let lastCoordUiAt = 0;
    let lastFrame = performance.now();
    let raf = 0;

    const smoothCamPos = new THREE.Vector3(72, 18, 78);
    const smoothCamLook = new THREE.Vector3(72, 16, 72);
    let camInitialized = false;

    const rayDir = new THREE.Vector3();
    const clipCameraDist = (origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number) => {
      const steps = Math.ceil(maxDist / 0.25);
      for (let i = 1; i <= steps; i++) {
        const d = (i / steps) * maxDist;
        const px = origin.x + dir.x * d;
        const py = origin.y + dir.y * d;
        const pz = origin.z + dir.z * d;
        if (world.isSolid(Math.floor(px), Math.floor(py), Math.floor(pz))) {
          return Math.max(0.6, d - 0.3);
        }
      }
      return maxDist;
    };

    const tick = (now: number) => {
      if (!active) return;
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;

      const sState = streamStateRef.current;
      const cfg = sState?.config;
      const activeMode: CameraPreset = sState?.active_mode ?? "third_back";
      const live = statusRef.current;
      const ext = externalMotionRef.current;
      const [ox, oy, oz] = world.botOrigin;

      const targetFov = cfg?.fov ?? 72;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
      const viewBlocks = Math.max(16, (cfg?.render_distance ?? 6) * 8);
      const targetFar = Math.max(150, viewBlocks * 2.5);
      if (Math.abs(camera.far - targetFar) > 0.5) {
        camera.far = targetFar;
        camera.updateProjectionMatrix();
      }

      const activeFocus = actionFocus && now < actionFocus.until ? actionFocus : null;
      if (!activeFocus) actionFocus = null;
      const focusLocalPos =
        activeFocus && onlineOrigin
          ? new THREE.Vector3(
              activeFocus.x - onlineOrigin[0] + ox,
              activeFocus.y - onlineOrigin[1] + oy,
              activeFocus.z - onlineOrigin[2] + oz,
            )
          : null;

      if (ext && onlineOrigin) {
        // Short damped dead-reckoning + adaptive smoothing keeps motion fluid during network lag.
        const sinceExt = Math.min(0.24, Math.max(0, (now - ext.at) / 1000));
        const lead = sinceExt * (1 - sinceExt / 0.48);
        const tx = ext.feet[0] + ext.vel[0] * lead - onlineOrigin[0] + ox;
        const ty = ext.feet[1] + ext.vel[1] * lead - onlineOrigin[1] + oy;
        const tz = ext.feet[2] + ext.vel[2] * lead - onlineOrigin[2] + oz;
        let targetPitch = (-ext.rotation[0] * Math.PI) / 180;
        let targetYaw = ((180 - ext.rotation[1]) * Math.PI) / 180;

        // 1. Block break / place focus: steer bot & camera gaze toward the target block.
        if (focusLocalPos) {
          const curEyeY = ty + (ext.sneaking ? SNEAKING_EYE : STANDING_EYE);
          const fdx = focusLocalPos.x - tx;
          const fdy = focusLocalPos.y - curEyeY;
          const fdz = focusLocalPos.z - tz;
          const horiz = Math.hypot(fdx, fdz);
          if (horiz > 0.05 || Math.abs(fdy) > 0.05) {
            targetYaw = Math.atan2(-fdx, -fdz);
            targetPitch = Math.max(-1.42, Math.min(1.42, Math.atan2(fdy, Math.max(0.05, horiz))));
          }
        } else {
          // 2. Movement gaze: when moving without a recent explicit camera turn, look toward travel direction.
          const horizSpeed = Math.hypot(ext.vel[0], ext.vel[2]);
          const recentExplicitTurn = lastExplicitRot !== null && now - lastExplicitRot.changedAt < 800;
          if (horizSpeed > 0.6 && !recentExplicitTurn) {
            targetYaw = Math.atan2(-ext.vel[0], -ext.vel[2]);
            const travelPitch = Math.max(
              -0.45,
              Math.min(0.45, Math.atan2(ext.vel[1], Math.max(1.5, horizSpeed)) * 0.55 - 0.05),
            );
            targetPitch = travelPitch;
          }
        }

        const adaptiveRate = Math.max(6.5, Math.min(16, 1.1 / Math.max(0.055, ext.emaIntervalSec)));
        const alpha = 1 - Math.exp(-adaptiveRate * dt);
        const rotRate = focusLocalPos ? Math.max(14, adaptiveRate * 1.4) : Math.max(9, adaptiveRate * 1.15);
        const rotAlpha = 1 - Math.exp(-rotRate * dt);
        if (botLocalPos.distanceToSquared(new THREE.Vector3(tx, ty, tz)) > 64) {
          botLocalPos.set(tx, ty, tz);
          botYaw = targetYaw;
          botPitch = targetPitch;
        } else {
          botLocalPos.x += (tx - botLocalPos.x) * alpha;
          botLocalPos.y += (ty - botLocalPos.y) * alpha;
          botLocalPos.z += (tz - botLocalPos.z) * alpha;
          const yawDiff = Math.atan2(Math.sin(targetYaw - botYaw), Math.cos(targetYaw - botYaw));
          botYaw += yawDiff * rotAlpha;
          botPitch += (targetPitch - botPitch) * rotAlpha;
        }
        if (now - lastCoordUiAt > 150) {
          lastCoordUiAt = now;
          setCoords([Math.floor(ext.feet[0]), Math.floor(ext.feet[1]), Math.floor(ext.feet[2])]);
        }
      }

      const movedDist = botLocalPos.distanceTo(lastPos);
      const isMoving = movedDist > 0.005;
      lastPos.copy(botLocalPos);
      const isSneaking = Boolean(ext?.sneaking);
      const isSprinting = Boolean(ext?.sprinting);
      const isSwinging = now < externalSwingUntilRef.current;
      const eyeY = botLocalPos.y + (isSneaking ? SNEAKING_EYE : STANDING_EYE);

      const equipped = live?.inventory?.slots?.[live.inventory.selected ?? 0] ?? null;
      hand.setHeldItem(equipped?.name, equipped?.block_name);
      hand.update(dt, isMoving, isSprinting);

      localAvatar.setArmor(live?.inventory?.armor?.map((item) => item?.name ?? null));
      localAvatar.setHeldItems(equipped, live?.inventory?.offhand ?? null);
      localAvatar.update(dt, {
        visible: activeMode !== "first_person",
        feetX: botLocalPos.x,
        feetY: botLocalPos.y,
        feetZ: botLocalPos.z,
        yaw: botYaw,
        pitch: botPitch,
        isMoving,
        isSprinting,
        isSneaking,
        isSwinging,
      });

      remoteActors.update(live?.connected ? live.actors : undefined, onlineOrigin, world.botOrigin, dt);

      // Compute desired camera position & lookAt for activeMode
      const eyeVec = new THREE.Vector3(botLocalPos.x, eyeY, botLocalPos.z);
      const desiredPos = new THREE.Vector3();
      const desiredLook = new THREE.Vector3();

      if (activeMode === "first_person") {
        desiredPos.copy(eyeVec);
        const lookVec = new THREE.Vector3(
          -Math.sin(botYaw) * Math.cos(botPitch),
          Math.sin(botPitch),
          -Math.cos(botYaw) * Math.cos(botPitch),
        );
        desiredLook.copy(eyeVec).add(lookVec);
        camera.position.copy(desiredPos);
        camera.lookAt(desiredLook);
        smoothCamPos.copy(desiredPos);
        smoothCamLook.copy(desiredLook);
        camInitialized = true;
      } else if (activeMode === "third_back" || activeMode === "third_front") {
        const sign = activeMode === "third_back" ? 1 : -1;
        rayDir.set(
          Math.sin(botYaw) * Math.cos(botPitch) * sign,
          -Math.sin(botPitch) * sign + 0.12,
          Math.cos(botYaw) * Math.cos(botPitch) * sign,
        ).normalize();
        const dist = clipCameraDist(eyeVec, rayDir, 4.4);
        desiredPos.copy(eyeVec).addScaledVector(rayDir, dist);
        desiredLook.set(botLocalPos.x, botLocalPos.y + 1.25, botLocalPos.z);
        if (focusLocalPos) {
          desiredLook.lerp(focusLocalPos, 0.38);
        }
      } else if (activeMode === "orbit") {
        orbitAngle += (cfg?.orbit_speed ?? 0.35) * dt;
        const dist = cfg?.orbit_distance ?? 5.5;
        const height = cfg?.orbit_height ?? 2.2;
        rayDir.set(Math.cos(orbitAngle), height / Math.max(1, dist), Math.sin(orbitAngle)).normalize();
        const clipped = clipCameraDist(eyeVec, rayDir, Math.hypot(dist, height));
        desiredPos.copy(eyeVec).addScaledVector(rayDir, clipped);
        desiredLook.set(botLocalPos.x, botLocalPos.y + 1.15, botLocalPos.z);
        if (focusLocalPos) {
          desiredLook.lerp(focusLocalPos, 0.35);
        }
      } else {
        // fixed camera
        const [fx, fy, fz] = cfg?.fixed_position ?? [0, 72, 8];
        if (onlineOrigin) {
          desiredPos.set(fx - onlineOrigin[0] + ox, fy - onlineOrigin[1] + oy, fz - onlineOrigin[2] + oz);
        } else {
          desiredPos.set(botLocalPos.x, botLocalPos.y + 3, botLocalPos.z + 6);
        }
        if (cfg?.fixed_look_at_bot ?? true) {
          desiredLook.set(botLocalPos.x, botLocalPos.y + 1.15, botLocalPos.z);
          if (focusLocalPos) {
            desiredLook.lerp(focusLocalPos, 0.35);
          }
        } else {
          const fyaw = ((180 - (cfg?.fixed_yaw ?? 0)) * Math.PI) / 180;
          const fpitch = (-(cfg?.fixed_pitch ?? 12) * Math.PI) / 180;
          desiredLook.set(
            desiredPos.x - Math.sin(fyaw) * Math.cos(fpitch) * 10,
            desiredPos.y + Math.sin(fpitch) * 10,
            desiredPos.z - Math.cos(fyaw) * Math.cos(fpitch) * 10,
          );
        }
      }

      if (activeMode !== "first_person") {
        if (!camInitialized) {
          smoothCamPos.copy(desiredPos);
          smoothCamLook.copy(desiredLook);
          camInitialized = true;
        } else {
          const camAlpha = 1 - Math.exp(-8 * dt);
          smoothCamPos.lerp(desiredPos, camAlpha);
          smoothCamLook.lerp(desiredLook, camAlpha);
        }
        camera.position.copy(smoothCamPos);
        camera.lookAt(smoothCamLook);
      }

      if (terrainNeedsRebuild && (terrainImmediateRebuild || now - lastTerrainRebuildAt >= 120)) {
        terrainNeedsRebuild = false;
        terrainImmediateRebuild = false;
        lastTerrainRebuildAt = now;
        worldRenderer.rebuild(world);
      }
      if (onlineOrigin && remoteCracks.size > 0) {
        const activeCracks: Array<{ x: number; y: number; z: number; progress: number }> = [];
        for (const [k, crack] of remoteCracks) {
          if (now - crack.updatedAt > 12_000) {
            remoteCracks.delete(k);
            continue;
          }
          crack.progress = Math.min(0.99, crack.progress + (crack.rate / 65535) * dt * 20);
          const lx = crack.x - onlineOrigin[0] + ox;
          const ly = crack.y - onlineOrigin[1] + oy;
          const lz = crack.z - onlineOrigin[2] + oz;
          if (world.inBounds(lx, ly, lz)) {
            activeCracks.push({ x: lx, y: ly, z: lz, progress: crack.progress });
          }
        }
        worldRenderer.setRemoteCracks(activeCracks);
      } else {
        worldRenderer.setRemoteCracks([]);
      }
      if (typeof live?.last_server_time === "number") {
        worldRenderer.setWorldTime(live.last_server_time);
      }
      worldRenderer.update(dt);
      const sky = worldRenderer.computeSky(camera.position);
      (scene.background as THREE.Color).copy(sky.skyColor);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(sky.fogColor);
        if (sky.fogFar >= 24) {
          scene.fog.near = Math.max(sky.fogNear, viewBlocks * 0.8);
          scene.fog.far = Math.max(sky.fogFar, viewBlocks * 1.35);
        } else {
          scene.fog.near = sky.fogNear;
          scene.fog.far = sky.fogFar;
        }
      }
      hemi.intensity = sky.hemiIntensity;
      sun.intensity = sky.sunIntensity;
      sun.position.copy(sky.sunPosition);

      if (renderer) {
        try {
          renderer.render(scene, camera);
          if (activeMode === "first_person") {
            hand.render(renderer);
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          setRenderError(`描画エラー: ${msg}`);
        }
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      active = false;
      cancelAnimationFrame(raf);
      clearInterval(pollTimer);
      if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
      if (botWsRetry) clearTimeout(botWsRetry);
      botWs?.close();
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      activeCanvas.removeEventListener("webglcontextlost", onContextLost);
      activeCanvas.removeEventListener("webglcontextrestored", onContextRestored);
      hand.dispose();
      localAvatar.dispose();
      remoteActors.dispose();
      worldRenderer.dispose();
      renderer?.dispose();
      if (activeCanvas.parentNode === host) host.removeChild(activeCanvas);
    };
  }, []);

  const showBadge = streamState?.config.show_camera_badge ?? true;
  const showHud = streamState?.config.show_hud ?? false;
  const mcpLogPosition: McpLogPosition = streamState?.config.mcp_log_position ?? "left";
  const mcpLogs: McpLogEntry[] = streamState?.mcp_logs ?? [];

  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", background: "#78a7ff" }}>
      <div ref={hostRef} style={{ width: "100%", height: "100%" }} />

      {renderError && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            background: "rgba(18, 20, 26, 0.88)",
            color: "#ffd0d0",
            fontFamily: "sans-serif",
            fontSize: 16,
            textAlign: "center",
            lineHeight: 1.6,
          }}
        >
          <div style={{ maxWidth: 680 }}>{renderError}</div>
        </div>
      )}

      {showHud && (
        <div
          style={{
            position: "fixed",
            top: 12,
            left: 12,
            padding: "6px 12px",
            background: "rgba(18, 20, 26, 0.72)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 4,
            color: "#f2f4f8",
            fontSize: 13,
            fontFamily: "monospace",
            pointerEvents: "none",
          }}
        >
          {connected && coords ? `XYZ: ${coords[0]}, ${coords[1]}, ${coords[2]}` : "Waiting for bot..."}
        </div>
      )}

      {showBadge && streamState && (
        <div
          style={{
            position: "fixed",
            top: 12,
            right: 12,
            padding: "5px 10px",
            background: "rgba(18, 20, 26, 0.72)",
            border: "1px solid rgba(255,255,255,0.22)",
            borderRadius: 4,
            color: "#f2f4f8",
            fontSize: 12,
            pointerEvents: "none",
          }}
        >
          CAM: {CAMERA_PRESET_LABELS[streamState.active_mode]}
          {streamState.config.mode === "auto" && streamState.next_switch_in_secs != null
            ? ` (${streamState.next_switch_in_secs}s)`
            : ""}
        </div>
      )}

      <McpLogOverlay
        position={mcpLogPosition}
        logs={mcpLogs}
        hasTopLeftHud={showHud}
        hasTopRightBadge={Boolean(showBadge && streamState)}
      />
    </div>
  );
}
