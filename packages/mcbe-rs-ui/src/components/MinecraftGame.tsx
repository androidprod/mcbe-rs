import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import type { McbeClient, MicrosoftAuthStatus } from "@mcbe-rs/client";
import type {
  Command,
  CreativeTakeResult,
  DrivePayload,
  FriendWorldDto,
  FriendWorldsResponse,
  RemoteActorPayload,
  SessionEventDto,
  StatusPayload,
} from "@mcbe-rs/api-types";
import {
  AIR,
  BLOCKS,
  blockByName,
  HOTBAR_BLOCKS,
  INVENTORY_BLOCKS,
  type BlockId,
} from "../lib/mc/blocks";
import {
  AIR_VISUAL,
  computeToolBreakSeconds,
  isCatalogBlockName,
  resolveBlockVisual,
} from "../lib/mc/blockVisuals";
import { FirstPersonHand } from "../lib/mc/hand";
import {
  eventToBindCode,
  formatBindCode,
  HOTBAR_ACTIONS,
  loadKeybindings,
  saveKeybindings,
  type Keybindings,
} from "../lib/mc/keybinds";
import { LocalAvatar } from "../lib/mc/localAvatar";
import { PaperDollRenderer } from "../lib/mc/paperdoll";
import {
  blockClick,
  blockFace,
  bridgePlaceTarget,
  lookDirection,
  movementDirection,
  raycast,
  STANDING_EYE,
  STANDING_HEIGHT,
  SNEAKING_HEIGHT,
  stepPlayer,
  type PlayerBody,
} from "../lib/mc/physics";
import { PracticeSlime } from "../lib/mc/practiceSlime";
import { RemoteActors } from "../lib/mc/remoteActors";
import { WorldRenderer } from "../lib/mc/renderer";
import { createViewportRenderer, type ViewportRenderer } from "../lib/mc/gpuRenderer";
import { sound } from "../lib/mc/sound";
import {
  clearCustomSkin,
  DEFAULT_SKIN_URL,
  loadCustomSkin,
  loadUiSettings,
  resetUiSettings,
  saveCustomSkin,
  saveUiSettings,
  type StoredCustomSkin,
} from "../lib/mc/settings";
import { VoxelWorld, type OnlinePaletteEntry } from "../lib/mc/world";
import { createFacet, useFacetValue } from "../facet";
import { formatMinecraftText, type Translations } from "../lib/mc/chatText";
import { BedrockDebugHud, type DebugPlayerState, type DebugTargetInfo } from "./BedrockDebugHud";
import { KeybindsSettings } from "./KeybindsSettings";
import { SurvivalHud } from "./SurvivalHud";
import { LocatorBar } from "./LocatorBar";
import { ServerWorldHud } from "./ServerWorldHud";
import { HotbarSlot, ServerHotbar, formatItemLabel } from "./ServerHotbar";
import { useMenuGamepad } from "./useMenuGamepad";
import { OnlineInventoryDialog } from "./OnlineInventoryDialog";
import { ContainerDialog } from "./ContainerDialog";
import { ModalFormDialog, type PendingModalForm } from "./ModalFormDialog";
import { TitlePanorama } from "./TitlePanorama";
import { TouchControls } from "./TouchControls";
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
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sneak: boolean;
  sprint: boolean;
  jump: boolean;
  zoom: boolean;
};

const RELEASED_KEYS: Keys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sneak: false,
  sprint: false,
  jump: false,
  zoom: false,
};

export type TouchMode = "auto" | "on" | "off";
export type CameraPerspective = "first" | "third_back" | "third_front";

type GameActionHandlers = {
  startAttack: () => void;
  endAttack: () => void;
  triggerUse: () => void;
  triggerPickBlock: () => void;
  triggerDropItem: () => void;
  applyLookDelta: (dx: number, dy: number) => void;
};

function detectTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0) ||
    Boolean(window.matchMedia?.("(pointer: coarse)").matches)
  );
}

type ChatEntry = {
  id: number;
  time: string;
  text: string;
  source?: string | null;
  createdAt: number;
};

type ExternalMotion = {
  feet: [number, number, number];
  rotation: [number, number];
  on_ground: boolean;
  sprinting: boolean;
  sneaking: boolean;
  at: number;
};

const SENS = 0.0022;
const JUMP_BUFFER_MS = 120;
const DOUBLE_TAP_W_MS = 260;

function mcYawPitch(yawRad: number, pitchRad: number): { yaw: number; pitch: number } {
  const yaw = ((-yawRad * 180) / Math.PI + 180 + 360) % 360;
  const pitch = (-pitchRad * 180) / Math.PI;
  return { yaw, pitch };
}

