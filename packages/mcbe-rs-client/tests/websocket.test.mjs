import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createWebSocketClient,
  decodeBinaryEvent,
  decodeTerrainBinary,
  encodeBinaryDrive,
} from "../src/index.ts";
import { deflateSync } from "node:zlib";

function mockSocket(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, "WebSocket");
  const instances = [];
  class FakeSocket {
    static CONNECTING = 0;
    static OPEN = 1;
    readyState = FakeSocket.CONNECTING;

    constructor(_url, protocols) {
      this.protocols = protocols;
      instances.push(this);
    }

    open() {
      this.readyState = FakeSocket.OPEN;
      this.onopen?.();
    }

    send(text) { this.lastCommand = JSON.parse(text); }

    close() {
      this.readyState = 3;
      this.onclose?.();
    }
  }
  Object.defineProperty(globalThis, "WebSocket", { configurable: true, value: FakeSocket });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "WebSocket", original);
    else delete globalThis.WebSocket;
  });
  return instances;
}

const options = { wsUrl: "ws://127.0.0.1:8787/ws" };

test("HTTP fallback handles both command envelopes and raw block state objects", async (t) => {
  mockSocket(t);
  const state = { id: 1, name: "minecraft:stone", properties: {}, boxes: [] };
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/status")) return Response.json({ result: { connected: false } });
    if (url.endsWith("/block-states/1")) return Response.json(state);
    if (url.endsWith("/block-states/3")) return Response.json({ result: { ...state, id: 3 } });
    return new Response(null, { status: 404 });
  });
  const client = createWebSocketClient({ ...options, token: "test" });
  t.after(() => client.dispose());
  assert.deepEqual(await client.getStatus(), { connected: false });
  assert.deepEqual(await client.getBlockState(1), state);
  assert.equal(await client.getBlockState(2), null);
  assert.deepEqual(await client.getBlockState(3), { ...state, id: 3 });
});

test("block state lookup uses the negotiated WebSocket without an HTTP fetch", async (t) => {
  const sockets = mockSocket(t);
  const fetchMock = t.mock.method(globalThis, "fetch", async () => { throw new Error("unexpected HTTP"); });
  const client = createWebSocketClient({ ...options, token: "test" });
  t.after(() => client.dispose());
  await Promise.resolve();
  const [socket] = sockets;
  assert.deepEqual(socket.protocols, ["mcbe-rs-v1", "mcbe-rs-auth.74657374"]);
  socket.open();
  const block = client.getBlockState(123);
  assert.deepEqual(socket.lastCommand, { id: 1, op: "block_state", runtime_id: 123 });
  const result = { id: 123, name: "minecraft:stone", properties: {}, boxes: [] };
  socket.onmessage({ data: JSON.stringify({ id: 1, result }) });
  assert.deepEqual(await block, result);
  assert.equal(fetchMock.mock.callCount(), 0);
});
test("an empty 401 invalidates the fetched token without replaying the command", async (t) => {
  mockSocket(t);
  let tokenRequests = 0;
  const authorization = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url.endsWith("/session-token")) return Response.json({ token: `test-${++tokenRequests}` });
    authorization.push(init.headers.get("Authorization"));
    if (authorization.length === 1) return new Response(null, { status: 401 });
    return Response.json({ result: { connected: false } });
  });
  const client = createWebSocketClient(options);
  t.after(() => client.dispose());
  await assert.rejects(client.sendCommand({ op: "disconnect" }), /HTTP 401/);
  assert.deepEqual(authorization, ["Bearer test-1"]);
  assert.deepEqual(await client.getStatus(), { connected: false });
  assert.deepEqual(authorization, ["Bearer test-1", "Bearer test-2"]);
});

test("disposal rejects pending commands and ignores events from the old socket", async (t) => {
  const sockets = mockSocket(t);
  const client = createWebSocketClient({ ...options, token: "test" });
  t.after(() => client.dispose());
  await Promise.resolve();
  assert.equal(sockets.length, 1);
  const [socket] = sockets;
  socket.open();
  const events = [];
  client.subscribeEvents((event) => events.push(event));
  const frame = { data: JSON.stringify({ event: { type: "world_reset" } }) };
  socket.onmessage(frame);
  const command = assert.rejects(client.getStatus(), /client disposed/);
  client.dispose();
  socket.onmessage(frame);
  await command;
  assert.deepEqual(events, [{ type: "world_reset" }]);
  await assert.rejects(client.getStatus(), /client disposed/);
});

test("getObservation uses /observation HTTP fallback and WebSocket when open", async (t) => {
  const sockets = mockSocket(t);
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/observation")) return Response.json({ result: { connected: false, phase: "Initialized" } });
    return new Response(null, { status: 404 });
  });
  const client = createWebSocketClient({ ...options, token: "test" });
  t.after(() => client.dispose());
  assert.deepEqual(await client.getObservation(), { connected: false, phase: "Initialized" });

  await Promise.resolve();
  const [socket] = sockets;
  socket.open();
  const obsPromise = client.getObservation();
  assert.deepEqual(socket.lastCommand, { id: 1, op: "observation" });
  socket.onmessage({ data: JSON.stringify({ id: 1, result: { connected: true, sprinting: true } }) });
  assert.deepEqual(await obsPromise, { connected: true, sprinting: true });
});

