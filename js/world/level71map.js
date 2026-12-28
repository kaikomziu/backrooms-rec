// ---------- Level 71（Void Basement：奈落の地下室）の地形 ----------
// ・打ちっ放しのコンクリートの、果ての無い地下室。柱も仕切りも無い。あるのは、どこまでも続く 1 枚の壁だけ
// ・横（x）は V71.P マスで一周する。奥（y）は V71.Q マスごとに同じ地形をくり返し、何回奥へ進んだか（v71.deep）を数える
//   地図の端のまわりにも同じ物の写しを置くので、つなぎ目は見えない（移すのは js/game/level71.js の v71Wrap）
// ・階段は壁の中の縦穴。目が天井より高いあいだは、マス目の床・天井・壁を描かず、部品だけを描く（w.base71.on。v71Clear）
// ・明かりは無い。光るのは、先に来た人の残したランタン・階段の上の電球・カメラのライトだけ
const V71 = { P: 160, M: 40, Q: 64, WY: 9, Y1: 120, STEP: 34, RUN: .1, RISE: .062, BOT: 7.7 };   // WY：壁の面の位置 / BOT：階段のいちばん下の段の手前
V71.TOP = V71.STEP * V71.RISE; V71.LAND = V71.BOT - V71.STEP * V71.RUN; V71.MW = V71.P + V71.M * 2; V71.MH = V71.Y1 + V71.M;
const V71_GRAY = 'TH3 SH4DY GR3Y';        // 変な扉の行き先（まだ作っていない。作って登録すると、扉が現れる）
const v71StairZ = y => Math.max(0, Math.min(V71.TOP, (V71.BOT - y) / V71.RUN * V71.RISE));

let V71T = null;
function v71Tex() {
  if (V71T) return V71T;
  const R = mulberry32(7171), nz = k => (R() - .5) * k, fa = makeFbm(7), fb = makeFbm(6), fc = makeFbm(8), mk = f => withMip(makeTex(f)), T = V71T = { ...l2Tex() };
  // 壁：型枠の合板の継ぎ目と、締め付け金具を抜いた丸いくぼみ（1 枚に 2 つだけ）
  const wall = (s, k) => mk((x, y) => { let v = 128 + fa(x + s, y) * 9 + fb(x * .5 + s, y) * 6 + nz(9); const st = Math.max(0, fc(x + s, y * .25) - .35) * (1.2 - y / 160); v -= st * 44 * k; if (x < 1 || y === 64) v -= 42; else if (x === 1 || y === 65) v += 14; const h = Math.hypot(x - 64, y - 32), h2 = Math.hypot(x - 64, y - 96); const q = Math.min(h, h2); if (q < 3.4) v = 58 + q * 7; else if (q < 4.6) v += 16; if (y > 116) v -= (y - 116) * 2.6; return [v, v * .985, v * .95]; });
  T.wall71 = [wall(0, .7), wall(53, 1), wall(91, 1.6)];
  // 床：積もった埃。まだら・染み・ひび
  const floor = (s, m) => mk((x, y) => { let v = 116 + fa(x + s, y + s) * 8 + fb(x, y + s) * 7 + nz(13); if (m === 1) v -= Math.max(0, fc(x + s, y) - .2) * 34; if (m === 2) { const c = Math.abs(y - 64 - Math.sin(x * .049) * 15 - fa(x, 3) * 5); if (c < 1.3) v -= 52; else if (c < 2.6) v += 9; } return [v, v * .985, v * .955]; });
  T.floor71 = [floor(0, 0), floor(41, 0), floor(17, 1), floor(77, 2)];
  const ceil = (s, m) => mk((x, y) => { let v = 98 + fa(x + s, y) * 7 + nz(8) - ((x + s) % 32 < 1 ? 26 : 0); if (m) v -= Math.max(0, fc(x, y + s) - .1) * 38; return [v, v * .985, v * .95]; });
  T.ceil71 = [ceil(0, 0), ceil(8, 1)];
  T.step71 = mk((x, y) => { const v = 118 + fa(x, y) * 11 + fb(x, y) * 8 + nz(14); return [v, v * .98, v * .94]; }); T.plas = mk((x, y) => { const c = fc(x, y), v = 176 + fa(x, y) * 12 + nz(8) - Math.max(0, c - .25) * 90; return [v, v * .97, v * .9]; });
  T.pale = mk(() => { const v = 200 + nz(6); return [v, v, v]; }); T.print = mk((x, y) => { const v = 62 + fa(x, y) * 6 + nz(9); return [v, v * .98, v * .94]; }); T.cloth = mk((x, y) => { const v = 150 + nz(26) + ((x + y) % 4 ? 0 : -14); return [v, v, v]; }); T.sack = mk((x, y) => { const v = 158 + fb(x, y) * 14 + nz(10); return [v, v * .95, v * .84]; });
  T.board = mk((x, y) => { const v = Math.sin(y * .42 + fa(x * .3, y) * 6) * 9 + nz(9) + (Math.hypot(x - 90, (y - 60) * 2) < 7 ? -34 : 0); return [160 + v, 128 + v, 88 + v]; }); T.fur = mk((x, y) => { const v = 60 + fb(x, y) * 5 + nz(30); return [v, v * .95, v * .9]; });
  T.mind = esCv([226, 224, 214], g => { g.fillStyle = '#16171a'; g.font = 'bold 23px sans-serif'; g.fillText('MIND YOUR', 64, 24, 112); g.font = 'bold 44px sans-serif'; g.fillText('HEAD', 64, 62, 112); g.font = 'bold 21px sans-serif'; g.fillText('頭上注意', 64, 104, 112); });
  T.shut = esCv([222, 214, 190], g => { g.strokeStyle = '#a3231c'; g.lineWidth = 7; g.strokeRect(6, 6, 116, 116); g.fillStyle = '#a3231c'; g.font = 'bold 32px sans-serif'; g.fillText('立入禁止', 64, 34, 104); g.fillStyle = '#22201c'; g.font = 'bold 15px sans-serif'; g.fillText('この先は地下室です。', 64, 68, 104); g.fillText('明かりを持たずに', 64, 88, 104); g.fillText('下りないこと', 64, 107, 104); });
  T.note = esCv([214, 208, 190], g => { g.fillStyle = '#26241f'; g.font = 'bold 17px sans-serif'; ['電池を置いていく。', '壁を右か左へ、', 'ずっとたどれ。', '離れるな。'].forEach((s, k) => g.fillText(s, 64, 26 + k * 25, 114)); });
  return T;
}

