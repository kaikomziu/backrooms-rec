// ---------- Level 72（白昼夢）の描画 ----------
// 順番：地面・プール・海（高さの地図を、画面の縦 1 列ずつ手前から奥へ） → 面でできた物 → 低木・花・背の高い草 → 空 → 流れる雲 → 透明な円
// ・草は、細かい高さの絵（v72Grass）のぶんだけ本当に盛り上げるので、丘の線にも、近くの足もとにも、葉先が出る
// ・水面は、空の映り込みと、折れ曲がって見える底・壁のタイルを、見る角度で混ぜる
// ・空もよう（V72_SKY）は 4 種類。一貫した天気は無く、90 秒ごとに次の空へ、ゆっくり移る
const V72_SKY = [
  { zen: [204, 154, 218], hor: [232, 204, 230], sun: [1.02, .95, .95], amb: [.54, .47, .57], cl: [248, 230, 242], cov: .5, st: 3.2 },      // 桃色
  { zen: [66, 136, 224], hor: [170, 206, 240], sun: [1.14, 1.07, .9], amb: [.42, .48, .56], cl: [248, 250, 255], cov: .4, st: 1.5 },       // 晴れた青
  { zen: [104, 122, 154], hor: [238, 208, 184], sun: [.95, .8, .64], amb: [.45, .47, .53], cl: [146, 148, 166], cov: .72, st: 1.7 },      // 雲の多い、夕方のような空
  { zen: [150, 174, 208], hor: [206, 214, 228], sun: [.9, .88, .84], amb: [.52, .54, .58], cl: [230, 234, 244], cov: .55, st: 2.2 },      // 薄く霞んだ空
];
const V72_FAR = 84, v72O = [0, 0, 0], v72Wx = new Int16Array(PH), v72Wc = new Uint32Array(PH);      // 後ろの 2 つ：左どなりの列の水の色（水面は、横 2 画素ずつまとめて計算する）
let v72G = null, v72N = null, v72Cd = null, v72Tmp = null;

// 空もようを、時刻から決める（同じ種・同じ時刻なら、全員同じ）
function v72Sky(w, t) {
  const n = Math.floor(t / 90), k = v72S(52, 90, t - n * 90), pick = i => i === 0 ? 0 : (l9Hash(i, w.seed % 997, 3) * 4) | 0, a = V72_SKY[pick(n)], b = V72_SKY[pick(n + 1)], m = (p, q) => p.map((v, i) => v + (q[i] - v) * k), s = w.sk = { cov: a.cov + (b.cov - a.cov) * k, st: a.st + (b.st - a.st) * k }; for (const c of ['zen', 'hor', 'sun', 'amb', 'cl']) s[c] = m(a[c], b[c]); w.fog = s.hor; w.skyNo = k > .5 ? pick(n + 1) : pick(n); return s;
}

