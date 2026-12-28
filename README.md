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
| トランシーバー（マルチプレイ） | G を押しながら話す | 「無線」ボタン |
| 身ぶり（マルチプレイ） | 1 手を振る / 2 指さす / 3 ライトで合図 | 「身ぶり」ボタン |
| 一時停止 | Esc | 上の「❚❚」 |

## ゲームパッド

つないでボタンを押すと使えます。左スティックで移動、右スティックで視点、LB（L1）で走る、A（×）で調べる・決定、X（□）でライト、B（○）でしゃがむ・戻る、BACK で写真、START で一時停止。ボタンの一覧と、振動などの設定は「設定」の「ゲームパッド」にあります。

しくみは `js/ui/pad.js`。ボタンは対応するキーを押したことにして流し、スティックは `touchMove` と `mouseDX` / `mouseDY` に入れます。キー操作を足したときは `PAD_MAP` にも足します。階層から震わせるときは `padRumble(強い方, 弱い方, 秒)` を呼びます。

## 音の響きと方向

しくみは `js/audio/space.js`。足音や物音は `bus` ではなく `sfx` につなぐと、部屋の広さに合わせて響きます。方向のある音は `soundFrom(方角, こもり具合)` か `behindWall(左右, こもり具合)` が返す所につなぎます。じゅうたんの部屋や洞窟など、響きにくい・よく響く階層を作ったら、`SPACE_WET` に 1 つ足します。屋外は自動で響かなくなります（屋内なのに屋外とみなされるときも、`SPACE_WET` に書けば直ります）。設定の「音の響きと方向」で切れます。

### ビデオの質感

設定の「画面」で、VHS・8 ミリ・監視カメラ・加工なしから選べます。強さは「ビデオの効果」で別に変えられます。`settings.film`（`js/core/settings.js` の `FILMS`）と `body.film-…` で分けていて、描く側は `lens.js`・`noise.js`・`renderer.js`・`photo.js` です。

### まれに起きる異変

`js/game/oddity.js`。8〜20 分に 1 度くらい、説明のつかないことが起きます。敵は出しません。足すときは `ODD` に 1 つ書きます。物語の場面では起こさず（`ODD_NO`）、逃げたり戦ったりする階層では明かりを消しません（`ODD_BUSY`）。階層を足したら、どちらかに入れるか考えます。

### 陰りゆく灰（TH3 SH4DY GR3Y）

8 つの場所を 1 つの階層（scene `gray`）で受け持ちます。いまの場所は `grL.sub`（`zero`・`one`・`two`・`three`・`four`・`lost`・`far`・`end`）です。

- 地形は `js/world/graymap.js`〜`graymap3.js`、動きは `js/game/gray.js`〜`gray3.js`、結末のあとのタイトルと「燃えたまま始まる」は `gray4.js`、屋外の描画と灰色の仕上げは `js/render/gray.js`
- 場所を足すときは、`GR_BUILD`（作る）・`GR_IN`（着いたとき）・`GR_UP`（毎フレーム。`run` は必ず書く）に 1 つずつ足し、`grGo('名前')` で移る
- 屋外は 96 マスでくり返す。物の座標は 0〜96 で持ち、描くときに、いちばん近い側へ置く
- 続きからの場所は `brrec-gray` に残り、結末を見ると消える

### ダウンルームズ（Level [REDACTED]）

6 つの亜階層を 1 つの階層（scene `downrooms`）で受け持ちます。いまの亜階層は `dnL.sub`（0〜5）です。

- 地形・絵・部品は `js/world/downroomsmap.js`、進み方は `js/game/downrooms.js`。くり返しと部品の仕組みは Level 3999 のもの（`gcMake`・`gcNear`・`gcBuild`）
- マス目の壁は 1 マスの厚さなので、薄い壁・アーチ・窓は、通路のマスに部品（`thin`）を置いて作る。明るさは `wl` が、隣の壁と同じになるように計算する
- 薄い壁（`solids` の `thin`）では、当たり判定の体を細くする。アーチの下では、自動でかがむ
- 毎フレームの処理は `DN_UP`、触れるものは `DN_DO`、読み物は `DN_PAGE` に足す。`dnGo(番号)` で移る
- 亜階層 1 の壁の変色は、`dnBrown(0〜1)` が絵そのものを書き換える（入り直すと戻る）
- The Void の「ゆらぎ」（`dnFlux…`）も `downrooms.js` にある
- 続きからの亜階層は `brrec-down` に残る

### エンディング集

探索ノートの中にあります。結末の文は `js/ui/endings.js` の `ENDS` にまとめてあり、結末の場面からは `endShow(id, 記録, 閉じたあと)` を呼びます。結末を足すときは、`ENDS` に 1 つ足します。

### アプリのように入れる

`manifest.webmanifest` と `icons/` があるので、ホーム画面やアプリの一覧に入れて全画面で開けます。入れ方の案内は `js/ui/app.js`。前の版と混ざらないように、オフライン用の保存（Service Worker）はしていません。

### 英語表示

