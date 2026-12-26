// ---------- クッキーの世界の描画（Level 107η） ----------
// 順番：地面（高さの地図を、画面の縦 1 列ずつ手前から奥へ） → 大きなクッキー（近い順） → 粗い砂糖・小さなクッキー・置いてある物 → 空
// クッキーは、ふちの丸い本物の立体の面（ckMesh）。頂点に光と焼き色を焼き込み、画素ごとに生地のざらつきを掛ける
// 画素ごとの奥行き（dbuf）で前後を決めるので、重なり・もぐり込み・すき間がそのまま出る
const CK = { FAR: 46, NEAR: .045 }, ckE = { dx: 1, dy: 0, F: 1, hz: 0, eye: 0, VL: 0, pl: 1 };
let ckS = new Float32Array(12000), ckV = new Float32Array(4096 * 4);                                              // ckS：画面での位置など（頂点 1 つに 3 つ）
const ckB = () => ({ P: [], U: [], C: [], I: [] });
const ckDone = b => ({ n: b.P.length / 3, P: new Float32Array(b.P), U: new Float32Array(b.U), C: new Float32Array(b.C), I: new Uint16Array(b.I), alb: b.alb || [200, 160, 110] });

// ================= 面を作る =================
// クッキー 1 枚。(ox, oy, oz)：メッシュの原点からのずれ / seg：まわりの分割 / rim：ふちの段数 / ring：上面の輪の数 / under：下面も作るか
function ckCookie(b, w, c, X, Y, ox, oy, oz, seg, rim, ring, under, lit) {
  const up = c.up !== undefined, V0 = b.P.length / 3, rows = [], top = [1.18, 1.13, 1.06], toast = c.char ? [.8, .75, .72] : c.dark || [.78, .6, .42]; const L = [];
  // 行：[内側の割合 or ふちの角度, 上下]
  for (let k = 0; k < ring; k++) L.push([k / ring, 0, 1]); for (let k = rim; k >= 0; k--) L.push([-1, k / rim * 1.5708, 1]); if (under) { for (let k = 1; k <= rim; k++) L.push([-1, k / rim * 1.5708, -1]); L.push([.5, 0, -1], [0, 0, -1]); }
  for (const [t, q, s] of L) {
    rows.push(b.P.length / 3); for (let k = 0; k <= seg; k++) {
      const a = k / seg * 6.2831853, ca = Math.cos(a), sa = Math.sin(a), rad = up ? c.R : c107R(c, a), da = up ? 0 : (c107R(c, a + .02) - c107R(c, a - .02)) / .04; let r, h, no, nz, arc;
      const inn = rad - c.e; if (t >= 0) { const f = 1 - (1 - t) * (1 - t) * .35 - .65 * (1 - t); r = inn * (t ? f : 0); h = c.h; no = s > 0 ? c.h * .2 * r / rad / rad : 0; nz = 1; arc = r; } else { r = inn + Math.cos(q) * c.e; h = Math.sin(q) * c.h; no = Math.cos(q) / c.e; nz = Math.sin(q) / c.h + .0001; const l = Math.hypot(no, nz); no /= l; nz /= l; arc = inn + (1.5708 - q) * (c.e + c.h) * .5 + (s < 0 ? q * (c.e + c.h) : 0); }
      const dm = s > 0 ? c.h * .1 * (1 - (r / rad) ** 2) : 0, px = ca * r, py = sa * r, pz = s * h + dm; nz *= s; const ol = Math.hypot(rad, da) || 1, ex = (rad * ca + da * sa) / ol * no, ey = (rad * sa - da * ca) / ol * no; let x, y, z, nx, ny, nn;
      if (up) { const tn = -c.uy, tm = c.ux; x = px * tn + pz * c.ux; y = px * tm + pz * c.uy; z = py; nx = ex * tn + nz * c.ux; ny = ex * tm + nz * c.uy; nn = ey; } else { x = px; y = py; z = pz + c.gx * px + c.gy * py; nx = ex - nz * c.gx; ny = ey - nz * c.gy; nn = nz; }
      const l = Math.hypot(nx, ny, nn) || 1, br = Math.min(1, (t < 0 ? (s > 0 ? Math.pow(1 - q / 1.5708, 1.4) * .62 : .62 + q * .2) : s > 0 ? .1 * (r / rad) ** 3 : .85)), li = lit(X + ox + x + nx / l * .05, Y + oy + y + ny / l * .05, oz + z, nx / l, ny / l, nn / l); b.P.push(ox + x, oy + y, oz + z); b.U.push(ca * arc + (c.R * 7.3 % 1), sa * arc + (c.rot || 0)); for (let j = 0; j < 3; j++) b.C.push(c.col[j] * (1 + (toast[j] - 1) * br) * li[j] * (up || s > 0 ? 1 : .9));
    }
  }
  const m = seg + 1; for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < seg; k++) { const a = rows[i] + k, d = rows[i + 1] + k; b.I.push(a, d, d + 1, a + 1); }
  return V0;
}
// 粗い砂糖（角ばった塊）・平たい粒。sx・sy・sz：半分の大きさ
function ckBox(b, x, y, z, sx, sy, sz, a, t, col, li) {
  const ca = Math.cos(a), sa = Math.sin(a), f = (i, j, k) => { const X = i * sx, Y = j * sy, Z = k * sz; return [x + ca * X - sa * Y, y + sa * X + ca * Y, z + Z + X * t]; }, U = C107.SUN, UL = Math.hypot(...U);
  for (const [n, q] of [[[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]], [[1, 0, 0], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]]], [[-1, 0, 0], [[-1, 1, 1], [-1, 1, -1], [-1, -1, -1], [-1, -1, 1]]], [[0, 1, 0], [[1, 1, 1], [1, 1, -1], [-1, 1, -1], [-1, 1, 1]]], [[0, -1, 0], [[-1, -1, 1], [-1, -1, -1], [1, -1, -1], [1, -1, 1]]]]) {
    const v = b.P.length / 3, nx = ca * n[0] - sa * n[1], ny = sa * n[0] + ca * n[1], k = .62 + .62 * Math.max(0, (nx * U[0] + ny * U[1] + n[2] * U[2]) / UL) + n[2] * .1; for (const p of q) { b.P.push(...f(...p)); b.U.push(p[0] * sx * 2 + x, p[1] * sy * 2 + p[2] * sz * 2 + y); for (let j = 0; j < 3; j++) b.C.push(col[j] * k * li[j]); } b.I.push(v, v + 1, v + 2, v + 3);
  }
}
// チョコの粒：低い丸屋根
function ckDome(b, x, y, z, r, h, col, li, seg = 9) {
  const v = b.P.length / 3, U = C107.SUN, UL = Math.hypot(...U); for (const [q, s] of [[1.2, -.4], [1, .1], [.86, .58], [.5, .92], [0, 1]]) for (let k = 0; k <= seg; k++) { const a = k / seg * 6.2831853, ca = Math.cos(a), sa = Math.sin(a), nz = Math.max(.05, s), l = Math.hypot(q, nz * r / h), d = Math.max(0, (ca * q * U[0] + sa * q * U[1] + nz * r / h * U[2]) / l / UL), sp = d > .9 ? (d - .9) * 5 : 0; b.P.push(x + ca * q * r, y + sa * q * r, z + s * h); b.U.push(ca * q * r + x, sa * q * r + y); for (let j = 0; j < 3; j++) b.C.push((col[j] * (.55 + .75 * d) + 110 * sp) * li[j]); }
  for (let i = 0; i < 4; i++) for (let k = 0; k < seg; k++) { const a = v + i * (seg + 1) + k, d = a + seg + 1; b.I.push(d, a, a + 1, d + 1); }
}
// 大きなクッキー 1 枚の面（近く用と遠く用）
function c107Mesh(w, c, lod) {
  const M = c.mesh || (c.mesh = []); if (M[lod]) return M[lod]; const b = ckB(), S = c.R > 5 ? [68, 30] : c.R > 2.6 ? [52, 24] : c.R > 1.2 ? [30, 18] : [22, 12]; b.alb = c.col; ckCookie(b, w, c, c.x, c.y, 0, 0, c.z, S[lod], lod ? 3 : 6, lod ? 3 : c.R > 5 ? 14 : c.R > 2 ? 9 : 4, c.up !== undefined || c.z - c.h - Math.hypot(c.gx, c.gy) * c.R > -9, (x, y, z, a, d, e) => c107Lit(w, x, y, z, a, d, e)); return M[lod] = ckDone(b);
}
// 手に取れる大きさのクッキー。味ごとの飾りも、立体で付ける。(x, y, z)：底の中心。t：厚み
function c107Small(w, x, y, z, fl, r, R, plain, seg = 20) {
  const b = ckB(), t = C107_TASTE[fl], h = r * .19, tl = plain ? .02 : .1, a0 = R() * 6.28, v = .95 + R() * .1, c = { R: r, h, e: Math.min(r * .42, h * 1.6), kind: t[2], rot: R() * 6.28, gx: Math.cos(a0) * tl, gy: Math.sin(a0) * tl, col: t[1].map(q => q * v) }, oz = h * .95, lit = (X, Y, Z, a, d, e) => c107Lit(w, X, Y, z + Z + .03, a, d, e), li = c107Lit(w, x, y, z + h * 2 + .03, 0, 0, 1).slice(), low = seg < 14; b.alb = c.col;
  ckCookie(b, w, c, x, y, 0, 0, oz, seg, low ? 2 : 4, low ? 1 : 3, !low || plain, lit); const put = (n, k, f) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, q = Math.sqrt((i + .4) / n) * k * r, dx = Math.cos(a + i * 2.4) * q, dy = Math.sin(a + i * 2.4) * q; if (c107Span({ ...c, z: oz }, dx, dy)) f(dx, dy, c107Hi, i); } }, ice = (k, col, kind = c.kind) => ckCookie(b, w, { ...c, R: r * k, h: h * .5, e: r * .12, kind, col, dark: [.96, .94, .9] }, x, y, 0, 0, oz + h * .72, seg, 2, 2, false, lit);
  if (!plain && !low) {
    if (fl === 3) put(6, .72, (dx, dy, q) => ckDome(b, dx, dy, q - r * .02, r * .13, r * .11, [112, 66, 40], li)); if (fl === 5) put(7, .66, (dx, dy, q) => ckBox(b, dx, dy, q + r * .02, r * .2, r * .1, r * .02, R() * 6.28, (R() - .5) * .3, [246, 226, 186], li)); if (fl === 9) put(13, .62, (dx, dy, q) => ckBox(b, dx, dy, q + r * .02, r * .045, r * .045, r * .04, R() * 6.28, 0, [250, 246, 238], li));
    if (fl === 0) put(16, .8, (dx, dy, q, i) => ckBox(b, dx, dy, q + r * .02, r * .045, r * .04, r * .035, R() * 6.28, .2, i & 1 ? C107_RED : C107_GRN, li)); if (fl === 10) ice(.74, [250, 246, 232]); if (fl === 11) ice(.5, [250, 240, 222], 'round'); if (fl === 7) ice(.46, [188, 96, 32], 'round'); if (fl === 1) ice(.8, [214, 142, 66]); if (fl === 2) for (let k = -1; k <= 1; k++) ckBox(b, Math.cos(c.rot) * k * r * .42, Math.sin(c.rot) * k * r * .42, oz + h * 1.06, r * .05, r * .6, h * .12, c.rot, 0, [226, 170, 80], li); if (fl === 4) ice(.34, [252, 238, 210], 'round');
  }
  const m = ckDone(b); m.t = h * 1.9; return m;
}

