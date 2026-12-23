// ---------- 昼の谷あい（Level 20η・二月駅） ----------
// ・線路の両側の山肌は、高さの地図（w.vale.h）を手前から奥へたどり、列ごとに下から塗り重ねて描く
//   高さが負の所は平らな地面のまま（床の描画に任せる）。草や藪のこんもりした形も、高さの細かな凹凸で作る
// ・その奥の山並みは、向きごとの 1 枚の絵。木は 1 枚の絵をこちらに向けて立てる（foCard）
const VL_PW = 1024, VL_PH = 128, VL_EL = .9;     // 山並みの絵の大きさ / 絵の上端の高さ（仰角の正接）
// 横に繰り返せるノイズ（per：x 方向の周期。0 なら繰り返さない）
function vlNoise(seed) {
  const H = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  return (x, y, per = 0) => {
    const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), m = q => per ? ((q % per) + per) % per : q, x0 = m(xi), x1 = m(xi + 1);
    const p = H(x0, yi), q = H(x1, yi), r = H(x0, yi + 1), s = H(x1, yi + 1); return p + (q - p) * u + (r + (s - r) * u - p - (q - p) * u) * v;
  };
}
// 葉のむら（明るさの倍率。128 = 1 倍）
const VL_LEAF = (() => { const n = vlNoise(77), t = new Uint8Array(4096); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const a = n(x / 8, y / 8, 8), b = n(x / 3.2, y / 3.2, 20), c = rnd(); t[y * 64 + x] = 46 + a * 46 + b * 62 + c * 58; } return t; })();
// 山並みの絵。上は霞んだ遠い尾根、下は近い斜面の木立
const VL_PANO = (() => {
  const n = vlNoise(991), t = { r: new Uint8Array(VL_PW * VL_PH), g: new Uint8Array(VL_PW * VL_PH), b: new Uint8Array(VL_PW * VL_PH), top: new Float32Array(VL_PW) };
  for (let i = 0; i < VL_PW; i++) {
    const a = i / VL_PW, s = Math.abs(Math.sin(a * Math.PI * 2)), f = (q, k) => n(a * q, k, q), far = .36 + .2 * s + (f(9, 3) - .5) * .24 + (f(40, 5) - .5) * .05 + (f(256, 7) - .5) * .022, near = .2 + .2 * s + (f(13, 11) - .5) * .2 + (f(60, 13) - .5) * .05 + (f(300, 17) - .5) * .03;
    t.top[i] = far;
    for (let y = 0; y < VL_PH; y++) {
      const e = (1 - y / VL_PH) * VL_EL, nr = e < near, j = y * VL_PW + i, cl = n(a * 340, y / 3, 340), cl2 = n(a * 120, y / 9, 120), k = nr ? .56 + cl * .5 + cl2 * .34 : .78 + cl * .2 + cl2 * .16, c = nr ? [84, 116, 70] : [118, 152, 134], hz = nr ? .1 + e * .1 : .3;
      t.r[j] = c[0] * k * (1 - hz) + 176 * hz; t.g[j] = c[1] * k * (1 - hz) + 196 * hz; t.b[j] = c[2] * k * (1 - hz) + 190 * hz;
    }
  }
  return t;
})();
// 木と草の絵（切り抜き）。杉・広葉樹・藪
const VL_CARD = (() => {
  const R = mulberry32(2020), card = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g); const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } return o; };
  const leaf = (g, x, y, r, c, k) => { g.fillStyle = `rgb(${c.map(v => Math.min(255, v * k) | 0)})`; g.beginPath(); g.ellipse(x, y, r, r * .62, R() * 3, 0, 7); g.fill(); };
  const cedar = [0, 1].map(() => card(72, 200, g => {
    g.fillStyle = '#4e4034'; g.fillRect(33, 60, 6, 140);
    for (let k = 0; k < 1500; k++) { const v = Math.pow(R(), .8), y = 4 + v * 142, w = 3 + v * 27 * (.75 + .25 * Math.sin(y * .5)), x = 36 + (R() + R() - 1) * w, side = (x - 36) / 34; leaf(g, x, y + Math.abs(x - 36) * .25, 2 + R() * 2.2, [48, 74, 44], .62 + R() * .62 + side * .22); }
  }));
  const broad = [[96, 128, 62], [120, 150, 74], [76, 108, 58]].map(c => card(140, 150, g => {
    g.strokeStyle = '#5c4c3a'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(70, 150); g.quadraticCurveTo(66, 118, 70, 80); g.stroke(); g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(69, 112); g.quadraticCurveTo(70 + s * 14, 98, 70 + s * 30, 84); g.stroke(); }
    const bl = Array.from({ length: 13 }, () => [70 + (R() - .5) * 78, 26 + R() * 62, 16 + R() * 15]).sort((a, b) => b[1] - a[1]);
    for (const [x, y, r] of bl) for (let k = 0; k < 150; k++) { const a = R() * 6.3, q = Math.sqrt(R()) * r, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * .8; leaf(g, px, py, 1.6 + R() * 2.4, c, .6 + R() * .4 - (py - y) / r * .3); }
  }));
  const bush = [[104, 138, 62], [84, 118, 56]].map(c => card(110, 64, g => { for (let k = 0; k < 900; k++) { const a = Math.PI * R(), q = Math.sqrt(R()), x = 55 + Math.cos(a) * q * 50, y = 64 - Math.sin(a) * q * (44 + 12 * Math.sin(x * .2)); leaf(g, x, y, 1.6 + R() * 2.6, c, .55 + R() * .5 + (64 - y) / 64 * .25); } }));
  const grass = [0, 1].map(j => card(90, 44, g => { for (let k = 0; k < 70; k++) { const q = .7 + R() * .5, x = 45 + (R() - .5) * 74, h = 10 + R() * 30; g.strokeStyle = `rgb(${[112, 142, 66].map(v => v * q | 0)})`; g.lineWidth = 1 + R(); g.beginPath(); g.moveTo(x, 44); g.quadraticCurveTo(x, 44 - h * .6, x + (R() - .5) * 18, 44 - h); g.stroke(); } if (j) for (let k = 0; k < 7; k++) { g.fillStyle = '#f0efe4'; g.beginPath(); g.arc(12 + R() * 66, 10 + R() * 18, 2, 0, 7); g.fill(); } }));
  return { cedar, broad, bush, grass };
})();
// 高さと色の地図を焼く。hf(x, y)：地面の高さ（負：平ら）
function vlBake(MW, MH, seed, hf, per = 0) {
  const N = 6, w = MW * N, h = MH * N, hm = new Float32Array(w * h), rgb = new Uint8Array(w * h * 3), n = vlNoise(seed);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = (i + .5) / N, y = (j + .5) / N, b = hf(x, y); if (b < 0) { hm[j * w + i] = -1; continue; }
    const p = per, q = n(x * 1.5, y * 1.5, p * 1.5), s = n(x * 3, y * 3, p * 3), t = Math.min(1, b * 3);   // 藪のこんもりした形
    hm[j * w + i] = b + t * (Math.max(0, q - .35) * .5 + s * .16);
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i, H = hm[k]; if (H < 0) continue;
    const x = (i + .5) / N, y = (j + .5) / N, a = n(x * .5, y * .5, per * .5), c = n(x * 2, y * 2, per * 2), e = hm[j * w + Math.min(w - 1, i + 1)], g = hm[Math.min(h - 1, j + 1) * w + i], lt = 1 + Math.max(-.34, Math.min(.34, ((e < 0 ? H : H - e) * .9 + (g < 0 ? H : H - g) * .5) * 1.2)), v = a * .65 + c * .35;
    const D = [54, 78, 42], M = [92, 124, 58], B = [140, 164, 82], q = v < .5 ? v * 2 : (v - .5) * 2, P = v < .5 ? D : M, Q = v < .5 ? M : B, so = H < .9 ? Math.max(0, c - .62) * 2.2 : 0;   // 裾には、土が少しのぞく
    for (let z = 0; z < 3; z++) { const col = (P[z] + (Q[z] - P[z]) * q) * (1 - so) + [128, 108, 82][z] * so; rgb[k * 3 + z] = Math.max(0, Math.min(255, col * lt)); }
  }
  return { N, w, h, hm, rgb, cards: [] };
}
const vlH = (v, x, y) => v.hm[Math.min(v.h - 1, Math.max(0, y * v.N | 0)) * v.w + Math.min(v.w - 1, Math.max(0, x * v.N | 0))];

