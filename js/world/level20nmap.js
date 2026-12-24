// ---------- Level 20η（二月駅）の地形・絵・車両 ----------
// ・山あいにある、2 面 2 線の小さな無人駅。いつ来ても昼間（時計が夜を指していても）。山肌と木立は render/vale.js
// ・線路の東西の端はトンネル（x=WX・EX）。電車はそこから現れ、そこへ消える
// ・x が線路の向き。ホームは地面より一段高い（本当の段差）
//   A ホーム（1 番線：東行き）は駅舎の側、B ホーム（2 番線：西行き）は線路の向こう。西の端のスロープと構内踏切でつながる
// ・電車は箱を組み合わせた立体。床・座席・窓の穴・引き戸まであり、中を歩ける。近い車両だけ細かく描き、遠い車両は絵を貼った箱にする
// ・走っている間は、同じ並びが 16 マスごとに繰り返す別の世界（buildL20Run）に移り、電車とプレイヤーを一緒に動かす
const L20N = { MW: 176, MH: 72, CX: 86, X0: 66, X1: 106,
  AY0: 30.3, AY1: 34.3, BY0: 37.7, BY1: 40.7, H: .3,          // ホームの範囲と高さ
  TY: [35, 37], CAR: 6, HW: .65, FL: .32, PER: 16,           // 線路の中心 / 1 両の長さ / 車体の半分の幅 / 車内の床 / 走行中の並びの周期
  BX0: 78, BX1: 90, BY: 26, WX: 38, EX: 134 };                                // 駅舎（奥の壁は y=BY、手前の壁はホームの奥の端）

// ================= 絵 =================
// 文字の列を描く。t：[文字, x, y, 大きさ, 色, 最大幅, 横の縮め, 書体]。箱の縦横比に合わせて横を縮め、つぶれないようにする
function l20Text(c, list) {
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [s, x, y, px, col, max = 120, sx = 1, font = 'sans-serif'] of list) { c.save(); c.translate(x, y); c.scale(sx, 1); c.fillStyle = col; c.font = `bold ${px}px ${font}`; c.fillText(s, 0, 0, max / sx); c.restore(); }
}
const l20Rgb = (c, k = 1) => `rgb(${c.map(v => Math.min(255, v * k) | 0)})`;
const L20T = (() => {
  const F = (r, g, b, n) => l53Flat(r, g, b, n), f1 = makeFbm(6), sign = (bg, list, em) => l53Draw(F(...bg, 5), c => l20Text(c, list), em);
  const T = {};
  T.plat = makeTex((x, y) => { const v = f1(x, y) * 8 + (rnd() - .5) * 16, j = x % 64 < 2 || y % 64 < 2 ? -20 : 0; return [138 + v + j, 136 + v + j, 128 + v + j]; });
  T.floor = makeTex((x, y) => { const v = f1(x, y) * 5 + (rnd() - .5) * 8, j = x % 32 < 1 || y % 32 < 1 ? -26 : 0; return [150 + v + j, 142 + v + j, 126 + v + j]; });
  T.tile = makeTex((x, y) => { const v = (rnd() - .5) * 8, j = x % 16 < 1 || y % 16 < 1 ? -34 : 0; return [178 + v + j, 190 + v + j, 188 + v + j]; });
  T.wall = makeTex((x, y) => { const v = f1(x, y) * 9 + (rnd() - .5) * 8; return [196 + v, 186 + v, 160 + v]; });
  T.wood = makeTex((x, y) => { const v = Math.sin(y * .4 + f1(x, y) * 2) * 9 + (rnd() - .5) * 10, j = x % 21 < 1.5 ? -34 : 0; return [112 + v + j, 78 + v + j, 50 + v + j]; });
  T.roof = makeTex((x, y) => { const v = (rnd() - .5) * 12, j = y % 16 < 3 ? -22 : (x + (y >> 4) * 8) % 16 < 1.5 ? -14 : 0; return [74 + v + j, 78 + v + j, 86 + v + j]; });
  // 昼の駅の絵：舗装・錆色の砂利と枕木・石積み・コンクリート・踏切の渡り板・草地・トンネルの口
  T.asph = makeTex((x, y) => { const v = f1(x, y) * 9 + (rnd() - .5) * 20; return [122 + v, 124 + v, 124 + v]; });
  T.track = [0, 1].map(half => withMip(makeTex((x, y) => { const v = (rnd() - .5) * 78 + f1(x, y) * 14, on = (x % 64) >= 20 && (x % 64) <= 38 && (half ? y < 90 : y >= 38), g = rnd() < .12 ? 34 : 0; return on ? [124 + v * .3, 108 + v * .3, 90 + v * .28] : [158 + v + g, 130 + v + g, 108 + v + g]; })));
  T.verge = withMip(makeTex((x, y) => { const v = (rnd() - .5) * 52 + f1(x, y) * 26, s = f1(x + 50, y + 9) > .55; return s ? [146 + v, 130 + v, 106 + v] : [98 + v, 124 + v, 66 + v * .8]; }));
  T.stone = (() => { const pts = []; for (let r = 0; r < 8; r++) for (let k = 0; k < 7; k++) pts.push([(k + (r & 1) * .5 + (rnd() - .5) * .5) * 128 / 7, (r + .5 + (rnd() - .5) * .35) * 16, rnd()]); return makeTex((x, y) => { let a = 1e9, b = 1e9, q = 0; for (const p of pts) for (const o of [-128, 0, 128]) for (const e of [-128, 0, 128]) { const d = Math.hypot((x - p[0] - o) * .85, y - p[1] - e); if (d < a) { b = a; a = d; q = p[2]; } else if (d < b) b = d; } const g = b - a < 2 ? -52 : 0, v = (rnd() - .5) * 22 + q * 44 - 22 + g, m = f1(x, y) > .5 ? 12 : 0; return [120 + v - m, 122 + v, 112 + v - m]; }); })();
  T.conc = makeTex((x, y) => { const v = f1(x * 1.5, y * .5) * 12 + (rnd() - .5) * 12; return [170 + v, 170 + v, 160 + v]; });
  T.deck = makeTex((x, y) => { const v = (rnd() - .5) * 14 + f1(x, y) * 8, j = x % 8 < 2 ? -44 : 0, e = y % 64 < 3 ? -40 : 0; return [204 + v + j + e, 200 + v + j + e, 180 + v + j + e]; });
  T.gravel = withMip(makeTex((x, y) => { const v = (rnd() - .5) * 46 + f1(x, y) * 10; return [164 + v, 156 + v, 138 + v]; }));
  T.black = withMip(F(6, 7, 9, 3));
  T.name = sign([222, 222, 212], [['二 月', 64, 40, 50, '#1c2a38', 112, .62], ['にがつ', 64, 72, 15, '#1c2a38', 110, .7], ['η', 18, 24, 26, '#7a2230', 30, .6], ['←', 15, 98, 20, '#eee', 20, .7], ['→', 113, 98, 20, '#eee', 20, .7], ['（まだ、わからない）', 64, 120, 11, '#555', 120, .7]]);
  { const o = l53Draw(T.name, c => { c.fillStyle = '#2e5a86'; c.fillRect(0, 86, 128, 24); l20Text(c, [['←', 15, 98, 22, '#fff', 20, .7], ['→', 113, 98, 22, '#fff', 20, .7], ['20 η', 64, 98, 20, '#fff', 60, .7]]); }); T.name = o; }
  T.no = ['1', '2'].map((n, k) => sign([24, 44, 74], [[n, 30, 66, 110, '#f4d24a', 60, .5], [k ? '西 行' : '東 行', 88, 44, 44, '#f2f2ea', 70, .6], [k ? '普通・循環' : '優等・普通', 88, 94, 28, '#cfd6e2', 72, .6]], (x, y, r) => r > 150 ? 210 : 40));
  T.exp = sign([92, 26, 30], [['優等列車', 54, 46, 54, '#fff2cf', 96, .46], ['専用ホーム', 54, 98, 34, '#f4d9b0', 92, .5], ['↑', 112, 64, 74, '#ffe07a', 26, .5]], (x, y, r) => r > 170 ? 230 : 60);
  T.under = sign([22, 66, 62], [['地下ホーム', 64, 44, 50, '#f0f6ee', 116, .5], ['↓', 64, 98, 56, '#ffe07a', 40, .6]], (x, y, r) => r > 150 ? 220 : 50);
  T.wc = sign([234, 236, 230], [['WC', 64, 48, 58, '#24507c', 110, .8], ['お手洗い', 64, 100, 26, '#24507c', 110, .8]]);
  T.wait = sign([234, 236, 230], [['待合室', 64, 66, 60, '#3b3b3b', 116, .6]]);
  T.out = sign([246, 214, 60], [['出 口', 64, 44, 54, '#222', 110, .7], ['※外へ出ないでください', 64, 100, 24, '#8c1d1d', 120, .6]], () => 130);
  T.wifi = sign([28, 70, 120], [['Wi-Fi', 64, 88, 50, '#fff', 116, .8], ['無 料', 64, 116, 18, '#cfe0f0', 110, .8]]);
  { const o = l53Draw(T.wifi, c => { c.strokeStyle = '#fff'; c.lineWidth = 6; for (const r of [10, 21, 32]) { c.beginPath(); c.arc(64, 54, r, -2.35, -.79); c.stroke(); } }); T.wifi = o; }
  T.house = sign([64, 44, 32], [['二 月 駅', 64, 66, 86, '#f0e8d2', 120, .3]], (x, y, r) => r > 160 ? 170 : 0);
  T.vend = l53Draw(F(196, 40, 36, 8), c => {                      // 架空の自販機。3 段の見本と、光るボタン
    l20Text(c, [['のみもの', 64, 10, 18, '#fff', 116, 1]]); c.fillStyle = '#f4f6ee'; c.fillRect(8, 20, 112, 66);
    const cs = ['#2f7fbf', '#d8902c', '#3f8f4f', '#7a3b8e', '#c23b3b', '#e8d35a', '#4a4a50'];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { c.fillStyle = cs[(k * 3 + r * 2) % 7]; c.fillRect(13 + k * 15, 24 + r * 21, 9, 13); c.fillStyle = '#5fd07a'; c.fillRect(14 + k * 15, 39 + r * 21, 7, 2); }
    c.fillStyle = '#26262a'; c.fillRect(14, 102, 70, 16); c.fillRect(96, 90, 16, 20); c.fillStyle = '#ff6a4a'; c.fillRect(99, 93, 10, 4);
  }, (x, y, r, g, b) => y > 18 && y < 87 && x > 7 && x < 121 ? 230 : r > 220 ? 180 : 0);
  T.sheet = l53Draw(F(238, 236, 226, 6), c => {
    c.fillStyle = '#24446c'; c.fillRect(0, 0, 128, 16); l20Text(c, [['列車時刻表', 64, 9, 13, '#fff', 110, 1]]);
    for (let k = 0; k < 18; k++) { c.fillStyle = k % 6 === 2 ? '#a03030' : '#555'; c.fillRect(6, 22 + k * 5.6, 34, 2); for (let j = 0; j < 6; j++) c.fillRect(48 + j * 13, 22 + k * 5.6, 3 + (k * j) % 5, 2); }
  });
  T.map = l53Draw(F(232, 234, 226, 6), c => { const cs = ['#a03030', '#2e63a8', '#2f8a62', '#c07a2a']; c.lineWidth = 4; cs.forEach((s, k) => { c.strokeStyle = s; c.beginPath(); c.moveTo(6, 20 + k * 26); c.lineTo(40, 20 + k * 26); c.lineTo(64, 58 + k * 4); c.lineTo(92, 24 + k * 24); c.lineTo(122, 24 + k * 24); c.stroke(); }); c.fillStyle = '#fff'; c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.arc(64, 64, 9, 0, 7); c.fill(); c.stroke(); });
  T.mirror = l53Draw(F(70, 80, 84, 4), c => { const g = c.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, '#93a4a8'); g.addColorStop(.5, '#58686c'); g.addColorStop(1, '#8a9a9e'); c.fillStyle = g; c.fillRect(5, 5, 118, 118); });
  T.night = l53Draw(F(8, 10, 14, 3), c => { c.fillStyle = '#6a5a42'; for (const r of [[0, 0, 128, 7], [0, 121, 128, 7], [0, 0, 5, 128], [123, 0, 5, 128], [61, 0, 6, 128], [0, 60, 128, 6]]) c.fillRect(...r); });
  T.door = l53Draw(F(118, 86, 58, 14), c => { c.strokeStyle = '#4a3424'; c.lineWidth = 5; c.strokeRect(4, 4, 120, 120); c.fillStyle = '#c8c0a4'; c.fillRect(24, 18, 80, 40); c.fillStyle = '#c9c4b0'; c.fillRect(104, 66, 8, 14); });
  T.dark = sign([8, 9, 10], [['', 0, 0, 1, '#000']]);
  T.xing = l53Draw(F(28, 28, 26, 4), c => { c.fillStyle = '#e6c22e'; for (let k = -2; k < 8; k++) { c.beginPath(); c.moveTo(k * 32, 128); c.lineTo(k * 32 + 16, 128); c.lineTo(k * 32 + 80, 0); c.lineTo(k * 32 + 64, 0); c.fill(); } });
  T.cab = l53Draw(F(170, 164, 146, 8), c => { c.fillStyle = '#6b665a'; c.fillRect(38, 12, 52, 116); c.fillStyle = '#b4ad98'; c.fillRect(41, 15, 46, 113); c.fillStyle = '#0c0e12'; c.fillRect(46, 22, 36, 38); l20Text(c, [['乗務員室', 64, 72, 12, '#555', 40, .9]]); });
  return T;
})();
// 発車標（光る文字）。rows：[時刻, 種別, 行き先, のりば]
function l20BoardTex(rows, note) {
  return l53Draw(l53Flat(12, 13, 14, 3), c => {
    c.fillStyle = '#2a2d30'; c.fillRect(0, 0, 128, 18);
    l20Text(c, [['時刻', 14, 9, 13, '#e6e6dc', 26, .6], ['種別', 46, 9, 13, '#e6e6dc', 40, .6], ['行き先', 88, 9, 13, '#e6e6dc', 40, .6], ['番線', 119, 9, 13, '#e6e6dc', 18, .6]]);
    rows.forEach((r, k) => l20Text(c, [[r[0], 14, 38 + k * 31, 28, '#ffb040', 26, .42, 'monospace'], [r[1], 47, 38 + k * 31, 25, '#6fe08a', 40, .42], [r[2], 90, 38 + k * 31, 25, '#ffb040', 42, .42], [r[3], 119, 38 + k * 31, 28, '#ffb040', 16, .42]]));
    if (note) l20Text(c, [[note, 64, 113, 18, '#ff7a5a', 122, .5]]);
  }, (x, y, r, g, b) => Math.max(r, g, b) > 100 ? 235 : 45);
}
const l20ClockTex = min => l53Draw(l53Flat(236, 236, 226, 4), c => {
  c.strokeStyle = '#222'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.stroke();
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.lineWidth = 4; c.beginPath(); c.moveTo(64 + Math.cos(a) * 45, 64 + Math.sin(a) * 45); c.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); c.stroke(); }
  for (const [a, l, w] of [[min / 720 * Math.PI * 2, 28, 8], [min / 60 * Math.PI * 2, 44, 5]]) { c.lineWidth = w; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(a) * l, 64 - Math.cos(a) * l); c.stroke(); }
}, () => 150);

