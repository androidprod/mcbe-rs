"use client";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import {
  HOTBAR_BLOCKS,
  INVENTORY_BLOCKS,
  type BlockId,
  BLOCKS,
} from "@/lib/mc/blocks";
import { raycast, stepPlayer, type PlayerBody, type Hit } from "@/lib/mc/physics";
import { WorldRenderer } from "@/lib/mc/renderer";
import { VoxelWorld } from "@/lib/mc/world";
import { sound } from "@/lib/mc/sound";
import { FirstPersonHand } from "@/lib/mc/hand";
import { PaperDollRenderer } from "@/lib/mc/paperdoll";

type TerrainPaletteEntry = {
  name?: string;
  properties?: Record<string, unknown>;
  boxes?: number[][];
};

type TerrainPayload = {
  layers?: string[][];
  origin?: [number, number, number];
  bottom?: number;
  player?: [number, number, number];
  cells?: (number[] | null)[];
  palette?: Record<string, TerrainPaletteEntry>;
  registry_size?: number;
};

type Status = {
  connected: boolean;
  phase?: string;
  respawning?: boolean;
  rotation?: [number, number];
  loaded_sub_chunks?: number;
  server_eye?: number[];
  predicted_feet?: number[];
  last_error?: string;
  terrain?: TerrainPayload | null;
};

type Command =
  | { op: "connect" | "disconnect" | "reconnect" | "clear_account" | "stop" }
  | { op: "walk" | "walk_x"; distance: number }
  | { op: "look"; pitch: number; yaw: number }
  | { op: "chat"; text: string };

type Keys = {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  space: boolean;
  shift: boolean;
  ctrl: boolean;
};

const SENS = 0.0022;

const SPLASH_TEXTS = [
  "Bedrock 3D UI Ready!",
  "ペーパードール搭載!",
  "Rust + Next.js の驚異!",
  "タッチ操作・D-Pad対応!",
  "本物のブロック破壊感!",
  "Sound FX 搭載!",
  "V2225 レジストリ同期!",
];

function mcYawPitch(yawRad: number, pitchRad: number): { yaw: number; pitch: number } {
  const yaw = ((-yawRad * 180) / Math.PI + 180 + 360) % 360;
  const pitch = (pitchRad * 180) / Math.PI;
  return { yaw, pitch };
}

