<div align="center">
  <img src="assets/Bedrock.webp" alt="mcbe-rs" width="128" height="128" />
  <h1>mcbe-rs</h1>
  <p>Rust 製の Minecraft Bedrock Edition（統合版）クライアントです。CLI、3D WebUI、OBS 配信ビュー、HTTP / WebSocket / MCP 制御 API を備えています。</p>
  <p>
    <a href="README.md">English</a> |
    <a href="README.ja.md">日本語</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/rust-2024%20edition-orange" alt="Rust 2024 Edition" />
    <img src="https://img.shields.io/badge/bedrock-protocol%20v2259-green" alt="Bedrock Protocol V2259" />
    <img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="License Apache-2.0" />
  </p>
</div>

## 概要

> [!WARNING]
> 本ツールは個人での実験的な用途に限り使用し、公開サーバーでは使用しないでください。

`mcbe-rs` は、公式のゲームクライアントを起動せずに Minecraft 統合版のサーバーやフレンドワールドへ接続できるツール群です。ターミナルからの接続確認、ブラウザ上の 3D WebUI での操作や観戦、MCP 経由の AI エージェント操作、OBS 向けの配信画面表示に対応しています。

主な通信経路には NetherNet を使用します（専用サーバー向けの HTTP シグナリング、ローカル向けの LAN UDP 探索、フレンドワールド向けの Xbox Live Player Messaging WebSocket シグナリング）。プロトコルバージョンは `bedrock-rs` の `V2259`（Bedrock `1.26.70`）に固定されています。

## 主な機能

- NetherNet HTTP シグナリング経由のサーバー接続（オフラインログインおよび Microsoft デバイスコード認証によるオンラインログイン）。
- Xbox Live フレンドワールドおよび LAN NetherNet ワールドの一覧取得と参加（CLI、HTTP / MCP API、WebUI タイトル画面のすべてから利用可能）。
- ワールドとゲーム状態のデコードと管理（サブチャンク、バイオーム色の境界グラデーション、衝突判定、インベントリやコンテナ、クラフト、採掘、ブロック設置、エンティティ、クリエイティブ飛行など）。
- Three.js と React で構成されたブラウザ 3D WebUI（`mcbe-rs-api` に組み込み済み）および Tauri デスクトップアプリ。
- 自動化や AI エージェント向けのローカル制御 API（HTTP `POST /command`、WebSocket `GET /ws`、Streamable HTTP / stdio 対応の MCP `/mcp`）。
- OBS Browser Source 用の 3D ビューポートと操作パネルを提供する配信サイドカー（`mcbe-rs-stream`）。

## プロジェクト構成

| パス | 役割 |
| --- | --- |
| `crates/mcbe-rs-core` | Bedrock セッション本体、NetherNet / Xbox Live フレンド接続、チャンク復元、物理演算、エンティティ、インベントリ |
| `crates/mcbe-rs-runtime` | セッション管理、コマンドバッチ実行、地形スナップショット、MCP 実行ログ |
| `crates/mcbe-rs-api` | ループバック専用の HTTP / WebSocket / MCP サーバー兼 WebUI ホスト |
| `crates/mcbe-rs-stream` | OBS 配信コントロールパネルおよび Browser Source 用 3D ビューポート（`127.0.0.1:8788`） |
| `crates/mcbe-rs-cli` | サーバー照会、サーバー接続、フレンドワールド探索・参加用の CLI |
| `crates/mcbe-rs-types` | コマンド、状態、イベントの共通型定義 |
| `apps/mcbe-rs-webui` | ブラウザ 3D クライアントのフロントエンド |
| `apps/mcbe-rs-desktop` | Tauri デスクトップアプリ |

## クイックスタート

### 動作環境

- Rust ツールチェーン（Rust 1.93 以降、Cargo）
- Node.js 20 以上と npm（WebUI のビルドや開発を行う場合のみ必要）
- NetherNet HTTP シグナリングに対応した Bedrock サーバー、LAN ワールド、またはフレンドワールドに参加可能な Microsoft アカウント

### 1. CLI からサーバーへ接続する

```sh
# サーバー情報（バージョン、プロトコル番号、人数）を取得
cargo run -p mcbe-rs-cli -- query 127.0.0.1:19132

# オフライン名で接続（online-mode=false のサーバー向け）
cargo run -p mcbe-rs-cli -- connect 127.0.0.1:19132 PlayerName

# Microsoft アカウントでオンライン接続（初回はデバイスコード認証を表示）
cargo run -p mcbe-rs-cli -- connect-online 127.0.0.1:19132
```

別の Microsoft アカウントでサインインし直したい場合は、`connect-online`・`friends`・`join-friend` に `--reauth` を付けて実行します。

### 2. フレンドワールドを探して参加する

```sh
# 参加可能な Xbox Live フレンドワールドと LAN ワールドを一覧表示
cargo run -p mcbe-rs-cli -- friends

# ホストのゲーマータグ、ワールド名、または NetherNet ID を指定して参加
cargo run -p mcbe-rs-cli -- join-friend "FriendGamertag"
```