// ================= 車両 =================
// 種別の絵（側面・前面）は一度だけ作る。行き先の札は列車ごとに作る
const l20Kind = k => L20N_KINDS[k] || L21_KINDS[k];   // L21_KINDS：地下ホーム（Level 20.1η）の列車
const l20Skin = {};
function l20GetSkin(kind) {
  if (l20Skin[kind]) return l20Skin[kind];
  const K = l20Kind(kind), glass = K.dim ? '#8f98a4' : K.old ? '#d9b274' : '#efe6c4', zy = z => (1.3 - z) / 1.2 * 128, ux = u => u / 6 * 128;
  const side = l53Draw(l53Flat(...K.body, 8), c => {
    c.fillStyle = l20Rgb(K.low); c.fillRect(0, zy(.64), 128, 90); c.fillStyle = l20Rgb(K.band); c.fillRect(0, zy(.62), 128, 7);
    for (const u of [1, 4.2]) { c.fillStyle = l20Rgb(K.body, .82); c.fillRect(ux(u), zy(1), ux(.8), zy(.32) - zy(1)); c.fillStyle = '#222'; c.fillRect(ux(u + .4) - .5, zy(1), 1, zy(.32) - zy(1)); }
    c.fillStyle = glass; for (const [a, b] of [[.25, .85], [2, 2.95], [3.05, 4], [5.15, 5.75]]) c.fillRect(ux(a), zy(1), ux(b - a), zy(.64) - zy(1)); for (const u of [1.08, 1.46, 4.28, 4.66]) c.fillRect(ux(u), zy(.92), ux(.26), zy(.68) - zy(.92));
  });
  const gc = K.dim ? [143, 152, 164] : K.old ? [217, 178, 116] : [239, 230, 196];
  side.emit = new Uint8Array(TS * TS); for (let i = 0; i < TS * TS; i++) { const x = i % TS / TS * 6, z = 1.3 - ((i / TS) | 0) / TS * 1.2; const win = z < 1 && z > .64 && ((x > .25 && x < .85) || (x > 2 && x < 2.95) || (x > 3.05 && x < 4) || (x > 5.15 && x < 5.75)); if (win && Math.abs(side.r[i] - gc[0]) < 6) side.emit[i] = K.dim ? 90 : 190; }
  return l20Skin[kind] = { side };
}
function l20Front(kind, dest) {
  const K = l20Kind(kind);
  return l53Draw(l53Flat(...K.body, 8), c => {
    c.fillStyle = l20Rgb(K.low); c.fillRect(0, 74, 128, 54); c.fillStyle = l20Rgb(K.band); c.fillRect(0, 70, 128, 7);
    c.fillStyle = '#0d1013'; if (K.old) for (const x of [10, 49, 88]) c.fillRect(x, 26, 30, 36); else c.fillRect(10, 24, 108, 40);
    c.fillStyle = '#15171a'; c.fillRect(24, 5, 80, 15); l20Text(c, [[dest, 64, 13, 13, '#ffb850', 74, .7]]);
    c.fillStyle = '#fffbe6'; for (const x of K.old ? [64] : [20, 108]) { c.beginPath(); c.arc(x, K.old ? 92 : 94, 8, 0, 7); c.fill(); }
  }, (x, y, r, g, b) => (r > 240 && g > 235 && y > 80) ? 255 : y < 20 && r > 140 && x > 24 && x < 104 ? 220 : 0);
}
const l20Plate = (kind, dest) => l53Draw(l53Flat(14, 16, 18, 3), c => l20Text(c, [[l20Kind(kind).name, 64, 38, 52, '#8fe6a4', 122, .2], [dest, 64, 94, 56, '#ffb850', 122, .2]]), (x, y, r, g) => Math.max(r, g) > 100 ? 230 : 40);
const l20Logo = (s, serif) => l53Draw(l53Flat(...(serif ? [150, 22, 24] : [60, 72, 90]), 5), c => l20Text(c, [[s, 64, 66, 96, '#f4ead8', 122, .22, serif ? 'Times New Roman, serif' : 'Georgia, serif']]), (x, y, r, g) => g > 120 ? 110 : 0);

