#!/usr/bin/env node
/**
 * Autonomous Bedrock AI Combat Client over mcbe-rs-api WebSocket.
 * Usage:
 *   node tools/ai-combat-bot.mjs --ws ws://127.0.0.1:8787/ws --mode ender_dragon --token <TOKEN>
 *   node tools/ai-combat-bot.mjs --ws ws://127.0.0.1:8787/ws --mode pvp --token <TOKEN>
 */
import { createWebSocketClient } from "../packages/mcbe-rs-client/src/index.ts";
import { BedrockCombatClient } from "../packages/mcbe-rs-client/src/combat.ts";

function parseArgs(argv) {
  const out = {
    ws: process.env.MCBE_WS_URL ?? "ws://127.0.0.1:8787/ws",
    token: process.env.MCBE_API_TOKEN,
    mode: "ender_dragon",
    intervalMs: 80,
  };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === "--ws" && v) {
      out.ws = v;
      i++;
    } else if (k === "--token" && v) {
      out.token = v;
      i++;
    } else if (k === "--mode" && (v === "ender_dragon" || v === "pvp")) {
      out.mode = v;
      i++;
    } else if (k === "--interval" && v) {
      out.intervalMs = Math.max(40, Number(v) || 80);
      i++;
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const client = createWebSocketClient({
  wsUrl: args.ws,
  token: args.token,
});

const ai = new BedrockCombatClient(client, {
  mode: args.mode,
});

const shutdown = () => {
  ai.stop();
  void client.sendCommand({ op: "stop" }).catch(() => {}).finally(() => {
    client.dispose?.();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

let lastPhase = "";
console.log(`[mcbe-ai] Starting mode=${args.mode} ws=${args.ws}`);
await ai.runLoop({
  intervalMs: args.intervalMs,
  onDecision(decision, tick) {
    const key = `${decision.phase}:${decision.action}:${decision.targetId ?? "-"}`;
    if (key !== lastPhase || tick % 25 === 0) {
      lastPhase = key;
      console.log(`[tick=${tick}] phase=${decision.phase} action=${decision.action} target=${decision.targetKind ?? "-"}(${decision.targetId ?? "-"})`);
    }
  },
});
