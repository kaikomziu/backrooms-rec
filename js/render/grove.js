// ---------- Level 3645η（安らぎの森）の描画 ----------
// 完全に平らな森なので、1 行ごとに同じ傾きの視線で、地面・頭上の木の葉（高さの違う 3 枚の層）・空をまとめて描ける
// w.up：0 ふつう 〜 1 真上を見上げる（顔が本当に上を向く向きの計算へ、なめらかに移る）
// 月は、いつも真上（視線の横の傾きが 0 の所）にある。昼の月も同じ。星は N36_STARS（時刻で回る）
const GV_LAY = [4.1, 5.7, 7.3], GV_MR = .083;
let gvTmp = null, gvStars = null;
function gvRay(e, s, tilt) {   // 視線：正面 (h, z) と、画面の上向き 1 あたりの変化 (uh, uz)
  const th = 1.4 + tilt, c = Math.cos(th), n = Math.sin(th); return { h: 1 - e + e * c, z: (1 - e) * s + e * n, uh: -e * n, uz: 1 - e + e * c };
}
function renderGrove(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); foR.fill(FOG[0]); foG.fill(FOG[1]); foB.fill(FOG[2]);
  const up = w.up || 0, e = up * up * (3 - 2 * up), s = (horizon - H / 2) / F, tilt = (s - (w.lying ? .06 : PH * .45 / 252.6)) * .8, env = { dirX, dirY, F, horizon, eye, VL, far: 60 };
  if (up < .4) { gvBase(w, gvRay(0, s, 0), dirX, dirY, plX, plY, F, eye, VL, 0); gvCards(w, env, plX, plY); }
  if (up > 0) {
    let mix = Math.min(1, up / .4), n = W * H; if (mix < 1) { if (!gvTmp || gvTmp.length !== n) gvTmp = new Uint32Array(n); gvTmp.set(buf.length === n ? buf : buf.subarray(0, n)); }
    const r = gvRay(e, s, tilt); gvBase(w, r, dirX, dirY, plX, plY, F, eye, VL, 1); gvTrunks(w, r, dirX, dirY, F, eye, VL);
    if (mix < 1) for (let i = 0; i < n; i++) if ((Math.imul(i ^ (i >> 7), 2654435761) >>> 24) / 256 > mix) buf[i] = gvTmp[i];
  }
}
function gvBase(w, ray, dirX, dirY, plX, plY, F, eye, VL, upv) {
  const S = w.sky, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], M = N36.M, P = N36.P, N = N36.N, SZ = P * N, LF = N36T.leaf, pr = LF.pr, sh = LF.sh, hu = LF.hu, CL = N36T.cloud, MO = N36T.moon, dens = w.dens, tm = w.t, day = S.day, n = S.n, i2 = 2 / W, cx = cam.x - M, cy = cam.y - M, LK = 256 / 3;
  const far0 = f0 * .5, far1 = f1 * .58, far2 = f2 * .46, cd = S.cloud, cx0 = tm * .0032, W1 = W;
  for (let y = 0; y < H; y++) {
    const v = (H / 2 - y - .5) / F, dh = ray.h + ray.uh * v, dz = ray.z + ray.uz * v, row = y * W; let rx = dirX * dh - plX, ry = dirY * dh - plY; const sx = plX * i2, sy = plY * i2;
    if (dz < 0) { gvGround(w, y, eye / -dz, rx, ry, sx, sy, VL); continue; }
    if (dz < .012) { for (let x = 0, i = row; x < W; x++, i++) { foPut(i, f0 * .86, f1 * .9, f2 * .84); dbuf[i] = 1e9; } continue; }
    // ---- 空と月（1 行ぶん） ----
    const iz = 1 / dz, hz = Math.max(0, 1 - dz * 3.4), low = hz * hz;
    let hx = rx * iz, hy = ry * iz; const hsx = sx * iz, hsy = sy * iz;
    const t0 = (GV_LAY[0] - eye) * iz, t1 = (GV_LAY[1] - eye) * iz, t2 = (GV_LAY[2] - eye) * iz, T = [t0, t1, t2];
    for (let x = 0, i = row; x < W1; x++, i++, hx += hsx, hy += hsy) {
      const q = hx * hx + hy * hy; let hit = false;
      for (let k = 0; k < 3; k++) {   // 手前の層から。葉に当たったら終わり
        const t = T[k]; if (t > 17) break; let u = (cx + hx * (GV_LAY[k] - eye)) % P, vv = (cy + hy * (GV_LAY[k] - eye)) % P; if (u < 0) u += P; if (vv < 0) vv += P; let D = dens[k][(vv * N | 0) * SZ + (u * N | 0)]; if (t > 9) D *= 1 - (t - 9) / 8; if (D < 4) continue;   // 遠くの茂りは、立っている木の絵にまかせる
       
        const sw = Math.sin(tm * .8 + k * 2 + u * .7) * 1.3, li = ((vv * LK + k * 91 + sw & 255) << 8) + (u * LK + k * 47 + sw * .6 & 255); let a;
        if (pr[li] >= D) continue; a = sh[li];
        const h = hu[li] - 128, fk = sbExp[Math.min(1023, t * 16 | 0)], g = 1 - fk, ed = 1 - D * .0021, L = a * .0078 * (S.leaf * ed * (1 - k * -.12)), gl = S.moonL * .85 / (1 + q * 7) * (a * .0078) * ed, vl = VL ? VL * .9 * SPOT[i] / (1 + t * t * .1) : 0;
        foPut(i, (92 + h * .2) * (L * S.lr + gl + vl) * fk + f0 * .72 * g, (136 + h * .06) * (L * S.lg + gl + vl) * fk + f1 * .78 * g, 50 * (L * S.lb + gl * 1.25 + vl) * fk + f2 * .7 * g); dbuf[i] = t; hit = true; break;
      }
      if (hit) continue; dbuf[i] = 1e9;
      const il = 1 / Math.sqrt(1 + q), al = il; let c = CL[((hy * 9 + cx0 * 90 & 127) << 7) + (hx * 9 + cx0 * 140 & 127)] * .62 + CL[((hy * 23 + cx0 * 150 & 127) << 7) + (hx * 23 & 127)] * .38; c = (c - .5 + cd * .34) * 4.2; c = c < 0 ? 0 : c > 1 ? 1 : c; c *= .92;
      const up2 = 1 - al, zr = S.top[0] + (S.hor[0] - S.top[0]) * up2, zg = S.top[1] + (S.hor[1] - S.top[1]) * up2, zb = S.top[2] + (S.hor[2] - S.top[2]) * up2, sd = (hx * S.sx + hy * S.sy + S.sz) * il, sg = sd > 0 ? sd ** 24 * S.sunG : 0, wm = S.warm * Math.max(0, sd * .6 + .4) * up2;
      const mg = S.moonL * (.9 / (1 + q * 46) + .34 / (1 + q * 5)), hal = S.moonL * .1 * Math.max(0, 1 - Math.abs(Math.sqrt(q) - .23) * 16);
      let r = zr + (S.cl[0] - zr) * c + sg * 260 + wm * 250 + mg * (92 + c * 76) + hal * 120, g = zg + (S.cl[1] - zg) * c + sg * 236 + wm * 120 + mg * (88 + c * 72) + hal * 116, b = zb + (S.cl[2] - zb) * c + sg * 190 + wm * 46 + mg * (90 + c * 74) + hal * 118;
      if (sd > .99955 && day > .05 && c < .8) { r = g = 1000; b = 900; }
      if (q < GV_MR * GV_MR) { const j = MO[((hy / GV_MR * .5 + .5) * 64 | 0) * 64 + ((hx / GV_MR * .5 + .5) * 64 | 0)], ed = Math.min(1, (1 - Math.sqrt(q) / GV_MR) * 9), a = ed * (1 - c * .34) * (n > .5 ? 1 : .34 + n * 1.3), m = 210 + 62 * n; r += (m * j * 1.02 - r) * a; g += (m * j - g) * a; b += (m * j * .93 - b) * a; }
      if (low > 0) { r += (f0 * .92 - r) * low; g += (f1 * .94 - g) * low; b += (f2 * .9 - b) * low; }
      foPut(i, r, g, b);
    }
  }
  if (n > .15) gvStarDraw(w, ray, dirX, dirY, F, S);
}
function gvGround(w, y, t, rx, ry, sx, sy, VL) {
  const S = w.sky, M = N36.M, P = N36.P, N = N36.N, SZ = P * N, K = w.kind, C = w.rgb, det = N36T.det, D1 = w.dens[1], D0 = w.dens[0], pr = N36T.leaf.pr, row = y * W, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], tm = w.t;
  dbuf.fill(t, row, row + W); if (t > 70) { for (let x = 0, i = row; x < W; x++, i++) foPut(i, f0 * .86, f1 * .9, f2 * .84); return; }
  const f = sbExp[Math.min(1023, t * 16 | 0)], g = 1 - f, g0 = f0 * g * .9, g1 = f1 * g * .94, g2 = f2 * g * .9, near = t < 9, lk = VL ? VL * 1.35 / (1 + t * t * .16) : 0, ox = S.shx, oy = S.shy, LA = w.lampAt, lit = S.n > .03, sk = Math.min(1, t * .1);
  let X = cam.x - M + rx * t, Y = cam.y - M + ry * t; const dX = sx * t, dY = sy * t; let lamp = 0;
  for (let x = 0, i = row; x < W; x++, i++, X += dX, Y += dY) {
    let u = X % P, v = Y % P; if (u < 0) u += P; if (v < 0) v += P; const m = (v * N | 0) * SZ + (u * N | 0), k = K[m], o = m * 3; let r = C[o], a = C[o + 1], b = C[o + 2];
    // 頭上の葉のすき間から落ちる光。夜は月が真上なので、すき間の真下だけが明るい
    let u1 = (u + ox) % P, v1 = (v + oy) % P; if (u1 < 0) u1 += P; if (v1 < 0) v1 += P; const mi = (v1 * N | 0) * SZ + (u1 * N | 0), Dn = Math.max(D1[mi], D0[mi]); let l;
    if (near) { const j = ((v1 * 52 + Math.sin(tm * .7 + u) * 2 & 255) << 8) + (u1 * 52 + Math.sin(tm * .6 + v) * 2 & 255); l = pr[j] >= Dn ? S.sun : S.shade; } else l = S.shade + (S.sun - S.shade) * (1 - Dn / 255) * .8;
    if (!(x & 7) && lit) lamp = LA(u, v) * S.n; const w1 = lamp * .62;
    if (k === 4) {   // 小川：空と木を映して、音もなく流れつづける
      const fl = w.flow[m] / 40.7, p = u * Math.cos(fl) + v * Math.sin(fl), c = v * Math.cos(fl) - u * Math.sin(fl), wv = Math.sin(c * 31 + Math.sin(p * 3.1 - tm * 2.2) * 1.9 + Math.sin(p * 7.3 - tm * 3.7) * .8) * (.55 + .45 * Math.sin(p * 4.7 - tm * 2.9 + c * 6)), e = Math.min(.86, .3 + sk * .5 + wv * .14), op = 1 - Dn / 255, B = S.top; r = 44 + (B[0] * op + 34 * S.leaf * 2 * (1 - op) - 44) * e; a = 60 + (B[1] * op + 56 * S.leaf * 2 * (1 - op) - 60) * e; b = 52 + (B[2] * op + 34 * S.leaf * 2 * (1 - op) - 52) * e; l = S.day * .82 + S.warm * .12 + .5 * S.n + Math.max(0, wv - .55) * l * 1.3; if (S.n > .3) { const mo = op * S.n * (26 + Math.max(0, wv) * 46); r += mo; a += mo * 1.02; b += mo * 1.12; }
    } else if (near) { const z = det[((Y * 42 & 127) << 7) + (X * 42 & 127)]; r *= z; a *= z; b *= z; }
    const h = lk ? lk * SPOT[i] : 0; foPut(i, r * (l * S.gr + w1 * 1.3 + h) * f + g0, a * (l * S.gg + w1 + h) * f + g1, b * (l * S.gb + w1 * .6 + h) * f + g2);
  }
}
// 星：地球の空と同じ並びを、時刻に合わせて回す。葉と雲の向こうは見えない
function gvStarDraw(w, ray, dirX, dirY, F, S) {
  if (!gvStars) { const R = mulberry32(88); gvStars = N36_STARS.map(([a, d, m]) => [a * .2618, d * .01745, Math.min(1, 1.05 * 10 ** (-.23 * m))]); for (let k = 0; k < 1500; k++) gvStars.push([R() * 6.283, Math.asin(R() * 2 - 1), .05 + R() ** 3 * .2]); }
  const sl = Math.sin(.611), cl = Math.cos(.611), T = S.lst * .2618, det = ray.h * ray.uz - ray.uh * ray.z, CL = N36T.cloud, cx0 = w.t * .0032;
  for (const [ra, dc, b] of gvStars) {
    const h = T - ra, cd = Math.cos(dc), sd = Math.sin(dc), z = sd * sl + cd * Math.cos(h) * cl; if (z < .16) continue; const X = -cd * Math.sin(h), Y = -(sd * cl - cd * Math.cos(h) * sl), p = X * dirX + Y * dirY, a = (p * ray.uz - ray.uh * z) / det; if (a < .05) continue; const v = (ray.h * z - ray.z * p) / det / a, y = H / 2 - F * v, x = W / 2 + F * (Y * dirX - X * dirY) / a; if (x < 1 || x >= W - 1 || y < 1 || y >= H - 1) continue;
    const i = (y | 0) * W + (x | 0); if (dbuf[i] < 1e8) continue; const hx = X / z, hy = Y / z, q = hx * hx + hy * hy; if (q < .012) continue; let c = CL[((hy * 9 + cx0 * 90 & 127) << 7) + (hx * 9 + cx0 * 140 & 127)] * .62 + CL[((hy * 23 + cx0 * 150 & 127) << 7) + (hx * 23 & 127)] * .38; c = (c - .5 + S.cloud * .34) * 4.2; if (c > .85) continue;
    const k = b * S.n * (1 - Math.max(0, c)) * (q < .3 ? .5 + q * 1.6 : 1) * (.86 + .14 * Math.sin(w.t * 5 + ra * 90)) * 230, put = (j, m) => { if (dbuf[j] < 1e8) return; const o = buf[j]; buf[j] = 0xff000000 | (Math.min(255, (o >> 16 & 255) + k * m) << 16) | (Math.min(255, (o >> 8 & 255) + k * m) << 8) | Math.min(255, (o & 255) + k * m); }; put(i, 1); if (b > .3) { put(i + 1, b * .7); put(i + W, b * .7); if (b > .6) { put(i - 1, .4); put(i - W, .4); } }
  }
}
// 見上げたときの幹と枝：天頂へ向かってすぼまる
function gvTrunks(w, ray, dirX, dirY, F, eye, VL) {
  const det = ray.h * ray.uz - ray.uh * ray.z, cx = cam.x - N36.M, cy = cam.y - N36.M, S = w.sky, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2];
  const tube = (x0, y0, z0, x1, y1, z1, r0, r1, C) => {
    let px = 0, py = 0, on = false; const st = 26; for (let k = 0; k <= st; k++) {
      const t = k / st, X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t, Z = z0 + (z1 - z0) * t - eye, p = X * dirX + Y * dirY, a = (p * ray.uz - ray.uh * Z) / det; if (a < .12) { on = false; continue; } const v = (ray.h * Z - ray.z * p) / det / a, sy = H / 2 - F * v, sx = W / 2 + F * (Y * dirX - X * dirY) / a, R = Math.max(.6, (r0 + (r1 - r0) * t) * F / Math.hypot(X, Y, Z)), fk = sbExp[Math.min(1023, a * 16 | 0)];
      if (on) { const L = Math.hypot(sx - px, sy - py), m = Math.min(400, Math.ceil(L / Math.max(1, R * .5))), nx = -(sy - py) / (L || 1), ny = (sx - px) / (L || 1); for (let i = 0; i < m; i++) { const u = i / m, qx = px + (sx - px) * u, qy = py + (sy - py) * u; if (qx < -R || qx > W + R || qy < -R || qy > H + R) continue; for (let yy = Math.max(0, Math.ceil(qy - R)); yy <= Math.min(H - 1, qy + R); yy++) for (let xx = Math.max(0, Math.ceil(qx - R)); xx <= Math.min(W - 1, qx + R); xx++) { const e = (xx - qx) ** 2 + (yy - qy) ** 2; if (e > R * R) continue; const j = yy * W + xx; if (dbuf[j] < a - .02) continue; const s = ((xx - qx) * nx + (yy - qy) * ny) / R, h = (.72 + .3 * s) * (.86 + .28 * l9Hash((s * 7 | 0) + 9, (k * 9 + u * 9) | 0, x0 * 99)), l = S.bark * h + (VL ? VL * .8 * SPOT[j] / (1 + a * a * .12) : 0); foPut(j, C[0] * l * fk + f0 * .7 * (1 - fk), C[1] * l * fk + f1 * .7 * (1 - fk), C[2] * l * fk + f2 * .7 * (1 - fk)); dbuf[j] = a; } } }
      px = sx; py = sy; on = true;
    }
  };
  for (const c of w.near) { if (!c.tree) continue; const dx = n14W(c.x - cx), dy = n14W(c.y - cy), d = Math.hypot(dx, dy); if (d > (LDM ? 7 : 10) || d < .1) continue; const C = [[92, 78, 60], [112, 102, 86], [76, 66, 54], [126, 118, 104]][c.k0], h = c.h; tube(dx, dy, .5, dx + c.lx, dy + c.ly, h * .86, c.r, c.r * .3, C); for (let k = 0; k < 6; k++) { const a = c.a0 + k * 2.4, z = h * (.42 + k * .07), L = c.cr * (.8 - k * .06), q = z / h / .86; tube(dx + c.lx * q, dy + c.ly * q, z, dx + c.lx * q + Math.cos(a) * L, dy + c.ly * q + Math.sin(a) * L, z + L * .55, c.r * .36, c.r * .1, C); } }
}
// 木・下草・動物・建物の面を、奥から手前ではなく手前から（奥行きの記録で隠す）
function gvCards(w, env, plX, plY) {
  const { dirX, dirY } = env, cx = cam.x - N36.M, cy = cam.y - N36.M, S = w.sky, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), vis = sbVis, fk = LDM ? .62 : 1, tm = w.t; vis.length = 0;
  for (const m of w.meshes) { const dx = m.x - cam.x, dy = m.y - cam.y, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > m.far || z < -m.r - 1 || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + (m.r + 1) * half) continue; const la = S.n * .55 * w.lampAt(n14B(m.x - N36.M), n14B(m.y - N36.M)); vis.push([d - m.r * .6, () => { for (const q of m.q) { q.cr = S.card * S.gr + la * 1.2; q.cg = S.card * S.gg + la; q.cb = S.card * S.gb + la * .75; sbQuad(q, env); } }]); }
  const put = (c, far, sq = 1) => { const dx = n14W(c.x - cx), dy = n14W(c.y - cy), z = dx * dirX + dy * dirY; if (z < .3 || z > far) return; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + c.w * .5) return; const la = S.n > .05 ? S.n * Math.min(.7, .6 * w.lampAt(n14B(c.x), n14B(c.y))) : 0, D = c.tree ? 210 : Math.max(w.dens[1][n36I(c.x, c.y)], w.dens[0][n36I(c.x, c.y)]), k = c.k * (S.card + (S.sun * .8 - S.card) * (1 - D / 255) * .8), sw = c.h > 1 && c.h < 3 ? Math.sin(tm * 1.1 + c.x) * .01 * c.h : 0; vis.push([z, () => foCard(c.t, z, l + sw, c.z, c.h, c.w * sq, [k * S.gr + la * 1.15, k * S.gg + la, k * S.gb + la * .7], env, c.f)]); };
  for (const c of w.near) put(c, c.far * fk);
  for (const b of w.beasts) { if (b.off) continue; const B = N36T.beast[b.k], q = b.a - Math.atan2(n14W(b.y - cy), n14W(b.x - cx)), s = Math.sin(q); put({ x: b.x, y: b.y, z: b.z || 0, h: B.h * b.s, w: B.w * b.s, t: b.mode === 'run' ? B.run[(b.ph | 0) & 1] : B[b.mode], k: 1.15, f: s < 0 }, 34, Math.max(.4, Math.abs(s))); }
  // 草の株
  const G = LDM ? .62 : .42, R = LDM ? 5 : 8, m = Math.ceil(R / G), ax = Math.floor(cx / G), ay = Math.floor(cy / G), N = N36.N, SZ = N36.P * N;
  for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const X = ax + i, Y = ay + j, A = l9Hash(X, Y, 1), B = l9Hash(X, Y, 2), x = (X + A) * G, y = (Y + B) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; if (z < .35 || z > R) continue; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + .3) continue; const q = n36I(x, y), K = w.kind[q]; if (K !== 2 && !(K === 0 && B < .34)) continue; const h = (.06 + A * .09) * Math.min(1, (R - z) * .7) * Math.min(1, z * 1.2), D = w.dens[1][q], k = (S.card + (S.sun * .92 - S.card) * (1 - D / 255)) * (.8 + B * .3), la = S.n * Math.min(.6, .55 * w.lampAt(n14B(x), n14B(y))); vis.push([z, () => foCard(N36T.grass[B > .9 ? 1 : B > .86 ? 2 : 0], z, l, -.01, h, h * 2.3, [k * S.gr + la, k * S.gg + la, k * S.gb + la * .7], env, A > .5)]); }
  vis.sort((a, b) => a[0] - b[0]); for (const v of vis) v[1]();
  for (const o of w.fires) { const dx = n14W(o.x - cx), dy = n14W(o.y - cy); if (dx * dx + dy * dy < 500) foFire({ t: tm }, { x: cam.x + dx, y: cam.y + dy }, env); }
}