test("binary WebSocket codec decodes motion, actors, block updates, and zlib terrain", async () => {
  // 0x01 MotionUpdated (22 bytes)
  const motionBuf = new ArrayBuffer(22);
  const mv = new DataView(motionBuf);
  mv.setUint8(0, 0x01);
  mv.setUint8(1, 0b101); // on_ground + sneaking
  mv.setFloat32(2, 1.5, true);
  mv.setFloat32(6, 64.0, true);
  mv.setFloat32(10, -2.5, true);
  mv.setFloat32(14, 10.0, true);
  mv.setFloat32(18, 90.0, true);
  const motion = decodeBinaryEvent(motionBuf);
  assert.equal(motion.type, "motion_updated");
  assert.deepEqual(motion.feet, [1.5, 64.0, -2.5]);
  assert.equal(motion.on_ground, true);
  assert.equal(motion.sprinting, false);
  assert.equal(motion.sneaking, true);

  // 0x02 ActorsUpdated (3 + 37 bytes)
  const actorBuf = new ArrayBuffer(40);
  const av = new DataView(actorBuf);
  av.setUint8(0, 0x02);
  av.setUint16(1, 1, true);
  av.setBigUint64(3, 9007199254740993n, true);
  av.setFloat32(11, 5.0, true);
  av.setFloat32(15, 70.0, true);
  av.setFloat32(19, -3.0, true);
  av.setFloat32(23, 180.0, true);
  av.setFloat32(27, -20.0, true);
  av.setFloat32(31, 185.0, true);
  av.setUint8(35, 0b11000); // on_fire + has_health
  av.setFloat32(36, 15.0, true);
  const actors = decodeBinaryEvent(actorBuf);
  assert.equal(actors.type, "actors_updated");
  assert.equal(actors.actors.length, 1);
  assert.equal(actors.actors[0].runtime_id, "9007199254740993");
  assert.equal(actors.actors[0].on_fire, true);
  assert.equal(actors.actors[0].health, 15.0);

  // 0x03 BlockUpdated (21 bytes)
  const blockBuf = new ArrayBuffer(21);
  const bv = new DataView(blockBuf);
  bv.setUint8(0, 0x03);
  bv.setInt32(1, -12, true);
  bv.setInt32(5, 65, true);
  bv.setInt32(9, 44, true);
  bv.setUint32(13, 12345, true);
  bv.setUint32(17, 1, true);
  assert.deepEqual(decodeBinaryEvent(blockBuf), {
    type: "block_updated",
    x: -12,
    y: 65,
    z: 44,
    runtime_id: 12345,
    layer: 1,
  });

  // 0x10 C2S Drive (18 bytes)
  const drive = encodeBinaryDrive(0.5, -0.5, 15.0, 270.0, true, false);
  assert.equal(drive.byteLength, 18);
  assert.equal(drive[0], 0x10);
  assert.equal(drive[1], 1);

  // 0x04 Zlib terrain round-trip
  const palJson = new TextEncoder().encode(JSON.stringify({ name: "minecraft:stone", is_solid: true }));
  const layersJson = new TextEncoder().encode(JSON.stringify([["#"]]));
  const raw = new ArrayBuffer(4 + 4 + 12 + 4 + 2 + (4 + 2 + palJson.length) + 2 + 4 + 4 + layersJson.length);
  const rv = new DataView(raw);
  const rb = new Uint8Array(raw);
  let o = 0;
  rv.setInt32(o, 64, true); o += 4;
  rv.setInt32(o, 48, true); o += 4;
  rv.setFloat32(o, 0.5, true); o += 4;
  rv.setFloat32(o, 16.0, true); o += 4;
  rv.setFloat32(o, 0.5, true); o += 4;
  rv.setUint32(o, 500, true); o += 4;
  rv.setUint16(o, 1, true); o += 2;
  rv.setUint32(o, 777, true); o += 4;
  rv.setUint16(o, palJson.length, true); o += 2;
  rb.set(palJson, o); o += palJson.length;
  rv.setUint16(o, 0, true); o += 2; // primary cell[0] -> palette[0] (777)
  rv.setUint32(o, 0, true); o += 4; // extras = 0
  rv.setUint32(o, layersJson.length, true); o += 4;
  rb.set(layersJson, o);

  const compressed = deflateSync(rb);
  const full = new Uint8Array(20 + compressed.length);
  const hv = new DataView(full.buffer);
  hv.setUint8(0, 0x04);
  hv.setUint8(1, 1);
  hv.setInt32(2, -16, true);
  hv.setInt32(6, 48, true);
  hv.setInt32(10, -16, true);
  hv.setUint16(14, 1, true);
  hv.setUint16(16, 1, true);
  hv.setUint16(18, 1, true);
  full.set(compressed, 20);

  const terrain = await decodeTerrainBinary(full.buffer);
  assert.deepEqual(terrain.origin, [-16, 48, -16]);
  assert.deepEqual(terrain.cells, [[777]]);
  assert.equal(terrain.palette["777"].name, "minecraft:stone");
});
