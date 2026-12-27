// ---------- 洞窟の描画（Level 8） ----------
// 四角いマスの壁ではなく、床の高さ hf と天井の高さ hc の起伏だけで、丸みのある岩穴を描く。
// 画面の縦の列ごとに視線を奥へ進め、床は下から、天井は上から塗っていく。床と天井が出会った所が壁になる
// w.cave：{ RES（1 マスあたりの点の数）, GW, GH, hf, hc, liq（液体の種類）, mat（岩の種類）, tint（大きなむら） }
const LIQ_LEVEL = -.07;           // 液体の水面の高さ
// 液体：色 / 自分で光る強さ / 映り込み　1 水　2 液体酸素　3 酸　4 タール
const LIQ = [null, { c: [26, 44, 44], glow: 0, k: .55 }, { c: [92, 138, 190], glow: .3, k: .45 }, { c: [104, 106, 26], glow: .1, k: .5 }, { c: [4, 4, 4], glow: 0, k: .5 }];

// 高さを読む（まわり 4 点の間をなめらかにつなぐ）
function caveAt(c, m, x, y) {
  let gx = x * c.RES - .5, gy = y * c.RES - .5;
  if (gx < 0) gx = 0; else if (gx > c.GW - 1.001) gx = c.GW - 1.001;
  if (gy < 0) gy = 0; else if (gy > c.GH - 1.001) gy = c.GH - 1.001;
  const ix = gx | 0, iy = gy | 0, u = gx - ix, v = gy - iy, i = iy * c.GW + ix;
  const a = m[i] + (m[i + 1] - m[i]) * u, b = m[i + c.GW] + (m[i + c.GW + 1] - m[i + c.GW]) * u;
  return a + (b - a) * v;
}
const caveIdx = (c, x, y) => Math.max(0, Math.min(c.GH - 1, (y * c.RES) | 0)) * c.GW + Math.max(0, Math.min(c.GW - 1, (x * c.RES) | 0));

