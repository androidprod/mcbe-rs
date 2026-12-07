import { useEffect, useMemo, useState, type MouseEvent } from "react";
import type {
  Command,
  InventoryItem,
  OpenContainerInfo,
  PlayerInventory,
} from "@mcbe-rs/api-types";
import { ItemDurabilityBar, ItemIcon, formatDurabilitySuffix, formatItemLabel } from "./ServerHotbar";
import { OreButton, OreDialog } from "./ore/OrePrimitives";

type Recipe = {
  recipe_network_id: number;
  recipe_id: string;
  recipe_tag: string;
  grid_size: number;
  outputs: Array<{ name?: string | null; count: number }>;
  ingredients: Array<{ item?: string; tag?: string; count?: number; empty?: boolean }>;
};

type StationOption = {
  id?: number;
  name?: string;
  cost?: number;
  enchantments?: Array<{ type?: string; level?: number }>;
  buy_a?: { name?: string; count?: number } | null;
  buy_b?: { name?: string; count?: number } | null;
  sell?: { name?: string; count?: number } | null;
  uses?: number;
  max_uses?: number;
};

type PickedSlot = { area: "inventory" | "container"; slot: number } | null;

type SlotDef = { slot: number; label: string };

const STATION_SLOTS: Record<string, SlotDef[]> = {
  workbench: Array.from({ length: 9 }, (_, i) => ({ slot: 32 + i, label: `作業台 ${i + 1}` })),
  craftingtable: Array.from({ length: 9 }, (_, i) => ({ slot: 32 + i, label: `作業台 ${i + 1}` })),
  furnace: [
    { slot: 0, label: "材料" },
    { slot: 1, label: "燃料" },
    { slot: 2, label: "完成品" },
  ],
  blastfurnace: [
    { slot: 0, label: "材料" },
    { slot: 1, label: "燃料" },
    { slot: 2, label: "完成品" },
  ],
  smoker: [
    { slot: 0, label: "材料" },
    { slot: 1, label: "燃料" },
    { slot: 2, label: "完成品" },
  ],
  brewingstand: [
    { slot: 0, label: "材料" },
    { slot: 1, label: "ポーション 1" },
    { slot: 2, label: "ポーション 2" },
    { slot: 3, label: "ポーション 3" },
    { slot: 4, label: "ブレイズパウダー" },
  ],
  anvil: [
    { slot: 1, label: "修理・名前変更" },
    { slot: 2, label: "素材" },
    { slot: 50, label: "結果" },
  ],
  enchantment: [
    { slot: 14, label: "エンチャント対象" },
    { slot: 15, label: "ラピスラズリ" },
    { slot: 50, label: "結果" },
  ],
  grindstone: [
    { slot: 16, label: "アイテム" },
    { slot: 17, label: "素材" },
    { slot: 50, label: "結果" },
  ],
  stonecutter: [
    { slot: 3, label: "材料" },
    { slot: 50, label: "結果" },
  ],
  smithingtable: [
    { slot: 51, label: "装備" },
    { slot: 52, label: "素材" },
    { slot: 53, label: "テンプレート" },
    { slot: 50, label: "結果" },
  ],
  loom: [
    { slot: 9, label: "旗" },
    { slot: 10, label: "染料" },
    { slot: 11, label: "模様" },
    { slot: 50, label: "結果" },
  ],
  trade: [
    { slot: 4, label: "支払い" },
    { slot: 5, label: "追加支払い" },
    { slot: 50, label: "商品" },
  ],
};

const KIND_LABELS: Record<string, string> = {
  container: "チェスト",
  chest: "チェスト",
  trappedchest: "トラップチェスト",
  enderchest: "エンダーチェスト",
  barrel: "樽",
  shulkerbox: "シュルカーボックス",
  workbench: "作業台",
  craftingtable: "作業台",
  furnace: "かまど",
  blastfurnace: "溶鉱炉",
  smoker: "燻製器",
  brewingstand: "醸造台",
  anvil: "金床",
  enchantment: "エンチャントテーブル",
  grindstone: "砥石",
  stonecutter: "石切台",
  smithingtable: "鍛冶台",
  loom: "機織り機",
  trade: "村人との取引",
  hopper: "ホッパー",
  dropper: "ドロッパー",
  dispenser: "ディスペンサー",
};

