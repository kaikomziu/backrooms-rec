// ---------- Level ??? η（見覚えのある遊園地）の地図 ----------
// ・1 マス＝約 3 m。遊園地は PK.P マスごとに輪のようにつながっている（まっすぐ歩き続けると、また同じ遊園地に着く。コースターが「無限に続く」のも、このため）
// ・カメラはいつも [P, 2P) の中にいて、端を越えると反対側へ移る（updateLevel22n の pkWrap）。物は、いちばん近い写しを描く
// ・下の座標（x, y）は 0〜P。PK.P を足したものが、世界の座標になる
const PK = { P: 200, K: 1024 / 200, EYE: .56, SUN: [.36, -.7, .62], PLAZA: [100, 112, 12] };
const PKT = {}, PKB = {}, PKS = { w: 2048, h: 640, T: 1.5, ready: false };
const PK_COL = { plain: [92, 86, 96], blue: [58, 112, 196], green: [70, 156, 96], yellow: [226, 184, 62], red: [194, 58, 54], purple: [138, 84, 178] };
const PK_JP = { plain: '観覧車', blue: '青い観覧車', green: '緑の観覧車', yellow: '黄色の観覧車', red: '赤の観覧車', purple: '紫の観覧車' };
const pkMod = (v, n) => ((v % n) + n) % n;

function pkLight(x, y, z, nx, ny, nz) { const S = PK.SUN, k = .6 + .12 * nz + .62 * Math.max(0, nx * S[0] + ny * S[1] + nz * S[2]); l9Out[0] = k * 1.03; l9Out[1] = k; l9Out[2] = k * 1.01; }
// 六面すべてがある箱（bx）と、中が見える筒（tube）を足した道具
function pkKit(o) {
  const B = l10Kit(o || { x: 0, y: 0, c: 1, s: 0 }, pkLight);
  B.bx = (x0, y0, x1, y1, z0, z1, tex, col) => { const p = { step: 99, col }; B.wall(false, y0, x0, x1, z0, z1, [0, -1, 0], tex, p); B.wall(false, y1, x0, x1, z0, z1, [0, 1, 0], tex, p); B.wall(true, x0, y0, y1, z0, z1, [-1, 0, 0], tex, p); B.wall(true, x1, y0, y1, z0, z1, [1, 0, 0], tex, p); B.flat(x0, y0, x1, y1, z1, 1, tex, p); B.flat(x0, y0, x1, y1, z0, -1, tex, p); };
  B.tube = (x, y, z0, r0, z1, r1, seg, tex, col, alt) => { for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832, m = (a + b) / 2, h = Math.hypot(z1 - z0, r1 - r0) || 1, q = Math.max(.12, r0 * 6.2832 / seg); B.quad([[x + Math.cos(a) * r1, y + Math.sin(a) * r1, z1], [x + Math.cos(b) * r1, y + Math.sin(b) * r1, z1], [x + Math.cos(b) * r0, y + Math.sin(b) * r0, z0], [x + Math.cos(a) * r0, y + Math.sin(a) * r0, z0]], [i * q, 0, (i + 1) * q, 0, (i + 1) * q, h, i * q, h], [Math.cos(m) * (z1 - z0) / h, Math.sin(m) * (z1 - z0) / h, (r0 - r1) / h], tex, { two: true, col: alt && i & 1 ? alt : col }); } };
  B.disc = (x, y, z, r, seg, up, tex, col) => { for (let i = 0; i < seg; i += 2) { const p = [i, i + 1, i + 2].map(k => [x + Math.cos(k / seg * 6.2832) * r, y + Math.sin(k / seg * 6.2832) * r, z]); B.quad([[x, y, z], ...p], [x, y, ...p.flatMap(q => [q[0], q[1]])], [0, 0, up], tex, { col, two: true }); } };
  return B;
}

// ================= コースターの線路（P で一周して、また同じ所へつながる） =================
const PK_TRK = [[104, 60, .2], [112, 60, .2], [120, 60, .2], [130, 60, .3], [140, 58, 3], [150, 57, 6.4], [158, 57.5, 9.4], [165, 59, 9.8], [173, 65, 4], [181, 73, 1.4], [189, 81, 3.6], [198, 85, 6.4], [208, 80, 5.4], [218, 70, 2], [228, 60, 1.3], [238, 50, 4.5], [248, 42, 6.2], [258, 40, 2.4], [268, 42, 1.4], [278, 48, 4], [288, 56, 2.4], [296, 59.6, .6]];
function pkTrack() {
  const n = PK_TRK.length, P = PK.P, at = i => { const k = Math.floor(i / n), p = PK_TRK[i - k * n]; return [p[0] + k * P, p[1], p[2]]; }, pts = [], DS = .25;
  for (let i = 0; i < n; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < 80; j++) { const t = j / 80, t2 = t * t, t3 = t2 * t; pts.push([0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } }
  pts.push([pts[0][0] + P, pts[0][1], pts[0][2]]);
  const o = []; let need = 0, len = 0; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); while (need <= len + l) { const t = (need - len) / l; o.push([a[0] + (b[0] - a[0]) * t + P, a[1] + (b[1] - a[1]) * t + P, Math.max(.2, a[2] + (b[2] - a[2]) * t)]); need += DS; } len += l; }
  const N = o.length; for (let i = 0; i < N; i++) { const a = o[(i + N - 2) % N], b = o[(i + 2) % N]; let dx = b[0] - a[0]; dx -= P * Math.round(dx / P); const dy = b[1] - a[1], h = Math.hypot(dx, dy); o[i].push(Math.atan2(dy, dx), (b[2] - a[2]) / h); }
  return { p: o, N, DS, len: N * DS, st: 9 };   // p：[x, y, z, 向き, 傾き] / st：駅の位置
}
// 線路の上の、s の位置（x は世界の座標に折り返す）
function pkOnTrack(T, s) { const f = pkMod(s, T.len) / T.DS, i = Math.floor(f) % T.N, t = f - Math.floor(f), a = T.p[i], b = T.p[(i + 1) % T.N], P = PK.P; let dx = b[0] - a[0], da = b[3] - a[3]; dx -= P * Math.round(dx / P); da = Math.atan2(Math.sin(da), Math.cos(da)); return { x: P + pkMod(a[0] + dx * t, P), y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, a: a[3] + da * t, g: a[4] + (b[4] - a[4]) * t }; }