// ================= 面を塗る =================
// メッシュを、(ox, oy, oz) に置いて描く。r：大きさ（画面の外を省く）
function ckDraw(m, ox, oy, oz, r) {
  const E = ckE, { dx, dy, F, hz, eye } = E, ax = ox - cam.x, ay = oy - cam.y, D = ax * dx + ay * dy, l0 = ay * dx - ax * dy; if (D < -r || Math.abs(l0) > Math.max(0, D) * E.pl + r * 1.9) return;
  const n = m.n, P = m.P, I = m.I; if (ckS.length < n * 3) ckS = new Float32Array(n * 3); const S = ckS, ez = eye - oz, hw = W / 2; let cut = D < r + .1;
  for (let i = 0, k = 0; i < n; i++, k += 3) { const x = ax + P[k], y = ay + P[k + 1], d = x * dx + y * dy; S[k + 2] = d; if (d > CK.NEAR) { const q = F / d; S[k] = hw + (y * dx - x * dy) * q; S[k + 1] = hz + (ez - P[k + 2]) * q; } }
  for (let i = 0; i < I.length; i += 4) {
    const a = I[i], b = I[i + 1], c = I[i + 2], d = I[i + 3], da = S[a * 3 + 2], db = S[b * 3 + 2], dc = S[c * 3 + 2], dd = S[d * 3 + 2];
    if (cut && (da <= CK.NEAR || db <= CK.NEAR || dc <= CK.NEAR || dd <= CK.NEAR)) { if (da > CK.NEAR || db > CK.NEAR || dc > CK.NEAR || dd > CK.NEAR) { ckClip(m, a, b, c, ax, ay, ez); ckClip(m, a, c, d, ax, ay, ez); } continue; }
    ckTri(m, S[a * 3], S[a * 3 + 1], 1 / da, a, S[b * 3], S[b * 3 + 1], 1 / db, b, S[c * 3], S[c * 3 + 1], 1 / dc, c); ckTri(m, S[a * 3], S[a * 3 + 1], 1 / da, a, S[c * 3], S[c * 3 + 1], 1 / dc, c, S[d * 3], S[d * 3 + 1], 1 / dd, d);
  }
}
// 目の前で切れる三角形：手前の面で切ってから塗る
const ckT = { U: new Float32Array(16), C: new Float32Array(24), alb: null };
function ckClip(m, a, b, c, ax, ay, ez) {
  const { dx, dy, F, hz } = ckE, G = i => { const x = ax + m.P[i * 3], y = ay + m.P[i * 3 + 1]; return [y * dx - x * dy, x * dx + y * dy, ez - m.P[i * 3 + 2], m.U[i * 2], m.U[i * 2 + 1], m.C[i * 3], m.C[i * 3 + 1], m.C[i * 3 + 2]]; }, V = [G(a), G(b), G(c)], O = [], N = CK.NEAR;
  for (let i = 0; i < 3; i++) { const p = V[i], q = V[(i + 1) % 3], pi = p[1] > N, qi = q[1] > N; if (pi) O.push(p); if (pi !== qi) { const t = (N - p[1]) / (q[1] - p[1]); O.push(p.map((v, k) => v + (q[k] - v) * t)); } } if (O.length < 3) return; ckT.alb = m.alb;
  O.forEach((p, i) => { ckT.U[i * 2] = p[3]; ckT.U[i * 2 + 1] = p[4]; for (let j = 0; j < 3; j++) ckT.C[i * 3 + j] = p[5 + j]; }); const X = O.map(p => W / 2 + p[0] * F / p[1]), Y = O.map(p => hz + p[2] * F / p[1]); for (let i = 1; i + 1 < O.length; i++) ckTri(ckT, X[0], Y[0], 1 / O[0][1], 0, X[i], Y[i], 1 / O[i][1], i, X[i + 1], Y[i + 1], 1 / O[i + 1][1], i + 1);
}
function ckTri(m, x0, y0, z0, a, x1, y1, z1, b, x2, y2, z2, c) {
  const det = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (det <= .0001) return;                    // 裏向き
  let ya = y0 < y1 ? y0 : y1; if (y2 < ya) ya = y2; let yb = y0 > y1 ? y0 : y1; if (y2 > yb) yb = y2; let ys = Math.ceil(ya), ye = Math.ceil(yb) - 1; if (ys < 0) ys = 0; if (ye > H - 1) ye = H - 1; if (ys > ye) return; if ((x0 < 0 && x1 < 0 && x2 < 0) || (x0 >= W && x1 >= W && x2 >= W)) return;
  const U = m.U, C = m.C, q = 1 / det, e1x = x1 - x0, e1y = y1 - y0, e2x = x2 - x0, e2y = y2 - y0, gx1 = e2y * q, gx2 = -e1y * q, gy1 = -e2x * q, gy2 = e1x * q;
  const dz1 = z1 - z0, dz2 = z2 - z0, zx = dz1 * gx1 + dz2 * gx2, zy = dz1 * gy1 + dz2 * gy2, a2 = a * 2, b2 = b * 2, c2 = c * 2, a3 = a * 3, b3 = b * 3, c3 = c * 3;
  const u0 = U[a2] * z0, u1 = U[b2] * z1 - u0, u2 = U[c2] * z2 - u0, v0 = U[a2 + 1] * z0, v1 = U[b2 + 1] * z1 - v0, v2 = U[c2 + 1] * z2 - v0, r0 = C[a3] * z0, r1 = C[b3] * z1 - r0, r2 = C[c3] * z2 - r0, g0 = C[a3 + 1] * z0, g1 = C[b3 + 1] * z1 - g0, g2 = C[c3 + 1] * z2 - g0, l0 = C[a3 + 2] * z0, l1 = C[b3 + 2] * z1 - l0, l2 = C[c3 + 2] * z2 - l0;
  const ux = u1 * gx1 + u2 * gx2, uy = u1 * gy1 + u2 * gy2, vx = v1 * gx1 + v2 * gx2, vy = v1 * gy1 + v2 * gy2, rx = r1 * gx1 + r2 * gx2, ry = r1 * gy1 + r2 * gy2, hx = g1 * gx1 + g2 * gx2, hy = g1 * gy1 + g2 * gy2, bx = l1 * gx1 + l2 * gx2, by = l1 * gy1 + l2 * gy2;
  // 遠さで、ざらつきの細かさを選ぶ（三角形ごと）
  const dm = 3 / (z0 + z1 + z2), GR = C107T.grain; let lv = 0, s = dm * 512 / 1.35 / ckE.F; while (s > 1.3 && lv < 5) { s *= .5; lv++; } const G = GR[lv], gd = G.d, gm = G.n - 1, gb = G.b, gs = G.n / 1.35, GB = GR[2], bd = GB.d, bm = GB.n - 1, bb = GB.b, bs = GB.n / 9.7, VL = ckE.VL, al = m.alb, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2];
  for (let y = ys; y <= ye; y++) {
    let xl = 1e9, xr = -1e9, x; if ((y0 <= y) !== (y1 <= y)) { x = x0 + (y - y0) / (y1 - y0) * e1x; if (x < xl) xl = x; if (x > xr) xr = x; } if ((y0 <= y) !== (y2 <= y)) { x = x0 + (y - y0) / (y2 - y0) * e2x; if (x < xl) xl = x; if (x > xr) xr = x; } if ((y1 <= y) !== (y2 <= y)) { x = x1 + (y - y1) / (y2 - y1) * (x2 - x1); if (x < xl) xl = x; if (x > xr) xr = x; }
    let xs = Math.ceil(xl), xe = Math.ceil(xr) - 1; if (xs < 0) xs = 0; if (xe > W - 1) xe = W - 1; if (xs > xe) continue; const X = xs - x0, Y = y - y0; let iz = z0 + X * zx + Y * zy, u = u0 + X * ux + Y * uy, v = v0 + X * vx + Y * vy, r = r0 + X * rx + Y * ry, g = g0 + X * hx + Y * hy, l = l0 + X * bx + Y * by;
    for (let i = y * W + xs, e = y * W + xe; i <= e; i++, iz += zx, u += ux, v += vx, r += rx, g += hx, l += bx) {
      const d = 1 / iz; if (d >= dbuf[i] || d <= 0) continue; const pu = u * d + 64, pv = v * d + 64, t = gd[((pv * gs & gm) << gb) + (pu * gs & gm)] * (bd[((pv * bs & bm) << bb) + (pu * bs & bm)] + 128) * .0000305, f = sbExp[d < 63 ? d * 16 | 0 : 1023], k = 1 - f, kt = t * d * f; let R = r * kt, Gg = g * kt, B = l * kt;
      if (VL) { const lp = VL * 1.1 / (1 + d * d * .3) * SPOT[i] * t * f; R += al[0] * lp; Gg += al[1] * lp * .96; B += al[2] * lp * .88; } R += f0 * k; Gg += f1 * k; B += f2 * k; buf[i] = 0xff000000 | (TONE[B > 1023 ? 1023 : B | 0] << 16) | (TONE[Gg > 1023 ? 1023 : Gg | 0] << 8) | TONE[R > 1023 ? 1023 : R | 0]; dbuf[i] = d;
    }
  }
}

