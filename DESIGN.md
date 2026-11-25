# mcbe-rs 設計・実装順

## 方針

`MEMO.md`は目標と調査項目の参考資料とし、実際の構成と実装順は
**types → core → runtime → api / cli → apps**とする。
機能ごとにcoreを実装・テストし、CLIで検証する。
GUIはTauri v2デスクトップアプリ + Vite WebUIとして構築する。

対象はPure Rust / Rust 2024のWindows・Linux向けBedrockクライアント。
現時点で両OSの動作確認が完了していることを意味しない。

## ワークスペース構成

### Rust crates (`crates/`)

| crate | 責務 |
| --- | --- |
| `mcbe-rs-types` | フロントエンド共通の型定義（`SessionStatus`, `SessionPhase`, `ClientCommand`, `SessionEventDto`等）。Serialize/Deserialize対応 |
| `mcbe-rs-core` | 接続・プロトコル処理・セッション・ワールド・物理・認証フローの共通API。`mcbe-rs-types`を再公開 |
| `mcbe-rs-runtime` | `Controller`・20Hz tick/recvセッション駆動ループ・`tokio::sync::broadcast`イベント配信 |
| `mcbe-rs-api` | Axum HTTP/WS/MCPサーバー + 静的WebUI(`apps/mcbe-rs-webui/dist`)・テクスチャ配信 |
| `mcbe-rs-cli` | 引数解析・端末入出力・coreを利用したヘッドレス検証 |

依存関係: `types` ← `core` ← `runtime` ← `api` / `cli`。
`core`はGUI・端末表示を持たず、ワールドと物理を描画から独立させる。

### TypeScript apps (`apps/`)

| app | 責務 |
| --- | --- |
| `mcbe-rs-webui` | Vite + React ブラウザ版。`mcbe-rs-api`へのWSプロキシ経由で接続 |
| `mcbe-rs-desktop` | Tauri v2デスクトップ。インプロセス`Controller`起動（デフォルト）+ オプションのWS接続モード |

### TypeScript packages (`packages/`)

| package | 責務 |
| --- | --- |
| `mcbe-rs-ui` | Ore UIデザインシステム + `@react-facet/core`風状態管理 + Three.js 3Dビューポート |
| `mcbe-rs-client` | トランスポート抽象（`McbeClient`インターフェース: WebSocket / Tauri invoke+listen） |
| `mcbe-rs-api-types` | `mcbe-rs-types`に対応するTypeScript型定義 |

パッケージマネージャーはnpm workspaces（`apps/*`, `packages/*`）。

## 現在の基盤

- 通信はbedrock-rsとTokioを使用する。
- 主経路はNetherNet direct HTTP signaling。MEMO.mdにあるRakNetは未実装。
- `version`が選択したwire schemaと互換性判定を管理する。現状はV2225のみ。
  ゲームバージョンの既定値は依存ライブラリから取得し、メモの値を複製しない。
- プロトコル番号の一致は完全互換の証明ではない。オンライン認証には
  サーバーが広告したゲームバージョンも使用する。
- `state`はフロントエンド共通の`SessionPhase`、`SessionSnapshot`、
  `PlayerSnapshot`を定義する。
- `Session`は接続を所有し、受信時にリソースパック・ワールド初期化処理を行う。
  呼び出し元が`recv_update`（または低レベルの`recv`）と20 Hzの`tick`を駆動する。
- 内部実装は`connection`（問い合わせ・接続・ログイン）、
  `session`（接続所有・受信処理・移動）、`world_init`（ワールド初期化の応答生成）
  に分離する。公開APIはcrateルートから再公開し、CLIの呼び出し方を維持する。
- ワールド初期化は状態を複製して応答を生成し、送信成功後に確定する。
  受信処理がキャンセルされても、未処理パケットと必要な応答を失わない構造を維持する。
- `SessionPhase`はログイン後の初期化進捗のみを表す。
  `Initialized`は初期化ACK送信済みであり、地形準備完了や接続の生存を保証しない。
