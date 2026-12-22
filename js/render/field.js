// ---------- 霧の麦畑の描画（Level 10 専用） ----------
// 順番：白い空 → 地面 → 小屋・柵・車（suburb.js の sbQuads）と麦（sbCard）を近い順に → 天使の影・竜巻・風に飛ぶ屑
const FD_WHEAT = 9;                                        // 麦を 1 株ずつ描く距離。その先は地面の絵でつなぐ
function renderField(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK);
  zbuf.fill(1e9);
  const cx = cam.x, cy = cam.y, wx = w.weather, dim = w.dim || 1;
  fdGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL);
  sbVis.length = 0;
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL };
  const put = (x, y, r, far, f) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > far + r || z < -r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + r * half) return; sbVis.push([d - r * .5, f]); };
  for (const c of w.chunks.values()) for (const t of c.items) put(t.x, t.y, t.r, SB_FAR, () => {
    if (t.hut) { sbQuads(t.hut.q, env); if ((t.x - cx) ** 2 + (t.y - cy) ** 2 < 150) { sbQuads(t.hut.inq, env); if (!w.hoeTaken) sbQuads(t.hut.hoe, env); } return; }
    if (t.st) for (const s of t.st) for (let k = 1; k < 8; k += 2) s.q.U[k] = s.U[k] - w.windC * .9;   // 水が流れ落ちる
    sbQuads(t.q, env);
  });
  if (w.city) put(w.city.x, w.city.y, 14, 60, () => sbQuads(w.city.q, env));
  // ---- 麦 ----
  const G = .5, R = Math.ceil(FD_WHEAT / G), bx = Math.floor(cx / G), by = Math.floor(cy / G), tt = w.windT;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const X = bx + i, Y = by + j, x = (X + l9Hash(X, Y, 1)) * G, y = (Y + l9Hash(X, Y, 2)) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY;
    if (z < .42 || z > FD_WHEAT || Math.abs(dy * dirX - dx * dirY) > z * pl + .6) continue;
    const bare = l10Bare(w, x, y); if (bare > .3) continue;
    // 風の波が、畑の上を渡っていく
    const wave = Math.sin((x * wx.dx + y * wx.dy) * .55 - tt * 2.2 + Math.sin(x * .2) + Math.sin(y * .23)), k = (.86 + .13 * wave * Math.min(1, wx.wind) + .12 * Math.sin(x * .31) * Math.sin(y * .27)) * dim;
    const s = (.32 + l9Hash(X, Y, 3) * .12 - bare * .4) * Math.min(1, (FD_WHEAT - z) * .5);
    const t = { x, y, h: s, w: s * 2.5, sw: .16, tex: L10B.wheat[(l9Hash(X, Y, 4) * 4) | 0], lo: [k * .42, k * .45, k * .45], hi: [k * 1.08, k * 1.08, k * 1.02] };
    sbVis.push([z, () => sbCard(t, env, plX, plY, w)]);
  }
  sbVis.sort((a, b) => a[0] - b[0]);
  for (const v of sbVis) v[1]();
  if (w.angel) fdAngel(w.angel, dirX, dirY, F, horizon, eye);
  if (w.tor) fdTornado(w.tor, dirX, dirY, F, horizon, eye, w.windC);
  if (wx.wind > .8 && !w.inHut) fdChaff(wx, F);
}

function fdGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL) {
  const f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], C = L10T.crop, D = L10T.dirt, dim = w.dim || 1, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5)));
  // 空：地平線は霧で白く、上へ行くほど青みのある灰色
  for (let y = 0; y < yh; y++) { const q = Math.min(1, (horizon - y) / (H * .9)), c = (a, b) => TONE[Math.max(0, a + (b - a) * q) | 0]; buf.fill(0xff000000 | (c(f2, f2 * 1.05) << 16) | (c(f1, f1 * .96) << 8) | c(f0, f0 * .9), y * W, y * W + W); }
  dbuf.fill(1e9, 0, yh * W);
  const STEP = 8;
  for (let y = yh; y < H; y++) {
    const dist = F * eye / (y - horizon), row = y * W;
    dbuf.fill(dist, row, row + W);
    if (dist > 90) { buf.fill(0xff000000 | (TONE[f2 | 0] << 16) | (TONE[f1 | 0] << 8) | TONE[f0 | 0], row, row + W); continue; }
    const f = sbExp[Math.min(1023, dist * 16 | 0)], q = 1 - f, lv = dist > 3 ? 'far' : 'near', c = C[lv], e = D[lv], sx = dist * 2 * plX / W, sy = dist * 2 * plY / W, flat = Math.min(.8, dist / 30), lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0;
    // 麦の根もとは暗い。遠くは穂の先だけが見えるので明るい
    const under = (.5 + .45 * Math.min(1, dist / FD_WHEAT)) * dim;
    let fx = cam.x + dist * (dirX - plX), fy = cam.y + dist * (dirY - plY), b = 0, db = 0, m = 1, dm = 0;
    const patch = (x, y) => 1 + .1 * Math.sin(x * .31) * Math.sin(y * .27) + .09 * Math.sin(x * .09 + y * .13);
    for (let x = 0; x < W; x++) {
      if (x % STEP === 0) { if (!x) { b = l10Bare(w, fx, fy); m = patch(fx, fy); } const X = fx + sx * STEP, Y = fy + sy * STEP; db = (l10Bare(w, X, Y) - b) / STEP; dm = (patch(X, Y) - m) / STEP; }
      const ti = ((fy * TS) & TM) * TS + ((fx * TS) & TM), lamp = lampK ? lampK * SPOT[row + x] : 0;
      const kc = under * m, kd = .92 * dim, i = 1 - b;
      const cr = c.r[ti] + (80 - c.r[ti]) * flat, cg = c.g[ti] + (107 - c.g[ti]) * flat, cb = c.b[ti] + (59 - c.b[ti]) * flat;
      const r = (cr * (kc + lamp) * i + e.r[ti] * (kd + lamp) * b) * f + f0 * q, g = (cg * (kc + lamp) * i + e.g[ti] * (kd + lamp) * b) * f + f1 * q, B = (cb * (kc + lamp) * i + e.b[ti] * (kd + lamp) * b) * f + f2 * q;
      buf[row + x] = 0xff000000 | (TONE[Math.min(1023, B) | 0] << 16) | (TONE[Math.min(1023, g) | 0] << 8) | TONE[Math.min(1023, r) | 0];
      fx += sx; fy += sy; b += db; m += dm;
    }
  }
}
const fdMix = (i, r, g, b, a) => { const p = buf[i], q = 1 - a; buf[i] = 0xff000000 | (((p >> 16 & 255) * q + b * a) << 16) | (((p >> 8 & 255) * q + g * a) << 8) | ((p & 255) * q + r * a); };

