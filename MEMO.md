Phase 0 — 技術選定・開発基盤設計

仕様確定
 Pure Rust / Windows・Linux / Bedrock + Realms + Friends
今回の仕様では、最初からRealmsやフレンドワールドまで考慮した設計にします。ただし、実装順序は通常のBedrock Dedicated Server接続を優先します。

特に注意したいのは、Realms・フレンドワールドへの接続は、通常のBedrockサーバー接続とは別の課題があることです。Microsoft / Xbox認証だけでなく、招待・セッション検索・参加権限・マッチメイキングなどの対応が必要になります。
1. 対応バージョンの確定
2026年11月15日時点で確認できる最新の安定版は以下です。
Minecraft Bedrock
Stable

1.26.62
項目	値
Release	2026-11-05
Protocol	2225
対応方針	最新安定版
Preview	対象外

出典：Mojang Bedrock Protocol Documentation
Protocol Changelog

Minecraft Bedrock Protocol+1
プロトコルのバージョンはソースコードに直接散在させず、中央で管理します。

また、最新安定版への更新時には、パケットスキーマとBlock Runtime IDの変更を検証する仕組みを作ります。
2. 技術スタックを確定
領域	採用技術	方針
Language	Rust stable	Pure Rust
Edition	Rust 2024	固定
Game Engine	Bevy 0.19系	ECS・アプリ管理
Graphics	wgpu	Bevy経由
Window	winit	Bevy経由
Protocol	bedrock-rs	既存機能を再利用
Networking	Tokio	非同期通信
Math	glam	ベクトル演算
Serialization	serde	設定・データ
Compression	bedrock-rs優先	プロトコル互換
Authentication	bedrock-rs + 独自Adapter	Microsoft / Xbox
Audio	Kira	音声
Debug UI	egui	開発者用
Logging	tracing	ログ・診断
Error Handling	thiserror / anyhow	エラー処理
Testing	cargo test	自動テスト

Bevy 0.19は公式セットアップガイドで案内されているバージョンです。Bevyは比較的頻繁に破壊的変更があるため、開発中はバージョンを固定します。

bevy.org+1

設計上の重要な決定
- Bevyは描画とECSの基盤として使う。
- bedrock-rsは通信・プロトコル処理の基盤として使う。
- Tokioはネットワーク側に閉じ込める。
- ゲームロジックはBevy固有APIから独立させる。
- RealmsのAPIをProtocol crateに直接混ぜない。
3. bedrock-rsの採用範囲
公式リポジトリのREADMEで確認できる機能は次のとおりです。
Feature	用途	採用
protocol	Bedrockパケット	採用
network	圧縮・暗号化・通信補助	採用
auth	Xbox Live認証関連	採用・要検証
level	ワールド読み書き	将来
form	JSON Forms	採用
addon	Behavior / Resource Pack	採用

出典：bedrock-rs。

GitHub

注意点として、auth が存在することは、Microsoftアカウントの完全なサインインやRealms参加機能まで実装済みという意味ではありません。

Phase 0では以下を調査します。
- Microsoft OAuth認証フロー
- Xbox Live認証
- XSTSトークン取得
- Minecraftサービスの認証
- Realmsの一覧取得・参加
- フレンドワールドの招待・参加
- セッション情報とトークンの安全な保存
Realmsとフレンドワールドは session crateに分離し、通常サーバーへの接続機能とは独立して実装します。
4. Cargo Workspace設計
最初から大量のcrateを作る必要はありません。

Phase 0では、次の8つを作成する構成を推奨します。

bedrock-client/
├── Cargo.toml
├── Cargo.lock
├── rust-toolchain.toml
├── .gitignore
├── README.md
├── DESIGN.md
│
├── apps/
│   └── client/
│       └── src/
│           └── main.rs
│
├── crates/
│   ├── client-core/
│   │   └── src/lib.rs
│   │
│   ├── bedrock-adapter/
│   │   └── src/lib.rs
│   │
│   ├── session/
│   │   └── src/lib.rs
│   │
│   ├── world/
│   │   └── src/lib.rs
│   │
│   ├── renderer/
│   │   └── src/lib.rs
│   │
│   ├── platform/
│   │   └── src/lib.rs
│   │
│   └── config/
│       └── src/lib.rs
│
├── tests/
│   ├── protocol/
│   ├── integration/
│   └── compatibility/
│
├── tools/
│   └── protocol-inspector/
│
└── docs/
    ├── architecture/
    ├── protocol/
    ├── authentication/
    └── compatibility/



