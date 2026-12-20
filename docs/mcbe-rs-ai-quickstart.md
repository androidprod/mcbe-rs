# `mcbe-rs-ai` 起動・運用ガイド（Minecraft Bedrock 自律型 AI エージェント）

このドキュメントでは、既存の `mcbe-rs-api` と Minecraft Bedrock Dedicated Server（BDS）に接続して、自律型 AI エージェント `mcbe-rs-ai` を安全に動かす手順を説明します。

---

## 0. 事前準備と安全上の注意

> [!WARNING]
> **通常サバイバル環境での必須ルール**
> - 既存の BDS ワールドを使用する前に、必ずワールドデータの**バックアップ**を取得してください。
> - 初回起動時は必ず **読み取り専用モード（`--read-only`）** で接続・観測・SQLite 記録を確認してから自律モードに移行してください。
> - 認証トークン（`MCBE_API_TOKEN`）は設定ファイル（YAML）に平文で記載せず、**環境変数**で渡してください。

### 必要なもの
1. **Minecraft Bedrock Dedicated Server（BDS）**（`mcbe-rs-api` が接続できる通常サバイバルサーバー）
2. **Rust ツールチェーン**（本リポジトリをビルド可能な環境）
3. **（任意）ローカル 3B LLM サーバー（`llama.cpp`）**
   - GGUF（Q4 系量子化）モデルをローカル OpenAI 互換 API（既定: `http://127.0.0.1:8081/v1`）で起動します。
   - **LLM を起動しない場合でも**、System 1（Rule-based）＋ System 0（安全制御）のみで安全に動作継続します。
   - 外部クラウド AI API の URL は安全設計により拒否されます（`127.0.0.1` / `localhost` / `[::1]` のみ許可）。

---

## 1. 全体構成（起動するプロセス）

```text
[BDS (通常サバイバル)]
        ▲
        │ NetherNet
        ▼
[mcbe-rs-api]  (127.0.0.1:8787 / HTTP & WS)
        ▲
        │ ws://127.0.0.1:8787/ws (Bearer Token)
        ▼
[mcbe-rs-ai] ◀──(任意)──▶ [llama-server (127.0.0.1:8081/v1)]
        │
        ▼
./data/bedrock-ai/memory.db (SQLite WAL)
```

---

## 2. Step 1: `mcbe-rs-api` を起動して BDS へ接続する

### 2-1. API トークンを環境変数に設定して `mcbe-rs-api` を起動

**Windows (PowerShell):**
```powershell
# 任意の推測困難なトークンを設定
$env:MCBE_API_TOKEN = "replace-with-a-strong-local-token"

# オフライン接続の場合（<bds-ip:port> と <bot-name> は環境に合わせて変更）
cargo run -p mcbe-rs-api -- serve 127.0.0.1:19132 --offline BedrockAI

# オンライン（キャッシュ済み Microsoft アカウント）接続の場合
# cargo run -p mcbe-rs-api -- serve 127.0.0.1:19132 --online
```

**Linux / macOS (bash):**
```bash
export MCBE_API_TOKEN="replace-with-a-strong-local-token"
cargo run -p mcbe-rs-api -- serve 127.0.0.1:19132 --offline BedrockAI
```

> [!NOTE]
> ローカル検証限定でトークン認証を省略したい場合は、`mcbe-rs-api` に `--no-auth` を付けて起動することもできます（外部公開・ポート転送環境では非推奨）。

### 2-2. `mcbe-rs-api` から BDS へログイン（`connect`）する

`mcbe-rs-api` は**切断状態**で起動します。別ターミナルから `connect` コマンドを送信するか、ブラウザで `http://127.0.0.1:8787/` の WebUI を開いて接続してください。

**PowerShell の例:**
```powershell
$headers = @{ Authorization = "Bearer $env:MCBE_API_TOKEN" }
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8787/command" `
  -Headers $headers -ContentType "application/json" `
  -Body '{"op":"connect"}'

# 接続・初期化状態の確認（connected: true, phase: "Initialized" になることを確認）
Invoke-RestMethod -Method Get -Uri "http://127.0.0.1:8787/observation" -Headers $headers
```

**curl (bash) の例:**
```bash
curl -X POST http://127.0.0.1:8787/command \
  -H "Authorization: Bearer $MCBE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"op":"connect"}'
```

---

## 3. Step 2: ローカル LLM（`llama.cpp`）を起動する（任意）

System 2（目標生成・計画・定期振り返り）を有効にする場合は、ローカルで `llama-server` を起動します。

```powershell
# 例: Q4 量子化 3B GGUF モデルを 127.0.0.1:8081 で起動
llama-server -m .\models\local-3b-q4_k_m.gguf --host 127.0.0.1 --port 8081 --ctx-size 4096
```

- 疎通確認: `http://127.0.0.1:8081/v1/models` が応答すれば準備完了です。
- LLM を使わずに System 1 のみで試す場合は、設定 YAML で `llm.enabled: false` にするか、そのまま未起動でも自動でフォールバック稼働します。

---

## 4. Step 3: 設定ファイルの準備と検証（`check-config`）

デフォルト設定は [crates/mcbe-rs-ai/config/default.yaml](../crates/mcbe-rs-ai/config/default.yaml) にあります。必要に応じてコピーして調整してください。

主な設定項目：
```yaml
agent:
  name: bedrock-ai
  mode: autonomous          # 初回確認時は read_only も指定可能
  tick_interval_ms: 500
  observation_interval_ms: 1000

minecraft:
  api_url: ws://127.0.0.1:8787/ws
  auth_token_env: MCBE_API_TOKEN
  reconnect: true
  reconnect_interval_seconds: 5

llm:
  enabled: true
  provider: llama_cpp
  base_url: http://127.0.0.1:8081/v1
  model: local-3b
  timeout_seconds: 90
  temperature: 0.4
  max_tokens: 700

system0:
  enabled: true             # 無効化不可
  emergency_stop: true
  max_action_duration_ms: 1000
  max_concurrent_actions: 1 # 1 固定
  stop_on_disconnect: true

memory:
  database: ./data/bedrock-ai/memory.db
  checkpoint_interval_seconds: 30
```