// ---------- 組み立て ----------
function buildLevel71(seed) {
  const R = mulberry32((seed ^ 0x71717) >>> 0), T = v71Tex(), { P, M, Q, WY, MW, MH, Y1 } = V71, n = MW * MH, map = new Uint8Array(n), at = (x, y) => y * MW + x;
  for (let y = 0; y < WY; y++) for (let x = 0; x < MW; x++) map[at(x, y)] = T_WALL;
  // 横の位置は、一周のうちの番号（0〜P-1）で決めて、地図のどこに写るかを copies で出す
  const inX = 20 + (R() * (P - 40) | 0), exX = (inX + (R() < .5 ? 1 : -1) * (56 + (R() * 18 | 0)) + P) % P, xs = u => [-1, 0, 1].map(k => M + u + k * P).filter(x => x > 1 && x < MW - 2);
  const shafts = []; for (const [u, kind] of [[inX, 'in'], [exX, 'out']]) for (const x of xs(u)) { shafts.push({ kind, c: x + .5, cx: x }); for (let y = 2; y < WY; y++) map[at(x, y)] = 0; }
  const cmask = new Uint8Array(n).fill(1); for (const s of shafts) for (let y = 2; y < WY; y++) cmask[at(s.cx, y)] = 0;
  // 奥は Q ごとにくり返すので、床と天井の模様も、くり返しの番号で決める
  const uv = (x, y) => [((x - M) % P + P) % P, y < 20 ? y : 20 + (y - 20) % Q];
  const w = createWorld({ name: 'level71', MW, MH, map, rand: R, LR: 3, lightRadius: 1, fogK: .05, eye: .5, fog: [0, 0, 0], ambient: .014, lightPower: 0, ceilStainRate: 0,
    tex: { walls: T.wall71, floor: T.floor71[0], floors: T.floor71, ceil: T.ceil71, light: T.ceil71[0], deadLight: T.ceil71[0], doors: {} },
    floorVarFn: (x, y) => { const [a, b] = uv(x, y), q = l2Hash(a, b, seed % 97); return q > .97 ? 3 : q > .84 ? 2 : q > .42 ? 1 : 0; }, panelFn: () => 0 });
  for (let i = 0; i < n; i++) { const [a, b] = uv(i % MW, i / MW | 0), q = l2Hash(a, b, seed % 83); w.wallVar[i] = q > .86 ? 2 : q > .4 ? 1 : 0; w.ceilVar[i] = q > .8 ? 1 : 0; }
  Object.assign(w, { wrapP: P, wrapQ: Q, offY: 0, ceilMask: cmask, base71: { on: false }, ship: true, wet: null, parts: [], panes: [], beams: [], wraiths: [], solids: [], sprites: [], shafts, inX, exX, lightBoost: 1.15, lightAbsorb: .045, lamps: [], camps: [] });
  // ---- 置く物：奥の物は 20 ≦ y < 20+Q に決めて、写しも置く ----
  const things = [], put = (kind, u, y, a, o = {}) => { const g = { kind, u, y, a, took: false, ...o }; things.push(g); return g; }, toEx = ((exX - inX + P + P / 2) % P) - P / 2, sg = Math.sign(toEx), wrap = u => ((u % P) + P) % P;
  put('box', wrap(inX + .5 + sg * 1.05), WY + .42, Math.PI / 2, { use: 'v71box' });                                                   // 階段の下の、有志の置いた箱
  put('camp', wrap(inX + .5 + toEx * .52), WY + .8, Math.PI / 2, { use: 'v71camp', lamp: 1 }); put('camp', wrap(inX + .5 - sg * 42), WY + .8, Math.PI / 2, { use: 'v71camp', lamp: 1 });
  const far = (g, d) => things.every(q => q.y < 20 || Math.hypot(Math.min(Math.abs(q.u - g[0]), P - Math.abs(q.u - g[0])), Math.min(Math.abs(q.y - g[1]), Q - Math.abs(q.y - g[1]))) > d);
  const deep = (kind, o) => { for (let k = 0; k < 60; k++) { const g = [R() * P, 20 + R() * Q]; if (far(g, 13)) return put(kind, g[0], g[1], R() * 6.283, o); } return null; };
  deep('camp', { use: 'v71camp', lamp: 1 }); deep('camp', { use: 'v71camp', lamp: 1 }); if (l20Has(V71_GRAY)) w.gray = deep('door', { use: 'v71gray' });
  for (const k of ['chair', 'sacks', 'mattress', 'tripod', 'bucket', 'chair', 'sacks', 'mattress', 'ladder', 'bucket', 'chair', 'sacks']) deep(k);
  if (l20Has('Level 72')) w.nook = deep('nook', { use: 'v71nook' });      // 白昼夢へ抜ける、目立たない暗がり
  w.things = things;
  const HALF = { box: [.12, .17], camp: [.3, .2], chair: [.1, .1], sacks: [.24, .16], mattress: [.2, .36], tripod: [.08, .08], bucket: [.07, .07], ladder: [.1, .5], door: [.2, .05], nook: [.3, .24] };
  for (const g of things) for (const x of xs(g.u)) for (const k of g.y < 20 ? [0] : [0, 1, 2]) {
    const y = g.y + k * Q; if (y > MH - 1) continue; const [a, b] = HALF[g.kind], c = Math.abs(Math.cos(g.a)), s = Math.abs(Math.sin(g.a)), hx = c * b + s * a, hy = s * b + c * a;
    w.solids.push({ x0: x - hx, y0: y - hy, x1: x + hx, y1: y + hy }); if (g.lamp) { w.lamps.push([x + Math.cos(g.a) * .1 - Math.sin(g.a) * .22, y + Math.sin(g.a) * .1 + Math.cos(g.a) * .22]); w.camps.push({ x, y }); }
    if (g.use) w.sprites.push({ x, y, use: g.use, g, hidden: true, r: 0 }); const p = { x, y, r: .8, far: g.lamp ? 50 : 20, q: [], g }; p.make = () => ({ q: v71Thing(w, g, x, y), fine: [] }); w.parts.push(p); p.ok71 = false;
  }
  v71Lamps(w);
  // ---- 足跡：階段から出口まで、壁に沿って続く古い足跡（ところどころ、埃に埋もれている）と、奥を歩き回った跡 ----
  w.tracks = []; const trk = (x, y, a, k, s) => { for (const X of xs(wrap(x))) for (const j of y < 20 ? [0] : [0, 1, 2]) if (y + j * Q < MH - 1) w.tracks.push(v71Print(X - Math.floor(wrap(x)) + wrap(x), y + j * Q, a, k, s)); };
  for (let d = .8, k = 0, on = true; d < Math.abs(toEx) - .3; d += .235, k++) { if (k % 14 === 0) on = R() > .3; if (!on && d > 6) continue; const yy = WY + 1.35 + Math.sin(d * .23) * .4 - Math.max(0, 1 - (Math.abs(toEx) - d) / 2.5) * .8, s = k & 1 ? 1 : -1; trk(inX + .5 + sg * d, yy + s * .045, sg > 0 ? 0 : Math.PI, 'shoe', s); }
  for (let t = 0; t < 9; t++) { let x = R() * P, y = 24 + R() * (Q - 10), a = R() * 6.283; const paw = t % 3 > 0; for (let k = 0; k < 34; k++) { a += (R() - .5) * .35; x += Math.cos(a) * (paw ? .15 : .2); y += Math.sin(a) * (paw ? .15 : .2); if (y < 21 || y > 19 + Q) break; const s = k & 1 ? 1 : -1; trk(x - Math.sin(a) * s * .045, y + Math.cos(a) * s * .045, a, paw ? 'paw' : 'bare', s); } }
  // ---- 階段 ----
  for (const s of shafts) v71Shaft(w, s);
  const s0 = shafts.find(s => s.kind === 'in' && s.cx >= M && s.cx < M + P); w.entry = s0; w.spawn = { x: s0.c, y: V71.LAND - .12, a: Math.PI / 2 }; w.exit = shafts.find(s => s.kind === 'out' && s.cx >= M && s.cx < M + P);
  for (const s of shafts) w.sprites.push({ x: s.c, y: V71.LAND - .78, use: s.kind === 'in' ? 'v71in' : 'v71up', shaft: s, hidden: true, r: 0 });
  w.blockFn = (x, y, r) => {
    if (y < WY + .24) { const s = w.shafts.find(s => !s.shut && Math.abs(x - s.c) < .5); if (y < WY && (!s || Math.abs(x - s.c) > .2 || y < V71.LAND - .72)) return true; }
    const q = r * .8; for (const s of w.solids) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q) return true; return false;
  };
  return w;
}
// ランタンの光を、床・天井・壁の明るさに足す（柱が無いので、影は考えなくてよい）
function v71Lamps(w) {
  const { LR, LW, LH } = w, add = (m, x, y, r, f) => { for (let j = Math.max(0, (y - r) * LR | 0); j < Math.min(LH, (y + r) * LR); j++) for (let i = Math.max(0, (x - r) * LR | 0); i < Math.min(LW, (x + r) * LR); i++) { const d = Math.hypot((i + .5) / LR - x, (j + .5) / LR - y); if (d < r) m[j * LW + i] += f(d) * (1 - d / r); } };
  for (const m of [w.lmap, w.fmap]) { for (const [x, y] of w.lamps) add(m, x, y, 6, d => .95 / (1 + d * d * .8)); for (const s of w.shafts) add(m, s.c, V71.WY + .3, 2.6, d => .16 / (1 + d * d)); }
}

