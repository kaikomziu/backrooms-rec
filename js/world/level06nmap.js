// ---------- Level 0.6η（グリッチロビー）の地形 ----------
// ・10×10 マスの区画を 7×7 並べ、人はいつも真ん中の区画にいる。となりの区画へ移ると、地図のほうをずらす（g6Shift）。だから、どこまで歩いても終わらない
// ・区画の境の壁は、上の辺（y=0）と左の辺（x=0）だけを、その区画が持つ。出入口は、必ず 5 番目のマスをふくむので、どの区画どうしでもつながる
// ・見えていない、2 つ以上離れた区画は、移るたびに作り直す（来た道が変わる）。いまいる区画と、そのとなりは変わらない
// ・物は、区画の左上を 0,0 とした場所で作り、置くときに区画の場所だけ動かす
const G6 = { N: 7, B: 10, MW: 70, FOG: 122 };
const T_G6INF = 200;
let G6T = null, g6NoiseT = 0;
function g6Tex() {
  if (G6T) return G6T;
  const R = mulberry32(606), fa = makeFbm(6), fb = makeFbm(7), nz = k => (R() - .5) * k, g = v => [v, v, v], mk = f => withMip(makeTex((x, y) => g(f(x, y))));
  const T = G6T = {};
  const base = (x, y) => 150 + fa(x, y) * 3 + nz(3) + (y >= 116 ? (y === 116 ? -50 : -26) : 0);
  // 壁：ほとんど無地 / うすい縦じま / 上のほうが、映像の乱れのようにざらついている
  T.walls = [mk(base), mk((x, y) => base(x, y) + (x % 16 < 8 ? 5 : -5)), mk((x, y) => base(x, y) + (y < 78 && fb(x, y * 3) + fa(x * 2, y) * .5 > .25 ? nz(120) * (1 - y / 78) : 0))];
  T.floor = mk((x, y) => 92 + fa(x, y) * 3 + nz(7)); T.shim = { near: makeTex(() => g(100)) }; T.shim.far = T.shim.near;
  T.ceil = [mk((x, y) => (x % 64 < 2 || y % 64 < 2 ? 100 : 128) + nz(4)), mk((x, y) => (x % 64 < 2 || y % 64 < 2 ? 100 : 122) + nz(4) - (fb(x, y) > .7 ? 26 : 0))];
  const lamp = on => mk((x, y) => x < 14 || x > 113 || y < 36 || y > 91 ? (x % 64 < 2 || y % 64 < 2 ? 100 : 128) + nz(4) : x < 17 || x > 110 || y < 39 || y > 88 ? 70 : on ? 255 : 84 + (x % 12 < 2 ? 16 : 0));
  T.light = lamp(1); T.dead = lamp(0); T.plain = mk((x, y) => 200 + fa(x, y) * 4 + nz(6)); T.ash = mk((x, y) => 176 + fa(x, y) * 10 + nz(44)); T.conc = mk((x, y) => 190 + fb(x, y) * 14 + nz(26) - (Math.abs(fa(x, y)) < .04 ? 70 : 0));
  T.black = withMip(makeTex(() => [0, 0, 160]));
  // 「Infinity」の扉：この階層で、ここだけに色がある
  T.door = withMip(canvasTex(makeTex((x, y) => { const v = nz(8) + Math.sin(y * .4 + fa(x, y) * 3) * 4, e = x < 8 || x > 119 || y < 7; return e ? [104 + v, 82 + v, 44] : x > 100 && x < 108 && y > 62 && y < 74 ? [236, 210, 130] : [206 + v, 178 + v, 92 + v * .6]; }), c => { c.fillStyle = '#3a2c10'; c.font = 'italic 700 25px Georgia,serif'; c.textAlign = 'center'; c.fillText('Infinity', 64, 44); }));
  g6Shimmer(1); return T;
}
// 不安定な所の絵：砂嵐のように、少しずつ書きかわる
function g6Shimmer(dt) {
  const T = G6T; if (!T) return; g6NoiseT += dt; if (g6NoiseT < .07) return; g6NoiseT = 0; const t = T.shim.near, y0 = Math.random() * 8 | 0;
  for (let y = y0; y < TS; y += 4) for (let x = 0; x < TS; x += 4) { const v = Math.random() < .5 ? 6 + Math.random() * 60 : 150 + Math.random() * 100; for (let b = 0; b < 4 && y + b < TS; b++) for (let a = 0; a < 4; a++) { const i = (y + b) * TS + x + a; t.r[i] = t.g[i] = t.b[i] = v; } }
}

