import { useEffect, useRef, useState, type DragEvent, type MouseEvent } from "react";
import type { CreativeTakeResult, InventoryItem, PlayerInventory, PlayerVitals } from "@mcbe-rs/api-types";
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

export interface CreativeCatalogItem {
  creative_net_id: number;
  group_id?: number;
  category?: string;
  group_name?: string;
  runtime_id: number;
  name?: string | null;
  block_name?: string | null;
  count?: number;
}

const CREATIVE_CATEGORIES: ReadonlyArray<{ id: string; label: string }> = [
  { id: "all", label: "すべて" },
  { id: "construction", label: "建築" },
  { id: "nature", label: "自然" },
  { id: "equipment", label: "装備" },
  { id: "items", label: "アイテム" },
];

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
  isCreative = false,
  disabled,
  onClose,
  onMoveSlot,
  onSwapSlots,
  onTransferSlot,
  onDropSlot,
  onSelectHotbar,
  onResync,
  onEquipItem,
  onUnequipItem,
  onListCreativeItems,
  onTakeCreativeItem,
}: {
  open: boolean;
  inventory: PlayerInventory | null | undefined;
  vitals: PlayerVitals | null | undefined;
  skinUrl?: string;
  isCreative?: boolean;
  disabled: boolean;
  onClose: () => void;
  onMoveSlot: (from: number, to: number) => Promise<void>;
  onSwapSlots?: (slotA: number, slotB: number) => Promise<void>;
  onTransferSlot?: (from: number, to: number, count: number) => Promise<void>;
  onDropSlot?: (slot: number, count?: number) => Promise<void>;
  onSelectHotbar: (slot: number) => void;
  onResync: () => Promise<void>;
  onEquipItem?: (slot: number, target?: EquipSlotTarget) => Promise<void>;
  onUnequipItem?: (target: EquipSlotTarget, slot: number) => Promise<void>;
  onListCreativeItems?: (params: { category?: string; query?: string; limit?: number }) => Promise<{ total?: number; items?: CreativeCatalogItem[] } | null>;
  onTakeCreativeItem?: (creativeNetId: number, destinationSlot?: number, count?: number) => Promise<CreativeTakeResult>;
}) {
  const [pickedSlot, setPickedSlot] = useState<number | null>(null);
  const [pickedCount, setPickedCount] = useState<number | null>(null);
  const [pickedEquip, setPickedEquip] = useState<EquipSlotTarget | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const [activeTab, setActiveTab] = useState<"inventory" | "creative">("inventory");
  const [creativeCategory, setCreativeCategory] = useState("all");
  const [creativeQuery, setCreativeQuery] = useState("");
  const [creativeItems, setCreativeItems] = useState<CreativeCatalogItem[]>([]);
  const [creativeTotal, setCreativeTotal] = useState(0);
  const [creativeLoading, setCreativeLoading] = useState(false);
  const [creativeLoadError, setCreativeLoadError] = useState<string | null>(null);
  const [creativeNote, setCreativeNote] = useState<string | null>(null);

  useEffect(() => {
    if (!isCreative && activeTab === "creative") {
      setActiveTab("inventory");
    }
  }, [isCreative, activeTab]);

  useEffect(() => {
    if (!open || !isCreative || activeTab !== "creative" || !onListCreativeItems) return;
    let cancelled = false;
    setCreativeLoading(true);
    setCreativeLoadError(null);
    const timer = setTimeout(() => {
      void onListCreativeItems({
        category: creativeCategory === "all" ? undefined : creativeCategory,
        query: creativeQuery.trim() || undefined,
        limit: 180,
      })
        .then((res) => {
          if (cancelled || !res) return;
          setCreativeItems(Array.isArray(res.items) ? res.items : []);
          setCreativeTotal(typeof res.total === "number" ? res.total : 0);
        })
        .catch((error: unknown) => {
          if (cancelled) return;
          setCreativeItems([]);
          setCreativeTotal(0);
          setCreativeLoadError(error instanceof Error ? error.message : "アイテム一覧を取得できませんでした");
        })
        .finally(() => {
          if (!cancelled) setCreativeLoading(false);
        });
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, isCreative, activeTab, creativeCategory, creativeQuery, onListCreativeItems]);

  const handleTakeCreative = async (netId: number, destination?: number, count?: number) => {
    if (!onTakeCreativeItem || disabled || moving || creativeLoading) return;
    setMoving(true);
    setCreativeNote(null);
    try {
      const result = await onTakeCreativeItem(netId, destination, count);
      const label = formatItemLabel(result.slot_item);
      setCreativeNote(`${label} ×${result.slot_item.count} を取り出しました (スロット ${result.destination_slot + 1})`);
    } catch (error) {
      setCreativeNote(error instanceof Error ? `取り出しに失敗しました: ${error.message}` : "アイテムの取り出しに失敗しました");
    } finally {
      setMoving(false);
    }
  };

  const firstEmptySlot = (start = 0, end = inventory?.slots.length ?? 36): number | null => {
    if (!inventory) return null;
    for (let i = start; i < Math.min(end, inventory.slots.length); i++) {
      if (!inventory.slots[i]) return i;
    }
    return null;
  };

  const canStackTogether = (a: InventoryItem | null | undefined, b: InventoryItem | null | undefined): boolean => {
    if (!a || !b) return false;
    if (a.runtime_id !== b.runtime_id || a.name !== b.name || a.block_name !== b.block_name) return false;
    if (a.max_damage != null || b.max_damage != null) return false;
    return b.count < 64;
  };

  const moveOrSwapSlots = async (from: number, to: number, explicitCount?: number | null) => {
    if (!inventory || from === to) return;
    const src = inventory.slots[from];
    const dst = inventory.slots[to];
    if (!src) return;
    setMoving(true);
    try {
      if (!dst) {
        if (explicitCount && explicitCount < src.count && onTransferSlot) {
          await onTransferSlot(from, to, explicitCount);
        } else {
          await onMoveSlot(from, to);
        }
      } else if (canStackTogether(src, dst) && onTransferSlot) {
        const take = Math.min(explicitCount ?? src.count, Math.max(1, 64 - dst.count));
        await onTransferSlot(from, to, take);
      } else if (onSwapSlots) {
        await onSwapSlots(from, to);
      } else {
        setPickedSlot(to);
        setPickedCount(null);
        return;
      }
      setPickedSlot(null);
      setPickedCount(null);
      setPickedEquip(null);
    } finally {
      setMoving(false);
    }
  };

  const handleSlotContextMenu = async (slot: number, event: MouseEvent) => {
    event.preventDefault();
    if (!inventory || disabled || moving) return;
    const clickedItem = inventory.slots[slot];
    if (pickedSlot === null && pickedEquip === null) {
      if (clickedItem && clickedItem.count > 1) {
        setPickedSlot(slot);
        setPickedCount(Math.ceil(clickedItem.count / 2));
      } else if (clickedItem) {
        setPickedSlot(slot);
        setPickedCount(1);
      }
      return;
    }
    if (pickedSlot !== null && pickedSlot !== slot) {
      const src = inventory.slots[pickedSlot];
      if (!src) {
        setPickedSlot(null);
        setPickedCount(null);
        return;
      }
      if ((!clickedItem || canStackTogether(src, clickedItem)) && onTransferSlot) {
        setMoving(true);
        try {
          await onTransferSlot(pickedSlot, slot, 1);
          const remaining = (pickedCount ?? src.count) - 1;
          if (remaining <= 0) {
            setPickedSlot(null);
            setPickedCount(null);
          } else {
            setPickedCount(remaining);
          }
        } finally {
          setMoving(false);
        }
      }
    }
  };

  const handleSlotDragStart = (slot: number, event: DragEvent) => {
    if (!inventory?.slots[slot] || disabled || moving) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData("application/x-mcbe-slot", String(slot));
    event.dataTransfer.effectAllowed = "move";
    setPickedSlot(slot);
    setPickedCount(null);
    setPickedEquip(null);
  };

  const handleEquipDragStart = (target: EquipSlotTarget, event: DragEvent) => {
    if (!equipItemAt(target) || disabled || moving) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData("application/x-mcbe-equip", target);
    event.dataTransfer.effectAllowed = "move";
    setPickedEquip(target);
    setPickedSlot(null);
    setPickedCount(null);
  };

  const handleCreativeDragStart = (entry: CreativeCatalogItem, event: DragEvent) => {
    if (disabled || moving) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData("application/x-mcbe-creative", String(entry.creative_net_id));
    event.dataTransfer.effectAllowed = "copy";
  };

  const handleDropOnSlot = async (slot: number, event: DragEvent) => {
    event.preventDefault();
    setDragOverSlot(null);
    if (!inventory || disabled || moving) return;
    const creativeRaw = event.dataTransfer.getData("application/x-mcbe-creative");
    if (creativeRaw && onTakeCreativeItem) {
      const netId = Number(creativeRaw);
      if (Number.isInteger(netId) && netId > 0) {
        await handleTakeCreative(netId, slot, event.shiftKey ? 1 : undefined);
      }
      return;
    }
    const equipRaw = event.dataTransfer.getData("application/x-mcbe-equip") as EquipSlotTarget | "";
    if (equipRaw && onUnequipItem && !inventory.slots[slot]) {
      setMoving(true);
      try {
        await onUnequipItem(equipRaw, slot);
      } finally {
        setPickedEquip(null);
        setMoving(false);
      }
      return;
    }
    const fromRaw = event.dataTransfer.getData("application/x-mcbe-slot");
    if (fromRaw !== "") {
      const from = Number(fromRaw);
      if (Number.isInteger(from) && from >= 0 && from < 36 && from !== slot) {
        await moveOrSwapSlots(from, slot);
      }
    }
  };

  const handleDropOnEquip = async (target: EquipSlotTarget, event: DragEvent) => {
    event.preventDefault();
    setDragOverSlot(null);
    if (!inventory || disabled || moving || !onEquipItem) return;
    const fromRaw = event.dataTransfer.getData("application/x-mcbe-slot");
    if (fromRaw !== "") {
      const from = Number(fromRaw);
      if (Number.isInteger(from) && from >= 0 && from < 36 && inventory.slots[from]) {
        setMoving(true);
        try {
          await onEquipItem(from, target);
        } finally {
          setPickedSlot(null);
          setPickedCount(null);
          setMoving(false);
        }
      }
    }
  };

  const handleDropOnTrash = async (event: DragEvent) => {
    event.preventDefault();
    setDragOverSlot(null);
    if (!inventory || disabled || moving || !onDropSlot) return;
    const fromRaw = event.dataTransfer.getData("application/x-mcbe-slot");
    if (fromRaw !== "") {
      const from = Number(fromRaw);
      if (Number.isInteger(from) && from >= 0 && from < 36 && inventory.slots[from]) {
        setMoving(true);
        try {
          await onDropSlot(from);
        } finally {
          setPickedSlot(null);
          setPickedCount(null);
          setMoving(false);
        }
      }
    }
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

    if (event?.shiftKey && clickedItem) {
      const inferred = inferEquipTarget(clickedItem);
      if (inferred && onEquipItem) {
        setMoving(true);
        try {
          await onEquipItem(slot, inferred);
        } finally {
          setPickedSlot(null);
          setPickedCount(null);
          setPickedEquip(null);
          setMoving(false);
        }
        return;
      }
      const quickDst = slot < 9 ? firstEmptySlot(9, 36) : firstEmptySlot(0, 9);
      if (quickDst !== null) {
        await moveOrSwapSlots(slot, quickDst);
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
          setPickedCount(null);
          setMoving(false);
        }
        return;
      }
      setPickedEquip(null);
      if (clickedItem) {
        setPickedSlot(slot);
        setPickedCount(null);
      }
      return;
    }

    if (pickedSlot === null) {
      if (clickedItem) {
        setPickedSlot(slot);
        setPickedCount(null);
      } else if (slot < 9) {
        onSelectHotbar(slot);
      }
      return;
    }

    if (pickedSlot === slot) {
      setPickedSlot(null);
      setPickedCount(null);
      return;
    }

    await moveOrSwapSlots(pickedSlot, slot, pickedCount);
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
        data-picked={isPicked || dragOverSlot === `equip:${target}`}
        aria-pressed={isPicked}
        aria-label={`${label}: ${name}${item && item.count > 1 ? ` ×${item.count}` : ""}${formatDurabilitySuffix(item)}`}
        title={`${label}: ${item ? `${name}${item.count > 1 ? ` ×${item.count}` : ""}${formatDurabilitySuffix(item)} (ドラッグまたはShift+クリックで外す)` : "未装備 (ドラッグで装備)"}`}
        disabled={disabled || moving}
        draggable={Boolean(item) && !disabled && !moving}
        onDragStart={(e) => handleEquipDragStart(target, e)}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOverSlot(`equip:${target}`);
        }}
        onDragLeave={() => setDragOverSlot((cur) => (cur === `equip:${target}` ? null : cur))}
        onDrop={(e) => void handleDropOnEquip(target, e)}
        onDragEnd={() => setDragOverSlot(null)}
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
        data-picked={isPicked || dragOverSlot === `slot:${slot}`}
        data-selected={isHotbarSelected}
        aria-pressed={isPicked}
        aria-label={`スロット ${slot + 1}: ${name}${item ? ` ×${item.count}` : ""}${formatDurabilitySuffix(item)}`}
        title={item ? `${name} ×${item.count}${formatDurabilitySuffix(item)} (ドラッグ/クリックで移動・入替 / 右クリックで半分・1個配置 / Shift+クリックでクイック移動)` : `スロット ${slot + 1}`}
        disabled={disabled || moving}
        draggable={Boolean(item) && !disabled && !moving}
        onDragStart={(e) => handleSlotDragStart(slot, e)}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOverSlot(`slot:${slot}`);
        }}
        onDragLeave={() => setDragOverSlot((cur) => (cur === `slot:${slot}` ? null : cur))}
        onDrop={(e) => void handleDropOnSlot(slot, e)}
        onDragEnd={() => setDragOverSlot(null)}
        onClick={(e) => void handleSlotClick(slot, e)}
        onContextMenu={(e) => void handleSlotContextMenu(slot, e)}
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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {isCreative ? (
          <div style={{ display: "flex", gap: 6 }}>
            <OreButton
              size="sm"
              variant={activeTab === "inventory" ? "primary" : "secondary"}
              onClick={() => setActiveTab("inventory")}
            >
              インベントリ・装備
            </OreButton>
            <OreButton
              size="sm"
              variant={activeTab === "creative" ? "primary" : "secondary"}
              onClick={() => setActiveTab("creative")}
            >
              クリエイティブ
            </OreButton>
          </div>
        ) : (
          <div style={{ fontSize: 12, color: "var(--ore-text-muted)" }}>
            {pickedEquip !== null
              ? `装備スロット (${pickedEquip}) を選択中 — 空きスロットをクリックして外す`
              : pickedSlot !== null
                ? `スロット ${pickedSlot + 1} を選択中 — 移動先または装備スロットを選択`
                : "クリックで移動・装備 / Shift+クリックで即装備・解除"}
          </div>
        )}
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {onDropSlot && (
            <OreButton
              size="sm"
              variant={dragOverSlot === "trash" ? "danger" : "secondary"}
              disabled={disabled || moving}
              title="アイテムをここにドラッグ、または選択中にクリックして捨てる"
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverSlot("trash");
              }}
              onDragLeave={() => setDragOverSlot((cur) => (cur === "trash" ? null : cur))}
              onDrop={(e) => void handleDropOnTrash(e)}
              onClick={() => {
                if (pickedSlot !== null && inventory?.slots[pickedSlot]) {
                  setMoving(true);
                  void onDropSlot(pickedSlot, pickedCount ?? undefined).finally(() => {
                    setPickedSlot(null);
                    setPickedCount(null);
                    setMoving(false);
                  });
                }
              }}
            >
              捨てる
            </OreButton>
          )}
          <OreButton size="sm" disabled={disabled || moving} onClick={() => void onResync()}>
            再同期
          </OreButton>
        </div>
      </div>

      {!inventory ? (
        <div style={{ fontSize: 13, color: "var(--ore-text-muted)" }}>
          インベントリデータを待機中...
        </div>
      ) : activeTab === "creative" && isCreative ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {CREATIVE_CATEGORIES.map((cat) => (
              <OreButton
                key={cat.id}
                size="sm"
                variant={creativeCategory === cat.id ? "primary" : "secondary"}
                onClick={() => setCreativeCategory(cat.id)}
              >
                {cat.label}
              </OreButton>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="text"
              className="ore-input"
              style={{ flex: 1 }}
              value={creativeQuery}
              onChange={(e) => setCreativeQuery(e.target.value)}
              placeholder="アイテム名・ブロック名で検索 (例: diamond, oak, chest)"
            />
            <span style={{ fontSize: 11, color: "var(--ore-text-muted)", whiteSpace: "nowrap" }}>
              {creativeLoading ? "読込中..." : `${creativeItems.length} / ${creativeTotal}`}
            </span>
          </div>
          <div role="status" style={{ fontSize: 11, color: "var(--ore-text-muted)" }}>
            {creativeLoadError ?? creativeNote
              ?? (pickedSlot !== null
                ? `スロット ${pickedSlot + 1} を指定中 — クリックでスタック取得 / Shift+クリックで1個取得`
                : "クリックで空きスロットへスタック取得 / Shift+クリックで1個取得 (下のスロット選択で配置先指定)")}
          </div>
          <div
            className="ore-inv-grid"
            role="group"
            aria-label="クリエイティブアイテム一覧"
            style={{ maxHeight: 224, overflowY: "auto", paddingRight: 4 }}
          >
            {creativeItems.map((entry) => {
              const fakeItem: InventoryItem = {
                runtime_id: entry.runtime_id,
                name: entry.name ?? null,
                block_name: entry.block_name ?? null,
                count: entry.count ?? 1,
              };
              const label = formatItemLabel(fakeItem);
              return (
                <button
                  key={entry.creative_net_id}
                  type="button"
                  className="ore-inv-slot"
                  title={`${label} (左クリック: スタック / 右・Shiftクリック: 1個 / ドラッグでホットバーへ)`}
                  aria-label={`クリエイティブ: ${label}`}
                  disabled={disabled || moving || creativeLoading}
                  draggable={!disabled && !moving && !creativeLoading}
                  onDragStart={(e) => handleCreativeDragStart(entry, e)}
                  onClick={(e) => void handleTakeCreative(entry.creative_net_id, pickedSlot ?? undefined, e.shiftKey ? 1 : undefined)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    void handleTakeCreative(entry.creative_net_id, pickedSlot ?? undefined, 1);
                  }}
                >
                  <ItemIcon
                    key={`cr:${entry.creative_net_id}:${entry.name}:${entry.block_name}`}
                    item={fakeItem}
                    name={label}
                  />
                </button>
              );
            })}
            {!creativeLoading && !creativeLoadError && creativeItems.length === 0 && (
              <div style={{ gridColumn: "1 / -1", fontSize: 12, color: "var(--ore-text-muted)", padding: 12, textAlign: "center" }}>
                該当するクリエイティブアイテムがありません
              </div>
            )}
          </div>
          <div style={{ height: 2, background: "rgba(255,255,255,0.12)" }} />
          <div className="ore-inv-grid" role="group" aria-label="ホットバー">
            {Array.from({ length: 9 }, (_, i) => renderSlot(i))}
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {isCreative && (
            <div style={{ fontSize: 12, color: "var(--ore-text-muted)" }}>
              {pickedEquip !== null
                ? `装備スロット (${pickedEquip}) を選択中 — 空きスロットをクリックして外す`
                : pickedSlot !== null
                  ? `スロット ${pickedSlot + 1} を選択中 — 移動先または装備スロットを選択`
                  : "クリックで移動・装備 / Shift+クリックで即装備・解除"}
            </div>
          )}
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
