// ---------- Level ZH 336（暇道）の地形 ----------
// ・町（town）：5 つの広大な公園と、汚れた建物の区画が、道で碁盤の目に仕切られている。いつも真夜中（ごくまれに昼）
//   公園の道には物が落ちている。病院・郵便局・商店は、どれも閉まっている。動いているのは自動販売機だけ
// ・農地（farm）：東のきれいなコンクリートの道が、だんだん細くなって消え、果ての無い畑になる（30 マスごとに同じ並び。気づかれずに戻す）
// ・山（mount）：カッツ・ヒマラヤ山脈の 3 号山。高さの地図の上を歩く
const Z6 = { MW: 132, MH: 102, COL: [[4, 44], [47, 87], [90, 128]], ROW: [[4, 34], [37, 67], [70, 98]], PARK: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], FY: 52, FW: 170, FH: 70, FC: 35, PER: 30, HM: [64, 120] };
const Z6_CARD = (v, x, y, h, w, t, more) => { const c = { x, y, z: -.03, h, w, t, k: 1, f: ((x * 13 + y * 7) | 0) % 2 === 0, far: 44, ...more }; v.cards.push(c); return c; };
const z6Flat = (MW, MH) => ({ N: 1, w: MW, h: MH, hm: new Float32Array(MW * MH).fill(-1), rgb: new Uint8Array(3), cards: [], pano: Z6T.pano });   // 起伏の無い所
// 明るさを焼く：真夜中の弱い光＋街灯。w.lamps：[x, y, 強さ]
function z6Light(w, amb) {
  const N = w.LR, R = 11; w.lmap.fill(amb); for (const [x, y, p] of w.lamps) for (let j = Math.max(0, (y - R) * N | 0); j < Math.min(w.LH, (y + R) * N); j++) for (let i = Math.max(0, (x - R) * N | 0); i < Math.min(w.LW, (x + R) * N); i++) { const q = (((i + .5) / N - x) ** 2 + ((j + .5) / N - y) ** 2), e = 1 - q / (R * R); if (e > 0) w.lmap[j * w.LW + i] += p * e * e / (1 + q * .16); }
  w.fmap.set(w.lmap); for (const b of w.boxes) if (b.lit) b.L = z6L(w, b.lit[0], b.lit[1]) * (b.dim || .8);
  for (const c of w.vale.cards) { const k = z6L(w, c.x, c.y); c.k *= Math.min(1.25, k * 1.05); }
}
const z6L = (w, x, y) => sampleL(w, w.lmap, Math.max(.1, Math.min(w.MW - .1, x)), Math.max(.1, Math.min(w.MH - .1, y)));
function z6World(o, v, K, lamps, amb, day) {
  const T = Z6T, w = createWorld({ LR: 3, eye: .5, damp: 0, ambient: .1, lightRadius: 1, wallVarRate: [1, 1], ceilStainRate: 0, fog: day ? [150, 166, 176] : [7, 9, 14], sky: day ? [150, 184, 214] : [5, 8, 18], skyLow: day ? [206, 214, 214] : [14, 18, 28], panelFn: () => 0, tex: { walls: [T.dark], floor: T.grass, floors: [T.grass, T.pave, T.road, T.clean, T.leaf, T.soil], ceil: [T.dark], light: T.dark, deadLight: T.dark, doors: {} }, ...o });
  Object.assign(w, { noCeil: true, vale: v, boxes: K.boxes, sprites: K.sprites, lamps, day, boxFar: 40, boxMin: 2.2, items: [] }); return w;
}
// 街灯。on が偽なら消えている
function z6Lamp(K, lamps, x, y, on = true, p = 1.35) {
  const { BOX } = K, d = { col: [70, 74, 76], far: 50 }; BOX(x - .055, y - .055, x + .055, y + .055, 0, .16, { ...d, solid: true }); BOX(x - .022, y - .022, x + .022, y + .022, .16, 1.42, d); BOX(x - .1, y - .1, x + .1, y + .1, 1.55, 1.58, d);
  BOX(x - .07, y - .07, x + .07, y + .07, 1.42, 1.55, on ? { col: [244, 250, 255], emit: 1.5, far: 90 } : { col: [70, 74, 78], far: 40 }); if (on) lamps.push([x, y, p]);
}
function z6Bench(K, x, y, s) {             // s：座る向き（y）
  const { BOX, use } = K, w = { tex: l53Wood, far: 30 }, i = { col: [40, 42, 44], far: 20 }, B = (a, b, p, q, z0, z1, o) => BOX(x + a, Math.min(y + s * p, y + s * q), x + b, Math.max(y + s * p, y + s * q), z0, z1, o);
  for (const p of [.06, .14, .22]) B(-.38, .38, p, p + .06, .14, .155, w); for (const z of [.2, .26, .32]) B(-.38, .38, 0, .02, z, z + .045, w); for (const a of [-.34, .32]) { B(a, a + .02, 0, .02, 0, .36, i); B(a, a + .02, .26, .28, 0, .14, i); B(a, a + .02, 0, .28, .12, .14, i); B(a, a + .02, .02, .28, .21, .225, i); } B(-.38, .38, 0, .28, 0, .01, { ...i, solid: true, hidden: true }); use(x, y + s * .2, 'z6bench', { sx: x, sy: y + s * .42, sa: s * Math.PI / 2 });
}
// 建物：箱の面に、外壁の絵を 1 枚ずつ貼る。face(s, k)：s 面（n s w e）の k 枚目の絵
function z6House(K, x0, y0, x1, y1, z, face, o = {}) {
  const { BOX } = K, T = Z6T, st = o.st || .95, far = 56; BOX(x0, y0, x1, y1, 0, z, { col: [66, 62, 56], solid: true, far, lit: [(x0 + x1) / 2, y1 + .8], dim: .5 });
  for (const [s, a, b, at, hz] of [['n', x0, x1, y0, 1], ['s', x0, x1, y1, 1], ['w', y0, y1, x0, 0], ['e', y0, y1, x1, 0]]) { const n = Math.max(1, Math.round((b - a) / (o.w || 2))), d = (b - a) / n, g = s === 'n' || s === 'w' ? -.03 : .03; for (let k = 0; k < n; k++) for (let q = 0; q * st < z - .1; q++) { const p = a + k * d, t = face(s, k, q, n); BOX(...(hz ? [p, Math.min(at, at + g), p + d, Math.max(at, at + g)] : [Math.min(at, at + g), p, Math.max(at, at + g), p + d]), q * st, Math.min(z, (q + 1) * st), { tex: t, fit: true, far, lit: hz ? [p + d / 2, at + g * 25] : [at + g * 25, p + d / 2] }); } }
  if (o.gable) for (let k = 0; k < 6; k++) { const q = (y1 - y0) / 2 * k / 6; BOX(x0 - .12, y0 - .12 + q, x1 + .12, y1 + .12 - q, z + k * .11, z + k * .11 + .12, { col: [70 - k * 2, 56 - k * 2, 50], far, lit: [(x0 + x1) / 2, y1 + 1], dim: .7 }); }
  else BOX(x0 - .06, y0 - .06, x1 + .06, y1 + .06, z, z + .09, { col: [92, 88, 80], far, lit: [(x0 + x1) / 2, y1 + 1], dim: .8 });
}
function z6Item(w, K, x, y, kind, z = 0) {     // 道に落ちている物
  const { BOX } = K, bs = { water: () => [BOX(x - .035, y - .035, x + .035, y + .035, z, z + .13, { col: [214, 196, 150] }), BOX(x - .02, y - .02, x + .02, y + .02, z + .13, z + .16, { col: [70, 110, 160] })], food: () => [BOX(x - .06, y - .045, x + .06, y + .045, z, z + .05, { col: [190, 120, 60] })], cell: () => [BOX(x - .05, y - .03, x + .05, y + .03, z, z + .04, { col: [60, 130, 90] }), BOX(x + .05, y - .015, x + .06, y + .015, z + .01, z + .03, { col: [200, 200, 200] })], note: () => [BOX(x - .08, y - .06, x + .08, y + .06, z + .002, z + .006, { col: [214, 208, 188] })] }[kind]();
  const s = K.use(x, y, 'z6item', { kind }); s.bs = bs; w.items.push(s); return s;
}
// ================= 町と公園 =================
function buildZh336(seed) {
  const T = z6Tex(), R = mulberry32(seed), { MW, MH, COL, ROW } = Z6, map = new Uint8Array(MW * MH), fl = new Uint8Array(MW * MH), K = l20Kit(), { BOX, use } = K, lamps = [], v = z6Flat(MW, MH), day = !MP.active && R() < .025;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x; if (!x || !y || x === MW - 1 || y === MH - 1) map[i] = T_WALL; const c = COL.findIndex(q => x >= q[0] && x < q[1]), r = ROW.findIndex(q => y >= q[0] && y < q[1]); fl[i] = c < 0 || r < 0 ? 2 : (c + r) % 2 ? 2 : R() < .3 ? 4 : 0; }
  const paint = (x0, y0, x1, y1, k) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) fl[y * MW + x] = k; }, spots = [];
  const tree = (x, y, h = 3.5 + R() * 1.9) => { Z6_CARD(v, x, y, h, h * .77, T.tree[(R() * 4) | 0], { k: .8 + R() * .35 }); BOX(x - .09, y - .09, x + .09, y + .09, 0, 1, { col: [40, 34, 28], solid: true, hidden: true }); };
  // ---- 公園 ----
  Z6.PARK.forEach(([c, r], kind) => {
    const [x0, x1] = COL[c], [y0, y1] = ROW[r], mx = (x0 + x1) >> 1, my = r === 1 ? Z6.FY : (y0 + y1) >> 1; paint(x0, my - 1, x1, my + 1, 1); paint(mx - 1, y0, mx + 1, y1, 1); paint(mx - 4, my - 4, mx + 4, my + 4, 1);
    const cb = (a, b, p, q) => BOX(a, b, p, q, 0, .035, { tex: T.curb, map: true, far: 36 }); for (const s of [-1, 1]) { for (const [a, b] of [[x0, mx - 4], [mx + 4, x1]]) cb(a, my + s - .04, b, my + s + .04); for (const [a, b] of [[y0, my - 4], [my + 4, y1]]) cb(mx + s - .04, a, mx + s + .04, b); for (const q of [-1, 1]) { cb(q < 0 ? mx - 4 : mx + 1, my + s * 4 - .04, q < 0 ? mx - 1 : mx + 4, my + s * 4 + .04); cb(mx + s * 4 - .04, q < 0 ? my - 4 : my + 1, mx + s * 4 + .04, q < 0 ? my - 1 : my + 4); } }
    // 街灯とベンチ：道に沿って。消えている街灯もある
    let n = 0; for (let x = x0 + 4; x < x1; x += 10.5) { if (Math.abs(x - mx) < 4.5) continue; const on = kind === 2 || R() < .8; z6Lamp(K, lamps, x, my - 1.25, on); z6Bench(K, x - 1.5, my - 1.45, 1); if (n++ & 1) z6Bench(K, x + 3, my + 1.45, -1); } for (let y = y0 + 4; y < y1; y += 9.5) if (Math.abs(y - my) > 5) { z6Lamp(K, lamps, mx + 1.25, y, R() < .72); spots.push([mx, y + 3]); }
    for (const [a, b] of [[-3.6, -3.6], [3.6, 3.6]]) z6Lamp(K, lamps, mx + a, my + b, true, 1.1);
    for (let k = 0; k < 5; k++) spots.push([x0 + 3 + R() * (x1 - x0 - 6), my + (R() - .5) * 1.2]);
    const stone = (a, b, c, d, z0, z1, o) => BOX(mx + a, my + b, mx + c, my + d, z0, z1, { tex: T.rock, ...o }), iron = { col: [128, 60, 48] };
    if (kind === 0) { for (const [a, b, c, d] of [[-1.7, -1.7, 1.7, -1.4], [-1.7, 1.4, 1.7, 1.7], [-1.7, -1.4, -1.4, 1.4], [1.4, -1.4, 1.7, 1.4]]) stone(a, b, c, d, 0, .2, { solid: true }); stone(-1.4, -1.4, 1.4, 1.4, 0, .03, { map: true }); stone(-.22, -.22, .22, .22, 0, .6, { solid: true }); stone(-.6, -.6, .6, .6, .6, .68); stone(-.1, -.1, .1, .1, .68, .95); use(mx, my + 1.6, 'z6fount'); }   // 涸れた噴水
    else if (kind === 1) { for (const a of [-2, 0]) for (const b of [-.5, .5]) BOX(mx + a - .03, my + b - .03, mx + a + .03, my + b + .03, 0, .9, { ...iron, solid: true }); BOX(mx - 2, my - .02, mx, my + .02, .87, .91, iron); for (const a of [-1.5, -.6]) { for (const e of [-.1, .1]) BOX(mx + a + e - .006, my - .006, mx + a + e + .006, my + .006, .2, .88, { col: [120, 120, 120] }); BOX(mx + a - .12, my - .06, mx + a + .12, my + .06, .18, .2, { tex: l53Wood }); } for (let k = 0; k < 9; k++) BOX(mx + 1 + k * .17, my - .2, mx + 1.17 + k * .17, my + .2, .62 - k * .07, .66 - k * .07, { col: [170, 176, 180], solid: k < 6 }); for (const b of [-.2, .2]) BOX(mx + .95, my + b - .02, mx + 1, my + b + .02, 0, .95, iron); use(mx - 1, my + .4, 'z6swing'); }   // ブランコとすべり台
    else if (kind === 2) { stone(-.5, -.5, .5, .5, 0, .3, { solid: true }); stone(-.34, -.34, .34, .34, .3, .42); BOX(mx - .06, my - .06, mx + .06, my + .06, .42, 1.7, { col: [54, 56, 58], far: 60 }); w6Clock.length = 0; for (const [a, b, c, d] of [[-.24, .07, .24, .09], [-.24, -.09, .24, -.07], [-.09, -.24, -.07, .24], [.07, -.24, .09, .24]]) w6Clock.push(BOX(mx + a, my + b, mx + c, my + d, 1.7, 2.18, { tex: l20ClockTex(194), fit: true, far: 60, emit: .7 })); BOX(mx - .07, my - .07, mx + .07, my + .07, 1.7, 2.2, { col: [54, 56, 58] }); use(mx, my + .6, 'z6clock'); }   // 時計塔
    else if (kind === 3) { BOX(mx + 6, my + 4, mx + 15, my + 10.5, 0, .012, { col: [12, 20, 30], far: 60, L: .5 }); for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283, x = mx + 10.5 + Math.cos(a) * 4.7, y = my + 7.2 + Math.sin(a) * 3.4, s = .16 + R() * .2; BOX(x - s, y - s, x + s, y + s, 0, .1 + R() * .12, { tex: T.rock, solid: true, far: 30 }); } use(mx + 6.4, my + 4.6, 'z6pond'); }   // 池
    else { for (let k = 0; k < 6; k++) { const a = k * 1.0472, x = mx + Math.cos(a) * 1.7, y = my + Math.sin(a) * 1.7; BOX(x - .05, y - .05, x + .05, y + .05, 0, 1.1, { tex: l53Wood, solid: true }); } for (let k = 0; k < 6; k++) { const s = 2.1 - k * .33; BOX(mx - s, my - s * .9, mx + s, my + s * .9, 1.1 + k * .1, 1.21 + k * .1, { col: [84 - k * 3, 58 - k * 2, 48], far: 50 }); } BOX(mx - .3, my - .3, mx + .3, my + .3, 0, .24, { tex: l53Wood, solid: true }); }   // あずまや
    const pond = (x, y) => kind === 3 && Math.hypot((x - mx - 10.5) / 5.6, (y - my - 7.2) / 4.3) < 1; const put = [];
    for (let k = 0; k < 400 && put.length < 52; k++) { const x = x0 + 1 + R() * (x1 - x0 - 2), y = y0 + 1 + R() * (y1 - y0 - 2); if (Math.abs(x - mx) < 2.1 || Math.abs(y - my) < 2.3 || Math.max(Math.abs(x - mx), Math.abs(y - my)) < 5.4 || pond(x, y) || put.some(p => Math.hypot(p[0] - x, p[1] - y) < 2.3)) continue; put.push([x, y]); tree(x, y); }
    for (let k = 0; k < 26; k++) { const x = x0 + 1 + R() * (x1 - x0 - 2), y = y0 + 1 + R() * (y1 - y0 - 2); if (Math.abs(x - mx) < 1.7 || Math.abs(y - my) < 2 || Math.max(Math.abs(x - mx), Math.abs(y - my)) < 4.6 || pond(x, y)) continue; const h = .3 + R() * .35; Z6_CARD(v, x, y, h, h * 1.8, T.bush, { k: .9, far: 26 }); }
  });
  // ---- 道の街灯 ----
  for (const y of [35.5, 68.5]) for (let x = 10; x < 128; x += 15) z6Lamp(K, lamps, x, y + (x % 2 ? 1.3 : -1.3), R() < .6, 1); for (const x of [45.5, 88.5]) for (let y = 12; y < 98; y += 17) z6Lamp(K, lamps, x + 1.3, y, R() < .6, 1);
  // ---- 町の建物 ----
  const flat = () => { const t = T.flat[(R() * 4) | 0]; return () => t; }, shop = f => (s, k) => s === f ? T.shut[(k + (seed & 7)) % 6] : T.flat[3];
  const vend = (x, y, s) => { BOX(x - .17, y - .13, x + .17, y + .13, 0, .6, { col: [40, 92, 150], solid: true, lit: [x, y + s] }); BOX(x - .16, Math.min(y + s * .13, y + s * .14), x + .16, Math.max(y + s * .13, y + s * .14), .03, .58, { tex: T.vend, fit: true, far: 50 }); lamps.push([x, y + s * .5, .5]); use(x, y + s * .15, 'z6vend'); };
  // 北：病院と商店
  z6House(K, 57, 9, 77, 18, 2.7, () => T.hosp, { st: .9 }); BOX(64, 18.03, 70, 18.1, 2.1, 2.65, { tex: T.sHosp, fit: true, far: 60 }); BOX(65.5, 18, 68.5, 19.4, .95, 1.02, { col: [140, 140, 134] }); BOX(66, 18.04, 68, 18.07, 0, .9, { tex: T.shutH, fit: true, lit: [67, 19] }); use(67, 18.2, 'z6hosp'); z6House(K, 49, 27, 63.2, 30.5, .95, shop('s')); z6House(K, 71, 27, 85.2, 30.5, .95, shop('s')); z6House(K, 49, 9, 54, 16, 3.8, flat(), { st: 1.9 }); z6House(K, 80.5, 9, 85.5, 16, 3.8, flat(), { st: 1.9 }); vend(64.2, 30, 1);
  // 西：郵便局と、閉まった売店
  z6House(K, 12, 42, 22, 48, 1.2, () => T.post, { st: 1.2 }); BOX(16.1, 48.03, 17.9, 48.09, .9, 1.42, { tex: T.sPost, fit: true, far: 50 }); BOX(16.4, 48.04, 17.6, 48.07, 0, .85, { tex: T.shutH, fit: true, lit: [17, 49] }); use(17, 48.2, 'z6post'); z6House(K, 27, 41, 41, 45, .95, shop('s')); z6House(K, 8, 58, 14, 64, 3.8, flat(), { st: 1.9 }); z6House(K, 18, 59, 24, 64, 1.9, flat(), { st: 1.9 });
  BOX(33, 57, 36, 59, 0, .95, { col: [150, 142, 120], solid: true, lit: [34.5, 60] }); BOX(33, 59, 36, 59.03, 0, .95, { tex: T.shutK, fit: true, rep: 2, lit: [34.5, 60] }); BOX(32.8, 56.8, 36.2, 59.5, .95, 1.02, { col: [150, 120, 50] }); BOX(33.2, 59.5, 35.8, 59.53, .98, 1.2, { tex: T.sKiosk, fit: true, far: 50, lit: [34.5, 60] }); use(34.5, 59.1, 'z6kiosk'); z6Lamp(K, lamps, 31.6, 60, true, 1.1); vend(36.9, 58.8, 1);
  // 南：商店と集合住宅
  z6House(K, 49, 72, 63.2, 75.5, .95, shop('n')); z6House(K, 70, 72, 84.2, 75.5, .95, shop('n')); for (const x of [50, 60, 70, 80]) z6House(K, x, 84, x + 5, 91, 3.8, flat(), { st: 1.9 }); vend(66, 73, -1);
  // 東：住宅。1 軒だけ、扉に「258258」と書かれた 2 階建てがある
  const hs = [[93, 40], [101, 40], [109, 40], [117, 40], [93, 59], [101, 59], [109, 59], [117, 59]], sp = 4 + ((R() * 4) | 0); hs.forEach(([x, y], k) => { const two = k === sp || R() < .4, z = two ? 1.9 : .95; z6House(K, x, y, x + 5.4, y + 4.6, z, () => T.house, { w: 1.8, gable: true }); const f = k > 3 ? y : y + 4.6, s = k > 3 ? -1 : 1, X = x + 2.7; if (k === sp) { BOX(X - .32, Math.min(f, f + s * .05), X + .32, Math.max(f, f + s * .05), 0, .82, { tex: T.door, fit: true, far: 50, lit: [X, f + s] }); use(X, f + s * .1, 'z6door'); z6Lamp(K, lamps, X + 1.4, f + s * 1.4, true, 1.1); } else BOX(X - .32, Math.min(f, f + s * .05), X + .32, Math.max(f, f + s * .05), 0, .82, { col: [84, 62, 44], lit: [X, f + s] }); });
  // 町なかの、わずかな木は、大きな建物のまわりにだけある
  for (const [x, y] of [[55.6, 20], [78.5, 20], [59, 21], [75, 21], [10.5, 44], [23.8, 47], [57, 82], [77, 82]]) tree(x, y, 3 + R());
  // ---- 東へのびる、きれいなコンクリートの道 → 農地 / 北の登山口 / 西の、町を出る道 ----
  paint(90, Z6.FY - 1, MW - 1, Z6.FY + 1, 3); z6Lamp(K, lamps, 126, Z6.FY - 1.4, true, 1); use(130.4, Z6.FY, 'z6farm'); const post = (x, y, l1, l2) => { BOX(x - .03, y - .03, x + .03, y + .03, 0, .75, { col: [90, 92, 92], solid: true }); return l53Draw(l53Flat(40, 78, 66, 4), c => l20Text(c, [[l1, 64, 46, 48, '#eef2e0', 120, .5], [l2, 64, 96, 34, '#d8e0c8', 120, .5]]), () => 46); };
  BOX(129.6, 50.25, 129.64, 51.15, .5, .8, { tex: post(129.62, 50.3, '農 地', '→ この先'), fit: true }); BOX(65.6, 1.3, 66.8, 1.34, .5, .82, { tex: post(66.2, 1.28, '3 号山 登山口', 'カッツ・ヒマラヤ山脈'), fit: true }); z6Lamp(K, lamps, 68, 1.6, true, 1); use(67.2, 1.2, 'z6mount'); for (let k = 0; k < 3; k++) BOX(66.9, 1 - k * .01, 67.9, 1.3 - k * .1, 0, .05 + k * .05, { tex: T.rock });
  if (l20Has('Level ZH 336.1', 'Level 68')) { BOX(1.02, 50, 1.06, 51.2, .5, .82, { tex: post(.98, 50.6, '町の出口', '……どこまでも道'), fit: true }); use(1.2, 52, 'z6out'); } z6Lamp(K, lamps, 1.8, 49, true, 1);
  // 地図の端は、暗い木立
  for (let k = 0; k < 150; k++) { const q = R() * 4 | 0, a = R(); tree(q < 2 ? 1 + a * (MW - 2) : q === 2 ? -1.2 - R() * 3 : MW + 1 + R() * 3, q === 0 ? -1.2 - R() * 3 : q === 1 ? MH + 1 + R() * 3 : a * MH); }
  const w = z6World({ name: 'level336', MW, MH, map, rand: R, fogK: day ? .012 : .034, floorVarFn: (x, y) => fl[y * MW + x] }, v, K, lamps, day ? .82 : .27, day);
  const kinds = ['water', 'food', 'cell', 'note', 'water', 'food']; spots.sort(() => R() - .5).slice(0, 20).forEach(([x, y], k) => z6Item(w, K, x, y, kinds[k % 6])); for (let k = 0; k < 4; k++) z6Item(w, K, 48 + R() * 38, 35 + R() * .8, kinds[k]);
  z6Light(w, day ? .82 : .27); v.vlSky = z6Sky(false); w.zone = 'town'; w.shade = { x: -9, y: -9, w: .42, h: .86, tex: z6Shade, hidden: true }; w.sprites.push(w.shade);
  w.at = { park: { x: 49.4, y: 52.1, a: 0 }, town: { x: 45.5, y: 35.5, a: .5 }, farm: { x: 128.4, y: 52, a: Math.PI }, mount: { x: 67.2, y: 2.4, a: Math.PI / 2 }, door: { x: 45.5, y: 52, a: 0 } }; w.spawn = w.at.park; return w;
}
const w6Clock = [];
const z6Shade = makeSprite((x, y) => { const dx = Math.abs(x - 32), n = Math.sin(y * .9 + x) * 1.2; if (Math.hypot(dx, (y - 9) * .9) < 6 + n * .3) return [3, 3, 5]; if (y > 14 && y < 63 && dx < 5 + Math.min(6, (y - 14) * .35) + n) return [3, 3, 5]; return null; });

