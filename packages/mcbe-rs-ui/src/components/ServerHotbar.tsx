import { useState } from "react";
import type { InventoryItem, PlayerInventory } from "@mcbe-rs/api-types";
import { resolveAnyTexturePath } from "../lib/mc/blockVisuals";

export function formatItemLabel(item: InventoryItem): string {
  return (item.name ?? item.block_name ?? `ID ${item.runtime_id}`).replace(/^minecraft:/, "");
}

export function ItemIcon({ item, name }: { item: InventoryItem; name: string }) {
  const [failed, setFailed] = useState(false);
  const src = resolveAnyTexturePath(item.name, item.block_name);
  return src && !failed ? (
    <img alt="" width={24} height={24} src={src} onError={() => setFailed(true)} />
  ) : (
    <span aria-hidden="true" className="ore-hotbar-item-name">
      {name}
    </span>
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
        return (
          <button
            key={slot}
            type="button"
            className="ore-hotbar-slot"
            title={name}
            aria-label={`${slot + 1}: ${name}${item ? ` ×${item.count}` : ""}`}
            aria-pressed={inventory.selected === slot}
            data-selected={inventory.selected === slot}
            disabled={disabled}
            onClick={() => onSelect(slot)}
          >
            {item && (
              <>
                <ItemIcon key={`${item.runtime_id}:${item.name}:${item.block_name}`} item={item} name={name} />
                {item.count > 1 && (
                  <span className="ore-hotbar-count" aria-hidden="true">
                    {item.count}
                  </span>
                )}
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
