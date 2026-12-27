// ---------- TH3 SH4DY GR3Y（陰りゆく灰）の地形：絵と、共通の組み立て ----------
// ・1 つの階層の中に、8 つの亜階層がある（GR_SUB の順）。移るたびに、grBuild(亜階層, 番号) で世界ごと作り直す
// ・色は無いので、絵はどれも明るさだけで作る（grTx）。透ける絵（葉・遠くの木）は grCv
// ・屋外の物は「中心が 0」の座標の面で作る（grKit → grTpl）。置くのは grPut、当たりは丸（c）か四角（w.shady.rects）
const GR_NAME = 'TH3 SH4DY GR3Y', GR_SUB = ['zero', 'one', 'two', 'three', 'four', 'lost', 'far', 'end'];
const grTx = f => withMip(makeTex((x, y) => { const v = f(x, y); return [v, v, v]; }));
function grCv(draw) {
  const cv = document.createElement('canvas'); cv.width = cv.height = TS; const g = cv.getContext('2d'); draw(g); const d = g.getImageData(0, 0, TS, TS).data, r = new Uint8Array(TS * TS), a = new Uint8Array(TS * TS);
  for (let i = 0; i < TS * TS; i++) { r[i] = d[i * 4 + 3] ? Math.min(255, d[i * 4]) : 0; a[i] = d[i * 4 + 3] > 90 ? 255 : 0; } const t = { r, g: r, b: r, a }; return { near: t, far: t };
}
const grC = v => `rgb(${v | 0},${v | 0},${v | 0})`;
let GRT = null;
function grTex() {
  if (GRT) return GRT; const R = mulberry32(9009), nz = k => (R() - .5) * k, fa = makeFbm(8), fb = makeFbm(7), fc = makeFbm(9), T = GRT = { ...l2Tex() };
  T.white = grTx(() => 235 + nz(12)); T.black = grTx(() => 14 + nz(8)); T.mid = grTx((x, y) => 128 + fa(x, y) * 8 + nz(12));
  T.corr = grTx((x, y) => { const p = (x % 8) / 8, s = Math.sin(p * 6.283), rust = Math.max(0, fc(x * .5, y * .4) - .25); return 150 + s * 74 - rust * 70 + nz(12) - (y % 64 < 2 ? 40 : 0); });
  T.wood = grTx((x, y) => { const b = x / 32 | 0, g = Math.sin(y * .1 + fa(x * 3, y * .4) * 5 + b * 9) * 8; return 118 + g + l2Hash(b, 4) * 26 + nz(14) - (x % 32 < 1 ? 62 : 0); });
  T.plank = grTx((x, y) => { const b = y / 16 | 0, o = l2Hash(b, 8) * 128, g = Math.sin(x * .12 + fa(x * .4, y * 3) * 4 + b * 7) * 9; return 104 + g + l2Hash(b, 2) * 34 + nz(16) - (y % 16 < 1 ? 60 : 0) - (Math.abs((x + o) % 128 - 64) < 1 ? 50 : 0); });
  T.bark = grTx((x, y) => { const c = Math.abs(((x + fa(x, y) * 5) % 16) - 8) / 8; return 62 + c * 44 + fb(x, y * .5) * 10 + nz(20); });
  T.soil = grTx((x, y) => 46 + fa(x, y) * 12 + fb(x, y) * 8 + nz(30)); T.mud = grTx((x, y) => 44 + fa(x, y) * 7 + nz(8)); T.snow = grTx((x, y) => 214 + fa(x, y) * 12 + fb(x, y) * 7 + nz(16));
  T.grass = grTx((x, y) => { const s = Math.sin(x * 1.7 + fa(x, y) * 4) * 12; return 84 + s + fb(x, y) * 10 + nz(44); }); T.pave = grTx((x, y) => { const j = x % 32 < 1 || y % 32 < 1; return 128 + fa(x, y) * 8 + nz(14) - (j ? 52 : 0); }); T.asph = grTx((x, y) => 76 + fa(x, y) * 7 + nz(26));
  T.stone = grTx((x, y) => 136 + fa(x, y) * 16 + fb(x, y) * 8 + nz(14)); T.cloth = grTx((x, y) => 128 + ((x ^ y) & 1 ? 8 : -8) + fa(x, y) * 12 + nz(10)); T.hair = grTx((x, y) => 60 + Math.sin(x * 2.1 + fa(x, y) * 3) * 22 + nz(18));
  T.skin = grTx((x, y) => 168 + fa(x, y) * 12 + fc(x, y) * 8 + nz(8)); T.metal = grTx((x, y) => 160 + fa(x * .3, y) * 9 + nz(8)); T.stat = grTx(() => R() * 255);
  // 屋敷：上は白い漆喰、下は暗い板の腰壁
  T.wall1 = [0, 50, 90].map(s => grTx((x, y) => { if (y < 66) return 206 + fa(x + s, y) * 13 + Math.min(0, fc(x + s, y) + .5) * 40 + nz(12) - Math.max(0, 14 - y) * 3; if (y < 71) return y === 66 ? 220 : 96 - (y - 66) * 8; if (y > 120) return 58 + nz(8); const b = (x + s) / 16 | 0, g = Math.sin(y * .22 + fa(x * 2 + s, y * .3) * 5 + b * 5) * 9; return 66 + g + l2Hash(b, s) * 20 + nz(14) - ((x + s) % 16 < 1 ? 40 : 0); }));
  T.ceil1 = grTx((x, y) => (y % 64 < 11 ? 46 + nz(12) - (y % 64 === 10 ? 20 : 0) : 150 + fa(x, y) * 12 + nz(12)));
  T.floor1 = [T.plank, grTx((x, y) => { const e = Math.min(x, y, 127 - x, 127 - y); return 96 + (((x >> 4) + (y >> 4)) & 1 ? 22 : -10) + fb(x, y) * 6 + nz(12) - (e < 3 ? 20 : 0); })];
  // 葉：大きな葉の茂み
  const leaf = (g, x, y, a, l, w, v) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = grC(v); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, -w, l, 0); g.quadraticCurveTo(l * .4, w, 0, 0); g.fill(); g.strokeStyle = grC(v * .55); g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .92, 0); g.stroke(); g.restore(); };
  T.leaf = [0, 1, 2].map(k => grCv(g => { for (let i = 0; i < 74; i++) { const q = i / 74, a = R() * 6.283, r = Math.sqrt(R()) * 46; leaf(g, 64 + Math.cos(a) * r, 64 + Math.sin(a) * r, a + (R() - .5) * 1.6, 16 + R() * 13, 3.2 + R() * 3, 40 + q * 150 + R() * 50); } }));
  T.bush = [0, 1].map(k => grCv(g => { for (let i = 0; i < 120; i++) { const q = i / 120, x = 64 + (R() - .5) * 112, y = 126 - R() * R() * (104 - Math.abs(x - 64) * 1.1) - 4; leaf(g, x, y, -1.57 + (x - 64) * .018 + (R() - .5) * 2, 14 + R() * 20, 2.6 + R() * 3, 34 + q * 150 + R() * 60); } }));
  T.fern = grCv(g => { for (let k = 0; k < 11; k++) { const a = -1.57 + (k - 5) * .27, l = 60 + R() * 50; for (let i = 2; i < 22; i++) { const t = i / 22, x = 64 + Math.cos(a) * l * t, y = 124 + Math.sin(a) * l * t + t * t * 34, s = (1 - t) * 13 + 2; for (const e of [-1, 1]) leaf(g, x, y, a + e * 1.05, s, 1.7, 70 + R() * 130); } } });
  // 遠くの木：密林の木と、雪をかぶった枝の木
  T.jtree = [0, 1, 2].map(k => grCv(g => { g.strokeStyle = grC(38); g.lineWidth = 7; g.beginPath(); g.moveTo(64, 128); g.quadraticCurveTo(58 + R() * 12, 84, 64 + (R() - .5) * 14, 40); g.stroke(); for (let i = 0; i < 260; i++) { const q = i / 260, a = R() * 6.283, r = Math.sqrt(R()), x = 64 + Math.cos(a) * r * 54, y = 44 + Math.sin(a) * r * 38; leaf(g, x, y, R() * 6.283, 6 + R() * 7, 2, 14 + q * 110 + (44 - y) * .8 + R() * 40); } }));
  const limb = (g, x, y, a, l, w, d) => { const n = 5; let px = x, py = y; for (let i = 0; i < n; i++) { a += (R() - .5) * .42; const qx = px + Math.cos(a) * l / n, qy = py + Math.sin(a) * l / n, lw = w * (1 - i / n * .45); g.strokeStyle = grC(14 + R() * 14); g.lineWidth = lw; g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke(); const fl = Math.abs(Math.cos(a)); if (fl > .3) { g.strokeStyle = grC(200 + R() * 55); g.lineWidth = Math.max(.9, lw * .55 * fl); g.beginPath(); g.moveTo(px, py - lw * .45); g.lineTo(qx, qy - lw * .45); g.stroke(); } px = qx; py = qy; if (d > 0 && i > 0) for (const e of [-1, 1]) if (R() < .8) limb(g, px, py, a + e * (.45 + R() * .6), l * (.42 + R() * .2), lw * .55, d - 1); } };
  T.stree = [0, 1, 2, 3].map(() => grCv(g => { g.lineCap = 'round'; limb(g, 64, 128, -1.57 + (R() - .5) * .2, 100, 8, 3); })); T.twig = [0, 1].map(() => grCv(g => { g.lineCap = 'round'; for (let k = 0; k < 3; k++) limb(g, 4, 64, (k - 1) * .4, 104, 3.4, 2); }));
  T.sign0 = grCv(g => { g.fillStyle = grC(196); g.fillRect(0, 26, 128, 76); g.fillStyle = grC(170); for (let k = 0; k < 9; k++) g.fillRect(0, 30 + k * 8, 128, 1); g.fillStyle = grC(16); g.font = 'bold 46px "Courier New",monospace'; g.textAlign = 'center'; g.fillText('0zero', 64, 80); for (const x of [9, 119]) { g.beginPath(); g.arc(x, 36, 3, 0, 7); g.fill(); } });
  const face = (bg, ink) => grCv(g => { g.fillStyle = grC(bg); g.beginPath(); g.arc(64, 64, 63, 0, 7); g.fill(); g.strokeStyle = grC(ink); g.lineWidth = 4; g.stroke(); g.fillStyle = grC(ink); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 20px Georgia,serif'; for (let k = 1; k <= 12; k++) { const a = k / 12 * 6.283; g.fillText(k, 64 + Math.sin(a) * 45, 65 - Math.cos(a) * 45); } for (let k = 0; k < 60; k++) { const a = k / 60 * 6.283, r = k % 5 ? 57 : 54; g.lineWidth = k % 5 ? 1 : 2.4; g.beginPath(); g.moveTo(64 + Math.sin(a) * r, 64 - Math.cos(a) * r); g.lineTo(64 + Math.sin(a) * 60, 64 - Math.cos(a) * 60); g.stroke(); } }); T.face = face(228, 18); T.faceN = face(20, 235);
  return T;
}
const GR_U = [0, 0, .999, 0, .999, .999, 0, .999];
// 組み立ての道具。sun：光の来る向き　lo / hi：影と日なたの明るさ
const grKit = (o = {}) => { const s = o.sun || [.35, -.5, .79], lo = o.lo ?? .42, hi = o.hi ?? .75; const B = l2Kit({ MW: 9, MH: 9 }, [], o.lit || ((p, n) => lo + hi * Math.max(0, n[0] * s[0] + n[1] * s[1] + n[2] * s[2]) + (o.top || 0) * Math.max(0, p[2])));
  B.card = (c, a, w, h, tex, v = 200, tilt = 0) => { const x = Math.cos(a) * w / 2, y = Math.sin(a) * w / 2, ox = -Math.sin(a) * tilt, oy = Math.cos(a) * tilt, k = v / 200, P = [c[0] - x + ox, c[1] - y + oy, c[2] + h, c[0] + x + ox, c[1] + y + oy, c[2] + h, c[0] + x - ox, c[1] + y - oy, c[2], c[0] - x - ox, c[1] - y - oy, c[2]]; B.Q.push({ P, U: GR_U, L: Array(12).fill(lo + hi * .6), nx: 0, ny: 0, nz: 1, tex, cr: k, cg: k, cb: k, two: true }); };
  // 自分で光る箱・両面の 4 点の面
  B.glow = (a, c, v) => { const n = B.Q.length; B.box(a, c, grTex().white, [200, 200, 200], { emit: [v, v, v] }); for (let k = n; k < B.Q.length; k++) B.Q[k].em = true; };
  B.two = (p, U, n, tex, v = 200) => { B.quad(p, U, n, tex, [v, v, v]); B.Q[B.Q.length - 1].two = true; };
  B.col = v => [v, v, v]; return B; };
const grTpl = (B, r, o = {}) => ({ q: B.Q, r, ...o });
// 面の並びを、向き a に回す（人・ボートなど、動く物の型を使い回すとき）
function grRot(q, a, z = 0, out = []) { const c = Math.cos(a), s = Math.sin(a); q.forEach((f, i) => { const g = out[i] || (out[i] = { ...f, P: new Array(12) }), P = f.P, D = g.P; for (let k = 0; k < 12; k += 3) { D[k] = P[k] * c - P[k + 1] * s; D[k + 1] = P[k] * s + P[k + 1] * c; D[k + 2] = P[k + 2] + z; } g.nx = f.nx * c - f.ny * s; g.ny = f.nx * s + f.ny * c; }); return out; }

// ---------- 屋外の世界の土台 ----------
function grWorld(sub, seed, o) {
  const P = GR.P, n = 3 * P, w = createWorld({ name: 'gray', MW: n, MH: n, map: new Uint8Array(n * n), rand: mulberry32(1), LR: 1, lightRadius: 0, fogK: o.fogK ?? .03, eye: o.eye ?? .5, fog: [o.fog, o.fog, o.fog], ambient: .3, lightPower: 0, tex: { walls: grTex().wall1, floor: grTex().soil, ceil: [grTex().ceil1, grTex().ceil1], light: grTex().ceil1, deadLight: grTex().ceil1, doors: {} }, panelFn: () => 0 });
  Object.assign(w, { sub, seed, ship: true, wet: null, parts: null, panes: [], beams: [], wraiths: [], sprites: [], wrapP: P, noCeil: true, lightBoost: 1 });
  const m = (P * GR.G) ** 2, k = (P / GR.C) ** 2, S = w.shady = { out: true, amb: 1, skyK: 3, far: o.far || 30, cellFar: o.cellFar || 24, objs: [], cells: Array.from({ length: k }, () => []), rects: [], use: [], gm: new Uint8Array(m), gl: new Uint8Array(m).fill(128), mats: [], lut: grLut(o.tone || (v => v)), inv: 0, tear: 0, wob: 0, dis: 0 };
  w.blockFn = (x, y, r) => { const q = r * .8; for (const b of S.rects) { if (b.off) continue; const cx = grNear((b[0] + b[2]) / 2, x), cy = grNear((b[1] + b[3]) / 2, y); if (Math.abs(x - cx) < (b[2] - b[0]) / 2 + q && Math.abs(y - cy) < (b[3] - b[1]) / 2 + q) return true; } if (grHit(S, x, y, q)) return true; return S.block ? S.block(x, y, q) : false; };
  return w;
}
const grCell = (S, x, y) => { const n = GR.P / GR.C, f = v => Math.floor(v / GR.C); return S.cells[((f(y) % n) + n) % n * n + ((f(x) % n) + n) % n]; };
function grHit(S, x, y, q) { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) for (const o of grCell(S, x + i * GR.C, y + j * GR.C)) if (o.c && Math.hypot(grNear(o.x, x) - x, grNear(o.y, y) - y) < o.c + q) return true; return false; }
function grPut(S, t, x, y, o = {}) { const g = { t, x: grMod(x), y: grMod(y), r: t.r, ...o }; if (o.one) S.objs.push(g); else grCell(S, g.x, g.y).push(g); return g; }
// 床の種類を塗る：fn(x, y) が番号を返した所だけ
function grPaint(S, fn) { const N = GR.P * GR.G; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = fn((i + .5) / GR.G, (j + .5) / GR.G); if (v !== undefined) S.gm[j * N + i] = v; } }
function grShade(S, x, y, r, k) { const { P, G } = GR, N = P * G; for (let j = Math.floor((y - r) * G); j <= (y + r) * G; j++) for (let i = Math.floor((x - r) * G); i <= (x + r) * G; i++) { const d = Math.hypot((i + .5) / G - x, (j + .5) / G - y); if (d < r) { const a = ((j % N) + N) % N * N + ((i % N) + N) % N; S.gl[a] = Math.max(26, S.gl[a] * (1 - k * (1 - d / r))); } } }
const grUse = (S, use, x, y, o = {}) => { const s = { X: x, Y: y, x, y, use, hidden: true, r: 0, ...o }; S.use.push(s); return s; };
// 空の絵：fn(横の角度 0〜2π, 高さ 0〜1) → 明るさ
function grSkyTex(fn, top = 1.5, w = 1024, h = 256) { const v = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) v[y * w + x] = Math.max(0, Math.min(255, fn(x / w * 6.283185, 1 - (y + .5) / h, x, y))); return { v, w, h, top }; }
// 絵の下のほうに、遠くの木立を描き足す
function grWoods(sky, R, texs, n, h0, k) { for (let i = 0; i < n; i++) { const T = texs[R() * texs.length | 0].near, x0 = R() * sky.w | 0, H1 = h0 * (.6 + R() * .7) | 0, W1 = H1 * 1.15 | 0, yb = sky.h + (R() * 5 | 0), q = k * (.55 + i / n * .5); for (let y = 0; y < H1; y++) { const Y = yb - H1 + y; if (Y < 0 || Y >= sky.h) continue; for (let x = 0; x < W1; x++) { const j = (y / H1 * TS | 0) * TS + (x / W1 * TS | 0); if (T.a[j]) sky.v[Y * sky.w + (x0 + x) % sky.w] = T.r[j] * q; } } } return sky; }
const grClouds = (R, n = 9) => { const K = []; for (let i = 0; i < n * 2; i++) { const k = 1 + (i >> 2); K.push([Math.round((1 + R() * 2.4) * k), (1 + R() * 2) * k * 2.4, R() * 6.28, 1 / (1 + i * .5)]); } return (a, v) => { let s = 0; const w = Math.pow(v, .6) * 2.6 + .2; for (const [p, q, h, m] of K) s += Math.sin(a * p + h + Math.sin(w * q * .7 + h) * 1.2) * Math.sin(w * q + h * 1.7) * m; return s; }; };

