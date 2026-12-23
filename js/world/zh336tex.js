// ---------- Level ZH 336（暇道）の絵：石畳・落ち葉・汚れた道と建物・夜の木・作物・山並み ----------
const Z6T = {};
function z6Tex() {
  if (Z6T.pave) return Z6T;
  const T = Z6T, R = mulberry32(336), f = makeFbm(7), g = makeFbm(5), nz = k => (R() - .5) * k, two = t => withMip(t), F = l53Flat;
  // 落ち葉を散らす。base の上に n 枚
  const leaves = (base, n, more) => canvasTex(base, c => { const cs = ['#8a5a2a', '#a8752f', '#6b4424', '#b58a3c', '#5a3c20', '#7c6a34']; if (more) more(c); for (let k = 0; k < n; k++) { const x = R() * 128, y = R() * 128, r = 2.6 + R() * 3.4, a = R() * 6.3, col = cs[(R() * 6) | 0]; for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) { if (x + ox < -8 || x + ox > 136 || y + oy < -8 || y + oy > 136) continue; c.save(); c.translate(x + ox, y + oy); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(1, 1.2, r, r * .55, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, r, r * .52, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,24,10,.6)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r * 1.4, 0); c.stroke(); c.restore(); } } });
  const pave = makeTex((x, y) => { const r = (y / 16) | 0, X = (x + (r & 1) * 16) % 32, z = Math.abs((y % 16) - 8) > 5 ? 1 : 0, e = X < 1.5 + z || y % 16 < 1.2, h = ((r * 5 + (((x + (r & 1) * 16) / 32) | 0) * 7) % 5) * 5 - 10, v = f(x, y) * 7 + nz(16); return e ? [58 + v * .4, 58 + v * .4, 58 + v * .4] : [126 + v + h, 122 + v + h, 120 + v + h]; });
  const grass = makeTex((x, y) => { const v = f(x, y) * 13 + nz(36), k = g(x, y) > .25 ? 1 : 0; return [62 + v * .8 + k * 26, 88 + v + k * 4, 38 + v * .5]; }), soil = makeTex((x, y) => { const v = f(x, y) * 12 + nz(30); return [74 + v, 58 + v, 42 + v]; });
  T.pave = two(leaves(pave, 13)); T.grass = two(leaves(grass, 46)); T.leaf = two(leaves(soil, 190)); T.soil = two(makeTex((x, y) => { const v = f(x, y) * 10 + nz(28), r = Math.cos(y * Math.PI / 32) * 20; return [84 + v + r, 64 + v + r, 44 + v + r * .8]; }));
  T.road = two(canvasTex(makeTex((x, y) => { const v = f(x, y) * 10 + nz(22); return [92 + v, 90 + v, 86 + v]; }), c => { for (let k = 0; k < 9; k++) { c.fillStyle = `rgba(${20 + R() * 40 | 0},${18 + R() * 24 | 0},12,${.16 + R() * .22})`; c.beginPath(); c.ellipse(14 + R() * 100, 14 + R() * 100, 5 + R() * 13, 3 + R() * 9, R() * 3, 0, 7); c.fill(); } c.strokeStyle = 'rgba(20,18,16,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 40); c.lineTo(34, 52); c.lineTo(60, 44); c.lineTo(92, 70); c.lineTo(128, 40); c.stroke(); }));
  T.clean = two(makeTex((x, y) => { const v = f(x, y) * 3 + nz(8); return x < 1.5 ? [128, 128, 124] : [178 + v, 178 + v, 172 + v]; }));
  T.dark = two(F(8, 9, 11, 2)); T.curb = makeTex((x, y) => { const v = f(x, y) * 8 + nz(14); return x % 64 < 2 ? [70, 70, 68] : [136 + v, 134 + v, 128 + v]; });
  // 建物：下のほうほど汚れ、雨だれが付く
  const dirt = c => { for (let k = 0; k < 26; k++) { const x = R() * 128, h = 20 + R() * 80; const q = c.createLinearGradient(0, 128 - h, 0, 128); q.addColorStop(0, 'rgba(34,26,14,0)'); q.addColorStop(1, 'rgba(34,26,14,.42)'); c.fillStyle = q; c.fillRect(x, 128 - h, 3 + R() * 12, h); } for (let k = 0; k < 12; k++) { c.fillStyle = 'rgba(24,20,14,.25)'; c.fillRect(R() * 128, R() * 50, 1 + R() * 3, 20 + R() * 50); } };
  const wall = (rgb, draw) => l53Draw(makeTex((x, y) => { const v = f(x, y) * 7 + nz(10); return rgb.map(q => q + v); }), c => { if (draw) draw(c); dirt(c); });
  const win = (c, x, y, w, h, on) => { c.fillStyle = '#4a4a46'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = on || '#10151c'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(150,170,190,.14)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .6, y); c.lineTo(x, y + h * .7); c.fill(); c.fillStyle = '#4a4a46'; c.fillRect(x + w / 2 - 1, y, 2, h); };
  T.flat = [[150, 142, 126], [128, 134, 136], [158, 128, 108], [140, 140, 118]].map(c => wall(c, q => { for (const y of [12, 74]) for (const x of [14, 74]) win(q, x, y, 38, 30); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(0, 60, 128, 3); }));
  T.shut = [['文 具', '#3a5a7a'], ['青 果', '#4a6a3a'], ['理 髪', '#7a4a4a'], ['書 店', '#6a5a34'], ['衣 料', '#5a4470'], ['食 堂', '#8a4a2a']].map(([s, col]) => wall([134, 128, 116], q => { q.fillStyle = col; q.fillRect(4, 6, 120, 26); l20Text(q, [[s, 64, 20, 20, '#e8e0c8', 110, 1]]); q.fillStyle = '#8a8c8a'; q.fillRect(10, 40, 108, 88); for (let y = 42; y < 128; y += 5) { q.fillStyle = 'rgba(30,30,30,.4)'; q.fillRect(10, y, 108, 1.6); } q.fillStyle = '#e4ddc4'; q.fillRect(48, 70, 32, 20); l20Text(q, [['閉店', 64, 80, 13, '#7a2020', 30, 1]]); }));
  T.hosp = wall([176, 178, 172], q => { for (const y of [10, 72]) for (const x of [8, 48, 88]) win(q, x, y, 32, 34); }); T.post = wall([166, 74, 56], q => { win(q, 12, 30, 40, 50); win(q, 76, 30, 40, 50); q.fillStyle = '#e8e0c8'; q.fillRect(0, 12, 128, 8); });
  T.house = wall([170, 160, 134], q => { for (let y = 0; y < 128; y += 9) { q.fillStyle = 'rgba(50,40,26,.3)'; q.fillRect(0, y, 128, 1.5); } win(q, 42, 36, 44, 46); });
  const sign = (bg, l, em) => l53Draw(F(...bg, 4), c => { l20Text(c, l); dirt(c); }, em), glow = v => () => v;
  T.sHosp = sign([210, 212, 206], [['病 院', 64, 64, 64, '#a02c2c', 120, .5]], glow(34)); T.sPost = sign([196, 60, 44], [['郵 便 局', 64, 64, 60, '#f0e8d0', 120, .42]]); T.sKiosk = sign([180, 150, 60], [['売 店', 64, 64, 64, '#4a2a14', 120, .42]]);
  T.door = l53Draw(F(112, 78, 48, 10), c => { c.strokeStyle = '#5a3a22'; c.lineWidth = 4; c.strokeRect(5, 5, 118, 118); c.strokeRect(22, 58, 84, 54); c.fillStyle = '#d8b860'; c.beginPath(); c.arc(108, 66, 5, 0, 7); c.fill(); c.fillStyle = '#ece4cc'; c.fillRect(20, 18, 88, 28); l20Text(c, [['258258', 64, 33, 24, '#2a2018', 84, 1]]); }, (x, y, r, g, b) => y > 16 && y < 48 && r > 200 ? 60 : 0);
  const shutK = s => wall([150, 146, 132], q => { q.fillStyle = '#7e8486'; q.fillRect(4, 4, 120, 80); for (let y = 6; y < 84; y += 5) { q.fillStyle = 'rgba(20,20,20,.4)'; q.fillRect(4, y, 120, 1.6); } q.fillStyle = '#e4ddc4'; q.fillRect(40, 30, 48, 22); l20Text(q, [[s, 64, 41, 14, '#444', 44, 1]]); }); T.shutK = shutK('準備中'); T.shutH = shutK('閉鎖中');
  T.vend = l53Draw(F(40, 92, 150, 4), c => { c.fillStyle = '#e8f2f4'; c.fillRect(10, 10, 108, 62); const cs = ['#c84a3a', '#e0b040', '#3a8a5a', '#3a6ab0', '#e8e8e0', '#8a5aa0']; for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { c.fillStyle = cs[(k * 5 + r * 2) % 6]; c.fillRect(16 + k * 14.5, 16 + r * 29, 9, 20); } c.fillStyle = '#14202c'; c.fillRect(20, 96, 60, 20); c.fillStyle = '#ffe070'; c.fillRect(92, 82, 16, 8); }, (x, y, r, g, b) => y > 9 && y < 72 && x > 9 && x < 119 ? 205 : y > 80 && y < 92 && x > 88 ? 220 : 24);
  T.tin = makeTex((x, y) => { const v = f(x, y) * 10 + nz(12), r = Math.cos(x * Math.PI / 8) * 26, q = g(x, y) > .3 ? 1 : 0; return [118 + v + r + q * 22, 116 + v + r - q * 22, 112 + v + r - q * 44]; });
  T.rock = makeTex((x, y) => { const v = f(x, y) * 26 + nz(22), c = Math.abs(g(x, y)) < .07 ? -34 : 0; return [118 + v + c, 118 + v + c, 122 + v + c]; });

  // 透けて見える岩：奥に、黄色い壁紙の部屋（Level 0）がぼんやり見える
  T.thin = l53Draw(T.rock, c => { const q = c.createRadialGradient(64, 66, 8, 64, 66, 60); q.addColorStop(0, 'rgba(206,186,96,.95)'); q.addColorStop(.6, 'rgba(176,156,78,.75)'); q.addColorStop(1, 'rgba(120,108,70,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); c.globalAlpha = .4; c.fillStyle = '#fff6c8'; c.beginPath(); c.moveTo(50, 40); c.lineTo(78, 40); c.lineTo(86, 32); c.lineTo(42, 32); c.fill(); c.fillStyle = '#6a5a24'; c.fillRect(34, 84, 60, 2); c.fillRect(34, 40, 1.5, 45); c.fillRect(92, 40, 1.5, 45); c.fillRect(56, 54, 18, 30); c.globalAlpha = 1; }, (x, y) => Math.max(0, 1 - Math.hypot(x - 64, y - 66) / 58) * 110);

  // ---- 切り抜きの絵 ----
  const card = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); draw(q); const d = q.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } return o; };
  const leaf = (q, x, y, r, c, k) => { q.fillStyle = `rgb(${c.map(v => Math.min(255, v * k) | 0)})`; q.beginPath(); q.ellipse(x, y, r, r * .6, R() * 3, 0, 7); q.fill(); };
  // 公園の大きな木。幹の根もとは、白く塗ってある
  T.tree = [[[88, 116, 50], 1], [[112, 124, 52], 0], [[74, 100, 48], 1], [[132, 112, 48], 0]].map(([col, wh], j) => card(200, 260, q => {
    const tw = 9 + j * 1.5, bend = (R() - .5) * 16, limb = (x0, y0, x1, y1, w) => { q.strokeStyle = '#4a3e32'; q.lineCap = 'round'; q.lineWidth = w; q.beginPath(); q.moveTo(x0, y0); q.quadraticCurveTo((x0 + x1) / 2 + bend * .4, (y0 + y1) / 2 - 8, x1, y1); q.stroke(); };
    q.fillStyle = '#4e4236'; q.beginPath(); q.moveTo(100 - tw * 1.5, 260); q.quadraticCurveTo(100 - tw * .7, 225, 100 - tw * .7 + bend * .6, 110); q.lineTo(100 + tw * .7 + bend * .6, 110); q.quadraticCurveTo(100 + tw * .7, 225, 100 + tw * 1.6, 260); q.fill();
    for (let k = 0; k < 60; k++) { q.fillStyle = R() < .5 ? 'rgba(20,14,10,.5)' : 'rgba(120,104,84,.35)'; q.fillRect(100 - tw + R() * tw * 2, 112 + R() * 146, 1.4, 6 + R() * 12); }
    if (wh) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(214,210,196,.86)'; q.fillRect(0, 218, 200, 42); for (let k = 0; k < 40; k++) { q.fillStyle = 'rgba(80,70,56,.4)'; q.fillRect(80 + R() * 40, 218 + R() * 40, 1.2, 5 + R() * 8); } q.globalCompositeOperation = 'source-over'; }
    for (let k = 0; k < 7; k++) { const s = k & 1 ? 1 : -1; limb(100 + bend * .5, 150 - k * 8, 100 + s * (26 + R() * 48), 96 - R() * 62, 5 - k * .4); }
    const bl = Array.from({ length: 24 }, () => { const a = R() * 6.3, r = Math.sqrt(R()); return [100 + Math.cos(a) * r * 76, 66 + Math.sin(a) * r * 52, 13 + R() * 16]; }).sort((a, b) => b[1] - a[1]);
    for (const [x, y, r] of bl) for (let k = 0; k < 105; k++) { const a = R() * 6.3, z = Math.sqrt(R()) * r, px = x + Math.cos(a) * z, py = y + Math.sin(a) * z * .8; leaf(q, px, py, 1.5 + R() * 2.3, col, .5 + R() * .55 + (py - 60) / 160); }
  }));
  T.bush = card(120, 70, q => { for (let k = 0; k < 1100; k++) { const a = Math.PI * R(), z = Math.sqrt(R()); leaf(q, 60 + Math.cos(a) * z * 56, 70 - Math.sin(a) * z * 62, 1.5 + R() * 2.4, [78, 108, 50], .5 + R() * .7); } });
  const blade = (q, x, y0, x1, y1, w, c) => { q.fillStyle = `rgb(${c.map(v => v * (.7 + R() * .5) | 0)})`; q.beginPath(); q.moveTo(x - w, y0); q.quadraticCurveTo((x + x1) / 2, (y0 + y1) / 2 - 12, x1, y1); q.quadraticCurveTo((x + x1) / 2 + w, (y0 + y1) / 2 - 8, x + w, y0); q.fill(); };
  T.corn = [0, 1].map(() => card(80, 130, q => { for (const x0 of [22, 42, 60]) { const top = 8 + R() * 20; q.strokeStyle = '#7a8a44'; q.lineWidth = 3; q.beginPath(); q.moveTo(x0, 130); q.lineTo(x0 + 2, top + 10); q.stroke(); for (let k = 0; k < 8; k++) { const y = 120 - k * 12, s = k & 1 ? 1 : -1; blade(q, x0, y, x0 + s * (16 + R() * 12), y - 6 + R() * 14, 2.4, [96, 126, 54]); } for (let k = 0; k < 9; k++) blade(q, x0 + 2, top + 14, x0 + (R() - .5) * 18, top - 4, .9, [186, 164, 96]); q.fillStyle = '#d0b050'; q.beginPath(); q.ellipse(x0 + 5, 74, 4, 10, .25, 0, 7); q.fill(); } }));
  T.cab = card(70, 40, q => { for (let k = 0; k < 26; k++) { const a = Math.PI * (k / 25); blade(q, 35, 40, 35 + Math.cos(a) * 31, 34 - Math.sin(a) * 28, 6, [104, 140, 84]); } q.fillStyle = '#a4c088'; q.beginPath(); q.arc(35, 28, 11, 0, 7); q.fill(); });
  // 奥の山並み：カッツ・ヒマラヤ山脈（7 つ。3 号山だけが、空の半分をふさぐほど高い）。北（a = 3/4 の向き）に並ぶ
  // low：山の上から見た眺め。3 号山は足もとなので描かず、ほかの山は見下ろす高さになる
  const pano = low => {
    const n = vlNoise(3361), t = { r: new Uint8Array(VL_PW * VL_PH), g: new Uint8Array(VL_PW * VL_PH), b: new Uint8Array(VL_PW * VL_PH), top: new Float32Array(VL_PW) }, pk = [[.6, .3, .05], [.655, .36, .05], [.735, .86, .085], [.805, .4, .05], [.86, .33, .045], [.905, .27, .04], [.95, .2, .04]].filter(p => !low || p[1] < .8).map(p => low ? [p[0], p[1] * .3, p[2]] : p);
    for (let i = 0; i < VL_PW; i++) {
      const a = i / VL_PW; let top = low ? .008 + n(a * 60, 2, 60) * .012 : .02 + n(a * 60, 2, 60) * .035, big = 0; for (const [c, h, w] of pk) { const d = Math.abs(a - c) / w, q = h * Math.max(0, 1 - Math.pow(d, .82)) * (.92 + .16 * n(a * 90, c * 50, 90)) + (d < 1 ? (n(a * 300, c * 9, 300) - .5) * .03 : 0); if (q > top) { top = q; big = h; } } t.top[i] = top;
      for (let y = 0; y < VL_PH; y++) { const e = (1 - y / VL_PH) * VL_EL, j = y * VL_PW + i, v = n(a * 420 + e * 14, e * 26, 0), r = Math.abs(n(a * 150 + e * 9, e * 7, 0) - .5) * 2, sn = big && e > top * (big > .8 ? .22 : .42) + r * top * .25 ? 1 : 0, k = .55 + v * .6 - r * .25, c = sn ? [104, 116, 142] : [30, 35, 46], hz = Math.max(0, .5 - e * 2.2); for (const [q, ch, h] of [['r', 0, 20], ['g', 1, 24], ['b', 2, 32]]) t[q][j] = c[ch] * k * (1 - hz) + h * hz; }
    }
    return t;
  };
  T.pano = pano(false); T.panoTop = pano(true);
  return T;
}
// ---------- 空：星と、3 つの星（後日星・床星） ----------
const Z6_STAR = (() => { const R = mulberry32(3363); return Array.from({ length: 520 }, () => { const e = .02 + Math.pow(R(), 1.3) * 1.7, a = R() * 6.2832, m = Math.pow(R(), 3); return [Math.cos(a), Math.sin(a), e, 50 + m * 190, R() * 6.3, m > .6 ? 1 : 0]; }); })();
// v.vlSky に入れて使う。near：山の上では、後日星と床星が大きく見える
function z6Sky(near) {
  return (w, dirX, dirY, F, horizon) => {
    const t = performance.now() / 1000, put = (x, y, r, g, b) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y | 0) * W + (x | 0); if (dbuf[i] < 9.5e8) return; const o = buf[i]; buf[i] = 0xff000000 | (Math.min(255, (o >> 16 & 255) + b) << 16) | (Math.min(255, (o >> 8 & 255) + g) << 8) | Math.min(255, (o & 255) + r); };
    const pos = (a, e) => { const c = Math.cos(a), s = Math.sin(a), z = c * dirX + s * dirY; return z < .15 ? null : [W / 2 + F * (s * dirX - c * dirY) / z, horizon - F * e / z, z]; };
    if (!w.day) for (const [c, s, e, m, ph, big] of Z6_STAR) { const z = c * dirX + s * dirY; if (z < .2) continue; const x = W / 2 + F * (s * dirX - c * dirY) / z, y = horizon - F * e / z, k = m * (.75 + .25 * Math.sin(t * 1.7 + ph)); put(x, y, k, k, k * 1.05); if (big) { put(x + 1, y, k * .4, k * .4, k * .5); put(x, y + 1, k * .4, k * .4, k * .5); } }
    const K = W / 480;
    const S = pos(...Z6_SUN); if (S) {                         // 後日星：黄色い、小さな星。まわりの光が、輪のように曲がっている
      const r = (near ? 15 : 5) * K, R = r * (near ? 7 : 5); for (let y = Math.max(0, S[1] - R | 0); y < Math.min(H, S[1] + R); y++) for (let x = Math.max(0, S[0] - R | 0); x < Math.min(W, S[0] + R); x++) { const d = Math.hypot(x - S[0], y - S[1]) / r; if (d > 7) continue; const g = d < 1 ? 1 : Math.exp(-(d - 1) * 1.1) * .5 + (near ? Math.exp(-((d - 3.2) ** 2) * 9) * .3 + Math.exp(-((d - 4.6) ** 2) * 14) * .14 : 0); if (g > .015) put(x, y, 255 * g, 214 * g, 120 * g); }
    }
    const B = near && pos(...Z6_BED); if (B) {                 // 床星：木星に似た、気体の星。地平線から、上の半分だけが見える
      const r = 54 * K; for (let y = Math.max(0, B[1] - r | 0); y < Math.min(H, B[1] + r); y++) for (let x = Math.max(0, B[0] - r | 0); x < Math.min(W, B[0] + r); x++) { const dx = (x - B[0]) / r, dy = (y - B[1]) / r, q = dx * dx + dy * dy; if (q > 1) continue; const z = Math.sqrt(1 - q), l = Math.max(.05, z * .5 - dx * .75), b = Math.sin(dy * 17 + Math.sin(dx * 5 + dy * 9) * .5) * .5 + Math.sin(dy * 41 + dx * 2) * .2; put(x, y, (150 + b * 46) * l, (122 + b * 40) * l, (96 + b * 26) * l); }
    }
  };
}
const Z6_SUN = [-Math.PI / 2 + .62, .62], Z6_BED = [-Math.PI / 2 - .95, .06];     // 向き（北から東へ .62）と高さ
