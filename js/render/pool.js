// ---------- Level 37（Pool Rooms）の描画 ----------
// 画面の縦 1 列ごとに、視線が通る壁・門・柱・段を手前から順に並べておき（plColumn）、
// 画素ごとに「高さ z0 + s×距離」の線でたどる（plTrace）。水面に当たった画素は、
//   はね返った線（映り込み）と、折れ曲がった線（水の底）を、もう一度同じ並びでたどって混ぜる
const PL_CAP = 480 * 72, PL_CELL = 0, PL_WALL = 1, PL_GATE = 2, PL_SPAN = 3, PL_BLACK = 4;
const plT = new Uint8Array(PL_CAP), plA = new Float32Array(PL_CAP), plB = new Float32Array(PL_CAP), plC = new Float32Array(PL_CAP), plD = new Float32Array(PL_CAP);
const plU = new Float32Array(PL_CAP), plK = new Float32Array(PL_CAP), plS0 = new Float32Array(PL_CAP), plS1 = new Float32Array(PL_CAP), plM = new Float32Array(PL_CAP), plO = new Array(PL_CAP).fill(null);
const plQT = new Float32Array(270), plQR = new Float32Array(270), plQG = new Float32Array(270), plQB = new Float32Array(270);
const plS = new Int32Array(481), plRX = new Float32Array(480), plRY = new Float32Array(480);
let plN = 0, plW = null, plR = 0, plG = 0, plBl = 0, plHit = 0, plF = 1, plTm = 0, plCam = null, plLL = 1;
const PL_TS = .092, PL_FT = .115, PL_LW = .0062;            // 壁と天井のタイル / 床のタイル / 目地の幅
// さざ波：つなぎ目の無い 128×128 の高さの地図から、傾き（gx, gy）と、底に映る光の網（ca）を作る
const plGX = new Float32Array(16384), plGY = new Float32Array(16384), plCA = new Float32Array(16384);
(() => {
  const R = mulberry32(3737), h = new Float32Array(16384), ws = []; for (let k = 0; k < 26; k++) { const a = R() * 6.2832, f = 1.5 + R() * 5.5; ws.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), R() * 6.2832, 1 / (1.2 + f * .7)]); }
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { let v = 0; for (const q of ws) v += Math.sin((x * q[0] + y * q[1]) / 128 * 6.2832 + q[2]) * q[3]; h[y * 128 + x] = v; }
  const P = Array.from({ length: 34 }, () => [R() * 128, R() * 128]);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const k = y * 128 + x; plGX[k] = (h[y * 128 + ((x + 1) & 127)] - h[y * 128 + ((x + 127) & 127)]) * 1.35; plGY[k] = (h[((y + 1) & 127) * 128 + x] - h[((y + 127) & 127) * 128 + x]) * 1.35;
    let a = 1e9, b = 1e9; const X = x + h[k] * 2.4, Y = y + h[((y + 40) & 127) * 128 + x] * 2.4; for (const p of P) { let dx = Math.abs(X - p[0]) % 128, dy = Math.abs(Y - p[1]) % 128; if (dx > 64) dx = 128 - dx; if (dy > 64) dy = 128 - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } plCA[k] = Math.pow(Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / 9), 3);
  }
})();
// 目地の濃さ（0〜1）。遠くでは細い線がちらつかないよう、画素の幅 w でならす
function plLine(v, T, w) { if (w > T * .8) return PL_LW / T * 1.5; let d = v / T; d = (d - Math.floor(d)) * T; if (d > T / 2) d = T - d; if (w <= PL_LW) { const k = (PL_LW * .5 + w * .5 - d) / w; return k <= 0 ? 0 : k > 1 ? 1 : k; } const k = (w - d) / w; return k <= 0 ? 0 : k * Math.min(1, PL_LW * 1.5 / w); }

