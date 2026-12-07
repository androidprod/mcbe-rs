export type CameraPerspective = "first" | "third_back" | "third_front";
export type TouchMode = "auto" | "on" | "off";

export interface UiSettings {
  autoJump: boolean;
  showCoords: boolean;
  debugHudOpen: boolean;
  cameraMode: CameraPerspective;
  touchMode: TouchMode;
  touchScale: number;
  toggleSneakMode: boolean;
  toggleSprintMode: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  fov: number;
  sensitivity: number;
  /** Render distance in chunks (2..=8). Controls terrain snapshot radius and fog distance. */
  renderDistance: number;
}

export const UI_SETTINGS_STORAGE_KEY = "mcbe-rs.ui-settings.v1";

export const DEFAULT_UI_SETTINGS: UiSettings = {
  autoJump: true,
  showCoords: true,
  debugHudOpen: false,
  cameraMode: "first",
  touchMode: "auto",
  touchScale: 1.0,
  toggleSneakMode: false,
  toggleSprintMode: false,
  soundEnabled: true,
  soundVolume: 0.7,
  fov: 75,
  sensitivity: 1.0,
  renderDistance: 4,
};

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

function clamp(value: number, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

export function sanitizeUiSettings(raw: unknown): UiSettings {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_UI_SETTINGS };
  const obj = raw as Record<string, unknown>;
  const cameraMode: CameraPerspective =
    obj.cameraMode === "first" || obj.cameraMode === "third_back" || obj.cameraMode === "third_front"
      ? obj.cameraMode
      : DEFAULT_UI_SETTINGS.cameraMode;
  const touchMode: TouchMode =
    obj.touchMode === "auto" || obj.touchMode === "on" || obj.touchMode === "off"
      ? obj.touchMode
      : DEFAULT_UI_SETTINGS.touchMode;

  return {
    autoJump: typeof obj.autoJump === "boolean" ? obj.autoJump : DEFAULT_UI_SETTINGS.autoJump,
    showCoords: typeof obj.showCoords === "boolean" ? obj.showCoords : DEFAULT_UI_SETTINGS.showCoords,
    debugHudOpen:
      typeof obj.debugHudOpen === "boolean" ? obj.debugHudOpen : DEFAULT_UI_SETTINGS.debugHudOpen,
    cameraMode,
    touchMode,
    touchScale: clamp(obj.touchScale as number, 0.75, 1.4, DEFAULT_UI_SETTINGS.touchScale),
    toggleSneakMode:
      typeof obj.toggleSneakMode === "boolean"
        ? obj.toggleSneakMode
        : DEFAULT_UI_SETTINGS.toggleSneakMode,
    toggleSprintMode:
      typeof obj.toggleSprintMode === "boolean"
        ? obj.toggleSprintMode
        : DEFAULT_UI_SETTINGS.toggleSprintMode,
    soundEnabled:
      typeof obj.soundEnabled === "boolean" ? obj.soundEnabled : DEFAULT_UI_SETTINGS.soundEnabled,
    soundVolume: clamp(obj.soundVolume as number, 0, 1, DEFAULT_UI_SETTINGS.soundVolume),
    fov: clamp(obj.fov as number, 55, 110, DEFAULT_UI_SETTINGS.fov),
    sensitivity: clamp(obj.sensitivity as number, 0.3, 2.5, DEFAULT_UI_SETTINGS.sensitivity),
    renderDistance: Math.round(
      clamp(obj.renderDistance as number, 2, 8, DEFAULT_UI_SETTINGS.renderDistance),
    ),
  };
}

export function loadUiSettings(storage: StorageLike | null = defaultStorage()): UiSettings {
  if (!storage) return { ...DEFAULT_UI_SETTINGS };
  try {
    const raw = storage.getItem(UI_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_UI_SETTINGS };
    return sanitizeUiSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_UI_SETTINGS };
  }
}

export function saveUiSettings(
  settings: UiSettings,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(UI_SETTINGS_STORAGE_KEY, JSON.stringify(sanitizeUiSettings(settings)));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function resetUiSettings(storage: StorageLike | null = defaultStorage()): UiSettings {
  try {
    storage?.removeItem(UI_SETTINGS_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
  return { ...DEFAULT_UI_SETTINGS };
}

export const DEFAULT_SKIN_URL = "/mc-textures/entity/droidprod.png";
export const CUSTOM_SKIN_STORAGE_KEY = "mcbe-rs.custom-skin.v1";

export interface StoredCustomSkin {
  pngDataUrl: string;
  width: number;
  height: number;
  slimArms: boolean;
}

export function loadCustomSkin(
  storage: StorageLike | null = defaultStorage(),
): StoredCustomSkin | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(CUSTOM_SKIN_STORAGE_KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw) as Partial<StoredCustomSkin>;
    if (
      typeof obj.pngDataUrl !== "string" ||
      !obj.pngDataUrl.startsWith("data:image/png;base64,") ||
      (obj.width !== 64 && obj.width !== 128) ||
      (obj.height !== obj.width && obj.height !== obj.width / 2)
    ) {
      return null;
    }
    return {
      pngDataUrl: obj.pngDataUrl,
      width: obj.width,
      height: obj.height,
      slimArms: Boolean(obj.slimArms),
    };
  } catch {
    return null;
  }
}

export function saveCustomSkin(
  skin: StoredCustomSkin,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(CUSTOM_SKIN_STORAGE_KEY, JSON.stringify(skin));
  } catch {
    // Ignore quota or storage errors
  }
}

export function clearCustomSkin(storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(CUSTOM_SKIN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
