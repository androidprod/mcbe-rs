# Bot 操作盤（Minecraft 風 3D UI）

リポジトリのルートから `npm --prefix nextjs-webui ci`、
`npm --prefix nextjs-webui run build` の順に実行します。
`nextjs-webui/out` が生成された後、別々の端末で以下を起動してください。

```sh
cargo run -p mcbe-rs-api -- serve 127.0.0.1:19132 --online
cargo run -p mcbe-rs-webui
```

操作画面は <http://127.0.0.1:8788/>。Next.js の開発サーバーは不要です。
配信先を変更する場合は `MCBE_WEBUI_DIST` にエクスポート先を指定します。
ブラウザは同一オリジンの `/api/status` と `/api/command` を使い、
Rust 側が core から読み込んだローカル API キーを付与します。
Unix の既定キーは `${XDG_STATE_HOME:-$HOME/.local/state}/mcbe-rs/api-token`。
オンライン参加には同じユーザーで `mcbe-rs-cli connect-online` のサインインを済ませてください。

## 操作

| 入力 | 動作 |
| --- | --- |
| クリック | マウスロック（視点操作開始） |
| マウス | 視点 |
| W A S D | 移動 |
| Space | ジャンプ |
| Shift | スニーク |
| Ctrl | スプリント |
| 左クリック | ブロック破壊 |
| 右クリック | ブロック設置 |
| 1–9 / ホイール | ホットバー |
| T | チャット |
| Esc | 一時停止メニュー |

タイトル画面の「シングルプレイ」でローカル砂場を即座に歩けます。
「オンラインに参加」後は、視点・移動が Bot API にも間欠同期されます。
接続中は受信した周辺地形がワールド中央に重ねて表示されます。

`npm run build` の prebuild が、[PrismarineJS/minecraft-data](https://github.com/PrismarineJS/minecraft-data/tree/68c9e840e127858e9548b0d477b992202120dfaa/data/bedrock/1.26.60)
（上流表記 MIT）の V2225 レジストリを準備します。初回のみネット接続が必要です。
