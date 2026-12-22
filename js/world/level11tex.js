// ---------- Level 11（The Endless City：無限の都市）の絵 ----------
// L11F / L11S：ビルの外壁（256x256 で 4 階ぶん）と 1 階の店先（256x128）。遠くでちらつかないよう、半分ずつ縮めた絵の列（mip）で持つ
// L11G：地面（mip つき） / L11T：近くの物に貼る 128x128 の絵 / L11B：木と茂みの立て看板
// 看板の店名・社名は、すべてこのゲームのために作ったもの（実在しない）
const L11F = {}, L11S = {}, L11G = {}, L11T = {}, L11B = {};
// 元の絵から、半分ずつ縮めた列を作る
function l11Mips(w, h, d) {
  const n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n) }, out = [o];
  for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; }
  let p = o;
  while (p.w > 2 && p.h > 2) {
    const W2 = p.w >> 1, H2 = p.h >> 1, q = { w: W2, h: H2, r: new Uint8Array(W2 * H2), g: new Uint8Array(W2 * H2), b: new Uint8Array(W2 * H2) };
    for (const c of ['r', 'g', 'b']) for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const a = (y * 2) * p.w + x * 2; q[c][y * W2 + x] = (p[c][a] + p[c][a + 1] + p[c][a + p.w] + p[c][a + p.w + 1]) >> 2; }
    out.push(q); p = q;
  }
  return out;
}
// 文字の看板。r：横長（>1）・縦長（vert）の比。同じ物は使い回す
const l11SignCache = new Map();
function l11Sign(text, bg, fg, r = 5, vert = false) {
  const key = [text, bg, fg, r, vert].join('|');
  if (l11SignCache.has(key)) return l11SignCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = TS;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = bg; g.fillRect(0, 0, TS, TS); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  if (vert) { g.scale(1, 1 / r); const L = TS * r, s = [...text], st = Math.min(104, (L - 20) / s.length); g.font = `bold ${st * .86}px "Yu Gothic", Meiryo, sans-serif`; s.forEach((ch, i) => g.fillText(ch, TS / 2, L / 2 + (i - (s.length - 1) / 2) * st, 112)); }
  else { g.scale(1 / r, 1); g.font = 'bold 84px "Yu Gothic", Meiryo, sans-serif'; g.fillText(text, TS * r / 2, TS / 2 + 4, TS * r - 30); }
  const d = g.getImageData(0, 0, TS, TS).data, t = { r: new Uint8Array(TS * TS), g: new Uint8Array(TS * TS), b: new Uint8Array(TS * TS) };
  for (let i = 0; i < TS * TS; i++) { t.r[i] = d[i * 4]; t.g[i] = d[i * 4 + 1]; t.b[i] = d[i * 4 + 2]; }
  const o = { near: t, far: t }; l11SignCache.set(key, o); return o;
}
(() => {
  const R = mulberry32(111111), nz = k => (R() - .5) * k, fa = makeFbm(7), fb = makeFbm(6);
  const rgb = (c, k = 1) => `rgb(${Math.max(0, Math.min(255, c[0] * k)) | 0},${Math.max(0, Math.min(255, c[1] * k)) | 0},${Math.max(0, Math.min(255, c[2] * k)) | 0})`;
  // canvas に描き、ざらつきを足して mip にする
  const paint = (w, h, draw, grain = 12) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); draw(g);
    const im = g.getImageData(0, 0, w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = nz(grain) + fa(x >> 1, y >> 1) * 3; d[i] = Math.max(0, Math.min(255, d[i] + v)); d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + v)); d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + v)); }
    return l11Mips(w, h, d);
  };
  const box = (g, c, x, y, w, h) => { g.fillStyle = typeof c === 'string' ? c : rgb(c); g.fillRect(x, y, w, h); };
  // 窓：空の映り込み・ブラインド・カーテン・暗い部屋
  const win = (g, x, y, w, h, tone = [70, 84, 92]) => {
    const k = .62 + R() * .7, gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, rgb(tone, k * 1.35)); gr.addColorStop(1, rgb(tone, k * .75)); g.fillStyle = gr; g.fillRect(x, y, w, h);
    const q = R();
    if (q < .3) { const e = h * (.2 + R() * .7); box(g, rgb([176, 174, 160], .7 + R() * .3), x, y, w, e); g.fillStyle = 'rgba(60,60,56,.35)'; for (let j = 0; j < e; j += 3) g.fillRect(x, y + j, w, 1); }
    else if (q < .42) { box(g, [168, 156, 136], x, y, w * .28, h); box(g, [160, 148, 128], x + w * .74, y, w * .26, h); }
    box(g, 'rgba(20,24,28,.55)', x, y, w, 2);
  };
  const F = (id, wide, draw, grain) => { L11F[id] = { m: paint(256, 256, draw, grain), su: 1 / wide, sv: 1 / 4 }; };
  const each = (g, fn, nx = 4) => { for (let j = 0; j < 4; j++) for (let i = 0; i < nx; i++) fn(i * 256 / nx, j * 64, 256 / nx, 64, i, j); };

  // ---- ビルの外壁：いろいろな国の、いろいろな時代の建物 ----
  F('fins', 4, g => { box(g, [58, 54, 50], 0, 0, 256, 256); each(g, (x, y, w) => { win(g, x + 7, y + 5, w - 14, 50, [54, 58, 60]); }, 8); for (let i = 0; i < 8; i++) { box(g, [150, 144, 134], i * 32, 0, 6, 256); box(g, [92, 88, 82], i * 32 + 6, 0, 2, 256); } });
  F('stone', 5, g => { box(g, [186, 168, 144], 0, 0, 256, 256); each(g, (x, y, w) => { box(g, [150, 132, 110], x + 8, y + 9, 22, 44); win(g, x + 10, y + 11, 18, 38); box(g, [206, 190, 166], x + 6, y + 50, 26, 4); box(g, [150, 132, 110], x + 34, y + 9, 22, 44); win(g, x + 36, y + 11, 18, 38); box(g, [206, 190, 166], x + 32, y + 50, 26, 4); }); g.fillStyle = 'rgba(110,94,76,.35)'; for (let j = 0; j < 256; j += 16) g.fillRect(0, j, 256, 1); });
  F('glass', 5, g => { box(g, [84, 108, 128], 0, 0, 256, 256); each(g, (x, y, w) => { win(g, x + 1, y + 2, w - 2, 44, [96, 128, 152]); box(g, rgb([70, 92, 112], .9 + R() * .2), x + 1, y + 47, w - 2, 15); }, 8); g.fillStyle = 'rgba(190,206,214,.5)'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 1, 256); });
  F('bands', 5, g => { box(g, [208, 206, 198], 0, 0, 256, 256); each(g, (x, y, w) => { win(g, x, y + 10, w - 2, 30, [62, 76, 84]); }); g.fillStyle = 'rgba(120,118,110,.6)'; for (let j = 0; j < 4; j++) g.fillRect(0, j * 64 + 40, 256, 2); });
  F('brick', 5, g => { for (let y = 0; y < 256; y += 5) for (let x = -8; x < 256; x += 12) box(g, rgb([156, 88, 68], .78 + R() * .4), x + (y / 5 & 1) * 6, y, 11, 4); each(g, (x, y) => { box(g, [198, 184, 160], x + 14, y + 7, 36, 48); g.fillStyle = rgb([198, 184, 160]); g.beginPath(); g.arc(x + 32, y + 12, 18, Math.PI, 0); g.fill(); win(g, x + 18, y + 11, 28, 42); box(g, [214, 206, 188], x + 31, y + 11, 2, 42); box(g, [214, 206, 188], x + 18, y + 30, 28, 2); box(g, [206, 194, 172], x + 11, y + 54, 42, 4); }); }, 9);
  F('paris', 5, g => { box(g, [214, 202, 176], 0, 0, 256, 256); each(g, (x, y) => { box(g, [226, 216, 194], x + 14, y + 6, 36, 52); win(g, x + 22, y + 9, 20, 46); box(g, [108, 124, 126], x + 13, y + 9, 9, 46); box(g, [108, 124, 126], x + 42, y + 9, 9, 46); g.fillStyle = 'rgba(40,46,48,.5)'; for (let k = 0; k < 46; k += 3) { g.fillRect(x + 14, y + 9 + k, 7, 1); g.fillRect(x + 43, y + 9 + k, 7, 1); } g.fillStyle = '#2c2c2c'; g.fillRect(x + 10, y + 42, 44, 1.5); for (let k = 0; k < 44; k += 4) g.fillRect(x + 10 + k, y + 42, 1, 14); box(g, [190, 178, 152], x, y + 60, 64, 3); }); });
  F('zakkyo', 4, g => { box(g, [178, 178, 172], 0, 0, 256, 256); for (let y = 0; y < 256; y += 8) for (let x = 0; x < 256; x += 16) box(g, rgb([182, 180, 172], .93 + R() * .12), x + 1, y + 1, 15, 7); each(g, (x, y, w, h, i) => { win(g, x + 4, y + 12, w - 8, 34); box(g, [120, 122, 122], x + w / 2 - 1, y + 12, 2, 34); if (R() < .55) { box(g, [206, 206, 200], x + 38, y + 47, 20, 12); g.strokeStyle = '#777'; g.beginPath(); g.arc(x + 46, y + 53, 4.5, 0, 7); g.stroke(); } }); });
  F('hk', 4, g => { box(g, [196, 178, 156], 0, 0, 256, 256); each(g, (x, y, w, h, i, j) => { box(g, [[204, 150, 128], [152, 182, 170], [210, 194, 150], [170, 178, 196]][(i + j) % 4], x + 2, y, w - 4, 62); win(g, x + 6, y + 8, w - 12, 26); box(g, [216, 212, 200], x + 3, y + 36, w - 6, 3); g.fillStyle = 'rgba(70,64,58,.8)'; for (let k = 4; k < w - 4; k += 4) g.fillRect(x + k, y + 39, 1, 20); if (R() < .6) for (let k = 0; k < 4; k++) box(g, rgb([[220, 220, 214], [180, 70, 60], [70, 100, 150], [214, 190, 90]][(R() * 4) | 0]), x + 8 + k * 11, y + 38, 8, 12 + R() * 6); }); });
  F('arch', 5, g => { box(g, [210, 180, 134], 0, 0, 256, 256); each(g, (x, y) => { box(g, [188, 156, 110], x + 10, y + 4, 44, 56); g.fillStyle = '#3d3a36'; g.beginPath(); g.moveTo(x + 18, y + 56); g.lineTo(x + 18, y + 28); g.quadraticCurveTo(x + 18, y + 14, x + 32, y + 8); g.quadraticCurveTo(x + 46, y + 14, x + 46, y + 28); g.lineTo(x + 46, y + 56); g.fill(); g.strokeStyle = 'rgba(196,160,110,.9)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(x + 18, y + 24 + k * 8); g.lineTo(x + 46, y + 32 + k * 8 - 10); g.moveTo(x + 18, y + 22 + k * 8); g.lineTo(x + 46, y + 40 + k * 8 - 10); g.stroke(); } }); g.fillStyle = 'rgba(150,112,70,.5)'; for (let j = 0; j < 4; j++) for (let k = 0; k < 256; k += 8) g.fillRect(k, j * 64 + 1, 4, 3); });
  F('mansion', 6, g => { box(g, [198, 190, 176], 0, 0, 256, 256); each(g, (x, y, w) => { box(g, [92, 90, 86], x + 2, y + 2, w - 4, 36); win(g, x + 8, y + 8, 22, 30); win(g, x + 34, y + 8, 22, 30); box(g, [220, 214, 202], x, y + 38, w, 22); box(g, [150, 144, 134], x, y + 37, w, 2); box(g, [174, 166, 152], x + w - 3, y, 3, 64); }); });

  // ---- 1 階：店先・玄関・シャッター ----
  const S = (id, draw) => { L11S[id] = { m: paint(256, 128, draw), su: 1 / 4 }; };
  const goods = (g, x, w) => { for (let k = 0; k < 14; k++) box(g, rgb([[190, 170, 140], [150, 70, 60], [80, 110, 140], [200, 196, 180], [90, 120, 90]][(R() * 5) | 0], .7), x + R() * (w - 10), 60 + R() * 46, 4 + R() * 9, 8 + R() * 14); };
  S('shop', g => { box(g, [104, 98, 90], 0, 0, 256, 128); box(g, [148, 60, 48], 0, 10, 256, 22); for (let i = 0; i < 2; i++) { const x = i * 128; box(g, [44, 50, 52], x + 6, 36, 116, 84); goods(g, x + 10, 108); g.fillStyle = 'rgba(170,196,204,.22)'; g.beginPath(); g.moveTo(x + 10, 120); g.lineTo(x + 50, 36); g.lineTo(x + 84, 36); g.lineTo(x + 44, 120); g.fill(); box(g, [186, 184, 176], x + 63, 36, 3, 84); box(g, [186, 184, 176], x + 6, 34, 116, 3); } });
  S('lobby', g => { box(g, [160, 152, 140], 0, 0, 256, 128); for (let i = 0; i < 4; i++) { win(g, i * 64 + 12, 12, 44, 112, [60, 70, 74]); box(g, [190, 182, 168], i * 64, 0, 10, 128); box(g, [118, 112, 102], i * 64 + 10, 0, 2, 128); } box(g, [120, 112, 102], 0, 0, 256, 6); });
  S('shutter', g => { box(g, [150, 146, 138], 0, 0, 256, 128); for (let i = 0; i < 2; i++) { const c = [[150, 160, 162], [170, 164, 146]][i]; box(g, c, i * 128 + 10, 30, 108, 98); g.fillStyle = 'rgba(40,40,40,.32)'; for (let y = 30; y < 128; y += 5) g.fillRect(i * 128 + 10, y, 108, 1.5); box(g, [90, 88, 84], i * 128 + 8, 20, 112, 10); } });
  S('rust', g => { box(g, [170, 158, 138], 0, 0, 256, 128); g.fillStyle = 'rgba(84,74,60,.6)'; for (let y = 0; y < 128; y += 21) { g.fillRect(0, y, 256, 2); for (let x = (y / 21 & 1) * 16; x < 256; x += 42) g.fillRect(x, y, 2, 21); } for (let i = 0; i < 2; i++) { g.fillStyle = '#4c3c2e'; g.beginPath(); g.moveTo(i * 128 + 42, 128); g.lineTo(i * 128 + 42, 54); g.arc(i * 128 + 64, 54, 22, Math.PI, 0); g.lineTo(i * 128 + 86, 128); g.fill(); box(g, [74, 60, 46], i * 128 + 63, 40, 2, 88); } });
  S('plain', g => { box(g, [176, 172, 162], 0, 0, 256, 128); g.fillStyle = 'rgba(90,86,78,.4)'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 2, 128); g.fillRect(0, 62, 256, 2); });
  L11G.cap = l11Mips(TS, TS, (() => { const d = new Uint8ClampedArray(TS * TS * 4); for (let i = 0; i < TS * TS; i++) { const v = nz(14) + fa(i % TS, i / TS | 0) * 6; d[i * 4] = 180 + v; d[i * 4 + 1] = 176 + v; d[i * 4 + 2] = 166 + v; } return d; })());

  // ---- 地面 ----
  const G = (id, fn) => { const d = new Uint8ClampedArray(TS * TS * 4); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const c = fn(x, y), i = (y * TS + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } L11G[id] = l11Mips(TS, TS, d); };
  G('road', (x, y) => { let v = fa(x, y) * 6 + nz(13) + (R() < .04 ? 12 : 0); if (Math.abs(fb(x, y) - .3) < .025) v -= 24; return [112 + v, 111 + v, 109 + v]; });
  G('walk', (x, y) => { const v = fa(x, y) * 5 + nz(14) - (x < 2 || y < 2 ? 42 : 0) - (R() < .004 ? 40 : 0); return [166 + v, 162 + v, 152 + v]; });
  G('tile', (x, y) => { const e = x % 32 < 1 || y % 32 < 1, k = ((x >> 5) + (y >> 5)) & 1, v = nz(12) + fa(x, y) * 4 - (e ? 36 : 0) + (k ? 10 : -6); return [172 + v, 158 + v, 140 + v]; });
  G('grass', (x, y) => { const v = fb(x, y) * 10 + nz(46); return [86 + v * .8, 116 + v, 56 + v * .5]; });
  G('gravel', (x, y) => { const v = fb(x, y) * 5 + nz(50); return [134 + v, 128 + v, 114 + v]; });

  // ---- 近くの物 ----
  const T = (id, fn) => { L11T[id] = withMip(makeTex(fn)); };
  const plain = (r, g, b, k = 12) => () => { const v = nz(k); return [r + v, g + v, b + v]; };
  T('paint', (x, y) => { const v = nz(8) + fa(x, y) * 2; return [196 + v, 196 + v, 196 + v]; });
  T('metal', (x, y) => { const v = nz(14) + fa(x, y) * 4; return [126 + v, 128 + v, 128 + v]; });
  T('dark', plain(38, 38, 40)); T('black', plain(5, 5, 6, 4)); T('white', plain(226, 226, 220, 8));
  T('conc', (x, y) => { const v = nz(16) + fa(x, y) * 7; return [170 + v, 167 + v, 158 + v]; });
  T('wood', (x, y) => { const v = fb(x * .4, y * 3) * 12 + nz(14) - (y % 32 < 2 ? 40 : 0); return [134 + v, 98 + v, 64 + v]; });
  T('darkwood', (x, y) => { const v = fb(x * 3, y * .4) * 9 + nz(12) - (x % 21 < 2 ? 26 : 0); return [84 + v, 62 + v, 46 + v]; });
  T('lattice', (x, y) => { const v = nz(10); return x % 12 < 6 || y % 64 < 5 ? [92 + v, 66 + v, 46 + v] : [26 + v, 22 + v, 20 + v]; });   // 京格子
  T('shoji', (x, y) => { const v = nz(8); return x % 32 < 3 || y % 32 < 3 ? [110 + v, 84 + v, 60 + v] : [226 + v, 220 + v, 200 + v]; });
  T('plaster', (x, y) => { const v = nz(10) + fa(x, y) * 5; return [214 + v, 208 + v, 192 + v]; });
  T('blockwall', (x, y) => { const e = y % 26 < 2 || (x + ((y / 26 | 0) & 1) * 26) % 52 < 2, v = nz(18) + fa(x, y) * 6 - (e ? 34 : 0); return [156 + v, 154 + v, 146 + v]; });
  T('bricked', (x, y) => { const e = y % 10 < 2 || (x + ((y / 10 | 0) & 1) * 12) % 24 < 2, v = nz(20); return e ? [170 + v, 166 + v, 156 + v] : [158 + v, 104 + v, 84 + v]; });
  T('sand', (x, y) => { const v = Math.sin(y * .29 + fa(x, y) * 2.2) * 8 + nz(22); return [214 + v, 184 + v, 130 + v]; });
  T('wheel', (x, y) => { const d = Math.hypot(x - 63.5, y - 63.5) / 64, v = nz(12); return d > .64 ? [36 + v, 36 + v, 38 + v] : d < .14 ? [90 + v, 90 + v, 92 + v] : Math.sin(Math.atan2(y - 63.5, x - 63.5) * 5) > .1 ? [170 + v, 172 + v, 174 + v] : [80 + v, 82 + v, 84 + v]; });
  T('carglass', (x, y) => { const v = nz(6); return [58 + (127 - y) * .5 + v, 68 + (127 - y) * .52 + v, 74 + (127 - y) * .52 + v]; });
  T('floor', (x, y) => { const v = nz(8) + fa(x, y) * 3 - (x % 64 < 1 || y % 64 < 1 ? 26 : 0); return [204 + v, 202 + v, 194 + v]; });
  T('ceil', (x, y) => { const v = nz(8) - (x % 64 < 2 || y % 64 < 2 ? 34 : 0); return [216 + v, 216 + v, 210 + v]; });
  T('subtile', (x, y) => { const e = x % 16 < 1 || y % 8 < 1, v = nz(9) + fa(x, y) * 4 - (e ? 30 : 0); return [204 + v, 200 + v, 184 + v]; });
  T('shutter', (x, y) => { const v = nz(8) + fa(x, y) * 4 - (y % 7 < 1 ? 46 : y % 7 < 2 ? -8 : 0); return [150 + v, 156 + v, 156 + v]; });
  T('down', (x, y) => { const s = (y / 11) | 0, e = y % 11, k = Math.max(.05, 1 - s * .1), v = nz(8); return e < 3 ? [190 * k + v, 186 * k + v, 176 * k + v] : [116 * k + v, 112 * k + v, 104 * k + v]; });
  T('shelf', (x, y) => { const s = (y / 32) | 0, e = y % 32, k = (x / 10 | 0) * 7 + s * 13, v = nz(16); if (e > 28) return [196 + v, 196 + v, 190 + v]; const h = 8 + (Math.sin(k * 5.3) + 1) * 5; if (e < h || x % 10 < 1) return [54 + v, 54 + v, 52 + v]; const c = [[196, 70, 56], [226, 190, 80], [84, 130, 176], [106, 154, 92], [224, 220, 208], [176, 110, 60]][((Math.sin(k * 9.1) + 1) * 3) | 0] || [200, 200, 200]; return e > 20 && e < 24 ? [236 + v, 232 + v, 222 + v] : [c[0] + v, c[1] + v, c[2] + v]; });
  T('fridge', (x, y) => { const v = nz(10); if (x % 64 < 4 || y < 5 || y > 122) return [186 + v, 190 + v, 192 + v]; const e = (y - 5) % 29; if (e > 25) return [150 + v, 160 + v, 164 + v]; const b = x % 9, k = (x / 9 | 0) + ((y - 5) / 29 | 0) * 5; if (b < 2 || e < 6) return [206 + v, 222 + v, 226 + v]; return [[230, 236, 236], [90, 150, 190], [210, 226, 214], [226, 170, 90], [120, 170, 120]][k % 5].map(c => c + v); });
  T('vend', (x, y) => { const v = nz(8); if (y > 8 && y < 74 && x > 12 && x < 116) { const e = (y - 8) % 22, b = (x - 12) % 15; return e > 18 ? [220 + v, 220 + v, 214 + v] : b > 3 && b < 12 && e > 3 ? [[214, 60, 50], [230, 230, 224], [70, 120, 180], [90, 150, 90]][((x - 12) / 15 + ((y - 8) / 22 | 0) * 2 | 0) % 4].map(c => c + v) : [238 + v, 240 + v, 236 + v]; } if (y > 96 && y < 116 && x > 24 && x < 104) return [30 + v, 30 + v, 32 + v]; if (x > 98 && x < 112 && y > 78 && y < 92) return [60 + v, 60 + v, 62 + v]; return [206 + v, 210 + v, 212 + v]; });
  T('train', (x, y) => { const v = nz(8); if (y > 26 && y < 66 && x % 64 > 8 && x % 64 < 56) return [70 + v, 84 + v, 92 + v]; if (y > 78 && y < 90) return [214 + v, 120 + v, 44 + v]; return [192 + v, 194 + v, 194 + v]; });
  T('map', (x, y) => { const v = nz(6); if (x < 4 || y < 4 || x > 123 || y > 123) return [60 + v, 70 + v, 80 + v]; if (x % 20 < 4 || y % 20 < 4) return [240 + v, 238 + v, 226 + v]; return Math.hypot(x - 62, y - 62) < 5 ? [210, 50, 40] : ((x / 20 | 0) * 3 + (y / 20 | 0) * 5) % 7 === 0 ? [150 + v, 190 + v, 130 + v] : [198 + v, 190 + v, 170 + v]; });
  // 透ける絵：ガラスの店先（枠だけが見える）/ 手すり
  const alpha = (id, draw) => { const c = document.createElement('canvas'); c.width = c.height = TS; const g = c.getContext('2d', { willReadFrequently: true }); draw(g); const d = g.getImageData(0, 0, TS, TS).data, n = TS * TS, o = { r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } L11T[id] = { near: o, far: o }; };
  alpha('window', g => { g.fillStyle = '#b8bab6'; g.fillRect(0, 0, 128, 5); g.fillRect(0, 122, 128, 6); g.fillRect(0, 0, 4, 128); g.fillRect(124, 0, 4, 128); g.fillStyle = '#c8553d'; g.fillRect(4, 58, 120, 5); g.fillStyle = '#e8e2d0'; g.fillRect(16, 74, 26, 34); g.fillStyle = '#d0a040'; g.fillRect(20, 80, 18, 12); g.fillStyle = 'rgba(200,220,226,1)'; for (let k = 0; k < 128; k += 4) { const x = 78 - k * .32 + 14; if (k % 8 === 0) g.fillRect(x, k, 1, 1); } });
  alpha('rail', g => { g.fillStyle = '#55595a'; g.fillRect(0, 2, 128, 8); g.fillRect(0, 108, 128, 5); for (let x = 2; x < 128; x += 21) g.fillRect(x, 2, 5, 126); });

  // ---- 木と茂み ----
  const card = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const get = (W2, H2) => { const e = document.createElement('canvas'); e.width = W2; e.height = H2; const g = e.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, W2, H2); const d = g.getImageData(0, 0, W2, H2).data, n = W2 * H2, o = { w: W2, h: H2, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } return o; }; return [get(w, h), get(w >> 2, h >> 2), get(w >> 3, h >> 3)]; };
  const leaves = (g, x0, y0, rx, ry, n, c, s) => { for (let k = 0; k < n; k++) { const a = R() * 6.3, r = Math.sqrt(R()), x = x0 + Math.cos(a) * r * rx * (1 + .1 * Math.sin(a * 7)), y = y0 + Math.sin(a) * r * ry * (1 + .1 * Math.sin(a * 5)), l = .62 + R() * .5 - (y - y0) / ry * .3 + Math.sin(x * .11) * Math.sin(y * .13) * .16; g.fillStyle = rgb(c, l); g.beginPath(); g.ellipse(x, y, s + R() * s, s * .6 + R() * s * .6, R() * 3, 0, 7); g.fill(); } };
  L11B.tree = [0, 1, 2].map(k => card(208, 240, g => { g.strokeStyle = '#6e6050'; g.lineCap = 'round'; for (const [x, w] of [[104, 11], [88, 6], [122, 6], [72, 4], [138, 4]]) { g.lineWidth = w; g.beginPath(); g.moveTo(104, 240); g.quadraticCurveTo(104, 180, x, 110); g.stroke(); } leaves(g, 104, 88, 92 - k * 8, 78, 5200, [[88, 122, 58], [78, 112, 60], [104, 128, 62]][k], 2.4); }));
  L11B.bush = [0, 1].map(() => card(128, 88, g => leaves(g, 64, 50, 58, 38, 2600, [82, 116, 56], 1.9)));
})();