// ================= 1 こま =================
const ckVis = [];
function renderCookie(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const E = ckE; E.dx = dirX; E.dy = dirY; E.F = F; E.hz = horizon; E.eye = eye; E.VL = VL; E.pl = Math.hypot(plX, plY); for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); dbuf.fill(1e9); const cx = cam.x, cy = cam.y, far = LDM ? 34 : CK.FAR;
  const V = ckVis; V.length = 0; const seen = (dx, dy, r, lim) => { const d = Math.hypot(dx, dy); if (d > lim + r) return -1; const z = dx * dirX + dy * dirY; return z < -r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * E.pl + r * 1.6 ? -1 : d; };
  // 大きなクッキーを先に、近い順に塗る（奥の画素を塗らずに済む）
  for (const c of w.cooks) { const dx = c107D(c.x - cx), dy = c107D(c.y - cy), d = seen(dx, dy, c.R, c.R > 2 ? far : 26); if (d >= 0) V.push([d - c.R, c, dx, dy, d]); } V.sort((a, b) => a[0] - b[0]);
  for (const [, c, dx, dy, d] of V) ckDraw(c107Mesh(w, c, d - c.R > (LDM ? 5 : 13) ? 1 : 0), cx + dx, cy + dy, 0, c.R);
  ckGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL, fogK, far); ckGrains(w, cx, cy, LDM ? 14 : 25, seen);
  // 崩れる前の、やわらかいクッキー・崩れた塊・味のあるクッキー・祈りの塔
  for (const c of w.soft) { if (c.gone) continue; const dx = c107D(c.x - cx), dy = c107D(c.y - cy); if (seen(dx, dy, c.R, 20) >= 0) ckDraw(c107SoftMesh(w, c), cx + dx, cy + dy, 0, c.R); }
  for (const p of w.bits) { const dx = c107D(p.x - cx), dy = c107D(p.y - cy); if (seen(dx, dy, .4, 14) >= 0) ckDraw(p.m, cx + dx, cy + dy, p.z, .4); } for (const p of w.items) if (p.m && !p.off) { const dx = c107D(p.x - cx), dy = c107D(p.y - cy); if (seen(dx, dy, .2, 16) >= 0) ckDraw(p.m, cx + dx, cy + dy, p.z, .2); } for (const p of w.cairn) { const dx = c107D(p.x - cx), dy = c107D(p.y - cy); if (seen(dx, dy, .3, 26) >= 0) ckDraw(p.m, cx + dx, cy + dy, p.z, .3); }
  ckScatter(w, cx, cy, eye, seen);
  // 面で組んだ物（機械・紙・門）
  const env = { dirX, dirY, F, horizon, eye, VL, far: 44 }, quads = (q, x, y, r, lim) => { const dx = c107D(x - cx), dy = c107D(y - cy); if (seen(dx, dy, r, lim) < 0) return; env.far = lim + r; cam.x = x - dx; cam.y = y - dy; sbQuads(q, env); cam.x = cx; cam.y = cy; };
  for (const p of w.props) quads(p.q, p.x, p.y, p.r, p.far); for (const p of w.items) if (p.q) { quads(p.q, p.x, p.y, .7, p.use === 'mach' ? 30 : 18); if (p.gears && Math.hypot(c107D(p.x - cx), c107D(p.y - cy)) < 11) quads(c107Gears(w, p, p.tm || 0), p.x, p.y, .7, 11); }
  for (const p of w.puffs) { const u = p.t / p.T; jkPuff(cx + c107D(p.x - cx), cy + c107D(p.y - cy), p.z + u * .12, p.r * (.4 + u), p.col, .4 * (1 - u) * Math.min(1, u * 9), env, cx, cy, E.pl); }
  ckSky(w, dirX, dirY, plX, plY, F, horizon);
}
// 地面：細かいクッキーの山なり。絵の高さのぶんだけ、本当に盛り上げる
function ckGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL, fogK, FAR) {
  const N = C107.N, NM = N - 1, S = N / C107.M, G = w.G, [LR, LG, LB] = w.GL, PT = C107T.pile, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], cx = c107Mod(cam.x), cy = c107Mod(cam.y), st = LDM ? .024 : .0145, lg = 256 / F;
  for (let x = 0; x < W; x++) {
    const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s; let yt = H, t = .14; if (dbuf[(H - 1) * W + x] < .6) { while (yt > 0 && dbuf[(yt - 1) * W + x] < 1.2) yt--; }
    while (t < FAR && yt > 0) {
      const X = cx + rx * t, Y = cy + ry * t, gx = X * S, gy = Y * S, i0 = Math.floor(gx), j0 = Math.floor(gy), u = gx - i0, v = gy - j0, i = i0 & NM, i1 = i0 + 1 & NM, j = (j0 & NM) * N, j1 = (j0 + 1 & NM) * N, a = (1 - u) * (1 - v), b = u * (1 - v), c = (1 - u) * v, d = u * v, k0 = j + i, k1 = j + i1, k2 = j1 + i, k3 = j1 + i1; let z = G[k0] * a + G[k1] * b + G[k2] * c + G[k3] * d;
      let lv = 0, q = t * lg; while (q > 1.15 && lv < 5) { q *= .5; lv++; } const J = PT[lv], n = J.n, nm = n - 1, tx = X * (n / 4), ty = Y * (n / 4), ix = Math.floor(tx), iy = Math.floor(ty), ti = ((iy & nm) << J.b) + (ix & nm); let dh = J.h[ti], r, g, bb;
      if (t < 3) { const fx = tx - ix, fy = ty - iy, p1 = ((iy & nm) << J.b) + (ix + 1 & nm), p2 = ((iy + 1 & nm) << J.b) + (ix & nm), p3 = ((iy + 1 & nm) << J.b) + (ix + 1 & nm), A = (1 - fx) * (1 - fy), B = fx * (1 - fy), C = (1 - fx) * fy, D = fx * fy, M = J.c, h = J.h; dh = dh * A + h[p1] * B + h[p2] * C + h[p3] * D; r = M[ti * 3] * A + M[p1 * 3] * B + M[p2 * 3] * C + M[p3 * 3] * D; g = M[ti * 3 + 1] * A + M[p1 * 3 + 1] * B + M[p2 * 3 + 1] * C + M[p3 * 3 + 1] * D; bb = M[ti * 3 + 2] * A + M[p1 * 3 + 2] * B + M[p2 * 3 + 2] * C + M[p3 * 3 + 2] * D; } else { r = J.c[ti * 3]; g = J.c[ti * 3 + 1]; bb = J.c[ti * 3 + 2]; }
      z += (dh - .6) * .075; const Ys = horizon + F * (eye - z) / t; let ys = Math.ceil(Ys);
      if (ys < yt) {
        if (ys < 0) ys = 0; const f = sbExp[t * 16 | 0], e = 1 - f; let l0 = LR[k0] * a + LR[k1] * b + LR[k2] * c + LR[k3] * d, l1 = LG[k0] * a + LG[k1] * b + LG[k2] * c + LG[k3] * d, l2 = LB[k0] * a + LB[k1] * b + LB[k2] * c + LB[k3] * d; l0 *= r * .9 * f; l1 *= g * .9 * f; l2 *= bb * .9 * f; const lk = VL ? VL * 1.1 / (1 + t * t * .3) * f : 0, C = 0xff000000 | (TONE[Math.min(1023, l2 + f2 * e) | 0] << 16) | (TONE[Math.min(1023, l1 + f1 * e) | 0] << 8) | TONE[Math.min(1023, l0 + f0 * e) | 0];
        for (let y = ys, o = y * W + x; y < yt; y++, o += W) if (t < dbuf[o]) { dbuf[o] = t; if (lk) { const p = lk * SPOT[o]; buf[o] = 0xff000000 | (TONE[Math.min(1023, l2 + f2 * e + bb * p * .88) | 0] << 16) | (TONE[Math.min(1023, l1 + f1 * e + g * p) | 0] << 8) | TONE[Math.min(1023, l0 + f0 * e + r * p) | 0]; } else buf[o] = C; } yt = ys;
      }
      const h = eye - z; let dt = t * (t > 20 ? st * 1.6 : st); const dn = t * t * 1.4 / (F * (h > .2 ? h : .2)); if (dn < dt) dt = dn; if (dt < .004) dt = .004; t += dt;
    }
  }
}
// 粗い砂糖とチョコの粒。近くは角ばった立体、遠くは色の点
function ckGrains(w, cx, cy, far, seen) {
  const E = ckE, BK = C107.BK, nb = C107.M / BK, r = Math.ceil(far / BK), i0 = Math.floor(cx / BK), j0 = Math.floor(cy / BK), near = LDM ? 6 : 11; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const X = (i0 + i + .5) * BK - cx, Y = (j0 + j + .5) * BK - cy; if (seen(X, Y, BK * .75, far) < 0) continue; for (const g of w.gk[((j0 + j) % nb + nb) % nb * nb + ((i0 + i) % nb + nb) % nb]) {
      const dx = c107D(g.x - cx), dy = c107D(g.y - cy), d = dx * E.dx + dy * E.dy; if (d < -.3 || d > far) continue; if (d < near) { if (!g.m) { const b = ckB(); b.alb = g.col; if (g.chip) ckDome(b, 0, 0, -g.s * .1, g.s, g.s * .75, g.col, g.L, 12); else ckBox(b, 0, 0, g.s * .22, g.s, g.s * g.sh * .85, g.s * .55, g.a, g.t * .5, g.col, g.L); g.m = ckDone(b); } ckDraw(g.m, cx + dx, cy + dy, g.z, g.s * 1.6); continue; }
      const l = dy * E.dx - dx * E.dy, q = E.F / d, sx = W / 2 + l * q, sy = E.hz + (E.eye - g.z - g.s * .25) * q, w2 = Math.max(.5, g.s * q * .95), h2 = Math.max(.5, g.s * q * .5), f = sbExp[d * 16 | 0], k = 1 - f, x0 = Math.max(0, Math.round(sx - w2)), x1 = Math.min(W, Math.round(sx + w2)), y0 = Math.max(0, Math.round(sy - h2)), y1 = Math.min(H, Math.round(sy + h2)); if (x0 >= x1 || y0 >= y1) continue; const c = 0xff000000 | (TONE[Math.min(1023, g.col[2] * g.L[2] * f + FOG[2] * k) | 0] << 16) | (TONE[Math.min(1023, g.col[1] * g.L[1] * f + FOG[1] * k) | 0] << 8) | TONE[Math.min(1023, g.col[0] * g.L[0] * f + FOG[0] * k) | 0]; for (let y = y0; y < y1; y++) for (let x = x0, o = y * W + x; x < x1; x++, o++) if (d - g.s * .5 < dbuf[o]) { buf[o] = c; dbuf[o] = d; }
    }
  }
}
// 足もとに散らばる、小さなクッキー：マスごとに決まった並びで、近づいたときに作る
function ckScatter(w, cx, cy, eye, seen) {
  if (eye - C107.EYE > c107Grid(w.G, cx, cy) + 5) return; const Q = 1.5, r = LDM ? 2 : 4, n = C107.M / Q, i0 = Math.floor(cx / Q), j0 = Math.floor(cy / Q); let made = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const X = (i0 + i + .5) * Q - cx, Y = (j0 + j + .5) * Q - cy; if (seen(X, Y, 1.1, r * Q) < 0) continue; const a = ((i0 + i) % n + n) % n, b = ((j0 + j) % n + n) % n, id = b * n + a; let L = w.small.get(id); if (!L) { if (made++ > 3) continue; if (w.small.size > 700) w.small.clear(); L = c107Scatter(w, a, b, Q); w.small.set(id, L); }
    for (const p of L) ckDraw(p.m, cx + c107D(p.x - cx), cy + c107D(p.y - cy), p.z, p.r);
  }
}
function c107Scatter(w, a, b, Q) {
  const R = mulberry32((w.seed ^ (a * 7919 + b * 104729)) >>> 0), L = []; for (let k = 0; k < 9; k++) { const x = (a + R()) * Q, y = (b + R()) * Q, g = c107Grid(w.G, x, y); if (c107Grid(w.S.top, x, y) > g + .5 && R() < .5) continue; if (c107Bk(w, x, y).some(c => c107Span(c, c107D(x - c.x), c107D(y - c.y)) && c107Hi > g - .02 && c107Lo < g + .3)) continue; const r = .055 + R() * R() * .15, f = [0, 0, 0, 2, 4, 5, 8, 1, 10, 6, 11][(R() * 11) | 0]; L.push({ x, y, z: g + .02 - r * .11, r: r * 1.3, m: c107Small(w, x, y, g, f, r, R, false, r > .12 ? 16 : 11) }); } return L;
}
function c107SoftMesh(w, c) { if (c.m) return c.m; const b = ckB(); b.alb = c.col; ckCookie(b, w, c, c.x, c.y, 0, 0, c.z, 26, 4, 4, true, (x, y, z, a, d, e) => c107Lit(w, x, y, z, a, d, e)); return c.m = ckDone(b); }
// 空：焼き窯の中のような、暖かい靄。西の低い所が、いちばん明るい
function ckSky(w, dirX, dirY, plX, plY, F, horizon) {
  const U = C107.SUN, ul = Math.hypot(U[0], U[1]), f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], n = 65, A = ckV; for (let x = 0; x < W; x++) {
    const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, len = Math.hypot(rx, ry), c = (rx * U[0] + ry * U[1]) / len / ul, g = .82 + .5 * Math.max(0, c) ** 3, q = 1 / (F * len); for (let y = 0, o = x; y < H; y++, o += W) { if (dbuf[o] < 1e8) continue; const e = Math.max(0, (horizon - y) * q), k = Math.exp(-e * 2.1), h = k * g + (1 - k) * .74; let r = f0 * h * (.84 + .16 * k), gg = f1 * h * (.78 + .22 * k), b = f2 * h * (.74 + .26 * k); buf[o] = 0xff000000 | (TONE[b > 1023 ? 1023 : b | 0] << 16) | (TONE[gg > 1023 ? 1023 : gg | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0]; }
  }
}
