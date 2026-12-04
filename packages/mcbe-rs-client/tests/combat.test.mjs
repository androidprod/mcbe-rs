import assert from "node:assert/strict";
import crypto from "node:crypto";
import http from "node:http";
import { test } from "node:test";
import { createWebSocketClient } from "../src/index.ts";
import {
  aabbDistance3,
  BedrockCombatClient,
  computeBallisticAim,
  computeHazardAvoidance,
  findBestFoodSlot,
  findBestWeaponSlot,
  findBowAndArrowSlots,
} from "../src/combat.ts";

/** Lightweight RFC6455 loopback server for end-to-end WebSocket combat verification. */
function startMockApiServer(state, onCommand) {
  const sockets = new Set();
  const server = http.createServer((req, res) => {
    if (req.url === "/session-token") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ token: "sim-token" }));
      return;
    }
    res.writeHead(404);
    res.end();
  });

  function sendFrame(socket, obj) {
    const payload = Buffer.from(JSON.stringify(obj), "utf8");
    const len = payload.length;
    const header =
      len < 126
        ? Buffer.from([0x81, len])
        : Buffer.from([0x81, 126, (len >> 8) & 0xff, len & 0xff]);
    socket.write(Buffer.concat([header, payload]));
  }

  server.on("upgrade", (req, socket) => {
    const key = req.headers["sec-websocket-key"];
    const accept = crypto
      .createHash("sha1")
      .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
      .digest("base64");
    const protocols = String(req.headers["sec-websocket-protocol"] ?? "").split(",").map((s) => s.trim());
    const subproto = protocols.includes("mcbe-rs-v1") ? "mcbe-rs-v1" : protocols[0];
    socket.write(
      [
        "HTTP/1.1 101 Switching Protocols",
        "Upgrade: websocket",
        "Connection: Upgrade",
        `Sec-WebSocket-Accept: ${accept}`,
        `Sec-WebSocket-Protocol: ${subproto}`,
        "",
        "",
      ].join("\r\n"),
    );
    sockets.add(socket);

    let buf = Buffer.alloc(0);
    socket.on("data", (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      while (buf.length >= 2) {
        const masked = (buf[1] & 0x80) !== 0;
        let payloadLen = buf[1] & 0x7f;
        let offset = 2;
        if (payloadLen === 126) {
          if (buf.length < 4) return;
          payloadLen = buf.readUInt16BE(2);
          offset = 4;
        }
        const need = offset + (masked ? 4 : 0) + payloadLen;
        if (buf.length < need) return;
        let payload = buf.subarray(offset + (masked ? 4 : 0), need);
        if (masked) {
          const mask = buf.subarray(offset, offset + 4);
          payload = Buffer.from(payload);
          for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i % 4];
        }
        buf = buf.subarray(need);
        if ((buf[0] & 0x0f) === 0x8) continue;
        let msg;
        try {
          msg = JSON.parse(payload.toString("utf8"));
        } catch {
          continue;
        }
        if (msg.op === "observation" || msg.op === "status") {
          sendFrame(socket, { id: msg.id, result: structuredClone(state.observation) });
        } else {
          const result = onCommand(msg, state);
          sendFrame(socket, { id: msg.id, result });
        }
      }
    });
    socket.on("close", () => sockets.delete(socket));
  });

  return {
    async listen() {
      await new Promise((r) => server.listen(0, "127.0.0.1", r));
      return server.address().port;
    },
    async close() {
      for (const s of sockets) s.destroy();
      await new Promise((r) => server.close(r));
    },
  };
}

