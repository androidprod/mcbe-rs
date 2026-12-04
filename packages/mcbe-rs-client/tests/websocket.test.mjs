import assert from "node:assert/strict";
import { test } from "node:test";
import { createWebSocketClient } from "../src/index.ts";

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