// ---------- 足跡 ----------
// 1 つの足跡 = 平らな面 1〜3 枚。a：向き / s：左右（1 か -1）
function v71Print(x, y, a, kind, s = 1) {
  const T = v71Tex(), c = Math.cos(a), n = Math.sin(a), q = [], z = .0022, el = (f, l, hl, hw) => { const p = (u, v) => [x + c * (f + u) - n * (l + v), y + n * (f + u) + c * (l + v), z], k = .55, E = (u, v) => p(u * hl, v * hw); q.push(...[[E(-1, -k), E(-1, k), E(1, k), E(1, -k)], [E(-k, -1), E(-k, 1), E(k, 1), E(k, -1)]].slice(0, hl > .015 ? 2 : 1).map(P => ({ P: P.flat(), U: [0, 0, .2, 0, .2, .2, 0, .2], L: Array(12).fill(.014), nx: 0, ny: 0, nz: 1, tex: T.print, cr: 1, cg: 1, cb: 1, two: true }))); };
  if (kind === 'shoe') { el(.022, s * .002, .026, .0165); el(-.031, 0, .014, .0125); } else if (kind === 'bare') { el(.018, 0, .02, .016); el(-.03, 0, .013, .011); for (let k = 0; k < 4; k++) el(.049 - k * .003, s * (k * .009 - .013), .005, .0036); } else { el(-.006, 0, .013, .015); for (let k = -1; k < 2; k++) el(.018 - Math.abs(k) * .004, k * .013, .008, .0052); }
  return { x, y, a, kind, s, q };
}