各crateの責務
Crate	担当
client	アプリ起動・Bevy統合
client-core	Tick・イベント・ゲーム状態
bedrock-adapter	bedrock-rsとの接続
session	サーバー・Realms・招待管理
world	Chunk・Block・Biome
renderer	3D描画
platform	Windows / Linux固有処理
config	設定・プロファイル

依存関係
#chatgpt-mermaid-_r_110_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-_r_110_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_110_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_110_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-_r_110_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-_r_110_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-_r_110_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-_r_110_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-_r_110_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-_r_110_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-_r_110_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-_r_110_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_110_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_110_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-_r_110_ p{margin:0;}#chatgpt-mermaid-_r_110_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_110_ .cluster-label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_110_ .cluster-label span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_110_ .cluster-label span p{background-color:transparent;}#chatgpt-mermaid-_r_110_ .label text,#chatgpt-mermaid-_r_110_ span{fill:rgb(237, 237, 237);color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_110_ .node rect,#chatgpt-mermaid-_r_110_ .node circle,#chatgpt-mermaid-_r_110_ .node ellipse,#chatgpt-mermaid-_r_110_ .node polygon,#chatgpt-mermaid-_r_110_ .node path{fill:rgb(17, 40, 19);stroke:rgb(58, 132, 63);stroke-width:1px;}#chatgpt-mermaid-_r_110_ .rough-node .label text,#chatgpt-mermaid-_r_110_ .node .label text,#chatgpt-mermaid-_r_110_ .image-shape .label,#chatgpt-mermaid-_r_110_ .icon-shape .label{text-anchor:middle;}#chatgpt-mermaid-_r_110_ .node .katex path{fill:#000;stroke:#000;stroke-width:1px;}#chatgpt-mermaid-_r_110_ .rough-node .label,#chatgpt-mermaid-_r_110_ .node .label,#chatgpt-mermaid-_r_110_ .image-shape .label,#chatgpt-mermaid-_r_110_ .icon-shape .label{text-align:center;}#chatgpt-mermaid-_r_110_ .node.clickable{cursor:pointer;}#chatgpt-mermaid-_r_110_ .root .anchor path{fill:rgb(175, 175, 175)!important;stroke-width:0;stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_110_ .arrowheadPath{fill:rgb(175, 175, 175);}#chatgpt-mermaid-_r_110_ .edgePath .path{stroke:rgb(175, 175, 175);stroke-width:1px;}#chatgpt-mermaid-_r_110_ .flowchart-link{stroke:rgb(175, 175, 175);fill:none;}#chatgpt-mermaid-_r_110_ .edgeLabel{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_110_ .edgeLabel p{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-_r_110_ .edgeLabel rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_110_ .labelBkg{background-color:rgba(0, 0, 0, 0.5);}#chatgpt-mermaid-_r_110_ .cluster rect{fill:rgb(48, 48, 48);stroke:rgba(255, 255, 255, 0.15);stroke-width:1px;}#chatgpt-mermaid-_r_110_ .cluster text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_110_ .cluster span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_110_ div.mermaidTooltip{position:absolute;text-align:center;max-width:200px;padding:2px;font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:12px;background:rgb(48, 48, 48);border:1px solid rgba(255, 255, 255, 0.15);border-radius:2px;pointer-events:none;z-index:100;}#chatgpt-mermaid-_r_110_ .flowchartTitleText{text-anchor:middle;font-size:18px;fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_110_ rect.text{fill:none;stroke-width:0;}#chatgpt-mermaid-_r_110_ .icon-shape,#chatgpt-mermaid-_r_110_ .image-shape{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_110_ .icon-shape p,#chatgpt-mermaid-_r_110_ .image-shape p{background-color:rgb(0, 0, 0);padding:2px;}#chatgpt-mermaid-_r_110_ .icon-shape .label rect,#chatgpt-mermaid-_r_110_ .image-shape .label rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_110_ .label-icon{display:inline-block;height:1em;overflow:visible;vertical-align:-0.125em;}#chatgpt-mermaid-_r_110_ .node .label-icon path{fill:currentColor;stroke:revert;stroke-width:revert;}#chatgpt-mermaid-_r_110_ .node .neo-node{stroke:rgb(58, 132, 63);}#chatgpt-mermaid-_r_110_ [data-look="neo"].node rect,#chatgpt-mermaid-_r_110_ [data-look="neo"].cluster rect,#chatgpt-mermaid-_r_110_ [data-look="neo"].node polygon{stroke:url(#chatgpt-mermaid-_r_110_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_110_ [data-look="neo"].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-_r_110_ [data-look="neo"].node path{stroke:url(#chatgpt-mermaid-_r_110_-gradient);stroke-width:1px;}#chatgpt-mermaid-_r_110_ [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_110_ [data-look="neo"].node .neo-line path{stroke:rgb(58, 132, 63);filter:none;}#chatgpt-mermaid-_r_110_ [data-look="neo"].node circle{stroke:url(#chatgpt-mermaid-_r_110_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_110_ [data-look="neo"].node circle .state-start{fill:#000000;}#chatgpt-mermaid-_r_110_ [data-look="neo"].icon-shape .icon{fill:url(#chatgpt-mermaid-_r_110_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_110_ [data-look="neo"].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-_r_110_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_110_ .node text{font-size:14px;font-weight:600;letter-spacing:normal;fill:rgb(140, 223, 173);}#chatgpt-mermaid-_r_110_ .edgeLabels text{font-size:13px;font-weight:600;letter-spacing:-0.08px;fill:rgb(140, 223, 173);}#chatgpt-mermaid-_r_110_ .node tspan[font-weight="normal"],#chatgpt-mermaid-_r_110_ .edgeLabels tspan[font-weight="normal"]{font-weight:600;}#chatgpt-mermaid-_r_110_ .edgeLabel .label rect{opacity:1;rx:13px;ry:13px;fill:rgb(2, 28, 12);stroke:rgb(26, 75, 45);stroke-width:1px;}#chatgpt-mermaid-_r_110_ .node rect,#chatgpt-mermaid-_r_110_ .node circle,#chatgpt-mermaid-_r_110_ .node ellipse,#chatgpt-mermaid-_r_110_ .node polygon,#chatgpt-mermaid-_r_110_ .node path{fill:rgb(0, 55, 22);stroke:rgba(255, 255, 255, 0.1);stroke-width:1px;}#chatgpt-mermaid-_r_110_ .node rect{rx:16px;ry:16px;}#chatgpt-mermaid-_r_110_ .mermaid-decision .label-container{fill:rgb(2, 28, 12);stroke:rgb(26, 75, 45);stroke-dasharray:2,2;}#chatgpt-mermaid-_r_110_ .edgePaths .flowchart-link{stroke:rgb(175, 175, 175);stroke-width:1px;stroke-linecap:round;stroke-linejoin:round;}#chatgpt-mermaid-_r_110_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_110_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}clientclient-corebedrock-adaptersessionworldrendererplatformconfig





