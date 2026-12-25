// ---------- Level 176η（Loot Box）の描画 ----------
// 順番：空 → 地面（駐車線・水たまりのつや） → コンテナ・街灯・置き物（面） → 獣・発煙筒 → 街灯のにじみ → 雨
// 面は「空」と「街灯」の明るさを持っていて、ここで昼夜・雨・発煙筒の光を掛けてから sbQuad に渡す
const yaV = [], YA_E = { S: [0, 0, 0], K: [0, 0, 0], top: [0, 0, 0], bot: [0, 0, 0], cl: [0, 0, 0] };
const YA_KEY = {   // S：空からの光 / top・bot：空の上と下 / cl：雲
  night: { S: [.115, .125, .16], top: [9, 11, 18], bot: [66, 54, 45], cl: [58, 50, 47] },
  day: { S: [.8, .84, .88], top: [120, 132, 146], bot: [186, 190, 192], cl: [206, 208, 208] },
};
function yaEnv(w) { const n = w.night, a = YA_KEY.day, b = YA_KEY.night, E = YA_E, r = 1 - w.rain * .3; for (const k of ['S', 'top', 'bot', 'cl']) for (let j = 0; j < 3; j++) E[k][j] = (a[k][j] + (b[k][j] - a[k][j]) * n) * r; const on = w.on; E.K = [1.06 * on, 1.02 * on, .93 * on]; for (let j = 0; j < 3; j++) w.fog[j] = E.bot[j] * .55; return E; }
// 近くの形が無ければ作る。1 コマで使う時間を限る（budget：ミリ秒）
function yaBake(w, list, budget) { const t0 = performance.now(); for (const [d, p] of list) { const l = d < (LDM ? 6 : 9) ? 0 : 1; if (p.q[l]) continue; p.q[l] = ydMake(w, p, l); if (performance.now() - t0 > budget) return; } }
function yaNear(w, cx, cy) { return w.props.map(p => [Math.hypot(ydW(p.x - cx), ydW(p.y - cy)), p]).sort((a, b) => a[0] - b[0]); }

