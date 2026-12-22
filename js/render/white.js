// ---------- 白い部屋の描画（Level 12） ----------
// ・壁・床・天井は、天井の中央の見えない灯りからの明るさを画素ごとに計算して塗る（絵は貼らない）
// ・机と椅子は三角形で組んだ立体。縦横 2 倍の細かさで描いてから縮め、細い脚もなめらかに見せる
// ・床の影は、灯りと天井の 40 か所から光を飛ばして、あらかじめ焼いておく
// ・机と椅子は WT.P おきの格子の上に置く（w.has(i, j) が真の所だけ）。灯りも同じ格子で繰り返す
const WT = { C: 200, P: 2.8, H: 1.08, M: .4, LZ: .98, SN: 160, SR: 1.1, LODD: 2.6 };   // C：真ん中の机の位置、H：天井の高さ、M：1 m の長さ、SR：影の絵の半径

// ----- 立体を組む -----
const wtMesh = () => ({ v: [], n: [], c: [], t: [] });
// 曲面を (nu × nv) の網で張る。f(u, v) → [x, y, z]（m）、skip(i, j) で穴を開ける
function wtGrid(m, nu, nv, f, col, skip, rev) {
  const b = m.v.length / 3;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); m.v.push(p[0] * WT.M, p[1] * WT.M, p[2] * WT.M); m.c.push(...(typeof col === 'function' ? col(i / nu, j / nv) : col)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    if (skip && skip(i, j)) continue;
    const a = b + j * (nu + 1) + i, c = a + 1, d = a + nu + 1, e = d + 1;
    rev ? m.t.push(a, d, c, c, d, e) : m.t.push(a, c, d, c, e, d);
  }
}
// ひとかたまり分の面の向きを、外向きにそろえる（v0・t0 からあと）
function wtSeal(m, v0, t0) {
  const V = m.v, T = m.t, N = m.n; let vol = 0;
  while (N.length < V.length) N.push(0);
  for (let k = t0; k < T.length; k += 3) {
    const a = T[k] * 3, b = T[k + 1] * 3, c = T[k + 2] * 3, ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], wx = V[c] - V[a], wy = V[c + 1] - V[a + 1], wz = V[c + 2] - V[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    vol += V[a] * nx + V[a + 1] * ny + V[a + 2] * nz;
    for (const q of [a, b, c]) { N[q] += nx; N[q + 1] += ny; N[q + 2] += nz; }
  }
  const s = vol < 0 ? -1 : 1;
  for (let k = v0 * 3; k < V.length; k += 3) { const l = s / (Math.hypot(N[k], N[k + 1], N[k + 2]) || 1); N[k] *= l; N[k + 1] *= l; N[k + 2] *= l; }
}
const wtPart = (m, fn) => { const v0 = m.v.length / 3, t0 = m.t.length; fn(); wtSeal(m, v0, t0); };
// 折れ線をなめらかにたどる
function wtCurve(P, t) {
  const n = P.length - 1, x = Math.min(n - 1e-6, Math.max(0, t * n)), i = x | 0, u = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u));
}
// ろくろで挽いた形（[半径, 高さ] の並び）
const wtTurn = (m, prof, nu, nv, col, smooth) => wtPart(m, () => wtGrid(m, nu, nv, (u, v) => { const [r, z] = smooth ? wtCurve(prof, v) : (() => { const x = v * (prof.length - 1), i = Math.min(prof.length - 2, x | 0), k = x - i; return prof[i].map((a, q) => a + (prof[i + 1][q] - a) * k); })(), a = u * Math.PI * 2; return [Math.cos(a) * Math.max(0, r), Math.sin(a) * Math.max(0, r), z]; }, col));
// 線に沿った管。rad(v) → [横の太さ, 縦の太さ]
function wtTube(m, path, nu, nv, rad, col) {
  wtPart(m, () => wtGrid(m, nu, nv, (u, v) => {
    const p = wtCurve(path, v), q = wtCurve(path, Math.min(1, v + .01)), o = wtCurve(path, Math.max(0, v - .01)); let dx = q[0] - o[0], dy = q[1] - o[1], dz = q[2] - o[2]; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    let sx = -dy, sy = dx; const sl = Math.hypot(sx, sy); if (sl < 1e-4) { sx = 1; sy = 0; } else { sx /= sl; sy /= sl; }
    const ux = dy * 0 - dz * sy, uy = dz * sx, uz = dx * sy - dy * sx, [a, b] = v === 0 || v === 1 ? [0, 0] : rad(v), c = Math.cos(u * 6.28319) * a, s = Math.sin(u * 6.28319) * b;
    return [p[0] + sx * c + ux * s, p[1] + sy * c + uy * s, p[2] + uz * s];
  }, col));
}
function wtTable(hi) {
  const m = wtMesh(), wood = [44, 24, 21], N = hi ? 40 : 16;
  wtTurn(m, [[0, .755], [.532, .755]], N, 1, [238, 240, 246]);                                                        // 白い天板
  wtTurn(m, [[.532, .755], [.545, .762], [.566, .758], [.578, .742], [.574, .722], [.552, .712], [0, .712]], N, hi ? 12 : 6, [62, 33, 29]);   // 縁
  wtTurn(m, [[.07, .712], [.06, .69], [.045, .67], [.062, .652], [.062, .634], [.046, .618], [.05, .602], [.074, .582], [.078, .55], [.06, .522], [.048, .51], [.064, .494], [.066, .478], [.046, .462], [.05, .44], [.072, .41], [.088, .36], [.09, .31], [.074, .262], [.04, .24], [0, .238]], hi ? 18 : 8, hi ? 50 : 14, wood, true);
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
    wtTube(m, [[.03, .30], [.11, .315], [.19, .27], [.26, .18], [.33, .085], [.39, .04], [.45, .024]].map(([r, z]) => [c * r, s * r, z]), hi ? 10 : 6, hi ? 22 : 8, v => { const f = v > .86 ? 1 + (v - .86) * 3 : 1 - v * .28; return [.027 * f, v > .8 ? .02 : .032 - v * .012]; }, wood);
  }
  return m;
}
function wtChair(hi) {                                       // +x が座る人の正面
  const m = wtMesh(), g = [134, 135, 134], nu = hi ? 24 : 8, nv = hi ? 44 : 12, side = [[.235, .418], [.2, .444], [.1, .437], [-.02, .43], [-.12, .436], [-.185, .462], [-.215, .52], [-.232, .6], [-.25, .7], [-.268, .79], [-.276, .845]];
  const shell = d => (u, v) => {
    const q = u * 2 - 1, [x, z] = wtCurve(side, v), e = v < .06 ? .8 + v / .06 * .2 : v > .88 ? 1 - ((v - .88) / .12) ** 2 * .34 : 1, wd = (.222 - .03 * Math.max(0, v - .5) * 2) * e, back = Math.max(0, Math.min(1, (v - .42) / .2));
    const cup = q ** 4 * .026, th = d * .013 * (1 - q ** 8) * Math.min(1, v * 16, (1 - v) * 16);
    return [x + cup * back - th * back, q * wd, z + cup * (1 - back) - th * (1 - back)];
  };
  // 背もたれの下のほうに、細い切れ込みが並ぶ
  const slit = hi ? (i, j) => j >= 25 && j <= 34 && (j - 25) % 3 === 0 && Math.abs(i + .5 - nu / 2) > 1.6 && Math.abs(i + .5 - nu / 2) < 8.4 : null;
  wtPart(m, () => { wtGrid(m, nu, nv, shell(0), g, slit); wtGrid(m, nu, nv, shell(1), g, slit, true); });
  const leg = [104, 106, 107], R = .0125;
  for (const s of [-1, 1]) {                                 // 座面の下から、前後へ八の字に開く脚
    wtTube(m, [[.02, s * .13, .418], [.09, s * .15, .405], [.15, s * .185, .22], [.215, s * .225, .008]], hi ? 8 : 4, hi ? 14 : 5, () => [R, R], leg);
    wtTube(m, [[.0, s * .13, .418], [-.07, s * .15, .405], [-.15, s * .185, .22], [-.245, s * .225, .008]], hi ? 8 : 4, hi ? 14 : 5, () => [R, R], leg);
    wtTube(m, [[.1, s * .145, .41], [0, s * .14, .414], [-.09, s * .145, .41]], hi ? 8 : 4, 4, () => [R, R], leg);
  }
  return m;
}
// 向きと場所を決めて、灯りの当たり具合を頂点ごとに焼く（o：{x, y, a} 机の中心から）
function wtPlace(src, o, table) {
  const n = src.v.length / 3, V = new Float32Array(n * 3), C = new Float32Array(n * 3), c = Math.cos(o.a), s = Math.sin(o.a);
  for (let k = 0; k < n * 3; k += 3) {
    const x = src.v[k] * c - src.v[k + 1] * s + o.x, y = src.v[k] * s + src.v[k + 1] * c + o.y, z = src.v[k + 2], nx = src.n[k] * c - src.n[k + 1] * s, ny = src.n[k] * s + src.n[k + 1] * c, nz = src.n[k + 2];
    V[k] = x; V[k + 1] = y; V[k + 2] = z;
    const lx = -x, ly = -y, lz = WT.LZ - z, rr = lx * lx + ly * ly + lz * lz, lam = Math.max(0, nx * lx + ny * ly + nz * lz) / Math.sqrt(rr);
    let E = .5 + .16 * (.5 + .5 * nz) + .3 * lam / (.45 + rr);
    if (table && z < .283) E *= .62 + .38 * Math.min(1, Math.hypot(x, y) / .24) * Math.max(0, 1 - z / .3);      // 天板の陰
    else if (!table && z < .166) E *= .8;
    for (let q = 0; q < 3; q++) C[k + q] = src.c[k + q] * E * 1.12;
  }
  return { V, C, T: Uint16Array.from(src.t), n };
}
// ----- 床の影 -----
function wtShadow(list, out) {
  const N = WT.SN, R = WT.SR, sc = N / (2 * R), hit = new Int16Array(N * N).fill(-1); out.fill(0);
  const L = []; for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .2 * Math.sqrt((i + .5) / 14); L.push([Math.cos(a) * r, Math.sin(a) * r, .6 / 14]); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + 1, r = 1.25 * Math.sqrt((i + .5) / 26); L.push([Math.cos(a) * r, Math.sin(a) * r, .4 / 26]); }
  L.forEach(([lx, ly, wt], id) => {
    for (const { V, T, n } of list) {
      const X = new Float32Array(n), Y = new Float32Array(n);
      for (let i = 0; i < n; i++) { const k = WT.H / (WT.H - V[i * 3 + 2]); X[i] = (lx + (V[i * 3] - lx) * k + R) * sc; Y[i] = (ly + (V[i * 3 + 1] - ly) * k + R) * sc; }
      for (let k = 0; k < T.length; k += 3) {
        const a = T[k], b = T[k + 1], c = T[k + 2], ax = X[a], ay = Y[a], bx = X[b], by = Y[b], cx = X[c], cy = Y[c], D = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (!D) continue;
        const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 1, Math.ceil(Math.max(ay, by, cy)));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x + .5, py = y + .5, u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / D, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / D;
          if (u < 0 || v < 0 || u + v > 1) continue; const i = y * N + x; if (hit[i] !== id) { hit[i] = id; out[i] += wt; }
        }
      }
    }
  });
}