// ================= 区画 1 つ =================
// kind：'' ふつう / inf「Infinity」の扉 / ruin 無と化した廃墟 / rust 腐食した所（Level 33 を作ると現れる）/ start 着いた所
function g6Chunk(R, kind) {
  const B = G6.B, m = new Uint8Array(B * B), at = (x, y) => y * B + x, ri = (a, b) => a + (R() * (b - a + 1) | 0), set = (x, y) => { if (x > 0 && y > 0 && x < B && y < B) m[at(x, y)] = T_WALL; }, clr = (x, y) => { m[at(x, y)] = 0; };
  m[0] = T_WALL;
  for (const h of [0, 1]) { if (R() < .2) continue; const o = ri(3, 5), wd = 3 + (R() < .3 ? 1 : 0); for (let k = 1; k < B; k++) if (k < o || k >= o + wd) m[h ? at(k, 0) : at(0, k)] = T_WALL; }
  const c = { kind, m, objs: [], solids: [], un: [], inf: null, ruin: null, rust: null, q: null, px: 0, py: 0 }, sw = R() < .5, P = (a, b, f = set) => sw ? f(b, a) : f(a, b), t = R();
  if (kind === 'inf') { for (const x of [4, 5, 6]) m[at(x, 4)] = T_WALL; m[at(5, 4)] = T_G6INF; c.inf = [5, 4]; }
  else if (kind || t > .9) { /* がらんとした広間 */ }
  else if (t < .26) { for (const a of [3, 7]) for (const b of [3, 7]) P(a, b); }
  else if (t < .5) { for (let k = 1; k < 6; k++) { P(k, 3); P(10 - k, 7); } }
  else if (t < .74) { const a = R() < .5 ? 3 : 7, b = R() < .5 ? 3 : 7; for (let k = 1; k < B; k++) { P(a, k); P(k, b); } for (const [u, v] of [[a, b - 2], [a, b - 1], [a, b + 1], [a, b + 2], [a - 2, b], [a - 1, b], [a + 1, b], [a + 2, b]]) if (u > 0 && v > 0 && u < B && v < B) P(u, v, clr); }
  else { for (let k = 3; k <= 7; k++) { P(k, 3); P(k, 7); P(3, k); P(7, k); } const s = ri(0, 3); for (const q of [s, (s + ri(1, 3)) % 4]) for (const k of [4, 5]) q < 2 ? P(k, q ? 7 : 3, clr) : P(q === 2 ? 3 : 7, k, clr); }
  for (const [x, y] of [[5, 1], [1, 5], [5, 9], [9, 5]]) clr(x, y);
  // 4 つの出入口が、区画の中だけでつながっているか。だめなら、まん中を十字に空ける
  const flood = () => { const d = new Uint8Array(B * B), q = [at(5, 1)]; d[q[0]] = 1; for (let h = 0; h < q.length; h++) { const x = q[h] % B, y = q[h] / B | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 1 || Y < 1 || X >= B || Y >= B) continue; const j = at(X, Y); if (!m[j] && !d[j]) { d[j] = 1; q.push(j); } } } return d; };
  let d = flood(); if (![at(1, 5), at(5, 9), at(9, 5)].every(i => d[i])) { for (let k = 1; k < B; k++) { clr(5, k); clr(k, 5); } d = flood(); }
  for (let y = 1; y < B; y++) for (let x = 1; x < B; x++) if (!m[at(x, y)] && !d[at(x, y)]) m[at(x, y)] = T_WALL;
  // 壁と天井の絵・照明（不規則に散らばる。3 つに 1 つは切れている）
  c.wv = Uint8Array.from(m, () => { const r = R(); return r < .55 ? 0 : r < .8 ? 1 : 2; }); c.cv = Uint8Array.from(m, () => R() < .15 ? 1 : 0); c.lg = new Uint8Array(B * B);
  for (let i = 0; i < m.length; i++) if (!m[i] && R() < .13) c.lg[i] = R() < .66 ? 2 : 1;
  // 物と、不安定な床は、まわり 3×3 が空いている所だけに置く（必ずよけて通れる）
  const open = []; for (let y = 2; y < B - 1; y++) for (let x = 2; x < B - 1; x++) { let n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!m[at(x + a, y + b)]) n++; if (n === 9) open.push([x, y]); }
  const take = () => { if (!open.length) return null; const p = open.splice(R() * open.length | 0, 1)[0]; for (let i = open.length - 1; i >= 0; i--) if (Math.abs(open[i][0] - p[0]) < 3 && Math.abs(open[i][1] - p[1]) < 3) open.splice(i, 1); return p; };
  const K = ['desk', 'chair', 'ash', 'lamp', 'ash', 'cabinet'];
  if (!kind) { if (R() < .3) { const p = take(); if (p) c.un.push(p); } for (let k = ri(0, 2); k > 0; k--) { const p = take(); if (p) c.objs.push({ k: K[R() * K.length | 0], x: p[0] + .5, y: p[1] + .5, r: ri(0, 3), s: R() * 1e6 | 0 }); } }
  if (kind === 'ruin') { c.ruin = [3, 3.2, 7.4, 6.8]; c.objs.push({ k: 'ruin', x: 5.2, y: 5, r: 0, s: R() * 1e6 | 0 }); }
  if (kind === 'rust') { c.rust = [5.5, 6.1]; c.objs.push({ k: 'rust', x: 5, y: 5, r: 0, s: R() * 1e6 | 0 }); }
  return c;
}

