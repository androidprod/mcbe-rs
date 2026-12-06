# MCP 実装と低遅延化メモ

更新: 2026-12-05

## 調査結果

- MCP SDK依存はありません。`crates/mcbe-rs-api/Cargo.toml` の依存と `src/mcp.rs` を確認し、Streamable HTTP と stdio JSON-RPC を独自実装していることを確認しました。
- protocol versionは `2025-03-26` を既定とし、`2025-06-18`、`2024-11-05` も交渉対象です。
- HTTP経路: `main` → `Controller::start` → `web::router_with_auth` → `McpHttpState` → `handle_rpc` → `CommandBackend::Direct` → `Controller::call`。
- Core / Sessionの所有者は `mcbe-rs-runtime::Controller` の単一owner taskです。Controller cloneは容量32のTokio mpsc senderとbroadcast senderを共有し、個々の呼び出しはoneshotで応答を受け取ります。Coreセッションはownerが保持し、MCPリクエストごとには作り直しません。
- 既存 `mcp --stdio` 経路: stdio JSON-RPC → `Bridge` → 常駐WebSocket `/ws`（未接続時はHTTP `/command` fallback）→ Controller。MCP initialize状態とreqwest clientは子プロセス内で保持されます。stdioモード単体ではCoreを起動せず、別途起動済みAPIが必要です。
- stdoutはstdio応答のみ、起動・任意診断はstderrです。`MCBE_MCP_TRACE=1` でリクエストID、tool名、ハンドラー経過時間をstderrへ出します。

## 現在のMCPツール面

公開するMCP toolは次の4つに整理しています。

- `api_ping`: Controllerのliveness確認。
- `api_controller`: `commands` に1..=64件のController commandを渡し、順番に実行します。Command型で全件を先に検証し、ネストしたqueueは禁止です。optional引数の明示的nullは正規化します。`stop_on_error`、`step_delay_ms`、`timeout_ms`を指定でき、失敗時は完了済み・失敗・未実行を結果から区別できます。
- `api_command_help`: `api_controller` に投入できるController操作とその入力schemaを返します。ネストした `execute_sequence` は除外し、`query`で絞り込めます。
- `api_disconnect`: Controllerが保持するBedrockセッションを切断します。

`api_controller` は既存のruntime `ExecuteSequence` に委譲するため、操作順とControllerの単一ownerによる整合性を保ちます。状態変更の並列実行はしません。`tools/list` には上記4つだけを返し、各Controller operationはCommandHelpから確認します。

前段階の個別ゲームツール、snapshot、metrics参照、TaskManager用toolsはMCP tool一覧から外しています。内部のリクエスト計測とstderr traceは残しています。既存のStreamable HTTP resources/prompts RPCはまだ互換用に残っていますが、Controller操作の入口は4つのtoolに集約しました。

直接経路の入力エラーは既存Failure分類を維持し、スタックトレース全体ではなく短いエラー文字列を返します。

## レイテンシ計測

同一テストプロセス内のloopback APIを使い、`api_ping` MCP toolを各100回、直列で比較しました。Bedrock接続・ゲーム処理・AI推論は含まず、主にMCPハンドラーとローカルWebSocket hopの差を測っています。テスト: `mcp_direct_stdio_dispatch_has_transport_comparison_benchmark`。

| 経路 | P50 | P95 | P99 |
|---|---:|---:|---:|
| 既存stdio相当のlocal WebSocket proxy | 248.3 µs | 289.7 µs | 322.9 µs |
| 直接Controller | 24.1 µs | 25.1 µs | 29.8 µs |

この比較では直接経路が約10分の1のハンドラー往復時間でした。ゲーム接続時のレイテンシ改善率として一般化はできません。CPU・メモリ測定も未実施です。

## 既知の制約・次の改善候補

- stdioの受信ループは1リクエストずつ処理します。長いController queue中は後続stdio要求を読みません。HTTPで並行要求されたqueueもController ownerで直列化されます。
- Controllerのmpsc容量は32ですが、queue投入待ちと各command実行待ちを別々に計測・timeoutする仕組みは未実装です。Command送信後は必ず取り消せるとは限らないため、期限を追加する際は結果不確定状態を返す必要があります。
- Streamable HTTP resources/prompts RPCは現状互換用に残っていますが、MCP toolとして公開するのは4つだけです。
- 既存Streamable HTTP実装、stdio initialize、4-tool一覧、CommandHelpのoperation/schema一覧、Controller queueの順序・入力検証、イベント、直接/WS latency比較は `cargo test -p mcbe-rs-api` で確認しています。
- 実Bedrockサーバー接続での操作レイテンシ、長時間queue負荷時のメモリ、Controller queue待ち時間は未計測です。次は状態読み取り・短い操作・複数command queueを実サーバーで計測してください。