function compassLabel(yawRad: number): string {
  const { yaw } = mcYawPitch(yawRad, 0);
  if (yaw >= 315 || yaw < 45) return "南 (+Z)";
  if (yaw >= 45 && yaw < 135) return "西 (-X)";
  if (yaw >= 135 && yaw < 225) return "北 (-Z)";
  return "東 (+X)";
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
  const shellRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const translations = useRef<Translations>({});

  const [world] = useState(() => new VoxelWorld());
  const bodyRef = useRef<PlayerBody | null>(null);
  const worldRendererRef = useRef<WorldRenderer | null>(null);
  const handRef = useRef<FirstPersonHand | null>(null);
  const localAvatarRef = useRef<LocalAvatar | null>(null);
  const remoteCracksRef = useRef(
    new Map<string, { x: number; y: number; z: number; rate: number; progress: number; updatedAt: number }>(),
  );
  const paperDollRef = useRef<PaperDollRenderer | null>(null);
  const remoteActorsRef = useRef<RemoteActors | null>(null);
  const keysRef = useRef<Keys>({ ...RELEASED_KEYS });
  const sprintToggleRef = useRef(false);
  const sneakToggleRef = useRef(false);
  const crawlToggleRef = useRef(false);
  const lastForwardPressRef = useRef(0);
  const touchMoveRef = useRef<{ forward: number; strafe: number }>({ forward: 0, strafe: 0 });
  const touchJumpHeldRef = useRef(false);
  const touchSneakRef = useRef(false);
  const touchSprintRef = useRef(false);
  const gameActionsRef = useRef<GameActionHandlers | null>(null);

  const lockedRef = useRef(false);
  const slotRef = useRef(0);
  const requestedServerSlot = useRef<{ slot: number; until: number } | null>(null);
  const hotbarRef = useRef<BlockId[]>([...HOTBAR_BLOCKS]);
  const jumpUntil = useRef(0);
  const lastJumpPressRef = useRef(0);
  const localFlyingRef = useRef(false);
  const [isFlyingHud, setIsFlyingHud] = useState(false);
  const onlineTerrain = useRef<{ origin?: [number, number, number] } | null>(null);
  const appliedTerrainRef = useRef<StatusPayload["terrain"] | null>(null);

  const lastLocalSwingAt = useRef(0);
  const externalSwingUntil = useRef(0);
  const externalMotionRef = useRef<ExternalMotion | null>(null);
  const worldTimeRef = useRef<{ baseTicks: number; receivedAt: number } | null>(null);
  const damageFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHealthRef = useRef<number | null>(null);
  const lastLevelRef = useRef<number | null>(null);

  // Facets for high-frequency HUD telemetry (Ore UI @react-facet pattern)
  const statusFacet = useMemo(() => createFacet<StatusPayload | null>(null), []);
  const networkErrFacet = useMemo(() => createFacet<string>(""), []);
  const coordsFacet = useMemo(
    () =>
      createFacet({
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
      }),
    [],
  );
  const debugFacet = useMemo(
    () =>
      createFacet<{ player: DebugPlayerState; target: DebugTargetInfo }>({
        player: {
          x: 0,
          y: 0,
          z: 0,
          feetY: 0,
          yawDeg: 0,
          pitchDeg: 0,
          facingLabel: "南 (+Z)",
          vx: 0,
          vy: 0,
          vz: 0,
          onGround: true,
          sneaking: false,
          sprinting: false,
          inLiquid: null,
          climbing: false,
          eyeHeight: STANDING_EYE,
          hitboxHeight: STANDING_HEIGHT,
          fps: 60,
          cameraMode: "first",
          worldTicks: 6000,
          practice: true,
        },
        target: { block: null, entity: null },
      }),
    [],
  );

  const status = useFacetValue(statusFacet);
  const networkError = useFacetValue(networkErrFacet);
  const coords = useFacetValue(coordsFacet);
  const debugTelemetry = useFacetValue(debugFacet);

  const [playing, setPlaying] = useState(false);
  const [practice, setPractice] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [invOpen, setInvOpen] = useState(false);
  const [manualContainerOpen, setManualContainerOpen] = useState(false);
  const [pendingForm, setPendingForm] = useState<PendingModalForm | null>(null);
  const manualUiUntilRef = useRef(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [msAuthOpen, setMsAuthOpen] = useState(false);
  const [msAuthStatus, setMsAuthStatus] = useState<MicrosoftAuthStatus | null>(null);
  const [msAuthBusy, setMsAuthBusy] = useState(false);
  const [msAuthCopied, setMsAuthCopied] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const [initialSettings] = useState(() => loadUiSettings());
  const [customSkin, setCustomSkin] = useState<StoredCustomSkin | null>(() => loadCustomSkin());
  const [skinSlimArms, setSkinSlimArms] = useState<boolean>(() => loadCustomSkin()?.slimArms ?? false);
  const [skinBusy, setSkinBusy] = useState(false);
  const [skinStatusMsg, setSkinStatusMsg] = useState("");
  const skinUrlRef = useRef<string>(customSkin?.pngDataUrl ?? DEFAULT_SKIN_URL);
  const skinFileInputRef = useRef<HTMLInputElement>(null);
  const [debugHudOpen, setDebugHudOpen] = useState(initialSettings.debugHudOpen);
  const [hudHidden, setHudHidden] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraPerspective>(initialSettings.cameraMode);
  const [touchMode, setTouchMode] = useState<TouchMode>(initialSettings.touchMode);
  const [touchScale, setTouchScale] = useState(initialSettings.touchScale);
  const [toggleSneakMode, setToggleSneakMode] = useState(initialSettings.toggleSneakMode);
  const [toggleSprintMode, setToggleSprintMode] = useState(initialSettings.toggleSprintMode);
  const [touchSneaking, setTouchSneaking] = useState(false);
  const [touchSprinting, setTouchSprinting] = useState(false);
  const [practiceAir, setPracticeAir] = useState(300);

  const [keybindings, setKeybindings] = useState<Keybindings>(() => loadKeybindings());
  const keybindingsRef = useRef(keybindings);
  useEffect(() => {
    keybindingsRef.current = keybindings;
    saveKeybindings(keybindings);
  }, [keybindings]);

  const touchActive = useMemo(
    () => (touchMode === "on" ? true : touchMode === "off" ? false : detectTouchDevice()),
    [touchMode],
  );
  const touchActiveRef = useRef(touchActive);
  useEffect(() => {
    touchActiveRef.current = touchActive;
  }, [touchActive]);

  const [slot, setSlot] = useState(0);
  const [hotbarBlocks, setHotbarBlocks] = useState<BlockId[]>([...HOTBAR_BLOCKS]);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [chatLog, setChatLog] = useState<ChatEntry[]>([]);
  const [actionBar, setActionBar] = useState<string>("");
  const [heldLabel, setHeldLabel] = useState<string>("");
  const [damageFlash, setDamageFlash] = useState(false);
  const [submerged, setSubmerged] = useState<"water" | "lava" | null>(null);
  const [aiSyncing, setAiSyncing] = useState(false);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [busy, setBusy] = useState(false);
  const [autoJump, setAutoJump] = useState(initialSettings.autoJump);
  const [showCoords, setShowCoords] = useState(initialSettings.showCoords);
  const [soundEnabled, setSoundEnabled] = useState(initialSettings.soundEnabled);
  const [soundVolume, setSoundVolume] = useState(initialSettings.soundVolume);
  const [fov, setFov] = useState(initialSettings.fov);
  const [sensitivity, setSensitivity] = useState(initialSettings.sensitivity);
  const [renderDistance, setRenderDistance] = useState(initialSettings.renderDistance);
  const refetchTerrainRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    sound.setEnabled(soundEnabled);
    sound.setVolume(soundVolume);
  }, [soundEnabled, soundVolume]);

  useEffect(() => {
    saveUiSettings({
      autoJump,
      showCoords,
      debugHudOpen,
      cameraMode,
      touchMode,
      touchScale,
      toggleSneakMode,
      toggleSprintMode,
      soundEnabled,
      soundVolume,
      fov,
      sensitivity,
      renderDistance,
    });
  }, [
    autoJump,
    showCoords,
    debugHudOpen,
    cameraMode,
    touchMode,
    touchScale,
    toggleSneakMode,
    toggleSprintMode,
    soundEnabled,
    soundVolume,
    fov,
    sensitivity,
    renderDistance,
  ]);
  const inputBlocked =
    pauseOpen ||
    invOpen ||
    settingsOpen ||
    msAuthOpen ||
    chatOpen ||
    Boolean(manualContainerOpen && status?.open_container?.open) ||
    Boolean(pendingForm);
  useMenuGamepad(shellRef, () => {
    if (playing && !inputBlocked) setPauseOpen(true);
  });
  const viewOptions = useRef({
    fov,
    sensitivity,
    renderDistance,
    inputBlocked,
    cameraMode,
    debugHudOpen,
    toggleSneakMode,
    toggleSprintMode,
  });

  useEffect(() => {
    viewOptions.current = {
      fov,
      sensitivity,
      renderDistance,
      inputBlocked,
      cameraMode,
      debugHudOpen,
      toggleSneakMode,
      toggleSprintMode,
    };
    if (inputBlocked) {
      keysRef.current = { ...RELEASED_KEYS };
      sprintToggleRef.current = false;
      sneakToggleRef.current = false;
      crawlToggleRef.current = false;
      touchMoveRef.current = { forward: 0, strafe: 0 };
      touchJumpHeldRef.current = false;
      jumpUntil.current = 0;
      if (lockedRef.current) document.exitPointerLock?.();
    }
  }, [fov, sensitivity, renderDistance, inputBlocked, cameraMode, debugHudOpen, toggleSneakMode, toggleSprintMode]);

  useEffect(() => {
    if (chatOpen) chatInputRef.current?.focus();
  }, [chatOpen]);

  useEffect(() => {
    if (playing && !inputBlocked) viewportRef.current?.focus({ preventScroll: true });
  }, [playing, inputBlocked]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (!actionBar) return;
    const timer = setTimeout(() => setActionBar(""), 3500);
    return () => clearTimeout(timer);
  }, [actionBar]);

  useEffect(() => {
    if (!heldLabel) return;
    const timer = setTimeout(() => setHeldLabel(""), 2200);
    return () => clearTimeout(timer);
  }, [heldLabel]);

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
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [friendWorlds, setFriendWorlds] = useState<FriendWorldDto[]>([]);
  const [friendsXboxError, setFriendsXboxError] = useState<string | null>(null);

  const refreshMsAuthStatus = useCallback(async () => {
    if (!client.getMicrosoftAuthStatus) return;
    const st = await client.getMicrosoftAuthStatus();
    if (st) setMsAuthStatus(st);
  }, [client]);

  useEffect(() => {
    void refreshMsAuthStatus();
  }, [refreshMsAuthStatus]);

  const handleStartMsSignIn = useCallback(async () => {
    if (!client.startMicrosoftSignIn) return;
    setMsAuthBusy(true);
    setMsAuthCopied(false);
    try {
      const st = await client.startMicrosoftSignIn();
      setMsAuthStatus(st);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Microsoft サインインの開始に失敗しました";
      setMsAuthStatus((prev) => ({
        signed_in: prev?.signed_in ?? false,
        gamertag: prev?.gamertag ?? null,
        state: "error",
        error: msg,
      }));
    } finally {
      setMsAuthBusy(false);
    }
  }, [client]);

  const handleCancelMsSignIn = useCallback(async () => {
    if (!client.cancelMicrosoftSignIn) return;
    setMsAuthBusy(true);
    try {
      const st = await client.cancelMicrosoftSignIn();
      setMsAuthStatus(st);
    } finally {
      setMsAuthBusy(false);
    }
  }, [client]);

  const handleSignOutMs = useCallback(async () => {
    if (!client.signOutMicrosoft) return;
    setMsAuthBusy(true);
    try {
      const st = await client.signOutMicrosoft();
      setMsAuthStatus(st);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "サインアウトに失敗しました";
      setMsAuthStatus((prev) => ({
        signed_in: prev?.signed_in ?? false,
        gamertag: prev?.gamertag ?? null,
        state: "error",
        error: msg,
      }));
    } finally {
      setMsAuthBusy(false);
    }
  }, [client]);

  const refreshFriendWorlds = useCallback(async () => {
    setFriendsLoading(true);
    setFriendsXboxError(null);
    try {
      const res = (await client.sendCommand({
        op: "list_friend_worlds",
        include_lan: true,
        lan_timeout_ms: 1000,
      })) as FriendWorldsResponse | null;
      setFriendWorlds(Array.isArray(res?.worlds) ? res.worlds : []);
      setFriendsXboxError(res?.xbox_error ?? null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "フレンドワールドの取得に失敗しました";
      setFriendsXboxError(msg);
      setFriendWorlds([]);
    } finally {
      setFriendsLoading(false);
    }
  }, [client]);

  useEffect(() => {
    if (msAuthStatus?.state !== "pending" || !client.getMicrosoftAuthStatus) return;
    const timer = setInterval(() => {
      void client.getMicrosoftAuthStatus?.().then((st) => {
        if (!st) return;
        setMsAuthStatus(st);
        if (st.state === "completed" && friendsOpen) {
          void refreshFriendWorlds();
        }
      });
    }, 2000);
    return () => clearInterval(timer);
  }, [client, friendsOpen, msAuthStatus?.state, refreshFriendWorlds]);

  useEffect(() => {
    if (connectionSettings) {
      setDraftConn(connectionSettings);
    }
  }, [connectionSettings]);

  const appendLog = useCallback((text: string, source?: string | null) => {
    setChatLog((prev) => [
      ...prev.slice(-60),
      { id: Date.now() + Math.random(), time: LOG_TIME.format(), text, source, createdAt: Date.now() },
    ]);
  }, []);

  const showHeldToast = useCallback((label: string) => {
    if (label) setHeldLabel(label);
  }, []);

  const applySkinToModels = useCallback((url: string, slim?: boolean) => {
    skinUrlRef.current = url;
    handRef.current?.setSkinUrl(url);
    localAvatarRef.current?.setSkinUrl(url);
    paperDollRef.current?.setSkinUrl(url);
    if (typeof slim === "boolean") {
      handRef.current?.setSlimArms(slim);
      localAvatarRef.current?.setSlimArms(slim);
      paperDollRef.current?.setSlimArms(slim);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!client.getSkin) return;
    void client.getSkin().then((info) => {
      if (!active || !info) return;
      if (info.custom && info.png_data_url) {
        const stored: StoredCustomSkin = {
          pngDataUrl: info.png_data_url,
          width: info.width,
          height: info.height,
          slimArms: Boolean(info.slim_arms),
        };
        saveCustomSkin(stored);
        setCustomSkin(stored);
        setSkinSlimArms(stored.slimArms);
        applySkinToModels(stored.pngDataUrl);
      } else if (!info.custom) {
        clearCustomSkin();
        setCustomSkin(null);
        setSkinSlimArms(false);
        applySkinToModels(DEFAULT_SKIN_URL);
      }
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, [applySkinToModels, client]);

  const handleSkinUpload = useCallback(async (file: File) => {
    setSkinBusy(true);
    setSkinStatusMsg("");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("スキン画像の読み込みに失敗しました"));
        reader.readAsDataURL(file);
      });
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("有効な PNG 画像ではありません"));
        el.src = dataUrl;
      });
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      if ((width !== 64 && width !== 128) || (height !== width && height !== width / 2)) {
        throw new Error(`スキンサイズは 64×64 / 64×32 / 128×128 の PNG にしてください (現在: ${width}×${height})`);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas の初期化に失敗しました");
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const rgba = ctx.getImageData(0, 0, width, height).data;
      let binary = "";
      for (let i = 0; i < rgba.length; i += 0x8000) {
        binary += String.fromCharCode(...rgba.subarray(i, i + 0x8000));
      }
      const rgbaBase64 = btoa(binary);
      const normalizedPng = canvas.toDataURL("image/png");
      const stored: StoredCustomSkin = {
        pngDataUrl: normalizedPng,
        width,
        height,
        slimArms: skinSlimArms,
      };
      saveCustomSkin(stored);
      setCustomSkin(stored);
      applySkinToModels(normalizedPng);
      if (client.setSkin) {
        const res = await client.setSkin({
          width,
          height,
          slim_arms: skinSlimArms,
          rgba_base64: rgbaBase64,
          png_data_url: normalizedPng,
          reconnect_if_connected: true,
        });
        setSkinStatusMsg(
          res.reconnected
            ? "スキンを永久保存し、サーバーへ再接続して反映しました"
            : "スキンを永久保存しました（次回接続時にサーバーへ反映されます）",
        );
      } else {
        setSkinStatusMsg("スキンをローカルに保存しました");
      }
    } catch (err) {
      setSkinStatusMsg(err instanceof Error ? err.message : "スキン変更に失敗しました");
    } finally {
      setSkinBusy(false);
    }
  }, [applySkinToModels, client, skinSlimArms]);

  const handleResetSkin = useCallback(async () => {
    setSkinBusy(true);
    setSkinStatusMsg("");
    try {
      clearCustomSkin();
      setCustomSkin(null);
      setSkinSlimArms(false);
      applySkinToModels(DEFAULT_SKIN_URL);
      if (client.resetSkin) {
        const res = await client.resetSkin();
        setSkinStatusMsg(
          res.reconnected
            ? "デフォルトスキンに戻し、サーバーへ再接続して反映しました"
            : "デフォルトスキンに戻しました",
        );
      } else {
        setSkinStatusMsg("デフォルトスキンに戻しました");
      }
    } catch (err) {
      setSkinStatusMsg(err instanceof Error ? err.message : "スキンリセットに失敗しました");
    } finally {
      setSkinBusy(false);
    }
  }, [applySkinToModels, client]);

  const sendCommand = useCallback(
    async (cmd: Command) => {
      const isLifecycle =
        cmd.op === "connect" ||
        cmd.op === "disconnect" ||
        cmd.op === "reconnect" ||
        cmd.op === "join_friend_world" ||
        cmd.op === "clear_account";
      if (isLifecycle) setBusy(true);
      try {
        const result = await client.sendCommand(cmd);
        if (cmd.op === "chat") {
          manualUiUntilRef.current = performance.now() + 3000;
          setChatInput("");
          appendLog(`You: ${cmd.text}`);
        } else if (cmd.op === "disconnect") {
          setManualContainerOpen(false);
          statusFacet.set({ connected: false, loaded_sub_chunks: 0, terrain: null });
          externalMotionRef.current = null;
          worldTimeRef.current = null;
        } else if (cmd.op === "connect" || cmd.op === "reconnect" || cmd.op === "join_friend_world") {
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

  useEffect(() => {
    refetchTerrainRef.current?.();
    if (!practice && statusFacet.get()?.connected) {
      void sendCommand({ op: "request_chunk_radius", radius: Math.max(8, renderDistance + 4) }).catch(() => {});
    }
  }, [renderDistance, practice, sendCommand]);

  const listContainerRecipes = useCallback(
    () => client.sendCommand({ op: "list_recipes", limit: 256 }),
    [client],
  );

  const listCreativeItems = useCallback(
    async ({ category, query, limit }: { category?: string; query?: string; limit?: number }) => {
      const res = await client.sendCommand({
        op: "get_creative_items",
        ...(category ? { category } : {}),
        ...(query ? { query } : {}),
        ...(limit ? { limit } : {}),
      });
      return (res ?? null) as { total?: number; items?: import("./OnlineInventoryDialog").CreativeCatalogItem[] } | null;
    },
    [client],
  );

  const selectHotbar = useCallback((nextSlot: number) => {
    sound.playSlotSwitch();
    if (practice) {
      slotRef.current = nextSlot;
      setSlot(nextSlot);
      const b = BLOCKS[hotbarRef.current[nextSlot] ?? 1];
      if (b) showHeldToast(b.nameJa);
      return;
    }
    const live = statusFacet.get();
    if (!live?.connected || !live.inventory || live.respawning) return;
    const item = live.inventory.slots[nextSlot];
    if (item) showHeldToast(formatItemLabel(item));
    const request = { slot: nextSlot, until: performance.now() + 1_000 };
    requestedServerSlot.current = request;
    void sendCommand({ op: "select_hotbar", slot: nextSlot }).then((ok) => {
      if (!ok && requestedServerSlot.current === request) requestedServerSlot.current = null;
    });
  }, [practice, sendCommand, showHeldToast, statusFacet]);

  useEffect(() => {
    if (!status?.connected || !status.inventory || status.inventory.selected === requestedServerSlot.current?.slot) {
      requestedServerSlot.current = null;
    }
  }, [status?.connected, status?.inventory]);

  // Clean up damage flash timer on unmount
  useEffect(() => () => {
    if (damageFlashTimerRef.current !== null) {
      clearTimeout(damageFlashTimerRef.current);
      damageFlashTimerRef.current = null;
    }
  }, []);

  // Monitor vitals for hurt flash & level up sound
  useEffect(() => {
    const clearDamageFlash = () => {
      if (damageFlashTimerRef.current !== null) {
        clearTimeout(damageFlashTimerRef.current);
        damageFlashTimerRef.current = null;
      }
      setDamageFlash(false);
    };

    if (!playing || practice || status?.respawning) {
      clearDamageFlash();
      lastHealthRef.current = null;
      lastLevelRef.current = null;
      return;
    }
    const hp = status?.vitals?.health ?? null;
    if (hp !== null && hp <= 0) {
      clearDamageFlash();
      lastHealthRef.current = hp;
      return;
    }
    if (hp !== null && lastHealthRef.current !== null && hp < lastHealthRef.current) {
      sound.playHurt();
      setDamageFlash(true);
      if (damageFlashTimerRef.current !== null) {
        clearTimeout(damageFlashTimerRef.current);
      }
      damageFlashTimerRef.current = setTimeout(() => {
        damageFlashTimerRef.current = null;
        setDamageFlash(false);
      }, 260);
    }
    if (hp !== null) lastHealthRef.current = hp;
  }, [playing, practice, status?.respawning, status?.vitals?.health]);

  useEffect(() => {
    if (!playing || practice) return;
    const lv = status?.vitals?.level ?? null;
    if (lv !== null && lastLevelRef.current !== null && lv > lastLevelRef.current) {
      sound.playLevelUp();
    }
    if (lv !== null) lastLevelRef.current = lv;
  }, [playing, practice, status?.vitals?.level]);

  // Subscribe to real-time session events + periodic status polling
  useEffect(() => {
    let active = true;
    const blockStates = new Map<number, OnlinePaletteEntry>();
    const pendingCells = new Map<string, object>();
    const terrainCache = new Map<string, NonNullable<StatusPayload["terrain"]>>();
    let lastTerrainKey = "";
    let terrainFetchInFlight = false;
    let terrainEpoch = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const terrainAnchor = (coord: number) => Math.floor((Math.floor(coord) + 4) / 8) * 8;
    const terrainRadiusBlocks = () =>
      Math.max(16, Math.min(64, Math.round(viewOptions.current.renderDistance * 8)));
    const terrainKeyFor = (obs: StatusPayload) => {
      const feet = obs.predicted_feet ?? (obs.server_eye ? [obs.server_eye[0], obs.server_eye[1] - 1.62, obs.server_eye[2]] : null);
      if (!feet || !feet.every(Number.isFinite)) return "";
      return `${terrainAnchor(feet[0])},${terrainAnchor(feet[1])},${terrainAnchor(feet[2])}:${obs.loaded_sub_chunks ?? 0}:r${terrainRadiusBlocks()}`;
    };
    const maybeFetchBinaryTerrain = (obs: StatusPayload, force = false) => {
      if (!obs.connected || terrainFetchInFlight) return;
      const key = terrainKeyFor(obs);
      if (!key) return;
      const hasTerrain = Boolean(statusFacet.get()?.terrain);
      if (!force && hasTerrain && key === lastTerrainKey) return;
      const cached = terrainCache.get(key);
      if (!force && cached) {
        lastTerrainKey = key;
        statusFacet.set((prev) => prev ? { ...prev, terrain: cached } : prev);
        return;
      }
      terrainFetchInFlight = true;
      const fetchEpoch = terrainEpoch;
      let refetchAfter = false;
      const fetchTerrain = client.getTerrainBinary
        ? client.getTerrainBinary(terrainRadiusBlocks())
        : client.getTerrain();
      void fetchTerrain
        .then((terrain) => {
          if (!active || !terrain) return;
          if (fetchEpoch !== terrainEpoch) {
            // A block_updated or sub-chunk update arrived while /terrain.bin was in flight.
            // Do not overwrite fresher live edits with a stale snapshot or cache it.
            refetchAfter = true;
            return;
          }
          lastTerrainKey = key;
          if (terrainCache.size >= 64) {
            const oldest = terrainCache.keys().next().value;
            if (oldest !== undefined) terrainCache.delete(oldest);
          }
          terrainCache.set(key, terrain);
          statusFacet.set((prev) => prev ? { ...prev, terrain } : prev);
        })
        .catch(() => {})
        .finally(() => {
          terrainFetchInFlight = false;
          if (active && refetchAfter) {
            const latest = statusFacet.get();
            if (latest?.connected) maybeFetchBinaryTerrain(latest, true);
          }
        });
    };
    refetchTerrainRef.current = () => {
      terrainEpoch += 1;
      terrainCache.clear();
      lastTerrainKey = "";
      const latest = statusFacet.get();
      if (latest?.connected) maybeFetchBinaryTerrain(latest, true);
    };
    const language = new AbortController();
    void fetch("/vanilla-packs/ja_JP.json", { signal: language.signal }).then(async (response) => {
      if (!response.ok || !response.headers.get("content-type")?.includes("json")) return;
      const data = await response.json() as Translations;
      if (active && data && typeof data === "object") translations.current = data;
    }).catch(() => { /* Built-in translations still cover common messages. */ });

    let obsRefreshTimer: ReturnType<typeof setTimeout> | null = null;
    let lastResyncAt = 0;
    let containerReqSeq = 0;
    const invalidateTerrainCacheAt = (wx: number, wy: number, wz: number) => {
      for (const [key, cached] of terrainCache.entries()) {
        const origin = cached.origin;
        const layers = cached.layers;
        if (!origin || !layers?.length) {
          terrainCache.delete(key);
          continue;
        }
        const sizeY = layers.length;
        const sizeZ = layers[0]?.length ?? 0;
        const sizeX = layers[0]?.[0]?.length ?? 0;
        if (
          wx >= origin[0] &&
          wx < origin[0] + sizeX &&
          wy >= origin[1] &&
          wy < origin[1] + sizeY &&
          wz >= origin[2] &&
          wz < origin[2] + sizeZ
        ) {
          terrainCache.delete(key);
        }
      }
    };
    const syncExternalMotionFromStatus = (obs: StatusPayload, force = false) => {
      if (!obs.connected) return;
      const feet = obs.predicted_feet ?? (obs.server_eye ? [obs.server_eye[0], obs.server_eye[1] - STANDING_EYE, obs.server_eye[2]] : null);
      const rot = obs.rotation;
      if (!feet || !feet.every(Number.isFinite) || !rot || !rot.every(Number.isFinite)) return;
      const now = performance.now();
      const prev = externalMotionRef.current;
      if (!force && prev && now - prev.at < 600) return;
      const changed = !prev ||
        Math.abs(prev.feet[0] - feet[0]) > 1e-3 ||
        Math.abs(prev.feet[1] - feet[1]) > 1e-3 ||
        Math.abs(prev.feet[2] - feet[2]) > 1e-3 ||
        Math.abs(prev.rotation[0] - rot[0]) > 0.05 ||
        Math.abs(prev.rotation[1] - rot[1]) > 0.05;
      externalMotionRef.current = {
        feet: [feet[0], feet[1], feet[2]],
        rotation: [rot[0], rot[1]],
        on_ground: prev?.on_ground ?? true,
        sprinting: prev?.sprinting ?? false,
        sneaking: prev?.sneaking ?? false,
        at: changed ? now : (prev?.at ?? 0),
      };
    };
    const refreshObservation = () => {
      const fetchObs = client.getObservation ? client.getObservation() : client.getStatus();
      void fetchObs.then((obs) => {
        if (!active) return;
        if (!obs.open_container?.open) {
          containerReqSeq += 1;
          setManualContainerOpen(false);
        }
        statusFacet.set((prev) => prev ? { ...prev, ...obs, terrain: obs.terrain ?? prev.terrain } : obs);
        syncExternalMotionFromStatus(obs, false);
      }).catch(() => {});
    };
    const scheduleObservationRefresh = () => {
      if (obsRefreshTimer) return;
      obsRefreshTimer = setTimeout(() => {
        obsRefreshTimer = null;
        if (active) refreshObservation();
      }, 50);
    };
    const refreshContainer = () => {
      const seq = ++containerReqSeq;
      void client.sendCommand({ op: "get_container" }).then((container) => {
        if (!active || seq !== containerReqSeq || !container || typeof container !== "object") return;
        statusFacet.set((prev) => prev ? { ...prev, open_container: container as StatusPayload["open_container"] } : prev);
      }).catch(() => {});
    };
    const resyncSession = async (forceTerrain = true) => {
      if (!active) return;
      const now = performance.now();
      if (forceTerrain && now - lastResyncAt < 400) return;
      if (forceTerrain) {
        lastResyncAt = now;
        terrainCache.clear();
      }
      try {
        const next = client.getObservation
          ? await client.getObservation()
          : await client.getStatus();
        if (!active) return;
        if (!next.open_container?.open) {
          containerReqSeq += 1;
          setManualContainerOpen(false);
        }
        statusFacet.set((prev) =>
          prev
            ? { ...prev, ...next, terrain: next.terrain ?? prev.terrain }
            : next,
        );
        syncExternalMotionFromStatus(next, forceTerrain);
        if (!next.terrain && next.connected) {
          maybeFetchBinaryTerrain(next, forceTerrain);
        }
        if (typeof next.last_server_time === "number" && (forceTerrain || !worldTimeRef.current)) {
          worldTimeRef.current = { baseTicks: next.last_server_time, receivedAt: performance.now() };
        }
        if (forceTerrain && next.open_container?.open) {
          refreshContainer();
        }
        networkErrFacet.set("");
      } catch (err) {
        if (!active) return;
        networkErrFacet.set(
          err instanceof Error ? err.message : "Server unreachable",
        );
      }
    };

    const unsub = client.subscribeEvents((event: SessionEventDto) => {
      if (!active) return;
      switch (event.type) {
        case "text_received": {
          const formatted = formatMinecraftText(event, translations.current);
          if (event.kind === "tip" || event.kind === "popup" || event.kind === "jukebox_popup") {
            setActionBar(formatted);
          } else {
            appendLog(formatted, event.source);
          }
          break;
        }
        case "disconnected":
          pendingCells.clear();
          blockStates.clear();
          terrainCache.clear();
          lastTerrainKey = "";
          terrainEpoch += 1;
          containerReqSeq += 1;
          setManualContainerOpen(false);
          setPendingForm(null);
          appendLog(`Disconnected (code ${event.reason_code}): ${event.message ?? ""}`);
          statusFacet.set((prev) => prev ? { ...prev, connected: false, terrain: null, open_container: { open: false } } : prev);
          externalMotionRef.current = null;
          break;
        case "status_changed":
          if (event.status !== "active") {
            pendingCells.clear();
            blockStates.clear();
            terrainCache.clear();
            lastTerrainKey = "";
            containerReqSeq += 1;
            setManualContainerOpen(false);
            setPendingForm(null);
            statusFacet.set((prev) =>
              prev ? { ...prev, connected: false, terrain: null, open_container: { open: false } } : prev,
            );
            externalMotionRef.current = null;
          }
          break;
        case "phase_changed":
          statusFacet.set((prev) => (prev ? { ...prev, phase: event.phase } : prev));
          break;
        case "sub_chunks_received":
          terrainCache.clear();
          terrainEpoch += 1;
          statusFacet.set((prev) => {
            if (!prev) return prev;
            const next = { ...prev, loaded_sub_chunks: event.loaded_sub_chunks };
            maybeFetchBinaryTerrain(next, true);
            return next;
          });
          break;
        case "world_reset":
          pendingCells.clear();
          blockStates.clear();
          terrainCache.clear();
          lastTerrainKey = "";
          terrainEpoch += 1;
          statusFacet.set((prev) =>
            prev ? { ...prev, terrain: null, loaded_sub_chunks: 0 } : prev,
          );
          externalMotionRef.current = null;
          worldTimeRef.current = null;
          break;
        case "time_updated":
          worldTimeRef.current = { baseTicks: event.time, receivedAt: performance.now() };
          statusFacet.set((prev) => (prev ? { ...prev, last_server_time: event.time } : prev));
          break;
        case "vitals_changed":
          statusFacet.set((prev) => (prev ? { ...prev, vitals: event.vitals } : prev));
          break;
        case "sound_played": {
          const cur = statusFacet.get();
          const p = cur?.predicted_feet ?? cur?.server_eye;
          const dist = p
            ? Math.hypot(
                event.position[0] - p[0],
                event.position[1] - p[1],
                event.position[2] - p[2],
              )
            : 0;
          sound.playBedrockSound(event.name, event.volume, event.pitch, dist);
          break;
        }
        case "boss_bar_updated":
          statusFacet.set((prev) => {
            if (!prev) return prev;
            const current = [...(prev.boss_bars ?? [])];
            const idx = current.findIndex((b) => b.unique_id === event.boss_unique_id);
            if (event.removed) {
              if (idx >= 0) current.splice(idx, 1);
            } else if (idx >= 0) {
              current[idx] = {
                ...current[idx],
                ...(event.name != null ? { name: event.name } : {}),
                ...(event.health_percent != null ? { health_percent: event.health_percent } : {}),
              };
            } else {
              current.push({
                unique_id: event.boss_unique_id,
                name: event.name ?? "",
                health_percent: event.health_percent ?? 1,
              });
            }
            return { ...prev, boss_bars: current };
          });
          scheduleObservationRefresh();
          break;
        case "respawning_changed":
          statusFacet.set((prev) => (prev ? { ...prev, respawning: event.respawning } : prev));
          break;
        case "inventory_content_received":
        case "inventory_updated":
          refreshObservation();
          if (statusFacet.get()?.open_container?.open) refreshContainer();
          break;
        case "container_opened":
          if (event.container_type === "Inventory") break;
          if (performance.now() <= manualUiUntilRef.current) {
            setInvOpen(false);
            setManualContainerOpen(true);
            refreshContainer();
          }
          break;
        case "container_closed":
          containerReqSeq += 1;
          setManualContainerOpen(false);
          statusFacet.set((prev) => prev ? { ...prev, open_container: { open: false } } : prev);
          break;
        case "container_data_updated":
          statusFacet.set((prev) => {
            if (!prev?.open_container?.open) return prev;
            return {
              ...prev,
              open_container: {
                ...prev.open_container,
                properties: {
                  ...(prev.open_container.properties ?? {}),
                  [String(event.property_id)]: event.value,
                },
              },
            };
          });
          break;
        case "modal_form_requested":
          if (performance.now() <= manualUiUntilRef.current) {
            setInvOpen(false);
            setPendingForm({ form_id: event.form_id, form_json: event.form_json });
          }
          break;
        case "modal_forms_closed":
          setPendingForm(null);
          break;
        case "actors_updated":
          remoteActorsRef.current?.applyLivePoses(event.actors);
          break;
        case "entity_spawned":
        case "entity_removed":
        case "item_spawned":
          scheduleObservationRefresh();
          break;
        case "item_picked_up":
          sound.playPop();
          scheduleObservationRefresh();
          break;
        case "motion_updated": {
          externalMotionRef.current = {
            feet: event.feet,
            rotation: event.rotation,
            on_ground: event.on_ground,
            sprinting: event.sprinting,
            sneaking: event.sneaking,
            at: performance.now(),
          };
          const live = statusFacet.get();
          if (live?.connected && event.feet.every(Number.isFinite)) {
            const nextKey = `${terrainAnchor(event.feet[0])},${terrainAnchor(event.feet[1])},${terrainAnchor(event.feet[2])}:${live.loaded_sub_chunks ?? 0}`;
            if (nextKey !== lastTerrainKey) {
              maybeFetchBinaryTerrain({ ...live, predicted_feet: event.feet });
            }
          }
          break;
        }
        case "events_lagged":
          void resyncSession(true);
          break;
        case "local_swing":
          if (performance.now() - lastLocalSwingAt.current > 180) {
            handRef.current?.swing();
            externalSwingUntil.current = performance.now() + 240;
            sound.playHit();
          }
          break;
        case "entity_hurt":
          remoteActorsRef.current?.hurt(event.runtime_id, performance.now());
          break;
        case "entity_animated":
          remoteActorsRef.current?.animate(event.runtime_id, event.action, performance.now());
          break;
        case "entity_died":
          remoteActorsRef.current?.die(event.runtime_id, performance.now());
          break;
        case "block_break_progress": {
          const [bx, by, bz] = event.position;
          const k = `${bx},${by},${bz}`;
          const nowMs = performance.now();
          if (event.action === "stop") {
            remoteCracksRef.current.delete(k);
          } else if (event.action === "start") {
            remoteCracksRef.current.set(k, {
              x: bx,
              y: by,
              z: bz,
              rate: Math.max(1, event.rate),
              progress: 0,
              updatedAt: nowMs,
            });
          } else {
            const cur = remoteCracksRef.current.get(k);
            if (cur) {
              cur.rate = Math.max(1, event.rate);
              cur.updatedAt = nowMs;
            } else {
              remoteCracksRef.current.set(k, {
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
          remoteCracksRef.current.delete(`${event.x},${event.y},${event.z}`);
          terrainEpoch += 1;
          invalidateTerrainCacheAt(event.x, event.y, event.z);
          const terrain = onlineTerrain.current;
          const renderer = worldRendererRef.current;
          if (!terrain?.origin || !renderer) break;
          const { origin } = terrain;
          const layer = event.layer ?? 0;
          const applyBlockState = (blockId: BlockId, entry: OnlinePaletteEntry) => {
            const [ox, oy, oz] = world.botOrigin;
            const lx = event.x - origin[0] + ox;
            const ly = event.y - origin[1] + oy;
            const lz = event.z - origin[2] + oz;
            const prevVisual = world.visualAt(lx, ly, lz);
            const prev = world.applyOnlineBlockUpdate(
              event.x,
              event.y,
              event.z,
              blockId,
              origin,
              event.runtime_id,
              entry,
              layer,
            );
            if (prev !== null) {
              renderer.markDirty();
              if (layer === 0) {
                const nextVisual = world.visualAt(lx, ly, lz);
                if (nextVisual.name === "air" && prevVisual.name !== "air") {
                  renderer.particles.spawnBreakParticles(
                    lx,
                    ly,
                    lz,
                    prev,
                    prevVisual.tint ?? [155, 155, 155],
                  );
                  sound.playBreak(prevVisual.sound);
                } else if (nextVisual.name !== "air" && prevVisual.name === "air") {
                  renderer.particles.spawnPlaceParticles(lx, ly, lz);
                  sound.playPlace(nextVisual.sound);
                }
              }
            }
          };
          const cell = `${event.x},${event.y},${event.z}:${layer}`;
          pendingCells.delete(cell);
          const cached = blockStates.get(event.runtime_id);
          if (cached) {
            applyBlockState(blockByName(cached.name ?? undefined), cached);
          } else {
            pendingCells.set(cell, event);
            void client.getBlockState(event.runtime_id).then((state) => {
              if (!active || pendingCells.get(cell) !== event || !state) return;
              blockStates.set(event.runtime_id, state);
              if (onlineTerrain.current === terrain) applyBlockState(blockByName(state.name), state);
            }).catch((err: unknown) => {
              if (active && pendingCells.get(cell) === event) {
                networkErrFacet.set(err instanceof Error ? err.message : "Block state unavailable");
              }
            }).finally(() => {
              if (pendingCells.get(cell) === event) pendingCells.delete(cell);
            });
          }
          break;
        }
      }
    });

    async function poll() {
      try {
        await resyncSession(false);
      } finally {
        if (active) {
          timer = setTimeout(poll, document.hidden ? 2500 : 800);
        }
      }
    }

    const handleResume = () => {
      if (!active || document.hidden) return;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      void resyncSession(true).finally(() => {
        if (active && !timer) {
          timer = setTimeout(poll, document.hidden ? 2500 : 800);
        }
      });
    };
    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("focus", handleResume);

    void poll();

    return () => {
      active = false;
      language.abort();
      unsub();
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("focus", handleResume);
      if (obsRefreshTimer) clearTimeout(obsRefreshTimer);
      if (timer) clearTimeout(timer);
    };
  }, [appendLog, client, networkErrFacet, statusFacet, world]);

  // Three.js 3D Viewport & Game Loop
  useEffect(() => {
    if (!playing) return;
    const host = viewportRef.current;
    if (!host) return;

    world.resetOnlineTerrain();
    onlineTerrain.current = null;
    appliedTerrainRef.current = null;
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

    const canvas = document.createElement("canvas");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.appendChild(canvas);
    let activeRenderer: ViewportRenderer | null = null;
    void createViewportRenderer(canvas, host.clientWidth, host.clientHeight).then((r) => {
      if (!running) {
        r.dispose();
        return;
      }
      activeRenderer = r;
    });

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
    const remoteActors = practice ? null : new RemoteActors(async (runtimeId) =>
      await client.sendCommand({ op: "get_entity_state", runtime_id: runtimeId }) as RemoteActorPayload,
    );
    remoteActorsRef.current = remoteActors;
    if (remoteActors) scene.add(remoteActors.group);
    if (slime) {
      slime.update(world, performance.now());
      scene.add(slime.mesh);
    }

    const hand = new FirstPersonHand();
    handRef.current = hand;
    hand.setSkinUrl(skinUrlRef.current);
    hand.setSlimArms(skinSlimArms);
    hand.resize(host.clientWidth, host.clientHeight);
    scene.add(camera);

    const localAvatar = new LocalAvatar();
    localAvatarRef.current = localAvatar;
    localAvatar.setSkinUrl(skinUrlRef.current);
    localAvatar.setSlimArms(skinSlimArms);
    scene.add(localAvatar.group);

    let paperDoll: PaperDollRenderer | null = null;
    if (paperDollCanvasRef.current) {
      paperDoll = new PaperDollRenderer(paperDollCanvasRef.current);
      paperDollRef.current = paperDoll;
      paperDoll.setSkinUrl(skinUrlRef.current);
      paperDoll.setSlimArms(skinSlimArms);
    }

    const onResize = () => {
      if (!host) return;
      camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
      camera.updateProjectionMatrix();
      activeRenderer?.setSize(host.clientWidth, host.clientHeight);
      hand.resize(host.clientWidth, host.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const onPointerLockChange = () => {
      lockedRef.current = document.pointerLockElement === canvas;
    };
    document.addEventListener("pointerlockchange", onPointerLockChange);

    let lastMouseMoveAt = -Infinity;
    const applyLookDelta = (dx: number, dy: number) => {
      const { sensitivity, inputBlocked } = viewOptions.current;
      if (inputBlocked) return;
      lastMouseMoveAt = performance.now();
      body.yaw -= dx * SENS * sensitivity;
      body.pitch = Math.max(
        -Math.PI / 2 + 0.01,
        Math.min(Math.PI / 2 - 0.01, body.pitch - dy * SENS * sensitivity),
      );
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!lockedRef.current || viewOptions.current.inputBlocked) return;
      applyLookDelta(e.movementX, e.movementY);
    };
    window.addEventListener("mousemove", onMouseMove);

    const reach = 5;
    const getTarget = () => {
      const block = raycast(world, body.pos, body.yaw, body.pitch, reach);
      const remote = remoteActors?.target(body, reach);
      if (remote && remote.distance < (block?.distance ?? Infinity)) {
        return { block: null, mob: null, remoteId: remote.id, remoteDistance: remote.distance };
      }
      const distance = slime?.hitDistance(body) ?? Infinity;
      return distance <= reach && distance < (block?.distance ?? Infinity)
        ? { block: null, mob: slime, remoteId: null }
        : { block, mob: null, remoteId: null };
    };
    let miningTarget: { x: number; y: number; z: number; blockId: BlockId; elapsed: number } | null = null;
    let leftMouseDown = false;
    type MineCommand = Extract<Command, { op: "mine" }>;
    type MineWork = Required<Pick<MineCommand, "position" | "face">> & { blockKey: string; elapsed: number; finished: boolean };
    let onlineMining: MineWork | null = null;
    let miningQueue = Promise.resolve(true);
    const enqueueMine = (phase: MineCommand["phase"], { position, face }: MineWork) => {
      miningQueue = miningQueue.then(() =>
        sendCommand({ op: "mine", phase, position, face, aim: false, enforce_reach: false }),
      );
      return miningQueue;
    };
    const stopMining = () => {
      if (onlineMining && !onlineMining.finished) void enqueueMine("abort", onlineMining);
      onlineMining = null;
    };
    let swingUntil = 0;
    const swing = (now: number) => {
      lastLocalSwingAt.current = now;
      hand.swing();
      swingUntil = now + 240;
    };

    const startAttack = () => {
      if (viewOptions.current.inputBlocked) return;
      const now = performance.now();
      const { mob, remoteId } = getTarget();
      swing(now);
      if (practice) {
        if (mob) {
          mob.punch(now);
          sound.playHit();
        } else {
          leftMouseDown = true;
          sound.playHit();
        }
      } else if (statusFacet.get()?.connected && onlineTerrain.current?.origin) {
        if (remoteId) {
          const targetActor = statusFacet.get()?.actors?.find((a) => a.runtime_id === remoteId);
          const targetMode = targetActor?.game_mode;
          if (targetMode !== "spectator") {
            void sendCommand({ op: "attack", runtime_id: remoteId, enforce_reach: false });
          }
          if (targetMode !== "creative" && targetMode !== "spectator") {
            remoteActors?.hurt(remoteId, now);
            sound.playHit();
          }
        } else if (statusFacet.get()?.can_mine) {
          leftMouseDown = true;
          sound.playHit();
        }
      }
    };

    const endAttack = () => {
      leftMouseDown = false;
      miningTarget = null;
      stopMining();
      worldRenderer.setBreakProgress(null, null);
    };

    const triggerUse = () => {
      if (viewOptions.current.inputBlocked) return;
      const now = performance.now();
      const { block: rawBlock, remoteId } = getTarget();
      const feetBlockY = Math.floor(body.pos.y - (body.eyeHeight ?? STANDING_EYE) - 0.05);
      const bridgeFallback =
        !rawBlock || (rawBlock.distance > 3.2 && rawBlock.y < feetBlockY)
          ? bridgePlaceTarget(world, body)
          : null;
      const block = bridgeFallback ?? rawBlock;
      if (practice && block && (block.nx || block.ny || block.nz)) {
        const blockId = hotbarRef.current[slotRef.current] ?? 1;
        const nx = block.x + block.nx;
        const ny = block.y + block.ny;
        const nz = block.z + block.nz;
        if (!slime?.occupies(nx, ny, nz) && world.placeBlock(nx, ny, nz, blockId, body.pos)) {
          worldRenderer.markDirty();
          worldRenderer.particles.spawnPlaceParticles(nx, ny, nz);
          swing(now);
          sound.playPlace(BLOCKS[blockId]?.soundType ?? "grass");
        }
        return;
      }
      if (practice) return;
      const origin = onlineTerrain.current?.origin;
      const live = statusFacet.get();
      const curSlot = live?.inventory?.selected;
      if (!live?.connected || live.respawning || curSlot == null) return;
      const requested = requestedServerSlot.current;
      if (requested && requested.until > now && requested.slot !== curSlot) return;

      if (remoteId) {
        manualUiUntilRef.current = now + 3000;
        void sendCommand({ op: "interact_actor", runtime_id: remoteId });
        swing(now);
        return;
      }
      const equipped = live.inventory?.slots[curSlot];
      const placeTargetName = equipped?.block_name ?? equipped?.name;
      const isPlaceableBlock = Boolean(
        equipped &&
          (equipped.block_name ||
            blockByName(placeTargetName ?? undefined) !== AIR ||
            isCatalogBlockName(placeTargetName)),
      );
      const placeBlockHit = isPlaceableBlock ? block : rawBlock;
      if (placeBlockHit && origin && live.can_mine && isPlaceableBlock) {
        const face = blockFace(placeBlockHit);
        if (face === null) return;
        const [ox, oy, oz] = world.botOrigin;
        manualUiUntilRef.current = now + 3000;
        void sendCommand({
          op: "place_block",
          position: [
            placeBlockHit.x + origin[0] - ox,
            placeBlockHit.y + origin[1] - oy,
            placeBlockHit.z + origin[2] - oz,
          ],
          face,
          click: blockClick(placeBlockHit, body.pos, body.yaw, body.pitch),
          slot: curSlot,
        });
        swing(now);
        sound.playPlace(resolveBlockVisual(placeTargetName).sound);
      } else if (rawBlock && origin) {
        const face = blockFace(rawBlock);
        if (face === null) return;
        const [ox, oy, oz] = world.botOrigin;
        manualUiUntilRef.current = now + 3000;
        void sendCommand({
          op: "use_item",
          slot: curSlot,
          position: [rawBlock.x + origin[0] - ox, rawBlock.y + origin[1] - oy, rawBlock.z + origin[2] - oz],
          face,
          click: blockClick(rawBlock, body.pos, body.yaw, body.pitch),
        });
        swing(now);
      } else if (equipped) {
        manualUiUntilRef.current = now + 3000;
        void sendCommand({ op: "use_item", slot: curSlot });
        swing(now);
      }
    };

    const triggerPickBlock = () => {
      if (viewOptions.current.inputBlocked) return;
      const { block } = getTarget();
      if (!block) return;
      const visual = world.visualAt(block.x, block.y, block.z);
      if (visual.name === "air") return;
      if (practice) {
        const pickedId = visual.blockId !== AIR ? visual.blockId : blockByName(visual.name);
        if (pickedId !== AIR && BLOCKS[pickedId]) {
          const next = [...hotbarRef.current];
          next[slotRef.current] = pickedId;
          hotbarRef.current = next;
          setHotbarBlocks(next);
          showHeldToast(BLOCKS[pickedId].nameJa);
          sound.playSlotSwitch();
        }
        return;
      }
      const live = statusFacet.get();
      const liveInv = live?.inventory;
      if (!liveInv) return;
      const targetFull = `minecraft:${visual.name}`;
      const matchSlot = liveInv.slots.findIndex(
        (item, idx) =>
          idx < 9 &&
          item &&
          (item.block_name === targetFull ||
            item.name === targetFull ||
            item.block_name === visual.name ||
            item.name === visual.name),
      );
      if (matchSlot >= 0) {
        selectHotbar(matchSlot);
      } else if (live?.game_mode === "creative" || live?.instant_mine) {
        const origin = onlineTerrain.current?.origin;
        if (origin) {
          const [ox, oy, oz] = world.botOrigin;
          const wx = block.x - ox + origin[0];
          const wy = block.y - oy + origin[1];
          const wz = block.z - oz + origin[2];
          void sendCommand({ op: "pick_block", position: [wx, wy, wz], with_data: false });
          setActionBar(`スポイト: ${visual.name}`);
        }
      } else {
        setActionBar(`スポイト: ${visual.name} はホットバーにありません`);
      }
    };

    const triggerDropItem = () => {
      if (viewOptions.current.inputBlocked) return;
      if (practice) {
        const cur = hotbarRef.current[slotRef.current];
        const def = BLOCKS[cur ?? 1];
        setActionBar(`練習モード: ${def?.nameJa ?? "アイテム"}`);
        return;
      }
      const live = statusFacet.get();
      const item = live?.inventory?.slots[live.inventory.selected];
      if (!item) return;
      setActionBar(`Drop (${formatBindCode(keybindingsRef.current.dropItem)}): インベントリ保護中のため E 画面から整理してください`);
    };

    gameActionsRef.current = {
      startAttack,
      endAttack,
      triggerUse,
      triggerPickBlock,
      triggerDropItem,
      applyLookDelta,
    };

    const onMouseDown = (e: MouseEvent) => {
      if (viewOptions.current.inputBlocked) return;
      const code = eventToBindCode({ button: e.button });
      if (!code) return;
      const kb = keybindingsRef.current;
      if (!lockedRef.current && !touchActiveRef.current) {
        if (code === kb.attack || code === kb.use || code === kb.pickBlock) {
          host.focus({ preventScroll: true });
          canvas.requestPointerLock?.();
        }
        return;
      }
      if (code === kb.attack) {
        startAttack();
      } else if (code === kb.use) {
        triggerUse();
      } else if (code === kb.pickBlock) {
        e.preventDefault();
        triggerPickBlock();
      }
    };
    const onMouseUp = (e: MouseEvent) => {
      const code = eventToBindCode({ button: e.button });
      if (code === keybindingsRef.current.attack) {
        endAttack();
      }
    };
    const onWindowBlur = () => {
      keysRef.current = { ...RELEASED_KEYS };
      sprintToggleRef.current = false;
      sneakToggleRef.current = false;
      crawlToggleRef.current = false;
      touchMoveRef.current = { forward: 0, strafe: 0 };
      touchJumpHeldRef.current = false;
      jumpUntil.current = 0;
      endAttack();
    };
    const onContextMenu = (e: MouseEvent) => e.preventDefault();
    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("blur", onWindowBlur);

    let raf = 0;
    let last = performance.now();
    let lastCoordUpdate = 0;
    let lastDebugUpdate = 0;
    let paperDollDt = 0;
    let airTickAccum = 0;
    let practiceAirTicks = 300;
    let fpsSmooth = 60;
    let sentJump = 0;
    let lastDriveAt = -Infinity;
    let lastKeys = "";
    let driving = false;
    let wasUserActive = false;
    let running = true;
    let driveSample: DrivePayload | null = null;
    let physicsTime = 0;
    let stepDistance = 0;
    let mineTickAccum = 0;
    let currentFov = viewOptions.current.fov;
    let lastSentSwim = false;
    let lastSentCrawl = false;
    let lastLiquid: "water" | "lava" | null = null;
    let lastAiBadge = false;
    let lastUserControlAt = 0;
    let lastAppliedExtMotionAt = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (dt > 0.001) {
        fpsSmooth += (Math.min(240, 1 / dt) - fpsSmooth) * 0.12;
      }

      const keys = keysRef.current;
      const {
        inputBlocked: blocked,
        fov: baseFov,
        cameraMode: activeCamera,
        debugHudOpen: debugOpen,
        toggleSneakMode: sneakToggleEnabled,
        toggleSprintMode: sprintToggleEnabled,
      } = viewOptions.current;
      const liveStatus = statusFacet.get();
      const serverReady = !practice && !!onlineTerrain.current && !!liveStatus?.connected && !liveStatus.respawning;
      if (!practice && liveStatus) {
        if (liveStatus.respawning || (liveStatus.may_fly === false && liveStatus.game_mode !== "creative" && liveStatus.game_mode !== "spectator")) {
          if (localFlyingRef.current) {
            localFlyingRef.current = false;
            setIsFlyingHud(false);
          }
        } else if (liveStatus.flying === true && !localFlyingRef.current) {
          localFlyingRef.current = true;
          setIsFlyingHud(true);
        }
      }
      const flightActive = practice
        ? localFlyingRef.current
        : (localFlyingRef.current || Boolean(liveStatus?.flying || liveStatus?.flight_control));
      const driveReady = serverReady && (!liveStatus?.drive_unavailable || flightActive);
      const canMove = !blocked && (practice || driveReady);
      const tMove = touchMoveRef.current;
      const kbForward = Number(keys.forward) - Number(keys.backward);
      const kbStrafe = Number(keys.right) - Number(keys.left);
      const forward = canMove ? Math.max(-1, Math.min(1, kbForward + tMove.forward)) : 0;
      const strafe = canMove ? Math.max(-1, Math.min(1, kbStrafe + tMove.strafe)) : 0;
      const sneaking =
        canMove &&
        ((sneakToggleEnabled ? sneakToggleRef.current : keys.sneak) || touchSneakRef.current);
      const sprinting =
        canMove &&
        !sneaking &&
        forward > 0 &&
        ((sprintToggleEnabled ? sprintToggleRef.current : keys.sprint || sprintToggleRef.current) ||
          touchSprintRef.current);
      if (forward <= 0 && !sprintToggleEnabled) sprintToggleRef.current = false;
      const flyUpHeld = Boolean(canMove && (keys.jump || touchJumpHeldRef.current));
      const flyY = flightActive ? (flyUpHeld ? 1 : 0) - (sneaking ? 1 : 0) : 0;
      if (canMove && !flightActive && touchJumpHeldRef.current && body.onGround) {
        jumpUntil.current = now + JUMP_BUFFER_MS;
      }
      const jumpHeldInWaterOrClimb = Boolean(
        canMove &&
          !flightActive &&
          (body.inLiquid || body.climbing) &&
          (keys.jump || touchJumpHeldRef.current || jumpUntil.current >= now),
      );
      const jumpRequest =
        canMove && !flightActive && (touchJumpHeldRef.current || jumpUntil.current >= now)
          ? Math.max(jumpUntil.current, touchJumpHeldRef.current ? now : 0)
          : 0;

      const userMoving = forward !== 0 || strafe !== 0 || flyY !== 0;
      const userLooking = (lockedRef.current || touchActiveRef.current) && now - lastMouseMoveAt < 250;
      const userControlling = userMoving || userLooking || sneaking || Boolean(jumpRequest);

      if (flightActive && (practice || driveReady)) {
        physicsTime = 0;
        body.vel.x = 0;
        body.vel.y = 0;
        body.vel.z = 0;
        body.onGround = false;
        body.sneaking = false;
        body.swimming = false;
        body.crawling = false;
        crawlToggleRef.current = false;
        body.eyeHeight = STANDING_EYE;
        const { x: fx, z: fz } = movementDirection(forward, strafe, body.yaw);
        const hSpeed = sprinting ? 14.0 : 8.5;
        const vSpeed = 6.8;
        const isSpectator = !practice && liveStatus?.game_mode === "spectator";
        const canOccupy = (nx: number, ny: number, nz: number) => {
          if (isSpectator) return true;
          const feetY = ny - STANDING_EYE;
          const r = 0.28;
          for (const ox of [-r, r]) {
            for (const oz of [-r, r]) {
              for (const oy of [0.05, 0.9, 1.72]) {
                if (world.isSolid(Math.floor(nx + ox), Math.floor(feetY + oy), Math.floor(nz + oz))) {
                  return false;
                }
              }
            }
          }
          return true;
        };
        const dx = fx * hSpeed * dt;
        const dy = flyY * vSpeed * dt;
        const dz = fz * hSpeed * dt;
        if (dx !== 0 && canOccupy(body.pos.x + dx, body.pos.y, body.pos.z)) body.pos.x += dx;
        if (dz !== 0 && canOccupy(body.pos.x, body.pos.y, body.pos.z + dz)) body.pos.z += dz;
        if (dy !== 0) {
          if (canOccupy(body.pos.x, body.pos.y + dy, body.pos.z)) {
            body.pos.y += dy;
          } else if (dy < 0 && !isSpectator) {
            body.onGround = true;
            localFlyingRef.current = false;
            setIsFlyingHud(false);
            if (!practice) {
              void sendCommand({ op: "set_locomotion", mode: "flight", enabled: false });
            }
          }
        }
      } else if (practice || (driveReady && (userControlling || wasUserActive || now - lastUserControlAt < 450))) {
        if (userControlling) lastUserControlAt = now;
        const fixedStep = 1 / 120;
        physicsTime += dt;
        while (physicsTime >= fixedStep) {
          const jumped = stepPlayer(world, body, {
            forward,
            strafe,
            jump: jumpHeldInWaterOrClimb || (jumpUntil.current !== 0 && jumpRequest !== 0),
            sneak: sneaking,
            sprint: sprinting,
            crawl: crawlToggleRef.current,
          }, fixedStep);
          if (jumped) {
            jumpUntil.current = 0;
            crawlToggleRef.current = false;
          }
          physicsTime -= fixedStep;
        }
      } else if (!practice && serverReady) {
        physicsTime = 0;
        // Mirror external AI / MCP / API motion smoothly when WebUI user is idle
        const ext = externalMotionRef.current;
        const origin = onlineTerrain.current?.origin;
        const [ox, oy, oz] = world.botOrigin;
        if (ext && origin) {
          const tx = ext.feet[0] - origin[0] + ox;
          const ty = ext.feet[1] - origin[1] + oy + STANDING_EYE;
          const tz = ext.feet[2] - origin[2] + oz;
          const targetPitch = (-ext.rotation[0] * Math.PI) / 180;
          const targetYaw = ((180 - ext.rotation[1]) * Math.PI) / 180;
          const lerpAlpha = 1 - Math.exp(-16 * dt);
          if (Math.hypot(tx - body.pos.x, ty - body.pos.y, tz - body.pos.z) > 4) {
            body.pos = { x: tx, y: ty, z: tz };
            body.yaw = targetYaw;
            body.pitch = targetPitch;
          } else {
            body.pos.x += (tx - body.pos.x) * lerpAlpha;
            body.pos.y += (ty - body.pos.y) * lerpAlpha;
            body.pos.z += (tz - body.pos.z) * lerpAlpha;
            const yawDiff = Math.atan2(Math.sin(targetYaw - body.yaw), Math.cos(targetYaw - body.yaw));
            body.yaw += yawDiff * lerpAlpha;
            body.pitch += (targetPitch - body.pitch) * lerpAlpha;
          }
          body.onGround = ext.on_ground;
          body.sneaking = ext.sneaking;
          const aiActive = now - ext.at < 1200;
          if (aiActive !== lastAiBadge) {
            lastAiBadge = aiActive;
            setAiSyncing(aiActive);
          }
        }
      } else {
        physicsTime = 0;
      }

      const swimActive = Boolean(!flightActive && body.inLiquid === "water");
      const wantSwim = Boolean(!flightActive && body.swimming);
      const wantCrawl = Boolean(!flightActive && body.crawling);
      if (driveReady && wantSwim !== lastSentSwim) {
        lastSentSwim = wantSwim;
        void client.sendCommand({ op: "set_locomotion", mode: "swim", enabled: wantSwim }).catch(() => {});
      }
      if (driveReady && wantCrawl !== lastSentCrawl) {
        lastSentCrawl = wantCrawl;
        void client.sendCommand({ op: "set_locomotion", mode: "crawl", enabled: wantCrawl }).catch(() => {});
      }

      const swimY = swimActive
        ? (keys.jump || touchJumpHeldRef.current
            ? 1
            : sneaking
              ? -1
              : wantSwim && forward > 0
                ? Math.max(-1, Math.min(1, lookDirection(body.yaw, body.pitch).y))
                : 0)
        : 0;
      const moveKeys = `${forward}:${strafe}:${flightActive ? flyY : swimY.toFixed(2)}:${sprinting ? 1 : 0}:${sneaking ? 1 : 0}:${flightActive ? 1 : 0}:${swimActive ? 1 : 0}:${wantCrawl ? 1 : 0}`;
      const shouldSendStop = !userControlling && wasUserActive;
      const driveIntervalMs = flightActive || swimActive ? 50 : client.sendDriveBinary ? 50 : 100;
      if (driveReady && !driving && (userControlling ? (moveKeys !== lastKeys || now - lastDriveAt >= driveIntervalMs) : shouldSendStop)) {
        const { x, z } = movementDirection(forward, strafe, body.yaw);
        const { pitch: mcPitch, yaw: mcYaw } = mcYawPitch(body.yaw, body.pitch);
        lastKeys = moveKeys;
        lastDriveAt = now;
        wasUserActive = userControlling;
        if (lastAiBadge) {
          lastAiBadge = false;
          setAiSyncing(false);
        }
        if (flightActive) {
          const sentBin = client.sendDriveVerticalBinary?.(
            "flight",
            forward !== 0 || strafe !== 0 ? x : 0,
            flyY,
            forward !== 0 || strafe !== 0 ? z : 0,
            mcPitch,
            mcYaw,
          );
          if (!sentBin) {
            driving = true;
            void client.sendCommand({
              op: "drive_flight",
              x: forward !== 0 || strafe !== 0 ? x : 0,
              y: flyY,
              z: forward !== 0 || strafe !== 0 ? z : 0,
              pitch: mcPitch,
              yaw: mcYaw,
            })
              .catch(() => {})
              .finally(() => { driving = false; });
          }
        } else if (swimActive) {
          const sentBin = client.sendDriveVerticalBinary?.(
            "swim",
            forward !== 0 || strafe !== 0 ? x : 0,
            swimY,
            forward !== 0 || strafe !== 0 ? z : 0,
            mcPitch,
            mcYaw,
          );
          if (!sentBin) {
            driving = true;
            void client.sendCommand({
              op: "drive_swim",
              x: forward !== 0 || strafe !== 0 ? x : 0,
              y: swimY,
              z: forward !== 0 || strafe !== 0 ? z : 0,
              pitch: mcPitch,
              yaw: mcYaw,
            })
              .catch(() => {})
              .finally(() => { driving = false; });
          }
        } else {
          const sentBin = client.sendDriveBinary?.(
            userMoving ? x : 0,
            userMoving ? z : 0,
            mcPitch,
            mcYaw,
            sprinting,
            sneaking,
          );
          if (!sentBin) {
            driving = true;
            void client.sendCommand({
              op: "drive",
              x: userMoving ? x : 0,
              z: userMoving ? z : 0,
              pitch: mcPitch,
              yaw: mcYaw,
              sprint: sprinting,
              sneak: sneaking,
            })
              .then((sample) => {
                if (running && userControlling) driveSample = sample as DrivePayload;
              })
              .catch((err: unknown) => {
                if (running) networkErrFacet.set(err instanceof Error ? err.message : "Movement sync failed");
              })
              .finally(() => { driving = false; });
          }
        }
      }
      if (driveReady && jumpRequest && sentJump !== jumpRequest) {
        sentJump = jumpRequest;
        void sendCommand({ op: "jump" });
      }

      const origin = onlineTerrain.current?.origin;
      const extMotion = externalMotionRef.current;
      const recentlyControlled = userControlling || now - lastUserControlAt < 450;
      const hasFreshExtMotion =
        Boolean(extMotion) &&
        now - (extMotion?.at ?? 0) < 350 &&
        (extMotion?.at ?? 0) > lastAppliedExtMotionAt;
      const reconcileTarget = driveSample?.eye
        ? {
            eye: driveSample.eye,
            grounded: driveSample.grounded === true,
            blocked: Boolean(driveSample.blocked),
            fromExtAt: 0,
          }
        : hasFreshExtMotion && extMotion
          ? {
              eye: [
                extMotion.feet[0],
                extMotion.feet[1] + (body.eyeHeight ?? STANDING_EYE),
                extMotion.feet[2],
              ] as [number, number, number],
              grounded: extMotion.on_ground,
              blocked: Boolean(liveStatus?.walking_blocked),
              fromExtAt: extMotion.at,
            }
          : null;
      if (driveReady && origin && reconcileTarget) {
        const { eye, grounded, blocked: serverBlocked, fromExtAt } = reconcileTarget;
        driveSample = null;
        if (fromExtAt > 0) lastAppliedExtMotionAt = fromExtAt;
        const [ox, oy, oz] = world.botOrigin;
        const dx = eye[0] - origin[0] + ox - body.pos.x;
        const dy = eye[1] - origin[1] + oy - body.pos.y;
        const dz = eye[2] - origin[2] + oz - body.pos.z;
        const idle = !forward && !strafe && !recentlyControlled;
        const horizontal = Math.hypot(dx, dz);
        if (Math.hypot(horizontal, dy) > 4.5) {
          body.pos = { x: body.pos.x + dx, y: body.pos.y + dy, z: body.pos.z + dz };
          body.vel = { x: 0, y: 0, z: 0 };
          body.onGround = grounded;
        } else {
          // Frame-rate-independent smooth Lerp reconciliation without fighting local movement prediction.
          const alpha = 1 - Math.exp(-(idle ? 10 : 4) * dt);
          const horizThreshold = idle ? 0.08 : serverBlocked ? 0.35 : 1.4;
          if (horizontal > horizThreshold) {
            body.pos.x += dx * alpha;
            body.pos.z += dz * alpha;
          }
          if (Math.abs(dy) > 0.15 && ((grounded && body.onGround && !recentlyControlled) || Math.abs(dy) > 1.8)) {
            body.pos.y += dy * alpha;
          }
        }
      } else if (!driveReady) {
        driveSample = null;
      }

      // Smooth sprint/zoom FOV & F5 3rd-person camera boom with block collision clipping
      const effectiveSprinting = practice
        ? sprinting
        : userControlling
          ? sprinting
          : Boolean(externalMotionRef.current?.sprinting);
      const effectiveSneaking = practice
        ? (body.sneaking || sneaking)
        : userControlling
          ? (body.sneaking || sneaking)
          : Boolean(externalMotionRef.current?.sneaking);
      const effectiveSwimming = practice
        ? Boolean(body.swimming)
        : userControlling
          ? Boolean(body.swimming)
          : Boolean(liveStatus?.swimming);
      const effectiveCrawling = practice
        ? Boolean(body.crawling)
        : userControlling
          ? Boolean(body.crawling)
          : Boolean(liveStatus?.crawling);
      const targetFov = keys.zoom ? Math.min(35, baseFov * 0.45) : baseFov + (effectiveSprinting || effectiveSwimming ? 8 : 0);
      currentFov += (targetFov - currentFov) * Math.min(1, dt * 14);
      const eyeHeight = body.eyeHeight ?? STANDING_EYE;
      const feetY = body.pos.y - eyeHeight;
      const eyeY = body.pos.y;
      if (activeCamera === "first") {
        camera.position.set(body.pos.x, eyeY, body.pos.z);
        camera.rotation.set(body.pitch, body.yaw, 0, "YXZ");
      } else {
        const dirSign = activeCamera === "third_front" ? 1 : -1;
        const look = lookDirection(body.yaw, body.pitch);
        const camDirYaw = body.yaw + (activeCamera === "third_front" ? Math.PI : 0);
        const camDirPitch = activeCamera === "third_front" ? -body.pitch : body.pitch;
        const hitBack = raycast(
          world,
          { x: body.pos.x, y: eyeY, z: body.pos.z },
          camDirYaw,
          -camDirPitch,
          3.8,
        );
        const boomDist = hitBack ? Math.max(0.45, hitBack.distance - 0.25) : 3.6;
        camera.position.set(
          body.pos.x + look.x * dirSign * boomDist,
          eyeY + look.y * dirSign * boomDist + 0.12,
          body.pos.z + look.z * dirSign * boomDist,
        );
        camera.lookAt(body.pos.x, eyeY, body.pos.z);
      }
      if (Math.abs(camera.fov - currentFov) > 0.05) {
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
      }

      // Dynamic Sky & Underwater fog
      const timeInfo = worldTimeRef.current;
      if (!practice && timeInfo) {
        const ticks = timeInfo.baseTicks + ((now - timeInfo.receivedAt) / 1000) * 20;
        worldRenderer.setWorldTime(ticks);
      } else {
        worldRenderer.setWorldTime(6000);
      }
      const liquid = world.isLiquidAt(body.pos.x, eyeY, body.pos.z);
      if (liquid !== lastLiquid) {
        lastLiquid = liquid;
        worldRenderer.setUnderwater(liquid);
        setSubmerged(liquid);
      }
      airTickAccum += dt;
      if (airTickAccum >= 0.05) {
        const steps = Math.floor(airTickAccum / 0.05);
        airTickAccum -= steps * 0.05;
        const nextAir =
          liquid === "water"
            ? Math.max(0, practiceAirTicks - steps)
            : Math.min(300, practiceAirTicks + steps * 4);
        if (nextAir !== practiceAirTicks) {
          practiceAirTicks = nextAir;
          setPracticeAir(nextAir);
        }
      }
      const viewBlocks = Math.max(16, viewOptions.current.renderDistance * 8);
      const targetFar = Math.max(150, viewBlocks * 2.5);
      if (Math.abs(camera.far - targetFar) > 0.5) {
        camera.far = targetFar;
        camera.updateProjectionMatrix();
      }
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

      // Footsteps (using full 1480-block visual sound)
      const horizSpeed = userControlling || practice
        ? Math.hypot(body.vel.x, body.vel.z)
        : 0;
      if (body.onGround && !effectiveSneaking && horizSpeed > 0.6) {
        stepDistance += horizSpeed * dt;
        if (stepDistance >= 2.15) {
          stepDistance = 0;
          const underVisual = world.visualAt(
            Math.floor(body.pos.x),
            Math.floor(feetY - 0.1),
            Math.floor(body.pos.z),
          );
          sound.playStep(underVisual.sound);
        }
      } else {
        stepDistance = 0;
      }

      slime?.update(world, now);
      remoteActors?.update(serverReady ? liveStatus?.actors : undefined, origin, world.botOrigin, dt);
      const { block: currentHit } = getTarget();
      const feetBlockY = Math.floor(body.pos.y - (body.eyeHeight ?? STANDING_EYE) - 0.05);
      const highlightHit =
        currentHit && !(currentHit.distance > 3.2 && currentHit.y < feetBlockY)
          ? currentHit
          : bridgePlaceTarget(world, body) ?? currentHit;
      worldRenderer.setHighlight(highlightHit);
      if (blocked || (!lockedRef.current && !touchActiveRef.current)) {
        leftMouseDown = false;
        miningTarget = null;
      }
      const inventory = liveStatus?.inventory;
      const equipped = inventory?.slots[inventory.selected];
      if (!practice) {
        const visual = currentHit ? world.visualAt(currentHit.x, currentHit.y, currentHit.z) : AIR_VISUAL;
        const blockId = visual.blockId;
        const seconds = computeToolBreakSeconds(
          visual.breakSeconds,
          visual.name,
          equipped?.name ?? equipped?.block_name,
        );
        const face = currentHit && blockFace(currentHit);
        if (leftMouseDown && serverReady && liveStatus?.can_mine && origin && currentHit && face !== null && seconds >= 0 && visual.name !== "air") {
          const [ox, oy, oz] = world.botOrigin;
          const position: [number, number, number] = [
            currentHit.x + origin[0] - ox, currentHit.y + origin[1] - oy, currentHit.z + origin[2] - oz,
          ];
          if (!onlineMining || onlineMining.blockKey !== visual.name ||
            onlineMining.position.some((value, i) => value !== position[i])) {
            stopMining();
            const work: MineWork = { position, face, blockKey: visual.name, elapsed: 0, finished: false };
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
            mineTickAccum += dt;
            if (mineTickAccum >= 0.18) {
              mineTickAccum = 0;
              sound.playMiningTick(visual.sound);
            }
            const progress = seconds === 0 ? 1 : Math.min(1, onlineMining.elapsed / seconds);
            worldRenderer.setBreakProgress(currentHit, progress);
            if (progress >= 1) {
              onlineMining.finished = true;
              const work = onlineMining;
              worldRenderer.particles.spawnBreakParticles(
                currentHit.x,
                currentHit.y,
                currentHit.z,
                blockId,
                visual.tint ?? [155, 155, 155],
              );
              sound.playBreak(visual.sound);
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
          mineTickAccum += dt;
          if (mineTickAccum >= 0.18) {
            mineTickAccum = 0;
            sound.playMiningTick(BLOCKS[blockId]?.soundType ?? "stone");
          }
          const progress = breakTime === 0 ? 1 : Math.min(1, miningTarget.elapsed / breakTime);
          worldRenderer.setBreakProgress(currentHit, progress);
          if (progress >= 1 && world.breakBlock(currentHit.x, currentHit.y, currentHit.z) !== null) {
            worldRenderer.markDirty();
            worldRenderer.setBreakProgress(null, null);
            worldRenderer.particles.spawnBreakParticles(currentHit.x, currentHit.y, currentHit.z, blockId);
            miningTarget = null;
            swing(now);
            sound.playBreak(BLOCKS[blockId]?.soundType ?? "grass");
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

      const isMoving = userControlling || practice
        ? Math.hypot(body.vel.x, body.vel.z) > 0.2
        : Boolean(externalMotionRef.current && now - externalMotionRef.current.at < 350);
      if (practice) {
        hand.setBlock(hotbarRef.current[slotRef.current] ?? 1);
      } else {
        hand.setHeldItem(equipped?.name, equipped?.block_name);
      }
      hand.update(dt, isMoving, effectiveSprinting);

      const swingingNow = now < swingUntil || now < externalSwingUntil.current;
      localAvatar.setArmor(liveStatus?.inventory?.armor?.map((item) => item?.name ?? null));
      localAvatar.setHeldItems(equipped ?? null, liveStatus?.inventory?.offhand ?? null);
      localAvatar.update(dt, {
        visible: activeCamera !== "first",
        feetX: body.pos.x,
        feetY,
        feetZ: body.pos.z,
        yaw: body.yaw,
        pitch: body.pitch,
        isMoving,
        isSprinting: effectiveSprinting,
        isSneaking: effectiveSneaking,
        isSwimming: effectiveSwimming,
        isCrawling: effectiveCrawling,
        isSwinging: swingingNow,
      });
      if (paperDoll) {
        paperDoll.setArmor(liveStatus?.inventory?.armor?.map((item) => item?.name ?? null));
        paperDoll.setHeldItems(equipped ?? null, liveStatus?.inventory?.offhand ?? null);
        paperDollDt += dt;
        if (paperDollDt >= 1 / 30) {
          paperDoll.update(paperDollDt, {
            isMoving,
            isSprinting: effectiveSprinting,
            isSneaking: effectiveSneaking,
            isOnGround: body.onGround,
            isSwinging: swingingNow,
            pitch: body.pitch,
            isSwimming: effectiveSwimming,
            isCrawling: effectiveCrawling,
            isGliding: Boolean(liveStatus?.gliding),
          });
          paperDollDt = 0;
        }
      }

      const [ox, oy, oz] = world.botOrigin;
      if (origin && remoteCracksRef.current.size > 0) {
        const activeCracks: Array<{ x: number; y: number; z: number; progress: number }> = [];
        for (const [k, crack] of remoteCracksRef.current) {
          if (now - crack.updatedAt > 12_000) {
            remoteCracksRef.current.delete(k);
            continue;
          }
          crack.progress = Math.min(0.99, crack.progress + (crack.rate / 65535) * dt * 20);
          const lx = crack.x - origin[0] + ox;
          const ly = crack.y - origin[1] + oy;
          const lz = crack.z - origin[2] + oz;
          if (world.inBounds(lx, ly, lz)) {
            activeCracks.push({ x: lx, y: ly, z: lz, progress: crack.progress });
          }
        }
        worldRenderer.setRemoteCracks(activeCracks);
      } else {
        worldRenderer.setRemoteCracks([]);
      }
      const worldX = body.pos.x + (origin ? origin[0] - ox : 0);
      const worldY = eyeY + (origin ? origin[1] - oy : 0);
      const worldZ = body.pos.z + (origin ? origin[2] - oz : 0);
      const worldFeetY = feetY + (origin ? origin[1] - oy : 0);

      if (now - lastCoordUpdate > 60) {
        lastCoordUpdate = now;
        const next = {
          x: Math.floor(worldX),
          y: Math.floor(worldFeetY),
          z: Math.floor(worldZ),
          yaw: body.yaw,
        };
        const current = coordsFacet.get();
        if (
          next.x !== current.x ||
          next.y !== current.y ||
          next.z !== current.z ||
          Math.abs(next.yaw - current.yaw) > 0.015
        ) {
          coordsFacet.set(next);
        }
      }

      if (debugOpen && now - lastDebugUpdate > 85) {
        lastDebugUpdate = now;
        const { mob, remoteId, remoteDistance } = getTarget();
        const rotDeg = mcYawPitch(body.yaw, body.pitch);
        const liveTicks =
          worldTimeRef.current && !practice
            ? worldTimeRef.current.baseTicks +
              Math.floor((now - worldTimeRef.current.receivedAt) / 50)
            : 6000;
        let blockInfo: DebugTargetInfo["block"] = null;
        let entityInfo: DebugTargetInfo["entity"] = null;
        if (currentHit) {
          const v = world.visualAt(currentHit.x, currentHit.y, currentHit.z);
          if (v.name !== "air") {
            const pEntry = world.paletteEntryAt(currentHit.x, currentHit.y, currentHit.z);
            blockInfo = {
              x: currentHit.x + (origin ? origin[0] - ox : 0),
              y: currentHit.y + (origin ? origin[1] - oy : 0),
              z: currentHit.z + (origin ? origin[2] - oz : 0),
              face: blockFace(currentHit),
              distance: currentHit.distance,
              visual: v,
              properties: pEntry?.properties ?? null,
              waterlogged: world.isWaterloggedAt(currentHit.x, currentHit.y, currentHit.z),
              effectiveBreakSeconds: computeToolBreakSeconds(
                v.breakSeconds,
                v.name,
                equipped?.name ?? equipped?.block_name,
              ),
            };
          }
        } else if (remoteId) {
          const actor = liveStatus?.actors?.find((a) => a.runtime_id === remoteId);
          entityInfo = {
            runtimeId: remoteId,
            kind: actor?.kind ?? "actor",
            distance: remoteDistance ?? 0,
          };
        } else if (mob) {
          entityInfo = { runtimeId: "practice_slime", kind: "minecraft:slime", distance: mob.hitDistance(body) ?? 0 };
        }
        debugFacet.set({
          player: {
            x: worldX,
            y: worldY,
            z: worldZ,
            feetY: worldFeetY,
            yawDeg: rotDeg.yaw,
            pitchDeg: rotDeg.pitch,
            facingLabel: compassLabel(body.yaw),
            vx: body.vel.x,
            vy: body.vel.y,
            vz: body.vel.z,
            onGround: body.onGround,
            sneaking: effectiveSneaking,
            sprinting: effectiveSprinting,
            inLiquid: body.inLiquid ?? liquid,
            climbing: Boolean(body.climbing),
            eyeHeight,
            hitboxHeight: effectiveSneaking ? SNEAKING_HEIGHT : STANDING_HEIGHT,
            fps: Math.round(fpsSmooth),
            cameraMode: activeCamera,
            worldTicks: liveTicks,
            practice,
          },
          target: { block: blockInfo, entity: entityInfo },
        });
      }

      if (activeRenderer) {
        activeRenderer.render(scene, camera);
        if (activeCamera === "first") {
          hand.render(activeRenderer);
        }
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      running = false;
      if (!practice && wasUserActive && statusFacet.get()?.connected) {
        void client.sendCommand({ op: "drive", x: 0, z: 0, ...mcYawPitch(body.yaw, body.pitch) }).catch(() => {});
      }
      cancelAnimationFrame(raf);
      stopMining();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      canvas.removeEventListener("mousedown", onMouseDown);
      canvas.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("blur", onWindowBlur);
      if (document.pointerLockElement === canvas) document.exitPointerLock?.();
      lockedRef.current = false;
      keysRef.current = { ...RELEASED_KEYS };
      sprintToggleRef.current = false;
      bodyRef.current = null;
      handRef.current = null;
      jumpUntil.current = 0;
      worldRenderer.dispose();
      if (worldRendererRef.current === worldRenderer) {
        worldRendererRef.current = null;
      }
      paperDoll?.dispose();
      if (paperDollRef.current === paperDoll) paperDollRef.current = null;
      localAvatar.dispose();
      if (localAvatarRef.current === localAvatar) localAvatarRef.current = null;
      hand.dispose();
      slime?.dispose();
      remoteActors?.dispose();
      if (remoteActorsRef.current === remoteActors) remoteActorsRef.current = null;
      gameActionsRef.current = null;
      const renderedCanvas = activeRenderer?.domElement;
      activeRenderer?.dispose();
      activeRenderer = null;
      if (renderedCanvas && renderedCanvas.parentNode === host) {
        host.removeChild(renderedCanvas);
      }
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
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
        appliedTerrainRef.current = null;
        world.resetOnlineTerrain();
        worldRendererRef.current?.markDirty();
        body.pos = world.spawnPoint();
        body.vel = { x: 0, y: 0, z: 0 };
        body.onGround = false;
      }
      return;
    }

    if (appliedTerrainRef.current !== terrain) {
      appliedTerrainRef.current = terrain;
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
    }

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

  // Keyboard & Hotbar bindings (all Bedrock actions configurable via Keybindings)
  useEffect(() => {
    if (!playing) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.keyCode === 229) return;
      const kb = keybindingsRef.current;
      const code = eventToBindCode({ code: e.code });
      if (!code) return;

      if (code === kb.pause || e.code === "Escape") {
        // Let the top modal run its own close handler and restore its opener.
        const dialog = e.target instanceof Element ? e.target.closest("dialog[open]") : null;
        e.preventDefault();
        if (e.repeat) return;
        if (dialog) {
          dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
          return;
        }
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
      ) {
        return;
      }

      if (code === kb.toggleHud) {
        e.preventDefault();
        if (!e.repeat) setHudHidden((v) => !v);
        return;
      }

      if (code === kb.toggleDebugHud) {
        e.preventDefault();
        if (!e.repeat) setDebugHudOpen((v) => !v);
        return;
      }

      if (code === kb.togglePerspective) {
        e.preventDefault();
        if (!e.repeat) {
          setCameraMode((m) =>
            m === "first" ? "third_back" : m === "third_back" ? "third_front" : "first",
          );
        }
        return;
      }

      if (!practice && (code === kb.chat || (e.code === "Enter" && !e.ctrlKey))) {
        if (e.ctrlKey) return;
        e.preventDefault();
        if (!e.repeat) setChatOpen(true);
        return;
      }

      if (!practice && code === kb.command) {
        e.preventDefault();
        if (!e.repeat) {
          setChatInput("/");
          setChatOpen(true);
        }
        return;
      }

      if (code === kb.inventory) {
        if (e.ctrlKey) return;
        e.preventDefault();
        if (!e.repeat) setInvOpen((v) => !v);
        return;
      }

      if (!e.ctrlKey && !e.repeat) {
        const hotbarIdx = HOTBAR_ACTIONS.findIndex((a) => kb[a] === code);
        if (hotbarIdx >= 0) {
          selectHotbar(hotbarIdx);
          return;
        }
      }

      if (code === kb.pickBlock) {
        e.preventDefault();
        if (!e.repeat) gameActionsRef.current?.triggerPickBlock();
        return;
      }
      if (code === kb.dropItem) {
        e.preventDefault();
        if (!e.repeat) gameActionsRef.current?.triggerDropItem();
        return;
      }
      if (code === kb.attack) {
        e.preventDefault();
        if (!e.repeat) gameActionsRef.current?.startAttack();
        return;
      }
      if (code === kb.use) {
        e.preventDefault();
        if (!e.repeat) gameActionsRef.current?.triggerUse();
        return;
      }

      const k = keysRef.current;
      if (code === kb.moveForward) {
        if (!e.repeat) {
          const now = performance.now();
          if (now - lastForwardPressRef.current <= DOUBLE_TAP_W_MS) {
            sprintToggleRef.current = true;
          }
          lastForwardPressRef.current = now;
        }
        k.forward = true;
      }
      if (code === kb.moveLeft) k.left = true;
      if (code === kb.moveBackward) k.backward = true;
      if (code === kb.moveRight) k.right = true;
      if (code === kb.zoom) k.zoom = true;
      if (code === "KeyX" && !e.repeat) {
        crawlToggleRef.current = !crawlToggleRef.current;
      }
      if (code === kb.jump) {
        e.preventDefault();
        k.jump = true;
        if (!e.repeat) {
          const now = performance.now();
          const live = statusFacet.get();
          const canFly =
            practice ||
            Boolean(live?.may_fly) ||
            live?.game_mode === "creative" ||
            live?.game_mode === "spectator";
          if (canFly && now - lastJumpPressRef.current <= 320) {
            lastJumpPressRef.current = 0;
            const nextFly = !localFlyingRef.current;
            localFlyingRef.current = nextFly;
            setIsFlyingHud(nextFly);
            if (!practice) {
              void sendCommand({ op: "set_locomotion", mode: "flight", enabled: nextFly });
            }
          } else {
            lastJumpPressRef.current = now;
            if (!localFlyingRef.current) {
              jumpUntil.current = now + JUMP_BUFFER_MS;
            }
          }
        }
      }
      if (code === kb.sneak || (kb.sneak === "ShiftLeft" && e.code === "ShiftRight")) {
        if (!e.repeat && viewOptions.current.toggleSneakMode) {
          sneakToggleRef.current = !sneakToggleRef.current;
        }
        k.sneak = true;
      }
      if (code === kb.sprint || (kb.sprint === "ControlLeft" && e.code === "ControlRight")) {
        if (!e.repeat && viewOptions.current.toggleSprintMode) {
          sprintToggleRef.current = !sprintToggleRef.current;
        }
        k.sprint = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const kb = keybindingsRef.current;
      const code = eventToBindCode({ code: e.code });
      if (!code) return;
      const k = keysRef.current;
      if (code === kb.moveForward) {
        k.forward = false;
        if (!viewOptions.current.toggleSprintMode) sprintToggleRef.current = false;
      }
      if (code === kb.moveLeft) k.left = false;
      if (code === kb.moveBackward) k.backward = false;
      if (code === kb.moveRight) k.right = false;
      if (code === kb.zoom) k.zoom = false;
      if (code === kb.jump) k.jump = false;
      if (code === kb.sneak || (kb.sneak === "ShiftLeft" && e.code === "ShiftRight")) {
        k.sneak = false;
      }
      if (code === kb.sprint || (kb.sprint === "ControlLeft" && e.code === "ControlRight")) {
        k.sprint = false;
      }
      if (code === kb.attack) {
        gameActionsRef.current?.endAttack();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (inputBlocked || e.deltaY === 0) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const request = requestedServerSlot.current;
      const current = practice ? slotRef.current
        : request && request.until > performance.now() ? request.slot
          : statusFacet.get()?.inventory?.selected ?? 0;
      selectHotbar((current + dir + 9) % 9);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("wheel", onWheel);
    };
  }, [chatOpen, inputBlocked, invOpen, playing, practice, selectHotbar, settingsOpen, statusFacet]);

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

  const isWorldLoading =
    playing &&
    !practice &&
    (!status?.connected || status.phase !== "Initialized" || !status.terrain?.layers?.[0]?.[0]?.length);

  const visibleChatLog = chatOpen
    ? chatLog.slice(-16)
    : chatLog.filter((entry) => nowTick - entry.createdAt < 9000).slice(-6);

  return (
    <div ref={shellRef} className="ore-shell">
      {/* Title Screen (Ore UI + 3D Bedrock Panorama) */}
      {!playing && (
        <div className="ore-title-backdrop">
          <TitlePanorama />
          <OrePanel className="ore-title-card">
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h1 className="ore-title-logo"><img src="/mc-textures/ui/title.png" alt="Minecraft" /></h1>
                </div>
                <OreBadge state={badgeState} label={client.mode.toUpperCase()} />
              </div>

              <div
                style={{
                  padding: "8px 12px",
                  background: "rgba(15, 16, 18, 0.72)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  fontSize: 12,
                  color: "var(--ore-text-muted)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>{badgeLabel}</span>
                {status?.connected && status.loaded_sub_chunks !== undefined && (
                  <span>Chunks: {status.loaded_sub_chunks}</span>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <OreButton
                  variant="primary"
                  size="lg"
                  disabled={busy}
                  onClick={() => {
                    setHeldLabel("");
                    setInvOpen(false);
                    setChatOpen(false);
                    if (status?.connected) {
                      setPractice(false);
                      setPlaying(true);
                      return;
                    }
                    setPractice(false);
                    setPlaying(true);
                    void sendCommand({ op: "connect" });
                  }}
                >
                  {status?.connected ? "サーバーのワールドに参加 (Play)" : "サーバーへ接続してプレイ"}
                </OreButton>
                <OreButton
                  disabled={busy}
                  onClick={() => {
                    setFriendsOpen(true);
                    void refreshFriendWorlds();
                  }}
                >
                  フレンドワールド (Friends / LAN)
                </OreButton>
                {client.startMicrosoftSignIn && (
                  <OreButton
                    disabled={busy}
                    onClick={() => {
                      setMsAuthOpen(true);
                      void refreshMsAuthStatus();
                    }}
                  >
                    {msAuthStatus?.signed_in
                      ? `Microsoft アカウント: サインイン済み${msAuthStatus.gamertag ? ` (${msAuthStatus.gamertag})` : ""}`
                      : msAuthStatus?.state === "pending"
                        ? "Microsoft ログイン待機中..."
                        : "Microsoft アカウントでログイン"}
                  </OreButton>
                )}
                <OreButton
                  disabled={busy}
                  onClick={() => {
                    setPractice(true);
                    setChatOpen(false);
                    setInvOpen(false);
                    setPlaying(true);
                  }}
                >
                  ローカル練習ワールド (Creative)
                </OreButton>
                <div className="ore-grid-2">
                  <OreButton
                    size="md"
                    disabled={busy || status?.connected}
                    onClick={() => void sendCommand({ op: "connect" })}
                  >
                    {status?.connected ? "接続済み" : "接続のみ"}
                  </OreButton>
                  {status?.connected ? (
                    <OreButton
                      variant="danger"
                      size="md"
                      disabled={busy}
                      onClick={() => void sendCommand({ op: "disconnect" })}
                    >
                      サーバーから切断
                    </OreButton>
                  ) : (
                    <OreButton size="md" onClick={() => setSettingsOpen(true)}>
                      設定 (Settings)
                    </OreButton>
                  )}
                </div>
                {status?.connected && (
                  <OreButton size="md" onClick={() => setSettingsOpen(true)}>
                    設定・接続先 (Settings)
                  </OreButton>
                )}
              </div>
            </div>
          </OrePanel>
        </div>
      )}

      {/* 3D Viewport */}
      {playing && <div ref={viewportRef} className="ore-viewport" tabIndex={0} />}

      {/* Environmental & Damage Vignettes */}
      {playing && submerged === "water" && <div className="ore-vignette ore-vignette--water" />}
      {playing && submerged === "lava" && <div className="ore-vignette ore-vignette--lava" />}
      {playing && !status?.respawning && damageFlash && <div className="ore-vignette ore-vignette--damage" />}

      {/* World Loading Overlay */}
      {isWorldLoading && (
        <div className="ore-loading-screen">
          <OrePanel style={{ width: "min(420px, 100%)", padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
              {networkError && !status?.connected
                ? "接続に失敗しました"
                : status?.connected
                  ? "ワールドを読み込んでいます..."
                  : "サーバーへ接続中..."}
            </h2>
            <div style={{ fontSize: 13, color: "var(--ore-text-muted)" }}>
              フェーズ: {status?.phase ?? "Connecting"} / サブチャンク: {status?.loaded_sub_chunks ?? 0}
            </div>
            <div className="ore-loading-bar">
              <div
                className="ore-loading-bar__fill"
                style={{
                  width: !status?.connected
                    ? "20%"
                    : status.phase === "ResourcePacks"
                      ? "40%"
                      : status.phase === "LoadingWorld"
                        ? "70%"
                        : "92%",
                }}
              />
            </div>
            {networkError && (
              <div style={{ fontSize: 12, color: "#fca5a5" }}>{networkError}</div>
            )}
            <OreButton
              size="sm"
              onClick={() => {
                setPlaying(false);
                setPauseOpen(false);
              }}
            >
              タイトルへ戻る
            </OreButton>
          </OrePanel>
        </div>
      )}

      {/* Death Screen ("You Died!") */}
      {playing && !practice && status?.respawning && (
        <div className="ore-death-screen">
          <h2 className="ore-death-title">あなたは死にました！</h2>
          <p style={{ margin: 0, color: "#fecaca", fontSize: 14 }}>
            サーバーからのリスポーン応答を待機しています...
          </p>
          <OreButton
            onClick={() => {
              setPlaying(false);
              setPauseOpen(false);
            }}
          >
            タイトル画面へ戻る
          </OreButton>
        </div>
      )}

      {/* In-Game Ore UI HUD */}
      {playing && !hudHidden && (
        <>
          <div className="ore-hud-top">
            {showCoords && !debugHudOpen && (
              <div className="ore-telemetry">位置: {coords.x}, {coords.y}, {coords.z}</div>
            )}

            <div className="ore-hud-actions">
              <OreButton
                size="sm"
                variant={debugHudOpen ? "primary" : "secondary"}
                onClick={() => setDebugHudOpen((v) => !v)}
              >
                F3
              </OreButton>
              <OreButton
                size="sm"
                onClick={() =>
                  setCameraMode((m) =>
                    m === "first" ? "third_back" : m === "third_back" ? "third_front" : "first",
                  )
                }
              >
                {cameraMode === "first" ? "1人称" : cameraMode === "third_back" ? "3人称後" : "3人称前"}
              </OreButton>
              {!practice && (
                <OreButton size="sm" onClick={() => setChatOpen((v) => !v)}>
                  Chat
                </OreButton>
              )}
              {(practice || status?.may_fly || status?.game_mode === "creative") && (
                <OreButton
                  size="sm"
                  variant={isFlyingHud ? "primary" : "secondary"}
                  onClick={() => {
                    const nextFly = !localFlyingRef.current;
                    localFlyingRef.current = nextFly;
                    setIsFlyingHud(nextFly);
                    if (!practice) {
                      void sendCommand({ op: "set_locomotion", mode: "flight", enabled: nextFly });
                    }
                  }}
                >
                  {isFlyingHud ? "飛行中" : "飛行"}
                </OreButton>
              )}
              <OreButton size="sm" onClick={() => setInvOpen((v) => !v)}>
                Inv
              </OreButton>
              <OreButton size="sm" onClick={() => setPauseOpen(true)}>
                Menu
              </OreButton>
            </div>
          </div>

          {debugHudOpen && (
            <BedrockDebugHud
              player={debugTelemetry.player}
              status={status}
              target={debugTelemetry.target}
              bindings={keybindings}
              aiSyncing={aiSyncing}
            />
          )}

          {cameraMode !== "third_front" && <div className="ore-crosshair" />}
          {!practice && status?.connected && !debugHudOpen && <ServerWorldHud status={status} />}

          <TouchControls
            visible={touchActive && !inputBlocked}
            scale={touchScale}
            lookSensitivity={sensitivity}
            sneaking={touchSneaking}
            sprinting={touchSprinting}
            canMine={Boolean(practice || status?.can_mine)}
            onMoveChange={(forward, strafe) => {
              touchMoveRef.current = { forward, strafe };
            }}
            onJumpChange={(held) => {
              touchJumpHeldRef.current = held;
              if (held) jumpUntil.current = performance.now() + JUMP_BUFFER_MS;
            }}
            onSneakToggle={() => {
              touchSneakRef.current = !touchSneakRef.current;
              setTouchSneaking(touchSneakRef.current);
            }}
            onSprintToggle={() => {
              touchSprintRef.current = !touchSprintRef.current;
              setTouchSprinting(touchSprintRef.current);
            }}
            onLookDelta={(dx, dy) => gameActionsRef.current?.applyLookDelta(dx, dy)}
            onAttackStart={() => gameActionsRef.current?.startAttack()}
            onAttackEnd={() => gameActionsRef.current?.endAttack()}
            onUse={() => gameActionsRef.current?.triggerUse()}
            onPickBlock={() => gameActionsRef.current?.triggerPickBlock()}
            onDropItem={() => gameActionsRef.current?.triggerDropItem()}
          />

          {actionBar && <div className="ore-actionbar">{actionBar}</div>}

        </>
      )}
      {playing && <canvas hidden={hudHidden || debugHudOpen} ref={paperDollCanvasRef} className="ore-paperdoll" width={96} height={128} />}
      {playing && !practice && (chatOpen || (!hudHidden && visibleChatLog.length > 0)) && (
            <div className="ore-chat-panel">
              {visibleChatLog.length > 0 && (
                <div className="ore-chat-log">
                  {visibleChatLog.map((entry) => (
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

      {playing && !hudHidden && (
        <>
          {!practice && status?.connected && (
            <div className="ore-hud-bottom ore-hud-bottom--server">
              {heldLabel && <div className="ore-held-label">{heldLabel}</div>}
              {status.game_mode !== "creative" && status.game_mode !== "spectator" && (
                <SurvivalHud vitals={status.vitals} submergedAir={submerged === "water" ? practiceAir : null} />
              )}
              <LocatorBar
                playerX={coords.x}
                playerY={coords.y}
                playerZ={coords.z}
                playerYaw={coords.yaw}
                actors={status.actors}
              />
              {status.inventory && (
                <ServerHotbar inventory={status.inventory} onSelect={selectHotbar} disabled={!!status.respawning} />
              )}
            </div>
          )}

          {/* Local creative hotbar */}
          {practice && (
            <div className="ore-hud-bottom">
              {heldLabel && <div className="ore-held-label">{heldLabel}</div>}
              <SurvivalHud vitals={null} submergedAir={submerged === "water" ? practiceAir : null} />
              <div className="ore-hotbar">
                {hotbarBlocks.map((blockId, idx) => {
                  const block = BLOCKS[blockId];
                  const name = block?.nameJa ?? block?.name ?? `Block ${blockId}`;
                  return (
                    <HotbarSlot
                      key={idx}
                      slot={idx}
                      name={name}
                      selected={slot === idx}
                      onSelect={selectHotbar}
                    >
                      {block ? (
                        <img
                          alt=""
                          width={24}
                          height={24}
                          src={`/mc-textures/blocks/${block.textures[1].split("/").map(encodeURIComponent).join("/")}.png`}
                        />
                      ) : blockId}
                    </HotbarSlot>
                  );
                })}
              </div>
            </div>
          )}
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
        <OreButton onClick={() => setInvOpen(true)}>
          インベントリ (E)
        </OreButton>
        <OreButton onClick={() => setSettingsOpen(true)}>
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

      {/* Online 36-slot Inventory Dialog */}
      {!practice && (
        <OnlineInventoryDialog
          open={invOpen}
          inventory={status?.inventory}
          vitals={status?.vitals}
          skinUrl={customSkin?.pngDataUrl ?? DEFAULT_SKIN_URL}
          isCreative={status?.game_mode === "creative" || Boolean(status?.instant_mine)}
          disabled={Boolean(status?.respawning)}
          onClose={() => setInvOpen(false)}
          onSelectHotbar={selectHotbar}
          onResync={async () => {
            await sendCommand({ op: "resync_inventory" });
          }}
          onMoveSlot={async (from, to) => {
            await sendCommand({ op: "move_inventory", from, to });
          }}
          onSwapSlots={async (slotA, slotB) => {
            await sendCommand({ op: "swap_inventory_slots", slot_a: slotA, slot_b: slotB });
          }}
          onTransferSlot={async (from, to, count) => {
            await sendCommand({ op: "transfer_inventory", from, to, count });
          }}
          onDropSlot={async (dropSlot, count) => {
            await sendCommand({ op: "drop_item", slot: dropSlot, ...(count !== undefined ? { count } : {}) });
          }}
          onEquipItem={async (equipSlot, target) => {
            await sendCommand({ op: "equip_item", slot: equipSlot, ...(target ? { target } : {}) });
          }}
          onUnequipItem={async (target, dstSlot) => {
            await sendCommand({ op: "unequip_item", target, slot: dstSlot });
          }}
          onListCreativeItems={listCreativeItems}
          onTakeCreativeItem={async (creativeNetId, destinationSlot, count) => {
            const result = await client.sendCommand({
              op: "take_creative_item",
              creative_net_id: creativeNetId,
              ...(destinationSlot !== undefined ? { destination_slot: destinationSlot } : {}),
              ...(count !== undefined ? { count } : {}),
            }) as CreativeTakeResult | null;
            if (!result?.confirmed || !result.slot_item) {
              throw new Error("サーバーから取得結果を確認できませんでした");
            }
            return result;
          }}
        />
      )}

      {!practice && (
        <ContainerDialog
          container={manualContainerOpen ? status?.open_container : undefined}
          inventory={status?.inventory}
          disabled={Boolean(status?.respawning)}
          onClose={() => {
            setManualContainerOpen(false);
            void sendCommand({ op: "close_container" }).then((ok) => {
              if (ok) statusFacet.set((prev) => prev ? { ...prev, open_container: { open: false } } : prev);
            });
          }}
          onTransfer={(inventorySlot, containerSlot, toContainer, count) =>
            sendCommand({ op: "transfer_container", inventory_slot: inventorySlot, container_slot: containerSlot, to_container: toContainer, count })
          }
          onCraft={(command) => sendCommand(command)}
          onStation={(command) => sendCommand(command)}
          onListRecipes={listContainerRecipes}
        />
      )}

      {!practice && (
        <ModalFormDialog
          form={pendingForm}
          disabled={Boolean(status?.respawning)}
          onSubmit={async (formId, responseJson) => {
            const ok = await sendCommand({ op: "submit_form", form_id: formId, response_json: responseJson });
            if (ok) setPendingForm(null);
            return ok;
          }}
          onCancel={async (formId) => {
            const ok = await sendCommand({ op: "cancel_form", form_id: formId });
            setPendingForm(null);
            return ok;
          }}
        />
      )}

      {/* Creative Block Inventory Dialog (Practice Mode) */}
      {practice && (
        <OreDialog open={invOpen} title="ブロックインベントリ" onClose={() => setInvOpen(false)}>
          <div className="ore-inv-grid" role="group" aria-label="ブロック">
            {INVENTORY_BLOCKS.map((id) => {
              const block = BLOCKS[id];
              return (
                <button
                  key={id}
                  type="button"
                  className="ore-inv-slot"
                  title={block?.nameJa ?? block?.name}
                  onClick={() => {
                    const next = [...hotbarRef.current];
                    next[slotRef.current] = id;
                    hotbarRef.current = next;
                    setHotbarBlocks(next);
                    setInvOpen(false);
                  }}
                >
                  {block ? (
                    <img
                      alt={block.nameJa}
                      width={20}
                      height={20}
                      style={{ imageRendering: "pixelated" }}
                      src={`/mc-textures/blocks/${block.textures[1].split("/").map(encodeURIComponent).join("/")}.png`}
                    />
                  ) : id}
                </button>
              );
            })}
          </div>
        </OreDialog>
      )}

      {/* Friend Worlds Dialog */}
      <OreDialog
        open={friendsOpen}
        title="フレンドワールド (Xbox Live / LAN)"
        onClose={() => setFriendsOpen(false)}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, opacity: 0.85 }}>
              {friendsLoading
                ? "フレンド・LANワールドを検索中..."
                : `${friendWorlds.length} 件のワールドが見つかりました`}
            </span>
            <OreButton
              size="sm"
              disabled={friendsLoading || busy}
              onClick={() => void refreshFriendWorlds()}
            >
              更新
            </OreButton>
          </div>
          {friendsXboxError && (
            <div style={{ fontSize: 12, color: "#ffd580", background: "rgba(0,0,0,0.35)", padding: "8px 10px", borderRadius: 4, display: "flex", flexDirection: "column", gap: 8 }}>
              <span>Xbox Live: {friendsXboxError}</span>
              {client.startMicrosoftSignIn && (
                <OreButton
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    setMsAuthOpen(true);
                    void refreshMsAuthStatus();
                  }}
                >
                  Microsoft アカウントでログイン
                </OreButton>
              )}
            </div>
          )}
          {friendWorlds.length === 0 && !friendsLoading ? (
            <div style={{ fontSize: 12, opacity: 0.75, padding: "12px 4px", textAlign: "center" }}>
              参加可能なフレンドワールド / LANワールドがありません。
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 300, overflowY: "auto" }}>
              {friendWorlds.map((w, idx) => (
                <div
                  key={`${w.source}-${w.nethernet_id ?? w.direct_addr ?? idx}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 10px",
                    background: "rgba(0,0,0,0.35)",
                    border: "1px solid rgba(255,255,255,0.16)",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                    <strong style={{ fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {w.invited ? "【招待】" : ""}{w.world_name}
                    </strong>
                    <span style={{ fontSize: 11, opacity: 0.85 }}>
                      ホスト: {w.host_name}{w.invited_by && w.invited_by !== w.host_name ? ` (招待: ${w.invited_by})` : ""} / {w.player_count}/{w.max_players}人 / v{w.version}
                    </span>
                    <span style={{ fontSize: 10, opacity: 0.7 }}>
                      {w.source === "xbox_invite" ? "Xbox Live 招待" : w.source === "xbox_live" ? "Xbox Live" : "LAN"} ({w.transport})
                    </span>
                  </div>
                  <OreButton
                    variant="primary"
                    size="sm"
                    disabled={busy || !w.joinable}
                    onClick={async () => {
                      setFriendsOpen(false);
                      setHeldLabel("");
                      setInvOpen(false);
                      setChatOpen(false);
                      setPractice(false);
                      networkErrFacet.set("");
                      setPlaying(true);
                      await sendCommand({
                        op: "join_friend_world",
                        source: w.source,
                        nethernet_id: w.nethernet_id,
                        pmsg_id: w.pmsg_id,
                        handle_id: w.handle_id,
                        direct_addr: w.direct_addr,
                        host_name: w.host_name,
                        world_name: w.world_name,
                      });
                    }}
                  >
                    {w.joinable ? "参加" : "満員/不可"}
                  </OreButton>
                </div>
              ))}
            </div>
          )}
        </div>
      </OreDialog>

      {/* Microsoft Account Sign-In Dialog */}
      <OreDialog
        open={msAuthOpen}
        title="Microsoft アカウント認証"
        onClose={() => setMsAuthOpen(false)}
      >
        <div className="ore-auth-dialog">
          <div className="ore-auth-status">
            <span className="ore-auth-status__label">
              <span
                className="ore-auth-status__dot"
                data-state={
                  msAuthStatus?.state === "pending"
                    ? "pending"
                    : msAuthStatus?.signed_in
                      ? "signed_in"
                      : "idle"
                }
              />
              <span>
                {msAuthStatus?.state === "pending"
                  ? "ブラウザ認証を待機中"
                  : msAuthStatus?.signed_in
                    ? `サインイン済み${msAuthStatus.gamertag ? ` (${msAuthStatus.gamertag})` : ""}`
                    : "未サインイン"}
              </span>
            </span>
            <OreButton size="sm" disabled={msAuthBusy} onClick={() => void refreshMsAuthStatus()}>
              更新
            </OreButton>
          </div>

          {msAuthStatus?.state === "pending" && msAuthStatus.verification_uri && msAuthStatus.user_code ? (
            <div className="ore-auth-card">
              <div className="ore-auth-steps">
                <div className="ore-auth-step">
                  <span className="ore-auth-step__num">1</span>
                  <span>下のリンクをブラウザで開きます</span>
                </div>
                <div className="ore-auth-step">
                  <span className="ore-auth-step__num">2</span>
                  <span>ワンタイムコードを入力してサインインを完了します</span>
                </div>
              </div>
              <a
                className="ore-auth-link"
                href={msAuthStatus.verification_uri}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{msAuthStatus.verification_uri}</span>
                <span>↗</span>
              </a>
              <div className="ore-auth-code-box">
                <code className="ore-auth-code">{msAuthStatus.user_code}</code>
                <OreButton
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    if (!msAuthStatus.user_code) return;
                    void navigator.clipboard?.writeText(msAuthStatus.user_code).then(() => {
                      setMsAuthCopied(true);
                    });
                  }}
                >
                  {msAuthCopied ? "コピー済み" : "コピー"}
                </OreButton>
              </div>
              <div className="ore-auth-wait">
                <span className="ore-auth-status__dot" data-state="pending" />
                <span>認証完了を自動で検知しています...</span>
              </div>
              <OreButton size="sm" variant="danger" disabled={msAuthBusy} onClick={() => void handleCancelMsSignIn()}>
                認証をキャンセル
              </OreButton>
            </div>
          ) : (
            <div className="ore-auth-card">
              <p className="ore-auth-desc">
                Microsoft デバイスコード認証でサインインし、オンラインサーバー接続および Xbox Live フレンドワールド用の認証情報をローカルへ保存します。
              </p>
              <div className="ore-auth-actions">
                <OreButton
                  variant="primary"
                  disabled={msAuthBusy}
                  onClick={() => void handleStartMsSignIn()}
                >
                  {msAuthBusy
                    ? "認証コードを取得中..."
                    : msAuthStatus?.signed_in
                      ? "別アカウントで再ログイン"
                      : "Microsoft アカウントでログイン"}
                </OreButton>
                {msAuthStatus?.signed_in && (
                  <OreButton
                    variant="danger"
                    disabled={msAuthBusy}
                    onClick={() => void handleSignOutMs()}
                  >
                    サインアウト（キャッシュ削除）
                  </OreButton>
                )}
              </div>
            </div>
          )}

          {msAuthStatus?.state === "completed" && (
            <div className="ore-auth-notice ore-auth-notice--success">
              Microsoft アカウントのログインが完了しました。オンライン接続やフレンドワールドを利用できます。
            </div>
          )}

          {msAuthStatus?.error && (
            <div className="ore-auth-notice ore-auth-notice--error">
              エラー: {msAuthStatus.error}
            </div>
          )}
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

        <OreToggle
          checked={showCoords}
          onChange={setShowCoords}
          label="座標と方角を表示 (Coordinates)"
        />

        <OreToggle
          checked={debugHudOpen}
          onChange={setDebugHudOpen}
          label="Bedrock F3 デバッグ情報表示 (Debug HUD)"
        />

        <OreToggle
          checked={toggleSneakMode}
          onChange={setToggleSneakMode}
          label="しゃがみ切替モード (Toggle Sneak)"
        />

        <OreToggle
          checked={toggleSprintMode}
          onChange={setToggleSprintMode}
          label="ダッシュ切替モード (Toggle Sprint)"
        />

        <OrePanel style={{ padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
          <strong style={{ fontSize: 13 }}>スキン設定 (Player Skin / サーバー永久保存)</strong>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img
              src={customSkin?.pngDataUrl ?? DEFAULT_SKIN_URL}
              alt="現在のスキン"
              style={{
                width: 48,
                height: 48,
                imageRendering: "pixelated",
                border: "1px solid rgba(255,255,255,0.25)",
                background: "rgba(0,0,0,0.35)",
                objectFit: "contain",
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
              <span style={{ fontSize: 12, color: "var(--ore-text-muted)" }}>
                {customSkin
                  ? `カスタムスキン (${customSkin.width}×${customSkin.height}${customSkin.slimArms ? " / スリム" : ""})`
                  : "デフォルトスキン (droidprod.png)"}
              </span>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <input
                  ref={skinFileInputRef}
                  type="file"
                  accept="image/png"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void handleSkinUpload(file);
                  }}
                />
                <OreButton
                  size="sm"
                  variant="primary"
                  disabled={skinBusy}
                  onClick={() => skinFileInputRef.current?.click()}
                >
                  {skinBusy ? "反映中..." : "スキンを変更 (PNG)"}
                </OreButton>
                <OreButton
                  size="sm"
                  disabled={skinBusy || !customSkin}
                  onClick={() => void handleResetSkin()}
                >
                  デフォルトに戻す
                </OreButton>
              </div>
            </div>
          </div>
          <OreToggle
            checked={skinSlimArms}
            onChange={(slim) => {
              setSkinSlimArms(slim);
              handRef.current?.setSlimArms(slim);
              localAvatarRef.current?.setSlimArms(slim);
              paperDollRef.current?.setSlimArms(slim);
            }}
            label="スリム腕モデル (Alex / 3px)"
          />
          {skinStatusMsg && (
            <div style={{ fontSize: 11, color: "var(--ore-text-muted)" }}>{skinStatusMsg}</div>
          )}
        </OrePanel>

        <OrePanel style={{ padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
          <strong style={{ fontSize: 13 }}>タッチ UI / 操作モード (Touch Controls)</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 6 }}>
            <OreButton
              size="sm"
              variant={touchMode === "auto" ? "primary" : "secondary"}
              onClick={() => setTouchMode("auto")}
            >
              自動 (Auto)
            </OreButton>
            <OreButton
              size="sm"
              variant={touchMode === "on" ? "primary" : "secondary"}
              onClick={() => setTouchMode("on")}
            >
              常に表示
            </OreButton>
            <OreButton
              size="sm"
              variant={touchMode === "off" ? "primary" : "secondary"}
              onClick={() => setTouchMode("off")}
            >
              非表示 (PC)
            </OreButton>
          </div>
          <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12 }}>
            <span>タッチ UI サイズ: {Math.round(touchScale * 100)}%</span>
            <input
              type="range"
              min={0.75}
              max={1.4}
              step={0.05}
              value={touchScale}
              onChange={(e) => setTouchScale(Number(e.target.value))}
            />
          </label>
        </OrePanel>

        <OreToggle
          checked={soundEnabled}
          onChange={(enabled) => {
            setSoundEnabled(enabled);
            sound.setEnabled(enabled);
          }}
          label="効果音 (Sound Effects)"
        />

        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
          <span>音量 (Volume): {Math.round(soundVolume * 100)}%</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={soundVolume}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSoundVolume(v);
              sound.setVolume(v);
            }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13 }}>
          <span>表示チャンク距離 (Render Distance): {renderDistance} チャンク ({renderDistance * 16} ブロック)</span>
          <input
            type="range"
            min={2}
            max={8}
            step={1}
            value={renderDistance}
            onChange={(e) => setRenderDistance(Number(e.target.value))}
          />
        </label>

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
          <span>マウス / タッチ視点感度: {sensitivity.toFixed(1)}x</span>
          <input
            type="range"
            min={0.3}
            max={2.5}
            step={0.1}
            value={sensitivity}
            onChange={(e) => setSensitivity(Number(e.target.value))}
          />
        </label>

        <KeybindsSettings bindings={keybindings} onChange={setKeybindings} />

        <OreButton
          size="sm"
          variant="secondary"
          onClick={() => {
            const defaults = resetUiSettings();
            setAutoJump(defaults.autoJump);
            setShowCoords(defaults.showCoords);
            setDebugHudOpen(defaults.debugHudOpen);
            setCameraMode(defaults.cameraMode);
            setTouchMode(defaults.touchMode);
            setTouchScale(defaults.touchScale);
            setToggleSneakMode(defaults.toggleSneakMode);
            setToggleSprintMode(defaults.toggleSprintMode);
            setSoundEnabled(defaults.soundEnabled);
            setSoundVolume(defaults.soundVolume);
            setFov(defaults.fov);
            setSensitivity(defaults.sensitivity);
            setRenderDistance(defaults.renderDistance);
            if (!practice) {
              void sendCommand({ op: "set_auto_jump", enabled: defaults.autoJump });
            }
          }}
        >
          表示・操作設定を初期値に戻す
        </OreButton>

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
