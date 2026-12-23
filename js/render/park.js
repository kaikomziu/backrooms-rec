// ---------- Level ??? η（見覚えのある遊園地）の描画 ----------
// 順番：空と地面 → 面でできた物・木（近い順） → 線でできた物（骨組み・スポーク・線路。遠い順に、背景へ重ねる）
// 骨組みは pkLine で描く。画素より細い線は、そのぶん薄く重ねるので、細いスポークが何本も重なって見える
const PK_FAR = 158, pkBack = [];
function pkLine(ax, ay, az, bx, by, bz, hw, col, env, fd = 1) {
  const { dirX, dirY, F, horizon, eye, VL } = env, cx = cam.x, cy = cam.y, N = .07; let la = (ay - cy) * dirX - (ax - cx) * dirY, da = (ax - cx) * dirX + (ay - cy) * dirY, lb = (by - cy) * dirX - (bx - cx) * dirY, db = (bx - cx) * dirX + (by - cy) * dirY;
  if (da < N && db < N) return; if (da < N) { const t = (N - da) / (db - da); la += (lb - la) * t; az += (bz - az) * t; da = N; } else if (db < N) { const t = (N - db) / (da - db); lb += (la - lb) * t; bz += (az - bz) * t; db = N; }
  let ia = 1 / da, ib = 1 / db, X0 = W / 2 + F * la * ia, X1 = W / 2 + F * lb * ib, Y0 = horizon + F * (eye - az) * ia, Y1 = horizon + F * (eye - bz) * ib; const wm = hw * F * Math.max(ia, ib) + 1;
  if (X0 < -wm && X1 < -wm || X0 > W + wm && X1 > W + wm || Y0 < -wm && Y1 < -wm || Y0 > H + wm && Y1 > H + wm) return;
  const st = Math.abs(Y1 - Y0) > Math.abs(X1 - X0); let m0 = st ? Y0 : X0, m1 = st ? Y1 : X1, c0 = st ? X0 : Y0, c1 = st ? X1 : Y1; if (m0 > m1) { let q = m0; m0 = m1; m1 = q; q = c0; c0 = c1; c1 = q; q = ia; ia = ib; ib = q; }
  const len = Math.max(.001, m1 - m0), s = (c1 - c0) / len, sq = Math.sqrt(1 + s * s), MM = st ? H : W, CM = st ? W : H, A = Math.max(0, Math.ceil(m0 - .3)), B = Math.min(MM - 1, Math.floor(m1 + .3));
  for (let m = A; m <= B; m++) {
    const t = Math.max(0, Math.min(1, (m - m0) / len)), iz = ia + (ib - ia) * t, z = 1 / iz, c = c0 + (c1 - c0) * t; let w = hw * F * iz * sq, al = fd; if (w < .5) { al *= w * 2; w = .5; }
    const lo = Math.max(0, Math.ceil(c - w - .5)), hi = Math.min(CM - 1, Math.floor(c + w + .5)); if (lo > hi) continue; const f = sbExp[z < 63 ? z * 16 | 0 : 1023] * (z < 63 ? 1 : Math.exp((63.9 - z) * env.fk)), q = 1 - f, iw = 1 / w, sh = w > 1.2;
    for (let n = lo; n <= hi; n++) {
      const d = n - c; let k = w + .5 - Math.abs(d); if (k <= 0) continue; if (k > 1) k = 1; k *= al; const i = st ? m * W + n : n * W + m; if (z >= dbuf[i]) continue;
      let l = .92; if (sh) { const u = d * iw; l = 1.12 - .5 * (u + .35) * (u + .35); } if (VL) l += VL * 1.35 / (1 + z * z * .16) * SPOT[i];
      const v = buf[i], r = col[0] * l * f + FOG[0] * q, g = col[1] * l * f + FOG[1] * q, b = col[2] * l * f + FOG[2] * q, e = 1 - k;
      buf[i] = 0xff000000 | (((v >> 16 & 255) * e + TONE[b > 1023 ? 1023 : b | 0] * k) << 16) | (((v >> 8 & 255) * e + TONE[g > 1023 ? 1023 : g | 0] * k) << 8) | ((v & 255) * e + TONE[r > 1023 ? 1023 : r | 0] * k); if (k > .55) dbuf[i] = z;
    }
  }
}
// 原点のまわりに作った面を、(x, y, z) に置き、rot だけ回して描く（カメラのほうを逆に動かす）
function pkDraw(q, x, y, z, rot, env) {
  const X = cam.x, Y = cam.y, c = Math.cos(rot), s = Math.sin(rot), dx = X - x, dy = Y - y; cam.x = dx * c + dy * s; cam.y = -dx * s + dy * c;
  sbQuads(q, { ...env, dirX: env.dirX * c + env.dirY * s, dirY: -env.dirX * s + env.dirY * c, eye: env.eye - z }); cam.x = X; cam.y = Y;
}
function renderPark(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL) {
  // 高い所にいるほど（up）、霧を薄く、物を遠くまで描く。ゴンドラから園内を見渡せるように
  const up = Math.max(0, Math.min(1, (eye - 2) / 16));
  const P = PK.P, cx = cam.x, cy = cam.y, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), fk = w.fogK * (1 - .56 * up), env = { dirX, dirY, F, horizon, eye, VL, far: 100 + 70 * up, fk }; FOG[0] = 196; FOG[1] = 212; FOG[2] = 214;
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fk); zbuf.fill(1e9); for (let y = 0; y < H; y++) { foR[y] = FOG[0]; foG[y] = FOG[1]; foB[y] = FOG[2]; }
  pkSkyDraw(env, plX, plY); pkGround(w, env, plX, plY);
  const near = (v, c) => v + P * Math.round((c - v) / P), see = (x, y, r, lim) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; return dx * dx + dy * dy < (lim + r) ** 2 && z > -r && Math.abs(dy * dirX - dx * dirY) < Math.max(0, z) * pl + r * half ? z : -999; };
  const add = (d, f) => foVis.push([d, f]), back = (d, f) => pkBack.push([d, f]); foVis.length = 0; pkBack.length = 0; const tm = w.t, lod = LDM ? .7 : 1;
  // ---- 動かない物 ----
  for (const t of w.items) { const x = near(t.x, cx), y = near(t.y, cy), d = Math.hypot(x - cx, y - cy); if (see(x, y, t.r, (t.far || 60) * lod * (1 + 1.4 * up)) > -900) add(d - t.r * .7, x === t.x && y === t.y ? () => sbQuads(t.q, env) : () => { const X = cam.x, Y = cam.y; cam.x += t.x - x; cam.y += t.y - y; sbQuads(t.q, env); cam.x = X; cam.y = Y; }); }
  // ---- 木 ----
  for (const t of w.trees) {
    const x = near(t.x, cx), y = near(t.y, cy), far = (92 + 62 * up) * lod, z = see(x, y, t.wd, far); if (z < .3) continue; const d = Math.hypot(x - cx, y - cy), g = Math.min(1, (far - d) / 12); if (g <= .02) continue; const st = d > 88 ? 4 : d > 42 ? 2 : 1, sw = Math.sin(tm * .7 + t.x) * .012;
    add(d - t.wd, () => { for (let k = 0; k < t.f.length; k += st) { const f = t.f[k], X = x + f[0] - cx, Y = y + f[1] - cy, dd = X * dirX + Y * dirY; if (dd < .25) continue; const s = f[3] * 2.1 * (st > 2 ? 1.6 : st > 1 ? 1.25 : 1) * g, l = f[5]; foCard(PKB.leaf[f[4]], dd, Y * dirX - X * dirY + sw * f[2], f[2] * g - s / 2, s, s, [l * 1.02, l, l * .98], env, k & 1); } }); back(d, () => pkLine(x, y, 0, x, y, t.h * .6 * g, .07, [70, 60, 54], env));
  }
  // ---- 回る遊具 ----
  for (const o of w.spin) { const x = near(o.x, cx), y = near(o.y, cy), d = Math.hypot(x - cx, y - cy); if (see(x, y, o.r + 1, (62 + 60 * up) * lod) < -900) continue; pkSpin(o, x, y, d, env, tm, add, back); }
  if (w.gym) { const x = near(w.gym.x, cx), y = near(w.gym.y, cy), d = Math.hypot(x - cx, y - cy); if (see(x, y, 1.2, 50) > -900) back(d, () => { const c = [92, 168, 170], e = [228, 194, 104]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = -.75 + i * .5, b = -.75 + j * .5; pkLine(x + a, y + b, 0, x + a, y + b, i % 3 && j % 3 ? 1.45 : 1.1, .018, c, env); pkLine(x - .75, y + a, .28 + j * .27, x + .75, y + a, .28 + j * .27, .015, e, env); pkLine(x + a, y - .75, .28 + j * .27, x + a, y + .75, .28 + j * .27, .015, e, env); } }); }
  // ---- 街灯・時計の針 ----
  for (const o of w.lamps) { const x = near(o.x, cx), y = near(o.y, cy), d = Math.hypot(x - cx, y - cy); if (see(x, y, 1.2, (80 + 40 * up) * lod) < -900) continue; const c = [128, 136, 140], u = Math.cos(o.a), v = Math.sin(o.a); back(d, () => { pkLine(x, y, 0, x, y, 3.1, .04, c, env); pkLine(x, y, 0, x, y, .4, .07, c, env); for (const s of [-1, 1]) { pkLine(x, y, 2.98, x + u * s * .5, y + v * s * .5, 3.1, .024, c, env); pkLine(x + u * s * .45, y + v * s * .45, 3.1, x + u * s * .95, y + v * s * .95, 3.13, .06, [176, 184, 186], env); } }); }
  { const x = near(PK.P + 100, cx), y = near(PK.P + 112, cy), d = Math.hypot(x - cx, y - cy); if (d < 60 && see(x, y, 1, 60) > -900) back(d - .6, () => pkClock(w, x, y, env)); }
  // ---- 観覧車（端のほうは、空に溶けるように薄くする） ----
  for (const o of w.wheels) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const x = o.x + i * P, y = o.y + j * P, d = Math.hypot(x - cx, y - cy), far = PK_FAR * (LDM ? .8 : 1); if (d > far + 14 || see(x, y, o.R + 2, far + 14) < -900) continue; pkWheel(w, o, x, y, d, Math.min(1, (far + 14 - d) / 40), env, add, back); }
  // ---- コースター ----
  pkCoaster(w, env, add, back, near, see);
  // ---- 紫の花・草・家族の幻 ----
  if (w.purple > .01) pkFlowers(w, (x, y, g, h) => { const X = near(x, cx), Y = near(y, cy), d = Math.hypot(X - cx, Y - cy); if (see(X, Y, .3, 30) < .2) return; back(d, () => pkFlower(X, Y, g * w.purple, h, d, env)); });
  if (!LDM) { const G = .6, FR = 7, n = 12, bx = Math.floor(cx / G), by = Math.floor(cy / G); if (eye < 3) for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = bx + i, Y = by + j, x = (X + l9Hash(X, Y, 41)) * G, y = (Y + l9Hash(X, Y, 42)) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, lat = dy * dirX - dx * dirY; if (z < .4 || z > FR || Math.abs(lat) > z * pl + .3 || l9Hash(X, Y, 45) < .3 || w.pav[((y * PK.K) & 1023) << 10 | (x * PK.K) & 1023] > 60 || w.wet[((y * PK.K) & 1023) << 10 | (x * PK.K) & 1023] > 90) continue; const s = (.07 + l9Hash(X, Y, 43) * .13) * Math.min(1, (FR - z) * .7), c = .85 + l9Hash(X, Y, 46) * .3; add(z, () => foCard(PKB.grass[(l9Hash(X, Y, 44) * 3) | 0], z, lat + Math.sin(tm * 1.7 + X) * s * .08, -.01, s, s * 1.7, [c, c, c], env, X & 1)); } }
  if (w.folk) for (const p of w.folk) { const x = near(p.x, cx), y = near(p.y, cy), d = Math.hypot(x - cx, y - cy); if (see(x, y, .5, 50) > -900) add(d, () => { kpShadow(x, y, .01, .14, .4 * p.k, env); if (p.k > .9 || (tm * 24 | 0) % 3 < p.k * 3) pkDraw(p.q, x, y, 0, Math.atan2(cy - y, cx - x) + Math.PI / 2, env); }); }
  foVis.sort((a, b) => a[0] - b[0]); for (const v of foVis) v[1](); pkBack.sort((a, b) => b[0] - a[0]); for (const v of pkBack) v[1]();
}

