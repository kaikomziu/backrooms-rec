// ---------- Level 20.1η（二月駅地下ホーム）の地形・絵 ----------
// ・12 面 14 線の、頭端式（行き止まり）の広い地下ホーム。西にコンコース、東へ向かってホームが並び、線路は東のトンネルへ出ていく
// ・床は全部、ホームと同じ高さ（L20N.H）。線路の所だけが低い。電車は level20nmap.js の車両をそのまま使う
// ・番線の組ごとに壁で仕切った 5 つの広間で、造りが違う（L21.HALLS）
//   mod：1・2 番（新しく清潔）/ ruin：3・4 番（爆破されて封鎖）/ lux：5 番（宮殿風）/ stone：6〜8 番（石造り）/ gran：9〜14 番（磨かれた石のふつうのホーム）
const L21 = { MW: 176, MH: 73, X0: 66, X1: 107, CO0: 56, HX: 66.7, GAP: .7,        // ホームの範囲 / コンコースの西の端 / 電車の頭が止まる所 / 線路の中心からホームの縁まで
  HALLS: [{ k: 'mod', y0: 2, y1: 12 }, { k: 'ruin', y0: 13, y1: 23 }, { k: 'lux', y0: 24, y1: 30 }, { k: 'stone', y0: 31, y1: 46 }, { k: 'gran', y0: 47, y1: 71 }],
  // 番線：y 線路の中心、side ホームのある側（-1：y の小さい方）
  TR: { 1: [5.7, -1], 2: [8.3, 1], 3: [16.7, -1], 4: [19.3, 1], 5: [28.7, -1], 6: [34.7, -1], 7: [39.7, -1], 8: [42.3, 1], 9: [50.7, -1], 10: [53.3, 1], 11: [57.7, -1], 12: [60.3, 1], 13: [64.7, -1], 14: [67.3, 1] },
  PITS: [[5, 9], [16, 20], [28, 30], [34, 36], [39, 43], [50, 54], [57, 61], [64, 68]],                                        // 線路の溝
  PL: [[2, 5, 'mod'], [9, 12, 'mod'], [13, 16, 'ruin'], [20, 23, 'ruin'], [24, 28, 'lux'], [31, 34, 'stone'], [36, 39, 'stone'], [43, 46, 'stone'], [47, 50, 'gran'], [54, 57, 'gran'], [61, 64, 'gran'], [68, 71, 'gran']] };   // ホーム（12 面）