test("combat utilities compute ballistic lead aim, AABB reach, hazard evasion, and inventory slots", () => {
  const aim = computeBallisticAim([0, 64, 0], [0, 84, -30], [0.5, 0, 0], 3.0, 0.05);
  assert.ok(aim.flightTicks > 8 && aim.flightTicks < 14);
  assert.ok(aim.predictedTarget[0] > 4, "leads moving target along +X");
  assert.ok(aim.predictedTarget[1] > 84, "lifts aim upward to compensate gravity drop");

  const dragon = {
    runtime_id: "1",
    kind: "minecraft:ender_dragon",
    category: "boss",
    feet: [10, 64, 0],
    yaw: 0,
    dimensions: [8, 4],
  };
  // Eye is 6.0m from dragon center, but only 2.0m from its 4.0m-radius AABB edge
  assert.equal(aabbDistance3([4, 66, 0], dragon), 2);

  const hazard = computeHazardAvoidance([0, 65, 0], [
    { runtime_id: "2", kind: "minecraft:area_effect_cloud", category: "hazard", feet: [1, 64, 0], yaw: 0 },
  ]);
  assert.ok(hazard && hazard.x < -0.5, "repels away from hazard cloud toward -X");

  const inv = {
    selected: 0,
    slots: [
      { runtime_id: 1, name: "minecraft:stone", block_name: "minecraft:stone", count: 64 },
      { runtime_id: 2, name: "minecraft:diamond_sword", block_name: null, count: 1 },
      { runtime_id: 3, name: "minecraft:bow", block_name: null, count: 1 },
      { runtime_id: 4, name: "minecraft:golden_apple", block_name: null, count: 4 },
      { runtime_id: 5, name: "minecraft:arrow", block_name: null, count: 32 },
    ],
  };
  assert.equal(findBestWeaponSlot(inv), 1);
  assert.deepEqual(findBowAndArrowSlots(inv), { bowSlot: 2, hasArrow: true });
  assert.equal(findBestFoodSlot(inv), 3);
});