- `SessionStatus`は接続のローカルな終端状態を別に管理する。
  `Active`は生存保証ではなく、切断・エラーは受信や送信を駆動した時点で観測する。
- サーバーからの位置とローカル予測位置を区別する。
  送信成功をサーバー側の移動成功とみなさない。
- 衝突情報が不明な場所へ推測で移動しない。

### 操作・通知の共通API

- `Session::apply(ClientCommand)`で短距離Z歩行・歩行停止・移動形式選択を行う。
  検証失敗時は状態を変更しない。コマンド受理はパケット送信やサーバーの承認ではない。
- `StopWalking`は歩行目標を解除する。衝突情報が既知の場合の静止入力は継続する。
- `Session::recv_update()`は1パケット処理後のsnapshotと`SessionEvent`を返す。
  イベントは接続状態変更、サーバー切断、初期化フェーズ変更、サーバー位置変更、
  ワールドリセット、サブチャンク応答受信。サブチャンク通知の件数は保持中の総数であり、
  その応答で新規デコードした件数ではない。
- 初期状態は`snapshot()`から取得し、以後は`recv_update()`を継続して呼び出す。
  空のイベント一覧でも、プロトコル処理を進めるため受信を継続する。
- 状態変更の通知は最後に返したupdateとの比較で生成する。
  キャンセルされた受信試行の開始時点との比較にはしない。
- `Protocol`再公開と`Session::recv`は低レベル診断用として維持する。
  CLIの生パケット利用は診断表示に残す。`recv`と`recv_update`を混在させると、
  状態変更は集約され、生受信したパケット固有のイベントは通知されない。

このAPIは所有データの受け渡しの基盤であり、GUI用チャネルやバックグラウンド
タスクを追加したものではない。ローカル予測の通知は今後拡張する。
ログイン前の認証通知は下記の別APIを使用し、セッションイベントには混ぜない。

### 切断・終了

- サーバーのDisconnectを処理すると`SessionStatus::Disconnected`に移行し、
  `SessionEvent::Disconnected(DisconnectInfo)`で理由番号とfiltered messageを渡す。
  非表示・空のfiltered messageを未フィルタのkick textで補わない。
- Disconnectはワールド初期化応答より先に扱い、初期化ACK等を送らない。
  同じバッチの後続パケットも処理しない。呼び出し元は通知後に`close`する。
- 受信・プロトコル処理・移動送信のエラーは`Failed`にする。
  `recv`や`recv_update`がエラーを返す場合、更新イベントは返さないため、
  呼び出し元はエラーを扱い、必要なら`snapshot().status`を参照する。
  受信futureのキャンセルだけでは`Failed`にしない。
- 終端状態では`apply`と追加受信を拒否し、`tick`は送信せず`false`を返す。
  ワールド状態と予測位置は最終値として保持し、初期化フェーズと混同しない。
- 既存の`close(&self)`を維持し、transport shutdownのawait前に`Closed`を記録する。
  shutdownがキャンセルされてもゲーム処理は再開せず、再度closeできる。
  ローカルcloseの通知イベントは生成しない。`status()`で状態を取得する。
- CLIはサーバー切断でエラー終了し、通常終了・処理エラー時もtransportをcloseする。
  理由文は制御文字をエスケープして表示し、Disconnectの生表示で未フィルタ文を出さない。

### チャット・テキスト

- `ChatText::new`で空白のみ・制御文字・スラッシュコマンドを拒否する。
  256 UTF-16単位までという保守的なローカル入力制限を設ける。
  サーバーやプロトコルで合意した上限とは扱わない。入力本文は勝手にtrimしない。
- `Session::send_chat`は初期化済み・Activeなセッションのみ許可する。
  I/Oを伴うため同期式の`apply(ClientCommand)`とは別のasync APIにする。