// ================= Level 0Zero：密林と、トタンの小屋 =================
const GR0 = { X: 48, Y: 40, hw: 1.2, hd: .82, day: 2.6 };                // 小屋の中心と、半分の幅・奥行き
const gr0River = x => 56 + Math.sin(x / GR.P * 6.283185) * 5 + Math.sin(x / GR.P * 12.56637 + 1) * 1.6;
function grZero(seed) {
  const R = mulberry32((seed ^ 0x6a0) >>> 0), T = grTex(), w = grWorld('zero', seed, { fog: 30, fogK: .045, far: 26, cellFar: 24, tone: v => Math.pow(v, 1.12) * 1.22 - .03 }), S = w.shady, D = GR0;
  S.mats = [{ ...T.soil, s: 1 }, { water: true, v: 26, sky: 60, wave: 12, glint: 520 }, { ...T.mud, s: 1, wet: 100 }, { ...T.plank, s: 1 }]; S.amb = D.day; S.water = .5;
  grPaint(S, (x, y) => { const d = Math.abs(y - gr0River(x)); if (d < 1.15) return 1; if (d < 1.55) return 2; if (Math.abs(x - D.X) < D.hw && Math.abs(y - D.Y) < D.hd) return 3; });
  for (let j = 0; j < GR.P * GR.G; j++) for (let i = 0; i < GR.P * GR.G; i++) if (S.gm[j * GR.P * GR.G + i] === 3) S.gl[j * GR.P * GR.G + i] = 46;   // 小屋の中の床は暗い
  // 泥の広場 3 つ（星を描く所）
  S.muds = [-1, 0, 1].map(k => { const x = grMod(D.X + k * 21 + (R() - .5) * 7), y = gr0River(x) - 2.5; return { x, y }; }); for (const m of S.muds) grPaint(S, (x, y) => Math.hypot(grNear(x, m.x) - m.x, y - m.y) < 1.25 ? 2 : undefined);
  // ---- 木と茂み ----
  const tree = k => { const B = grKit({ lo: .2, hi: .62, top: .09 }), h = 2.6 + k * .5, bx = Math.sin(k * 2.3) * .3, by = Math.cos(k * 1.7) * .3, at = t => [bx * t * t, by * t * t, h * t]; B.tube([0, .25, .5, .75, 1].map(at), .075 + k * .012, T.bark, B.col(150), 7); for (let j = 0; j < 4; j++) { const a = j * 1.57 + k; B.tube([[0, 0, .12], [Math.cos(a) * .22, Math.sin(a) * .22, -.02]], .035, T.bark, B.col(140), 5); }
    for (let j = 0; j < 17; j++) { const a = l2Hash(j, k) * 6.283, t = .5 + l2Hash(j, k, 2) * .56, r = (.25 + l2Hash(j, k, 3) * .75) * (1.25 - Math.abs(t - .75)), p = at(Math.min(1, t)), s = .75 + l2Hash(j, k, 4) * .55; B.card([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, h * t - s / 2], a + 1.2, s * 1.15, s, T.leaf[j % 3], 105 + l2Hash(j, 7, k) * 105, (l2Hash(j, k, 5) - .5) * .6); if (j < 6) B.tube([at(Math.min(.95, t)), [p[0] + Math.cos(a) * r * .8, p[1] + Math.sin(a) * r * .8, h * t]], .018, T.bark, B.col(130), 4); } return grTpl(B, 1.4, { nd: 8, card: { tex: T.jtree[k % 3], w: 2.7, h: h * 1.22, k: .72 } }); };
  const bush = k => { const B = grKit({ lo: .25, hi: .6 }), s = .8 + k * .16; for (let j = 0; j < 3; j++) B.card([Math.cos(j * 2) * .1, Math.sin(j * 2) * .1, -.03], j * 1.05 + k, s * 1.5, s, k % 3 === 2 ? T.fern : T.bush[(j + k) % 2], 120 + j * 34, .06); return grTpl(B, .7, { nd: 7, card: { tex: T.bush[k % 2], w: 1.4, h: s, k: .75 } }); };
  const TR = [0, 1, 2, 3, 4, 5].map(tree), BU = [0, 1, 2, 3, 4].map(bush), open = (x, y) => Math.abs(y - gr0River(x)) < 1.7 || (Math.abs(x - D.X) < 2 && y > D.Y - 1.6 && y < D.Y + 3.4) || S.muds.some(m => Math.hypot(grNear(x, m.x) - m.x, y - m.y) < 1.9) || (Math.abs(x - D.X - Math.sin(y * .5) * .8) < .75 && y > D.Y && y < gr0River(D.X)), all = [];
  for (let j = 0; j < 44; j++) for (let i = 0; i < 44; i++) { const x = (i + .15 + R() * .7) * GR.P / 44, y = (j + .15 + R() * .7) * GR.P / 44, q = R(); if (open(x, y)) continue; if (q < .62) { all.push(grPut(S, TR[R() * 6 | 0], x, y, { c: .1 })); grShade(S, x, y, 1.7, .5); } else if (q < .97) { grPut(S, BU[R() * 5 | 0], x, y); grShade(S, x, y, .8, .3); } if (R() < .5) { const a = x + (R() - .5) * 1.6, b = y + (R() - .5) * 1.6; if (!open(a, b)) grPut(S, BU[R() * 5 | 0], a, b); } }
  for (const [dx, dy, k] of [[2.1, .3, 3], [1.9, 1.1, 1], [2.3, -.7, 4], [-2.1, -.2, 0], [1.5, 1.35, 2], [-1.7, 1.2, 2]]) grPut(S, BU[k], D.X + dx, D.Y + dy);
  // 木のすき間の、乱れ：触れても通り抜けるだけ
  S.gl0 = []; for (let k = 0; k < 26; k++) { const B = grKit(), a = R() * 3.14, q = .25 + R() * .4; B.card([0, 0, R() * .8], a, q, .5 + R() * 1.2, T.stat); for (const f of B.Q) { f.em = true; f.L.fill(1); } const o = grPut(S, grTpl(B, .6), R() * GR.P, R() * GR.P, { one: true, far: 18, hidden: true }); S.gl0.push(o); }
  // ---- 小屋 ----
  gr0Hut(w, S, T);
  // 川べりの岩と、湧き水
  const RK = k => { const B = grKit({ lo: .3, hi: .8 }); B.lathe([0, 0, -.05], [0, 0, 1], [[.3 + k * .06, 0], [.33 + k * .06, .12], [.22, .26 + k * .04], [0, .32 + k * .05]], T.stone, B.col(170), 7); return grTpl(B, .5); }, RKS = [0, 1, 2].map(RK); for (let k = 0; k < 90; k++) { const x = R() * GR.P, e = R() < .5 ? -1 : 1; grPut(S, RKS[k % 3], x, gr0River(x) + e * (1.1 + R() * .35), { c: .2 }); }
  // 落ちている枝
  const BR = grKit({ lo: .5, hi: .7 }); BR.tube([[-.42, -.03, .03], [-.1, .02, .05], [.2, 0, .04], [.46, .07, .03]], .017, T.bark, BR.col(250), 6); BR.tube([[.1, .01, .045], [.25, -.14, .06]], .009, T.bark, BR.col(250), 5); BR.tube([[-.15, .01, .05], [-.24, .15, .06]], .009, T.bark, BR.col(250), 5); const bt = grTpl(BR, .5);
  S.sticks = []; for (let k = 0; k < 7; k++) for (let n = 0; n < 60; n++) { const a = R() * 6.283, d = 3 + k * 1.7 + R() * 2, x = D.X + Math.cos(a) * d, y = D.Y + 3 + Math.sin(a) * d; if (Math.abs(y - gr0River(x)) < 1.8 || (Math.abs(x - D.X) < 1.6 && Math.abs(y - D.Y) < 1.3) || grHit(S, x, y, .35)) continue; const o = grPut(S, bt, x, y, { one: true, far: 14 }); S.sticks.push(o); grUse(S, 'grstick', x, y, { o }); break; }
  for (const m of S.muds) grUse(S, 'grmud', m.x, m.y, { m }); S.spring = grUse(S, 'grwater', 0, 0);
  // 空：昼は木の葉ごしの白い空、夜は黒
  const wood = grSkyTex((a, v) => 150 + v * 60); grWoods(wood, R, T.jtree, 520, 120, .5); const night = { ...wood, v: wood.v.map((v, i) => v * .1) }; S.sky = wood; S.skies = [wood, night]; S.skyK = 2.2;
  const sx = P => P + GR.P; w.spawn = { x: sx(D.X - .3), y: sx(D.Y - .1), a: -Math.PI / 2 }; w.grCheck = [w.spawn]; return w;
}
function gr0Hut(w, S, T) {
  const D = GR0, { hw, hd } = D, F0 = .72, B0 = 1.02, zr = y => B0 + (F0 - B0) * (y + hd) / (hd * 2), B = grKit({ lo: .34, hi: .8 }), I = grKit({ lit: (p, n) => .13 + .34 * Math.max(0, 1 - Math.hypot(p[0] - .25, p[1] - hd) / 2.2) * (n[1] < -.5 ? .4 : 1) }), dx0 = .02, dx1 = .44, dz = .66;
  const wall = (K, p, U, n, v) => K.quad(p, U, n, T.corr, K.col(v));
  // 外側のトタン。前の壁は、扉の所を空ける
  for (const [K, e, v, s] of [[B, 0, 190, 1], [I, .018, 150, -1]]) {
    const X = hw - e, Y = hd - e, ord = (a, b) => s > 0 ? [a, b] : [b, a], U = (a, b, h) => [a, 0, b, 0, b, h, a, h], face = (a, b, y, z0, z1, n) => { const [p, q] = ord(a, b); wall(K, [[p, y, z1], [q, y, z1], [q, y, z0], [p, y, z0]], U(p, q, z1 - z0), [0, n * s, 0], v); };
    face(-X, dx0, Y, 0, F0, 1); face(dx1, X, Y, 0, F0, 1); face(dx0, dx1, Y, dz, F0, 1); face(X, -X, -Y, 0, B0, -1); for (const g of [-1, 1]) { const [p, q] = ord(g > 0 ? Y : -Y, g > 0 ? -Y : Y); wall(K, [[g * X, p, zr(p)], [g * X, q, zr(q)], [g * X, q, 0], [g * X, p, 0]], U(p, q, .75), [g * s, 0, 0], v); }
  }
  // 屋根：前へ張り出した、明るいトタン
  const o = .16, r = (x, y) => [x, y, zr(y) + .02], ry = [-hd - o, hd + o + .06], rx = hw + o; B.quad([r(-rx, ry[0]), r(rx, ry[0]), r(rx, ry[1]), r(-rx, ry[1])], [0, 0, rx * 2, 0, rx * 2, 2, 0, 2], [0, .2, .98], T.corr, B.col(300)); I.quad([[-rx, ry[1], zr(ry[1]) + .012], [rx, ry[1], zr(ry[1]) + .012], [rx, ry[0], zr(ry[0]) + .012], [-rx, ry[0], zr(ry[0]) + .012]], [0, 0, rx * 2, 0, rx * 2, 2, 0, 2], [0, 0, -1], T.corr, I.col(120)); B.box([-rx, ry[1] - .012, zr(ry[1]) - .02], [rx, ry[1], zr(ry[1]) + .03], T.corr, B.col(260)); for (const g of [-1, 1]) B.quad(g > 0 ? [r(rx, ry[1]), r(rx, ry[0]), [rx, ry[0], zr(ry[0]) - .03], [rx, ry[1], zr(ry[1]) - .03]] : [r(-rx, ry[0]), r(-rx, ry[1]), [-rx, ry[1], zr(ry[1]) - .03], [-rx, ry[0], zr(ry[0]) - .03]], [0, 0, 2, 0, 2, .1, 0, .1], [g, 0, 0], T.wood, B.col(120));
  // 枠木と柱
  for (const x of [dx0 - .02, dx1 + .02]) B.box([x - .022, hd - .03, 0], [x + .022, hd + .02, dz + .03], T.wood, B.col(150)); B.box([dx0 - .04, hd - .03, dz], [dx1 + .04, hd + .02, dz + .045], T.wood, B.col(150)); for (const x of [-hw + .04, 0, hw - .04]) I.box([x - .02, -hd + .02, 0], [x + .02, -hd + .06, B0], T.wood, I.col(180)); I.box([-hw + .02, -hd + .02, .34], [hw - .02, -hd + .045, .375], T.wood, I.col(180));
  // 中：寝台・机・棚・ランタン
  I.box([-hw + .06, -hd + .08, .1], [-hw + .5, .5, .14], T.wood, I.col(200)); I.box([-hw + .07, -hd + .1, .14], [-hw + .49, .49, .185], T.cloth, I.col(210)); I.box([-hw + .1, -hd + .12, .185], [-hw + .46, -hd + .32, .22], T.cloth, I.col(290)); for (const [x, y] of [[-hw + .08, -hd + .1], [-hw + .48, -hd + .1], [-hw + .08, .46], [-hw + .48, .46]]) I.box([x - .015, y - .015, 0], [x + .015, y + .015, .1], T.wood, I.col(160));
  I.box([.48, -hd + .08, .27], [1.1, -hd + .46, .295], T.wood, I.col(230)); for (const [x, y] of [[.51, -hd + .11], [1.07, -hd + .11], [.51, -hd + .43], [1.07, -hd + .43]]) I.box([x - .014, y - .014, 0], [x + .014, y + .014, .27], T.wood, I.col(170)); I.box([.66, -hd + .2, .295], [.8, -hd + .32, .312], T.cloth, I.col(120)); I.box([.668, -hd + .206, .31], [.792, -hd + .314, .316], T.white, I.col(200)); I.lathe([.98, -hd + .2, .295], [0, 0, 1], [[.04, 0], [.045, .02], [.03, .035], [.034, .09], [.02, .11], [0, .115]], T.metal, I.col(200), 8);
  I.lathe([1.02, .2, 0], [0, 0, 1], [[.12, 0], [.13, .1], [.13, .22], [.12, .24], [0, .235]], T.metal, I.col(150), 10);
  const t = grTpl({ Q: [...B.Q, ...I.Q] }, 1.9); grPut(S, t, D.X, D.Y, { one: true });
  // 扉：外へ開く。外の面に「0zero」の板
  const L = S.door = { a: 0, open: false, hx: D.X + dx0, hy: D.Y + hd, w: dx1 - dx0 }, dq = grKit({ lo: .4, hi: .7 }); dq.box([0, 0, .015], [L.w, .022, dz - .005], T.corr, dq.col(150)); for (const z of [.08, .32, .58]) dq.box([.01, .022, z - .02], [L.w - .01, .034, z + .02], T.wood, dq.col(150)); dq.quad([[.04, .037, .54], [L.w - .04, .037, .54], [L.w - .04, .037, .38], [.04, .037, .38]], GR_U, [0, 1, 0], T.sign0, dq.col(230)); dq.box([L.w - .05, .02, .28], [L.w - .035, .05, .34], T.metal, dq.col(120)); dq.box([L.w - .05, -.03, .28], [L.w - .035, 0, .34], T.metal, dq.col(120));
  const buf0 = []; S.objs.push({ x: L.hx, y: L.hy, r: .7, dyn: () => grRot(dq.Q, L.a * 1.9, 0, buf0) }); const rc = L.rect = [L.hx, L.hy - .04, L.hx + L.w, L.hy + .06]; S.rects.push(rc);
  const Y = D.Y, X = D.X, e = .05; S.rects.push([X - hw - e, Y - hd - e, X + hw + e, Y - hd + e], [X - hw - e, Y - hd, X - hw + e, Y + hd], [X + hw - e, Y - hd, X + hw + e, Y + hd], [X - hw, Y + hd - e, X + dx0, Y + hd + e], [X + dx1, Y + hd - e, X + hw, Y + hd + e], [X - hw, Y - hd, X - hw + .46, Y + .42], [X + .52, Y - hd, X + 1.1, Y - hd + .4], [X + .93, Y + .12, X + 1.12, Y + .3]);
  grUse(S, 'grdoor0', X + (dx0 + dx1) / 2, Y + hd); grUse(S, 'grbook0', X + .73, Y - hd + .26); grUse(S, 'grclock0', X - .24, Y - hd + .04); grUse(S, 'grbox0', X + 1.02, Y + .2, { n: 0 });
  // 時計：いちばん奥の壁。暗い所では、数字と針だけが光る
  const C = [-.24, -hd + .05, .54], cb = grKit({ lit: () => .3 }); cb.lathe([C[0], C[1] - .03, C[2]], [0, 1, 0], [[.15, 0], [.15, .035], [.135, .042], [.13, .03]], T.metal, cb.col(120), 16); const disc = tex => { const k = grKit({ lit: () => .5 }); k.quad([[C[0] + .132, C[1] + .006, C[2] + .132], [C[0] - .132, C[1] + .006, C[2] + .132], [C[0] - .132, C[1] + .006, C[2] - .132], [C[0] + .132, C[1] + .006, C[2] - .132]], [.999, 0, 0, 0, 0, .999, .999, .999], [0, 1, 0], tex, k.col(200)); return k.Q; }, dd = disc(T.face), dn = disc(T.faceN); for (const f of dn) { f.em = true; f.L.fill(.9); }
  S.objs.push({ x: X, y: Y, r: 1.4, far: 6, dyn: () => { const Q = [...cb.Q, ...(S.night ? dn : dd)], hand = (a, l, wd, v) => { const x = Math.sin(a), z = Math.cos(a), y = C[1] + .012, p = (f, s) => [C[0] + x * f + z * s, y, C[2] + z * f - x * s]; const k = v ? .9 : .4; Q.push({ P: [...p(l, wd * .4), ...p(l, -wd * .4), ...p(-.02, -wd), ...p(-.02, wd)], U: GR_U, L: Array(12).fill(k), nx: 0, ny: 1, nz: 0, tex: v ? T.white : T.black, cr: 1, cg: 1, cb: 1, two: true, em: !!v }); }; const s = grL ? grL.clock : 0; hand(s / 43200 * 6.283185, .066, .008, S.night); hand(s / 3600 * 6.283185, .1, .0055, S.night); hand(Math.floor(s) / 60 * 6.283185, .112, .0025, S.night); return Q; } });
}