const FUEL_KEYWORDS = [
  "coal", "charcoal", "blaze_rod", "lava_bucket", "planks", "log", "wood",
  "stick", "bamboo", "kelp_block", "scaffolding", "slab", "fence", "boat",
];

function normalizedKind(kind: string | undefined): string {
  return (kind ?? "container").replace(/[^a-z]/gi, "").toLowerCase();
}

function itemName(item: InventoryItem | null | undefined): string {
  return item ? formatItemLabel(item) : "空";
}

function asOptions(value: unknown): StationOption[] {
  if (Array.isArray(value)) return value as StationOption[];
  if (value && typeof value === "object" && Array.isArray((value as { offers?: unknown }).offers)) {
    return (value as { offers: StationOption[] }).offers;
  }
  return [];
}

function parseRecipes(value: unknown): Recipe[] {
  if (!value || typeof value !== "object") return [];
  const recipes = (value as { recipes?: unknown }).recipes;
  return Array.isArray(recipes) ? (recipes as Recipe[]) : [];
}

function slotKindLabel(name: string | undefined, fallback: string): string {
  if (!name) return fallback;
  const key = name.replace(/Container$/i, "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  const labels: Record<string, string> = {
    "level entity": "保管スロット",
    "furnace ingredient": "材料",
    "furnace fuel": "燃料",
    "furnace result": "完成品",
    "crafting input": "クラフト素材",
    "created output": "クラフト結果",
    "brewing stand input": "醸造材料",
    "brewing stand result": "ポーション",
    "brewing stand fuel": "燃料",
    "enchanting input": "エンチャント対象",
    "enchanting material": "ラピスラズリ",
    "anvil input": "金床の素材",
    "anvil material": "修理素材",
    "grindstone input": "砥石のアイテム",
    "grindstone additional": "砥石の素材",
    "stonecutter input": "石切台の素材",
    "smithing table input": "鍛冶テンプレート",
    "smithing table material": "鍛冶素材",
    "smithing table template": "鍛冶装備",
    "loom input": "旗",
    "loom dye": "染料",
    "loom material": "模様",
    "trade ingredient 1": "支払い",
    "trade ingredient 2": "追加支払い",
    "trade result": "商品",
  };
  return labels[key] ?? fallback;
}

function isLikelyFuel(item: InventoryItem | null | undefined): boolean {
  const name = (item?.name ?? item?.block_name ?? "").toLowerCase();
  return FUEL_KEYWORDS.some((kw) => name.includes(kw));
}

function canCraftRecipe(recipe: Recipe, inventoryCounts: Map<string, number>): boolean {
  const needed = new Map<string, number>();
  for (const ing of recipe.ingredients) {
    if (ing.empty) continue;
    if (!ing.item) return true; // Tag-based ingredient; let server validate.
    const key = ing.item.replace(/^minecraft:/, "").toLowerCase();
    needed.set(key, (needed.get(key) ?? 0) + (ing.count ?? 1));
  }
  for (const [key, count] of needed) {
    if ((inventoryCounts.get(key) ?? 0) < count) return false;
  }
  return true;
}