// ---------- 1 列ぶんの並び ----------
// 壁の当たった所の光を調べて、plU（縦の目地）・plK（日の強さ）・plS0/1（日が当たる高さ）・plM（まわりの明るさ）に入れる
function plLit(i, c, t, u, nx, ny, rx, ry) {
  let d = nx * rx + ny * ry; if (d > 0) { nx = -nx; ny = -ny; d = -d; } const x = cam.x + rx * t + nx * .06, y = cam.y + ry * t + ny * .06;
  plU[i] = plLine(u, PL_TS, t / plF * Math.min(8, Math.hypot(rx, ry) / Math.max(.05, -d)));
  plM[i] = p37Amb(plW, x, y) * (1 + (nx * .5 + ny * .28) * .16); p37Sun(plW, c, x, y);
  if (psK > 0) { const n = nx * c.sun.dx + ny * c.sun.dy; plK[i] = n > 0 ? psK * Math.min(1, n * 1.5 + .12) : 0; plS0[i] = ps0; plS1[i] = ps1; } else plK[i] = 0;
}
function plColumn(X, rx, ry) {
  const w = plW, TH = P37.TH, ox = cam.x, oy = cam.y, { cells, NX } = w; let c = plCam, t0 = 0, first = true; const start = plN, dirS = [1, -1, NX, -NX];
  for (let step = 0; step < 16; step++) {
    if (plN - start > 60 || plN > PL_CAP - 40) break;
    const ci = plN++; plT[ci] = PL_CELL; plA[ci] = t0; plB[ci] = 1e9; plC[ci] = -1; plO[ci] = c;
    if (c.hole) { const h = c.hole, ex = ox - h.x, ey = oy - h.y, a = rx * rx + ry * ry, b = ex * rx + ey * ry, q = b * b - a * (ex * ex + ey * ey - h.r * h.r); if (q > 0) { const e = Math.sqrt(q), h1 = (e - b) / a; plB[ci] = (-b - e) / a; plC[ci] = h1; if (h1 > 0) { const nx = (h.x - ox - rx * h1) / h.r, ny = (h.y - oy - ry * h1) / h.r; plLit(ci, c, h1, Math.atan2(ny, nx) * h.r, nx, ny, rx, ry); } } }
    // 部屋を出る壁
    const tx = rx > 0 ? (c.x1 - TH - ox) / rx : rx < 0 ? (c.x0 + TH - ox) / rx : 1e9, ty = ry > 0 ? (c.y1 - TH - oy) / ry : ry < 0 ? (c.y0 + TH - oy) / ry : 1e9, sd = tx < ty ? (rx > 0 ? 0 : 1) : (ry > 0 ? 2 : 3), te = Math.min(tx, ty);
    // 門の厚みの中に立って、部屋の内側を見ているとき：手前のふちを先に通る
    if (first) {
      first = false; const D = [c.x1 - ox, ox - c.x0, c.y1 - oy, oy - c.y0];
      for (let s = 0; s < 4; s++) { const g = c.side[s]; if (!g || D[s] >= TH || g.t !== 'gate') continue; const v = s === 0 ? -rx : s === 1 ? rx : s === 2 ? -ry : ry; if (v <= 1e-6) continue; const t2 = (TH - D[s]) / v, t1 = (-TH - D[s]) / v, i = plN++; plT[i] = PL_GATE; plA[i] = t1; plC[i] = t2; plB[i] = (s < 2 ? oy + ry * t1 : ox + rx * t1) - g.uc; plD[i] = (s < 2 ? oy + ry * t2 : ox + rx * t2) - g.uc; plO[i] = g; plLit(i, c, Math.max(.01, t2 * .5), 0, s === 0 ? -1 : s === 1 ? 1 : 0, s === 2 ? -1 : s === 3 ? 1 : 0, rx, ry); }
    }
    // 曲がった壁・柱：いちばん近いものだけでよい（床から天井まである）
    let bt = te, bk = null, bv = 0, bc = null;
    for (const q of c.segs) { const ex = q[2] - q[0], ey = q[3] - q[1], den = rx * ey - ry * ex; if (den < 1e-9 && den > -1e-9) continue; const fx = q[0] - ox, fy = q[1] - oy, t = (fx * ey - fy * ex) / den; if (t <= t0 || t >= bt) continue; const v = (fx * ry - fy * rx) / den; if (v < -.0005 || v > 1.0005) continue; bt = t; bk = q; bv = v; }
    for (const q of c.circ) { const ex = ox - q[0], ey = oy - q[1], a = rx * rx + ry * ry, b = ex * rx + ey * ry, d = b * b - a * (ex * ex + ey * ey - q[2] * q[2]); if (d <= 0) continue; const t = (-b - Math.sqrt(d)) / a; if (t > t0 && t < bt) { bt = t; bk = null; bc = q; } }
    // 段
    const s0 = plN;
    for (const b of c.boxes) { let a0 = t0, a1 = bt, ax = 0; if (rx) { const p = (b[0] - ox) / rx, q = (b[2] - ox) / rx, lo = Math.min(p, q); if (lo > a0) { a0 = lo; ax = 0; } a1 = Math.min(a1, Math.max(p, q)); } else if (ox < b[0] || ox > b[2]) continue; if (ry) { const p = (b[1] - oy) / ry, q = (b[3] - oy) / ry, lo = Math.min(p, q); if (lo > a0) { a0 = lo; ax = 1; } a1 = Math.min(a1, Math.max(p, q)); } else if (oy < b[1] || oy > b[3]) continue; if (a0 >= a1) continue; const i = plN++; plT[i] = PL_SPAN; plA[i] = a0; plB[i] = a1; plC[i] = -9; plD[i] = b[4]; plO[i] = c; plLit(i, c, a0, 0, ax ? 0 : 1, ax ? 1 : 0, rx, ry); }
    if (c.spiral) plSpiral(c, rx, ry, t0, bt);
    for (let i = s0 + 1; i < plN; i++) for (let k = i; k > s0 && plA[k] < plA[k - 1]; k--) plSwap(k, k - 1);
    if (plN > PL_CAP - 12) break;
    if (bk || bc) { const i = plN++; plT[i] = PL_WALL; plA[i] = bt; plO[i] = c; plB[i] = 0; if (bc) { const nx = (ox + rx * bt - bc[0]) / bc[2], ny = (oy + ry * bt - bc[1]) / bc[2]; plLit(i, c, bt, Math.atan2(ny, nx) * bc[2], nx, ny, rx, ry); } else { const a = bk[8], b = bk[9]; plLit(i, c, bt, bk[4] + bv * bk[5], a ? a[0] + (b[0] - a[0]) * bv : bk[6], a ? a[1] + (b[1] - a[1]) * bv : bk[7], rx, ry); } return; }
    const g = c.side[sd], u = sd < 2 ? oy + ry * te : ox + rx * te, nx = sd === 0 ? -1 : sd === 1 ? 1 : 0, ny = sd === 2 ? -1 : sd === 3 ? 1 : 0, i = plN++; plO[i] = g || c; plA[i] = te;
    if (!g || g.t === 'win') { plT[i] = PL_WALL; plB[i] = g && Math.abs(u - g.uc) < g.hw ? 1 : 0; plO[i] = plB[i] ? g : c; plLit(i, c, te, u, nx, ny, rx, ry); return; }
    const dep = g.t === 'dead' ? g.dep : TH * 2, t2 = te + dep / Math.abs(sd < 2 ? rx : ry), u2 = sd < 2 ? oy + ry * t2 : ox + rx * t2; plT[i] = PL_GATE; plB[i] = u - g.uc; plC[i] = t2; plD[i] = u2 - g.uc; plLit(i, c, te, u, nx, ny, rx, ry);
    if (Math.abs(u - g.uc) >= g.hw) { plT[i] = PL_WALL; plB[i] = 0; return; }
    if (g.t === 'dead' || Math.abs(u2 - g.uc) >= g.hw) { const k = plN++; plT[k] = PL_BLACK; plA[k] = t2; plO[k] = g.neon ? g : null; plB[k] = u2 - g.uc; return; }
    c = cells[c.id + dirS[sd]]; t0 = t2;
  }
  const k = plN++; plT[k] = PL_BLACK; plA[k] = t0 + 9; plO[k] = null;
}
function plSwap(a, b) { for (const A of [plT, plA, plB, plC, plD, plU, plK, plS0, plS1, plM, plO]) { const v = A[a]; A[a] = A[b]; A[b] = v; } }
// らせん階段：外の円を通る区間を、段の角度の境目で切り分ける
function plSpiral(c, rx, ry, t0, tw) {
  const s = c.spiral, ex = cam.x - s.x, ey = cam.y - s.y, a = rx * rx + ry * ry, b = ex * rx + ey * ry, e2 = ex * ex + ey * ey, q = b * b - a * (e2 - s.ro * s.ro); if (q <= 0) return; const e = Math.sqrt(q), A = Math.max(t0, (-b - e) / a), B = Math.min(tw, (e - b) / a); if (A >= B) return;
  const qi = b * b - a * (e2 - s.ri * s.ri), da = 6.283185307 / s.n, sg = (ex * ry - ey * rx) * s.d > 0 ? 1 : -1;
  const run = (p, z) => {
    if (z - p < 1e-5) return; let t = p, x = ex + rx * (p + 1e-4), y = ey + ry * (p + 1e-4), v = ((Math.atan2(y, x) - s.a0) * s.d / 6.283185307) % 1; if (v < 0) v++; let j = Math.min(s.n - 1, (v * s.n) | 0);
    for (let n = 0; n < s.n && t < z; n++) {
      const ph = s.a0 + s.d * da * (sg > 0 ? j + 1 : j), cs = Math.cos(ph), sn = Math.sin(ph), dn = rx * sn - ry * cs, tt = Math.abs(dn) < 1e-9 ? 1e9 : -(ex * sn - ey * cs) / dn, end = tt > t + 1e-6 && tt < z ? tt : z;
      const nx = n ? sn : (ex + rx * t) / s.ro, ny = n ? -cs : (ey + ry * t) / s.ro; let got = -1;
      for (let k = j; k < s.K && plN < PL_CAP - 14; k += s.n) { const i = plN++; plT[i] = PL_SPAN; plA[i] = t; plB[i] = end; plD[i] = s.z + k * s.rise; plC[i] = plD[i] - s.th; plO[i] = c; if (got < 0) { plLit(i, c, Math.max(.02, t), 0, nx, ny, rx, ry); got = i; } else { plK[i] = plK[got]; plS0[i] = plS0[got]; plS1[i] = plS1[got]; plM[i] = plM[got]; } plU[i] = 0; }
      t = end; j = (j + sg + s.n) % s.n;
    }
  };
  if (qi > 0) { const i = Math.sqrt(qi), i0 = (-b - i) / a, i1 = (i - b) / a; run(A, Math.min(B, Math.max(A, i0))); run(Math.max(A, i1), B); } else run(A, B);
}

