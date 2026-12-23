// ---------- Level 14η（潰えた闘争）の描画 ----------
// 白い曇り空と遠くの木立 → 起伏のある地面（列ごとに手前から奥へ）→ 建物の面・木・下草を奥行きで重ねる → 焚き火・朝夕の霧。箱は、このあと drawBoxes が描く
const JG_FAR = 46, jgTop = new Int32Array(PW), JG = {};
function jgInit() { if (JG.d) return; const d = []; for (let z = .22; z < JG_FAR; z *= LDM ? 1.034 : 1.022) d.push(z); JG.d = Float32Array.from(d); JG.top = Float32Array.from({ length: 1024 }, (_, i) => { const a = i / 1024 * 6.28318; let s = 0; for (const [k, p, q] of [[7, 1, .3], [17, 2.1, .24], [41, .4, .2], [97, 3.3, .16], [211, 1.7, .12]]) s += Math.abs(Math.sin(a * k * .5 + p)) * q; return .1 + s * .15; }); }
function renderJungle(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  jgInit(); const day = LL / 1.25, n = w.night, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], P = N14.P, N = N14.N, S = P * N, hm = w.hm, rgb = w.rgb, kd = w.kind, tm = w.t, cx = cam.x, cy = cam.y;
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); dbuf.fill(1e9); foR.fill(f0); foG.fill(f1); foB.fill(f2);
  // ---- 空：上ほど明るい白。地平線の上に、霧に沈む木立の影 ----
  const top = JG.top, mist = w.mist, tk = 1 + mist * .2, s0 = 236 * day, s1 = 240 * day, s2 = 238 * day + 10 * n;
  for (let x = 0; x < W; x++) {
    const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, hl = 1 / Math.hypot(rx, ry); let U = Math.atan2(ry, rx) / 6.283185; U = (U - Math.floor(U)) * 1024; const e0 = top[U & 1023], e1 = top[(U * .62 + 300) & 1023] * .62;
    const yh = Math.min(H, Math.ceil(horizon) + 1); for (let y = 0, i = x; y < yh; y++, i += W) { const e = (horizon - y) / F * hl, q = Math.min(1, Math.max(0, e * 1.7)); let r = f0 * 1.12 + (s0 - f0 * 1.12) * q, g = f1 * 1.12 + (s1 - f1 * 1.12) * q, b = f2 * 1.1 + (s2 - f2 * 1.1) * q; if (e < e0) { const k = e < e1 ? tk * .82 : tk; r = f0 * k * .74; g = f1 * k * .84; b = f2 * k * .72; } foPut(i, r, g, b); }
  }
  // ---- 地面 ----
  jgTop.fill(H); const D = JG.d, i2 = 2 / W, det = N14T.det, WL = N14.WL;
  for (let k = 0; k < D.length; k++) {
    const d = D[k], px = F / d, near = d < 7, f = sbExp[d * 16 | 0], q = 1 - f, g0 = f0 * q, g1 = f1 * q, g2 = f2 * q, bx = cx - N14.M + dirX * d, by = cy - N14.M + dirY * d, sx = plX * d * i2, sy = plY * d * i2, lk = VL ? VL * 1.35 / (1 + d * d * .16) : 0; let any = false;
    let X = (bx - plX * d) * N, Y = (by - plY * d) * N; const dX = sx * N, dY = sy * N;
    for (let x = 0; x < W; x++, X += dX, Y += dY) {
      const yt = jgTop[x]; if (yt <= 0) continue; any = true;
      const fxX = Math.floor(X), fyY = Math.floor(Y); let u = fxX % S; if (u < 0) u += S; let v = fyY % S; if (v < 0) v += S; const m = v * S + u, K = kd[m]; let h = hm[m];
      if (near && K < 4) { const u1 = u + 1 === S ? 0 : u + 1, v1 = v + 1 === S ? 0 : v + 1, tx = X - fxX, ty = Y - fyY, a = hm[v * S + u1], b = hm[v1 * S + u], c = hm[v1 * S + u1]; h += (a - h) * tx + (b + (c - b) * tx - h - (a - h) * tx) * ty; }
      const y = horizon + px * (eye - h); if (y >= yt) continue; const y0 = y <= 0 ? 0 : y | 0;
      const o = m * 3; let r = rgb[o], g = rgb[o + 1], b = rgb[o + 2], l = day * .98;
      const la = n > .02 ? n * Math.min(.62, .62 * jgLamp(w, m)) : 0;
      if (K > 3) {   // 水：池は空を映して澄み、川は泥の色
        const wv = Math.sin(X * .9 + tm * 1.6 + Math.sin(Y * .7)) * Math.sin(Y * 1.1 - tm * (K === 4 ? 2.6 : .9) + X * .3), e = Math.min(.8, (K === 5 ? .34 : .16) + d * .035 + wv * .07), C = K === 5 ? [58, 92, 84] : [122, 98, 66]; r = C[0] + (s0 * .8 - C[0]) * e; g = C[1] + (s1 * .84 - C[1]) * e; b = C[2] + (s2 * .8 - C[2]) * e; l = 1; if (n > 0) l = 1 - n * .3;
      } else { const t = det[((v * 5 + (Y - fyY) * 5) & 63) * 64 + ((u * 5 + (X - fxX) * 5) & 63)], z = near ? t : 1 + (t - 1) * .45; l *= z; }
      for (let yy = Math.min(yt, H) - 1, i = yy * W + x; yy >= y0; yy--, i -= W) { const a = l + (lk ? lk * SPOT[i] : 0); foPut(i, r * (a + la * 1.3) * f + g0, g * (a + la) * f + g1, b * (a + la * .6) * f + g2); dbuf[i] = d; }
      jgTop[x] = y0;
    }
    if (!any) break;
  }
  // ---- 面・木・下草 ----
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, far: 70 }, vis = sbVis; vis.length = 0; const mk = day * 1.02;
  for (const m of w.meshes) { const dx = m.x - cx, dy = m.y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > m.far || z < -m.r - 1 || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + (m.r + 1) * half) continue; const lv = mk + n * .55 * w.lampW(m.x, m.y); vis.push([d - m.r * .6, () => { for (const q of m.q) { q.cr = lv * (1 + n * .2); q.cg = lv; q.cb = lv * (1 - n * .16); sbQuad(q, env); } }]); }
  const fk = LDM ? .62 : 1, put = (c, far) => { const dx = n14W(c.x - cx + N14.M), dy = n14W(c.y - cy + N14.M), z = dx * dirX + dy * dirY; if (z < .34 || z > far) return; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + c.w * .5) return; const k = c.k * day + (n > .05 ? n * Math.min(.7, .7 * w.lampAt(c.x, c.y)) : 0), sw = c.h > 1 && c.h < 3 ? Math.sin(tm * 1.1 + c.x) * .012 * c.h : 0; vis.push([z, () => foCard(c.t, z, l + sw, c.z, c.h, c.w, [k * 1.04, k * 1.04, k], env, c.f)]); };
  for (const c of w.near) put(c, c.far * fk);
  // 草地の草：1 株ずつ
  const G = LDM ? .6 : .4, R = LDM ? 5 : 7.5, m = Math.ceil(R / G), ax = Math.floor(cx / G), ay = Math.floor(cy / G);
  for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const X = ax + i, Y = ay + j, A = l9Hash(X, Y, 1), B = l9Hash(X, Y, 2), x = (X + A) * G, y = (Y + B) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; if (z < .4 || z > R) continue; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + .3) continue; const q = n14I(x - N14.M, y - N14.M), K = kd[q]; if (K !== 2 && !(K === 0 && B < .3)) continue; const h = (.07 + A * .08) * Math.min(1, (R - z) * .7) * Math.min(1, z), k = day * (.86 + B * .3) + n * Math.min(.6, .6 * jgLamp(w, q)); vis.push([z, () => foCard(N14T.grass[X & 1 ? 0 : B > .82 ? 2 : 1], z, l, hm[q] - .01, h, h * 2.3, [k, k, k], env, A > .5)]); }
  vis.sort((a, b) => a[0] - b[0]); for (const v of vis) v[1]();
  for (const o of w.fires) { if (!o.on) continue; const dx = n14W(o.x + N14.M - cx), dy = n14W(o.y + N14.M - cy); if (dx * dx + dy * dy < 500) foFire({ t: tm }, { x: cx + dx, y: cy + dy }, env); }
}
const jgLamp = (w, m) => { const S = N14.P * N14.N, u = m % S, v = (m / S) | 0; return w.lampAt(u / N14.N, v / N14.N); };
