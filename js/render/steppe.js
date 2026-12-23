// ---------- Level 420η（古代の草原）の描画 ----------
// 空 → 地面（草・道・水）→ 木・動物・草・天幕を近い順に → 焚き火・湯けむり・雨。箱は、このあと renderer.js の drawBoxes が描く
let stOff = null;
const ST_FD = 9.5;                                          // 草を 1 株ずつ密に描く距離。その先は、まばらな株と地面の絵でつなぐ
function renderSteppe(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const day = LL / 1.25 * (1 - w.rain * .2), P = L420.P, f0 = FOG[0] * (1 - w.rain * .16), f1 = FOG[1] * (1 - w.rain * .13), f2 = FOG[2] * (1 - w.rain * .1); FOG[0] = f0; FOG[1] = f1; FOG[2] = f2;
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); foR.fill(f0); foG.fill(f1); foB.fill(f2);
  stSky(w, dirX, dirY, plX, plY, F, horizon, day, f0, f1, f2); stGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL, day);
  const cx = cam.x, cy = cam.y, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, far: 100 }, vis = sbVis, t = w.t; vis.length = 0;
  const at = (x, y, wd, far) => { const dx = l420W(x - cx), dy = l420W(y - cy), z = dx * dirX + dy * dirY; if (z < .3 || z > far) return 0; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + wd) return 0; stL = l; return z; };
  for (const m of w.meshes) { const dx = m.x - cx, dy = m.y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > m.far || z < -m.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + m.r * half) continue; vis.push([d - m.r * .5, () => sbQuads(m.q, env)]); }
  for (const s of w.trees) { const z = at(s.x, s.y, s.wd, 96); if (!z) continue; const l = stL + Math.sin(t * .8 + s.x) * .014 * s.h; if (z < 34) stShade(z, stL, s.wd * .4, .15, env); const k = s.k * 1.12 * day; vis.push([z, () => foCard(s.T, z, l, -.03, s.h, s.wd, [k, k, k * .96], env, s.f)]); }
  for (const b of w.live) { const z = at(b.x, b.y, 1.4, b.wolf ? 80 : 90); if (!z) continue; const l = stL; if (z < 26) stShade(z, l, b.h * .42, .4, env); const v = stBeast(b, dirX, dirY); vis.push([z, () => foCard(v[0], z, l, (b.z || 0) - .02, b.h, b.h * 1.333, [day * 1.12, day * 1.1, day * 1.06], env, v[1])]); }
  if (w.fish) { const q = w.fish, z = at(q.x, q.y, 1, 40); if (z) { const l = stL; vis.push([z, () => foCard(L420B.salmon, z, l, q.z, .16, .34, [day, day, day], env, q.f)]); } }
  // ---- 近くの草。風の波が、草の上を渡っていく ----
  // 株の並びも風の波も、200 マスでちょうど一周する数にする（端をまたいでも、景色が変わらない）
  const q0 = Math.PI / 100, md = (v, n) => ((v % n) + n) % n, NC = LDM ? 286 : 434, G = P / NC, n = Math.ceil(ST_FD / G), bx = Math.floor(cx / G), by = Math.floor(cy / G), gr = L420B.grass, lawn = w.lawn.filter(o => Math.hypot(l420W(o.x - cx), l420W(o.y - cy)) < 40), tuft = (x, y, z, h1, h2, k0) => {
    const q = l420Kind(w, x, y); if (q === 1 || q === 2 || q > 5) return; const wave = Math.sin((x * 18 + y * 11) * q0 - t * 1.7 + Math.sin(x * q0 * 6) + Math.sin(y * q0 * 7)), g = stDry(x, y), k = (.84 + .12 * wave + h1 * .24) * day * k0, sw = Math.sin(t * 1.9 + (x * 41 + y * 32) * q0) * .05 + wave * .05; let T, h, wd = 2;
    if (q === 4) { T = L420B.wheat[h1 * 2 | 0]; h = .42 + h2 * .08; } else if (q === 3) { if (h2 < .45) { T = L420B.reed[h1 * 2 | 0]; h = .7 + h1 * .3; wd = .73; } else { T = gr[1]; h = .26; } } else if (q === 5) { if (h2 < .6) return; T = gr[1]; h = .2; } else { T = gr[g < .3 ? h1 * 2 | 0 : g > .7 ? 2 + (h1 * 2 | 0) : 1 + (h1 * 2 | 0)]; h = .27 + h2 * .16 + g * .05; for (const o of lawn) { const e = Math.hypot(l420W(o.x - x), l420W(o.y - y)) / o.r; if (e < 1) h = Math.min(h, .1 + .3 * Math.max(0, e - .7) + h2 * .03); } }
    const l = stL; vis.push([z, () => foCard(T, z, l + sw * h, -.01, h * Math.min(1, stF * 1.6), h * wd, [k, k, k * .98], env, h2 > .5)]);
  };
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const X0 = bx + i, Y0 = by + j, X = md(X0, NC), Y = md(Y0, NC), x = (X0 + l9Hash(X, Y, 1)) * G, y = (Y0 + l9Hash(X, Y, 2)) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; if (z < .5 || z > ST_FD) continue; stL = dy * dirX - dx * dirY; if (Math.abs(stL) > z * pl + .5) continue; stF = Math.min(1, (z - .3) * 1.1); tuft(x, y, z, l9Hash(X, Y, 3), l9Hash(X, Y, 4), 1); }
  if (!LDM) { const NF = 133, g = P / NF, m = Math.ceil(30 / g), ax = Math.floor(cx / g), ay = Math.floor(cy / g); stF = 1; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const X0 = ax + i, Y0 = ay + j, X = md(X0, NF), Y = md(Y0, NF), x = (X0 + l9Hash(X, Y, 5)) * g, y = (Y0 + l9Hash(X, Y, 6)) * g, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; if (z < ST_FD - 1 || z > 30) continue; stL = dy * dirX - dx * dirY; if (Math.abs(stL) > z * pl + .8) continue; tuft(x, y, z, l9Hash(X, Y, 7), l9Hash(X, Y, 8), 1.04); } }
  vis.sort((a, b) => a[0] - b[0]); for (const v of vis) v[1]();
  for (const o of w.fires) { const dx = l420W(o.x - cx), dy = l420W(o.y - cy); if (dx * dx + dy * dy < 600) foFire({ t }, { x: cx + dx, y: cy + dy }, env); }
  if (w.steam) stSteam(w, env); if (w.rain > .02) stRain(w, F);
}
let stL = 0, stF = 1;
// 枯れ草の割合（0 緑 〜 1 枯れ草）。地面の絵と、草の株の色をそろえる
const stDry = (x, y) => { const m = L420T.macro, u = l420B(x) * 4, v = l420B(y) * 4, a = (m[((v * .64 & 127) << 7) + (u * .64 & 127)] + m[((v * 1.12 & 127) << 7) + (u * 1.12 & 127)]) / 510; return Math.max(0, Math.min(1, (a - .36) * 4.6)); };
function stBeast(b, dirX, dirY) {
  const S = L420B.beast[b.k], q = b.a - Math.atan2(l420W(b.y - cam.y), l420W(b.x - cam.x)), s = Math.sin(q), c = Math.cos(q); // c>0：向こうを向いている
  if (Math.abs(s) < .42) return [c > 0 ? S.back : b.mode === 'graze' ? S.frontG : S.front, false]; return [b.mode === 'run' ? S.run[(b.ph | 0) & 3] : b.mode === 'graze' ? S.graze : S.stand, s < 0];
}
function stSky(w, dirX, dirY, plX, plY, F, horizon, day, f0, f1, f2) {
  const S = L420S, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5))), g = w.rain * .7; if (yh <= 0) return;
  for (let x = 0; x < W; x++) {
    const c = 2 * (x + .5) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, hl = 1 / Math.sqrt(rx * rx + ry * ry); let U = Math.atan2(ry, rx) / 6.283185307 + w.t * .0004; U -= Math.floor(U); const u = U * S.w | 0;
    for (let y = 0, i = x; y < yh; y++, i += W) { const e = (horizon - y) / F * hl, v = Math.min(S.h - 1, e * 150 | 0), k = v * S.w + u, q = 1 - Math.min(1, e * 9), r = (S.r[k] * day * (1 - g) + 218 * day * g), gg = (S.g[k] * day * (1 - g) + 225 * day * g), b = (S.b[k] * day * (1 - g) + 230 * day * g); buf[i] = 0xff000000 | (TONE[b + (f2 - b) * q | 0] << 16) | (TONE[gg + (f1 - gg) * q | 0] << 8) | TONE[r + (f0 - r) * q | 0]; }
  }
  dbuf.fill(1e9, 0, yh * W);
}
function stGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL, day) {
  const f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], N = L420.N, KT = L420T.kinds, MC = L420T.macro, K = w.kind, DR = L420T.dry, tm = w.t, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5)));
  if (!stOff) { stOff = new Int32Array(TS * TS); for (let i = 0; i < TS * TS; i++) stOff[i] = [0, 0, 1, -1, N, -N][l9Hash(i, 77) * 6 | 0]; }
  const MEAN = [[86, 102, 56], [138, 120, 90], [170, 156, 126], [82, 76, 52], [176, 146, 74], [72, 72, 42]];
  for (let y = yh; y < H; y++) {
    const dist = F * eye / (y - horizon), row = y * W; dbuf.fill(dist, row, row + W);
    if (dist > 330) { buf.fill(0xff000000 | (TONE[f2 | 0] << 16) | (TONE[f1 | 0] << 8) | TONE[f0 | 0], row, row + W); continue; }
    const f = dist < 63 ? sbExp[dist * 16 | 0] : Math.exp(-dist * w.fogK), q = 1 - f, far = dist > 3, sx = dist * 2 * plX / W, sy = dist * 2 * plY / W, flat = Math.min(.72, dist / 26), i1 = 1 - flat, lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0, und = .74 + .3 * Math.min(1, dist / ST_FD), wk = Math.min(.86, .3 + dist * .05), my = Math.max(0, Math.min(PH - 1, 2 * horizon - y | 0)), sk = Math.min(1, (y - horizon) / (H * .55)), s0 = f0 - 48 * sk, s1 = f1 - 34 * sk, s2 = f2 - 10 * sk;
    let fx = cam.x + dist * (dirX - plX), fy = cam.y + dist * (dirY - plY), u = l420B(fx) * 4, v = l420B(fy) * 4; const du = sx * 4, dv = sy * 4;
    for (let x = 0; x < W; x++) {
      const ti = ((fy * TS) & TM) * TS + ((fx * TS) & TM); let ki = (v | 0) * N + (u | 0) + (dist < 40 ? stOff[ti] : 0); if (ki < 0) ki += N * N; else if (ki >= N * N) ki -= N * N;
      const k = K[ki], m2 = MC[((v * 1.12 & 127) << 7) + (u * 1.12 & 127)]; let r, g, b, l = und * day * (.8 + m2 * .0016);
      if (k < 6) {
        const t = far ? KT[k].far : KT[k].near, mm = MEAN[k]; r = t.r[ti] * i1 + mm[0] * flat; g = t.g[ti] * i1 + mm[1] * flat; b = t.b[ti] * i1 + mm[2] * flat; if (k === 1 || k === 2) l = day * 1.02;
        if (k === 0) { let d = ((MC[((v * .64 & 127) << 7) + (u * .64 & 127)] + m2) / 510 - .36) * 4.6; d = d < 0 ? 0 : d > 1 ? 1 : d; const e = far ? DR.far : DR.near; r += (e.r[ti] * i1 + 140 * flat - r) * d; g += (e.g[ti] * i1 + 128 * flat - g) * d; b += (e.b[ti] * i1 + 86 * flat - b) * d; }
      } else {   // 水：空を映し、小さく波立つ
        const n = MC[(((v * 8.96 + tm * 5) & 127) << 7) + ((u * 7.04 + tm * 9) & 127)] + MC[(((v * 4.96 - tm * 6) & 127) << 7) + ((u * 11.04 + tm * 3) & 127)], e = Math.max(0, Math.min(1, wk + (n - 236) * .0032)), a = k === 6 ? [116, 112, 86] : [52, 70, 66]; r = a[0] + (s0 - a[0]) * e; g = a[1] + (s1 - a[1]) * e; b = a[2] + (s2 - a[2]) * e; l = day; if (w.rain > .3 && l9Hash(fx * 9 | 0, fy * 9 | 0, tm * 7 | 0) > .985) { r += 40; g += 40; b += 40; }
      }
      if (lampK) l += lampK * SPOT[row + x]; r = r * l * f + f0 * q; g = g * l * f + f1 * q; b = b * l * f + f2 * q;
      buf[row + x] = 0xff000000 | (TONE[b > 1023 ? 1023 : b | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0];
      fx += sx; fy += sy; u += du; v += dv; if (u < 0) u += N; else if (u >= N) u -= N; if (v < 0) v += N; else if (v >= N) v -= N;
    }
  }
}
// 物の下の、やわらかい影
function stShade(d, lat, r, a, env) {
  const { F, horizon, eye } = env, X = W / 2 + F * lat / d, rx = F * r / d, y0 = Math.max(0, Math.ceil(horizon + F * eye / (d + r))), y1 = Math.min(H - 1, horizon + F * eye / Math.max(.2, d - r) | 0), cy = (y0 + y1) / 2, ry = Math.max(1, (y1 - y0) / 2);
  for (let y = y0; y <= y1; y++) for (let x = Math.max(0, X - rx | 0); x <= Math.min(W - 1, X + rx); x++) { const u = (x - X) / rx, v = (y - cy) / ry, e = 1 - u * u - v * v; if (e <= 0) continue; const i = y * W + x, c = buf[i], k = 1 - a * Math.min(1, e * 1.6); buf[i] = 0xff000000 | (((c >> 16 & 255) * k) << 16) | (((c >> 8 & 255) * k) << 8) | ((c & 255) * k); }
}
function stSteam(w, env) {
  const { dirX, dirY, F, horizon, eye } = env, dx = l420W(w.steam.x - cam.x), dy = l420W(w.steam.y - cam.y); if (dx * dx + dy * dy > 900) return;
  for (let k = 0; k < 16; k++) { const s = l9Hash(k, 5), t = (w.t * .13 * (.7 + s) + s * 5) % 1, x = dx + (l9Hash(k, 6) - .5) * 2.6 + t * .5, y = dy + (l9Hash(k, 7) - .5) * 2.1, d = x * dirX + y * dirY; if (d < .5) continue; const px = F / d, X = W / 2 + px * (y * dirX - x * dirY), r = px * (.22 + t * .5), Y = horizon + px * (eye - .1 - t * 1.3), a = Math.sin(t * 3.14) * .2; if (r > 160) continue; for (let v = Math.max(0, Math.ceil(Y - r)); v <= Math.min(H - 1, Y + r); v++) for (let u = Math.max(0, Math.ceil(X - r)); u <= Math.min(W - 1, X + r); u++) { const i = v * W + u; if (dbuf[i] < d - .5) continue; const p = (u - X) / r, q = (v - Y) / r, e = 1 - p * p - q * q; if (e > 0) fdMix(i, 236, 240, 242, e * e * a); } }
}
// おだやかな雨：細く、まばらな筋
function stRain(w, F) { const n = w.rain * 120 | 0; for (let k = 0; k < n; k++) { const x = Math.random() * W | 0, y = Math.random() * H | 0, l = 5 + Math.random() * 11 | 0; for (let j = 0; j < l && y + j < H; j++) { const u = x - (j >> 3); if (u >= 0) fdMix((y + j) * W + u, 214, 222, 228, .24); } } }
