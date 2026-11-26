import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMinecraftText } from "../src/lib/mc/chatText.ts";

const event = { kind: "translate", source: null, localize: true, filtered: false };

test("formats color-prefixed join and leave notices without exposing style codes", () => {
  assert.equal(formatMinecraftText({
    ...event, kind: "system", localize: false, text: "§e%multiplayer.player.left§r", parameters: ["§bAlex"],
  }), "Alex が退出しました");
  assert.equal(formatMinecraftText({ ...event, text: "§e%multiplayer.player.joined" }), "プレイヤーが参加しました");
  assert.equal(formatMinecraftText({
    ...event, filtered: true, text: "§e%multiplayer.player.left", parameters: ["filtered player"],
  }), "プレイヤーが退出しました");
});

test("recognizes a death message and its server alias", () => {
  for (const text of ["%death.attack.player", "player.attack"]) {
    assert.equal(formatMinecraftText({ ...event, text, parameters: ["Alex", "Steve"] }),
      "Alex は Steve に倒されました");
  }
  assert.equal(formatMinecraftText({ ...event, kind: "system", localize: false, text: "player.attack" }),
    "プレイヤーが死亡しました");
});

test("translates a nested entity parameter and accepts indexed placeholders", () => {
  assert.equal(formatMinecraftText({
    ...event, kind: "text_object", text: JSON.stringify({
      rawtext: [{ translate: "death.attack.mob", with: { rawtext: [
        { text: "Alex" }, { translate: "entity.zombie.name" },
      ] } }],
    }),
  }), "Alex は ゾンビ に倒されました");
});

test("does not interpolate original arguments into filtered text or plain chat", () => {
  assert.equal(formatMinecraftText({
    ...event, filtered: true, text: "filtered", parameters: ["hidden"],
  }), "filtered");
  assert.equal(formatMinecraftText({
    ...event, kind: "chat", localize: false, text: "player.attack",
  }), "player.attack");
});