// ---------- 観覧車 ----------
function pkWheel(w, o, x, y, d, fd, env, add, back) {
  const { R, N, hub, ax, ay, tx, ty, rot } = o, st = o.kind === 'plain' ? [88, 78, 84] : o.col.map(v => v * .55 + 34), lt = o.kind === 'plain' ? [104, 90, 92] : o.col.map(v => v * .5 + 62), leg = o.kind === 'plain' ? [58, 78, 86] : o.col.map(v => v * .4 + 44), Y = o.big ? .62 : .54, r1 = R - .2, r2 = R - (o.big ? 1.5 : 1), M = o.big ? N : N * 2, pt = (th, r, a) => [x + tx * Math.cos(th) * r + ax * a, y + ty * Math.cos(th) * r + ay * a, hub + Math.sin(th) * r];
  const thin = w.ride && w.ride.o === o ? .55 : 1, ln = (p, q, h, c) => pkLine(p[0], p[1], p[2], q[0], q[1], q[2], h * thin, c, env, fd);   // 乗っている観覧車の骨組みは、景色をふさがないように細くする
  add(d - 1, () => { if (d < 90) pkDraw(o.hq, x, y, hub, 0, env); });
  // 支柱：左右から、はしごのような太い足が 4 本
  const sd = (cam.x - x) * ax + (cam.y - y) * ay > 0 ? 1 : -1, legs = s => { const e = o.big ? 1.7 : 1, y1 = o.leg[1] * s; for (const q of [-1, 1]) { const A = [0, s * 1.3, hub], f = (k, n) => { const X = q * (o.leg[0] + n * e) * k, yy = s * 1.3 + (y1 - s * 1.3) * k; return [x + tx * X + ax * yy, y + ty * X + ay * yy, hub * (1 - k)]; }; for (const n of [0, 1]) ln(f(0, n), f(1, n), o.big ? .2 : .11, leg); for (let k = 2; k < 8; k++) ln(f(k / 8, 0), f((k + (k & 1 ? .8 : 0)) / 8, 1), .05, leg); } ln([x + tx * -o.leg[0] * .5 + ax * (s * 1.3 + (y1 - s * 1.3) * .5), y + ty * -o.leg[0] * .5 + ay * (s * 1.3 + (y1 - s * 1.3) * .5), hub * .5], [x + tx * o.leg[0] * .5 + ax * (s * 1.3 + (y1 - s * 1.3) * .5), y + ty * o.leg[0] * .5 + ay * (s * 1.3 + (y1 - s * 1.3) * .5), hub * .5], .07, leg); };
  back(d + 2, () => legs(-sd)); back(d - 2, () => legs(sd));
  // 輪とスポーク：手前と奥の 2 枚。スポークは軸のまわりから少しずらして張るので、交差して見える
  back(d, () => {
    const lod = d > 95 || LDM, hr = o.big ? .8 : .5, sw = o.big ? .042 : .03;
    for (const s of [-sd, sd]) {
      let a = pt(rot, r1, Y * s), b = pt(rot, r2, Y * s);
      for (let k = 0; k < M; k++) { const t1 = rot + (k + 1) / M * 6.2832, a1 = pt(t1, r1, Y * s), b1 = pt(t1, r2, Y * s); ln(a, a1, o.big ? .085 : .06, st); ln(b, b1, o.big ? .05 : .04, st); if (!lod) ln(k & 1 ? a : b, k & 1 ? b1 : a1, .026, lt); if (!lod || k % 2 === 0) { const h = t1 + (k & 1 ? 1.1 : -1.1); ln(pt(h, hr, 1.15 * s), b1, sw, lt); if (k % 4 === 0) ln(pt(t1, hr, 1.15 * s), a1, sw * 1.5, st); } a = a1; b = b1; }
    }
    if (d < 70) for (let k = 0; k < N; k++) { const t = rot + k / N * 6.2832; ln(pt(t, r1, -Y), pt(t, r1, Y), .035, st); ln(pt(t, R, -.1), pt(t, r1, -Y), .03, st); ln(pt(t, R, .1), pt(t, r1, Y), .03, st); }
  });
  // ゴンドラ：いつもまっすぐ下がっている
  for (let k = 0; k < N; k++) {
    const p = pt(rot + k / N * 6.2832, R, 0), dx = p[0] - cam.x, dy = p[1] - cam.y, z = dx * env.dirX + dy * env.dirY, dd = Math.hypot(dx, dy, p[2] - env.eye), mine = w.ride && w.ride.o === o && w.ride.i === k; if (z < -1) continue;
    const c = o.kind === 'plain' ? [58, 48, 56] : o.col.map(v => v * .72 + 8);
    if (dd < (LDM ? 13 : 22) || mine) { add(mine ? 0 : dd - .5, () => pkDraw(o.gq, p[0], p[1], p[2], 0, env)); back(dd, () => { for (let j = 0; j < 8; j++) { const a = j / 8 * 6.2832 + o.a - Math.PI / 2, X = p[0] + Math.cos(a) * .455, Y0 = p[1] + Math.sin(a) * .455; pkLine(X, Y0, p[2] - .82, X, Y0, p[2] - .3, .016, c, env); } pkLine(p[0], p[1], p[2] - .1, p[0], p[1], p[2], .05, c, env); }); }
    else back(dd, () => { pkLine(p[0], p[1], p[2] - 1.22, p[0], p[1], p[2] - .84, .44, c, env, fd); pkLine(p[0], p[1], p[2] - .84, p[0], p[1], p[2] - .34, .36, c.map(v => v * .55), env, fd * .8); pkLine(p[0], p[1], p[2] - .34, p[0], p[1], p[2] - .12, .42, c, env, fd); });
  }
}

