// ---------- Level 263η（肉喰石殿）の描画 ----------
// 順番：空 → 地面 → 石積み・置き物（面）→ 葉と草 → 溶ける影 → 遺跡の上で止まる雨
// 面は「日」と「空」の明るさを持っていて、ここで昼夜・雨・赤い光を掛けてから sbQuad に渡す
const ruV = [], RU_E = { S: [1, 1, 1], A: [1, 1, 1], top: [0, 0, 0], bot: [0, 0, 0], cl: [0, 0, 0], fog: [0, 0, 0], ck: 1, st: 0 };
const RU_KEY = {   // S：日 / A：空からの明るさ / top・bot：空の上と下 / cl：雲 / ck：雲の濃さ / st：星
  day: { S: [1.02, .9, .68], A: [.5, .53, .58], top: [86, 140, 200], bot: [206, 220, 228], cl: [248, 246, 242], ck: .85, st: 0 },
  dusk: { S: [1.05, .56, .28], A: [.4, .35, .42], top: [74, 82, 140], bot: [244, 176, 118], cl: [240, 150, 120], ck: .8, st: .1 },
  night: { S: [.05, .07, .13], A: [.055, .07, .12], top: [6, 9, 22], bot: [22, 30, 50], cl: [26, 32, 50], ck: .5, st: 1 },
  rain: { S: [.08, .08, .08], A: [.47, .5, .53], top: [104, 112, 122], bot: [158, 164, 168], cl: [138, 144, 150], ck: 1, st: 0 },
};
// w.day：0〜1（0 夜明け・.25 昼・.55 夕暮れ・.62〜.96 夜） / w.rain：0〜1
function ruEnv(w) {
  const K = RU_KEY, d = w.day, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, seq = [[0, K.dusk], [.07, K.day], [.47, K.day], [.55, K.dusk], [.63, K.night], [.94, K.night], [1, K.dusk]]; let i = 0; while (i < seq.length - 2 && d >= seq[i + 1][0]) i++;
  const a = seq[i][1], b = seq[i + 1][1], t = sm(seq[i][0], seq[i + 1][0], d), E = RU_E, nt = i === 4 ? 1 : i === 3 ? t : i === 5 ? 1 - t : 0; w.night = nt; const rk = w.rain * .92, rl = 1 - nt * .86;
  for (const k of ['S', 'A', 'top', 'bot', 'cl']) for (let j = 0; j < 3; j++) { const v = a[k][j] + (b[k][j] - a[k][j]) * t; E[k][j] = v + (K.rain[k][j] * rl - v) * rk; }
  E.ck = a.ck + (b.ck - a.ck) * t; E.ck += (1 - E.ck) * rk; E.st = (a.st + (b.st - a.st) * t) * (1 - rk); for (let j = 0; j < 3; j++) w.fog[j] = E.bot[j] * .92; return E;
}
function renderRuins(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); const { M, P } = L63, E = ruEnv(w), wx = cam.x, wy = cam.y, cx = l63B(wx - M), cy = l63B(wy - M), far = LDM ? 34 : 50;
  // カメラに近い写しへ、赤い光の場所をずらしておく
  const rd = w.reds.filter(r => r.k > .004).map(r => ({ x: cx + l63W(r.x - cx), y: cy + l63W(r.y - cy), z: r.z || .5, k: r.k, r })); ruSky(w, E, rd, cx, cy, dirX, dirY, plX, plY, F, horizon); ruGround(w, E, rd, cx, cy, dirX, dirY, plX, plY, F, horizon, eye, VL);
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, far }, V = ruV; V.length = 0;
  for (const p of w.props) { if (p.off) continue; const dx = l63W(p.x - cx), dy = l63W(p.y - cy), z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > Math.min(far, p.far) || z < -p.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + p.r * half) continue; V.push([z, p, dx, dy]); }
  V.sort((a, b) => a[0] - b[0]); const S = E.S, A = E.A;
  for (const [, p, dx, dy] of V) {
    cam.x = p.ox - dx; cam.y = p.oy - dy; const lr = rd.map(r => [r.x - cx + cam.x, r.y - cy + cam.y, r.z, r.k]).filter(r => Math.hypot(r[0] - p.ox, r[1] - p.oy) < 26);
    for (const q of p.q) { const B = q.P; if (!q.two && (cam.x - B[0]) * q.nx + (cam.y - B[1]) * q.ny + (eye - B[2]) * q.nz <= 0) continue; for (let k = 0; k < 4; k++) { const s = q.A[k * 2], a = q.A[k * 2 + 1]; let R = s * S[0] + a * A[0], G = s * S[1] + a * A[1], Bb = s * S[2] + a * A[2]; for (const l of lr) { const x = l[0] - B[k * 3], y = l[1] - B[k * 3 + 1], z = l[2] - B[k * 3 + 2], e = x * x + y * y + z * z, v = l[3] * (1.3 + 2.6 * Math.max(0, x * q.nx + y * q.ny + z * q.nz) / Math.sqrt(e + .01)) / (1 + e * .11); R += v; G += v * .07; Bb += v * .04; } q.L[k * 3] = R; q.L[k * 3 + 1] = G; q.L[k * 3 + 2] = Bb; } sbQuad(q, env); }
  }
  cam.x = wx; cam.y = wy; for (const r of rd) if (r.r.fig > 0) ruMelt(w, r, cx, cy, env);
  // ---- 葉と草 ----
  V.length = 0; const T = L63T, tm = w.t; for (const t of w.trees) { const dx = l63W(t.x - cx), dy = l63W(t.y - cy), d = Math.hypot(dx, dy); if (d > far) continue; const st = d > 16 ? 2 : 1, gr = st > 1 ? 1.32 : 1; for (let k = 0; k < t.C.length; k += st) { const c = t.C[k], x = dx + c[0], y = dy + c[1], q = x * dirX + y * dirY; if (q < .22) continue; const l = y * dirX - x * dirY + Math.sin(tm * .9 + k) * .008, s = c[3] * gr; if (Math.abs(l) > q * pl + s) continue; V.push([q, T.leaf[c[5]], l, c[2], s, s, c[4], c[6], x, y, .62]); } }
  { const G = .42, R = LDM ? 4 : 7, m = Math.ceil(R / G), n = Math.round(P / G), g = P / n, ax = Math.floor(cx / g), ay = Math.floor(cy / g); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const I = ((ax + i) % n + n) % n, J = ((ay + j) % n + n) % n, a = l9Hash(I, J, 1), b = l9Hash(I, J, 2), x = (ax + i + a) * g - cx, y = (ay + j + b) * g - cy, z = x * dirX + y * dirY; if (z < .3 || z > R) continue; const l = y * dirX - x * dirY; if (Math.abs(l) > z * pl + .3) continue; if (ruGrass(T, cx + x, cy + y) < .1 + a * .25 || w.hAt(cx + x, cy + y) > 0) continue; const h = (.07 + b * .1) * Math.min(1, (R - z) * .7) * Math.min(1, z * 1.1), si = (Math.floor(l63B(cy + y) * w.SN) % w.SL) * w.SL + Math.floor(l63B(cx + x) * w.SN) % w.SL; V.push([z, T.grass[(a * 9 | 0) % 3], l, h / 2 - .008, h * 2, h, .8 + b * .3, a > .5, x, y, w.sh[si] / 255, 1]); } }
  V.sort((a, b) => a[0] - b[0]); for (const v of V) { let r = v[10] * S[0] * .8 + A[0] * .95, g = v[10] * S[1] * .8 + A[1] * .95, b = v[10] * S[2] * .8 + A[2] * .95; for (const l of rd) { const x = l.x - cx - v[8], y = l.y - cy - v[9], e = l.k * 2.4 / (1 + (x * x + y * y) * .11); r += e; g += e * .07; b += e * .04; } if (v[11]) { r *= .86; g *= .68; b *= .9; } ruCard(v[1], v[0], v[2], v[3], v[4], v[5], r * v[6], g * v[6], b * v[6], v[7], env); }
  if (w.rain > .02) ruRain(w, E, env, cx, cy, tm, pl);
}
const ruGrass = (T, x, y) => { const N = T.noise; return N[((y * 4 & 255) << 8) + (x * 4 & 255)] / 128 - 1 + (N[((y * 12 + 90 & 255) << 8) + (x * 12 & 255)] / 128 - 1) * .3; };
function ruSky(w, E, rd, cx, cy, dirX, dirY, plX, plY, F, horizon) {
  const T = L63T, SW = T.SW, SH = T.SH, C = T.cloud, St = T.star, y1 = Math.min(H, Math.ceil(horizon + 2)); dbuf.fill(1e9); const gr = new Float32Array(SH * 3); for (let v = 0; v < SH; v++) { const q = Math.min(1, v / SH * 1.35) ** .8; for (let j = 0; j < 3; j++) gr[v * 3 + j] = E.bot[j] + (E.top[j] - E.bot[j]) * q; }
  const [c0, c1, c2] = E.cl, ck = E.ck / 255, st = E.st, fl = w.flash || 0;
  for (let x = 0; x < W; x++) {
    const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, len = Math.hypot(rx, ry), an = (Math.atan2(ry, rx) / 6.2831853 + 1) * SW, u = (an + w.t * (.4 + w.rain * 2) | 0) % SW, us = (an | 0) % SW, q = 175 / (F * len), rr = [];
    for (const r of rd) { const a = r.x - cx, b = r.y - cy, d = Math.hypot(a, b) || .01, co = (a * rx + b * ry) / (d * len), k = r.k * Math.exp(-(1 - co) * (d < 6 ? 2 : 26)) * 190 / (1 + d * .03); if (k > .6) rr.push([k, d < 6 ? .006 : .02]); }
    for (let y = 0; y < y1; y++) { const v = Math.min(SH - 1, Math.max(0, (horizon - y) * q | 0)), i = v * SW + u, g = v * 3; let a = C[i]; if (w.rain) a += (190 + a * .25 - a) * w.rain; a *= ck; let R = gr[g] + (c0 - gr[g]) * a, G = gr[g + 1] + (c1 - gr[g + 1]) * a, B = gr[g + 2] + (c2 - gr[g + 2]) * a; if (st > .02) { const z = St[v * SW + us] * st * (1 - a) * (.8 + .2 * Math.sin(w.t * 3 + us)); R += z; G += z; B += z; } for (const r of rr) { const k = r[0] * Math.exp(-v * r[1]); R += k; G += k * .06; B += k * .04; } skPut(y * W + x, R + fl, G + fl, B + fl); }
  }
}
function ruGround(w, E, rd, cx, cy, dirX, dirY, plX, plY, F, horizon, eye, VL) {
  const T = L63T, g0 = T.g0, g1 = T.g1, g2 = T.g2, N = T.noise, SL = w.SL, SN = w.SN, sh = w.sh, ao = w.ao, [s0, s1, s2] = E.S, [a0, a1, a2] = E.A, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], K = F * eye, sy = L63_SUN[2], nr = rd.length;
  for (let y = Math.max(0, Math.ceil(horizon + .5)); y < H; y++) {
    const t = K / (y + .5 - horizon), row = y * W; if (t > 400) { for (let x = 0; x < W; x++) { skPut(row + x, f0, f1, f2); dbuf[row + x] = t; } continue; } const f = sbExp[Math.min(1023, t * 16 | 0)], q = 1 - f, m = t < 5 ? 0 : t < 17 ? 1 : 2, ts = m === 0 ? 128 : m === 1 ? 32 : 8, mk = m === 0 ? 511 : m === 1 ? 127 : 31, sft = m === 0 ? 9 : m === 1 ? 7 : 5, tex = m === 0 ? g0 : m === 1 ? g1 : g2, lk = VL ? VL * 1.35 / (1 + t * t * .16) : 0, sx = 2 * t / W; let X = cx + (dirX + plX * (1 / W - 1)) * t, Y = cy + (dirY + plY * (1 / W - 1)) * t; const dX = plX * sx, dY = plY * sx;
    for (let x = 0; x < W; x++, X += dX, Y += dY) {
      const i = row + x, ti = (((Math.floor(Y * ts) & mk) << sft) + (Math.floor(X * ts) & mk)) * 3; let r = tex[ti], g = tex[ti + 1], b = tex[ti + 2]; const gs = Math.min(.72, Math.max(0, ruGrass(T, X, Y) - .04 + (N[((Y * 40 & 255) << 8) + (X * 40 & 255)] / 128 - 1) * .3) * 1.9);
      if (gs > 0) { const n = (N[((Y * 70 & 255) << 8) + (X * 70 & 255)] - 128) * (m ? .12 : .5); r += (102 + n - r) * gs; g += (104 + n - g) * gs; b += (62 + n * .6 - b) * gs; }
      // 日かげは、4 点のあいだをなめらかにつなぐ
      const X8 = l63B(X) * SN - .5, Y8 = l63B(Y) * SN - .5, x8 = Math.floor(X8), y8 = Math.floor(Y8), u = X8 - x8, v = Y8 - y8, xa = (x8 + SL) % SL, xb = (x8 + 1) % SL, ya = (y8 + SL) % SL * SL, yb = (y8 + 1) % SL * SL; let sn, oc; if (t < 24) { sn = (sh[ya + xa] * (1 - u) + sh[ya + xb] * u) * (1 - v) + (sh[yb + xa] * (1 - u) + sh[yb + xb] * u) * v; oc = (ao[ya + xa] * (1 - u) + ao[ya + xb] * u) * (1 - v) + (ao[yb + xa] * (1 - u) + ao[yb + xb] * u) * v; } else { sn = sh[ya + xa]; oc = ao[ya + xa]; }
      sn *= sy / 255 * 1.12; oc *= .94 / 255; const L = lk * SPOT[i]; let lr = sn * s0 + oc * a0 + L, lg = sn * s1 + oc * a1 + L, lb = sn * s2 + oc * a2 + L * .95;
      for (let k = 0; k < nr; k++) { const e = rd[k], p = e.x - X, o = e.y - Y, z = p * p + o * o, c = e.k * 3.1 / (1 + z * .11); lr += c; lg += c * .07; lb += c * .04; }
      skPut(i, r * lr * f + f0 * q, g * lg * f + f1 * q, b * lb * f + f2 * q); dbuf[i] = t;
    }
  }
}
// 葉・草の絵。明るさを、赤・緑・青べつに掛ける
function ruCard(T, d, lat, zc, wd, ht, kr, kg, kb, fl, env) {
  const { F, horizon, eye, VL } = env, px = F / d, wp = wd * px, hp = ht * px, L = W / 2 + px * lat - wp / 2, U = horizon + px * (eye - zc) - hp / 2, x0 = Math.max(0, Math.ceil(L - .5)), x1 = Math.min(W - 1, L + wp - .5 | 0), y0 = Math.max(0, Math.ceil(U - .5)), y1 = Math.min(H - 1, U + hp - .5 | 0); if (x0 > x1 || y0 > y1) return;
  let m = 0; while (m < T.length - 1 && T[m].h > hp * 1.35) m++; const o = T[m], tw = o.w, th = o.h, A = o.a, C = o.c, du = tw / wp, dv = th / hp, f = sbExp[Math.min(1023, d * 16 | 0)], q = 1 - f, g0 = FOG[0] * q, g1 = FOG[1] * q, g2 = FOG[2] * q, lp = VL ? VL * 1.35 / (1 + d * d * .16) : 0;
  for (let y = y0; y <= y1; y++) { const row = Math.min(th - 1, (y + .5 - U) * dv | 0) * tw; for (let x = x0, i = y * W + x0, u = (x0 + .5 - L) * du; x <= x1; x++, i++, u += du) { if (d >= dbuf[i]) continue; let c = u | 0; if (c >= tw) c = tw - 1; if (fl) c = tw - 1 - c; const j = row + c; if (!A[j]) continue; const n = j * 3, l = lp * SPOT[i]; skPut(i, C[n] * (kr + l) * f + g0, C[n + 1] * (kg + l) * f + g1, C[n + 2] * (kb + l) * f + g2); dbuf[i] = d; } }
}
// 溶けていく影：熱した蝋燭のように、形を失って床へ広がる。手足や顔は、はっきりさせない
function ruMelt(w, r, cx, cy, env) {
  const m = r.r.melt, n = 22, seg = 16, K = l2Kit(w, [], () => 1), h = .98 * (1 - m) ** 1.2 + .012, pf = [], G = [[0, .15], [.3, .125], [.55, .145], [.7, .165], [.77, .1], [.81, .062], [.87, .082], [.93, .078], [1, 0]], soft = Math.min(1, m * 2.4);
  for (let i = 0; i <= n; i++) { const u = i / n; let g = 0; while (g < G.length - 2 && u > G[g + 1][0]) g++; const e = (u - G[g][0]) / (G[g + 1][0] - G[g][0]), a = G[g][1] + (G[g + 1][1] - G[g][1]) * e * e * (3 - 2 * e), b = .15 * Math.sqrt(1 - u * u), body = a + (b - a) * soft, pool = (1 - u) ** 4 * m * .55; pf.push([u === 1 ? 0 : Math.max(.01, body * (1 - m * .4) + pool + Math.sin(u * 9 + w.t * .9) * .006), u * h]); }
  const X = cam.x, Y = cam.y; cam.x = 0; cam.y = 0; K.lathe([r.x - cx + Math.sin(w.t * 1.7) * .012, r.y - cy, 0], [0, 0, 1], pf, L63T.plain, [200, 200, 200], seg); for (const q of K.Q) for (let k = 0; k < 4; k++) { const v = (.34 + .3 * q.P[k * 3 + 2] + .34 * Math.max(0, q.ny * .6 - q.nx * .8)) * (.35 + r.k); q.L[k * 3] = v * .62 + .03; q.L[k * 3 + 1] = v * .1; q.L[k * 3 + 2] = v * .07; } sbQuads(K.Q, { ...env, VL: 0 }); cam.x = X; cam.y = Y;
}
// 雨：遺跡の少し上（RU_TOP）で、見えない何かに当たって消える
const RU_TOP = 3.9;
function ruRain(w, E, env, cx, cy, tm, pl) {
  const { dirX, dirY, F, horizon, eye } = env, n = (LDM ? 260 : 620) * w.rain | 0, B = 22, b = E.bot;
  for (let i = 0; i < n; i++) {
    const a = l9Hash(i, 1, 9), c = l9Hash(i, 2, 9), e = l9Hash(i, 3, 9), x = ((a * B - cx) % B + B) % B - B / 2, y = ((c * B - cy) % B + B) % B - B / 2, d = x * dirX + y * dirY; if (d < .6) continue; const l = y * dirX - x * dirY; if (Math.abs(l) > d * pl) continue; const X = W / 2 + F * l / d | 0; if (X < 0 || X >= W) continue;
    const ph = (tm * (2.4 + e * .8) + e * 7) % 1, z = RU_TOP + (1 - ph) * 7, za = z + .5, y0 = Math.max(0, horizon + F * (eye - za) / d | 0), y1 = Math.min(H - 1, horizon + F * (eye - z) / d | 0); for (let Yp = y0; Yp <= y1; Yp++) { const k = Yp * W + X; if (dbuf[k] < d) continue; const p = buf[k], q = .34; buf[k] = 0xff000000 | ((p >> 16 & 255) + (Math.min(255, b[2] * 1.3) - (p >> 16 & 255)) * q) << 16 | ((p >> 8 & 255) + (Math.min(255, b[1] * 1.3) - (p >> 8 & 255)) * q) << 8 | (p & 255) + (Math.min(255, b[0] * 1.3) - (p & 255)) * q; }
    if (ph > .8) { const Yp = horizon + F * (eye - RU_TOP) / d | 0, r = Math.min(4 * RK, (ph - .8) * 5 * .14 * F / d); if (Yp >= 0 && Yp < H) for (let o = -r | 0; o <= r; o++) { const k = Yp * W + X + o; if (X + o < 0 || X + o >= W || dbuf[k] < d) continue; const p = buf[k]; buf[k] = 0xff000000 | Math.min(255, (p >> 16 & 255) + 34) << 16 | Math.min(255, (p >> 8 & 255) + 30) << 8 | Math.min(255, (p & 255) + 28); } }
  }
}