// ----- 1 枚を描く -----
let WTW = W * 2, WTH = H * 2; const wtZ = new Float32Array(WTW * WTH), wtCol = new Uint32Array(WTW * WTH);
let wtX = new Float32Array(0), wtY = wtX, wtI = wtX; const wtBB = [0, 0, 0, 0];
function wtDraw(m, ox, oy, dirX, dirY, F, horizon, eye, fogK, white) {
  const { V, C, T, n } = m; if (wtX.length < n) { wtX = new Float32Array(n); wtY = new Float32Array(n); wtI = new Float32Array(n); }
  for (let i = 0, k = 0; i < n; i++, k += 3) {
    const rx = V[k] + ox - cam.x, ry = V[k + 1] + oy - cam.y, d = rx * dirX + ry * dirY; if (d < .05) { wtI[i] = 0; continue; }
    const iz = 1 / d; wtI[i] = iz; wtX[i] = (W / 2 + F * (ry * dirX - rx * dirY) * iz) * 2; wtY[i] = (horizon + F * (eye - V[k + 2]) * iz) * 2;
  }
  const f = Math.exp(-Math.hypot(ox - cam.x, oy - cam.y) * fogK), q = white * (1 - f);
  for (let k = 0; k < T.length; k += 3) {
    const a = T[k], b = T[k + 1], c = T[k + 2], ia = wtI[a], ib = wtI[b], ic = wtI[c]; if (!ia || !ib || !ic) continue;
    const ax = wtX[a], ay = wtY[a], bx = wtX[b], by = wtY[b], cx = wtX[c], cy = wtY[c];
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), x1 = Math.min(WTW - 1, Math.floor(Math.max(ax, bx, cx) - .5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), y1 = Math.min(WTH - 1, Math.floor(Math.max(ay, by, cy) - .5));
    if (x0 > x1 || y0 > y1) continue;
    const D = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(D) < 1e-6) continue;
    if (x0 < wtBB[0]) wtBB[0] = x0; if (y0 < wtBB[1]) wtBB[1] = y0; if (x1 > wtBB[2]) wtBB[2] = x1; if (y1 > wtBB[3]) wtBB[3] = y1;
    const iD = 1 / D, ux = (by - cy) * iD, vx = (cy - ay) * iD, A = a * 3, B = b * 3, E = c * 3;
    for (let y = y0; y <= y1; y++) {
      const py = y + .5, px = x0 + .5; let u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * iD, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * iD;
      for (let x = x0, i = y * WTW + x0; x <= x1; x++, i++, u += ux, v += vx) {
        const w = 1 - u - v; if (u < -1e-5 || v < -1e-5 || w < -1e-5) continue;
        const iz = ia * u + ib * v + ic * w; if (iz <= wtZ[i]) continue; wtZ[i] = iz;
        wtCol[i] = Math.min(250, (C[A + 2] * u + C[B + 2] * v + C[E + 2] * w) * f + q) << 16 | Math.min(250, (C[A + 1] * u + C[B + 1] * v + C[E + 1] * w) * f + q) << 8 | Math.min(250, (C[A] * u + C[B] * v + C[E] * w) * f + q);
      }
    }
  }
}
function renderWhite(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const R = w.room, { C: O, P, H: HC, LZ, SN, SR } = WT, cx = cam.x, cy = cam.y, now = performance.now() / 1000, K = 252 * LL / 1.25, white = 232 * LL / 1.25, sh = w.shadow, sk = SN / (2 * SR), lamp = VL * 26;
  const fold = v => v - O - P * Math.round((v - O) / P), edge = d => 1 - .13 * Math.exp(-d * 12);
  const put = (i, e, f, d, r, b) => { let v = e * K * f + white * (1 - f); if (lamp) v += lamp * SPOT[i] / (1 + d * d * .3); buf[i] = 0xff000000 | Math.min(250, v * b) << 16 | Math.min(250, v) << 8 | Math.min(250, v * r); dbuf[i] = d; };
  for (let x = 0; x < W; x++) {
    const k = 2 * x / W - 1, rx = dirX + plX * k, ry = dirY + plY * k, tx = rx > 0 ? (R.x1 - cx) / rx : rx < 0 ? (R.x0 - cx) / rx : 1e9, ty = ry > 0 ? (R.y1 - cy) / ry : ry < 0 ? (R.y0 - cy) / ry : 1e9, sx = tx < ty, t = Math.max(.03, sx ? tx : ty);
    zbuf[x] = t; ybot[x] = horizon + F * eye / t; w.seenW[sx ? (rx > 0 ? 1 : 0) : ry > 0 ? 3 : 2] = now;
    const hx = cx + t * rx, hy = cy + t * ry, fx = fold(hx), fy = fold(hy), dn = Math.abs(sx ? fx : fy), hr = fx * fx + fy * fy, fw = Math.exp(-t * fogK), side = edge(sx ? Math.min(hy - R.y0, R.y1 - hy) : Math.min(hx - R.x0, R.x1 - hx));
    const top = horizon - F * (HC - eye) / t, bot = horizon + F * eye / t;
    for (let y = 0, i = x; y < H; y++, i += W) {
      if (y < top) {                                         // 天井：灯りの当たらない、少し暗い白
        const d = F * (HC - eye) / (horizon - y), px = cx + d * rx, py = cy + d * ry, ux = fold(px), uy = fold(py);
        put(i, (.67 + .12 * Math.exp(-(ux * ux + uy * uy) * 1.5)) * edge(Math.min(px - R.x0, R.x1 - px, py - R.y0, R.y1 - py)), Math.exp(-d * fogK), d, 1, .985);
      } else if (y > bot) {                                  // 床
        const d = F * eye / (y - horizon), px = cx + d * rx, py = cy + d * ry, ux = fold(px), uy = fold(py), rr = ux * ux + uy * uy + LZ * LZ;
        let e = (.785 + .155 * LZ / (rr * Math.sqrt(rr))) * edge(Math.min(px - R.x0, R.x1 - px, py - R.y0, R.y1 - py)), b = .99;
        if (Math.abs(ux) < SR - .02 && Math.abs(uy) < SR - .02 && w.has(Math.round((px - O) / P), Math.round((py - O) / P))) {
          const qx = (ux + SR) * sk - .5, qy = (uy + SR) * sk - .5, ix = qx | 0, iy = qy | 0, gx = qx - ix, gy = qy - iy, j = iy * SN + ix;
          const s = (sh[j] * (1 - gx) + sh[j + 1] * gx) * (1 - gy) + (sh[j + SN] * (1 - gx) + sh[j + SN + 1] * gx) * gy; e *= 1 - .6 * s; b -= .03 * s;
        }
        put(i, e, Math.exp(-d * fogK), d, 1, b);
      } else {                                               // 壁
        const z = eye + (horizon - y) * t / F, dz = LZ - z, rr = hr + dz * dz;
        put(i, (.765 + .24 * dn / (rr * Math.sqrt(rr))) * (sx ? 1 : .95) * side * edge(z) * (1 - .06 * Math.exp((z - HC) * 14)), fw, t, 1, .99);
      }
    }
  }
  // 机と椅子
  wtZ.fill(0); wtBB[0] = WTW; wtBB[1] = WTH; wtBB[2] = wtBB[3] = -1;
  const i0 = Math.ceil((R.x0 - O) / P), i1 = Math.floor((R.x1 - O) / P), j0 = Math.ceil((R.y0 - O) / P), j1 = Math.floor((R.y1 - O) / P);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    if (!w.has(i, j)) continue;
    const ox = O + i * P, oy = O + j * P, rx = ox - cx, ry = oy - cy, d = Math.hypot(rx, ry), z = rx * dirX + ry * dirY; if (z < -1 || d > 26 || Math.abs(ry * dirX - rx * dirY) > z * 1.02 + 1.4) continue;
    const l = d < (LDM ? 1.3 : WT.LODD) ? 0 : 1;
    wtDraw(w.table[l], ox, oy, dirX, dirY, F, horizon, eye, fogK, white); wtDraw(w.chair[l], ox, oy, dirX, dirY, F, horizon, eye, fogK, white);
    if (w.marks && i === w.marks.i && j === w.marks.j) wtDraw(w.marks.m, ox, oy, dirX, dirY, F, horizon, eye, fogK, white);
  }
  if (wtBB[2] < 0) return;
  for (let y = wtBB[1] >> 1; y <= wtBB[3] >> 1; y++) for (let x = wtBB[0] >> 1; x <= wtBB[2] >> 1; x++) {
    const a = y * 2 * WTW + x * 2; let r = 0, g = 0, b = 0, n = 0, z = 0;
    for (const q of [a, a + 1, a + WTW, a + WTW + 1]) if (wtZ[q]) { const c = wtCol[q]; r += c & 255; g += c >> 8 & 255; b += c >> 16 & 255; n++; if (wtZ[q] > z) z = wtZ[q]; }
    if (!n) continue;
    const i = y * W + x, c = buf[i], m = 4 - n;
    buf[i] = 0xff000000 | (b + (c >> 16 & 255) * m) / 4 << 16 | (g + (c >> 8 & 255) * m) / 4 << 8 | (r + (c & 255) * m) / 4;
    if (n > 1) dbuf[i] = 1 / z;
  }
}