// 1 編成を組み立てる。side：扉の開く側（-1：y の小さい方 / 1：大きい方）
// 戻り値 { kind, cars:[{ det:[箱], far:[箱] }], boxes, leaves }。箱は dx・y を持ち、l20Place で動かす
function l20Build(kind, side, dest, at) {
  const K = l20Kind(kind), S = L20N, C = S.CAR, n = K.cars, ty = at === undefined ? S.TY[K.track] : at, skin = l20GetSkin(kind), front = l20Front(kind, dest), plate = l20Plate(kind, dest), logo = K.logo && l20Logo(K.logo, kind === 'inter');
  const tr = { kind, K, n, side, ty, len: n * C, cars: [], boxes: [], leaves: [], open: 0, x: 0 }, il = K.dim ? .34 : K.old ? .62 : .72, inn = K.inn, dk = c => c.map(v => v * .72);
  const segs = [[.02, 1], [1.8, 4.2], [5, C - .02]], pil = [[.02, .25], [.85, 1], [1.8, 2], [2.95, 3.05], [4, 4.2], [5, 5.15], [5.75, C - .02]], doors = [1, 4.2];
  for (let k = 0; k < n; k++) {
    const u0 = (k - n / 2) * C, car = { mid: u0 + C / 2, det: [], far: [] }, first = !k, last = k === n - 1;
    const add = (list, a, va, b, vb, z0, z1, o) => { const q = { far: list === car.far ? 110 : 0, dx0: u0 + a, dx1: u0 + b, x0: 0, x1: 0, y0: ty + Math.min(va, vb), y1: ty + Math.max(va, vb), z0, z1, hidden: true, L: .5, ...o }; list.push(q); tr.boxes.push(q); return q; };
    const D = (...a) => add(car.det, ...a), out = c => ({ col: c, out: 1 }), ins = (c, l = 1) => ({ col: c, L: il * l });
    // ---- 遠くから見た姿 ----
    add(car.far, .02, -S.HW, C - .02, S.HW, .1, 1.3, { tex: skin.side, fit: true, out: 1 });
    // ---- どちらにも使う：屋根・台車・前面 ----
    const both = o => { car.det.push(o); };
    both(add(car.far, .02, -.64, C - .02, .64, 1.3, 1.35, out(K.old ? [58, 52, 46] : [118, 120, 120]))); both(add(car.far, .8, -.3, C - .8, .3, 1.35, 1.42, out([92, 94, 94])));
    for (const u of [.7, 4.3]) { both(add(car.far, u, -.44, u + 1, .44, .02, .1, out([26, 26, 28]))); }
    if (first || last) for (const e of [first ? -.03 : null, last ? C : null]) if (e !== null) both(add(car.far, e, -S.HW, e + .03, S.HW, .1, 1.33, { tex: front, fit: true, out: 1 }));
    // ---- 近くで見た姿：外板・内張り・窓の柱 ----
    for (const s of [-1, 1]) {
      for (const [a, b] of segs) { D(a, s * .61, b, s * .65, .1, .64, out(K.low)); D(a, s * .59, b, s * .61, .32, .64, ins(inn, .9)); D(a, s * .65, b, s * .654, .56, .62, out(K.band)); }
      for (const [a, b] of pil) { D(a, s * .61, b, s * .65, .64, 1, out(K.body)); D(a, s * .59, b, s * .61, .64, 1, ins(inn)); }
      D(.02, s * .61, C - .02, s * .65, 1, 1.3, out(K.body)); D(.02, s * .59, C - .02, s * .61, 1, 1.2, ins(inn));
      for (const u of doors) {
        D(u, s * .59, u + .8, s * .65, .1, S.FL, out(dk(K.low))); D(u, s * .56, u + .8, s * .6, S.FL, S.FL + .004, ins([206, 176, 60]));
        for (const h of [0, 1]) {                      // 引き戸（左右 2 枚）。車体の外側へ滑る
          const a = u + h * .4, col = K.body.map(v => v * .86), w = [[a, a + .4, S.FL, .68], [a, a + .4, .93, 1], [a, a + .07, .68, .93], [a + .33, a + .4, .68, .93]];
          for (const [p, q, z0, z1] of w) { const b = D(p, s * .655, q, s * .668, z0, z1, { col, out: 1, soft: 1 }); if (s === side) { b.leaf = h ? .37 : -.37; b.d0 = b.dx0; b.d1 = b.dx1; tr.leaves.push(b); } }
        }
      }
      D(2.5, s * .65, 3.5, s * .656, 1.06, 1.2, { tex: plate, fit: true, out: 1 });
      if (logo) D(2.1, s * .65, 3.9, s * .656, .36, .54, { tex: logo, fit: true, out: 1 });
      // ---- 座席 ----
      const cu = ins(K.sc, .95), bk = ins(K.sc, .8), bd = ins(dk(inn), .8);
      const long = K.seat === 'long' ? segs : [segs[0], segs[2]];
      for (const [a0, b0] of long) {
        const a = a0 === .02 ? (first ? .3 : .12) : a0 + .06, b = b0 > 5.5 ? (last ? C - .3 : C - .12) : b0 - .06;
        D(a, s * .4, b, s * .585, .42, .5, cu); D(a, s * .53, b, s * .588, .5, .68, bk); D(a, s * .44, b, s * .585, .32, .42, bd);
        for (const e of [a, b]) D(e - .015, s * .39, e + .015, s * .588, .32, .74, bd);
      }
      if (K.seat === 'cross') for (const [a, dir] of [[1.86, 1], [2.97, -1], [3.03, 1], [4.14, -1]]) {
        D(a - .03, s * .24, a + .03, s * .588, .4, .86, bk); D(Math.min(a, a + dir * .28), s * .25, Math.max(a, a + dir * .28), s * .588, .42, .5, cu); D(Math.min(a, a + dir * .24), s * .27, Math.max(a, a + dir * .24), s * .588, .32, .42, bd);
      }
      if (K.seat === 'long') { D(.3, s * .33 - .006, C - .3, s * .33 + .006, 1.09, 1.102, ins([190, 190, 184])); for (let u = .5; u < C - .3; u += .5) { D(u - .005, s * .33 - .005, u + .005, s * .33 + .005, 1.01, 1.09, ins([150, 140, 120])); D(u - .03, s * .33 - .01, u + .03, s * .33 + .01, .97, 1.01, ins([214, 208, 190])); } }
      for (const u of doors) for (const e of [u - .03, u + .83]) D(e - .01, s * .42 - .01, e + .01, s * .42 + .01, .32, 1.2, ins([190, 192, 190]));
    }
    // ---- 床・天井・灯り ----
    D(.02, -.61, C - .02, .61, .1, S.FL, ins(K.old ? [104, 76, 52] : [112, 108, 102], .9));
    D(.02, -.12, C - .02, .12, S.FL, S.FL + .003, ins(K.old ? [84, 58, 40] : [90, 92, 98], .9));
    D(.02, -.6, C - .02, .6, 1.2, 1.3, ins(inn.map(v => v * 1.06), 1.7));
    if (K.old) for (const u of [1.4, 3, 4.6]) { D(u - .06, -.06, u + .06, .06, 1.15, 1.2, { col: [150, 116, 70], L: .4 }); D(u - .035, -.035, u + .035, .035, 1.1, 1.15, { col: [255, 214, 140], emit: 1.3 }); }
    else for (const v of [-.24, .24]) D(.4, v - .03, C - .4, v + .03, 1.18, 1.2, { col: K.dim ? [150, 166, 190] : [250, 250, 238], emit: K.dim ? .7 : 1.3 });
    // ---- 妻：となりの車両への通り道か、乗務員室の仕切り ----
    for (const [e, cab, dir] of [[0, first, 1], [C, last, -1]]) {
      if (cab) { D(Math.min(e, e + dir * .2), -.6, Math.max(e, e + dir * .2), .6, .32, 1.2, { tex: L20T.cab, fit: true, L: il }); continue; }
      const a = Math.min(e, e + dir * .05), b = a + .05;
      for (const s of [-1, 1]) D(a, s * .24, b, s * .6, .32, 1.2, ins(inn, .85)); D(a, -.24, b, .24, 1.02, 1.2, ins(inn, .85));
      if (dir === -1) { for (const s of [-1, 1]) D(C - .04, s * .24, C + .04, s * .28, .2, 1.08, { col: [44, 44, 46], L: .5 }); D(C - .04, -.28, C + .04, .28, 1.04, 1.1, { col: [44, 44, 46], L: .5 }); D(C - .04, -.24, C + .04, .24, .22, S.FL, { col: [96, 96, 94], L: .5 }); }
    }
    tr.cars.push(car);
  }
  return tr;
}
// 今の位置に置く。Lout：外側の明るさ、near：細かく描く距離
function l20Place(tr, w, near = 9, nearY = 11) {
  const o = tr.open, sl = o * o * (3 - 2 * o);
  for (const b of tr.leaves) { b.dx0 = b.d0 + b.leaf * sl; b.dx1 = b.d1 + b.leaf * sl; }
  for (const c of tr.cars) {
    const mx = tr.x + c.mid, d = Math.abs(cam.x - mx) - 3, det = d < near && Math.abs(cam.y - tr.ty) < nearY, vis = d < 104;
    const L = Math.max(.05, sampleL(w, w.lmap, Math.max(1, Math.min(w.MW - 1, mx)), tr.ty + tr.side * 1.1)) * 1.06;
    for (const b of c.far) b.hidden = !vis || det;
    for (const b of c.det) b.hidden = !vis || !det;
    for (const l of [c.far, c.det]) for (const b of l) { if (b.hidden) continue; b.x0 = tr.x + b.dx0; b.x1 = tr.x + b.dx1; if (b.out) b.L = b.soft && tr.inside ? Math.min(.6, L) : L; }
  }
}
// 車内のその点に立てるか（床の高さか null）
function l20TrainH(tr, x, y) {
  const u = x - tr.x + tr.len / 2, v = Math.abs(y - tr.ty), C = L20N.CAR; if (u < .22 || u > tr.len - .22 || v > .71) return null;
  const k = Math.floor(u / C), a = u - k * C, FL = L20N.FL, door = (a > 1.01 && a < 1.79) || (a > 4.21 && a < 4.99);
  if (v > .57) return door && tr.open > .7 && Math.sign(y - tr.ty) === tr.side ? FL : null;
  if (door) return FL;
  if (a < .06 || a > C - .06) return v < .23 ? FL : null;
  if (tr.K.seat === 'cross' && a > 1.8 && a < 4.2) return v < .25 ? FL : null;
  return v < .4 ? FL : null;
}