// ================= 立体の物 =================
// a 横・b 奥行き。r は 90 度ごとの向き
function g6Make(w, c, X, Y) {
  const T = g6Tex(), K = l2Kit(w, []); c.solids = []; c.px = X; c.py = Y;
  for (const o of c.objs) {
    const R = mulberry32(o.s), cs = [1, 0, -1, 0][o.r], sn = [0, 1, 0, -1][o.r], P = (a, b, z) => [X + o.x + a * cs - b * sn, Y + o.y + a * sn + b * cs, z];
    const bx = (a0, b0, z0, a1, b1, z1, t = T.plain, v = 200, so) => { const p = P(a0, b0, z0), q = P(a1, b1, z1), A = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), z0], C = [Math.max(p[0], q[0]), Math.max(p[1], q[1]), z1]; K.box(A, C, t, [v, v, v]); if (so) c.solids.push({ x0: A[0], y0: A[1], x1: C[0], y1: C[1] }); }, so = (a0, b0, a1, b1) => { const p = P(a0, b0, 0), q = P(a1, b1, 0); c.solids.push({ x0: Math.min(p[0], q[0]), y0: Math.min(p[1], q[1]), x1: Math.max(p[0], q[0]), y1: Math.max(p[1], q[1]) }); };
    const chair = (a, b) => { bx(a - .13, b - .13, .15, a + .13, b + .13, .18); bx(a - .13, b + .11, .18, a + .13, b + .14, .37); for (const s of [-.115, .115]) for (const e of [-.115, .115]) bx(a + s - .012, b + e - .012, 0, a + s + .012, b + e + .012, .15, T.plain, 120); so(a - .14, b - .14, a + .14, b + .15); };
    if (o.k === 'desk') { bx(-.42, -.2, .24, .42, .2, .262); for (const s of [-1, 1]) bx(s * .4, -.19, 0, s * .28, .19, .24, T.plain, 150); bx(-.13, -.04, .262, .13, .16, .45, T.plain, 170); bx(-.1, -.046, .29, .1, -.04, .43, T.shim, 200); so(-.42, -.2, .42, .2); chair(.1, -.42); }
    else if (o.k === 'chair') { chair(-.2, 0); if (R() < .6) chair(.3, .1); }
    else if (o.k === 'cabinet') { for (let k = 0; k < 2; k++) { const a = -.21 + k * .21; bx(a, -.13, 0, a + .2, .13, .44, T.plain, 170); for (let j = 0; j < 3; j++) { const e = R() < .25 ? .14 : .01; bx(a + .012, -.13 - e, .02 + j * .14, a + .188, -.13, .145 + j * .14); bx(a + .07, -.14 - e, .1 + j * .14, a + .13, -.13 - e, .112 + j * .14, T.plain, 60); } } so(-.21, -.26, .2, .13); }
    else if (o.k === 'ash') { const r = .28 + R() * .16; K.lathe(P(0, 0, 0), [0, 0, 1], [[r, 0], [r * .8, .03], [r * .5, .09], [r * .2, .15], [0, .165]], T.ash, [200, 200, 200], 12); K.lathe(P(r * .8, r * .3, 0), [0, 0, 1], [[r * .5, 0], [r * .3, .035], [0, .06]], T.ash, [200, 200, 200], 10); }
    else if (o.k === 'lamp') { for (const s of [-1, 1]) K.tube([P(s * .3, 0, 1), P(s * .3, 0, s > 0 ? .56 : .82)], .006, T.plain, [70, 70, 70], 5); const z = a => .69 - a * .433; K.quad([P(-.36, -.09, z(-.36)), P(.36, -.09, z(.36)), P(.36, .09, z(.36)), P(-.36, .09, z(-.36))], [0, 0, 1, 0, 1, .3, 0, .3], [0, 0, -1], T.plain, [150, 150, 150]); K.quad([P(-.36, -.09, z(-.36) + .03), P(.36, -.09, z(.36) + .03), P(.36, .09, z(.36) + .03), P(-.36, .09, z(-.36) + .03)], [0, 0, 1, 0, 1, .3, 0, .3], [0, 0, 1], T.plain); for (const s of [-.04, .04]) K.tube([P(-.33, s, z(-.33) - .02), P(.33, s, z(.33) - .02)], .014, T.plain, [230, 230, 230], 6); }
    else if (o.k === 'ruin') g6Ruin(K, c, X, Y, R, T);
    else if (o.k === 'rust') { bx(-1.6, -.1, 0, 1, .1, 1, T.conc, 150, true); for (let k = 0; k < 26; k++) { const a = -1.5 + R() * 2.4, z = R() * .9, s = .03 + R() * .09, f = R() < .5 ? 1 : -1; bx(a, f * .1, z, a + s, f * (.1 + R() * .05), z + s * 1.3, T.shim, 120); } for (let k = 0; k < 7; k++) { const a = 1 + R() * .45, z = R() * .8, s = .05 + R() * .07; bx(a, -.05, z, a + s, .05, z + s, T.conc, 130); } bx(.4, 1, 0, .6, 1.2, .3, T.conc, 170, true); K.lathe(P(.5, 1.1, .3), [0, 0, 1], [[.05, 0], [.05, .07], [.03, .09], [0, .095]], T.plain, [60, 60, 60], 10); }
  }
  if (c.inf) {                     // 扉のすき間からもれる、黄色い光
    const x = X + 5, y = Y + 5, E = [2.6, 2.2, 1], W3 = [200, 200, 200], n = [0, 1, 0], s = (a, z0, b, z1) => K.quad([[x + a, y + .012, z1], [x + b, y + .012, z1], [x + b, y + .012, z0], [x + a, y + .012, z0]], [0, 0, 1, 0, 1, 1, 0, 1], n, T.plain, W3, null, E);
    s(-.03, 0, .035, .97); s(.965, 0, 1.03, .97); s(-.03, .945, 1.03, .985);
    for (let k = 0; k < 18; k++) { const e = 1 - k / 18, v = .5 + .7 * e, a = k * .1, b = a + .1, q = z => z * .3, C = [145 + 55 * e, 145 + 31 * e, 145 - 61 * e]; K.quad([[x - q(a), y + a, .004], [x + 1 + q(a), y + a, .004], [x + 1 + q(b), y + b, .004], [x - q(b), y + b, .004]], [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, 1], T.plain, C, null, [v, v, v]); }
  }
  c.q = K.Q; return c;
}
// 無と化した廃墟：壁だけがくずれ残り、中は、ただの黒い「無」
function g6Ruin(K, c, X, Y, R, T) {
  const [x0, y0, x1, y1] = c.ruin, W3 = v => [v, v, v], box = (a0, b0, z0, a1, b1, z1, v, so) => { K.box([X + a0, Y + b0, z0], [X + a1, Y + b1, z1], T.conc, W3(v)); if (so) c.solids.push({ x0: X + a0, y0: Y + b0, x1: X + a1, y1: Y + b1 }); }, st = .4, th = .08;
  for (const [h, p, a0, a1] of [[1, y0, x0, x1], [1, y1, x0, x1], [0, x0, y0, y1], [0, x1, y0, y1]]) for (let a = a0; a < a1 - .01; a += st) {
    const b = Math.min(a1, a + st), mid = (a + b) / 2; if (h && p === y1 && Math.abs(mid - 5.2) < .5) { box(a, p - th, .84, b, p + th, .98, 170); continue; }
    const z = Math.min(1, .55 + R() * .5 + (h && p === y1 && Math.abs(mid - 5.2) < .95 ? .3 : 0)); h ? box(a, p - th, 0, b, p + th, z, 160 + R() * 40, true) : box(p - th, a, 0, p + th, b, z, 160 + R() * 40, true);
    for (let k = 0; k < 2 && z < .9; k++) { const s = .04 + R() * .07, u = a + R() * (st - s), zz = z + .05 + R() * (1 - z - .1), o = (R() - .5) * .2; h ? box(u, p + o - s / 2, zz, u + s, p + o + s / 2, zz + s, 180) : box(p + o - s / 2, u, zz, p + o + s / 2, u + s, zz + s, 180); }   // 上のほうは、かけらになって宙に浮いている
    if (z < .8 && R() < .5) { const q = h ? [X + mid, Y + p, z] : [X + p, Y + mid, z]; K.tube([q, [q[0] + (R() - .5) * .12, q[1] + (R() - .5) * .12, z + .14 + R() * .12]], .009, T.plain, W3(70), 5); }
  }
  // 中の黒：壁のすぐ内側に立つ 4 枚と、床
  const i = .1, a = X + x0 + i, b = Y + y0 + i, e = X + x1 - i, f = Y + y1 - i, O = [1, 1, 1], q = (p, n) => K.quad(p, [0, 0, 1, 0, 1, 1, 0, 1], n, T.black, W3(200), null, O);   // T.black は濃い青。霧がかかっても見分けられるので、g6Post で真っ黒にする
  q([[a, f, 1], [e, f, 1], [e, f, 0], [a, f, 0]], [0, 1, 0]); q([[e, b, 1], [a, b, 1], [a, b, 0], [e, b, 0]], [0, -1, 0]); q([[a, b, 1], [a, f, 1], [a, f, 0], [a, b, 0]], [-1, 0, 0]); q([[e, f, 1], [e, b, 1], [e, b, 0], [e, f, 0]], [1, 0, 0]);
  for (let k = 0; k < 14; k++) { const s = .05 + R() * .1, u = R() * 6.28, r = 2.3 + R() * 1.1, px = 5.2 + Math.cos(u) * r * 1.1, py = 5 + Math.sin(u) * r; if (px < 1.3 || px > 9.6 || py < 1.3 || py > 9.6 || (Math.abs(px - 5.2) < .7 && py > 5)) continue; box(px, py, 0, px + s, py + s * .8, s * .7, 150 + R() * 50); }
}

