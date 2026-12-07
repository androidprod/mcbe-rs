import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { InventoryItem, PlayerInventory, PlayerVitals } from "@mcbe-rs/api-types";
import { PaperDollRenderer } from "../lib/mc/paperdoll";
import { DEFAULT_SKIN_URL } from "../lib/mc/settings";
import { OreButton, OreDialog } from "./ore/OrePrimitives";
import {
  ItemDurabilityBar,
  ItemIcon,
  formatDurabilitySuffix,
  formatItemLabel,
} from "./ServerHotbar";

export type EquipSlotTarget = "head" | "torso" | "legs" | "feet" | "offhand";

const ARMOR_SLOTS: ReadonlyArray<{
  target: Exclude<EquipSlotTarget, "offhand">;
  armorIndex: number;
  label: string;
  emptyIcon: string;
}> = [
  { target: "head", armorIndex: 0, label: "頭 (ヘルメット)", emptyIcon: "/mc-textures/items/empty_armor_slot_helmet.png" },
  { target: "torso", armorIndex: 1, label: "胴 (チェスト)", emptyIcon: "/mc-textures/items/empty_armor_slot_chestplate.png" },
  { target: "legs", armorIndex: 2, label: "脚 (レギンス)", emptyIcon: "/mc-textures/items/empty_armor_slot_leggings.png" },
  { target: "feet", armorIndex: 3, label: "足 (ブーツ)", emptyIcon: "/mc-textures/items/empty_armor_slot_boots.png" },
];

const OFFHAND_SLOT = {
  target: "offhand" as const,
  label: "オフハンド",
  emptyIcon: "/mc-textures/items/empty_armor_slot_shield.png",
};

function inferEquipTarget(item: InventoryItem | null | undefined): EquipSlotTarget | null {
  const clean = item?.name?.replace(/^minecraft:/, "") ?? "";
  if (!clean) return null;
  if (clean.endsWith("_helmet") || clean === "carved_pumpkin" || clean.endsWith("_head") || clean.endsWith("_skull")) return "head";
  if (clean.endsWith("_chestplate") || clean === "elytra") return "torso";
  if (clean.endsWith("_leggings")) return "legs";
  if (clean.endsWith("_boots")) return "feet";
  if (clean === "shield" || clean === "totem_of_undying" || clean === "arrow" || clean === "firework_rocket" || clean === "nautilus_shell") return "offhand";
  return null;
}

function InventoryCharacterPreview({
  open,
  skinUrl,
  inventory,
}: {
  open: boolean;
  skinUrl: string;
  inventory: PlayerInventory | null | undefined;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dollRef = useRef<PaperDollRenderer | null>(null);
  const yawRef = useRef(0.32);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const doll = new PaperDollRenderer(canvas);
    dollRef.current = doll;
    doll.setSkinUrl(skinUrl);
    doll.setPreviewYaw(yawRef.current);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      doll.setPreviewYaw(yawRef.current);
      doll.update(dt, {
        isMoving: false,
        isSprinting: false,
        isSneaking: false,
        isOnGround: true,
        isSwinging: false,
        pitch: 0,
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      doll.dispose();
      if (dollRef.current === doll) dollRef.current = null;
    };
  }, [open, skinUrl]);

  useEffect(() => {
    const doll = dollRef.current;
    if (!doll) return;
    doll.setSkinUrl(skinUrl);
  }, [skinUrl]);

  useEffect(() => {
    const doll = dollRef.current;
    if (!doll) return;
    doll.setArmor(inventory?.armor?.map((item) => item?.name ?? null));
    const mainHand = inventory ? inventory.slots[inventory.selected] : null;
    doll.setHeldItems(mainHand ?? null, inventory?.offhand ?? null);
  }, [inventory]);

  return (
    <div
      className="ore-inv-doll-stage"
      title="ドラッグでキャラクターを回転"
      onPointerDown={(e) => {
        draggingRef.current = true;
        lastXRef.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const dx = e.clientX - lastXRef.current;
        lastXRef.current = e.clientX;
        yawRef.current += dx * 0.015;
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
      }}
    >
      <canvas ref={canvasRef} width={140} height={196} className="ore-inv-doll-canvas" />
      <span className="ore-inv-doll-hint">ドラッグで回転</span>
    </div>
  );
}

