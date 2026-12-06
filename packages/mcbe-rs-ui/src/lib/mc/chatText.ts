import type { TextMessageDto } from "@mcbe-rs/api-types";

export type Translations = Readonly<Record<string, string>>;

const JAPANESE: Translations = {
  "death.attack.player": "%1$s は %2$s に倒されました",
  "death.attack.player.item": "%1$s は %2$s の %3$s で倒されました",
  "death.attack.mob": "%1$s は %2$s に倒されました",
  "death.attack.mob.item": "%1$s は %2$s の %3$s で倒されました",
  "death.attack.generic": "%1$s は死亡しました",
  "death.attack.fall": "%1$s は落下して死亡しました",
  "death.attack.drown": "%1$s は溺れました",
  "death.attack.explosion": "%1$s は爆発に巻き込まれました",
  "death.attack.explosion.player": "%1$s は %2$s に爆破されました",
  "death.attack.lava": "%1$s は溶岩に落ちました",
  "death.attack.inFire": "%1$s は炎に巻き込まれました",
  "death.attack.arrow": "%1$s は %2$s に射抜かれました",
  "multiplayer.player.joined": "%s が参加しました",
  "multiplayer.player.left": "%s が退出しました",
  "chat.type.text": "<%s> %s",
  "entity.zombie.name": "ゾンビ",
  "entity.creeper.name": "クリーパー",
  "entity.skeleton.name": "スケルトン",
};

export function stripFormatting(text: string): string {
  // Minecraft color/style codes are presentation, not part of a translation key.
  return text.replace(/§[0-9a-v]/gi, "");
}

function lookup(table: Translations, raw: string): string | undefined {
  const key = raw.replace(/^%/, "");
  const canonical = key === "player.attack" ? "death.attack.player"
    : key === "player.attack.item" ? "death.attack.player.item" : key;
  return (Object.hasOwn(table, canonical) ? table[canonical] : undefined) ??
    (Object.hasOwn(JAPANESE, canonical) ? JAPANESE[canonical] : undefined);
}

function translate(table: Translations, key: string, params: string[]): string {
  key = stripFormatting(key);
  if (params.length === 0 && /^%?(?:death\.attack\.|player\.attack(?:\.|$))/.test(key)) {
    return "プレイヤーが死亡しました";
  }
  if (!params.length && /^%?multiplayer\.player\.(?:joined|left)$/.test(key)) {
    return key.endsWith(".left") ? "プレイヤーが退出しました" : "プレイヤーが参加しました";
  }
  const template = lookup(table, key);
  if (!template) {
    if (/^%?death\.attack\./.test(key)) return (params[0] ?? "プレイヤー") + " は死亡しました";
    return key;
  }
  let next = 0;
  return template.replace(/%%|%(?:(\d+)\$)?[sd]|%(\d+)/g, (match, position, shortPosition) => {
    if (match === "%%") return "%";
    const index = position || shortPosition ? Number(position ?? shortPosition) - 1 : next++;
    return params[index] ?? "不明";
  });
}

function rawText(table: Translations, value: unknown, depth = 0): string {
  if (depth > 8 || !value || typeof value !== "object") return "";
  const part = value as Record<string, unknown>;
  if (Array.isArray(part.rawtext)) {
    return part.rawtext.map((row) => rawText(table, row, depth + 1)).join("");
  }
  if (typeof part.text === "string") return part.text;
  if (typeof part.translate !== "string") return "";
  const args = Array.isArray(part.with)
    ? part.with.map((arg: unknown) => typeof arg === "string" ? (lookup(table, arg) ?? arg) : rawText(table, arg, depth + 1))
    : part.with && typeof part.with === "object" && "rawtext" in part.with && Array.isArray(part.with.rawtext)
      ? part.with.rawtext.map((arg: unknown) => rawText(table, arg, depth + 1))
      : [];
  return translate(table, part.translate, args);
}

export function formatMinecraftText(message: TextMessageDto, table: Translations = {}): string {
  const text = stripFormatting(message.text);
  // Never recover raw content from parameters when the server supplied filtered text.
  if (message.filtered) {
    return (message.localize || message.kind === "translate") &&
      /^%?multiplayer\.player\.(?:joined|left)$/.test(text)
      ? translate(table, text, [])
      : text;
  }
  if (message.kind.startsWith("text_object")) {
    try {
      const decoded = rawText(table, JSON.parse(message.text));
      if (decoded) return stripFormatting(decoded);
    } catch {
      // Some servers send plain text in the JSON-text packet variants.
    }
  }
  if (message.localize || message.kind === "translate" ||
      ((message.kind === "raw" || message.kind === "system") &&
        /^%?(?:death\.attack\.|player\.attack(?:\.|$)|multiplayer\.player\.(?:joined|left)$)/.test(text) &&
        /^[%\w.]+$/.test(text))) {
    return stripFormatting(translate(table, text, (message.parameters ?? []).map((param) => {
      param = stripFormatting(param);
      return param.startsWith("%") ? lookup(table, param) ?? param : param;
    })));
  }
  return text;
}
