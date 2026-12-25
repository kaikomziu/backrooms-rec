// ---------- プラスチックのボールの描画（Level 421 と、その入口のボールプール） ----------
// ボールは 1 つずつ球として塗る。前後は dbuf で決めるので、並べ替えはいらない
// ・海：カメラのまわりだけ、決まった並び（jbHash）から毎回作る。どこまで泳いでも続き、同じ場所は同じ色
// ・手と懐中電灯：太さの変わる筒（jbCap）をつないで、なめらかな立体にする
const JB = { S: .037, SY: .037 * .866, R: .0212, COL: [[214, 40, 36], [34, 82, 210], [238, 190, 30], [40, 156, 66], [226, 226, 218]] };     // S：並びの間隔 / R：ボールの半径
const jbHash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; };
// 描く間だけ使う値：F 焦点距離 / hz 地平線 / eye 目の高さ / VL ライト / fr・fk 霧 / lit 点光源 [横, 上, 奥, 強さ, 色…]
const jbE = { F: 1, hz: 0, eye: 0, VL: 0, dx: 1, dy: 0, pl: 1, abs: .5, lit: [], fogK: 0 };
// 球を 1 つ塗る。l 横・u 上・d 奥（カメラから）。kind：0 ボール（継ぎ目とつや） 2 自分で光る
function jbDot(l, u, d, r, c0, c1, c2, amb, kind, seam) {
  const F = jbE.F, X = W / 2 + F * l / d, Y = jbE.hz - F * u / d, rr = F * r / d, RX = Math.max(.72, rr * Math.sqrt(1 + l * l / (d * d))), RY = Math.max(.72, rr * Math.sqrt(1 + u * u / (d * d)));
  if (X + RX < 0 || X - RX > W || Y + RY < 0 || Y - RY > H) return;
  const lk = jbE.VL ? jbE.VL * 1.75 / (1 + d * d * .3) * Math.exp(-d * jbE.abs) : 0, f = jbE.fogK ? Math.exp(-d * jbE.fogK) : 1, q0 = (1 - f) * FOG[0], q1 = (1 - f) * FOG[1], q2 = (1 - f) * FOG[2];
  let tx = 0, ty = 0, tz = 0, t0 = 0, t1 = 0, t2 = 0;
  for (const t of jbE.lit) { const a = t[0] - l, b = t[1] - u, c = t[2] - d, e = a * a + b * b + c * c; if (e > 2.2) continue; const k = t[3] / (1 + e * 26) * (1 - e / 2.2), n = Math.sqrt(e) + 1e-4; tx += a / n * k; ty += b / n * k; tz -= c / n * k; t0 += k * t[4]; t1 += k * t[5]; t2 += k * t[6]; }
  const tn = Math.hypot(tx, ty, tz); if (tn > 0) { tx /= tn; ty /= tn; tz /= tn; }
  const x0 = Math.max(0, Math.ceil(X - RX)), x1 = Math.min(W - 1, Math.floor(X + RX)), y0 = Math.max(0, Math.ceil(Y - RY)), y1 = Math.min(H - 1, Math.floor(Y + RY)), big = RY > 5, sc = Math.cos(seam), ss = Math.sin(seam);
  for (let y = y0; y <= y1; y++) {
    const v = (y - Y) / RY, v2 = v * v; for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
      const h = (x - X) / RX, q = h * h + v2; if (q > 1) continue; const nz = Math.sqrt(1 - q), dd = d - nz * r; if (dd >= dbuf[i]) continue; dbuf[i] = dd;
      if (kind === 2) { buf[i] = 0xff000000 | (TONE[Math.min(1023, c2 * (1 + nz) | 0)] << 16) | (TONE[Math.min(1023, c1 * (1 + nz) | 0)] << 8) | TONE[Math.min(1023, c0 * (1 + nz) | 0)]; continue; }
      let ao = .56 - v * .5; if (ao > 1) ao = 1; const lp = lk ? lk * SPOT_CV[i] : 0; let k = amb * (.35 + .65 * ao) + lp * (.18 + .82 * nz) * (.42 + .58 * ao), sp = 0, a = 0;
      if (tn > 0) { a = h * tx - v * ty + nz * tz; a = a > 0 ? .16 + .84 * a : .16 + .1 * a; a *= .45 + .55 * ao; }
      if (kind === 0) {
        if (big) { const m = h * sc + v * ss + nz * .22; if (m < .035 && m > -.035) k *= .82; }
        const e = (h + .27) * (h + .27) + (v + .42) * (v + .42); if (e < .06) sp = (1 - e / .06) * (lp * 150 + amb * 90); if (nz < .4) k *= .8 + nz * .5;
      }
      let R0 = c0 * (k + a * t0) + sp, G0 = c1 * (k + a * t1) + sp, B0 = c2 * (k + a * t2) + sp; if (f < 1) { R0 = R0 * f + q0; G0 = G0 * f + q1; B0 = B0 * f + q2; }
      buf[i] = 0xff000000 | (TONE[B0 > 1023 ? 1023 : B0 | 0] << 16) | (TONE[G0 > 1023 ? 1023 : G0 | 0] << 8) | TONE[R0 > 1023 ? 1023 : R0 | 0];
    }
  }
}
// 階層の中の位置で指定する
function jbAt(x, y, z, r, c, amb, kind = 0, seam = 0) { const a = x - cam.x, b = y - cam.y, d = a * jbE.dx + b * jbE.dy; if (d < r + .022) return; const l = b * jbE.dx - a * jbE.dy; if (Math.abs(l) > d * jbE.pl + r * 2) return; jbDot(l, z - jbE.eye, d, r, c[0], c[1], c[2], amb, kind, seam); }
// 太さの変わる筒（両端は丸い）。a・b：両端の位置 / ra・rb：太さ。筒の向きに沿ってなめらかに陰を付ける
function jbCap(a, b, ra, rb, c, amb) {
  const E = jbE, F = E.F, T = p => { const x = p[0] - cam.x, y = p[1] - cam.y; return [y * E.dx - x * E.dy, p[2] - E.eye, x * E.dx + y * E.dy]; }, A = T(a), B = T(b); if (A[2] < .05 || B[2] < .05) return;
  const x0 = W / 2 + F * A[0] / A[2], y0 = E.hz - F * A[1] / A[2], x1 = W / 2 + F * B[0] / B[2], y1 = E.hz - F * B[1] / B[2], r0 = Math.max(.7, F * ra / A[2]), r1 = Math.max(.7, F * rb / B[2]), ux = x1 - x0, uy = y1 - y0, uu = ux * ux + uy * uy + 1e-6;
  const X0 = Math.max(0, Math.ceil(Math.min(x0 - r0, x1 - r1))), X1 = Math.min(W - 1, Math.floor(Math.max(x0 + r0, x1 + r1))), Y0 = Math.max(0, Math.ceil(Math.min(y0 - r0, y1 - r1))), Y1 = Math.min(H - 1, Math.floor(Math.max(y0 + r0, y1 + r1))), D = (A[2] + B[2]) / 2, lk = E.VL ? E.VL * 1.75 / (1 + D * D * .3) * Math.exp(-D * E.abs) : 0;
  let tx = 0, ty = 0, tz = 0, t0 = 0, t1 = 0, t2 = 0; for (const t of E.lit) { const p = t[0] - A[0], q = t[1] - A[1], s = t[2] - A[2], e = p * p + q * q + s * s; if (e > 2.2) continue; const k = t[3] / (1 + e * 26) * (1 - e / 2.2), n = Math.sqrt(e) + 1e-4; tx += p / n * k; ty += q / n * k; tz -= s / n * k; t0 += k * t[4]; t1 += k * t[5]; t2 += k * t[6]; } const tn = Math.hypot(tx, ty, tz) || 1; tx /= tn; ty /= tn; tz /= tn;
  for (let y = Y0; y <= Y1; y++) for (let x = X0, i = y * W + X0; x <= X1; x++, i++) {
    const t = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / uu)), r = r0 + (r1 - r0) * t, h = (x - x0 - ux * t) / r, v = (y - y0 - uy * t) / r, q = h * h + v * v; if (q > 1) continue; const nz = Math.sqrt(1 - q), d = 1 / ((1 - t) / A[2] + t / B[2]) - nz * (ra + (rb - ra) * t); if (d >= dbuf[i]) continue; dbuf[i] = d;
    const ao = Math.min(1, .7 - v * .3), k = amb * (.4 + .6 * ao) + lk * SPOT_CV[i] * (.24 + .76 * nz) * (.5 + .5 * ao), m = Math.max(0, h * tx - v * ty + nz * tz) * .84 + .1;
    buf[i] = 0xff000000 | (TONE[Math.min(1023, c[2] * (k + m * t2)) | 0] << 16) | (TONE[Math.min(1023, c[1] * (k + m * t1)) | 0] << 8) | TONE[Math.min(1023, c[0] * (k + m * t0)) | 0];
  }
}
// 明かりのにじみ（足し算）
function jbGlow(x, y, z, r, c, k) {
  const a = x - cam.x, b = y - cam.y, d = a * jbE.dx + b * jbE.dy; if (d < .06) return; const l = b * jbE.dx - a * jbE.dy, X = W / 2 + jbE.F * l / d, Y = jbE.hz - jbE.F * (z - jbE.eye) / d, R = Math.min(W, jbE.F * r / d); if (X + R < 0 || X - R > W || Y + R < 0 || Y - R > H) return;
  for (let yy = Math.max(0, Math.ceil(Y - R)); yy < Math.min(H, Y + R); yy++) for (let xx = Math.max(0, Math.ceil(X - R)), i = yy * W + xx; xx < Math.min(W, X + R); xx++, i++) { const u = (xx - X) / R, v = (yy - Y) / R, q = 1 - u * u - v * v; if (q <= 0 || dbuf[i] < d - .25) continue; const g = q * q * q * k, p = buf[i]; buf[i] = 0xff000000 | (Math.min(255, (p >> 16 & 255) + c[2] * g) << 16) | (Math.min(255, (p >> 8 & 255) + c[1] * g) << 8) | Math.min(255, (p & 255) + c[0] * g); }
}