- 送信者は接続時に固定する。オフラインはログイン時の正規化済み名前と空XUID、
  オンラインはサービス所有者のXbox認証から得たgamertagとXUIDを使用する。
  オンラインの署名済みclient metadataも同じ認証済みgamertagを使う。
- 送信成功はサーバーの受理・配送・他プレイヤーへの表示の証明ではない。
  ローカルエコーや自動再送を行わず、キャンセル時の配送は不明とする。
  送信エラーはセッションをFailedにし、呼び出し元がcloseする。
- 受信TextPacketは`SessionEvent::TextReceived(TextMessage)`に変換する。
  Chat/Whisper/システム/翻訳/Popup/JSON text等の種類を区別する。
  sourceは表示名であり、認証された送信者の証明として扱わない。
- filtered messageが存在すれば、空文字でも本文より優先する。
  翻訳用parameterは未フィルタの可能性があるため自動表示しない。
  翻訳キーやJSON textはcoreで解釈せず、将来の描画・リソース対応に残す。
- CLIは共通イベントでエスケープ済み文字列を表示し、TextPacketの生表示は抑止する。
  `--chat <message>`を指定した場合のみ、初期化後に一度送る。
  サーバーへのスラッシュコマンド・翻訳/JSON描画・実サーバーでの配送確認は未対応。
- CLIの引数解析を`args.rs`に分離し、オプションの順序を自由にする。
  不正な入力はDNS・認証・接続前に検証する。

### 認証

- `auth::sign_in(game_version, on_prompt)`がMicrosoftデバイスコード認証を駆動する。
  コード取得後に一度だけ所有データの`DeviceCodePrompt`を渡し、UI側が表示する。
  coreは端末出力や認証情報の保存を行わない。
- コールバックが失敗したらポーリング前に中断する。待機中にfutureを破棄すれば
  認証試行を中断できる。GUI側はTokioタスクで実行し、描画スレッドを待たせない。
- ポーリング時刻、slow-down、期限切れ、サービスエラーの扱いは
  bedrock-servicesに委譲し、coreは指定時刻まで待機する。
- 戻り値はMinecraftサービス所有者と生成したdevice ID。
  `auth::restore_account`で保存済みcheckpointとdevice IDから同じ設定を復元する。
- 表示用コードを通常ログへ出さない。`DeviceCodePrompt`のDebugではコードを伏せる。
  CLIはログではなくサインイン操作として明示表示する。
- キャッシュの形式・権限・ロック・原子的置換は既存実装をcoreへ移して維持する。
  サービス呼び出し中に更新された認証情報は、後続の接続が失敗しても保存する。
  暗号化・OSキーチェーン対応は未実装。

### 認証情報の保存

- `storage::AccountStore`で保存先を差し替える。スロットは現状1アカウント分。
  `StoredAccount`がcheckpointとstable device IDを組にして扱う。
- `load_account` / `save_account`が復元・checkpoint取得を共通化する。
  バックエンドは保存と読み出しを担当し、認証通信は行わない。
- `StoredAccount::encode` / `decode`は既存のversion 1 JSON形式を維持する。
  checkpointとJSONバッファは可能な範囲でdrop時にzeroizeする。
  値にDebugや暗黙のSerializeを実装せず、明示的に秘密バイト列を取り出す。
- `UnixAccountStore`は従来と同じXDGパス・0700ディレクトリ・0600ファイル・
  排他ロック・O_NOFOLLOW・サイズ制限・一時ファイルからの原子的置換を使用する。
  保存後はファイルとディレクトリを同期する。ディレクトリ作成時から0700を指定する。
- 呼び出し元はload、認証情報更新を伴うサービス操作、saveまで同じstoreを保持する。
  保存失敗を成功として扱わない。置換後の同期失敗でも古い認証情報へ戻さない。
- ファイルは暗号化されない。親ディレクトリは信頼できる必要があり、
  悪意ある第三者が祖先パスを置換できる環境まで隔離する実装ではない。