// ---------- 1 本の線をたどる ----------
// 高さ z0 + s×距離。t0 より先だけを見る。under：水の中 / 返り値：3 なら水面に当たった（色は決めない）
const PH_CEIL = 1, PH_FLOOR = 2, PH_WATER = 3, PH_WALL = 4, PH_SHAFT = 5, PH_SKY = 6, PH_JAMB = 7, PH_SIDE = 8, PH_TOP = 9, PH_BOT = 10, PH_BLACK = 11, PH_RISER = 12;
function plTrace(X, z0, s, t0, under) {
  let best = 1e9, kind = PH_BLACK, bi = plS[X], c = plCam; const e = plS[X + 1], WL = P37.WL;
  for (let i = plS[X]; i < e; i++) {
    const t = plA[i]; if (t >= best) break; const ty = plT[i];
    if (ty === PL_CELL) {
      c = plO[i]; const h = c.hole, ha = plB[i], hb = plC[i], cz = c.cz, fz = c.fz, tq = t > t0 ? t : t0, zt = z0 + s * tq;
      if (t > t0 && t > 0 && (zt < fz || zt > cz)) { best = t; kind = PH_RISER; bi = i; break; }
      if (h && h.up && zt > cz) {                                   // 天井の穴の中にいる
        if (s > 0 || (cz - z0) / s > hb) { const u = (h.top - z0) / s; if (s > 0 && u < hb) { best = u; kind = PH_SKY; } else { best = hb; kind = PH_SHAFT; bi = i; } continue; }
      }
      if (h && !h.up && zt < fz - .001 && !(zt >= WL && under)) {   // 床の穴の中にいる
        const l = under ? h.bot : h.wl, u = s < 0 ? (l - z0) / s : 1e9; if (u < hb) { best = u; kind = under ? PH_BLACK : PH_WATER; continue; }
        if (z0 + s * hb < fz) { best = hb; kind = PH_SHAFT; bi = i; continue; }
      }
      if (s > 0) {
        const u = (cz - z0) / s; best = u; kind = PH_CEIL; bi = i;
        if (h && h.up && u > ha && u < hb) { const v = (h.top - z0) / s; if (v < hb) { best = v; kind = PH_SKY; } else { best = hb; kind = PH_SHAFT; } }
      } else if (s < 0) {
        if (!under && fz < WL) { best = (WL - z0) / s; kind = PH_WATER; bi = i; }
        else { best = (fz - z0) / s; kind = PH_FLOOR; bi = i; if (h && !h.up && best > ha && best < hb) { const v = (h.wl - z0) / s; if (v < hb) { best = v; kind = PH_WATER; } else { best = hb; kind = PH_SHAFT; } } }
      }
    } else if (ty === PL_WALL) { if (t > t0) { best = t; kind = PH_WALL; bi = i; } break; }
    else if (ty === PL_GATE) {
      const g = plO[i], t2 = plC[i]; if (t2 <= t0) continue; const u1 = plB[i], u2 = plD[i], z1 = z0 + s * t, z2 = z0 + s * t2;
      if (g.k === 0) {
        const RR = g.R * g.R, a1 = z1 - g.zc, a2 = z2 - g.zc; if (t > t0 && u1 * u1 + a1 * a1 > RR) { best = t; kind = PH_WALL; bi = i; break; }
        if (u2 * u2 + a2 * a2 > RR) { const du = u2 - u1, dz = a2 - a1, A = du * du + dz * dz, B = u1 * du + a1 * dz, Q = B * B - A * (u1 * u1 + a1 * a1 - RR), q = Q > 0 ? (Math.sqrt(Q) - B) / A : 0, tt = t + (t2 - t) * q; if (tt > t0 && tt < best) { best = tt; kind = PH_JAMB; bi = i; } else if (tt <= t0 && t2 < best) { best = t0 + .001; kind = PH_JAMB; bi = i; } if (best <= t2) break; }
      } else {
        if (t > t0 && (z1 > g.zt || u1 > g.hw || u1 < -g.hw)) { best = t; kind = PH_WALL; bi = i; break; }
        let q = 2; if (u2 > g.hw) q = (g.hw - u1) / (u2 - u1); else if (u2 < -g.hw) q = (-g.hw - u1) / (u2 - u1); if (z2 > g.zt) { const v = (g.zt - z1) / (z2 - z1); if (v < q) q = v; }
        if (q <= 1) { const tt = t + (t2 - t) * q; if (tt > t0 && tt < best) { best = tt; kind = PH_JAMB; bi = i; } if (best <= t2) break; }
      }
    } else if (ty === PL_SPAN) {
      const tO = plB[i]; if (tO <= t0) continue; const tI = t > t0 ? t : t0, zi = z0 + s * tI, zb = plC[i], zt = plD[i];
      if (zi > zb && zi < zt) { if (t > t0) { best = t; kind = PH_SIDE; bi = i; } }
      else if (s < 0 && zi >= zt) { const u = (zt - z0) / s; if (u < tO && u < best) { best = u; kind = PH_TOP; bi = i; } }
      else if (s > 0 && zi <= zb) { const u = (zb - z0) / s; if (u < tO && u < best) { best = u; kind = PH_BOT; bi = i; } }
    } else { if (t > t0) { best = t; kind = PH_BLACK; bi = i; } break; }
  }
  plHit = best; if (kind === PH_WATER) return 3;
  // ---- 色 ----
  const w = plW, z = z0 + s * best, wp = best / plF; let m = 0, sun = 0, ln = 0, base = 1, hz = 0;
  if (kind === PH_BLACK && plO[bi] && plO[bi].neon && plT[bi] === PL_BLACK) {   // 「-206」と表示された扉。煉瓦と、光る線
    const g = plO[bi], T = n6PoolTex(), u = (g.s === 1 || g.s === 2 ? -plB[bi] : plB[bi]) / g.hw * .5 + .5, v = 1 - z / g.zt, j = ((v < 0 ? 0 : v > .999 ? .999 : v) * 128 | 0) << 7 | (u < 0 ? 0 : u > .999 ? .999 : u) * 128; plR = T.r[j] * 1.25; plG = T.g[j] * 1.25; plBl = T.b[j] * 1.25; return 0;
  }
  if (kind === PH_BLACK) { plR = 2; plG = 4; plBl = 3; return 0; }
  if (kind === PH_SKY) { plR = 310; plG = 302; plBl = 256; return 0; }
  if (kind === PH_WALL || kind === PH_RISER || kind === PH_SHAFT || kind === PH_JAMB || kind === PH_SIDE) {
    if (kind === PH_WALL && plB[bi] === 1 && plT[bi] === PL_WALL) { const g = plO[bi]; if (z > g.z0 && z < g.z1) { plR = 330; plG = 318; plBl = 262; return 0; } }
    if (kind === PH_RISER) { m = p37Amb(w, cam.x + plRX[X] * best, cam.y + plRY[X] * best) * .85; }
    else {
      m = plM[bi]; const k = plK[bi]; if (k > 0) { let a = (z - plS0[bi]) * 26, b = (plS1[bi] - z) * 26; if (a > 0 && b > 0) { if (a > 1) a = 1; if (b > 1) b = 1; sun = k * a * b; } }
      if (kind === PH_WALL || kind === PH_SHAFT) { const v = plLine(z, PL_TS, wp * 1.1), u = plU[bi]; ln = u > v ? u : v; }
      if (kind === PH_SHAFT) { const h = plO[bi].hole; if (h.up) m += .5 * (z - plO[bi].cz) / 2.3; else m *= Math.exp((z - .36) * .5); }
      if (kind === PH_JAMB) { base = 1.16; if (plO[bi].t === 'dead') base = Math.exp(-(best - plA[bi]) * 1.3); }
      if (kind === PH_SIDE) base = 1.2;
    }
    // 水から上へ回りこむ、ゆらゆらした光
    if (z < 1.1 && !under) hz = .1 * (1 - z / 1.1);
  } else {
    const x = cam.x + plRX[X] * best, y = cam.y + plRY[X] * best; m = p37Amb(w, x, y);
    if (kind === PH_CEIL || kind === PH_BOT) {
      const cc = kind === PH_CEIL ? plO[bi] : null; base = kind === PH_BOT ? .74 : .7; if (cc && cc.tile) { const f = wp * best / Math.max(.2, cc.cz - z0) * Math.abs(1); const a = plLine(x, PL_TS, f > wp ? (f + wp) / 2 : wp), b = plLine(y, PL_TS, f > wp ? (f + wp) / 2 : wp); ln = a > b ? a : b; }
      if (cc && cc.sun && !LDM) { const q = plCA[(((y * 26 + plTm * 5) & 127) << 7) | ((x * 26 - plTm * 3) & 127)]; m *= 1 + q * .05; }
    } else {
      p37Sun(w, c, x, y); if (psK > 0) { let a = (z - ps0) * 14 + .5, b = (ps1 - z) * 14 + .5; if (a > 0 && b > 0) sun = psK * (a > 1 ? 1 : a) * (b > 1 ? 1 : b); }
      if (kind === PH_FLOOR) { const f = wp * (1 + best / Math.max(.25, -s * best) * .35), a = plLine(x, PL_FT, f), b = plLine(y, PL_FT, f); ln = a > b ? a : b; base = .98; } else base = 1.4;
    }
  }
  if (under) { const x = cam.x + plRX[X] * best, y = cam.y + plRY[X] * best, q = plCA[(((y * 34 + plTm * 7) & 127) << 7) | ((x * 34 + plTm * 4) & 127)] + plCA[(((y * 27 - plTm * 5) & 127) << 7) | ((x * 27 - plTm * 6) & 127)]; sun *= .72 + q * .75; m *= .93 + q * .14; }
  const fq = best * w.fogK, f = 1 / (1 + fq + fq * fq * .5), k0 = m * plLL, k = k0 / (1 + k0 * .85) * base, S = sun * Math.min(1.3, lightLevel) * .62, vl = plVL ? plVL * 1.35 / (1 + best * best * .16) * plSp : 0; 
  const l0 = 1 - ln * .5, l1 = 1 - ln * .53, l2 = 1 - ln * .6;
  plR = (226 * k * (1 + hz * .1) + 150 * S + 200 * vl) * l0 * f + FOG[0] * m * (1 - f); plG = (224 * k * (1 + hz) + 130 * S + 200 * vl) * l1 * f + FOG[1] * m * (1 - f); plBl = (172 * k * (1 + hz * .5) + 78 * S + 185 * vl) * l2 * f + FOG[2] * m * (1 - f);
  return 0;
}
let plVL = 0, plSp = 0;

