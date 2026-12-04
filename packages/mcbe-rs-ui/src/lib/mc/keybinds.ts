export type ControlAction =
  | "moveForward"
  | "moveBackward"
  | "moveLeft"
  | "moveRight"
  | "jump"
  | "sneak"
  | "sprint"
  | "attack"
  | "use"
  | "pickBlock"
  | "dropItem"
  | "inventory"
  | "chat"
  | "command"
  | "togglePerspective"
  | "toggleDebugHud"
  | "toggleHud"
  | "zoom"
  | "pause"
  | "hotbar1"
  | "hotbar2"
  | "hotbar3"
  | "hotbar4"
  | "hotbar5"
  | "hotbar6"
  | "hotbar7"
  | "hotbar8"
  | "hotbar9";

export type KeybindCategory = "movement" | "combat" | "ui" | "hotbar";

export type ControlActionMeta = {
  action: ControlAction;
  label: string;
  category: KeybindCategory;
  defaultCode: string;
};

export const CONTROL_ACTION_META: readonly ControlActionMeta[] = [
  { action: "moveForward", label: "前進 (Move Forward)", category: "movement", defaultCode: "KeyW" },
  { action: "moveBackward", label: "後退 (Move Backward)", category: "movement", defaultCode: "KeyS" },
  { action: "moveLeft", label: "左移動 (Strafe Left)", category: "movement", defaultCode: "KeyA" },
  { action: "moveRight", label: "右移動 (Strafe Right)", category: "movement", defaultCode: "KeyD" },
  { action: "jump", label: "ジャンプ / 上昇 (Jump)", category: "movement", defaultCode: "Space" },
  { action: "sneak", label: "しゃがみ / 降下 (Sneak)", category: "movement", defaultCode: "ShiftLeft" },
  { action: "sprint", label: "ダッシュ (Sprint)", category: "movement", defaultCode: "ControlLeft" },

  { action: "attack", label: "攻撃 / 採掘 (Attack / Destroy)", category: "combat", defaultCode: "Mouse0" },
  { action: "use", label: "アイテム使用 / 設置 (Use / Place)", category: "combat", defaultCode: "Mouse2" },
  { action: "pickBlock", label: "ブロック選択 / スポイト (Pick Block)", category: "combat", defaultCode: "Mouse1" },
  { action: "dropItem", label: "アイテムを捨てる (Drop Item)", category: "combat", defaultCode: "KeyQ" },

  { action: "inventory", label: "インベントリ (Inventory)", category: "ui", defaultCode: "KeyE" },
  { action: "chat", label: "チャットを開く (Chat)", category: "ui", defaultCode: "KeyT" },
  { action: "command", label: "コマンド入力 (Open Command /)", category: "ui", defaultCode: "Slash" },
  { action: "togglePerspective", label: "視点切替 1人称/3人称 (Perspective)", category: "ui", defaultCode: "F5" },
  { action: "toggleDebugHud", label: "F3 デバッグ表示 (Bedrock Debug HUD)", category: "ui", defaultCode: "F3" },
  { action: "toggleHud", label: "HUD 表示/非表示 (Hide HUD)", category: "ui", defaultCode: "F1" },
  { action: "zoom", label: "ズーム (Zoom View)", category: "ui", defaultCode: "KeyC" },
  { action: "pause", label: "メニュー / 戻る (Pause / Back)", category: "ui", defaultCode: "Escape" },

  { action: "hotbar1", label: "ホットバー 1", category: "hotbar", defaultCode: "Digit1" },
  { action: "hotbar2", label: "ホットバー 2", category: "hotbar", defaultCode: "Digit2" },
  { action: "hotbar3", label: "ホットバー 3", category: "hotbar", defaultCode: "Digit3" },
  { action: "hotbar4", label: "ホットバー 4", category: "hotbar", defaultCode: "Digit4" },
  { action: "hotbar5", label: "ホットバー 5", category: "hotbar", defaultCode: "Digit5" },
  { action: "hotbar6", label: "ホットバー 6", category: "hotbar", defaultCode: "Digit6" },
  { action: "hotbar7", label: "ホットバー 7", category: "hotbar", defaultCode: "Digit7" },
  { action: "hotbar8", label: "ホットバー 8", category: "hotbar", defaultCode: "Digit8" },
  { action: "hotbar9", label: "ホットバー 9", category: "hotbar", defaultCode: "Digit9" },
];