重要なのは、world が renderer に依存しないことです。

ワールドデータと描画処理を分離することで、描画エンジンの変更やテストが容易になります。
5. Cargo.toml
以下をWorkspaceのルートに配置します。

[workspace]
resolver = "3"
members = [
    "apps/client",
    "crates/client-core",
    "crates/bedrock-adapter",
    "crates/session",
    "crates/world",
    "crates/renderer",
    "crates/platform",
    "crates/config",
]

[workspace.package]
version = "0.1.0"
edition = "2024"
license = "Apache-2.0"

[workspace.dependencies]
# Game Engine
bevy = "0.19"

# Bedrock
bedrock = {
    git = "https://github.com/bedrock-crustaceans/bedrock-rs.git",
    default-features = false,
    features = [
        "protocol",
        "network",
        "auth",
        "form",
        "addon",
    ]
}

# Async
tokio = {
    version = "1",
    features = [
        "rt-multi-thread",
        "macros",
        "sync",
        "time",
        "net",
    ]
}

# Serialization
serde = { version = "1", features = ["derive"] }
serde_json = "1"
toml = "0.9"

# Math
glam = "0.30"

# Networking / Data
bytes = "1"
futures = "0.3"
uuid = { version = "1", features = ["v4", "serde"] }
url = "2"

# HTTP / Authentication research
reqwest = {
    version = "0.12",
    default-features = false,
    features = ["json", "rustls-tls"]
}

# Error Handling
anyhow = "1"
thiserror = "2"

# Logging
tracing = "0.1"
tracing-subscriber = {
    version = "0.3",
    features = ["env-filter", "fmt"]
}

# Configuration
directories = "6"



