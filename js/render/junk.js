// ---------- Level 63η（人工の煉獄）の描画 ----------
// 外：高さの地図（w.G）を、画面の縦の 1 列ずつ手前から奥へたどって塗る → 残りが空 → 面で組んだ物 → 水の柱・煙・雨 → 遠くでの空間のゆがみ
// 中：面で組んだ物だけ。コンベアは絵をずらして流し、炎の絵は毎回作り直す
const jkVis = [], jkFire = { t: -1, v: new Uint8Array(64 * 66) };
const jkPut = (i, r, g, b) => { buf[i] = 0xff000000 | (TONE[b > 1023 ? 1023 : b < 0 ? 0 : b | 0] << 16) | (TONE[g > 1023 ? 1023 : g < 0 ? 0 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r < 0 ? 0 : r | 0]; };
function renderJunk(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); const cx = cam.x, cy = cam.y, tm = w.t, zn = pg63ZoneAt(cx), out = zn === 'out', Z = w.Z[zn], pl = Math.hypot(plX, plY), half = Math.hypot(1, pl);
  if (out) jkGround(w, dirX, dirY, plX, plY, F, horizon, eye, fogK); else { buf.fill(0xff000000 | (FOG[2] << 16) | (FOG[1] << 8) | FOG[0]); dbuf.fill(1e9); if (zn === 'pl') { if (cx > J63.PX + 8) jkFlame(tm); for (const p of w.load) p.x = J63.PX + p.bx + (p.o + tm * p.v) % p.span; } }
  // ---- 面で組んだ物：近い順 ----
  const V = jkVis; V.length = 0; const put = p => { const dx = p.x - cx, dy = p.y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (p.off || d > p.far * (LDM && p.inst && !p.bob ? .7 : 1) + p.r || z < -p.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + p.r * half) return; p.d = d - p.r * .5; V.push(p); };
  for (const p of Z.props) put(p); for (const p of w.fx) if (p.q) put(p);
  if (out && w.chute) for (let k = 0; k < 4; k++) { const f = (tm * .34 + k * .27) % 1, u = f * 2.1, i = Math.floor(tm * .34 + k * .27) * 7 + k * 3, z = w.chute.z - Math.max(0, u - .6) ** 2 * 1.6; if (z < 2.5) continue; put({ x: w.chute.x + ((i % 5) - 2) * .12, y: w.chute.y - .35 + u * .28, z, r: .7, far: 40, q: w.shapes[i % w.shapes.length][(i + (u > .6 ? u * 5 | 0 : 0)) % 4], inst: true }); }
  V.sort((a, b) => a.d - b.d); const env = { dirX, dirY, F, horizon, eye, VL, far: 60 };
  for (const p of V) {
    env.far = p.far + p.r + 2; if (p.inst) { const z = p.z + (p.bob ? Math.sin(tm * .22 + p.ph) * p.bob : 0); cam.x = cx - p.x; cam.y = cy - p.y; env.eye = eye - z; sbQuads(p.q, env); cam.x = cx; cam.y = cy; env.eye = eye; continue; }
    if (p.belt) { const o = tm * p.belt % 1; for (const q of p.q) if (q.tex === J63T.rubber) for (let k = 0; k < 4; k++) q.U[k * 2] = p.ux[k] - o; } sbQuads(p.q, env);
  }
  if (out) { for (const p of w.pillars) jkPillar(p, env, cx, cy, pl, tm); for (const p of Z.props) if (p.stack) for (let k = 0; k < 9; k++) { const u = (tm * .045 + k / 9) % 1; jkPuff(p.stack[0] + u * 7, p.stack[1] - u * 3.4, p.stack[2] + u * 6.5, .8 + u * 3.4, [92, 88, 82], .5 * (1 - u) * Math.min(1, u * 8), env, cx, cy, pl); } }
  if (zn === 'pl') { const b = w.basin; for (let k = 0; k < (LDM ? 9 : 16); k++) { const u = (tm * .05 + k * .37) % 1, x = b.x0 + 2 + (l2Hash(k, 1, 6) * 11 + u * 1.4) % 11, y = b.y0 + .4 + l2Hash(k, 2, 6) * 2.8; jkPuff(x, y, b.z + .15 + u * .55, .55 + u * .5, [150, 168, 78], .3 * Math.sin(u * 3.14), env, cx, cy, pl); } for (let k = 0; k < 10; k++) { const u = (tm * .13 + k / 10) % 1; jkPuff(J63.PX + 42.6 - u * 1.6, J63.PY + 6.2 + l2Hash(k, 3, 6) * 6.4, 1.3 + u * 1.7, .5 + u * .7, [150, 104, 70], .26 * Math.sin(u * 3.14), env, cx, cy, pl); } }
  for (const p of w.fx) if (p.col) jkPuff(p.x, p.y, p.z, p.r, p.col, p.a * Math.min(1, (p.T - p.t) / p.T * 1.6) * Math.min(1, p.t * 6), env, cx, cy, pl);
  if (out) jkRain(w, F, horizon, tm);
  // 遠くへ行くほど、景色が横に波打つ。焼却炉のそばでは、熱でゆらぐ
  const wp = (w.warp || 0) * swayK() * (settings.calm ? .3 : 1); if (wp > .02) for (let y = 0; y < H; y++) { const o = Math.round((Math.sin(y * .045 / RK + tm * .7) * 5 + Math.sin(y * .017 / RK - tm * .43) * 6) * wp * RK) * (zn === 'pl' ? .25 : 1) | 0; if (!o) continue; const a = y * W; if (o > 0) buf.copyWithin(a + o, a, a + W - o); else buf.copyWithin(a, a - o, a + W); }
}