function renderYard(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); const M = YD.M, E = yaEnv(w), wx = cam.x, wy = cam.y, cx = ydB(wx - M), cy = ydB(wy - M), far = LDM ? 28 : 46;
  const rd = w.flares.filter(f => f.k > .01).map(f => ({ x: cx + ydW(f.x - cx), y: cy + ydW(f.y - cy), z: f.z + .06, k: f.k }));
  yaSky(w, E, rd, cx, cy, dirX, dirY, plX, plY, F, horizon); yaGround(w, E, rd, cx, cy, dirX, dirY, plX, plY, F, horizon, eye, VL);
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, far }, V = yaV; V.length = 0; const miss = [];
  for (const p of w.props) { const dx = ydW(p.x - cx), dy = ydW(p.y - cy), z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > Math.min(far, p.far)) continue; const l = d < (LDM ? 6 : 9) ? 0 : 1; if (!p.q[l]) miss.push([d, p]); if (z < -p.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + p.r * half) continue; V.push([z, p, dx, dy, l]); }
  if (miss.length) { miss.sort((a, b) => a[0] - b[0]); yaBake(w, miss, 5); } V.sort((a, b) => a[0] - b[0]);
  for (const [, p, dx, dy, l] of V) { const q = p.q[l] || p.q[1 - l]; if (!q) continue; cam.x = p.x - dx; cam.y = p.y - dy; const lr = rd.map(r => [r.x - cx + cam.x, r.y - cy + cam.y, r.z, r.k]).filter(r => Math.hypot(r[0] - p.x, r[1] - p.y) < 11); yaQuads(q, E, lr, env, w, p.glitch ? Math.max(0, 1 - Math.hypot(dx, dy) / 26) : 0); }
  cam.x = wx - M; cam.y = wy - M; const ox = cam.x - cx, oy = cam.y - cy; // 動く物は、カメラに近い写しの座標で描く
  if (w.beast && w.beast.k > 0) { const b = w.beast, X = cx + ydW(b.x - cx) + ox, Y = cy + ydW(b.y - cy) + oy; yaQuads(yaBeast(w, b, X, Y), E, rd.map(r => [r.x + ox, r.y + oy, r.z, r.k]), env, w, 0); }
  for (const f of w.flares) { const K = l2Kit(w, [], () => 1), X = cx + ydW(f.x - cx) + ox, Y = cy + ydW(f.y - cy) + oy, c = Math.cos(f.a), s = Math.sin(f.a); K.lathe([X - c * .08, Y - s * .08, f.z + .015], [c, s, 0], [[.014, 0], [.014, .15], [0, .151]], YDT.plain, YDC.red, 7); sbQuads(K.Q, env); if (f.k > .01) { yaGlow(X + c * .09, Y + s * .09, f.z + .04, .35 * f.k + .05, [255, 120, 80], env, 1); yaGlow(X, Y, f.z + .1, 1.1, [120, 26, 14], env, f.k * .8); for (let k = 0; k < (LDM ? 4 : 8); k++) { const u = (w.t * .3 + k / 8) % 1; yaGlow(X + Math.sin(k * 9 + u * 3) * .1 * u, Y + u * .25, f.z + .1 + u * 1.3, .1 + u * .45, [70, 34, 30], env, f.k * (1 - u) * .55); } } }
  if (w.on > .02) for (const l of w.lamps) { const dx = ydW(l.x - cx), dy = ydW(l.y - cy), d = Math.hypot(dx, dy); if (d > far) continue; yaGlow(cam.x + dx, cam.y + dy, l.z, .5 + d * .035, [255, 236, 190], env, w.on * .62 * (1 + w.rain * .5)); }
  cam.x = wx; cam.y = wy; if (w.rain > .02) yaRain(w, E, env, cx, cy, w.t, pl);
}
// 面に、いまの光を掛けて描く。g：建物のゆがみ（0〜1）
function yaQuads(list, E, lr, env, w, g) {
  const S = E.S, K = E.K, X0 = cam.x, Y0 = cam.y, eye = env.eye, tk = Math.floor(w.t * 9);
  for (let i = 0; i < list.length; i++) {
    const q = list[i], B = q.P; if (g > .05) { const h = l2Hash(i, tk, 3); cam.x = X0; cam.y = Y0; if (h > 1 - g * .5) { cam.x += (l2Hash(i, tk, 4) - .5) * g * 1.3; cam.y += (l2Hash(i, tk, 5) - .5) * g * 1.3; } if (l2Hash(i, tk, 6) < g * .07) continue; }
    if (!q.two && (cam.x - B[0]) * q.nx + (cam.y - B[1]) * q.ny + (eye - B[2]) * q.nz <= 0) continue;
    const e = q.em; if (e) { const o = q.keep ? 1 : Math.max(.12, w.on); for (let k = 0; k < 4; k++) { q.L[k * 3] = e[0] * o; q.L[k * 3 + 1] = e[1] * o; q.L[k * 3 + 2] = e[2] * o; } sbQuad(q, env); continue; }
    const A = q.A; for (let k = 0; k < 4; k++) { const s = A[k * 2], a = A[k * 2 + 1]; let R = s * S[0] + a * K[0], G = s * S[1] + a * K[1], C = s * S[2] + a * K[2]; for (const l of lr) { const x = l[0] - B[k * 3], y = l[1] - B[k * 3 + 1], z = l[2] - B[k * 3 + 2], d = x * x + y * y + z * z, v = l[3] * (.16 + 1.5 * Math.max(0, x * q.nx + y * q.ny + z * q.nz) / Math.sqrt(d + .01)) / (.55 + d * .5); R += v; G += v * .3; C += v * .2; } q.L[k * 3] = R; q.L[k * 3 + 1] = G; q.L[k * 3 + 2] = C; } sbQuad(q, env);
  }
  cam.x = X0; cam.y = Y0;
}
function yaSky(w, E, rd, cx, cy, dirX, dirY, plX, plY, F, horizon) {
  const T = YDT, SW = T.SW, SH = T.SH, C = T.cloud, y1 = Math.min(H, Math.ceil(horizon + 2)); dbuf.fill(1e9); const gr = new Float32Array(SH * 3); for (let v = 0; v < SH; v++) { const q = Math.min(1, v / SH * 1.5) ** .6; for (let j = 0; j < 3; j++) gr[v * 3 + j] = E.bot[j] + (E.top[j] - E.bot[j]) * q; } const [c0, c1, c2] = E.cl;
  for (let x = 0; x < W; x++) { const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, len = Math.hypot(rx, ry), an = (Math.atan2(ry, rx) / 6.2831853 + 1) * SW + w.t * .8, u = (an | 0) % SW, u1 = (u + 1) % SW, uf = an - (an | 0), q = 175 / (F * len); for (let y = 0; y < y1; y++) { const vv = Math.max(0, (horizon - y) * q), v = Math.min(SH - 1, vv | 0), i = v * SW, g = v * 3; let a = (C[i + u] * (1 - uf) + C[i + u1] * uf) / 255; a = Math.min(1, .25 + a * .75 + w.rain * .25); skPut(y * W + x, gr[g] + (c0 - gr[g]) * a, gr[g + 1] + (c1 - gr[g + 1]) * a, gr[g + 2] + (c2 - gr[g + 2]) * a); } }
}
function yaGround(w, E, rd, cx, cy, dirX, dirY, plX, plY, F, horizon, eye, VL) {
  const T = YDT, N = T.noise, SL = w.SL, SN = w.SN, lm = w.lm, ao = w.ao, [s0, s1, s2] = E.S, [k0, k1, k2] = E.K, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], K = F * eye, nr = rd.length, wt = w.wet, pv = w.pave, b0 = E.bot[0], b1 = E.bot[1], b2 = E.bot[2];
  for (let y = Math.max(0, Math.ceil(horizon + .5)); y < H; y++) {
    const t = K / (y + .5 - horizon), row = y * W; if (t > 300) { for (let x = 0; x < W; x++) { skPut(row + x, f0, f1, f2); dbuf[row + x] = t; } continue; } const f = sbExp[Math.min(1023, t * 16 | 0)], q = 1 - f, m = t < 4 ? 0 : t < 15 ? 1 : 2, ts = m === 0 ? 128 : m === 1 ? 32 : 8, mk = m === 0 ? 511 : m === 1 ? 127 : 31, sft = m === 0 ? 9 : m === 1 ? 7 : 5, tex = T.g.map(a => a[m]), lk = VL ? VL * 1.35 / (1 + t * t * .16) : 0, sx = 2 * t / W, gz = wt * Math.min(.55, .06 + .5 * Math.pow(1 - eye / Math.hypot(eye, t), 3)); let X = cx + (dirX + plX * (1 / W - 1)) * t, Y = cy + (dirY + plY * (1 / W - 1)) * t; const dX = plX * sx, dY = plY * sx;
    for (let x = 0; x < W; x++, X += dX, Y += dY) {
      const i = row + x, bx = ydB(X), by = ydB(Y), tx = tex[pv[(by >> 4 & 3) * 4 + (bx >> 4 & 3)]], ti = (((Math.floor(Y * ts) & mk) << sft) + (Math.floor(X * ts) & mk)) * 3; let r = tx[ti], g = tx[ti + 1], b = tx[ti + 2];
      const X8 = bx * SN - .5, Y8 = by * SN - .5, x8 = Math.floor(X8), y8 = Math.floor(Y8), u = X8 - x8, v = Y8 - y8, xa = (x8 + SL) % SL, xb = (x8 + 1) % SL, ya = (y8 + SL) % SL * SL, yb = (y8 + 1) % SL * SL; let ln, oc; if (t < 26) { ln = (lm[ya + xa] * (1 - u) + lm[ya + xb] * u) * (1 - v) + (lm[yb + xa] * (1 - u) + lm[yb + xb] * u) * v; oc = (ao[ya + xa] * (1 - u) + ao[ya + xb] * u) * (1 - v) + (ao[yb + xa] * (1 - u) + ao[yb + xb] * u) * v; } else { ln = lm[ya + xa]; oc = ao[ya + xa]; }
      ln /= 120; oc /= 255; const pd = N[((Y * 14 & 255) << 8) + (X * 14 & 255)], pq = wt * (pd > 150 ? 1 : pd > 120 ? (pd - 120) / 30 : .25), dk = 1 - pq * .42, L = lk * SPOT[i]; let lr = (oc * s0 + ln * k0 + L) * dk, lg = (oc * s1 + ln * k1 + L) * dk, lb = (oc * s2 + ln * k2 + L * .95) * dk;
      for (let k = 0; k < nr; k++) { const e = rd[k], p = e.x - X, o = e.y - Y, z = p * p + o * o, c = e.k * 1.25 / (1 + z * .75); lr += c; lg += c * .3; lb += c * .2; }
      r *= lr; g *= lg; b *= lb; if (gz > .02) { const a = gz * pq; r += (b0 * oc - r) * a + ln * 26 * pq * wt; g += (b1 * oc - g) * a + ln * 24 * pq * wt; b += (b2 * oc - b) * a + ln * 19 * pq * wt; }
      skPut(i, r * f + f0 * q, g * f + f1 * q, b * f + f2 * q); dbuf[i] = t;
    }
  }
}
// 光のにじみ（足し算）。手前に物があれば見えない
function yaGlow(x, y, z, R, c, env, k) {
  const { dirX, dirY, F, horizon, eye } = env, dx = x - cam.x, dy = y - cam.y, d = dx * dirX + dy * dirY; if (d < .15) return; const px = F / d, X = W / 2 + px * (dy * dirX - dx * dirY), Y = horizon + px * (eye - z), r = R * px, x0 = Math.max(0, X - r | 0), x1 = Math.min(W - 1, X + r | 0), y0 = Math.max(0, Y - r | 0), y1 = Math.min(H - 1, Y + r | 0), q = 1 / (r * r), e = k * Math.exp(-d * .03);
  for (let j = y0; j <= y1; j++) for (let i = x0, o = j * W + x0; i <= x1; i++, o++) { const a = 1 - ((i - X) ** 2 + (j - Y) ** 2) * q; if (a <= 0 || dbuf[o] < d - .3) continue; const v = a * a * a * e, p = buf[o]; buf[o] = 0xff000000 | Math.min(255, (p >> 16 & 255) + c[2] * v) << 16 | Math.min(255, (p >> 8 & 255) + c[1] * v) << 8 | Math.min(255, (p & 255) + c[0] * v); }
}
function yaRain(w, E, env, cx, cy, tm, pl) {
  const { dirX, dirY, F, horizon, eye } = env, n = (LDM ? 260 : 700) * w.rain | 0, B = 16, A = E.bot;
  for (let i = 0; i < n; i++) {
    const a = l9Hash(i, 1, 9), c = l9Hash(i, 2, 9), e = l9Hash(i, 3, 9), x = ((a * B - cx) % B + B) % B - B / 2, y = ((c * B - cy) % B + B) % B - B / 2, d = x * dirX + y * dirY; if (d < .5) continue; const l = y * dirX - x * dirY; if (Math.abs(l) > d * pl) continue; const X = W / 2 + F * l / d | 0; if (X < 0 || X >= W) continue;
    const gz = w.hAt(cx + x, cy + y), ph = (tm * (1.9 + e * .6) + e * 7) % 1, z = gz + (1 - ph) * 4.2, za = z + .24, lt = Math.min(1, w.lampAt(cx + x, cy + y)) * w.on, y0 = Math.max(0, horizon + F * (eye - za) / d | 0), y1 = Math.min(H - 1, horizon + F * (eye - z) / d | 0), q = .16 + lt * .22, r = Math.min(255, A[0] * 1.2 + lt * 170), g = Math.min(255, A[1] * 1.25 + lt * 160), b = Math.min(255, A[2] * 1.35 + lt * 140);
    for (let Yp = y0; Yp <= y1; Yp++) { const k = Yp * W + X; if (dbuf[k] < d) continue; const p = buf[k]; buf[k] = 0xff000000 | ((p >> 16 & 255) + (b - (p >> 16 & 255)) * q) << 16 | ((p >> 8 & 255) + (g - (p >> 8 & 255)) * q) << 8 | (p & 255) + (r - (p & 255)) * q; }
  }
}
// 四本足の獣。b.a 向き / b.g 歩みの位相 / b.v 速さ（0〜1） / b.k 見え方
function yaBeast(w, b, X, Y) {
  const c = Math.cos(b.a), s = Math.sin(b.a), T = YDT, K = l2Kit(w, [], () => 1), run = b.v, bob = Math.sin(b.g * 2) * .02 * run, P = (f, l, z) => [X + c * f - s * l, Y + s * f + c * l, z], fur = [46, 45, 50], dk = [30, 29, 33], T0 = T.cloth, cr = b.crouch || 0, h = .36 - cr * .07 + bob, L = [];
  // 胴：肩が高く、腰の細い体。首から頭へ
  const ball = (p0, p1, prof, col, sg) => { const d = [0, 1, 2].map(i => p1[i] - p0[i]), n = Math.hypot(...d), u = d.map(v => v / n); K.lathe(p0, u, prof.map(([r, t]) => [r, t * n]), T0, col, sg); };
  ball(P(-.34, 0, h - .01), P(.27, 0, h + .045), [[0, 0], [.07, .06], [.088, .2], [.08, .42], [.105, .66], [.125, .82], [.085, .95], [0, 1]], fur, 10); ball(P(.17, 0, h + .05), P(.43, 0, h + .1 - cr * .05), [[.03, 0], [.095, .22], [.075, .6], [.05, 1]], dk, 9);
  const hd = h + .11 - cr * .06; ball(P(.36, 0, hd), P(.62, 0, hd - .05), [[0, 0], [.066, .14], [.07, .34], [.042, .56], [.032, .86], [.018, .98], [0, 1]], fur, 9); ball(P(.45, 0, hd - .06), P(.6, 0, hd - .1 - .02 * (b.open || 0)), [[0, 0], [.026, .2], [.018, .9], [0, 1]], dk, 7); for (const e of [-1, 1]) K.lathe(P(.4, e * .042, hd + .04), [-.25 * c - e * .2 * -s, -.25 * s - e * .2 * c * -1, .92], [[.024, 0], [.014, .05], [0, .085]], T0, dk, 5);
  K.tube([P(-.32, 0, h), P(-.46, Math.sin(b.g) * .03, h - .07), P(-.56, Math.sin(b.g) * .05, h - .17)], .022, T0, dk, 6);
  for (const [f, l, o] of [[.2, -.065, 0], [.2, .065, 3.14], [-.26, -.06, 3.5], [-.26, .06, .4]]) { const a = Math.sin(b.g + o), up = Math.max(0, Math.cos(b.g + o)) * .07 * run, st = a * .15 * run, bk = f < 0 ? 1 : -1; K.tube([P(f, l, h + .02), P(f + st * .35 + bk * .035, l, h * .56), P(f + st * .8 - bk * .02, l, h * .24 + up * .6), P(f + st + .01, l, .016 + up)], .031, T0, fur, 7, .02); K.lathe(P(f + st - .01, l, .018 + up), [c, s, 0], [[.02, 0], [.026, .03], [.014, .07], [0, .075]], T0, dk, 6); }
  const la = w.lampAt(ydB(b.x), ydB(b.y)); for (const q of K.Q) { const e = .55 + .35 * q.nz; q.A = Float32Array.from([e, la * .5, e, la * .5, e, la * .5, e, la * .5]); }
  const n0 = K.Q.length; for (const e of [-1, 1]) K.lathe(P(.495, e * .042, hd + .014), [c * .75 - s * e * .6, s * .75 + c * e * .6, .1], [[.0105, 0], [.008, .008], [0, .01]], T.plain, [200, 200, 200], 6); for (let i = n0; i < K.Q.length; i++) { K.Q[i].em = [1.1, .95, .55]; K.Q[i].keep = true; }
  return K.Q;
}