// 草の絵：1 枚 = 4 マス。r,g,b と高さ h（0〜1）を、縮小版つきで持つ
function v72Grass() {
  if (v72G) return v72G; const N = 512, R = mulberry32(7272), a = new Float32Array(N * N), M = N - 1, big = new Float32Array(64 * 64).map(() => R()), hue = new Float32Array(32 * 32).map(() => R());
  const lat = (T, n, x, y) => { const u = x / N * n, v = y / N * n, i = u | 0, j = v | 0, p = u - i, q = v - j, m = n - 1, s = p * p * (3 - 2 * p), t = q * q * (3 - 2 * q), A = T[(j & m) * n + (i & m)], B = T[(j & m) * n + (i + 1 & m)], C = T[(j + 1 & m) * n + (i & m)], D = T[(j + 1 & m) * n + (i + 1 & m)]; return (A + (B - A) * s) * (1 - t) + (C + (D - C) * s) * t; };
  for (let i = 0; i < N * N; i++) a[i] = R() ** 1.6;
  let L = { n: N, b: 9, h: new Float32Array(N * N), c: new Float32Array(N * N * 3) }; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, q = lat(big, 64, x, y), u = lat(hue, 32, x, y), bl = Math.max(a[i], a[y * N + (x + 1 & M)] * .72, a[(y + 1 & M) * N + x] * .72), h = L.h[i] = Math.min(1, .16 + q * .4 + bl * .5), k = .34 + h * .98, d = R() < .05 ? 1 : 0; L.c[i * 3] = (74 + u * 34 + d * 46) * k; L.c[i * 3 + 1] = (132 + u * 16 + d * 18) * k; L.c[i * 3 + 2] = (44 + u * 8 + d * 26) * k;
  }
  v72G = [L]; while (L.n > 4) { const n = L.n >> 1, o = { n, b: L.b - 1, h: new Float32Array(n * n), c: new Float32Array(n * n * 3) }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, p = [y * 2 * L.n + x * 2, y * 2 * L.n + x * 2 + 1, (y * 2 + 1) * L.n + x * 2, (y * 2 + 1) * L.n + x * 2 + 1]; for (const k of p) { o.h[i] += L.h[k] / 4; for (let j = 0; j < 3; j++) o.c[i * 3 + j] += L.c[k * 3 + j] / 4; } } v72G.push(L = o); }
  // 雲と波に使う、なめらかなゆらぎ（256×256。端はつながる）
  const S = 256, F = v72N = new Float32Array(S * S); for (let o = 0, n = 4, k = .5; o < 6; o++, n *= 2, k *= .52) { const T = new Float32Array(n * n).map(() => R()); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) F[y * S + x] += lat(T, n, x * 2, y * 2) * k; } let lo = 9, hi = -9; for (const v of F) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < S * S; i++) F[i] = (F[i] - lo) / (hi - lo); return v72G;
}
const v72Noise = (u, v) => { u *= 256; v *= 256; const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, i0 = i & 255, i1 = i + 1 & 255, p = (j & 255) << 8, q = (j + 1 & 255) << 8, N = v72N; return (N[p + i0] * (1 - a) + N[p + i1] * a) * (1 - b) + (N[q + i0] * (1 - a) + N[q + i1] * a) * b; };

