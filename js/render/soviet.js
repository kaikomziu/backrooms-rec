// ---------- Level 245（ソビエトの倦怠）の描画 ----------
// 空 → 地面 → 団地・木・車・草を近い順に → 雪・まぶた。端は 200 マスでつながるので、98 マス先で、すべて霞に溶かす（svFog）
const svFog = d => { const t = d < 66 ? 0 : d > 97 ? 1 : (d - 66) / 31; return Math.exp(-d * svFk) * (1 - t * t * (3 - 2 * t)); };
let svFk = .0075;
function renderSoviet(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL) {
  if (w.night) { w.boxes.length = 0; return renderVoid(w, dirX, dirY, F, horizon, w.night); }   // 眠りの中：古い The Void の夢
  const day = LL / 1.25 * (1 - w.fall * .1), f0 = FOG[0], f1 = FOG[1], f2 = FOG[2]; svFk = .0075 + w.fall * .02;
  for (let i = 0; i < 1024; i++) sbExp[i] = svFog(i / 16); zbuf.fill(1e9); foR.fill(f0); foG.fill(f1); foB.fill(f2);
  svSky(w, dirX, dirY, plX, plY, F, horizon, day); svGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL, day);
  const cx = cam.x, cy = cam.y, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, far: 100, fk: 0 }, vis = sbVis, t = w.t; vis.length = 0;
  // 64 マスより先は、霧の表の最後の段を、その物の距離に合わせてから描く
  const put = (z, d, fn) => vis.push([z, d > 60 ? () => { sbExp[1023] = svFog(d); fn(); sbExp[1023] = svFog(63.9); } : fn]);
  const at = (x, y, wd, far) => { const dx = l420W(x - cx), dy = l420W(y - cy), z = dx * dirX + dy * dirY; if (z < .3 || z > far) return 0; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + wd) return 0; stL = l; return z; };
  for (const m of w.meshes) { if (m.hidden) continue; const dx = m.x - cx, dy = m.y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d - m.r > m.far || z < -m.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + m.r * half) continue; put(d - m.r * .5, d, () => sbQuads(m.q, env)); }
  for (const b of w.blds) { const dx = l420W(b.x - cx), dy = l420W(b.y - cy), z = dx * dirX + dy * dirY; if (z < -b.rad || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + b.rad * half) continue; const d = Math.hypot(dx, dy); if (d - b.rad > 98) continue; vis.push([Math.max(.1, d - b.rad * .8), () => svWalls(w, b, dx, dy, dirX, dirY, plX, plY, F, horizon, eye, VL, day)]); }
  for (const s of w.trees) { const z = at(s.x, s.y, s.wd, 97); if (!z) continue; const l = stL + Math.sin(t * .9 + s.x) * .01 * s.h * (1 + w.wind), k = s.k * 1.12 * day, n = w.lay * .5; if (z < 30) stShade(z, stL, s.wd * .36, .2, env); put(z, z, () => foCard(s.T, z, l, -.03, s.h, s.wd, [k + n, k + n, k + n * 1.3], env, s.f)); }
  for (const o of w.lines) { const dx = l420W(o.x - cx), dy = l420W(o.y - cy), d = Math.hypot(dx, dy); if (d > o.far || dx * dirX + dy * dirY < -11) continue; const X = cx + dx, Y = cy + dy, fd = Math.min(1, (o.far - d) / 14); put(Math.max(.2, d - .5), d, () => { for (const q of o.l) pkLine(X + q[0], Y + q[1], q[2], X + q[3], Y + q[4], q[5], q[6], q[7], env, fd); }); }
  { const s = w.spin, dx = l420W(s.x - cx), dy = l420W(s.y - cy), d = Math.hypot(dx, dy); if (d < 70 && dx * dirX + dy * dirY > -1) { if (d < 24) { const z = dx * dirX + dy * dirY; if (z > .4) stShade(z, dy * dirX - dx * dirY, .95, .42, env); } put(d - .5, d, () => pkDraw(s.q, cx + dx, cy + dy, 0, s.rot, env)); } }
  // ---- 枯れ草。風で波うつ。雪が積もると、白くなって低く沈む ----
  const md = (v, n) => ((v % n) + n) % n, gr = L420B.grass, FD = LDM ? 7 : 9.5, sn = w.lay, tuft = (x, y, z, h1, h2) => {
    const q = l420Kind(w, x, y); if (q !== 0 && !(q === 5 && h2 > .8) && !(q === 3 && h2 > .93)) return; if (q === 3) for (const b of w.blds) if (l245In(b, x, y, .1)) return; if (sn > .3 && h2 < sn * .55) return; const wv = Math.sin((x * 18 + y * 11) * .031416 - t * 1.5) * (.5 + w.wind), g = stDry(x, y), k = (.84 + .07 * wv + h1 * .24) * day, h = (.12 + h2 * h2 * .19 + g * .05) * (1 - sn * .45), sw = Math.sin(t * 1.9 + (x * 41 + y * 32) * .031416) * .035 + wv * .04, T = gr[h1 + g * 1.7 > .55 ? 2 + (h1 * 2 | 0) : h1 * 2 | 0], l = stL;
    put(z, z, () => foCard(T, z, l + sw * h, -.01, h * Math.min(1, stF * 1.6), h * 2.1, [k * 1.34 + sn * .7, k * 1.18 + sn * .8, k * 1.2 + sn * 1.3], env, h2 > .5));
  };
  const field = (NC, a, b, s) => { const G = 200 / NC, n = Math.ceil(b / G), bx = Math.floor(cx / G), by = Math.floor(cy / G); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X0 = bx + i, Y0 = by + j, X = md(X0, NC), Y = md(Y0, NC), x = (X0 + l9Hash(X, Y, s)) * G, y = (Y0 + l9Hash(X, Y, s + 1)) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; if (z < a || z > b) continue; stL = dy * dirX - dx * dirY; if (Math.abs(stL) > z * pl + .5) continue; stF = Math.min(1, (z - .3) * 1.1); tuft(x, y, z, l9Hash(X, Y, s + 2), l9Hash(X, Y, s + 3)); } };
  field(LDM ? 270 : 400, .5, FD, 1); if (!LDM) field(125, FD - 1, 28, 5);
  vis.sort((a, b) => a[0] - b[0]); for (const v of vis) v[1]();
  if (w.fall > .02) svFlakes(w, dirX, dirY, F, horizon, eye); if (w.lid > .001) svLid(w.lid);
}