test("AI client fights Ender Dragon over real WebSocket API: breaks crystals, dodges breath, and slays dragon", async (t) => {
  const sim = {
    dragonAttacks: 0,
    crystalShots: 0,
    dodges: 0,
    observation: {
      connected: true,
      phase: "Initialized",
      respawning: false,
      dimension: 2,
      game_mode: "survival",
      on_ground: true,
      server_eye: [0, 65.62, 10],
      rotation: [0, 0],
      vitals: { health: 20, max_health: 20, hunger: 20, armor: 16, experience: 0.2, level: 5 },
      inventory: {
        selected: 0,
        slots: [
          { runtime_id: 1, name: "minecraft:netherite_sword", block_name: null, count: 1 },
          { runtime_id: 2, name: "minecraft:bow", block_name: null, count: 1 },
          { runtime_id: 3, name: "minecraft:golden_apple", block_name: null, count: 4 },
          { runtime_id: 4, name: "minecraft:arrow", block_name: null, count: 64 },
        ],
      },
      actors: [
        {
          runtime_id: "101",
          kind: "minecraft:ender_crystal",
          category: "crystal",
          feet: [0, 64, 7.5],
          velocity: [0, 0, 0],
          yaw: 0,
          dimensions: [2, 2],
        },
        {
          runtime_id: "102",
          kind: "minecraft:ender_crystal",
          category: "crystal",
          feet: [0, 88, -28],
          velocity: [0, 0, 0],
          yaw: 0,
          dimensions: [2, 2],
        },
        {
          runtime_id: "200",
          kind: "minecraft:ender_dragon",
          category: "boss",
          feet: [0, 64, 0],
          velocity: [0, 0, 0],
          yaw: 180,
          health: 200,
          max_health: 200,
          dimensions: [8, 4],
        },
      ],
    },
  };

  const api = startMockApiServer(sim, (cmd, st) => {
    const obs = st.observation;
    if (cmd.op === "select_hotbar") {
      obs.inventory.selected = cmd.slot;
      return { accepted: true };
    }
    if (cmd.op === "look") {
      obs.rotation = [cmd.pitch, cmd.yaw];
      return { accepted: true };
    }
    if (cmd.op === "drive") {
      obs.server_eye = [
        obs.server_eye[0] + cmd.x * 0.8,
        obs.server_eye[1],
        obs.server_eye[2] + cmd.z * 0.8,
      ];
      obs.rotation = [cmd.pitch, cmd.yaw];
      // Clear hazard once AI moves outside cloud radius
      obs.actors = obs.actors.filter((a) => {
        if (a.category !== "hazard") return true;
        return Math.hypot(obs.server_eye[0] - a.feet[0], obs.server_eye[2] - a.feet[2]) < 6.0;
      });
      return { eye: obs.server_eye, grounded: true, blocked: false };
    }
    if (cmd.op === "attack") {
      const idx = obs.actors.findIndex((a) => a.runtime_id === cmd.runtime_id);
      if (idx >= 0) {
        const target = obs.actors[idx];
        assert.ok(aabbDistance3(obs.server_eye, target) <= 6.0);
        if (target.category === "crystal") {
          obs.actors.splice(idx, 1);
          // Spawn a dragon fireball hazard right as the crystal explodes!
          obs.actors.push({
            runtime_id: "300",
            kind: "minecraft:area_effect_cloud",
            category: "hazard",
            feet: [obs.server_eye[0] + 0.5, 64, obs.server_eye[2]],
            velocity: [0, 0, 0],
            yaw: 0,
            dimensions: [4, 0.6],
          });
        } else if (target.kind === "minecraft:ender_dragon") {
          st.dragonAttacks++;
          const hasCrystals = obs.actors.some((a) => a.category === "crystal");
          if (!hasCrystals) {
            target.health = Math.max(0, (target.health ?? 200) - 50);
            if (target.health <= 0) obs.actors.splice(idx, 1);
          }
        }
      }
      return { accepted: true };
    }
    if (cmd.op === "release_item" && !cmd.consume) {
      // Simulate arrow hitting distant high crystal 102 when aimed above crystal center
      const highCrystalIdx = obs.actors.findIndex((a) => a.runtime_id === "102");
      if (highCrystalIdx >= 0 && obs.rotation[0] < -10) {
        st.crystalShots++;
        obs.actors.splice(highCrystalIdx, 1);
      } else {
        const dragon = obs.actors.find((a) => a.kind === "minecraft:ender_dragon");
        if (dragon && !obs.actors.some((a) => a.category === "crystal")) {
          dragon.health = Math.max(0, (dragon.health ?? 200) - 25);
          if (dragon.health <= 0) {
            obs.actors = obs.actors.filter((a) => a.runtime_id !== dragon.runtime_id);
          }
        }
      }
      return { accepted: true };
    }
    return { accepted: true };
  });

  const port = await api.listen();
  t.after(() => api.close());

  const client = createWebSocketClient({
    wsUrl: `ws://127.0.0.1:${port}/ws`,
    token: "sim-token",
  });
  t.after(() => client.dispose());

  // Wait for underlying WebSocket connection before running high-speed steps
  for (let i = 0; i < 20; i++) {
    try {
      const s = await client.getObservation();
      if (s.connected) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 20));
  }

  const ai = new BedrockCombatClient(client, {
    mode: "ender_dragon",
    bowChargeMs: 30,
    attackCooldownMs: 0,
    bowCooldownMs: 0,
  });

  const phases = new Set();
  await ai.runLoop({
    intervalMs: 15,
    maxTicks: 80,
    onDecision(d) {
      phases.add(d.phase);
      if (d.phase === "dodging") sim.dodges++;
    },
    shouldStop() {
      const dragonAlive = sim.observation.actors.some((a) => a.kind === "minecraft:ender_dragon");
      const crystalsLeft = sim.observation.actors.filter((a) => a.category === "crystal").length;
      return !dragonAlive && crystalsLeft === 0;
    },
  });

  assert.equal(sim.observation.actors.filter((a) => a.category === "crystal").length, 0);
  assert.equal(sim.observation.actors.some((a) => a.kind === "minecraft:ender_dragon"), false);
  assert.ok(sim.crystalShots >= 1, "should shoot high crystal with bow");
  assert.ok(sim.dodges >= 1, "should dodge Dragon breath cloud");
  assert.ok(phases.has("destroying_crystal") && phases.has("dragon_melee"));
});