// ---------- 階段の縦穴 ----------
function v71Shaft(w, s) {
  const T = v71Tex(), { WY, STEP, RUN, RISE, BOT, TOP, LAND } = V71, c = s.c, H0 = .41, B0 = LAND - .78, TOPZ = TOP + 1.02, bulb = [c - .3, LAND + .35, TOP + .8], N = [0, 1, 2, 3];
  // 光：上の裸電球。下へ行くほど届かない
  const L2 = [c + .36, LAND + 1.95, v71StairZ(LAND + 1.95) + .78], near = (l, p, n, a, b, f) => { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2], d2 = dx * dx + dy * dy + dz * dz; return (a + Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / (Math.sqrt(d2) + .02)) * b) / (1 + d2 * f); };
  const lit = (p, n) => (.085 + .18 * Math.max(0, Math.min(1, p[2] / TOP)) + near(bulb, p, n, .16, .85, .32) + near(L2, p, n, .1, .75, 1.1)) * (p[1] > BOT ? Math.max(.12, 1 - (p[1] - BOT) * .55) : 1);
  const add = (x, y, r, f, far = 40) => { const B = l2Kit(w, [], lit); f(B); const p = { x, y, r, far, q: B.Q, shaft: s }; w.parts.push(p); return p; }, UQ = (a, b, t0 = 0) => [t0, 0, t0 + a, 0, t0 + a, b, t0, b];
  // 段
  for (let g = 0; g < 4; g++) add(c, BOT - (g + .5) * STEP / 4 * RUN, .95, B => { for (let k = Math.floor(g * STEP / 4); k < Math.floor((g + 1) * STEP / 4); k++) { const y1 = BOT - k * RUN, y0 = y1 - RUN, z1 = (k + 1) * RISE, z0 = k * RISE, v = 330 + l2Hash(k, 3) * 50; B.quad([[c - H0, y1, z1], [c + H0, y1, z1], [c + H0, y1, z0], [c - H0, y1, z0]], UQ(.82, .12, k * .37 % 1), [0, 1, 0], T.step71, [v * .8, v * .8, v * .8]); B.quad([[c - H0, y0, z1], [c + H0, y0, z1], [c + H0, y1, z1], [c - H0, y1, z1]], UQ(.82, .2, k * .61 % 1), [0, 0, 1], T.step71, [v, v, v]); B.quad([[c - H0, y1 - .012, z1 + .001], [c + H0, y1 - .012, z1 + .001], [c + H0, y1, z1 + .001], [c - H0, y1, z1 + .001]], UQ(.82, .02), [0, 0, 1], T.steel, [330, 330, 326]); } });
  // 上の踊り場と、扉
  add(c, (B0 + LAND) / 2, .9, B => {
    B.quad([[c - H0, B0, TOP], [c + H0, B0, TOP], [c + H0, LAND, TOP], [c - H0, LAND, TOP]], UQ(.82, .8), [0, 0, 1], T.step71); B.quad([[c + H0, B0, TOPZ], [c - H0, B0, TOPZ], [c - H0, B0, TOP], [c + H0, B0, TOP]], UQ(.82, 1), [0, 1, 0], T.plas);
    B.box([c - .2, B0, TOP], [c + .2, B0 + .03, TOP + .74], T.iron, [150, 150, 150]); B.box([c - .165, B0 + .02, TOP + .01], [c + .165, B0 + .042, TOP + .7], T.paint, [118, 128, 122]); B.lathe([c - .13, B0 + .042, TOP + .34], [0, 1, 0], [[.014, 0], [.018, .02], [0, .026]], T.steel);
    for (const x of [-H0, H0]) for (let k = 0; k < 3; k++) { const y0 = B0 + k * .28, y1 = B0 + (k + 1) * .28, a = x < 0 ? [y0, y1] : [y1, y0]; B.quad([[c + x, a[0], TOPZ], [c + x, a[1], TOPZ], [c + x, a[1], TOP], [c + x, a[0], TOP]], UQ(.28, 1, y0), [x < 0 ? 1 : -1, 0, 0], T.plas); }
    B.quad([[c - H0, LAND, TOPZ], [c + H0, LAND, TOPZ], [c + H0, B0, TOPZ], [c - H0, B0, TOPZ]], UQ(.82, .8), [0, 0, -1], T.ceil71[1]);
  });
  // 左右の壁：上は白く塗った漆喰、足もとは剥げている。段の傾きに合わせて区切る
  const ceilZ = y => y <= LAND ? TOPZ : Math.max(.98, Math.min(TOPZ, v71StairZ(y) + 1.08));
  for (const x of [-H0, H0]) for (let g = 0; g < 5; g++) add(c + x, LAND + .5 + g, 1.5, B => { for (let k = 0; k < 4; k++) { const y0 = LAND + g + k * .25, y1 = Math.min(WY - .02, y0 + .25), n = 4; if (y1 <= y0) continue; const zb = y => Math.max(0, v71StairZ(y) - .07), Z = (y, t) => zb(y) + (ceilZ(y) + .01 - zb(y)) * t, e = x < 0 ? [y0, y1] : [y1, y0]; for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n; B.quad([[c + x, e[0], Z(e[0], b)], [c + x, e[1], Z(e[1], b)], [c + x, e[1], Z(e[1], a)], [c + x, e[0], Z(e[0], a)]], [e[0], 9 - Z(e[0], b), e[1], 9 - Z(e[1], b), e[1], 9 - Z(e[1], a), e[0], 9 - Z(e[0], a)], [x < 0 ? 1 : -1, 0, 0], T.plas); } } });
  // 天井：段に沿って下がる板と、鉄の梁
  add(c, LAND + 2.2, 2.6, B => {
    for (let k = 0; k < 9; k++) { const y0 = LAND + k * .5, y1 = Math.min(WY - .28, y0 + .5), z = ceilZ; if (y1 <= y0) continue; B.quad([[c - H0, y1, z(y1)], [c + H0, y1, z(y1)], [c + H0, y0, z(y0)], [c - H0, y0, z(y0)]], UQ(.82, .5, k * .3), [0, -.5, -.86], T.ceil71[1], [185, 185, 185]); }
    for (const [y, h] of [[LAND + .95, .93], [LAND + 1.75, .9], [LAND + 2.55, .9]]) { const z = v71StairZ(y) + h; B.box([c - H0, y, z], [c + H0, y + .05, z + .07], T.iron, [120, 120, 122]); }
    const y = LAND + .93, z = v71StairZ(y) + .8; B.quad([[c + .33, y, z + .2], [c + .06, y, z + .17], [c + .06, y, z], [c + .33, y, z + .03]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.mind, [205, 205, 205]); for (const a of [.1, .3]) B.tube([[c + a, y + .003, z + .18], [c + a, y + .003, z + .3]], .003, T.iron, [90, 90, 90], 4);
  });
  // 手すり・配管・電球
  add(c, LAND + 1.7, 2.3, B => {
    const zr = y => v71StairZ(y) + .3; for (const e of [-1, 1]) { const x = c + e * (H0 - .045), y0 = LAND + .1, y1 = BOT - .1; B.tube([[x + e * .04, y0 - .06, zr(y0)], [x, y0, zr(y0)], [x, y1, zr(y1)], [x + e * .04, y1 + .05, zr(y1)]], .0145, e < 0 ? T.wood : T.steel, e < 0 ? [120, 96, 74] : [190, 190, 190], 8, .02); for (let k = 0; k < 4; k++) { const y = y0 + .25 + k * (y1 - y0 - .5) / 3; B.tube([[x + e * .045, y, zr(y) - .06], [x, y, zr(y) - .05], [x, y, zr(y)]], .006, T.iron, [130, 130, 130], 5, .015); } }
    const x = c - H0 + .035, zp = y => v71StairZ(y) + .72; B.tube([[x, LAND - .3, zp(LAND) + .05], [x, LAND + .3, zp(LAND + .3)], [x, BOT - .3, zp(BOT - .3)], [x, WY - .3, zp(BOT) + .02]], .017, T.steel, [205, 205, 205], 8); B.tube([[x + .01, LAND - .3, zp(LAND) + .12], [x + .01, BOT, zp(BOT) + .09]], .008, T.iron, [120, 120, 120], 6);
    B.lathe([bulb[0], bulb[1], bulb[2] + .13], [0, 0, -1], [[.03, 0], [.03, .03], [.02, .05]], T.iron, [120, 120, 120], 8); B.lathe([bulb[0], bulb[1], bulb[2] + .085], [0, 0, -1], [[.012, 0], [.028, .03], [.026, .055], [0, .07]], T.pale, [255, 226, 160], 10, [1.7, 1.6, 1.35]); B.tube([[bulb[0], bulb[1], TOPZ], [bulb[0], bulb[1], bulb[2] + .12]], .004, T.iron, [60, 60, 60], 4);
  });
  // 途中の、くすんだ壁の灯り
  add(L2[0], L2[1], .3, B => { const g = [c + H0, L2[1], L2[2]]; B.box([g[0] - .03, g[1] - .06, g[2] - .045], [g[0], g[1] + .06, g[2] + .045], T.iron, [120, 120, 120]); B.box([g[0] - .05, g[1] - .045, g[2] - .03], [g[0] - .03, g[1] + .045, g[2] + .03], T.pale, [240, 214, 160], { emit: [1.15, 1.05, .85] }); });
  // 出入口：壁の厚みと、枠・まぐさ
  const wl = (p, n) => Math.max(lit(p, n) * .5, sampleL(w, w.lmap, p[0], WY + .2) * 1.1), Bw = l2Kit(w, [], wl), D = .3, Z = .72;
  for (const e of [-1, 1]) Bw.box([c + e * D, WY - .36, 0], [c + e * .505, WY - .001, 1.2], T.wall71[0]); Bw.box([c - D, WY - .36, Z], [c + D, WY - .001, 1.2], T.wall71[0]); for (const e of [-1, 1]) Bw.box([c + e * (D - .025), WY - .3, 0], [c + e * (D + .03), WY + .018, Z + .03], T.iron, [96, 96, 98]); Bw.box([c - D - .03, WY - .3, Z - .02], [c + D + .03, WY + .018, Z + .03], T.iron, [96, 96, 98]);
  for (let k = 0; k < 3; k++) Bw.quad([[c - H0, BOT + k * .45, .002], [c + H0, BOT + k * .45, .002], [c + H0, BOT + k * .45 + .45, .002], [c - H0, BOT + k * .45 + .45, .002]], UQ(.82, .45), [0, 0, 1], T.step71);
  w.parts.push({ x: c, y: WY - .3, r: 1.1, far: 40, q: Bw.Q, shaft: s });
  // 目が天井より高いあいだだけ使う、階段の下の床
  const Bf = l2Kit(w, [], () => .03); for (let j = 0; j < 5; j++) for (let i = -2; i < 3; i++) { const x = c - .5 + i, y = WY + j; Bf.quad([[x, y, 0], [x + 1, y, 0], [x + 1, y + 1, 0], [x, y + 1, 0]], UQ(1, 1), [0, 0, 1], T.floor71[Math.abs(i + j) % 2]); } s.slab = { x: c, y: WY + 2, r: 3.4, far: 40, q: Bf.Q, hidden: true, shaft: s }; w.parts.push(s.slab);
}
// 来た階段を消す（振り返ると、壁しか無い）
function v71Seal(w) {
  for (const s of w.shafts) if (s.kind === 'in' && !s.shut) { s.shut = true; for (let y = 2; y < V71.WY; y++) w.map[y * w.MW + s.cx] = T_WALL; } w.nmask = null; w.parts = w.parts.filter(p => !p.shaft || !p.shaft.shut);
}
// 階段の上では、マス目の代わりに、黒一色から描き始める
function v71Clear() { buf.fill(0xff000000, 0, W * H); dbuf.fill(1e9, 0, W * H); zbuf.fill(1e9, 0, W); }

