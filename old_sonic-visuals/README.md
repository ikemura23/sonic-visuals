# Sonic Visuals

Sonic Piの後ろに流す、Macの音に反応する映像。

## 準備
- Node.js 22.12以上
- このフォルダで `npm install`

## 起動
```sh
npm run app
```
`dist/` にアプリを作って起動します。2回目からは、できた `Sonic Visuals.app` を直接開けます。
初回は音声の録音許可を求められるので、許可してください。

映像だけ確認するときは `npm run demo`（仮の音で動きます。許可は不要）。

## Sonic Pi側
1. 設定のビジュアル画面で「透過」を上げる
2. ウィンドウを画面いっぱいに広げる（緑ボタンのフルスクリーンは、別の画面に移って映像が隠れるので使わない）
3. 曲の先頭に書く：`osc_send "localhost", 41234, "/scene", "sea"`

映像の名前は `wave`（波形）、`sea`（海）、`river`（山と川）。

## キー
| キー | 動き |
|---|---|
| Control + Option + 1 / 2 / 3 | river / sea / wave（名前順） |
| Control + Option + Q | 終了 |

## 映像を増やす
`scenes/` に `名前.frag` を置き、`vec3 scene(vec2 uv)` を書いて `npm run app`。
使える値（`uBass`、`uMid`、`uHigh`、`wave()` など）は `renderer.js` の `HEAD` を参照。

## 音に反応しないとき
システム設定 → プライバシーとセキュリティ →「画面収録とシステムオーディオ録音」で Sonic Visuals を許可し、アプリを開き直す。
作り直した後に反応しなくなったら、一覧から一度削除して許可し直す。