// ================= 地形の道具 =================
function l20Kit() {
  const boxes = [], sprites = [], BOX = (x0, y0, x1, y1, z0, z1, o) => { const b = Object.assign({ x0, y0, x1, y1, z0, z1 }, o); boxes.push(b); return b; };
  const use = (x, y, id, o) => { const s = { x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, ...o }; sprites.push(s); return s; };
  // 壁：1 マスずつに分けて明るさを付ける。holes：[a, b, z0, z1]（壁に沿った位置）
  const wall = (v, at, a0, a1, z0, z1, tex, holes = [], th = .05) => {
    const cut = [...new Set([a0, a1, ...holes.flatMap(h => [h[0], h[1]])])].sort((p, q) => p - q);
    for (let i = 0; i + 1 < cut.length; i++) for (let p = cut[i], n = Math.ceil((cut[i + 1] - p) / 1.01), st = (cut[i + 1] - p) / n, j = 0; j < n; j++) {
      const a = p + j * st, b = a + st, h = holes.find(o => (a + b) / 2 > o[0] && (a + b) / 2 < o[1]), put = (za, zb, solid) => zb - za > .01 && (v ? BOX(at - th, a, at + th, b, za, zb, { ...tex, solid }) : BOX(a, at - th, b, at + th, za, zb, { ...tex, solid }));
      if (h) { put(z0, h[2], h[2] > z0 + .05); put(h[3], z1, false); } else put(z0, z1, true);
    }
  };
  return { boxes, sprites, BOX, use, wall };
}
// ホーム 1 本（駅と、行き先の駅で使う）。y0〜y1、縁は edge
// roof：[x0, x1] の間だけ屋根がある。ほかは、線路の側へ腕を伸ばした街灯が並ぶ
function l20PlatBoxes(K, x0, x1, y0, y1, edge, lamps, MW, roof) {
  const { BOX } = K, o = edge === y1 ? -1 : 1, H = L20N.H;
  BOX(x0, Math.min(edge + o * .4, edge + o * .5), x1, Math.max(edge + o * .4, edge + o * .5), H, H + .004, { tex: l53Yellow, map: true });
  const ly = edge + o * 2;
  const back = edge === y1 ? y0 : y1, pipe = { col: [168, 176, 178], far: 70 };
  for (let x = x0 + 3; x < x1 - 1; x += 7) {
    if (x > roof[0] - 1 && x < roof[1] + 1) continue; const p = back - o * .16;
    BOX(x - .022, p - .022, x + .022, p + .022, H, 1.5, pipe); BOX(x - .018, Math.min(p, p - o * .8), x + .018, Math.max(p, p - o * .8), 1.48, 1.515, pipe); BOX(x - .05, Math.min(p - o * .6, p - o * .95), x + .05, Math.max(p - o * .6, p - o * .95), 1.44, 1.48, { col: [232, 234, 228] });
  }
  for (let x = roof[0] + 1; x < roof[1]; x += 4) {
    BOX(x - .05, ly - .05, x + .05, ly + .05, H, 1.56, { tex: l53Steel, solid: true }); BOX(x - .035, y0 + .15, x + .035, y1 - .1, 1.5, 1.58, { tex: l53Steel });
    const on = lamps && x % 12 !== 4 || !lamps, cy = ly + o * -.9;
    BOX(x + 1.2, cy - .05, x + 2.8, cy + .05, 1.46, 1.5, { col: [130, 132, 126] }); BOX(x + 1.25, cy - .022, x + 2.75, cy + .022, 1.435, 1.46, on ? { col: [250, 246, 226], emit: 1.4 } : { col: [80, 82, 80] });
    if (on && lamps) lamps[Math.floor(cy) * MW + Math.floor(x + 2)] = 1;
  }
}

// ================= 昼の山あい =================
const l20Sm = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
// 駅のまわりの地面の高さ。負：平ら。南は切り立った斜面、北は駅前の広場を囲む山
function l20Hill(seed) {
  const n = vlNoise(seed + 31), S = L20N;
  return (x, y) => {
    const m = n(x * .16, y * .16), m2 = n(x * .4 + 40, y * .4), st = l20Sm(56, 61, x) * (1 - l20Sm(114, 118, x));   // st：駅のある範囲
    let h = -1; const s0 = 38.9 + 2.2 * st, s = y - s0; if (s > 0) h = Math.max(h, .02 + .46 * l20Sm(61, 66, x) * (1 - l20Sm(108, 114, x)) + s * (.75 + m * .75) + Math.max(0, s - 3) * .25 + (m2 - .5) * Math.min(1, s) * .7);
    const n0 = 33.1 - 3.3 * st, nn = n0 - y, q = Math.hypot(x - 83, Math.min(0, y - 24)) - 15.2;
    if (nn > 0 && q > 0) h = Math.max(h, Math.min(q * .55, nn * .8) * (.6 + m * .8) + (m2 - .5) * Math.min(1, q, nn) * .6);
    const t = Math.max(S.WX - x, x - S.EX); if (t > 0) h = Math.max(h, 1.95 + t * (.75 + m * .6) + Math.abs(y - 36) * .12, 0); else if (t > -9 && Math.abs(y - 36) > 2.9) h = Math.max(h, (Math.abs(y - 36) - 2.9) * .9 + (t + 9) * .16 - .6);
    return h > 0 ? h : -1;
  };
}
// 木・藪・草を立てる。ok(x, y)：置いてよい所か
function l20Woods(v, R, n, x0, x1, y0, y1, ok, dens = 1) {
  const L = VL_CARD, put = []; for (let k = 0; k < n * 5 && put.length < n; k++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), z = vlH(v, x, y); if (!ok(x, y, z) || put.some(p => Math.hypot(p[0] - x, p[1] - y) < 1.3 / dens)) continue; put.push([x, y]);
    const ce = R() < .5, h = ce ? 2.8 + R() * 2.4 : 1.5 + R() * 1.5; v.cards.push({ x, y, z: Math.max(0, z) - .06, h, w: h * (ce ? .36 : .95), t: ce ? L.cedar[(R() * 2) | 0] : L.broad[(R() * 3) | 0], k: .82 + R() * .34, f: R() < .5, far: 62 });
  }
  return put;
}
function l20Bushes(v, R, n, x0, x1, y0, y1, ok) {
  const L = VL_CARD; for (let k = 0, c = 0; k < n * 5 && c < n; k++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), z = vlH(v, x, y); if (!ok(x, y, z)) continue; c++; const g = R() < .45, h = g ? .14 + R() * .16 : .3 + R() * .45; v.cards.push({ x, y, z: Math.max(0, z) - .03, h, w: h * (g ? 2 : 1.75), t: g ? L.grass[(R() * 2) | 0] : L.bush[(R() * 2) | 0], k: .85 + R() * .35, f: R() < .5, far: g ? 14 : 30 }); }
}
const L20_DAY = { fog: [186, 202, 196], sky: [196, 216, 230], skyLow: [228, 236, 236] };
// 明るさの地図を、範囲ごとに k 倍する（建物の中・屋根の下・トンネルの中）
function l20Dim(w, x0, y0, x1, y1, k) { const N = w.LR; for (const m of [w.lmap, w.fmap]) for (let j = Math.max(0, y0 * N | 0); j < Math.min(w.LH, y1 * N); j++) for (let i = Math.max(0, x0 * N | 0); i < Math.min(w.LW, x1 * N); i++) m[j * w.LW + i] *= k; }

