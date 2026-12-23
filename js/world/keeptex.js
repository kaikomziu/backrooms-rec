// ---------- Level 28（嵐が石砦）の絵 ----------
// K28T：128x128 の絵（near / far）/ K28B：立て看板用の絵（木・草・花）。このレベルの植物は、すべて青く染まっている
const K28T = {}, K28B = {};
(() => {
  const R = mulberry32(282828), fa = makeFbm(7), fb = makeFbm(5), nz = k => (R() - .5) * k;
  const T = (n, fn) => { K28T[n] = withMip(makeTex(fn)); };
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g);
    const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) };
    for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } return o;
  };
  const cv = (n, draw, em) => { const o = canvas(TS, TS, draw); K28T[n] = withMip({ r: o.r, g: o.g, b: o.b }); };
  // ---- 地面 ----
  T('grass', (x, y) => { const v = fa(x, y) * 22 + nz(46); return [92 + v, 112 + v, 150 + v * 1.1]; });
  T('path', (x, y) => { const v = fa(x, y) * 20 + nz(36); return [126 + v, 126 + v, 138 + v]; });
  T('flag', (x, y) => { const X = x + ((y >> 5) & 1) * 20, g = X % 42 < 2 || y % 32 < 2, v = fa(x, y) * 16 + nz(16) + ((((X / 42) | 0) * 7 + (y >> 5) * 5) % 4) * 6; return g ? [70, 76, 84] : [116 + v, 120 + v, 134 + v]; });
  T('storm', (x, y) => { const v = Math.abs(fa(x, y)), s = R() < .012 ? 150 : 0, c = v < .035 ? 60 : 0; return [48 + v * 50 + s * .5 + c * .3, 52 + v * 54 + s * .7 + c * .6, 74 + v * 70 + s + c]; });
  // ---- 砦 ----
  T('stone', (x, y) => { const r = y >> 4, X = x + (r & 1) * 15, k = (X / 30) | 0, g = X % 30 < 1.5 || y % 16 < 1.5, v = fa(x, y) * 18 + nz(18) + ((k * 13 + r * 7) % 5) * 7 - 12; return g ? [62, 68, 82] : [126 + v, 132 + v, 148 + v]; });
  T('moss', (x, y) => { const r = y >> 4, X = x + (r & 1) * 15, g = X % 30 < 1.5 || y % 16 < 1.5, v = fa(x, y) * 18 + nz(18), m = fb(x, y) + y / 200 > .32; return m ? [52 + v, 84 + v, 124 + v] : g ? [62, 68, 82] : [116 + v, 124 + v, 142 + v]; });
  T('slate', (x, y) => { const r = y >> 3, X = x + (r & 1) * 8, v = nz(18) + fa(x, y) * 12, g = X % 16 < 1 || y % 8 < 1.5; return g ? [40, 46, 66] : [98 + v, 106 + v, 134 + v]; });
  T('wood', (x, y) => { const v = Math.sin(y * .5 + fa(x * .4, y) * 5) * 10 + nz(14) - (y % 32 < 2 ? 40 : 0); return [120 + v, 96 + v, 82 + v]; });
  T('door', (x, y) => { const v = nz(14) + fa(x * .3, y) * 14 - (x % 21 < 2 ? 40 : 0), i = Math.abs(y - 28) < 5 || Math.abs(y - 100) < 5; return i ? [70 + v, 74 + v, 90 + v] : [104 + v, 82 + v, 72 + v]; });
  T('cloth', (x, y) => { const v = nz(16) + fa(x, y) * 10 + ((x + y) % 4 < 2 ? 6 : 0); return [56 + v, 72 + v, 138 + v]; });
  T('linen', (x, y) => { const v = nz(12) + fa(x, y) * 14; return [178 + v, 180 + v, 188 + v]; });
  T('steel', (x, y) => { const v = fa(x, y) * 26 + nz(14) + (R() < .02 ? 36 : 0); return [54 + v, 80 + v, 132 + v]; });
  T('trim', (x, y) => { const v = fa(x, y) * 18 + nz(14); return [122 + v, 130 + v, 148 + v]; });
  T('dark', () => { const v = nz(6); return [10 + v, 12 + v, 20 + v]; });
  T('lamp', (x, y) => { const v = nz(8); return [236 + v, 204 + v, 140 + v]; });
  T('bread', (x, y) => { const v = fa(x, y) * 22 + nz(18), m = fb(x * 2, y * 2) > .2; return m ? [98 + v, 142 + v, 128 + v] : [176 + v, 132 + v, 82 + v]; });
  T('water', (x, y) => { const v = Math.sin(x * .2 + fa(x, y) * 4) * 8 + nz(6); return [38 + v, 60 + v, 104 + v]; });
  // 窓：外の藍色が見える、細い窓
  cv('slit', g => { g.fillStyle = '#7a8294'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#46506a'; g.beginPath(); g.arc(64, 44, 34, Math.PI, 0); g.lineTo(98, 128); g.lineTo(30, 128); g.fill(); g.fillStyle = '#8aa2e2'; g.beginPath(); g.arc(64, 46, 26, Math.PI, 0); g.lineTo(90, 122); g.lineTo(38, 122); g.fill(); g.fillStyle = '#3a4258'; g.fillRect(62, 20, 4, 104); g.fillRect(38, 70, 52, 4); });
  // つづれ織り：嵐と、砦と、ひとりの騎士
  cv('tapestry', g => { g.fillStyle = '#26386e'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#c4b67a'; g.lineWidth = 5; g.strokeRect(5, 5, 118, 118); g.fillStyle = '#8fa2d4'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(22 + k * 14, 30 + (k % 2) * 6, 11, 0, 7); g.fill(); } g.fillStyle = '#141c3a'; g.fillRect(12, 96, 104, 20); g.fillStyle = '#aeb6c8'; g.fillRect(44, 60, 40, 38); g.fillRect(38, 50, 10, 48); g.fillRect(80, 50, 10, 48); g.strokeStyle = '#f2e9b0'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 42); g.lineTo(18, 62); g.lineTo(27, 62); g.lineTo(20, 88); g.stroke(); g.fillStyle = '#5a86e0'; g.fillRect(60, 80, 8, 18); g.beginPath(); g.arc(64, 76, 5, 0, 7); g.fill(); });
  // 壁の刻み：過ごした時間を数えた線（一生暮らす結末で増えていく）
  const tally = (n, sets) => cv(n, g => { const s = K28T.stone.near, im = g.createImageData(128, 128); for (let i = 0; i < 16384; i++) { im.data[i * 4] = s.r[i]; im.data[i * 4 + 1] = s.g[i]; im.data[i * 4 + 2] = s.b[i]; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); g.strokeStyle = '#eef0ec'; g.lineWidth = 1.6; for (let k = 0; k < sets; k++) { const x = 6 + (k % 8) * 15, y = 8 + ((k / 8) | 0) * 15; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x + j * 2.7, y); g.lineTo(x + j * 2.7 + nz(1), y + 10); g.stroke(); } g.beginPath(); g.moveTo(x - 2, y + 8); g.lineTo(x + 10, y + 2); g.stroke(); } });
  tally('tally0', 1); tally('tally1', 13); tally('tally2', 64);
  // Level 5 の壁に掛かっている、青い田園と塔の絵
  K28T.painting = withMip(canvasTex(l5WallTex[0].near, g => {
    g.fillStyle = '#a88438'; g.fillRect(14, 26, 100, 74); g.fillStyle = '#5c4418'; g.fillRect(19, 31, 90, 64);
    const q = g.createLinearGradient(0, 32, 0, 70); q.addColorStop(0, '#20246e'); q.addColorStop(1, '#6a80b4'); g.fillStyle = q; g.fillRect(21, 33, 86, 60);
    g.fillStyle = '#1a2142'; for (const [x, h, w] of [[26, 34, 7], [37, 24, 6], [90, 36, 7], [101, 26, 6], [79, 18, 5]]) { g.beginPath(); g.moveTo(x - w, 72); g.lineTo(x, 72 - h); g.lineTo(x + w, 72); g.fill(); }
    g.fillStyle = '#35539a'; g.beginPath(); g.moveTo(21, 78); g.quadraticCurveTo(64, 56, 107, 78); g.lineTo(107, 93); g.lineTo(21, 93); g.fill(); g.fillStyle = '#27407e'; for (let k = 0; k < 26; k++) { g.beginPath(); g.arc(23 + R() * 82, 82 + R() * 9, 2 + R() * 2.4, 0, 7); g.fill(); }
    g.fillStyle = '#c2cadc'; g.fillRect(56, 52, 16, 16); g.fillRect(52, 46, 5, 22); g.fillRect(71, 46, 5, 22); g.fillStyle = '#31447e'; g.beginPath(); g.moveTo(51, 46); g.lineTo(54.5, 38); g.lineTo(58, 46); g.moveTo(70, 46); g.lineTo(73.5, 38); g.lineTo(77, 46); g.fill();
  }));

  // ---- 木：0〜2 広葉樹 / 3〜5 針葉樹 ----
  K28B.tree = [0, 1, 2, 3, 4, 5].map(j => canvas(110, 170, g => {
    const pine = j > 2; g.fillStyle = '#3c4258'; g.beginPath(); g.moveTo(49, 170); g.lineTo(53, 60); g.lineTo(58, 60); g.lineTo(62, 170); g.fill();
    if (!pine) { g.strokeStyle = '#3c4258'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(55, 118); g.lineTo(55 + s * 24, 80); g.stroke(); } }
    const n = pine ? 1500 : 1300; for (let k = 0; k < n; k++) {
      let x, y, q; if (pine) { const t = R(); y = 6 + t * 134; const tier = ((t * 6) % 1), w = (6 + t * 42) * (.55 + .45 * tier); x = 55 + (R() * 2 - 1) * w; q = .5 + (1 - tier) * .35 + R() * .3; }
      else { const c = [[55, 42, 34], [32, 66, 25], [80, 64, 26], [55, 78, 30]][k & 3], a = R() * 6.28, r = Math.sqrt(R()) * c[2]; x = c[0] + Math.cos(a) * r; y = c[1] + Math.sin(a) * r * .84; q = .42 + (1 - (y - c[1]) / c[2]) * .26 + R() * .34; }
      g.fillStyle = `rgb(${52 * q | 0},${100 * q | 0},${178 * q | 0})`; g.beginPath(); g.ellipse(x, y, 2 + R() * 2.2, 1.2 + R() * 1.2, R() * 3, 0, 7); g.fill();
    }
  }));
  K28B.grass = [0, 1, 2, 3].map(j => canvas(96, 60, g => { for (let k = 0; k < 64; k++) { const q = .4 + R() * .7, x = 48 + (R() - .5) * 80, h = 14 + R() * 34, b = (R() - .5) * 20; g.strokeStyle = `rgb(${54 * q | 0},${104 * q | 0},${176 * q | 0})`; g.lineWidth = 1 + R(); g.beginPath(); g.moveTo(x, 60); g.lineTo(x + b, 60 - h); g.stroke(); if (j === 3 && R() < .16) { g.fillStyle = '#c6d6ff'; g.fillRect(x + b - 1, 59 - h, 3, 3); } } }));
  // 花：砦の庭
  K28B.flower = [0, 1, 2].map(j => canvas(80, 60, g => { const C = [['#9db8ff', '#f4f0c8'], ['#e4ecff', '#f0d878'], ['#6a86f0', '#e6eaff']][j]; for (let k = 0; k < 13; k++) { const x = 8 + R() * 64, h = 20 + R() * 32; g.strokeStyle = '#2d5a8c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 60); g.lineTo(x + nz(5), 60 - h); g.stroke(); g.fillStyle = C[0]; for (let i = 0; i < 5; i++) { const a = i * 1.257; g.beginPath(); g.arc(x + Math.cos(a) * 3, 58 - h + Math.sin(a) * 3, 2.6, 0, 7); g.fill(); } g.fillStyle = C[1]; g.beginPath(); g.arc(x, 58 - h, 1.8, 0, 7); g.fill(); } }));
  // 空を流れる雲（端がつながる）
  const cl = new Float32Array(256 * 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let v = 0; for (const [f, a, p] of [[1, .5, 0], [2, .3, 1.7], [3, .24, 4.1], [5, .16, 2.2], [8, .1, .6], [13, .06, 5]]) { const X = x / 256 * 6.28318 * f, Y = y / 256 * 6.28318 * f; v += a * Math.sin(X + Math.sin(Y + p) * 1.6 + p) * Math.cos(Y + Math.sin(X * 1 + p * 2) * 1.3); } cl[y * 256 + x] = Math.max(0, Math.min(1, v * .9 + .42)); }
  K28B.cloud = cl;
})();