// ---------- 置いてある物 ----------
// 向き a の方を正面にして組み立てる。P(横, 手前, 高さ)
function v71Thing(w, g, x, y) {
  const T = v71Tex(), c = Math.cos(g.a), s = Math.sin(g.a), P = (a, d, z) => [x + c * d - s * a, y + s * d + c * a, z], lamp = g.lamp ? P(.22, .1, .12) : null;
  const lit = (p, n) => { let v = sampleL(w, w.lmap, Math.max(.1, Math.min(w.MW - .1, p[0])), Math.max(.1, Math.min(w.MH - .1, p[1]))) * .55; if (lamp) { const dx = lamp[0] - p[0], dy = lamp[1] - p[1], dz = lamp[2] - p[2], d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) + .01; v += Math.max(0, (dx * n[0] + dy * n[1] + dz * n[2]) / d) * 1.1 / (1 + d2 * 9); } return v; };
  const B = l2Kit(w, [], lit), u = [Math.cos(g.a + 1.5708), Math.sin(g.a + 1.5708)], U = [0, 0, .999, 0, .999, .999, 0, .999];
  const b = (a0, d0, z0, a1, d1, z1, t, col = [200, 200, 200]) => { const A = Math.min(a0, a1), E = Math.max(a0, a1), F = Math.min(d0, d1), G = Math.max(d0, d1), q = (p, n, k, m) => B.quad(p, [0, 0, k * 2, 0, k * 2, m * 2, 0, m * 2], n, t, col), h = z1 - z0; q([P(A, G, z1), P(E, G, z1), P(E, G, z0), P(A, G, z0)], [c, s, 0], E - A, h); q([P(E, F, z1), P(A, F, z1), P(A, F, z0), P(E, F, z0)], [-c, -s, 0], E - A, h); q([P(E, G, z1), P(E, F, z1), P(E, F, z0), P(E, G, z0)], [u[0], u[1], 0], G - F, h); q([P(A, F, z1), P(A, G, z1), P(A, G, z0), P(A, F, z0)], [-u[0], -u[1], 0], G - F, h); q([P(A, F, z1), P(E, F, z1), P(E, G, z1), P(A, G, z1)], [0, 0, 1], E - A, G - F); if (z0 > .02) q([P(A, F, z0), P(E, F, z0), P(E, G, z0), P(A, G, z0)], [0, 0, -1], E - A, G - F); };
  const up = [0, 0, 1], sheet = (p, n, t, col) => B.quad(p, U, n, t, col);
  switch (g.kind) {
    case 'box': b(-.17, -.12, 0, .17, .12, .012, T.board); for (const e of [-1, 1]) { b(-.17, e * .12, .012, .17, e * .108, .15, T.board, [180, 180, 180]); b(e * .17, -.12, .012, e * .158, .12, .15, T.board, [190, 190, 190]); } sheet([P(.1, .121, .13), P(-.1, .121, .13), P(-.1, .121, .02), P(.1, .121, .02)], [c, s, 0], T.note, [205, 205, 205]);
      if (!g.took) for (let k = 0; k < 4; k++) B.lathe(P(-.09 + k * .06, -.03 + (k & 1) * .06, .012), up, [[.021, 0], [.021, .085], [.009, .087], [.009, .097], [0, .097]], T.steel, [[196, 160, 70], [90, 92, 96]][k & 1], 9); break;
    case 'camp': b(-.34, -.18, 0, .08, .02, .028, T.cloth, [96, 106, 92]); B.tube([P(-.33, -.08, .045), P(-.2, -.08, .05), P(.06, -.08, .04)], .036, T.cloth, [84, 94, 82], 8); b(-.3, -.15, .03, -.2, -.01, .062, T.cloth, [150, 148, 140]);
      B.lathe(P(.2, -.1, 0), up, [[.075, 0], [.086, .05], [.08, .14], [.05, .2], [0, .215]], T.cloth, [110, 96, 74], 10); b(.15, -.03, .02, .25, 0, .1, T.cloth, [128, 110, 84]);                                   // 寝袋・背負い袋
      if (!g.took) { B.lathe(P(.02, .13, 0), up, [[.017, 0], [.018, .06], [.008, .075], [.008, .085], [0, .086]], T.pale, [180, 200, 206], 8); b(.07, .11, 0, .115, .15, .036, T.steel, [190, 150, 60]); }
      B.lathe(P(.22, .1, 0), up, [[.036, 0], [.036, .022], [.024, .03], [.024, .04]], T.iron, [130, 130, 130], 10); B.lathe(P(.22, .1, .04), up, [[.022, 0], [.03, .028], [.028, .06], [.02, .074]], T.pale, [255, 236, 196], 10, [2.2, 2.05, 1.75]); B.lathe(P(.22, .1, .114), up, [[.03, 0], [.018, .018], [0, .024]], T.iron, [130, 130, 130], 10); B.tube([P(.19, .1, .1), P(.2, .1, .165), P(.24, .1, .165), P(.25, .1, .1)], .003, T.iron, [110, 110, 110], 4, .02); break;
    case 'chair': b(-.085, -.08, .145, .085, .085, .16, T.board); for (const a of [-.08, .066]) { b(a, .07, 0, a + .014, .084, .145, T.iron); b(a, -.08, 0, a + .014, -.066, .33, T.iron); } b(-.08, -.08, .24, .08, -.068, .32, T.board); break;
    case 'sacks': for (const [a, d, z, r] of [[-.1, 0, 0, 1], [.1, .01, 0, 1], [0, -.01, .062, .9], [-.02, .13, 0, .8]]) { const h = .062 * (r > .85 ? 1 : .8), p = [[-.09, .07], [.09, .07], [.09, -.07], [-.09, -.07]].map(q => q.map(v => v * r)), m = (q, k, zz) => P(a + q[0] * k, d + q[1] * k, z + zz); sheet(p.map(q => m(q, .8, h)), up, T.sack); for (let k = 0; k < 4; k++) { const q = p[k], v = p[(k + 1) % 4], nx = (q[0] + v[0]) / 2, ny = (q[1] + v[1]) / 2, l = Math.hypot(nx, ny), n = [(c * ny - s * nx) / l * .8, (s * ny + c * nx) / l * .8, .6]; sheet([m(q, .8, h), m(v, .8, h), m(v, 1, h * .45), m(q, 1, h * .45)], n, T.sack, [186, 186, 186]); sheet([m(q, 1, h * .45), m(v, 1, h * .45), m(v, .92, 0), m(q, .92, 0)], n, T.sack, [140, 140, 140]); } } break;
    case 'nook': {      // 倒れかかった 2 枚のコンクリート板と、そのすき間の暗がり。根もとに、草が生えている
      const C = T.wall71[1], S = [150, 148, 143], q = (p, n, c, t = C) => { B.quad(p, U, n, t, c); }; b(-.3, -.24, 0, .3, -.18, .5, C, S); b(-.3, -.18, 0, -.24, .2, .5, C, S); b(.24, -.18, 0, .3, .2, .42, C, S);
      q([P(-.32, -.26, .5), P(.32, -.26, .44), P(.32, .25, .46), P(-.32, .25, .52)], [0, 0, 1], S); q([P(-.32, .25, .52), P(.32, .25, .46), P(.32, .25, .41), P(-.32, .25, .47)], [c, s, 0], [128, 126, 122]); q([P(-.32, .25, .47), P(.32, .25, .41), P(.32, -.26, .39), P(-.32, -.26, .45)], [0, 0, -1], [70, 69, 66]);
      q([P(-.24, .02, .47), P(.24, .02, .42), P(.24, .02, 0), P(-.24, .02, 0)], [c, s, 0], [0, 0, 0], T.pale);
      for (let k = 0; k < 26; k++) { const h = l2Hash(k, 7, 72), e = l2Hash(k, 9, 72), x = -.23 + h * .46, y = .05 + e * .19, z = .05 + e * .07, l = (h * 7 % 1 - .5) * .05; q([P(x + l, y, z), P(x + l + .003, y, z), P(x + .008, y, 0), P(x - .004, y, 0)], [c, s, .3], [150, 226, 110], T.pale); } break; }
    case 'mattress': b(-.17, -.33, 0, .17, .33, .06, T.cloth, [176, 172, 160]); b(-.12, -.32, .06, .12, -.2, .088, T.cloth, [150, 148, 140]); for (let k = 0; k < 5; k++) b(-.171, -.3 + k * .14, .028, .171, -.29 + k * .14, .061, T.cloth, [120, 116, 110]); break;
    case 'tripod': for (let k = 0; k < 3; k++) { const t = k * 2.094 + .4; B.tube([P(Math.sin(t) * .11, Math.cos(t) * .11, .004), P(0, 0, .34)], .006, T.iron, [150, 150, 150], 5); } B.tube([P(0, 0, .3), P(0, 0, .39)], .009, T.iron, [120, 120, 120], 6); b(-.03, -.05, .39, .03, .06, .44, T.paint, [58, 58, 60]); B.lathe(P(0, .06, .415), [c, s, 0], [[.02, 0], [.024, .03], [.018, .031], [0, .025]], T.iron, [60, 60, 66], 10); break;
    case 'bucket': B.lathe(P(0, 0, 0), up, [[.045, 0], [.062, .11], [.066, .112], [.058, .11], [.043, .012], [0, .012]], T.steel, [170, 170, 172], 12); B.tube([P(-.062, 0, .1), P(-.06, .06, .03), P(.06, .06, .03), P(.062, 0, .1)], .003, T.iron, [120, 120, 120], 4, .05); B.tube([P(.12, -.07, .008), P(.13, .06, .012)], .008, T.board, [190, 190, 190], 6); b(.1, .06, .004, .16, .12, .01, T.steel); break;
    case 'ladder': for (const e of [-1, 1]) B.tube([P(e * .075, -.48, .02), P(e * .075, .48, .02)], .012, T.steel, [180, 180, 180], 6); for (let k = 0; k < 9; k++) B.tube([P(-.075, -.42 + k * .105, .02), P(.075, -.42 + k * .105, .02)], .007, T.steel, [170, 170, 170], 5); break;
    // 変な扉：壁も無いのに、枠ごと立っている。色の無い場所なのに、すき間だけが、もっと灰色に光る
    case 'door': for (const e of [-1, 1]) b(e * .165, -.03, 0, e * .2, .03, .74, T.iron, [150, 150, 152]); b(-.2, -.03, .705, .2, .03, .745, T.iron, [150, 150, 152]); b(-.165, -.012, .012, .165, .012, .705, T.paint, [128, 128, 130]); for (const e of [-1, 1]) { b(-.12, e * .012, .4, .12, e * .016, .66, T.paint, [108, 108, 110]); b(-.12, e * .012, .06, .12, e * .016, .34, T.paint, [108, 108, 110]); B.lathe(P(.13, e * .012, .37), [c * e, s * e, 0], [[.01, 0], [.018, .02], [0, .03]], T.steel, [200, 200, 200], 8); B.quad([P(.165, e * .013, .012), P(-.165, e * .013, .012), P(-.165, e * .013, .002), P(.165, e * .013, .002)], U, [c * e, s * e, 0], T.pale, [190, 190, 190], null, [.9, .9, .9]); } break;
  }
  return B.Q;
}

