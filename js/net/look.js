// ---------- 人の見た目と、身ぶり ----------
// ・見た目は 5 文字の記号（上着・ズボン・頭・肌・持ち物の番号）で送り、受け取った側が絵を作る
// ・絵は 64×64。向き（前・左・後ろ・右）と、姿勢（立つ・歩く・手を振る・指さす・ライト・しゃがむ）ごとに、使うときに作って覚えておく
// ・選べるものを足すときは、下の表の「うしろ」に足す（途中に入れると、選んであった番号がずれる）
const LOOK_JACKET = [['紺', 70, 82, 104], ['茶', 110, 70, 52], ['深緑', 64, 92, 70], ['からし', 150, 122, 58], ['紫', 96, 72, 108], ['青緑', 58, 104, 108], ['ピンク', 158, 96, 112], ['灰', 96, 96, 98], ['赤', 142, 48, 44], ['白', 200, 198, 188], ['黒', 40, 40, 44], ['黄色い雨がっぱ', 206, 172, 52]];
const LOOK_PANTS = [['黒', 46, 46, 52], ['ジーンズ', 62, 76, 108], ['ベージュ', 138, 122, 94], ['灰', 92, 92, 96], ['カーキ', 86, 88, 62], ['白', 186, 184, 176]];
const LOOK_HEAD = [['黒い髪', 34, 28, 24], ['茶色い髪', 96, 62, 40], ['金色の髪', 188, 154, 90], ['白い髪', 196, 194, 190], ['長い黒髪', 34, 28, 24], ['長い茶髪', 96, 62, 40], ['ニット帽', 128, 48, 44], ['キャップ', 44, 62, 98], ['フード', 0, 0, 0]];
const LOOK_SKIN = [['1', 226, 192, 164], ['2', 196, 160, 132], ['3', 158, 116, 86], ['4', 104, 74, 56]];
const LOOK_ITEM = ['なし', 'リュック', '肩かけかばん', 'ヘッドホン', 'マフラー', 'ランタン'];
const LOOK_PART = [['上着', LOOK_JACKET], ['ズボン', LOOK_PANTS], ['髪・帽子', LOOK_HEAD], ['肌の色', LOOK_SKIN], ['持ち物', LOOK_ITEM]];
const lookName = v => Array.isArray(v) ? v[0] : v;
const lookRandom = () => LOOK_PART.map(([, l]) => (Math.random() * l.length | 0).toString(36)).join('');
// 正しい記号なら番号の配列、そうでなければ null（知らない人からも届くので、必ずここを通す）
function lookParse(s) {
  if (typeof s !== 'string' || !/^[0-9a-z]{5}$/.test(s)) return null;
  const n = [...s].map(c => parseInt(c, 36)); return n.every((v, i) => v < LOOK_PART[i][1].length) ? n : null;
}
if (!lookParse(settings.look)) settings.look = lookRandom();   // 初めての人は、おまかせ