// ================= 農地 =================
function buildZh336Farm(seed) {
  const T = z6Tex(), R = mulberry32(seed + 9), { FW: MW, FH: MH, FC, PER } = Z6, map = new Uint8Array(MW * MH), K = l20Kit(), { BOX, use } = K, lamps = [], v = z6Flat(MW, MH), hw = x => Math.max(0, 1.3 * (1 - (x - 14) / 64)); for (let i = 0; i < MW * MH; i++) { const x = i % MW, y = (i / MW) | 0; if (!x || !y || x === MW - 1 || y === MH - 1) map[i] = T_WALL; }
  for (let x = 1; x < 78; x += .75) { const h = hw(x) + (x > 30 ? (R() - .5) * .07 : 0); if (h > .04) BOX(x, FC - h, x + .75, FC + h, 0, .012, { tex: T.clean.near, map: true, far: 70 }); }
  for (const [x, on] of [[6, 1], [19, 1], [33, 1], [48, 1], [62, 0]]) z6Lamp(K, lamps, x, FC - hw(x) - .5, !!on, 1.2);
  // 作物：列ごとに植わっている。80 から先は 30 × 20 マスごとの繰り返し
  const plant = (x, y, r) => { const corn = Math.floor(y / 5) % 2 === 0, h = corn ? .4 + r() * .2 : .15 + r() * .07; return [corn ? T.corn[(r() * 2) | 0] : T.cab, h, corn ? h * .62 : h * 1.7]; }, put = (x, y, p, k) => Z6_CARD(v, x, y, p[1], p[2], p[0], { k, far: p[0] === T.cab ? 15 : 24 });
  for (let y = 1; y < MH; y += .95) for (let x = 20; x < 80; x += .8) if (R() < Math.min(.95, (x - 18) / 26) && Math.abs(y - FC) > hw(x) + .35 && Math.abs(y - FC) < 26) put(x + R() * .3, y + R() * .15, plant(x, y, R), .8 + R() * .3);
  for (let y = .5; y < 20; y += 1) for (let x = 0; x < PER; x += .8) { const p = plant(x, y, R), a = R() * .3, b = R() * .15, k = .8 + R() * .3; for (let X = 80; X < MW; X += PER) for (let Y = 0; Y < MH; Y += 20) if (X + x < MW && Y + y < MH) put(X + x + a, Y + y + b, p, k); }
  // トラクター・かかし・鉄板の小屋
  const tr = (x, y) => { const c = { col: [150, 46, 34] }, k = { col: [26, 26, 28] }, B = (a, b, p, q, z0, z1, o) => BOX(x + a, y + b, x + p, y + q, z0, z1, o); B(-.2, -.18, .7, .18, .24, .46, { ...c, solid: true }); B(-.55, -.3, -.15, .3, .3, .42, c); for (const s of [-1, 1]) { for (const [d, z0, z1] of [[.3, .06, .54], [.22, 0, .6]]) B(-.4 - d, s > 0 ? .3 : -.44, -.4 + d, s > 0 ? .44 : -.3, z0, z1, k); B(.4, s > 0 ? .2 : -.3, .64, s > 0 ? .3 : -.2, 0, .24, k); } B(-.5, -.12, -.24, .12, .42, .48, k); B(-.56, -.12, -.5, .12, .42, .66, k); for (const s of [-.27, .25]) for (const a of [-.6, -.06]) B(a, s, a + .02, s + .02, .42, .98, k); B(-.64, -.32, 0, .32, .98, 1.02, c); B(.4, -.02, .44, .02, .46, .74, k); use(x, y + .5, 'z6tractor'); use(x, y - .5, 'z6tractor'); };
  const scare = (x, y) => { const s = { col: [150, 120, 70] }; BOX(x - .015, y - .015, x + .015, y + .015, 0, .62, { tex: l53Wood, solid: true }); BOX(x - .015, y - .3, x + .015, y + .3, .42, .45, { tex: l53Wood }); BOX(x - .05, y - .11, x + .05, y + .11, .24, .47, { col: [92, 60, 52] }); for (const e of [-1, 1]) BOX(x - .035, y + e * .19 - .08, x + .035, y + e * .19 + .08, .39, .47, { col: [92, 60, 52] }); BOX(x - .055, y - .055, x + .055, y + .055, .5, .63, s); BOX(x - .1, y - .1, x + .1, y + .1, .62, .64, s); BOX(x - .05, y - .05, x + .05, y + .05, .64, .71, s); use(x, y, 'z6scare'); };
  tr(27, FC + 3.2); tr(58, FC - 4); scare(24, FC - 3); scare(40, FC + 3); scare(52, FC - 2.4); scare(70, FC + 1.6); for (const [x, y] of [[36, FC - 6], [46, FC + 6.5]]) { for (const b of z6Shack(x, y, 1)) K.boxes.push(b); use(x, y + (y < FC ? 1.15 : -1.15), 'z6shack'); }
  // 80 から先にも、30 マスごとに、かかしが立っている
  for (const X of [92, 122, 152]) for (const y of [15, 35, 55]) scare(X, y + 1.5);
  const w = z6World({ name: 'level336f', MW, MH, map, rand: R, LR: 2, fogK: .05, floorVarFn: (x, y) => x < 20 ? (x < 10 ? 0 : 4) : 5 }, v, K, lamps, .46, false); w.fog = [10, 13, 20]; z6Light(w, .46); v.vlSky = z6Sky(false); w.zone = 'farm'; w.base = w.boxes; w.big = []; use(1.3, FC, 'z6back'); w.at = { farm: { x: 3, y: FC, a: 0 } }; w.spawn = w.at.farm; return w;
}
// 鉄板の小屋。s：大きさ（果ての無い畑では、見るたびに違う）
function z6Shack(x, y, s) {
  const T = Z6T, o = [], B = (a, b, c, d, z0, z1, q) => o.push({ x0: x + a * s, y0: y + b * s, x1: x + c * s, y1: y + d * s, z0: z0 * s, z1: z1 * s, far: 30 + s * 6, lit: null, L: .34, ...q });
  B(-1.2, -.9, 1.2, .9, 0, .82, { tex: T.tin, solid: true }); B(-1.32, -1, 1.32, 1, .82, .88, { tex: T.tin }); B(-1.32, -.5, 1.32, .5, .88, .94, { tex: T.tin }); for (const q of [-1, 1]) { B(-.28, q > 0 ? .9 : -.93, .28, q > 0 ? .93 : -.9, 0, .66, { col: [54, 48, 42] }); B(.6, q > 0 ? .9 : -.92, 1, q > 0 ? .92 : -.9, .34, .6, { col: [14, 18, 24] }); } return o;
}
// ================= 3 号山 =================
const z6Px = y => 32 + 8 * Math.sin(y / 15) + 2.6 * Math.sin(y / 6.1), Z6_TOP = [z6Px(16), 16];
function z6HeightFn(seed) {
  const n = vlNoise(seed + 3), sm = l20Sm; return (x, y) => {
    const hp = 14 * sm(0, 1, (113 - y) / 92) + .02, d = x - z6Px(y), a = Math.max(0, Math.abs(d) - 1.15), m = n(x * .35, y * .35), m2 = n(x * 1.3, y * 1.3), top = 1 - sm(20, 34, y), pl = Math.hypot(x - Z6_TOP[0], y - Z6_TOP[1]);
    let h = d < 0 ? hp + a * (1.5 * (1 - top) - 1.3 * top) * (.6 + m * .8) : hp - a * 1.35 * (.6 + m * .8); h += Math.min(1, a) * (m2 - .5) * .8; if (pl < 6) { const q = sm(4.4, 6, pl); h = 14.02 * (1 - q) + h * q; } return Math.max(.3, h + .3 + n(x * 3, y * 3) * .03);   // 下の平らな床が透けないように、少し持ち上げる
  };
}
function buildZh336Mount(seed) {
  const T = z6Tex(), R = mulberry32(seed + 21), [MW, MH] = Z6.HM, map = new Uint8Array(MW * MH), K = l20Kit(), { BOX, use } = K, lamps = [], hf = z6HeightFn(seed), N = 6, W0 = MW * N, H0 = MH * N, hm = new Float32Array(W0 * H0), rgb = new Uint8Array(W0 * H0 * 3), n = vlNoise(seed + 40);
  for (let i = 0; i < MW * MH; i++) { const x = i % MW, y = (i / MW) | 0; if (!x || !y || x === MW - 1 || y === MH - 1) map[i] = T_WALL; } for (let j = 0; j < H0; j++) for (let i = 0; i < W0; i++) hm[j * W0 + i] = hf((i + .5) / N, (j + .5) / N);
  for (let j = 0; j < H0; j++) for (let i = 0; i < W0; i++) { const k = j * W0 + i, x = (i + .5) / N, y = (j + .5) / N, h = hm[k], e = hm[j * W0 + Math.min(W0 - 1, i + 1)] - h, g = hm[Math.min(H0 - 1, j + 1) * W0 + i] - h, st = Math.hypot(e, g) * N, v = n(x * .9, y * .9) * .6 + n(x * 4, y * 4) * .4, sn = Math.max(0, Math.min(1, (h - 4.5 - v * 3) * .8 - Math.max(0, st - 1.1) * .9)), lt = Math.max(.35, Math.min(1.5, .95 - e * 2.2 + g * .8)) * (.4 + v * .28); for (let z = 0; z < 3; z++) rgb[k * 3 + z] = Math.min(255, ([106, 104, 106][z] * (1 - sn) + [196, 212, 246][z] * sn) * lt); }
  const v = { N, w: W0, h: H0, hm, rgb, cards: [], pano: T.panoTop }, Hh = (x, y) => vlH(v, x, y), at = (x, y, id, o) => use(x, y, id, o);
  // 道しるべの杭と、反射板
  for (let y = 108; y > 24; y -= 7) { const x = z6Px(y) + 1.05, z = Hh(x, y); BOX(x - .025, y - .025, x + .025, y + .025, z - .1, z + .4, { col: [120, 96, 70], L: .5, far: 40 }); BOX(x - .035, y - .035, x + .035, y + .035, z + .3, z + .35, { col: [255, 176, 70], emit: .9, far: 40 }); }
  const board = (x, y, l1, l2) => { const z = Hh(x, y); BOX(x - .02, y - .02, x + .02, y + .02, z, z + .6, { col: [110, 90, 66] }); BOX(x - .4, y + .02, x + .4, y + .04, z + .34, z + .62, { tex: l53Draw(l53Flat(96, 74, 50, 8), c => l20Text(c, [[l1, 64, 44, 46, '#f0e8d0', 120, .5], [l2, 64, 94, 32, '#e0d8bc', 120, .5]]), () => 60), fit: true }); };
  board(z6Px(107) - .8, 107, 'カッツ・ヒマラヤ', '3 号山　約 30 km'); board(Z6_TOP[0], Z6_TOP[1] - 3.4, '3 号山 頂', '重力が弱いので、足もとに注意');
  const cy = 62, cx = z6Px(cy) - 1.35, cz = Hh(z6Px(cy) - .6, cy); BOX(cx - .5, cy - .5, cx + .08, cy + .5, cz - .1, cz + 1.1, { tex: T.rock, L: .3 }); BOX(cx + .08, cy - .5, cx + .1, cy + .5, cz, cz + .95, { tex: T.thin, fit: true }); at(cx + .1, cy, 'z6fall');   // 透けて見える岩肌の奥は、黄色い
  at(z6Px(42), 42, 'z6snow'); at(z6Px(30), 30, 'z6snow'); at(Z6_TOP[0] + Math.cos(Z6_SUN[0]) * 3.9, Z6_TOP[1] + Math.sin(Z6_SUN[0]) * 3.9, 'z6sun'); if (l20Has('Level ZH 337')) at(Z6_TOP[0] + Math.cos(Z6_BED[0]) * 3.9, Z6_TOP[1] + Math.sin(Z6_BED[0]) * 3.9, 'z6bed'); at(z6Px(112), 112.2, 'z6down');
  const w = z6World({ name: 'level336m', MW, MH, map, rand: R, LR: 1, fogK: .014, fog: [10, 13, 22] }, v, K, lamps, .3, false); w.lmap.fill(.3); w.fmap.fill(.2); v.vlSky = z6Sky(true); w.zone = 'mount'; w.at = { mount: { x: z6Px(110), y: 110, a: -Math.PI / 2 } }; w.spawn = w.at.mount; return w;
}
