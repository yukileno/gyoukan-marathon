# マラソンの足跡

学校の業間休みに走った周回と、自主練で運動した距離を記録し、コインで3Dの猫を育てるブラウザゲームです。周回、コイン、猫、家具の配置は開いたサイトのブラウザ内（localStorage）に保存されます。サイトのURLが変わると、ブラウザの保存領域も変わります。

公開先: https://yukileno.github.io/gyoukan-marathon/ （学校向け・GitHub Pages）

## ファイル

| 場所 | 内容 |
| --- | --- |
| `dist/index.html` | 画面とゲームの処理（周回・コイン・ショップ・賞状・先生メニュー・自動更新チェック） |
| `dist/theme.css` | 見た目（ピンクのテーマ） |
| `src/room.js` | 3Dの部屋と猫のソース（Three.js） |
| `src/dog.js` | 3Dの犬（5段階、4・5段階は竜。コードで組み立てたモデル）。自主練の合計が3000mになると部屋に来る |
| `dist/room3d.js` | `src/room.js` をまとめたもの。**手で編集しない**（ビルドで作る） |
| `dist/art/` | イラスト・エサ・床の画像（ChatGPTの画像生成。指示は `src/art-prompts.md`） |
| `dist/models/` | 猫のGLBモデルとアニメーション |
| `dist/furniture/` | 家具のモデルと画像 |
| `build.mjs` | ビルド用スクリプト |

## 開発

`src/room.js` を直したら、ビルドして `dist/room3d.js` を作り直します。Three.js 0.187.0 と esbuild 0.28.2 を使います。

`node_modules` は Google ドライブの同期対象外（`C:\dev-envs\gyoukan_marathon`）に置きます。別のPCで初めてビルドするときは、次のように準備します。

```powershell
New-Item -ItemType Directory -Force C:\dev-envs\gyoukan_marathon
Copy-Item package.json, package-lock.json C:\dev-envs\gyoukan_marathon
npm ci --prefix C:\dev-envs\gyoukan_marathon
```

ビルド:

```powershell
npm run build
```

別の場所に置いたときは、環境変数 `GYOUKAN_ENV` にそのフォルダを指定します。

動作確認は `dist/` を静的HTTPサーバーで配信して開きます（例: `python -m http.server 8765 -d dist`）。

## 先生メニューのPINを変える

PINはそのまま書かず、ハッシュ値だけを `dist/index.html` の `teacherPinHash` に置いています。新しいPIN（例: 1234）のハッシュ値を次のコマンドで作り、その値に書きかえます。

```powershell
node -e "console.log(require('crypto').pbkdf2Sync('1234','gyoukan-marathon-teacher',300000,32,'sha256').toString('hex'))"
```

記録はブラウザ内に保存されるため、詳しい人がブラウザの開発者ツールを使えば書きかえられます。PINは子どもが気軽に開けないようにするためのものです。

## 公開

`main` に push すると、GitHub Actions が `dist/` を GitHub Pages に公開します（1〜2分で反映）。開きっぱなしのタブは、3分ごとと、タブに戻ったときに新しい版を確認します。入力の途中でなければ自動で再読みこみし、途中なら「いま更新する」ボタンを出します。

## 素材のライセンス

- 家具のモデルと画像は [Kenney Furniture Kit](https://kenney.nl/assets/furniture-kit) のCC0素材です。同梱の利用条件は `dist/furniture/License.txt` にあります。
- 子ねこから銀毛ねこまでのGLBとアニメーションは [Vuena Cute Pets & Wildlife FREE Sample](https://vuena.itch.io/blocky-pets-free) のCC0素材です。同梱の利用条件は `dist/models/LICENSE.txt` にあります。
- Three.js のライセンスは `dist/three-license.txt` にあります。
- エサ・床などの画像はChatGPTの画像生成で作成しました。
