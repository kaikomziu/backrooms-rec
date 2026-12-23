// ---------- Level 958（天体観測）の描画 ----------
// 順番：空（全天の絵）→ 星 → 地平線の影 → 地面（水面は、空・星・木を上下さかさに映す）→ 草・木・立体の部品を近い順に
// w.up：1 で寝転んで真上を見る（空だけ） / w.tel：望遠鏡をのぞいている
let sgMask = null, sgR = 0, sgG = 0, sgB = 0;
const SG_L = [.25, .3, .43];                                    // 星明かり
const sgAdd = (i, r, g, b) => { const p = buf[i], R = (p & 255) + r, G = (p >> 8 & 255) + g, B = (p >> 16 & 255) + b; buf[i] = 0xff000000 | ((B > 255 ? 255 : B) << 16) | ((G > 255 ? 255 : G) << 8) | (R > 255 ? 255 : R); };
// 1 行ぶんの空：視線 (bx,by,bz) から、1 画素ごとに (sx,sy) ずつ動く
function sgSkyRow(row, x0, x1, bx, by, bz, sx, sy, k) {
  const S = S9T.sky, N = S9_N, h = N / 2, zz = bz * bz; let x = bx + sx * x0, y = by + sy * x0;
  for (let i = row + x0, e = row + x1; i < e; i++, x += sx, y += sy) { const q = h / (Math.sqrt(x * x + y * y + zz) + bz), o = (Math.min(N - 1, y * q + h | 0) * N + Math.min(N - 1, x * q + h | 0)) * 3; buf[i] = 0xff000000 | (S[o + 2] * k << 16) | (S[o + 1] * k << 8) | S[o] * k; }
}
function sgStar(X, Y, b, r, g, B, mask) {   // 明るさを隣の画素と分けあうので、手ぶれでもちらつかない
  const x = Math.floor(X - .5), y = Math.floor(Y - .5), u = X - .5 - x, v = Y - .5 - y; if (x < 1 || y < 1 || x >= W - 2 || y >= H - 2) return; const i = y * W + x, k = b * 330; if (mask && !sgMask[i]) return;
  const p = (j, a) => { a *= k; if (a > 1) sgAdd(j, a * r, a * g, a * B); }; p(i, (1 - u) * (1 - v)); p(i + 1, u * (1 - v)); p(i + W, (1 - u) * v); p(i + W + 1, u * v);
  if (b > .34) { const n = b > .75 ? 3 : 2, s = (b - .2) * .19; for (let a = -n; a <= n; a++) for (let c = -n; c <= n; c++) { const d = a * a + c * c; if (!d || d > n * n) continue; const X2 = Math.round(X - .5) + c, Y2 = Math.round(Y - .5) + a; if (X2 < 0 || Y2 < 0 || X2 >= W || Y2 >= H) continue; const j = Y2 * W + X2; if (!mask || sgMask[j]) p(j, s / (d * .9)); } }
}
// 星と、天体（肉眼では、ただの光る点）と、流れ星。C：向きの基準 / flip：水面に映す
function sgStars(w, C, F, cy, flip) {
  const { f, r, u } = C, t = w.t, k0 = (LDM ? 1.15 : 1) * (flip ? .5 : 1), hw = W / 2, m = !!flip, put = (x, y, z, b, a, g, c) => { if (flip) z = -z; const D = x * f[0] + y * f[1] + z * f[2]; if (D < .2) return; sgStar(hw + F * (x * r[0] + y * r[1]) / D, cy - F * (x * u[0] + y * u[1] + z * u[2]) / D, b * k0, a, g, c, m); };
  for (const s of S9T.stars) { let b = s[3]; if (b > .12) b *= 1 + Math.sin(t * (3 + s[7]) + s[7] * 9) * .13 * (1.3 - s[2]); put(s[0], s[1], s[2], b * Math.min(1, .35 + s[2] * 4), s[4], s[5], s[6]); }
  for (const o of S9_OBJ) if (!o.secret) put(o.d[0], o.d[1], o.d[2], o.b * .8, o.c[0] / 255, o.c[1] / 255, o.c[2] / 255);
  const M = w.met; if (M) { const a = M.t / M.d, n = 26; for (let i = 0; i < n; i++) { const q = a * 1.25 - i / n * .3; if (q < 0 || q > 1) continue; const x = M.a[0] + (M.b[0] - M.a[0]) * q, y = M.a[1] + (M.b[1] - M.a[1]) * q, z = M.a[2] + (M.b[2] - M.a[2]) * q; put(x, y, z, (1 - i / n) ** 2 * .72 * Math.sin(Math.min(1, a) * 3.14), .95, 1, 1); } }
}
function renderStars(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  zbuf.fill(1e9); if (!sgMask || sgMask.length !== W * H) sgMask = new Uint8Array(W * H);
  if (w.tel) return sgScope(w); const i2 = 2 / W, sx = plX * i2, sy = plY * i2;
  if (w.up) {   // ---- 寝転んで見上げる：本当に顔を上へ向けた向きで描く ----
    const p = Math.max(.9, Math.min(1.5, 1.18 + (horizon - H / 2) / F * .9)), c = Math.cos(p), s = Math.sin(p), C = { f: [dirX * c, dirY * c, s], r: [-dirY, dirX, 0], u: [-dirX * s, -dirY * s, c] }; dbuf.fill(0, 0, W * H);   // 0：あとから何も重ねない
    for (let y = 0; y < H; y++) { const v = (H / 2 - y - .5) / F; sgSkyRow(y * W, 0, W, C.f[0] + C.u[0] * v - plX, C.f[1] + C.u[1] * v - plY, C.f[2] + C.u[2] * v, sx, sy, 1); } sgStars(w, C, F, H / 2, 0); if (w.form < 3) sgBlades(w); return;
  }
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); foR.fill(FOG[0]); foG.fill(FOG[1]); foB.fill(FOG[2]);
  const yh = Math.max(0, Math.min(H, Math.ceil(horizon))), C = { f: [dirX, dirY, 0], r: [-dirY, dirX, 0], u: [0, 0, 1] }, env = { dirX, dirY, F, horizon, eye, VL, far: 60 };
  dbuf.fill(1e9, 0, yh * W); for (let y = 0; y < yh; y++) sgSkyRow(y * W, 0, W, dirX - plX, dirY - plY, (horizon - y) / F, sx, sy, 1);
  sgStars(w, C, F, horizon, 0); const river = w.form === 4; if (river) sgMask.fill(0);
  sgGround(w, yh, dirX, dirY, plX, plY, sx, sy, F, horizon, eye, VL); if (river) sgStars(w, C, F, horizon, 1);
  sgStrip(w, dirX, dirY, plX, plY, F, horizon, river);
  // ---- 切り抜きと部品 ----
  const cx = cam.x, cy = cam.y, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), vis = sbVis; vis.length = 0;
  const see = (x, y, r, far) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; if (z < .3 - r || z > far + r) return -1; const l = dy * dirX - dx * dirY; return Math.abs(l) > Math.max(0, z) * pl + r * half ? -1 : z; };
  const tk = [SG_L[0] * .82, SG_L[1] * .82, SG_L[2] * .82], tf = LDM ? .7 : 1; for (const t of w.trees) { const z = see(t.x, t.y, t.w * .5, t.far * tf); if (z > .3) vis.push([z, 0, t, (t.y - cy) * dirX - (t.x - cx) * dirY]); }
  if (w.fruit && w.fruit.x) { const o = w.fruit, z = see(o.x, o.y, 1, 90); if (z > .5) vis.push([z, 0, o, (o.y - cy) * dirX - (o.x - cx) * dirY]); }
  for (const m of w.meshes) { const z = see(m.x, m.y, m.r, m.far); if (z > -m.r) vis.push([z, 1, m]); }
  sgGrass(w, see, vis, dirX, dirY); vis.sort((a, b) => a[0] - b[0]);
  if (river) for (let k = vis.length - 1; k >= 0; k--) { const v = vis[k]; if (!v[1] && v[0] > 4) sgMirror(v[2], v[0], v[3], F, horizon, eye, w.t); }
  for (const v of vis) if (v[1] === 1) sbQuads(v[2].q, env); else if (v[1] === 2) foCard(v[2], v[0], v[3], 0, v[4], v[5], v[6], env, v[7]); else foCard(v[2].tex, v[0], v[3], v[2].z || 0, v[2].h, v[2].w, v[2].k || tk, env, v[2].flip);
}
// 水面に映る木：上下さかさ。ごくわずかに揺れる
function sgMirror(o, d, lat, F, horizon, eye, t) {
  const T = o.tex, px = F / d, top = horizon + px * eye, h = o.h * px, wp = o.w * px, L = W / 2 + px * lat - wp / 2, y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(top + h)), tw = T.w, f = sbExp[Math.min(1023, d * 16 | 0)], g = 1 - f, k0 = .15 * f, k1 = .19 * f, k2 = .28 * f, a0 = FOG[0] * g * .8, a1 = FOG[1] * g * .8, a2 = FOG[2] * g * .8;
  for (let y = y0; y <= y1; y++) { const l = L + Math.sin(y * 1.7 + t * 1.1) * .5 + Math.sin(y * .43 - t * .7) * .6, vy = Math.max(0, T.h - 1 - ((y - top) / h * T.h | 0)) * tw, x0 = Math.max(0, Math.ceil(l)), x1 = Math.min(W - 1, Math.floor(l + wp)); for (let x = x0, i = y * W + x0; x <= x1; x++, i++) { if (!sgMask[i]) continue; let u = Math.min(tw - 1, (x - l) / wp * tw | 0); if (o.flip) u = tw - 1 - u; const q = vy + u; if (T.a[q]) foPut(i, T.r[q] * k0 + a0, T.g[q] * k1 + a1, T.b[q] * k2 + a2); } }
}
// 地平線に並ぶ、遠い木々の影と、岩山
function sgStrip(w, dirX, dirY, plX, plY, F, horizon, river) {
  const f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], yb = Math.min(H - 1, Math.ceil(horizon)), n = 2048, P = w.peak;
  for (let x = 0; x < W; x++) {
    const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, l = Math.hypot(rx, ry) * F, az = Math.atan2(ry, rx);
    if (P) { let a = az - P.a; a -= Math.round(a / 6.2832) * 6.2832; const u = a / P.wd; if (Math.abs(u) < 1) { const j = (u + 1) * 511.5, q = j | 0, h = P.h[q] + ((P.h[q + 1] || 0) - P.h[q]) * (j - q), sl = (P.h[Math.min(1023, q + 6)] - P.h[Math.max(0, q - 6)]) * 7; for (let y = Math.max(0, Math.ceil(horizon - h * l)); y <= yb; y++) { const e = (horizon - y) / l, g = s9Noise(u * 46 + e * 60, e * 130 - u * 20, 5), k = .62 + g * .4 - sl * .8 + (h - e) * -.6, m = Math.max(0, 1 - e * 9) * .75, i = y * W + x; foPut(i, 26 * k + (44 - 26 * k) * m, 33 * k + (60 - 33 * k) * m, 56 * k + (104 - 56 * k) * m); dbuf[i] = 1e8; } } }
    const h = w.strip[(((az / 6.2832 + 1) % 1) * n) | 0] * l; if (h < .3) continue; for (let y = Math.max(0, Math.ceil(horizon - h)); y <= yb; y++) { const i = y * W + x; if (dbuf[i] < 1e7) continue; foPut(i, f0 * .55, f1 * .55, f2 * .55); }
    if (river) for (let y = Math.max(0, yb), e = Math.min(H - 1, horizon + h); y <= e; y++) { const i = y * W + x; if (sgMask[i]) foPut(i, f0 * .5, f1 * .5, f2 * .5); }
  }
}
// ================= 地面 =================
// 形態ごとの、その場所の色（昼の色）を sgR/G/B へ。返り値：0 地面 / 1 水面 / 2 崖の下
const SG_G = [
  (x, y, k) => { const N = S9T.nz, a = N[((y * 26 & 255) << 8) + (x * 26 & 255)], b = N[((y * 2.3 & 255) << 8) + (x * 2.3 & 255)], v = .62 + b * .62 + (a - .5) * k; sgR = 74 * v + b * 22; sgG = 104 * v; sgB = 52 * v; return 0; },
  (x, y, k, w) => { const N = S9T.nz, a = N[((y * 30 & 255) << 8) + (x * 30 & 255)], X = Math.abs(x - s9Road(y)); if (X < 1.05 + a * .16) { const r = Math.abs(X - .5), g = X < .16 ? .5 : 0, v = .7 + (a - .5) * k * 1.1 - Math.max(0, .16 - r) * 1.3; sgR = (126 - g * 50) * v; sgG = (110 - g * 6) * v; sgB = (88 - g * 40) * v; return 0; } const b = N[((y * 3 & 255) << 8) + (x * 3 & 255)], q = Math.sin(x * .5 + y * .22 - w.t * 1.25 + Math.sin(x * .17) * 1.6 + Math.sin(y * .13) * 2), v = .62 + b * .34 + q * .13 + (a - .5) * k * .9; sgR = 214 * v; sgG = 148 * v; sgB = 80 * v; return 0; },
  (x, y, k, w) => { const N = S9T.nz, a = N[((y * 30 & 255) << 8) + (x * 30 & 255)], b = N[((y * 3 & 255) << 8) + (x * 3 & 255)], d = Math.hypot(x - S9.O, y - S9.O); if (d < w.clr + a * .3) { const v = .68 + b * .3 + (a - .5) * k * .8 + Math.sin(x * 2.4) * .04; sgR = 88 * v; sgG = 112 * v; sgB = 56 * v; return 0; } const q = Math.sin(x * .34 + y * .3 - w.t * 1.1 + Math.sin(x * .13) * 1.7 + Math.sin(y * .19)), v = .5 + b * .4 + q * .1 + (a - .5) * k * .8; sgR = 96 * v; sgG = 118 * v; sgB = 70 * v; return 0; },
  (x, y, k, w) => { const e = y - s9Edge(x); if (e < 0) return 2; const N = S9T.nz, a = N[((y * 28 & 255) << 8) + (x * 28 & 255)], b = N[((y * 4 & 255) << 8) + (x * 4 & 255)], d = Math.hypot((x - S9.O) * .8, y - S9.O + 1), p = Math.min(Math.max(0, 1 - Math.abs(d < 5 || y < S9.O ? 0 : x - w.path(y)) * .7), d < 8 || y > S9.O ? 1 : Math.max(0, 1 - (d - 8) * .4)), s = p * (b > .4 ? 1 : .5), v = (.62 + b * .4 + (a - .5) * k) * Math.min(1, .45 + e * .9); sgR = (72 + 44 * s) * v; sgG = (86 + 14 * s) * v; sgB = (52 + 26 * s) * v; return 0; },
  (x, y, k, w) => { const n = s9Near(x), e = y - n, N = S9T.nz, a = N[((y * 9 & 255) << 8) + (x * 9 & 255)]; if (e < (a - .5) * .5) { if (y < s9Far(x) + a * .5) { sgR = 34; sgG = 44; sgB = 34; return 0; } const o = w.fruit; if (o && o.x) { const u = (x - o.x) / 3.1, v = (y - o.y) / 1.25, q = u * u + v * v; if (q < 1 + a * .3) { sgR = 118 * (.6 + a * .5); sgG = 112 * (.6 + a * .5); sgB = 96 * (.6 + a * .5); return 0; } } return 1; } const g = S9T.gravel[((y * 44 & 255) << 8) + (x * 44 & 255)], c = S9T.gravel[((y * 19 + 60 & 255) << 8) + (x * 19 + 90 & 255)], m = Math.max(0, Math.min(1, (e - 7.5 + a * 2) * .5)), v = (.72 + ((g * .5 + c * .5) - .72) * Math.min(1, k * 1.5)) * (e < .5 ? .5 + Math.max(0, e) : 1); sgR = (132 - m * 74) * v; sgG = (134 - m * 62) * v; sgB = (138 - m * 96) * v; return 0; },
];
function sgGround(w, yh, dirX, dirY, plX, plY, sx, sy, F, horizon, eye, VL) {
  const G = SG_G[w.form], f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], [l0, l1, l2] = SG_L, cr = S9T.crown, tm = w.t;
  for (let y = yh; y < H; y++) {
    const p = Math.max(.35, y - horizon), t = F * eye / p, row = y * W, f = sbExp[Math.min(1023, t * 16 | 0)], g = 1 - f, k = 1 / (1 + t * .16), lk = VL ? VL * 1.35 / (1 + t * t * .16) : 0, z = p / F; dbuf.fill(t, row, row + W);
    if (t > 240 && w.form !== 3 && w.form !== 4) { for (let x = 0, i = row; x < W; x++, i++) foPut(i, f0, f1, f2); continue; }
    const rx0 = dirX - plX, ry0 = dirY - plY, t2 = t * (eye + S9.DEP) / eye, ff = Math.exp(-t2 * .0034), gg = 1 - ff, k2 = 1 / (1 + t2 * .005), h0 = f0 * 1.35, h1 = f1 * 1.35, h2 = f2 * 1.35, fz = Math.min(1, z * 1.6);
    for (let x = 0, i = row; x < W; x++, i++) {
      const rx = rx0 + sx * x, ry = ry0 + sy * x, X = cam.x + rx * t, Y = cam.y + ry * t, m = G(X, Y, k, w);
      if (m === 1) {   // 水面：空を映す。足もとへ近づくほど、水の底の色が見える
        sgMask[i] = 1; const wv = Math.sin(X * 2.1 + tm * .7 + Math.sin(Y * 1.3)) * .006 + Math.sin(Y * 5.3 - tm * 1.1 + X * .7) * .004, zz = z + wv * Math.min(1, z * 5), xx = rx + wv * .5, q = S9_N / 2 / (Math.sqrt(xx * xx + ry * ry + zz * zz) + zz), S = S9T.sky, o = (Math.min(S9_N - 1, ry * q + S9_N / 2 | 0) * S9_N + Math.min(S9_N - 1, xx * q + S9_N / 2 | 0)) * 3, a = .84 - fz * .44, lp = lk * SPOT[i] * 26;
        foPut(i, S[o] * a + 2 + lp, S[o + 1] * a + 4 + lp, S[o + 2] * a + 8 + lp); continue;
      }
      if (m === 2) {   // 崖の下：果てしない森と、ゆるやかな川
        const u = cam.x + rx * t2, v = cam.y + ry * t2, q = s9Low(u, v); dbuf[i] = t2;
        if (q === 2) { const e = 1 - gg * .5; foPut(i, 34 * e + h0 * gg * .6, 47 * e + h1 * gg * .6, 90 * e + h2 * gg * .6); continue; }
        const h = cr[((v * 2.4 & 255) << 8) + (u * 2.4 & 255)], b = S9T.nz[((v * .5 & 255) << 8) + (u * .5 & 255)], L = (.34 + (h - .5) * k2 * .8 + (b - .5) * .5 + Math.min(.4, t2 * .0022)) * (q ? .6 : 1), wv = 1 + Math.sin(u * .12 - tm * .9 + v * .05) * .06; foPut(i, (52 * L * l0 * wv) * ff + h0 * gg, (78 * L * l1 * wv) * ff + h1 * gg, (62 * L * l2 * wv) * ff + h2 * gg); continue;
      }
      const lp = lk ? lk * SPOT[i] : 0; foPut(i, sgR * (l0 + lp) * f + f0 * g, sgG * (l1 + lp) * f + f1 * g, sgB * (l2 + lp) * f + f2 * g);
    }
  }
}
// 近くの草・麦：1 株ずつ
function sgGrass(w, see, vis, dirX, dirY) {
  const F = w.form; if (F > 2 && F !== 3) return; const cx = cam.x, cy = cam.y, G = F === 0 ? .42 : F === 3 ? .6 : .46, far = (F === 0 ? 5 : F === 3 ? 6 : F === 2 ? 12.5 : 9.5) * (LDM ? .75 : 1), R = Math.ceil(far / G), bx = Math.floor(cx / G), by = Math.floor(cy / G), tm = w.t, wd = w.wind || 1, [l0, l1, l2] = SG_L;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const X = bx + i, Y = by + j, x = (X + l9Hash(X, Y, 1)) * G, y = (Y + l9Hash(X, Y, 2)) * G, z = see(x, y, .3, far); if (z < (F === 1 ? .75 : .34)) continue; const h = l9Hash(X, Y, 3), lat = (y - cy) * dirX - (x - cx) * dirY, ed = Math.min(1, (far - z) * .8);
    if (F === 0 || F === 3) { if (F === 3 && (y < s9Edge(x) + .1 || Math.hypot((x - S9.O) * .8, y - S9.O + 1) < 4.4)) continue; const s = (.06 + h * .07) * ed; vis.push([z, 2, N36T.grass[h > .93 ? 1 : 0], lat, s, s * 2.5, [l0 * .72, l1 * .74, l2 * .6], h > .5]); continue; }
    if (F === 1 && Math.abs(x - s9Road(y)) < 1.14) continue; if (F === 2 && Math.hypot(x - S9.O, y - S9.O) < w.clr + .15) continue;
    const q = Math.sin(x * .5 + y * .22 - tm * 1.25 + Math.sin(x * .17) * 1.6 + Math.sin(y * .13) * 2), sw = Math.sin(tm * 2.1 + x * 1.3 + y * .7) * .018 + q * .03, v = (F === 1 ? 1.32 : 1.12) + q * .24 + (h - .5) * .25, s = (F === 1 ? .37 + h * .07 : .5 + h * .1) * (.4 + .6 * ed); vis.push([z, 2, F === 1 ? S9T.wheat[h * 4 | 0] : S9T.tall[h * 3 | 0], lat + sw, s, F === 1 ? s * 1.5 : s * 1.05, F === 1 ? [l0 * v * 1.12, l1 * v * .92, l2 * v * .8] : [l0 * v, l1 * v, l2 * v * .9], h > .5]);
  }
}
// 寝転んだときに、視界のふちで揺れる草の影
function sgBlades(w) {
  const F = w.form, C = [[10, 14, 16], [24, 20, 15], [11, 15, 17]][F], top = [.26, .4, .46][F], q = H / 270;
  for (let k = 0; k < 120; k++) {   // 1 本ずつ：端ほど高く、先は細く曲がる
    const a = l9Hash(k, 1, 958), b = l9Hash(k, 2, 958), c = l9Hash(k, 3, 958), d = a ** 1.35 * .42, x0 = (k & 1 ? 1 - d : d) * W, h = H * top * (1 - d * 1.9) * (.45 + b * .6), bend = (c - .5) * h * .7 + Math.sin(w.t * 1.15 + x0 * .02 + c * 2) * h * .07, sh = .7 + c * .6;
    for (let y = 0; y < h; y++) { const t = y / h, wd = (F === 1 && t > .84 ? 2.6 : 1.9 * (1 - t * .75)) * q, x = x0 + bend * t * t, Y = H - 1 - (y | 0); for (let i = Math.round(x - wd), e = Math.round(x + wd); i < e; i++) if (i >= 0 && i < W) foPut(Y * W + i, C[0] * sh, C[1] * sh, C[2] * sh); }
  }
}
// ================= 望遠鏡の視野 =================
// w.tel：{ az, alt（ラジアン）, h：視野の半径（ラジアン） }。丸い視野の中だけを描く
function sgScope(w) {
  const T = w.tel, tm = w.t, sh = T.h * .0016, az = T.az + Math.sin(tm * 1.7) * sh, al = T.alt + Math.sin(tm * 2.3 + 1) * sh, c = Math.cos(al), s = Math.sin(al), ca = Math.cos(az), sa = Math.sin(az), f = [ca * c, sa * c, s], r = [-sa, ca, 0], u = [-ca * s, -sa * s, c], R = H * .47, k = T.h / R, cx = W / 2, cy = H / 2, S = S9T.sky, N = S9_N, zm = .12 / T.h, br = .8 / (1 + zm * .07);
  dbuf.fill(0, 0, W * H);
  for (let y = 0; y < H; y++) { const v = (cy - y - .5) * k, dy = y + .5 - cy; for (let x = 0, i = y * W; x < W; x++, i++) { const dx = x + .5 - cx, d = Math.hypot(dx, dy) / R; if (d > 1.02) { buf[i] = 0xff040202; continue; } const h = dx * k, X = f[0] + r[0] * h + u[0] * v, Y = f[1] + r[1] * h + u[1] * v, Z = f[2] + u[2] * v; if (Z < .01) { buf[i] = 0xff080504; continue; }
      const q = N / 2 / (Math.sqrt(X * X + Y * Y + Z * Z) + Z), a = X * q + N / 2 - .5, b = Y * q + N / 2 - .5, A = Math.max(0, Math.min(N - 2, a | 0)), B = Math.max(0, Math.min(N - 2, b | 0)), e = a - A, g = b - B, o = (B * N + A) * 3, w0 = (1 - e) * (1 - g), w1 = e * (1 - g), w2 = (1 - e) * g, w3 = e * g, V = N * 3, m = br * Math.min(1, (1.02 - d) * 14) * (1 - d * d * .3), P = j => (S[o + j] * w0 + S[o + 3 + j] * w1 + S[o + V + j] * w2 + S[o + V + 3 + j] * w3) * m; buf[i] = 0xff000000 | (P(2) << 16) | (P(1) << 8) | P(0); } }
  // ---- 星：拡大するほど、暗い星まで見えてくる ----
  const cir = (X, Y) => (X - cx) ** 2 + (Y - cy) ** 2 < R * R * .97, lim = Math.cos(T.h * 1.05), star = (x, y, z, b, a, g, d) => { const D = x * f[0] + y * f[1] + z * f[2]; if (D < lim) return; const X = cx + (x * r[0] + y * r[1]) / D / k, Y = cy - (x * u[0] + y * u[1] + z * u[2]) / D / k; if (cir(X, Y)) sgStar(X, Y, b, a, g, d); }, gain = 1.25 + Math.min(1.6, zm * .28);
  for (const q of S9T.stars) star(q[0], q[1], q[2], Math.min(1.3, q[3] * gain + .05), q[4], q[5], q[6]);
  for (const [cell, on] of [[.0125, 1], [.005, Math.min(1, zm * .34)], [.0019, Math.max(0, Math.min(1, (zm - 3.4) * .4))]]) { if (on <= .02) continue; const q0 = 1 / (1 + f[2]), u0 = f[0] * q0, v0 = f[1] * q0, n = Math.min(46, Math.ceil(T.h * .62 * 1.2 / cell) + 1), bi = Math.floor(u0 / cell), bj = Math.floor(v0 / cell); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = bi + i, Y = bj + j, h = l9Hash(X, Y, cell * 1e5); if (h > .62) continue; const a = (X + l9Hash(X, Y, 7)) * cell, b = (Y + l9Hash(X, Y, 8)) * cell, p = a * a + b * b; if (p > .98) continue; const z = (1 - p) / (1 + p), e = l9Hash(X, Y, 9); star(a * (1 + z), b * (1 + z), z, (.09 + h ** 3 * 1.7) * on, .8 + e * .2, .9, 1.05 - e * .25); } }
  // ---- 天体 ----
  T.see = null; let bs = .42; for (const o of S9_OBJ) {
    const D = o.d[0] * f[0] + o.d[1] * f[1] + o.d[2] * f[2]; if (D < Math.cos(T.h + o.r)) continue; const X = cx + (o.d[0] * r[0] + o.d[1] * r[1]) / D / k, Y = cy - (o.d[0] * u[0] + o.d[1] * u[1] + o.d[2] * u[2]) / D / k, q = o.r / k, off = Math.hypot(X - cx, Y - cy) / R;
    if (q < 3.2) { if (cir(X, Y)) sgStar(X, Y, o.b * 1.1, o.c[0] / 255, o.c[1] / 255, o.c[2] / 255); } else { const P = s9ObjTex(o), n = 160, wob = q * .012, al2 = o.k === 'spir' || o.k === 'neb' || o.k === 'smoke' ? .8 + Math.min(.35, q / 260) : 1; for (let y = Math.max(0, Y - q | 0), y1 = Math.min(H - 1, Y + q); y <= y1; y++) for (let x = Math.max(0, X - q | 0), x1 = Math.min(W - 1, X + q); x <= x1; x++) { if (!cir(x, y)) continue; const a = ((x + .5 - X + Math.sin(y * .3 + tm * 5) * wob) / q * .5 + .5) * n - .5, b = ((y + .5 - Y) / q * .5 + .5) * n - .5; if (a < 0 || b < 0 || a >= n - 1 || b >= n - 1) continue; const A = a | 0, B = b | 0, e = a - A, g = b - B, j = (B * n + A) * 4, V = n * 4, L = c2 => ((P[j + c2] * (1 - e) + P[j + 4 + c2] * e) * (1 - g) + (P[j + V + c2] * (1 - e) + P[j + V + 4 + c2] * e) * g), al3 = L(3), i = y * W + x; if (al3 > .02) { const p = buf[i], m = 1 - al3; buf[i] = 0xff000000 | ((p >> 16 & 255) * m << 16) | ((p >> 8 & 255) * m << 8) | (p & 255) * m; } sgAdd(i, L(0) * al2, L(1) * al2, L(2) * al2); } }
    if (off < bs) { bs = off; T.see = { o, q }; }
  }
}
