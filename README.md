# Backrooms:REC

回収されたビデオテープの映像として遊ぶ、Backrooms のブラウザゲームです。

**遊ぶ：** https://kaikomziu.github.io/backrooms-rec/

**攻略 Wiki：** https://kaikomziu.github.io/backrooms-rec/wiki/ （全階層の見下ろしマップ・入口・出口・特性・解き方）

## 操作

| | PC | スマホ |
|---|---|---|
| 移動 | WASD / ↑↓ | 画面左に触れてスティック |
| 視点 | マウス / ←→ | 画面右をドラッグ |
| 走る | Shift | スティックを端まで倒す |
| 調べる | E | 「調べる」ボタン |
| ライト | F | 「ライト」ボタン |
| しゃがむ | C | 「しゃがむ」ボタン |
| 写真モード | P | 一時停止の「写真を撮る」 |
| チャット（マルチプレイ） | T / Enter | 「チャット」ボタン |
| マイク（マルチプレイ） | V | 「マイク」ボタン |
| 身ぶり（マルチプレイ） | 1 手を振る / 2 指さす / 3 ライトで合図 | 「身ぶり」ボタン |
| 一時停止 | Esc | 上の「❚❚」 |

## ゲームパッド

つないでボタンを押すと使えます。左スティックで移動、右スティックで視点、LB（L1）で走る、A（×）で調べる・決定、X（□）でライト、B（○）でしゃがむ・戻る、BACK で写真、START で一時停止。ボタンの一覧と、振動などの設定は「設定」の「ゲームパッド」にあります。

しくみは `js/ui/pad.js`。ボタンは対応するキーを押したことにして流し、スティックは `touchMove` と `mouseDX` / `mouseDY` に入れます。キー操作を足したときは `PAD_MAP` にも足します。階層から震わせるときは `padRumble(強い方, 弱い方, 秒)` を呼びます。

## 音の響きと方向

しくみは `js/audio/space.js`。足音や物音は `bus` ではなく `sfx` につなぐと、部屋の広さに合わせて響きます。方向のある音は `soundFrom(方角, こもり具合)` か `behindWall(左右, こもり具合)` が返す所につなぎます。じゅうたんの部屋や洞窟など、響きにくい・よく響く階層を作ったら、`SPACE_WET` に 1 つ足します。屋外は自動で響かなくなります（屋内なのに屋外とみなされるときも、`SPACE_WET` に書けば直ります）。設定の「音の響きと方向」で切れます。

## 酔いやすいとき（酔い対策）

タイトルの SETUP か、一時停止の画面の「設定」にある「酔い対策」で、画面の揺れ・残像やぼけ・ひとりでに動く視点を止められます。動くあいだだけ視界の端を暗くする、中央に点を出す、視野の広さを変える設定もあります。「まとめて切り替え」で一度に ON にできます。それでも気分が悪くなったら、すぐに休んでください。階層を作るときは、本人の操作ではない視点の揺れに `swayK()` を掛けます（`js/core/settings.js`）。

## 血の色

血が出る場面の色を、設定の「血の色」で変えられます（赤・黒・青・緑・紫・白・なし）。「なし」にすると、血を描きません。Level 14 の滝、以前の Level 14 の壁、Level 188、Level ??? η の赤い観覧車に効きます。血を描く所を足すときは、色を直に書かず、必ず `js/core/blood.js` を通してください（使い方はファイルの先頭）。

## 動きが重いとき（LDM）

LDM（Low Detail Mode：低負荷モード）を ON にすると、映像を粗くし、にじみやぼけなどの効果を省いて軽くします。タイトルの SETUP か、一時停止の画面の「設定」にある「低負荷モード」で切り替えられます（PC は一時停止中に L キーでも可）。階層の作りや出入口は変わりません。

## 探索ノートと実績

タイトルの NOTE か、一時停止の「探索ノート」で見られます。行った階層と、自分で通った出口が自動で埋まり、まだの所は「？？？」で出ます。「実績」で達成したものを 1 つ選ぶと、マルチプレイと OPEN WORLD で、自分の名前の上に出ます。記録は端末のブラウザにだけ残ります（`brrec-note`）。

- しくみは `js/ui/note.js`。階層と出口の一覧は `wiki/levels.js` を読むので、階層を足しても、ここを直す必要はない
- 実績を足すときは、`ACH` に 1 行足す。ほかの人へ送るのは実績の id だけで、知らない id は表示しない

## 写真モード