// ---------- 回る遊具 ----------
function pkSpin(o, x, y, d, env, t, add, back) {
  const r = t * o.sp;
  if (o.type === 'swing') { for (const s of [-1, 1]) { const g = Math.sin(t * 1.9 + s) * (s > 0 ? .42 : .1), X = x + s * .48, Y = y + Math.sin(g) * .85, Z = 1.1 - Math.cos(g) * .85; add(d, () => pkDraw(o.hq, X, Y, Z, 0, env)); back(d, () => { for (const e of [-.15, .15]) pkLine(X + e, y, 1.1, X + e, Y, Z, .008, [90, 90, 96], env); }); } return; }
  add(d - 1, () => pkDraw(o.q, x, y, 0, r, env));
  if (o.type === 'horse') for (let k = 0; k < 12; k++) { const a = r + k / 12 * 6.2832, q = k & 1 ? 2.75 : 1.85, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, z = .16 + Math.sin(t * 1.5 + k * 2.1) * .11; add(Math.hypot(X - cam.x, Y - cam.y), () => pkDraw(o.hq, X, Y, z, a + Math.PI / 2, env)); back(d, () => pkLine(X, Y, .1, X, Y, 1.7, .018, [214, 186, 110], env)); }
  if (o.type === 'cup') for (let k = 0; k < 6; k++) { const a = r + k / 6 * 6.2832, X = x + Math.cos(a) * 2.05, Y = y + Math.sin(a) * 2.05; add(Math.hypot(X - cam.x, Y - cam.y), () => pkDraw(o.hq, X, Y, .08, t * (k & 1 ? .9 : -.7) + k, env)); }
  if (o.type === 'chair') for (let k = 0; k < 16; k++) { const a = r + k / 16 * 6.2832, c = Math.cos(a), s = Math.sin(a), X = x + c * 3.15, Y = y + s * 3.15; add(Math.hypot(X - cam.x, Y - cam.y), () => pkDraw(o.hq, X, Y, 1.55, a, env)); back(d, () => { for (const e of [-.09, .09]) pkLine(x + c * 2.2 - s * e, y + s * 2.2 + c * e, 3.7, X - s * e, Y + c * e, 1.56, .008, [96, 96, 102], env); }); }
}
function pkClock(w, x, y, env) {   // 針：w.clock は 12 時までの残り（秒）。ふだんは 11 時 58 分で止まっている
  const v = w.clock || 120, m = -v / 3600 * 6.2832, h = -v / 43200 * 6.2832, s = -v / 60 * 6.2832;
  for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { if ((cam.x - x) * a + (cam.y - y) * b < .5) continue; const X = x + a * .545, Y = y + b * .545, u = -b, q = a, hand = (t, l, wd, c) => pkLine(X, Y, 2.78, X + u * Math.sin(t) * l, Y + q * Math.sin(t) * l, 2.78 + Math.cos(t) * l, wd, c, env); hand(h, .2, .022, [40, 40, 46]); hand(m, .31, .015, [40, 40, 46]); if (w.clock) hand(s, .33, .007, [190, 40, 36]); }
}