// 空の色。(x, y)：水平の向き（長さ 1）、e：高さ（水平を 1 としたときの上向き）
function v72SkyAt(w, x, y, e, O) {
  const s = w.sk, k = 1 - Math.exp(-Math.max(0, e) * 2.6), Q = 1 / (Math.max(0, e) + .16), t = w.t * .0011, u = x * Q * .075 + t, v = y * Q * .075 * s.st, n = v72Noise(u, v) * .72 + v72Noise(u * 2.7 + .3, v * 2.1 - t) * .28, c = Math.max(0, Math.min(1, (n - 1 + s.cov) * 3.1)) * Math.min(1, e * 7), a = c * c * (3 - 2 * c) * .86, g = 1 - .2 * Math.max(0, c - .5), sn = Math.max(0, (x * L72.SUN[0] + y * L72.SUN[1] + e * L72.SUN[2]) / Math.sqrt(1 + e * e)), s2 = sn * sn, s8 = s2 * s2 * s2 * s2, sg = s8 * s8 * s8 * 34;
  for (let j = 0; j < 3; j++) { const b = s.hor[j] + (s.zen[j] - s.hor[j]) * k; O[j] = b + (s.cl[j] * g - b) * a + sg; }
}
// 水面の色。dx・dy：視線の水平の向き（長さ 1）、sl：下向きの傾き（水平を 1 として）、t：水平の距離、p：プール（無ければ海）
function v72Water(w, X, Y, dx, dy, sl, t, p, dep, O) {
  const s = w.sk, T = w.t, am = Math.max(0, 1 - t / 60), q = p ? .9 : .42, a1 = v72Noise(X * .11 * q + T * .013, Y * .11 * q + T * .009) - .5, a2 = v72Noise(X * .29 * q - T * .017, Y * .29 * q + T * .021) - .5, b1 = v72Noise(X * .13 * q - T * .011, Y * .12 * q + .4 + T * .014) - .5, k = (p ? .19 + (w.boil === p ? .5 : 0) : .3) * am; let nx = (a1 + a2 * .7) * k, ny = (b1 + a2 * .7) * k;
  if (w.wake) { const wx = v72W(X - w.wake.x), wy = Y - w.wake.y, d = Math.hypot(wx, wy); if (d < 2.4) { const r = Math.sin(d * 21 - T * 6) * .1 * (1 - d / 2.4) * w.wake.k; nx += wx / (d + .01) * r; ny += wy / (d + .01) * r; } }
  const L = Math.sqrt(1 + sl * sl), co = Math.max(.02, Math.min(1, (sl - (nx * dx + ny * dy)) / L)), fr = Math.min(.92, (p ? .24 : .14) + .8 * (1 - co) ** 4), rx = dx + 2 * nx * sl, ry = dy + 2 * ny * sl, rl = Math.sqrt(rx * rx + ry * ry), e = Math.max(0, sl - 2 * (nx * dx + ny * dy)) / rl; v72SkyAt(w, rx / rl, ry / rl, e, O);
  if (p && e < .2) { const g = (1 - e / .2) * .3; O[0] += (62 * (s.sun[0] + s.amb[0]) * .7 - O[0]) * g; O[1] += (104 * (s.sun[1] + s.amb[1]) * .7 - O[1]) * g; O[2] += (46 * (s.sun[2] + s.amb[2]) * .7 - O[2]) * g; }
  let r, g, b; const lr = s.amb[0] + s.sun[0] * .52, lg = s.amb[1] + s.sun[1] * .52, lb = s.amb[2] + s.sun[2] * .52;
  if (p) {   // 折れ曲がって見える、底と壁
    const si = 1 / L / 1.33, ta = si / Math.sqrt(1 - si * si), mx = Math.min(dep, 4.2), ox = dx * ta + nx * .8, oy = dy * ta + ny * .8; let d = 0, wall = false, u = 0, v = 0;
    const N = t < 7 ? 7 : t < 16 ? 5 : 3; for (let i = 1; i <= N; i++) { const z = mx * (i / N) ** 1.5, c = v72Sdf(p, X + ox * z, Y + oy * z); u = v72L.x; v = v72L.y; if (c >= 0) { wall = true; const z0 = mx * ((i - 1) / N) ** 1.5; let lo = z0, hi = z; for (let j = 0; j < (t < 16 ? 4 : 2); j++) { const m = (lo + hi) / 2; if (v72Sdf(p, X + ox * m, Y + oy * m) < 0) lo = m; else hi = m; } d = lo; u = v72L.x + v72L.y; v = d; break; } d = z; if (v72Dep(p, c) <= z) { d = v72Dep(p, c); break; } }
    const li = Math.max(0, 1 - t / 13) * .3, gu = u * 6 - Math.floor(u * 6), gv = v * 6 - Math.floor(v * 6), ln = gu < .1 || gv < .1 ? 1 - li : 1, ca = v72Noise(u * .21 + T * .012, v * .21 - T * .01), cs = Math.max(0, 1 - Math.abs(ca - .5) * 11) * .3 * Math.max(0, 1 - d * .7), at = Math.exp(-d * L / Math.max(sl, .3) * .32), sh = (wall ? .8 : 1) * ln + cs, D = p.dep > 3 && d >= 4 ? 0 : at;
    r = (212 * sh * D * Math.exp(-d * .55) + 26 * (1 - D)) * lr; g = (220 * sh * D * Math.exp(-d * .1) + 84 * (1 - D)) * lg; b = (228 * sh * D + 118 * (1 - D)) * lb;
  } else { const at = Math.exp(-dep * 2.6); r = (184 * at + 38 * (1 - at)) * lr; g = (172 * at + 84 * (1 - at)) * lg; b = (146 * at + 104 * (1 - at)) * lb; const f = Math.max(0, 1 - Math.abs(dep - .05 - .035 * Math.sin(T * .55 + X * .5 + a1 * 5)) / .02) * (.45 + a2) * am; r += (240 - r) * f; g += (244 - g) * f; b += (248 - b) * f; }
  O[0] = r + (O[0] - r) * fr; O[1] = g + (O[1] - g) * fr; O[2] = b + (O[2] - b) * fr;
}

function renderDaydream(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  v72Grass(); if (!w.sk) v72Sky(w, w.t); for (let i = 0; i < 1024; i++) { const d = i / 16; sbExp[i] = Math.exp(-d * fogK) * (1 - v72S(44, V72_FAR, d)); } sbExp[1023] = 0; zbuf.fill(1e9); dbuf.fill(1e9); foR.fill(FOG[0]); foG.fill(FOG[1]); foB.fill(FOG[2]);
  v72Land(w, dirX, dirY, plX, plY, F, horizon, eye, VL);
  const cx = cam.x, cy = cam.y, pl = Math.hypot(plX, plY), s = w.sk, day = (s.sun[1] + s.amb[1]) / 1.45, env = { dirX, dirY, F, horizon, eye, VL, far: 100, amb: day };
  for (const m of w.meshes) { const dx = v72W(m.x - cx), dy = m.y - cy, z = dx * dirX + dy * dirY; if (Math.hypot(dx, dy) > m.far || z < -m.r * 1.5 || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + m.r * 2.2) continue; cam.x = m.x - dx; sbQuads(m.q, env); cam.x = cx; }
  v72Plants(w, dirX, dirY, pl, env); v72Heaven(w, dirX, dirY, plX, plY, F, horizon, eye); v72Clouds(w, env, cx, cy, pl); for (const o of w.lens) v72Lens(w, o, env, pl);
}