// ================= 駅 =================
function buildLevel20n(seed) {
  const R = mulberry32(seed), { MW, MH, X0, X1, AY0, AY1, BY0, BY1, H, BX0, BX1, BY } = L20N;
  const map = new Uint8Array(MW * MH), lamps = new Uint8Array(MW * MH), K = l20Kit(), { BOX, use, wall, boxes, sprites } = K, T = L20T;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!x || !y || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
  const lamp = (x, y) => { lamps[Math.floor(y) * MW + Math.floor(x)] = 1; }, dark = { col: [48, 46, 44] }, st = { tex: l53Steel }, pl = { tex: T.asph, map: true, far: 80 }, pipe = { col: [164, 172, 176] };
  const boards = [], clocks = [], w20Mouth = [];

  // ---- ホーム。A は地下ホームへの階段の所だけ床を抜く ----
  const kx0 = 70, kx1 = 73, ky0 = 30.6, ky1 = 31.8;
  BOX(X0, AY0, kx0, AY1, 0, H, pl); BOX(kx1, AY0, X1, AY1, 0, H, pl); BOX(kx0, AY0, kx1, ky0, 0, H, pl); BOX(kx0, ky1, kx1, AY1, 0, H, pl);
  BOX(X0, BY0, X1, BY1, 0, H, pl);
  const RA = [77, 93], RB = [80, 92];                     // 屋根のある範囲
  l20PlatBoxes(K, X0, X1, AY0, AY1, AY1, lamps, MW, RA); l20PlatBoxes(K, X0, X1, BY0, BY1, BY0, lamps, MW, RB);
  BOX(RA[0], AY0 + .1, RA[1], AY1 - .2, 1.58, 1.64, { tex: l53Roof, map: true }); BOX(RB[0], BY0 + .2, RB[1], BY1 - .1, 1.58, 1.64, { tex: l53Roof, map: true });
  // ホームの側面：B は古い石積み、A は緑の鉄骨と影。上の縁はコンクリート
  BOX(X0, BY0 - .03, X1, BY0, 0, H - .05, { tex: T.stone, far: 80 }); BOX(X0, BY0 - .05, X1, BY0 + .06, H - .05, H + .002, { tex: T.conc, far: 80 });
  BOX(X0, AY1, X1, AY1 + .02, 0, .16, { col: [58, 60, 54], far: 80 }); BOX(X0, AY1, X1, AY1 + .04, .16, H - .04, { col: [92, 124, 100], far: 80 }); BOX(X0, AY1 - .06, X1, AY1 + .05, H - .04, H + .002, { tex: T.conc, far: 80 });
  // 点字ブロックの列（黄色い線とは別に、乗車位置の印）
  for (const [y, e] of [[AY1 - .28, 0], [BY0 + .28, 1]]) for (let x = X0 + 3; x < X1; x += 3.2) BOX(x - .25, y - .06, x + .25, y + .06, H, H + .004, { col: e ? [96, 150, 190] : [200, 200, 190], map: true });
  // 奥の柵（駅舎と通路の所は空ける）
  const fence = (x0, x1, y) => { for (const z of [.5, .66, .82]) BOX(x0, y - .012, x1, y + .012, z, z + .025, pipe); for (let x = x0; x <= x1 + .01; x += 2) BOX(x - .02, y - .02, x + .02, y + .02, H, .86, pipe); BOX(x0, y - .03, x1, y + .03, H, H + .001, { ...dark, solid: true, hidden: true }); };
  fence(X0, BX0, AY0 + .06); fence(BX1, X1, AY0 + .06); fence(X0, X1, BY1 - .06);
  BOX(X1 - .06, AY0, X1, AY1, H, .8, { ...dark, solid: true, col: [120, 124, 118] });

  // ---- 線路・枕木の間の渡り板（構内踏切） ----
  for (const cy of L20N.TY) for (const d of [-.3, .3]) for (let x = 0; x < MW; x += 8) BOX(x, cy + d - .025, x + 8, cy + d + .025, 0, .055, { col: [150, 124, 104], far: 120 });
  for (let y = 34.25; y < 37.7; y += .22) if (![34.7, 35.3, 36.7, 37.3].some(r => Math.abs(y + .1 - r) < .08)) BOX(62.1, y, 63.7, y + .19, 0, .045, { tex: T.deck });
  BOX(62, 31.5, 63.8, 34.22, 0, .02, pl); BOX(62, 37.72, 63.8, 40.4, 0, .02, pl);
  for (const [y0, y1] of [[31.6, 34.2], [37.8, 40.4]]) for (let k = 0; k < 11; k++) BOX(63.8 + k * .2, y0, 64 + k * .2, y1, 0, (k + 1) * H / 11, { tex: T.plat });
  for (const [x0, y0, x1, y1] of [[61.95, 31.5, 62, 34.2], [61.95, 37.75, 62, 40.45], [62, 31.45, X0, 31.5], [62, 40.45, X0, 40.5]]) { for (const z of [.3, .5, .7]) BOX(x0, y0, x1, y1, z, z + .025, pipe); BOX(x0, y0, x1, y1, 0, .72, { ...dark, solid: true, hidden: true }); }
  const xLamps = [], xBars = [];
  for (const [x, y] of [[61.8, 34.05], [63.95, 37.95]]) {
    BOX(x - .03, y - .03, x + .03, y + .03, 0, 1, dark); BOX(x - .13, y - .04, x + .13, y + .04, .84, 1, { tex: T.xing, fit: true });
    for (const s of [-1, 1]) xLamps.push(BOX(x + s * .09 - .04, y - .06, x + s * .09 + .04, y + .06, .7, .78, { col: [70, 14, 14], ph: s }));
  }
  for (const y of [34.1, 37.86]) xBars.push(BOX(62, y - .015, 63.8, y + .015, .38, .42, { tex: T.xing, fit: true, rep: 8, hidden: true }));
  lamp(62.5, 33.5); lamp(62.5, 39); for (const y of [33.2, 39.3]) { BOX(61.7, y - .03, 61.76, y + .03, 0, 1.6, dark); BOX(61.7, y - .06, 62.2, y + .06, 1.56, 1.6, dark); BOX(61.95, y - .05, 62.18, y + .05, 1.53, 1.56, { col: [232, 234, 228] }); }

  // ---- 地下ホームへの階段（床が抜けて、本当に下りていく） ----
  for (let k = 0; k < 3; k++) BOX(kx1 - .5 - k * .5, ky0, kx1 - k * .5, ky1, 0, H - (k + 1) * .1 + .001, { tex: T.plat });
  wall(false, ky0, kx0, kx1, 0, 1.3, { tex: T.tile }); wall(false, ky1, kx0, kx1, 0, 1.3, { tex: T.tile });
  BOX(kx0 - .05, ky0, kx0, ky1, 0, 1.3, { tex: T.tile, solid: true }); BOX(kx0 - .08, ky0 - .08, kx1 + .05, ky1 + .08, 1.3, 1.36, { tex: l53Roof });
  BOX(kx0, ky0 + .1, kx0 + .03, ky1 - .1, 0, .98, { tex: T.dark, fit: true }); BOX(kx0 + .4, ky0 + .05, kx1, ky1 - .05, 0, .001, { ...dark, hidden: true });
  BOX(kx1 - .02, ky0, kx1 + .03, ky1, 1.02, 1.3, { tex: T.under, fit: true }); use(kx0 + .35, 31.2, 'u20under'); lamp(71.5, 31.2);

  // ---- 駅舎 ----
  const W = { tex: T.wall }, zc = 1.3;
  BOX(BX0, BY, BX1, AY0, 0, H, { tex: T.floor, map: true }); BOX(BX0 + .05, BY + .05, 81, AY0 - .05, H, H + .004, { tex: T.tile, map: true });
  BOX(BX0, BY, BX1, AY0, zc, zc + .04, { tex: T.wall, map: true });
  wall(false, BY, BX0, BX1, 0, 1.36, { tex: T.wood }, [[82.2, 83.8, 0, 1.12], [86.3, 88.7, .62, 1.05]], .04); wall(false, BY + .06, BX0, BX1, H, zc, W, [[82.2, 83.8, H, 1.12], [86.3, 88.7, .62, 1.05]], .02);
  wall(false, AY0, BX0, BX1, 0, 1.36, W, [[82, 84, 0, 1.14], [86, 89, .64, 1.08]]);
  for (const x of [BX0, BX1]) wall(true, x, BY, AY0, 0, 1.36, { tex: T.wood });
  wall(true, 81, BY, AY0, H, zc, W, [[28.4, 29.4, H, 1.06]]); wall(true, 85, BY, AY0, H, zc, W, [[27.4, 28.8, H, 1.1]]);
  for (const x of [86.3, 87.5, 88.7]) BOX(x - .02, BY - .05, x + .02, BY + .09, .6, 1.07, { tex: l53Wood }); for (const x of [86, 87.5, 89]) BOX(x - .02, AY0 - .06, x + .02, AY0 + .06, .62, 1.1, { tex: l53Wood });
  for (let k = 0; k < 6; k++) BOX(BX0 - .4, BY - .55 + k * .42, BX1 + .4, AY0 + .3 - k * .32, 1.36 + k * .11, 1.36 + (k + 1) * .11, { tex: T.roof });   // 段々に重ねた瓦屋根
  BOX(81.6, BY - .75, 84.4, BY, 1.2, 1.26, { tex: T.roof }); for (const x of [81.7, 84.3]) BOX(x - .05, BY - .7, x + .05, BY - .6, 0, 1.2, { tex: l53Wood, solid: true });
  BOX(82.1, BY - .8, 83.9, BY - .77, 1.02, 1.22, { tex: T.house, fit: true });
  BOX(82, BY - .4, 84, BY, 0, .2, { tex: T.plat }); BOX(82, BY - .8, 84, BY - .4, 0, .1, { tex: T.plat });
  for (const [x, y] of [[79.5, 28], [83, 28], [87.5, 28.2]]) { lamp(x, y); BOX(x - .5, y - .06, x + .5, y + .06, 1.27, 1.3, { col: [252, 246, 224], emit: 1.4 }); }
  BOX(82.3, BY + .12, 83.7, BY + .15, 1.13, 1.28, { tex: T.out, fit: true });
  // トイレ：洗面台・鏡・個室
  BOX(78.1, 29.5, 79.7, 30.1, .62, .7, { col: [226, 228, 224], solid: true }); BOX(78.2, 29.6, 79.6, 30, .3, .62, { col: [170, 176, 174] }); for (const x of [78.55, 79.25]) { BOX(x - .14, 29.62, x + .14, 29.9, .7, .704, { col: [120, 130, 130] }); BOX(x - .015, 29.95, x + .015, 30.05, .7, .8, { col: [190, 194, 196] }); BOX(x - .015, 29.8, x + .015, 30, .79, .81, { col: [190, 194, 196] }); }
  BOX(78.2, 30.2, 79.7, 30.24, .82, 1.14, { tex: T.mirror, fit: true }); use(78.9, 29.6, 'u20sink');
  wall(true, 79.5, 26.1, 27.7, H, 1.1, { col: [150, 164, 160] }, [], .025); wall(false, 27.7, 78.1, 81, H, 1.1, { col: [150, 164, 160] }, [[78.5, 79.2, H, 1.1], [80, 80.7, H, 1.1]], .025);
  for (const x of [78.8, 80.3]) { BOX(x - .13, 26.45, x + .13, 26.85, H, .5, { col: [234, 234, 228], solid: true }); BOX(x - .1, 26.5, x + .1, 26.8, .5, .515, { col: [206, 208, 204] }); BOX(x - .16, 26.2, x + .16, 26.42, H, .72, { col: [230, 230, 224], solid: true }); use(x, 26.8, 'u20wc'); }
  BOX(81.06, 28.45, 81.09, 29.35, 1.08, 1.27, { tex: T.wc, fit: true });
  // 通路：発車標・時刻表・路線図・Wi-Fi
  boards.push(BOX(82.2, AY0 - .12, 83.8, AY0 - .08, 1.12, 1.28, { tex: T.dark, fit: true }));
  BOX(81.06, 26.5, 81.09, 27.5, .56, 1.06, { tex: T.sheet, fit: true }); use(81.2, 27, 'u20table'); BOX(81.06, 27.65, 81.09, 28.25, .6, 1.02, { tex: T.map, fit: true }); use(81.2, 27.95, 'u20map');
  BOX(84.91, 26.5, 84.94, 27, .7, 1.02, { tex: T.wifi, fit: true }); use(84.8, 26.75, 'u20wifi');
  BOX(84.91, 27.5, 84.94, 28.7, 1.12, 1.27, { tex: T.wait, fit: true });
  // 待合室：木のベンチ・自販機・石油ストーブ・机・時計
  const benches = [], bench = (x0, y0, x1, y1, z, back, id) => {
    const lx = x1 - x0 > y1 - y0; BOX(x0, y0, x1, y1, z + .16, z + .2, { tex: l53Wood });
    if (lx) { const by = back > 0 ? y1 : y0; BOX(x0, by - .02, x1, by + .02, z + .26, z + .46, { tex: l53Wood }); for (const x of [x0 + .1, x1 - .14]) BOX(x, y0 + .03, x + .04, y1 - .03, z, z + .16, dark); }
    else { const bx = back > 0 ? x1 : x0; BOX(bx - .02, y0, bx + .02, y1, z + .26, z + .46, { tex: l53Wood }); for (const y of [y0 + .1, y1 - .14]) BOX(x0 + .03, y, x1 - .03, y + .04, z, z + .16, dark); }
    BOX(x0, y0, x1, y1, z, z + .01, { ...dark, solid: true, hidden: true });
    const s = use((x0 + x1) / 2, (y0 + y1) / 2, id, { sx: lx ? (x0 + x1) / 2 : (x0 + x1) / 2 - back * .5, sy: lx ? (y0 + y1) / 2 - back * .5 : (y0 + y1) / 2, sa: lx ? -back * Math.PI / 2 : back > 0 ? Math.PI : 0 }); benches.push(s); return s;
  };
  bench(89.45, 26.6, 89.85, 28.2, H, 1, 'u20bed'); bench(89.45, 28.6, 89.85, 30.05, H, 1, 'u20bed'); bench(86, 29.75, 88.8, 30.12, H, 1, 'u20bed');
  BOX(85.2, 26.15, 86.05, 26.6, H, 1.08, { tex: T.vend, fit: true, solid: true }); use(85.6, 26.75, 'u20vend');
  BOX(87.3, 27.9, 87.7, 28.3, H, .56, { col: [66, 70, 74], solid: true }); BOX(87.34, 27.94, 87.66, 28.26, .56, .6, { col: [120, 122, 120] }); BOX(87.38, 28.3, 87.62, 28.31, .38, .5, { col: [255, 120, 40], emit: 1 }); BOX(87.47, 27.95, 87.53, 28.01, .6, 1.3, { col: [90, 92, 92] }); use(87.5, 28.1, 'u20stove');
  clocks.push(BOX(87.2, AY0 - .1, 87.6, AY0 - .07, 1.1, 1.28, { tex: T.dark, fit: true })); clocks.push(BOX(77.5, 32.2, 77.55, 32.6, 1.12, 1.44, { tex: T.dark, fit: true })); BOX(77.51, 32.38, 77.54, 32.42, 1.44, 1.58, dark);

  // ---- ホームの物 ----
  for (const x of [68.5, 76, 95, 102]) bench(x, AY0 + .3, x + 1.6, AY0 + .65, H, -1, 'u20bench'); for (const x of [69, 77, 87, 96]) bench(x, BY1 - .65, x + 1.6, BY1 - .3, H, 1, 'u20bench');
  for (const x of [74.6, 98.5]) { BOX(x - .7, AY0 + .12, x + .7, AY0 + .16, .72, 1.18, { tex: T.name, fit: true }); for (const s of [-.66, .66]) BOX(x + s - .025, AY0 + .16, x + s + .025, AY0 + .2, H, 1.2, st); }
  for (const x of [73, 92]) { BOX(x - .7, BY1 - .16, x + .7, BY1 - .12, .72, 1.18, { tex: T.name, fit: true }); for (const s of [-.66, .66]) BOX(x + s - .025, BY1 - .2, x + s + .025, BY1 - .16, H, 1.2, st); }
  const hang = (x, y0, y1, z0, z1, tex) => { const b = BOX(x - .04, y0, x + .04, y1, z0, z1, { tex, fit: true }); const [ra, rb] = y0 < 36 ? RA : RB, up = x > ra && x < rb; for (const y of [y0 + .04, y1 - .04]) if (up) BOX(x - .01, y - .01, x + .01, y + .01, z1, 1.58, dark); else BOX(x - .02, y - .02, x + .02, y + .02, H, z1 + .02, pipe); return b; };   // 屋根の下は吊り下げ、外は 2 本の柱に付ける
  for (const x of [80, 92]) boards.push(hang(x, 32.5, 33.7, 1.12, 1.44, T.dark)); for (const x of [82, 90]) boards.push(hang(x, 38.3, 39.5, 1.12, 1.44, T.dark));
  hang(84, 33, 33.9, 1.2, 1.44, T.no[0]); hang(86, 38.1, 39, 1.2, 1.44, T.no[1]); hang(67, 33, 33.9, 1.2, 1.44, T.no[0]); hang(67, 38.1, 39, 1.2, 1.44, T.no[1]);
  const EXP = l20Has('Level 20.01 η'); if (EXP) for (const x of [94, 101]) hang(x, 38.5, 39.7, 1.16, 1.44, T.exp);
  // 「優等列車」の看板の先：東の端から続く、屋根のある通路（Level 20.01η がまだ無ければ、ただの壁）
  if (!EXP) wall(true, X1, BY0, BY1, H, 1.2, { tex: T.tile }); else {
  BOX(X1, 38.4, 114, 40.3, 0, H, pl); wall(false, 38.35, X1, 114, H, 1.36, { tex: T.tile }); wall(false, 40.35, X1, 114, H, 1.36, { tex: T.tile });
  wall(true, X1, BY0, 38.35, H, 1.2, { tex: T.tile }); wall(true, X1, 40.35, BY1, H, 1.2, { tex: T.tile }); BOX(X1 - .02, 38.3, 114, 40.4, 1.36, 1.42, { tex: l53Roof, map: true }); BOX(114, 38.4, 114.05, 40.3, H, 1.36, { tex: T.dark, fit: true, solid: true });
  BOX(X1 - .06, 38.6, X1 - .03, 40.1, 1.1, 1.34, { tex: T.exp, fit: true }); for (const x of [108, 111.5]) { lamp(x, 39.3); BOX(x - .4, 39.3, x + .4, 39.4, 1.33, 1.36, { col: [250, 240, 210], emit: 1.3 }); }
  for (let x = X1; x < 114; x += 1) BOX(x + .1, 39.3, x + .7, 39.4, H, H + .004, { col: [150, 40, 44], map: true });
  }

  // ---- 駅前：街灯が 1 本。その先の道は、白い霧に溶けていく ----
  BOX(78, 19.5, 88, BY - .8, 0, .012, { tex: T.gravel.near, map: true }); BOX(82, 10, 84, 19.5, 0, .012, { tex: T.gravel.near, map: true });
  BOX(80.4, 20.4, 80.5, 20.5, 0, 1.7, dark); BOX(80.4, 20.42, 81.2, 20.48, 1.66, 1.7, dark); const street = BOX(80.95, 20.38, 81.25, 20.52, 1.62, 1.66, { col: [232, 234, 228] });
  BOX(86.4, 22, 87, 22.5, 0, .7, { col: [150, 44, 38], solid: true }); BOX(86.44, 21.99, 86.96, 22, .46, .5, { col: [30, 20, 18] });   // 差し出し口のない郵便受け
  // ---- 山あい：斜面・木立・石垣・トンネル・架線柱 ----
  const v = vlBake(MW, MH, seed, l20Hill(seed)), far = o => ({ far: 110, ...o });
  for (const [x, y] of l20Woods(v, R, 34, 68.5, 97.5, 9.5, 29.4, (x, y, z) => z < .3 && !(x > 76.5 && x < 91.5 && y > 17.5) && !(x > 80.6 && x < 85.4), .8)) BOX(x - .09, y - .09, x + .09, y + .09, 0, 1, { ...dark, solid: true, hidden: true });
  l20Woods(v, R, 90, 40, 132, 42.6, 56, (x, y, z) => z > .7); l20Woods(v, R, 70, 40, 132, 4, 29, (x, y, z) => z > .25 && Math.hypot(x - 83, Math.min(0, y - 24)) > 15.6);
  l20Bushes(v, R, 120, 42, 130, 38.8, 45, (x, y, z) => z > .03); l20Bushes(v, R, 60, 42, 130, 24, 33, (x, y, z) => z > .03 && z < 2.5); l20Bushes(v, R, 46, 69, 97, 10, 30, (x, y, z) => z < .1 && !(x > 77 && x < 91 && y > 18) && !(x > 81.5 && x < 84.5));
  BOX(64, 41, 111, 41.14, 0, .5, { tex: T.stone, far: 80 });
  for (const [x, s] of [[L20N.WX, 1], [L20N.EX, -1]]) {       // トンネルの口。s：開いている向き
    const a = Math.min(x, x + s * .3), c = Math.max(x, x + s * .3), o = far({ tex: T.conc });
    BOX(a, 32.7, c, 33.85, 0, 2.2, o); BOX(a, 38.15, c, 39.3, 0, 2.2, o); BOX(a, 33.85, c, 38.15, 1.66, 2.2, o); BOX(a - .05, 32.6, c + .05, 39.4, 2.2, 2.3, far({ col: [142, 146, 134] }));
    for (const [y0, y1, z] of [[33.85, 34.1, 1.36], [37.9, 38.15, 1.36], [34.1, 34.4, 1.54], [37.6, 37.9, 1.54]]) BOX(a, y0, c, y1, z, 1.66, o);   // 上の隅を丸く見せる
    w20Mouth.push(BOX(x + s * .02, 33.85, x + s * .04, 38.15, 0, 1.66, far({ col: [7, 8, 9], L: .5 })));
  }
  const pole = (x, y, h) => { BOX(x - .065, y - .065, x + .065, y + .065, 0, h, far({ tex: T.conc, solid: true })); BOX(x - .072, y - .072, x + .072, y + .072, .72, .82, { col: [236, 184, 44] }); };
  const wire = (y, z) => { for (let x = 38; x < 134; x += 8) BOX(x, y - .009, x + 8, y + .009, z, z + .014, far({ col: [44, 46, 46], L: .7 })); };
  for (const x of [46, 58, 72, 96, 109, 121]) {                // 架線柱：線路をまたぐ梁と、碍子
    pole(x, 30.05, 2.9); pole(x, 40.88, 2.9); BOX(x - .03, 30.05, x + .03, 40.88, 2.3, 2.38, far({ col: [120, 126, 122] }));
    for (const y of [...L20N.TY, 33.2, 39]) { BOX(x - .03, y - .03, x + .03, y + .03, 2.16, 2.3, { col: [226, 226, 216] }); } for (const y of [30.05, 40.88]) { BOX(x - .025, y - .4, x + .025, y + .4, 2.7, 2.74, { col: [120, 126, 122] }); for (const e of [-.36, .36]) BOX(x - .025, y + e - .025, x + .025, y + e + .025, 2.74, 2.84, { col: [226, 226, 216] }); }
  }
  for (const y of L20N.TY) { wire(y, 2.02); wire(y, 2.16); } for (const y of [29.7, 30.4, 40.52, 41.24]) wire(y, 2.84);
  // 柱の上の変圧器と、はしご
  pole(97.6, 42.1, 3.3); BOX(95.8, 40.7, 97.8, 42.3, 1.96, 2.02, { tex: l53Steel }); for (const x of [96.25, 96.75, 97.2]) { BOX(x - .15, 41.4, x + .15, 41.75, 2.02, 2.4, { col: [206, 210, 204] }); BOX(x - .05, 41.5, x + .05, 41.6, 2.4, 2.5, { col: [150, 110, 90] }); }
  for (const y of [40.98, 41.2]) BOX(95.75, y - .012, 95.78, y + .012, .5, 2.3, pipe); for (let z = .6; z < 2.2; z += .16) BOX(95.75, 40.98, 95.78, 41.2, z, z + .015, pipe);
  // 線路のあいだの植木鉢（だれかが、水をやっている）
  for (const [x, c] of [[68.6, [226, 150, 116]], [73.4, [232, 226, 210]], [81, [226, 150, 116]], [92.5, [232, 214, 130]]]) { BOX(x, 35.86, x + .55, 36.14, .02, .13, { col: c }); BOX(x + .04, 35.9, x + .51, 36.1, .13, .135, { col: [96, 74, 52] }); v.cards.push({ x: x + .28, y: 36, z: .1, h: .17, w: .5, t: VL_CARD.grass[1], k: 1.1, f: false, far: 22 }); }

  const w = createWorld({
    name: 'level20n', MW, MH, map, rand: R, LR: 3, fogK: .0055, eye: .5, ...L20_DAY, ambient: .8, damp: 0, lightRadius: 3, lightPower: .5, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [T.black, T.black, T.black], floor: T.verge, floors: [T.verge, ...T.track, T.gravel], ceil: [T.black, T.black], light: T.black, deadLight: T.black, doors: {} },
    floorVarFn: (x, y) => y >= 34 && y < 38 ? 1 + (y & 1) : 0, panelFn: (x, y) => lamps[y * MW + x] ? 2 : 0,
  });
  l20Dim(w, BX0, BY, BX1, AY0, .96); l20Dim(w, RA[0], AY0, RA[1], AY1, .84); l20Dim(w, RB[0], BY0, RB[1], BY1, .84); l20Dim(w, X1, BY0, 114, BY1, .6); l20Dim(w, 70, 30.6, 72.6, 31.8, .5);
  l20Dim(w, 0, 0, L20N.WX, MH, .1); l20Dim(w, L20N.EX, 0, MW, MH, .1);
  w.noCeil = true; w.boxFar = 44; w.boxMin = 2.5; w.baseFogK = w.fogK; w.vale = v; w.mouth = w20Mouth;
  Object.assign(w, { boxes, sprites, base: boxes, benches, boards, clocks, xLamps, xBars, street });
  w.at = { hall: { x: 83, y: 28.6, a: Math.PI / 2 }, plat: { x: 76.6, y: 32.6, a: .12 }, cross: { x: 62.9, y: 33.2, a: .1 }, front: { x: 83, y: 21.5, a: Math.PI / 2 }, wait: { x: 88.4, y: 29.1, a: -2.4 }, under: { x: 73.6, y: 31.6, a: .35 }, exp: { x: 105, y: 39.4, a: Math.PI } };
  w.spawn = w.at.hall;
  return w;
}