動きを止めて、構図を決めてから撮れます。画像は端末に保存され、どこにも送りません。しくみは `js/ui/photo.js`。撮っているあいだの `state` は `'photo'` で、ひとりのときは `shotFrozen()` が階層の更新を止めます。

## マルチプレイ

タイトルの MULTIPLAYER から、最大 4 人で一緒に探索できます。

- **部屋一覧：** パブリックの部屋に自由に参加できます
- **部屋を作る：** パブリック（一覧に出る）かプライベート（一覧に出ない）を選べます
- **ID で参加：** 6 文字の部屋 ID を入れて参加します（プライベートの部屋もこれで入れます）
- **続きから：** 途中でやめた部屋を、同じ部屋 ID・同じ地形で再開します（最近の 3 部屋。記録はその端末のブラウザに残ります）

映像・声・位置のやりとりは WebRTC で、参加者どうしが直接つながります。部屋一覧と、つながるまでの受け渡しにだけ Appwrite を使っています。回線の環境によっては直接つながらないことがあります。

### 見た目と身ぶり

しくみは `js/net/look.js`。見た目は 5 文字の記号で、位置と一緒に送ります。受け取った側は `lookParse` で確かめてから、向きと姿勢ごとの絵をその場で作ります。服や持ち物を足すときは、表のいちばん後ろに足します（途中に入れると、選んであったものがずれる）。

## 公開ワールド（OPEN WORLD）

タイトルの OPEN WORLD から、だれでも入れる世界です。上のマルチプレイとは別のもので、部屋も主もありません。

- **移動はひとりずつ自由：** だれかが別の階層へ移っても、ほかの人は動きません。見えるのは、いま同じ階層にいる人です
- **地形はみんな同じ：** 日付・ワールドの番号・階層から決まるので、別々に歩いて来ても会えます。毎日 4 時（日本時間）に新しくなります
- **会いに行く・ミュート：** ポーズメニューの「みんなの居場所」から選べます。一人ずつ別の空間になる階層（Level 421・521・0.6η など）では会えません
- **時間に限りがあります：** 無料の SFU サーバーを使っていて、全員合わせて月 5,000 分までです。使い切ると、翌月まで入れません。10 分ほど動かない人は、自動で抜けます
- 1 つのワールドは 20 人まで。いっぱいのときは、自動で次のワールドに入ります。「続きから」の記録は残りません

位置・チャット・声は、参加者どうしではなく SFU サーバー（LiveKit Cloud）を通ります。ほかの参加者に IP アドレスは伝わりません。マイクは、自分で ON にするまで切れています。

しくみ（直すとき用）

- `js/net/openworld.js`（世界のきまり）・`js/net/sfu.js`（SFU との通信）・`functions/brrec-sfu/`（SFU の鍵を持つ Appwrite Function）。いる人の一覧は Appwrite の表 `brrec_open`
- Function の変数 `LIVEKIT_URL`・`LIVEKIT_API_KEY`・`LIVEKIT_API_SECRET` は、Appwrite のプロジェクト全体の変数に入れてある。Function 側に同じ名前の変数を作ると、そちらが優先される。変えたら Function を配置し直す。鍵をコードに書かない
- 知らない人から届くデータは `owMessage` で形を確かめる。新しい種類を足すときも、ここに確認を書く
- localhost で URL に `?mpmock` を付けると、サーバーなしで、複数のタブを使って試せる

## ログ

動きがおかしいときは、設定の「ログ」（パソコンは F8 でも可）から記録をファイルに保存できます。エラーや階層の移動、動作の軽さなどが入ります。記録は端末の中にだけあり、どこにも送りません。プレイヤーの名前・チャット・部屋 ID は入りません。

## まだ作っていない階層

入口・出口として名前が出ているのに、まだ作っていない階層は [UNMADE_LEVELS.md](UNMADE_LEVELS.md) に、作る優先度の高い順でまとめています。行き方などのくわしい控えは [UNMADE_LEVELS_DETAIL.md](UNMADE_LEVELS_DETAIL.md) です。

## 版番号とファイルの読み込み

- 版を上げるときは `node tools/version.mjs 0.70.0`。`js/core/version.js`・`index.html`・`wiki/index.html` の 3 か所がそろって変わる（更新履歴は自分で書く。見出しは `## 0.80.0（2026-12-26 17:05）` のように、日付と日本時間の時刻を入れる）
- ゲームと Wiki のファイルは、名前に `?v=版番号` を付けて読む。更新したとき、ブラウザに残った前の版のファイルと混ざらないようにするため
- JS や CSS を足すときは、`index.html` の `loadFiles` の一覧に 1 行足す（並び順に意味がある）。`<script src>` を直接書かない
- 番号のずれや書き忘れは、`node tools/wiki-check.mjs` が見つける

