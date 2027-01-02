# 階層の作り方（ほかの AI に頼むとき用）

このファイルは、Backrooms:REC に新しい階層（レベル）を足す AI のための手順書です。上から順に読み、書いてあるとおりに進めれば、1 つの階層ができます。

## 頼む人が貼る文

`【 】` を書き換えて、記事や画像と一緒に渡します。

### ファイルを直接さわれる AI（Claude Code など）に

```text
このリポジトリの LEVEL_GUIDE.md を最初から最後まで読んで、そのとおりに階層を作ってください。
作る階層：【Level 72「地下倉庫」】
元になる記事・画像：【ここに貼る】
入口：【Level 4 の扉から】　出口：【Level 1】
敵：【なし】
最後に、LEVEL_GUIDE.md の「できあがりの確かめ」を 1 つずつ確かめ、結果を報告してください。
push・公開は、私が「公開して」と言うまでしないでください。
```

### チャットだけの AI に、家具などの物を 1 つ作ってもらう

```text
Three.js で「【古い木の椅子】」を作るコードを書いてください。次の決まりを全部守ってください。
・import も、Scene・Camera・Renderer・ライト・アニメーションも書かない。THREE は最初から使える
・長さはメートル。y が上。床は y = 0。物の中心は x = 0、z = 0。正面は z のプラス側
・使ってよいのは THREE.Group、Mesh、BoxGeometry、CylinderGeometry、SphereGeometry、ConeGeometry、TorusGeometry、LatheGeometry、ExtrudeGeometry と、MeshLambertMaterial の color だけ
・画像、文字、線（Line）、Sprite は使わない
・丸い物の分割の数は 16 まで。全体で 3000 面まで
・最後の行は、できた Group を return する
・説明は書かず、コードだけを出す
```