// ================= 空と地面 =================
function svSky(w, dirX, dirY, plX, plY, F, horizon, day) {
  const S = S245.sky, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5))), g = Math.min(1, w.fall * 1.25), f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], a = day * (1 - g), g0 = 192 * day * g, g1 = 198 * day * g, g2 = 206 * day * g; if (yh <= 0) return;
  for (let x = 0; x < W; x++) {
    const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, hl = 1 / Math.sqrt(rx * rx + ry * ry); let U = Math.atan2(ry, rx) / 6.283185307 + w.t * .00035; U -= Math.floor(U); const u = U * S.w | 0;
    for (let y = 0, i = x; y < yh; y++, i += W) { const e = (horizon - y) / F * hl, k = Math.min(S.h - 1, e * 300 | 0) * S.w + u; let q = 1 - e * 5.5; q = q < 0 ? 0 : q * q; const r = S.r[k] * a + g0, gg = S.g[k] * a + g1, b = S.b[k] * a + g2; buf[i] = 0xff000000 | (TONE[b + (f2 - b) * q | 0] << 16) | (TONE[gg + (f1 - gg) * q | 0] << 8) | TONE[r + (f0 - r) * q | 0]; }
  }
  dbuf.fill(1e9, 0, yh * W);
}
function svGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL, day) {
  const f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], N = L420.N, KT = L420T.kinds, MC = L420T.macro, K = w.kind, SH = w.sh, T = S245.T, tm = w.t, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5))), TX = [KT[0], T.track, T.asph, T.conc, null, T.track], MEAN = [[108, 106, 64], [146, 132, 108], [116, 115, 111], [146, 143, 135], null, [142, 126, 102]], sn = w.lay, shK = .4 * (1 - w.fall), DR = L420T.dry;
  if (!stOff) { stOff = new Int32Array(TS * TS); for (let i = 0; i < TS * TS; i++) stOff[i] = [0, 0, 1, -1, N, -N][l9Hash(i, 77) * 6 | 0]; }
  const pits = w.pits.map(p => ({ p, x: cam.x + l420W(p.x - cam.x), y: cam.y + l420W(p.y - cam.y) }));
  for (let y = yh; y < H; y++) {
    const dist = F * eye / (y - horizon), row = y * W; dbuf.fill(dist, row, row + W); if (dist > 98) { buf.fill(0xff000000 | (TONE[f2 | 0] << 16) | (TONE[f1 | 0] << 8) | TONE[f0 | 0], row, row + W); continue; }
    const f = svFog(dist), q = 1 - f, far = dist > 3, sx = dist * 2 * plX / W, sy = dist * 2 * plY / W, flat = Math.min(.7, dist / 26), i1 = 1 - flat, lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0, und = .8 + .24 * Math.min(1, dist / 9), wk = Math.min(.8, .25 + dist * .05), dt = dist < 24;
    let fx = cam.x + dist * (dirX - plX), fy = cam.y + dist * (dirY - plY), u = l420B(fx) * 4, v = l420B(fy) * 4; const du = sx * 4, dv = sy * 4;
    for (let x = 0; x < W; x++) {
      const ti = ((fy * TS) & TM) * TS + ((fx * TS) & TM), k0 = (v | 0) * N + (u | 0); let ki = k0 + (dt ? stOff[ti] : 0); if (ki < 0) ki += N * N; else if (ki >= N * N) ki -= N * N;
      let k = K[ki]; if (k > 5) { if (K[k0] === 7) { k = 5; for (const o of pits) if (l245Edge(o.p, fx - o.x, fy - o.y)) k = 6; } else if (K[k0] !== 6) k = 5; if (k === 6) { buf[row + x] = 0xff000000 | (TONE[f2 * q | 0] << 16) | (TONE[f1 * q | 0] << 8) | TONE[f0 * q | 0]; dbuf[row + x] = 1e9; fx += sx; fy += sy; u += du; v += dv; if (u < 0) u += N; else if (u >= N) u -= N; if (v < 0) v += N; else if (v >= N) v -= N; continue; } }
      const m1 = MC[((v * .64 & 127) << 7) + (u * .64 & 127)], m2 = MC[((v * 1.12 & 127) << 7) + (u * 1.12 & 127)]; let r, g, b, l = day * (.8 + m2 * .0016);
      if (k !== 4) {
        const t = far ? TX[k].far : TX[k].near, mm = MEAN[k]; r = t.r[ti] * i1 + mm[0] * flat; g = t.g[ti] * i1 + mm[1] * flat; b = t.b[ti] * i1 + mm[2] * flat;
        if (k === 0) { l *= und; let d = ((m1 + m2) / 510 - .3) * 4.2; d = d < 0 ? 0 : d > 1 ? 1 : d; const e = far ? DR.far : DR.near; r += (e.r[ti] * i1 + 146 * flat - r) * d; g += (e.g[ti] * i1 + 130 * flat - g) * d; b += (e.b[ti] * i1 + 94 * flat - b) * d; }
        // 雪：むらになって積もる。車道と土の道は、うすい
        if (sn > .01) { let s = sn * 1.9 - (m1 + (t.g[ti] & 63)) / 318 * .9 - (k === 2 || k === 1 ? .25 : 0); if (s > 0) { s = s > 1 ? 1 : s; const c = 252 - (t.r[ti] & 15); r += (c - r) * s; g += (c + 5 - g) * s; b += (c + 13 - b) * s; } }
        if (SH[ki]) l *= 1 - shK;
      } else {   // 小川：空を映す、浅い水
        const n = MC[(((v * 8.96 + tm * 7) & 127) << 7) + ((u * 7.04 + tm * 12) & 127)] + MC[(((v * 4.96 - tm * 6) & 127) << 7) + ((u * 11.04 + tm * 3) & 127)], e = Math.max(0, Math.min(1, wk + (n - 236) * .0032)); r = 74 + (f0 - 40 - 74) * e; g = 74 + (f1 - 30 - 74) * e; b = 60 + (f2 - 14 - 60) * e; l = day;
      }
      if (lampK) l += lampK * SPOT[row + x]; r = r * l * f + f0 * q; g = g * l * f + f1 * q; b = b * l * f + f2 * q;
      buf[row + x] = 0xff000000 | (TONE[b > 1023 ? 1023 : b | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0];
      fx += sx; fy += sy; u += du; v += dv; if (u < 0) u += N; else if (u >= N) u -= N; if (v < 0) v += N; else if (v >= N) v -= N;
    }
  }
}
// 穴のふちの内側か（dx, dy：穴の真ん中からの差）
function l245Edge(p, dx, dy) { const d = dx * dx + dy * dy; if (d > p.r * p.r * 1.6) return false; let a = Math.atan2(dy, dx); if (a < 0) a += 6.283185; return Math.sqrt(d) < p.edge(a) * 1.02; }