// ================= 世界 =================
function buildLevel22n(seed) {
  pkTex(); const P = PK.P, R = mulberry32(seed + 22), N = 1024;
  const w = { name: 'level22n', park22: true, open: true, MW: P * 3, MH: P * 3, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .0085, eye: PK.EYE, fog: [196, 212, 214], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, t: 0, feet: 0, items: [], spin: [], lamps: [], trees: [], solids: [], wheels: [], purple: 0, picked: new Set(), fok: new Map(), folk: null, ride: null, clock: 0 };
  w.pav = new Uint8Array(N * N); w.shd = new Uint8Array(N * N).fill(255); w.wet = new Uint8Array(N * N);
  const K = PK.K, paint = (x0, y0, x1, y1, f) => { for (let j = Math.floor(y0 * K); j <= y1 * K; j++) for (let i = Math.floor(x0 * K); i <= x1 * K; i++) f((j & 1023) << 10 | i & 1023, (i + .5) / K, (j + .5) / K); };
  // ---- 地面：道と広場 ----
  const soft = v => Math.max(0, Math.min(255, 128 + v * 150)), disc = (x, y, r) => paint(x - r - 1, y - r - 1, x + r + 1, y + r + 1, (k, a, b) => { const v = soft(r - Math.hypot(a - x, b - y)); if (v > w.pav[k]) w.pav[k] = v; });
  const road = (x0, y0, x1, y1, r) => paint(Math.min(x0, x1) - r - 1, Math.min(y0, y1) - r - 1, Math.max(x0, x1) + r + 1, Math.max(y0, y1) + r + 1, (k, a, b) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy))), v = soft(r - Math.hypot(a - x0 - dx * t, b - y0 - dy * t)); if (v > w.pav[k]) w.pav[k] = v; });
  const [px, py, pr] = PK.PLAZA; disc(px, py, pr); road(100, 112, 100, 212, 3); road(100, 112, 100, 64, 2); road(100, 64, 100, 12, 1.4); road(100, 63.5, 124, 63.5, 1.8);
  // 観覧車：いちばん大きいのが 1 つと、5 つの色
  const wheel = (kind, x, y, r, n, sp, tx, ty) => { const a = Math.atan2(ty - y, tx - x), o = { kind, x: P + x, y: P + y, R: r, N: n, sp, a, ax: Math.cos(a), ay: Math.sin(a), tx: -Math.sin(a), ty: Math.cos(a), hub: r + 1.32, rot: R() * 6.28, col: PK_COL[kind], big: r > 12 }; w.wheels.push(o); disc(x, y, r * .5 + 2); road(x, y, tx, ty, 1.7); return o; };
  wheel('plain', 111, 91, 17, 48, .072, 108, 107); wheel('blue', 70, 97, 9, 20, .11, 90, 107); wheel('green', 62, 128, 9, 20, .105, 90, 116); wheel('yellow', 142, 106, 9, 20, .115, 111, 113); wheel('red', 142, 136, 9, 20, .11, 110, 118); wheel('purple', 78, 73, 9, 20, .1, 99, 98);
  for (const [x, y, r] of [[84, 124, 4.6], [118, 123, 4.4], [121, 143, 6], [77, 148, 5], [90, 143, 2]]) disc(x, y, r); road(84, 124, 95, 118, 1.4); road(118, 123, 106, 118, 1.4); road(121, 143, 100, 140, 1.4); road(77, 148, 100, 146, 1.3);
  // ---- 置く道具 ----
  const item = (x, y, a, r, f, far) => { const o = { x: P + x, y: P + y, c: Math.cos(a), s: Math.sin(a) }, B = pkKit(o); f(B, o); for (const b of B.solids) w.solids.push({ x: o.x, y: o.y, r: r + 1, o, b }); w.items.push({ x: o.x, y: o.y, r, q: B.Q, far }); return B; };
  const solid = (x, y, r) => w.solids.push({ x: P + x, y: P + y, r: r + 1, cr: r });
  const use = (x, y, id, more) => { const s = { x: P + x, y: P + y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, pk: true, ...more }; w.sprites.push(s); return s; };
  const shade = (x, y, r, k) => paint(x - r, y - r, x + r, y + r, (i, a, b) => { const q = 1 - Math.hypot(a - x, b - y) / r; if (q > 0) w.shd[i] = Math.max(70, w.shd[i] * (1 - k * Math.min(1, q * 1.8))); });
  const T = PKT;
  for (const o of w.wheels) pkWheelBase(w, o, use);
  pkPlaces(w, { item, solid, use, shade, R });
  // ---- コースター ----
  w.trk = pkTrack(); w.train = { s: w.trk.st, v: 0, wait: 0 }; pkStation(w, { item, use, shade });
  w.cols = []; for (let i = 0; i < w.trk.N; i += 18) { const p = w.trk.p[i]; if (p[2] > 1) { w.cols.push(i); shade(p[0] - P, p[1] - P, .9, .3); } }
  // ---- 水たまり：遠くだと水色、近くだと赤い ----
  w.puds = [[104.6, 122.5, 1.5], [91.5, 114, 1.3], [117, 107.5, 1.25], [129, 127, 1.6], [83, 91, 1.4], [101, 77, 1.1], [70, 140, 1.5], [147, 119, 1.4], [98, 157, 1.2], [121, 66, 1]].map(([x, y, r], i) => ({ x: P + x, y: P + y, r, p: i * 2.3 }));
  for (const u of w.puds) paint(u.x - P - u.r * 1.8, u.y - P - u.r * 1.8, u.x - P + u.r * 1.8, u.y - P + u.r * 1.8, (k, a, b) => { const v = pkPud(u, P + a, P + b); if (v < 1.45) w.wet[k] = Math.max(0, Math.min(255, 128 + (1 - v) * 260)); });
  // ---- 木：道と乗り物をよけて植える ----
  const free = (x, y, r) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (w.pav[(((y + j * r) * K) & 1023) << 10 | ((x + i * r) * K) & 1023] > 20) return false; for (const o of w.wheels) { const dx = x + P - o.x, dy = y + P - o.y; if (Math.abs(dx * o.ax + dy * o.ay) < 4.5 && Math.abs(dx * o.tx + dy * o.ty) < o.R + 2.5) return false; } for (let i = 0; i < w.trk.N; i += 6) { const p = w.trk.p[i]; let dx = p[0] - P - x; dx -= P * Math.round(dx / P); if (Math.abs(dx) < 2.4 && Math.abs(p[1] - P - y) < 2.4) return false; } return !w.trees.some(t => Math.hypot(t.x - P - x, t.y - P - y) < 2.1); };
  const tree = (x, y, h) => { const wd = h * (.15 + R() * .05), n = 15, f = []; for (let k = 0; k < n; k++) { const t = (k + .5) / n, a = k * 2.4 + R(), q = wd * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .84)), .7) * .62; f.push([Math.cos(a) * q, Math.sin(a) * q, h * (.12 + t * .78), wd * (1.02 - t * .42) + .12, (R() * 3) | 0, .8 + t * .32 + R() * .1]); } w.trees.push({ x: P + x, y: P + y, h, wd, f }); w.solids.push({ x: P + x, y: P + y, r: 1.2, cr: .14 }); shade(x - .8, y + 1.4, wd * 2.1, .42); };
  for (let y = 118; y < 196; y += 6.4) for (const s of [-1, 1]) { const x = 100 + s * 5.2 + (R() - .5), h = 3.6 + R() * 1.8; if (!(s > 0 && y < 135) && free(x, y, .7)) tree(x, y, h); }   // 並木（はじめに立つ所から、観覧車がよく見えるように、右の手前は空けておく）
  for (let k = 0, m = 0; k < 900 && m < 150; k++) { const x = R() * P, y = R() * P; if (Math.hypot(x - 106, y - 122) < 17 || !free(x, y, 1)) continue; tree(x, y, 2.8 + R() * 3.4); m++; }
  w.spawn = { x: P + 100.4, y: P + 137, a: -Math.PI / 2 + .17 };
  w.sampleFn = () => .74; w.blockFn = (x, y) => pkBlocked(w, x, y); return w;
}
// 水たまりの形。1 より小さければ、中
const pkPud = (u, x, y) => { const dx = x - u.x, dy = y - u.y, a = Math.atan2(dy, dx); return Math.hypot(dx, dy * 1.25) / (u.r * (1 + .17 * Math.sin(a * 2 + u.p) + .1 * Math.sin(a * 3 + u.p * 2) + .06 * Math.sin(a * 5 + 1))); };
function pkBlocked(w, x, y) {
  const r = PLAYER_R * .8; for (const s of w.solids) { const dx = s.x - x, dy = s.y - y, d = dx * dx + dy * dy; if (d > s.r * s.r) continue; if (s.cr) { if (d < (s.cr + r) ** 2) return true; continue; } const q = l9Loc(s.o, x, y); if (q[0] > s.b[0] - r && q[0] < s.b[2] + r && q[1] > s.b[1] - r && q[1] < s.b[3] + r) return true; } return false;
}