// ---------- コースター ----------
function pkCoaster(w, env, add, back, near, see) {
  const T = w.trk, P = PK.P, N = T.N, far = LDM ? 72 : 108, cx = cam.x, cy = cam.y, C = [206, 92, 84], S = [170, 172, 174], pos = (i) => T.p[((i % N) + N) % N];
  for (let i = 0; i < N; i += 4) {
    const p = pos(i), x = near(p[0], cx), y = near(p[1], cy), d = Math.hypot(x - cx, y - cy); if (d > far || see(x, y, 1.6, far) < -900) continue;
    const q = pos(i + 4), dx = q[0] - p[0] - P * Math.round((q[0] - p[0]) / P), x1 = x + dx, y1 = y + q[1] - p[1], a = p[3], b = q[3], fd = Math.min(1, (far - d) / 25);
    back(d, () => {
      const g = .3; for (const s of [-1, 1]) pkLine(x - Math.sin(a) * g * s, y + Math.cos(a) * g * s, p[2], x1 - Math.sin(b) * g * s, y1 + Math.cos(b) * g * s, q[2], .035, C, env, fd); pkLine(x, y, p[2] - .22, x1, y1, q[2] - .22, .075, C, env, fd);
      if (d < 34) for (let k = 0; k < 4; k += 2) { const e = pos(i + k), X = x + e[0] - p[0] - P * Math.round((e[0] - p[0]) / P), Y = y + e[1] - p[1], c = Math.cos(e[3]) * g, s = Math.sin(e[3]) * g; pkLine(X - s, Y + c, e[2] - .02, X, Y, e[2] - .22, .02, C, env, fd); pkLine(X + s, Y - c, e[2] - .02, X, Y, e[2] - .22, .02, C, env, fd); }
    });
  }
  for (const i of w.cols) { const p = pos(i), x = near(p[0], cx), y = near(p[1], cy), d = Math.hypot(x - cx, y - cy); if (d > far || see(x, y, 1.6, far) < -900) continue; const u = -Math.sin(p[3]), v = Math.cos(p[3]), h = p[2] - .28, e = .25 + h * .13, fd = Math.min(1, (far - d) / 25); back(d, () => { for (const s of [-1, 1]) pkLine(x + u * s * e, y + v * s * e, 0, x, y, h, .06, S, env, fd); for (let z = 1.4; z < h - .8; z += 1.5) { const k = e * (1 - z / h); pkLine(x - u * k, y - v * k, z, x + u * k, y + v * k, z, .03, S, env, fd); } }); }
  // 車両は 3 つつながっている
  for (let k = 0; k < 3; k++) { const o = pkOnTrack(T, w.train.s - k * 1.32), x = near(o.x, cx), y = near(o.y, cy), d = Math.hypot(x - cx, y - cy); if (see(x, y, 1, 80) < -900) continue; const q = w.carq[k ? 1 : 0], tl = pkTilt(q, o.g); add(k === 0 && w.ride && w.ride.kind === 'coaster' ? 0 : d - .5, () => pkDraw(tl, x, y, o.z - .02, o.a, env)); }
}
// 坂の傾きに合わせて、車両を傾ける
function pkTilt(Q, g) { const l = Math.hypot(1, g), c = 1 / l, s = g / l; return Math.abs(g) < .01 ? Q : Q.map(q => { const P = q.P.slice(); for (let k = 0; k < 12; k += 3) { const x = P[k], z = P[k + 2]; P[k] = x * c - z * s; P[k + 2] = x * s + z * c; } return { ...q, P, nx: q.nx * c - q.nz * s, nz: q.nx * s + q.nz * c }; }); }