これは初期依存関係の候補です。実際のビルド前に各crateの依存バージョンとRust MSRVを確認してください。特に glam はBevyが使用するバージョンと統一するのが安全です。

bedrock-rs はGit依存なので、動作確認後にコミットを固定して再現可能なビルドにします。
依存関係の注意点
- bevy の内部で利用される wgpu や winit を重複して直接追加しない。
- tokio をBevyのECS内部に直接持ち込まない。
- reqwest は公式に利用可能なサービスAPIの調査後に必要なcrateだけに導入する。
- rapier3d などの汎用物理エンジンは初期段階では導入しない。
- HTTP・認証通信ではRustlsを優先し、ネイティブTLS依存を減らす。
6. バージョン管理・互換性管理
MinecraftはアップデートでProtocolやBlock Stateが変更されるため、バージョン管理を独立させます。

推奨ファイル：

config/versions.toml
[game]
edition = "bedrock"
minecraft_version = "1.26.62"
protocol_version = 2225
channel = "stable"

[client]
minimum_supported_version = "1.26.62"
allow_preview = false


さらに次の仕組みを作ります。
機能	内容
Protocol Registry	パケットID管理
Version Registry	バージョン管理
Block Registry	Block State管理
Entity Registry	Entity Type管理
Compatibility Tests	バージョン別テスト
Update Checker	新しい安定版の検出

bedrock-rsの互換性確認
ここはPhase 0の最重要調査項目です。

最新の安定版はProtocol 2225ですが、bedrock-rsのREADMEには対応Protocolの具体的なバージョンが明記されていません。したがって、現時点で2225に完全対応しているとは判断できません。

GitHub+1

以下を確認します。
- [ ] Protocol 2225のPacket定義
- [ ] Login / PlayStatusの処理
- [ ] StartGameのデコード
- [ ] NetworkSettings / Compression
- [ ] RakNet接続
- [ ] Resource Pack関連Packet
- [ ] Block Paletteのデコード
- [ ] PlayerAuthInput
- [ ] Encryption / Login Chain
不足している部分は、bedrock-adapter で補完する方針です。

Protocol実装を丸ごと二重に作るのではなく、既存ライブラリに足りない部分だけを独立実装します。
7. Realms・フレンドワールドの設計
今回の仕様で最も注意が必要な部分です。

通常サーバー接続とRealms接続を同じ処理に押し込まないようにします。
Session Architecture
Session Manager

共通接続インターフェース

Server

IP / Port

RakNet


Realms

Realm List

Join Session


Friends

Invitations

Join Session




Connection Transport

接続方式の違いを吸収する層


Bedrock Protocol


session の内部は次のように分けます。
session/
├── src/
│   ├── lib.rs
│   ├── manager.rs
│   ├── state.rs
│   │
│   ├── server/
│   │   ├── direct.rs
│   │   └── discovery.rs
│   │
│   ├── realms/
│   │   ├── client.rs
│   │   ├── listing.rs
│   │   └── join.rs
│   │
│   ├── friends/
│   │   ├── presence.rs
│   │   ├── invitation.rs
│   │   └── join.rs
│   │
│   └── transport/
│       ├── raknet.rs
│       └── relay.rs


ここでの relay.rs は将来の抽象化用で、実際の対応方式は調査後に決定します。

Realms対応の技術的な注意
- RealmsのサービスAPIと通常のRakNet接続は別物。
- フレンドワールドの招待情報と接続先情報の取得は別工程。
- Microsoft / Xboxの認証とMinecraftサービスの認証を区別する。
- セッション参加に必要な権限・契約・アカウント設定を尊重する。
- 非公開APIへの依存や認証制限の回避は設計に含めない。
Realmsやフレンドワールドについては、公式に利用可能な接続方法を確認できるまで、対応確定とは扱いません。
8. Phase 0の実装タスク
Phase 0 Task List
以下の順番で進めます。
ID	タスク	優先度
P0-01	Rust環境構築	必須
P0-02	Windows / Linuxビルド確認	必須
P0-03	Cargo Workspace構築	必須
P0-04	Bevy起動確認	必須
P0-05	bedrock-rs API調査	必須
P0-06	Protocol 2225互換性調査	必須
P0-07	RakNet接続方式調査	必須
P0-08	Microsoft / Xbox認証調査	必須
P0-09	Realms / Friends接続方式調査	必須
P0-10	依存関係整理	高
P0-11	Logging / Error Handling	高
P0-12	CI/CD構築	高
P0-13	DESIGN.md作成	高
P0-14	ライセンス・依存関係確認	高