// ================= 走っているあいだの世界 =================
// 同じ並びが 16 マスごとに繰り返す。行き先のホームは、近づいたときに置く（w.stop）
// 昼の谷あい（base）と、トンネルの中（baseTun）を切り替える（l20RunLight）
function buildL20Run(seed) {
  const R = mulberry32(seed + 5), { MW, MH, PER } = L20N, map = new Uint8Array(MW * MH), K = l20Kit(), { BOX, sprites } = K, T = L20T;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!x || !y || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
  for (const cy of L20N.TY) for (const d of [-.3, .3]) for (let x = 0; x < MW; x += 8) BOX(x, cy + d - .025, x + 8, cy + d + .025, 0, .055, { col: [150, 124, 104], L: .8 });
  const rails = K.boxes.slice(); K.boxes.length = 0;
  const n = vlNoise(seed + 77), v = vlBake(MW, MH, seed, (x, y) => { const m = n(x * .25, y * .2, 4), m2 = n(x * .5, y * .5, 8), s = Math.max(y - 41, 30.9 - y); return s > 0 ? s * (.42 + m * .7) + (m2 - .5) * Math.min(1, s) * .7 : -1; }, PER);
  const one = { ...v, cards: [] }; l20Woods(one, R, 9, 0, PER, 42.6, 52, () => true, .8); l20Woods(one, R, 9, 0, PER, 18, 29.4, () => true, .8); l20Bushes(one, R, 12, 0, PER, 41.1, 43, () => true); l20Bushes(one, R, 12, 0, PER, 28.6, 30.8, () => true);
  for (let o = 0; o < MW; o += PER) for (const c of one.cards) v.cards.push({ ...c, x: c.x + o, far: Math.min(c.far, 44) });
  for (let o = 0; o < MW; o += PER) for (const x of [o + 4, o + 12]) {
    for (const y of [30.6, 41.4]) BOX(x - .065, y - .065, x + .065, y + .065, 0, 2.9, { tex: T.conc, L: .8 }); BOX(x - .03, 30.6, x + .03, 41.4, 2.3, 2.38, { col: [120, 126, 122], L: .8 });
  }
  for (const y of [...L20N.TY, 30.6, 41.4]) for (let x = 0; x < MW; x += 8) BOX(x, y - .009, x + 8, y + .009, y > 34 && y < 38 ? 2.1 : 2.84, y > 34 && y < 38 ? 2.115 : 2.855, { col: [44, 46, 46], L: .7 });
  const day = rails.concat(K.boxes), tunWalls = []; K.boxes.length = 0;
  for (let o = 0; o < MW; o += PER) {                          // トンネルの壁と、流れていく灯り
    for (const y of [33.7, 38.3]) for (let x = o; x < o + PER; x += 4) tunWalls.push(BOX(x, y - .1, x + 4, y + .1, 0, 2, { tex: T.conc, L: .09, side: y > 36 ? 1 : 0 })); BOX(o, 33.6, o + PER, 38.4, 1.9, 2, { col: [120, 120, 112], L: .06 });
    for (const x of [o + 4, o + 12]) for (const y of [33.84, 38.12]) tunWalls.push(BOX(x - .22, y, x + .22, y + .05, 1.02, 1.1, { col: [255, 214, 150], emit: 1.3, side: y > 36 ? 1 : 0 }));
  }
  const tun = rails.map(b => ({ ...b, L: .1 })).concat(K.boxes);
  const w = createWorld({
    name: 'level20run', MW, MH, map, rand: R, LR: 1, fogK: .012, eye: .5, ...L20_DAY, ambient: .8, damp: 0, lightRadius: 1, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [T.black, T.black, T.black], floor: T.verge, floors: [T.verge, ...T.track], ceil: [T.black, T.black], light: T.black, deadLight: T.black, doors: {} },
    floorVarFn: (x, y) => y >= 34 && y < 38 ? 1 + (y & 1) : 0, panelFn: () => 0,
  });
  w.maps = { day: [w.lmap, w.fmap], tun: [w.lmap.map(v => v * .1), w.fmap.map(v => v * .1)] };
  w.noCeil = true; w.boxFar = 44; w.boxMin = 2.5; w.vale = v; Object.assign(w, { boxes: day, sprites, base: day, baseDay: day, baseTun: tun, tunWalls });
  return w;
}
// 行き先の駅のホーム（駅名は行き先の階層）。cx：中心の x
// under：トンネルの中のホーム（地下ホームから出た電車）。天井と壁で囲う
function l20StopBoxes(track, cx, len, name, under) {
  const K = l20Kit(), { BOX } = K, h = len / 2 + 2, x0 = cx - h, x1 = cx + h, y0 = track ? L20N.BY0 : 31.3, y1 = track ? 40.7 : L20N.AY1, edge = track ? y0 : y1, back = track ? y1 : y0, o = track ? -1 : 1;
  for (let x = x0; x < x1 - .01; x += 2) BOX(x, y0, Math.min(x1, x + 2), y1, 0, L20N.H, { tex: L20T.asph, L: .86 });
  l20PlatBoxes(K, x0, x1, y0, y1, edge, null, 0, under ? [x0, x1] : [cx - 5, cx + 5]); for (const b of K.boxes) { delete b.map; if (b.L === undefined && !b.emit) b.L = .72; }
  BOX(cx - 5, y0 + .1, cx + 5, y1 - .1, 1.58, 1.64, { tex: l53Roof, L: .72 });
  BOX(x0, back - .05, x1, back + .05, L20N.H, .9, { tex: L20T.stone, L: .74 });
  if (under) {
    const m = { tex: L20T.tile, L: .6 }, c = { col: [96, 98, 96], L: .5 };
    for (let x = x0; x < x1 - .01; x += 2) { const e = Math.min(x1, x + 2); BOX(x, back - .05, e, back + .05, L20N.H, 1.6, m); BOX(x, y0, e, y1, 1.6, 1.66, c); }
    for (const x of [x0, x1]) BOX(x - .05, y0, x + .05, y1, 0, 1.66, m);
  }
  const t = l53Draw(l53Flat(224, 224, 214, 5), c => { c.fillStyle = '#2e5a86'; c.fillRect(0, 92, 128, 22); l20Text(c, [[name, 64, 48, 46, '#1c2a38', 120, .45], ['←', 14, 103, 20, '#fff', 20, .7], ['二月駅', 100, 103, 18, '#fff', 44, .6]]); }, () => 120);
  for (let x = cx - Math.floor(h / 6) * 6; x < x1 - 1; x += 6) BOX(x - .7, back + o * .06, x + .7, back + o * .1, .7, 1.16, { tex: t, fit: true, L: .9 });
  return { boxes: K.boxes, x0, x1, y0, y1 };
}