// ================= 観覧車の足もとと、ゴンドラ =================
function pkWheelBase(w, o, use) {
  // 自分の x：車輪の面に沿う向き / y：軸の向き（広場の側が +）
  const f = { x: o.x, y: o.y, c: Math.cos(o.a - Math.PI / 2), s: Math.sin(o.a - Math.PI / 2) }, B = pkKit(f), T = PKT, c = o.col, L = o.big ? 4.6 : 3, C = o.kind === 'plain' ? [186, 188, 190] : c.map(v => v * .8 + 30);
  B.bx(-L, -.75, L, 2.3, -.05, .05, T.deck); for (const s of [-1, 1]) for (const z of [.17, .36]) { B.bar([-L, s * .78, z], [s > 0 ? -.85 : L, s * .78, z], .018, T.metal, { col: C }); if (s > 0) B.bar([.85, .78, z], [L, .78, z], .018, T.metal, { col: C }); }
  for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) if (s < 0 || Math.abs(k) > 0) B.bar([k * L / 4, s * .78, 0], [k * L / 4, s * .78, .38], .018, T.metal, { col: C });
  B.solids.push([-L, -.8, L, .7]);
  B.bx(1.2, 1.3, 1.95, 2.05, .05, .82, T.white, C); B.bx(1.12, 1.22, 2.03, 2.13, .82, .9, T.metal, [120, 120, 124]); B.flat(1.3, 1.29, 1.85, 1.29, .6, 1, T.dark); B.wall(false, 1.292, 1.32, 1.83, .4, .72, [0, -1, 0], T.dark, { step: 9 }); B.wall(false, 2.058, 1.32, 1.83, .4, .72, [0, 1, 0], T.dark, { step: 9 }); B.solids.push([1.2, 1.3, 1.95, 2.05]);   // 係員の小屋（だれもいない）
  o.leg = [o.R * .4, 1.2 + o.R * .15]; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const e of [0, 1]) { const x = sx * (o.leg[0] + e * (o.big ? 1.7 : 1)), y = sy * o.leg[1]; B.bx(x - .28, y - .28, x + .28, y + .28, 0, .16, T.conc); B.solids.push([x - .28, y - .28, x + .28, y + .28]); }
  for (const b of B.solids) w.solids.push({ x: f.x, y: f.y, r: o.R * .4 + 6, o: f, b }); w.items.push({ x: f.x, y: f.y, r: 5, q: B.Q, far: 70 });
  const H = pkKit({ x: 0, y: 0, c: f.c, s: f.s }), hr = o.big ? 1 : .62; H.cyl(0, 0, 0, 'y', hr, 1.25, T.metal, T.metal, 16); for (const s of [-1, 1]) H.cyl(0, s * 1.3, 0, 'y', hr * .55, .08, T.white, T.white, 12); if (o.kind !== 'plain') for (const q of H.Q) { q.cr = c[0] / 200; q.cg = c[1] / 200; q.cb = c[2] / 200; } o.hq = H.Q;
  // ゴンドラ：つり下げる所が原点。八角形で、窓に硝子は無い
  const G = pkKit({ x: 0, y: 0, c: f.c, s: f.s }), gc = o.kind === 'plain' ? [120, 112, 122] : c, lt = gc.map(v => v * .5 + 100), Z0 = -1.2; o.gz = Z0;
  G.disc(0, 0, Z0, .46, 8, 1, T.deck); G.tube(0, 0, Z0 - .07, .3, Z0, .46, 8, T.metal, gc); G.tube(0, 0, Z0, .46, Z0 + .34, .47, 8, T.white, gc); G.tube(0, 0, Z0 + .34, .475, Z0 + .385, .475, 8, T.white, lt);
  G.tube(0, 0, -.32, .47, -.25, .5, 8, T.white, gc); G.tube(0, 0, -.25, .5, -.06, .06, 8, T.white, lt, gc); for (const s of [-1, 1]) G.bx(s * .3 - .09, -.24, s * .3 + .09, .24, Z0 + .02, Z0 + .17, T.wood, [170, 130, 100]); o.gq = G.Q;
  const a = o.a, u = use(o.x - PK.P + o.ax * 1.25, o.y - PK.P + o.ay * 1.25, 'pkwheel', { wheel: o }); o.deck = { x: o.x + o.ax * 1.5, y: o.y + o.ay * 1.5, a }; return u;
}