// ================= 世界 =================
function buildLevel06n(seed) {
  const R = mulberry32(seed + 606), T = g6Tex(), { N, B, MW } = G6, c0 = N >> 1;
  const w = createWorld({ name: 'level06n', MW, MH: MW, map: new Uint8Array(MW * MW).fill(T_WALL), rand: R, LR: 2, lightRadius: 1, fogK: .085, fog: [G6.FOG, G6.FOG, G6.FOG], eye: .5, panelFn: () => 0, tex: { walls: T.walls, floor: T.floor, floors: [T.floor, T.shim], ceil: T.ceil, light: T.light, deadLight: T.dead, doors: { [T_G6INF]: T.walls[0] } } });
  Object.assign(w, { grey6: { dx: 1, dy: 1, n: 0, ash: 0 }, ship: true, R, moved: 0, made: 0, next: 3, last: '', chunks: [], solids: [], parts: [], panes: [], beams: [], wraiths: [], faceTex: new Map(), seenAt: new Float32Array(MW * MW).fill(-9), spawn: { x: c0 * B + 5.5, y: c0 * B + 5.5, a: [0, Math.PI / 2, Math.PI, -Math.PI / 2][R() * 4 | 0] } });
  for (let i = 0; i < N * N; i++) w.chunks.push(g6Chunk(R, i === c0 * N + c0 ? 'start' : ''));
  w.blockFn = (x, y, r) => { const q = r * .85; for (const s of w.solids) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q) return true; return false; };
  g6Compose(w); return w;
}
// 区画の中身を、地図へ写す。明るさは、影を作らずに、近くの灯りからの距離だけで決める（全部を作り直しても軽い）
function g6Compose(w) {
  const { N, B, MW } = G6, T = g6Tex(); w.solids.length = 0; w.parts.length = 0; w.faceTex.clear(); w.nmask = null;
  for (let q = 0; q < N * N; q++) { const c = w.chunks[q], X = q % N * B, Y = (q / N | 0) * B; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const i = (Y + y) * MW + X + x, k = y * B + x; w.map[i] = c.m[k]; w.wallVar[i] = c.wv[k]; w.ceilVar[i] = c.cv[k]; w.lightGrid[i] = c.lg[k]; w.floorVar[i] = 0; } for (const [x, y] of c.un) w.floorVar[(Y + y) * MW + X + x] = 1; if (c.inf) w.faceTex.set(((Y + c.inf[1]) * MW + X + c.inf[0]) * 4 + 3, T.door); }
  for (let k = 0; k < MW; k++) for (const i of [k, k * MW, (MW - 1) * MW + k, k * MW + MW - 1]) w.map[i] = T_WALL;
  const L = w.lmap, F = w.fmap, LW = w.LW; L.fill(.62);
  for (let i = 0; i < w.map.length; i++) if (w.lightGrid[i] === 2) { const x = i % MW + .5, y = (i / MW | 0) + .5; for (let j = Math.max(0, (y - 3) * 2 | 0); j < Math.min(w.LH, (y + 3) * 2); j++) for (let a = Math.max(0, (x - 3) * 2 | 0); a < Math.min(LW, (x + 3) * 2); a++) { const d = Math.hypot((a + .5) / 2 - x, (j + .5) / 2 - y) / 3; if (d < 1) L[j * LW + a] = Math.min(1.1, L[j * LW + a] + (1 - d) * (1 - d) * .4); } }
  F.set(L);
  for (let q = 0; q < N * N; q++) { const c = w.chunks[q], X = q % N * B, Y = (q / N | 0) * B; if (!c.objs.length && !c.inf) continue; if (!c.q) g6Make(w, c, X, Y); else if (c.px !== X || c.py !== Y) { const a = X - c.px, b = Y - c.py; for (const o of c.q) for (let k = 0; k < 12; k += 3) { o.P[k] += a; o.P[k + 1] += b; } for (const s of c.solids) { s.x0 += a; s.x1 += a; s.y0 += b; s.y1 += b; } c.px = X; c.py = Y; } w.solids.push(...c.solids); w.parts.push({ x: X + 5, y: Y + 5, r: 5.4, far: 32, q: c.q }); }
}
// いま見えている区画（視野より少し広めに、線を飛ばして調べる）
function g6Seen(w) {
  const { N, B } = G6, S = new Set(); for (let k = -40; k <= 40; k++) { const a = cam.a + k * .03, dx = Math.cos(a) * .3, dy = Math.sin(a) * .3; let x = cam.x, y = cam.y; for (let i = 0; i < 110; i++) { x += dx; y += dy; if (x < 0 || y < 0 || x >= w.MW || y >= w.MH) break; S.add((y / B | 0) * N + (x / B | 0)); if (w.map[(y | 0) * w.MW + (x | 0)]) break; } } return S;
}
const g6Kinds = () => ['inf', 'ruin'].concat(l20Has('Level 33') ? ['rust'] : []);
// となりの区画（gx, gy）へ移った：地図をずらし、見えていない遠い区画を作り直す。動かした量を返す
function g6Shift(w, gx, gy) {
  const { N, B } = G6, c0 = N >> 1, R = w.R, seen = g6Seen(w), old = w.chunks, a = gx - c0, b = gy - c0, out = []; w.moved++; let changed = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x + a, v = y + b, o = u >= 0 && v >= 0 && u < N && v < N ? old[v * N + u] : null, far = Math.max(Math.abs(x - c0), Math.abs(y - c0)) >= 2;
    if (o && (!far || seen.has(v * N + u) || (o.kind && o.kind !== 'start') || R() < .15)) out.push(o); else { out.push(g6Chunk(R, '')); if (o) changed++; }
  }
  // 出口のある区画：何区画か歩くごとに、進んでいる向きの、まだ見えていない所へ 1 つ置く
  if (w.moved >= w.next) {
    const have = out.map(c => c.kind), K = g6Kinds().filter(k => !have.includes(k)); if (K.length) {
      const k = K.find(k => k !== w.last) || K[0], c = []; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const dx = x - c0, dy = y - c0, i = y * N + x, u = x + a, v = y + b; if (Math.max(Math.abs(dx), Math.abs(dy)) !== 2 || out[i].kind || (u >= 0 && v >= 0 && u < N && v < N && seen.has(v * N + u))) continue; c.push([dx * a + dy * b + R() * 1.5, i]); }
      if (c.length) { c.sort((p, q) => q[0] - p[0]); out[c[0][1]] = g6Chunk(R, k); w.last = k; w.next = w.moved + 3; }
    }
  }
  w.chunks = out; g6Compose(w); return { dx: -a * B, dy: -b * B, changed };
}

