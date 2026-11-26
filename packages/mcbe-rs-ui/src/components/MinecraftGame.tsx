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
  DrivePayload,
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
import { blockFace, movementDirection, raycast, stepPlayer, type PlayerBody } from "../lib/mc/physics";
import { PracticeSlime } from "../lib/mc/practiceSlime";
import { RemoteActors } from "../lib/mc/remoteActors";
import { WorldRenderer } from "../lib/mc/renderer";
import { sound } from "../lib/mc/sound";
import { VoxelWorld } from "../lib/mc/world";
import { createFacet, useFacetValue } from "../facet";
import { formatMinecraftText, type Translations } from "../lib/mc/chatText";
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
  shift: boolean;
  ctrl: boolean;
};

const RELEASED_KEYS: Keys = {
  w: false,
  a: false,
  s: false,
  d: false,
  shift: false,
  ctrl: false,
};

type ChatEntry = {
  id: number;
  time: string;
  text: string;
  source?: string | null;
};

const SENS = 0.0022;
const JUMP_BUFFER_MS = 120;
// Approximate survival break times with an empty hand, in seconds. The
// server still decides whether the block breaks and is the only world writer.
const HAND_MINE_SECONDS = [0, 0.9, 0.75, 7.5, 10, 3, 3, 0.3, 0.75, 0.45, 10, -1, 3.75, 25, 0];

function mcYawPitch(yawRad: number, pitchRad: number): { yaw: number; pitch: number } {
  const yaw = ((-yawRad * 180) / Math.PI + 180 + 360) % 360;
  const pitch = (-pitchRad * 180) / Math.PI;
  return { yaw, pitch };
}

