// ---------- 拡張都市 η の描画（w.city === 'cn'） ----------
// 画面の縦 1 列ごとに、手前のマスから奥へ進み、壁と、屋根・地面を、下から上へ塗り重ねる（塗った所は二度と塗らない）
// 順番：空（裏都市は天井） → 街 → 高架の道・灯りの点。小物・人・車は、このあと箱（drawBoxes）で描く
// 夜は窓・街灯・車の灯りが光る。遠い窓は何枚かをまとめて 1 つの点にし、細かなちらつきを防ぐ
let CNX = null;
const CN_FACE = [[126, 122, 116], [150, 146, 138], [104, 108, 114], [136, 118, 102], [92, 98, 106], [164, 160, 154], [118, 104, 94], [78, 88, 98]];
const CN_LAMP = [[255, 208, 138], [255, 232, 190], [226, 238, 255], [255, 190, 112], [205, 226, 255], [255, 244, 224]];
function cnTex() {
  if (CNX) return CNX; const R = mulberry32(4711), nz = new Uint8Array(65536); for (let i = 0; i < 65536; i++) nz[i] = R() * 255;
  const fb = makeFbm(12), cl = new Uint8Array(16384); for (let i = 0; i < 16384; i++) cl[i] = Math.max(0, Math.min(255, 128 + fb(i & 127, i >> 7) * 110));
  // 絵：幅 w・高さ h。em は夜に自分で光る割合
  const art = (w, h, f) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d', { willReadFrequently: true }); f(c); const mk = (k) => { const W2 = w / k, H2 = h / k, o = { w: W2, h: H2, r: new Uint8Array(W2 * H2), g: new Uint8Array(W2 * H2), b: new Uint8Array(W2 * H2) }, d = c.getImageData(0, 0, w, h).data; for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { let r = 0, g = 0, b = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const p = ((y * k + j) * w + x * k + i) * 4; r += d[p]; g += d[p + 1]; b += d[p + 2]; } const q = k * k, i = y * W2 + x; o.r[i] = r / q; o.g[i] = g / q; o.b[i] = b / q; } return o; }; return [mk(1), mk(2), mk(8)]; };
  const NAMES = [['ひなた書店', '#274c77', '#fff'], ['花 つきみ', '#7a9e55', '#fff'], ['そば処 むらさめ', '#5b3a26', '#ffe9c4'], ['ことり薬局', '#e9f3ee', '#1d7a55'], ['弁当 まんぷく', '#d9582b', '#fff6d8'], ['あかね洋品', '#8d3b55', '#fff'], ['かなもの川瀬', '#4a5258', '#f3f3ea'], ['ラーメン 七色', '#b3261e', '#ffe45c'], ['パン工房 こむぎ', '#e8c98a', '#5a3a1a'], ['楽器のしらべ', '#26324a', '#f0d890'], ['文具 えんぴつ', '#2f6f6a', '#fff'], ['くだもの園', '#f0b429', '#603b00']];
  const shops = NAMES.map(([t, bg, fg], k) => art(160, 64, c => {
    c.fillStyle = '#6d6a66'; c.fillRect(0, 0, 160, 64); c.fillStyle = bg; c.fillRect(2, 2, 156, 15); c.fillStyle = fg; c.font = 'bold 12px "Yu Gothic","Meiryo",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 80, 10, 150);
    const g = c.createLinearGradient(0, 18, 0, 60); g.addColorStop(0, '#ffe9bd'); g.addColorStop(1, '#c79f69'); c.fillStyle = g; c.fillRect(5, 19, 150, 41); const r = mulberry32(k + 9);
    for (let y = 26; y < 58; y += 11) { c.fillStyle = 'rgba(90,60,40,.75)'; c.fillRect(8, y + 8, 144, 2); for (let x = 9; x < 150; x += 5) { c.fillStyle = `hsl(${(k * 37 + r() * 90) | 0},${40 + r() * 35}%,${38 + r() * 34}%)`; const h = 3 + r() * 5; c.fillRect(x, y + 8 - h, 4, h); } }
    c.fillStyle = 'rgba(255,240,205,.92)'; c.fillRect(66, 20, 30, 40); c.fillStyle = '#4a4642'; for (const x of [4, 64, 80, 96, 154]) c.fillRect(x, 18, 2, 43); c.fillRect(0, 60, 160, 4);
  }));
  const ent = art(160, 64, c => { c.fillStyle = '#8a8680'; c.fillRect(0, 0, 160, 64); c.fillStyle = '#6d6964'; for (let x = 0; x < 160; x += 20) c.fillRect(x, 0, 1, 64); c.fillStyle = '#2f3438'; c.fillRect(52, 10, 56, 54); c.fillStyle = '#f2ddb0'; c.fillRect(55, 13, 24, 51); c.fillRect(81, 13, 24, 51); c.fillStyle = '#b08d5a'; c.fillRect(55, 44, 50, 20); c.fillStyle = '#5a7a4a'; for (const x of [34, 118]) { c.fillRect(x, 44, 9, 12); c.fillStyle = '#7a5a44'; c.fillRect(x, 56, 9, 8); c.fillStyle = '#5a7a4a'; } });
  const shut = art(160, 64, c => { c.fillStyle = '#9a9b98'; c.fillRect(0, 0, 160, 64); c.fillStyle = '#7b7d7b'; for (let y = 14; y < 64; y += 4) c.fillRect(6, y, 70, 1.5); c.fillStyle = '#565a5c'; c.fillRect(4, 10, 74, 3); c.fillStyle = '#76736e'; c.fillRect(92, 14, 58, 50); c.fillStyle = '#8b8781'; c.fillRect(96, 20, 50, 20); });
  const flat = v => withMip(makeTex((x, y) => { const q = (nz[(y * 131 + x * 7) & 65535] / 255 - .5) * 14; return [v + q, v + q, v + q]; }));
  const deck = withMip(makeTex((x, y) => { const q = 120 + (nz[(y * 131 + x * 7) & 65535] / 255 - .5) * 16, l = Math.abs(y - 6) < 1.6 || Math.abs(y - 121) < 1.6 || (Math.abs(y - 63) < 1.3) || ((Math.abs(y - 34) < 1.2 || Math.abs(y - 92) < 1.2) && x % 64 < 30); return l ? [230, 226, 206] : [q, q, q]; }));
  return CNX = { nz, cl, shops, ent, shut, deck, conc: flat(150), tail: flat(200) };
}
// 高架の面。w.cn.hw に 1 度だけ作る
function cnHighway(c) {
  const T = cnTex(), out = [], P = CN_PATH, z = CN.HW, HWW = 6, n = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const q = (p, U, tex, k, on) => ({ P: p.flat(), U, L: Array(12).fill(k), tex, two: true, nx: 0, ny: 0, nz: 0, on }); let s = 0;
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], A = (o, h) => [a[0] + n[i][0] * o, a[1] + n[i][1] * o, h], B = (o, h) => [b[0] + n[i + 1][0] * o, b[1] + n[i + 1][1] * o, h], s1 = s + .125 * Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])), l = [];
    l.push(q([A(-HWW, z), B(-HWW, z), B(HWW, z), A(HWW, z)], [s, 0, s1, 0, s1, .999, s, .999], T.deck, 1, 1)); l.push(q([A(-HWW, z - .8), B(-HWW, z - .8), B(HWW, z - .8), A(HWW, z - .8)], [0, 0, 1, 0, 1, 1, 0, 1], T.conc, .42));
    for (const e of [-1, 1]) { l.push(q([A(e * HWW, z + .55), B(e * HWW, z + .55), B(e * HWW, z - .8), A(e * HWW, z - .8)], [0, 0, 3, 0, 3, .4, 0, .4], T.conc, .75)); if (i % 3 === 0) { const L = q([A(e * HWW, z + 2.6), B2(a, b, n[i], e * HWW, .03, z + 2.6), B2(a, b, n[i], e * HWW, .03, z), A(e * HWW, z)], [0, 0, 1, 0, 1, 1, 0, 1], T.conc, .5); L.near = 90; l.push(L); } }
    if (i % 4 === 0) for (const e of [-1, 1]) for (let k = 0; k < 2; k++) { const w = .5, u = [(b[0] - a[0]), (b[1] - a[1])], ul = Math.hypot(...u), dx = u[0] / ul * w, dy = u[1] / ul * w, o = e * 3.4, c0 = A(o, 0), f = (sx, sy, h) => [c0[0] + dx * sx + n[i][0] * w * sy, c0[1] + dy * sx + n[i][1] * w * sy, h], pa = k ? [[-1, -1], [1, 1]] : [[1, -1], [-1, 1]]; const g = q([f(...pa[0], z - .8), f(...pa[1], z - .8), f(...pa[1], 0), f(...pa[0], 0)], [0, 0, 1, 0, 1, 5, 0, 5], T.conc, .5 + k * .12); g.near = 260; l.push(g); }
    out.push({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, l }); s = s1;
  }
  return out;
  function B2(a, b, m, o, t, h) { return [a[0] + (b[0] - a[0]) * t + m[0] * o, a[1] + (b[1] - a[1]) * t + m[1] * o, h]; }
}

