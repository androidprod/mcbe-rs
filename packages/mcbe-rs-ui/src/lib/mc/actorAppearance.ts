import type { RemoteActorPayload } from "@mcbe-rs/api-types";

export type Controller = {
  geometry?: string;
  textures?: string[];
  arrays?: { textures?: Record<string, string[]>; geometries?: Record<string, string[]> };
  part_visibility?: Record<string, string | boolean>[];
};

export type Appearance = {
  geometry: Record<string, string>;
  textures: Record<string, string>;
  layers?: (string | Record<string, string>)[];
  hitWidth?: number;
  hitHeight?: number;
  scale?: number;
};

export type ActorLayer = {
  geometry: string;
  texture: string;
  visibility: [string, boolean][];
};

type Queries = Record<string, number | boolean>;

export function isActorPartVisible(name: string, rules: ActorLayer["visibility"]): boolean {
  let visible = true;
  for (const [pattern, show] of rules) {
    const parts = pattern.toLowerCase().split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (new RegExp(`^${parts.join(".*")}$`, "i").test(name)) visible = show;
  }
  return visible;
}

function number(expression: string, queries: Queries): number | undefined {
  const key = expression.trim().toLowerCase().replace(/^q\./, "query.");
  if (key === "true" || key === "false") return Number(key === "true");
  if (/^-?\d+(\.\d+)?$/.test(key)) return Number(key);
  const comparison = /^(.+?)\s*(==|!=|>=|<=|>|<)\s*(.+)$/.exec(key);
  if (comparison) {
    const a = number(comparison[1], queries);
    const b = number(comparison[3], queries);
    if (a === undefined || b === undefined) return;
    switch (comparison[2]) {
      case "==": return Number(a === b);
      case "!=": return Number(a !== b);
      case ">=": return Number(a >= b);
      case "<=": return Number(a <= b);
      case ">": return Number(a > b);
      case "<": return Number(a < b);
    }
  }
  if (key.startsWith("!")) {
    const value = number(key.slice(1), queries);
    return value === undefined ? undefined : Number(!value);
  }
  if (Object.hasOwn(queries, key)) return Number(queries[key]);
}

function resolveAlias(
  expression: string | undefined,
  kind: "geometry" | "texture",
  arrays: Record<string, string[]> | undefined,
  queries: Queries,
  depth = 0,
): string | undefined {
  if (depth > 8 || !expression) return;
  const expr = expression.trim().toLowerCase();
  const ternary = /^([^?]+)\?([^?:]+):(.+)$/.exec(expr);
  if (ternary) {
    const value = number(ternary[1], queries);
    return resolveAlias(value ? ternary[2] : ternary[3], kind, arrays, queries, depth + 1);
  }
  const array = /^(array\.[\w.]+)\[([^\]]+)\]$/.exec(expr);
  if (array && arrays) {
    const entries = Object.entries(arrays).find(([label]) => label.toLowerCase() === array[1])?.[1];
    if (!entries?.length) return;
    const index = Math.max(0, Math.trunc(number(array[2], queries) ?? 0));
    return resolveAlias(entries[index % entries.length], kind, arrays, queries, depth + 1);
  }
  const alias = new RegExp(`^${kind}\\.([\\w.]+)$`).exec(expr);
  return alias?.[1];
}

export function actorLayers(
  definition: Appearance,
  controllers: Record<string, Controller>,
  actor: RemoteActorPayload,
): ActorLayer[] {
  const queries: Queries = {
    "query.variant": actor.variant ?? 0,
    "query.skin_id": actor.skin_id ?? 0,
    "query.mark_variant": actor.mark_variant ?? 0,
    "query.color": (actor.color_index ?? 0) / 255,
    "query.is_baby": !!actor.baby,
    "query.is_tamed": !!actor.tamed,
    "query.is_sheared": !!actor.sheared,
    "query.is_powered": !!actor.charged,
    "query.is_charged": !!actor.charged,
    "query.is_sitting": !!actor.sitting,
    "query.is_sneaking": !!actor.sneaking,
    "query.is_swimming": !!actor.swimming,
    "query.is_invisible": !!actor.invisible,
    "query.is_on_fire": !!actor.on_fire,
    "query.is_alive": actor.health !== 0,
    "query.death_ticks": actor.health === 0 ? 2 : 0,
    "query.is_saddled": !!actor.saddled,
    "query.has_cape": false,
    "query.has_player_skin": false,
    "v.index": actor.variant ?? 0,
  };
  const layers: ActorLayer[] = [];
  for (const entry of definition.layers ?? []) {
    const [key, condition] = typeof entry === "string" ? [entry, undefined] : Object.entries(entry)[0] ?? [];
    if (condition && !number(condition, queries)) continue;
    const controller = controllers[key];
    if (!controller) continue;
    const alias = resolveAlias(controller.geometry, "geometry", controller.arrays?.geometries, queries);
    const geometry = alias && definition.geometry[alias];
    if (!geometry) continue;
    const visibility: ActorLayer["visibility"] = [];
    for (const parts of controller.part_visibility ?? []) {
      for (const [part, value] of Object.entries(parts)) {
        const show = typeof value === "boolean" ? value : number(value, queries);
        if (show !== undefined) visibility.push([part, Boolean(show)]);
      }
    }
    for (const expression of controller.textures ?? []) {
      const alias = resolveAlias(expression, "texture", controller.arrays?.textures, queries);
      const texture = alias && definition.textures[alias];
      if (texture && !layers.some((layer) => layer.geometry === geometry && layer.texture === texture)) {
        layers.push({ geometry, texture, visibility });
      }
    }
  }
  if (layers.length) return layers;
  const geometry = definition.geometry.default ?? Object.values(definition.geometry)[0];
  const canonical = actorKind(actor.kind);
  const boat = canonical === "minecraft:boat" || canonical === "minecraft:chest_boat";
  const wood = boat
    ? actor.kind.replace(/^minecraft:/, "").replace(/_(?:chest_)?(?:boat|raft)$/, "").replaceAll("_", "")
    : "";
  const boatVariant = ["oak", "spruce", "birch", "jungle", "acacia", "darkoak", "mangrove", "bamboo", "cherry", "paleoak", "poplar"];
  const texture = definition.textures[wood] ?? (boat ? definition.textures[boatVariant[actor.variant ?? 0]] : undefined)
    ?? definition.textures.default ?? Object.values(definition.textures)[0];
  return geometry && texture ? [{ geometry, texture, visibility: [] }] : [];
}

export function actorKind(kind: string): string {
  const qualified = kind.includes(":") ? kind : `minecraft:${kind}`;
  if (qualified === "minecraft:experience_orb") return "minecraft:xp_orb";
  if (/^minecraft:\w+_chest_(boat|raft)$/.test(qualified)) return "minecraft:chest_boat";
  if (/^minecraft:\w+_(boat|raft)$/.test(qualified)) return "minecraft:boat";
  if (/^minecraft:\w+_minecart$/.test(qualified)) return "minecraft:minecart";
  return qualified;
}