// 地面・プール・海
function v72Land(w, dirX, dirY, plX, plY, F, horizon, eye, VL) {
  const { NX, NY, C, P, Y: YN, DECK, SURF } = L72, G = w.G, SH = w.SH, AO = w.AO, GR = v72G, st = LDM ? .021 : .0125, S = w.sk.sun, A = w.sk.amb, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], cx = v72M(cam.x) + P, cy = cam.y, O = v72O, T = w.t, site = w.site, SR = w.shoreA || (w.shoreA = Float32Array.from({ length: P * 2 }, (_, i) => w.shore(i / 2))), wind = .5 + w.weather.wind;
  v72Wx.fill(-9); for (let x = 0; x < W; x++) {
    const sc = 2 * (x + .5) / W - 1, rx = dirX + plX * sc, ry = dirY + plY * sc, rl = Math.hypot(rx, ry), ux = rx / rl, uy = ry / rl; let yt = H, t = .06, dt = .004, was = null, wasZ = 0;
    while (t < V72_FAR && yt > 0) {
      if (yt < horizon && horizon + F * (eye - w.top) / t >= yt) break;      // これより奥は、いちばん高い山でも、手前の丘に隠れる
      const X = cx + rx * t, Y = cy + ry * t, iy = Math.floor(Y); let z, r, g, b, li, ao, p = null, sd = 9, wat = false, wall = false;
      if (iy >= 0 && iy < YN) { const k = site[iy * P + Math.floor(X) % P]; if (k) { p = w.pools[k - 1]; sd = v72Sdf(p, X, Y); if (sd > DECK) p = null; } }
      const u = X * C, v = Math.max(0, Math.min(NY - 1.001, Y * C)), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, i0 = i % NX, i1 = (i + 1) % NX, k0 = j * NX + i0, k1 = j * NX + i1, k2 = k0 + NX, k3 = k1 + NX, wa = (1 - a) * (1 - c), wb = a * (1 - c), wc = (1 - a) * c, wd = a * c;
      if (p) { if (sd < 0) { z = p.z - SURF; wat = true; } else { z = p.z; wall = was === p; } was = sd < 0 ? p : null; }
      else { was = null; z = G[k0] * wa + G[k1] * wb + G[k2] * wc + G[k3] * wd; }
      if (!p && z > 0 && horizon + F * (eye - z - .17) / t >= yt) { t += Math.max(.004, Math.min(t * (t > 24 ? st * 2 : st), t * t * 1.4 / (F * Math.max(.12, eye - z)))); continue; }      // 手前に隠れて見えない
      let sand = 0, coast = 0, h = 0, ti = 0, J = null;
      if (!p) {
        if (Y > 183) { const e = SR[Math.floor(X * 2) % (P * 2)]; sand = Y > e + 2 ? 1 : Y < e - 3 ? 0 : (Y - e + 3) / 5; coast = Math.min(1, (Y - 183) / 12) * (1 - sand); }
        if (z < 0 && sand > .3) { wat = true; }
        else {
          let lv = 0, q = Math.max(t * 128 / F, dt * 70); while (q > 1.3 && lv < 7) { q *= .5; lv++; } J = GR[lv]; const m = J.n - 1, wv = t < 16 ? Math.sin(X * .9 + Y * .6 - T * 1.7) * .02 * wind * (1 + coast * 2) : 0; ti = ((Math.floor(Y * J.n / 4 + wv * J.n) & m) << J.b) + (Math.floor((X + wv) * J.n / 4) & m); h = J.h[ti];
          z += (h - .45) * (.1 + coast * .17) * (1 - sand * .96);
        }
      }
      if (wat && !p) z = 0;
      let ys = Math.ceil(horizon + F * (eye - z) / t);
      if (ys < yt) {
        if (ys < 0) ys = 0;
        if (wat && x & 1 && v72Wx[ys] === x - 1 && !(VL && t < 9)) { const q = v72Wc[ys]; for (let y = ys, o = y * W + x; y < yt; y++, o += W) { buf[o] = q; dbuf[o] = t; } yt = ys; t += Math.max(.004, Math.min(t * st, t * t * 1.4 / (F * Math.max(.12, eye - z)))); continue; }
        li = SH[k0] * wa + SH[k1] * wb + SH[k2] * wc + SH[k3] * wd; ao = AO[k0] * wa + AO[k1] * wb + AO[k2] * wc + AO[k3] * wd; const f = t < 63.9 ? sbExp[t * 16 | 0] : sbExp[1022] * Math.max(0, 1 - (t - 63.9) / 20), e = 1 - f, D = t * rl;
        if (wat) { let sl = (eye - z) / D; if (sl < .002) sl = .002; const d = p ? p.dep : Math.min(3, -(G[k0] * wa + G[k1] * wb + G[k2] * wc + G[k3] * wd)); v72Water(w, X, Y, ux, uy, sl, t, p, d, O); r = O[0]; g = O[1]; b = O[2]; }
        else {
          if (p) { const U = v72L.x * 6, V = v72L.y * 6, fu = U - Math.floor(U), fv = V - Math.floor(V), lw = Math.max(.07, t * 6 / F * 1.2), vis = Math.min(1, .07 / lw) * .3, ln = fu < lw || fv < lw ? 1 - vis : 1, id = v72N[Math.floor(U) * 37 + Math.floor(V) * 101 + p.id * 7 & 65535] * .06, rim = sd < .12 ? 1.05 : 1; r = 214 * ln * rim * (1 - id); g = 209 * ln * rim * (1 - id); b = 222 * ln * rim; if (wall) { r *= .8; g *= .82; b *= .86; } li = Math.max(li, .55); }
          else {
            r = J.c[ti * 3]; g = J.c[ti * 3 + 1]; b = J.c[ti * 3 + 2]; const mc = v72N[((Y * 2.1 & 255) << 8) + (X * 4 / 3 & 255)], wave = Math.sin(X * .32719 + Y * .23 - T * 1.15 * wind + mc * 5) * .07 * (1 + coast), m = .8 + mc * .42 + wave; r *= m * (.92 + mc * .2); g *= m; b *= m;
            if (coast) { r += (r * 1.42 + 14 - r) * coast * .8; g += (g * 1.06 + 8 - g) * coast * .8; b += (b * 1.5 + 12 - b) * coast * .8; } const hi = z > 9 ? Math.min(.55, (z - 9) * .09) : 0; if (hi) { const l = (r + g + b) / 3 + 24; r += (l - r) * hi; g += (l + 8 - g) * hi; b += (l + 6 - b) * hi; }
            if (sand) { const n = .9 + h * .1 + mc * .13, wet = Math.max(0, Math.min(1, 1 - z * 9)); let q0 = 204 * n, q1 = 188 * n, q2 = 160 * n; if (wet) { q0 += (118 + (w.sk.hor[0] - 118) * .34 - q0) * wet * .8; q1 += (112 + (w.sk.hor[1] - 112) * .34 - q1) * wet * .8; q2 += (104 + (w.sk.hor[2] - 104) * .4 - q2) * wet * .8; } r += (q0 - r) * sand; g += (q1 - g) * sand; b += (q2 - b) * sand; }
          }
          const tr = p || sand > .5 ? 0 : (h - .4) * .3 * (1 - li * .4); r *= S[0] * (li + tr) + A[0] * ao; g *= S[1] * (li + tr) + A[1] * ao; b *= S[2] * (li + tr) + A[2] * ao;
        }
        if (r < 0) r = 0; if (g < 0) g = 0; if (b < 0) b = 0;
        const R = r * f + f0 * e, Gg = g * f + f1 * e, B = b * f + f2 * e, col = 0xff000000 | (TONE[B > 1023 ? 1023 : B | 0] << 16) | (TONE[Gg > 1023 ? 1023 : Gg | 0] << 8) | TONE[R > 1023 ? 1023 : R | 0]; if (wat) for (let y = ys; y < yt; y++) { v72Wx[y] = x; v72Wc[y] = col; }
        for (let y = ys, o = y * W + x; y < yt; y++, o += W) { buf[o] = col; dbuf[o] = t; } if (VL && t < 9) { const lk = VL * .5 / (1 + t * t * .3); for (let y = ys, o = y * W + x; y < yt; y++, o += W) { const q = 1 + lk * SPOT[o]; fdMix(o, Math.min(255, r * q), Math.min(255, g * q), Math.min(255, b * q), .5); } } yt = ys;
      }
      const hh = eye - z; dt = t * (t > 24 ? st * 1.8 : st); const dn = t * t * 1.4 / (F * (hh > .12 ? hh : .12)); if (dn < dt) dt = dn; if (dt < .004) dt = .004; t += dt;
    }
  }
}