function renderCityN(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL) {
  const T = cnTex(), c = w.cn, { N, M, ht, id, gt, ac } = c, D = w.day, Q = 1 - D, nz = T.nz, tm = w.windT, ura = !!c.ura, K = w.fogK, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], cx = cam.x, cy = cam.y;
  zbuf.fill(1e9); const high = eye > 20, far = high ? 3200 : 1100, ddaEnd = high ? 1300 : 1100;
  // ---- 空・天井 ----
  const yh = Math.max(0, Math.min(H, Math.ceil(horizon)));
  if (ura) for (let y = 0; y < yh; y++) {
    const t = F * (c.ceil - eye) / Math.max(.5, horizon - y), row = y * W, f = Math.exp(-t * .0035), g = 1 - f; let X = cx + t * (dirX - plX), Y = cy + t * (dirY - plY); const sx = t * 2 * plX / W, sy = t * 2 * plY / W;
    for (let x = 0; x < W; x++, X += sx, Y += sy) { const u = X / 16 - Math.floor(X / 16), v = Y / 16 - Math.floor(Y / 16), l = u > .2 && u < .8 && v > .32 && v < .68, r = u < .02 || v < .02, k = l ? 150 + 860 * D : (r ? 60 : 112) * (.16 + .8 * D); const R = k * f + f0 * g, G = k * (l ? .97 : 1) * f + f1 * g, B = k * (l ? .86 : 1.02) * f + f2 * g; buf[row + x] = 0xff000000 | (TONE[Math.min(1023, B | 0)] << 16) | (TONE[Math.min(1023, G | 0)] << 8) | TONE[Math.min(1023, R | 0)]; dbuf[row + x] = 1e9; }
  } else for (let y = 0; y < yh; y++) {
    const q = Math.min(1, (horizon - y) / (H * .8)), e = q * (2 - q), row = y * W, s0 = f0 + ((D * 78 + Q * 5) - f0) * e, s1 = f1 + ((D * 128 + Q * 7) - f1) * e, s2 = f2 + ((D * 205 + Q * 11) - f2) * e, k = 26 / Math.max(6, horizon - y + 5), ca = (D * 120 + Q * 11) * (1 - .45 * e);
    let X = (dirX - plX) * k * 60 + tm * .25, Y = (dirY - plY) * k * 60; const sx = 2 * plX * k * 60 / W, sy = 2 * plY * k * 60 / W;
    for (let x = 0; x < W; x++, X += sx, Y += sy) { const g = T.cl[((Y & 127) << 7) | (X & 127)], a = Math.max(0, g - 118) / 137 * ca; buf[row + x] = 0xff000000 | (TONE[Math.min(1023, s2 + a | 0)] << 16) | (TONE[Math.min(1023, s1 + a | 0)] << 8) | TONE[Math.min(1023, s0 + a * (1 + Q * .25) | 0)]; dbuf[row + x] = 1e9; }
  }
  if (yh < H) { buf.fill(0xff000000 | (TONE[f2 | 0] << 16) | (TONE[f1 | 0] << 8) | TONE[f0 | 0], yh * W); dbuf.fill(1e9, yh * W); }
  // ---- 街 ----
  const amb = [(high ? .2 : .1) * Q + .62 * D, (high ? .185 : .1) * Q + .65 * D, (high ? .18 : .12) * Q + .7 * D], sun = [.62 * D, .56 * D, .46 * D], glow = Q * (ura ? .5 : 1), maxH = c.max;
  // 列をまたいで使う値（下の cnWall・cnFlat も読む）
  let x, rx, ry, len, mx, my, t0, side, ph, i, h;
  function cnWall(ya, ye) {
    const X = cx + rx * t0, Y = cy + ry * t0, d = t0, me = id[i], f = Math.exp(-d * K), g0 = f0 * (1 - f), g1 = f1 * (1 - f), g2 = f2 * (1 - f), u = side ? X : Y, fc = CN_FACE[me & 7], sty = me * 7 % 5, nl = side ? .55 : rx > 0 ? .95 : .3, iv = d / F, lp = VL ? VL * 1.35 / (1 + d * d * .16) : 0;
    const flip = side ? ry > 0 : rx < 0, uu = flip ? -u : u, pu = me === 1 ? 2 : sty === 1 ? .8 : sty === 2 ? 1.25 : 1, fp = iv * (1 + 1.2 / Math.max(.12, Math.abs(side ? ry : rx) / len)) * .5, kk = Math.max(0, Math.round(Math.log2(Math.max(iv * 1.25 / CN.FL, fp * 1.1 / pu)) + .1)), iu = Math.floor(u / pu) >> kk, fu = u / pu - Math.floor(u / pu), hu = Math.imul(iu, 73856093) ^ Math.imul(me, 83492791) ^ side, off = sty === 0 || sty === 4;
    const kr = amb[0] + sun[0] * nl, kg = amb[1] + sun[1] * nl, kb = amb[2] + sun[2] * nl, street = ph < .3; let lz = -99, er = 0, eg = 0, eb = 0, S = null, sc = 0, sm = 0;
    if (street) { const seg = Math.floor(uu / 4), q = cnH(seg, me, side), L = d < 14 ? 0 : d < 45 ? 1 : 2; S = (q < .62 ? T.shops[(cnH(me, seg, 3) * T.shops.length) | 0] : q < .82 ? T.ent : T.shut)[L]; sm = q < .82 ? 1.25 : .12; sc = Math.min(S.w - 1, (uu / 4 - seg) * S.w | 0); }
    const w0 = sty === 4 ? .06 : .17, w1 = 1 - w0, v0 = sty === 4 ? .08 : .3, v1 = sty === 4 ? .93 : .84, sign = !ura && me % 9 === 4 && h > 5 && h < 40, hz = h, night = Q > .02;
    for (let y = ye - 1, p = y * W + x; y >= ya; y--, p -= W) {
      const z = eye + (horizon - y) * iv; let r, g, b, e0 = 0, e1 = 0, e2 = 0; const sp = lp * SPOT[p];
      if (S && z < 1.6) { const q = Math.max(0, Math.min(S.h - 1, (1 - z / 1.6) * S.h | 0)) * S.w + sc; r = S.r[q]; g = S.g[q]; b = S.b[q]; const m = sm * Q * .82; e0 = r * m; e1 = g * m; e2 = b * m; }
      else if (sign && hz - z < 1.9 && hz - z > .35) { const q0 = T.shops[me % T.shops.length][d < 60 ? 0 : 1], q = ((2 + (hz - z - .35) / 1.55 * 15) * q0.h / 64 | 0) * q0.w + ((uu / 6 - Math.floor(uu / 6)) * q0.w | 0); r = q0.r[q]; g = q0.g[q]; b = q0.b[q]; const m = Q * 1.15; e0 = r * m; e1 = g * m; e2 = b * m; }
      else {
        const zz = z / CN.FL, fz = zz - Math.floor(zz), top = hz - z < .32; let win = !top && fu > w0 && fu < w1 && fz > v0 && fz < v1; const n = nz[((z * 13 | 0) * 251 + (u * 13 | 0)) & 65535] * .05 - 6;
        if (kk) { r = fc[0] * .8 + 14; g = fc[1] * .8 + 16; b = fc[2] * .8 + 20; } else if (win) { r = 62; g = 76; b = 88; } else { r = fc[0] + n; g = fc[1] + n; b = fc[2] + n; if (me === 1) { r = 170 + n; g = 172 + n; b = 178 + n; } }
        if (night && !top && (win || kk)) {
          const iz = Math.floor(zz) >> kk; if (iz !== lz) { lz = iz; let q = Math.imul(hu ^ Math.imul(iz, 19349663), 1274126177); q ^= q >>> 15; q = Math.imul(q, 2246822519); q ^= q >>> 13; q >>>= 0; const a = (q & 1023) / 1023, rate = kk ? .3 : off ? cnH(iz, me, 2) < .5 ? .82 : .12 : .42; if (a < rate) { const l = CN_LAMP[(q >>> 12) % 6], m = (.55 + ((q >>> 20) & 255) / 255 * .95) * Q * (kk ? 1.45 : .95) * (ura ? .8 : 1); er = l[0] * m; eg = l[1] * m; eb = l[2] * m; } else er = eg = eb = 0; }
          e0 = er; e1 = eg; e2 = eb; if (!kk && fz < .5 && er) { e0 *= .8; e1 *= .78; e2 *= .74; }
        }
      }
      const st = glow * .52 * Math.exp(-z * .28) + sp, R = (r * (kr + st) + e0) * f + g0, G = (g * (kg + st * .86) + e1) * f + g1, B = (b * (kb + st * .66) + e2) * f + g2;
      buf[p] = 0xff000000 | (TONE[B > 1023 ? 1023 : B | 0] << 16) | (TONE[G > 1023 ? 1023 : G | 0] << 8) | TONE[R > 1023 ? 1023 : R | 0]; dbuf[p] = d;
    }
  }
  function cnFlat(ya, ye) {
    const g = gt[i], a0 = ac[i], rw = a0 >> 4, FH = F * (eye - h), roof = h > .3;
    for (let y = ye - 1, p = y * W + x; y >= ya; y--, p -= W) {
      const d = FH / (y - horizon + 1e-3), X = cx + rx * d, Y = cy + ry * d, f = Math.exp(-d * K), n = d < 60 ? nz[((Y * 11 & 255) << 8) | (X * 11 & 255)] * .11 - 14 : 0; let r, gg, b, e0 = 0, e1 = 0, e2 = 0, l = 0;
      if (roof) { r = 92 + n; gg = 94 + n; b = 96 + n; l = .03 * Q; if (d > 40) { const q = cnH(mx, my, 9); if (q < .05) { e0 = 150 * Q; e1 = 130 * Q; e2 = 96 * Q; } } }
      else if (g === 5) { const s = Math.sin(X * .9 + tm * 1.1) * Math.sin(Y * 1.7 - tm * .8), q = nz[(((Y * 5 + tm) & 255) << 8) | (X * 1.3 & 255)]; r = 30 + s * 6; gg = 66 + s * 9; b = 84 + s * 11; e0 = q > 232 ? 190 * Q : 0; e1 = e0 * .84; e2 = e0 * .6; e0 += D * 40; e1 += D * 74; e2 += D * 96; }
      else if (g === 4 || g === 10) { const pth = g === 4 && (Math.abs((X + Math.sin(Y * .2) * 2) % 24 - 12) < 1 || Math.abs(Y % 26 - 13) < 1); if (pth) { r = 142 + n; gg = 132 + n; b = 112 + n; } else { r = 56 + n * 1.3; gg = 84 + n * 1.5; b = 40 + n; } const q = 1 / (1 + ((X % 14 - 7) ** 2 + (Y % 14 - 7) ** 2) * .12); l = q * .75; if (d > 90 && q > .7) { e0 = 260 * Q; e1 = 225 * Q; e2 = 160 * Q; } }
      else {
        const ns = g === 1 || g === 8, wd = rw * 2, z = g === 8 || g === 9, al = ns ? Y : X, xs = ns ? X : Y, a = a0 ? (a0 & 15) * 2 + (xs - Math.floor(xs / 2) * 2) : 0, m = Math.min(a, wd - a), sw = wd > 9 ? 2 : 1.6;
        if (g === 7 || g === 6) { r = 116 + n; gg = 114 + n; b = 110 + n; l = .5; if (g === 6 && (Math.floor(X) + Math.floor(Y)) & 1) { r -= 12; gg -= 12; b -= 12; } }
        else if (g === 3) { r = gg = b = 62 + n; l = .8; }
        else if (m < sw) { r = 150 + n; gg = 146 + n; b = 140 + n; if (d < 40 && ((X * 1.5 & 1) ^ (Y * 1.5 & 1))) { r -= 9; gg -= 9; b -= 9; } if (sw - m < .16) { r = gg = b = 176; } const s = al % 12 - 6; l = 1.25 / (1 + (s * s + (m - 1.2) ** 2) * .16) + .22; }
        else {
          r = gg = b = 60 + n; const s = al % 12 - 6; l = 1.05 / (1 + (s * s + (m - 1) ** 2) * .1) + .1;
          const pw = d / F, q = a - wd / 2; if (z) { const e = (xs * 1.05) % 1; if (d > 90 ? 0 : e < .5) { r = gg = b = 196; } }
          else if (d < 160) { if (Math.abs(q) < .07 + pw * .4) { r = 188; gg = 176; b = 120; } else if (wd > 9 && Math.abs(Math.abs(q) - 2) < .05 + pw * .3 && (al * .3) % 1 < .55) r = gg = b = 176; }
          // 遠くの車の灯り
          if (d > 46 && !ura) { const dr = (q > 0) === ns ? 1 : -1, v = Math.floor((al - dr * tm * (4.5 + (rw & 2))) / 5), o = cnH(v, ns ? mx : my, 21); if (o < .3) { if (dr * (ns ? ry : rx) > 0) { e0 = 420 * Q; e1 = 60 * Q; e2 = 36 * Q; } else { e0 = 720 * Q; e1 = 680 * Q; e2 = 560 * Q; } if (D > .4) { r = gg = b = 60 + o * 400; } } }
        }
        // 遠くの街灯
        if (d > 110 && m < sw + 1) { const o = Math.abs(al % 12 - 6); if (o < 1 + d * .0016) { const q = cnH(Math.floor(al / 12), mx + my & 7, 4); e0 += 520 * Q; e1 += (q < .45 ? 330 : 460) * Q; e2 += (q < .45 ? 150 : 380) * Q; } }
      }
      l = l * glow + (VL ? VL * 1.35 / (1 + d * d * .16) * SPOT[p] : 0);
      const q = 1 - f, R = (r * (amb[0] + sun[0] * .72 + l) + e0) * f + f0 * q, G = (gg * (amb[1] + sun[1] * .72 + l * .87) + e1) * f + f1 * q, B = (b * (amb[2] + sun[2] * .72 + l * .68) + e2) * f + f2 * q;
      buf[p] = 0xff000000 | (TONE[B > 1023 ? 1023 : B < 0 ? 0 : B | 0] << 16) | (TONE[G > 1023 ? 1023 : G < 0 ? 0 : G | 0] << 8) | TONE[R > 1023 ? 1023 : R < 0 ? 0 : R | 0]; dbuf[p] = d;
    }
  }
  for (x = 0; x < W; x++) {
    const k = 2 * x / W - 1; rx = dirX + plX * k; ry = dirY + plY * k; len = Math.hypot(rx, ry); const ax = Math.abs(1 / rx) * 2, ay = Math.abs(1 / ry) * 2, sX = rx < 0 ? -1 : 1, sY = ry < 0 ? -1 : 1;
    mx = Math.floor(cx / 2); my = Math.floor(cy / 2); t0 = .05; side = 0; ph = ht[(my & M) * N + (mx & M)]; let tx = (rx < 0 ? cx / 2 - mx : mx + 1 - cx / 2) * ax, ty = (ry < 0 ? cy / 2 - my : my + 1 - cy / 2) * ay, yb = H;
    // 山並み（いちばん奥）
    if (!ura) { const a = Math.atan2(ry, rx), m = (.034 + .012 * Math.sin(a * 3 + 1) + .009 * Math.sin(a * 7) + .005 * Math.sin(a * 17 + 2) + .003 * Math.sin(a * 41)) * F, y0 = Math.max(0, Math.floor(horizon - m)), mr = f0 * .8 + 6 * D, mg = f1 * .8 + 10 * D, mb = f2 * .82 + 16 * D, col = 0xff000000 | (TONE[mb | 0] << 16) | (TONE[mg | 0] << 8) | TONE[mr | 0]; for (let y = y0; y < yh; y++) buf[y * W + x] = col; }
    for (let it = 0; it < 1500; it++) {
      i = (my & M) * N + (mx & M); h = ht[i]; const t1 = tx < ty ? tx : ty;
      if (h > ph && t0 > .06) {
        const yT = Math.max(0, Math.ceil(horizon - F * (h - eye) / t0));
        if (yT < yb) { cnWall(yT, yb); yb = yT; }
      }
      if (h < eye) { const yT = Math.max(0, Math.ceil(horizon + F * (eye - h) / t1)); if (yT < yb) { cnFlat(yT, yb); yb = yT; } }
      ph = h; t0 = t1; if (yb <= 0 || t0 > ddaEnd || yb <= horizon - F * (maxH + 4 - eye) / t0) break;
      if (tx < ty) { tx += ax; mx += sX; side = 0; } else { ty += ay; my += sY; side = 1; }
    }
    // 遠景：マスを飛ばしながら、灯りの粒だけを置いていく
    if (high && !ura && yb > horizon) for (let t = t0; t < far && yb > horizon + 1; t *= 1.006) {
      const X = cx + rx * t, Y = cy + ry * t, i = (Math.floor(Y / 2) & M) * N + (Math.floor(X / 2) & M), h = ht[i], yT = Math.max(0, Math.ceil(horizon + F * (eye - Math.max(0, h)) / t)); if (yT >= yb) continue;
      const f = Math.exp(-t * K), q = 1 - f;
      for (let y = yb - 1, p = y * W + x; y >= yT; y--, p -= W) { const gx = Math.floor(X / 5), gy = Math.floor(Y / 5), o = cnH(gx, gy, y & 1), l = o < .4 ? CN_LAMP[(o * 100 | 0) % 6] : null, m = l ? (.5 + o * 3) * Q : 0, v = 96 * (amb[0] + sun[0] * .5); const R = (v + (l ? l[0] * m : 0)) * f + f0 * q, G = (v * 1.02 + (l ? l[1] * m : 0)) * f + f1 * q, B = (v * 1.06 + (l ? l[2] * m : 0)) * f + f2 * q; buf[p] = 0xff000000 | (TONE[Math.min(1023, B | 0)] << 16) | (TONE[Math.min(1023, G | 0)] << 8) | TONE[Math.min(1023, R | 0)]; dbuf[p] = t; } yb = yT;
    }
  }
  if (ura) return;
  // ---- 高架の道 ----
  if (!c.hw) c.hw = cnHighway(c); sbExp.fill(1); const env = { dirX, dirY, F, horizon, eye, VL, far: 1400 };
  for (const s of c.hw) {
    const dx = s.x - cx, dy = s.y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (z < -14 || d > 1300 || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * .98 + 14) continue;
    const f = Math.exp(-d * K), q = 1 - f; for (const g of s.l) { if (g.near && d > g.near) continue; const o = g.on ? glow : glow * .5; g.cr = (.62 * D + 1.5 * o + .08) * f + f0 / 130 * q; g.cg = (.62 * D + .92 * o + .08) * f + f1 / 130 * q; g.cb = (.64 * D + .36 * o + .09) * f + f2 / 130 * q; sbQuad(g, env); }
  }
  // ---- 灯りの点：高架の車、ビルの赤い灯 ----
  const dot = (X, Y, Z, r, g, b, big) => { const dx = X - cx, dy = Y - cy, z = dx * dirX + dy * dirY; if (z < 2) return; const sx = W / 2 + F * (dy * dirX - dx * dirY) / z | 0, sy = horizon + F * (eye - Z) / z | 0, s = Math.max(1, Math.min(4, big * F / z | 0)); if (sx < 0 || sx + s >= W || sy < 0 || sy + s >= H || z > dbuf[sy * W + sx] + 1.5) return; const f = Math.exp(-z * K); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const p = (sy + j) * W + sx + i, o = buf[p]; buf[p] = 0xff000000 | (Math.min(255, (o >> 16 & 255) + b * f) << 16) | (Math.min(255, (o >> 8 & 255) + g * f) << 8) | Math.min(255, (o & 255) + r * f); } };
  if (Q > .1) { const P = CN_PATH, L = P.length - 1; for (let k = 0; k < 230; k++) { const up = k & 1, u = ((k * 7.93 + (up ? 1 : -1) * tm * (.75 + (k % 5) * .06)) % L + L) % L, i = u | 0, a = P[i], b = P[Math.min(L, i + 1)], t = u - i, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, o = (up ? 1 : -1) * (1.6 + (k % 3 ? 0 : 2.4)), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l, X = a[0] + (b[0] - a[0]) * t - dy * o, Y = a[1] + (b[1] - a[1]) * t + dx * o, to = ((cx - X) * dx + (cy - Y) * dy) * (up ? 1 : -1) > 0; if (to) dot(X, Y, CN.HW + .5, 255 * Q, 244 * Q, 214 * Q, .9); else dot(X, Y, CN.HW + .5, 235 * Q, 44 * Q, 30 * Q, .8); }
    for (let i = 0; i < P.length; i += 3) dot(P[i][0], P[i][1], CN.HW + 2.7, 255 * Q, 168 * Q, 70 * Q, .9); }
  const bl = .35 + .65 * Math.max(0, Math.sin(tm * 1.9)); for (const [X, Y, z] of c.towers) { const px = X - Math.round((X - cx) / 2048) * 2048, py = Y - Math.round((Y - cy) / 2048) * 2048; dot(px, py, z + .3, 255 * bl, 40 * bl, 30 * bl, 1.3); }
  // 弱い雨
  if (w.wx && !high) { sbGlow.fill(14 * Q); sbRain(w, dirX, dirY, plX, plY, F, horizon, eye, VL, w.wx); }
}