// ---------- 絵 ----------
const LOOK_W = .5, LOOK_H = .7, lookTex = new Map();
// view：0 前 / 1 左を向いた横 / 2 後ろ / 3 右を向いた横　pose：stand walk1 walk2 wave1 wave2 point light
function lookSprite(code, view, pose, low) {
  const key = code + view + pose + (low ? 1 : 0), hit = lookTex.get(key); if (hit) return hit;
  if (lookTex.size > 500) lookTex.clear();
  const [jn, pn, hn, sn, it] = lookParse(code) || [0, 0, 0, 1, 0], px = new Array(SS * SS).fill(null), side = view & 1, back = view === 2;
  const J = LOOK_JACKET[jn].slice(1), P = LOOK_PANTS[pn].slice(1), S = LOOK_SKIN[sn].slice(1), hood = hn === 8, hat = hn === 6 || hn === 7, long = hn === 4 || hn === 5, HC = hood ? J : LOOK_HEAD[hn].slice(1), HR = hat ? [34, 28, 24] : HC;
  const mul = (c, k) => c.map(v => Math.max(0, Math.min(255, v * k)));
  const dy = low ? 15 : 0;                                    // しゃがむと、体が下がる
  const dot = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < SS && y < SS) px[y * SS + x] = c.map((v, i) => Math.max(0, Math.min(255, v + ((x * 7 + y * 3 + i) % 5) - 2))); };
  const box = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) dot(32 + x, y + dy, x === x1 - 1 || x === x0 ? mul(c, .86) : c); };
  const oval = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1) dot(32 + x, y + dy, c); };
  const limb = (x0, y0, x1, y1, w, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let k = -w; k <= w; k++) for (let q = -1; q <= 1; q++) dot(32 + x + k, y + dy + q, Math.abs(k) === w ? mul(c, .84) : c); } };
  const arm = (pts, c = J) => { for (let i = 1; i < pts.length; i++) limb(...pts[i - 1], ...pts[i], 2, c); oval(...pts[pts.length - 1], 2.6, 2.2, S); };
  const walk = pose === 'walk1' ? 1 : pose === 'walk2' ? -1 : 0, foot = [24, 22, 22];

  // ---- 足（前を向いた形で描き、横向きは前後に開く） ----
  if (low) { if (side) { limb(-1, 38, 7, 40, 3, P); limb(7, 40, 4, 46, 2, P); box(1, 46, 9, 49, foot); } else { limb(-4, 39, -8, 42, 3, P); limb(4, 39, 8, 42, 3, P); limb(-8, 42, -6, 46, 2, P); limb(8, 42, 6, 46, 2, P); box(-10, 46, -3, 49, foot); box(3, 46, 10, 49, foot); } }
  else if (side) { limb(-1, 38, -walk * 6, 59, 3, mul(P, .8)); box(-walk * 6 - 3, 60, -walk * 6 + 6, 64, foot); limb(1, 38, walk * 6, 59, 3, P); box(walk * 6 - 3, 60, walk * 6 + 6, 64, foot); }
  else { const l = walk > 0 ? 3 : 0, r = walk < 0 ? 3 : 0; box(-8, 37, -1, 61 - l, P); box(1, 37, 8, 61 - r, P); box(-9, 61 - l, -1, 64 - l, foot); box(1, 61 - r, 9, 64 - r, foot); }

  // ---- 後ろにある物・腕 ----
  const pack = [74, 66, 50], strap = [58, 50, 40];
  if (it === 1 && side) { box(-12, 18, -5, 35, pack); box(-13, 25, -11, 33, mul(pack, .8)); }
  if (it === 1 && view === 0) { box(-12, 18, 12, 30, mul(pack, .8)); }
  if (side) arm(walk ? [[0, 19], [-walk * 4, 28], [-walk * 6, 36]] : [[-1, 19], [-2, 28], [0, 35]], mul(J, .72));
  if (long && !back) box(-6, 8, side ? 3 : 6, 23, mul(HR, .85));

  // ---- 胴・首 ----
  const hw = side ? 6 : 10; box(-3, 13, 3, 17, mul(S, .85));
  for (let y = 16; y < 39; y++) { const w = Math.min(hw, hw - 3 + (y - 16)); box(-w, y, w, y + 1, y > 36 ? mul(J, .8) : J); }
  if (view === 0) { box(0, 18, 1, 37, mul(J, .7)); if (jn === 11) for (let y = 20; y < 36; y += 5) dot(33, y + dy, [240, 236, 220]); }
  if (it === 1 && view === 0) { box(-7, 16, -5, 30, strap); box(5, 16, 7, 30, strap); }
  if (it === 1 && back) { box(-8, 18, 8, 35, pack); box(-6, 26, 6, 33, mul(pack, .82)); box(-6, 21, 6, 22, mul(pack, .6)); }
  if (it === 2) { limb(side ? -3 : -8, 17, side ? 3 : 9, 35, 0, strap); box(side ? -3 : 7, 33, side ? 6 : 14, 42, [112, 82, 54]); box(side ? -3 : 7, 33, side ? 6 : 14, 36, [92, 66, 44]); }

  // ---- 頭 ----
  if (back) { oval(0, 8.5, 6, 6, HC); if (long) box(-6, 8, 6, 24, HR); if (hat) { box(-6, 9, 6, 13, HR); } }
  else if (side) { oval(0, 8.5, 5.6, 6, HR); oval(1.6, 9.6, 4.4, 4.6, S); if (hood) { oval(-1, 8, 6.4, 6.6, HC); oval(2.4, 9.8, 3.6, 4.2, S); } else box(-6, 5, 3, 7, HR); dot(36, 9 + dy, [30, 26, 24]); }
  else { oval(0, 8.5, 6, 6, HR); oval(0, 9.6, 4.8, 4.6, S); if (hood) { oval(0, 8, 7, 6.8, HC); oval(0, 9.8, 4.3, 4.3, S); } else box(-5, 4, 5, 7, HR); dot(30, 9 + dy, [30, 26, 24]); dot(34, 9 + dy, [30, 26, 24]); }
  if (hn === 6) { oval(0, 5, 6.4, 4, HC); box(-6, 6, 6, 8, mul(HC, .75)); oval(0, 1, 1.6, 1.4, [220, 214, 200]); }
  if (hn === 7) { oval(0, 5.4, 6.4, 3.8, HC); if (side) box(3, 6, 10, 8, mul(HC, .75)); else if (!back) box(-6, 7, 6, 8, mul(HC, .7)); }
  if (it === 3) { const c = [30, 30, 34]; for (let a = 0; a <= 20; a++) dot(32 + Math.cos(Math.PI * (1 + a / 20)) * (side ? 1 : 7), 9 + dy + Math.sin(Math.PI * (1 + a / 20)) * 8, c); if (side) oval(0, 9.5, 2.6, 3, c); else { box(-8, 7, -5, 12, c); box(5, 7, 8, 12, c); } }
  if (it === 4) { const c = [168, 52, 46]; box(side ? -5 : -6, 13, side ? 5 : 6, 17, c); box(side ? -6 : 3, 16, side ? -3 : 6, 27, mul(c, .85)); }

  // ---- 手前の腕と、カメラ ----
  const cam = [28, 28, 30], film = (x, y) => { if (back) return; if (side) { box(x, y - 3, x + 9, y + 3, cam); box(x + 9, y - 2, x + 11, y + 2, [80, 88, 104]); dot(33 + x, y - 3 + dy, [230, 40, 30]); } else { box(x - 4, y - 3, x + 5, y + 4, cam); oval(x, y + .5, 2, 2, [80, 88, 104]); dot(36 + x, y - 2 + dy, [230, 40, 30]); } };
  const front = side ? null : -1, wv = pose === 'wave1' ? -1 : pose === 'wave2' ? 1 : 0, lamp = it === 5;
  if (side) {
    if (wv) arm([[0, 19], [4, 10], [4 + wv * 3, 1]]);
    else if (pose === 'point') { arm([[0, 19], [9, 19], [19, 18]]); box(20, 17, 25, 19, S); }
    else if (pose === 'light') arm([[0, 19], [8, 22], [14, 18]]);
    else { arm([[0, 19], [5, 23], [8, 13]]); film(7, 9); }
  } else {
    const m = back ? -1 : 1;                                  // 後ろから見ると、左右が入れかわる
    if (!wv && pose !== 'point' && pose !== 'light') { arm(back ? [[-10, 19], [-13, 25], [-8, 16]] : [[10, 19], [13, 25], [8, 14]]); film(5, 9); }
    else arm([[10 * m, 19], [13 * m, 28], [12 * m, 36]]);
    if (wv) arm([[front * 10 * m, 19], [front * 14 * m, 11], [(front * 14 + wv * 4) * m, 2]]);
    else if (pose === 'point') { arm([[-10 * m, 19], [-14 * m, 20], [-12 * m, back ? 15 : 22]]); if (back) box(-13 * m, 10, -13 * m + 2, 14, S); else oval(-12, 22, 3.4, 3.4, S); }
    else if (pose === 'light') arm([[-10 * m, 19], [-14 * m, 24], [-13 * m, 17]]);
    else arm([[-10 * m, 19], [-13 * m, 28], [(-12 + walk) * m, 36]]);
  }
  if (lamp) { const x = side ? -1 : back ? 12 : -13, y = 38; box(x - 1, y - 3, x + 2, y - 2, [70, 66, 60]); box(x - 3, y - 2, x + 4, y + 7, [70, 66, 60]); box(x - 2, y, x + 3, y + 5, [255, 214, 130]); }
  if (pose === 'light') { const x = side ? 17 : back ? 13 : -13, y = 16; oval(x, y, back ? 3 : 6, back ? 2.4 : 5, [255, 250, 214]); if (!back) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 5; k < 11; k++) dot(32 + x + a * k, y + dy + b * k, [255, 244, 190]); }

  // 左向きは、右向きを裏返す
  const t = makeSprite((x, y) => px[y * SS + (view === 1 ? SS - 1 - x : x)]); lookTex.set(key, t); return t;
}
// 相手の向き a を、見ている場所（dx, dy は自分から見た相手の位置）からの見え方に直す
function lookView(a, dx, dy) {
  let r = a - Math.atan2(-dy, -dx); r = Math.atan2(Math.sin(r), Math.cos(r));   // 0：こちらを向いている
  return Math.abs(r) < .8 ? 0 : Math.abs(r) > 2.35 ? 2 : r > 0 ? 1 : 3;
}