// 空と、水平線まで続く海
function v72Heaven(w, dirX, dirY, plX, plY, F, horizon, eye) {
  const O = v72O, cw = v72Tmp || (v72Tmp = new Uint32Array(PW * PH)), st = 2; for (let x = 0; x < W; x += st) {
    const s = 2 * (x + 1) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, l = Math.hypot(rx, ry), ux = rx / l, uy = ry / l; for (let y = 0; y < H; y += st) {
      const o = y * W + x, a = dbuf[o] > 1e8, b = x + 1 < W && dbuf[o + 1] > 1e8, c = y + 1 < H && dbuf[o + W] > 1e8, d = x + 1 < W && y + 1 < H && dbuf[o + W + 1] > 1e8; if (!a && !b && !c && !d) continue; const e = (horizon - y - .5) / F / l;
      if (e >= 0) v72SkyAt(w, ux, uy, e, O); else { const t = eye / -e, Y = cam.y + uy * t; if (Y > L72.SEA && uy > 0) { v72Water(w, v72M(cam.x + ux * t) + L72.P, Y, ux, uy, -e, 50, null, 3, O); const q = Math.max(Math.min(1, t / 420) * .8, v72S(40, 84, (L72.SEA - cam.y) / uy)); for (let j = 0; j < 3; j++) O[j] += (FOG[j] - O[j]) * q; } else { O[0] = FOG[0]; O[1] = FOG[1]; O[2] = FOG[2]; } }
      const C = 0xff000000 | (TONE[Math.max(0, Math.min(1023, O[2])) | 0] << 16) | (TONE[Math.max(0, Math.min(1023, O[1])) | 0] << 8) | TONE[Math.max(0, Math.min(1023, O[0])) | 0]; if (a) buf[o] = C; if (b) buf[o + 1] = C; if (c) buf[o + W] = C; if (d) buf[o + W + 1] = C;
    }
  }
}