元の文は日本語のまま書き、画面に出る直前に `js/lang/lang.js` が辞書（`js/lang/en-*.js`）で置き換えます。階層の側は何もしなくてかまいません。辞書に無い文は、日本語のまま出ます。

- `node tools/lang.mjs`：訳した数と、足りないファイルの一覧
- `node tools/lang.mjs --list ファイル…`：文を番号付きで出す
- `node tools/lang.mjs --add en-b.js 訳.txt ファイル…`：「番号|English」の行を辞書に足す（ファイルの並びは `--list` と同じにする）
- 辞書のファイルを増やしたら、`lang.js` の `LANG_FILES` に足し、設定の説明文（どこまで英語か）も直す
- 人が書いた文（名前・チャット）を出す要素には、`translate="no"` を付ける

### SIGNAL LOST

しくみは `js/ui/lost.js`。階層の側は、これまで通り `showMsg('<div>SIGNAL LOST</div><div class="jp">文</div>…', 閉じたあと)` を呼ぶだけで、演出が付きます。映像は、遊んでいるあいだに 0.25 秒ごとの小さなコマを 14 枚まで控えておき、それを流しています（端末の中だけで、保存も送信もしません）。途切れ方は `LOST_KIND` に「scene の名前: 種類」で書き、無い階層はふつうの横ずれ（`cut`）になります。階層ごとの本数は localStorage の `brrec-lost` に残ります。

### Level 8 の洞窟の形

形は `js/world/level8map.js`、描画は `js/render/cave.js`。床の高さと天井の高さの 2 枚の地図だけでできています。壁は「床が切り立って、高い所で天井と出会う」形なので、床と天井を目の高さで閉じないでください（貝殻のような継ぎ目が、真横に走って見えます）。広間の形は `L8_HALL`、通路の形は `L8_LANE` に 1 行ずつ書いてあります。離れた曲がり角どうしをつなぐ所は、またいでも景色が動かないように、まわりの形が完全に同じでなければなりません（`l8Seamless` が確かめ、合わなければ作り直します）。

### 音の字幕

設定の「音と字幕」で ON にすると、物音の種類と方向を文字と矢印で出します。しくみは `js/ui/caption.js`。物音の関数を足したら、`CAP_SND` に「関数の名前：出す文」を 1 行足します（`function` で書いた関数だけ）。その場で書いた音には `cap('文', 方角)` を呼びます。

### キー割り当て

設定の「操作」で、キーボードの操作を好きなキーに変えられます。しくみは `js/ui/keys.js`。押したキーを入り口で「もとのキー」に読み替えるので、階層の側は `keys.KeyW` や `KeyE` のまま書けます。画面にキーの名前を出すときは `keyName('KeyE')` を使います。

## 酔いやすいとき（酔い対策）

タイトルの SETUP か、一時停止の画面の「設定」にある「酔い対策」で、画面の揺れ・残像やぼけ・ひとりでに動く視点を止められます。動くあいだだけ視界の端を暗くする、中央に点を出す、視野の広さを変える設定もあります。「まとめて切り替え」で一度に ON にできます。それでも気分が悪くなったら、すぐに休んでください。手ぶれは `js/camera/camera.js` の `handheld()` が作り、「画面の揺れ」を OFF にすると全部止まります。階層を作るときは、本人の操作ではない視点の揺れに `swayK()` を掛けます（`js/core/settings.js`）。

## 血の色

血が出る場面の色を、設定の「画面」→「血の色」で変えられます（赤・黒・青・緑・紫・白・なし）。「なし」にすると、血を描きません。Level 14 の滝、以前の Level 14 の壁、Level 188、Level ??? η の赤い観覧車に効きます。血を描く所を足すときは、色を直に書かず、必ず `js/core/blood.js` を通してください（使い方はファイルの先頭）。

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

### トランシーバーと、仲間のいる方向

しくみは `js/net/radio.js`。声の届け方はふだんと同じで、位置と一緒に「無線で話している」印（`r`）を送り、受け取った側で無線の音に変えます。位置と一緒に送るものを増やすときは、`mpBody` と、公開ワールドの `owMessage` の両方に書きます。

## 公開ワールド（OPEN WORLD）

タイトルの OPEN WORLD から、だれでも入れる世界です。上のマルチプレイとは別のもので、部屋も主もありません。

- **移動はひとりずつ自由：** だれかが別の階層へ移っても、ほかの人は動きません。見えるのは、いま同じ階層にいる人です
- **地形はみんな同じ：** 日付・ワールドの番号・階層から決まるので、別々に歩いて来ても会えます。毎日 4 時（日本時間）に新しくなります
- **会いに行く・ミュート・通報：** ポーズメニューの「みんなの居場所」から選べます。通報が集まった人は、全員の画面でミュートになり、30 分チャットと声を送れなくなります。連投やひどい言葉は自動でミュートし、連絡先や URL は隠します。一人ずつ別の空間になる階層（Level 421・521・0.6η など）では会えません
- **時間に限りがあります：** 無料の SFU サーバーを使っていて、全員合わせて月 5,000 分までです。使い切ると、翌月まで入れません。10 分ほど動かない人は、自動で抜けます
- 1 つのワールドは 20 人まで。いっぱいのときは、自動で次のワールドに入ります。「続きから」の記録は残りません