// 岩肌の細かな凹凸（面の向きを少しずらして、ライトの当たり方で見せる）。256 点で繰り返す。1 マス 112 点＝16 マスでちょうど 7 回なので、つなぎ目でもずれない
const CV_BN = 256, cvBu = new Int8Array(CV_BN * CV_BN), cvBv = new Int8Array(CV_BN * CV_BN), cvBand = new Float32Array(256);   // cvBand：地層の明るい筋・暗い筋
{
  const R = mulberry32(88), N = CV_BN, h = new Float32Array(N * N), sm = u => u * u * (3 - 2 * u);
  for (const [g, k] of [[6, 1], [13, .62], [27, .4], [56, .2]]) {      // 大きなくぼみから細かなざらつきまで重ねる
    const G = Float32Array.from({ length: g * g }, () => R() * 2 - 1);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const X = x * g / N, Y = y * g / N, a = X | 0, b = Y | 0, u = sm(X - a), v = sm(Y - b), a1 = (a + 1) % g, b1 = (b + 1) % g;
      const p = G[b * g + a] * (1 - u) + G[b * g + a1] * u, q = G[b1 * g + a] * (1 - u) + G[b1 * g + a1] * u;
      h[y * N + x] += (p + (q - p) * v) * k;
    }
  }
  const q = v => Math.max(-127, Math.min(127, v * 700));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; cvBu[i] = q(h[y * N + (x + 1 & N - 1)] - h[i]); cvBv[i] = q(h[(y + 1 & N - 1) * N + x] - h[i]); }
  for (let k = 0; k < 256; k++) cvBand[k] = 1 + (h[k] + h[(k * 3 & 255) + N * 90] * .6) * .13;
}
const cvRef = new Uint32Array(H * 3);    // 水面に映った色（隣の列と使い回す）
function renderCave(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const c = w.cave, { hf, hc, liq, mat, tint } = c, texs = w.tex.cave, far = w.caveFar || 17, tm = performance.now() / 1000;
  const E = .6 / c.RES, sMin = LDM ? .05 : .035, sK = LDM ? .04 : .028;   // sMin・sK：視線を進める細かさ
  const n0 = [0, 0, 1], n1 = [0, 0, 1];
  for (let x = 0; x < W; x++) {
    const camX = 2 * x / W - 1, rx = dirX + plX * camX, ry = dirY + plY * camX;
    let yLo = H, yHi = -1, t0 = .03;                      // まだ塗っていないのは yHi+1 〜 yLo-1
    let f0 = caveAt(c, hf, cam.x + rx * t0, cam.y + ry * t0), c0 = caveAt(c, hc, cam.x + rx * t0, cam.y + ry * t0);
    if (f0 < LIQ_LEVEL && liq[caveIdx(c, cam.x, cam.y)]) f0 = LIQ_LEVEL;
    let fN = false, cN = false, cut = 1;
    const fn = [0, 0, 1], cn = [0, 0, -1];                // 直前の区間の向き
    while (t0 < far && yHi + 1 < yLo) {
      let t1 = t0 + Math.max(sMin, t0 * sK) * cut, px = cam.x + rx * t1, py = cam.y + ry * t1;
      let f1 = caveAt(c, hf, px, py), c1 = caveAt(c, hc, px, py); const gi = caveIdx(c, px, py);
      let lq = liq[gi];
      if (lq && f1 < LIQ_LEVEL) f1 = LIQ_LEVEL; else lq = 0;
      // 切り立った所は細かく刻み直す（粗いままだと、壁の足もとに櫛の歯のような縞が出る）
      if (cut === 1 && (Math.abs(f1 - f0) > .1 || Math.abs(c1 - c0) > .14) && t1 < 9) { cut = LDM ? .5 : .25; continue; }
      if (cut < 1 && Math.abs(f1 - f0) < .02 && Math.abs(c1 - c0) < .03) cut = 1;
      // 床と天井が出会った所で止める（行き過ぎると、継ぎ目がギザギザになる）
      if (f1 > c1 && c0 > f0) { const q = (c0 - f0) / (c0 - f0 + f1 - c1); t1 = t0 + (t1 - t0) * q; f1 = c1 = f0 + (f1 - f0) * q; px = cam.x + rx * t1; py = cam.y + ry * t1; }
      const syF = horizon + F * (eye - f1) / t1, syC = horizon - F * (c1 - eye) / t1;
      const pf = syF < yLo, pc = syC > yHi;
      if (pf || pc) {
        const la = sampleL(w, w.lmap, px, py), amb = la * LL * (la > .8 ? 1 : .4 + .6 * Math.min(1, Math.max(0, c1 - f1) / .8));   // 狭いすき間ほど暗い（外の光が差す所は別）
        const fog = Math.exp(-t1 * fogK), lvl = t1 > 2.6 ? 'far' : 'near', m0 = mat[gi], tk = 1 + tint[gi] / 127 * .28, bumpK = LDM ? 0 : .0042 / (1 + t1 * .12);
        const lampK = VL ? VL * Math.min(1.35, .5 + t1 * .7, 6.6 / (1 + t1 * t1 * .05 + t1 * .36)) : 0;
        for (let up = 0; up < 2; up++) {
          if (up ? !pc : !pf) { if (up) cN = false; else fN = false; continue; }
          const h0 = up ? c0 : f0, h1 = up ? c1 : f1, m = up ? hc : hf, prev = up ? cn : fn, L = up ? 0 : lq;
          // 面の向き（起伏の傾きから）
          if (L) { n1[0] = Math.sin(px * 9 + tm * 1.7) * .03; n1[1] = Math.cos(py * 8 - tm * 1.3) * .03; n1[2] = 1; }
          else {
            const gx = (caveAt(c, m, px + E, py) - caveAt(c, m, px - E, py)) / (2 * E), gy = (caveAt(c, m, px, py + E) - caveAt(c, m, px, py - E)) / (2 * E);
            const q = 1 / Math.sqrt(gx * gx + gy * gy + 1), s = up ? 1 : -1;
            n1[0] = gx * q * s; n1[1] = gy * q * s; n1[2] = -q * s;
          }
          const has = up ? cN : fN;
          for (let k = 0; k < 3; k++) n0[k] = has ? prev[k] : n1[k];
          let ya, yb;
          if (up) { ya = yHi + 1; yb = Math.min(yLo - 1, Math.floor(syC)); yHi = Math.max(yHi, yb); }
          else { ya = Math.max(yHi + 1, Math.ceil(syF)); yb = yLo - 1; yLo = Math.min(yLo, ya); }
          for (let y = ya; y <= yb; y++) {
            const sl = (horizon - y) / F, den = (h1 - h0) - sl * (t1 - t0);
            let s = den ? (eye + sl * t0 - h0) / den : 1;
            if (!(s > 0)) s = 0; else if (s > 1) s = 1;
            const t = t0 + (t1 - t0) * s, wx = cam.x + rx * t, wy = cam.y + ry * t, z = eye + sl * t, i = y * W + x;
            const nx = n0[0] + (n1[0] - n0[0]) * s, ny = n0[1] + (n1[1] - n0[1]) * s, nz = n0[2] + (n1[2] - n0[2]) * s;
            // カメラのライトは、正面を向いた面ほど明るい
            const mt = m0 === 1 && z > 1.12 ? 0 : m0, tex = texs[mt][lvl];   // コンクリートの枠より上は、もとの岩
            const vx = -rx * t, vy = -ry * t, vz = eye - z;
            let bx = nx, by = ny, bz = nz;
            if (bumpK && !L && mt !== 1) {                 // 岩肌の凹凸
              const X = (wx * 112) & 255, Y = (wy * 112) & 255, Z1 = (z * 120 + 1024) & 255, f = nz * nz > .5, sx = !f && nx * nx > ny * ny, j = f ? Y * CV_BN + X : sx ? Z1 * CV_BN + Y : Z1 * CV_BN + X, g = cvBu[j] * bumpK, k = cvBv[j] * bumpK;
              if (f) { bx -= g; by -= k; } else if (sx) { by -= g; bz -= k; } else { bx -= g; bz -= k; }
              const q = 1 / Math.sqrt(bx * bx + by * by + bz * bz); bx *= q; by *= q; bz *= q;
            }
            const nd = Math.max(0, (bx * vx + by * vy + bz * vz) / Math.sqrt(vx * vx + vy * vy + vz * vz + 1e-6));
            const lamp = lampK * SPOT_CV[i];
            dbuf[i] = t;
            if (L) {
              const q = LIQ[L];
              let ref = cvRef[y];
              if (x % 3 === 0 || !ref) ref = cvRef[y] = caveReflect(c, texs, w, wx, wy, rx, ry, t, -sl, LL, VL, i);
              const l = (amb + lamp * (.25 + .4 * nd) + q.glow) * (.8 + .22 * Math.sin(wx * 4.6 + Math.sin(wy * 3.7 + tm * .5) * 1.8) + .1 * Math.sin(wy * 13 - tm * 1.1 + wx * 5)), spec = lampK * Math.pow(nd, 30) * SPOT_CV[i] * 260;
              buf[i] = shade(q.c[0] * l + (ref & 255) * q.k + spec, q.c[1] * l + (ref >> 8 & 255) * q.k + spec, q.c[2] * l + (ref >> 16 & 255) * q.k + spec, 1, fog);
              continue;
            }
            // 三方向から絵を貼って、面の向きで混ぜる（どの向きの岩肌でも絵が伸びない）
            let a = nz * nz, b = nx * nx, d = ny * ny;
            a = a > .1 ? a : 0; b = b > .1 ? b : 0; d = d > .1 ? d : 0;
            const inv = 1 / (a + b + d);
            let r = 0, g = 0, bl = 0;
            const U = (wx * TS) & TM, V = (wy * TS) & TM, Z = ((4 - z) * TS) & TM;
            if (a) { const j = V * TS + U; r += tex.r[j] * a; g += tex.g[j] * a; bl += tex.b[j] * a; }
            if (b) { const j = Z * TS + V; r += tex.r[j] * b; g += tex.g[j] * b; bl += tex.b[j] * b; }
            if (d) { const j = Z * TS + U; r += tex.r[j] * d; g += tex.g[j] * d; bl += tex.b[j] * d; }
            const l = (amb * (.72 + .28 * nz) + lamp * (.26 + .95 * nd * Math.sqrt(nd)) + lampK * (.05 + .1 * nd)) * tk * inv * (mt === 1 ? 1 : 1 + (cvBand[(z * 46 + tint[gi] * .12 + 1024) & 255] - 1) * (1 - nz * nz));
            const wet = mt === 1 ? 0 : lampK * SPOT_CV[i] * Math.pow(nd, 18) * (mt === 2 ? 60 : 26);   // 濡れた岩の照り
            buf[i] = shade(r * l + wet, g * l + wet, bl * l + wet, 1, fog);
          }
          prev[0] = n1[0]; prev[1] = n1[1]; prev[2] = n1[2];
          if (up) cN = true; else fN = true;
        }
      } else { fN = cN = false; }
      t0 = t1; f0 = f1; c0 = c1;
    }
    for (let y = yHi + 1; y < yLo; y++) { const i = y * W + x; buf[i] = shade(0, 0, 0, 0, 0); dbuf[i] = 1e9; }
    zbuf[x] = 1e9;
  }
}
// 水面で跳ね返った視線の先にある岩の色
function caveReflect(c, texs, w, wx, wy, rx, ry, t, up, LL, VL, i) {
  let s = .06, ds = .08;
  for (let k = 0; k < 18; k++) {
    const x = wx + rx * s, y = wy + ry * s, z = LIQ_LEVEL + up * s;
    if (z >= caveAt(c, c.hc, x, y) || z < caveAt(c, c.hf, x, y)) {
      const T = texs[c.mat[caveIdx(c, x, y)]].far, j = ((y * TS) & TM) * TS + ((x * TS) & TM), d = t + s;
      const l = sampleL(w, w.lmap, x, y) * LL + (VL ? VL * 1.7 / (1 + d * d * .13) * SPOT_CV[i] : 0);
      return 0xff000000 | (Math.min(255, T.b[j] * l) << 16) | (Math.min(255, T.g[j] * l) << 8) | Math.min(255, T.r[j] * l);
    }
    s += ds; ds *= 1.18;
  }
  return 0xff000000;
}