test("AI client performs PvP combat: bow poke, golden apple healing when low HP, and strafe-crit kill", async (t) => {
  const sim = {
    heals: 0,
    bowHits: 0,
    meleeHits: 0,
    observation: {
      connected: true,
      phase: "Initialized",
      respawning: false,
      dimension: 0,
      game_mode: "survival",
      on_ground: true,
      server_eye: [0, 65.62, 16],
      rotation: [0, 0],
      vitals: { health: 20, max_health: 20, hunger: 20, armor: 20, experience: 0, level: 10 },
      inventory: {
        selected: 0,
        slots: [
          { runtime_id: 1, name: "minecraft:diamond_sword", block_name: null, count: 1 },
          { runtime_id: 2, name: "minecraft:bow", block_name: null, count: 1 },
          { runtime_id: 3, name: "minecraft:golden_apple", block_name: null, count: 3 },
          { runtime_id: 4, name: "minecraft:arrow", block_name: null, count: 32 },
        ],
      },
      actors: [
        {
          runtime_id: "900",
          kind: "minecraft:player",
          category: "player",
          feet: [0, 64, 0],
          velocity: [0.15, 0, 0.25],
          yaw: 0,
          health: 20,
          max_health: 20,
          dimensions: [0.7, 1.8],
        },
      ],
    },
  };

  const api = startMockApiServer(sim, (cmd, st) => {
    const obs = st.observation;
    const enemy = obs.actors[0];
    if (cmd.op === "select_hotbar") obs.inventory.selected = cmd.slot;
    if (cmd.op === "look") obs.rotation = [cmd.pitch, cmd.yaw];
    if (cmd.op === "drive") {
      obs.server_eye = [
        obs.server_eye[0] + cmd.x * 1.4,
        obs.server_eye[1],
        obs.server_eye[2] + cmd.z * 1.4,
      ];
      obs.rotation = [cmd.pitch, cmd.yaw];
      if (enemy) {
        // Enemy advances closer to fight
        enemy.feet[2] += 0.4;
      }
      return { eye: obs.server_eye, grounded: true, blocked: false };
    }
    if (cmd.op === "release_item") {
      if (cmd.consume) {
        obs.vitals.health = 20;
        st.heals++;
      } else if (enemy) {
        st.bowHits++;
        enemy.health = Math.max(0, (enemy.health ?? 20) - 6);
        // Simulate enemy landing a counter-hit that triggers emergency healing
        obs.vitals.health = 8;
        // Pull enemy closer into melee range after bow exchange
        enemy.feet[2] = obs.server_eye[2] - 2.5;
        enemy.feet[0] = obs.server_eye[0];
      }
      return { accepted: true };
    }
    if (cmd.op === "attack" && enemy && enemy.runtime_id === cmd.runtime_id) {
      assert.ok(aabbDistance3(obs.server_eye, enemy) <= 6.0);
      st.meleeHits++;
      enemy.health = Math.max(0, (enemy.health ?? 20) - 7);
      if (enemy.health <= 0) obs.actors.length = 0;
    }
    return { accepted: true };
  });

  const port = await api.listen();
  t.after(() => api.close());

  const client = createWebSocketClient({
    wsUrl: `ws://127.0.0.1:${port}/ws`,
    token: "sim-token",
  });
  t.after(() => client.dispose());

  for (let i = 0; i < 20; i++) {
    try {
      const s = await client.getObservation();
      if (s.connected) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 20));
  }

  const ai = new BedrockCombatClient(client, {
    mode: "pvp",
    bowChargeMs: 25,
    eatDurationMs: 25,
    attackCooldownMs: 0,
    bowCooldownMs: 0,
  });

  await ai.runLoop({
    intervalMs: 15,
    maxTicks: 80,
    shouldStop: () => sim.observation.actors.length === 0,
  });

  assert.equal(sim.observation.actors.length, 0, "PvP opponent defeated");
  assert.ok(sim.bowHits >= 1, "opened with bow shot");
  assert.ok(sim.heals >= 1, "healed with golden apple when dropped below threshold");
  assert.ok(sim.meleeHits >= 2, "finished fight with melee crits");
});