// ---------- 低木・花・背の高い草 ----------
function v72Cards() {
  if (v72Cd) return v72Cd; const R = mulberry32(99), rr = (a, b) => a + R() * (b - a), card = (wd, h, draw) => { const c = document.createElement('canvas'); c.width = wd; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, wd, h); const d = g.getImageData(0, 0, wd, h).data, n = wd * h, o = { w: wd, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 100 ? 1 : 0; } return o; };
  const leaf = (g, x, y, l, wd, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(l / 2, 0, l / 2, wd / 2, 0, 0, 7); g.fill(); g.restore(); }, rgb = (r, g, b, k) => `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`, stem = (g, x0, y0, x1, y1, wd, c) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0, (y0 + y1) / 2, x1, y1); g.stroke(); };
  const shrub = C => card(150, 110, (g, W2, H2) => { for (let k = 0; k < 1500; k++) { const a = rr(0, 3.1416), q = Math.sqrt(R()), x = W2 / 2 + Math.cos(a) * q * 66, y = H2 - 3 - Math.sin(a) * q * 92 * rr(.8, 1.06), up = 1 - y / H2, l = .42 + up * .5 + (W2 / 2 - x) / W2 * .3 + rr(-.16, .2) + (k > 900 ? .12 : -.1); leaf(g, x, y, rr(5, 10), rr(2.4, 4.6), rr(-2.6, -.5), rgb(...C, l)); } });
  const tall = () => card(96, 128, (g, W2, H2) => { for (let k = 0; k < 74; k++) { const x = rr(22, 74), l = rr(56, 122), b = rr(-6, 34), c = rr(.76, 1.12), q = R(); g.strokeStyle = q < .3 ? rgb(206, 194, 138, c) : q < .7 ? rgb(142, 160, 96, c) : rgb(92, 126, 70, c); g.lineWidth = rr(.9, 2.1); g.beginPath(); g.moveTo(x, H2); g.quadraticCurveTo(x + b * .1, H2 - l * .7, x + b, H2 - l); g.stroke(); } });
  return v72Cd = [
    shrub([106, 156, 66]), shrub([164, 196, 146]),
    card(64, 64, (g) => { for (let k = 0; k < 9; k++) { const x = rr(12, 52), y = rr(10, 44); stem(g, rr(24, 40), 64, x, y, 1.6, rgb(88, 134, 58, 1)); for (let j = 0; j < 3; j++) { const a = -1.57 + j * 2.094, c = rgb(104, 168, 70, rr(.78, 1.12)); g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 3.6, 5, 4, 0, 0, 7); g.fill(); } } }),
    card(40, 80, (g) => { for (let k = 0; k < 7; k++) leaf(g, 20, 78, rr(12, 26), 4, rr(-2.7, -.4), rgb(78, 132, 50, rr(.7, 1.1))); stem(g, 20, 80, 22, 16, 2.6, rgb(120, 160, 74, 1)); for (let k = 0; k < 46; k++) { const a = rr(0, 6.28), q = rr(5, 11); g.strokeStyle = rgb(255, 214, 34, rr(.8, 1)); g.lineWidth = 2; g.beginPath(); g.moveTo(22, 13); g.lineTo(22 + Math.cos(a) * q, 13 + Math.sin(a) * q * .82); g.stroke(); } g.fillStyle = '#f2b41c'; g.beginPath(); g.arc(22, 13, 4, 0, 7); g.fill(); }),
    card(40, 70, (g) => { stem(g, 20, 70, 19, 14, 2, rgb(120, 158, 80, 1)); for (let k = 0; k < 5; k++) leaf(g, 20, 68, rr(8, 16), 4, rr(-2.6, -.5), rgb(82, 132, 56, rr(.7, 1.1))); for (let k = 0; k < 12; k++) leaf(g, 19, 12, 10, 3.6, k * .5236, '#f6f4ee'); g.fillStyle = '#f0c030'; g.beginPath(); g.arc(19, 12, 3.6, 0, 7); g.fill(); }),
    tall(), tall(), tall(),
  ];
}
function v72Plants(w, dirX, dirY, pl, env) {
  const C = v72Cards(), cx = v72M(cam.x), cy = cam.y, s = w.sk, t = w.t, far = LDM ? 22 : 42, vis = [], i0 = Math.floor(cx / 4), j0 = Math.floor(cy / 4), n = Math.ceil(far / 4), wind = .5 + w.weather.wind;
  const light = (X, Y, k = 1) => { const a = v72Read(w.SH, X, Y), b = v72Read(w.AO, X, Y); return [(s.sun[0] * a + s.amb[0] * b) * k, (s.sun[1] * a + s.amb[1] * b) * k, (s.sun[2] * a + s.amb[2] * b) * k]; };
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const L = w.cells.get((j0 + j) * 48 + ((i0 + i) % 48 + 48) % 48); if (!L) continue; for (const c of L) {
    const dx = v72W(c.x - cx), dy = c.y - cy, z = dx * dirX + dy * dirY; if (z < .22 || z > (c.t < 2 ? far : 17)) continue; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + .6) continue; vis.push([z, l, c]);
  } }
  vis.sort((a, b) => a[0] - b[0]); for (const [z, l, c] of vis) { const T = C[c.t], k = c.gd ? [c.k * s.sun[0] * 1.25, c.k * s.sun[1] * 1.25, c.k * s.sun[2] * 1.2] : c.L && c.Lt === w.skyT ? c.L : (c.Lt = w.skyT, c.L = light(c.x, c.y, 1.04)); foCard(T, z, l + Math.sin(t * 1.4 + c.x * 3) * .02 * c.h * wind, c.z, c.h, c.h * T.w / T.h * (c.t < 2 ? 1.25 : 1), k, env, c.f); }
  // 海岸の、背の高い草：近くだけ、決まった並びで生やす
  if (cy < 178 || cy > 226) return; const N = 480, g = L72.P / N, R = LDM ? 5 : 8, m = Math.ceil(R / g), X0 = Math.floor(cx / g), Y0 = Math.floor(cy / g), V = []; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
    const a = ((X0 + i) % N + N) % N, b = Y0 + j, h1 = l9Hash(a, b, 5), h2 = l9Hash(a, b, 6), x = (X0 + i + h1) * g, y = (b + h2) * g, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; if (z < .3 || z > R) continue; const l = dy * dirX - dx * dirY; if (Math.abs(l) > z * pl + .4) continue; const e = w.shore(x), q = Math.min(1, (y - 186) / 9) * Math.min(1, (e - .4 - y) / 2); if (q <= h2 * .6) continue; V.push([z, l, x, y, h1, q]);
  }
  V.sort((a, b) => a[0] - b[0]); for (const [z, l, x, y, h, q] of V) { const sw = Math.sin(t * 1.9 * wind - x * .5 - y * .3) * .05 + .05, ht = (.26 + h * .2) * (.5 + q * .5) * Math.min(1, (z - .2) * 1.4); foCard(C[5 + (h * 29 | 0) % 3], z, l + sw * (dirX > 0 ? .4 : -.4), v72Read(w.G, x, y) - .03, ht, ht * .95, light(x, y, .95 + h * .15), env, h > .5); }
}

