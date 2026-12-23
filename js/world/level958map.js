// ---------- Level 958（天体観測）の世界：5 つの形態と、望遠鏡 ----------
// 入るたびに、形態のどれか 1 つを同じ確率で選ぶ（種で決まるので、マルチプレイでも同じ場所になる）
// 向き：-y が北。着いたときは北を向き、天の川の中心が正面に見える
const S9 = { O: 150, SZ: 300, R: 70, forms: ['pasture', 'wheat', 'grass', 'mount', 'river'], jp: ['牧草地', '小麦畑', '草原', '山地', '川岸'], DEP: 9 };
const s9Form = seed => Math.min(4, l9Hash(seed, 958, 5) * 5 | 0);
// ---- 形態ごとの地形（世界の座標） ----
const s9Edge = x => S9.O - 2.75 + Math.sin(x * .31) * .35 + Math.sin(x * .83 + 1) * .2 - Math.min(9, ((x - S9.O) * .07) ** 2);   // 崖の縁
const s9Near = x => { const X = x - S9.O; return S9.O - 2.35 + Math.sin(X * .14) * .45 + Math.sin(X * .041) * Math.min(7, Math.abs(X) * .12); };          // 川の手前の岸
const s9Far = x => { const X = x - S9.O; return s9Near(x) - 11.5 - Math.max(-3.5, Math.min(26, -X * .5)) + Math.sin(X * .11 + 2) * 1.1; };       // 川の向こう岸（西ほど遠い）
// 見下ろす森を流れる川。0：森 / 1：川岸の暗がり / 2：川
const s9Low = (u, v) => { const s = Math.sin(u * .021 + 1) * 17 + Math.sin(u * .0083) * 34, c = Math.abs(v - S9.O + 78 - s), d = Math.abs(v - S9.O + 270 - s * 2.4 + u * .12), k = 4.2 + Math.sin(u * .05) * 1.4; return c < k || d < k * 2.4 ? 2 : c < k + 2 ? 1 : 0; };
const s9Road = y => S9.O + 1.25 + Math.sin((y - S9.O) * .02) * 0;
// ================= 立体の部品（sbQuad の面を作る） =================
function s9Mesh(w, x, y, far = 40) {
  const m = { x, y, r: .6, far, q: [] }; w.meshes.push(m);
  const quad = (P, tex, k = 1) => { const s = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], u = s(P[1], P[0]), v = s(P[2], P[0]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], ln = Math.hypot(...n) || 1, up = Math.abs(n[2]) / ln, L = k * (.17 + .17 * up), a = Math.hypot(...u), b = Math.hypot(...s(P[3], P[0])); for (const p of P) m.r = Math.max(m.r, Math.hypot(p[0] - x, p[1] - y) + .1); m.q.push({ P: P.flat(), U: [0, 0, a, 0, a, b, 0, b], L: [0, 1, 2, 3].flatMap(() => [L * .86, L, L * 1.32]), nx: n[0], ny: n[1], nz: n[2], cr: 1, cg: 1, cb: 1, tex: { near: tex, far: tex }, two: true }); };
  // 筒：a から b まで、太さ r0 → r1。上を向いた面ほど、空の光を受ける
  const tube = (a, b, r0, r1, n, tex, o = {}) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d), t = d.map(v => v / l), h = Math.abs(t[2]) > .9 ? [1, 0, 0] : [0, 0, 1], cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; let u = cr(t, h); const lu = Math.hypot(...u); u = u.map(v => v / lu); const v = cr(t, u), at = (c, r, i) => { const A = i / n * 6.2832, e = Math.cos(A) * r, f = Math.sin(A) * r; return c.map((q, k) => q + u[k] * e + v[k] * f); };
    for (let i = 0; i < n; i++) { const A = (i + .5) / n * 6.2832, nz = u[2] * Math.cos(A) + v[2] * Math.sin(A); quad([at(a, r0, i), at(a, r0, i + 1), at(b, r1, i + 1), at(b, r1, i)], tex, (o.k || 1) * (1 + nz * .62)); if (o.cap) { quad([b, at(b, r1, i), at(b, r1, i + 1), b], o.cap); quad([a, at(a, r0, i), at(a, r0, i + 1), a], o.cap); } } };
  // 向きのある箱
  const box = (cx, cy, an, hl, hw, z0, z1, tex) => { const c = Math.cos(an), s = Math.sin(an), p = (a, b, z) => [cx + c * a - s * b, cy + s * a + c * b, z], C = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]]; quad(C.map(([a, b]) => p(a, b, z1)), tex); for (let i = 0; i < 4; i++) { const [a, b] = C[i], [e, f] = C[(i + 1) & 3]; quad([p(a, b, z1), p(e, f, z1), p(e, f, z0), p(a, b, z0)], tex); } };
  // でこぼこの丸石
  const rock = (cx, cy, r, h, R, tex) => { const n = 7, J = [0, 1, 2].map(() => Array.from({ length: n }, () => .82 + R() * .36)), p = (l, i) => { const k = [1, .8, .38][l] * r * J[l][i % n], a = i / n * 6.283; return [cx + Math.cos(a) * k, cy + Math.sin(a) * k, h * [0, .58, .94][l]]; }; for (let l = 0; l < 2; l++) for (let i = 0; i < n; i++) quad([p(l + 1, i), p(l + 1, i + 1), p(l, i + 1), p(l, i)], tex, .8 + l * .3); for (let i = 0; i < n; i++) quad([[cx, cy, h], p(2, i), p(2, i + 1), [cx, cy, h]], tex, 1.2); };
  return { m, quad, tube, box, rock };
}
function s9Scope(w, x, y) {
  const T = S9T, M = s9Mesh(w, x, y, 40), e = .61, f = [0, -Math.cos(e), Math.sin(e)], H0 = [x, y, .465], at = (k, up = 0) => [H0[0], H0[1] + f[1] * k + Math.sin(e) * up, H0[2] + f[2] * k + Math.cos(e) * up];
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + .52, c = Math.cos(a), s = Math.sin(a), p = k => [x + c * .21 * k, y + s * .21 * k, .37 * (1 - k)]; M.tube([x + c * .022, y + s * .022, .375], p(.56), .0115, .0105, 5, T.brass); M.tube(p(.52), p(1), .0075, .007, 5, T.black); }
  M.tube([x, y, .2], [x, y, .37], .008, .008, 5, T.black); M.tube([x, y, .36], [x, y, .44], .026, .02, 8, T.black, { cap: T.black }); M.tube([x - .05, y, .445], [x + .05, y, .445], .014, .014, 7, T.black, { cap: T.black });
  M.tube(at(-.21), at(.24), .034, .034, 12, T.white); M.tube(at(.24), at(.33), .042, .042, 12, T.black, { cap: T.glass }); M.tube(at(-.02), at(.02), .0375, .0375, 12, T.black);
  M.tube(at(-.21), at(-.225), .034, .016, 10, T.black); M.tube(at(-.22), at(-.285), .015, .015, 8, T.brass); M.tube(at(-.283, -.008), at(-.283, .06), .0145, .0135, 8, T.black, { cap: T.glass });
  M.tube(at(-.17, .062), at(.0, .062), .0105, .012, 7, T.black, { cap: T.glass }); M.tube(at(-.13, .03), at(-.13, .055), .005, .005, 4, T.brass); M.tube(at(-.04, .03), at(-.04, .055), .005, .005, 4, T.brass);
  w.solids.push([x, y, .15]); w.scope = { x, y };
}
// ================= 組み立て =================
function buildLevel958(seed) {
  s9Tex(); const O = S9.O, R = mulberry32(seed ^ 0x958), nz = k => (R() - .5) * k, form = s9Form(seed), F = S9.forms[form], T = S9T;
  const w = { name: 'level958', seed, stars958: true, form, kind: F, open: true, MW: S9.SZ, MH: S9.SZ, map: new Uint8Array(S9.SZ * S9.SZ), tex: { walls: [], ceil: [] }, sprites: [], boxes: [], noCeil: true, eye: .62, fog: [24, 33, 58], fogK: .011, lightBoost: 1, sampleFn: () => .3, trees: [], meshes: [], solids: [], points: [], strip: new Float32Array(2048), t: 0, up: 0, tel: null, spawn: { x: O, y: O + .1, a: -Math.PI / 2 } };
  const tree = (x, y, h, tex, solid = true, far = 90) => { w.trees.push({ x, y, h, w: h * tex.w / tex.h, tex, flip: R() < .5, far }); if (solid) w.solids.push([x, y, Math.min(.16, h * .035)]); };
  // 区域の中に、間をあけて木を植える
  const plant = (n, x0, y0, x1, y1, gap, ok, mk) => { const g = new Map(), k = (a, b) => (a / gap | 0) * 4096 + (b / gap | 0); for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); if (!ok(x, y)) continue; let bad = false; for (let a = -1; a < 2 && !bad; a++) for (let b = -1; b < 2; b++) { const q = g.get(k(x + a * gap, y + b * gap)); if (q && Math.hypot(q[0] - x, q[1] - y) < gap) { bad = true; break; } } if (bad) continue; g.set(k(x, y), [x, y]); mk(x, y); } };
  const fir = (x, y, s = 1) => tree(x, y, (3.1 + R() * 2.3) * s, T.fir[R() * 4 | 0]);
  // 地平線の木々の影。base：高さ（傾き） / spike：とがり
  const strip = (base, amp, spike, gap = 0) => { const n = 2048; let i = 0; while (i < n) { const wd = 3 + R() * 6, h = R(); for (let k = 0; k < wd && i < n; k++, i++) { const u = Math.abs(k / wd * 2 - 1), a = i / n * 6.2832, m = .5 + .5 * Math.sin(a * 5 + seed % 7) * Math.sin(a * 3 + 1); w.strip[i] = (base * (.6 + m * .8) + amp * h * (1 - u * spike)) * (gap ? Math.max(0, Math.min(1, (m - gap) * 5)) : 1); } } };
  if (F === 'pasture') {
    strip(.0035, .006, .4, .45); for (let k = 0; k < 26; k++) { const a = R() * 6.28, d = 11 + R() * 78, cx = O + Math.cos(a) * d, cy = O + Math.sin(a) * d; if (Math.abs(a - 4.71) < .5 && d < 34) continue; for (let i = 0, n = 2 + R() * 3; i < n; i++) { const t = R() < .5 ? N36T.sap[R() * 2 | 0] : N36T.tree[R() * 4 | 0]; tree(cx + nz(3.4), cy + nz(3.4), 1 + R() * .9, t); } }
  } else if (F === 'wheat') { strip(.002, .005, .5, .62); w.spawn = { x: O + .15, y: O + .1, a: -Math.PI / 2 }; }
  else if (F === 'grass') {
    strip(.002, .003, .3, .5); w.clr = 7.4;
    if (R() < .55) { w.peak = { a: -Math.PI / 2 + (R() < .5 ? -1 : 1) * (.75 + R() * .5), h: new Float32Array(1024), wd: .62 }; for (let i = 0; i < 1024; i++) { const u = i / 512 - 1, e = Math.max(0, 1 - Math.abs(u) ** 1.7); w.peak.h[i] = e * (.1 + .125 * s9Fbm(u * 3.1 + 20, 4, seed & 255, 5) + .035 * s9Noise(u * 34 + 90, 2, 7)); } }
    if (R() < .6) { const a = -Math.PI / 2 + (R() < .5 ? -1 : 1) * (.5 + R() * .7), x = O + Math.cos(a) * 6.5, y = O + Math.sin(a) * 6.5, M = s9Mesh(w, x, y, 24); M.tube([x, y, .012], [x, y, .02], .135, .125, 14, T.straw); for (let i = 0; i < 14; i++) { const p = (r, j, z) => [x + Math.cos(j / 14 * 6.2832) * r, y + Math.sin(j / 14 * 6.2832) * r, z]; M.quad([p(.06, i, .024), p(.06, i + 1, .024), p(.13, i + 1, .018), p(.13, i, .018)], T.straw, 1.25); } M.tube([x, y, .02], [x, y, .045], .064, .062, 12, T.ribbon); M.tube([x, y, .045], [x, y, .085], .062, .044, 12, T.straw, { cap: T.straw }); w.hat = { x, y }; }
  } else if (F === 'mount') {
    const path = y => O + Math.sin((y - O) * .09) * 2.2; w.path = path; w.fogK = .0052; strip(.004, .003, .2); fir(O - 4.6, O - 2.1, .5); fir(O + 5, O - 2.2, .62); fir(O - 6.6, O - 1.6, .8); fir(O + 7.4, O - 1.5, .9); fir(O - 8.4, O - .6, 1); fir(O + 9.2, O - .3, .8);
    plant(6500, O - 96, O - 104, O + 96, O - 13, 1.75, (x, y) => !s9Low(x, y), (x, y) => { tree(x, y, 3 + R() * 2, T.fir[R() * 4 | 0], false, 92); const t = w.trees[w.trees.length - 1]; t.z = -S9.DEP; const b = 1.15 + R() * .75; t.k = [.25 * b, .32 * b, .44 * b]; });   // 見下ろす森の、近い所だけは 1 本ずつ
    plant(5200, O - 84, O - 24, O + 84, O + 84, 1.5, (x, y) => y > s9Edge(x) + .9 && Math.hypot((x - O) * .8, y - O + 1) > 6.2 && (y < O || Math.abs(x - path(y)) > 1.15), (x, y) => fir(x, y));
    for (const [bx, by, a, back] of [[-2.1, .5, .12, 1], [2.3, .2, -.2, 1], [3.7, 2.6, .5, 0]]) { const x = O + bx, y = O + by, M = s9Mesh(w, x, y, 30), c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + c * u - s * v, y + s * u + c * v]; for (const v of [-.055, .012]) { const [q, r] = p(0, v); M.box(q, r, a, .36, .03, .165, .183, N36T.plank); } for (const u of [-.27, .27]) { const [q, r] = p(u, -.02); M.box(q, r, a, .022, .075, 0, .165, T.bark); if (back) { const [g, h] = p(u, .075); M.box(g, h, a, .016, .012, .12, .36, T.bark); } } if (back) for (const z of [.25, .315]) { const [q, r] = p(0, .06); M.box(q, r, a, .36, .008, z, z + .042, N36T.plank); } w.solids.push([p(-.18, 0)[0], p(-.18, 0)[1], .14], [p(.18, 0)[0], p(.18, 0)[1], .14]); w.points.push({ x, y, r: .75, k: 'bench', a: a - Math.PI / 2 }); }
    for (let k = 0; k < 4; k++) { const x = O + nz(9), y = O + 3 + R() * 2, M = s9Mesh(w, x, y, 26); M.tube([x, y, 0], [x, y, .09 + R() * .05], .1, .085, 9, T.bark, { cap: T.cut }); w.solids.push([x, y, .1]); }   // 切り株
  } else {
    strip(.035, .034, .85); w.fruit = R() < .4 ? { t: 0 } : null;
    plant(3600, O - 105, O - 78, O + 100, O + 8, 1.25, (x, y) => { const f = s9Far(x); return y < f - .5 && y > f - 13; }, (x, y) => fir(x, y, x > O + 6 ? 1.12 : .82));
    plant(4200, O - 84, O - 12, O + 84, O + 84, 1.7, (x, y) => y > s9Near(x) + 10 + Math.sin(x * .3) * 1.2, (x, y) => fir(x, y));
    for (const [bx, by, a, l] of [[-2.7, -1.5, .5, .9], [3.6, -.6, -.25, 1.25], [-5.8, 1.9, 1.3, .7], [7.4, 1.6, .2, 1]]) { const x = O + bx, y = Math.max(O + by, s9Near(O + bx) + .7), c = Math.cos(a) * l, s = Math.sin(a) * l, r = .085 + R() * .04, M = s9Mesh(w, x, y, 34); M.tube([x - c, y - s, r * .8], [x + c, y + s, r * .75], r, r * .8, 9, T.moss, { cap: T.cut }); const bx2 = x + c * .3, by2 = y + s * .3; M.tube([bx2, by2, r], [bx2 - s * .3, by2 + c * .3, r + .22], .024, .012, 5, T.bark); for (let i = -2; i <= 2; i++) w.solids.push([x + c * i * .45, y + s * i * .45, r + .03]); if (l > 1.1) w.points.push({ x, y, r: .8, k: 'log' }); }
    for (let k = 0; k < 34; k++) { const x = O + nz(44), y = s9Near(x) + (R() < .4 ? nz(.6) : R() * 7), r = .05 + R() ** 2 * .19; if (Math.hypot(x - O, y - O + 1) < 1.4) continue; const M = s9Mesh(w, x, y, 30); M.rock(x, y, r, r * .62, R, T.rock); if (r > .1) w.solids.push([x, y, r * .85]); }
  }
  s9Scope(w, w.spawn.x + .02, O - 1.25);
  // 当たり判定を、2 マスごとの箱に分ける
  w.bk = new Map(); for (const s of w.solids) { const k = (s[1] >> 1) * 1024 + (s[0] >> 1), l = w.bk.get(k); if (l) l.push(s); else w.bk.set(k, [s]); }
  return w;
}