// ================= 四角い建物の壁（画面の縦 1 列ずつ） =================
function svWalls(w, b, bx, by, dirX, dirY, plX, plY, F, horizon, eye, VL, day) {
  const TT = S245.tile, ox0 = bx, oy0 = by, HT = b.H + (b.type === 'flat' ? .09 : 0), see = b.done && w.inn.has(b), f0 = FOG[0], f1 = FOG[1], f2 = FOG[2];   // 中がまだ無いときは、窓の向こうを暗く塗る
  for (const s of b.faces) {
    const R = (x, y) => [x * b.c - y * b.s, x * b.s + y * b.c], [ax, ay] = R(s.ox, s.oy), [ux, uy] = R(s.ux, s.uy), [nx, ny] = R(s.nx, s.ny), Ox = ox0 + ax, Oy = oy0 + ay; if (Ox * nx + Oy * ny >= 0) continue;   // 裏側は描かない
    // 画面での左右の端
    let xa = W, xb = -1; { let P = [[Ox, Oy], [Ox + ux * s.len, Oy + uy * s.len]].map(([x, y]) => [y * dirX - x * dirY, x * dirX + y * dirY]), N = .06; if (P[0][1] < N && P[1][1] < N) continue; for (const [i, j] of [[0, 1], [1, 0]]) if (P[i][1] < N) { const t = (N - P[i][1]) / (P[j][1] - P[i][1]); P[i] = [P[i][0] + (P[j][0] - P[i][0]) * t, N]; } for (const [l, d] of P) { const X = W / 2 + F * l / d; if (X < xa) xa = X; if (X > xb) xb = X; } } xa = Math.max(0, Math.floor(xa) - 1); xb = Math.min(W - 1, Math.ceil(xb) + 1); if (xa > xb) continue;
    l245Light(0, 0, .5, nx, ny, 0); const li = (l9Out[0] * (1 - w.fall) + .86 * w.fall) * day * 1.16, crossO = Ox * uy - Oy * ux; let sPrev = null;
    for (let x = xa; x <= xb; x++) {
      const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, den = rx * uy - ry * ux; if (Math.abs(den) < 1e-6) continue; const d = crossO / den; if (d < .05 || d > 98) { sPrev = null; continue; } const sv = (d * rx - Ox) * ux + (d * ry - Oy) * uy; if (sv < 0 || sv >= s.len) { sPrev = null; continue; }
      const p = sv / s.pw, i = Math.min(s.n - 1, p | 0), fu = p - i, step = sPrev === null ? d / F * 1.4 : Math.abs(sv - sPrev); sPrev = sv; const lv = Math.max(0, Math.min(4, Math.log2(Math.sqrt(Math.max(d / F, 1e-5) * Math.max(step, d / F)) * 128) + .35 | 0)), f = svFog(d), q = 1 - f, y0 = Math.max(0, Math.ceil(horizon + F * (eye - HT) / d)), y1 = Math.min(H - 1, Math.floor(horizon + F * eye / d)), lampK = VL ? VL * 1.35 / (1 + d * d * .16) : 0, dz = d / F;
      for (let y = y0, o = y0 * W + x; y <= y1; y++, o += W) {
        if (d >= dbuf[o]) continue; const z = eye - (y - horizon) * dz; let r, g, B, l = li;
        if (z >= b.H) { r = 116; g = 112; B = 104; } else {
          const k = z / b.SH, fl = k > 0 ? k | 0 : 0, T = TT[s.t[fl * s.n + i]][lv], h = T.w, ty = Math.min(h - 1, (1 - k + fl) * h | 0), P = T.d[ty * h + (fu * h | 0)]; if ((P >>> 24) < 128) { if (see) continue; r = 20; g = 20; B = 22; } else { r = P & 255; g = P >> 8 & 255; B = P >> 16 & 255; } if (z < .16) l *= .8 + z * 1.25;
        }
        if (lampK) l += lampK * SPOT[o]; r = r * l * f + f0 * q; g = g * l * f + f1 * q; B = B * l * f + f2 * q; buf[o] = 0xff000000 | (TONE[B > 1023 ? 1023 : B | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0]; dbuf[o] = d;
      }
    }
  }
}

// ================= 雪・まぶた =================
function svFlakes(w, dirX, dirY, F, horizon, eye) {
  const n = (LDM ? 500 : 1500) * w.fall | 0, S = 12, t = w.t, m = v => ((v % S) + S) % S, b = w.inside;
  for (let k = 0; k < n; k++) {
    const h = l9Hash(k, 11), x = m(l9Hash(k, 12) * S + t * (1.1 + h * .5) + Math.sin(t * .8 + k) * .25 - cam.x) - S / 2, y = m(l9Hash(k, 13) * S + t * .45 + Math.cos(t * .7 + k * 1.7) * .25 - cam.y) - S / 2, d = x * dirX + y * dirY; if (d < .25) continue; const z = 3.4 - ((l9Hash(k, 14) * 3.4 + t * (.5 + h * .35)) % 3.4), X = W / 2 + F * (y * dirX - x * dirY) / d | 0, Y = horizon + F * (eye - z) / d | 0; if (X < 0 || X >= W - 2 || Y < 0 || Y >= H - 2) continue; if (b && l245In(b, cam.x + x, cam.y + y, .1)) continue;
    const i = Y * W + X, r = Math.max(1, Math.min(3, F * .013 / d | 0)); for (let v = 0; v < r; v++) for (let u = 0; u < r; u++) if (dbuf[i + v * W + u] > d) fdMix(i + v * W + u, 250, 252, 255, .95);
  }
}
// まぶた：上下から、ぼんやり暗くなる。k = 1 で閉じる
function svLid(k) { const c = H / 2, o = c * (1.25 - k * 1.45), s = H * .2; for (let y = 0; y < H; y++) { const e = Math.max(0, Math.min(1, (Math.abs(y - c) - o) / s)); if (e <= 0) continue; const q = 1 - e * e * (3 - 2 * e); for (let i = y * W, n = i + W; i < n; i++) { const v = buf[i]; buf[i] = 0xff000000 | ((v >> 16 & 255) * q) << 16 | ((v >> 8 & 255) * q) << 8 | (v & 255) * q; } } }