// 天使の影：霧よりわずかに白い、輪郭だけの姿
function fdAngel(o, dirX, dirY, F, horizon, eye) {
  const rx = o.x - cam.x, ry = o.y - cam.y, d = rx * dirX + ry * dirY; if (d < 1) return;
  const T = L10B.angel, s = F * 5 / d, X = W / 2 + F * (ry * dirX - rx * dirY) / d - s / 2, Y = horizon + F * (eye - 6.2) / d;
  for (let y = Math.max(0, Y | 0); y < Math.min(H, Y + s); y++) for (let x = Math.max(0, X | 0); x < Math.min(W, X + s); x++) {
    const i = y * W + x; if (dbuf[i] < d) continue;
    const u = (x - X) / s * 128 | 0, v = (y - Y) / s * 128 | 0; if (u < 0 || v < 0 || u > 127 || v > 127) continue;
    const a = T.a[v * 128 + u] / 255 * o.k * .46; if (a > .01) fdMix(i, 244, 246, 246, a);
  }
}
// 竜巻：上へ行くほど太い、渦を巻く灰色の柱
function fdTornado(o, dirX, dirY, F, horizon, eye, t) {
  const rx = o.x - cam.x, ry = o.y - cam.y, d0 = rx * dirX + ry * dirY; if (d0 < .3) return;
  const d = Math.max(.9, d0), lat = ry * dirX - rx * dirY, px = F / d, fade = Math.min(1, Math.exp(-Math.max(0, d - 4) * .036)) * o.k;
  for (let y = 0; y < H; y++) {
    const z = eye + (horizon - y) / px; if (z < 0) break; if (z > 22) continue;
    const c = W / 2 + px * (lat + Math.sin(z * .45 + t * 1.4) * (.12 + z * .07)), r = px * (.38 + z * .2 + (z < 1 ? (1 - z) * 1.5 : 0)), top = Math.min(1, (22 - z) / 9), low = z < 1 ? 1 - z : 0;
    for (let x = Math.max(0, c - r | 0), e = Math.min(W - 1, c + r | 0); x <= e; x++) {
      const i = y * W + x; if (dbuf[i] < d - .6) continue;
      const u = (x - c) / r, n = .8 + .2 * Math.sin(u * 5 + z * 2.6 - t * 9) * Math.sin(z * 1.1 + t * 3 + u * 2), a = (1 - u * u) * n * fade * top * (low ? 1 - low * .45 : 1) * .86, sh = 74 + 26 * u + 22 * n + low * 22;
      if (a > .01) fdMix(i, sh + low * 14, sh + 2, sh - low * 10, a);
    }
  }
  for (let k = 0; k < 70; k++) {                              // 巻き上げられた麦と板きれ
    const z = (k * .37 + t * (1 + k % 3)) % 7, a = k * 2.4 + t * (5 - z * .3), r = .7 + z * .3 + (k % 5) * .12, X = W / 2 + px * (lat + Math.cos(a) * r) | 0, Y = horizon + px * (eye - z) | 0, s = Math.max(1, px * (k % 9 === 0 ? .07 : .025) | 0);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const u = X + i, v = Y + j; if (u >= 0 && v >= 0 && u < W && v < H && dbuf[v * W + u] > d - .6) fdMix(v * W + u, 60, 62, 40, .8 * fade); }
  }
}
// 強い風に飛ばされる、細かい屑
function fdChaff(wx, F) {
  const side = wx.dy * Math.cos(cam.a) - wx.dx * Math.sin(cam.a), n = (wx.wind * 45) | 0, L = 3 + Math.abs(side) * 14 | 0, st = side < 0 ? -1 : 1;
  for (let k = 0; k < n; k++) { const x = Math.random() * W | 0, y = Math.random() * H | 0, l = 1 + Math.random() * L | 0; for (let j = 0; j < l; j++) { const u = x + j * st; if (u >= 0 && u < W) fdMix(y * W + u, 120, 116, 84, .4); } }
}