// ================= ボールの海（Level 421） =================
// (px, py) を中心に、半径 R の中のボールを描く。skip：カメラからこの距離までは描いてあるので飛ばす
function jbSea(w, px, py, R, skip, amb0) {
  const { S, SY } = JB, { dx: dX, dy: dY, pl } = jbE, cx = cam.x, cy = cam.y, R2 = R * R, sk = skip * skip, tm = w.t, jig = w.jig, bow = w.bow, bx = w.bx, by = w.by;
  for (let layer = 0; layer < 2; layer++) {
    const o = layer * .5, zl = layer * -.03, lim = layer ? 1.25 : 1e9; for (let j = Math.floor((py - R) / SY); j <= (py + R) / SY; j++) {
      const Y = (j + o * .66) * SY, wy = Y - py, hw = R2 - wy * wy; if (hw <= 0) continue; const hx = Math.sqrt(hw), off = ((j & 1) * .5 + o) * S, b = Y - cy;
      for (let i = Math.floor((px - hx - off) / S); i <= (px + hx - off) / S; i++) {
        let a = i * S + off - cx, d = a * dX + b * dY; if (d < .02 || d > lim) continue; let l = b * dX - a * dY; if (Math.abs(l) > d * pl + .05) continue; const q2 = a * a + b * b; if (q2 < sk) continue;
        const h = jbHash(i + layer * 7919, j), j1 = ((h & 255) / 255 - .5) * S * .42, j2 = ((h >>> 8 & 255) / 255 - .5) * S * .42, q = Math.sqrt(q2); let x = i * S + off + j1, y = Y + j2, z = jbZ(w, x, y) + zl + ((h >>> 16 & 255) / 255 - .5) * .017;
        if (q < .9) { const n = Math.exp(-q * 4.5); if (jig > .01) z += jig * .02 * n * Math.sin(tm * 8 + (h & 63)); if (bow > .01) { const e = q - .24; z += bow * .055 * Math.exp(-e * e * 55) * Math.max(0, (a * bx + b * by) / (q + .001)); } if (q < .1) { const m = .1 / (q + .001); x = cx + a * m; y = cy + b * m; } }
        a = x - cx; const c2 = y - cy; d = a * dX + c2 * dY; if (d < .05) continue; l = c2 * dX - a * dY; const c = JB.COL[jbPick(w, h, x, y)]; jbDot(l, z - jbE.eye, d, JB.R * (.95 + (h >>> 24) / 2550), c[0], c[1], c[2], amb0 * Math.exp(-q * 1.5) * (layer ? .5 : 1), 0, h % 63 / 10);
      }
    }
  }
}
function renderBalls(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL) {
  buf.fill(0xff000000); dbuf.fill(1e9); zbuf.fill(1e9); const E = jbE; E.F = F; E.hz = horizon; E.eye = eye; E.VL = VL; E.dx = dirX; E.dy = dirY; E.pl = Math.hypot(plX, plY); E.abs = .42; E.fogK = 0; E.lit.length = 0;
  if (w.fall) return jbFall(w, w.fall);
  const R = LDM ? 3 : 4.6, cx = cam.x, cy = cam.y, T = w.torches.filter(t => Math.hypot(t.x - cx, t.y - cy) < 13);
  for (const t of T) { const a = t.x + Math.cos(t.a) * .07 - cx, b = t.y + Math.sin(t.a) * .07 - cy, fl = t.k * (.92 + .08 * Math.sin(w.t * 11 + t.a * 9)); E.lit.push([b * dirX - a * dirY, jbZ(w, t.x, t.y) + .085 - eye, a * dirX + b * dirY, 3.4 * fl, 1.05, .98, .8]); }
  jbSea(w, cx, cy, R, 0, .13); for (const t of T) if (Math.hypot(t.x - cx, t.y - cy) > R - 1) jbSea(w, t.x, t.y, 1.05, R, 0);
  for (const t of T) { const z = jbZ(w, t.x, t.y) + .03, c = Math.cos(t.a), s = Math.sin(t.a); const q = (k, u = 0) => [t.x + c * k, t.y + s * k, z + .02 + k * .18 + u]; jbCap(q(-.06), q(.026), .0125, .0125, t.col, .12); jbCap(q(-.063), q(-.056), .0135, .0135, [36, 36, 38], .12); jbCap(q(.026), q(.045), .0135, .0185, [70, 72, 76], .12); jbCap(q(-.004, .0125), q(.006, .0125), .004, .004, [30, 30, 32], .12); jbAt(t.x + c * .05, t.y + s * .05, z + .029, .0165, [250, 240, 205], 0, 2); jbGlow(t.x + c * .07, t.y + s * .07, z + .03, .34, [255, 236, 190], .34 * t.k); }
  for (const f of w.fx) jbAt(f.x, f.y, f.z, JB.R, JB.COL[f.c], .13, 0, f.t * 5);
  for (const h of w.hands) jbHand(w, h);
}
// 落ちていく間：まわりのすべてがボール。w.fall = { z 落ちた距離, only 色（同じ色の塊を抜けるとき）, k 明るさ }
function jbFall(w, f) {
  const G = .046, n = LDM ? 9 : 12, z0 = Math.floor(f.z / G), E = jbE, { dx, dy } = E; const VL = E.VL; E.VL = VL * f.k; for (let c = -n; c <= n; c++) for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const k = c - z0, h = jbHash(i + k * 131, j * 17 + k * 7), a = (i + (h & 255) / 255 * .8 - .4 + (k & 1) * .5) * G, b = (j + (h >>> 8 & 255) / 255 * .8 - .4) * G, z = (c + f.z / G - z0 + (h >>> 16 & 255) / 255 * .8 - .4) * G, q = Math.sqrt(a * a + b * b + z * z); if (q < .1 || q > n * G) continue;
    const d = a * dx + b * dy; if (d < .05) continue; const l = b * dx - a * dy; if (Math.abs(l) > d * E.pl + .04) continue; const p = JB.COL[f.only >= 0 ? f.only : (h >>> 5) % 5]; jbDot(l, z, d, JB.R, p[0], p[1], p[2], (.12 + (f.glow || 0)) * f.k * Math.exp(-q * 3.2), 0, h % 63 / 10);
  }
  E.VL = VL; for (const h of w.hands) jbHand(w, h, f.z);
}
// 冷たい手：前腕・手のひら・5 本の指を、なめらかな筒でつなぐ。h：{ x, y, a 指の向き, u 出ぐあい 0〜1, g 握りぐあい 0〜1, s 大きさ, m 左右 }
const JB_SKIN = [150, 142, 134], JB_NAIL = [178, 164, 156];
function jbHand(w, h, fall = 0) {
  if (h.u < .02) return; const s = h.s, cs = Math.cos(h.a), sn = Math.sin(h.a), z0 = (fall ? cam.h - .1 : jbZ(w, h.x, h.y)) - .1 + h.u * .13, tw = Math.sin(w.t * 1.7 + h.a * 5) * .003;
  // f 前・r 横・z 上（手の向きに合わせた位置）
  const P = (f, r, z) => [h.x + (cs * f - sn * r * h.m) * s, h.y + (sn * f + cs * r * h.m) * s, z0 + z * s + tw], cap = (a, b, ra, rb, c = JB_SKIN) => jbCap(a, b, ra * s, rb * s, c, .16);
  cap(P(-.024, 0, -.13), P(-.006, 0, -.006), .0165, .0118); cap(P(-.006, 0, -.006), P(-.001, 0, .006), .0118, .0125);           // 前腕と手首
  const p0 = 1.12 - h.g * .4, f1 = Math.cos(p0) * .04, z1 = Math.sin(p0) * .04, L = [.039, .044, .041, .031];
  for (let n = 0; n < 4; n++) {                                                             // 手のひらから、4 本の指へ
    const r = (n - 1.5) * .0128; cap(P(0, r * .55, .004), P(f1, r, z1), .0112, .0092); if (n) cap(P(f1, r - .0128, z1), P(f1, r, z1), .0092, .0092);
    let f = f1, z = z1, p = p0 - .12 - h.g * .3 + n * .03, sp = r; for (let g = 0; g < 3; g++) { const len = L[n] * [.46, .3, .24][g], q = P(f, sp, z); f += Math.cos(p) * len; z += Math.sin(p) * len; sp += r * .1; cap(q, P(f, sp, z), [.0074, .0066, .006][g], [.0066, .006, .0052][g]); if (g === 2) cap(P(f - Math.cos(p) * .005 - Math.sin(p) * .0022, sp, z - Math.sin(p) * .005 + Math.cos(p) * .0022), P(f - Math.sin(p) * .002, sp, z + Math.cos(p) * .002), .0038, .0034, JB_NAIL); p -= .3 + h.g * .62; }
  }
  const t0 = P(.002, .014, .008), t1 = P(.014, .031, .021 - h.g * .006), t2 = P(.027 + h.g * .004, .036 - h.g * .012, .031 - h.g * .012); cap(t0, t1, .0105, .0082); cap(t1, t2, .0082, .0062);      // 親指
}