// ---------- 身ぶり ----------
// GEST.g：0 なし / 1 手を振る / 2 指さす / 3 ライトで合図　GEST.low：しゃがんでいる
const GEST = { g: 0, t: 0, low: false, k: 0, menuT: 0 };
const GEST_LIST = [null, { label: '手を振る', done: '手を振った。', sec: 2.4 }, { label: '指さす', done: '正面を指さした。', sec: 3 }, { label: 'ライトで合図', done: 'ライトを 3 回光らせた。', sec: 1.8 }];
const gestBlink = t => t < 1.5 && t % .5 < .28;                // 合図は 3 回光る
function gestDo(n) {
  if (state !== 'game' || !MP.active || GEST.g) return;
  if (n === 3 && (vlight.battery <= 0 || scene === 'level53' || g6Broke())) { blip(220, .08, 'square', .04); toast('ライトが点かない。', 2); return; }
  GEST.g = n; GEST.t = 0; if (n === 3) blip(1800, .03, 'square', .04); toast(GEST_LIST[n].done, 1.6); gestMenu(false);
}
const gestCanLow = () => state === 'game' && scene !== 'fantasy' && scene !== 'title';   // Level Fantasy では、C は飛んで下りるキー
function gestLow(on = !GEST.low) { if (on && !gestCanLow() || on === GEST.low) return; GEST.low = on; noiseHit(.12, 'lowpass', 500, 1, .12, .03); const b = document.getElementById('tLow'); if (b) b.classList.toggle('ready', on); }
const gestEye = () => GEST.k * Math.min(.2, (world && world.eye || .5) * .4);   // 目の高さが下がる分（main.js が、描く間だけ引く）
function gestTick(dt) {
  if (GEST.low && (scene === 'title' || scene === 'fantasy')) gestLow(false);
  GEST.k += ((GEST.low ? 1 : 0) - GEST.k) * (1 - Math.exp(-dt * 9)); if (GEST.k < .002) GEST.k = 0;
  if (GEST.g && ((GEST.t += dt) > GEST_LIST[GEST.g].sec || !MP.active)) GEST.g = 0;
  if (GEST.g === 3 && gestBlink(GEST.t)) videoLight = Math.max(videoLight, 1);
  const mb = $('mpGest'); if (mb && mb.classList.contains('show') && (state !== 'game' || (GEST.menuT -= dt) < 0)) gestMenu(false);
  lookPreview(dt);
}
function gestMenu(on) { const e = $('mpGest'); if (e) { GEST.menuT = 5; e.classList.toggle('show', on === undefined ? !e.classList.contains('show') : on); } }
// 相手の姿勢：届いた身ぶりと、歩いているかどうかから決める（multiplayer.js の mpUpdate から）
function lookPeer(p, dt, dx, dy) {
  const mv = Math.hypot(p.tx - p.x, p.ty - p.y); p.walkT = mv > .02 ? (p.walkT || 0) + dt : 0; p.gt = p.g ? (p.g === p.gOld ? (p.gt || 0) + dt : 0) : 0; p.gOld = p.g;
  const half = Math.floor(p.walkT / .45); if (p.walkT && half !== p.stepN && !p.low) spaceStep(dx, dy); p.stepN = p.walkT ? half : -1;
  const s = p.sprite, sig = p.g === 3 && gestBlink(p.gt);
  const pose = p.g === 1 ? (p.gt % .5 < .25 ? 'wave1' : 'wave2') : p.g === 2 ? 'point' : p.g === 3 ? (sig ? 'light' : 'point') : p.walkT ? (p.walkT % .6 < .3 ? 'walk1' : 'walk2') : 'stand';
  s.tex = lookSprite(p.look, lookView(p.ta, dx, dy), pose, p.low); if (sig) s.lit = 1.6; else if (p.look[4] === '5') s.lit = Math.max(s.lit, .25);
}