export function OnlineInventoryDialog({
  open,
  inventory,
  vitals,
  skinUrl = DEFAULT_SKIN_URL,
  disabled,
  onClose,
  onMoveSlot,
  onSelectHotbar,
  onResync,
  onEquipItem,
  onUnequipItem,
}: {
  open: boolean;
  inventory: PlayerInventory | null | undefined;
  vitals: PlayerVitals | null | undefined;
  skinUrl?: string;
  disabled: boolean;
  onClose: () => void;
  onMoveSlot: (from: number, to: number) => Promise<void>;
  onSelectHotbar: (slot: number) => void;
  onResync: () => Promise<void>;
  onEquipItem?: (slot: number, target?: EquipSlotTarget) => Promise<void>;
  onUnequipItem?: (target: EquipSlotTarget, slot: number) => Promise<void>;
}) {
  const [pickedSlot, setPickedSlot] = useState<number | null>(null);
  const [pickedEquip, setPickedEquip] = useState<EquipSlotTarget | null>(null);
  const [moving, setMoving] = useState(false);

  const firstEmptySlot = (): number | null => {
    if (!inventory) return null;
    for (let i = 0; i < inventory.slots.length; i++) {
      if (!inventory.slots[i]) return i;
    }
    return null;
  };

  const equipItemAt = (target: EquipSlotTarget): InventoryItem | null => {
    if (!inventory) return null;
    if (target === "offhand") return inventory.offhand ?? null;
    const def = ARMOR_SLOTS.find((e) => e.target === target);
    return def ? (inventory.armor?.[def.armorIndex] ?? null) : null;
  };

  const handleEquipSlotClick = async (target: EquipSlotTarget, event?: MouseEvent) => {
    if (!inventory || disabled || moving) return;
    const current = equipItemAt(target);

    if (event?.shiftKey && current && onUnequipItem) {
      const dst = firstEmptySlot();
      if (dst !== null) {
        setMoving(true);
        try {
          await onUnequipItem(target, dst);
        } finally {
          setPickedSlot(null);
          setPickedEquip(null);
          setMoving(false);
        }
      }
      return;
    }

    if (pickedSlot !== null && onEquipItem) {
      setMoving(true);
      try {
        await onEquipItem(pickedSlot, target);
      } finally {
        setPickedSlot(null);
        setPickedEquip(null);
        setMoving(false);
      }
      return;
    }

    if (pickedEquip === target) {
      setPickedEquip(null);
      return;
    }

    if (current) {
      setPickedEquip(target);
      setPickedSlot(null);
    }
  };

  const handleSlotClick = async (slot: number, event?: MouseEvent) => {
    if (!inventory || disabled || moving) return;
    const clickedItem = inventory.slots[slot];

    if (event?.shiftKey && clickedItem && onEquipItem) {
      const inferred = inferEquipTarget(clickedItem);
      if (inferred) {
        setMoving(true);
        try {
          await onEquipItem(slot, inferred);
        } finally {
          setPickedSlot(null);
          setPickedEquip(null);
          setMoving(false);
        }
        return;
      }
    }

    if (pickedEquip !== null) {
      if (!clickedItem && onUnequipItem) {
        setMoving(true);
        try {
          await onUnequipItem(pickedEquip, slot);
        } finally {
          setPickedEquip(null);
          setPickedSlot(null);
          setMoving(false);
        }
        return;
      }
      setPickedEquip(null);
      if (clickedItem) setPickedSlot(slot);
      return;
    }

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

  const renderEquipSlot = (target: EquipSlotTarget, label: string, emptyIcon: string) => {
    const item = equipItemAt(target);
    const name = item ? formatItemLabel(item) : "未装備";
    const isPicked = pickedEquip === target;
    return (
      <button
        key={target}
        type="button"
        className="ore-inv-slot ore-inv-slot--equip"
        data-picked={isPicked}
        aria-pressed={isPicked}
        aria-label={`${label}: ${name}${item && item.count > 1 ? ` ×${item.count}` : ""}${formatDurabilitySuffix(item)}`}
        title={`${label}: ${item ? `${name}${item.count > 1 ? ` ×${item.count}` : ""}${formatDurabilitySuffix(item)} (Shift+クリックで外す)` : "未装備"}`}
        disabled={disabled || moving}
        onClick={(e) => void handleEquipSlotClick(target, e)}
      >
        {item ? (
          <>
            <ItemIcon key={`${item.runtime_id}:${item.name}:${item.block_name}`} item={item} name={name} />
            {item.count > 1 && <span className="ore-hotbar-count">{item.count}</span>}
            <ItemDurabilityBar item={item} />
          </>
        ) : (
          <img
            src={emptyIcon}
            alt=""
            className="ore-inv-empty-icon"
          />
        )}
      </button>
    );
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
        aria-label={`スロット ${slot + 1}: ${name}${item ? ` ×${item.count}` : ""}${formatDurabilitySuffix(item)}`}
        title={item ? `${name} ×${item.count}${formatDurabilitySuffix(item)} (Shift+クリックで自動装備)` : `スロット ${slot + 1}`}
        disabled={disabled || moving}
        onClick={(e) => void handleSlotClick(slot, e)}
      >
        {item && (
          <>
            <ItemIcon key={`${item.runtime_id}:${item.name}:${item.block_name}`} item={item} name={name} />
            {item.count > 1 && <span className="ore-hotbar-count">{item.count}</span>}
            <ItemDurabilityBar item={item} />
          </>
        )}
      </button>
    );
  };

  return (
    <OreDialog
      open={open}
      title="インベントリ・装備 (Inventory & Equipment)"
      onClose={() => {
        setPickedSlot(null);
        setPickedEquip(null);
        onClose();
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ fontSize: 12, color: "var(--ore-text-muted)" }}>
          {pickedEquip !== null
            ? `装備スロット (${pickedEquip}) を選択中 — 空きスロットをクリックして外す`
            : pickedSlot !== null
              ? `スロット ${pickedSlot + 1} を選択中 — 移動先または装備スロットを選択`
              : "クリックで移動・装備 / Shift+クリックで即装備・解除"}
        </div>
        <OreButton size="sm" disabled={disabled || moving} onClick={() => void onResync()}>
          再同期
        </OreButton>
      </div>

      {!inventory ? (
        <div style={{ fontSize: 13, color: "var(--ore-text-muted)" }}>
          インベントリデータを待機中...
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="ore-inv-top">
            <div className="ore-inv-frame" role="group" aria-label="防具スロット">
              <span className="ore-inv-frame__label">防具</span>
              <div className="ore-inv-armor-col">
                {ARMOR_SLOTS.map(({ target, label, emptyIcon }) =>
                  renderEquipSlot(target, label, emptyIcon),
                )}
              </div>
            </div>

            <InventoryCharacterPreview
              open={open}
              skinUrl={skinUrl}
              inventory={inventory}
            />

            <div className="ore-inv-right-col">
              <div className="ore-inv-frame" role="group" aria-label="オフハンドスロット">
                <span className="ore-inv-frame__label">オフハンド</span>
                {renderEquipSlot(OFFHAND_SLOT.target, OFFHAND_SLOT.label, OFFHAND_SLOT.emptyIcon)}
              </div>
              {vitals && (
                <div className="ore-inv-stats">
                  {vitals.health != null && (
                    <span>HP: {Math.ceil(vitals.health)} / {Math.ceil(vitals.max_health ?? 20)}</span>
                  )}
                  {vitals.hunger != null && <span>空腹: {Math.ceil(vitals.hunger)} / 20</span>}
                  {vitals.armor != null && <span>防御: {Math.floor(vitals.armor)} / 20</span>}
                  {vitals.level != null && <span>Lv: {Math.floor(vitals.level)}</span>}
                </div>
              )}
            </div>
          </div>

          <div style={{ height: 2, background: "rgba(255,255,255,0.12)" }} />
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
