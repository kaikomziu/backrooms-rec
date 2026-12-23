// ---------- Level 256η（無限空島）の描画 ----------
// 島は、画面の縦 1 列ごとに手前から奥へたどり、上の面と下の面を一緒に描く（見上げれば岩の底、見下ろせば草の上が見える）。
// 近い島から描いて、奥の画素は dbuf で省く。空は最後に、残った所だけ塗る
// 列ごとの、もう埋まっている範囲（その中に収まる島は、たどらない）
const u2A = new Float32Array(PW), u2B = new Float32Array(PW);
function renderSkyIsle(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL) {
  const nt = w.nt, day = LL / 1.25 * (cheat.bright ? 1.4 : 1), kr = day * (1 - nt * .935), kg = day * (1 - nt * .92), kb = day * (1 - nt * .87), fk = w.fogK * (1 + nt * 1.1), cx = cam.x, cy = cam.y, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, far: 96, k: kg };
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fk); zbuf.fill(1e9); dbuf.fill(1e9); u2A.fill(1); u2B.fill(0);
  const ca = Math.exp(-Math.abs(Math.atan2(dirY, dirX)) * 1.6);
  for (let y = 0; y < H; y++) { const b = u256SkyRow((horizon - y) / F); foR[y] = (b[0] + 18 + 62 * ca) * kr; foG[y] = (b[1] + 18 + 52 * ca) * kg; foB[y] = (b[2] + 14 + 32 * ca) * kb; }
  const m = Math.max(0, Math.min(H - 1, horizon | 0)); FOG[0] = foR[m]; FOG[1] = foG[m]; FOG[2] = foB[m];
  // ---- 見える島 ----
  const L = w.near || [], see = (x, y, r, lim) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; return dx * dx + dy * dy < (lim + r) ** 2 && z > -r && Math.abs(dy * dirX - dx * dirY) < Math.max(0, z) * pl + r * half ? z : -999; };
  foVis.length = 0;
  for (const o of L) if (o.m && see(o.x, o.y, o.E, U256.FAR) > -900) foVis.push([Math.max(0, Math.hypot(o.x - cx, o.y - cy, (o.z - eye) * .7) - o.R), o]);
  foVis.sort((a, b) => a[0] - b[0]); const vis = foVis.map(v => v[1]); for (const o of vis) u2Isle(w, o, env, plX, plY, kr, kg, kb, fk, nt);
  // ---- 家・木・草 ----
  foVis.length = 0; const at = (z, k) => ({ ...env, eye: eye - z, k }), far = LDM ? 60 : 100;
  for (const o of vis) {
    if (Math.abs(o.z - eye) > 150) continue; const lit = o.base ? Math.min(1, kg + nt * .62) : kg;
    for (const t of o.items) if (see(t.x, t.y, t.r, 90) > -900) foVis.push([Math.hypot(t.x - cx, t.y - cy) - t.r * .7, () => sbQuads(t.q, at(t.z, lit))]);
    for (const t of o.trees) { const z = see(t.x, t.y, t.wd, far); if (z < .4) continue; const lat = (t.y - cy) * dirX - (t.x - cx) * dirY + Math.sin(w.t * .8 + t.x) * .012 * t.h; if (z < 16) kpShadow(t.x, t.y, t.z + .06, t.wd * .3, .34 * (1 - nt), env); foVis.push([z, () => foCard(U256B.tree[t.j], z, lat, t.z, t.h, t.wd, [t.k * 1.06 * kr, t.k * 1.06 * kg, t.k * kb], env, t.f)]); }
  }
  const o = w.cur; if (o && o.m) {
    const G = LDM ? .95 : .62, FR = 8, n = Math.ceil(FR / G), bx = Math.floor(cx / G), by = Math.floor(cy / G);
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const X = bx + i, Y = by + j, x = (X + l9Hash(X, Y, 41)) * G, y = (Y + l9Hash(X, Y, 42)) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, lat = dy * dirX - dx * dirY; if (z < .5 || z > FR || Math.abs(lat) > z * pl + .4 || l9Hash(X, Y, 45) < .3 || u256q(o, x, y) > .94 || o.base && Math.hypot(x - o.base.X, y - o.base.Y) < 8.6 || o.hatch && Math.hypot(x - o.hatch.x, y - o.hatch.y) < 1) continue;
      const s = (.1 + l9Hash(X, Y, 43) * .2) * Math.min(1, (FR - z) * .6), c = .8 + l9Hash(X, Y, 46) * .35; foVis.push([z, () => foCard(U256B.grass[(l9Hash(X, Y, 44) * 4) | 0], z, lat + Math.sin(w.t * 2 + X) * s * .09, u256Top(o, x, y) - .02, s, s * 1.6, [c * kr, c * kg, c * kb], env, X & 1)]);
    }
  }
  foVis.sort((a, b) => a[0] - b[0]); for (const v of foVis) v[1]();
  u2Sky(w, env, plX, plY, kr, kg, kb);
  if (nt > .05) for (const q of vis) if (q.base) u2Glow(q.base.lamp, env, nt);
  if (w.fall > .5) u2Puffs(w, env, pl, kr, kg, kb);
}

