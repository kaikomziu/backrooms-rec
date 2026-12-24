// ---------- Level 256η（無限空島）の地図と空 ----------
// ・1 マス＝約 3 m。空は上下左右どこまでも続き、大きさのばらばらな空島が浮いている（直径 50 m 〜 1 km）。種から決まるので、いくら落ちても同じ島は同じ場所にある
// ・島は、上の面（tp）と下の面（bt）の高さを N×N の地図に焼いておく。島の外は q > 1
// ・大きな島には拠点がある。g：島の座標（中心からのずれ）
const U256 = { CX: 150, CZ: 64, GX: 700, GZ: 260, C: 60000, EYE: .56, FAR: 420, SAFE: 9.8, SUN: [.62, .2, .76] };
const U256T = {}, U256B = {}, U256S = { w: 2048, h: 768, T: 1.12, ready: false };

// ================= 島の並び =================
function u256Make(w, key, x, y, z, R, T, h, giant) {
  return { key, x, y, z, R, T, giant, E: R * 1.3, N: giant ? 150 : R > 40 ? 84 : 56, s: h, m: null, base: null, hatch: null, soft: null, trees: [], items: [], solids: [], uses: [] };
}
function u256Giant(w, i, j, k) {
  const key = `g${i},${j},${k}`; let o = w.isl.get(key); if (o !== undefined) return o; const H = n => l9Hash(w.seed, i, j, k, 700 + n); o = null;
  if (i === 0 && j === 0 && k === 0 || H(0) < .5) { const R = i || j || k ? 100 + H(1) * 72 : 104, f = (U256.GX / 2 - R * 1.3); o = u256Make(w, key, U256.C + i * U256.GX + (H(2) * 2 - 1) * f, U256.C + j * U256.GX + (H(3) * 2 - 1) * f, k * U256.GZ + H(4) * 90, R, 46 + H(5) * 34, (H(6) * 1e6) | 0, true); }
  w.isl.set(key, o); return o;
}
function u256Isl(w, i, j, k) {
  const key = `${i},${j},${k}`; let o = w.isl.get(key); if (o !== undefined) return o; const H = n => l9Hash(w.seed, i, j, k, n); o = null;
  if (H(0) < .66) {
    const q = H(1), R = q < .58 ? 8.5 + H(2) * 20 : q < .9 ? 28 + H(2) * 26 : 52 + H(2) * 20, f = Math.max(0, U256.CX / 2 - R * 1.1), x = U256.C + i * U256.CX + (H(3) * 2 - 1) * f, y = U256.C + j * U256.CX + (H(4) * 2 - 1) * f, z = k * U256.CZ + H(5) * 22, T = Math.min(40, 9 + R * (.35 + H(6) * .75)); let ok = true;
    // 大きな島とぶつかる所には置かない
    const gi = Math.round((x - U256.C) / U256.GX), gj = Math.round((y - U256.C) / U256.GX), gk = Math.floor(z / U256.GZ);
    for (let c = -1; c <= 1 && ok; c++) for (let b = -1; b <= 1 && ok; b++) for (let a = -1; a <= 1 && ok; a++) { const g = u256Giant(w, gi + a, gj + b, gk + c); if (g && Math.hypot(g.x - x, g.y - y) < (g.R + R) * 1.28 && z - T < g.z + 14 && z + 8 > g.z - g.T * 1.2) ok = false; }
    if (ok) o = u256Make(w, key, x, y, z, R, T, (H(7) * 1e6) | 0, false);
  }
  w.isl.set(key, o); return o;
}
// (x, y, z) のまわり far マス以内の島
function u256Near(w, x, y, z, far, up = far) {
  const L = [], p = (o) => { if (!o) return; const d = Math.hypot(o.x - x, o.y - y) - o.E; if (d < far && o.z + 6 > z - up && o.z - o.T * 1.2 < z + up) L.push(o); };
  const n = Math.ceil(far / U256.CX), m = Math.ceil(up / U256.CZ) + 1, i = Math.round((x - U256.C) / U256.CX), j = Math.round((y - U256.C) / U256.CX), k = Math.floor(z / U256.CZ);
  for (let c = -m; c <= m; c++) for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) p(u256Isl(w, i + a, j + b, k + c));
  const gn = Math.ceil(far / U256.GX), gm = Math.ceil(up / U256.GZ) + 1, gi = Math.round((x - U256.C) / U256.GX), gj = Math.round((y - U256.C) / U256.GX), gk = Math.floor(z / U256.GZ);
  for (let c = -gm; c <= gm; c++) for (let b = -gn; b <= gn; b++) for (let a = -gn; a <= gn; a++) p(u256Giant(w, gi + a, gj + b, gk + c)); return L;
}