### 3. API サーバー・WebUI・MCP を起動する

```sh
# サーバー指定で起動（オフライン）
cargo run -p mcbe-rs-api -- serve 127.0.0.1:19132 --offline BotName

# サーバー指定で起動（保存済み Microsoft アカウントを使用）
cargo run -p mcbe-rs-api -- serve 127.0.0.1:19132 --online

# フレンドワールド待機モードで起動（起動後に WebUI や API からワールドを選択）
cargo run -p mcbe-rs-api -- serve --friends --online
```

起動後、ブラウザで `http://127.0.0.1:8787/` を開くと WebUI が表示されます。タイトル画面から設定済みサーバーへの接続、「フレンドワールド (Friends / LAN)」からの参加、またはサーバー不要のローカル練習ワールドを利用できます。

OBS 向けの配信サーバー（`http://127.0.0.1:8788`）を同時に起動したい場合は、`--stream`（ポート変更時は `--stream-port <port>`）を追加してください。

## WebUI とバニラアセットの準備

V2259 のブロック状態 25,047 件とアイテム ID 2,109 件を同梱しています。WebUI は Bedrock 1.26.70 の [バニラリソースパック](https://github.com/YozakuraStudios/MCBVanillaResourcePack) から抽出したテクスチャとエンティティモデルを使用します。WebUI をビルドする前に準備スクリプトを実行してください。

```sh
npm install
npm run prepare-vanilla-packs
npm run prepare-block-catalog
npm run build:webui
```

フロントエンド開発時は `mcbe-rs-api` を起動した状態で `npm run dev:webui` を実行します。手元に展開済みのリソースパックを使う場合は環境変数 `MCBE_RESOURCE_PACK_DIR` を指定してください。

Rust 側のブロック・アイテム表を再生成するには `npm run prepare-blocks-2259` を実行します。1.26.70 のデータに物理情報がない箇所には、1.26.60 の同じ状態または同等の形状を使用します。

準備スクリプトで取得するバニラアセットの権利は Mojang / Microsoft に帰属します。アセットを同梱したビルドを再配布する場合は利用規約を確認してください。

## API・WebSocket・MCP 連携

`mcbe-rs-api` はデフォルトで `127.0.0.1:8787` にバインドされます（`MCBE_API_BIND` で変更可能、ループバック専用）。`--no-auth` または `MCBE_API_NO_AUTH=1` を指定しない限り、すべてのエンドポイントで Bearer トークン認証が必要です。

- `POST /command`: JSON 形式でコマンドを実行（例: `{"op":"observation"}`、`{"op":"list_friend_worlds"}`、`{"op":"join_friend_world","query":"FriendName"}`）。
- `GET /ws`: コマンド送信とリアルタイムイベント受信（`text_received`、`motion_updated`、`block_updated`、`entity_spawned` など）。
- `GET /friends/worlds`: 検出した Xbox Live フレンドワールドと LAN ワールドの一覧を取得。
- `POST /mcp`, `GET /mcp`, `DELETE /mcp`: AI クライアント向けの Streamable HTTP MCP エンドポイント。
- `mcbe-rs-api mcp --stdio <target> (--offline <name> | --online)`: ローカルの HTTP ホップを挟まずに動作する直結 stdio MCP サーバー。

全コマンドの一覧、エラーコード、イベント形式の詳細は `cargo run -p mcbe-rs-api -- --help` または [api-reference.txt](crates/mcbe-rs-api/src/api-reference.txt) を参照してください。

## アカウントキャッシュとセキュリティ上の注意

- オンライン認証のリフレッシュ資格情報は、Unix 環境では `$XDG_STATE_HOME/mcbe-rs/account.json`（または `~/.local/state/mcbe-rs/account.json`）に暗号化されず保存されます（ディレクトリ権限 `0700`、ファイル権限 `0600`）。パスワードと同様に扱い、リポジトリへのコミットや共有は行わないでください。
- アカウントキャッシュは同時に 1 プロセスのみが利用できます。
- API トークンは Unix では `account.json` と同じディレクトリに自動生成されます。環境変数 `MCBE_API_TOKEN` または `MCBE_API_TOKEN_FILE` でも指定できます。
- `mcbe-rs-api` はループバックアドレスにのみバインドされます。別マシンからアクセスする場合は SSH ポートフォワーディングまたは認証付き TLS リバースプロキシを使用してください。外部に API のみ公開する場合は `MCBE_API_DISABLE_SESSION_TOKEN=1` を設定し、プロキシ側で `/session-token` を遮断してください。
- サーバー直接接続コマンドは NetherNet HTTP シグナリングを前提としており、RakNet のみの UDP サーバーには接続できません。公開サーバーの `online-mode` をテスト目的で無効にしないでください。

## ライセンス

本プロジェクトは Apache-2.0 License のもとで公開されています。詳細は [LICENSE](LICENSE) を参照してください。