出てきたコードは、[Three.js で物を作る](#threejs-で物を作る) の手順でゲームに入れます。

---

## 絶対に守ること

1. **ゲーム本体に Three.js を入れない。** 描画は自作（`js/render/`）。`import`・`npm install`・CDN の `<script>` も足さない。
2. **虫と蜘蛛は、姿・音・文章のどれでも出さない。** 元の記事に出てきても省く。
3. **敵は、頼まれたときだけ。** 頼まれていなければ「敵なし」で作る。
4. **ほかのゲーム・映画・サイトの画像、音、モデル、文章をそのまま使わない。** 絵はコードで描き、文は自分の言葉で書く。
5. **血を描くときは、必ず `js/core/blood.js` を通す。** 色を直に書かない。
6. **まだ無い階層への出口を見せない。** `l20Has('Level 99')` が `true` のときだけ置く。
7. **物は立体で作る。** 机や棚を、1 枚の絵（板）で済ませない。
8. **`ADMIN_PASS.txt` を開かない・コミットしない。** `.claude/` もコミットしない。
9. **コメントと画面の文は日本語。** 変数名は英語。
10. **版は v1 にしない。** push・公開は、頼まれてから。
11. **長い 1 行を、手で書き直さない。** このリポジトリには数千文字の行がある。登録は、下の道具に任せる。

## 全体の手順

| | すること | さわるファイル |
|---|---|---|
| 1 | 階層を決める | なし |
| 2 | 道具で、ひな形を作る | 自動 |
| 3 | 動くか見る | なし |
| 4 | 地図を描く | `js/world/level72map.js` |
| 5 | 見た目と家具を作る | `js/world/level72map.js`・`models/` |
| 6 | できごとと出口を作る | `js/game/level72.js` |
| 7 | 入口を、ほかの階層に作る | 入口にする階層のファイル |
| 8 | 確かめる | なし |
| 9 | Wiki・更新履歴・一覧を直す | `wiki/`・`CHANGELOG.md` など |

以下、`level72` を例にします。自分の階層の名前に読み替えてください。

## 1. 階層を決める

作り始める前に、次を 1 行ずつ書き出します。決まらないものは、頼んだ人に聞きます。

- 名前（例：Level 72「地下倉庫」）
- 見た目：壁・床・天井の色と材質、明るさ、広さ
- 歩いていて起きること：1〜3 個
- 入口：どの階層の、何から来るか
- 出口：どこへ、何をしたら行けるか
- 敵：なし／あり

## 2. ひな形を作る

```bash
node tools/new-level.mjs level72 "Level 72" "地下倉庫"
```

- 1 つめは、`level` で始まる半角の小文字と数字だけ。η の階層は最後に `n` を付ける（`level72n "Level 72η"`）
- これで `js/world/level72map.js`（地形）と `js/game/level72.js`（動き）ができ、下の所への登録も終わる
- 「中止」と出たら、何も変わっていない。書いてある理由を直して、もう一度動かす

**道具が登録する所**（手で足す必要はない。うまく動かないときに見比べる）

| ファイル | 書くこと |
|---|---|
| `index.html` | `loadFiles` の一覧に 2 行 |
| `js/main.js` | 毎フレーム `updateLevel72(dt)` を呼ぶ |
| `js/game/scene.js` | `LEVEL_LABEL` と、続きから（`rewindTape`） |
| `js/net/multiplayer.js` | `MP_WORLDS`・`MP_LABEL`・`enterLevel72` の名前・`mpGo` |
| `js/audio/space.js` | `SPACE_WET`（音の響き。0 で響かない、1 前後で大きな部屋） |
| `js/dev/console.js` | `dev.level72()` |
| `js/dev/cheat.js` | 階層の一覧 |

## 3. 動かして見る

```bash
python -m http.server 8803
```

`http://localhost:8803/` を開き、ブラウザのコンソールで `dev.level72()` と打つと、作った階層に入ります。直したら、ページを読み直して、また `dev.level72()`。

| コンソール | すること |
|---|---|
| `dev.level72()` | その階層に入る |
| `dev.noclip()` | 壁を通り抜ける |
| `placePlayer({ x: 4.5, y: 8.5, a: 0 })` | その場所に立つ |
| `cam.x`・`cam.y`・`cam.a` | いまの場所と向き |
| `dev.help()` | ほかの命令 |

## 4. 地図を描く

### 場所の数え方

- 1 マス = 3 m。`x` は右（東）、`y` は**下（南）**へ増える
- 高さは `z`。床が 0、天井が 1（= 3 m）。目の高さは 0.5
- マスの真ん中は `.5`。左上から数えて 3 列目・2 行目のマスの真ん中は `x: 2.5, y: 1.5`（0 から数える）
- 向き `a` はラジアン。`0` 右、`Math.PI / 2` 下、`Math.PI` 左、`-Math.PI / 2` 上

### 文字で描く

`js/world/level72map.js` の先頭にある `LEVEL72_MAP` を描き変えます。

| 文字 | 意味 |
|---|---|
| `#` | 壁 |
| `.` | 床 |
| `*` | 天井の明かりが点いている床 |
| `x` | 明かりが切れている床 |
| `S` | 着く場所（1 つだけ） |
| `E` | 出口の扉がある床。上下左右のどれかが壁 |
| `N` | 書き置きのある机 |

守ること：

- **どの行も同じ文字数**にする。まわりは全部 `#`
- `S` から `E` まで、床だけを通って行ける
- 明かり `*` は、3〜4 マスに 1 つ。これより少ないと真っ暗になる
- 広い部屋・狭い通路・小部屋を混ぜる。同じ部屋を並べない
- 文字を増やすときは、`for (const { c, x, y } of find)` の中に `if (c === 'K') { … }` を足す。拾われるのは**大文字だけ**

毎回形を変えたいときは、`R()`（0〜1 の乱数）を使います。**地形に `Math.random()` を使ってはいけません。** マルチプレイで、仲間と形がずれます。

## 5. 見た目と家具を作る

### 明るさと霧

`createWorld({ … })` の中の数字を変えます。

| 名前 | 意味 | 目安 |
|---|---|---|
| `ambient` | 明かりの無い所の明るさ | 暗い 0.15・ふつう 0.42・明るい 0.7 |
| `lightPower` | 明かりの強さ | 0.6〜1.4 |
| `lightRadius` | 明かりの届くマス数 | 4〜6 |
| `fogK` | 遠くの沈み方 | 澄む 0.02・ふつう 0.05・霧 0.15 |
| `fog` | 沈む色 `[赤, 緑, 青]` | 暗い色 |

### 壁・床・天井の絵

`makeTex((x, y) => [赤, 緑, 青])` で、128×128 の絵を作ります。`x`・`y` は 0〜127、色は 0〜255。`y = 127` が床の側です。ひな形の `wall`・`floor`・`ceil` の式を変えます。

- 1 色で塗りつぶさない。`rough()`（ざらつき）と `n1(x, y)`（むら）を足すと本物らしくなる
- 端と端がつながるようにする。線を引くなら `x % 32 === 0` のように、128 を割り切れる数で
- 文字や図のある絵は、`v72Pic(g => { … })` に canvas の描き方で書く

### 家具（箱で作る）

いちばん簡単で、軽い方法です。2 つの書き方があります。

```js
// マスで書く：左上の x, y, 右下の x, y, 下の高さ, 上の高さ, 色
BOX(4.2, 3.3, 4.8, 3.6, .23, .25, [128, 92, 60], { solid: true });

// メートルで書く（Three.js の BoxGeometry と同じ）：原点のマスを決めてから、幅, 高さ, 奥行き, 中心の x, y, z, 色
const b = BOX3(4.5, 3.5);
b(1.2, .04, .6, 0, .72, 0, [128, 92, 60], { solid: true });   // 天板
b(.05, .7, .05, -.55, .35, -.25, [84, 60, 40]);               // 脚
```

| 指定 | 意味 |
|---|---|
| `solid: true` | ぶつかる。**高さに関係なくぶつかる**ので、天井近くの物や、低い敷物には付けない |
| `emit: 1` | 自分で光って見える（まわりは照らさない） |
| `tex: 絵, fit: true` | 横の面に、絵を 1 枚ずつ貼る（色は `null` にする） |

- 1 つの家具は 4〜12 個の箱で作る。1 個の箱だけの「机」や「棚」にしない
- 箱は斜めに置けない。斜め・丸い物は、次の Three.js で作る
- 同じ物を何度も置くときは、`const chair = (x, y) => { … }` のように関数にする

### くり返す区画の階層は、共通の道具を使える

32×32 マスの区画がどこまでも続く階層なら、`js/world/blockkit.js`（地形）と `js/game/blockkit.js`（動き）を使うと短く書ける。見本は `level966n`（屋内）と `level13n`（屋外）。

- 地形：`bkWorld({ name, seed, wall, floor, walls, floors, sky, lamps, spawn, build })` を呼ぶ。`build(c)` の中の座標は区画の中の値（0〜32）。置く道具は `c.BOX`・`c.solid`（当たりあり）・`c.use`・`c.tube`・`c.lathe`・`c.quad`・`c.person`
- `c.solid` は、高さがどれだけ低くても通れなくなる。敷物や段のように上を歩く物は `c.BOX` にする
- 動き：`bkEnter` で入り、毎フレーム `bkTick` を呼ぶと区画の送り返しまでしてくれる。触れる物は `bkUses(階層名, { id: [札, 動き] })`
- 山並みは `bkRidge`、雨は `bkRain`
- 行き先がまだ無い扉は、`l20Has` で確かめて、置かない

## Three.js で物を作る

**ゲームは Three.js で動いていません。** ただし、Three.js で作った物を OBJ というファイルに書き出せば、そのまま置けます。丸い物・斜めの物・細かい物に向いています。

### 手順

1. サーバーを動かしたまま、`http://localhost:8803/tools/three-obj.html` を開く（インターネットが要る）
2. 左の欄に、Three.js のコードを貼る。最後に、作った物を `return` する
3. 「表示する」を押す。形と、下に出る大きさ・注意を確かめる
4. 名前を半角で入れ、「OBJ と MTL を保存」を押す。`chair.obj` と `chair.mtl` の 2 つができる
5. 2 つとも `models/level72/` に入れる
6. `js/world/level72map.js` の「ここから下に、家具や小物を足す」の下に書く

```js
objPut(w, 'models/level72/chair.obj', { x: 4.5, y: 8.5, a: 90, solid: true });
```

| 指定 | 意味 |
|---|---|
| `x`・`y` | 物の真ん中の場所（マス） |
| `a` | 向き（**度**）。Three.js の z のプラス側が、0 で下（南）、90 で左（西）、180 で上（北）、270 で右（東）を向く |
| `z` | 床からの高さ（マス。天井が 1）。書かなければ床に置く |
| `scale` | 倍率。書かなければ、メートルのままの大きさ |
| `solid: true` | 形に沿ってぶつかる |

### コードの見本

```js
const g = new THREE.Group();
const metal = new THREE.MeshLambertMaterial({ color: 0x7a8078 });
const red = new THREE.MeshLambertMaterial({ color: 0xa03828 });

// ドラム缶：半径 0.29 m、高さ 0.88 m。円柱は中心が原点なので、高さの半分だけ上げる
const body = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.88, 16), red);
body.position.set(0, 0.44, 0);
g.add(body);

// まわりの輪
for (const y of [0.02, 0.3, 0.58, 0.86]) {
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16), metal);
  ring.position.set(0, y, 0);
  g.add(ring);
}
return g;
```

### 使えるもの・使えないもの

| Three.js の物 | どうなるか |
|---|---|
| `BoxGeometry`・`CylinderGeometry`・`SphereGeometry` などの形 | そのまま書き出される |
| `position`・`rotation`・`scale`・`Group` の入れ子 | そのまま書き出される |
| 材質の `color`・`opacity`（`transparent: true` のとき）・`emissive` | 書き出される |
| `InstancedMesh` | 書き出される（1 つずつの色は無くなる） |
| `map`（画像の貼り付け） | 書き出されない。色だけになる |
| `Line`・`Points`・`Sprite`・骨のある物 | 書き出されない。細い箱などで作る |
| ライト・影・カメラ・アニメーション | 書き出されない。書かない |

### Three.js の言葉を、ゲームの言葉に直す

Three.js に慣れているなら、この表で読み替えます。

| Three.js | このゲーム |
|---|---|
| `x`（右） | `x`。3 で割る |
| `z`（手前） | `y`（下・南）。3 で割る |
| `y`（上） | `z`（高さ）。3 で割る |
| `scene.add(mesh)` | `BOX(…)` か `objPut(w, …)` |
| `new BoxGeometry(幅, 高さ, 奥行き)` と `position.set(x, y, z)` | `BOX3(ox, oy)(幅, 高さ, 奥行き, x, y, z, 色)` |
| 色 `0x80c040` | `[128, 192, 64]` |
| `PointLight` | 地図の `*`（天井の明かり） |
| `AmbientLight` | `ambient` |
| `Fog` | `fogK` と `fog` |
| `MeshBasicMaterial`（光って見える） | `emit: 1` |
| `requestAnimationFrame` の中 | `updateLevel72(dt)` |
| `clock.getDelta()` | `dt` |
| `camera.position` | `cam.x`・`cam.y`（高さは `cam.h`） |
| `Raycaster` で物を選ぶ | `USE(x, y, '名前')`。近づいて前を向くと選ばれる |

### よくある失敗

- **小さすぎる・大きすぎる**：メートルで書いていない。ドアは高さ 2 m、椅子の座面は 0.45 m、机は 0.72 m
- **半分が床に埋まる**：形の中心が原点にある。`position.y` に高さの半分を入れる
- **全部が白っぽい**：MTL が無いか、保存したあとでファイル名を変えた。OBJ の中に MTL の名前が書いてあるので、名前を変えたいときは、道具の「名前」を直して保存し直す
- **何も出ない**：ファイルの場所か名前が違う。コンソールの `[OBJ]` の行を見る。大文字と小文字も区別される
- **重い**：面が多い。丸い物の分割を 8〜16 にする。1 つの物は 3000 面までが目安、60000 面を超えると読み込まれない

## 6. できごとと出口を作る

`js/game/level72.js` を直します。

### 触れる物

3 つで 1 組です。名前は、ほかの階層と重ならないように `level72_` で始めます。

```js
// 地形のファイル：場所を決める（目に見える物は、BOX などで別に置く）
USE(4.5, 3.5, 'level72_radio');

// 動きのファイル：案内の文と、押したときのこと
SPRITE_LABEL.level72_radio = '[E] ラジオを聞く';
SPRITE_USE.level72_radio = () => { blip(880, .08); toast('……ざらついた音だけが流れている。', 4); };
```

ある時だけ触れるようにするには、案内の文を関数にして、だめなときに `''` を返します。`SPRITE_USE` の側でも、同じ条件を確かめます。

```js
SPRITE_LABEL.level72_box = () => v72L.key ? '[E] 箱を開ける' : '';
SPRITE_USE.level72_box = () => { if (!v72L.key) return; /* … */ };
```

### 時間や場所で起きること

```js
function updateLevel72(dt) {
  if (!v72L || state !== 'game') return;
  v72L.t += dt;
  // 60 秒たったら、1 回だけ
  if (v72L.t > 60 && !v72L.dim) { v72L.dim = true; lightLevel = .5; staticBurst(.4, .15); toast('……明かりが、弱くなった。', 4); }
  // 場所に近づいたら、1 回だけ
  if (!v72L.near && Math.hypot(cam.x - 9.5, cam.y - 3.5) < 1.5) { v72L.near = true; thump(0); }
  setPrompt(useLabel());
}
```

### 使える関数

| 書き方 | すること |
|---|---|
| `toast('文', 秒)` | 画面の下に短い文を出す |
| `openReader(['<h3>題</h3><p>文</p>', '<p>2 ページ目</p>'], 0)` | 紙を読む画面 |
| `fadeTo(1, 秒)`・`fadeTo(0, 秒)` | 画面を暗くする・戻す |
| `doGlitch(強さ)`・`staticBurst(秒, 音量)` | 映像の乱れ・砂嵐の音 |
| `thump(0)`・`rustle()`・`heartbeat(.3)`・`blip(高さ, 秒)` | ドン・紙・鼓動・電子音 |
| `noiseHit(秒, 'bandpass', 高さ, 鋭さ, 音量, 立ち上がり)` | ざらついた音（風・きしみ・足音） |
| `lightLevel = .5` | 全体の明るさ（1 がふつう） |
| `moveMul = .7` | 歩く速さ |
| `placePlayer({ x, y, a })` | 場所を移す |
| `l20Has('Level 4')` | その階層がもうあるか |
| `l20Gate('Level 4', '文', 戻る処理, 'level72')` | その階層へ移る |

### 出口

`LEVEL72_TO` を、行き先の名前に変えます（例：`'Level 4'`・`'Level 8η'`）。**暗くなってから `l20Gate` を呼ぶ**流れは、ひな形のまま使います。扉を増やすときは、`SPRITE_LABEL`・`SPRITE_USE` を別の名前でもう 1 組作ります。

## 7. 入口を作る

入口にする階層の地形のファイル（`js/world/…map.js`）で、いちばん最後の `return w;` の前に足します。

```js
// Level 72 への入口（登録されていなければ置かない）
if (l20Has('Level 72')) w.sprites.push({ x: 10.5, y: 6.5, w: .3, h: .3, r: 0, hidden: true, tex: l61Smoke[0], use: 'level72_in' });
```

`js/game/level72.js` に、触れたときのことを書きます。

```js
SPRITE_LABEL.level72_in = '[E] すき間に入る';
SPRITE_USE.level72_in = () => {
  state = 'transition'; setPrompt(''); fadeTo(1, 1);
  setTimeout(() => l20Gate('Level 72', '', () => { state = 'game'; fadeTo(0, 1); }, 'door'), 1100);
};
```

- 目印になる物（扉・穴・色の違う壁など）を、必ず一緒に置く。何も無い所に「[E]」だけを出さない
- その場所が**床で、歩いて行ける**ことを確かめる
- 階層によって作りが違う。同じファイルの中の、ほかの出口の置き方をまねる。`w.sprites` が後から作り直される階層では、その後に足す

## 8. 確かめる

```bash
node --check js/world/level72map.js
node --check js/game/level72.js
```

そのあと、ブラウザで確かめます。

**着く場所から、出口まで歩いて行けるか**（階層に入ってから、コンソールに貼る。`true` ならよい）

```js
const d = bfs(world, Math.floor(world.spawn.x), Math.floor(world.spawn.y)); world.exits.every(e => d[Math.floor(e.y) * world.MW + Math.floor(e.x)] >= 0)
```

これは壁だけを見ます。家具で道がふさがっていないかは、自分で歩いて確かめます。

### できあがりの確かめ

- [ ] コンソールに赤いエラーが 1 つも出ない
- [ ] 着いた場所から、出口まで自分で歩いて行けた
- [ ] すべての「[E]」を押して、思ったとおりになった
- [ ] 出口から、行き先の階層に着いた
- [ ] 入口から、この階層に着いた
- [ ] タイトルに戻って REWIND を選ぶと、この階層から始まった
- [ ] 物が宙に浮いたり、壁や床に埋まったりしていない
- [ ] 真っ暗・真っ白で見えない所が無い
- [ ] 文字が左右逆になっていない
- [ ] 虫・蜘蛛が、絵にも文にも音にも無い
- [ ] まだ無い階層への出口が見えない

**確かめていないことは「確かめていない」と報告する。** 「たぶん動く」を「動いた」と書かない。

## 9. Wiki・更新履歴・一覧を直す

### 地図

`tools/wiki-maps-client.js` の `MAPS` に 1 件足します。

```js
  { id: 'level72', lv: 'level72', seed: 72, go: () => dev.level72(), t: 'The Cellar', fix: '部屋の並びはいつも同じ。', draw(w, m) {
    m.view(0, 0, w.MW, w.MH); WM.grid(m, w); WM.spawn(m, w, '着く場所'); WM.uses(m, w, { level72_exit: ['exit', '扉 → Level 1'], level72_note: ['key', '書き置き'] }); } },
```

`node tools/wiki-maps.mjs` を動かし、`http://localhost:8831/__maps` を開いて、コンソールで次を実行します。この階層の分だけが書き出されます。

```js
await WMRUN.all(['level72'])
```

### 文章

`wiki/levels.js` の `WIKI_LEVELS` に 1 件足します。

```js
  { id: 'level72', no: 'Level 72', name: 'The Cellar', ja: '地下倉庫', cat: 'num', safe: 'safe', sum: '（1〜2 文の説明）',
    traits: [['見た目', '（文）'], ['敵', 'いない。']],
    solve: ['（進み方を、順番に）'],
    tips: ['（こつや、見つかる物）'],
    out: [{ to: 'level1', how: '右下の部屋の扉を開ける' }] },
```

- `name` は英語。`cat` は `num`（番号）・`eta`（η）・`etc`。`safe` は `safe`・`care`・`danger`
- 入口にした階層の `out` に、`{ to: 'level72', how: '…' }` を足す。入口が無い階層は、`noIn: '理由'` を書く

### ほかの書類

- `CHANGELOG.md`：いちばん上に、`## 0.101.0（2026-12-28 17:05）` の形で足す。時刻は日本時間
- `UNMADE_LEVELS.md`・`UNMADE_LEVELS_DETAIL.md`：作った階層を「まだ作っていない階層」から消し、`UNMADE_LEVELS_DETAIL.md` の「作った階層の出口」の表に 1 行足す。入口にした階層の行も直す
- `README.md`：下のほうの、元にした階層の一覧に名前を足す
- 版番号：`node tools/version.mjs 0.101.0`（3 か所がそろって変わる）

最後に点検します。「問題なし」と出れば終わりです。

```bash
node tools/wiki-check.mjs
```

「Wiki の出口が表に無い」と出たら、`UNMADE_LEVELS_DETAIL.md` の表で、その階層の「行き先」に名前を足します。

## うまくいかないとき

| 起きたこと | 原因 |
|---|---|
| `dev.level72 is not a function` | 登録されていないか、ファイルに書きまちがいがある。`node --check` とコンソールの最初の赤い行を見る |
| `Identifier '…' has already been declared` | 全部のファイルが同じ場所を共有している。変数や関数の名前を、`v72` で始まる名前に変える |
| 画面が黒いまま | `fadeTo(0, 2)` が呼ばれていない。または `S` が壁の中にある |
| 動けない | `state` が `'game'` に戻っていない。または、着いた場所が家具（`solid: true`）の中 |
| 「[E]」が出ない | `updateLevel72` の最後の `setPrompt(useLabel())` が無い。または、`USE` の名前と `SPRITE_LABEL` の名前が違う |
| 押しても何も起きない | `SPRITE_USE` の名前が違う |
| 直したのに変わらない | ブラウザに前のファイルが残っている。Ctrl + Shift + R で読み直す |
| 扉の先で「まだ作られていません」と出る | 行き先の名前が違う。`l20Has('Level 4')` をコンソールで確かめる |
| 置いた OBJ が見えない | コンソールの `[OBJ]` の行を見る。場所の名前か、ファイル名が違う |

## 慣れてきたら

ひな形は、マス目の壁でできた、ふつうの部屋の階層です。屋外・洞窟・果ての無い階層などは、専用の描き方（`js/render/`）や、部品の組み立て（`js/world/level3999map.js` の `gcMake`）を使っています。似た階層のファイルを読んでから始めてください。まずは、ひな形の形で 1 つ仕上げることを勧めます。