開発環境
Windowsでは以下を使用します。
- Rust stable
- Visual Studio C++ Build Tools
- Windows SDK
- Git
- VS Code + rust-analyzer
LinuxではBevy公式のLinux依存関係を導入します。OpenGL/Vulkanなどのグラフィックス環境も確認します。

bevy.org

RustのバージョンはBevyのMSRVに合わせて最新stableを利用します。
初期セットアップコマンド
Windows PowerShell / Linux Bashのどちらでも実行できます。

# Rust environment
rustup update stable
rustup default stable

# Project
mkdir bedrock-client
cd bedrock-client

# Git
git init

# Workspace
cargo new --lib crates/client-core
cargo new --lib crates/bedrock-adapter
cargo new --lib crates/session
cargo new --lib crates/world
cargo new --lib crates/renderer
cargo new --lib crates/platform
cargo new --lib crates/config
cargo new --bin apps/client

# Rust components
rustup component add rustfmt
rustup component add clippy

# Check
cargo metadata --no-deps
cargo fmt --all --check
cargo check --workspace
cargo test --workspace



ルートの Cargo.toml を先ほどのWorkspace設定に変更してからチェックしてください。
CI/CD
GitHub ActionsでWindowsとLinuxを両方テストします。

name: Rust CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    strategy:
      matrix:
        os:
          - windows-latest
          - ubuntu-latest

    runs-on: ${{ matrix.os }}

    steps:
      - uses: actions/checkout@v4

      - uses: dtolnay/rust-toolchain@stable
        with:
          components: rustfmt, clippy

      - uses: Swatinem/rust-cache@v2

      - name: Format
        run: cargo fmt --all --check

      - name: Check
        run: cargo check --workspace

      - name: Clippy
        run: cargo clippy --workspace --all-targets -- -D warnings

      - name: Test
        run: cargo test --workspace



実際のリポジトリでは、利用するGitHub Actionsのバージョンを確認して固定し、依存関係の更新も管理します。
9. Phase 0の完了条件
Phase 0は、以下をすべて達成したら完了とします。
Definition of Done
進捗
0/10



[ ] Windowsでcargo checkが成功する
[ ] Linuxでcargo checkが成功する
[ ] Bevyのウィンドウが起動する
[ ] 8つのcrateがWorkspaceとして認識される
[ ] bedrock-rsの依存関係が解決できる
[ ] Protocol 2225の対応状況を確認する
[ ] RakNetの接続経路を確認する
[ ] 認証・Realms・Friendsの技術調査を完了する
[ ] CIがWindows / Linuxで成功する
[ ] DESIGN.mdと技術選定資料が完成する

10. 最終的な開発方針
今回の仕様をまとめると、以下の構成になります。
項目	決定内容
Project	Rust Bedrock Client
Language	Pure Rust
Edition	2024
Engine	Bevy 0.19
Graphics	wgpu
Protocol	bedrock-rs
Async	Tokio
Target	Windows / Linux
Minecraft	1.26.62
Protocol	2225
Server	通常サーバー
Online	Realms / Friends
Singleplayer	Phase 0〜9の後に追加
License	Apache-2.0を推奨

重要なリスク
リスク	対応
bedrock-rsのProtocol未対応	Adapterで補完
Microsoft認証の変更	Authを独立crate化
Realms接続の制約	公式の接続手段を先行調査
Resource Pack互換性	専用Asset Engine
描画負荷	Chunk単位で非同期メッシュ生成
バージョン更新	Protocol Registryと自動テスト


11. 開発を始める順番
私の推奨は次のとおりです。
1. Cargo Workspaceを作る。
2. Bevyを起動する。
3. bedrock-rsを接続する。
4. Protocol 2225の対応状況を検証する。
5. 通信とBevy間のイベント連携を実装する。
6. Windows / Linux CIを完成させる。
7. DESIGN.mdを確定する。
Phase 0で最も重要なのは、bedrock-rsをどこまで再利用できるかを明らかにすることです。

ここを曖昧にしたままRendererやPhysicsを作り始めると、後からネットワーク設計を変更することになります。
公式参考資料
- bedrock-rs
- Minecraft Bedrock Protocol Documentation
- Bevy Documentation
- Cargo Workspaces
- Mojang Protocol Schemas
この設計を基準にすれば、将来的なRendererの変更やMod APIの追加にも対応しやすい構造になります。