// ---------- 地面すれすれを流れる雲 ----------
const v72CloudAt = (w, c) => { const x = v72M(c.x + w.t * c.v); return { x, y: c.y + Math.sin(w.t * .02 + c.s) * 5 }; };
function v72Clouds(w, env, cx, cy, pl) {
  const s = w.sk, L = []; for (const c of w.clouds) { const p = v72CloudAt(w, c), dx = v72W(p.x - cx), dy = p.y - cy, d = Math.hypot(dx, dy); if (d > 60 || dx * env.dirX + dy * env.dirY < -3) continue; if (c.z === undefined || (c.n = (c.n || 0) + 1) > 3) { const g = v72Read(w.G, p.x, p.y) + c.h; c.z = c.z === undefined ? g : c.z + (g - c.z) * .06; c.n = 0; } for (const q of c.puff) L.push([dx * env.dirX + (dy + q[1]) * env.dirY + q[0] * env.dirX, cx + dx + q[0], p.y + q[1], c.z + q[2], q[3], q[2]]); }
  for (const q of w.steam || []) { const dx = v72W(q.x - cx), dy = q.y - cy; if (Math.hypot(dx, dy) < 26) L.push([dx * env.dirX + dy * env.dirY, cx + dx, q.y, q.z, q.r * (1 + q.t * .5), .2, .3 * (1 - q.t / 2.6)]); }      // 沸き立ったプールの湯気
  L.sort((a, b) => b[0] - a[0]); for (const [, x, y, z, r, u, al] of L) { const k = Math.max(0, Math.min(1, .5 + u * 1.3)), a = [0, 1, 2].map(j => (s.cl[j] * .74 + s.hor[j] * .16) * (.86 - k * .06) + 250 * (.06 + k * .22)); jkPuff(x, y, z, r * 1.35, a, al ?? .62, env, cx, cy, pl); }
}
// 宙に浮く、透明な円：向こうの景色が、にじんで、ずれて見える
function v72Lens(w, o, env, pl) {
  const { dirX, dirY, F, horizon, eye } = env, dx = v72W(o.x - cam.x), dy = o.y - cam.y, d = dx * dirX + dy * dirY, l = dy * dirX - dx * dirY; if (d < 1 || d > 46 || Math.abs(l) > d * pl + o.r) return; const q = F / d, R = o.r * q, X = W / 2 + l * q, Y = horizon + (eye - o.z - Math.sin(w.t * .4 + o.x) * .05) * q, x0 = Math.max(0, Math.ceil(X - R)), x1 = Math.min(W - 1, X + R | 0), y0 = Math.max(0, Math.ceil(Y - R)), y1 = Math.min(H - 1, Y + R | 0); if (R < 2 || x0 > x1 || y0 > y1) return;
  const al = Math.min(1, (d - 1) * .8), B = v72Tmp || (v72Tmp = new Uint32Array(PW * PH)); B.set(buf.subarray(0, W * H)); const g = Math.max(1, R * .055), at = (x, y) => B[Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0))];
  for (let y = y0; y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) { const u = (x - X) / R, v = (y - Y) / R, e = u * u + v * v; if (e > 1 || dbuf[i] < d) continue; const sx = X + u * R * .62 + R * .05, sy = Y + v * R * .62 - R * .1; let r = 0, gg = 0, b = 0; for (let k = 0; k < 9; k++) { const c = at(sx + (k % 3 - 1) * g + (x & 1), sy + ((k / 3 | 0) - 1) * g + (y & 1)); r += c & 255; gg += c >> 8 & 255; b += c >> 16 & 255; } const rim = e > .93 ? (e - .93) / .07 * 46 * (.4 - v * .6) : 0; fdMix(i, Math.min(255, r / 9 * .95 + rim), Math.min(255, gg / 9 * .96 + rim), Math.min(255, b / 9 * .97 + rim), al); }
}