// ---------- 犬のようなもの ----------
// 毛のまばらな、骨ばった四つ足。首が長く、顔だけが人に近い。g：{ x, y, a, ph, run, low（身を低くする） }
function v71Hound(w, g) {
  const T = v71Tex(), B = l2Kit(w, [], (p, n) => sampleL(w, w.lmap, Math.max(.1, Math.min(w.MW - .1, p[0])), Math.max(.1, Math.min(w.MH - .1, p[1]))) * (.6 + .3 * n[2])), c = Math.cos(g.a), s = Math.sin(g.a), dz = -(g.low || 0) * .05, P = (f, a, z) => [g.x + c * f - s * a, g.y + s * f + c * a, z], F = [340, 326, 312], S = [128, 121, 113];
  const limb = (p, q, r0, r1, t = T.fur, col = F) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1; B.lathe(p, d.map(v => v / l), [[0, -r0 * .5], [r0, l * .12], [(r0 + r1) * .5, l * .6], [r1, l * .95], [0, l + r1 * .5]], t, col, 7); }, bob = Math.abs(Math.sin(g.ph)) * (g.run ? .02 : .006), Z = .27 + dz + bob;
  // 胴：高い肩・えぐれた腹・浮いた背骨
  limb(P(-.17, 0, Z - .005), P(.02, 0, Z - .015), .052, .046); limb(P(-.02, 0, Z - .012), P(.17, 0, Z + .015), .05, .07); for (let k = 0; k < 7; k++) { const f = -.16 + k * .052, z = Z + .05 + (k > 3 ? (k - 3) * .009 : 0); B.lathe(P(f, 0, z - .012), [0, 0, 1], [[.014, 0], [.008, .016], [0, .021]], T.fur, [430, 415, 396], 5); }
  for (const e of [-1, 1]) for (let k = 0; k < 4; k++) B.tube([P(.02 + k * .034, e * .03, Z + .045), P(.012 + k * .034, e * .067, Z), P(.02 + k * .034, e * .036, Z - .055)], .0045, T.fur, [420, 404, 384], 4, .02);
  for (const [f, e, o] of [[.14, 1, 0], [.14, -1, 3.14], [-.15, 1, 3.9], [-.15, -1, .8]]) { const sw = Math.sin(g.ph + o) * (g.run ? .1 : .045), up = Math.max(0, Math.cos(g.ph + o)) * (g.run ? .05 : .022), hip = P(f, e * .05, Z), kn = P(f + sw * .4 + (f < 0 ? .035 : -.028), e * .062, .15 + dz * .5 + up), an = P(f + sw + (f < 0 ? -.035 : 0), e * .06, .06 + up), ft = P(f + sw + .02, e * .062, .012 + up); limb(hip, kn, .032, .017); limb(kn, an, .017, .011); limb(an, ft, .012, .013); for (let k = -1; k < 2; k++) B.tube([ft, P(f + sw + .05, e * .062 + k * .012, .004 + up)], .0045, T.fur, [120, 110, 100], 4); }
  // 首と頭：毛が無く、皮だけ。口が裂けている
  const hz = Z + .07 + dz * .6, hf = .3; limb(P(.17, 0, Z + .03), P(hf, 0, hz), .042, .03, T.fur, [330, 312, 296]); const sk = z01Tex().skin; B.lathe(P(hf - .02, 0, hz + .008), [c, s, -.12], [[0, -.022], [.036, 0], [.042, .032], [.034, .062], [.024, .1], [0, .112]], sk, S, 10); limb(P(hf + .012, 0, hz - .026), P(hf + .078, 0, hz - .036), .021, .013, sk, S);
  for (const e of [-1, 1]) { B.lathe(P(hf + .034, e * .024, hz + .022), [c * .5 - s * e * .85, s * .5 + c * e * .85, .1], [[.0085, 0], [.006, .006], [0, .008]], T.pale, [255, 255, 246], 7, g.eye ? [g.eye, g.eye, g.eye * .95] : null); limb(P(hf - .01, e * .034, hz + .028), P(hf - .05, e * .05, hz + .052), .01, .004, sk, [112, 104, 96]); for (let k = 0; k < 4; k++) B.quad([P(hf + .03 + k * .015, e * .017, hz - .008), P(hf + .042 + k * .015, e * .016, hz - .01), P(hf + .036 + k * .015, e * .016, hz - .026), P(hf + .036 + k * .015, e * .016, hz - .026)], [0, 0, .1, 0, .1, .1, 0, .1], [-s * e, c * e, 0], T.pale, [190, 186, 170]); }
  B.tube([P(-.21, 0, Z + .01), P(-.27, Math.sin(g.ph * .5) * .02, Z - .05), P(-.31, Math.sin(g.ph * .5) * .04, Z - .12)], .009, T.fur, [180, 170, 160], 5, .03);
  return B.Q;
}

