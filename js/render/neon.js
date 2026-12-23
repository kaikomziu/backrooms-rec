// ---------- 輝く下水道の描画（Level -206） ----------
// 画面の縦の列ごとに視線を奥へ進め、床は下から・天井は上から塗る（tube.js と同じ考え方）。床と天井が出会った所が壁になる
// 地形は 1 辺 N6.P のくり返し（端が無い）。煉瓦の壁は「壁に沿った長さ s」で場所が決まり、ネオン管は、その上を波打つ線（n6F）として描く
// 水面の画素は、はね返った線をたどり直して、壁と管を映す
// w.neon：{ hf, hc（床・天井の高さ）, sg（点ごとの区間の番号）, fk（床の種類 1 水 2 煉瓦 3 絨毯）, segs }
//   区間：{ v（0 x 方向・1 y 方向・3 柱）, c（軸の位置）, a0, a1, r（半分の幅）, z0（まっすぐな壁の高さ）, h1（アーチの高さ）, flat, nt（管の本数）, off（管のずれ）, st（階段の高さ）, dec（落書き） }
const N6 = { P: 64, RES: 16, N: 1024, M: 1023 };
const n6F = [0, 1, 2].map(() => new Float32Array(1025)), n6S = [0, 1, 2].map(() => new Float32Array(1025)), n6C = new Float32Array(3 * 3 * 256);
(() => {                                                                        // 管の道すじ。64 マスで元に戻る波だけを足す
  const q = 6.283185307 / 1024, f = [i => .285 + .075 * Math.sin(i * q * 9) + .04 * Math.sin(i * q * 21 + 1), i => .33 + .085 * Math.sin(i * q * 7 + 2.4) - .035 * Math.sin(i * q * 17), i => .7 + .07 * Math.sin(i * q * 8 + 4) + .035 * Math.sin(i * q * 19 + 2)];
  f.forEach((g, k) => { for (let i = 0; i <= 1024; i++) { n6F[k][i] = g(i); n6S[k][i] = (g(i + 1) - g(i - 1)) * 8; } });
})();
function n6At(m, x, y) {
  const gx = x * 16 + 2047.5, gy = y * 16 + 2047.5, ix = gx | 0, iy = gy | 0, u = gx - ix, v = gy - iy, a = (iy & 1023) << 10, b = (iy + 1 & 1023) << 10, c = ix & 1023, d = ix + 1 & 1023;
  const p = m[a + c] + (m[a + d] - m[a + c]) * u, q = m[b + c] + (m[b + d] - m[b + c]) * u; return p + (q - p) * v;
}
const n6I = (x, y) => ((y * 16 + 2048 | 0) & 1023) << 10 | ((x * 16 + 2048 | 0) & 1023);
const n6Wrap = d => { while (d > 32) d -= 64; while (d < -32) d += 64; return d; };
// 速くするための表：管からの距離の 2 乗 → まわりの壁を照らす強さ。壁の長さ W ごとの、管の位置と傾き
const n6G = new Float32Array(2049); for (let i = 0; i <= 2048; i++) { const d2 = i / 128; n6G[i] = 1.05 / (1 + d2 * 20) + .17 / (1 + d2 * 1.8); }
const n6WT = new Map();
function n6Tab(W0) {
  let t = n6WT.get(W0); if (t) return t; t = { F: [], I: [] }; for (let k = 0; k < 3; k++) { t.F.push(n6F[k].map(v => v * W0)); t.I.push(n6S[k].map(v => 1 / (1 + v * v * W0 * W0))); } n6WT.set(W0, t); return t;
}
function n6Atan(y, x) {                                                         // y >= 0 だけの、速い atan2
  const a = x < 0 ? -x : x, t = y < a ? y / a : a / (y || 1e-9), q = t * t; let v = ((-.0464964749 * q + .15931422) * q - .327622764) * q * t + t; if (y >= a) v = 1.5707963 - v; return x < 0 ? 3.1415927 - v : v;
}
let n6r = 0, n6g = 0, n6b = 0, n6Red = 0;
function n6Colors(t) {                                                          // 管の色：ゆっくり、明るい色のあいだを行き来する
  for (let k = 0; k < 3; k++) for (let i = 0; i < 256; i++) {
    const h = ((218 + 104 * Math.sin(t * .11 + k * 2.15 + Math.sin(i / 256 * 6.2832 * 3 + k) * .8)) % 360) / 60, x = 1 - Math.abs(h % 2 - 1), j = (k * 256 + i) * 3; let r = 0, g = 0, b = 0;
    if (h < 1) { r = 1; g = x; } else if (h < 2) { r = x; g = 1; } else if (h < 3) { g = 1; b = x; } else if (h < 4) { g = x; b = 1; } else if (h < 5) { r = x; b = 1; } else { r = 1; b = x; }
    const e = n6Red; n6C[j] = (r * 235 + 20) * (1 - e) + 330 * e; n6C[j + 1] = (g * 205 + 20) * (1 - e) + 12 * e; n6C[j + 2] = (b * 245 + 20) * (1 - e) + 26 * e;
  }
}
// 壁・天井の 1 点の色を n6r, n6g, n6b に入れる。lp：カメラのライト / pw：1 画素の幅
function n6Wall(w, G, x, y, z, lp, pw, fine) {
  const M = w.neonMat; let tu, tv, s, W0, ax, end = false, T = M.brick, core = true;
  if (G.v === 3) {                                                              // 柱：管が、らせんに巻きつく
    const a = Math.atan2(n6Wrap(y - G.y), n6Wrap(x - G.x)); tu = a * G.r; tv = -z; ax = G.x; const q = z - (a / 6.2832) * .8 - G.off * .01, d = Math.abs(q - Math.round(q / .8) * .8);
    const j = (((tv * 128) & 127) << 7) | ((tu * 128) & 127), k = ((G.off + z * 14) & 255) * 3; n6Mix(T, j, k, d, pw, 1, lp, true); return;
  }
  if (G.v) { ax = y; s = n6Wrap(x - G.c); } else { ax = x; s = n6Wrap(y - G.c); } const lat = s, al = Math.abs(lat), st = G.st ? n6Step(G, ax) : 0, zz = z - st;
  const i0 = ax * 16 + G.off + 4096, ii = i0 | 0, iu = i0 - ii, i = ii & 1023;
  if (G.flat) {                                                                 // 個室・へこみ：平らな天井。管は壁の上のほうを一周する
    const top = zz > G.z0 - .03; T = G.room ? top ? M.ceil : M.paper : M.brick; const edge = al > G.r - .1; tu = top ? ax : edge ? ax : lat; tv = top ? lat : -zz; const d = top ? .3 + Math.min(G.r - al, 1) * .8 : Math.abs(zz - G.z0 * .86 - Math.sin(tu * 3) * .025);
    const j2 = (((tv * 128) & 127) << 7) | ((tu * 128) & 127); n6Mix(T, j2, (i >> 2) * 3, d, pw, G.room ? 1.1 : .8, lp, !top && G.nt); if (G.lit) { const q = T.near, v = G.lit * (.12 + .22 * Math.max(0, zz) * Math.max(0, zz)) * lightLevel; n6r += q.r[j2] * v; n6g += q.g[j2] * v * 1.04; n6b += q.b[j2] * v * 1.1; } return;
  }
  const q = al / G.r, prof = q < 1 ? G.z0 + G.h1 * Math.sqrt(1 - q * q) : 0; W0 = G.W;
  if (zz < prof - .13 && q < .95) { end = true; core = false; }
  s = zz < G.z0 ? zz : G.z0 + n6Atan((zz - G.z0) / G.h1, q) * G.ra; if (lat > 0) s = W0 - s;
  if (end) { tu = lat; tv = -zz; } else { tu = ax; tv = s; }
  const j = (((tv * 128) & 127) << 7) | ((tu * 128) & 127); let R = 0, Gg = 0, B = 0, cR = 0, cG = 0, cB = 0;
  const Tb = G.tb, ci = i >> 2, wd = .017 + pw * .5, wq = wd * wd, wl = wq * 81;
  for (let k = 0; k < G.nt; k++) {
    const F0 = Tb.F[k], f = s - F0[i] - (F0[i + 1] - F0[i]) * iu, d2 = f * f * Tb.I[k][i], c = (k * 256 + ci) * 3, a = n6G[d2 > 15.9 ? 2047 : (d2 * 128 + .5) | 0], r = n6C[c], g = n6C[c + 1], b = n6C[c + 2]; R += r * a; Gg += g * a; B += b * a;
    if (core && d2 < wl) { const e2 = d2 / wq, h = .62 / (1 + e2 * .8), n = e2 < 1 ? 1 : e2 < 2.89 ? (1.7 - Math.sqrt(e2)) / .7 : 0; cR += r * h + n * (330 + r * .6); cG += g * h + n * (330 + g * .6); cB += b * h + n * (330 + b * .6); }
  }
  const m = lightLevel, tr = (fine ? T.near : T.far).r[j]; let l0 = tr / 128, l1 = l0, l2 = l0;
  if (G.dec && !end) for (const D of G.dec) {                                   // 落書き
    const u = n6Wrap(ax - D.a) / D.w + .5, sd = D.side > 0 ? W0 - s : s, v = 1 - (sd - D.s0) / D.h; if (u > 0 && u < 1 && v > 0 && v < 1) { const uu = D.flip ? 1 - u : u, p = ((v * 128 | 0) << 7) | (uu * 128 | 0), A = D.tex.a[p] / 255; if (A) { l0 += (D.tex.r[p] / 95 - l0) * A; l1 += (D.tex.g[p] / 95 - l1) * A; l2 += (D.tex.b[p] / 95 - l2) * A; R += 26 * A; Gg += 26 * A; B += 26 * A; } }
  }
  const am = 5 + lp * 150, amb = 9 + lp * 165; n6r = l0 * (R * m + am) + cR * m; n6g = l1 * (Gg * m + am) + cG * m; n6b = l2 * (B * m + amb) + cB * m;
}
function n6Mix(T, j, c, d, pw, k, lp, core) {
  const a = (.8 / (1 + d * d * 26) + .16 / (1 + d * d * 3)) * k * lightLevel, r = n6C[c], g = n6C[c + 1], b = n6C[c + 2], q = T.near, l = lp * 170 + 7; n6r = q.r[j] / 128 * (r * a + l); n6g = q.g[j] / 128 * (g * a + l); n6b = q.b[j] / 128 * (b * a + l);
  if (core) { const e = d / (.015 + pw * .5); if (e < 9) { const h = .6 / (1 + e * e * .8) * lightLevel, n = (e < 1 ? 1 : e < 1.7 ? (1.7 - e) / .7 : 0) * lightLevel; n6r += r * h + n * (330 + r * .6); n6g += g * h + n * (330 + g * .6); n6b += b * h + n * (330 + b * .6); } }
}
// 階段の区間の、床の高さ（一段 .1）
function n6Step(G, ax) { let d = ax - G.a0; d -= Math.floor(d / 64) * 64; const L = G.a1 - G.a0; if (d > L) d = d > 32 + L / 2 ? 0 : L; const e = Math.min(d, L - d) - G.pad; return e <= 0 ? 0 : Math.min(G.st, Math.ceil(e / .24) * .1); }
const n6RR = new Float32Array(1620), n6Ok = new Uint8Array(540);
function renderNeon(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const c = w.neon, { hf, hc, sg, fk, segs } = c, M = w.neonMat, far = LDM ? 20 : 30, tm = performance.now() / 1000, sMin = LDM ? .06 : .045, sK = LDM ? .05 : .04, cx = cam.x, cy = cam.y;
  n6Red = w.red || 0; n6Colors(w.t || 0);
  for (let x = 0; x < W; x++) {
    const camX = 2 * x / W - 1, rx = dirX + plX * camX, ry = dirY + plY * camX, len = Math.hypot(rx, ry); let yLo = H, yHi = -1, t0 = .03, f0 = n6At(hf, cx + rx * t0, cy + ry * t0), c0 = n6At(hc, cx + rx * t0, cy + ry * t0); if (x % 2 === 0) n6Ok.fill(0);
    while (t0 < far && yHi + 1 < yLo) {
      const t1 = t0 + Math.max(t0 < 1.4 ? .032 : sMin, t0 * sK), px = cx + rx * t1, py = cy + ry * t1, f1 = n6At(hf, px, py), c1 = n6At(hc, px, py), syF = horizon + F * (eye - f1) / t1, syC = horizon - F * (c1 - eye) / t1, dt = t1 - t0;
      if (syF < yLo || syC > yHi) {
        const fog = Math.exp(-t1 * fogK), lampK = VL ? VL * Math.min(1.3, 2.6 / (1 + t1 * t1 * .1 + t1 * .4)) : 0, fine = t1 < 3.2, pw = t1 / F;
        if (syC > yHi) {
          const ya = yHi + 1, yb = Math.min(yLo - 1, Math.floor(syC)); yHi = Math.max(yHi, yb);
          for (let y = ya; y <= yb; y++) {
            const sl = (horizon - y) / F, den = (c1 - c0) - sl * dt; let s = den ? (eye + sl * t0 - c0) / den : 1; if (!(s > 0)) s = 0; else if (s > 1) s = 1;
            const t = t0 + dt * s, wx = cx + rx * t, wy = cy + ry * t, i = y * W + x; dbuf[i] = t; n6Wall(w, segs[sg[n6I(wx, wy)]], wx, wy, eye + sl * t, lampK ? lampK * SPOT[i] : 0, pw, fine); buf[i] = shade(n6r, n6g, n6b, 1, fog);
          }
        }
        if (syF < yLo) {
          const ya = Math.max(yHi + 1, Math.ceil(syF)), yb = yLo - 1; yLo = Math.min(yLo, ya);
          for (let y = ya; y <= yb; y++) {
            const sl = (horizon - y) / F, den = (f1 - f0) - sl * dt; let s = den ? (eye + sl * t0 - f0) / den : 1; if (!(s > 0)) s = 0; else if (s > 1) s = 1;
            const t = t0 + dt * s, wx = cx + rx * t, wy = cy + ry * t, z = eye + sl * t, i = y * W + x, k = fk[n6I(wx, wy)], lp = lampK ? lampK * SPOT[i] : 0; dbuf[i] = t;
            if (k === 1 && z < .012) {                                          // 水面
              const y2 = y & ~1, o = y2 * 3;
              if (!n6Ok[y2]) {
                n6Ok[y2] = 1; const a = 1 / (1 + t * .16), wv = (Math.sin(wx * 7.1 + tm * 1.3 + Math.sin(wy * 5.3 - tm * .7) * 1.6) + Math.sin(wy * 8.7 - tm * 1.1 + Math.sin(wx * 4.1 + tm * .5) * 1.4)) * .5, w2 = Math.sin((wx - wy) * 23 + tm * 2.1 + wv * 2) * .5;
                const j = (wv * .055 + w2 * .035) * a, m = Math.max(.02, -sl) * (1 + (wv * .07 + w2 * .05) * a), dx = rx - ry * j, dy = ry + rx * j; let S0 = 0, ds = .06, S1 = 0, hit = false;
                while (S1 < 16) { S0 = S1; S1 += ds; ds = Math.min(1, ds * 1.32); if (m * S1 >= n6At(hc, wx + dx * S1, wy + dy * S1)) { hit = true; break; } }
                if (hit) { for (let q = 0; q < 5; q++) { const e = (S0 + S1) / 2; if (m * e >= n6At(hc, wx + dx * e, wy + dy * e)) S1 = e; else S0 = e; } const X = wx + dx * S1, Y = wy + dy * S1, T = t + S1, f2 = Math.exp(-S1 * fogK); n6Wall(w, segs[sg[n6I(X, Y)]], X, Y, m * S1, 0, T / F * 1.6, false); n6RR[o] = n6r * f2; n6RR[o + 1] = n6g * f2; n6RR[o + 2] = n6b * f2; }
                else n6RR[o] = n6RR[o + 1] = n6RR[o + 2] = 0;
              }
              const fr = .5 + .34 * Math.max(0, 1 + sl * 1.1 / len), sp = lp * 24; buf[i] = shade(n6RR[o] * fr + 3 + sp, n6RR[o + 1] * fr + 5 + sp, n6RR[o + 2] * fr + 8 + sp, 1, fog); continue;
            }
            // 歩道・段・絨毯。まわりの管の色を、弱く受ける
            const G = segs[sg[n6I(wx, wy)]], ax = G.v === 1 ? wy : G.v === 3 ? G.x : wx, ci = ((ax * 16 + G.off + 4096 | 0) & 1023) >> 2, a = ci * 3, b = (256 + ci) * 3, e = (512 + ci) * 3, T = k === 3 ? M.carpet : M.walk, fz = (z + .02) * 10, wall = Math.abs(fz - Math.round(fz)) > .07, tu = wall ? (wx + wy) * 128 : wx * 128, tv = wall ? -z * 128 : wy * 128, j = ((tv & 127) << 7) | (tu & 127), q = (fine ? T.near : T.far), lit = (wall ? .06 : .17) * lightLevel, l = lp * 170 + 5;
            buf[i] = shade(q.r[j] / 128 * ((n6C[a] + n6C[b] + n6C[e]) * lit + l), q.g[j] / 128 * ((n6C[a + 1] + n6C[b + 1] + n6C[e + 1]) * lit + l), q.b[j] / 128 * ((n6C[a + 2] + n6C[b + 2] + n6C[e + 2]) * lit + l + 2), 1, fog);
          }
        }
      }
      t0 = t1; f0 = f1; c0 = c1;
    }
    for (let y = yHi + 1; y < yLo; y++) { const i = y * W + x; buf[i] = shade(0, 0, 0, 0, 0); dbuf[i] = 1e9; }
    zbuf[x] = 1e9;
  }
}
