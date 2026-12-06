import { useEffect, useMemo, useState } from "react";
import type {
  Command,
  InventoryItem,
  OpenContainerInfo,
  PlayerInventory,
} from "@mcbe-rs/api-types";
import { ItemIcon, formatItemLabel } from "./ServerHotbar";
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

const STATION_SLOTS: Record<string, Array<{ slot: number; label: string }>> = {
  workbench: Array.from({ length: 9 }, (_, i) => ({ slot: 32 + i, label: `作業台 ${i + 1}` })),
  furnace: ["材料", "燃料", "完成品"].map((label, slot) => ({ slot, label })),
  blastfurnace: ["材料", "燃料", "完成品"].map((label, slot) => ({ slot, label })),
  smoker: ["材料", "燃料", "完成品"].map((label, slot) => ({ slot, label })),
  brewingstand: ["材料", "ポーション", "ポーション", "ポーション", "ブレイズパウダー"].map((label, slot) => ({ slot, label })),
  anvil: [{ slot: 1, label: "修理・名前変更" }, { slot: 2, label: "素材" }, { slot: 50, label: "結果" }],
  enchantment: [{ slot: 14, label: "エンチャント対象" }, { slot: 15, label: "ラピスラズリ" }, { slot: 50, label: "結果" }],
  grindstone: [{ slot: 16, label: "アイテム" }, { slot: 17, label: "素材" }, { slot: 50, label: "結果" }],
  stonecutter: [{ slot: 3, label: "材料" }, { slot: 50, label: "結果" }],
  smithingtable: [{ slot: 51, label: "装備" }, { slot: 52, label: "素材" }, { slot: 53, label: "テンプレート" }, { slot: 50, label: "結果" }],
  loom: [{ slot: 9, label: "旗" }, { slot: 10, label: "染料" }, { slot: 11, label: "模様" }, { slot: 50, label: "結果" }],
  trade: [{ slot: 4, label: "支払い" }, { slot: 5, label: "追加支払い" }, { slot: 50, label: "商品" }],
};