// ================= 地面とゴミの山 =================
function jkGround(w, dirX, dirY, plX, plY, F, horizon, eye, fogK) {
  const G = w.G, N = G.N, HM = G.H, KM = G.K, LM = G.L, CM = G.C, PM = G.P, S = J63.R, T = J63T, JT = T.junk, sky = T.sky, SW = T.SW, SH = T.SH, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], cx = cam.x, cy = cam.y, FAR = LDM ? 80 : 115, st = LDM ? .02 : .0135, tm = w.t, lg = 64 / F, lim = N - 1.01;
  for (let x = 0; x < W; x++) {
    const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, len = Math.hypot(rx, ry), su = ((Math.atan2(ry, rx) / 6.2831853 + 1) * SW), u0 = (su | 0) % SW, u1 = (u0 + 1) % SW, uf = su - (su | 0), ks = 175 / (F * len); let yt = H, t = .16, pt = .16, pz = -9;
    while (t < FAR && yt > 0) {
      const X = cx + rx * t, Y = cy + ry * t; let gx = X * S, gy = Y * S; if (gx < 0) gx = 0; else if (gx > lim) gx = lim; if (gy < 0) gy = 0; else if (gy > lim) gy = lim; const i = gx | 0, j = gy | 0, u = gx - i, v = gy - j, k = j * N + i, a = (1 - u) * (1 - v), b = u * (1 - v), c = (1 - u) * v, d = u * v;
      const m = (KM[k] * a + KM[k + 1] * b + KM[k + N] * c + KM[k + N + 1] * d) / 255; let z = HM[k] * a + HM[k + 1] * b + HM[k + N] * c + HM[k + N + 1] * d;
      let lv = 0, q = t * lg; while (q > 1.1 && lv < 4) { q *= .5; lv++; } const J = JT[lv], n = J.n, nm = n - 1, tx = X * (n / 8), ty = Y * (n / 8), ix = Math.floor(tx), iy = Math.floor(ty); let ti = ((iy & nm) << J.bits) + (ix & nm), dh = J.h[ti];
      let r, g, bb; if (t < 5) { const fx = tx - ix, fy = ty - iy, i1 = ((iy & nm) << J.bits) + (ix + 1 & nm), i2 = ((iy + 1 & nm) << J.bits) + (ix & nm), i3 = ((iy + 1 & nm) << J.bits) + (ix + 1 & nm), A = (1 - fx) * (1 - fy), B = fx * (1 - fy), C = (1 - fx) * fy, D = fx * fy; dh = dh * A + J.h[i1] * B + J.h[i2] * C + J.h[i3] * D; const M = m > .5 ? J.c : J.g, o = ti * 3, p = i1 * 3, e = i2 * 3, h = i3 * 3; r = M[o] * A + M[p] * B + M[e] * C + M[h] * D; g = M[o + 1] * A + M[p + 1] * B + M[e + 1] * C + M[h + 1] * D; bb = M[o + 2] * A + M[p + 2] * B + M[e + 2] * C + M[h + 2] * D; } else { const M = m > .5 ? J.c : J.g, o = ti * 3; r = M[o]; g = M[o + 1]; bb = M[o + 2]; }
      z += dh * (.02 + m * .15); const Ys = horizon + F * (eye - z) / t; let ys = Math.ceil(Ys);
      if (ys < yt) {
        if (ys < 0) ys = 0; let l = (LM[k] * a + LM[k + 1] * b + LM[k + N] * c + LM[k + N + 1] * d) / 150; const ct = (CM[k] - 128) / 128 * m; r *= 1 + ct * .2 + (ct < 0 ? -ct * .16 : 0); g *= 1 + ct * .24; bb *= 1 + ct * .28; const pd = PM[k] / 255 * (1 - m);
        if (pd > .02) { const tn = (eye - z) / (t * len), wv = Math.sin(X * 31 + tm * 5) * Math.sin(Y * 27 - tm * 4) * .03, sv = Math.min(SH - 1, Math.max(0, (tn + wv) * 175) | 0), o = (sv * SW + u0) * 3, fr = pd * Math.min(.9, .3 + .7 * Math.pow(1 - tn / Math.hypot(1, tn), 2)); r = r * (1 - pd * .4); g = g * (1 - pd * .38); bb = bb * (1 - pd * .36); r += (sky[o] * .92 / l - r) * fr; g += (sky[o + 1] * .92 / l - g) * fr; bb += (sky[o + 2] * .9 / l - bb) * fr; }
        const f = sbExp[t < 63 ? t * 16 | 0 : 1023] * (t > 60 ? Math.exp(-(t - 63) * fogK) : 1), e = 1 - f, R0 = r * l * 1.05 * f + f0 * e, G0 = g * l * 1.01 * f + f1 * e, B0 = bb * l * .92 * f + f2 * e, C = 0xff000000 | (TONE[B0 > 1023 ? 1023 : B0 | 0] << 16) | (TONE[G0 > 1023 ? 1023 : G0 | 0] << 8) | TONE[R0 > 1023 ? 1023 : R0 | 0]; for (let y = ys, o = y * W + x; y < yt; y++, o += W) { buf[o] = C; dbuf[o] = t; } yt = ys;
      }
      const h = eye - z; let dt = t * (t > 34 ? st * 1.7 : st); const dn = t * t * 1.5 / (F * (h > .2 ? h : .2)); if (dn < dt) dt = dn; if (dt < .004) dt = .004; t += dt;
    }
    for (let y = 0, o = x; y < yt; y++, o += W) { const v = Math.max(0, (horizon - y) * ks), v0 = Math.min(SH - 1, v | 0), i = (v0 * SW + u0) * 3, j = (v0 * SW + u1) * 3, e = 1 - uf; dbuf[o] = 1e9; let r = sky[i] * e + sky[j] * uf, g = sky[i + 1] * e + sky[j + 1] * uf, b = sky[i + 2] * e + sky[j + 2] * uf; const h = Math.max(0, 1 - v / 26); r += (f0 - r) * h; g += (f1 - g) * h; b += (f2 - b) * h; jkPut(o, r, g, b); }
  }
}