const vlVis = [], vlTop = new Int16Array(PW);
function renderVale(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const v = w.vale, { N, w: MW, h: MH, hm, rgb } = v, cx = cam.x, cy = cam.y, K = LL * .8 / 128, grow = LDM ? .034 : .02, P = v.pano || VL_PANO, F0 = FOG[0], F1 = FOG[1], F2 = FOG[2];
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); foR.fill(F0); foG.fill(F1); foB.fill(F2);
  // ---- 山肌 ----
  for (let x = 0; x < W; x++) {
    const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s; let yb = H - 1, d = .3, far = 0;
    for (let y = 0, i = x; y < H; y++, i += W) if (dbuf[i] > far) far = dbuf[i];   // この列で、いちばん遠くまで見えている所
    far = Math.min(86, far); while (d < far) {
      const X = (cx + rx * d) * N | 0, Y = (cy + ry * d) * N | 0; if (X < 0 || Y < 0 || X >= MW || Y >= MH) break;
      const k = Y * MW + X, h = hm[k];
      if (h >= 0) {
        const iz = F / d, y0 = Math.max(0, Math.ceil(horizon + (eye - h) * iz));
        if (y0 <= yb) {
          const y1 = Math.min(yb, Math.floor(horizon + eye * iz)), f = sbExp[Math.min(1023, d * 16 | 0)], q = 1 - f, KK = VL && d < 14 ? K + VL * .8 / (1 + d * d * .16) * SPOT[(y0 + yb >> 1) * W + x] / 128 : K, r = rgb[k * 3] * KK * f, g = rgb[k * 3 + 1] * KK * f, b = rgb[k * 3 + 2] * KK * f, sc = d < 5 ? 40 : d < 12 ? 21 : d < 28 ? 10.5 : 5.2, u = ((cx + rx * d + cy + ry * d) * sc) & 63, dz = d / F * sc, zz = (eye + horizon / iz) * sc + 6400;
          for (let y = y0, i = y0 * W + x; y <= y1; y++, i += W) { if (dbuf[i] <= d) continue; const t = VL_LEAF[(((zz - y * dz) & 63) << 6) + u]; foPut(i, r * t + F0 * q, g * t + F1 * q, b * t + F2 * q); dbuf[i] = d; }
          yb = y0 - 1; if (yb < 0) break;
        }
      }
      d += Math.max(.07, d * grow);
    }
    vlTop[x] = yb;
  }
  // ---- 奥の山並み ----
  for (let x = 0; x < W; x++) {
    const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, fl = F * Math.hypot(rx, ry), col = (Math.atan2(ry, rx) / 6.283185 * VL_PW + VL_PW * 2) % VL_PW | 0, y0 = Math.max(0, Math.ceil(horizon - P.top[col] * fl)), y1 = Math.min(vlTop[x], H - 1, Math.floor(horizon)), k = LL * .8 * Math.max(.55, 1 - fogK * 9), q = 1 - k / (LL * .8);
    for (let y = y0, i = y0 * W + x; y <= y1; y++, i += W) { if (dbuf[i] < 1e8) continue; const j = Math.min(VL_PH - 1, (1 - (horizon - y) / fl / VL_EL) * VL_PH | 0) * VL_PW + col; foPut(i, P.r[j] * k + F0 * q, P.g[j] * k + F1 * q, P.b[j] * k + F2 * q); dbuf[i] = 9e8; }
  }
  if (v.vlSky) v.vlSky(w, dirX, dirY, F, horizon);            // 夜空の星（Level ZH 336）
  // ---- 木・藪・草 ----
  const pl = W / 2 / F, env = { F, horizon, eye, VL }, t = performance.now() / 1000; vlVis.length = 0;
  for (const c of v.cards) { const dx = c.x - cx, dy = c.y - cy, z = dx * dirX + dy * dirY; if (z < .3 || z > (LDM ? c.far * .6 : c.far)) continue; const lat = dy * dirX - dx * dirY; if (Math.abs(lat) > z * pl + c.w) continue; vlVis.push([z, lat, c]); }
  vlVis.sort((a, b) => a[0] - b[0]);
  for (const [z, lat, c] of vlVis) { const k = LL * .8 * c.k; foCard(c.t, z, lat + Math.sin(t * .8 + c.x) * .012 * c.h, c.z, c.h, c.w, [k, k, k], env, c.f); }
}