// ================= ほかの遊具と、園内の物 =================
function pkPlaces(w, { item, solid, use, shade, R }) {
  const T = PKT, P = PK.P, RED = [206, 92, 84], CRM = [236, 224, 200], TEAL = [92, 168, 170], YEL = [228, 194, 104], G9 = [150, 154, 158];
  // 入口の門（字は、こすれて読めない所がある）
  item(100, 149, 0, 5, B => { for (const s of [-1, 1]) { B.bx(s * 3.3 - .4, -.4, s * 3.3 + .4, .4, 0, 2.5, T.white, RED); B.bx(s * 3.3 - .48, -.48, s * 3.3 + .48, .48, 2.5, 2.66, T.white, CRM); B.tube(s * 3.3, 0, 2.66, .4, 3.3, .02, 8, T.white, CRM, RED); B.solids.push([s * 3.3 - .4, -.4, s * 3.3 + .4, .4]); } B.bx(-2.9, -.12, 2.9, .12, 1.9, 2.75, T.white, CRM); for (const s of [-1, 1]) { const p = s < 0 ? [2.7, -2.7] : [-2.7, 2.7]; B.quad([[p[0], s * .13, 2.68], [p[1], s * .13, 2.68], [p[1], s * .13, 1.97], [p[0], s * .13, 1.97]], s < 0 ? [.999, 0, 0, 0, 0, .999, .999, .999] : [.999, 0, 0, 0, 0, .999, .999, .999], [0, s, 0], T.sign); } });
  item(95, 146, .1, 2, B => { B.bx(-.8, -.6, .8, .6, 0, .95, T.white, TEAL); B.wall(true, .81, -.35, .35, .42, .78, [1, 0, 0], T.dark, { step: 9 }); B.bx(.8, -.42, 1, .42, .36, .41, T.wood); B.quad([[-1, -.8, .92], [1.05, -.8, .92], [1.05, 0, 1.35], [-1, 0, 1.35]], [0, 0, 2, 0, 2, 1, 0, 1], [0, -.45, .9], T.stripe, { two: true }); B.quad([[-1, .8, .92], [1.05, .8, .92], [1.05, 0, 1.35], [-1, 0, 1.35]], [0, 0, 2, 0, 2, 1, 0, 1], [0, .45, .9], T.stripe, { two: true }); B.solids.push([-.8, -.6, 1, .6]); }); use(96.1, 146.1, 'pklook', { k: 'ticket' });
  // 時計塔：針は renderer 側（pkClock）で動かす
  item(100, 112, 0, 2, B => { B.tube(0, 0, 0, 1.1, .22, 1.1, 12, T.conc); B.disc(0, 0, .22, 1.1, 12, 1, T.conc); B.bx(-.3, -.3, .3, .3, .22, 2.3, T.white, CRM); B.bx(-.52, -.52, .52, .52, 2.3, 3.26, T.white, TEAL); B.tube(0, 0, 3.26, .8, 3.8, .02, 4, T.white, RED); for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const X = a * .525, Y = b * .525, u = -b * .42, v = a * .42; B.quad([[X - u, Y - v, 3.2], [X + u, Y + v, 3.2], [X + u, Y + v, 2.36], [X - u, Y - v, 2.36]], [0, 0, .999, 0, .999, .999, 0, .999], [a, b, 0], T.dial); } }, 90); solid(100, 112, 1.05); shade(99, 114, 2.6, .35); use(100, 112, 'pkclock');
  // 売店・ベンチ
  for (const [x, y, a, c] of [[92, 104.5, .8, RED], [110, 119.8, -2.3, TEAL]]) { item(x, y, a, 2, B => { B.bx(-1, -.6, 1, -.5, 0, 1.05, T.white, c); B.bx(-1, .35, 1, .5, 0, .4, T.white, CRM); B.bx(-1, -.6, -.92, .5, 0, 1.05, T.white, c); B.bx(.92, -.6, 1, .5, 0, 1.05, T.white, c); B.bx(-1.04, .3, 1.04, .58, .4, .44, T.wood); B.quad([[-1.15, -.7, 1.32], [1.15, -.7, 1.32], [1.15, .95, 1], [-1.15, .95, 1]], [0, 0, 2.3, 0, 2.3, 1, 0, 1], [0, .19, .98], T.stripe, { two: true }); for (let k = 0; k < 5; k++) B.tube(-.7 + k * .35, .43, .44, .035, .56, .05, 6, T.white, [YEL, RED, TEAL][k % 3]); B.solids.push([-1, -.6, 1, .6]); }); use(x - Math.sin(a) * .6, y + Math.cos(a) * .6, 'pklook', { k: 'stall' }); shade(x, y, 2, .4); }
  for (let k = 0; k < 7; k++) { const a = [.35, 1.05, 2.1, 2.8, 3.6, 5.3, 5.95][k], x = 100 + Math.cos(a) * 10.4, y = 112 + Math.sin(a) * 10.4; if (w.wheels.some(o => { const dx = P + x - o.x, dy = P + y - o.y; return Math.abs(dx * o.ax + dy * o.ay) < 3 && Math.abs(dx * o.tx + dy * o.ty) < 7; })) continue; item(x, y, a + Math.PI / 2, 1, B => { B.bx(-.55, -.14, .55, .14, .14, .17, T.wood); B.bx(-.55, -.17, .55, -.13, .22, .36, T.wood); for (const s of [-1, 1]) { B.bx(s * .45 - .02, -.15, s * .45 + .02, .13, 0, .14, T.metal, G9); B.bx(s * .45 - .02, -.17, s * .45 + .02, -.14, .14, .36, T.metal, G9); } B.solids.push([-.55, -.17, .55, .14]); }, 45); if (k % 2) use(x, y, 'pkbench'); }
  // メリーゴーラウンド
  { const x = 84, y = 124; item(x, y, 0, 4, B => { B.tube(0, 0, 0, 3.3, .1, 3.3, 20, T.white, CRM); B.tube(0, 0, 1.7, 3.5, 2.6, .1, 16, T.white, CRM, RED); B.tube(0, 0, 1.45, 3.5, 1.7, 3.5, 16, T.white, TEAL, YEL); B.disc(0, 0, 1.7, 3.45, 16, -1, T.white, [150, 140, 128]); B.tube(0, 0, 2.6, .12, 3, .02, 6, T.metal, YEL); }); solid(x, y, 3.3); shade(x, y, 5, .45);
    const S = pkKit(), H = pkKit(), C = [236, 230, 220]; S.disc(0, 0, .105, 3.28, 20, 1, T.deck); S.tube(0, 0, .1, .75, 1.7, .75, 10, T.white, CRM, TEAL); H.bx(-.2, -.075, .2, .075, .3, .47, T.white, C); H.bar([.17, 0, .42], [.29, 0, .64], .05, T.white, { col: C }); H.bx(.25, -.045, .42, .045, .58, .68, T.white, C); H.bx(.2, -.02, .25, .02, .52, .72, T.white, RED); H.bx(-.09, -.085, .09, .085, .44, .5, T.white, RED); H.bar([-.2, 0, .44], [-.32, 0, .26], .02, T.white, { col: RED }); for (const [a, b, d] of [[.15, .05, .1], [.15, -.05, .02], [-.16, .05, -.06], [-.16, -.05, -.13]]) H.bar([a, b, .32], [a + d, b, .1], .022, T.white, { col: C });
    w.spin.push({ x: P + x, y: P + y, r: 3.5, type: 'horse', sp: .32, q: S.Q, hq: H.Q }); use(x + 3.3, y - 1.1, 'pklook', { k: 'horse' }); use(x + 2.4, y - 2.5, 'pklook', { k: 'horse' }); w.horse = { x: P + x, y: P + y }; }
  // コーヒーカップ
  { const x = 118, y = 123, S = pkKit(), C = pkKit(); S.tube(0, 0, 0, 3, .08, 3, 20, T.white, TEAL); S.disc(0, 0, .08, 3, 20, 1, T.deck); S.tube(0, 0, .08, .3, .5, .24, 8, T.white, YEL); S.tube(0, 0, .5, .24, .8, .42, 8, T.white, CRM); C.tube(0, 0, .02, .72, .06, .5, 12, T.white, CRM); C.tube(0, 0, .05, .44, .44, .62, 12, T.white, CRM, [250, 246, 236]); C.tube(0, 0, .37, .612, .42, .63, 12, T.white, RED); C.disc(0, 0, .16, .46, 12, 1, T.wood); C.tube(0, 0, .16, .04, .36, .04, 6, T.metal, G9); C.disc(0, 0, .36, .16, 8, 1, T.metal, YEL); C.bar([.62, 0, .36], [.78, 0, .3], .03, T.white, { col: CRM }); C.bar([.78, 0, .3], [.58, 0, .14], .03, T.white, { col: CRM });
    w.spin.push({ x: P + x, y: P + y, r: 3.1, type: 'cup', sp: -.22, q: S.Q, hq: C.Q }); solid(x, y, 3); shade(x, y, 4.2, .25); use(x - 2.9, y - 1.4, 'pklook', { k: 'cup' }); use(x - 1.5, y + 2.9, 'pklook', { k: 'cup' }); }
  // 空中ブランコ
  { const x = 77, y = 148, S = pkKit(), C = pkKit(); S.tube(0, 0, 0, .5, 3.7, .3, 10, T.white, CRM, TEAL); S.tube(0, 0, 3.7, 2.3, 4.05, 2.4, 16, T.white, YEL, RED); S.tube(0, 0, 4.05, 2.4, 4.7, .1, 16, T.white, CRM, RED); S.disc(0, 0, 3.7, 2.3, 16, -1, T.white, [140, 132, 122]); C.bx(-.09, -.1, .09, .1, -.02, .01, T.white, RED); C.bx(-.11, -.1, -.08, .1, 0, .17, T.white, RED); w.spin.push({ x: P + x, y: P + y, r: 4, type: 'chair', sp: .5, q: S.Q, hq: C.Q }); solid(x, y, .9); shade(x, y, 3.4, .35); use(x + .9, y - .4, 'pklook', { k: 'chair' }); }
  // 小さな公園：すべり台・ブランコ・ジャングルジム
  item(124, 145, .5, 3, B => { for (const [u, v] of [[-.9, -.25], [-.9, .25], [-.4, -.25], [-.4, .25]]) B.bx(u - .025, v - .025, u + .025, v + .025, 0, 1.12, T.metal, G9); B.bx(-.95, -.3, -.35, .3, .78, .82, T.metal, YEL); for (let k = 1; k < 6; k++) B.bar([-.9 - .08 * (6 - k), -.2, k * .13], [-.9 - .08 * (6 - k), .2, k * .13], .015, T.metal, { col: G9 }); for (const s of [-1, 1]) { B.bar([-1.42, s * .2, 0], [-.92, s * .2, .82], .018, T.metal, { col: G9 }); B.quad([[-.36, s * .2, .92], [1.1, s * .2, .2], [1.1, s * .2, .08], [-.36, s * .2, .8]], [0, 0, 1.6, 0, 1.6, .1, 0, .1], [0, s, 0], T.white, { two: true, col: RED }); } B.quad([[-.36, -.2, .81], [-.36, .2, .81], [1.1, .2, .09], [1.1, -.2, .09]], [0, 0, .4, 0, .4, 1.6, 0, 1.6], [.44, 0, .9], T.metal, { two: true, col: [220, 224, 226] }); B.solids.push([-1.45, -.3, 1.1, .3]); }); use(124, 145, 'pklook', { k: 'slide' });
  { const x = 119, y = 140.5; item(x, y, 0, 2, B => { for (const s of [-1, 1]) for (const e of [-1, 1]) B.bar([s * 1.05, e * .42, 0], [s * 1, 0, 1.1], .025, T.metal, { col: TEAL }); B.bar([-1.05, 0, 1.1], [1.05, 0, 1.1], .028, T.metal, { col: TEAL }); B.solids.push([-1.1, -.1, 1.1, .1]); }); const C = pkKit(); C.bx(-.17, -.07, .17, .07, -.01, .015, T.wood); w.spin.push({ x: P + x, y: P + y, r: 1.2, type: 'swing', sp: 0, q: [], hq: C.Q }); use(x, y, 'pklook', { k: 'swing' }); }
  w.gym = { x: P + 117.5, y: P + 146 }; w.solids.push({ x: w.gym.x, y: w.gym.y, r: 2.4, o: { x: w.gym.x, y: w.gym.y, c: 1, s: 0 }, b: [-.8, -.8, .8, .8] });
  // 街灯：腕が左右に伸びた形
  for (const [x, y] of [[106, 129], [94, 130], [106, 141], [94, 157], [106, 165], [94, 178], [90.5, 119], [112, 109.6], [96.5, 92], [103.5, 78], [122, 129], [76, 118], [128, 110]]) { w.lamps.push({ x: P + x, y: P + y, a: R() < .5 ? 0 : .3 }); solid(x, y, .08); }
}
function pkStation(w, { item, use, shade }) {
  const T = PKT, RED = [206, 92, 84], CRM = [236, 224, 200];
  item(112.5, 60, 0, 9, B => { B.bx(-7.5, .75, 7.5, 2.4, -.04, .06, T.deck); for (let k = -3; k <= 3; k++) { B.bx(k * 2.3 - .05, -1.15, k * 2.3 + .05, -1.05, 0, 1.55, T.metal, CRM); if (k) B.bx(k * 2.3 - .05, 1.95, k * 2.3 + .05, 2.05, 0, 1.55, T.metal, CRM); } for (const [s, n] of [[-1.5, -1], [2.5, 1]]) B.quad([[-7.7, .5, 2.1], [7.7, .5, 2.1], [7.7, s, 1.5], [-7.7, s, 1.5]], [0, 0, 15, 0, 15, 2, 0, 2], [0, n * .29, .95], T.stripe, { two: true }); for (const [a, b] of [[-7.5, -.95], [.95, 7.5]]) for (const z of [.18, .36]) B.bar([a, .72, z], [b, .72, z], .018, T.metal, { col: RED }); B.solids.push([-7.5, -1.2, 7.5, .7]); }, 80); shade(112.5, 60.6, 5, .35); shade(107, 60.6, 4, .35); shade(118, 60.6, 4, .35); use(112.5, 61, 'pkcoaster');
  const C = pkKit(), car = (B, front) => { B.bx(-.55, -.32, .55, .32, .1, .2, T.metal, [90, 90, 96]); for (const s of [-1, 1]) B.bx(-.55, s * .32 - .03, .55, s * .32 + .03, .16, .4, T.white, RED); B.bx(-.55, -.32, -.49, .32, .16, .62, T.white, RED); B.bx(-.46, -.26, -.18, .26, .2, .3, T.dark); if (front) { B.quad([[.55, -.32, .4], [.55, .32, .4], [.92, .2, .16], [.92, -.2, .16]], [0, 0, 1, 0, 1, .5, 0, .5], [.55, 0, .8], T.white, { two: true, col: YELC }); for (const s of [-1, 1]) B.quad([[.55, s * .32, .4], [.55, s * .32, .1], [.92, s * .2, .1], [.92, s * .2, .16]], [0, 0, 0, .3, .4, .3, .4, 0], [.3, s, 0], T.white, { two: true, col: RED }); B.bx(.5, -.3, .56, .3, .2, .42, T.white, YELC); } B.bar([.12, -.26, .44], [.12, .26, .44], .018, T.metal, { col: [200, 200, 204] }); }, YELC = [228, 194, 104];
  car(C, true); const D = pkKit(); car(D, false); w.carq = [C.Q, D.Q];
}

