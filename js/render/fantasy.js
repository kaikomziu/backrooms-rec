// ---------- Level Fantasy と、帰り着いた町（The Frontrooms）の描画 ----------
// 順番：空と山並み → 平らな地面（横の 1 行ずつ。行の中では奥行きが同じ）→ 建物と小物 → 人（カメラの方を回して描く）→ 木と草（近い順）→ 光の粒
// 空・枝・葉の絵の描き方は、桜並木（render/sakura.js）と共用
const fnVis = [], FN_NEAR = 7, FN_FAR = 11;
let fnHill = null, fnNeon = null;
function fnHills() {
  if (fnHill) return fnHill; const R = mulberry32(88), n = 1024; fnHill = [[.115, [150, 174, 196], 5], [.078, [118, 150, 158], 9], [.042, [88, 122, 98], 17]].map(([h, col, m]) => { const K = Array.from({ length: 9 }, (_, i) => [Math.round(m * (1 + i * .8) * (.7 + R() * .6)), R() * 6.28, 1 / (1 + i * .8)]), a = new Float32Array(n); for (let i = 0; i < n; i++) { const u = i / n * 6.2832; let v = 0; for (const [k, p, q] of K) v += Math.abs(Math.sin(u * k * .5 + p)) * q; a[i] = h * (.28 + v * .3); } const d = 40, e = a.slice(); for (let i = 0; i < d; i++) a[n - d + i] = e[n - d + i] + (e[0] - e[n - d + i]) * i / d; return { a, col }; });
  fnNeon = new Float32Array(768); const P = [[40, 235, 235], [60, 130, 255], [190, 80, 255], [255, 80, 190], [80, 255, 170], [40, 235, 235]]; for (let i = 0; i < 256; i++) { const u = i / 256 * 5, k = u | 0, t = u - k; for (let j = 0; j < 3; j++) fnNeon[i * 3 + j] = P[k][j] + (P[k + 1][j] - P[k][j]) * t; } return fnHill;
}
function renderFantasy(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); const cx = cam.x, cy = cam.y, tm = w.t, far = LDM ? 60 : 105, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), H2 = fnHills();
  skSky(w, dirX, dirY, plX, plY, F, horizon, tm);
  for (let x = 0; x < W; x++) { const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, i = ((Math.atan2(ry, rx) / 6.2831853 + 1) * 1024 | 0) & 1023, L = Math.hypot(rx, ry) * F, u = ((Math.atan2(ry, rx) / 6.2831853 + 1) * 4096 | 0); for (const h of H2) { const y0 = Math.max(0, Math.ceil(horizon - L * h.a[i] * (w.town ? .55 : 1))), y1 = Math.min(H - 1, horizon + 1 | 0), c = h.col, v = (l9Hash(u, 3) - .5) * 5, g = y1 - y0 || 1; for (let y = y0; y <= y1; y++) { const q = Math.max(0, 1 - (horizon - y) / (L * .03)) * .55; buf[y * W + x] = 0xff000000 | (c[2] + v + (FOG[2] - c[2]) * q) << 16 | (c[1] + v + (FOG[1] - c[1]) * q) << 8 | c[0] + v + (FOG[0] - c[0]) * q; } } }
  fnGround(w, dirX, dirY, plX, plY, F, horizon, eye, tm, cx, cy);
  const env = { dirX, dirY, F, horizon, eye, VL: 0, far: 180 }, seen = (x, y, r, f) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; return dx * dx + dy * dy < f * f && z > -r && Math.abs(dy * dirX - dx * dirY) < Math.max(0, z) * pl + r * half; };
  for (const p of w.props) if (!p.off && seen(p.x, p.y, p.r, LDM ? p.far * .7 : p.far)) { env.far = p.far + 12; sbQuads(p.q, env); } env.far = 60;
  // ---- 人・山のもの・水車・凧 ----
  for (const f of w.folk) if (seen(f.x, f.y, .5, 34)) fnTurned(f.q, f.x, f.y, f.a, env, f.float ? f.float + Math.sin(tm * 1.3) * .02 : 0);
  if (w.beast && seen(w.beast.x, w.beast.y, 1, 55)) fnTurned(w.beast.q, w.beast.x, w.beast.y, w.beast.a, env, Math.abs(Math.sin(w.beast.t2 || 0)) * .05);
  if (w.wheel && seen(w.wheel.x, w.wheel.y, 4, 60)) fnTurned(fnWheel(fnTex(), tm * .5), w.wheel.x, w.wheel.y, w.wheel.a, env, 0);
  if (w.kid) fnKite(w, env, tm);
  for (const p of w.pebbles || []) { const B = fnKit(0); B.ball(p.x, p.y, p.z, .035, fnTex().stone, [150, 150, 146], .03, 5); sbQuads(B.Q, env); }
  // ---- 木と草 ----
  const V = fnVis; V.length = 0; skSun[0] = L93_SUN[1] * dirX - L93_SUN[0] * dirY; skSun[1] = L93_SUN[0] * dirX + L93_SUN[1] * dirY; skSun[2] = L93_SUN[2];
  for (const t of w.trees) {
    const dx = t.x - cx, dy = t.y - cy, d = Math.hypot(dx, dy); if (d > far) continue; const z = dx * dirX + dy * dirY, l = dy * dirX - dx * dirY, k = t.k; if (z < -2 || Math.abs(l) > Math.max(0, z) * pl + 2.3 * k * half) continue;
    if (d > FN_FAR) { const a = Math.atan2(dy, dx) - t.a, v = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, h = 3.4 * k; V.push([z, t.sh.imp[v], l, h / 2 - .12 * k, 4.8 * k, h, .96, false]); continue; }
    const st = d < FN_NEAR ? (LDM ? 2 : 1) : LDM ? 3 : 2, gr = st === 1 ? 1 : st === 2 ? 1.3 : 1.55, c0 = Math.cos(t.a) * k, s0 = Math.sin(t.a) * k, sway = Math.sin(tm * .8 + t.x) * .012, C = t.sh.C;
    for (let j = 0; j < C.length; j += st) { const c = C[j], x = dx + c[0] * c0 - c[1] * s0, y = dy + c[0] * s0 + c[1] * c0, q = x * dirX + y * dirY; if (q < .2) continue; const e = y * dirX - x * dirY + (sway + Math.sin(tm * 1.5 + j) * .005) * c[2], s = c[3] * k * gr; if (Math.abs(e) > q * pl + s * .6) continue; V.push([q, t.sh.tex[c[5]], e, c[2] * k, s, s, c[4], c[6]]); }
    const m = d < FN_NEAR ? 0 : .022; for (const s of t.sh.S) if (s[6] > m) { fnLb[0] = s[0] * c0 - s[1] * s0; fnLb[1] = s[0] * s0 + s[1] * c0; fnLb[2] = s[2] * k; fnLb[3] = s[3] * c0 - s[4] * s0; fnLb[4] = s[3] * s0 + s[4] * c0; fnLb[5] = s[5] * k; fnLb[6] = s[6] * k; fnLb[7] = s[7] * k; skLimb(fnLb, dx, dy, env); }
  }
  if (eye < 2.4) fnTufts(w, V, dirX, dirY, cx, cy, pl);
  V.sort((a, b) => a[0] - b[0]); for (const v of V) skCard(v[1], v[0], v[2], v[3], v[4], v[5], v[6], v[7], env);
  if (!w.town) fnMotes(w, env, cx, cy, tm, pl);
}
const fnLb = new Float32Array(8);
// 自分の座標のままの面を、カメラの方を回して描く。z：浮いている高さ
function fnTurned(Q, x, y, a, env, z) { const c = Math.cos(a), s = Math.sin(a), ox = cam.x, oy = cam.y, dx = ox - x, dy = oy - y; cam.x = dx * c + dy * s; cam.y = -dx * s + dy * c; sbQuads(Q, { ...env, dirX: env.dirX * c + env.dirY * s, dirY: -env.dirX * s + env.dirY * c, eye: env.eye - z, horizon: env.horizon }); cam.x = ox; cam.y = oy; }
// 256 四方のむらの絵を、なめらかに引く（近くの水面用）
function fnBil(N, x, y) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = (j & 255) << 8, b = (j + 1 & 255) << 8, c = i & 255, d = i + 1 & 255; return ((N[a + c] * (1 - u) + N[a + d] * u) * (1 - v) + (N[b + c] * (1 - u) + N[b + d] * u) * v) / 128 - 1; }
function fnGround(w, dirX, dirY, plX, plY, F, horizon, eye, tm, cx, cy) {
  const L = L93T, T = fnTex(), N = L.noise, G = L.gr, PV = T.pave, KM = w.kind, SM = w.shade, SZ = w.SZ, n = FN.N, K = FN_K, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], NE = fnNeon, glow = w.gateLight && !w.gateLight.off ? 1 : 0;
  for (let y = Math.max(0, Math.ceil(horizon + .3)); y < H; y++) {
    const q = y + .5 - horizon; if (q <= 0) continue; const t = F * eye / q, near = t < 11, dt = Math.max(0, Math.min(1, (24 - t) / 16)), f = sbExp[Math.min(1023, t * 16 | 0)] * (t > 60 ? Math.max(0, 1 - (t - 60) / 500) : 1), u = 1 - f, sx = 2 * plX / W * t, sy = 2 * plY / W * t; let X = cx + (dirX + plX * (1 / W - 1)) * t, Y = cy + (dirY + plY * (1 / W - 1)) * t;
    for (let x = 0, i = y * W; x < W; x++, i++, X += sx, Y += sy) {
      dbuf[i] = t; const nz = (N[((Y * 24 & 255) << 8) + (X * 24 & 255)] / 128 - 1) * dt, nb = N[((Y * 3 & 255) << 8) + (X * 3 & 255)] / 128 - 1, na = N[((Y * .7 & 255) << 8) + (X * .7 & 255)] / 128 - 1; let k = 0, sd = 0;
      if (X >= 0 && Y >= 0 && X < w.MW && Y < w.MH) {
        const a = X * n, b = Y * n, ia = a | 0, ib = b | 0; k = KM[ib * SZ + ia];
        if (near && k !== K.pave && k < 9) { const n2 = N[((X * 9 & 255) << 8) + (Y * 9 & 255)] / 128 - 1, ja = a + nz * .5 + n2 * 1.1 | 0, jb = b + nb * .6 + n2 * 1.1 | 0, k2 = KM[Math.max(0, Math.min(SZ - 1, jb)) * SZ + Math.max(0, Math.min(SZ - 1, ja))]; if (k2 !== K.pave && k2 < 9) k = k2; }
        if (near && ia > 0 && ib > 0) { const a5 = a - .5, b5 = b - .5, x0 = a5 | 0, y0 = b5 | 0, p = a5 - x0, r = b5 - y0, j = Math.min(SZ - 2, y0) * SZ + Math.min(SZ - 2, x0); sd = ((SM[j] * (1 - p) + SM[j + 1] * p) * (1 - r) + (SM[j + SZ] * (1 - p) + SM[j + SZ + 1] * p) * r) / 255; if (sd > .03) sd = Math.max(0, Math.min(.82, sd * 1.15 + (N[((Y * 46 & 255) << 8) + (X * 46 & 255)] / 128 - 1) * .2)); } else sd = SM[ib * SZ + ia] / 255;
      }
      let r, g, bb, em = 0;
      if (k === K.pave) { const v = PV[((Y * 128 & 255) << 8) + (X * 128 & 255)], m = 160 + (v - 160) * (t < 18 ? 1 : Math.max(.15, 1 - (t - 18) / 12)); r = m * 1.04 + na * 6; g = m * 1.03 + na * 6; bb = m * .98; }
      else if (k === K.dirt) { const v = nz * 16 + nb * 9; r = 184 + v; g = 164 + v; bb = 128 + v; }
      else if (k === K.gravel) { const v = near ? (G[((Y * 90 & 255) << 8) + (X * 90 & 255)] - 128) * .45 : nz * 14; r = 180 + v + nb * 6; g = 174 + v + nb * 6; bb = 158 + v; }
      else if (k === K.forest) { const v = near ? (G[((Y * 50 & 255) << 8) + (X * 50 & 255)] - 128) * .3 : nz * 12; r = 96 + v + nb * 20; g = 98 + v + nb * 14; bb = 60 + v; }
      else if (k === K.paddy) { const o = Math.max(0, Math.sin(Y * 25)) * dt, e = .5 * dt; r = 118 + nz * 12 + o * 20 - e * 14; g = 158 + nz * 14 + o * 24 - e * 8; bb = 96 - o * 26 + e * 34; }
      else if (k === K.field) { const o = Math.sin(X * 14); r = 146 + o * 20 * dt + nz * 12; g = 122 + o * 14 * dt + nz * 10; bb = 86 + nz * 8; if (o > .3) { r -= 40; g += 26; bb -= 20; } }
      else if (k === K.plank) { const v = ((X * 6) % 1 < .07 ? -52 : 0) * dt + nz * 14; r = 166 + v; g = 132 + v; bb = 96 + v; }
      else if (k === K.lake || k === K.brook) {
        // ネオンの色に光る水：ゆっくり流れる光のすじ
        const a = t < 9 ? fnBil(N, X * 7 + tm * 2, Y * 7 + tm * 3) : N[((Y * 7 + tm * 3 & 255) << 8) + (X * 7 + tm * 2 & 255)] / 128 - 1, b = t < 9 ? fnBil(N, X * 11 + tm * 3, Y * 13 - tm * 4 + 1024) : N[((Y * 13 - tm * 4 & 255) << 8) + (X * 11 + tm * 3 & 255)] / 128 - 1, v = Math.max(0, 1 - Math.abs(a + b * .7) * 3.2), c = ((X * 5 + Y * 8 + tm * 9 + a * 30) & 255) * 3, fr = Math.min(.24, .04 + .5 * Math.pow(Math.max(0, 1 - eye / Math.hypot(eye, t)), 3)), m = .52 + v * .5; r = NE[c] * m; g = NE[c + 1] * m; bb = NE[c + 2] * m + 16; r += (196 - r) * fr; g += (216 - g) * fr; bb += (236 - bb) * fr; if (v > .8) { r += 46; g += 46; bb += 46; } em = 1;
      }
      else if (k === K.asphalt) { const v = near ? (G[((Y * 110 & 255) << 8) + (X * 110 & 255)] - 128) * .22 : nz * 6; r = 122 + v + nb * 5; g = 122 + v + nb * 5; bb = 124 + v; }
      else if (k === K.line) { r = 226 + nz * 14; g = 226 + nz * 14; bb = 220; }
      else if (k === K.curb) { const v = nz * 12 + ((X * 2) % 1 < .04 ? -40 : 0) * dt; r = 178 + v; g = 176 + v; bb = 168 + v; }
      else { const v = near ? G[((Y * 66 & 255) << 8) + (X * 66 & 255)] - 128 : nz * 22; r = 106 + v * .4 + nb * 13 + na * 15; g = 146 + v * .44 + nb * 10 + na * 8; bb = 62 + v * .24 + na * 5; if (nb > .6 && t < 7 && (G[((Y * 70 & 255) << 8) + (X * 70 & 255)] > 196)) { r = 226; g = 224; bb = 190; } }
      if (em) { skPut(i, r * f + f0 * u, g * f + f1 * u, bb * f + f2 * u); continue; }
      let lr = 1.1 - sd * .62, lg = 1.08 - sd * .58, lb = 1.02 - sd * .46; if (glow) { const e = Math.max(0, 1 - Math.hypot(X - 80, (Y - 70.5) * .6) / 5) * .8; lr += e; lg += e * .9; lb += e * .7; }
      skPut(i, r * lr * f + f0 * u, g * lg * f + f1 * u, bb * lb * f + f2 * u);
    }
  }
}
// 足もとの草と、田の苗（近くだけ）
function fnTufts(w, V, dirX, dirY, cx, cy, pl) {
  const L = L93T, T = fnTex(), g = .34, R = LDM ? 4 : 7, m = Math.ceil(R / g), ax = Math.floor(cx / g), ay = Math.floor(cy / g), K = FN_K;
  for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
    const I = ax + i, J = ay + j, A = l9Hash(I, J, 1), B = l9Hash(I, J, 2), X = (I + A) * g, Y = (J + B) * g, x = X - cx, y = Y - cy, z = x * dirX + y * dirY; if (z < .3 || z > R) continue; const l = y * dirX - x * dirY; if (Math.abs(l) > z * pl + .3) continue; const k = fnKindAt(w, X, Y), e = Math.min(1, (R - z) * .8) * Math.min(1, z * 1.1), q = l9Hash(I, J, 3);
    if (k === K.paddy) { const h = (.17 + A * .06) * e; V.push([z, T.rice[q * 2 | 0], l, h / 2, h, h, .9 + B * .2, A > .5]); continue; } if (k !== K.grass && !(k === K.forest && q > .6)) continue; if (q > .86) continue;
    const dn = q > .83, h = (dn ? .11 : .06 + A * .09) * e; V.push([z, dn ? L.dande[0] : L.grass[q * 9 % 3 | 0], l, h / 2 - .008, h * (dn ? 1 : 2), h, k === K.forest ? .62 : .84 + B * .3, A > .5]);
  }
}
// 子どもの凧と、その糸
function fnKite(w, env, tm) {
  const k = w.kid, T = fnTex(); if (Math.hypot(k.x - cam.x, k.y - cam.y) > 70) return; const x = k.x + 2.4 + Math.sin(tm * .5) * .5, y = k.y - 2.2 + Math.cos(tm * .37) * .4, z = 4.6 + Math.sin(tm * .8) * .25, r = Math.sin(tm * .9) * .16, c = Math.cos(r) * .42, s = Math.sin(r) * .42, B = fnKit(0), p = (a, b) => [x + a * c - b * s, y + b * .12, z + b * c + a * s];
  B.quad([p(-1, 1.2), p(1, 1.2), p(1, -1.2), p(-1, -1.2)], [0, 0, .999, 0, .999, .999, 0, .999], [0, 1, 0], l11Sign('風', '#f2ead2', '#b8432f', .84), undefined, null, [1.05, 1.03, 1]); B.Q[0].two = true; for (const e of [-.5, .5]) B.tube([p(e, -1.2), p(e + Math.sin(tm * 2 + e) * .3, -2), p(e - Math.sin(tm * 2.3) * .4, -2.9)], .02, T.plain, [240, 236, 224], 4); const h = [k.x - Math.sin(k.a) * .06 - Math.cos(k.a) * -.1, k.y + Math.cos(k.a) * .06, .53]; B.tube([h, [(h[0] + x) / 2, (h[1] + y) / 2, 2.1], p(0, 0)], .0035, T.plain, [250, 250, 250], 3); sbQuads(B.Q, env);
}
// 湖から立ちのぼる光の粒
function fnMotes(w, env, cx, cy, tm, pl) {
  const [lx, ly] = FN_AT.lake; if (Math.hypot(lx - cx, ly - cy) > 45) return; const { dirX, dirY, F, horizon, eye } = env, n = LDM ? 40 : 110; for (let i = 0; i < n; i++) { const a = l9Hash(i, 1, 9) * 6.283, d = Math.sqrt(l9Hash(i, 2, 9)) * 12.5, p = (tm * (.05 + l9Hash(i, 3, 9) * .05) + l9Hash(i, 4, 9)) % 1, x = lx + Math.cos(a) * d + Math.sin(tm * .6 + i) * .2 - cx, y = ly + Math.sin(a) * d - cy, z = p * 2.6, q = x * dirX + y * dirY; if (q < .4) continue; const l = y * dirX - x * dirY; if (Math.abs(l) > q * pl) continue; const X = W / 2 + F * l / q | 0, Y = horizon + F * (eye - z) / q | 0, r = Math.min(3, Math.max(0, Math.round(.014 * F / q))), c = (l9Hash(i, 5, 9) * 255 | 0) * 3, v = Math.sin(p * 3.1416); for (let b = -r; b <= r; b++) for (let e = -r; e <= r; e++) { if (e * e + b * b > r * r + .5) continue; const xx = X + e, yy = Y + b; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (dbuf[j] < q) continue; const o = buf[j]; buf[j] = 0xff000000 | (o >> 16 & 255) + (Math.min(255, fnNeon[c + 2] + 60) - (o >> 16 & 255)) * v << 16 | (o >> 8 & 255) + (Math.min(255, fnNeon[c + 1] + 60) - (o >> 8 & 255)) * v << 8 | (o & 255) + (Math.min(255, fnNeon[c] + 60) - (o & 255)) * v; } }
}