export default function MinecraftGame() {
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const paperDollCanvasRef = useRef<HTMLCanvasElement>(null);
  const pauseRef = useRef<HTMLDialogElement>(null);
  const invRef = useRef<HTMLDialogElement>(null);
  const settingsRef = useRef<HTMLDialogElement>(null);
  const chatRef = useRef<HTMLInputElement>(null);

  const worldRef = useRef(new VoxelWorld());
  const bodyRef = useRef<PlayerBody | null>(null);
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
  const pausedRef = useRef(false);
  const invOpenRef = useRef(false);
  const chatOpenRef = useRef(false);
  const handRef = useRef<FirstPersonHand | null>(null);
  const paperDollRef = useRef<PaperDollRenderer | null>(null);

  // Hotbar slot selection
  const [slot, setSlot] = useState(0);
  const slotRef = useRef(0);
  const [hotbarBlocks, setHotbarBlocks] = useState<BlockId[]>([...HOTBAR_BLOCKS]);
  const hotbarBlocksRef = useRef<BlockId[]>([...HOTBAR_BLOCKS]);

  // Game UI State
  const [playing, setPlaying] = useState(false);
  const [locked, setLocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const [invOpen, setInvOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [fps, setFps] = useState(0);
  const [coords, setCoords] = useState("0.0, 64.0, 0.0");
  const [targetLabel, setTargetLabel] = useState("空気");
  const [actionbarText, setActionbarText] = useState("");
  const [actionbarKey, setActionbarKey] = useState(0);
  const [splashText] = useState(() => SPLASH_TEXTS[Math.floor(Math.random() * SPLASH_TEXTS.length)]);

  // Settings State
  const [fov, setFov] = useState(75);
  const fovRef = useRef(75);
  const [viewBobbing, setViewBobbing] = useState(true);
  const viewBobbingRef = useRef(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [soundVolume, setSoundVolume] = useState(0.5);
  const [showPaperDoll, setShowPaperDoll] = useState(true);
  const [touchMode, setTouchMode] = useState<"auto" | "always" | "never">("auto");

  // Bot Status
  const [status, setStatus] = useState<Status | null>(null);
  const [network, setNetwork] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  // Sync intervals
  const lookSyncAt = useRef(0);
  const walkSyncAt = useRef(0);
  const flight = useRef(false);

  // Mining state
  const isMiningRef = useRef(false);
  const miningTimeRef = useRef(0);
  const miningHitRef = useRef<Hit | null>(null);
  const lastStepSoundAt = useRef(0);

  const active =
    !!status?.connected && status.phase === "Initialized" && !status.respawning;

  const showItemName = useCallback((nameJa: string) => {
    setActionbarText(nameJa);
    setActionbarKey((k) => k + 1);
  }, []);

  const selectSlot = useCallback(
    (index: number) => {
      if (index < 0 || index >= hotbarBlocksRef.current.length) return;
      slotRef.current = index;
      setSlot(index);
      const id = hotbarBlocksRef.current[index] ?? 1;
      handRef.current?.setBlock(id);
      sound.playSlotSwitch();
      const def = BLOCKS[id];
      if (def) showItemName(def.nameJa);
    },
    [showItemName],
  );

  const send = useCallback(async (command: Command) => {
    if (flight.current) return false;
    flight.current = true;
    setBusy(true);
    setNotice("");
    let ok = false;
    let entry: string;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const res = await fetch("/api/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      let body: { result?: Status; error?: string } = {};
      try {
        body = await res.json();
      } catch {
        // non-JSON response
      }

      ok = res.ok && !!body.result;
      if (!ok) {
        if (res.status === 502) {
          throw new Error(
            body.error
              ? `サーバー接続失敗 (502): ${body.error}`
              : "Botサーバーに接続できません (502 Bad Gateway)。ローカル砂場はそのまま遊べます。",
          );
        }
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      if (command.op === "chat") setMessage("");
      if (
        command.op === "connect" ||
        command.op === "disconnect" ||
        command.op === "reconnect"
      ) {
        if (body.result) setStatus(body.result);
      }
      entry =
        command.op === "chat"
          ? `チャット: ${command.text}`
          : command.op === "walk" || command.op === "walk_x"
            ? `移動`
            : command.op === "look"
              ? `視線同期`
              : command.op === "reconnect"
                ? `再ログイン・再接続完了`
                : command.op === "clear_account"
                  ? `認証キャッシュを削除しました`
                  : command.op === "connect"
                    ? `接続完了`
                    : command.op === "disconnect"
                      ? `切断`
                      : `停止`;
    } catch (e) {
      clearTimeout(timeoutId);
      if (e instanceof Error && e.name === "AbortError") {
        entry = "接続要求がタイムアウトしました (12秒)";
      } else {
        entry = e instanceof Error ? e.message : "通信エラーが発生しました";
      }
      setNotice(entry);
    } finally {
      flight.current = false;
      setBusy(false);
    }
    const stamp = new Intl.DateTimeFormat("ja-JP", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date());
    setHistory((h) => [`${stamp} ${entry}`, ...h].slice(0, 24));
    return ok;
  }, []);

  const onLookSync = useEffectEvent((yaw: number, pitch: number) => {
    if (!active) return;
    const now = performance.now();
    if (now - lookSyncAt.current < 180) return;
    lookSyncAt.current = now;
    const m = mcYawPitch(yaw, pitch);
    void send({ op: "look", pitch: m.pitch, yaw: m.yaw });
  });

  const onWalkSync = useEffectEvent((forward: number, strafe: number) => {
    if (!active) return;
    const now = performance.now();
    if (now - walkSyncAt.current < 220) return;
    walkSyncAt.current = now;
    if (forward === 0 && strafe === 0) {
      void send({ op: "stop" });
      return;
    }
    if (Math.abs(forward) >= Math.abs(strafe)) {
      void send({ op: "walk", distance: forward < 0 ? -1 : 1 });
    } else {
      void send({ op: "walk_x", distance: strafe < 0 ? -1 : 1 });
    }
  });

  // Bot Status Polling
  useEffect(() => {
    const abort = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const res = await fetch("/api/status", {
          cache: "no-store",
          signal: abort.signal,
        });
        if (!res.ok) throw new Error(`API: HTTP ${res.status}`);
        const { result } = await res.json();
        if (typeof result?.connected !== "boolean") {
          throw new Error("状態を読み取れません");
        }
        if (!abort.signal.aborted) {
          setStatus(result);
          setNetwork("");
        }
      } catch (e) {
        if (!abort.signal.aborted) {
          setStatus(null);
          setNetwork(
            e instanceof Error ? e.message : "サーバーに接続できません",
          );
        }
      } finally {
        if (!abort.signal.aborted) {
          timer = setTimeout(poll, document.hidden ? 2500 : 500);
        }
      }
    }
    void poll();
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, []);

  // Online terrain overlay. `/api/status` already carries the decoded
  // cross-section around the bot; merge it into the sandbox world so the
  // online surroundings are visible in the same 3D view.
  const terrainSignature = useRef("");
  useEffect(() => {
    if (!playing) return;
    const terrain = status?.terrain;
    if (!terrain || !Array.isArray(terrain.layers) || terrain.layers.length === 0) {
      if (terrainSignature.current) {
        terrainSignature.current = "";
        worldRef.current.resetOnlineTerrain();
        window.dispatchEvent(new Event("mc-world-dirty"));
      }
      return;
    }
    // The symbol layers can remain identical while the bot moves into a new
    // chunk. Include the origin and decoded cells so a chunk refresh is not
    // skipped merely because its ASCII cross-section looks the same.
    const firstOnlineSnapshot = terrainSignature.current === "";
    const signature = JSON.stringify([
      terrain.origin,
      terrain.bottom,
      terrain.layers,
      terrain.cells,
      terrain.palette,
      terrain.player,
    ]);
    if (signature === terrainSignature.current) return;
    terrainSignature.current = signature;
    worldRef.current.applyOnlineTerrain({
      layers: terrain.layers,
      cells: terrain.cells,
      palette: terrain.palette,
      player: terrain.player,
    });
    if (firstOnlineSnapshot && bodyRef.current) {
      bodyRef.current.pos = worldRef.current.spawnPoint();
      bodyRef.current.vel = { x: 0, y: 0, z: 0 };
      bodyRef.current.onGround = false;
    }
    window.dispatchEvent(new Event("mc-world-dirty"));
  }, [playing, status?.terrain]);

  // Paper Doll Setup
  useEffect(() => {
    if (!playing || !paperDollCanvasRef.current) return;
    const doll = new PaperDollRenderer(paperDollCanvasRef.current);
    paperDollRef.current = doll;
    return () => {
      doll.dispose();
      paperDollRef.current = null;
    };
  }, [playing]);

  // Main Three.js Game Loop
  useEffect(() => {
    if (!playing) return;
    const host = canvasHostRef.current;
    if (!host) return;

    const world = worldRef.current;
    const spawn = world.spawnPoint();
    const body: PlayerBody = {
      pos: { ...spawn },
      vel: { x: 0, y: 0, z: 0 },
      yaw: 0,
      pitch: 0,
      onGround: false,
      sneaking: false,
    };
    bodyRef.current = body;

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "mc-canvas";
    renderer.domElement.tabIndex = 0;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x78a7ff);
    scene.fog = new THREE.Fog(0x78a7ff, 32, 85);

    const camera = new THREE.PerspectiveCamera(
      fovRef.current,
      host.clientWidth / Math.max(host.clientHeight, 1),
      0.05,
      200,
    );

    const hemi = new THREE.HemisphereLight(0xe8f0ff, 0x485838, 1.15);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff6e5, 1.05);
    sun.position.set(40, 80, 20);
    scene.add(sun);

    const worldRenderer = new WorldRenderer();
    scene.add(worldRenderer.group);
    worldRenderer.rebuild(world);

    // Initialize first person hand
    const hand = new FirstPersonHand();
    hand.resize(host.clientWidth, host.clientHeight);
    hand.setBlock(hotbarBlocksRef.current[slotRef.current] ?? 1);
    handRef.current = hand;

    let frame = 0;
    let last = performance.now();
    let frames = 0;
    let fpsAt = last;
    let running = true;
    let skipped = false;
    const onVis = () => {
      skipped = document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    const onDirty = () => worldRenderer.markDirty();
    window.addEventListener("mc-world-dirty", onDirty);

    const onLockChange = () => {
      const isLocked = document.pointerLockElement === renderer.domElement;
      lockedRef.current = isLocked;
      setLocked(isLocked);

      if (
        !isLocked &&
        playing &&
        !pausedRef.current &&
        !invOpenRef.current &&
        !chatOpenRef.current
      ) {
        pausedRef.current = true;
        setPaused(true);
        pauseRef.current?.showModal();
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!lockedRef.current || pausedRef.current || invOpenRef.current) return;
      body.yaw -= e.movementX * SENS;
      body.pitch -= e.movementY * SENS;
      body.pitch = Math.max(-1.55, Math.min(1.55, body.pitch));
      onLookSync(body.yaw, body.pitch);
    };

    const handlePlace = () => {
      const hit = raycast(world, body.pos, body.yaw, body.pitch, 5);
      if (!hit) return;

      const px = hit.x + hit.nx;
      const py = hit.y + hit.ny;
      const pz = hit.z + hit.nz;
      const id = hotbarBlocksRef.current[slotRef.current] ?? 1;

      // Avoid placing inside player AABB
      const feetY = body.pos.y - 1.62;
      const overlaps =
        px === Math.floor(body.pos.x) &&
        pz === Math.floor(body.pos.z) &&
        py >= Math.floor(feetY) &&
        py <= Math.floor(feetY + 1.8);

      if (!overlaps && world.set(px, py, pz, id as BlockId)) {
        worldRenderer.markDirty();
        worldRenderer.particles.spawnPlaceParticles(px, py, pz);
        const def = BLOCKS[id as BlockId];
        sound.playPlace(def?.soundType ?? "grass");
        hand.swing();
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      if (!lockedRef.current) {
        renderer.domElement.requestPointerLock();
        return;
      }
      e.preventDefault();

      if (e.button === 0) {
        // Start mining
        isMiningRef.current = true;
        miningTimeRef.current = 0;
        hand.swing();
        sound.playHit();
      } else if (e.button === 2) {
        // Place block
        handlePlace();
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        isMiningRef.current = false;
        miningTimeRef.current = 0;
        miningHitRef.current = null;
        worldRenderer.setBreakProgress(null, null);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (chatOpenRef.current) return;
      const code = e.code;

      if (code === "Escape") return;

      // Toggle Bedrock Inventory ('E')
      if (code === "KeyE") {
        e.preventDefault();
        if (invOpenRef.current) {
          invRef.current?.close();
          setInvOpen(false);
          invOpenRef.current = false;
          renderer.domElement.requestPointerLock();
        } else {
          if (document.pointerLockElement) document.exitPointerLock();
          invOpenRef.current = true;
          setInvOpen(true);
          sound.playClick();
          invRef.current?.showModal();
        }
        return;
      }

      // Open Chat ('T')
      if (code === "KeyT" && lockedRef.current) {
        e.preventDefault();
        document.exitPointerLock();
        chatOpenRef.current = true;
        setChatOpen(true);
        queueMicrotask(() => chatRef.current?.focus());
        return;
      }

      // Hotbar selection 1-9
      if (code.startsWith("Digit")) {
        const num = parseInt(code.slice(5), 10);
        if (num >= 1 && num <= 9) {
          selectSlot(num - 1);
          return;
        }
      }

      switch (code) {
        case "KeyW":
          keysRef.current.w = true;
          break;
        case "KeyS":
          keysRef.current.s = true;
          break;
        case "KeyA":
          keysRef.current.a = true;
          break;
        case "KeyD":
          keysRef.current.d = true;
          break;
        case "Space":
          e.preventDefault();
          keysRef.current.space = true;
          break;
        case "ShiftLeft":
        case "ShiftRight":
          keysRef.current.shift = true;
          break;
        case "ControlLeft":
        case "ControlRight":
          keysRef.current.ctrl = true;
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case "KeyW":
          keysRef.current.w = false;
          break;
        case "KeyS":
          keysRef.current.s = false;
          break;
        case "KeyA":
          keysRef.current.a = false;
          break;
        case "KeyD":
          keysRef.current.d = false;
          break;
        case "Space":
          keysRef.current.space = false;
          break;
        case "ShiftLeft":
        case "ShiftRight":
          keysRef.current.shift = false;
          break;
        case "ControlLeft":
        case "ControlRight":
          keysRef.current.ctrl = false;
          break;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!lockedRef.current) return;
      e.preventDefault();
      const dir = e.deltaY > 0 ? 1 : -1;
      const len = hotbarBlocksRef.current.length;
      const next = (slotRef.current + dir + len) % len;
      selectSlot(next);
    };

    const onResize = () => {
      const w = host.clientWidth;
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      hand.resize(w, h);
    };

    document.addEventListener("pointerlockchange", onLockChange);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    renderer.domElement.addEventListener("mousedown", onMouseDown);
    renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("resize", onResize);

    // Main Render Loop
    const tick = (now: number) => {
      if (!running) return;
      frame = requestAnimationFrame(tick);
      if (skipped || document.hidden || pausedRef.current || invOpenRef.current) {
        last = now;
        return;
      }

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      frames++;

      const k = keysRef.current;
      const forward = (k.w ? 1 : 0) + (k.s ? -1 : 0);
      const strafe = (k.d ? 1 : 0) + (k.a ? -1 : 0);
      const isMoving = forward !== 0 || strafe !== 0;
      const isSprinting = k.ctrl && !k.shift && forward > 0;

      // Physics step
      stepPlayer(
        world,
        body,
        {
          forward,
          strafe,
          jump: k.space,
          sneak: k.shift,
          sprint: isSprinting,
        },
        dt,
      );
      onWalkSync(forward, strafe);

      // Footstep sound
      if (isMoving && body.onGround) {
        const interval = isSprinting ? 280 : 380;
        if (now - lastStepSoundAt.current > interval) {
          lastStepSoundAt.current = now;
          const feetBlockId = world.get(
            Math.floor(body.pos.x),
            Math.floor(body.pos.y - 1.63),
            Math.floor(body.pos.z),
          );
          const def = BLOCKS[feetBlockId];
          sound.playStep(def?.soundType ?? "grass");
        }
      }

      // Camera positioning + View bobbing
      let bobOffsetY = 0;
      if (viewBobbingRef.current && isMoving && body.onGround) {
        bobOffsetY = Math.sin(now * 0.012) * 0.04;
      }
      camera.position.set(body.pos.x, body.pos.y + bobOffsetY, body.pos.z);
      camera.rotation.order = "YXZ";
      camera.rotation.y = body.yaw;
      camera.rotation.x = body.pitch;

      // Target Raycast
      const hit = raycast(world, body.pos, body.yaw, body.pitch, 5);
      worldRenderer.setHighlight(hit);

      // Continuous Mining with Cracks & Sound
      if (isMiningRef.current && hit) {
        const targetBlockId = world.get(hit.x, hit.y, hit.z);
        const def = BLOCKS[targetBlockId];

        if (def && def.breakTime > 0) {
          // Check if targeting same block
          if (
            miningHitRef.current &&
            (miningHitRef.current.x !== hit.x ||
              miningHitRef.current.y !== hit.y ||
              miningHitRef.current.z !== hit.z)
          ) {
            miningTimeRef.current = 0;
          }
          miningHitRef.current = hit;
          miningTimeRef.current += dt;

          const progress = Math.min(1, miningTimeRef.current / def.breakTime);
          worldRenderer.setBreakProgress(hit, progress);

          // Rhythmic hit swing & sound
          if (Math.floor(miningTimeRef.current * 4) !== Math.floor((miningTimeRef.current - dt) * 4)) {
            hand.swing();
            sound.playHit();
          }

          if (progress >= 1) {
            // Block Broken!
            world.set(hit.x, hit.y, hit.z, 0);
            worldRenderer.markDirty();
            worldRenderer.setBreakProgress(null, null);
            worldRenderer.particles.spawnBreakParticles(hit.x, hit.y, hit.z, targetBlockId);
            sound.playBreak(def.soundType);
            hand.swing();
            isMiningRef.current = false;
            miningTimeRef.current = 0;
            miningHitRef.current = null;
          }
        } else {
          worldRenderer.setBreakProgress(null, null);
        }
      } else {
        worldRenderer.setBreakProgress(null, null);
      }

      worldRenderer.update(dt);
      worldRenderer.rebuild(world);

      // Render World Scene
      renderer.render(scene, camera);

      // Update & Render Hand
      hand.update(dt, isMoving, isSprinting);
      hand.render(renderer);

      // Update Paper Doll
      paperDollRef.current?.update(dt, {
        isMoving,
        isSprinting,
        isSneaking: k.shift,
        isOnGround: body.onGround,
        isSwinging: isMiningRef.current,
      });

      // HUD Debug Refresh
      if (now - fpsAt > 220) {
        setFps(Math.round((frames * 1000) / (now - fpsAt)));
        frames = 0;
        fpsAt = now;
        const currentTargetId = hit ? world.get(hit.x, hit.y, hit.z) : 0;
        const targetDef = BLOCKS[currentTargetId];
        setTargetLabel(targetDef ? targetDef.nameJa : "空気");
        setCoords(
          `${body.pos.x.toFixed(1)}, ${body.pos.y.toFixed(1)}, ${body.pos.z.toFixed(1)}`,
        );
      }
    };

    frame = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("mc-world-dirty", onDirty);
      document.removeEventListener("pointerlockchange", onLockChange);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock();
      }
      hand.dispose();
      worldRenderer.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
      bodyRef.current = null;
    };
  }, [playing, selectSlot]);

  // Audio settings sync
  useEffect(() => {
    sound.setEnabled(soundEnabled);
    sound.setVolume(soundVolume);
  }, [soundEnabled, soundVolume]);

  const startGame = () => {
    sound.playClick();
    setPlaying(true);
    setPaused(false);
    pausedRef.current = false;
  };

  const resumeGame = () => {
    sound.playClick();
    pauseRef.current?.close();
    setPaused(false);
    pausedRef.current = false;
    const canvas = canvasHostRef.current?.querySelector("canvas");
    canvas?.requestPointerLock();
  };

  const openPause = () => {
    if (document.pointerLockElement) document.exitPointerLock();
    sound.playClick();
    pausedRef.current = true;
    setPaused(true);
    pauseRef.current?.showModal();
  };

  const openInventory = () => {
    if (document.pointerLockElement) document.exitPointerLock();
    sound.playClick();
    invOpenRef.current = true;
    setInvOpen(true);
    invRef.current?.showModal();
  };

  const closeInventory = () => {
    sound.playClick();
    invRef.current?.close();
    invOpenRef.current = false;
    setInvOpen(false);
    const canvas = canvasHostRef.current?.querySelector("canvas");
    canvas?.requestPointerLock();
  };

  const openSettings = () => {
    sound.playClick();
    settingsRef.current?.showModal();
  };

  const closeSettings = () => {
    sound.playClick();
    settingsRef.current?.close();
  };

  const handlePickInventoryBlock = (id: BlockId) => {
    sound.playClick();
    const newHotbar = [...hotbarBlocksRef.current];
    newHotbar[slotRef.current] = id;
    hotbarBlocksRef.current = newHotbar;
    setHotbarBlocks(newHotbar);
    handRef.current?.setBlock(id);
    const def = BLOCKS[id];
    if (def) showItemName(def.nameJa);
    closeInventory();
  };

  const submitChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || !active) return;
    await send({ op: "chat", text });
    chatOpenRef.current = false;
    setChatOpen(false);
    const canvas = canvasHostRef.current?.querySelector("canvas");
    canvas?.requestPointerLock();
  };

  const showTouch =
    touchMode === "always" ||
    (touchMode === "auto" &&
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window));

  return (
    <div className="mc-shell" ref={shellRef}>
      <a href="#mc-main" className="skip-link">
        メインコンテンツへスキップ
      </a>

      {/* Bedrock Title Screen */}
      {!playing && (
        <section className="mc-title-screen" aria-labelledby="mc-title">
          <div className="mc-title-block">
            <span className="mc-edition-badge">Minecraft Bedrock Bot Console</span>
            <div className="mc-logo-wrap">
              <h1 id="mc-title" className="mc-logo" translate="no">
                MCBE-RS
              </h1>
              <span className="mc-splash">{splashText}</span>
            </div>
          </div>

          <div className="mc-menu">
            <button
              type="button"
              className="mc-btn mc-btn-primary"
              onClick={startGame}
            >
              シングルプレイ（砂場）
            </button>
            <button
              type="button"
              className="mc-btn"
              disabled={busy || status?.connected}
              onClick={() => {
                sound.playClick();
                // Enter the 3D view so the online terrain is visible while
                // the bot connects and after it arrives.
                startGame();
                void send({ op: "connect" });
              }}
            >
              オンラインに参加
            </button>
            <button
              type="button"
              className="mc-btn"
              disabled={busy}
              onClick={() => {
                sound.playClick();
                startGame();
                void send({ op: "reconnect" });
              }}
            >
              再ログイン / 再接続
            </button>
            <button
              type="button"
              className="mc-btn"
              disabled={!status?.connected || busy}
              onClick={() => {
                sound.playClick();
                void send({ op: "disconnect" });
              }}
            >
              Bot 切断
            </button>
            <button
              type="button"
              className="mc-btn"
              onClick={openSettings}
            >
              設定
            </button>
          </div>

          {notice && (
            <div
              className="mc-title-notice"
              role="alert"
              onClick={() => setNotice("")}
              title="クリックして閉じる"
            >
              <span>{notice}</span>
              <span className="mc-title-notice-close">✕</span>
            </div>
          )}

          <div className="mc-title-footer">
            <span>
              {network
                ? network
                : status?.connected
                  ? `接続中: ${status.phase ?? "Initialized"}`
                  : "ローカル砂場を即座にプレイ可能"}
            </span>
            <span>v1.26.60 (V2225) Bedrock Edition</span>
          </div>
        </section>
      )}

      {/* Main 3D Game Stage */}
      <main
        id="mc-main"
        className="mc-stage"
        tabIndex={-1}
        hidden={!playing}
        aria-hidden={!playing}
      >
        <div ref={canvasHostRef} className="mc-canvas-host" />

        {/* In-Game Bedrock HUD */}
        <div className="mc-hud" aria-hidden={paused || invOpen}>
          {/* Bedrock Crosshair */}
          <div className="mc-crosshair" aria-hidden="true" />

          {/* Top-Left: Paper Doll & Coordinates */}
          <div className="mc-top-left-hud">
            {showPaperDoll && (
              <div className="mc-paperdoll-card">
                <canvas
                  ref={paperDollCanvasRef}
                  className="mc-paperdoll-canvas"
                  width={58}
                  height={84}
                />
              </div>
            )}
            <div className="mc-info-badge">
              <span className="mc-coord-text">座標: {coords}</span>
              <span className="mc-target-text">視線: {targetLabel}</span>
              <span className="mc-target-text">{fps} FPS</span>
              {status?.connected && (
                <span style={{ color: "#55ff55" }}>📶 Bot 同期中</span>
              )}
              {status?.terrain?.layers?.length ? (
                <span style={{ color: "#55ff55" }}>🌐 オンライン地形</span>
              ) : (
                status?.connected && (
                  <span className="mc-target-text">地形データ待ち…</span>
                )
              )}
            </div>
          </div>

          {/* Top-Center Quick Buttons: Pause, Chat, Inventory */}
          <div className="mc-top-center-bar">
            <button
              type="button"
              className="mc-icon-btn"
              title="一時停止 (Esc)"
              onClick={openPause}
            >
              ⏸
            </button>
            <button
              type="button"
              className="mc-icon-btn"
              title="チャット (T)"
              onClick={() => {
                if (document.pointerLockElement) document.exitPointerLock();
                sound.playClick();
                chatOpenRef.current = true;
                setChatOpen(true);
                queueMicrotask(() => chatRef.current?.focus());
              }}
            >
              💬
            </button>
            <button
              type="button"
              className="mc-icon-btn"
              title="インベントリ (E)"
              onClick={openInventory}
            >
              📦
            </button>
          </div>

          {/* Floating Actionbar Item Name */}
          {actionbarText && (
            <div key={actionbarKey} className="mc-actionbar">
              {actionbarText}
            </div>
          )}

          {/* Bedrock Hearts, Food & XP Bar */}
          <div className="mc-stats-container">
            <div className="mc-bars-row">
              {/* 10 Bedrock Hearts */}
              <div className="mc-hearts">
                {Array.from({ length: 10 }).map((_, i) => (
                  <svg key={i} className="mc-heart" viewBox="0 0 9 9">
                    <rect width="9" height="9" fill="#111" />
                    <rect x="1" y="1" width="7" height="7" fill="#880000" />
                    <polygon points="1,2 3,0 4,0 4,4 1,4" fill="#ff2200" />
                    <polygon points="5,0 6,0 8,2 8,4 5,4" fill="#ff2200" />
                    <polygon points="2,4 7,4 4,8" fill="#ff2200" />
                    <rect x="2" y="1" width="1" height="1" fill="#ffffff" />
                  </svg>
                ))}
              </div>

              {/* 10 Bedrock Hunger Drumsticks */}
              <div className="mc-hunger">
                {Array.from({ length: 10 }).map((_, i) => (
                  <svg key={i} className="mc-food" viewBox="0 0 9 9">
                    <rect width="9" height="9" fill="#111" />
                    <ellipse cx="5" cy="4" rx="3" ry="2.5" fill="#a0522d" />
                    <circle cx="2" cy="7" r="1.5" fill="#e0e0e0" />
                    <rect x="3" y="3" width="1" height="1" fill="#ffffff" />
                  </svg>
                ))}
              </div>
            </div>

            {/* Bedrock Experience Bar */}
            <div className="mc-xp-container">
              <div className="mc-xp-bar" style={{ width: "65%" }} />
              <span className="mc-xp-level">7</span>
            </div>
          </div>

          {/* Bedrock Hotbar */}
          <div className="mc-hotbar-wrap">
            <div className="mc-hotbar" role="toolbar" aria-label="ホットバー">
              {hotbarBlocks.map((id, i) => {
                const def = BLOCKS[id];
                return (
                  <button
                    key={`${id}-${i}`}
                    type="button"
                    className={`mc-slot${slot === i ? " is-active" : ""}`}
                    aria-label={`${def?.nameJa ?? "ブロック"}（スロット ${i + 1}）`}
                    onClick={() => selectSlot(i)}
                  >
                    <span
                      className="mc-slot-swatch"
                      style={{
                        backgroundImage: def
                          ? `url(/block-textures/${def.textures[1]}.png)`
                          : undefined,
                      }}
                      aria-hidden="true"
                    />
                    <span className="mc-slot-key">{i + 1}</span>
                    <span className="mc-slot-count">64</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bedrock Touch Controls (D-Pad & Action Buttons) */}
          {showTouch && (
            <div className="mc-touch-controls">
              <div className="mc-dpad">
                <button
                  type="button"
                  className="mc-dpad-btn mc-dpad-up"
                  aria-label="前進"
                  onPointerDown={() => { keysRef.current.w = true; }}
                  onPointerUp={() => { keysRef.current.w = false; }}
                  onPointerLeave={() => { keysRef.current.w = false; }}
                >
                  ▲
                </button>
                <button
                  type="button"
                  className="mc-dpad-btn mc-dpad-left"
                  aria-label="左"
                  onPointerDown={() => { keysRef.current.a = true; }}
                  onPointerUp={() => { keysRef.current.a = false; }}
                  onPointerLeave={() => { keysRef.current.a = false; }}
                >
                  ◀
                </button>
                <button
                  type="button"
                  className="mc-dpad-btn mc-dpad-center"
                  aria-label="スニーク切替"
                  onClick={() => {
                    keysRef.current.shift = !keysRef.current.shift;
                  }}
                >
                  ◆
                </button>
                <button
                  type="button"
                  className="mc-dpad-btn mc-dpad-right"
                  aria-label="右"
                  onPointerDown={() => { keysRef.current.d = true; }}
                  onPointerUp={() => { keysRef.current.d = false; }}
                  onPointerLeave={() => { keysRef.current.d = false; }}
                >
                  ▶
                </button>
                <button
                  type="button"
                  className="mc-dpad-btn mc-dpad-down"
                  aria-label="後退"
                  onPointerDown={() => { keysRef.current.s = true; }}
                  onPointerUp={() => { keysRef.current.s = false; }}
                  onPointerLeave={() => { keysRef.current.s = false; }}
                >
                  ▼
                </button>
              </div>

              <div className="mc-action-btns">
                <button
                  type="button"
                  className="mc-action-circle"
                  aria-label="ジャンプ"
                  onPointerDown={() => { keysRef.current.space = true; }}
                  onPointerUp={() => { keysRef.current.space = false; }}
                  onPointerLeave={() => { keysRef.current.space = false; }}
                >
                  ⤒
                </button>
                <button
                  type="button"
                  className="mc-action-circle"
                  aria-label="ブロック設置"
                  onClick={() => {
                    const canvas = canvasHostRef.current?.querySelector("canvas");
                    canvas?.dispatchEvent(
                      new MouseEvent("mousedown", { button: 2 }),
                    );
                  }}
                >
                  ⬡
                </button>
              </div>
            </div>
          )}

          {/* Chat Message History */}
          <div className="mc-chat-history">
            {history.slice(0, 5).map((line, idx) => (
              <div key={idx} className="mc-chat-msg">
                {line}
              </div>
            ))}
          </div>

          {!locked && !paused && !invOpen && (
            <div className="mc-click-hint">
              画面をクリックして視点操作を開始 · WASD移動 · Eでインベントリ
            </div>
          )}

          {(notice || network) && (
            <div className="mc-toast">
              {notice || network}
            </div>
          )}
        </div>

        {/* Chat Input Overlay */}
        {chatOpen && (
          <form className="mc-chat" onSubmit={submitChat}>
            <input
              ref={chatRef}
              className="mc-chat-input"
              value={message}
              placeholder={active ? "コマンドやメッセージを入力…" : "Bot 接続後に送信可能…"}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.code === "Escape") {
                  e.preventDefault();
                  chatOpenRef.current = false;
                  setChatOpen(false);
                  const canvas = canvasHostRef.current?.querySelector("canvas");
                  canvas?.requestPointerLock();
                }
              }}
            />
            <button
              type="submit"
              className="mc-btn mc-btn-primary"
              disabled={!active || !message.trim() || busy}
            >
              送信
            </button>
          </form>
        )}
      </main>

      {/* Bedrock Inventory Screen ('E') */}
      <dialog
        ref={invRef}
        className="mc-dialog"
        onClose={() => {
          invOpenRef.current = false;
          setInvOpen(false);
        }}
      >
        <div className="mc-inv-panel">
          <div className="mc-inv-header">
            <h2 className="mc-inv-title">インベントリと作成</h2>
            <button
              type="button"
              className="mc-close-btn"
              onClick={closeInventory}
            >
              ✕
            </button>
          </div>

          <div className="mc-inv-body">
            <div>
              <p className="mc-inv-section-title">ブロックを選択（スロット {slot + 1} に装備）</p>
              <div className="mc-inv-grid">
                {INVENTORY_BLOCKS.map((id) => {
                  const def = BLOCKS[id];
                  if (!def) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="mc-slot"
                      title={def.nameJa}
                      onClick={() => handlePickInventoryBlock(id)}
                    >
                      <span
                        className="mc-slot-swatch"
                        style={{
                          backgroundImage: `url(/block-textures/${def.textures[1]}.png)`,
                        }}
                      />
                      <span className="mc-slot-count">64</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mc-inv-section-title">ホットバー</p>
              <div style={{ display: "flex", gap: "4px" }}>
                {hotbarBlocks.map((id, i) => {
                  const def = BLOCKS[id];
                  return (
                    <div
                      key={i}
                      className={`mc-slot${slot === i ? " is-active" : ""}`}
                      onClick={() => selectSlot(i)}
                    >
                      <span
                        className="mc-slot-swatch"
                        style={{
                          backgroundImage: def
                            ? `url(/block-textures/${def.textures[1]}.png)`
                            : undefined,
                        }}
                      />
                      <span className="mc-slot-key">{i + 1}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </dialog>

      {/* Bedrock Pause Menu */}
      <dialog
        ref={pauseRef}
        className="mc-dialog"
        onClose={() => {
          pausedRef.current = false;
          setPaused(false);
        }}
      >
        <div className="mc-pause-panel">
          <h2 className="mc-pause-title">ゲームメニュー</h2>
          <button
            type="button"
            className="mc-btn mc-btn-primary"
            onClick={resumeGame}
          >
            ゲームに戻る
          </button>
          <button
            type="button"
            className="mc-btn"
            onClick={openSettings}
          >
            設定
          </button>
          <button
            type="button"
            className="mc-btn"
            disabled={busy || status?.connected}
            onClick={() => {
              sound.playClick();
              void send({ op: "connect" });
            }}
          >
            Bot をオンライン接続
          </button>
          <button
            type="button"
            className="mc-btn"
            disabled={busy}
            onClick={() => {
              sound.playClick();
              void send({ op: "reconnect" });
            }}
          >
            Bot を再ログイン / 再接続
          </button>
          <button
            type="button"
            className="mc-btn"
            disabled={!status?.connected || busy}
            onClick={() => {
              sound.playClick();
              if (window.confirm("Bot を切断しますか？")) {
                void send({ op: "disconnect" });
              }
            }}
          >
            Bot を切断
          </button>
          <button
            type="button"
            className="mc-btn mc-btn-danger"
            onClick={() => {
              sound.playClick();
              pauseRef.current?.close();
              setPlaying(false);
              setPaused(false);
              pausedRef.current = false;
            }}
          >
            保存してタイトル画面へ
          </button>
        </div>
      </dialog>

      {/* Bedrock Settings Menu */}
      <dialog ref={settingsRef} className="mc-dialog" onClose={closeSettings}>
        <div className="mc-pause-panel">
          <h2 className="mc-pause-title">設定 (Bedrock Options)</h2>

          <div className="mc-settings-row">
            <span>視野角 (FOV: {fov})</span>
            <input
              type="range"
              min={60}
              max={110}
              value={fov}
              className="mc-slider"
              onChange={(e) => {
                const val = Number(e.target.value);
                setFov(val);
                fovRef.current = val;
              }}
            />
          </div>

          <div className="mc-settings-row">
            <span>視点の揺れ (View Bobbing)</span>
            <input
              type="checkbox"
              checked={viewBobbing}
              onChange={(e) => {
                setViewBobbing(e.target.checked);
                viewBobbingRef.current = e.target.checked;
              }}
            />
          </div>

          <div className="mc-settings-row">
            <span>効果音 (Sound FX)</span>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
            />
          </div>

          <div className="mc-settings-row">
            <span>音量 (Volume: {Math.round(soundVolume * 100)}%)</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={soundVolume}
              className="mc-slider"
              onChange={(e) => setSoundVolume(Number(e.target.value))}
            />
          </div>

          <div className="mc-settings-row">
            <span>ペーパードール (Paper Doll)</span>
            <input
              type="checkbox"
              checked={showPaperDoll}
              onChange={(e) => setShowPaperDoll(e.target.checked)}
            />
          </div>

          <div className="mc-settings-row">
            <span>タッチ操作 UI (D-Pad)</span>
            <select
              value={touchMode}
              onChange={(e) => setTouchMode(e.target.value as "auto" | "always" | "never")}
              style={{ background: "#333", color: "#fff", border: "1px solid #555", padding: "4px" }}
            >
              <option value="auto">自動 (タッチ端末)</option>
              <option value="always">常に表示</option>
              <option value="never">非表示</option>
            </select>
          </div>

          <div className="mc-settings-row">
            <span>アカウント認証</span>
            <button
              type="button"
              className="mc-btn mc-btn-danger"
              style={{ minHeight: "34px", padding: "4px 10px", fontSize: "0.8rem" }}
              disabled={busy}
              onClick={() => {
                sound.playClick();
                if (
                  window.confirm(
                    "保存されている Microsoft アカウント認証情報を削除し、再認証できるようにしますか？",
                  )
                ) {
                  void send({ op: "clear_account" });
                }
              }}
            >
              認証キャッシュの削除
            </button>
          </div>

          <button
            type="button"
            className="mc-btn mc-btn-primary"
            onClick={closeSettings}
          >
            完了
          </button>
        </div>
      </dialog>
    </div>
  );
}
