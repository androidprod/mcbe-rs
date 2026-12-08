import { useState, type ReactNode } from "react";
import type { InventoryItem, PlayerInventory } from "@mcbe-rs/api-types";
import { AIR, blockByName, itemTexturePath } from "../lib/mc/blocks";
import { isCatalogBlockName, resolveAnyTexturePath, resolveBlockVisual } from "../lib/mc/blockVisuals";

const VANILLA_MAX_DURABILITY: Record<string, number> = {
  // Helmets / Chestplates / Leggings / Boots
  leather_helmet: 55, leather_chestplate: 80, leather_leggings: 75, leather_boots: 65,
  chainmail_helmet: 165, chainmail_chestplate: 240, chainmail_leggings: 225, chainmail_boots: 195,
  iron_helmet: 165, iron_chestplate: 240, iron_leggings: 225, iron_boots: 195,
  golden_helmet: 77, golden_chestplate: 112, golden_leggings: 105, golden_boots: 91,
  diamond_helmet: 363, diamond_chestplate: 528, diamond_leggings: 495, diamond_boots: 429,
  netherite_helmet: 407, netherite_chestplate: 592, netherite_leggings: 555, netherite_boots: 481,
  turtle_helmet: 275,
  elytra: 432,
  shield: 336,
  // Swords & tools
  wooden_sword: 59, wooden_pickaxe: 59, wooden_axe: 59, wooden_shovel: 59, wooden_hoe: 59,
  stone_sword: 131, stone_pickaxe: 131, stone_axe: 131, stone_shovel: 131, stone_hoe: 131,
  iron_sword: 250, iron_pickaxe: 250, iron_axe: 250, iron_shovel: 250, iron_hoe: 250,
  golden_sword: 32, golden_pickaxe: 32, golden_axe: 32, golden_shovel: 32, golden_hoe: 32,
  diamond_sword: 1561, diamond_pickaxe: 1561, diamond_axe: 1561, diamond_shovel: 1561, diamond_hoe: 1561,
  netherite_sword: 2031, netherite_pickaxe: 2031, netherite_axe: 2031, netherite_shovel: 2031, netherite_hoe: 2031,
  // Ranged & utility
  bow: 384,
  crossbow: 465,
  trident: 250,
  mace: 500,
  flint_and_steel: 64,
  shears: 238,
  fishing_rod: 384,
  carrot_on_a_stick: 25,
  warped_fungus_on_a_stick: 100,
  brush: 64,
};

export function itemDurabilityInfo(
  item: InventoryItem | null | undefined,
): { remaining: number; max: number; pct: number; damaged: boolean } | null {
  if (!item) return null;
  const clean = item.name?.replace(/^minecraft:/, "") ?? "";
  const max =
    typeof item.max_damage === "number" && item.max_damage > 0
      ? item.max_damage
      : (VANILLA_MAX_DURABILITY[clean] ?? 0);
  if (max <= 0) return null;
  const damage = typeof item.damage === "number" && item.damage > 0 ? item.damage : 0;
  const remaining = Math.max(0, max - damage);
  const pct = Math.max(0, Math.min(100, Math.round((remaining / max) * 100)));
  return { remaining, max, pct, damaged: damage > 0 };
}

export function formatDurabilitySuffix(item: InventoryItem | null | undefined): string {
  const info = itemDurabilityInfo(item);
  return info ? ` [耐久 ${info.remaining}/${info.max}]` : "";
}

export function ItemDurabilityBar({ item }: { item: InventoryItem | null | undefined }) {
  const info = itemDurabilityInfo(item);
  if (!info || !info.damaged) return null;
  const color = info.pct > 55 ? "#55ff55" : info.pct > 25 ? "#ffff55" : "#ff5555";
  return (
    <span className="ore-durability-bar" aria-hidden="true">
      <span className="ore-durability-bar__fill" style={{ width: `${info.pct}%`, background: color }} />
    </span>
  );
}

export function formatItemLabel(item: InventoryItem): string {
  return (item.name ?? item.block_name ?? `ID ${item.runtime_id}`).replace(/^minecraft:/, "");
}

const FLAT_ITEM_BLOCK_PATTERN =
  /(?:^bed$|_door|_bed|_sign|banner|cake|campfire|cauldron|brewing_stand|flower_pot|hopper|repeater|comparator|item_frame|candle|rail|torch|lantern|chain|sapling|flower|tulip|orchid|allium|poppy|dandelion|cornflower|lily|rose|fern|grass$|tallgrass|vine|ladder|web|sugar_cane|kelp|seagrass|coral_fan|lever|tripwire|button|pressure_plate|carpet|pane|bars|bell|painting|armor_stand)$/;

function blockTexUrl(tex: string): string {
  return `/mc-textures/blocks/${tex.split("/").map(encodeURIComponent).join("/")}.png`;
}