// ---------- 紫の花 ----------
// f(x, y, 大きさ, 色のゆらぎ)：カメラのまわりの、花の咲く所
function pkFlowers(w, f) {
  const G = 1.25, n = 14, P = PK.P, M = P / G, bx = Math.floor(cam.x / G), by = Math.floor(cam.y / G);
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X = pkMod(bx + i, M), Y = pkMod(by + j, M), h = l9Hash(w.seed, X, Y, 60); if (h > .34 || w.picked.has(X + ',' + Y)) continue; const x = P + (X + .15 + l9Hash(X, Y, 61) * .7) * G, y = P + (Y + .15 + l9Hash(X, Y, 62) * .7) * G; const key = X * 4096 + Y; let ok = w.fok.get(key); if (ok === undefined) w.fok.set(key, ok = !pkBlocked(w, x, y) && !w.puds.some(u => pkPud(u, x, y) < 1.2)); if (!ok) continue; f(x, y, .8 + l9Hash(X, Y, 63) * .6, l9Hash(X, Y, 64), X + ',' + Y); }
}
function pkFlower(x, y, g, h, d, env) {
  const z = .3 * g, st = [84, 108, 74], c = [150 + h * 50, 84 + h * 30, 206 + h * 30], tl = Math.sin(world.t * 1.2 + x * 3) * .02; pkLine(x, y, 0, x + tl, y, z, .008, st, env);
  if (d > 9) { pkLine(x + tl, y, z - .03, x + tl, y, z + .045, .07 * g, c, env); return; }
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832 + h * 6, u = Math.cos(a), v = Math.sin(a); pkLine(x + tl + u * .012, y + v * .012, z, x + tl + u * .06 * g, y + v * .06 * g, z + .035 * g, .024 * g, k & 1 ? c : c.map(q => q * .84), env); pkLine(x + tl + u * .06 * g, y + v * .06 * g, z + .035 * g, x + tl + u * .1 * g, y + v * .1 * g, z + .02 * g, .016 * g, c, env); } pkLine(x + tl, y, z, x + tl, y, z + .035 * g, .02 * g, [236, 206, 92], env); for (const s of [-1, 1]) pkLine(x, y, z * .3, x + s * .06 * g, y + .03 * s, z * .5, .012, st, env);
}