// ================= ほかの階層に置く、駅の入口 =================
// Level 0：地下鉄のマークが掲げられた、地下への階段 / Level 1：電車のロゴの扉 / Level 4：地下鉄のロゴの扉。マークはどれも架空のもの
const T_20DOWN = 120, T_20TRAIN = 121, T_20METRO = 122;
const l20Mark = (c, x, y, r) => { c.fillStyle = '#1f6f8f'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#f2f2ea'; c.lineWidth = r * .16; c.beginPath(); c.arc(x, y, r * .78, 0, 7); c.stroke(); l20Text(c, [['η', x, y + r * .04, r * 1.25, '#f2f2ea', r * 1.3, 1, 'Georgia, serif']]); };
const l20DownTex = withMip(canvasTex(yellowWalls[0], c => {
  c.fillStyle = '#8d8d86'; c.fillRect(18, 22, 92, 106); c.fillStyle = '#050505'; c.fillRect(24, 40, 80, 88);
  for (let k = 0; k < 8; k++) { const v = 118 - k * 14, w = 80 - k * 6; c.fillStyle = `rgb(${v},${v},${v - 6})`; c.fillRect(64 - w / 2, 121 - k * 9, w, 5); }
  c.strokeStyle = '#b9b9b0'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(64 + s * 37, 96); c.lineTo(64 + s * 18, 48); c.stroke(); }
  c.fillStyle = '#22384e'; c.fillRect(18, 22, 92, 18); l20Text(c, [['駅  入口', 74, 31, 14, '#f2f2ea', 60, 1]]); l20Mark(c, 32, 31, 8); l20Mark(c, 64, 11, 10);
}));
const l20TrainDoorTex = withMip(canvasTex(l2Concrete(), c => {
  c.fillStyle = '#2f3a40'; c.fillRect(26, 14, 76, 114); c.fillStyle = '#5d7078'; c.fillRect(30, 18, 68, 110); c.fillStyle = '#c9b45a'; c.fillRect(88, 76, 6, 12);
  c.fillStyle = '#eceadd'; c.beginPath(); c.arc(64, 50, 23, 0, 7); c.fill(); c.fillStyle = '#23465e'; c.fillRect(50, 35, 28, 26); c.fillStyle = '#eceadd'; c.fillRect(53, 39, 10, 9); c.fillRect(65, 39, 10, 9); c.fillStyle = '#e8c84a'; c.fillRect(53, 53, 5, 4); c.fillRect(70, 53, 5, 4);
  c.strokeStyle = '#23465e'; c.lineWidth = 3; c.beginPath(); c.moveTo(54, 61); c.lineTo(48, 69); c.moveTo(74, 61); c.lineTo(80, 69); c.stroke();
}));
const l20MetroDoorTex = withMip(canvasTex(l53Flat(212, 212, 206, 6), c => {
  c.fillStyle = '#6d747a'; c.fillRect(24, 14, 80, 114); c.fillStyle = '#a9b2b8'; c.fillRect(28, 18, 72, 110); c.fillStyle = '#757d84'; c.fillRect(63, 18, 2, 110); c.fillStyle = '#e9ecee'; c.fillRect(56, 74, 4, 20); c.fillRect(68, 74, 4, 20);
  l20Mark(c, 64, 46, 20); l20Text(c, [['M E T R O', 64, 118, 10, '#30383e', 66, 1]]);
}));
// 着いた場所から歩いて行ける壁の 1 マスを、入口に変える（種から決めるので、マルチプレイでも同じ場所になる）
function l20PlaceDoor(w, type, tex, seed, minD, maxD, skip) {
  const R = mulberry32((seed ^ 0x20e7a) >>> 0), { MW, MH, map } = w, reach = w.reach || bfs(w, Math.floor(w.spawn.x), Math.floor(w.spawn.y)), c = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = y * MW + x; if (map[i] !== T_WALL || (w.cellTex && w.cellTex.has(i)) || (skip && skip(x, y))) continue;
    const f = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => { const j = i + b * MW + a; return !map[j] && reach[j] >= 0; });
    if (f.length === 1 && reach[i + f[0][1] * MW + f[0][0]] >= minD && reach[i + f[0][1] * MW + f[0][0]] <= maxD) c.push([x, y, f[0]]);
  }
  w.tex.doors = { ...w.tex.doors, [type]: tex }; if (!c.length) return null;
  const [x, y, n] = c[(R() * c.length) | 0]; map[y * MW + x] = type; return w.station = { x: x + .5 + n[0], y: y + .5 + n[1], cx: x + .5, cy: y + .5 };
}