同じトークンを環境変数にセットし、設定検証を実行します：

```powershell
$env:MCBE_API_TOKEN = "replace-with-a-strong-local-token"
cargo run -p mcbe-rs-ai -- check-config --config crates/mcbe-rs-ai/config/default.yaml
```

`Configuration validated successfully ... auth_token_configured=true` と表示されれば OK です（トークン平文はログに出力されません）。

---

## 5. Step 4: 初回動作確認（読み取り専用モード `--read-only`）

まずは移動・採掘などの変更操作を一切行わない `--read-only` モードかつ回数制限付き（`--max-ticks 10`）で起動し、BDS からの観測と SQLite 記録を確認します。

```powershell
cargo run -p mcbe-rs-ai -- start `
  --config crates/mcbe-rs-ai/config/default.yaml `
  --read-only `
  --max-ticks 10
```

正常に終了したら、保存された状態と履歴を確認します：

```powershell
cargo run -p mcbe-rs-ai -- status --config crates/mcbe-rs-ai/config/default.yaml
cargo run -p mcbe-rs-ai -- memory --config crates/mcbe-rs-ai/config/default.yaml --limit 10
cargo run -p mcbe-rs-ai -- goals  --config crates/mcbe-rs-ai/config/default.yaml
```

---

## 6. Step 5: 自律モードでの稼働

読み取り専用モードでの接続・観測・永続化に問題がなければ、`--read-only` と `--max-ticks` を外して自律稼働を開始します。

```powershell
cargo run -p mcbe-rs-ai -- start --config crates/mcbe-rs-ai/config/default.yaml
```

> [!TIP]
> 頻繁に起動する場合は、事前にリリースビルドまたはデバッグビルドを作成してバイナリを直接実行すると起動が高速です。
> ```powershell
> cargo build --release -p mcbe-rs-ai
> .\target\release\mcbe-rs-ai.exe start --config crates/mcbe-rs-ai/config/default.yaml
> ```

---

## 7. Step 6: 稼働中の監視・一時停止・再開・緊急停止

エージェント稼働中、別ターミナルから以下のコマンドで安全に監視・制御できます（SQLite WAL の制御シグナル経由で連携します）。

| 操作 | コマンド | 動作 |
| --- | --- | --- |
| 状態確認 | `mcbe-rs-ai status -c <yaml>` | 現在の `safety_state`・目標 ID・最終更新時刻を表示 |
| 一時停止 | `mcbe-rs-ai pause -c <yaml>` | 実行中アクションをキャンセルし System 0 を `Paused` に移行 |
| 再開 | `mcbe-rs-ai resume -c <yaml>` | 安全再評価後に自律実行を再開 |
| 緊急停止・終了 | `mcbe-rs-ai stop -c <yaml>` | 緊急停止を発動し、実行中アクションをキャンセルして正常終了 |
| 記憶サマリ | `mcbe-rs-ai memory -c <yaml> --limit 10` | 目標数・エピソード数・行動ログ・LLM 実行回数を表示 |
| 目標一覧 | `mcbe-rs-ai goals -c <yaml>` | 長期/短期目標とステータス一覧を表示（`--active-only` 可） |

実行中ターミナルでの **`Ctrl-C`** でも、実行中アクションのキャンセル・最終状態の SQLite 保存・エピソード終了を行って安全に停止します。

---

## 8. 再起動時の動作（クラッシュ・切断リカバリ）

`mcbe-rs-ai` を再起動すると、自動的に以下の 8 ステップ復元シーケンスを実行します：
1. `./data/bedrock-ai/memory.db`（WAL モード）を開く
2. 保存済みの `agent_state` とアクティブな `goals` を復元
3. 前回実行中だった未完了アクション（`accepted` / `running`）を `interrupted` にマーク（**無条件再実行はしません**）
4. `mcbe-rs-api` へ再接続
5. 現在の実際の Minecraft 状態を再観測
6. 保存済み状態ではなく**実際の Minecraft 状態を正**として照合
7. System 2（またはフォールバック）で目標を再評価
8. System 0 の安全確認後に再開

---

## 9. トラブルシューティング

- **`HTTP 401 during WebSocket handshake`（認証エラー）**
  - `mcbe-rs-api` と `mcbe-rs-ai` の両方で同じ `MCBE_API_TOKEN` 環境変数が設定されているか確認してください。
- **`Minecraft session is disconnected` / `safety_state: emergency`**
  - `mcbe-rs-api` が起動しているだけで BDS に未接続の可能性があります。Step 1-2 の `{"op":"connect"}` を実行してください。
- **LLM 接続エラー / タイムアウトログが出る**
  - `llama-server` が `http://127.0.0.1:8081/v1` で起動しているか確認してください。なお、LLM が停止していてもエラーは `llm_runs` に記録され、エージェント自体は System 1（Rule-based）で安全に動作を継続します。
- **`llm.base_url must point to a local loopback endpoint`**
  - 外部クラウド AI API の利用は禁止されています。`127.0.0.1` / `localhost` / `[::1]` を指定してください。
- **現在の制約（未実装機能）**
  - `system1.policy: onnx`（将来の PPO/ONNX 推論）は未実装です。`rule_based` を使用してください。
  - 初期登録スキルは `observe_area` / `check_status` / `explore_nearby` / `evaluate_environment` / `wait_and_observe` の 5 種です。
