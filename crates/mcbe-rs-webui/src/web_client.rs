//! Browser-facing Web client: HTML/JS served by the WebUI, proxying commands to mcbe-rs-api.

/// Inline HTML + JavaScript client.
///
/// The client talks only to this WebUI process (`/api/*`), which forwards
/// authenticated requests to `mcbe-rs-api` on `MCBE_API_BASE` (default
/// `http://127.0.0.1:8787`). No second bot instance is created here.
pub fn html() -> &'static str {
    r#"<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>mcbe-rs WebUI</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 16px; background: #0b0c10; color: #c5c6c7; }
  h1 { margin: 0 0 12px; font-size: 1.25rem; letter-spacing: 0.05em; }
  .card { background: #1f2833; border: 1px solid #3a4352; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .col { flex: 1; min-width: 180px; }
  label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #66fcf1; display: block; margin-bottom: 4px; }
  .value { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.85rem; background: #0b0c10; padding: 4px 8px; border-radius: 4px; border: 1px solid #3a4352; width: 100%; }
  .badge { display: inline-block; padding: 1px 6px; border-radius: 99px; font-size: 0.7rem; font-weight: 700; }
  .badge.on { background: #1cb686; color: #000; }
  .badge.off { background: #661a1a; color: #ffb3ba; }
  button { background: #45a29e; border: none; color: #000; padding: 6px 14px; border-radius: 4px; font-weight: 600; cursor: pointer; font-size: 0.85rem; }
  button:hover { background: #66fcf1; }
  button:disabled { opacity: 0.5; cursor: not-allowed; }
  button.stop { background: #c44537; color: #fff; }
  button.stop:hover { background: #ff6b6b; color: #000; }
  input.text { background: #0b0c10; border: 1px solid #3a4352; color: #c5c6c7; padding: 6px 10px; border-radius: 4px; width: 100%; font-size: 0.9rem; }
  .log { background: #0b0c10; border: 1px solid #3a4352; border-radius: 4px; height: 220px; overflow-y: auto; padding: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.75rem; line-height: 1.4; }
  .log .entry { margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px solid #1f2833; }
  .log .ts { color: #66fcf1; }
  .log .err { color: #ff6b6b; }
  .log .ok { color: #1cb686; }
  .hint { font-size: 0.7rem; color: #66fcf1; margin-top: 6px; }
  .walkrow { display: flex; gap: 8px; align-items: center; }
</style>
</head>
<body>
<h1>mcbe-rs WebUI</h1>

<div class="card">
  <div class="row">
    <div class="col">
      <label>接続状態</label>
      <div id="badge" class="badge off">切断</div>
    </div>
    <div class="col">
      <label>フェーズ</label>
      <div id="phase" class="value">—</div>
    </div>
    <div class="col">
      <label>リスポーン中</label>
      <div id="respawning" class="badge off">いいえ</div>
    </div>
    <div class="col">
      <label>エラー</label>
      <div id="lasterr" class="value">—</div>
    </div>
  </div>
  <div class="row" style="margin-top:10px;">
    <div class="col">
      <label>サーバー座標 (eye)</label>
      <div id="eye" class="value">—</div>
    </div>
    <div class="col">
      <label>予測着地 (feet)</label>
      <div id="feet" class="value">—</div>
    </div>
    <div class="col">
      <label>読込サブチャンク</label>
      <div id="chunks" class="value">—</div>
    </div>
  </div>
</div>

<div class="card">
  <div class="row">
    <div class="col" style="flex:0;">
      <button id="btnConnect" disabled>ワールドに入る</button>
      <button id="btnDisconnect" disabled>退出</button>
    </div>
    <div class="col walkrow">
      <label style="margin-bottom:0;">Z 方向歩行</label>
      <button data-play disabled onclick="sendCmd('walk', {distance: -1})">↑ 北へ</button>
      <button data-play disabled onclick="sendCmd('walk', {distance: 1})">↓ 南へ</button>
      <button data-play disabled class="stop" onclick="sendCmd('stop', {})">停止</button>
    </div>
    <div class="col">
      <label>チャット</label>
      <input type="text" id="chatInput" maxlength="256" class="text" placeholder="メッセージを入力">
      <button data-play disabled onclick="sendChat()">送信</button>
    </div>
  </div>
</div>

<div class="card">
  <label>ログ</label>
  <div id="log" class="log"></div>
</div>

<script>
const API = "/api";
let connected = false;
let ready = false;
let busy = false;
let ws = null;
let wsReady = false;
const pending = new Map();
let nextId = 1;

function initWs() {
  try {
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const url = proto + "//" + location.host + "/api/ws";
    ws = new WebSocket(url);
    ws.onopen = () => {
      wsReady = true;
      log("WebSocket 接続完了", "ok");
      refresh();
    };
    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.id && pending.has(data.id)) {
          const cb = pending.get(data.id);
          pending.delete(data.id);
          cb({ok: !data.error, status: data.error ? 400 : 200, data});
          return;
        }
      } catch (err) {
        console.error(err);
      }
    };
    ws.onclose = () => {
      wsReady = false;
      setTimeout(initWs, 2000);
    };
    ws.onerror = () => {
      ws.close();
    };
  } catch (err) {
    wsReady = false;
  }
}

function sendWs(payload) {
  return new Promise((resolve) => {
    if (!wsReady || ws.readyState !== WebSocket.OPEN) {
      resolve(null);
      return;
    }
    const id = nextId++;
    payload.id = id;
    pending.set(id, resolve);
    ws.send(JSON.stringify(payload));
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        resolve({ok: false, status: 0, data: {error: "timeout"}});
      }
    }, 5000);
  });
}

function log(msg, cls = "") {
  const el = document.getElementById("log");
  const div = document.createElement("div");
  div.className = "entry " + cls;
  const t = new Date().toLocaleTimeString();
  div.innerHTML = "<span class=\"ts\">[" + t + "]</span> " + msg.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  el.appendChild(div);
  el.scrollTop = el.scrollHeight;
}

function setBadge(id, on) {
  const el = document.getElementById(id);
  el.className = "badge " + (on ? "on" : "off");
  el.textContent = on ? "はい" : "いいえ";
}

async function fetchApi(path, opts) {
  try {
    const res = await fetch(API + path, opts);
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch { data = {raw: text}; }
    return {ok: res.ok, status: res.status, data};
  } catch (e) {
    return {ok: false, status: 0, data: {error: String(e)}};
  }
}

async function refresh() {
  const r = (await sendWs({op: "status"})) || (await fetchApi("/status"));
  if (!r.ok) {
    ready = false;
    document.querySelectorAll("button").forEach(button => button.disabled = true);
    log("status 取得失敗: " + r.status, "err");
    return;
  }
  const s = r.data.result || r.data;
  connected = !!s.connected;
  ready = connected && s.phase === "Initialized" && !s.respawning;
  document.getElementById("btnConnect").disabled = busy || connected;
  document.getElementById("btnDisconnect").disabled = busy || !connected;
  document.querySelectorAll("[data-play]").forEach(button => button.disabled = busy || !ready);
  setBadge("badge", connected);
  document.getElementById("phase").textContent = s.phase || "—";
  setBadge("respawning", !!s.respawning);
  document.getElementById("lasterr").textContent = s.last_error || "—";
  document.getElementById("eye").textContent = s.server_eye ? formatPos(s.server_eye) : "—";
  document.getElementById("feet").textContent = s.predicted_feet ? formatPos(s.predicted_feet) : "—";
  document.getElementById("chunks").textContent = s.loaded_sub_chunks !== undefined ? String(s.loaded_sub_chunks) : "—";
}

function formatPos(p) {
  if (Array.isArray(p)) return "(" + p.map(v => v.toFixed(2)).join(", ") + ")";
  return String(p);
}

async function sendCmd(op, body) {
  if (busy || (!["connect","disconnect"].includes(op) && !ready)) return false;
  busy = true;
  document.querySelectorAll("button").forEach(button => button.disabled = true);
  const payload = Object.assign({op: op}, body || {});
  const r = (await sendWs(payload)) || (await fetchApi("/command", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(payload),
  }));
  if (r.ok) log("コマンド受理: " + op, "ok");
  else log("コマンド失敗 (" + r.status + "): " + JSON.stringify(r.data.error || r.data), "err");
  busy = false;
  await refresh();
  return r.ok;
}

async function sendChat() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text || !ready) return;
  if (text.startsWith("/")) { log("チャットからスラッシュコマンドは送信できません", "err"); return; }
  if (await sendCmd("chat", {text}) && input.value.trim() === text) input.value = "";
}

document.getElementById("btnConnect").onclick = () => sendCmd("connect", {});
document.getElementById("btnDisconnect").onclick = () => sendCmd("disconnect", {});
document.getElementById("chatInput").addEventListener("keypress", function(e) {
  if (e.key === "Enter") sendChat();
});

initWs();
refresh();
setInterval(refresh, 2000);
log("WebUI 起動。mcbe-rs-api へ WebSocket 接続して操作できます。");
</script>
</body>
</html>"#
}
