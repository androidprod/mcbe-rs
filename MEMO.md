# mcbe-rs モノレポ再編・Tauri 移行・Ore UI 導入計画

> 更新日: 2026-11-25  
> `implementation_plan.md` と同期した最新の構成・実装計画です。

## 1. 確定したアーキテクチャ方針

1. **Ore UI 採用方針 (`packages/mcbe-rs-ui`)**:
   - `Mojang/ore-ui` の中核状態管理である `@react-facet/core` と、Ore UI デザインシステム（Bedrock 風ベベル・カラーパレット・フォーカス枠・ピクセル調レイアウト）に準拠した React UI コンポーネント群を組み合わせて構築する。
2. **`mcbe-rs-api` と旧 `crates/mcbe-rs-webui` の整理**:
   - `crates/mcbe-rs-api` は Python 等からの外部操作向けに HTTP / WebSocket / MCP サーバーとして維持する。
   - 旧 `crates/mcbe-rs-webui` は廃止し、静的 WebUI（`apps/mcbe-rs-webui/dist`）およびテクスチャ配信機能を `crates/mcbe-rs-api` へ統合することで、`crates/` 配下を 5 クレートに統一する。
3. **Tauri (`apps/mcbe-rs-desktop`) のハイブリッド接続**:
   - デフォルトは `src-tauri` 内で `mcbe-rs-runtime::Controller` をインプロセス起動し、`#[tauri::command]` と Tauri Event で通信する。
   - 外部で動作する `mcbe-rs-api` サーバーへの WebSocket 接続モード（`packages/mcbe-rs-client` の WebSocket アダプター利用）にも切り替え可能にする。
4. **パッケージマネージャー**:
   - ルート `package.json` で **npm workspaces**（`apps/*`, `packages/*`）を使用する。

## 2. ターゲットディレクトリ構成

```text
mcbe-rs/
├── Cargo.toml
├── Cargo.lock
├── package.json
│
├── crates/
│   ├── mcbe-rs-core/      # Bedrock プロトコル・NetherNet・ワールド・物理・レジストリ・認証
│   ├── mcbe-rs-types/     # 共有型定義（SessionStatus, SessionPhase, Command, Events, Terrain 等）
│   ├── mcbe-rs-runtime/   # Controller・20Hz tick/recv セッション駆動ループ・イベント配信
│   ├── mcbe-rs-api/       # Axum HTTP/WS/MCP サーバー + 静的 WebUI/テクスチャ配信
│   └── mcbe-rs-cli/       # CLI フロントエンド・ヘッドレス検証
│
├── apps/
│   ├── mcbe-rs-webui/     # Vite + React ブラウザ版フロントエンド
│   │   ├── src/
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   └── mcbe-rs-desktop/   # Tauri v2 デスクトップアプリ
│       ├── src/
│       │   ├── main.tsx
│       │   └── App.tsx
│       ├── src-tauri/
│       │   ├── src/
│       │   │   ├── main.rs
│       │   │   ├── lib.rs
│       │   │   ├── state.rs
│       │   │   └── commands.rs
│       │   ├── capabilities/
│       │   ├── icons/
│       │   ├── Cargo.toml
│       │   └── tauri.conf.json
│       └── package.json
│
└── packages/
    ├── mcbe-rs-ui/        # Ore UI + @react-facet/core + Three.js 3D ビューポート
    ├── mcbe-rs-client/    # トランスポート抽象 (WebSocket / Tauri invoke+listen)
    └── mcbe-rs-api-types/ # mcbe-rs-types に対応する TypeScript 型定義
```

## 3. 実装フェーズ

1. **Phase 1: Rust ワークスペース分割 (`crates/`)**
   - `mcbe-rs-types` 切り出し、`mcbe-rs-core` 整理、`mcbe-rs-runtime` 抽出、`mcbe-rs-api` / `mcbe-rs-cli` 更新。
2. **Phase 2: Frontend モノレポ基盤 (`packages/`)**
   - `mcbe-rs-api-types`, `mcbe-rs-client`, `mcbe-rs-ui`（Ore UI コンポーネント + Three.js 移植）の構築。
3. **Phase 3: Vite WebUI (`apps/mcbe-rs-webui`)**
   - Vite 環境構築、テクスチャアセット移行、API プロキシ設定。
4. **Phase 4: Tauri v2 Desktop (`apps/mcbe-rs-desktop`)**
   - `src-tauri`（`main.rs`, `lib.rs`, `state.rs`, `commands.rs`, `tauri.conf.json`, `capabilities/`）および React エントリの構築。
5. **Phase 5: クリーンアップ & 検証**
   - 旧 `nextjs-webui/`・旧 `crates/mcbe-rs-webui/` の整理、`cargo test --workspace`・`npm run build`・`cargo check -p mcbe-rs-desktop` による全検証。
