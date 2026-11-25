import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import type { McbeClient } from "@mcbe-rs/client";
import type {
  Command,
  SessionEventDto,
  StatusPayload,
} from "@mcbe-rs/api-types";
import {
  BLOCKS,
  HOTBAR_BLOCKS,
  INVENTORY_BLOCKS,
  type BlockId,
} from "../lib/mc/blocks";
import { FirstPersonHand } from "../lib/mc/hand";
import { PaperDollRenderer } from "../lib/mc/paperdoll";
import { raycast, stepPlayer, type Hit, type PlayerBody } from "../lib/mc/physics";
import { WorldRenderer } from "../lib/mc/renderer";
import { sound } from "../lib/mc/sound";
import { VoxelWorld } from "../lib/mc/world";
import { createFacet, useFacetValue } from "../facet";
import {
  OreBadge,
  OreButton,
  OreDialog,
  OrePanel,
  OreToggle,
} from "./ore/OrePrimitives";

export type ConnectionMode = "tauri" | "websocket";

export interface ConnectionSettings {
  mode: ConnectionMode;
  wsUrl: string;
  server: string;
  authMode: "offline" | "online";
  playerName: string;
}

export interface MinecraftGameProps {
  client: McbeClient;
  connectionSettings?: ConnectionSettings;
  onApplyConnectionSettings?: (settings: ConnectionSettings) => Promise<void> | void;
}

type Keys = {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  space: boolean;
  shift: boolean;
  ctrl: boolean;
};

type ChatEntry = {
  id: number;
  time: string;
  text: string;
  source?: string | null;
};

const SENS = 0.0022;

function mcYawPitch(yawRad: number, pitchRad: number): { yaw: number; pitch: number } {
  const yaw = ((-yawRad * 180) / Math.PI + 180 + 360) % 360;
  const pitch = (pitchRad * 180) / Math.PI;
  return { yaw, pitch };
}

function formatTime(): string {
  return new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
}