function resolveIsoBlockFaces(
  item: InventoryItem,
): { top: string; front: string; side: string; topTint?: string; sideTint?: string } | null {
  const candidate = item.block_name ?? item.name;
  if (!candidate) return null;
  const clean = candidate.replace(/^minecraft:/, "");
  if (!clean || clean === "air" || FLAT_ITEM_BLOCK_PATTERN.test(clean)) return null;
  const isKnownBlock = Boolean(item.block_name) || blockByName(candidate) !== AIR || isCatalogBlockName(candidate);
  if (!isKnownBlock) return null;
  const visual = resolveBlockVisual(candidate);
  if (!visual || visual.name === "air" || (visual.kind !== "cube" && visual.kind !== "boxes")) {
    return null;
  }
  const topTex = visual.faceTextures[0] || visual.textures[0];
  // Use north/south front face so chests & furnaces show their front latch/face on the left face
  const frontTex = visual.faceTextures[3] || visual.faceTextures[2] || visual.textures[1] || topTex;
  const sideTex = visual.faceTextures[4] || visual.textures[1] || topTex;
  if (!topTex || !frontTex || !sideTex) return null;

  const tintCss = visual.tint
    ? `rgb(${visual.tint[0]}, ${visual.tint[1]}, ${visual.tint[2]})`
    : undefined;
  const tintOnlyTop = clean === "grass_block" || clean === "grass";
  return {
    top: blockTexUrl(topTex),
    front: blockTexUrl(frontTex),
    side: blockTexUrl(sideTex),
    topTint: tintCss,
    sideTint: tintOnlyTop ? undefined : tintCss,
  };
}

export function ItemIcon({ item, name }: { item: InventoryItem; name: string }) {
  const isoFaces = resolveIsoBlockFaces(item);
  const primary = resolveAnyTexturePath(item.name, item.block_name);
  const fallback = itemTexturePath(item.name, item.block_name);
  const [isoFailed, setIsoFailed] = useState(false);
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  if (isoFaces && !isoFailed) {
    return (
      <span className="ore-iso-block" aria-hidden="true">
        <span className="ore-iso-block__cube">
          <span
            className="ore-iso-block__face ore-iso-block__face--top"
            style={{
              backgroundImage: `url("${isoFaces.top}")`,
              ...(isoFaces.topTint ? { backgroundColor: isoFaces.topTint, backgroundBlendMode: "multiply" } : {}),
            }}
          />
          <span
            className="ore-iso-block__face ore-iso-block__face--left"
            style={{
              backgroundImage: `url("${isoFaces.front}")`,
              ...(isoFaces.sideTint ? { backgroundColor: isoFaces.sideTint, backgroundBlendMode: "multiply" } : {}),
            }}
          />
          <span
            className="ore-iso-block__face ore-iso-block__face--right"
            style={{
              backgroundImage: `url("${isoFaces.side}")`,
              ...(isoFaces.sideTint ? { backgroundColor: isoFaces.sideTint, backgroundBlendMode: "multiply" } : {}),
            }}
          />
        </span>
        {/* Preload probe to fall back cleanly if a block texture is missing */}
        <img
          alt=""
          src={isoFaces.front}
          style={{ display: "none" }}
          onError={() => setIsoFailed(true)}
        />
      </span>
    );
  }

  const src = stage === 0 ? primary : stage === 1 && fallback && fallback !== primary ? fallback : null;
  return src ? (
    <img
      alt=""
      width={28}
      height={28}
      src={src}
      onError={() => setStage((s) => (s === 0 && fallback && fallback !== primary ? 1 : 2))}
    />
  ) : (
    <span aria-hidden="true" className="ore-hotbar-item-name">
      {name}
    </span>
  );
}

export function HotbarSlot({ slot, name, selected, disabled, onSelect, children }: {
  slot: number;
  name: string;
  selected: boolean;
  disabled?: boolean;
  onSelect: (slot: number) => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className="ore-hotbar-slot"
      style={{ backgroundImage: `url("/mc-textures/ui/hotbar_${slot}.png")` }}
      title={name} aria-label={`${slot + 1}: ${name}`} aria-pressed={selected}
      disabled={disabled} onClick={() => onSelect(slot)}>
      {children}
    </button>
  );
}

export function ServerHotbar({
  inventory,
  onSelect,
  disabled,
}: {
  inventory: PlayerInventory;
  onSelect: (slot: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="ore-hotbar ore-hotbar--server" role="group" aria-label="サーバーのホットバー">
      {Array.from({ length: 9 }, (_, slot) => {
        const item = inventory.slots[slot];
        const name = item ? formatItemLabel(item) : "空";
        const label = item
          ? `${name}${item.count > 1 ? ` ×${item.count}` : ""}${formatDurabilitySuffix(item)}`
          : name;
        return (
          <HotbarSlot
            key={slot}
            slot={slot}
            name={label}
            selected={inventory.selected === slot}
            disabled={disabled}
            onSelect={onSelect}
          >
            {item && (
              <>
                <ItemIcon key={`${item.runtime_id}:${item.name}:${item.block_name}`} item={item} name={name} />
                {item.count > 1 && (
                  <span className="ore-hotbar-count" aria-hidden="true">
                    {item.count}
                  </span>
                )}
                <ItemDurabilityBar item={item} />
              </>
            )}
          </HotbarSlot>
        );
      })}
    </div>
  );
}