export type Keybindings = Record<ControlAction, string>;

export const DEFAULT_KEYBINDINGS: Keybindings = Object.fromEntries(
  CONTROL_ACTION_META.map((m) => [m.action, m.defaultCode]),
) as Keybindings;

const STORAGE_KEY = "mcbe-rs.keybindings.v1";

export function cloneDefaultKeybindings(): Keybindings {
  return { ...DEFAULT_KEYBINDINGS };
}

export function loadKeybindings(): Keybindings {
  const base = cloneDefaultKeybindings();
  try {
    if (typeof localStorage === "undefined") return base;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const { action } of CONTROL_ACTION_META) {
      const value = parsed[action];
      if (typeof value === "string" && value.length > 0 && value.length <= 32) {
        base[action] = value;
      }
    }
  } catch {
    return base;
  }
  return base;
}

export function saveKeybindings(bindings: Keybindings): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bindings));
    }
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function resetKeybindings(): Keybindings {
  const fresh = cloneDefaultKeybindings();
  saveKeybindings(fresh);
  return fresh;
}

/**
 * Update a single keybind, swapping if another action already uses `newCode`.
 */
export function rebindAction(
  bindings: Keybindings,
  action: ControlAction,
  newCode: string,
): { next: Keybindings; swappedWith: ControlAction | null } {
  const prevCode = bindings[action];
  if (prevCode === newCode) {
    return { next: bindings, swappedWith: null };
  }
  const next: Keybindings = { ...bindings, [action]: newCode };
  let swappedWith: ControlAction | null = null;
  for (const { action: other } of CONTROL_ACTION_META) {
    if (other !== action && bindings[other] === newCode) {
      // Never steal the pause escape binding silently without leaving a safe fallback
      next[other] = prevCode;
      swappedWith = other;
      break;
    }
  }
  return { next, swappedWith };
}

export function findConflicts(bindings: Keybindings): Map<ControlAction, ControlAction[]> {
  const byCode = new Map<string, ControlAction[]>();
  for (const { action } of CONTROL_ACTION_META) {
    const code = bindings[action];
    const list = byCode.get(code) ?? [];
    list.push(action);
    byCode.set(code, list);
  }
  const conflicts = new Map<ControlAction, ControlAction[]>();
  for (const actions of byCode.values()) {
    if (actions.length <= 1) continue;
    for (const a of actions) {
      conflicts.set(
        a,
        actions.filter((b) => b !== a),
      );
    }
  }
  return conflicts;
}

export function eventToBindCode(e: { code?: string; button?: number }): string | null {
  if (typeof e.button === "number") {
    return `Mouse${e.button}`;
  }
  if (typeof e.code === "string" && e.code.length > 0 && e.code !== "Unidentified") {
    return e.code;
  }
  return null;
}

export function formatBindCode(code: string): string {
  switch (code) {
    case "Mouse0":
      return "左クリック";
    case "Mouse1":
      return "中クリック";
    case "Mouse2":
      return "右クリック";
    case "Mouse3":
      return "マウス戻る (M4)";
    case "Mouse4":
      return "マウス進む (M5)";
    case "Space":
      return "Space";
    case "ShiftLeft":
      return "左 Shift";
    case "ShiftRight":
      return "右 Shift";
    case "ControlLeft":
      return "左 Ctrl";
    case "ControlRight":
      return "右 Ctrl";
    case "Slash":
      return "/";
    case "Backquote":
      return "`";
    case "Tab":
      return "Tab";
    case "Escape":
      return "Esc";
    case "Enter":
      return "Enter";
    default:
      if (code.startsWith("Key")) return code.slice(3);
      if (code.startsWith("Digit")) return code.slice(5);
      return code;
  }
}

export const HOTBAR_ACTIONS: readonly ControlAction[] = [
  "hotbar1",
  "hotbar2",
  "hotbar3",
  "hotbar4",
  "hotbar5",
  "hotbar6",
  "hotbar7",
  "hotbar8",
  "hotbar9",
];