// ================= 絵と空（はじめて来たときに 1 度だけ作る） =================
function pkTex() {
  if (PKS.ready) return; PKS.ready = true; const R = mulberry32(220220), fa = makeFbm(7), fb = makeFbm(5), nz = k => (R() - .5) * k, T = (n, f) => { PKT[n] = withMip(makeTex(f)); };
  T('grass', (x, y) => { const v = nz(46) + fa(x, y) * 7; return [116 + v, 126 + v, 86 + v * .7]; });
  T('pave', (x, y) => { const r = (y / 16) | 0, X = (x + (r & 1) * 16) % 128, g = X % 32 < 1.2 || y % 16 < 1.2, v = nz(18) + fa(x, y) * 7 + ((((X / 32) | 0) * 7 + r * 5) % 5) * 4; return g ? [128, 122, 116] : [174 + v, 163 + v, 152 + v]; });
  T('white', (x, y) => { const v = fa(x, y) * 6 + nz(9), c = Math.abs(fb(x, y)) < .05 ? -26 : 0; return [204 + v + c, 200 + v + c, 194 + v + c]; });
  T('metal', (x, y) => { const v = fa(x, y) * 9 + nz(10) - (fb(x, y) > 1.15 ? 26 : 0); return [190 + v, 188 + v, 186 + v]; });
  T('deck', (x, y) => { const g = x % 16 < 1.2, v = fb(x * .4, y * 3) * 8 + nz(12) + (((x / 16) | 0) * 5 % 4) * 5; return g ? [86, 80, 76] : [156 + v, 146 + v, 134 + v]; });
  T('wood', (x, y) => { const g = y % 32 < 1.5, v = fb(x * .4, y * 3) * 10 + nz(14); return g ? [84, 64, 48] : [170 + v, 138 + v, 104 + v]; });
  T('conc', (x, y) => { const v = fa(x, y) * 10 + nz(14); return [168 + v, 164 + v, 158 + v]; });
  T('dark', () => { const v = nz(8); return [40 + v, 42 + v, 50 + v]; });
  T('stripe', (x, y) => { const v = nz(10) + fa(x, y) * 6; return x % 32 < 16 ? [208 + v, 96 + v, 86 + v] : [230 + v, 222 + v, 204 + v]; });
  const draw = f => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }); f(g); const d = g.getImageData(0, 0, 128, 128).data; return withMip(makeTex((x, y) => { const i = (y * 128 + x) * 4, v = nz(10); return [d[i] + v, d[i + 1] + v, d[i + 2] + v]; })); };
  PKT.sign = draw(g => { g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#a8483e'; g.lineWidth = 6; g.strokeRect(4, 8, 120, 112); g.fillStyle = '#a8483e'; g.save(); g.scale(.31, 1); g.font = '900 74px "BIZ UDGothic","MS Gothic",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; '〓〓遊園地'.split('').forEach((c, i) => g.fillText(c, 64 + i * 71, 66)); g.restore(); g.fillStyle = 'rgba(230,220,196,.8)'; for (let k = 0; k < 70; k++) g.fillRect(8 + R() * 42, 18 + R() * 90, 5 + R() * 9, 2 + R() * 5); });
  PKT.dial = draw(g => { g.fillStyle = '#ece6d6'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#3a3a40'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 59, 0, 7); g.stroke(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.lineWidth = k % 3 ? 3 : 7; g.beginPath(); g.moveTo(64 + Math.cos(a) * 45, 64 + Math.sin(a) * 45); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); } });
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); f(g); const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } return o; };
  // 葉のかたまり：木は、これを何個も奥行きをつけて並べる
  PKB.leaf = [0, 1, 2].map(() => canvas(64, 64, g => { for (let k = 0; k < 420; k++) { const a = R() * 6.28, r = Math.pow(R(), .6) * 27, x = 32 + Math.cos(a) * r, y = 32 + Math.sin(a) * r, q = .42 + (1 - y / 64) * .42 + R() * .3; g.fillStyle = `rgb(${112 * q | 0},${106 * q | 0},${78 * q | 0})`; g.beginPath(); g.ellipse(x, y, 1.6 + R() * 2, 1.1 + R() * 1.2, R() * 3, 0, 7); g.fill(); } }));
  PKB.grass = [0, 1, 2].map(() => canvas(80, 48, g => { for (let k = 0; k < 46; k++) { const q = .7 + R() * .45, x = 40 + (R() - .5) * 64, h = 12 + R() * 28; g.strokeStyle = `rgb(${132 * q | 0},${142 * q | 0},${92 * q | 0})`; g.lineWidth = 1 + R(); g.beginPath(); g.moveTo(x, 48); g.lineTo(x + (R() - .5) * 16, 48 - h); g.stroke(); } }));
  pkSky();
}
// 空の絵：青緑の空に、刷毛ではいたような薄い雲。横＝方角（つながっている）、縦＝見上げる傾き
function pkSkyRow(t) { const S = [[-.1, 208, 220, 220], [.06, 190, 216, 220], [.24, 122, 196, 208], [.55, 48, 164, 184], [1.05, 20, 140, 164], [9, 14, 122, 148]]; let i = 0; while (i < 4 && t > S[i + 1][0]) i++; const a = S[i], b = S[i + 1], q = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * q); }
function pkSky() {
  const { w: SW, h: SH, T } = PKS, tb = new Float32Array(65536), R = mulberry32(3535); for (let i = 0; i < 65536; i++) tb[i] = R();
  const vn = (x, y, px, o) => { const i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j, a = p * p * (3 - 2 * p), b = q * q * (3 - 2 * q), i0 = pkMod(i, px) + o, i1 = pkMod(i + 1, px) + o, j0 = (j & 255) << 8, j1 = ((j + 1) & 255) << 8; return (tb[j0 | i0 & 255] * (1 - a) + tb[j0 | i1 & 255] * a) * (1 - b) + (tb[j1 | i0 & 255] * (1 - a) + tb[j1 | i1 & 255] * a) * b; };
  const sm = (a, b, v) => { v = (v - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); }, r = PKS.r = new Uint8Array(SW * SH), g = PKS.g = new Uint8Array(SW * SH), b = PKS.b = new Uint8Array(SW * SH), sa = Math.atan2(PK.SUN[1], PK.SUN[0]);
  for (let y = 0; y < SH; y++) {
    const t = (1 - (y + .5) / SH) * (T + .2) - .2, base = pkSkyRow(t), v = 4.2 * Math.atan(t * 1.3);
    for (let x = 0; x < SW; x++) {
      const u = x / SW, sl = v + 1.5 * Math.sin(u * 6.2832 * 2 + 1.2) + .6 * vn(u * 12, v * 1.5, 12, 77);   // 斜めに流れる
      const m = vn(u * 7, sl * .9, 7, 3) * .62 + vn(u * 15, sl * 1.6, 15, 40) * .38, d = vn(u * 24, sl * 4, 24, 9) * .46 + vn(u * 60, sl * 11, 60, 20) * .28 + vn(u * 140, sl * 23, 140, 31) * .16 + vn(u * 250, sl * 50, 250, 0) * .1;
      const c = sm(.5, .84, m * .62 + d * .55) * .86 * sm(-.05, .15, t), sun = Math.exp(-(1 - Math.cos(u * 6.2832 - sa)) * 2.2) * Math.exp(-Math.abs(t - .3) * 1.7) * .42, k = y * SW + x, w = 1 - (1 - c) * (1 - sun);
      r[k] = base[0] + (222 - base[0]) * w; g[k] = base[1] + (228 - base[1]) * w; b[k] = base[2] + (228 - base[2]) * w;
    }
  }
}