// ---------- 見た目を変える画面 ----------
MENU_UP.look = 'settings';
menus.look = () => [
  ...LOOK_PART.map(([label, list], i) => ({ label, val: () => lookName(list[parseInt(settings.look[i], 36)]), step: d => { const n = (parseInt(settings.look[i], 36) + d + list.length) % list.length; settings.look = settings.look.slice(0, i) + n.toString(36) + settings.look.slice(i + 1); } })),
  { label: 'おまかせ', note: '全部を選び直す', act: () => { settings.look = lookRandom(); saveSettings(); drawMenu(); } },
  { ic: '&#8617;', label: '戻る', act: menuBack },
];
menuHead.look = () => '<canvas id="lookCv" width="480" height="150"></canvas><p class="s">MULTIPLAYER と OPEN WORLD で、ほかの人から見える姿です。</p>';
let lookT = 0;
function lookPreview(dt) {
  if (menuMode !== 'look' || !menuOpen()) return; const cv = document.getElementById('lookCv'); if (!cv) return;
  lookT += dt; const g = cv.getContext('2d'), im = g.createImageData(SS, SS), tmp = lookPreview.c = lookPreview.c || Object.assign(document.createElement('canvas'), { width: SS, height: SS }), tg = tmp.getContext('2d');
  g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
  [[0, lookT % 6 < 2 ? (lookT % .5 < .25 ? 'wave1' : 'wave2') : 'stand', 0], [3, lookT % .6 < .3 ? 'walk1' : 'walk2', 0], [2, 'stand', 0], [3, 'point', 0]].forEach(([v, p, low], i) => {
    const t = lookSprite(settings.look, v, p, low); for (let k = 0; k < SS * SS; k++) { im.data[k * 4] = t.r[k]; im.data[k * 4 + 1] = t.g[k]; im.data[k * 4 + 2] = t.b[k]; im.data[k * 4 + 3] = t.a[k]; }
    tg.putImageData(im, 0, 0); g.drawImage(tmp, 8 + i * 118, 2, 146 * LOOK_W / LOOK_H, 146);
  });
}