// ---------- Level 4 の側：板でふさがれた、地下室への扉 ----------
L4O.base71 = (C, o, part) => {
  const { b, f, P } = C, T = v71Tex(), L = l4Tex(); for (const e of [-1, 1]) b(e * .19, 0, 0, e * .225, .035, .74, L.iron, [170, 170, 168]); b(-.225, 0, .705, .225, .035, .74, L.iron, [170, 170, 168]); b(-.19, 0, .004, .19, .014, .705, L.paint, [112, 122, 116]); f(-.13, .014, .33, -.1, .04, .36, L.steel); b(-.13, .014, .06, .13, .018, .26, L.paint, [98, 108, 102]);
  C.face(-.13, .13, .036, .775, .955, T.shut, [.98, .98, .95]); const fr = [], BD = [[.18, .1], [.36, -.12], [.55, .07]];
  const board = n => { if (fr[n]) return fr[n]; const K = C.kit(); for (let k = 0; k < n; k++) { const [z, t] = BD[k], h = .036, W2 = .29, q = (d, top) => [P(-W2, d, z - t * .5 + top), P(W2, d, z + t * .5 + top)], n3 = [C.n[0], C.n[1], 0], [a, c1] = q(.052, h), [e, g] = q(.052, -h), [a2, c2] = q(.036, h); K.quad([c1, a, e, g], [0, 0, 1, 0, 1, .25, 0, .25], n3, T.board); K.quad([a2, c2, c1, a], [0, 0, 1, 0, 1, .1, 0, .1], [0, 0, 1], T.board, [220, 220, 220]); for (const s of [-1, 1]) for (const m of [-.012, .014]) K.lathe(P(s * .25, .052, z + s * t * .43 + m), C.n, [[.006, 0], [.005, .004], [0, .005]], L.steel, [150, 150, 150], 6); } return fr[n] = K.Q; };
  return { x: part.x, y: part.y, r: .6, far: 20, q: [], dyn: () => board(o.n71) };
};