const KIND_LABELS: Record<string, string> = {
  container: "チェスト",
  chest: "チェスト",
  trappedchest: "トラップチェスト",
  enderchest: "エンダーチェスト",
  barrel: "樽",
  shulkerbox: "シュルカーボックス",
  workbench: "作業台",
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
  return Array.isArray(recipes) ? recipes as Recipe[] : [];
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
  const isWorkbench = kind === "workbench";
  const isRecipeStation = kind === "stonecutter" || kind === "smithingtable";
  const title = KIND_LABELS[kind] ?? (container?.kind ? container.kind.replace(/([a-z])([A-Z])/g, "$1 $2") : "コンテナ");
  const containerSlots = container?.slots ?? [];
  const uiSlots = useMemo(() => new Map((container?.ui_slots ?? []).map((slot) => [slot.slot, slot])), [container?.ui_slots]);
  const containerSlotCount = Math.max(containerSlots.length, ...Array.from(uiSlots.keys(), (slot) => slot + 1), 0);
  const containerItem = (slot: number) => containerSlots[slot] ?? uiSlots.get(slot)?.item ?? null;
  const [picked, setPicked] = useState<PickedSlot>(null);
  const [moveMode, setMoveMode] = useState<"stack" | "one">("stack");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipesLoaded, setRecipesLoaded] = useState(false);
  const [recipeQuery, setRecipeQuery] = useState("");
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
  }, [isOpen, isWorkbench, isRecipeStation, recipesLoaded, onListRecipes]);

  const recipeResults = useMemo(() => {
    const query = recipeQuery.trim().toLowerCase();
    return recipes.filter((recipe) => {
      if (isWorkbench && !["", "inventory", "crafting_table"].includes(recipe.recipe_tag)) return false;
      const output = recipe.outputs[0]?.name ?? recipe.recipe_id;
      return !query || output.toLowerCase().includes(query) || recipe.recipe_id.toLowerCase().includes(query);
    }).slice(0, 40);
  }, [recipes, recipeQuery, isWorkbench]);

  const handleSlot = async (area: "inventory" | "container", slot: number, item: InventoryItem | null | undefined) => {
    if (disabled || actionBusy) return;
    if (!picked) {
      if (item) setPicked({ area, slot });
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
    setActionBusy(true);
    setMessage("");
    try {
      const count = moveMode === "one" ? 1 : Math.min(sourceItem.count, 255);
      const toContainer = picked.area === "inventory";
      const ok = await onTransfer(
        toContainer ? picked.slot : slot,
        toContainer ? slot : picked.slot,
        toContainer,
        count,
      );
      if (!ok) setMessage("アイテムを移動できませんでした。スロットや接続状態を確認してください。");
      setPicked(null);
    } finally {
      setActionBusy(false);
    }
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
        title={`${label} ${slot + 1}: ${item ? `${name} ×${item.count}` : "空"}`}
        onClick={() => void handleSlot(area, slot, item)}
      >
        {item && <>
          <ItemIcon key={`${item.runtime_id}:${item.name}:${item.block_name}`} item={item} name={name} />
          {item.count > 1 && <span className="ore-hotbar-count">{item.count}</span>}
        </>}
      </button>
    );
  };

  const renderMachineSlots = () => {
    const custom = STATION_SLOTS[kind];
    const slots = custom?.filter(({ slot }) => slot < containerSlotCount)
      ?? Array.from({ length: containerSlotCount }, (_, slot) => ({ slot, label: slotKindLabel(uiSlots.get(slot)?.container_name, `保管スロット ${slot + 1}`) }));
    if (slots.length === 0) {
      return <div className="ore-container-empty">コンテナのスロットを待機中...</div>;
    }
    return (
      <div className={isWorkbench ? "ore-container-crafting-grid" : "ore-container-machine-slots"}>
        {slots.map(({ slot, label }) => (
          <div className="ore-container-machine-slot" key={slot}>
            <span className="ore-container-slot-label">{label}</span>
            {renderSlot("container", slot, containerItem(slot), label)}
          </div>
        ))}
      </div>
    );
  };

  const stationRecipes = recipes.filter((recipe) => {
    const tag = recipe.recipe_tag.toLowerCase();
    return kind === "stonecutter" ? tag.includes("stonecutter") : kind === "smithingtable" && tag.includes("smithing");
  });
  const inventorySlots = inventory?.slots ?? [];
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
  const properties = Object.entries(container?.properties ?? {});
  const isFurnace = ["furnace", "blastfurnace", "smoker"].includes(kind);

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
                ? `${picked.area === "inventory" ? "インベントリ" : title}のスロット ${picked.slot + 1} を選択中 — 反対側の移動先を選択`
                : "アイテムを選択してから、反対側の移動先を選択してください"}
          </p>
          <div className="ore-container-move-mode" aria-label="移動数">
            <button type="button" aria-pressed={moveMode === "one"} onClick={() => setMoveMode("one")}>1個</button>
            <button type="button" aria-pressed={moveMode === "stack"} onClick={() => setMoveMode("stack")}>全て</button>
          </div>
        </div>

        {isWorkbench && (
          <section className="ore-container-section" aria-labelledby="ore-crafting-heading">
            <div className="ore-container-section-heading">
              <h3 id="ore-crafting-heading">クラフト</h3>
              <span>3 × 3</span>
            </div>
            {renderMachineSlots()}
            {containerSlotCount > 50 && (
              <div className="ore-container-result-slot">
                <span>結果</span>
                {renderSlot("container", 50, containerItem(50), "クラフト結果")}
              </div>
            )}
            <div className="ore-container-recipe-panel">
              <label className="ore-container-search">
                <span>レシピを検索</span>
                <input value={recipeQuery} onChange={(event) => setRecipeQuery(event.target.value)} placeholder="アイテム名" />
              </label>
              {recipeBusy ? <p className="ore-container-muted">レシピを読み込み中...</p> : recipeResults.length === 0 ? (
                <p className="ore-container-muted">{recipes.length ? "一致するレシピがありません" : "サーバーからレシピを取得できませんでした"}</p>
              ) : (
                <div className="ore-container-recipe-list">
                  {recipeResults.map((recipe) => {
                    const output = recipe.outputs[0];
                    const outputName = output?.name?.replace(/^minecraft:/, "") ?? recipe.recipe_id;
                    return (
                      <div className="ore-container-recipe" key={recipe.recipe_network_id}>
                        <div>
                          <strong>{outputName}</strong>
                          <small>×{output?.count ?? 1} · {recipe.grid_size} × {recipe.grid_size}</small>
                        </div>
                        <OreButton size="sm" disabled={disabled || actionBusy || (recipe.grid_size > 2 && !isWorkbench)} onClick={() => {
                          setActionBusy(true);
                          void onCraft({ op: "craft", recipe_network_id: recipe.recipe_network_id, count: 1 })
                            .then((ok) => { if (!ok) setMessage("クラフトできませんでした。材料を確認してください。"); })
                            .finally(() => setActionBusy(false));
                        }}>作る</OreButton>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {!isWorkbench && (
          <section className="ore-container-section" aria-labelledby="ore-container-storage-heading">
            <div className="ore-container-section-heading">
              <h3 id="ore-container-storage-heading">{["furnace", "blastfurnace", "smoker"].includes(kind) ? "かまど" : title}</h3>
              {container?.position && <span>{container.position.join(", ")}</span>}
            </div>
            {renderMachineSlots()}
            {isFurnace && properties.length > 0 && (
              <div className="ore-container-progress" aria-label="かまどの状態">
                {properties.map(([property, value]) => <span key={property}>データ {property}: {value}</span>)}
              </div>
            )}
          </section>
        )}

        {stationAction && (options.length > 0 || stationRecipes.length > 0 || ["anvil", "grindstone", "loom"].includes(kind)) && (
          <section className="ore-container-section" aria-labelledby="ore-station-action-heading">
            <div className="ore-container-section-heading"><h3 id="ore-station-action-heading">操作</h3></div>
            {stationAction === "anvil" && <label className="ore-container-search"><span>新しい名前 (任意)</span><input maxLength={50} value={stationName} onChange={(event) => setStationName(event.target.value)} /></label>}
            {stationAction === "loom" && <label className="ore-container-search"><span>模様 ID</span><input value={stationName} onChange={(event) => setStationName(event.target.value)} placeholder="例えば: creeper" /></label>}
            {options.length > 0 ? (
              <div className="ore-container-options">
                {options.map((option, index) => {
                  const trade = kind === "trade";
                  const label = trade
                    ? `${option.buy_a?.count ?? 0} ${option.buy_a?.name?.replace(/^minecraft:/, "") ?? ""}${option.buy_b?.name ? ` + ${option.buy_b.count ?? 0} ${option.buy_b.name.replace(/^minecraft:/, "")}` : ""} → ${option.sell?.count ?? 1} ${option.sell?.name?.replace(/^minecraft:/, "") ?? "商品"}`
                    : `${option.name ?? `選択肢 ${index + 1}`}${option.cost ? ` · Lv ${option.cost}` : ""}`;
                  return <OreButton key={option.id ?? index} size="sm" disabled={disabled || actionBusy || firstEmptySlot < 0} onClick={() => void runStation(option)}>{label}</OreButton>;
                })}
              </div>
            ) : stationRecipes.length > 0 ? (
              <div className="ore-container-options">
                {stationRecipes.slice(0, 40).map((recipe) => {
                  const output = recipe.outputs[0];
                  const label = `${output?.name?.replace(/^minecraft:/, "") ?? recipe.recipe_id} ×${output?.count ?? 1}`;
                  return <OreButton key={recipe.recipe_network_id} size="sm" disabled={disabled || actionBusy || firstEmptySlot < 0} onClick={() => void runStation({ id: recipe.recipe_network_id })}>{label}</OreButton>;
                })}
              </div>
            ) : <OreButton size="sm" disabled={disabled || actionBusy || firstEmptySlot < 0 || (stationAction === "loom" && !stationName.trim())} onClick={() => void runStation()}>実行</OreButton>}
          </section>
        )}

        <section className="ore-container-section" aria-labelledby="ore-player-inventory-heading">
          <div className="ore-container-section-heading"><h3 id="ore-player-inventory-heading">インベントリ</h3></div>
          {inventory ? <>
            <div className="ore-inv-grid" role="group" aria-label="持ち物">{Array.from({ length: 27 }, (_, i) => renderSlot("inventory", 9 + i, inventorySlots[9 + i], "持ち物"))}</div>
            <div className="ore-container-divider" />
            <div className="ore-inv-grid" role="group" aria-label="ホットバー">{Array.from({ length: 9 }, (_, i) => renderSlot("inventory", i, inventorySlots[i], "ホットバー"))}</div>
          </> : <p className="ore-container-muted">インベントリを待機中...</p>}
        </section>

        {message && <p className="ore-container-message" role="status">{message}</p>}
        {container?.transfer_pending && <p className="ore-container-muted">サーバーからの同期を待っています</p>}
      </div>
    </OreDialog>
  );
}
