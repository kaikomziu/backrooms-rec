// ---------- Level 43η（裏裏路地）の描画 ----------
// 順番：空 → 地面（水たまりの映り込み） → 壁・室外機などの面 → 人影・鳥・猫 → 熱風のゆらぎ → 明かりのにじみ
// 時間帯は場所ごとに決まっていて動かないので、光は形を作ったときに掛けておく（alBake）。毎コマは、見えるマスにある物だけを描く
const alT = [0, 0, 0], AL_E = { S: [0, 0, 0], K: [0, 0, 0], top: [0, 0, 0], bot: [0, 0, 0], cl: [0, 0, 0], on: 0 };
// その場所の空の光と明かり
function alTone(w, x, y, E = AL_E) { const t = w.toneAt(x, y, alT); for (const k of ['S', 'top', 'bot', 'cl']) for (let j = 0; j < 3; j++) E[k][j] = N43_TONE[0][k][j] * t[0] + N43_TONE[1][k][j] * t[1] + N43_TONE[2][k][j] * t[2]; E.on = N43_TONE[1].on * t[1] + t[2]; E.K[0] = 1.12 * E.on; E.K[1] = 1 * E.on; E.K[2] = .8 * E.on; return E; }
function alLit(w, Q) { for (const q of Q) for (let k = 0; k < 4; k++) { if (q.em) { for (let j = 0; j < 3; j++) q.L[k * 3 + j] = q.em[j]; continue; } const E = alTone(w, q.P[k * 3], q.P[k * 3 + 1]); for (let j = 0; j < 3; j++) q.L[k * 3 + j] = q.A[k * 2] * E.S[j] + q.A[k * 2 + 1] * E.K[j]; } return Q; }
function alMake(w, p, l) { p.q[l] = alLit(w, ydMake(w, p, l)); }
const AL_NEAR = () => LDM ? 4 : 6.5;
function alBake(w, list, budget) { const t0 = performance.now(); for (const [d, p] of list) { const l = d < AL_NEAR() ? 0 : 1; if (!p.q[l]) { alMake(w, p, l); if (performance.now() - t0 > budget) return; } } }
// 地面の光（場所で決まる）を、先に 1 枚にしておく
function alGroundMap(w) {
  const n = w.SL, g = w.gl = new Float32Array(n * n * 3), sk = w.gs = new Float32Array(64 * 64 * 3); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x + .5) / w.LN, Y = (y + .5) / w.LN, k = y * n + x, i = k * 3; if (!w.isOpen(X | 0, Y | 0)) continue; const E = alTone(w, X, Y), o = w.ao[k] / 255 * (.62 + .1 * Math.min(4, w.wide[(Y | 0) * 64 + (X | 0)] / 2.2)), l = w.lm[k] / 120; for (let j = 0; j < 3; j++) g[i + j] = o * E.S[j] + l * E.K[j]; }
  // 壁ぎわの影が、建物の下へ染みないように、外側へ 1 つ広げる
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 3; if (g[i] + g[i + 1]) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (((y + b + n) % n) * n + (x + a + n) % n) * 3; if (w.isOpen(((x + a + n) % n) / w.LN | 0, ((y + b + n) % n) / w.LN | 0)) { g[i] = g[q] * .8; g[i + 1] = g[q + 1] * .8; g[i + 2] = g[q + 2] * .8; break; } } }
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const E = alTone(w, x + .5, y + .5); for (let j = 0; j < 3; j++) sk[(y * 64 + x) * 3 + j] = E.bot[j] * .6 + E.top[j] * .4; }
}
// 見えるマス：視線を並べて飛ばし、手前の建物より高く見えるものだけに印を付ける（1 地面まで見える / 2 上だけ見える）
function alSee(w, cx, cy, dirX, dirY, plX, plY, eye, far) {
  const v = w.vis || (w.vis = new Uint8Array(4096)); v.fill(0); const mark = (x, y, k) => { const i = (y & 63) * 64 + (x & 63); if (!v[i] || k < v[i]) v[i] = k; }, X0 = Math.floor(cx), Y0 = Math.floor(cy); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) mark(X0 + i, Y0 + j, 1);
  const n = LDM ? 90 : 170; for (let r = 0; r <= n; r++) {
    const s = 2.1 * r / n - 1.05, rx = dirX + plX * s, ry = dirY + plY * s, sx = Math.sign(rx) || 1, sy = Math.sign(ry) || 1, dx = Math.abs(1 / (rx || 1e-9)), dy = Math.abs(1 / (ry || 1e-9)); let x = X0, y = Y0, tx = (sx > 0 ? x + 1 - cx : cx - x) * dx, ty = (sy > 0 ? y + 1 - cy : cy - y) * dy, t = 0, top = -9, hid = false;
    while (t < far) { if (tx < ty) { t = tx; tx += dx; x += sx; } else { t = ty; ty += dy; y += sy; } const o = w.isOpen(x, y); if (o) { mark(x, y, hid ? 3 : 1); continue; } const h = w.topAt(x, y), sl = (h - eye) / Math.max(.05, t); if (sl > top) { top = sl; mark(x, y, hid ? 2 : 1); } hid = true; if (top > 1.6) break; }
  }
  return v;
}
function renderAlley(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); const M = YD.M, wx = cam.x, wy = cam.y, cx = ydB(wx - M), cy = ydB(wy - M), far = LDM ? 20 : 30, E = alTone(w, cx, cy), fl = 1 + (w.flash || 0) * 1.6; if (!w.gl) alGroundMap(w);
  if (fl > 1) for (const k of ['top', 'bot', 'cl']) for (let j = 0; j < 3; j++) E[k][j] = Math.min(255, E[k][j] * fl + 60 * w.flash);
  yaSky(w, E, [], cx, cy, dirX, dirY, plX, plY, F, horizon); alGround(w, cx, cy, dirX, dirY, plX, plY, F, horizon, eye, VL, fl);
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, far, amb: fl }, vis = alSee(w, cx, cy, dirX, dirY, plX, plY, eye, far), V = yaV, miss = [], nr = AL_NEAR(); V.length = 0;
  for (const p of w.props) {
    const dx = ydW(p.x - cx), dy = ydW(p.y - cy), z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > 40) { if (p.q[0]) p.q[0] = null; continue; } if (d > Math.min(far, p.far)) continue; const l = d < nr ? 0 : 1; if (!p.q[l]) miss.push([d, p]);
    if (z < -p.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + p.r * half) continue; if (d > 1.6 && !alSeen(vis, p)) continue; V.push([z, p, dx, dy, l]);
  }
  if (miss.length) { miss.sort((a, b) => a[0] - b[0]); alBake(w, miss, 5); } V.sort((a, b) => a[0] - b[0]);
  for (const [, p, dx, dy, l] of V) { const q = p.q[l] || p.q[1 - l]; if (!q) continue; cam.x = p.x - dx; cam.y = p.y - dy; if (BLOOD.off) { for (const e of q) if (!e.tex.blood) sbQuad(e, env); } else sbQuads(q, env); }
  // 動く物は、カメラに近い写しの座標で描く
  cam.x = cx; cam.y = cy; const N = (x, y) => [cx + ydW(x - cx), cy + ydW(y - cy)], seeAt = (x, y, r = 14) => Math.hypot(ydW(x - cx), ydW(y - cy)) < r && vis[(Math.floor(ydB(y)) & 63) * 64 + (Math.floor(ydB(x)) & 63)] === 1;
  for (const o of w.acs) if (o.on && seeAt(o.x + o.n[0] * .4, o.y + o.n[1] * .4, 11)) alFan(w, o, N(o.x, o.y), env);
  for (const b of w.folk) { const d = Math.hypot(ydW(b.x - cx), ydW(b.y - cy)); if (b.k <= 0 || d > 26 || !b.up && !seeAt(b.x, b.y, 26)) continue; const [X, Y] = N(b.x, b.y); if ((X - cx) * dirX + (Y - cy) * dirY < -.4) continue; sbQuads(alLitAt(w, b, alFigure(w, b, X, Y)), env); }
  if (w.cat && seeAt(w.cat.x, w.cat.y)) sbQuads(alLitAt(w, w.cat, alCat(w, w.cat, ...N(w.cat.x, w.cat.y))), env);
  for (const b of w.birds) { const [X, Y] = N(b.x, b.y); if ((X - cx) * dirX + (Y - cy) * dirY > .2) sbQuads(alLitAt(w, b, alBird(w, b, X, Y)), env); }
  for (const o of w.fly) { const [X, Y] = N(o.x, o.y); sbQuads(alLitAt(w, o, o.tile ? alTile(w, o, X, Y) : alPlane(w, o, X, Y)), env); }
  for (const o of w.acs) if (o.on && seeAt(o.x + o.n[0] * .4, o.y + o.n[1] * .4, 7)) alHaze(w, o, N(o.x + o.n[0] * .35, o.y + o.n[1] * .35), env);
  for (const l of w.lamps) { if (!l.w && l.k < 1.2) continue; const dx = ydW(l.x - cx), dy = ydW(l.y - cy), d = Math.hypot(dx, dy); if (d > 22) continue; yaGlow(cx + dx, cy + dy, l.z, .32 + d * .03, [255, 214, 150], env, .5 * alTone(w, l.x, l.y).on); }
  cam.x = wx; cam.y = wy;
}
// 物が見えるか：壁は自分のマス、置き物は立っているマス。高い物（電柱・電線）は、上だけ見えるマスでも描く
function alSeen(v, p) {
  if (!p.cs) { const t = [-p.n[1], p.n[0]], c = p.cs = [], wall = p.kind === 'n43wall' || p.kind === 'n43up', tall = p.kind === 'n43pole' || p.kind === 'n43wire' || p.kind === 'n43post'; p.tall = tall ? 3 : wall ? 2 : 1; const L = wall ? (p.len - 1) / 2 : p.r > .7 ? p.r * .7 : 0, d = wall ? -.5 : p.kind === 'n43gd' || p.kind === 'n43bench' ? 0 : .2; for (let a = -L; a <= L + .01; a += wall ? 1 : Math.max(.5, L)) { const x = Math.floor(ydB(p.x + t[0] * a + p.n[0] * d)), y = Math.floor(ydB(p.y + t[1] * a + p.n[1] * d)); c.push(y * 64 + x); } }
  for (const i of p.cs) if (v[i] && v[i] <= p.tall) return true; return false;
}
function alGround(w, cx, cy, dirX, dirY, plX, plY, F, horizon, eye, VL, fl) {
  const G = w.gl, SL = w.SL, LN = w.LN, PL = 64 * N43.SN, pm = w.pm, pk = w.pk, gs = w.gs, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], K = F * eye, N = YDT.noise, tm = w.t;
  for (let y = Math.max(0, Math.ceil(horizon + .5)); y < H; y++) {
    const t = K / (y + .5 - horizon), row = y * W; if (t > 60) { for (let x = 0; x < W; x++) { skPut(row + x, f0, f1, f2); dbuf[row + x] = t; } continue; }
    const f = sbExp[Math.min(1023, t * 16 | 0)], q = 1 - f, m = t < 3.4 ? 0 : t < 12 ? 1 : 2, ts = m === 0 ? 128 : m === 1 ? 32 : 8, mk = m === 0 ? 511 : m === 1 ? 127 : 31, sft = m === 0 ? 9 : m === 1 ? 7 : 5, tx = N43T.g[m], lk = VL ? VL * 1.35 / (1 + t * t * .16) : 0, sx = 2 * t / W, gz = Math.min(.85, .3 + .6 * Math.pow(1 - eye / Math.hypot(eye, t), 2)); let X = cx + (dirX + plX * (1 / W - 1)) * t, Y = cy + (dirY + plY * (1 / W - 1)) * t; const dX = plX * sx, dY = plY * sx;
    for (let x = 0; x < W; x++, X += dX, Y += dY) {
      const i = row + x, bx = ydB(X), by = ydB(Y), ti = (((Math.floor(Y * ts) & mk) << sft) + (Math.floor(X * ts) & mk)) * 3; let r = tx[ti], g = tx[ti + 1], b = tx[ti + 2];
      const X8 = bx * LN - .5, Y8 = by * LN - .5, x8 = Math.floor(X8), y8 = Math.floor(Y8), xa = (x8 + SL) % SL, ya = (y8 + SL) % SL * SL; let lr, lg, lb;
      if (t < 14) { const u = X8 - x8, v = Y8 - y8, xb = (x8 + 1) % SL, yb = (y8 + 1) % SL * SL, a = (ya + xa) * 3, c = (ya + xb) * 3, e = (yb + xa) * 3, h = (yb + xb) * 3, A = (1 - u) * (1 - v), B = u * (1 - v), C = (1 - u) * v, D = u * v; lr = G[a] * A + G[c] * B + G[e] * C + G[h] * D; lg = G[a + 1] * A + G[c + 1] * B + G[e + 1] * C + G[h + 1] * D; lb = G[a + 2] * A + G[c + 2] * B + G[e + 2] * C + G[h + 2] * D; } else { const a = (ya + xa) * 3; lr = G[a]; lg = G[a + 1]; lb = G[a + 2]; }
      const L = lk * SPOT[i]; lr = lr * fl + L; lg = lg * fl + L; lb = lb * fl + L * .95; let sh = 0;
      if (t < 20) { // 水たまり
        const pi = (Math.floor(by * 8) % PL) * PL + Math.floor(bx * 8) % PL, U = by * 8 - .5, Q = bx * 8 - .5, u0 = Math.floor(U), q0 = Math.floor(Q), a = (u0 + PL) % PL * PL, b1 = (u0 + 1) % PL * PL, c = (q0 + PL) % PL, d = (q0 + 1) % PL; if (pm[pi] || pm[a + c] || pm[b1 + d]) { const p = ((pm[a + c] * (1 - Q + q0) + pm[a + d] * (Q - q0)) * (1 - U + u0) + (pm[b1 + c] * (1 - Q + q0) + pm[b1 + d] * (Q - q0)) * (U - u0)) / 255 + (N[((Y * 60 & 255) << 8) + (X * 60 & 255)] - 128) / 900, k = Math.max(0, Math.min(1, (p - .28) * 5)); if (k > 0) { const kd = pk[pi], s = ((by | 0) * 64 + (bx | 0)) * 3, wv = .86 + .14 * Math.sin((X * 9 + Y * 7) + tm * 1.3 + N[((Y * 18 & 255) << 8) + (X * 18 & 255)] * .05); sh = k; const dp = kd === 1 ? .1 : kd === 3 ? 1.1 : .5; r *= 1 - k * (1 - dp); g *= 1 - k * (1 - dp); b *= 1 - k * (1 - dp); if (kd === 2) { r *= 1 + .1 * k; g *= 1 + .25 * k; b *= 1 - .45 * k; } const e = k * wv * (kd === 3 ? .95 : kd === 1 ? gz * .7 : gz); r = r * lr + gs[s] * e * fl; g = g * lg + gs[s + 1] * e * fl; b = b * lb + gs[s + 2] * e * fl; } } }
      if (!sh) { r *= lr; g *= lg; b *= lb; }
      skPut(i, r * f + f0 * q, g * f + f1 * q, b * f + f2 * q); dbuf[i] = t;
    }
  }
}
// 動く物の面に、その場所の光を掛ける。L には、面の向きだけの明るさが入っている
function alLitAt(w, b, Q) { const x = ydB(b.x), y = ydB(b.y), E = alTone(w, x, y), s = w.skyAt(x, y, b.z || .4), a = w.lampAt(x, y) * .75; for (const q of Q) { if (q.em) { for (let k = 0; k < 12; k++) q.L[k] = q.em[k % 3]; continue; } const n = .72 + .28 * q.nz; for (let k = 0; k < 12; k++) q.L[k] = (s * E.S[k % 3] + a * E.K[k % 3]) * n; } return Q; }
// 室外機の羽根：格子の奥で回る
function alFan(w, o, [X, Y], env) {
  const u = o.big ? { a: -.0208, r: .1488, d: .223, z: .34 } : { a: -.0428, r: .132, d: .183, z: .2 }, n = o.n, K = l2Kit(w, [], () => 1), P = (a, z) => [X + n[0] * (u.d + .004) - n[1] * a, Y + n[1] * (u.d + .004) + n[0] * a, z], a0 = w.t * 17 + o.base; for (let k = 0; k < 4; k++) { const a = a0 + k * 1.5708, r = u.r * .82, q = (v, e) => P(u.a + Math.cos(a + v) * r * e, u.z + Math.sin(a + v) * r * e); K.quad([q(0, .2), q(-.16, 1), q(.42, 1), q(.5, .2)], [0, 0, .2, 0, .2, .2, 0, .2], [n[0], n[1], 0], N43T.plain, [104, 106, 104]); K.Q[K.Q.length - 1].two = true; } sbQuads(alLitAt(w, o, K.Q), env);
}
// 熱風：後ろの景色を、横にゆらす
function alHaze(w, o, [x, y], env) {
  const { dirX, dirY, F, horizon, eye } = env, dx = x - cam.x, dy = y - cam.y, d = dx * dirX + dy * dirY; if (d < .3) return; const px = F / d, X = W / 2 + px * (dy * dirX - dx * dirY), r = .42 * px, x0 = Math.max(4, X - r | 0), x1 = Math.min(W - 5, X + r | 0), y0 = Math.max(0, horizon + px * (eye - .95) | 0), y1 = Math.min(H - 1, horizon + px * (eye - .02) | 0), A = Math.min(2.6, .8 + px * .006), tmp = new Uint32Array(W);
  for (let j = y0; j <= y1; j++) { const s = Math.sin(j * .33 - w.t * 13 + o.base) * .6 + Math.sin(j * .13 - w.t * 8) * .5, row = j * W; tmp.set(buf.subarray(row, row + W)); for (let i = x0; i <= x1; i++) { const k = 1 - Math.abs(i - X) / r, e = Math.round(s * A * k); if (e && dbuf[row + i] > d - .1) buf[row + i] = tmp[i + e]; } }
}
// ================= 人影 =================
// 1 マス = 3 m。b.kind：man 会社員 / woman OL / boss 画材を持つ者 / guard 武器を持つ者 / crow 案山子 ／ b.a 向き・b.g 歩み・b.v 歩幅（0〜1）・b.arm 振りかぶり（0〜1）・b.z 足もとの高さ
function alFigure(w, b, X, Y) {
  const c = Math.cos(b.a), s = Math.sin(b.a), T = N43T, K = l2Kit(w, [], () => 1), z0 = b.z || 0, P = (f, l, z) => [X + c * f - s * l, Y + s * f + c * l, z0 + z], up = [0, 0, 1], v = b.v || 0, g = b.g || 0, bob = Math.abs(Math.cos(g)) * .008 * v, W3 = [200, 200, 200];
  if (b.kind === 'crow') return alScare(w, b, K, P, c, s);
  const dk = [16, 16, 18], art = b.kind === 'boss' || b.kind === 'guard', wo = b.kind === 'woman', h = wo ? .535 : .57, hip = h * .5 + bob, sh = h * .82 + bob, suit = art ? [44, 42, 46] : wo ? [34, 34, 42] : [38, 40, 50], leg = art ? [34, 34, 38] : wo ? dk : [34, 36, 44], sw = Math.sin(g) * v;
  for (const e of [-1, 1]) { const q = sw * e, kn = Math.max(0, -Math.cos(g) * e) * v; K.tube([P(0, e * .03, hip), P(q * .05 + .012 * v, e * .031, hip * .52 + kn * .02), P(q * .1 - kn * .03, e * .031, .035 + kn * .035)], .024, T.cloth, leg, 7, .02); K.lathe(P(q * .1 - .02 - kn * .03, e * .031, .016 + kn * .035), [c, s, 0], [[0, 0], [.017, .006], [.019, .04], [.012, .072], [0, .078]], T.plain, dk, 7); }
  // 胴：上着のすそ・腰・肩
  const el = (z, rx, ry) => Array.from({ length: 11 }, (_, k) => { const a = k / 10 * 6.28318; return P(Math.cos(a) * rx, Math.sin(a) * ry, z); }), rows = art ? [[hip * .42, .062, .078], [hip, .05, .064], [h * .66, .046, .066], [sh - .01, .042, .08], [sh + .018, .024, .036]] : wo ? [[hip * .66, .046, .056], [hip + .02, .046, .058], [h * .62, .036, .044], [h * .72, .046, .056], [sh - .012, .034, .064], [sh + .014, .02, .026]] : [[hip - .04, .046, .062], [hip + .03, .044, .058], [h * .68, .046, .066], [sh - .012, .038, .078], [sh + .016, .022, .032]];
  for (let i = 0; i + 1 < rows.length; i++) { const A = el(...rows[i]), B = el(...rows[i + 1]); for (let k = 0; k < 10; k++) { const a = (k + .5) / 10 * 6.28318, nx = Math.cos(a), ny = Math.sin(a) * .8, l = Math.hypot(nx, ny); K.quad([B[k], B[k + 1], A[k + 1], A[k]], [k * .06, i * .2, k * .06 + .06, i * .2, k * .06 + .06, i * .2 + .2, k * .06, i * .2 + .2], [(c * nx - s * ny) / l, (s * nx + c * ny) / l, .1], T.cloth, suit); K.Q[K.Q.length - 1].two = true; } }
  if (!art) { K.quad([P(.045, -.016, sh - .004), P(.045, .016, sh - .004), P(.05, .004, h * .66), P(.05, -.004, h * .66)], [0, 0, .2, 0, .2, .4, 0, .4], [c, s, 0], T.plain, [186, 184, 178]); K.Q[K.Q.length - 1].two = true; if (!wo) { K.quad([P(.05, -.005, sh - .008), P(.05, .005, sh - .008), P(.054, .006, h * .67), P(.054, -.006, h * .67)], [0, 0, .1, 0, .1, .4, 0, .4], [c, s, 0], T.plain, [96, 34, 38]); K.Q[K.Q.length - 1].two = true; } }
  else for (let k = 0; k < (b.kind === 'boss' ? 7 : 2); k++) { const a = (l2Hash(k, 5, 3) - .5) * .1, z = hip * .6 + l2Hash(k, 6, 3) * h * .36, q = .008 + l2Hash(k, 7, 3) * .012; K.quad([P(.066, a - q, z + q), P(.066, a + q, z + q), P(.066, a + q, z - q), P(.066, a - q, z - q)], [0, 0, .1, 0, .1, .1, 0, .1], [c, s, 0], T.plain, [150, 28, 30]); }
  // 腕：r は、右手。振りかぶると上がる
  const arm = b.arm || 0, hand = {}; for (const e of [-1, 1]) { const q = -sw * e * .055, rt = e > 0, lift = rt ? arm : 0, by = e * (art ? .088 : wo ? .068 : .084), el2 = P(q * .5 + lift * .05, by + e * .008, sh - .1 + lift * .12), ha = rt && b.kind === 'boss' && b.paint ? P(.16, .05 + Math.sin(w.t * 5) * .04, sh + .02 + Math.cos(w.t * 3.7) * .04) : P(q + .03 + lift * .02, by, h * .44 + lift * (h * .62)); K.tube([P(0, by * .9, sh - .016), el2, ha], .0175, T.cloth, suit, 7, .02); K.lathe([ha[0], ha[1], ha[2] - .018], up, [[0, 0], [.013, .006], [.015, .02], [.008, .034], [0, .036]], T.plain, dk, 6); hand[e] = ha; }
  // 頭
  const hz = sh + .02; K.lathe(P(.002, 0, hz - .012), up, [[.017, 0], [.017, .028]], T.plain, dk, 8); K.lathe(P(.006, 0, hz + .01), up, [[0, 0], [.022, .007], [.034, .03], [.037, .052], [.033, .076], [.018, .092], [0, .096]], T.plain, dk, 11);
  if (wo) { K.lathe(P(-.004, 0, hz + .006), up, [[.036, 0], [.043, .04], [.041, .07], [.024, .097], [0, .102]], T.cloth, [22, 20, 24], 11); const q = .036, F2 = (l, z) => P(.0465, l, hz + z); K.quad([F2(-q, .086), F2(q, .086), F2(q, .014), F2(-q, .014)], [0, 0, .999, 0, .999, .999, 0, .999], [c, s, 0], T.smile, W3); const e = K.Q[K.Q.length - 1]; e.em = [1.5, 1.45, 1.35]; e.two = true; }
  if (art) { K.lathe(P(.006, 0, hz + .05), up, [[.034, 0], [.066, .004], [.064, .01], [.038, .014], [.036, .05], [.024, .056], [0, .054]], T.cloth, b.kind === 'boss' ? [66, 40, 42] : [40, 40, 44], 12); }
  if (b.kind === 'man') { if (b.umb) K.tube([P(.03, -.1, h * .47), P(.02, -.1, h * .43), P(0, -.1, .05)], .008, T.cloth, [30, 34, 52], 6); { const [hx, hy, hz2] = hand[1], m = (f, l, z) => [hx + c * f - s * l, hy + s * f + c * l, hz2 + z]; for (const [a, z, a2, z2] of [[-.06, -.13, .06, -.035]]) for (const l of [-.014, .014]) { K.quad([m(a, l, z2), m(a2, l, z2), m(a2, l, z), m(a, l, z)], [0, 0, .4, 0, .4, .3, 0, .3], [-s * Math.sign(l), c * Math.sign(l), 0], T.plain, [58, 42, 32]); K.Q[K.Q.length - 1].two = true; } K.quad([m(-.06, -.014, -.035), m(.06, -.014, -.035), m(.06, .014, -.035), m(-.06, .014, -.035)], [0, 0, .4, 0, .4, .1, 0, .1], up, T.plain, [66, 48, 36]); K.tube([m(-.02, 0, -.036), m(-.018, 0, -.008), m(.018, 0, -.008), m(.02, 0, -.036)], .004, T.plain, dk, 4); } }
  if (b.kind === 'boss') { K.tube([P(.03, -.05, sh), P(.05, .02, h * .62), P(.01, .1, hip + .01)], .006, T.cloth, [80, 66, 50], 4); const m = P(0, .1, hip - .04); K.lathe(m, up, [[0, 0], [.05, .002], [.052, .07], [.03, .078], [0, .08]], T.cloth, [92, 76, 56], 6); const q = hand[1]; K.lathe([q[0], q[1], q[2] + .01], up, [[.014, 0], [.014, .05], [.006, .056], [.006, .066], [0, .067]], T.steel, [168, 40, 40], 8); }
  if (b.kind === 'guard') { const q = hand[1], L = [c * (.5 - arm * .3), s * (.5 - arm * .3), arm > .3 ? 1 : -.5], n = Math.hypot(...L); K.tube([L.map((e, i) => q[i] - e / n * .05), L.map((e, i) => q[i] + e / n * .27)], .0085, T.rust, N43C.stl, 6); if (b.hook) K.tube([L.map((e, i) => q[i] + e / n * .27), L.map((e, i) => q[i] + e / n * .29 + (i === 2 ? .03 : 0))], .008, T.rust, N43C.stl, 5); }
  return K.Q;
}
// 廃材でできた案山子。腕を広げて立ち、b.arm で振りかぶる
function alScare(w, b, K, P, c, s) {
  const T = N43T, up = [0, 0, 1], a = b.arm || 0, sw = Math.sin(w.t * 1.1) * .008, wd = N43C.wood, box = (p, r, tx, col) => K.lathe(p, up, [[0, 0], [r, .001], [r * .9, r * 1.5], [0, r * 1.5 + .001]], tx, col, 4);
  K.tube([P(0, 0, 0), P(sw, 0, .56)], .022, T.ply, wd, 5); K.tube([P(.02, -.05, 0), P(sw * .4, -.01, .3)], .014, T.rust, N43C.stl, 5); K.tube([P(-.03, .06, 0), P(sw * .4, .01, .26)], .014, T.ply, [110, 84, 60], 5);
  for (const [z, l, r] of [[.24, .02, .06], [.31, -.015, .07], [.39, .012, .075]]) box(P(sw, l, z), r, z > .3 ? T.corr : T.ply, z > .35 ? N43C.stl : [120, 96, 74]);
  for (const e of [-1, 1]) { const up2 = e > 0 ? a : a * .4, y = e * (.27 - up2 * .06), z = .47 + up2 * .22; K.tube([P(sw, 0, .47), P(sw + up2 * .03, e * .14, .475 + up2 * .08), P(sw + up2 * .07, y, z)], .015, T.ply, wd, 5); for (let k = 0; k < 3; k++) K.tube([P(sw + up2 * .07, y, z), P(sw + up2 * .07 + .03, y + e * .05, z + (k - 1) * .03 - .02)], .005, T.rust, N43C.stl, 4); K.quad([P(sw, e * .07, .47), P(sw, e * .2, .475 + up2 * .1), P(sw - .01, e * .19, .31 + up2 * .1), P(sw - .01, e * .08, .27)], [0, 0, .4, 0, .4, .5, 0, .5], [c, s, 0], T.cloth, [92, 86, 76]); K.Q[K.Q.length - 1].two = true; }
  K.lathe(P(sw, 0, .545), up, [[0, 0], [.044, .006], [.056, .04], [.046, .088], [0, .098]], T.cloth, [168, 150, 118], 9); for (let k = 0; k < 4; k++) { const q = .78 + k * 1.571; K.quad([P(sw, 0, .67), P(sw + Math.cos(q) * .13, Math.sin(q) * .13, .605), P(sw + Math.cos(q + 1.571) * .13, Math.sin(q + 1.571) * .13, .605), P(sw, 0, .67)], [.5, 0, 0, .5, .5, .5, .5, 0], [0, 0, 1], T.corr, [88, 90, 94]); K.Q[K.Q.length - 1].two = true; }
  for (const e of [-1, 1]) K.lathe(P(sw + .05, e * .02, .595), [c, s, 0], [[.009, 0], [.008, .004], [0, .005]], T.plain, [14, 14, 14], 6); return K.Q;
}
function alCat(w, b, X, Y) {
  const c = Math.cos(b.a), s = Math.sin(b.a), T = N43T, K = l2Kit(w, [], () => 1), P = (f, l, z) => [X + c * f - s * l, Y + s * f + c * l, z], fur = [[176, 120, 70], [70, 70, 74], [206, 200, 190]][b.c || 0], v = b.v || 0, g = b.g || 0, h = b.sit ? .055 : .075, up = [0, 0, 1];
  const ball = (p0, p1, pr) => { const d = p1.map((e, i) => e - p0[i]), n = Math.hypot(...d); K.lathe(p0, d.map(e => e / n), pr.map(([r, t]) => [r, t * n]), T.cloth, fur, 9); }; ball(P(-.085, 0, h - (b.sit ? .014 : 0)), P(.065, 0, h + (b.sit ? .03 : .006)), [[0, 0], [.028, .1], [.034, .35], [.029, .7], [.022, .92], [0, 1]]);
  const hx = b.sit ? .07 : .095, hz = h + (b.sit ? .055 : .03); ball(P(hx - .026, 0, hz), P(hx + .03, 0, hz - .004), [[0, 0], [.022, .18], [.026, .45], [.017, .82], [0, 1]]); for (const e of [-1, 1]) { K.lathe(P(hx - .004, e * .015, hz + .017), up, [[.0095, 0], [0, .021]], T.cloth, fur, 4); K.lathe(P(hx + .02, e * .009, hz + .006), [c, s, 0], [[.0035, 0], [0, .003]], T.plain, [40, 60, 30], 5); }
  for (const [f, e, o] of [[.05, 1, 0], [.05, -1, 3.14], [-.06, 1, 3.14], [-.06, -1, 0]]) { const q = Math.sin(g + o) * .022 * v; K.tube([P(f, e * .016, h), P(f + q * .5, e * .016, h * .5), P(f + q, e * .016, .005)], .0085, T.cloth, fur, 5); } const tw = Math.sin(w.t * 2.2) * .02; K.tube([P(-.08, 0, h), P(-.13, tw * .5, h + .03), P(-.14, tw, h + .09)], .008, T.cloth, fur, 5, .02); return K.Q;
}
// 巨大な鳥。b.z 高さ・b.g 羽ばたき・b.pi 上下の傾き
function alBird(w, b, X, Y) {
  const c = Math.cos(b.a), s = Math.sin(b.a), T = N43T, K = l2Kit(w, [], () => 1), S = 1.5, P = (f, l, z) => [X + (c * f - s * l) * S, Y + (s * f + c * l) * S, b.z + (z + f * (b.pi || 0)) * S], bl = [22, 22, 28], f = Math.sin(b.g) * .16, d = [c, s, (b.pi || 0)], n = Math.hypot(...d);
  K.lathe(P(-.16, 0, 0), d.map(e => e / n), [[0, 0], [.05, .09], [.066, .22], [.045, .37], [.046, .44], [.02, .5], [.008, .585], [0, .59]], T.cloth, bl, 8);
  const q = (a, e, g, h) => { K.quad([a, e, g, h], [0, 0, .4, 0, .4, .4, 0, .4], [0, 0, 1], T.cloth, bl); K.Q[K.Q.length - 1].two = true; }; for (const e of [-1, 1]) { q(P(.09, e * .03, .02), P(.11, e * .2, .02 + f), P(-.07, e * .2, .02 + f), P(-.09, e * .03, .02)); q(P(.11, e * .2, .02 + f), P(.02, e * .42, .02 + f * 1.4), P(-.1, e * .36, .02 + f * 1.2), P(-.07, e * .2, .02 + f)); } q(P(-.14, .025, .01), P(-.3, .06, 0), P(-.3, -.06, 0), P(-.14, -.025, .01)); return K.Q;
}
function alPlane(w, o, X, Y) { const c = Math.cos(o.a), s = Math.sin(o.a), K = l2Kit(w, [], () => 1), S = .09, P = (f, l, z) => [X + (c * f - s * l) * S, Y + (s * f + c * l) * S, o.z + (z + f * (o.pi || 0)) * S]; for (const e of [-1, 1]) for (const [l, z] of [[.75, .16], [.06, -.3]]) { K.quad([P(1, 0, 0), P(-1, e * l, z), P(-1, 0, 0), P(1, 0, 0)], [0, 0, .1, .1, 0, .1, 0, 0], [0, 0, 1], N43T.plain, [236, 234, 226]); K.Q[K.Q.length - 1].two = true; } return K.Q; }
function alTile(w, o, X, Y) { const K = l2Kit(w, [], () => 1), c = Math.cos(o.r), s = Math.sin(o.r), t = [[-.09, -.07], [.09, -.07], [.09, .07], [-.09, .07]].map(([a, b]) => [X + a * c, Y + b, o.z + a * s]); K.quad(t, [0, 0, .5, 0, .5, .4, 0, .4], [0, 0, 1], N43T.wall[3], [118, 108, 104]); K.Q[0].two = true; return K.Q; }
