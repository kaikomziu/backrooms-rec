// ---------- Level 28（嵐が石砦）の描画 ----------
// 地形は高さの地図を、画面の縦 1 列ごとに手前から奥へたどって描く。砦と騎士は面（sbQuads）、木と草は立て看板（foCard）
// ・空：深い藍色。太陽も月も無く、真上がぼんやり明るい。雲はゆっくり流れ、w.storm（騎士の心の乱れ 0〜1）で厚く、黒くなる
// ・遠い山は、頂が雲と青い霧に隠れている。嵐のときは、霧が山肌を転がり落ちてくる
const kpD = new Float32Array(1200), kpK = new Float32Array(1200), KP_FAR = 138;
function renderKeep(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const st = w.storm, fl = w.flash, fk = LL / 1.25, m = 1 - st * .45, warm = w.warm || 0;
  FOG[0] = (w.fog[0] * m + fl * 90 + warm * 170) * fk; FOG[1] = (w.fog[1] * m + fl * 105 + warm * 24) * fk; FOG[2] = (w.fog[2] * m + fl * 150 - warm * 90) * fk;
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK);
  zbuf.fill(1e9); dbuf.fill(1e9);
  const cx = cam.x, cy = cam.y, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, a: Math.atan2(dirY, dirX), far: 90 };
  // 行ごとの空の色（foCard の霧の色も兼ねる）
  for (let y = 0; y < H; y++) {
    const s = Math.max(0, (horizon - y) / F), t = Math.min(1, s / 1.1), g = Math.exp(-s * 5), k = m * fk;
    foR[y] = Math.min(1023, (54 + 56 * g + 54 * t * t) * k + fl * 90 + warm * (190 + 420 * g)); foG[y] = Math.min(1023, (64 + 84 * g + 62 * t * t) * k + fl * 110 + warm * (24 + 150 * g)); foB[y] = Math.min(1023, (196 + 70 * g + 110 * t * t) * k + fl * 160 - warm * 110);
    if (s > .012) { kpD[y] = 5.2 / s; kpK[y] = Math.min(1, s * 7); } else kpK[y] = 0;
  }
  kpLand(w, env, plX, plY);
  const see = (x, y, r, lim) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; return dx * dx + dy * dy < (lim + r) ** 2 && z > -r && Math.abs(dy * dirX - dx * dirY) < Math.max(0, z) * pl + r * half ? z : -99; };
  foVis.length = 0;
  // ---- 砦・騎士 ----
  const at = z => ({ ...env, eye: eye - z }), top = at(K28.TOP);
  for (const t of w.items) if (see(t.x, t.y, t.r, 88) > -90) foVis.push([Math.hypot(t.x - cx, t.y - cy) - t.r * .7, () => sbQuads(t.q, top)]);
  for (const t of w.dress) if (see(t.x, t.y, t.r, 40) > -90) foVis.push([Math.hypot(t.x - cx, t.y - cy) - 1, () => sbQuads(t.q, top)]);
  const k = w.knight; if (k && !k.hidden && see(k.x, k.y, .6, 70) > -90) { const z = k28Ground(w, k.x, k.y), d = Math.hypot(k.x - cx, k.y - cy); foVis.push([d - .3, () => sbQuads(k28KnightQ(k, w.t), at(z))]); if (k28Plat(k.x, k.y) < .01) kpShadow(k.x, k.y, z + (k28In(k.x - 128, k.y - 128) ? .012 : 0), .17, .42, env); }
  // ---- 木・花・草 ----
  const far = LDM ? 60 : 84, tm = m * 1.4 + fl * .8;
  for (const t of w.trees) { const z = see(t.x, t.y, 2.2, far); if (z < .35) continue; const lat = (t.y - cy) * dirX - (t.x - cx) * dirY, c = t.k * tm; if (z < 15) kpShadow(t.x, t.y, t.z + .06, t.wd * .34, .3, env); const sway = Math.sin(w.t * (.7 + st) + t.x) * (.01 + st * .035) * t.h; foVis.push([z, () => foCard(K28B.tree[t.j], z, lat + sway, t.z, t.h, t.wd, [c * (.95 + warm * 1.1), c * (1 + warm * .1), c * (1.08 - warm * .3)], env, t.f)]); }
  for (const t of w.cards) { const z = see(t.x, t.y, .4, 34); if (z > .3) foVis.push([z, () => foCard(t.tex, z, (t.y - cy) * dirX - (t.x - cx) * dirY + Math.sin(w.t * 1.3 + t.x * 9) * .008, t.z, t.h, t.wd, [tm * .95, tm * .95, tm * .95], env, 0)]); }
  const G = LDM ? 1 : .72, FR = 9, R = Math.ceil(FR / G), bx = Math.floor(cx / G), by = Math.floor(cy / G);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const X = bx + i, Y = by + j, x = (X + l9Hash(X, Y, 41)) * G, y = (Y + l9Hash(X, Y, 42)) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, lat = dy * dirX - dx * dirY; if (z < .5 || z > FR || Math.abs(lat) > z * pl + .4 || w.kd[(y * 2 | 0) * K28.N + (x * 2 | 0)] || l9Hash(X, Y, 45) < .34) continue;
    const s = (.12 + l9Hash(X, Y, 43) * .22) * Math.min(1, (FR - z) * .6), c = (.6 + l9Hash(X, Y, 46) * .4) * tm * 1.3; foVis.push([z, () => foCard(K28B.grass[(l9Hash(X, Y, 44) * 4) | 0], z, lat + Math.sin(w.t * 1.7 + X) * s * .06, k28H(w, x, y) - .02, s, s * 1.6, [c, c, c], env, X & 1)]);
  }
  foVis.sort((a, b) => a[0] - b[0]); for (const v of foVis) v[1]();
  for (const b of w.bolts) kpBolt(w, b, env);
}

