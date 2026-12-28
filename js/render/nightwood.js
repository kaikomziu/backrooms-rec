// ---------- Level 17η（静寂、あるいは喧騒の森）の描画 ----------
// 順番：夜空と月 → 起伏のある地面（列ごとに手前から奥へ） → 建物の面・木・下草 → 雨・雪・花びら。箱は、このあと drawBoxes が描く
// ・明るさは、月明かり w.ml（満ち欠けと雲で変わる）× 木もれの月明かり w.dap ＋ 建物の灯り ＋ カメラのライト
// ・月は、空の 1 点（w.moon）に貼り付いていて、動かない。欠け方だけが変わる
const NW_FAR = 40, nwTop = new Int32Array(PW), NW = {};
function nwInit() {
  if (NW.d) return; const d = []; for (let z = .22; z < NW_FAR; z *= LDM ? 1.036 : 1.024) d.push(z); NW.d = Float32Array.from(d);
  NW.top = Float32Array.from({ length: 1024 }, (_, i) => { const a = i / 1024 * 6.283185; return .3 + .07 * Math.sin(a * 5 + 1) + .06 * Math.sin(a * 13) + .05 * Math.abs(Math.sin(a * 41)) + l9Hash(i, 3, 1) * .035; });
  const R = mulberry32(17); NW.star = Array.from({ length: 700 }, () => [R() * 6.283, Math.asin(R()), .15 + R() ** 4 * .85]);
}
function renderNightwood(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  nwInit(); const ml = w.ml + w.flash * .9, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], P = N14.P, N = N14.N, S = P * N, hm = w.hm, rgb = w.rgb, kd = w.kind, dap = w.dap, tm = w.t, cx = cam.x, cy = cam.y, MO = w.moon;
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); dbuf.fill(1e9); foR.fill(f0); foG.fill(f1); foB.fill(f2);
  // ---- 空と雲 ----
  const top = NW.top, CL = N36T.cloud, fl = w.flash, cv = w.cloud, br = .35 + w.ml * 2.2, maz = Math.cos(MO.az), msz = Math.sin(MO.az), mt = Math.tan(MO.el);
  for (let x = 0; x < W; x++) {
    const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, hl = 1 / Math.hypot(rx, ry); let U = Math.atan2(ry, rx) / 6.283185; U = (U - Math.floor(U)) * 1024; const e0 = top[U & 1023], yh = Math.min(H, Math.ceil(horizon) + 1), ca = (rx * maz + ry * msz) * hl;
    for (let y = 0, i = x; y < yh; y++, i += W) {
      const e = (horizon - y) / F * hl; if (e < e0) { foPut(i, f0 * .55, f1 * .6, f2 * .62); continue; }
      const q = 1 / (e + .25), u = rx * hl * q * 20 + tm * .35, v = ry * hl * q * 20, k = Math.max(0, Math.min(1, (CL[((v & 127) << 7) + (u & 127)] * .6 + CL[(((v * 2.3) & 127) << 7) + ((u * 2.3) & 127)] * .4 - .62 + cv * .75) * 3)), g = Math.max(0, (ca + e * mt) / Math.sqrt((1 + e * e) * (1 + mt * mt))) ** 40 * w.ml * 95 * (1 - cv * .5), b = br + fl * 9;
      foPut(i, (13 + k * 15) * b + g, (17 + k * 15) * b + g, (31 + k * 13) * b + g * 1.08);
    }
  }
  const sky = (x, y) => { const i = y * W + x; return x >= 0 && x < W && y >= 0 && y < H && y < horizon ? i : -1; }, open = x => { const c = 2 * (x + .5) / W - 1; let U = Math.atan2(dirY + plY * c, dirX + plX * c) / 6.283185; U = (U - Math.floor(U)) * 1024; return top[U & 1023]; };
  if (cv < .75) for (const [a, el, b] of NW.star) { const z = Math.cos(a) * dirX + Math.sin(a) * dirY; if (z < .1) continue; const X = Math.round(W / 2 + F * (Math.sin(a) * dirX - Math.cos(a) * dirY) / z), Y = Math.round(horizon - F * Math.tan(el) / z), i = sky(X, Y); if (i < 0 || Math.tan(el) < open(X) + .02) continue; const k = 210 * b * (1 - cv * 1.2) * (.8 + .2 * Math.sin(tm * 4 + a * 90)) * (1 - w.ml * 1.4), o = buf[i]; if (k > 0) buf[i] = 0xff000000 | Math.min(255, (o >> 16 & 255) + k) << 16 | Math.min(255, (o >> 8 & 255) + k) << 8 | Math.min(255, (o & 255) + k); }
  { const z = maz * dirX + msz * dirY; if (z > .1) {   // 月。暗い側も、うっすら見える
    const X = W / 2 + F * (msz * dirX - maz * dirY) / z, Y = horizon - F * mt / z, r = F * .062, ph = Math.cos(MO.ph * 6.283185), wax = MO.ph < .5; if (X > -r && X < W + r && Y > -r) for (let y = Math.max(0, Math.ceil(Y - r)); y <= Math.min(H - 1, Y + r); y++) for (let x = Math.max(0, Math.ceil(X - r)); x <= Math.min(W - 1, X + r); x++) {
      const u = (x - X) / r, v = (y - Y) / r, d = u * u + v * v; if (d > 1 || sky(x, y) < 0) continue; const lim = ph * Math.sqrt(1 - v * v), s = wax ? u - lim : -u - lim, lit = Math.max(0, Math.min(1, s * 9 + .5)), m = N36T.moon[((v * .5 + .5) * 63 | 0) * 64 + ((u * .5 + .5) * 63 | 0)], a = Math.min(1, (1 - Math.sqrt(d)) * 8) * (1 - cv * .75), o = buf[y * W + x], t = 26 + lit * 234 * m; const M = (q, c) => q + (Math.min(255, t * c) - q) * a; buf[y * W + x] = 0xff000000 | M(o >> 16 & 255, .96) << 16 | M(o >> 8 & 255, 1) << 8 | M(o & 255, 1.02);
    } } }
  // ---- 地面 ----
  nwTop.fill(H); const D = NW.d, i2 = 2 / W, det = N14T.det;
  for (let k = 0; k < D.length; k++) {
    const d = D[k], px = F / d, near = d < 9, f = sbExp[d * 16 | 0], q = 1 - f, g0 = f0 * q, g1 = f1 * q, g2 = f2 * q, sx = plX * d * i2, sy = plY * d * i2, lk = VL ? VL * 1.35 / (1 + d * d * .13) : 0; let any = false, X = (cx - N14.M + dirX * d - plX * d) * N, Y = (cy - N14.M + dirY * d - plY * d) * N; const dX = sx * N, dY = sy * N;
    for (let x = 0; x < W; x++, X += dX, Y += dY) {
      const yt = nwTop[x]; if (yt <= 0) continue; any = true; const fX = Math.floor(X), fY = Math.floor(Y); let u = fX % S; if (u < 0) u += S; let v = fY % S; if (v < 0) v += S; const m = v * S + u, K = kd[m]; let h = hm[m], da = dap[m];
      if (near) { const u1 = u + 1 === S ? 0 : u + 1, v1 = v + 1 === S ? 0 : v + 1, tx = X - fX, ty = Y - fY, a = v * S + u1, b = v1 * S + u, c = v1 * S + u1; h += (hm[a] - h) * tx + (hm[b] + (hm[c] - hm[b]) * tx - h - (hm[a] - h) * tx) * ty; da += (dap[a] - da) * tx + (dap[b] + (dap[c] - dap[b]) * tx - da - (dap[a] - da) * tx) * ty; }
      const y = horizon + px * (eye - h); if (y >= yt) continue; const y0 = y <= 0 ? 0 : y | 0, o = m * 3; let r = rgb[o], g = rgb[o + 1], b = rgb[o + 2], l = ml * da; const la = jgLamp(w, m);
      if (K === 5) { const wv = Math.sin(X * .9 - tm * 3 + Math.sin(Y * .8)) * Math.sin(Y * 1.3 + X * .4); r = 34 + wv * 12; g = 44 + wv * 14; b = 54 + wv * 16; l = ml * (1 + Math.max(0, wv - .4) * 5); } else { const t = det[((v * 5 + (Y - fY) * 5) & 63) * 64 + ((u * 5 + (X - fX) * 5) & 63)]; l *= near ? t * (K === 6 ? .8 + t * .3 : 1) : 1 + (t - 1) * .45; }
      for (let yy = Math.min(yt, H) - 1, i = yy * W + x; yy >= y0; yy--, i -= W) { const a = lk ? lk * SPOT[i] : 0; foPut(i, r * (l * .86 + a + la * 1.25) * f + g0, g * (l * .97 + a + la * .95) * f + g1, b * (l * 1.3 + a + la * .6) * f + g2); dbuf[i] = d; } nwTop[x] = y0;
    }
    if (!any) break;
  }
  // ---- 面・木・下草 ----
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, far: 60 }, vis = sbVis, fk = LDM ? .62 : 1; vis.length = 0;
  for (const m of w.meshes) { if (m.off) continue; const dx = m.x - cx, dy = m.y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > m.far || z < -m.r - 1 || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + (m.r + 1) * half) continue; const la = w.lampAt(n14B(m.x - N14.M), n14B(m.y - N14.M)) * (d < m.r ? .9 : .3), l = ml * 1.25; vis.push([d - m.r * .6, () => { for (const q of m.q) { const c = q.c0 || (q.c0 = [q.cr, q.cg, q.cb]); q.cr = c[0] * (l * .88 + la * 1.2); q.cg = c[1] * (l + la * .95); q.cb = c[2] * (l * 1.28 + la * .6); sbQuad(q, env); } }]); }
  const put = (c, far) => { const dx = n14W(c.x - cx + N14.M), dy = n14W(c.y - cy + N14.M), z = dx * dirX + dy * dirY; if (z < .34 || z > far) return; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + c.w * .5) return; const la = w.lampAt(n14B(c.x), n14B(c.y)), k = c.raw ? 0 : c.k * ml * (c.tree ? 1 : .55 + .55 * dap[n14I(c.x, c.y)]) + (c.glow || 0), sw = c.h > 1 && c.h < 3 ? Math.sin(tm * 1.1 + c.x) * (.012 + w.rain * .02) * c.h : 0; vis.push([z, () => foCard(c.t, z, l + sw, c.z, c.h, c.w, c.raw || [k * .86 + la, k * .98 + la * .8, k * 1.22 + la * .5], c.raw ? { ...env, VL: 0 } : env, c.f)]); };
  for (const c of w.near) put(c, c.far * fk); for (const c of w.ghosts || []) if (!c.q) put(c, 40); else {      // テントの幕の斜面に映る影
    const h = c.tent, X = cx + n14W(h.x - cx + N14.M), Y = cy + n14W(c.y - cy + N14.M), Y0 = cy + n14W(h.y - cy + N14.M), a = Math.max(Y0 - 1.13, Y - .2), b = Math.min(Y0 + 1.13, Y + .2), p = c.q.P, at = (k, y, t) => { p[k] = X + c.e * ((1 - t) - .035); p[k + 1] = y; p[k + 2] = h.z + 1.2 * t; }; if (b > a) { at(0, a, .74); at(3, b, .74); at(6, b, .03); at(9, a, .03); c.q.U[0] = c.q.U[6] = .02 + (a - Y + .2) / .4 * .96; c.q.U[2] = c.q.U[4] = .02 + (b - Y + .2) / .4 * .96; vis.push([.3, () => sbQuad(c.q, env)]); }
  }
  const G = LDM ? .62 : .42, R = LDM ? 4.5 : 7, m = Math.ceil(R / G), ax = Math.floor(cx / G), ay = Math.floor(cy / G);
  for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const X = ax + i, Y = ay + j, A = l9Hash(X, Y, 1), B = l9Hash(X, Y, 2), x = (X + A) * G, y = (Y + B) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; if (z < .4 || z > R) continue; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + .3) continue; const q = n14I(x - N14.M, y - N14.M), K = kd[q]; if (K !== 2 && !((K === 0 || K === 6) && B < .4) || w.homes.some(h => Math.abs(n14W(x - N14.M - h.x)) < 1.4 && Math.abs(n14W(y - N14.M - h.y)) < 1.25) || n17Step(x - N14.M, y - N14.M)) continue; const h = (.07 + A * .09) * Math.min(1, (R - z) * .7) * Math.min(1, z), k = ml * dap[q] * (.8 + B * .5); vis.push([z, () => foCard(N14T.grass[X & 1 ? 0 : B > .82 ? 2 : 1], z, l, hm[q] - .01, h, h * 2.3, [k * .86, k * .98, k * 1.2], env, A > .5)]); }
  vis.sort((a, b) => a[0] - b[0]); for (const v of vis) v[1]();
}
// 雨・雪・花びら。箱のあとに描く。o：{ n 数, v 落ちる速さ, c 色, len 長さ, s 横への揺れ, k 濃さ }
function nwFall(w, dirX, dirY, plX, plY, F, horizon, eye, o) {
  const B = 7, t = w.t, pl = Math.hypot(plX, plY), n = o.n * (LDM ? .5 : 1);
  for (let i = 0; i < n; i++) {
    const a = l9Hash(i, 1, 5), b = l9Hash(i, 2, 5), c = l9Hash(i, 3, 5), wr = v => ((v % B) + B) % B - B / 2, dx = wr(a * B - cam.x + Math.sin(t * .9 + i) * o.s), dy = wr(b * B - cam.y + Math.cos(t * .7 + i * 2) * o.s), z = dx * dirX + dy * dirY; if (z < .3) continue; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl) continue;
    const h = eye + 1.6 - ((c * 3 + t * o.v * (.8 + a * .4)) % 3), px = F / z, X = W / 2 + px * l | 0, y0 = horizon + px * (eye - h - o.len), y1 = Math.max(y0 + 1, horizon + px * (eye - h)), wd = Math.max(1, Math.min(4, px * o.w | 0)), q = o.k * Math.min(1, 3 / z);
    for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) for (let x = X; x < Math.min(W, X + wd); x++) { if (x < 0) continue; const j = y * W + x; if (dbuf[j] < z) continue; const p = buf[j], M = (v, c) => v + (c - v) * q; buf[j] = 0xff000000 | M(p >> 16 & 255, o.c[2]) << 16 | M(p >> 8 & 255, o.c[1]) << 8 | M(p & 255, o.c[0]); }
  }
}
function w17Fall(w, ...v) {
  if (l17n && l17n.home) return; const d = z => Math.hypot(n14W(cam.x - N14.M - z.x), n14W(cam.y - N14.M - z.y)), Z = w.zone, b = Math.min(1, .3 + w.ml * 2.4);
  if (w.rain > .08) nwFall(w, ...v, { n: 260 * Math.min(1.8, w.rain), v: w.rain > .7 ? 4.6 : 2.2, c: [150 * b, 162 * b, 186 * b], len: w.rain > .7 ? .16 : .06, w: .004, s: .02, k: .42 });
  if (d(Z.snow) < Z.snow.r + 3) nwFall(w, ...v, { n: 150, v: .28, c: [220 * b, 226 * b, 240 * b], len: .016, w: .014, s: .3, k: .8 });
  if (d(Z.sakura) < 8) nwFall(w, ...v, { n: 80, v: .3, c: [236 * b, 176 * b, 200 * b], len: .02, w: .024, s: .5, k: .85 });
}