## Wiki の直し方

`wiki/` に置いてあります。階層を足したり変えたりしたら、次の順に直します。

1. `wiki/levels.js` に階層を 1 件足す（入口は、ほかの階層の `out` から自動で出る）
2. `tools/wiki-maps-client.js` の `MAPS` に地図を 1 件足し、`node tools/wiki-maps.mjs` を動かして http://localhost:8831/__maps を開き、「全部書き出す」を押す（`wiki/maps/` に保存される）
3. `node tools/wiki-check.mjs` で、抜けと食い違いが無いか確かめる

## OBJ ファイル（3D モデル）の置き方

1. OBJ・MTL・画像を `models/` に入れる（自分で作ったものか、再配布してよい素材だけ）
2. 階層を作るところで `objPut(w, 'models/sample.obj', { x: 12.5, y: 8, a: 90, solid: true })` と書く

- 1 マス = 3 m として、メートルで作った物をそのままの大きさで置く。`scale`（倍率）か `h`（高さ。天井が 1）で変えられる
- `a` は向き（度）、`z` は高さ。Z が上のファイルは `up: 'z'`。ほかの指定は `js/world/obj.js` の先頭に書いてある
- 面は 60000 まで。貼り絵は 256×256 までに縮める
- 試すだけなら、CheatMenu の「OBJ を置く」で OBJ・MTL・画像をまとめて選ぶ。「置く 1 行をコピー」で、上のコードが手に入る

## itch.io への自動更新

main に push すると、`.github/workflows/itch.yml` がゲーム本体（`index.html`・`css/`・`js/`・`models/`・`CHANGELOG.md`・`CREDITS.txt`）を itch.io にも上げます。GitHub の Settings → Secrets and variables → Actions に、次の 2 つが必要です。

- Secrets の `BUTLER_API_KEY`：itch.io の API キー
- Variables の `ITCH_TARGET`：`itch.io のユーザー名/backrooms-rec:html5`（空のあいだは何もしない）

## クレジット

- 制作：かるわか
- AI（Claude Code）で作成
- 非公式のファンゲームです。The Backrooms と各階層（Level 0・The Manila Room・Level 0.1・Level 0.2・Level 0.3・Level 0.6η・Level 1・The Hub・Level 2・Level 3・Level 4・Level 5・Level 6・Level 6.1・Level 7・Level 8・Level 9・Level 10・Level 11・Level 12・Level 13・Level 14・以前の Level 14（The Military Hospital）・Level 17・Level 18・Level 28・Level 37・Level ZH 336・Level ZH 338・Level !・Level 421・Level 521・Level Fantasy・The Frontrooms・The Void・Level 1005η・Level 4η・Level 5η・Level 8η・Level 11.111η・Level 14η・Level 20η・Level 20.1η・Level 53η・Level 63η・Level 64η・Level 107η・Level 110η・Level 176η・Level 188・Level 245・Level 254η・Level 256η・Level 263η・Level 333η・Level 334η・Level 393η・Level 394η・Level 420η・Level 901η・Level 3008 η・Level 📦 η・Level 3645 η・Level 958・Level 3999・Level -206・Level -1η・Level -1.5η・Level -382η・Level ??? η・The Backrooms Expansion City η）の設定は、Backrooms Wiki（fandom、CC BY-SA）の記事を元にしています。文章・画像・音はすべてこのゲームのために作ったものです。
- 階層どうしのつながり方や見た目の一部は、Roblox のゲーム「Backrooms [REDACTED]」にリスペクトを受けています（このゲームとは関係のない非公式の作品で、素材は使っていません）。

## 手元で動かす

フォルダをそのままブラウザで開くか、簡単なサーバーで配信します。

```bash
python -m http.server 8803
```

手元（localhost）で開いたときだけ、開発用コマンド（コンソールで `dev.help()`）が使えます。

管理者専用の CheatMenu は公開版でも F9（スマホはタイトルのバージョン表記を 5 回タップ）で開けます。合言葉がないと使えません。合言葉は `node tools/admin-hash.js 新しい合言葉` で変えられます（`js/dev/cheat.js` にはハッシュだけを書き、合言葉は git に上げない `ADMIN_PASS.txt` に残ります）。URL に `?mpmock` を付けると、マルチプレイの受け渡しを同じブラウザのタブ同士で行います（Appwrite なしで試せます）。

更新履歴は [CHANGELOG.md](CHANGELOG.md)。