export function MinecraftGame({
  client,
  connectionSettings,
  onApplyConnectionSettings,
}: MinecraftGameProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const paperDollCanvasRef = useRef<HTMLCanvasElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  const worldRef = useRef(new VoxelWorld());
  const bodyRef = useRef<PlayerBody | null>(null);
  const worldRendererRef = useRef<WorldRenderer | null>(null);
  const handRef = useRef<FirstPersonHand | null>(null);
  const paperDollRef = useRef<PaperDollRenderer | null>(null);
  const keysRef = useRef<Keys>({
    w: false,
    a: false,
    s: false,
    d: false,
    space: false,
    shift: false,
    ctrl: false,
  });

  const lockedRef = useRef(false);
  const slotRef = useRef(0);
  const hotbarRef = useRef<BlockId[]>([...HOTBAR_BLOCKS]);
  const lookSyncAt = useRef(0);
  const walkSyncAt = useRef(0);
  const jumpSyncAt = useRef(0);
  const terrainSigRef = useRef("");

  // Facets for high-frequency HUD telemetry (Ore UI @react-facet pattern)
  const statusFacet = useMemo(() => createFacet<StatusPayload | null>(null), []);
  const networkErrFacet = useMemo(() => createFacet<string>(""), []);
  const coordsFacet = useMemo(
    () => createFacet<{ x: number; y: number; z: number }>({ x: 0, y: 0, z: 0 }),
    [],
  );

  const status = useFacetValue(statusFacet);
  const networkError = useFacetValue(networkErrFacet);
  const coords = useFacetValue(coordsFacet);

  const [playing, setPlaying] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [invOpen, setInvOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const [slot, setSlot] = useState(0);
  const [hotbarBlocks, setHotbarBlocks] = useState<BlockId[]>([...HOTBAR_BLOCKS]);
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<ChatEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [autoJump, setAutoJump] = useState(false);
  const [fov, setFov] = useState(75);
  const [sensitivity, setSensitivity] = useState(1.0);

  const [draftConn, setDraftConn] = useState<ConnectionSettings>(
    () =>
      connectionSettings ?? {
        mode: client.mode,
        wsUrl: "ws://127.0.0.1:8787/ws",
        server: "127.0.0.1:19132",
        authMode: "offline",
        playerName: "mcbe-rs",
      },
  );

  useEffect(() => {
    if (connectionSettings) {
      setDraftConn(connectionSettings);
    }
  }, [connectionSettings]);

  const appendLog = useCallback((text: string, source?: string | null) => {
    setChatLog((prev) => [
      ...prev.slice(-40),
      { id: Date.now() + Math.random(), time: formatTime(), text, source },
    ]);
  }, []);

  const sendCommand = useCallback(
    async (cmd: Command) => {
      const isLifecycle =
        cmd.op === "connect" ||
        cmd.op === "disconnect" ||
        cmd.op === "reconnect" ||
        cmd.op === "clear_account";
      if (isLifecycle) setBusy(true);
      try {
        const result = await client.sendCommand(cmd);
        if (cmd.op === "chat") {
          setChatInput("");
          appendLog(`You: ${cmd.text}`);
        } else if (cmd.op === "disconnect") {
          statusFacet.set({ connected: false, loaded_sub_chunks: 0, terrain: null });
        } else if (cmd.op === "connect" || cmd.op === "reconnect") {
          statusFacet.set({
            connected: true,
            phase: "ResourcePacks",
            loaded_sub_chunks: 0,
            terrain: null,
          });
        } else if (isLifecycle && result && typeof result === "object") {
          statusFacet.set((prev) => ({
            ...(prev ?? { connected: false }),
            ...(result as Partial<StatusPayload>),
          }));
        }
        networkErrFacet.set("");
        return true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Command failed";
        networkErrFacet.set(msg);
        appendLog(`[Error] ${msg}`);
        return false;
      } finally {
        if (isLifecycle) setBusy(false);
      }
    },
    [appendLog, client, networkErrFacet, statusFacet],
  );

  // Subscribe to real-time session events + periodic status polling
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const unsub = client.subscribeEvents((event: SessionEventDto) => {
      if (!active) return;
      switch (event.type) {
        case "text_received":
          appendLog(event.text, event.source);
          break;
        case "disconnected":
          appendLog(`Disconnected (code ${event.reason_code}): ${event.message ?? ""}`);
          statusFacet.set((prev) => prev ? { ...prev, connected: false, terrain: null } : prev);
          break;
        case "status_changed":
          if (event.status !== "active") {
            statusFacet.set((prev) =>
              prev ? { ...prev, connected: false, terrain: null } : prev,
            );
          }
          break;
        case "phase_changed":
          statusFacet.set((prev) => (prev ? { ...prev, phase: event.phase } : prev));
          break;
        case "sub_chunks_received":
          statusFacet.set((prev) =>
            prev ? { ...prev, loaded_sub_chunks: event.loaded_sub_chunks } : prev,
          );
          break;
        case "world_reset":
          statusFacet.set((prev) =>
            prev ? { ...prev, terrain: null, loaded_sub_chunks: 0 } : prev,
          );
          break;
      }
    });

    async function poll() {
      try {
        const next = await client.getStatus();
        if (!active) return;
        statusFacet.set(next);
        networkErrFacet.set("");
      } catch (err) {
        if (!active) return;
        networkErrFacet.set(
          err instanceof Error ? err.message : "Server unreachable",
        );
      } finally {
        if (active) {
          timer = setTimeout(poll, document.hidden ? 2500 : 600);
        }
      }
    }

    void poll();

    return () => {
      active = false;
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, [appendLog, client, networkErrFacet, statusFacet]);

  // Sync terrain from status payload into VoxelWorld
  useEffect(() => {
    if (!playing) return;
    const terrain = status?.terrain;
    if (!terrain || !Array.isArray(terrain.layers) || terrain.layers.length === 0) {
      if (terrainSigRef.current) {
        terrainSigRef.current = "";
        worldRef.current.resetOnlineTerrain();
        worldRendererRef.current?.markDirty();
        const body = bodyRef.current;
        if (body) {
          body.pos = worldRef.current.spawnPoint();
          body.vel = { x: 0, y: 0, z: 0 };
        }
      }
      return;
    }
    const sig = `${terrain.origin?.join(",") ?? ""}:${terrain.layers.length}:${status?.loaded_sub_chunks ?? 0}`;
    if (sig === terrainSigRef.current) return;
    terrainSigRef.current = sig;
    worldRef.current.applyOnlineTerrain({
      layers: terrain.layers,
      player: terrain.player,
      cells: terrain.cells,
      palette: terrain.palette,
    });
    worldRendererRef.current?.markDirty();
    const body = bodyRef.current;
    if (body) {
      body.pos = worldRef.current.spawnPoint();
      body.vel = { x: 0, y: 0, z: 0 };
      const rotation = status?.rotation;
      if (rotation) {
        body.pitch = (rotation[0] * Math.PI) / 180;
        body.yaw = ((180 - rotation[1]) * Math.PI) / 180;
      }
    }
  }, [playing, status?.loaded_sub_chunks, status?.terrain]);

  // Three.js 3D Viewport & Game Loop
  useEffect(() => {
    if (!playing) return;
    const host = viewportRef.current;
    if (!host) return;

    const world = worldRef.current;
    const initialTerrain = statusFacet.get()?.terrain;
    if (initialTerrain?.layers?.length) {
      world.applyOnlineTerrain({
        layers: initialTerrain.layers,
        player: initialTerrain.player,
        cells: initialTerrain.cells,
        palette: initialTerrain.palette,
      });
    } else {
      world.generate();
    }
    const spawn = world.spawnPoint();
    const body: PlayerBody = {
      pos: { x: spawn.x, y: spawn.y, z: spawn.z },
      vel: { x: 0, y: 0, z: 0 },
      yaw: 0,
      pitch: 0,
      onGround: false,
      sneaking: false,
    };
    const initialRotation = statusFacet.get()?.rotation;
    if (initialRotation) {
      body.pitch = (initialRotation[0] * Math.PI) / 180;
      body.yaw = ((180 - initialRotation[1]) * Math.PI) / 180;
    }
    bodyRef.current = body;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x78a7ff);
    scene.fog = new THREE.Fog(0x78a7ff, 28, 72);

    const camera = new THREE.PerspectiveCamera(
      fov,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.05,
      150,
    );
    camera.rotation.order = "YXZ";

    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x444455, 0.9);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff5e0, 0.85);
    sun.position.set(24, 48, 16);
    scene.add(sun);

    const worldRenderer = new WorldRenderer();
    worldRendererRef.current = worldRenderer;
    worldRenderer.rebuild(world);
    scene.add(worldRenderer.group);

    const hand = new FirstPersonHand();
    hand.resize(host.clientWidth, host.clientHeight);
    handRef.current = hand;
    scene.add(camera);

    let paperDoll: PaperDollRenderer | null = null;
    if (paperDollCanvasRef.current) {
      paperDoll = new PaperDollRenderer(paperDollCanvasRef.current);
      paperDollRef.current = paperDoll;
    }

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
      hand.resize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const onPointerLockChange = () => {
      lockedRef.current = document.pointerLockElement === renderer.domElement;
    };
    document.addEventListener("pointerlockchange", onPointerLockChange);

    const onMouseMove = (e: MouseEvent) => {
      if (!lockedRef.current) return;
      body.yaw -= e.movementX * SENS * sensitivity;
      body.pitch = Math.max(
        -Math.PI / 2 + 0.01,
        Math.min(Math.PI / 2 - 0.01, body.pitch - e.movementY * SENS * sensitivity),
      );
      if (statusFacet.get()?.connected) {
        const now = performance.now();
        if (now - lookSyncAt.current >= 180) {
          lookSyncAt.current = now;
          const m = mcYawPitch(body.yaw, body.pitch);
          void sendCommand({ op: "look", pitch: m.pitch, yaw: m.yaw });
        }
      }
    };
    window.addEventListener("mousemove", onMouseMove);

    let currentHit: Hit | null = null;
    let miningTarget: { x: number; y: number; z: number; elapsed: number } | null = null;
    let leftMouseDown = false;
    const onMouseDown = (e: MouseEvent) => {
      if (pauseOpen || invOpen || settingsOpen || chatOpen) return;
      if (!lockedRef.current) {
        renderer.domElement.requestPointerLock?.();
        return;
      }
      if (!currentHit) return;
      if (e.button === 0) {
        leftMouseDown = true;
        miningTarget = { x: currentHit.x, y: currentHit.y, z: currentHit.z, elapsed: 0 };
      } else if (e.button === 2) {
        const blockId = hotbarRef.current[slotRef.current] ?? 1;
        const nx = currentHit.x + currentHit.nx;
        const ny = currentHit.y + currentHit.ny;
        const nz = currentHit.z + currentHit.nz;
        if (world.placeBlock(nx, ny, nz, blockId, body.pos)) {
          worldRenderer.markDirty();
          hand.swing();
          sound.playPlace();
        }
      }
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        leftMouseDown = false;
        miningTarget = null;
        worldRenderer.setBreakProgress(null, null);
      }
    };
    const onWindowBlur = () => {
      leftMouseDown = false;
      miningTarget = null;
      worldRenderer.setBreakProgress(null, null);
    };
    const onContextMenu = (e: MouseEvent) => e.preventDefault();
    renderer.domElement.addEventListener("mousedown", onMouseDown);
    renderer.domElement.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("blur", onWindowBlur);

    let raf = 0;
    let last = performance.now();
    let lastCoordUpdate = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const keys = keysRef.current;
      const blocked = pauseOpen || invOpen || settingsOpen || chatOpen;
      const forward = blocked ? 0 : (keys.w ? 1 : 0) - (keys.s ? 1 : 0);
      const strafe = blocked ? 0 : (keys.d ? 1 : 0) - (keys.a ? 1 : 0);
      const jump = !blocked && keys.space;

      stepPlayer(
        world,
        body,
        {
          forward,
          strafe,
          jump,
          sneak: !blocked && keys.shift,
          sprint: !blocked && keys.ctrl,
        },
        dt,
      );

      if (statusFacet.get()?.connected && !blocked) {
        if (now - walkSyncAt.current >= 220 && (forward !== 0 || strafe !== 0)) {
          walkSyncAt.current = now;
          if (Math.abs(forward) >= Math.abs(strafe)) {
            void sendCommand({ op: "walk", distance: forward < 0 ? -1 : 1 });
          } else {
            void sendCommand({ op: "walk_x", distance: strafe < 0 ? -1 : 1 });
          }
        }
        if (jump && now - jumpSyncAt.current >= 200) {
          jumpSyncAt.current = now;
          void sendCommand({ op: "jump" });
        }
      }

      camera.position.set(body.pos.x, body.pos.y, body.pos.z);
      camera.rotation.set(body.pitch, body.yaw, 0, "YXZ");

      currentHit = raycast(world, body.pos, body.yaw, body.pitch, 5);
      worldRenderer.setHighlight(currentHit);
      if (leftMouseDown && currentHit) {
        if (
          !miningTarget ||
          miningTarget.x !== currentHit.x ||
          miningTarget.y !== currentHit.y ||
          miningTarget.z !== currentHit.z
        ) {
          miningTarget = { x: currentHit.x, y: currentHit.y, z: currentHit.z, elapsed: 0 };
        }
        const blockId = world.get(currentHit.x, currentHit.y, currentHit.z);
        const breakTime = BLOCKS[blockId]?.breakTime ?? -1;
        if (breakTime > 0 && miningTarget) {
          miningTarget.elapsed += dt;
          const progress = Math.min(1, miningTarget.elapsed / breakTime);
          worldRenderer.setBreakProgress(currentHit, progress);
          if (progress >= 1 && world.breakBlock(currentHit.x, currentHit.y, currentHit.z) !== null) {
            worldRenderer.markDirty();
            worldRenderer.setBreakProgress(null, null);
            miningTarget = null;
            hand.swing();
            sound.playBreak();
          }
        } else {
          worldRenderer.setBreakProgress(null, null);
        }
      } else {
        if (!currentHit) {
          miningTarget = null;
        }
        worldRenderer.setBreakProgress(null, null);
      }
      worldRenderer.rebuild(world);
      worldRenderer.update(dt);

      const isMoving = Math.hypot(body.vel.x, body.vel.z) > 0.2;
      const isSprinting = isMoving && !blocked && keys.ctrl;
      hand.update(dt, isMoving, isSprinting);
      paperDoll?.update(dt, {
        isMoving,
        isSprinting,
        isSneaking: body.sneaking,
        isOnGround: body.onGround,
        isSwinging: false,
      });

      if (now - lastCoordUpdate > 120) {
        lastCoordUpdate = now;
        coordsFacet.set({
          x: Math.round(body.pos.x * 10) / 10,
          y: Math.round(body.pos.y * 10) / 10,
          z: Math.round(body.pos.z * 10) / 10,
        });
      }

      renderer.render(scene, camera);
      hand.render(renderer);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      renderer.domElement.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("blur", onWindowBlur);
      worldRenderer.dispose();
      if (worldRendererRef.current === worldRenderer) {
        worldRendererRef.current = null;
      }
      paperDoll?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [
    chatOpen,
    coordsFacet,
    fov,
    invOpen,
    pauseOpen,
    playing,
    sendCommand,
    sensitivity,
    settingsOpen,
    statusFacet,
  ]);

  // Keyboard & Hotbar bindings
  useEffect(() => {
    if (!playing) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        if (chatOpen) {
          setChatOpen(false);
          return;
        }
        if (invOpen) {
          setInvOpen(false);
          return;
        }
        if (settingsOpen) {
          setSettingsOpen(false);
          return;
        }
        setPauseOpen((p) => {
          const next = !p;
          if (next) document.exitPointerLock?.();
          return next;
        });
        return;
      }

      if (chatOpen) return;

      if (e.code === "KeyT" || e.code === "Enter") {
        e.preventDefault();
        document.exitPointerLock?.();
        setChatOpen(true);
        setTimeout(() => chatInputRef.current?.focus(), 0);
        return;
      }

      if (e.code === "KeyE") {
        e.preventDefault();
        setInvOpen((v) => {
          const next = !v;
          if (next) document.exitPointerLock?.();
          return next;
        });
        return;
      }

      if (e.code.startsWith("Digit")) {
        const idx = Number(e.code.replace("Digit", "")) - 1;
        if (idx >= 0 && idx < 9) {
          slotRef.current = idx;
          setSlot(idx);
        }
      }

      const k = keysRef.current;
      if (e.code === "KeyW") k.w = true;
      if (e.code === "KeyA") k.a = true;
      if (e.code === "KeyS") k.s = true;
      if (e.code === "KeyD") k.d = true;
      if (e.code === "Space") k.space = true;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") k.shift = true;
      if (e.code === "ControlLeft" || e.code === "ControlRight") k.ctrl = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = keysRef.current;
      if (e.code === "KeyW") k.w = false;
      if (e.code === "KeyA") k.a = false;
      if (e.code === "KeyS") k.s = false;
      if (e.code === "KeyD") k.d = false;
      if (e.code === "Space") k.space = false;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") k.shift = false;
      if (e.code === "ControlLeft" || e.code === "ControlRight") k.ctrl = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (pauseOpen || invOpen || settingsOpen || chatOpen) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const next = (slotRef.current + dir + 9) % 9;
      slotRef.current = next;
      setSlot(next);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("wheel", onWheel);
    };
  }, [chatOpen, invOpen, pauseOpen, playing, settingsOpen]);

  const badgeState: "online" | "offline" | "error" = networkError
    ? "error"
    : status?.connected
      ? "online"
      : "offline";

  const badgeLabel = networkError
    ? `Error: ${networkError}`
    : status?.connected
      ? `Connected (${status.phase ?? "active"})`
      : "Offline / Standby";

  return (
    <div className="ore-shell">
      {/* Title Screen (Ore UI) */}
      {!playing && (
        <div
          className="ore-modal-backdrop"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, #233022 0%, #101214 70%, #090a0c 100%)",
          }}
        >
          <OrePanel style={{ width: "min(480px, 100%)", padding: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, letterSpacing: "0.04em" }}>
                  MCBE-RS
                </h1>
                <OreBadge state={badgeState} label={client.mode.toUpperCase()} />
              </div>

              <p style={{ margin: 0, color: "var(--ore-text-muted)", fontSize: 13 }}>
                Ore UI + Rust Bedrock Client ({badgeLabel})
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <OreButton
                  variant="primary"
                  size="lg"
                  disabled={busy}
                  onClick={() => {
                    if (status?.connected) {
                      setPlaying(true);
                      return;
                    }
                    void sendCommand({ op: "connect" }).then((ok) => {
                      if (ok) setPlaying(true);
                    });
                  }}
                >
                  {status?.connected ? "サーバーのワールドに参加" : "サーバーへ接続して参加"}
                </OreButton>
                <OreButton
                  size="md"
                  disabled={busy}
                  onClick={() => void sendCommand({ op: "connect" })}
                >
                  {status?.connected ? "サーバー接続済み" : "接続のみ"}
                </OreButton>
                {status?.connected && (
                  <OreButton
                    variant="danger"
                    size="md"
                    disabled={busy}
                    onClick={() => void sendCommand({ op: "disconnect" })}
                  >
                    サーバーから切断
                  </OreButton>
                )}
                <OreButton size="md" onClick={() => setSettingsOpen(true)}>
                  設定・接続先 (Settings)
                </OreButton>
              </div>
            </div>
          </OrePanel>
        </div>
      )}

      {/* 3D Viewport */}
      {playing && <div ref={viewportRef} className="ore-viewport" tabIndex={0} />}

      {/* In-Game Ore UI HUD */}
      {playing && (
        <>
          <div className="ore-hud-top">
            <div className="ore-telemetry">
              <OreBadge state={badgeState} label={badgeLabel} />
              <div>
                XYZ: {coords.x.toFixed(1)} / {coords.y.toFixed(1)} / {coords.z.toFixed(1)}
              </div>
              {status?.loaded_sub_chunks !== undefined && (
                <div>SubChunks: {status.loaded_sub_chunks}</div>
              )}
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <OreButton size="sm" onClick={() => setChatOpen((v) => !v)}>
                Chat (T)
              </OreButton>
              <OreButton size="sm" onClick={() => setInvOpen((v) => !v)}>
                Inv (E)
              </OreButton>
              <OreButton size="sm" onClick={() => setPauseOpen(true)}>
                Menu (Esc)
              </OreButton>
            </div>
          </div>

          <canvas ref={paperDollCanvasRef} className="ore-paperdoll" width={96} height={128} />
          <div className="ore-crosshair" />

          {/* Chat Log & Input */}
          {(chatLog.length > 0 || chatOpen) && (
            <div className="ore-chat-panel">
              {chatLog.length > 0 && (
                <div className="ore-chat-log">
                  {chatLog.slice(-8).map((entry) => (
                    <div key={entry.id}>
                      <span style={{ color: "var(--ore-text-muted)", marginRight: 6 }}>
                        [{entry.time}]
                      </span>
                      {entry.source && (
                        <strong style={{ marginRight: 4 }}>&lt;{entry.source}&gt;</strong>
                      )}
                      <span>{entry.text}</span>
                    </div>
                  ))}
                </div>
              )}
              {chatOpen && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!chatInput.trim()) return;
                    void sendCommand({ op: "chat", text: chatInput });
                    setChatOpen(false);
                  }}
                  style={{ display: "flex", gap: 6 }}
                >
                  <input
                    ref={chatInputRef}
                    className="ore-input"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="チャットメッセージを入力..."
                  />
                  <OreButton type="submit" variant="primary" size="sm">
                    送信
                  </OreButton>
                </form>
              )}
            </div>
          )}

          {/* Bottom XP Bar & Hotbar */}
          <div className="ore-hud-bottom">
            <div className="ore-xp-bar">
              <div className="ore-xp-bar__fill" style={{ width: status?.connected ? "100%" : "25%" }} />
            </div>
            <div className="ore-hotbar">
              {hotbarBlocks.map((blockId, idx) => {
                const block = BLOCKS[blockId];
                return (
                  <button
                    key={`${blockId}-${idx}`}
                    type="button"
                    className="ore-hotbar-slot"
                    data-selected={slot === idx}
                    onClick={() => {
                      slotRef.current = idx;
                      setSlot(idx);
                    }}
                    title={block?.name ?? `Block ${blockId}`}
                  >
                    {block?.name?.slice(0, 5) ?? blockId}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Pause Menu */}
      <OreDialog open={pauseOpen} title="ゲームメニュー" onClose={() => setPauseOpen(false)}>
        <OreButton variant="primary" onClick={() => setPauseOpen(false)}>
          ゲームに戻る
        </OreButton>
        <div className="ore-grid-2">
          <OreButton
            disabled={busy}
            onClick={() => void sendCommand({ op: status?.connected ? "reconnect" : "connect" })}
          >
            {status?.connected ? "再接続" : "サーバーに接続"}
          </OreButton>
          <OreButton
            variant="danger"
            disabled={busy || !status?.connected}
            onClick={() => void sendCommand({ op: "disconnect" })}
          >
            切断
          </OreButton>
        </div>
        <OreButton onClick={() => { setPauseOpen(false); setSettingsOpen(true); }}>
          設定 (Settings)
        </OreButton>
        <OreButton
          onClick={() => {
            setPauseOpen(false);
            setPlaying(false);
          }}
        >
          タイトル画面へ戻る
        </OreButton>
      </OreDialog>

      {/* Inventory Dialog */}
      <OreDialog open={invOpen} title="ブロックインベントリ" onClose={() => setInvOpen(false)}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 6 }}>
          {INVENTORY_BLOCKS.map((id) => {
            const block = BLOCKS[id];
            return (
              <OreButton
                key={id}
                size="sm"
                onClick={() => {
                  setHotbarBlocks((prev) => {
                    const next = [...prev];
                    next[slot] = id;
                    hotbarRef.current = next;
                    return next;
                  });
                  setInvOpen(false);
                }}
              >
                {block?.name?.slice(0, 6) ?? id}
              </OreButton>
            );
          })}
        </div>
      </OreDialog>

      {/* Settings & Connection Dialog */}
      <OreDialog open={settingsOpen} title="設定・接続構成" onClose={() => setSettingsOpen(false)}>
        <OreToggle
          checked={autoJump}
          onChange={(enabled) => {
            setAutoJump(enabled);
            void sendCommand({ op: "set_auto_jump", enabled });
          }}
          label="オートジャンプ (Auto-Jump)"
        />

        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
          <span>FOV: {fov}</span>
          <input
            type="range"
            min={55}
            max={110}
            value={fov}
            onChange={(e) => setFov(Number(e.target.value))}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
          <span>マウス感度: {sensitivity.toFixed(1)}x</span>
          <input
            type="range"
            min={0.3}
            max={2.5}
            step={0.1}
            value={sensitivity}
            onChange={(e) => setSensitivity(Number(e.target.value))}
          />
        </label>

        {onApplyConnectionSettings && (
          <OrePanel style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
            <strong style={{ fontSize: 13 }}>バックエンド接続モード</strong>
            <div className="ore-grid-2">
              <OreButton
                size="sm"
                variant={draftConn.mode === "tauri" ? "primary" : "secondary"}
                onClick={() => setDraftConn((c) => ({ ...c, mode: "tauri" }))}
              >
                インプロセス (Tauri)
              </OreButton>
              <OreButton
                size="sm"
                variant={draftConn.mode === "websocket" ? "primary" : "secondary"}
                onClick={() => setDraftConn((c) => ({ ...c, mode: "websocket" }))}
              >
                外部 API (WebSocket)
              </OreButton>
            </div>

            {draftConn.mode === "tauri" ? (
              <>
                <input
                  className="ore-input"
                  value={draftConn.server}
                  onChange={(e) => setDraftConn((c) => ({ ...c, server: e.target.value }))}
                  placeholder="Bedrock Server (例: 127.0.0.1:19132)"
                />
                <input
                  className="ore-input"
                  value={draftConn.playerName}
                  onChange={(e) => setDraftConn((c) => ({ ...c, playerName: e.target.value }))}
                  placeholder="オフラインプレイヤー名"
                />
              </>
            ) : (
              <input
                className="ore-input"
                value={draftConn.wsUrl}
                onChange={(e) => setDraftConn((c) => ({ ...c, wsUrl: e.target.value }))}
                placeholder="WebSocket URL (例: ws://127.0.0.1:8787/ws)"
              />
            )}

            <OreButton
              variant="primary"
              size="sm"
              onClick={() => {
                void onApplyConnectionSettings(draftConn);
                setSettingsOpen(false);
              }}
            >
              接続設定を適用
            </OreButton>
          </OrePanel>
        )}
      </OreDialog>
    </div>
  );
}