// ---------- 1 つの島 ----------
function u2Isle(w, o, env, plX, plY, kr, kg, kb, fk, nt) {
  const { dirX, dirY, F, horizon, eye, VL } = env, ox = cam.x - o.x, oy = cam.y - o.y, E = o.E * .985, N = o.N, m = o.m, ig = 1 / o.g, OE = o.E, N5 = N * 5, gr = U256T.grass, di = U256T.dirt, ro = U256T.rock, b = o.base, lampOn = b && nt > .05 ? nt : 0, soft = o.soft, sfx = soft ? soft.x - o.x : 1e9, sfy = soft ? soft.y - o.y : 1e9, tm = performance.now() / 90 | 0;
  for (let x = 0; x < W; x++) {
    const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, A = rx * rx + ry * ry, B = ox * rx + oy * ry, Q = B * B - A * (ox * ox + oy * oy - E * E); if (Q <= 0) continue;
    const sq = Math.sqrt(Q), e1 = (sq - B) / A; let d = (-B - sq) / A; if (e1 <= .05) continue; if (d < .05) d = .05; if (d > U256.FAR) continue;
    // 画面の上下から外れている列は、たどらない
    { const near = Math.max(.05, d), t = o.z + 5 - eye, l = o.z - o.T * 1.1 - 2 - eye; const yt = horizon - F * t / (t > 0 ? near : e1), yl = horizon - F * l / (l < 0 ? near : e1); if (yt > H || yl < 0 || Math.max(0, yt) >= u2A[x] && Math.min(H, yl) <= u2B[x]) continue; }
    let on = false, sA = 1e9, sB = -1e9, lo = 0, hi = 0, t0 = 0, b0 = 0, s0 = 0, g0 = 0, q0 = 9, d0 = d;
    const end = Math.min(e1, U256.FAR);
    for (let last = false; ;) {
      const u = (ox + rx * d + OE) * ig, v = (oy + ry * d + OE) * ig, i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * N5 + i * 5, a = (1 - p) * (1 - q), f = p * (1 - q), g = (1 - p) * q, h = p * q, k2 = k + N5, qv = m[k] * a + m[k + 5] * f + m[k2] * g + m[k2 + 5] * h;
      if (qv < 1) {
        const tp = m[k + 1] * a + m[k + 6] * f + m[k2 + 1] * g + m[k2 + 6] * h, bt = m[k + 2] * a + m[k + 7] * f + m[k2 + 2] * g + m[k2 + 7] * h, st = m[k + 3] * a + m[k + 8] * f + m[k2 + 3] * g + m[k2 + 8] * h, sb = m[k + 4] * a + m[k + 9] * f + m[k2 + 4] * g + m[k2 + 9] * h, yT = horizon + F * (eye - tp) / d, yB = horizon + F * (eye - bt) / d;
        if (!on) { on = true; lo = yT; hi = yB; if (d > .06) paint(1, Math.max(0, Math.ceil(yT)), Math.min(H - 1, Math.floor(yB)), d, d, tp, tp, sb * 1.1, sb * 1.1, qv, qv); }
        else {
          if (yT < lo) { paint(0, Math.max(0, Math.ceil(yT)), Math.min(H - 1, Math.ceil(lo) - 1), d0, d, t0, tp, s0, st, q0, qv); lo = yT; }
          if (yB > hi) { paint(2, Math.max(0, Math.floor(hi) + 1), Math.min(H - 1, Math.floor(yB)), d0, d, b0, bt, g0, sb, q0, qv); hi = yB; }
        }
        t0 = tp; b0 = bt; s0 = st; g0 = sb; q0 = qv; d0 = d;
      } else if (on) { on = false; q0 = 9; if (hi - lo > sB - sA) { sA = lo; sB = hi; } }
      if (last || on && hi >= H && (lo <= 0 || lo <= horizon - F * Math.max(0, o.hi - eye) / d)) break; d += Math.min(OE * .07, Math.max(.13, d * (LDM ? .058 : .042))); if (d >= end) { d = end; last = true; }
    }
    if (on && hi - lo > sB - sA) { sA = lo; sB = hi; }
    if (sB > sA) { sA = Math.max(0, sA); sB = Math.min(H, sB); if (u2B[x] <= u2A[x]) { u2A[x] = sA; u2B[x] = sB; } else if (sA <= u2B[x] && sB >= u2A[x]) { if (sA < u2A[x]) u2A[x] = sA; if (sB > u2B[x]) u2B[x] = sB; } else if (sB - sA > u2B[x] - u2A[x]) { u2A[x] = sA; u2B[x] = sB; } }
    // kind 0：上の面 / 1：ふちの切り口 / 2：下の面
    function paint(kind, y0, y1, d0, d1, z0, z1, s0, s1, q0, q1) {
      if (y0 > y1) return; const sl = d1 > d0 ? (z1 - z0) / (d1 - d0) : 0, e = eye - z0 + sl * d0, id = d1 > d0 ? 1 / (d1 - d0) : 0;
      for (let y = y0, i = y0 * W + x; y <= y1; y++, i += W) {
        const s = (y - horizon) / F; let z = d1; if (kind !== 1) { z = e / (s + sl); if (!(z > d0)) z = d0; else if (z > d1) z = d1; } if (z >= dbuf[i]) continue;
        const n = (z - d0) * id, lx = ox + rx * z, ly = oy + ry * z, ff = z < 63 ? sbExp[z * 16 | 0] : Math.exp(-z * fk), kk = 1 - ff, sh = s0 + (s1 - s0) * n, qq = q0 + (q1 - q0) * n; let M, u, v, sc, sr = sh, fade = 0;
        if (kind === 0) { const wob = z < 40 && qq > .93 ? Math.sin(lx * 1.9 + Math.sin(ly * 1.3)) * .012 : 0; M = qq + wob > .955 ? di : gr; if (b && z < 90) { const X = lx - b.x, Y = ly - b.y, r = X * X + Y * Y; if (r < 43 || r < 78 && r < 60 + Math.sin(lx * 2.1) * 9 + Math.sin(ly * 2.7) * 8) M = di; } sc = .7; u = lx * sc; v = ly * sc; if (z > 8 && M === gr) fade = Math.min(1, (z - 8) / 20); }
        else { M = ro; const hz = eye - s * z; sc = z > 26 ? .17 : .4; if (z > 26) fade = Math.min(.85, (z - 26) / 60); u = (lx - ly * .8) * sc; v = hz * sc; if (kind === 1 && z0 - hz < .16) M = di; }
        const X = z > 9 ? M.far : M.near, ti = ((Math.floor(v * TS) & TM) * TS) + (Math.floor(u * TS) & TM), lamp = VL ? VL * 1.35 / (1 + z * z * .16) * SPOT[i] : 0; let w2 = 0; if (lampOn && kind === 0) { const a = lx - b.x, c = ly - b.y; w2 = lampOn * .95 / (1 + (a * a + c * c) * .024); }
        if (kind === 0 && z < 30) { const a = lx - sfx, c = ly - sfy, r = a * a + c * c; if (r < 1.1) { const t = l9Hash(Math.floor(lx * 9), Math.floor(ly * 9), tm); if (t < .3) sr *= .45; else if (t > .82) sr *= 1.7; } }   // 透けかけている地面
        let cr = X.r[ti], cg = X.g[ti], cb = X.b[ti]; if (fade) { if (kind === 0) { cr += (92 - cr) * fade; cg += (122 - cg) * fade; cb += (58 - cb) * fade; } else { cr += (128 - cr) * fade; cg += (117 - cg) * fade; cb += (106 - cb) * fade; } }
        const r = cr * (sr * 1.04 * kr + lamp + w2) * ff + foR[y] * kk, g = cg * (sr * kg + lamp + w2 * .8) * ff + foG[y] * kk, bb = cb * (sr * 1.02 * kb + lamp + w2 * .48) * ff + foB[y] * kk;
        buf[i] = 0xff000000 | (TONE[bb > 1023 ? 1023 : bb | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0]; dbuf[i] = z;
      }
    }
  }
}

// ---------- 空 ----------
function u2Sky(w, env, plX, plY, kr, kg, kb) {
  const { dirX, dirY, F, horizon } = env, { w: SW, h: SH, T, r, g, b } = U256S, MR = u2Lut(0, kr), MG = u2Lut(1, kg), MB = u2Lut(2, kb), star = w.nt > .5 ? (w.nt - .5) * 2 : 0;
  for (let x = 0; x < W; x++) {
    const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, hl = Math.sqrt(rx * rx + ry * ry); let U = Math.atan2(ry, rx) / 6.283185307 + w.t * .00016; U -= Math.floor(U); const u = (U * SW) | 0, k = SH / (2 * T) / (F * hl);
    for (let y = 0, i = x; y < H; y++, i += W) { if (dbuf[i] < 1e8) continue; let v = (SH / 2 - (horizon - y) * k) | 0; if (v < 0) v = 0; else if (v >= SH) v = SH - 1; const q = v * SW + u; buf[i] = 0xff000000 | (MB[b[q]] << 16) | (MG[g[q]] << 8) | MR[r[q]]; }
  }
}
const u2L = [0, 1, 2].map(() => ({ k: -1, t: new Uint8Array(256) }));
function u2Lut(n, k) { const o = u2L[n]; if (o.k !== k) { o.k = k; for (let i = 0; i < 256; i++) o.t[i] = TONE[Math.min(1023, i * k) | 0]; } return o.t; }
// 拠点の灯り：遠くからでも、ぼんやり見える
function u2Glow(p, env, nt) {
  const { dirX, dirY, F, horizon, eye } = env, dx = p[0] - cam.x, dy = p[1] - cam.y, d = dx * dirX + dy * dirY; if (d < .3 || d > U256.FAR) return; const X = W / 2 + F * (dy * dirX - dx * dirY) / d, Y = horizon + F * (eye - p[2]) / d, r = Math.max(3.4 * RK, Math.min(80, F * 2.6 / d)), a = nt * Math.exp(-d * .0035);
  for (let y = Math.max(0, Math.ceil(Y - r)); y <= Math.min(H - 1, Y + r); y++) for (let x = Math.max(0, Math.ceil(X - r)); x <= Math.min(W - 1, X + r); x++) { const i = y * W + x, u = (x - X) / r, v = (y - Y) / r, e = 1 - u * u - v * v; if (e <= 0 || dbuf[i] < d - 1) continue; const k = (e * e * .5 + Math.pow(e, 14)) * a, c = buf[i]; foPut(i, (c & 255) + 235 * k, (c >> 8 & 255) + 190 * k, (c >> 16 & 255) + 110 * k); }
}
// 落ちているあいだ、すれちがう雲のきれはし
function u2Puffs(w, env, pl, kr, kg, kb) {
  const { dirX, dirY, F, horizon, eye } = env, S = 34, n = LDM ? 7 : 15, f = Math.min(1, w.fall), wr = (v, c) => { const t = ((v - c) % S + S) % S; return t > S / 2 ? t - S : t; };
  for (let k = 0; k < n; k++) {
    const dx = wr(l9Hash(k, 1) * S, cam.x), dy = wr(l9Hash(k, 2) * S, cam.y), dz = wr(l9Hash(k, 3) * S, eye), d = dx * dirX + dy * dirY; if (d < 2) continue; const e0 = Math.max(0, 1 - Math.hypot(dx, dy, dz) / (S / 2)) * Math.min(1, (d - 2) * .5); if (e0 <= .02) continue;
    const X = W / 2 + F * (dy * dirX - dx * dirY) / d, Y = horizon - F * dz / d, R = F * (.8 + l9Hash(k, 4) * 1.4) / d, a = e0 * .34 * f; if (X < -R || X > W + R || Y < -R || Y > H + R) continue;
    for (let y = Math.max(0, Math.ceil(Y - R * .6)); y <= Math.min(H - 1, Y + R * .6); y++) for (let x = Math.max(0, Math.ceil(X - R)); x <= Math.min(W - 1, X + R); x++) { const i = y * W + x, u = (x - X) / R, v = (y - Y) / (R * .6), e = 1 - u * u - v * v; if (e <= 0 || dbuf[i] < d) continue; const q = e * e * a, c = buf[i]; buf[i] = 0xff000000 | (((c >> 16 & 255) * (1 - q) + 236 * kb * q) << 16) | (((c >> 8 & 255) * (1 - q) + 234 * kg * q) << 8) | ((c & 255) * (1 - q) + 230 * kr * q); }
  }
}