// 空へ立つ、腐った水の柱。向こうが透ける
function jkPillar(p, env, cx, cy, pl, tm) {
  const { dirX, dirY, F, horizon, eye } = env, dx = p.x - cx, dy = p.y - cy, d = dx * dirX + dy * dirY, l = dy * dirX - dx * dirY; if (d < .6 || d > 100 || Math.abs(l) > d * pl + p.r * 1.5) return; const px = F / d, X = W / 2 + px * l, hw = p.r * px, y1 = Math.min(H, horizon + px * (eye - p.z) | 0), f = Math.exp(-d * .012), J = J63T.junk[2], n = J.n, C = J.h;
  for (let x = Math.max(0, Math.ceil(X - hw * 1.3)); x < Math.min(W, X + hw * 1.3); x++) for (let y = 0, o = x; y < y1; y++, o += W) { if (dbuf[o] < d) continue; const z = eye - (y - horizon) / px, wb = 1 + Math.sin(z * .8 + tm * 1.1 + p.ph) * .16 + Math.sin(z * 2.1 - tm * 1.7) * .06, e = (x - X) / (hw * wb), q = 1 - e * e; if (q <= 0) continue; const h = C[((((z * 5 - tm * 9) | 0) & n - 1) << J.bits) + ((e * 26 + p.ph * 9 | 0) & n - 1)], a = Math.min(.82, .3 + q * .36 + h * .5) * f * Math.min(1, q * 4), v = .8 + h * .75 + (e < 0 ? .12 : -.08), c = buf[o]; buf[o] = 0xff000000 | (c >> 16 & 255) + (Math.min(255, 138 * v) - (c >> 16 & 255)) * a << 16 | (c >> 8 & 255) + (Math.min(255, 178 * v) - (c >> 8 & 255)) * a << 8 | (c & 255) + (Math.min(255, 192 * v) - (c & 255)) * a; }
}
// 煙・ほこり・湯気
function jkPuff(x, y, z, r, col, al, env, cx, cy, pl) {
  const { dirX, dirY, F, horizon, eye } = env, dx = x - cx, dy = y - cy, d = dx * dirX + dy * dirY, l = dy * dirX - dx * dirY; if (al < .01 || d < .25 || d > 110 || Math.abs(l) > d * pl + r) return; const px = F / d, X = W / 2 + px * l, Y = horizon + px * (eye - z), R = Math.min(r * px, W * .8), f = Math.exp(-d * .014), c0 = col[0] * f + FOG[0] * (1 - f), c1 = col[1] * f + FOG[1] * (1 - f), c2 = col[2] * f + FOG[2] * (1 - f), nr = Math.min(1, (d - .25) * 1.6);
  for (let yy = Math.max(0, Math.ceil(Y - R)); yy < Math.min(H, Y + R); yy++) { const f2 = (yy - Y) / R, w2 = Math.sqrt(1 - f2 * f2) * R; for (let xx = Math.max(0, Math.ceil(X - w2)), o = yy * W + xx; xx < Math.min(W, X + w2); xx++, o++) { const g = dbuf[o] - d + r * .5; if (g <= 0) continue; const e = (xx - X) / R, q = 1 - e * e - f2 * f2; if (q <= 0) continue; const a = al * q * q * nr * Math.min(1, g / (r * .7)), c = buf[o]; buf[o] = 0xff000000 | (c >> 16 & 255) + (c2 - (c >> 16 & 255)) * a << 16 | (c >> 8 & 255) + (c1 - (c >> 8 & 255)) * a << 8 | (c & 255) + (c0 - (c & 255)) * a; } }
}
// 降り続ける、濁った雨
function jkRain(w, F, horizon, tm) {
  const n = LDM ? 90 : 230; for (let i = 0; i < n; i++) { const a = l2Hash(i, 1, 3), b = l2Hash(i, 2, 3), c = l2Hash(i, 3, 3), d = 1 + c * c * 9, ln = Math.min(34, 24 / d + 3) * RK, sp = (1.7 + a * .5) / Math.sqrt(d) * 2, Y = ((b + tm * sp) % 1.2 - .1) * H, X = ((a * 3.7 + Math.floor(b + tm * sp) * .37 - cam.a * 1.05) % 1 + 1) % 1 * W, al = .3 / Math.sqrt(d) + .05; for (let k = 0; k < ln; k++) { const y = Y + k | 0, x = X - k * .09 | 0; if (y < 0 || y >= H || x < 0 || x >= W) continue; const o = y * W + x; if (dbuf[o] < d) continue; const e = buf[o]; buf[o] = 0xff000000 | (e >> 16 & 255) + (176 - (e >> 16 & 255)) * al << 16 | (e >> 8 & 255) + (208 - (e >> 8 & 255)) * al << 8 | (e & 255) + (214 - (e & 255)) * al; } }
}
// 炎の絵：下の火種から上へ、少しずつ冷めながら上る
function jkFlame(tm) {
  const S = jkFire, t = tm * 30 | 0; if (t === S.t) return; const go = S.t < 0 ? 70 : 1; S.t = t; const V = S.v; for (let n = 0; n < go; n++) { for (let x = 0; x < 64; x++) V[65 * 64 + x] = 215 + Math.random() * 40; for (let y = 1; y < 66; y++) for (let x = 0; x < 64; x++) { const r = Math.random() * 3 | 0, c = V[y * 64 + x] - (Math.random() * 7.4 | 0); V[(y - 1) * 64 + ((x + r - 1) & 63)] = c < 0 ? 0 : c; } }
  const F = J63T.fire.near; for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const v = V[(y >> 1) * 64 + (x >> 1)], i = y * TS + x; F.a[i] = v > 46 ? 255 : 0; F.r[i] = Math.min(255, 60 + v * 1.25); F.g[i] = v < 70 ? v * .4 : Math.min(255, (v - 50) * 1.15); F.b[i] = v > 175 ? (v - 175) * 2 : 14; }
}