// ---------- 地面と山と空 ----------
function kpLand(w, env, plX, plY) {
  const { dirX, dirY, F, horizon, eye, VL } = env, N = K28.N, { hm, kd, cr, cg, cb } = w, cx = cam.x, cy = cam.y, T = [K28T.grass, K28T.path, K28T.flag, K28T.storm], cl = K28B.cloud, st = w.storm, fl = w.flash, warm = w.warm || 0, br = (1 - st * .26) * LL28(w) * 2, t = w.t, lk = 1 + warm * .9;
  const mr = 150 - st * 72 + fl * 200 + warm * 330, mg = 186 - st * 84 + fl * 220 + warm * 40, mb = 290 - st * 90 + fl * 280 - warm * 130, h00 = k28H(w, cx, cy), g = LDM ? 1.5 : 1;
  for (let x = 0; x < W; x++) {
    const c = 2 * x / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, ang = Math.atan2(ry, rx) * 40.74 * 4; let yb = H, d0 = .05, h0 = h00, r0 = 0, g0 = 0, b0 = 0, d = .3, first = true;
    while (d < KP_FAR && yb > 0) {
      let u = (cx + rx * d) * 2, v = (cy + ry * d) * 2; if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) break; const i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * N + i, a = (1 - p) * (1 - q), b = p * (1 - q), e = (1 - p) * q, f = p * q, h1 = hm[k] * a + hm[k + 1] * b + hm[k + N] * e + hm[k + N + 1] * f, r1 = cr[k] * a + cr[k + 1] * b + cr[k + N] * e + cr[k + N + 1] * f, g1 = cg[k] * a + cg[k + 1] * b + cg[k + N] * e + cg[k + N + 1] * f, b1 = cb[k] * a + cb[k + 1] * b + cb[k + N] * e + cb[k + N + 1] * f;
      if (first) { r0 = r1; g0 = g1; b0 = b1; first = false; }
      const y1 = horizon + F * (eye - h1) / d;
      if (y1 < yb) {
        const ys = Math.max(0, Math.ceil(y1)), sl = (h1 - h0) / (d - d0), A = eye - h0 + sl * d0, id = 1 / (d - d0), near = d < 7, tx = T[kd[k]], lod = near ? 'near' : 'far', far = d > 46;
        for (let y = yb - 1; y >= ys; y--) {
          const s = (y - horizon) / F; let z = A / (s + sl); if (!(z > d0)) z = d0; else if (z > d) z = d; const n = (z - d0) * id, wx = cx + rx * z, wy = cy + ry * z, o = y * W + x;
          let X = tx; if (z < 26) { const hx = (Math.sin(wx * 9.1 + wy * 3) + Math.sin(wy * 13.7)) * .22; X = T[kd[((wy * 2 + hx) | 0) * N + ((wx * 2 - hx) | 0)]]; }
          const M = X[lod], sc = far ? .22 : X === T[2] ? 1.35 : z > 9 && X === T[0] ? .29 : .75, ti = z > 13 && z < 47 && X !== T[2] ? (Math.imul(Math.floor(wx * 5), 7919) ^ Math.imul(Math.floor(wy * 5), 104729)) & 16383 : ((Math.floor(wy * sc * TS) & TM) * TS) + (Math.floor(wx * sc * TS) & TM), lamp = VL ? VL * 1.35 / (1 + z * z * .16) * SPOT[o] : 0, f1 = sbExp[z < 63 ? z * 16 | 0 : 1023], ff = z < 63 ? f1 : Math.exp(-z * w.fogK), kk = 1 - ff;
          let r = M.r[ti] * ((r0 + (r1 - r0) * n) * br * lk + lamp) * ff + FOG[0] * kk, gg = M.g[ti] * ((g0 + (g1 - g0) * n) * br + lamp) * ff + FOG[1] * kk, bb = M.b[ti] * ((b0 + (b1 - b0) * n) * br + lamp) * ff + FOG[2] * kk;
          if (far) {                                                     // 頂を隠す雲と、山肌を転がり落ちる霧
            const hz = eye - s * z; let q2 = cl[((hz * 3.1 + t * (3 + st * 9)) & 255) * 256 + ((ang + hz * .7) & 255)], q3 = cl[((hz * 7 + t * 5) & 255) * 256 + ((ang * 2.3 + 90) & 255)]; q2 = q2 * .65 + q3 * .35; let mm = (hz - 30) / 34 + (q2 - .5) * .7; mm = mm < 0 ? 0 : mm > 1 ? 1 : mm; mm = Math.max(mm * .92, st * Math.max(0, q2 - .3) * 1.5 * Math.min(1, (z - 46) / 26)); if (mm > .96) mm = .96; r += (mr - r) * mm; gg += (mg - gg) * mm; bb += (mb - bb) * mm;
          }
          if (r > 1023) r = 1023; if (gg > 1023) gg = 1023; if (bb > 1023) bb = 1023; buf[o] = 0xff000000 | (TONE[bb | 0] << 16) | (TONE[gg | 0] << 8) | TONE[r | 0]; dbuf[o] = z;
        }
        yb = Math.min(yb, ys);
      }
      d0 = d; h0 = h1; r0 = r1; g0 = g1; b0 = b1; d += (.24 + d * .034) * g;
    }
    // 空と雲
    const ox = cx * .9 + t * (1.4 + st * 5), oy = cy * .9 + t * .6, cv = .5 - st * .26, cs = 1.7 + st * .6;
    for (let y = yb - 1; y >= 0; y--) {
      let r = foR[y], gg = foG[y], bb = foB[y]; const k = kpK[y];
      if (k) { const D = kpD[y], u = ox + rx * D * 3.4, v = oy + ry * D * 3.4; let q = cl[((v | 0) & 255) * 256 + ((u | 0) & 255)] * .62 + cl[(((v * 3.1) | 0) & 255) * 256 + (((u * 3.1) | 0) & 255)] * .38; q = (q - cv) * cs * k; if (q > 0) { if (q > .85) q = .85; const c1 = 1 - q * (.2 + st * .5); r += (mr * 1.08 * c1 - r) * q; gg += (mg * 1.08 * c1 - gg) * q; bb += (mb * 1.1 * c1 - bb) * q; } }
      if (r > 1023) r = 1023; if (gg > 1023) gg = 1023; if (bb > 1023) bb = 1023; buf[y * W + x] = 0xff000000 | (TONE[bb | 0] << 16) | (TONE[gg | 0] << 8) | TONE[r | 0];
    }
  }
}
const LL28 = w => (cheat.bright ? 1.7 : 1) * lightLevel + w.flash * .9;
// 足もとの影
function kpShadow(x, y, z, r, k, env) {
  const { dirX, dirY, F, horizon, eye } = env, rx = x - cam.x, ry = y - cam.y, d = rx * dirX + ry * dirY, lat = ry * dirX - rx * dirY, e = eye - z; if (d < r * .4 || e < .05) return; const y0 = Math.max(0, Math.ceil(horizon + F * e / (d + r))), y1 = Math.min(H - 1, Math.floor(horizon + F * e / Math.max(.12, d - r)));
  for (let Y = y0; Y <= y1; Y++) { const D = F * e / (Y - horizon), q = 1 - ((D - d) / r) ** 2; if (q <= 0) continue; const hw = Math.sqrt(q) * r * F / D, m = W / 2 + lat * F / D; for (let X = Math.max(0, Math.ceil(m - hw)); X <= Math.min(W - 1, m + hw); X++) { const i = Y * W + X; if (Math.abs(dbuf[i] - D) > .3) continue; const c = buf[i], f = 1 - k * Math.min(1, (q - ((X - m) / (r * F / D)) ** 2) * 2.2); buf[i] = 0xff000000 | (((c >> 16 & 255) * f) << 16) | (((c >> 8 & 255) * f) << 8) | ((c & 255) * f); } }
}
// 稲妻：山のどこかへ落ちる。b：{ x, y, seed, t（残り） }
function kpBolt(w, b, env) {
  const { dirX, dirY, F, horizon, eye } = env, g = k28H(w, b.x, b.y), R = mulberry32(b.seed), rx = b.x - cam.x, ry = b.y - cam.y, d = rx * dirX + ry * dirY; if (d < 8) return; const lat = ry * dirX - rx * dirY, px = F / d, k = Math.min(1, b.t * 6) * (R() < .5 && b.t > .12 && b.t < .18 ? .3 : 1);
  const line = (x0, y0, x1, y1, wd, v) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) { const X = x0 + (x1 - x0) * i / n, Y = y0 + (y1 - y0) * i / n; for (let o = -wd; o <= wd; o++) { const xx = X + o | 0, yy = Y | 0; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (dbuf[j] < d - 3) continue; const c = buf[j], e = v * k * (o ? .45 : 1); foPut(j, (c & 255) + 330 * e, (c >> 8 & 255) + 380 * e, (c >> 16 & 255) + 520 * e); } } };
  let X = W / 2 + px * lat, Y = horizon + px * (eye - 92), z = 92; const n = 13; for (let i = 0; i < n; i++) { const z1 = 92 + (g - 92) * (i + 1) / n, X1 = X + (R() - .5) * px * 9, Y1 = horizon + px * (eye - z1); line(X, Y, X1, Y1, 1, 1); if (R() < .4) { let bx = X1, by = Y1; for (let q = 0; q < 3; q++) { const nx = bx + (R() - .5) * px * 10, ny = by + px * 4 * R(); line(bx, by, nx, ny, 0, .55); bx = nx; by = ny; } } X = X1; Y = Y1; z = z1; }
}