// ================= 灰色の画面 =================
// 写真のとおり、明るさをほとんど均し、明るさの変わり目だけを白と黒の線にする。色の付いた光（Infinity の扉）だけは残す
const g6Lum = new Uint8Array(PW * PH), g6Dots = Array.from({ length: 150 }, (_, i) => { const R = mulberry32(i * 77 + 5); return [R(), R(), R(), R() * 6.28, .5 + R()]; });
function g6Post(w) {
  const g = w.grey6, n = W * H, M = G6.FOG, t = performance.now() / 1000, K = (g.dx * 2) + (g.dy * 2) * W, no = settings.calm ? 0 : g.n, sx = no > .2 ? 6 : 4, sd = Math.random() * 1e6 | 0;
  for (let i = 0; i < n; i++) { const c = buf[i]; g6Lum[i] = ((c & 255) * 77 + (c >> 8 & 255) * 151 + (c >> 16 & 255) * 28) >> 8; }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const c = buf[i], l = g6Lum[i], a = g6Lum[i - K < 0 || i - K >= n ? i : i - K], b = g6Lum[i + K < 0 || i + K >= n ? i : i + K]; let v = M + (l - M) * .2 + (b - a) * 1.7;
    const h = (Math.imul((x >> sx) + 7, 73856093) ^ Math.imul((y >> 1) + 3, 19349663) ^ Math.imul(sd, 83492791)) >>> 0; if (h % 1000 < 4 + no * 70) v += ((h >>> 10) % 41 - 12) * (.6 + no);       // 圧縮のくずれ。横に長い、淡い筋
    v = v < 0 ? 0 : v > 255 ? 255 : v; const R = c & 255, B2 = c >> 16 & 255, s = R - B2;
    if (s < -8) v *= Math.max(0, 1 + (s + 8) / 12);                                     // 廃墟の中の「無」
    if (s > 26) { const k = Math.min(1, (s - 26) / 50), q = 1 - k; buf[i] = 0xff000000 | (v * q + B2 * k) << 16 | (v * q + (c >> 8 & 255) * k) << 8 | (v * q + R * k); } else buf[i] = 0xff000000 | v << 16 | v << 8 | v;
  }
  g6Ash(w, t);
}
// 舞っている灰：カメラのまわりの箱の中を、ゆっくり落ちていく粒。壁や物の向こうの粒は見えない。
// 輪郭の処理のあとに、地より明るい灰色だけで描く（黒い点にすると、灰に見えない）
function g6Ash(w, t) {
  const ca = Math.cos(cam.a), sa = Math.sin(cam.a), F = W / 2 / (Math.tan(settings.fov * Math.PI / 360) / cam.zoom), S = 7, wr = (v, c) => { v = (v - c) / S; return (v - Math.floor(v + .5)) * S; }, hz = H / 2 + cam.pitch * RK, g = w.grey6, m = LDM ? 70 : 150;
  for (let k = 0; k < m; k++) {
    const p = g6Dots[k], x = wr(p[0] * S + g.ox + Math.sin(t * .3 * p[4] + p[3]) * .25 + t * .05, cam.x), y = wr(p[1] * S + g.oy + Math.cos(t * .26 * p[4] + p[3]) * .25, cam.y), z = 1 - (p[2] + t * .035 * p[4]) % 1, d = x * ca + y * sa; if (d < .25) continue;
    const sx = W / 2 + (y * ca - x * sa) / d * F, sy = hz + (cam.h - z) / d * F, r = Math.max(.6, F * .0055 * p[4] / d); if (sx < 1 || sy < 1 || sx >= W - 2 || sy >= H - 2) continue; const v = 150 + (k % 5) * 11, c = 0xff000000 | v << 16 | v << 8 | v;
    for (let j = Math.max(0, sy - r | 0); j < Math.min(H, sy + r); j++) for (let i = Math.max(0, sx - r | 0); i < Math.min(W, sx + r); i++) { const q = j * W + i; if (dbuf[q] > d) buf[q] = c; }
  }
}