export function ContainerDialog({
  container,
  inventory,
  disabled,
  onClose,
  onTransfer,
  onCraft,
  onStation,
  onListRecipes,
}: {
  container: OpenContainerInfo | null | undefined;
  inventory: PlayerInventory | null | undefined;
  disabled: boolean;
  onClose: () => void;
  onTransfer: (inventorySlot: number, containerSlot: number, toContainer: boolean, count: number) => Promise<boolean>;
  onCraft: (command: Extract<Command, { op: "craft" }>) => Promise<boolean>;
  onStation: (command: Extract<Command, { op: "use_station" }>) => Promise<boolean>;
  onListRecipes: () => Promise<unknown>;
}) {
  const isOpen = Boolean(container?.open);
  const kind = normalizedKind(container?.kind);
  const isWorkbench = kind === "workbench" || kind === "craftingtable";
  const isFurnace = kind === "furnace" || kind === "blastfurnace" || kind === "smoker";
  const isBrewing = kind === "brewingstand";
  const isRecipeStation = kind === "stonecutter" || kind === "smithingtable";
  const title = KIND_LABELS[kind] ?? (container?.kind ? container.kind.replace(/([a-z])([A-Z])/g, "$1 $2") : "コンテナ");
  const containerSlots = container?.slots ?? [];
  const uiSlots = useMemo(
    () => new Map((container?.ui_slots ?? []).map((slot) => [slot.slot, slot])),
    [container?.ui_slots],
  );
  const containerSlotCount = Math.max(containerSlots.length, ...Array.from(uiSlots.keys(), (slot) => slot + 1), 0);
  const containerItem = (slot: number) => containerSlots[slot] ?? uiSlots.get(slot)?.item ?? null;
  const [picked, setPicked] = useState<PickedSlot>(null);
  const [moveMode, setMoveMode] = useState<"stack" | "one">("stack");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipesLoaded, setRecipesLoaded] = useState(false);
  const [recipeQuery, setRecipeQuery] = useState("");
  const [craftableOnly, setCraftableOnly] = useState(false);
  const [recipeBusy, setRecipeBusy] = useState(false);
  const [stationName, setStationName] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setPicked(null);
    setMessage("");
    setRecipes([]);
    setRecipesLoaded(false);
    setRecipeBusy(false);
    setRecipeQuery("");
    setStationName("");
  }, [container?.id, isOpen]);

  useEffect(() => {
    if (!isOpen || (!isWorkbench && !isRecipeStation) || recipesLoaded || recipeBusy) return;
    let active = true;
    setRecipeBusy(true);
    void onListRecipes().then((result) => {
      if (active) {
        setRecipes(parseRecipes(result));
        setRecipesLoaded(true);
      }
    }).catch((error: unknown) => {
      if (active) {
        setRecipesLoaded(true);
        setMessage(error instanceof Error ? error.message : "レシピを読み込めませんでした");
      }
    }).finally(() => {
      if (active) setRecipeBusy(false);
    });
    return () => { active = false; };
  }, [isOpen, isWorkbench, isRecipeStation, recipesLoaded, recipeBusy, onListRecipes]);

  const inventorySlots = inventory?.slots ?? [];
  const inventoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of inventorySlots) {
      if (!item) continue;
      const key = (item.name ?? item.block_name ?? "").replace(/^minecraft:/, "").toLowerCase();
      if (key) counts.set(key, (counts.get(key) ?? 0) + item.count);
    }
    return counts;
  }, [inventorySlots]);

  const recipeResults = useMemo(() => {
    const query = recipeQuery.trim().toLowerCase();
    return recipes.filter((recipe) => {
      if (isWorkbench && !["", "inventory", "crafting_table"].includes(recipe.recipe_tag)) return false;
      if (craftableOnly && !canCraftRecipe(recipe, inventoryCounts)) return false;
      const output = recipe.outputs[0]?.name ?? recipe.recipe_id;
      return !query || output.toLowerCase().includes(query) || recipe.recipe_id.toLowerCase().includes(query);
    }).slice(0, 50);
  }, [recipes, recipeQuery, isWorkbench, craftableOnly, inventoryCounts]);

  const knownStationSlots = STATION_SLOTS[kind];

  const executeTransfer = async (
    inventorySlot: number,
    containerSlot: number,
    toContainer: boolean,
    count: number,
  ) => {
    setActionBusy(true);
    setMessage("");
    try {
      const ok = await onTransfer(inventorySlot, containerSlot, toContainer, count);
      if (!ok) setMessage("アイテムを移動できませんでした。スロットや接続状態を確認してください。");
      setPicked(null);
    } finally {
      setActionBusy(false);
    }
  };

  const quickTransfer = async (area: "inventory" | "container", slot: number, item: InventoryItem, oneOnly: boolean) => {
    const count = oneOnly ? 1 : Math.min(item.count, 255);
    if (area === "container") {
      // Find matching stack or first empty inventory slot
      const matching = inventorySlots.findIndex((inv) => inv && inv.name === item.name && inv.count < 64);
      const empty = inventorySlots.findIndex((inv) => !inv);
      const target = matching >= 0 ? matching : empty;
      if (target < 0) {
        setMessage("インベントリに空きスロットがありません。");
        return;
      }
      await executeTransfer(target, slot, false, count);
      return;
    }

    // Inventory -> Container
    let candidateSlots: number[];
    if (isFurnace) {
      candidateSlots = isLikelyFuel(item) ? [1, 0] : [0, 1];
    } else if (isBrewing) {
      const name = (item.name ?? "").toLowerCase();
      if (name.includes("blaze_powder")) candidateSlots = [4];
      else if (name.includes("potion") || name.includes("glass_bottle")) candidateSlots = [1, 2, 3];
      else candidateSlots = [0];
    } else if (knownStationSlots) {
      candidateSlots = knownStationSlots.filter((s) => s.slot !== 50).map((s) => s.slot);
    } else {
      candidateSlots = Array.from({ length: containerSlotCount }, (_, i) => i);
    }

    const matching = candidateSlots.find((s) => {
      const existing = containerItem(s);
      return existing && existing.name === item.name && existing.count < 64;
    });
    const empty = candidateSlots.find((s) => !containerItem(s));
    const target = matching ?? empty;
    if (target === undefined) {
      setMessage("移動先の空きスロットがありません。");
      return;
    }
    await executeTransfer(slot, target, true, count);
  };

  const handleSlot = async (
    area: "inventory" | "container",
    slot: number,
    item: InventoryItem | null | undefined,
    event?: MouseEvent<HTMLButtonElement>,
  ) => {
    if (disabled || actionBusy) return;
    if (event?.shiftKey && item) {
      await quickTransfer(area, slot, item, false);
      return;
    }
    const oneClick = event?.button === 2;
    if (!picked) {
      if (item) {
        if (oneClick) {
          await quickTransfer(area, slot, item, true);
        } else {
          setPicked({ area, slot });
        }
      }
      return;
    }
    if (picked.area === area) {
      setPicked(item ? { area, slot } : null);
      return;
    }
    const sourceItem = picked.area === "inventory"
      ? inventory?.slots[picked.slot]
      : containerItem(picked.slot);
    if (!sourceItem) {
      setPicked(null);
      return;
    }
    if (item && item.name !== sourceItem.name) {
      setPicked({ area, slot });
      return;
    }
    const count = oneClick || moveMode === "one" ? 1 : Math.min(sourceItem.count, 255);
    const toContainer = picked.area === "inventory";
    await executeTransfer(
      toContainer ? picked.slot : slot,
      toContainer ? slot : picked.slot,
      toContainer,
      count,
    );
  };

  const renderSlot = (area: "inventory" | "container", slot: number, item: InventoryItem | null | undefined, label: string) => {
    const selected = picked?.area === area && picked.slot === slot;
    const name = itemName(item);
    return (
      <button
        key={`${area}-${slot}`}
        type="button"
        className="ore-inv-slot ore-container-slot"
        data-picked={selected}
        disabled={disabled || actionBusy || Boolean(container?.transfer_pending)}
        aria-pressed={selected}
        aria-label={`${label}、スロット ${slot + 1}: ${name}${item ? ` ×${item.count}` : ""}`}
        title={`${label} (Shift+クリックで即時移動 / 右クリックで1個移動): ${item ? `${name} ×${item.count}${formatDurabilitySuffix(item)}` : "空"}`}
        onClick={(e) => void handleSlot(area, slot, item, e)}
        onContextMenu={(e) => {
          e.preventDefault();
          void handleSlot(area, slot, item, e);
        }}
      >
        {item && <>
          <ItemIcon key={`${item.runtime_id}:${item.name}:${item.block_name}`} item={item} name={name} />
          {item.count > 1 && <span className="ore-hotbar-count">{item.count}</span>}
          <ItemDurabilityBar item={item} />
        </>}
      </button>
    );
  };

  const propsMap = container?.properties ?? {};
  const propNum = (id: number) => Number(propsMap[String(id)] ?? 0);

  // Furnace progress calculations (Bedrock ContainerSetDataPacket IDs)
  const furnaceCookMax = kind === "furnace" ? 200 : 100;
  const furnaceCookTicks = Math.max(0, propNum(0));
  const furnaceLitTime = Math.max(0, propNum(1));
  const furnaceLitDuration = Math.max(0, propNum(2));
  const furnaceStoredXp = Math.max(0, propNum(3));
  const furnaceCookPct = Math.min(100, Math.round((furnaceCookTicks / furnaceCookMax) * 100));
  const furnaceFuelPct = furnaceLitDuration > 0
    ? Math.min(100, Math.round((furnaceLitTime / furnaceLitDuration) * 100))
    : 0;

  // Brewing stand progress (property 0 = brew time 400..0, 1 = fuel amount 0..20, 2 = fuel total 20)
  const brewTime = Math.max(0, propNum(0));
  const brewPct = brewTime > 0 ? Math.min(100, Math.round(((400 - brewTime) / 400) * 100)) : 0;
  const brewFuel = Math.max(0, propNum(1));
  const brewFuelMax = Math.max(1, propNum(2) || 20);
  const brewFuelPct = Math.min(100, Math.round((brewFuel / brewFuelMax) * 100));

  const renderStorageGrid = () => {
    const storageCount = containerSlotCount;
    if (storageCount === 0) {
      return <div className="ore-container-empty">コンテナのスロットを待機中...</div>;
    }
    const cols = kind === "hopper" ? 5 : (kind === "dropper" || kind === "dispenser") ? 3 : 9;
    return (
      <div
        className="ore-container-storage-grid"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: storageCount }, (_, slot) =>
          renderSlot(
            "container",
            slot,
            containerItem(slot),
            slotKindLabel(uiSlots.get(slot)?.container_name, `保管スロット ${slot + 1}`),
          ),
        )}
      </div>
    );
  };

  const renderWorkstationSlots = () => {
    const defs = knownStationSlots ?? [];
    const inputDefs = defs.filter((d) => d.slot !== 50);
    const resultDef = defs.find((d) => d.slot === 50);
    return (
      <div className="ore-station-flow">
        <div className="ore-container-machine-slots">
          {inputDefs.map(({ slot, label }) => (
            <div className="ore-container-machine-slot" key={slot}>
              <span className="ore-container-slot-label">{label}</span>
              {renderSlot("container", slot, containerItem(slot), label)}
            </div>
          ))}
        </div>
        {resultDef && (
          <>
            <span className="ore-station-arrow" aria-hidden="true">➜</span>
            <div className="ore-container-machine-slot">
              <span className="ore-container-slot-label">{resultDef.label}</span>
              {renderSlot("container", resultDef.slot, containerItem(resultDef.slot), resultDef.label)}
            </div>
          </>
        )}
      </div>
    );
  };

  const stationRecipes = recipes.filter((recipe) => {
    const tag = recipe.recipe_tag.toLowerCase();
    return kind === "stonecutter" ? tag.includes("stonecutter") : kind === "smithingtable" && tag.includes("smithing");
  });
  const firstEmptySlot = inventorySlots.findIndex((item) => !item);
  const stationAction = kind === "enchantment" ? "enchant"
    : kind === "grindstone" ? "grindstone"
      : kind === "stonecutter" ? "stonecutter"
        : kind === "smithingtable" ? "smithing"
          : kind === "trade" ? "trade"
            : kind === "anvil" ? "anvil"
              : kind === "loom" ? "loom"
                : null;
  const options = asOptions(container?.options);

  const runStation = async (option?: StationOption) => {
    if (!stationAction || firstEmptySlot < 0 || disabled || actionBusy) return;
    setActionBusy(true);
    setMessage("");
    try {
      const ok = await onStation({
        op: "use_station",
        action: stationAction,
        destination_slot: firstEmptySlot,
        ...(typeof option?.id === "number" ? { option_id: option.id } : {}),
        ...(stationAction === "anvil" && stationName.trim() ? { name: stationName.trim() } : {}),
        ...(stationAction === "loom" && stationName.trim() ? { name: stationName.trim() } : {}),
      });
      if (!ok) setMessage("ステーションの操作に失敗しました。必要な素材と空きスロットを確認してください。");
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <OreDialog
      open={isOpen}
      title={title}
      onClose={() => {
        setPicked(null);
        onClose();
      }}
    >
      <div className="ore-container-dialog">
        <div className="ore-container-toolbar">
          <p className="ore-container-instructions" aria-live="polite">
            {container?.transfer_pending
              ? "アイテム移動をサーバーに確認中..."
              : picked
                ? `${picked.area === "inventory" ? "インベントリ" : title}のスロット ${picked.slot + 1} を選択中 — 移動先を選択`
                : "クリックで選択 / Shift+クリックで即時移動 / 右クリックで1個移動"}
          </p>
          <div className="ore-container-move-mode" aria-label="移動数">
            <button type="button" aria-pressed={moveMode === "one"} onClick={() => setMoveMode("one")}>1個</button>
            <button type="button" aria-pressed={moveMode === "stack"} onClick={() => setMoveMode("stack")}>全て</button>
          </div>
        </div>

        {/* Crafting Table (3x3 + Arrow + Result + Recipe Book) */}
        {isWorkbench && (
          <section className="ore-container-section" aria-labelledby="ore-crafting-heading">
            <div className="ore-container-section-heading">
              <h3 id="ore-crafting-heading">作業台クラフト</h3>
              <span>3 × 3</span>
            </div>
            <div className="ore-workbench-layout">
              <div className="ore-container-crafting-grid">
                {STATION_SLOTS.workbench.map(({ slot, label }) =>
                  renderSlot("container", slot, containerItem(slot), label),
                )}
              </div>
              <span className="ore-station-arrow" aria-hidden="true">➜</span>
              <div className="ore-container-machine-slot">
                <span className="ore-container-slot-label">完成品</span>
                {renderSlot("container", 50, containerItem(50), "クラフト結果")}
              </div>
            </div>
            <div className="ore-container-recipe-panel">
              <div className="ore-recipe-controls">
                <label className="ore-container-search">
                  <span>レシピ検索</span>
                  <input value={recipeQuery} onChange={(event) => setRecipeQuery(event.target.value)} placeholder="アイテム名 (例: pickaxe, torch)" />
                </label>
                <label className="ore-recipe-filter-toggle">
                  <input
                    type="checkbox"
                    checked={craftableOnly}
                    onChange={(event) => setCraftableOnly(event.target.checked)}
                  />
                  <span>作成可能のみ</span>
                </label>
              </div>
              {recipeBusy ? <p className="ore-container-muted">レシピを読み込み中...</p> : recipeResults.length === 0 ? (
                <p className="ore-container-muted">{recipes.length ? "一致するレシピがありません" : "サーバーからレシピを取得できませんでした"}</p>
              ) : (
                <div className="ore-container-recipe-list">
                  {recipeResults.map((recipe) => {
                    const output = recipe.outputs[0];
                    const outputName = output?.name?.replace(/^minecraft:/, "") ?? recipe.recipe_id;
                    const ingSummary = recipe.ingredients
                      .filter((i) => !i.empty && (i.item || i.tag))
                      .map((i) => (i.item ?? i.tag ?? "").replace(/^minecraft:/, ""))
                      .slice(0, 4)
                      .join(", ");
                    return (
                      <div className="ore-container-recipe" key={recipe.recipe_network_id}>
                        <div>
                          <strong>{outputName}</strong>
                          <small>
                            ×{output?.count ?? 1} · {recipe.grid_size}×{recipe.grid_size}
                            {ingSummary ? ` · ${ingSummary}` : ""}
                          </small>
                        </div>
                        <div className="ore-recipe-actions">
                          <OreButton size="sm" disabled={disabled || actionBusy} onClick={() => {
                            setActionBusy(true);
                            void onCraft({ op: "craft", recipe_network_id: recipe.recipe_network_id, count: 1 })
                              .then((ok) => { if (!ok) setMessage("クラフトできませんでした。材料を確認してください。"); })
                              .finally(() => setActionBusy(false));
                          }}>1個</OreButton>
                          <OreButton size="sm" disabled={disabled || actionBusy} onClick={() => {
                            setActionBusy(true);
                            void onCraft({ op: "craft", recipe_network_id: recipe.recipe_network_id, count: 8 })
                              .then((ok) => { if (!ok) setMessage("クラフトできませんでした。材料を確認してください。"); })
                              .finally(() => setActionBusy(false));
                          }}>×8</OreButton>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Furnace / Blast Furnace / Smoker */}
        {isFurnace && (
          <section className="ore-container-section" aria-labelledby="ore-furnace-heading">
            <div className="ore-container-section-heading">
              <h3 id="ore-furnace-heading">{title}</h3>
              <span>{furnaceStoredXp > 0 ? `蓄積XP: ${furnaceStoredXp}` : container?.position?.join(", ")}</span>
            </div>
            <div className="ore-furnace-layout">
              <div className="ore-furnace-left">
                <div className="ore-container-machine-slot">
                  <span className="ore-container-slot-label">材料</span>
                  {renderSlot("container", 0, containerItem(0), "材料")}
                </div>
                <div className="ore-furnace-flame" aria-label={`燃焼残量 ${furnaceFuelPct}%`}>
                  <div className="ore-progress-track ore-progress-flame">
                    <div className="ore-progress-fill" style={{ width: `${furnaceFuelPct}%` }} />
                  </div>
                  <small>🔥 {furnaceFuelPct}%</small>
                </div>
                <div className="ore-container-machine-slot">
                  <span className="ore-container-slot-label">燃料</span>
                  {renderSlot("container", 1, containerItem(1), "燃料")}
                </div>
              </div>
              <div className="ore-furnace-arrow" aria-label={`製錬進捗 ${furnaceCookPct}%`}>
                <div className="ore-progress-track ore-progress-cook">
                  <div className="ore-progress-fill" style={{ width: `${furnaceCookPct}%` }} />
                </div>
                <small>➜ {furnaceCookPct}%</small>
              </div>
              <div className="ore-container-machine-slot">
                <span className="ore-container-slot-label">完成品</span>
                {renderSlot("container", 2, containerItem(2), "完成品")}
              </div>
            </div>
          </section>
        )}

        {/* Brewing Stand */}
        {isBrewing && (
          <section className="ore-container-section" aria-labelledby="ore-brewing-heading">
            <div className="ore-container-section-heading">
              <h3 id="ore-brewing-heading">醸造台</h3>
              <span>醸造 {brewPct}% · 燃料 {brewFuelPct}%</span>
            </div>
            <div className="ore-brewing-layout">
              <div className="ore-brewing-top">
                <div className="ore-container-machine-slot">
                  <span className="ore-container-slot-label">ブレイズパウダー</span>
                  {renderSlot("container", 4, containerItem(4), "ブレイズパウダー")}
                </div>
                <div className="ore-container-machine-slot">
                  <span className="ore-container-slot-label">材料</span>
                  {renderSlot("container", 0, containerItem(0), "材料")}
                </div>
                <div className="ore-brewing-bars">
                  <div className="ore-progress-track ore-progress-cook">
                    <div className="ore-progress-fill" style={{ width: `${brewPct}%` }} />
                  </div>
                  <div className="ore-progress-track ore-progress-flame">
                    <div className="ore-progress-fill" style={{ width: `${brewFuelPct}%` }} />
                  </div>
                </div>
              </div>
              <div className="ore-brewing-bottles">
                {[1, 2, 3].map((slot) => (
                  <div className="ore-container-machine-slot" key={slot}>
                    <span className="ore-container-slot-label">ポーション {slot}</span>
                    {renderSlot("container", slot, containerItem(slot), `ポーション ${slot}`)}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Other Workstations (Anvil, Enchantment, Grindstone, Stonecutter, Smithing, Loom, Trade) & Storage */}
        {!isWorkbench && !isFurnace && !isBrewing && (
          <section className="ore-container-section" aria-labelledby="ore-container-storage-heading">
            <div className="ore-container-section-heading">
              <h3 id="ore-container-storage-heading">{title}</h3>
              {container?.position && <span>{container.position.join(", ")}</span>}
            </div>
            {knownStationSlots ? renderWorkstationSlots() : renderStorageGrid()}
          </section>
        )}

        {stationAction && (
          <section className="ore-container-section" aria-labelledby="ore-station-action-heading">
            <div className="ore-container-section-heading"><h3 id="ore-station-action-heading">操作</h3></div>
            {stationAction === "anvil" && (
              <label className="ore-container-search">
                <span>新しい名前 (任意)</span>
                <input maxLength={50} value={stationName} onChange={(event) => setStationName(event.target.value)} placeholder="アイテム名を入力" />
              </label>
            )}
            {stationAction === "loom" && (
              <label className="ore-container-search">
                <span>模様 ID</span>
                <input value={stationName} onChange={(event) => setStationName(event.target.value)} placeholder="例: creeper, skull, flower" />
              </label>
            )}
            {options.length > 0 ? (
              <div className="ore-container-options">
                {options.map((option, index) => {
                  const trade = kind === "trade";
                  const label = trade
                    ? `${option.buy_a?.count ?? 0} ${option.buy_a?.name?.replace(/^minecraft:/, "") ?? ""}${option.buy_b?.name ? ` + ${option.buy_b.count ?? 0} ${option.buy_b.name.replace(/^minecraft:/, "")}` : ""} → ${option.sell?.count ?? 1} ${option.sell?.name?.replace(/^minecraft:/, "") ?? "商品"}`
                    : `${option.name ?? `選択肢 ${index + 1}`}${option.cost ? ` · Lv ${option.cost}` : ""}`;
                  return (
                    <OreButton
                      key={option.id ?? index}
                      size="sm"
                      disabled={disabled || actionBusy || firstEmptySlot < 0}
                      onClick={() => void runStation(option)}
                    >
                      {label}
                    </OreButton>
                  );
                })}
              </div>
            ) : stationRecipes.length > 0 ? (
              <div className="ore-container-options">
                {stationRecipes.slice(0, 40).map((recipe) => {
                  const output = recipe.outputs[0];
                  const label = `${output?.name?.replace(/^minecraft:/, "") ?? recipe.recipe_id} ×${output?.count ?? 1}`;
                  return (
                    <OreButton
                      key={recipe.recipe_network_id}
                      size="sm"
                      disabled={disabled || actionBusy || firstEmptySlot < 0}
                      onClick={() => void runStation({ id: recipe.recipe_network_id })}
                    >
                      {label}
                    </OreButton>
                  );
                })}
              </div>
            ) : (
              <OreButton
                size="sm"
                disabled={disabled || actionBusy || firstEmptySlot < 0 || (stationAction === "loom" && !stationName.trim())}
                onClick={() => void runStation()}
              >
                実行
              </OreButton>
            )}
          </section>
        )}

        <section className="ore-container-section" aria-labelledby="ore-player-inventory-heading">
          <div className="ore-container-section-heading"><h3 id="ore-player-inventory-heading">インベントリ</h3></div>
          {inventory ? <>
            <div className="ore-inv-grid" role="group" aria-label="持ち物">
              {Array.from({ length: 27 }, (_, i) => renderSlot("inventory", 9 + i, inventorySlots[9 + i], "持ち物"))}
            </div>
            <div className="ore-container-divider" />
            <div className="ore-inv-grid" role="group" aria-label="ホットバー">
              {Array.from({ length: 9 }, (_, i) => renderSlot("inventory", i, inventorySlots[i], "ホットバー"))}
            </div>
          </> : <p className="ore-container-muted">インベントリを待機中...</p>}
        </section>

        {message && <p className="ore-container-message" role="status">{message}</p>}
        {container?.transfer_pending && <p className="ore-container-muted">サーバーからの同期を待っています</p>}
      </div>
    </OreDialog>
  );
}
