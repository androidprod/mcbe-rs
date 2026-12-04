import { useEffect, useState } from "react";
import {
  CONTROL_ACTION_META,
  DEFAULT_KEYBINDINGS,
  eventToBindCode,
  findConflicts,
  formatBindCode,
  rebindAction,
  resetKeybindings,
  type ControlAction,
  type KeybindCategory,
  type Keybindings,
} from "../lib/mc/keybinds";
import { OreButton } from "./ore/OrePrimitives";

const CATEGORY_LABELS: Record<KeybindCategory, string> = {
  movement: "移動 (Movement)",
  combat: "アクション (Actions)",
  ui: "HUD・メニュー (Interface & Debug)",
  hotbar: "ホットバー (Hotbar 1-9)",
};

const CATEGORY_ORDER: readonly KeybindCategory[] = ["movement", "combat", "ui", "hotbar"];

export function KeybindsSettings({
  bindings,
  onChange,
}: {
  bindings: Keybindings;
  onChange: (next: Keybindings) => void;
}) {
  const [capturing, setCapturing] = useState<ControlAction | null>(null);
  const [notice, setNotice] = useState<string>("");

  useEffect(() => {
    if (!capturing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === "Escape" && capturing !== "pause") {
        setCapturing(null);
        setNotice("割り当てをキャンセルしました");
        return;
      }
      const code = eventToBindCode({ code: e.code });
      if (!code) return;
      const { next, swappedWith } = rebindAction(bindings, capturing, code);
      onChange(next);
      setNotice(
        swappedWith
          ? `${formatBindCode(code)} を割り当て（既存アクションと自動入替）`
          : `${formatBindCode(code)} を割り当てました`,
      );
      setCapturing(null);
    };
    const onMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const code = eventToBindCode({ button: e.button });
      if (!code) return;
      const { next, swappedWith } = rebindAction(bindings, capturing, code);
      onChange(next);
      setNotice(
        swappedWith
          ? `${formatBindCode(code)} を割り当て（既存アクションと自動入替）`
          : `${formatBindCode(code)} を割り当てました`,
      );
      setCapturing(null);
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("mousedown", onMouseDown, true);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("mousedown", onMouseDown, true);
    };
  }, [bindings, capturing, onChange]);

  const conflicts = findConflicts(bindings);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <strong style={{ fontSize: 13 }}>キー・マウス個別割り当て (Bedrock準拠)</strong>
        <OreButton
          size="sm"
          onClick={() => {
            setCapturing(null);
            onChange(resetKeybindings());
            setNotice("すべて初期設定に戻しました");
          }}
        >
          初期設定に戻す
        </OreButton>
      </div>

      {notice && (
        <div style={{ fontSize: 12, color: "#a3e635" }}>{notice}</div>
      )}

      {CATEGORY_ORDER.map((category) => (
        <div key={category} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ore-text-muted)", marginTop: 4 }}>
            {CATEGORY_LABELS[category]}
          </div>
          {CONTROL_ACTION_META.filter((m) => m.category === category).map((meta) => {
            const active = capturing === meta.action;
            const currentCode = bindings[meta.action];
            const isDefault = currentCode === DEFAULT_KEYBINDINGS[meta.action];
            const hasConflict = conflicts.has(meta.action);
            return (
              <div
                key={meta.action}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto auto",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 6px",
                  background: "rgba(18, 19, 22, 0.72)",
                  border: `1px solid ${hasConflict ? "#ef4444" : active ? "#a3e635" : "rgba(255,255,255,0.08)"}`,
                  fontSize: 12,
                }}
              >
                <span>{meta.label}</span>
                <OreButton
                  size="sm"
                  variant={active ? "primary" : "secondary"}
                  onClick={() => {
                    setNotice("");
                    setCapturing(active ? null : meta.action);
                  }}
                >
                  {active ? "入力待機中..." : formatBindCode(currentCode)}
                </OreButton>
                <OreButton
                  size="sm"
                  disabled={isDefault}
                  onClick={() => {
                    const { next } = rebindAction(bindings, meta.action, meta.defaultCode);
                    onChange(next);
                  }}
                >
                  戻す
                </OreButton>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