// ================= 1 つの島を焼く =================
// m：[q, 上の高さ, 下の高さ, 上の明るさ, 下の明るさ] × N×N（高さは、島の z からの差ではなく、そのままの高さ）
function u256Bake(w, o) {
  const N = o.N, E = o.E, g = 2 * E / (N - 1), m = new Float32Array(N * N * 5), R = mulberry32(o.s + 11), P = Array.from({ length: 12 }, () => R() * 6.2832), amp = Math.min(3, o.R * .055), hw = 1 / (7 + o.R * .07), kf = 6 / (o.R + 14), big = o.R > 33, S = U256.SUN;
  if (o.giant || big && R() < .5) o.base = { x: (R() * 2 - 1) * o.R * .26, y: (R() * 2 - 1) * o.R * .26, z: 0 };
  const hill = (x, y) => amp * (Math.sin(x * hw + P[0]) * Math.cos(y * hw * .9 + P[1]) + .45 * Math.sin(x * hw * 2.3 + y * hw + P[2]) + .22 * Math.sin(y * hw * 4.1 - x * hw * 1.7 + P[3]));
  if (o.base) o.base.z = o.z + hill(o.base.x, o.base.y) * .5;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -E + i * g, y = -E + j * g, d = Math.hypot(x, y) || 1e-6, a = Math.atan2(y, x), rr = o.R * (1 + .11 * Math.sin(a * 2 + P[4]) + .07 * Math.sin(a * 3 + P[5]) + .045 * Math.sin(a * 5 + P[6]) + .025 * Math.sin(a * 11 + P[7])), q = d / rr, c = Math.min(1, q), k = (j * N + i) * 5;
    let t = o.z + hill(x, y) * (1 - c * c * .5) - Math.pow(c, 9) * 1.3; if (o.base) { const e = Math.hypot(x - o.base.x, y - o.base.y), f = Math.max(0, Math.min(1, (e - 12) / 9)); t = o.base.z + (t - o.base.z) * f * f * (3 - 2 * f); }
    const rk = Math.sin(x * kf + P[8] + Math.sin(y * kf * .74) * 1.3) * Math.sin(y * kf * .93 + P[9] + Math.sin(x * kf * .61) * 1.4) + .35 * Math.sin(x * kf * 2.3 + y * kf * 1.1 + P[2]) * Math.sin(y * kf * 2.1 - x * kf * .7 + P[3]), r2 = Math.abs(Math.sin(x * .11 + P[10]) * Math.sin(y * .12 + P[11]));
    m[k] = q; m[k + 1] = t; m[k + 2] = Math.min(t - .5, o.z - .7 - o.R * .015 - o.T * Math.pow(1 - c * c, .85) * (.64 + .18 * r2 + .14 * rk));
  }
  const vn = (x, y, s) => { const a = Math.floor(x), b = Math.floor(y), p = x - a, q = y - b, u = p * p * (3 - 2 * p), v = q * q * (3 - 2 * q), h = (i, j) => l9Hash(o.s, i, j, s); return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - v) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * v; };   // 草と岩の、不規則な濃淡
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (m[(j * N + i) * 5] > 1.25) continue; const X = -E + i * g, Y = -E + j * g, mt = .8 + .24 * vn(X / 17, Y / 17, 1) + .18 * vn(X / 6.3, Y / 6.3, 2), mb = .74 + .3 * vn(X / 13, Y / 13, 3) + .24 * vn(X / 4.7, Y / 4.7, 4);
    const k = (j * N + i) * 5, i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(N - 1, j + 1), G = n => [(m[(j * N + i1) * 5 + n] - m[(j * N + i0) * 5 + n]) / ((i1 - i0) * g), (m[(j1 * N + i) * 5 + n] - m[(j0 * N + i) * 5 + n]) / ((j1 - j0) * g)];
    const [a, b] = G(1), l = Math.hypot(a, b, 1), n = (-a * S[0] - b * S[1] + S[2]) / l; m[k + 3] = (.46 + .78 * Math.max(0, n)) * mt;
    const [c, e] = G(2), l2 = Math.hypot(c, e, 1), n2 = (c * S[0] + e * S[1] - S[2]) / l2; m[k + 4] = (.38 + .66 * Math.max(0, n2) + .1 * Math.max(0, 1 - m[k])) * mb;   // 下の面：日の側の斜面だけ、少し照る
  }
  o.hi = -1e9; for (let k = 0; k < N * N * 5; k += 5) if (m[k] < 1 && m[k + 1] > o.hi) o.hi = m[k + 1]; o.m = m; o.g = g; const at = (x, y, n) => u256At(o, x, y, n);
  // ---- 木 ----
  const free = (x, y, r) => (!o.base || Math.hypot(x - o.base.x, y - o.base.y) > 12.5 + r) && at(x, y, 0) < .9;
  const n = Math.min(o.giant ? 230 : 90, o.R * o.R * .035) * (.25 + R() * .75) | 0, cl = Array.from({ length: o.giant ? 7 : 2 }, () => [(R() * 2 - 1) * o.R * .8, (R() * 2 - 1) * o.R * .8]);
  for (let k = 0; k < n; k++) { const c = cl[(R() * cl.length) | 0], s = o.R * (R() < .25 ? .8 : .2), x = c[0] + (R() + R() - 1) * s, y = c[1] + (R() + R() - 1) * s; if (!free(x, y, 0)) continue; const h = 1.7 + R() * 2.2; o.trees.push({ x: o.x + x, y: o.y + y, z: at(x, y, 1) - .06, h, wd: h * .68, j: (R() * 3) | 0, f: R() < .5, k: .82 + R() * .3 }); }
  const spot = f => { for (let k = 0; k < 60; k++) { const a = R() * 6.2832, r = o.R * f * (.5 + R() * .5), x = Math.cos(a) * r, y = Math.sin(a) * r; if (free(x, y, 2) && !o.trees.some(t => Math.hypot(t.x - o.x - x, t.y - o.y - y) < 2.4)) return { x: o.x + x, y: o.y + y, z: at(x, y, 1) }; } return null; };
  const use = (x, y, id, more) => o.uses.push({ x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, isl: o, ...more });
  if (big && (o.key === 'g0,0,0' || R() < .45)) { const s = o.hatch = spot(.75); if (s) { u256Hatch(o, s, R() * 6.28); use(s.x, s.y, 'u256hatch'); } }
  if (l20Has('Level 9η', 'The ηrooms') && (big || R() < .3)) { const s = o.soft = spot(.6); if (s) use(s.x, s.y, 'u256soft'); }
  if (o.base) u256Base(o, R, use);
}
const u256q = (o, x, y) => o.m ? u256At(o, x - o.x, y - o.y, 0) : 9;
function u256At(o, x, y, n) { const N = o.N, u = (x + o.E) / o.g, v = (y + o.E) / o.g; if (!(u >= 0 && v >= 0 && u < N - 1 && v < N - 1)) return n === 0 ? 9 : o.z; const i = u | 0, j = v | 0, p = u - i, q = v - j, k = (j * N + i) * 5 + n, m = o.m; return (m[k] * (1 - p) + m[k + 5] * p) * (1 - q) + (m[k + N * 5] * (1 - p) + m[k + N * 5 + 5] * p) * q; }
const u256Top = (o, x, y) => u256At(o, x - o.x, y - o.y, 1);