- I/O APIは同期式。GUI描画スレッドで実行しない。
  Windows向けバックエンドは未実装で、既定storeを開くと明示エラーにする。
  Unix固有コードはcfgで隔離し、安全性未確認の平文保存へはフォールバックしない。

## 次の実装段階

### 1. core

- [x] バージョン互換性判定を共通化する。
- [x] 初期化状態とサーバー位置のsnapshot APIを用意する。
- [x] 接続・ワールド初期化処理を`lib.rs`から機能別モジュールへ整理する。
- [x] 既存の歩行操作と初期化・位置・ワールド通知の共通APIを整備する。
- [x] サーバー切断通知と終端状態を共通APIで扱う。
- [x] プレーンチャット送信とテキスト受信を共通APIへ拡張する。
- [x] CLIでcoreの送信APIを使う対話式チャットを追加する。
- [ ] 翻訳・JSON text描画等を追加する。
- [x] Microsoftデバイスコード認証とアカウント復元をcore側の共通APIにまとめる。
  デバイスコードの提示は通知として渡し、端末出力しない。
- [x] 認証情報保存を抽象化し、既存Unixバックエンドをcoreへ移す。
- [ ] OSキーチェーン等による保存時の保護とWindows向けバックエンドを実装する。
- [ ] チャット・移動・切断を段階的に追加し、オフラインの単体テストを用意する。
- [x] Windows / LinuxのCIを設定する（fmt・Clippy・workspaceテスト・CLI起動）。
- [ ] 両OSのホスト上でCI成功を確認し、実サーバーとの互換性を検証する。

### 2. cli

現行CLIはcoreの検証手段として引き続き利用する。
認証やゲームロジックの共通化後は、表示と操作受付に役割を絞る。
実サーバー検証と単体テストの結果を区別し、トークンをログに出さない。

`--interactive`指定時だけ`input.rs`の専用OSスレッドでstdinを読む。
Tokioのblocking poolやasync stdinは使わず、入力待ちがランタイム終了を
止めないようにする。スレッドはjoinせず、ブロック中の読み取りを強制キャンセル
する機構はない。CLIプロセス終了時に終了するため、組み込み用の入力APIにはしない。

入力は8件の有界チャネルで受信ループへ渡す。4096バイトを超えた行は
改行/EOFまで読み捨て、次の行に復帰する。チャットの本文検証はcoreへ委譲する。
UTF-8、LF/CRLF、改行なしの最終行を扱い、不正な行だけを拒否する。
キュー満杯時は入力スレッドだけを待たせ、ネットワーク側をブロックしない。

`/quit`はローカル終了命令として扱い、サーバーへ送らない。
EOF・Ctrl-Cでも既存のclose経路で終了する。初期化前の対話入力は送信せず、
保留もしない。`--chat`は従来通り初期化を待つが、EOF/quitなら未送信でも終了する。
対話中もパケット診断出力は残り、行編集やTUIはまだ実装しない。

### 3. apps (Tauri v2 デスクトップ + Vite WebUI)

coreとCLIで接続・状態更新・操作を検証してからアプリを追加する。
Tauri v2のフロントエンドはVite + React + Ore UIデザインシステムで構築する。
Rust側は`mcbe-rs-runtime::Controller`をインプロセスで起動し、
`#[tauri::command]`と`AppHandle::emit()`でフロントエンドと通信する。
外部`mcbe-rs-api`サーバーへのWebSocket接続モードにも切り替え可能。

Vite WebUIは`mcbe-rs-api`へのプロキシ経由で動作し、同じReactコンポーネント
（`packages/mcbe-rs-ui`）を共有する。

## 未確定・対象外

Realms・Friendsは通常サーバー接続と分離し、公式に利用可能な接続手段、
参加権限、認証条件を確認してから実装する。対応済みとは扱わない。
シングルプレイヤーは後続段階。描画・物理エンジン等の追加を先行させない。