// ---------- 空と地面 ----------
function pkSkyDraw(env, plX, plY) {
  const { dirX, dirY, F, horizon } = env, { w: SW, h: SH, T, r, g, b } = PKS, yh = Math.max(0, Math.min(H, Math.ceil(horizon + 1))); dbuf.fill(1e9);
  for (let x = 0; x < W; x++) { const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, hl = Math.hypot(rx, ry); let U = Math.atan2(ry, rx) / 6.283185307; U -= Math.floor(U); const u = (U * SW) | 0, k = SH / (T + .2) / (F * hl); for (let y = 0, i = x; y < yh; y++, i += W) { let v = (SH - (.2 * SH / (T + .2)) - (horizon - y) * k) | 0; if (v < 0) v = 0; else if (v >= SH) v = SH - 1; const q = v * SW + u; buf[i] = 0xff000000 | TONE[b[q]] << 16 | TONE[g[q]] << 8 | TONE[r[q]]; } }
}
function pkGround(w, env, plX, plY) {
  const { dirX, dirY, F, horizon, eye, VL } = env, K = PK.K, pav = w.pav, shd = w.shd, wet = w.wet, G = PKT.grass, V = PKT.pave, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], [px, py] = PK.PLAZA, P = PK.P, gm = [116, 126, 86], pm = [170, 159, 148], tm = w.t, pu = w.purple;
  for (let y = Math.max(0, Math.ceil(horizon + .5)); y < H; y++) {
    const dist = F * eye / (y - horizon), row = y * W; if (dist > 400) { buf.fill(0xff000000 | TONE[f2] << 16 | TONE[f1] << 8 | TONE[f0], row, row + W); dbuf.fill(dist, row, row + W); continue; }
    const f = Math.exp(-dist * env.fk), q = 1 - f, sx = dist * 2 * plX / W, sy = dist * 2 * plY / W, fade = Math.min(1, Math.max(0, (dist - 6) / 22)), g = dist > 3 ? G.far : G.near, v = dist > 3 ? V.far : V.near, lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0, red = Math.max(0, Math.min(1, (10.5 - dist) / 5.5)), rd = red * red * (3 - 2 * red), my = Math.max(0, Math.min(H - 1, 2 * horizon - y | 0)) * W;
    let fx = cam.x + dist * (dirX - plX), fy = cam.y + dist * (dirY - plY); dbuf.fill(dist, row, row + W);
    for (let x = 0; x < W; x++, fx += sx, fy += sy) {
      const u = fx * K - .5 + 4096, o = fy * K - .5 + 4096, i0 = u | 0, j0 = o | 0, a = u - i0, b = o - j0, A = (j0 & 1023) << 10, B = ((j0 + 1) & 1023) << 10, i = i0 & 1023, j = (i0 + 1) & 1023, w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b;
      const p = pav[A | i] * w0 + pav[A | j] * w1 + pav[B | i] * w2 + pav[B | j] * w3, s = (shd[A | i] * w0 + shd[A | j] * w1 + shd[B | i] * w2 + shd[B | j] * w3) / 255; let r, gg, bb;
      const ti = ((Math.floor(fy * TS * .5) & TM) * TS) + (Math.floor(fx * TS * .5) & TM);
      if (p > 128) { r = v.r[ti]; gg = v.g[ti]; bb = v.b[ti]; r += (pm[0] - r) * fade; gg += (pm[1] - gg) * fade; bb += (pm[2] - bb) * fade; if (p < 158) { r *= 1.1; gg *= 1.1; bb *= 1.1; } else { const dx = fx - P - px, dy = fy - P - py, c = dx * dx + dy * dy; if (c < 121) { const e = Math.sqrt(c) % 3.6; if (e < .5) { r *= .8; gg *= .66; bb *= .6; } } } }
      else { r = g.r[ti]; gg = g.g[ti]; bb = g.b[ti]; r += (gm[0] - r) * fade; gg += (gm[1] - gg) * fade; bb += (gm[2] - bb) * fade; if (p > 100) { r *= .8; gg *= .8; bb *= .8; } }
      let l = s * 1.06; if (lampK) l += lampK * SPOT[row + x]; r *= l; gg *= l; bb *= l;
      if (wet[A | i] || wet[B | j]) {
        const d = wet[A | i] * w0 + wet[A | j] * w1 + wet[B | i] * w2 + wet[B | j] * w3;
        if (d > 122) { const k = Math.min(1, (d - 122) / 16), rp = Math.sin(fx * 7 + tm * 1.3) * Math.sin(fy * 6 - tm) * .05, m = buf[my + x], mr = m & 255, mg = m >> 8 & 255, mb = m >> 16 & 255, z = .38 + rp, R = (118 * (1 - z) + mr * z) * (1 - rd) + (146 + mr * .16) * rd, Gg = (198 * (1 - z) + mg * z) * (1 - rd) + (14 + mg * .1) * rd, Bb = (226 * (1 - z) + mb * z) * (1 - rd) + (20 + mb * .1) * rd; r += (R - r) * k; gg += (Gg - gg) * k; bb += (Bb - bb) * k; }
        else if (d > 70) { const k = 1 - (d - 70) / 52 * .3; r *= k; gg *= k; bb *= k; }
      }
      r = r * f + f0 * q; gg = gg * f + f1 * q; bb = bb * f + f2 * q; buf[row + x] = 0xff000000 | TONE[bb > 1023 ? 1023 : bb | 0] << 16 | TONE[gg > 1023 ? 1023 : gg | 0] << 8 | TONE[r > 1023 ? 1023 : r | 0];
    }
  }
}