位置・チャット・声は、参加者どうしではなく SFU サーバー（LiveKit Cloud）を通ります。ほかの参加者に IP アドレスは伝わりません。マイクは、自分で ON にするまで切れています。

しくみ（直すとき用）

- `js/net/openworld.js`（世界のきまり）・`js/net/sfu.js`（SFU との通信）・`functions/brrec-sfu/`（SFU の鍵を持つ Appwrite Function）。いる人の一覧は Appwrite の表 `brrec_open`
- Function の変数 `LIVEKIT_URL`・`LIVEKIT_API_KEY`・`LIVEKIT_API_SECRET` は、Appwrite のプロジェクト全体の変数に入れてある。Function 側に同じ名前の変数を作ると、そちらが優先される。変えたら Function を配置し直す。鍵をコードに書かない
- 通報と自動ミュートは `js/net/safety.js`。通報は同じワールドの人へ送り合うだけで、制作者には届かず、どこにも記録しない。数がそろう人数・隠す言葉・ミュートの長さも、ここで決める
- 知らない人から届くデータは `owMessage` で形を確かめる。新しい種類を足すときも、ここに確認を書く
- localhost で URL に `?mpmock` を付けると、サーバーなしで、複数のタブを使って試せる

## ログ

動きがおかしいときは、設定の「ログ」（パソコンは F8 でも可）から記録をファイルに保存できます。エラーや階層の移動、動作の軽さなどが入ります。記録は端末の中にだけあり、どこにも送りません。プレイヤーの名前・チャット・部屋 ID は入りません。

## 階層の作り方

新しい階層を足す手順は [LEVEL_GUIDE.md](LEVEL_GUIDE.md) にまとめています。ほかの AI に頼むときに、そのまま渡せます。

- `node tools/new-level.mjs level72 "Level 72" "地下倉庫"`：動くひな形（`tools/level-template/`）を作り、必要な所へ全部登録する。登録する所を増やしたら、この道具と LEVEL_GUIDE.md の表も直す
- `tools/three-obj.html`：Three.js で書いた物を見て、OBJ と MTL に書き出す（ゲーム本体は Three.js を使わない）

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
- Level 9223372036854775807「本当の最終階層」は、Level -10000η の端で数字があふれると入れます。出口はありません。
- 非公式のファンゲームです。The Backrooms と各階層（Level 0・The Manila Room・Level 0.1・Level 0.2・Level 0.3・Level 0.6η・Level 1・The Hub・Level 2・Level 3・Level 4・Level 5・Level 6・Level 6.1・Level 7・Level 8・Level 9・Level 10・Level 11・Level 12・Level 13・Level 14・以前の Level 14（The Military Hospital）・Level 17・Level 18・Level 28・Level 37・Level 71・Level 72・TH3 SH4DY GR3Y・Level ZH 336・Level ZH 338・Level !・Level Fun・Level 421・Level 521・Level Fantasy・The Frontrooms・The Void・Level [REDACTED]（The Downrooms）・Level 1005η・Level 4η・Level 5η・Level 6.1η・Level 8η・Level 11.111η・Level 14η・Level 17 η・Level 20η・Level 20.1η・Level 43η・Level 53η・Level 63η・Level 64η・Level 107η・Level 110η・Level 176η・Level 178η・Level 188・Level 245・Level 254η・Level 256η・Level 263η・Level 333η・Level 334η・Level 393η・Level 394η・Level 420η・Level 901η・Level 3008 η・Level 📦 η・Level 3645 η・Level 958・Level 3999・Level -206・Level -1η・Level -1.5η・Level -382η・Level -10000η・Level ??? η・The T4g G 4M3 η・The Backrooms Expansion City η）の設定は、Backrooms Wiki（fandom、CC BY-SA）の記事を元にしています。文章・画像・音はすべてこのゲームのために作ったものです。
- 階層どうしのつながり方や見た目の一部は、Roblox のゲーム「Backrooms [REDACTED]」にリスペクトを受けています（このゲームとは関係のない非公式の作品で、素材は使っていません）。

## 手元で動かす

フォルダをそのままブラウザで開くか、簡単なサーバーで配信します。

```bash
python -m http.server 8803
```

手元（localhost）で開いたときだけ、開発用コマンド（コンソールで `dev.help()`）が使えます。

管理者専用の CheatMenu は公開版でも F9（スマホはタイトルのバージョン表記を 5 回タップ）で開けます。合言葉がないと使えません。合言葉は `node tools/admin-hash.js 新しい合言葉` で変えられます（`js/dev/cheat.js` にはハッシュだけを書き、合言葉は git に上げない `ADMIN_PASS.txt` に残ります）。URL に `?mpmock` を付けると、マルチプレイの受け渡しを同じブラウザのタブ同士で行います（Appwrite なしで試せます）。

更新履歴は [CHANGELOG.md](CHANGELOG.md)。
