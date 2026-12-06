import { useState } from "react";
import type { PlayerInventory, PlayerVitals } from "@mcbe-rs/api-types";
import { OreButton, OreDialog } from "./ore/OrePrimitives";
import { ItemIcon, formatItemLabel } from "./ServerHotbar";

export function OnlineInventoryDialog({
  open,
  inventory,
  vitals,
  disabled,
  onClose,
  onMoveSlot,
  onSelectHotbar,
  onResync,
}: {
  open: boolean;
  inventory: PlayerInventory | null | undefined;
  vitals: PlayerVitals | null | undefined;
  disabled: boolean;
  onClose: () => void;
  onMoveSlot: (from: number, to: number) => Promise<void>;
  onSelectHotbar: (slot: number) => void;
  onResync: () => Promise<void>;
}) {
  const [pickedSlot, setPickedSlot] = useState<number | null>(null);
  const [moving, setMoving] = useState(false);

  const handleSlotClick = async (slot: number) => {
    if (!inventory || disabled || moving) return;
    const clickedItem = inventory.slots[slot];

    if (pickedSlot === null) {
      if (clickedItem) {
        setPickedSlot(slot);
      } else if (slot < 9) {
        onSelectHotbar(slot);
      }
      return;
    }

    if (pickedSlot === slot) {
      setPickedSlot(null);
      return;
    }

    if (!clickedItem) {
      setMoving(true);
      try {
        await onMoveSlot(pickedSlot, slot);
      } finally {
        setPickedSlot(null);
        setMoving(false);
      }
    } else {
      setPickedSlot(slot);
    }
  };

  const renderSlot = (slot: number) => {
    const item = inventory?.slots[slot] ?? null;
    const name = item ? formatItemLabel(item) : "空";
    const isPicked = pickedSlot === slot;
    const isHotbarSelected = slot < 9 && inventory?.selected === slot;
    return (
      <button
        key={slot}
        type="button"
        className="ore-inv-slot"
        data-picked={isPicked}
        data-selected={isHotbarSelected}
        aria-pressed={isPicked}
        aria-label={`スロット ${slot + 1}: ${name}${item ? ` ×${item.count}` : ""}`}
        title={item ? `${name} ×${item.count}` : `スロット ${slot + 1}`}
        disabled={disabled || moving}
        onClick={() => void handleSlotClick(slot)}
      >
        {item && (
          <>
            <ItemIcon key={`${item.runtime_id}:${item.name}:${item.block_name}`} item={item} name={name} />
            {item.count > 1 && <span className="ore-hotbar-count">{item.count}</span>}
          </>
        )}
      </button>
    );
  };

  return (
    <OreDialog
      open={open}
      title="インベントリ (Inventory)"
      onClose={() => {
        setPickedSlot(null);
        onClose();
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 12, color: "var(--ore-text-muted)" }}>
          {pickedSlot !== null
            ? `スロット ${pickedSlot + 1} を選択中 — 移動先の空きスロットを選択`
            : "アイテムを選んで空きスロットへ移動"}
        </div>
        <OreButton size="sm" disabled={disabled || moving} onClick={() => void onResync()}>
          再同期
        </OreButton>
      </div>

      {vitals && (
        <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--ore-text-muted)" }}>
          {vitals.health != null && (
            <span>HP: {Math.ceil(vitals.health)} / {Math.ceil(vitals.max_health ?? 20)}</span>
          )}
          {vitals.hunger != null && <span>空腹度: {Math.ceil(vitals.hunger)} / 20</span>}
          {vitals.level != null && <span>Lv: {Math.floor(vitals.level)}</span>}
        </div>
      )}

      {!inventory ? (
        <div style={{ fontSize: 13, color: "var(--ore-text-muted)" }}>
          インベントリデータを待機中...
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="ore-inv-grid" role="group" aria-label="バックパック">
            {Array.from({ length: 27 }, (_, i) => renderSlot(9 + i))}
          </div>
          <div style={{ height: 2, background: "rgba(255,255,255,0.12)" }} />
          <div className="ore-inv-grid" role="group" aria-label="ホットバー">
            {Array.from({ length: 9 }, (_, i) => renderSlot(i))}
          </div>
        </div>
      )}
    </OreDialog>
  );
}
