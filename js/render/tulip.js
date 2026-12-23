// ---------- 赤いチューリップ畑の描画（Level 394η 専用） ----------
// 順番：空 → 地面と、遠くの花の面 → 風車・小屋（suburb.js の sbQuads）→ 花の株（近い順）→ 池に浮く花
// 花は 3 段：目の前は 1 本ずつ形のわかる株、その先は花の帯、いちばん遠くは花の高さに張った赤い面
const TU_A = 6.2831853 / L394.P;                               // 模様はどれも、畑の一周（L394.P）でちょうどくり返す細かさにする（端のつなぎ目でずれない）
const TU_NEAR = 8, TU_FAR = 25, tuZ = new Float32Array(9000), tuI = new Uint16Array(9000), tuC = [], tuCol = new Int32Array(PW), tuLen = new Float32Array(PW), tuRow = new Uint16Array(4096);
for (let i = 0; i < 4096; i++) { const s = i / 1024; tuRow[i] = Math.min(L394_SH - 1, s / (1 + s) * L394_SH | 0); }   // 傾き → 空の絵の行
const tuPut = (i, r, g, b) => { buf[i] = 0xff000000 | (TONE[b > 1023 ? 1023 : b | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0]; };
// 雲の影：ゆっくり流れて、花の色が沈む所ができる
const tuShade = (x, y, t) => { const a = 6.2832 / L394.P, u = x * a, v = y * a, q = Math.sin(u * 2 + t * .05 + 1.3 * Math.sin(v * 2)) + Math.sin(v * 3 - t * .04 + 1.1 * Math.sin(u * 3 + 2)) * .8; return 1 - .3 * Math.max(0, Math.min(1, (q - .35) * 1.6)); };

function renderTulip(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  horizon += (w.lookUp || 0) * RK;                               // 真上に近い空まで見上げているぶん（level394.js の l394Up）
  const T = L394T, { P, M } = L394, cx = cam.x, cy = cam.y, tt = w.windT || 0, lk = Math.min(1.1, lightLevel), hT = L394.H * .8, inn = w.inHut, wh = w.wheat, pl = Math.hypot(plX, plY);
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9);
  // ---- 空 ----
  const yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5))), S = T.sky; dbuf.fill(1e9);
  for (let x = 0; x < W; x++) { const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s; tuCol[x] = ((Math.atan2(ry, rx) / 6.2831853 + 1) * L394_SW + tt * .12 | 0) % L394_SW; tuLen[x] = 1024 / (F * Math.hypot(rx, ry)); }
  for (let y = 0; y < yh; y++) { const up = Math.max(0, horizon - y); for (let x = 0, i = y * W; x < W; x++, i++) buf[i] = S[tuRow[Math.min(4095, up * tuLen[x] | 0)] * L394_SW + tuCol[x]]; }
  tuSun(w, dirX, dirY, F, horizon);
  // ---- 地面 ----
  const C = T.canopy, U = T.under, D = T.dirt, B = T.bed, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], STEP = 6;
  for (let y = yh; y < H; y++) {
    const p = y - horizon, row = y * W, dg = F * eye / p, dc = F * (eye - hT) / p, far = dc > TU_NEAR * .7, dist = far ? dc : dg;                     // 遠くは、花の高さの面
    if (dist > 400) { const c = 0xff000000 | (96 << 16) | (74 << 8) | 150; buf.fill(c, row, row + W); dbuf.fill(dist, row, row + W); continue; }
    const f = sbExp[Math.min(1023, dist * 16 | 0)], q = 1 - f, sx = dist * 2 * plX / W, sy = dist * 2 * plY / W, gx = dg * 2 * plX / W, gy = dg * 2 * plY / W, lv = dist > 3 ? 'far' : 'near', c = C.far, u = U[lv], e = D[lv], b = B[lv], flat = Math.min(.9, dist / 34), lamp0 = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0;
    let fx = cx + dist * (dirX - plX), fy = cy + dist * (dirY - plY), hx = cx + dg * (dirX - plX), hy = cy + dg * (dirY - plY), br = 0, db = 0, sh = 1, ds = 0, pd = 9, dp = 0;
    dbuf.fill(dist, row, row + W);
    for (let x = 0; x < W; x++) {
      if (x % STEP === 0) { if (!x) { br = l394Bare(w, hx, hy); sh = tuShade(fx, fy, tt); pd = l394At(w, w.pond, hx, hy); } const X = fx + sx * STEP, Y = fy + sy * STEP, HX = hx + gx * STEP, HY = hy + gy * STEP; db = (l394Bare(w, HX, HY) - br) / STEP; ds = (tuShade(X, Y, tt) - sh) / STEP; dp = (l394At(w, w.pond, HX, HY) - pd) / STEP; }
      const lp = lamp0 ? lamp0 * SPOT[row + x] : 0; let r, g, bb;
      if (far && br < .5) {
        const ti = ((fy * 96 & TM) * TS) + (fx * 96 & TM), k = (sh * 1.04 + lp) * lk; let r0 = c.r[ti] + (172 - c.r[ti]) * flat, g0 = c.g[ti] + (34 - c.g[ti]) * flat, b0 = c.b[ti] + (32 - c.b[ti]) * flat;
        if (wh) { const ex = fx - wh.x, ey = fy - wh.y, o = Math.min(1, Math.max(0, (wh.r - Math.hypot(ex, ey)) / 2)); if (o) { r0 += (214 - r0) * o; g0 += (178 - g0) * o; b0 += (92 - b0) * o; } }
        r = r0 * k; g = g0 * k; bb = b0 * k;
      } else {
        const ti = ((hy * TS & TM) * TS) + (hx * TS & TM), k = (sh * (.5 + .52 * Math.min(1, br * 1.4)) + lp) * lk; if (far) dbuf[row + x] = dg;
        r = u.r[ti] * k; g = u.g[ti] * k; bb = u.b[ti] * k;
        if (br > .02) { const m = Math.min(1, br * 1.6), z = sh * lk * .98 + lp; r += (e.r[ti] * z - r) * m; g += (e.g[ti] * z - g) * m; bb += (e.b[ti] * z - bb) * m; }
        // 池：わずかに赤くとろみのある、透き通った水。底には葉と茎。遠いほど空が映る
        if (pd < .02) {
          const m = Math.min(1, (.02 - pd) * 14), rf = .2 + .62 * Math.pow(1 - eye / Math.hypot(dg, eye), 2.2), wv = Math.sin(hx * TU_A * 160 + tt * 1.1) * Math.sin(hy * TU_A * 143 - tt * .9), my = Math.max(0, Math.min(yh - 1, 2 * horizon - y + wv * 2.5 | 0)), sk = yh > 0 && 2 * horizon - y >= 0 ? buf[my * W + x] : S[tuRow[Math.min(4095, p * tuLen[x] | 0)] * L394_SW + tuCol[x]], tb = ((hy * 104 + wv * 2 & TM) * TS) + (hx * 104 & TM), z = sh * lk;
          const wr = b.r[tb] * z * 1.06 * (1 - rf) + (sk & 255) * rf + 8, wg = b.g[tb] * z * .84 * (1 - rf) + (sk >> 8 & 255) * rf * .95, wb = b.b[tb] * z * .84 * (1 - rf) + (sk >> 16 & 255) * rf * .95; r += (wr - r) * m; g += (wg - g) * m; bb += (wb - bb) * m;
        }
      }
      tuPut(row + x, r * f + f0 * q * .8, g * f + f1 * q * .55, bb * f + f2 * q * .5);
      fx += sx; fy += sy; hx += gx; hy += gy; br += db; sh += ds; pd += dp;
    }
  }
  // ---- 風車と小屋（端の向こうの写しも描く） ----
  const env = { dirX, dirY, F, horizon, eye, VL, far: 150 }, vis = [], now = Date.now();
  for (const s of w.sites) {
    l394Turn(s, now); for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) { const dx = s.x + M + ox - cx, dy = s.y + M + oy - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > 105 || z < -7 || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + 9) continue; vis.push([d, s, ox + M, oy + M]); }
  }
  vis.sort((a, b) => a[0] - b[0]);
  for (const [d, s, ox, oy] of vis) {
    cam.x = cx - ox; cam.y = cy - oy; const h = s.hut, here = inn === h, hd = Math.hypot(h.x - cam.x, h.y - cam.y);
    if (here || hd < 9) sbQuads(h.inq, env); if (here || hd < 9) for (const b of h.bq || []) sbQuads(b, env); if (hd < 60) sbQuads(h.dq, env); sbQuads(h.q, env); sbQuads(s.q, env); sbQuads(s.blade, env); if (d < 30) sbQuads(s.gq, env);
    if (hd < 7) for (const [x, y, z, k] of h.crates) { const q = [h.x + x * h.c - y * h.s, h.y + x * h.s + y * h.c]; const rx = q[0] - cam.x, ry = q[1] - cam.y, dz = rx * dirX + ry * dirY; if (dz > .2) tuCard(T.float[k], dz, ry * dirX - rx * dirY, z, .06, .11, 0, .86 * lk, env, 1); }
  }
  cam.x = cx; cam.y = cy;
  tuFlowers(w, dirX, dirY, F, horizon, eye, VL, pl, tt, lk, env);
}
// 天頂近くの、太陽のようなもの（見上げたときだけ画面に入る）
function tuSun(w, dirX, dirY, F, horizon) {
  const s = l394Sun, d = s[0] * dirX + s[1] * dirY; if (d <= .02) return; const X = W / 2 + F * (s[1] * dirX - s[0] * dirY) / d, Y = horizon - F * s[2] / d, R = 150 * RK; if (X < -R || X > W + R || Y < -R || Y > H + R) return;
  for (let y = Math.max(0, Y - R | 0); y < Math.min(H, Y + R, horizon); y++) for (let x = Math.max(0, X - R | 0); x < Math.min(W, X + R); x++) { const q = Math.hypot(x - X, y - Y) / R; if (q >= 1) continue; const a = q < .1 ? 1 : Math.pow(1 - q, 3) * .8, i = y * W + x, c = buf[i], m = (v, t) => v + (t - v) * a; buf[i] = 0xff000000 | (m(c >> 16 & 255, 236) << 16) | (m(c >> 8 & 255, 250) << 8) | m(c & 255, 255); }
}
// こちらを向く 1 枚の絵。cut：下の何割を省くか（見えない所を塗らない）
function tuCard(T, d, lat, z0, h, wd, sway, k, env, cut) {
  const { F, horizon, eye, VL } = env, px = F / d, hp = h * px, wp = wd * px, bot = horizon + px * (eye - z0), top = bot - hp, L0 = W / 2 + px * lat - wp / 2; if (L0 > W + sway * px || L0 + wp < -sway * px) return;
  const y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(top + hp * cut)), tw = T.w, th = T.h, A = T.a, tr = T.r, tg = T.g, tb = T.b, du = tw / wp, dv = th / hp, f = sbExp[Math.min(1023, d * 16 | 0)] * k, q = 1 - f / k, f0 = FOG[0] * q * .8, f1 = FOG[1] * q * .55, f2 = FOG[2] * q * .5, lamp = VL ? VL * 1.35 / (1 + d * d * .16) : 0;
  for (let y = y0; y <= y1; y++) {
    const v = y - top, vy = Math.min(th - 1, v * dv | 0) * tw, e = 1 - v / hp, L = L0 + sway * e * px, x0 = Math.max(0, Math.ceil(L)), x1 = Math.min(W - 1, L + wp - .001 | 0);
    for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
      if (d >= dbuf[i]) continue; const t = vy + ((x - L) * du | 0); if (!A[t]) continue;
      const m = lamp ? f + lamp * SPOT[i] : f; tuPut(i, tr[t] * m + f0, tg[t] * m + f1, tb[t] * m + f2); dbuf[i] = d;
    }
  }
}
function tuFlowers(w, dirX, dirY, F, horizon, eye, VL, pl, tt, lk, env) {
  const T = L394T, cx = cam.x, cy = cam.y, { M, H: FH } = L394, wh = w.wheat; let n = 0;
  const add = (z, a, b, c, d, e, f, g, h, i) => { if (n >= 9000) return; const o = tuC[n] || (tuC[n] = { t: null }); o.t = a; o.lat = b; o.z0 = c; o.h = d; o.w = e; o.sw = f; o.k = g; o.cut = h; tuZ[n] = z; tuI[n] = n; n++; };
  // 風の波が、畑の上を渡っていく
  const wave = (x, y) => Math.sin(TU_A * (x * 13 + y * 8) - tt * 1.5 + Math.sin(TU_A * y * 5)) * .6 + Math.sin(TU_A * (x * 34 - y * 23) - tt * 2.6) * .4;
  const field = (G, zn, zf, salt, near) => {
    const R = zf * Math.hypot(1, pl), K = Math.round(L394.P / G), g = L394.P / K, x0 = Math.floor((cx - M - R) / g), x1 = Math.ceil((cx - M + R) / g), y0 = Math.floor((cy - M - R) / g), y1 = Math.ceil((cy - M + R) / g);
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      let dx = (i + .5) * g + M - cx, dy = (j + .5) * g + M - cy, z = dx * dirX + dy * dirY; if (z < zn - g || z > zf || Math.abs(dy * dirX - dx * dirY) > z * pl + .8) continue;                                            // 見えないマスは、乱数の前に省く
      const I = ((i % K) + K) % K, J = ((j % K) + K) % K, h1 = Math.imul(I * 374761 + J * 668265 + salt, 1274126177) >>> 0, h2 = Math.imul(h1 ^ h1 >>> 13, 1540483477) >>> 0, a = (h1 >>> 8 & 255) / 255, b = (h1 >>> 16 & 255) / 255, c = (h2 >>> 8 & 255) / 255, e = (h2 >>> 16 & 255) / 255;
      dx += (a - .5) * g; dy += (b - .5) * g; z = dx * dirX + dy * dirY; if (z < zn || z > zf) continue; const x = cx + dx, y = cy + dy, lat = dy * dirX - dx * dirY, br = l394Bare(w, x, y); if (br > .3) continue;
      const s = tuShade(x, y, tt) * (.92 + c * .16) * lk;
      if (near) { const fl = w.flat.size && w.flat.has(J * K + I), hh = FH * (.94 + e * .3) * (1 - br); if (fl) add(z, T.lying[h2 % 3], lat, 0, .1, .4, 0, s * .92, 1); else add(z, T.near[h2 % 6], lat, 0, hh, hh * 1.04, wave(x, y) * .02 + .008, s, z > 3 ? .72 : 1); }
      else { const o = wh && Math.hypot(x - wh.x, y - wh.y) < wh.r - 1; add(z, o ? T.wheat[h2 & 1] : T.far[h2 & 3], lat, FH * .5, FH * (o ? .85 : .6) * (1 + e * .2), FH * 4.2, wave(x, y) * .02, s, 1); }
    }
  };
  if (!(w.inHut && LDM)) { field(L394_G, .22, LDM ? 6 : TU_NEAR, 11, true); field(.62, (LDM ? 6 : TU_NEAR) - .8, LDM ? 18 : TU_FAR, 77, false); }
  const id = tuI.subarray(0, n); id.sort((a, b) => tuZ[a] - tuZ[b]); for (let k = 0; k < n; k++) { const o = tuC[id[k]]; tuCard(o.t, tuZ[id[k]], o.lat, o.z0, o.h, o.w, o.sw, o.k, env, o.cut); }
  // ---- 池に浮く花：そよ風で、ゆっくり行ったり来たりする ----
  for (const p of w.ponds) { const px = l394D(p.x + M - cx), py = l394D(p.y + M - cy), z0 = px * dirX + py * dirY; if (z0 < -p.r || z0 > 24 || Math.abs(py * dirX - px * dirY) > Math.max(0, z0) * pl + p.r * 1.5) continue; for (const [x, y, k, ph, c] of p.fl) { const dx = px + x * .94 + Math.sin(tt * .32 + ph) * .07 + Math.sin(tt * .13) * .05, dy = py + y * .94 + Math.cos(tt * .27 + ph) * .06, z = dx * dirX + dy * dirY; if (z > .25) tuCard(T.float[k], z, dy * dirX - dx * dirY, .002 + Math.sin(tt * 1.2 + ph) * .002, .066, .13, 0, (.88 + c * .2) * lk, env, 1); } }
}