// ================= 入口のボールプール（Level 0・Level 3） =================
// w.jbPits：{ x0, y0, x1, y1, z 水面の高さ, d 深さの見た目, loose こぼれたボール [[x, y, 色]] }
function jbPitsDraw(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const E = jbE; E.F = F; E.hz = horizon; E.eye = eye; E.VL = VL; E.dx = dirX; E.dy = dirY; E.pl = Math.hypot(plX, plY); E.abs = 0; E.fogK = fogK; E.lit.length = 0; const { S, SY, COL } = JB;
  for (const p of w.jbPits) {
    const mx = (p.x0 + p.x1) / 2, my = (p.y0 + p.y1) / 2, a = mx - cam.x, b = my - cam.y, D = Math.hypot(a, b), d = a * dirX + b * dirY; if (D > 14 || d < -1.4 || Math.abs(b * dirX - a * dirY) > Math.max(0, d) * E.pl + 2) continue; const L = sampleL(w, w.lmap, mx, my) * LL * .95 + .03;
    for (let layer = 0; layer < (D < 4 ? 2 : 1); layer++) for (let j = 0, y; (y = p.y0 + JB.R + (j + layer * .4) * SY) < p.y1 - JB.R * .8; j++) for (let i = 0, x; (x = p.x0 + JB.R + (i + (j & 1) * .5 + layer * .5) * S) < p.x1 - JB.R * .8; i++) { const h = jbHash(i + 31 + layer * 977, j + 77); jbAt(x + ((h & 255) / 255 - .5) * .01, y + ((h >>> 8 & 255) / 255 - .5) * .01, p.z - layer * .03 + ((h >>> 16 & 255) / 255 - .5) * .022 + (p.dip ? -.09 * p.dip * Math.exp(-((x - mx) ** 2 + (y - my) ** 2) * 9) : 0), JB.R, COL[(h >>> 5) % 5], layer ? L * .5 : L, 0, h % 63 / 10); }
    for (const q of p.loose) jbAt(q[0], q[1], JB.R, JB.R, COL[q[2]], L * .9, 0, q[0] * 9);
  }
}