const L21T = {};
function l21Tex() {
  if (L21T.gran) return L21T;
  const T = L21T, f = makeFbm(7), g = makeFbm(5), nz = k => (rnd() - .5) * k, F = l53Flat, two = t => withMip(t);
  T.gran = makeTex((x, y) => { const v = nz(34) + f(x, y) * 5, s = rnd(), j = x % 64 < 1 || y % 64 < 1 ? -26 : 0, q = s < .06 ? 46 : s < .16 ? -30 : 0; return [136 + v + q + j, 124 + v + q + j, 112 + v + q + j]; });
  T.marb = makeTex((x, y) => { const v = f(x, y * .6) * 8 + nz(6), m = Math.abs(g(x + 20, y)) < .06 ? -16 : 0, j = x % 64 < 1 || y % 128 < 1 ? -46 : 0; return [166 + v + m + j, 154 + v + m + j, 136 + v + m + j]; });
  T.slat = makeTex((x, y) => { const q = y % 16, v = nz(6), j = q < 2 ? -62 : q < 4 ? 14 : 0; return [168 + v + j, 164 + v + j, 154 + v + j]; });
  T.white = makeTex((x, y) => { const v = nz(5), j = x % 64 < 1 || y % 43 < 1 ? -40 : 0, b = y > 104 && y < 112 ? [-150, -92, -30] : [0, 0, 0]; return [212 + v + j + b[0], 216 + v + j + b[1], 218 + v + j + b[2]]; });
  T.pale = makeTex((x, y) => { const v = nz(8), j = x % 32 < 1 || y % 32 < 1 ? -26 : 0; return [186 + v + j, 190 + v + j, 192 + v + j]; });
  T.panel = makeTex((x, y) => { const v = nz(4), j = x % 64 < 1 || y % 64 < 1 ? -36 : 0; return [196 + v + j, 200 + v + j, 202 + v + j]; });
  T.conc = makeTex((x, y) => { const v = f(x, y) * 12 + nz(16), j = x % 64 < 1 || y % 64 < 1 ? -24 : 0, s = g(x, y * .3) > .5 ? -26 : 0; return [116 + v + j + s, 114 + v + j + s, 108 + v + j + s]; });
  T.block = makeTex((x, y) => { const r = (y / 32) | 0, X = (x + (r & 1) * 32) % 64, v = f(x, y) * 10 + nz(14), e = X < 2 || y % 32 < 2 ? -44 : X < 4 || y % 32 < 4 ? 12 : 0, h = ((r * 7 + ((x + (r & 1) * 32) / 64 | 0) * 5) % 4) * 6 - 9; return [188 + v + e + h, 168 + v + e + h, 134 + v + e + h]; });
  T.terra = makeTex((x, y) => { const v = f(x, y) * 7 + nz(14), c = ((x >> 5) + (y >> 5)) & 1, j = x % 32 < 1 || y % 32 < 1 ? -30 : 0; return c ? [160 + v + j, 118 + v + j, 88 + v + j] : [178 + v + j, 158 + v + j, 128 + v + j]; });
  T.vault = makeTex((x, y) => { const v = f(x, y) * 8 + nz(10), j = x % 64 < 3 ? -22 : 0; return [196 + v + j, 184 + v + j, 158 + v + j]; });
  T.check = makeTex((x, y) => { const c = ((x >> 6) + (y >> 6)) & 1, v = f(x, y) * 6 + nz(6), m = Math.abs(g(x, y)) < .05 ? 16 : 0; return c ? [214 + v - m, 204 + v - m, 182 + v - m] : [74 + v + m, 46 + v + m, 42 + v + m]; });
  T.lux = makeTex((x, y) => {                                       // 宮殿風の壁：下は木の腰壁、上は生成りの板に金の縁取り
    const v = nz(5) + f(x, y) * 4, X = x % 64, gold = [186 + v, 146 + v, 66 + v]; if (y > 86) return y < 91 ? gold : X < 3 || y > 122 ? [70 + v, 42 + v, 28 + v] : [98 + v, 60 + v, 38 + v];
    const e = Math.min(X, 63 - X, y, 85 - y); return e > 7 && e < 10 ? gold : e > 13 && Math.hypot(X - 32, (y - 43) * .7) < 8 && Math.hypot(X - 32, (y - 43) * .7) > 5 ? gold : [220 + v, 206 + v, 176 + v];
  });
  T.luxceil = makeTex((x, y) => { const v = nz(5), X = x % 64, Y = y % 64, e = Math.min(X, 63 - X, Y, 63 - Y); return e < 4 ? [178 + v, 140 + v, 66 + v] : e < 8 ? [150 + v, 128 + v, 96 + v] : [214 + v, 198 + v, 166 + v]; });
  T.carpet = makeTex((x, y) => { const v = nz(16), e = y % 128 < 8 || y % 128 > 119; return e ? [178 + v, 138 + v, 62 + v] : [128 + v, 26 + v, 34 + v]; });
  T.tact = makeTex((x, y) => { const d = Math.hypot(x % 16 - 8, y % 16 - 8), v = nz(10); return d < 4.5 ? [226 + v, 222 + v, 206 + v] : [190 + v, 186 + v, 172 + v]; });
  T.black = two(F(8, 8, 9, 3)); T.bed = two(makeTex((x, y) => { const v = nz(44) + f(x, y) * 8, on = x % 64 > 22 && x % 64 < 40; return on ? [84 + v * .3, 78 + v * .3, 70 + v * .3] : [58 + v * .6, 54 + v * .6, 50 + v * .6]; }));
  for (const k of ['marb', 'white', 'conc', 'block', 'lux']) T[k + 'W'] = two(T[k]);
  // 目の高さの壁に貼る物
  const sign = (bg, l, em) => l53Draw(F(...bg, 4), c => l20Text(c, l), em), lit = (x, y, r, a, b) => Math.max(r, a, b) > 150 ? 215 : 60;
  T.sign = (big, sub, bg = [24, 44, 74], sx = .3) => sign(bg, [[big, 64, 46, 66, '#f4d24a', 120, sx], [sub, 64, 100, 40, '#f2f2ea', 122, sx]], lit);
  T.up = sign([22, 66, 62], [['20η 地上ホーム', 64, 44, 50, '#f0f6ee', 122, .34], ['↑', 64, 98, 54, '#ffe07a', 40, .4]], lit);
  T.name = l53Draw(F(222, 222, 212, 4), c => { c.fillStyle = '#2e5a86'; c.fillRect(0, 88, 128, 40); l20Text(c, [['二 月', 64, 34, 46, '#1c2a38', 112, .5], ['地下ホーム', 64, 70, 24, '#1c2a38', 118, .5], ['20.1 η', 64, 108, 30, '#fff', 100, .5]]); }, () => 110);
  T.susp = sign([200, 60, 34], [['運 休', 64, 40, 54, '#fff', 118, .5], ['開業した停車駅がありません', 64, 96, 26, '#fff', 122, .34]], () => 90);
  T.clos = l53Draw(F(236, 200, 40, 5), c => { c.fillStyle = '#1a1a1a'; for (let k = -1; k < 9; k++) { for (const y of [0, 114]) { c.beginPath(); c.moveTo(k * 20, y + 14); c.lineTo(k * 20 + 10, y + 14); c.lineTo(k * 20 + 20, y); c.lineTo(k * 20 + 10, y); c.fill(); } } l20Text(c, [['3・4 番線　封鎖中', 64, 34, 30, '#8c1414', 122, .42], ['Level 77 η と Level 966 η の', 64, 62, 17, '#1a1a1a', 122, .6], ['住民により襲撃され、', 64, 80, 17, '#1a1a1a', 122, .6], ['只今封鎖されています', 64, 98, 17, '#1a1a1a', 122, .6]]); }, () => 60);
  T.photo = l53Draw(F(26, 24, 22, 3), c => {                          // 「爆破前の 3・4 番線」の写真（描いたもの）
    c.fillStyle = '#8d8272'; c.beginPath(); c.moveTo(6, 8); c.lineTo(58, 40); c.lineTo(58, 58); c.lineTo(6, 96); c.fill(); c.fillStyle = '#3c3833'; c.beginPath(); c.moveTo(6, 96); c.lineTo(58, 58); c.lineTo(66, 58); c.lineTo(78, 100); c.lineTo(6, 100); c.fill();
    c.strokeStyle = '#f6f2dc'; c.lineWidth = 3; for (const x of [34, 70, 100]) { c.beginPath(); c.moveTo(x, 8); c.lineTo(60 + (x - 60) * .1, 40); c.stroke(); } c.strokeStyle = '#a8332a'; c.lineWidth = 2; c.beginPath(); c.moveTo(66, 58); c.lineTo(80, 100); c.stroke();
    c.fillStyle = '#2f62b0'; for (const x of [14, 24, 33, 41]) c.fillRect(x, 74 - x * .35, 6, 8); c.fillStyle = '#d8c8a0'; for (const x of [16, 32]) c.fillRect(x, 34 + x * .3, 9, 14); c.fillStyle = '#060606'; c.beginPath(); c.arc(63, 52, 6, 0, 7); c.fill(); c.fillStyle = '#eee8d8'; c.fillRect(6, 100, 116, 22); l20Text(c, [['爆破前の3、4番ホーム', 64, 111, 15, '#222', 112, .75]]);
  });
  T.poster = [['#2f5f8a', '海へ', '#f2e6b0'], ['#8a3a2f', '冬の旅', '#f4e8d8'], ['#3f6f4a', '山と湖', '#eef2d8'], ['#7a6a2f', '切符は不要', '#fff4c0'], ['#4a3f6f', '夜行列車', '#e8def8']].map(([bg, s, fg], k) => l53Draw(F(230, 226, 214, 4), c => {
    c.fillStyle = bg; c.fillRect(6, 6, 116, 116); c.fillStyle = fg; if (k === 0) { c.fillRect(6, 70, 116, 4); c.beginPath(); c.arc(90, 40, 14, 0, 7); c.fill(); } else if (k === 1 || k === 2) { c.beginPath(); c.moveTo(12, 82); c.lineTo(48, 26); c.lineTo(70, 60); c.lineTo(86, 40); c.lineTo(116, 82); c.fill(); } else if (k === 3) { c.fillRect(26, 28, 76, 40); c.fillStyle = bg; c.fillRect(34, 36, 60, 5); c.fillRect(34, 48, 40, 5); } else { c.beginPath(); c.arc(38, 34, 11, 0, 7); c.fill(); c.fillRect(14, 62, 100, 16); c.fillStyle = bg; for (let q = 0; q < 6; q++) c.fillRect(20 + q * 16, 66, 9, 6); }
    l20Text(c, [[s, 64, 102, 24, fg, 108, .8]]);
  }));
  T.kiosk = l53Draw(F(70, 60, 50, 6), c => { const cs = ['#c23b3b', '#e8d35a', '#2f7fbf', '#d8902c', '#3f8f4f', '#f0e8d8', '#7a3b8e']; for (let r = 0; r < 4; r++) { c.fillStyle = '#d8cfb8'; c.fillRect(2, 28 + r * 28, 124, 4); for (let k = 0; k < 14; k++) { c.fillStyle = cs[(k * 5 + r * 3) % 7]; const h = 10 + (k * 7 + r * 5) % 10; c.fillRect(4 + k * 8.8, 28 + r * 28 - h, 7, h); } } }, () => 130);
  T.awn = sign([150, 40, 36], [['売 店  KIOSK', 64, 66, 74, '#fff4dc', 122, .2]], (x, y, r, a) => a > 150 ? 200 : 40);
  T.tun = two(makeTex((x, y) => { const v = nz(12) + f(x, y) * 8; return y > 62 && y < 68 ? [60 + v, 56 + v, 50 + v] : [40 + v, 39 + v, 37 + v]; }));
  return T;
}
const L21_STYLE = {      // floor 床 / wall 壁（マス目）/ ceil 天井 / lamp 灯りの色 / gate：high（ホームドア）・low（ホームゲート）
  mod: { floor: 'pale', wall: 'whiteW', ceil: 'panel', lamp: [240, 246, 255], amb: 1, gate: 'high' }, ruin: { floor: 'conc', wall: 'concW', ceil: 'conc', lamp: [255, 190, 120], amb: .34 },
  lux: { floor: 'check', wall: 'luxW', ceil: 'luxceil', lamp: [255, 226, 170], amb: .95, gate: 'high' }, stone: { floor: 'terra', wall: 'blockW', ceil: 'vault', lamp: [255, 228, 180], amb: .86, gate: 'high' }, gran: { floor: 'gran', wall: 'marbW', ceil: 'slat', lamp: [250, 248, 232], amb: 1.25, gate: 'low' },
};
// 線路の縁にある柵。running：電車が来る番線は、扉の位置で開く
function l21Gates(K, t, style, running) {
  const { BOX } = K, [ty, side] = L21.TR[t], e = ty + side * (L21.GAP + .06), y0 = e - .025, y1 = e + .025, H = L20N.H, X0 = L21.X0 + .1, X1 = L21.X1 - .3, high = style.gate === 'high', leaves = [];
  const z = high ? .72 : .6, col = high ? [206, 210, 214] : [196, 200, 196], stripe = high ? (style === L21_STYLE.lux ? [186, 146, 66] : style === L21_STYLE.stone ? [120, 84, 58] : [50, 100, 170]) : [214, 170, 50];
  const pan = (a, b) => { if (b - a < .02) return []; return [BOX(a, y0, b, y1, H, z, { col, far: 60 }), BOX(a, y0 - .003, b, y1 + .003, z - .09, z - .05, { col: stripe, far: 30 })]; };
  const post = x => { if (high) BOX(x - .035, y0 - .01, x + .035, y1 + .01, H, 1.3, { col: [168, 174, 180], far: 40 }); };
  if (high) { BOX(X0, y0 - .03, X1, y1 + .03, 1.26, 1.42, { col: [186, 190, 194], far: 70 }); BOX(X0, y0 - .034, X1, y1 + .034, 1.3, 1.33, { col: stripe, far: 40 }); }
  if (!running) { for (let x = X0; x < X1 - .1; x += 4.08) { pan(x, Math.min(X1, x + 4.08)); post(x); } return leaves; }
  let a = X0; for (let k = 0; k < 6; k++) for (const u of [1, 4.2]) {
    const d = L21.HX + k * L20N.CAR + u - .06, f = d + .92; pan(a, d); post(d); post(f); a = f;
    for (const h of [0, 1]) for (const b of pan(d + h * .46, d + h * .46 + .46)) { b.leaf = h ? .44 : -.44; b.g0 = b.x0; b.g1 = b.x1; b.car = k; leaves.push(b); }
  }
  pan(a, X1); return leaves;
}
function buildLevel201n(seed) {
  const R = mulberry32(seed), T = l21Tex(), { MW, MH, X0, X1, CO0 } = L21, H = L20N.H, ZC = 1.56, at = (x, y) => y * MW + x;
  const map = new Uint8Array(MW * MH).fill(T_WALL), lamps = new Uint8Array(MW * MH), K = l20Kit(), { BOX, use, boxes, sprites } = K, gates = {}, boards = [], clocks = [], faceTex = new Map();
  const open = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) map[at(x, y)] = 0; }, dark = { col: [48, 46, 44] }, hall = y => L21.HALLS.find(h => y >= h.y0 && y < h.y1);
  open(CO0, 2, 65, 71); for (const h of L21.HALLS) open(X0, h.y0, X1, h.y1); for (const [a, b] of L21.PL) open(65, a, 66, b); for (const [a, b] of L21.PITS) open(X1, a, MW - 1, b);
  open(51, 46, 56, 49);                                                                // 地上への階段
  // 壁の絵：面ごとに、その広間の造り
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (!map[at(x, y)]) continue; const i = at(x, y) * 4, w = (dx, dy) => { const q = hall(y + dy); return x + dx >= X1 ? T.tun : x + dx < 66 || !q ? T.marbW : T[L21_STYLE[q.k].wall]; }; for (const [f, dx, dy] of [[0, -1, 0], [1, 1, 0], [2, 0, -1], [3, 0, 1]]) if (x + dx >= 0 && x + dx < MW && y + dy >= 0 && y + dy < MH && !map[at(x + dx, y + dy)]) faceTex.set(i + f, w(dx, dy)); }

  // ---- 床・天井・灯り ----
  const fl = (x0, y0, x1, y1, k, o) => BOX(x0, y0, x1, y1, 0, H, { tex: T[k], map: true, far: 90, ...o });
  const strip = (x0, x1, y, col, z = ZC) => { BOX(x0, y - .07, x1, y + .07, z - .012, z + .01, { col, emit: 1.35, far: 90 }); };
  const conY = [59, 62.4]; fl(CO0, 2, 66, 71, 'gran', { shine: { s: conY, ax: 1, z: ZC } }); BOX(CO0, 2, 66, 71, ZC, ZC + .06, { tex: T.slat, map: true, far: 90 });
  for (const x of conY) { BOX(x - .07, 2.4, x + .07, 70.6, ZC - .012, ZC + .01, { col: [250, 248, 232], emit: 1.35, far: 90 }); for (let y = 3; y < 71; y += 2) lamps[at(x | 0, y)] = 1; }
  for (const [a, b, k] of L21.PL) {
    const S = L21_STYLE[k], m = (a + b) / 2, ys = k === 'lux' ? [] : [m]; fl(66, a, X1, b, S.floor, ys.length && k !== 'ruin' ? { shine: { s: ys, ax: 0, z: ZC, k: k === 'gran' ? 1 : k === 'mod' ? .7 : .4 } } : {});
    if (k === 'ruin') continue;
    for (const y of ys) strip(66.3, X1 - .4, y, S.lamp); for (let x = 67; x < X1; x += 2) lamps[at(x, m | 0)] = 1;
    // 縁：赤い線と、点字ブロックの帯
    for (const [t, [ty, s]] of Object.entries(L21.TR)) { const e = ty + s * L21.GAP; if (e < a - .4 || e > b + .4) continue; const o = (p, q) => [e + s * Math.min(p, q), e + s * Math.max(p, q)].sort((p, q) => p - q), [r0, r1] = o(.0, .3), [w0, w1] = o(.52, .74), [n0, n1] = o(.12, .17);
      BOX(66, r0, X1, r1, H, H + .002, { col: [70, 66, 62], tex: T.conc, map: true, far: 60 }); BOX(66, n0, X1, n1, H + .002, H + .004, { col: [176, 44, 36], far: 60 }); BOX(66, w0, X1, w1, H, H + .004, { tex: T.tact, map: true, far: 60, ts: 128 });
      gates[t] = S.gate ? l21Gates(K, t, S, !!l21OnTrack(+t).find(q => l21Live(q).length)) : []; }
  }
  for (const h of L21.HALLS) BOX(66, h.y0, X1, h.y1, ZC, ZC + .06, { tex: T[L21_STYLE[h.k].ceil], map: true, far: 90 });
  // ---- 線路：枕木と砂利・レール・黄色い第三軌条の覆い・車止め・トンネルの口 ----
  for (const [t, [ty, s]] of Object.entries(L21.TR)) {
    for (const d of [-.3, .3]) for (let x = 66; x < MW - 1; x += 12) BOX(x, ty + d - .025, Math.min(MW - 1, x + 12), ty + d + .025, 0, .055, { col: [140, 134, 124], far: 110 });
    if (+t !== 3 && +t !== 4) BOX(67.4, ty - s * .52 - .04, X1, ty - s * .52 + .04, .02, .13, { col: [196, 160, 44], far: 80 });
    BOX(66.04, ty - .5, 66.22, ty + .5, .02, .42, { col: [150, 44, 36] }); for (const d of [-.34, .34]) BOX(66.2, ty + d - .08, 66.34, ty + d + .08, .26, .38, { col: [30, 30, 32] }); BOX(66.22, ty - .06, 66.24, ty + .06, .44, .54, { col: [255, 40, 30], emit: 1.2 }); BOX(66.1, ty - .02, 66.16, ty + .02, .42, .46, dark);
  }
  for (const [a, b] of L21.PITS) {
    BOX(66, a - .01, 66.04, b + .01, 0, H, { tex: T.conc }); for (const [y, s] of [[a, 1], [b, -1]]) BOX(66, Math.min(y, y + s * .02), X1, Math.max(y, y + s * .02), 0, H, { col: [62, 60, 58], far: 70 });
    BOX(X1 - .02, a, X1 + .5, b, 1.47, 1.62, { tex: T.conc, far: 90 }); for (const [y, s] of [[a, 1], [b, -1]]) for (const [d, z] of [[.1, 1.3], [.22, 1.4]]) BOX(X1 - .02, Math.min(y, y + s * d), X1 + .5, Math.max(y, y + s * d), z, 1.47, { tex: T.conc, far: 60 });   // 上の隅を丸く見せる
    BOX(X1 + .5, a, X1 + 60, b, 1.6, 1.66, { col: [26, 25, 24], far: 120 }); for (let x = X1 + 7; x < X1 + 60; x += 9) BOX(x, a + .02, x + .4, a + .07, 1.02, 1.1, { col: [255, 214, 150], emit: 1.2, far: 120 });
  }

  // ---- コンコース：柱・出入口の案内 ----
  for (let y = 5.5; y < 70; y += 5) if (Math.abs(y - 47.5) > 2) BOX(60.5, y - .2, 60.9, y + .2, H, ZC, { tex: T.marb, solid: true });
  const over = [[2, 5, '1 番線', 'PL 階層'], [9, 12, '2 番線', 'WPL 階層'], [13, 16, '3 番線', 'A 階層'], [20, 23, '4 番線', 'A 階層'], [24, 28, '5 番線', 'FR 階層'], [31, 34, '6 番線', 'ES 階層'], [36, 39, '7 番線', 'IT 階層'], [43, 46, '8 番線', 'PT 階層'], [47, 50, '9 番線', 'C 階層'], [54, 57, '10・11 番線', 'C 階層'], [61, 64, '12・13 番線', 'C 階層'], [68, 71, '14 番線', 'C 階層']];
  for (const [a, b, n, z] of over) { BOX(64.94, a, 66.02, b, 1.24, ZC, { tex: T.marb }); BOX(64.9, a + .35, 64.94, b - .35, 1.27, 1.52, { tex: T.sign(n, z + '（η 以外）'), fit: true }); }
  const live = t => l21OnTrack(t).some(k => l21Live(k).length), susp = [[2.1, 1], [11, 2], [24.1, 5], [31.1, 6], [36.1, 7], [45, 8], [47.1, 9]];
  for (const [y, t] of susp) if (!live(t)) { BOX(64.2, y + .1, 64.26, y + .85, H + .02, .9, { tex: T.susp, fit: true, solid: true }); BOX(64.16, y + .2, 64.3, y + .75, H, H + .03, dark); }   // 運休の立て看板
  // 3・4 番線：封鎖。板とがれきの向こうは、崩れた暗いホーム
  for (const [a, b] of [[13, 16], [20, 23]]) {
    BOX(65.2, a, 65.3, b, H, H + .002, { ...dark, solid: true, hidden: true }); for (let k = 0; k < 7; k++) { const z = .36 + k * .13, y0 = a + R() * .25, y1 = b - R() * .25; if (k === 3 || k === 5) continue; BOX(65.02 + (k & 1) * .04, y0, 65.06 + (k & 1) * .04, y1, z, z + .1, { tex: l53Wood }); }
    for (const y of [a + .5, b - .5]) BOX(65.12, y - .05, 65.2, y + .05, H, 1.24, { tex: l53Wood }); BOX(64.96, a + .7, 65.0, b - .7, .6, 1.04, { tex: T.clos, fit: true });
    for (let k = 0; k < 12; k++) { const s = .1 + R() * .3, x = 64.1 + R() * .7, y = a + R() * 3, z = H + s * .5; BOX(x, y, x + s, y + s * (.6 + R() * .6), H, z, { tex: T.conc }); }
    use(64.7, (a + b) / 2, 'u21block');
  }
  for (let k = 0; k < 90; k++) { const s = .15 + R() * .7, x = 66 + R() * 30, y = 13 + R() * 9.3; BOX(x, y, x + s, Math.min(23, y + s * (.5 + R())), 0, H + R() * s * .9, { tex: T.conc, far: 34 }); }
  for (let k = 0; k < 9; k++) { const x = 68 + k * 4 + R(), y = 14 + R() * 7; BOX(x, y, x + 1.4 + R(), y + .9 + R(), 1.1 + R() * .3, ZC, { tex: T.conc, far: 34 }); BOX(x + .3, y + .3, x + .32, y + .32, .9, 1.2, { col: [90, 60, 44], far: 20 }); }
  BOX(63.9, 17.2, 63.98, 18.8, .62, 1.16, { col: [70, 56, 40] }); BOX(63.88, 17.28, 63.9, 18.72, .66, 1.12, { tex: T.photo, fit: true, L: .8 }); BOX(64, 16, 65, 20, H, 1.24, { tex: T.marb, solid: true }); use(63.8, 18, 'u21photo');
  // 階段（上ると地上ホーム）
  for (let k = 0; k < 13; k++) BOX(55.4 - (k + 1) * .33, 46, 55.4 - k * .33, 49, 0, H + (k + 1) * .1, { tex: T.gran }); for (const y of [46.06, 48.94]) for (let k = 0; k < 6; k++) BOX(55.4 - (k + 1) * .7, y - .02, 55.4 - k * .7, y + .02, .75 + k * .21, .79 + k * .21, { col: [170, 174, 176] });
  BOX(51.2, 46, 51.24, 49, 1, 3, { col: [214, 226, 232], emit: 1 }); BOX(55.9, 46.2, 56.02, 48.8, 1.26, 1.52, { tex: T.up, fit: true }); lamps[at(54, 47)] = 1; use(55.3, 47.5, 'u21up');
  // 大きな発車標・時計・路線図・時刻表・駅名標
  for (const y of [40, 55]) { boards.push(BOX(60.56, y - 1.1, 60.62, y + 1.1, 1.08, 1.5, { tex: T.black.near, fit: true })); boards.push(BOX(60.78, y - 1.1, 60.84, y + 1.1, 1.08, 1.5, { tex: T.black.near, fit: true })); BOX(60.62, y - 1.12, 60.78, y + 1.12, 1.06, 1.52, dark); }
  clocks.push(BOX(56.02, 44.2, 56.06, 44.7, 1.0, 1.42, { tex: T.black.near, fit: true }));
  for (const [y, tx, id] of [[50.4, L20T.sheet, 'u21table'], [51.6, L20T.map, 'u21map']]) { BOX(56, y - .45, 56.03, y + .45, .56, 1.12, { col: [90, 92, 92] }); BOX(56.03, y - .4, 56.05, y + .4, .6, 1.08, { tex: tx, fit: true }); use(56.3, y, id); }
  for (const y of [8, 21, 28, 36, 62]) BOX(56, y - .7, 56.04, y + .7, .74, 1.12, { tex: T.name, fit: true });
  for (const [y, k] of [[5, 0], [12, 1], [25, 2], [33, 3], [40, 4], [58, 1], [66, 0]]) { BOX(56, y - .38, 56.03, y + .38, .56, 1.2, { col: [60, 58, 54] }); BOX(56.03, y - .34, 56.05, y + .34, .6, 1.16, { tex: T.poster[k], fit: true }); }

  // ---- 売店 ----
  const kiosk = (x, y0, y1, s) => {          // s：客の側（x の向き）
    const X = (a, b) => [Math.min(x + s * a, x + s * b), Math.max(x + s * a, x + s * b)], [b0, b1] = X(0, .06), [c0, c1] = X(.5, .8), [r0, r1] = X(0, .95), [a0, a1] = X(.93, .97);
    BOX(b0, y0, b1, y1, H, 1.3, { tex: T.kiosk, fit: true, rep: 1 }); BOX(c0, y0, c1, y1, H, .66, { tex: l53Wood, solid: true }); BOX(r0, y0, r1, y1, 1.3, 1.36, { col: [120, 40, 36] }); BOX(a0, y0, a1, y1, 1.14, 1.34, { tex: T.awn, fit: true });
    for (const y of [y0, y1]) BOX(Math.min(x, x + s * .8), y - .03, Math.max(x, x + s * .8), y + .03, H, 1.3, { col: [150, 140, 120], solid: true }); BOX(b0 + s * .3, y0 + .2, b1 + s * .3, y1 - .2, 1.27, 1.3, { col: [255, 244, 214], emit: 1.3 });
    for (let k = 0; k < 6; k++) { const y = y0 + .2 + k * (y1 - y0 - .4) / 6; BOX(c0 + .06, y, c0 + .2, y + .14, .66, .7 + (k % 3) * .03, { col: [[200, 70, 60], [230, 200, 90], [70, 120, 180]][k % 3] }); }
    use(x + s * .95, (y0 + y1) / 2, 'u21kiosk'); lamps[at((x + s * .6) | 0, ((y0 + y1) / 2) | 0)] = 1;
  };
  kiosk(56.02, 53, 55.6, 1); kiosk(56.02, 14, 16.6, 1); kiosk(56.02, 30, 31.8, 1);
  // ---- ホームの椅子・掲示・駅名標・柱 ----
  const seats = (x, y, s, n = 5) => {        // s：座る向き（y）
    const o = (a, b) => [Math.min(y + s * a, y + s * b), Math.max(y + s * a, y + s * b)]; for (let k = 0; k < n; k++) { const a = x + k * .36; let [p, q] = o(.1, .4); BOX(a, p, a + .3, q, .46, .5, { col: [44, 92, 168] }); [p, q] = o(.06, .1); BOX(a, p, a + .3, q, .52, .78, { col: [40, 84, 156] }); }
    const [p, q] = o(.2, .28); BOX(x, p, x + n * .36 - .06, q, .4, .46, { col: [120, 124, 126] }); for (const a of [x + .1, x + n * .36 - .22]) BOX(a, p, a + .05, q, H, .4, { col: [120, 124, 126] }); const [u, v] = o(.02, .42); BOX(x, u, x + n * .36 - .06, v, H, H + .001, { ...dark, solid: true, hidden: true });
    use(x + n * .18, y + s * .25, 'u21seat', { sx: x + n * .18, sy: y + s * .62, sa: s * Math.PI / 2 });
  };
  const wallY = [[2, 1, 'mod'], [12, -1, 'mod'], [24, 1, 'lux'], [31, 1, 'stone'], [46, -1, 'stone'], [47, 1, 'gran'], [71, -1, 'gran']];
  for (const [y, s, k] of wallY) for (let q = 0; q < 5; q++) {
    const x = 69 + q * 7.6, B = (a, b, d, z0, z1, o) => BOX(a, Math.min(y, y + s * d), b, Math.max(y, y + s * d), z0, z1, o);
    if (k === 'lux') { for (const d of [0, .06]) B(x - .12 + d, x + .12 - d, .1 + d, H, 1.5, { col: [226, 212, 178] }); B(x - .16, x + .16, .18, 1.42, 1.56, { col: [186, 146, 66] }); B(x - .16, x + .16, .18, H, .38, { col: [186, 146, 66] }); }
    seats(x + .8, y, s, k === 'gran' ? 5 : 4); B(x + 3.6, x + 4.4, .03, .58, 1.18, { col: [60, 58, 54] }); B(x + 3.64, x + 4.36, .045, .62, 1.14, { tex: T.poster[(q + (y | 0)) % 5], fit: true }); B(x + 5.1, x + 6.5, .04, .76, 1.14, { tex: T.name, fit: true });
  }
  for (const [a, b, k] of L21.PL) { if (k === 'ruin') continue; const m = (a + b) / 2, isl = [36, 54, 61].includes(a);
    if (isl) for (let x = 70; x < 105; x += 6) { BOX(x - .16, m - .16, x + .16, m + .16, H, ZC, { tex: k === 'stone' ? T.block : T.marb, solid: true }); if (k === 'stone') { BOX(x - .24, m - .24, x + .24, m + .24, 1.36, ZC, { tex: T.block }); BOX(x - .22, m - .22, x + .22, m + .22, H, .4, { tex: T.block }); } if (x % 12 === 10) { seats(x + .5, m, 1, 4); } else { BOX(x - .17, m - .5, x - .13, m + .5, .8, 1.1, { tex: T.name, fit: true }); } }
    if (k === 'stone') for (let x = 73; x < 106; x += 6) BOX(x - .12, a, x + .12, b, 1.44, ZC, { tex: T.block, far: 70 }); }
  // 9〜14 番のホームの売店と、宮殿風の広間の絨毯・シャンデリア
  kioskY(80, 61.9, 1); kioskY(94, 54.9, 1);
  function kioskY(x, y, s) { BOX(x, y, x + 1.8, y + 1.2, H, .66, { tex: l53Wood, solid: true }); BOX(x + .3, y + .3, x + 1.5, y + .9, .66, 1.3, { tex: T.kiosk, fit: true }); BOX(x - .1, y - .1, x + 1.9, y + 1.3, 1.3, 1.36, { col: [120, 40, 36] }); for (const v of [y - .12, y + 1.3]) BOX(x - .1, v, x + 1.9, v + .02, 1.14, 1.34, { tex: T.awn, fit: true }); for (const [p, q] of [[x, y], [x + 1.75, y], [x, y + 1.15], [x + 1.75, y + 1.15]]) BOX(p, q, p + .05, q + .05, .66, 1.3, dark); use(x + .9, y - .05, 'u21kiosk'); use(x + .9, y + 1.25, 'u21kiosk'); }
  BOX(66, 25.2, X1 - 1, 26.4, H, H + .006, { tex: T.carpet, ts: 128, far: 60, map: true }); for (let x = 69; x < 106; x += 6) { const c = (a, z0, z1, o) => BOX(x - a, 25.8 - a, x + a, 25.8 + a, z0, z1, o); c(.012, 1.4, ZC, { col: [186, 146, 66] }); c(.3, 1.36, 1.4, { col: [186, 146, 66] }); c(.24, 1.3, 1.36, { col: [255, 226, 170], emit: 1.3 }); c(.12, 1.24, 1.3, { col: [255, 236, 190], emit: 1.3 }); lamps[at(x, 25)] = 1; }

  const w = createWorld({
    name: 'level201n', MW, MH, map, rand: R, LR: 3, fogK: .012, eye: .5, fog: [16, 15, 14], sky: [4, 4, 4], skyLow: [4, 4, 4], ambient: .3, damp: 0, lightRadius: 4, lightPower: 1.1, wallVarRate: [2, 2], ceilStainRate: 0,
    tex: { walls: [T.marbW], floor: T.bed, floors: [T.bed], ceil: [T.black], light: T.black, deadLight: T.black, doors: {} }, panelFn: (x, y) => lamps[at(x, y)] ? 2 : 0,
  });
  for (const h of L21.HALLS) l20Dim(w, 66, h.y0, X1, h.y1, L21_STYLE[h.k].amb); l20Dim(w, CO0, 2, 66, 71, 1.25); l20Dim(w, X1, 0, MW, MH, .26);
  for (const [a, b] of L21.PITS) l20Dim(w, 66, a, X1, b, .72);
  w.noCeil = true; w.boxFar = 40; w.boxMin = 2.2; Object.assign(w, { boxes, sprites, base: boxes, boards, clocks, gates, faceTex });
  w.at = { up: { x: 57.2, y: 47.5, a: 0 }, seat: { x: 74, y: 48.2, a: 0 }, z: { x: 70, y: 62.5, a: 0 } }; w.spawn = w.at.up;
  return w;
}