function renderPool(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL) {
  plW = w; plF = F; plTm = w.t; plLL = LL * 1.2 * (cheat.bright ? 1.6 : 1); plVL = VL; plN = 0; plCam = p37Cell(w, cam.x, cam.y); const tm = w.t;
  for (let x = 0; x < W; x++) { const k = 2 * (x + .5) / W - 1, rx = dirX + plX * k, ry = dirY + plY * k; plRX[x] = rx; plRY[x] = ry; plS[x] = plN; plColumn(x, rx, ry); }
  plS[W] = plN; zbuf.fill(1e9);
  const amp = w.amp || 1;   // 水面は横 2 画素ずつ計算する（さざ波でゆがむので、粗さは目立たない）
  for (let x = 0; x < W; x++) {
    const rx = plRX[x], ry = plRY[x], hl = Math.sqrt(rx * rx + ry * ry); let ly = -9, lr = 0, lg = 0, lb = 0;
    for (let y = 0; y < H; y++) {
      const o = y * W + x, s = (horizon - y) / F; plSp = VL ? SPOT[o] : 0; let r, g, b, wet = false;
      if (plTrace(x, eye, s, 0, false) !== 3) { r = plR; g = plG; b = plBl; dbuf[o] = plHit; }
      else if ((x & 1) && plQT[y] > 0 && Math.abs(plQT[y] - plHit) < .02) { r = plQR[y]; g = plQG[y]; b = plQB[y]; dbuf[o] = plHit; plQT[y] = 0; }
      else {
        const t = plHit, X = cam.x + rx * t, Y = cam.y + ry * t; dbuf[o] = t;
        // さざ波：大きさの違う 2 枚を、別の向きへ流して重ねる
        const i1 = (((Y * 30 + tm * 9) & 127) << 7) | ((X * 30 + tm * 5) & 127), i2 = (((Y * 17 - tm * 6) & 127) << 7) | ((X * 17 - tm * 8) & 127), fd = amp / (1 + t * t * .05), gx = (plGX[i1] * .6 + plGX[i2]) * fd, gy = (plGY[i1] * .6 + plGY[i2]) * fd, al = gx * rx + gy * ry, la = gy * rx - gx * ry;
        const wz = eye + s * t, cs = -s / Math.sqrt(s * s + hl * hl), q = 1 - Math.min(1, Math.max(.02, cs + al * .06)); let Rf = .03 + .8 * q * q * q * q * q; if (Rf > .8) Rf = .8;
        // 映り込み
        let x2 = Math.round(x + la * F * .05 / (1 + t * .3)); if (x2 < 0) x2 = 0; else if (x2 >= W) x2 = W - 1; let s2 = -s * (1 + al * .3) + al * .05; if (s2 < .004) s2 = .004;
        let r1, g1, b1; const a0 = p37Amb(w, X, Y) * plLL, am = a0 / (1 + a0 * .85) * 1.25;
        if (Rf < .055) { r1 = 150 * am; g1 = 148 * am; b1 = 115 * am; }   // 真下に近い水面は、映り込みがほとんど見えないので省く
        else if (y - ly === 1 && t < 4) { r1 = lr; g1 = lg; b1 = lb; }    // 近くの映り込みは、縦も 2 画素ずつ
        else { plTrace(x2, wz - s2 * t, s2, t, false); r1 = lr = plR; g1 = lg = plG; b1 = lb = plBl; ly = y; }
        // 水の底（光は水に入ると、下へ折れ曲がる）
        const sn = Math.sqrt(1 - cs * cs) / 1.33, s3 = -Math.sqrt(1 - sn * sn) / Math.max(.05, sn) * hl * (1 + al * .28); let x3 = Math.round(x + la * F * .045 / (1 + t * .5)); if (x3 < 0) x3 = 0; else if (x3 >= W) x3 = W - 1;
        plTrace(x3, wz - s3 * t, s3, t, true); const pl = Math.min(9, (plHit - t) * Math.sqrt(s3 * s3 + hl * hl)), er = Math.exp(-pl * 3.1), eg = Math.exp(-pl * .42), eb = Math.exp(-pl * .72), sc = am * (1 - Math.exp(-pl * 2.2)) * Math.exp(-Math.max(0, pl - .5) * .5);
        r = (plR * er + 8 * sc) * (1 - Rf) + r1 * Rf; g = (plG * eg + 34 * sc) * (1 - Rf) + g1 * Rf; b = (plBl * eb + 32 * sc) * (1 - Rf) + b1 * Rf; plQT[y] = t; plQR[y] = r; plQG[y] = g; plQB[y] = b; wet = true;
      }
      if (!wet) plQT[y] = 0;
      if (r > 1023) r = 1023; if (g > 1023) g = 1023; if (b > 1023) b = 1023;
      buf[o] = 0xff000000 | (TONE[b | 0] << 16) | (TONE[g | 0] << 8) | TONE[r | 0];
    }
  }
}
