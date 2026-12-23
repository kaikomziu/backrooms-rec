// ---------- Level ZH 338（造异商场：奇妙なショッピングモール）の絵 ----------
// ZHT：絵（near / far）。棚の商品は 1 枚に 4 段分（1 段 32 画素）。商品名・店名は、どれも架空のもの
const ZHT = {};
let zhSmileTex = null, zhLongTex = null;
(() => {
  const R = mulberry32(338338), fa = makeFbm(6), fb = makeFbm(4), nz = k => (R() - .5) * k, ri = (a, b) => a + ((R() * (b - a + 1)) | 0), pk = a => a[(R() * a.length) | 0];
  const T = (n, fn) => { ZHT[n] = withMip(makeTex(fn)); };
  // canvas に描いて絵にする。alpha：透ける所を残す
  const C = (n, draw, alpha) => {
    const c = document.createElement('canvas'); c.width = c.height = TS; const g = c.getContext('2d', { willReadFrequently: true }); draw(g);
    const d = g.getImageData(0, 0, TS, TS).data, t = { r: new Uint8Array(TS * TS), g: new Uint8Array(TS * TS), b: new Uint8Array(TS * TS) }; if (alpha) t.a = new Uint8Array(TS * TS);
    for (let i = 0; i < TS * TS; i++) { t.r[i] = d[i * 4]; t.g[i] = d[i * 4 + 1]; t.b[i] = d[i * 4 + 2]; if (alpha) t.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; }
    ZHT[n] = { near: t, far: alpha ? t : blurTex(t, 1) }; return c;
  };
  const shine = (g, x, y, w, h) => { const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(0,0,0,.45)'); q.addColorStop(.3, 'rgba(255,255,255,.22)'); q.addColorStop(.6, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = q; g.fillRect(x, y, w, h); };
  // ---- 商品（y：段の下端） ----
  const item = {
    jar(g, x, y, w, h, p) { g.fillStyle = p.c; g.fillRect(x + .5, y - h + 3, w - 1, h - 3); g.fillStyle = p.l; g.fillRect(x + .5, y - h * .62, w - 1, h * .4); g.fillStyle = p.k; g.fillRect(x + 1, y - h, w - 2, 3.5); shine(g, x + .5, y - h, w - 1, h); },
    can(g, x, y, w, h, p) { g.fillStyle = p.c; g.fillRect(x + .5, y - h, w - 1, h); g.fillStyle = p.l; g.fillRect(x + .5, y - h * .7, w - 1, h * .3); g.fillStyle = '#c9c9c4'; g.fillRect(x + .5, y - h, w - 1, 1.5); shine(g, x + .5, y - h, w - 1, h); },
    bottle(g, x, y, w, h, p) { g.fillStyle = p.c; g.fillRect(x + .5, y - h * .66, w - 1, h * .66); g.fillRect(x + w * .32, y - h, w * .36, h * .4); g.fillStyle = p.l; g.fillRect(x + .5, y - h * .5, w - 1, h * .3); g.fillStyle = p.k; g.fillRect(x + w * .3, y - h, w * .4, 2.5); shine(g, x + .5, y - h * .66, w - 1, h * .66); },
    box(g, x, y, w, h, p) { g.fillStyle = p.c; g.fillRect(x + .4, y - h, w - .8, h); g.fillStyle = p.l; g.fillRect(x + w * .15, y - h * .85, w * .7, h * .28); g.fillStyle = p.k; g.beginPath(); g.arc(x + w / 2, y - h * .3, w * .22, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + w - 1.2, y - h, 1.2, h); },
    bag(g, x, y, w, h, p) { g.fillStyle = p.c; g.beginPath(); g.moveTo(x + 1, y); g.quadraticCurveTo(x - .5, y - h * .5, x + 2, y - h * .84); g.lineTo(x + 1, y - h); g.lineTo(x + w - 1, y - h); g.lineTo(x + w - 2, y - h * .84); g.quadraticCurveTo(x + w + .5, y - h * .5, x + w - 1, y); g.fill(); g.fillStyle = p.l; g.fillRect(x + w * .2, y - h * .7, w * .6, h * .26); g.fillStyle = p.k; for (let k = 0; k < 5; k++) g.fillRect(x + w * .2 + R() * w * .5, y - h * .36 + R() * h * .26, 2, 1.6); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + w * .24, y - h * .9, 1, h * .75); },
    roll(g, x, y, w, h, p) { for (let k = 0; k < 2; k++) { g.fillStyle = '#e6e4dc'; g.fillRect(x + .5, y - h * (k + 1) / 2 + .6, w - 1, h / 2 - .8); g.fillStyle = p.l; g.fillRect(x + .5, y - h * (k + 1) / 2 + h * .15, w - 1, h * .16); } shine(g, x + .5, y - h, w - 1, h); },
    cloth(g, x, y, w, h, p) { for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? p.c : p.l; g.fillRect(x + .5, y - h * (k + 1) / 5 + .5, w - 1, h / 5 - .7); } },
  };
  const FOOD = ['#8f2a1e', '#b8782c', '#cf9f45', '#5c3a1e', '#7a8a34', '#a24a22', '#d9b777', '#3a5230', '#c23a34', '#e2cfa0'], DAILY = ['#3f78b4', '#5fae9a', '#d4d8dc', '#c46a92', '#e0b43c', '#7a62a8', '#4a9a4e', '#e8e4da', '#cc4a3a', '#2f4f7c'], LAB = ['#ecdfb8', '#efe9da', '#d8b24a', '#b83a30', '#335a8a', '#e6d0a8'], LID = ['#c9a63c', '#8c2a24', '#d8d4c8', '#2c3a4a', '#3f6a3a'];
  const goods = (name, kinds, pal, gap) => C(name, g => {
    for (let r = 0; r < 4; r++) { let x = 0; while (x < 126) { const kd = kinds[(r + ((R() * kinds.length) | 0)) % kinds.length], big = kd === 'bag' || kd === 'box' || kd === 'cloth', w = Math.min(128 - x, big ? ri(9, 15) : ri(6, 9)), h = ri(big ? 19 : 17, 29), p = { c: pk(pal), l: pk(LAB), k: pk(LID) }, n = ri(2, 4); for (let k = 0; k < n && x < 126; k++) { const q = Math.min(w, 128 - x); if (R() > gap) item[kd](g, x, r * 32 + 32, q, Math.max(8, h - (kd === 'bag' ? R() * 4 : 0)), p); x += q; } } }
  }, true);
  const src = [goods('g0', ['jar'], FOOD, .03), goods('g1', ['can', 'bottle'], FOOD, .04), goods('g2', ['bag'], FOOD, .05), goods('g3', ['box', 'bag'], FOOD, .04), goods('g4', ['bottle'], DAILY, .05), goods('g5', ['roll', 'box'], DAILY, .04), goods('g6', ['cloth', 'box'], DAILY, .06), goods('g7', ['jar', 'can'], DAILY, .05)];
  // 遠くの棚：棚板と商品を 1 枚にまとめた絵（5 段・横半マス分）
  src.forEach((c, i) => C('f' + i, g => { g.fillStyle = '#1c1c1e'; g.fillRect(0, 0, 128, 128); for (let r = 0; r < 5; r++) { const y = 6 + r * 24.4; g.drawImage(c, 0, (r % 4) * 32 + 2, 128, 30, 0, y, 128, 21); g.fillStyle = '#56585a'; g.fillRect(0, y + 21, 128, 3.4); g.fillStyle = '#d8d6c8'; for (let x = 3; x < 128; x += 13) g.fillRect(x, y + 21.4, 7, 2.4); } }));
  T('metal', (x, y) => { const v = nz(9); return [62 + v, 64 + v, 66 + v]; });
  T('back', (x, y) => { const v = nz(8) + (x % 8 < 1 ? -14 : 0); return [40 + v, 40 + v, 42 + v]; });
  C('tag', g => { g.fillStyle = '#6a6c6e'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 16) for (let x = 2; x < 126; x += 14) { g.fillStyle = R() < .12 ? '#e8c22c' : '#e4e2d4'; g.fillRect(x, y + 3, 9, 10); g.fillStyle = '#4a4a4a'; g.fillRect(x + 1.5, y + 6, 5, 1.6); } });
  // ---- 建物 ----
  T('floor', (x, y) => { const g = x % 32 < 1 || y % 32 < 1, i = (y >> 5) * 4 + (x >> 5), v = nz(7) + fa(x, y) * 7 + (i * 37 % 5) * 2; return g ? [24, 27, 28] : [54 + v, 62 + v, 63 + v]; });
  T('wall', (x, y) => { const v = nz(7) + fa(x, y) * 5; if (y > 118) return [70 + v, 58 + v, 52 + v]; if (y < 6) return [214 + v, 200 + v, 184 + v]; return [212 + v, 160 + v, 128 + v]; });
  C('wallPic', g => { const s = ZHT.wall.near, im = g.createImageData(128, 128); for (let i = 0; i < 16384; i++) { im.data[i * 4] = s.r[i]; im.data[i * 4 + 1] = s.g[i]; im.data[i * 4 + 2] = s.b[i]; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); for (const x of [14, 72]) { g.fillStyle = '#3a2a20'; g.fillRect(x, 24, 42, 52); g.fillStyle = '#b8ab92'; g.fillRect(x + 3, 27, 36, 46); g.fillStyle = 'rgba(70,56,44,.8)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + 8 + R() * 26, 44 + R() * 22, 3 + R() * 7, 2 + R() * 8, 0, 0, 7); g.fill(); } } });
  T('hist', (x, y) => { const v = nz(8) + fa(x, y) * 6, e = x % 32 < 1; if (y > 84) return e ? [36, 22, 14] : [74 + v, 46 + v, 28 + v]; if (y > 80) return [104 + v, 74 + v, 40 + v]; return [96 + v, 78 + v, 62 + v]; });
  T('chem', (x, y) => { const n = fa(x, y), v = nz(12) + n * 12, g = x % 16 < 1 || y % 16 < 1; return n > .5 ? [96 + v, 116 + v, 62 + v] : g ? [88, 94, 90] : [152 + v, 160 + v, 152 + v]; });
  T('ceil', (x, y) => { const v = nz(5); return x % 64 < 1 || y % 64 < 1 ? [150, 146, 140] : [206 + v, 202 + v, 194 + v]; });
  T('panel', (x, y) => { const v = nz(5); if (x > 36 && x < 92 && y > 44 && y < 84) return x < 39 || x > 89 || y < 47 || y > 81 ? [186, 186, 182] : [255, 255, 252]; return x % 64 < 1 || y % 64 < 1 ? [150, 146, 140] : [206 + v, 202 + v, 194 + v]; });
  T('dead', (x, y) => { const v = nz(5); if (x > 36 && x < 92 && y > 44 && y < 84) return x < 39 || x > 89 || y < 47 || y > 81 ? [120, 120, 118] : [92 + v, 94 + v, 94 + v]; return x % 64 < 1 || y % 64 < 1 ? [140, 136, 130] : [192 + v, 188 + v, 180 + v]; });
  T('beige', () => { const v = nz(7); return [226 + v, 204 + v, 156 + v]; });
  T('steel', (x, y) => { const v = nz(12) + Math.sin(y * 1.2) * 5; return [150 + v, 154 + v, 156 + v]; });
  T('step', (x, y) => { const v = nz(8); return y % 8 < 3 ? [60 + v, 62 + v, 64 + v] : [132 + v, 134 + v, 136 + v]; });
  T('wood', (x, y) => { const v = Math.sin(y * .4 + fa(x * .5, y) * 4) * 10 + nz(12); return [128 + v, 88 + v, 54 + v]; });
  T('green', (x, y) => { const v = nz(12) + fa(x, y) * 12 - (Math.sin(x * .24 + fb(x, y) * 4) > .75 ? 14 : 0); return [30 + v, 58 + v, 44 + v]; });
  T('slime', (x, y) => { const v = nz(12) + fa(x, y) * 26; return [104 + v, 172 + v, 52 + v]; });
  C('mesh', g => { g.strokeStyle = '#b4b8ba'; g.lineWidth = 3; for (let k = 0; k <= 128; k += 16) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); } }, true);
  // 掛け布・案内
  const text = (g, s, x, y, px, col, w = 120) => { g.fillStyle = col; g.font = `bold ${px}px "Microsoft YaHei", "SimHei", "Noto Sans SC", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y, w); };
  C('banner', g => { g.fillStyle = '#e9d9d2'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#b3202c'; g.fillRect(0, 0, 128, 62); g.fillStyle = '#e4707a'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(R() * 128, R() * 56, 5 + R() * 8, 0, 7); g.fill(); } text(g, '特价', 64, 34, 40, '#fff6e4'); text(g, '本周', 64, 82, 26, '#a01c28'); g.fillStyle = '#24406e'; g.fillRect(0, 104, 128, 24); text(g, '造异商场', 64, 116, 18, '#f4f0e0'); });
  const sign = (n, s, sub, col) => C(n, g => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.strokeRect(4, 4, 120, 120); text(g, s, 64, 50, 34, '#f2f0e6', 112); text(g, sub, 64, 98, 20, '#f2f0e6', 112); });
  sign('sFood', '食品区', '←  FOOD', '#2b3c5c'); sign('sDaily', '日用品区', 'DAILY  →', '#2b3c5c'); sign('sHist', '历史区', 'HISTORY', '#5a3a22'); sign('sChem', '化学区', '禁止入内', '#8c1f1c'); sign('sTry', '免费试吃', '请随意', '#c0672a'); sign('sPhoto', '禁止拍照', '拍不到', '#5a3a22'); sign('sPlat', '白色车站', '← →', '#8f9496');
  // ---- 壁にはまる物 ----
  const onWall = (base, n, draw) => { ZHT[n] = withMip(canvasTex(ZHT[base].near, draw)); };
  const vent = wet => g => { g.fillStyle = '#4a4c4c'; g.fillRect(30, 62, 68, 58); g.fillStyle = '#0a0b0b'; g.fillRect(35, 67, 58, 48); g.fillStyle = '#7c8080'; for (let y = 70; y < 112; y += 8) g.fillRect(35, y, 58, 2.6); if (wet) { g.fillStyle = 'rgba(70,120,130,.75)'; g.fillRect(35, 94, 58, 21); g.fillStyle = 'rgba(50,84,92,.6)'; for (let k = 0; k < 8; k++) g.fillRect(34 + R() * 58, 116, 2 + R() * 3, 12); g.fillStyle = 'rgba(200,230,230,.6)'; g.fillRect(38, 95, 52, 1.4); } };
  onWall('wall', 'vent', vent(false)); onWall('wall', 'vent2', vent(true));
  onWall('wall', 'entry', g => { g.fillStyle = '#2e3032'; g.fillRect(4, 12, 120, 116); for (const x of [9, 66]) { g.fillStyle = '#e9efef'; g.fillRect(x, 28, 53, 98); g.fillStyle = 'rgba(160,176,180,.5)'; for (let k = 0; k < 5; k++) g.fillRect(x, 40 + k * 18 + R() * 8, 53, 5); } text(g, '出口', 64, 20, 13, '#8fe0a0'); });
  onWall('wall', 'half', g => { g.fillStyle = '#8a5f4a'; g.beginPath(); g.ellipse(64, 88, 40, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#6a4636'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(64, 88, 34 - k * 5, 25 - k * 4, 0, 0, 7); g.stroke(); } });
  // 壊れた部屋：見る人によって違う壁
  T('bk0', (x, y) => { const s = ((x >> 5) + (y >> 5)) & 1 ? ZHT.wall.near : null, i = y * TS + x, v = nz(16); return s ? [s.r[i], s.g[i], s.b[i]] : [198 + v, 200 + v, 200 + v]; });
  T('bk1', (x, y) => { const s = ZHT.f3.near, i = ((x * 1.4 & TM)) * TS + y, v = fb(x, y); return v > .2 ? [200 + nz(14), 202, 202] : [s.r[i], s.g[i], s.b[i]]; });
  T('bk2', (x, y) => { const q = Math.sin(x * .07 + Math.sin(y * .06) * 3), s = ZHT.floor.near, i = y * TS + x; return q > 0 ? [s.r[i] + 20, s.g[i] + 14, s.b[i] + 26] : [214 + nz(9), 150 + nz(9), 118 + nz(9)]; });
  T('whiteWall', (x, y) => { const v = nz(6) + fa(x, y) * 5, g = x % 32 < 1 || y % 21 < 1; return y > 120 ? [96 + v, 100 + v, 102 + v] : g ? [150, 154, 154] : [206 + v, 210 + v, 208 + v]; });
  T('whiteFloor', (x, y) => { const v = nz(8) + fa(x, y) * 6, g = x % 64 < 1 || y % 64 < 1; return g ? [92, 96, 96] : [150 + v, 154 + v, 152 + v]; });
  T('track', (x, y) => { if (Math.abs(y - 34) < 4 || Math.abs(y - 94) < 4) return [118 + nz(16), 116, 112]; const v = nz(20); return x % 32 < 12 ? [44 + v, 40 + v, 36 + v] : [26 + v, 26 + v, 26 + v]; });
  T('yellow', (x, y) => { const v = nz(12) + ((x % 16 - 8) ** 2 + (y % 16 - 8) ** 2 < 16 ? 22 : 0); return [172 + v, 146 + v, 44 + v]; });
  onWall('whiteWall', 'stairDn', g => { g.fillStyle = '#5a5e60'; g.fillRect(18, 18, 92, 110); for (let k = 0; k < 9; k++) { const s = 120 - k * 12; g.fillStyle = `rgb(${s},${s + 4},${s + 3})`; g.fillRect(24, 122 - k * 9, 80, 6); g.fillStyle = `rgb(${s * .5 | 0},${s * .53 | 0},${s * .53 | 0})`; g.fillRect(24, 116 - k * 9, 80, 6); } g.fillStyle = '#060807'; g.fillRect(24, 24, 80, 22); });
  onWall('whiteWall', 'stairUp', g => { g.fillStyle = '#5a5e60'; g.fillRect(18, 18, 92, 110); for (let k = 0; k < 11; k++) { const s = 70 + k * 12; g.fillStyle = `rgb(${s},${s + 4},${s + 3})`; g.fillRect(24, 120 - k * 8.6, 80, 8); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(24, 126 - k * 8.6, 80, 2.4); } });
  onWall('bk0', 'door', g => { g.fillStyle = '#8a8e90'; g.fillRect(26, 18, 76, 110); g.fillStyle = '#e8ecea'; g.fillRect(31, 23, 66, 105); g.fillStyle = '#9aa0a0'; g.fillRect(86, 74, 5, 10); });
  onWall('bk0', 'tear', g => { g.fillStyle = '#120e0c'; g.beginPath(); g.moveTo(58, 14); for (let k = 0; k < 9; k++) g.lineTo(72 + (k % 2) * 22 + R() * 8, 14 + k * 13); g.lineTo(60, 126); for (let k = 8; k > 0; k--) g.lineTo(26 + (k % 2) * 16 + R() * 8, 14 + k * 13); g.fill(); g.fillStyle = '#ffe9c2'; g.beginPath(); g.moveTo(60, 34); g.lineTo(76, 60); g.lineTo(66, 108); g.lineTo(50, 70); g.fill(); });

  // ---- 暗がりの笑顔：目と口だけが光る ----
  zhSmileTex = makeSprite((x, y) => { const e = s => ((x - 32 - s * 13) / 6) ** 2 + ((y - 20) / 4.4) ** 2 < 1, u = (x - 32) / 25, c = 34 + (1 - u * u) * 15, h = 6 * Math.sqrt(Math.max(0, 1 - u * u)); if (e(-1) || e(1)) return [255, 255, 244]; if (Math.abs(u) < 1 && Math.abs(y - c + 2) < h) return (x % 5 < 1 || Math.abs(y - c + 2) < .8) ? [70, 66, 58] : [250, 248, 226]; return null; });
  // 手の長い、人のような影（まっすぐ下がった 2 本の腕）
  zhLongTex = makeSprite((x, y) => { const d = Math.abs(x - 32); if (((x - 32) / 4) ** 2 + ((y - 7) / 5.4) ** 2 < 1) return [20, 20, 22]; if (y > 12 && y < 36 && d < 6.5 - (y - 12) * .08) return [20, 20, 22]; if (y >= 36 && d > .7 && d < 4.6) return [20, 20, 22]; if (y > 13 && y < 61 && d > 7.2 && d < 9.6) return [20, 20, 22]; if (y > 12 && y < 16 && d < 9) return [20, 20, 22]; return null; });
})();