const LOG_TIME = new Intl.DateTimeFormat("ja-JP", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function MinecraftGame({
  client,
  connectionSettings,
  onApplyConnectionSettings,
}: MinecraftGameProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const paperDollCanvasRef = useRef<HTMLCanvasElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const translations = useRef<Translations>({});

  const [world] = useState(() => new VoxelWorld());
  const bodyRef = useRef<PlayerBody | null>(null);
  const worldRendererRef = useRef<WorldRenderer | null>(null);
  const keysRef = useRef<Keys>({ ...RELEASED_KEYS });

  const lockedRef = useRef(false);
  const slotRef = useRef(0);
  const hotbarRef = useRef<BlockId[]>([...HOTBAR_BLOCKS]);
  const jumpUntil = useRef(0);
  const onlineTerrain = useRef<{ origin?: [number, number, number] } | null>(null);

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
  const [practice, setPractice] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [invOpen, setInvOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const [slot, setSlot] = useState(0);
  const [hotbarBlocks, setHotbarBlocks] = useState<BlockId[]>([...HOTBAR_BLOCKS]);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [chatLog, setChatLog] = useState<ChatEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [autoJump, setAutoJump] = useState(false);
  const [fov, setFov] = useState(75);
  const [sensitivity, setSensitivity] = useState(1.0);
  const inputBlocked = pauseOpen || invOpen || settingsOpen || chatOpen;
  const viewOptions = useRef({ fov, sensitivity, inputBlocked });

  useEffect(() => {
    viewOptions.current = { fov, sensitivity, inputBlocked };
    if (inputBlocked) {
      keysRef.current = { ...RELEASED_KEYS };
      jumpUntil.current = 0;
      if (lockedRef.current) document.exitPointerLock?.();
    }
  }, [fov, sensitivity, inputBlocked]);

  useEffect(() => {
    if (chatOpen) chatInputRef.current?.focus();
  }, [chatOpen]);

  useEffect(() => {
    if (playing && !inputBlocked) viewportRef.current?.focus({ preventScroll: true });
  }, [playing, inputBlocked]);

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
      { id: Date.now() + Math.random(), time: LOG_TIME.format(), text, source },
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
    const language = new AbortController();
    void fetch("/vanilla-packs/ja_JP.json", { signal: language.signal }).then(async (response) => {
      if (!response.ok || !response.headers.get("content-type")?.includes("json")) return;
      const data = await response.json() as Translations;
      if (active && data && typeof data === "object") translations.current = data;
    }).catch(() => { /* Built-in translations still cover common messages. */ });

    const unsub = client.subscribeEvents((event: SessionEventDto) => {
      if (!active) return;
      switch (event.type) {
        case "text_received":
          appendLog(formatMinecraftText(event, translations.current), event.source);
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
      language.abort();
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, [appendLog, client, networkErrFacet, statusFacet]);

  // Three.js 3D Viewport & Game Loop
  useEffect(() => {
    if (!playing) return;
    const host = viewportRef.current;
    if (!host) return;

    world.resetOnlineTerrain();
    onlineTerrain.current = null;
    const spawn = world.spawnPoint();
    const body: PlayerBody = {
      pos: { x: spawn.x, y: spawn.y, z: spawn.z },
      vel: { x: 0, y: 0, z: 0 },
      yaw: 0,
      pitch: 0,
      onGround: false,
      sneaking: false,
    };
    bodyRef.current = body;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x78a7ff);
    scene.fog = new THREE.Fog(0x78a7ff, 28, 72);

    const camera = new THREE.PerspectiveCamera(
      viewOptions.current.fov,
      host.clientWidth / Math.max(1, host.clientHeight),
      0.05,
      150,
    );
    camera.rotation.order = "YXZ";

    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
    const slime = practice ? new PracticeSlime(world) : null;
    const remoteActors = practice ? null : new RemoteActors();
    if (remoteActors) scene.add(remoteActors.group);
    if (slime) {
      slime.update(world, performance.now());
      scene.add(slime.mesh);
    }

    const hand = new FirstPersonHand();
    hand.resize(host.clientWidth, host.clientHeight);
    scene.add(camera);

    let paperDoll: PaperDollRenderer | null = null;
    if (paperDollCanvasRef.current) {
      paperDoll = new PaperDollRenderer(paperDollCanvasRef.current);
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
      const { sensitivity, inputBlocked } = viewOptions.current;
      if (!lockedRef.current || inputBlocked) return;
      body.yaw -= e.movementX * SENS * sensitivity;
      body.pitch = Math.max(
        -Math.PI / 2 + 0.01,
        Math.min(Math.PI / 2 - 0.01, body.pitch - e.movementY * SENS * sensitivity),
      );
    };
    window.addEventListener("mousemove", onMouseMove);

    const reach = 5;
    const getTarget = () => {
      const block = raycast(world, body.pos, body.yaw, body.pitch, reach);
      const remote = remoteActors?.target(body, reach);
      if (remote && remote.distance < (block?.distance ?? Infinity)) {
        return { block: null, mob: null, remoteId: remote.id };
      }
      const distance = slime?.hitDistance(body) ?? Infinity;
      return distance <= reach && distance < (block?.distance ?? Infinity)
        ? { block: null, mob: slime, remoteId: null }
        : { block, mob: null, remoteId: null };
    };
    let miningTarget: { x: number; y: number; z: number; blockId: BlockId; elapsed: number } | null = null;
    let leftMouseDown = false;
    type MineCommand = Extract<Command, { op: "mine" }>;
    type MineWork = Pick<MineCommand, "position" | "face"> & { blockId: BlockId; elapsed: number; finished: boolean };
    let onlineMining: MineWork | null = null;
    let miningQueue = Promise.resolve(true);
    const enqueueMine = (phase: MineCommand["phase"], { position, face }: MineWork) => {
      miningQueue = miningQueue.then(() => sendCommand({ op: "mine", phase, position, face }));
      return miningQueue;
    };
    const stopMining = () => {
      if (onlineMining && !onlineMining.finished) void enqueueMine("abort", onlineMining);
      onlineMining = null;
    };
    let swingUntil = 0;
    const swing = (now: number) => {
      hand.swing();
      swingUntil = now + 240;
    };
    const onMouseDown = (e: MouseEvent) => {
      if (viewOptions.current.inputBlocked) return;
      if (e.button !== 0 && e.button !== 2) return;
      if (!lockedRef.current) {
        host.focus({ preventScroll: true });
        renderer.domElement.requestPointerLock?.();
        return;
      }
      const now = performance.now();
      const { block, mob, remoteId } = getTarget();
      if (e.button === 0) {
        swing(now);
        if (practice) {
          if (mob) mob.punch(now);
          else leftMouseDown = true;
        } else if (statusFacet.get()?.connected && onlineTerrain.current?.origin) {
          if (remoteId) void sendCommand({ op: "attack", runtime_id: remoteId });
          else if (statusFacet.get()?.can_mine) leftMouseDown = true;
        }
      } else if (practice && block && (block.nx || block.ny || block.nz)) {
        const blockId = hotbarRef.current[slotRef.current] ?? 1;
        const nx = block.x + block.nx;
        const ny = block.y + block.ny;
        const nz = block.z + block.nz;
        if (!slime?.occupies(nx, ny, nz) && world.placeBlock(nx, ny, nz, blockId, body.pos)) {
          worldRenderer.markDirty();
          swing(now);
          sound.playPlace();
        }
      }
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        leftMouseDown = false;
        miningTarget = null;
        stopMining();
        worldRenderer.setBreakProgress(null, null);
      }
    };
    const onWindowBlur = () => {
      keysRef.current = { ...RELEASED_KEYS };
      jumpUntil.current = 0;
      leftMouseDown = false;
      miningTarget = null;
      stopMining();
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
    let paperDollDt = 0;
    let sentJump = 0;
    let lastDriveAt = -Infinity;
    let lastKeys = "";
    let driving = false;
    let running = true;
    let driveSample: DrivePayload | null = null;
    let physicsTime = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      const keys = keysRef.current;
      const { inputBlocked: blocked, fov } = viewOptions.current;
      const liveStatus = statusFacet.get();
      const serverReady = !practice && !!onlineTerrain.current && !!liveStatus?.connected && !liveStatus.respawning;
      const driveReady = serverReady && !liveStatus?.drive_unavailable;
      const canMove = !blocked && (practice || driveReady);
      const forward = canMove ? Number(keys.w) - Number(keys.s) : 0;
      const strafe = canMove ? Number(keys.d) - Number(keys.a) : 0;
      const jumpRequest = canMove && jumpUntil.current >= now ? jumpUntil.current : 0;

      if (practice || driveReady) {
        const fixedStep = 1 / 120;
        physicsTime += dt;
        while (physicsTime >= fixedStep) {
          const jumped = stepPlayer(world, body, {
            forward,
            strafe,
            jump: jumpUntil.current !== 0 && jumpRequest !== 0,
            sneak: practice && canMove && keys.shift,
            sprint: practice && canMove && keys.ctrl,
          }, fixedStep);
          if (jumped) jumpUntil.current = 0;
          physicsTime -= fixedStep;
        }
      } else {
        physicsTime = 0;
      }

      const moveKeys = `${forward}:${strafe}`;
      if (driveReady && !driving && (moveKeys !== lastKeys || now - lastDriveAt >= 100)) {
        const { x, z } = movementDirection(forward, strafe, body.yaw);
        lastKeys = moveKeys;
        lastDriveAt = now;
        driving = true;
        void client.sendCommand({ op: "drive", x, z, ...mcYawPitch(body.yaw, body.pitch) })
          .then((sample) => {
            if (running) driveSample = sample as DrivePayload;
          })
          .catch((err: unknown) => {
            if (running) networkErrFacet.set(err instanceof Error ? err.message : "Movement sync failed");
          })
          .finally(() => { driving = false; });
      }
      if (driveReady && jumpRequest && sentJump !== jumpRequest) {
        sentJump = jumpRequest;
        void sendCommand({ op: "jump" });
      }

      const origin = onlineTerrain.current?.origin;
      if (driveReady && origin && driveSample?.eye) {
        const { eye, grounded, blocked: serverBlocked } = driveSample;
        driveSample = null;
        const [ox, oy, oz] = world.botOrigin;
        const dx = eye[0] - origin[0] + ox - body.pos.x;
        const dy = eye[1] - origin[1] + oy - body.pos.y;
        const dz = eye[2] - origin[2] + oz - body.pos.z;
        const idle = !forward && !strafe;
        const horizontal = Math.hypot(dx, dz);
        if (Math.hypot(horizontal, dy) > 3) {
          body.pos = { x: body.pos.x + dx, y: body.pos.y + dy, z: body.pos.z + dz };
          body.vel = { x: 0, y: 0, z: 0 };
          body.onGround = grounded === true;
        } else {
          if (horizontal > (idle || serverBlocked ? 0.04 : 0.5)) {
            body.pos.x += dx * 0.25;
            body.pos.z += dz * 0.25;
          }
          // Do not pull a locally predicted takeoff back to the floor while
          // its jump request is travelling to the server.
          if (Math.abs(dy) > 0.1 && ((grounded && body.onGround) || Math.abs(dy) > 1.5)) {
            body.pos.y += dy * 0.25;
          }
        }
      } else if (!driveReady) {
        driveSample = null;
      }

      camera.position.set(body.pos.x, body.pos.y, body.pos.z);
      camera.rotation.set(body.pitch, body.yaw, 0, "YXZ");
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }

      slime?.update(world, now);
      remoteActors?.update(serverReady ? liveStatus?.actors : undefined, origin, world.botOrigin, dt);
      const { block: currentHit } = getTarget();
      worldRenderer.setHighlight(currentHit);
      if (blocked || !lockedRef.current) {
        leftMouseDown = false;
        miningTarget = null;
      }
      if (!practice) {
        const blockId = currentHit ? world.get(currentHit.x, currentHit.y, currentHit.z) : 0;
        const seconds = HAND_MINE_SECONDS[blockId] ?? -1;
        const face = currentHit && blockFace(currentHit);
        if (leftMouseDown && serverReady && liveStatus?.can_mine && origin && currentHit && face !== null && seconds >= 0) {
          const [ox, oy, oz] = world.botOrigin;
          const position: [number, number, number] = [
            currentHit.x + origin[0] - ox, currentHit.y + origin[1] - oy, currentHit.z + origin[2] - oz,
          ];
          if (!onlineMining || onlineMining.blockId !== blockId ||
            onlineMining.position.some((value, i) => value !== position[i])) {
            stopMining();
            const work: MineWork = { position, face, blockId, elapsed: 0, finished: false };
            onlineMining = work;
            void enqueueMine("start", work).then((ok) => {
              if (!ok && onlineMining === work) {
                onlineMining = null;
                leftMouseDown = false;
              }
            });
          }
          if (!onlineMining.finished) {
            onlineMining.elapsed += dt;
            const progress = seconds === 0 ? 1 : Math.min(1, onlineMining.elapsed / seconds);
            worldRenderer.setBreakProgress(currentHit, progress);
            if (progress >= 1) {
              onlineMining.finished = true;
              const work = onlineMining;
              void enqueueMine("finish", work).then((ok) => {
                if (!ok) {
                  if (onlineMining === work) {
                    onlineMining = null;
                    leftMouseDown = false;
                  }
                  void enqueueMine("abort", work);
                }
              });
              swing(now);
            }
          } else {
            worldRenderer.setBreakProgress(null, null);
          }
        } else {
          stopMining();
          worldRenderer.setBreakProgress(null, null);
        }
      } else if (leftMouseDown && currentHit) {
        const blockId = world.get(currentHit.x, currentHit.y, currentHit.z);
        if (
          !miningTarget ||
          miningTarget.x !== currentHit.x ||
          miningTarget.y !== currentHit.y ||
          miningTarget.z !== currentHit.z ||
          miningTarget.blockId !== blockId
        ) {
          miningTarget = { x: currentHit.x, y: currentHit.y, z: currentHit.z, blockId, elapsed: 0 };
        }
        const breakTime = BLOCKS[blockId]?.breakTime ?? -1;
        if (breakTime >= 0) {
          miningTarget.elapsed += dt;
          const progress = breakTime === 0 ? 1 : Math.min(1, miningTarget.elapsed / breakTime);
          worldRenderer.setBreakProgress(currentHit, progress);
          if (progress >= 1 && world.breakBlock(currentHit.x, currentHit.y, currentHit.z) !== null) {
            worldRenderer.markDirty();
            worldRenderer.setBreakProgress(null, null);
            miningTarget = null;
            swing(now);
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
      const isSprinting = practice && isMoving && !blocked && keys.ctrl;
      hand.setBlock(practice ? hotbarRef.current[slotRef.current] ?? 1 : 0);
      hand.update(dt, isMoving, isSprinting);
      if (paperDoll) {
        paperDollDt += dt;
        if (paperDollDt >= 1 / 30) {
          paperDoll.update(paperDollDt, {
            isMoving,
            isSprinting,
            isSneaking: body.sneaking,
            isOnGround: body.onGround,
            isSwinging: now < swingUntil,
          });
          paperDollDt = 0;
        }
      }

      if (now - lastCoordUpdate > 120) {
        lastCoordUpdate = now;
        const [ox, oy, oz] = world.botOrigin;
        const next = {
          x: Math.round((body.pos.x + (origin ? origin[0] - ox : 0)) * 10) / 10,
          y: Math.round((body.pos.y + (origin ? origin[1] - oy : 0)) * 10) / 10,
          z: Math.round((body.pos.z + (origin ? origin[2] - oz : 0)) * 10) / 10,
        };
        const current = coordsFacet.get();
        if (next.x !== current.x || next.y !== current.y || next.z !== current.z) coordsFacet.set(next);
      }

      renderer.render(scene, camera);
      hand.render(renderer);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      running = false;
      if (!practice && statusFacet.get()?.connected) {
        void client.sendCommand({ op: "drive", x: 0, z: 0, ...mcYawPitch(body.yaw, body.pitch) }).catch(() => {});
      }
      cancelAnimationFrame(raf);
      stopMining();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      renderer.domElement.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("blur", onWindowBlur);
      if (document.pointerLockElement === renderer.domElement) document.exitPointerLock?.();
      lockedRef.current = false;
      keysRef.current = { ...RELEASED_KEYS };
      bodyRef.current = null;
      jumpUntil.current = 0;
      worldRenderer.dispose();
      if (worldRendererRef.current === worldRenderer) {
        worldRendererRef.current = null;
      }
      paperDoll?.dispose();
      hand.dispose();
      slime?.dispose();
      remoteActors?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [
    client,
    coordsFacet,
    networkErrFacet,
    playing,
    practice,
    sendCommand,
    statusFacet,
    world,
  ]);

  // Status snapshots are centered on the server's latest position. Moving the
  // snapshot origin must not move the camera in server-world coordinates.
  useEffect(() => {
    if (!playing || practice) return;
    const body = bodyRef.current;
    if (!body) return;
    const terrain = status?.connected ? status.terrain : null;
    const layers = terrain?.layers;
    const previous = onlineTerrain.current;
    if (!terrain || !layers?.[0]?.[0]?.length) {
      if (previous) {
        onlineTerrain.current = null;
        world.resetOnlineTerrain();
        worldRendererRef.current?.markDirty();
        body.pos = world.spawnPoint();
        body.vel = { x: 0, y: 0, z: 0 };
        body.onGround = false;
      }
      return;
    }

    const changed = world.applyOnlineTerrain({
      layers,
      player: terrain.player,
      cells: terrain.cells,
      palette: terrain.palette,
    });
    if (changed) worldRendererRef.current?.markDirty();
    if (previous?.origin && terrain.origin) {
      body.pos.x += previous.origin[0] - terrain.origin[0];
      body.pos.y += previous.origin[1] - terrain.origin[1];
      body.pos.z += previous.origin[2] - terrain.origin[2];
    }
    onlineTerrain.current = { origin: terrain.origin };

    if (!previous || status?.respawning) {
      body.pos = world.spawnPoint();
      body.vel = { x: 0, y: 0, z: 0 };
      body.onGround = false;
    }
    if ((!previous || status?.respawning) && status?.rotation) {
      body.pitch = (-status.rotation[0] * Math.PI) / 180;
      body.yaw = ((180 - status.rotation[1]) * Math.PI) / 180;
    }
  }, [
    client,
    playing,
    practice,
    status?.connected,
    status?.respawning,
    status?.rotation,
    status?.terrain,
    world,
  ]);

  // Keyboard & Hotbar bindings
  useEffect(() => {
    if (!playing) return;

    const onKeyDown = (e: KeyboardEvent) => {
      // Some IMEs report the composition-ending keystroke as keyCode 229.
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
      if (e.code === "Escape") {
        if (e.repeat) return;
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
        setPauseOpen((p) => !p);
        return;
      }

      if (inputBlocked || e.metaKey || e.altKey) return;
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable || e.target.closest("button, input, select, textarea, a[href]"))
      ) return;

      if (!practice && (e.code === "KeyT" || e.code === "Enter")) {
        if (e.ctrlKey) return;
        e.preventDefault();
        if (!e.repeat) setChatOpen(true);
        return;
      }

      if (practice && e.code === "KeyE") {
        if (e.ctrlKey) return;
        e.preventDefault();
        if (!e.repeat) setInvOpen(true);
        return;
      }

      if (practice && e.code.startsWith("Digit")) {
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
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) jumpUntil.current = performance.now() + JUMP_BUFFER_MS;
      }
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") k.shift = true;
      if (e.code === "ControlLeft" || e.code === "ControlRight") k.ctrl = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = keysRef.current;
      if (e.code === "KeyW") k.w = false;
      if (e.code === "KeyA") k.a = false;
      if (e.code === "KeyS") k.s = false;
      if (e.code === "KeyD") k.d = false;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") k.shift = false;
      if (e.code === "ControlLeft" || e.code === "ControlRight") k.ctrl = false;
    };

    const onWheel = (e: WheelEvent) => {
      if (!practice || inputBlocked || e.deltaY === 0) return;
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
  }, [chatOpen, inputBlocked, invOpen, playing, practice, settingsOpen]);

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
                      setPractice(false);
                      setPlaying(true);
                      return;
                    }
                    void sendCommand({ op: "connect" }).then((ok) => {
                      if (ok) {
                        setPractice(false);
                        setPlaying(true);
                      }
                    });
                  }}
                >
                  {status?.connected ? "サーバーのワールドに参加" : "サーバーへ接続して参加"}
                </OreButton>
                <OreButton
                  disabled={busy}
                  onClick={() => {
                    setPractice(true);
                    setChatOpen(false);
                    setInvOpen(false);
                    setPlaying(true);
                  }}
                >
                  ローカル練習ワールド
                </OreButton>
                <OreButton
                  size="md"
                  disabled={busy || status?.connected}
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
              <OreBadge state={practice ? "offline" : badgeState} label={practice ? "ローカル練習" : badgeLabel} />
              <div>
                XYZ: {coords.x.toFixed(1)} / {coords.y.toFixed(1)} / {coords.z.toFixed(1)}
              </div>
              {!practice && status?.loaded_sub_chunks !== undefined && (
                <div>SubChunks: {status.loaded_sub_chunks}</div>
              )}
              {practice ? (
                <div>左クリック：殴る・長押しで掘る / 右クリック：設置</div>
              ) : (
                <div>
                  {status?.drive_unavailable === "numeric_block_ids" && "このサーバーの数値ブロック ID では移動未対応 / "}
                  {status?.drive_unavailable === "game_mode" && "このゲームモードでは移動未対応 / "}
                  {status?.connected && (!status.terrain || status.drive_unavailable === "initializing") && "サーバー地形を受信中 / "}
                  {status?.can_mine ? "左クリック：攻撃・長押しで素手採掘" : "左クリック：攻撃"}
                  {" / 設置は未対応"}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              {!practice && (
                <OreButton size="sm" onClick={() => setChatOpen((v) => !v)}>
                  Chat (T)
                </OreButton>
              )}
              {practice && (
                <OreButton size="sm" onClick={() => setInvOpen((v) => !v)}>
                  Inv (E)
                </OreButton>
              )}
              <OreButton size="sm" onClick={() => setPauseOpen(true)}>
                Menu (Esc)
              </OreButton>
            </div>
          </div>

          <canvas ref={paperDollCanvasRef} className="ore-paperdoll" width={96} height={128} />
          <div className="ore-crosshair" />

          {/* Chat Log & Input */}
          {!practice && (chatLog.length > 0 || chatOpen) && (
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
                    const text = chatInput.trim();
                    if (!text || chatSending) return;
                    setChatSending(true);
                    void sendCommand({ op: "chat", text }).finally(() => {
                      setChatSending(false);
                    });
                  }}
                  style={{ display: "flex", gap: 6 }}
                >
                  <input
                    ref={chatInputRef}
                    className="ore-input"
                    aria-label="チャットメッセージ"
                    value={chatInput}
                    readOnly={chatSending}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="チャットメッセージを入力..."
                  />
                  <OreButton type="submit" variant="primary" size="sm" disabled={chatSending || !chatInput.trim()}>
                    {chatSending ? "送信中…" : "送信"}
                  </OreButton>
                </form>
              )}
            </div>
          )}

          {/* Bottom XP Bar & Hotbar */}
          {practice && <div className="ore-hud-bottom">
            <div className="ore-xp-bar">
              <div className="ore-xp-bar__fill" style={{ width: "25%" }} />
            </div>
            <div className="ore-hotbar">
              {hotbarBlocks.map((blockId, idx) => {
                const block = BLOCKS[blockId];
                const name = block?.name ?? `Block ${blockId}`;
                return (
                  <button
                    key={`${blockId}-${idx}`}
                    type="button"
                    className="ore-hotbar-slot"
                    data-selected={slot === idx}
                    aria-pressed={slot === idx}
                    aria-label={`${idx + 1}: ${name}`}
                    onClick={() => {
                      slotRef.current = idx;
                      setSlot(idx);
                    }}
                    title={name}
                  >
                    {block?.name?.slice(0, 5) ?? blockId}
                  </button>
                );
              })}
            </div>
          </div>}
        </>
      )}

      {/* Pause Menu */}
      <OreDialog open={pauseOpen} title="ゲームメニュー" onClose={() => setPauseOpen(false)}>
        <OreButton variant="primary" onClick={() => setPauseOpen(false)}>
          ゲームに戻る
        </OreButton>
        {!practice && (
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
        )}
        <OreButton onClick={() => { setPauseOpen(false); setSettingsOpen(true); }}>
          設定 (Settings)
        </OreButton>
        <OreButton
          onClick={() => {
            setPauseOpen(false);
            setChatOpen(false);
            setInvOpen(false);
            setPlaying(false);
            setPractice(false);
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
                  const next = [...hotbarRef.current];
                  next[slotRef.current] = id;
                  hotbarRef.current = next;
                  setHotbarBlocks(next);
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
        {!practice && (
          <OreToggle
            checked={autoJump}
            onChange={(enabled) => {
              setAutoJump(enabled);
              void sendCommand({ op: "set_auto_jump", enabled });
            }}
            label="オートジャンプ (Auto-Jump)"
          />
        )}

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