// ================= 拠点・地下シェルター =================
function u256Light(x, y, z, nx, ny, nz) { const S = U256.SUN, k = .5 + .12 * nz + .74 * Math.max(0, nx * S[0] + ny * S[1] + nz * S[2]); l9Out[0] = k * 1.02; l9Out[1] = k; l9Out[2] = k * 1.02; }
function u256Base(o, R, use) {
  const b = o.base, X = o.x + b.x, Y = o.y + b.y, T = U256T, n = 4 + (R() < .5 ? 1 : 0), a0 = R() * 6.28; b.X = X; b.Y = Y; b.lamp = [X, Y, b.z + 3.75];
  const item = (x, y, a, r, f, lt) => { const h = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(h, lt || u256Light); f(B, h); for (const s of B.solids) o.solids.push({ x, y, r: r + .4, o: h, b: s }); o.items.push({ x, y, z: b.z, r, q: B.Q }); return B; };
  // 真ん中の灯台：「夜に堕ちる」あいだ、灯りが点く
  item(X, Y, 0, 1.2, B => { B.box(-.09, -.09, .09, .09, 0, 3.4, T.beam, { solid: true }); for (const [x, y] of [[.7, 0], [-.7, 0], [0, .7], [0, -.7]]) B.bar([x, y, 0], [0, 0, 1.3], .035, T.beam); B.box(-.3, -.3, .3, .3, 3.4, 3.46, T.beam); B.box(-.2, -.2, .2, .2, 3.46, 4, T.lamp, { emit: [1.05, 1.02, .9] }); for (const [x, y] of [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]]) B.bar([x, y, 3.46], [x, y, 4], .025, T.dark); B.box(-.32, -.32, .32, .32, 4, 4.08, T.dark); });
  for (let k = 0; k < n; k++) {
    const a = a0 + k / n * 6.2832 + (R() - .5) * .16, r = 6 + R() * .8, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r, hw = 1.35 + R() * .3, hd = 1.05 + R() * .15, H = 1.06, t = .05, col = [[200, 200, 200], [186, 196, 206], [206, 190, 170]][k % 3], th = a - Math.PI / 2, door = { a: 0, w: .74, z0: 0, z1: .92 }, win = { a: 0, w: .5, z0: .42, z1: .78 };
    // 戸口（-y の側）が、灯台を向く
    item(x, y, th, 2.5, B => {
      B.wall(false, -hd, -hw, hw, 0, H, [0, -1, 0], T.planks, { col, holes: [door] }); B.wall(false, hd, -hw, hw, 0, H, [0, 1, 0], T.planks, { col }); B.wall(true, -hw, -hd, hd, 0, H, [-1, 0, 0], T.planks, { col, holes: [win] }); B.wall(true, hw, -hd, hd, 0, H, [1, 0, 0], T.planks, { col });
      const rh = H + .58, e = .2; for (const s of [-1, 1]) { B.quad([[-hw - e, 0, rh], [hw + e, 0, rh], [hw + e, s * (hd + e), H - .1], [-hw - e, s * (hd + e), H - .1]], [0, 0, 3, 0, 3, 1.3, 0, 1.3], [0, s * .45, .89], T.roof, { two: true }); B.quad([[s * hw, 0, rh - .04], [s * hw, 0, rh - .04], [s * hw, hd, H - .02], [s * hw, -hd, H - .02]], [0, 0, 0, 0, 1, .6, -1, .6], [s, 0, 0], T.planks, { col, two: true }); }
      for (const [u, v] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) B.box(u - .045, v - .045, u + .045, v + .045, 0, H, T.beam); B.box(-.46, -hd - .04, -.37, -hd + .06, 0, .99, T.beam); B.box(.37, -hd - .04, .46, -hd + .06, 0, .99, T.beam); B.box(-.46, -hd - .04, .46, -hd + .06, .92, .99, T.beam);
      for (const s of [[-hw, -hd - .04, -.37, -hd + .06], [.37, -hd - .04, hw, -hd + .06], [-hw, hd - .05, hw, hd + .05], [-hw - .05, -hd, -hw + .05, hd], [hw - .05, -hd, hw + .05, hd]]) B.solids.push(s);
    });
    const I = item(x, y, th, 2.5, B => {
      B.wall(false, -hd + t, -hw, hw, 0, H, [0, 1, 0], T.planks, { holes: [door] }); B.wall(false, hd - t, -hw, hw, 0, H, [0, -1, 0], T.planks); B.wall(true, -hw + t, -hd, hd, 0, H, [1, 0, 0], T.planks, { holes: [win] }); B.wall(true, hw - t, -hd, hd, 0, H, [-1, 0, 0], T.planks); B.flat(-hw, -hd, hw, hd, .015, 1, T.floor);
      B.box(hw - .75, -hd + .15, hw - .1, hd - .15, 0, .2, T.beam, { solid: true }); B.box(hw - .73, -hd + .17, hw - .12, hd - .17, .2, .26, T.cloth); B.box(hw - .7, hd - .5, hw - .16, hd - .2, .26, .33, T.linen);       // 寝床
      B.box(-hw + .12, hd - .55, -hw + .72, hd - .1, 0, .34, T.crate, { solid: true }); if (k % 2) B.box(-hw + .2, hd - .5, -hw + .6, hd - .14, .34, .62, T.crate); else { B.cyl(-hw + .3, hd - .3, .41, 'z', .05, .07, T.can, T.can, 8); B.cyl(-hw + .5, hd - .36, .41, 'z', .05, .07, T.can, T.can, 8); }
      if (k === 0) { B.box(-hw + .1, -hd + .15, -hw + .5, hd - .7, .3, .34, T.beam, { solid: true }); B.box(-hw + .2, -.15, -hw + .42, .1, .34, .365, T.linen); }
    }, (x, y, z, a, b, c) => { const k = .34 + .1 * c + z * .06; l9Out[0] = k; l9Out[1] = k * .98; l9Out[2] = k * .98; });
    const c = I.wp(-hw + .42, hd - .33); use(c[0], c[1], 'u256box', { id: k }); const d = I.wp(hw - .42, 0); use(d[0], d[1], 'u256bed'); if (k === 0) { const e = I.wp(-hw + .3, -.05); use(e[0], e[1], 'u256note'); }
  }
  // 柵：ところどころ切れている
  const m = 22; for (let k = 0; k < m; k++) { if (k % 11 < 2) continue; const a = k / m * 6.2832, c = (k + 1) / m * 6.2832, r = 10.6, x0 = Math.cos(a) * r, y0 = Math.sin(a) * r, x1 = Math.cos(c) * r, y1 = Math.sin(c) * r; o.items.push({ x: X + x0, y: Y + y0, z: b.z, r: 1.8, q: (() => { const B = l10Kit({ x: X, y: Y, c: 1, s: 0 }, u256Light); B.box(x0 - .05, y0 - .05, x0 + .05, y0 + .05, -.3, .62, T.beam); for (const z of [.28, .5]) B.bar([x0, y0, z], [x1, y1, z], .025, T.beam); return B.Q; })() }); const L = Math.hypot(x1 - x0, y1 - y0); o.solids.push({ x: X + (x0 + x1) / 2, y: Y + (y0 + y1) / 2, r: 2, o: { x: X + x0, y: Y + y0, c: (x1 - x0) / L, s: (y1 - y0) / L }, b: [0, -.04, L, .04] }); }
}
function u256Hatch(o, s, a) {
  const h = { x: s.x, y: s.y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(h, u256Light), T = U256T;
  B.box(-.62, -.62, .62, .62, -.4, .13, T.conc, { solid: true }); B.box(-.46, -.46, .46, .46, .13, .18, T.steel); B.bar([-.12, -.2, .23], [.12, -.2, .23], .02, T.dark); B.bar([-.12, -.2, .18], [-.12, -.2, .23], .02, T.dark); B.bar([.12, -.2, .18], [.12, -.2, .23], .02, T.dark); B.cyl(.45, -.45, .4, 'z', .06, .3, T.steel, T.dark, 8);
  o.solids.push({ x: s.x, y: s.y, r: 1.2, o: h, b: B.solids[0] }); o.items.push({ x: s.x, y: s.y, z: s.z, r: 1, q: B.Q });
}

// ================= 世界 =================
function buildLevel256(seed) {
  u256Tex(); const w = { name: 'level256', sky256: true, open: true, MW: 1e6, MH: 1e6, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .0062, eye: U256.EYE, fog: [150, 176, 208], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, isl: new Map(), cur: null, nt: 0, t: 0, fall: 0, foe: null };
  const o = u256Giant(w, 0, 0, 0); u256Bake(w, o); w.home = o; w.cur = o; const R = mulberry32(seed + 5), b = o.base;
  // はじめの場所：拠点の灯台が見える、少し離れた草の上
  let p = null; for (let k = 0; k < 300 && !p; k++) { const a = R() * 6.2832, r = 24 + R() * 10, x = b.X + Math.cos(a) * r, y = b.Y + Math.sin(a) * r; if (u256q(o, x, y) < .85 && !o.trees.some(t => { const u = t.x - x, v = t.y - y, d = (u * -Math.cos(a) + v * -Math.sin(a)); return Math.hypot(u, v) < 1.6 || d > 0 && d < r && Math.abs(u * Math.sin(a) - v * Math.cos(a)) < 1.3; })) p = { x, y, a: a + Math.PI + .25 }; }
  w.spawn = p || { x: b.X + 3, y: b.Y, a: Math.PI }; w.sampleFn = () => .7 * (1 - w.nt * .93); w.blockFn = (x, y) => u256Blocked(w, x, y); w.groundZ = (x, y) => w.cur && w.cur.m ? u256Top(w.cur, x, y) : 0; return w;
}
function u256Blocked(w, x, y) {
  const r = PLAYER_R * .8;
  if (w.cur) { const o = w.cur; for (const t of o.trees) if (Math.abs(t.x - x) < .4 && Math.hypot(t.x - x, t.y - y) < .16 + r) return true; for (const s of o.solids) { if ((s.x - x) ** 2 + (s.y - y) ** 2 > s.r * s.r) continue; const q = l9Loc(s.o, x, y); if (q[0] > s.b[0] - r && q[0] < s.b[2] + r && q[1] > s.b[1] - r && q[1] < s.b[3] + r) return true; } return false; }
  // 落ちている途中：島の横腹にはぶつかる
  const z = w.feet; for (const o of w.near || []) { if (!o.m || u256q(o, x, y) >= 1) continue; if (z < u256Top(o, x, y) - .2 && z + .6 > u256At(o, x - o.x, y - o.y, 2)) return true; } return false;
}

// ================= 絵と空（はじめて来たときに 1 度だけ作る） =================
function u256Tex() {
  if (U256S.ready) return; U256S.ready = true; const R = mulberry32(256256), fa = makeFbm(7), fb = makeFbm(5), nz = k => (R() - .5) * k, T = (n, f) => { U256T[n] = withMip(makeTex(f)); };
  T('grass', (x, y) => { const v = nz(58) + (R() < .06 ? 16 : 0); return [92 + v, 122 + v, 58 + v * .6]; });
  T('dirt', (x, y) => { const v = nz(46) + (R() < .02 ? 34 : 0); return [128 + v, 106 + v, 80 + v * .9]; });
  T('rock', (x, y) => { const v = fa(x, y) * 17 + nz(20) + Math.sin(y * .24 + fb(x, y) * 2) * 11, c = Math.abs(fb(x, y)) < .07 ? -34 : 0; return [126 + v + c, 116 + v + c, 104 + v + c]; });
  T('planks', (x, y) => { const p = (x / 16) | 0, g = x % 16 < 1.4, v = fb(x * 3, y * .4) * 10 + nz(14) + ((p * 7) % 5) * 5; return g ? [52, 44, 38] : [138 + v, 122 + v, 102 + v]; });
  T('floor', (x, y) => { const p = (y / 18) | 0, g = y % 18 < 1.4, v = fb(x * .4, y * 3) * 10 + nz(14) + ((p * 5) % 4) * 5; return g ? [44, 36, 30] : [126 + v, 106 + v, 84 + v]; });
  T('roof', (x, y) => { const r = (y / 14) | 0, X = x + (r & 1) * 8, g = X % 16 < 1 || y % 14 < 1.6, v = nz(22) + fa(x, y) * 10; return g ? [46, 48, 52] : [104 + v, 110 + v, 116 + v]; });
  T('beam', (x, y) => { const v = fb(x * .4, y * 3) * 12 + nz(16); return [112 + v, 92 + v, 72 + v]; });
  T('crate', (x, y) => { const g = x % 32 < 2 || y % 64 < 4, v = fb(x * .5, y * 3) * 9 + nz(14); return g ? [70, 54, 38] : [162 + v, 130 + v, 90 + v]; });
  T('cloth', (x, y) => { const v = nz(14) + fa(x, y) * 10; return [70 + v, 92 + v, 128 + v]; }); T('linen', (x, y) => { const v = nz(12) + fa(x, y) * 10; return [196 + v, 194 + v, 186 + v]; });
  T('can', (x, y) => { const v = nz(12), l = y % 64 > 16 && y % 64 < 48; return l ? [196 + v, 170 + v, 96 + v] : [170 + v, 174 + v, 178 + v]; }); T('steel', (x, y) => { const v = fa(x, y) * 14 + nz(12); return [116 + v, 126 + v, 128 + v]; });
  T('conc', (x, y) => { const v = fa(x, y) * 12 + nz(16); return [150 + v, 150 + v, 146 + v]; }); T('dark', () => { const v = nz(6); return [34 + v, 34 + v, 38 + v]; }); T('lamp', () => { const v = nz(8); return [250 + v, 232 + v, 184 + v]; });
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g); const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } return o; };
  U256B.tree = [0, 1, 2].map(j => canvas(110, 162, g => {
    g.fillStyle = '#5a4634'; g.beginPath(); g.moveTo(48, 162); g.lineTo(52, 70); g.lineTo(59, 70); g.lineTo(63, 162); g.fill(); g.strokeStyle = '#5a4634'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(55, 122); g.lineTo(55 + s * 22, 84); g.stroke(); }
    const C = [[[55, 44, 36], [30, 70, 24], [80, 68, 25], [55, 82, 30]], [[52, 36, 30], [36, 62, 28], [76, 58, 28], [58, 86, 32]], [[58, 50, 40], [34, 78, 26], [82, 76, 24], [55, 60, 38]]][j];
    for (let k = 0; k < 1500; k++) { const c = C[k & 3], a = R() * 6.28, r = Math.sqrt(R()) * c[2], x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r * .84, q = .5 + (1 - (y - c[1]) / c[2]) * .22 + (x - 55) * -.002 + R() * .34; g.fillStyle = `rgb(${104 * q | 0},${142 * q | 0},${62 * q | 0})`; g.beginPath(); g.ellipse(x, y, 2 + R() * 2.2, 1.3 + R() * 1.2, R() * 3, 0, 7); g.fill(); }
  }));
  U256B.grass = [0, 1, 2, 3].map(j => canvas(96, 60, g => { for (let k = 0; k < 58; k++) { const q = .62 + R() * .5, x = 48 + (R() - .5) * 78, h = 14 + R() * 34, b = (R() - .5) * 18; g.strokeStyle = `rgb(${118 * q | 0},${152 * q | 0},${70 * q | 0})`; g.lineWidth = 1 + R(); g.beginPath(); g.moveTo(x, 60); g.lineTo(x + b, 60 - h); g.stroke(); } if (j === 3) for (let k = 0; k < 7; k++) { g.fillStyle = '#eef0ea'; g.beginPath(); g.arc(14 + R() * 68, 14 + R() * 20, 2.6, 0, 7); g.fill(); } }));
  u256Sky();
}
// 空の絵：横＝方角（つながっている）、縦＝見上げる傾き。ちぎれ雲は、日の側のふちが白く、真ん中と底が灰色
function u256Sky() {
  const { w: SW, h: SH, T } = U256S, tb = new Float32Array(65536), R = mulberry32(2560); for (let i = 0; i < 65536; i++) tb[i] = R();
  const vn = (x, y, px, o) => { const i = Math.floor(x), j = Math.floor(y), p = x - i, q = y - j, a = p * p * (3 - 2 * p), b = q * q * (3 - 2 * q), i0 = ((i % px) + px) % px + o, i1 = (((i + 1) % px) + px) % px + o, j0 = (j & 255) << 8, j1 = ((j + 1) & 255) << 8; return (tb[j0 | i0 & 255] * (1 - a) + tb[j0 | i1 & 255] * a) * (1 - b) + (tb[j1 | i0 & 255] * (1 - a) + tb[j1 | i1 & 255] * a) * b; };
  const D = new Float32Array(SW * SH), sm = (a, b, v) => { v = (v - a) / (b - a); return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); };
  for (let y = 0; y < SH; y++) { const t = (1 - 2 * (y + .5) / SH) * T, v = 9 * t / (.42 + Math.abs(t)) + 40; for (let x = 0; x < SW; x++) { const u = x / SW, c = vn(u * 9, v * .55 + 7, 9, 3) * .6 + vn(u * 21, v * 1.2, 21, 60) * .4; if (c < .3) continue; const n = vn(u * 26, v * 1.5, 26, 0) * .5 + vn(u * 52, v * 3, 52, 11) * .25 + vn(u * 104, v * 6, 104, 23) * .13 + vn(u * 208, v * 12, 208, 5) * .075 + vn(u * 250, v * 24, 250, 1) * .045; D[y * SW + x] = sm(.535, .68, n + (c - .5) * .34 - .16 * sm(.4, 1, Math.abs(t))); } }
  const r = U256S.r = new Uint8Array(SW * SH), g = U256S.g = new Uint8Array(SW * SH), b = U256S.b = new Uint8Array(SW * SH), sx = 0, st = .82;
  for (let y = 0; y < SH; y++) { const t = (1 - 2 * (y + .5) / SH) * T, base = u256SkyRow(t), up = Math.max(0, y - 9), up2 = Math.max(0, y - 26); for (let x = 0; x < SW; x++) {
    const i = y * SW + x; let u = x / SW; if (u > .5) u -= 1; const a = u * 6.2832, d = Math.acos(Math.max(-1, Math.min(1, (Math.cos(a) + t * st) / Math.hypot(1, t) / Math.hypot(1, st)))), gl = Math.exp(-d * 2.3), hz = vn(x / SW * 7, t * 3 + 90, 7, 100) * .6 + vn(x / SW * 23 + t * 5, t * 15 + 30, 23, 90) * .4, ci = Math.max(0, hz - .42) * (.55 + gl) * .8;
    let R0 = base[0] + 165 * gl + 95 * ci, G0 = base[1] + 145 * gl + 88 * ci, B0 = base[2] + 95 * gl + 62 * ci; const k = D[i];
    if (k > .01) { const s = Math.sign(a) || 1, xo = (x - (Math.abs(a) > .15 ? s * 7 : 0) + SW) % SW, l = Math.max(0, Math.min(1, .5 + (k - D[up * SW + xo]) * .9 + (k - D[up2 * SW + xo]) * .45 - k * .22)), e = .5 + .5 * gl, q = Math.min(1, k * 1.25); R0 += (92 + l * 150 * (.72 + e * .5) - R0) * q; G0 += (102 + l * 145 * (.72 + e * .5) - G0) * q; B0 += (120 + l * 128 * (.72 + e * .5) - B0) * q; }
    r[i] = Math.min(255, R0); g[i] = Math.min(255, G0); b[i] = Math.min(255, B0);
  } }
}
function u256SkyRow(t) { const h = Math.exp(-Math.abs(t) * 3.1), u = t > 0 ? Math.min(1, t) : Math.min(1, -t) * .6; return [66 + 72 * h - 34 * u, 104 + 60 * h - 38 * u, 166 + 28 * h - 34 * u]; }
