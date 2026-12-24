// ---------- Level 18（在りし日の思い出）の絵 ----------
// どれも部品（sbQuads）に貼る { near, far }。文字のある絵は、正しい向きで描く（un）。布・金物・木は Level 17 の絵を借りる
let S18 = null;
function l18Tex() {
  if (S18) return S18;
  const T = Object.assign({}, l17Tex().T), R = mulberry32(18018), fa = makeFbm(7), fb = makeFbm(5), nz = k => (R() - .5) * k, rr = (a, b) => a + R() * (b - a);
  const flat = (c, n = 6, m = 4) => makeTex((x, y) => { const v = fa(x, y) * m + nz(n); return c.map(q => q + v); });
  const tw = (n, base, f) => T[n] = withMip(canvasTex(base, g => { g.translate(TS, 0); g.scale(-1, 1); f(g); })), mk = (n, f) => T[n] = withMip(makeTex(f));
  const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, rrect = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const txt = (g, s, x, y, px, c, max = 120, sx = 1) => l20Text(g, [[s, x, y, px, c, max, sx, 'sans-serif']]);
  const CR = ['#d8463c', '#e9b534', '#3f8fd0', '#4fa857', '#e07fa8', '#f08a3c', '#7d5cc0'];
  // 子どものクレヨン画：太い線だけで描く
  const cray = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); };

  // ================= 壁・床 =================
  mk('back', (x, y) => { const v = fa(x, y) * 6 + nz(8) - (x % 64 < 3 ? 12 : 0); return [58 + v, 54 + v, 50 + v]; });            // 部屋の外側：むき出しの板
  mk('under', (x, y) => { const v = fb(x, y) * 16 + nz(10); return [50 + v, 44 + v, 40 + v]; });
  tw('kwall', flat([232, 220, 186]), g => { box(g, 0, 118, 128, 10, '#a9824e'); box(g, 0, 116, 128, 2, 'rgba(255,255,255,.4)'); });
  tw('kgreen', flat([58, 128, 62]), g => { box(g, 0, 118, 128, 10, '#a9824e'); });
  mk('kfloor', (x, y) => { const j = x % 32 < 1 || (y + (x >> 5) * 47) % 96 < 1 ? -30 : 0, v = Math.sin(x * .7 + fa(x, y) * 4) * 4 + nz(7) + ((x >> 5) * 37 % 5) * 4; return [196 + v + j, 156 + v + j, 104 + v + j]; });
  mk('kceil', (x, y) => { const j = x % 64 < 1 || y % 64 < 1 ? -26 : 0, v = nz(12); return [226 + v + j, 224 + v + j, 214 + v + j]; });
  tw('light', flat([250, 250, 244], 3, 1), g => { box(g, 0, 0, 128, 6, '#c8c8c0'); box(g, 0, 122, 128, 6, '#c8c8c0'); box(g, 0, 60, 128, 7, '#dcdcd4'); });
  tw('swall', flat([222, 218, 204]), g => { box(g, 0, 117, 128, 11, '#27467a'); box(g, 0, 115, 128, 2, 'rgba(255,255,255,.35)'); });
  mk('stile', (x, y) => { const v = nz(7) + fa(x, y) * 3 + (x % 64 < 1 || y % 64 < 1 ? -22 : 0); return [226 + v, 226 + v, 218 + v]; });
  mk('scheck', (x, y) => { const c = [[190, 48, 44], [36, 54, 104], [156, 198, 70], [226, 226, 218]][((x >> 5) + (y >> 5) * 2) & 3], v = nz(7) + (x % 32 < 1 || y % 32 < 1 ? -24 : 0); return c.map(q => q + v); });
  // 花柄の壁紙：大きな花を、ゆったり並べる
  tw('floral', flat([206, 188, 150], 7, 5), g => { for (const [x, y, c] of [[32, 30, '#a8604c'], [96, 62, '#8d7440'], [32, 94, '#a8604c'], [96, -2, '#8d7440'], [96, 126, '#8d7440']]) { cray(g, 'rgba(94,104,62,.7)', 4, [[x, y + 8], [x + 5, y + 26]]); for (let k = 0; k < 5; k++) disc(g, x + Math.cos(k * 1.257) * 8, y + Math.sin(k * 1.257) * 8, 6.5, c); disc(g, x, y, 5, '#e0c684'); } });
  mk('lwood', (x, y) => { const v = Math.sin(y * .5 + fa(x, y) * 5) * 7 + nz(8) - (y % 32 < 1 ? 34 : 0); return [124 + v, 80 + v, 48 + v]; });
  mk('rug', (x, y) => { const e = Math.min(x, y, 127 - x, 127 - y), u = Math.abs(x - 64) + Math.abs(y - 64), v = nz(16); return e < 8 ? [196 + v, 170 + v, 116 + v] : e < 14 ? [96 + v, 40 + v, 36 + v] : u < 30 ? [186 + v, 150 + v, 92 + v] : [140 + v, 58 + v, 48 + v]; });
  mk('tatami', (x, y) => { const v = Math.sin(y * 1.57) * 5 + nz(9) + fa(x, y) * 5, h = x < 5 || x > 122; return h ? [42 + v, 66 + v, 48 + v] : [186 + v, 178 + v, 116 + v]; });
  mk('sand', (x, y) => { const v = fb(x, y) * 10 + nz(18); return [198 + v, 172 + v, 126 + v]; });
  mk('grass', (x, y) => { const v = fb(x, y) * 14 + nz(26); return [92 + v, 134 + v, 62 + v]; });
  mk('leaf', (x, y) => { const v = fb(x * 2, y * 2) * 30 + nz(26); return [74 + v, 122 + v, 54 + v]; });
  mk('asph', (x, y) => { const v = fb(x, y) * 6 + nz(22); return [84 + v, 84 + v, 88 + v]; });
  mk('ptile', (x, y) => { const v = nz(7) + (x % 16 < 1 || y % 16 < 1 ? 26 : 0) + (((x >> 4) * 7 + (y >> 4) * 5) % 3) * 5; return [104 + v, 172 + v, 196 + v]; });
  mk('deck', (x, y) => { const v = nz(14) + fa(x, y) * 5 + (x % 64 < 2 || y % 64 < 2 ? -26 : 0); return [206 + v, 202 + v, 190 + v]; });
  mk('water', (x, y) => { const v = Math.sin((x + Math.sin(y * .1) * 9) * .147) * Math.sin((y + Math.sin(x * .098) * 12) * .147) * 24 + nz(4); return [96 + v, 178 + v, 206 + v]; });
  tw('hwall', flat([206, 218, 204]), g => { box(g, 0, 86, 128, 5, '#8b7a56'); box(g, 0, 91, 128, 37, 'rgba(96,140,122,.5)'); box(g, 0, 120, 128, 8, '#46594f'); });
  mk('lino', (x, y) => { const v = nz(8) + fb(x, y) * 5 + (x % 128 < 1 || y % 128 < 1 ? -24 : 0); return [150 + v, 164 + v, 150 + v]; });
  mk('ctile', (x, y) => { const v = nz(5) + (x % 32 < 2 || y % 32 < 2 ? -34 : 0); return [232 + v, 226 + v, 204 + v]; });
  tw('swood', flat([150, 108, 66], 10, 8), g => { for (let k = 0; k < 4; k++) box(g, k * 32, 0, 2, 128, 'rgba(50,28,12,.6)'); });

  // ================= 幼稚園 =================
  tw('welcome', flat([58, 120, 190], 5, 3), g => { box(g, 0, 0, 128, 5, '#f0d25a'); box(g, 0, 123, 128, 5, '#f0d25a'); [...'WELCOME'].forEach((c, i) => { const x = 12 + i * 17.3, y = 40 + (i % 2) * 5; rrect(g, x - 8, y - 14, 16, 28, 3, ['#fff', '#fff4c8'][i % 2]); txt(g, c, x, y, 21, CR[i], 14); }); for (let k = 0; k < 6; k++) { const x = 14 + k * 20; disc(g, x, 82, 7, '#f1cfae'); box(g, x - 8, 90, 16, 18, CR[(k + 2) % 7]); box(g, x - 8, 75, 16, 5, '#4a3222'); } });
  tw('rainbow', flat([244, 242, 232], 4, 2), g => { ['#d8463c', '#f08a3c', '#e9c834', '#4fa857', '#3f8fd0', '#7d5cc0'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); g.arc(64, 104, 56 - i * 7, Math.PI, 0); g.stroke(); }); for (const x of [20, 108]) for (const d of [-10, 0, 10]) disc(g, x + d, 104, 11, '#ffffff'); });
  tw('sun', flat([170, 210, 232], 4, 2), g => { disc(g, 64, 60, 26, '#f4c430'); for (let k = 0; k < 10; k++) { const a = k * .628; cray(g, '#f4a430', 7, [[64 + Math.cos(a) * 34, 60 + Math.sin(a) * 34], [64 + Math.cos(a) * 46, 60 + Math.sin(a) * 46]]); } disc(g, 55, 55, 3.5, '#333'); disc(g, 73, 55, 3.5, '#333'); g.strokeStyle = '#333'; g.lineWidth = 3; g.beginPath(); g.arc(64, 62, 12, .4, 2.7); g.stroke(); box(g, 0, 112, 128, 16, '#6aa850'); });
  // 子どもの絵：家と家族
  tw('draw', flat([246, 242, 228], 5, 2), g => { box(g, 0, 104, 128, 24, 'rgba(96,168,80,.8)'); cray(g, '#c0502f', 6, [[20, 62], [44, 34], [68, 62]]); cray(g, '#8a5a34', 5, [[24, 62], [24, 104], [64, 104], [64, 62], [24, 62]]); box(g, 38, 80, 13, 24, '#d89a4a'); [[84, 60, 11, '#3f8fd0'], [106, 66, 10, '#e07fa8'], [95, 84, 7, '#e9b534']].forEach(([x, y, r, c]) => { disc(g, x, y, r, '#f1cfae'); box(g, x - r, y + r, r * 2, 104 - y - r + 4, c); }); disc(g, 108, 22, 13, '#f0b030'); });
  tw('clock', flat([236, 232, 216], 3, 1), g => { disc(g, 64, 64, 58, '#40464e'); disc(g, 64, 64, 50, '#f6f3e6'); for (let k = 0; k < 12; k++) { const a = k * .5236; cray(g, '#333', 4, [[64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40], [64 + Math.cos(a) * 45, 64 + Math.sin(a) * 45]]); } cray(g, '#222', 6, [[64, 64], [82, 40]]); cray(g, '#222', 4, [[64, 64], [64, 26]]); });
  tw('bins', flat([196, 60, 50], 5, 3), g => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { box(g, 5 + i * 41, 5 + j * 41, 36, 36, '#5c1d18'); rrect(g, 8 + i * 41, 18 + j * 41, 30, 22, 3, CR[(i * 2 + j * 3) % 6]); box(g, 17 + i * 41, 22 + j * 41, 12, 4, 'rgba(255,255,255,.7)'); } });
  tw('crtOff', flat([206, 200, 182], 4, 3), g => { rrect(g, 12, 10, 104, 84, 9, '#20262a'); rrect(g, 17, 15, 94, 74, 12, '#39454a'); box(g, 26, 24, 22, 5, 'rgba(255,255,255,.35)'); box(g, 92, 106, 14, 7, '#6a6658'); disc(g, 80, 109, 3, '#4fa857'); });
  // ================= 学校・病院 =================
  tw('exit', flat([236, 240, 236], 3, 1), g => { box(g, 0, 30, 128, 68, '#1f8a4c'); txt(g, '非常口', 64, 66, 40, '#f6fff6', 120); });
  tw('sdoor', flat([46, 92, 146], 6, 4), g => { g.strokeStyle = '#1f4672'; g.lineWidth = 4; g.strokeRect(2, 2, 124, 124); box(g, 62, 0, 4, 128, '#1f4672'); for (const x of [18, 78]) { box(g, x, 18, 32, 46, '#1f3247'); box(g, x + 3, 21, 26, 40, '#b8ccd2'); } box(g, 48, 72, 10, 5, '#d8d8d0'); box(g, 70, 72, 10, 5, '#d8d8d0'); });
  tw('steel', makeTex((x, y) => { const v = Math.sin(x * 2.3) * 4 + nz(8); return [176 + v, 180 + v, 184 + v]; }), g => { box(g, 0, 0, 128, 3, 'rgba(255,255,255,.5)'); for (let k = 0; k < 7; k++) box(g, 26, 72 + k * 7, 76, 3, 'rgba(40,44,48,.6)'); });
  tw('eye', flat([248, 246, 236], 3, 1), g => { [['E', 24, 34], ['C  O', 48, 24], ['O  C  E', 68, 17], ['C  E  O  C', 85, 12], ['O  E  C  O  E', 99, 9]].forEach(([s, y, p]) => txt(g, s, 64, y, p, '#222')); g.strokeStyle = '#777'; g.lineWidth = 3; g.strokeRect(3, 3, 122, 122); });
  tw('hsign', flat([240, 242, 236], 3, 1), g => { box(g, 0, 0, 128, 128, '#e8efe8'); txt(g, '待合室', 64, 52, 38, '#2f5a4a'); txt(g, 'おしずかに', 64, 94, 20, '#4a4a44'); });
  tw('hdoor', flat([196, 204, 190], 5, 3), g => { g.strokeStyle = '#6a7466'; g.lineWidth = 4; g.strokeRect(2, 2, 124, 126); box(g, 40, 18, 48, 40, '#8da09a'); box(g, 104, 70, 8, 16, '#8b8f88'); });
  // ================= 家 =================
  // レースのカーテンごしの、明るい窓
  tw('lace', flat([255, 240, 206], 4, 3), g => { box(g, 0, 0, 128, 128, '#ffeebf'); box(g, 0, 74, 128, 54, 'rgba(190,176,116,.55)'); box(g, 60, 0, 8, 128, '#8a6a44'); box(g, 0, 58, 128, 7, '#8a6a44'); for (let k = 0; k < 8; k++) box(g, k * 16, 0, 8, 128, 'rgba(255,252,238,.5)'); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) disc(g, 16 + i * 32, 18 + j * 32, 6, 'rgba(255,255,250,.6)'); });
  tw('tv', flat([92, 62, 40], 7, 5), g => { rrect(g, 8, 12, 84, 92, 12, '#1a1816'); rrect(g, 13, 17, 74, 82, 14, '#4a4f4c'); disc(g, 108, 32, 11, '#c8b890'); disc(g, 108, 62, 11, '#c8b890'); box(g, 106, 23, 4, 10, '#4a3a26'); box(g, 106, 53, 4, 10, '#4a3a26'); for (let k = 0; k < 5; k++) box(g, 98, 82 + k * 6, 20, 3, '#2a1c10'); });
  for (let n = 0; n < 3; n++) mk('noise' + n, (x, y) => { const v = R() * 150 + 60 + Math.sin(y * .2 + n * 2) * 26; return [v * 1.02, v, v * .92]; });
  tw('shoji', flat([244, 236, 212], 4, 3), g => { for (let k = 0; k <= 4; k++) box(g, k * 31, 0, 5, 128, '#8a6238'); for (let k = 0; k <= 4; k++) box(g, 0, k * 31, 128, 4, '#8a6238'); });
  tw('poster', flat([40, 60, 120], 4, 2), g => { box(g, 0, 0, 128, 128, '#24386e'); for (let k = 0; k < 9; k++) disc(g, rr(8, 120), rr(8, 70), rr(1.5, 3), '#f4efc8'); disc(g, 88, 34, 16, '#f0dc9a'); rrect(g, 50, 44, 24, 54, 12, '#eee'); disc(g, 62, 62, 7, '#5a9ad0'); cray(g, '#d8463c', 8, [[50, 88], [38, 104]]); cray(g, '#d8463c', 8, [[74, 88], [86, 104]]); disc(g, 62, 108, 8, '#f0a030'); });
  tw('fridge', flat([232, 232, 224], 4, 2), g => { box(g, 0, 44, 128, 4, '#8a8a84'); box(g, 108, 14, 6, 24, '#a8a8a2'); box(g, 108, 56, 6, 40, '#a8a8a2'); box(g, 18, 58, 34, 28, '#f4e4a8'); box(g, 60, 62, 26, 34, '#f8f6ec'); disc(g, 72, 76, 8, '#f0a030'); disc(g, 35, 58, 4, '#d8463c'); disc(g, 73, 62, 4, '#3f8fd0'); });
  tw('cal', flat([246, 242, 230], 3, 1), g => { box(g, 0, 0, 128, 46, '#7fb2c8'); disc(g, 96, 20, 11, '#f4e08a'); box(g, 0, 34, 128, 12, '#5f9a58'); for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) box(g, 8 + i * 17, 56 + j * 14, 11, 8, i ? '#6a6a64' : '#c8504a'); disc(g, 81, 88, 9, 'rgba(216,70,60,.55)'); });
  tw('dusk', flat([240, 150, 80], 4, 3), g => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#c8788a'); q.addColorStop(.6, '#ffb45c'); q.addColorStop(1, '#ffdf9a'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); disc(g, 82, 84, 15, '#fff2c0'); box(g, 0, 104, 128, 24, '#6a3e36'); box(g, 60, 0, 7, 128, '#c8c4b8'); });
  tw('meal', flat([176, 124, 74], 7, 5), g => { for (const [x, y] of [[32, 32], [96, 32], [32, 96], [96, 96]]) { disc(g, x, y, 17, '#f4f0e4'); disc(g, x, y, 11, '#c8803c'); disc(g, x + 22, y + 10, 7, '#e8f0f0'); } disc(g, 64, 64, 15, '#8a3428'); disc(g, 64, 64, 11, '#e0a848'); });
  // ================= 駄菓子屋 =================
  tw('dsign', flat([120, 66, 36], 6, 5), g => { txt(g, 'だがし', 64, 66, 46, '#fff0c8'); });
  tw('dshelf', flat([124, 86, 52], 6, 4), g => { for (let j = 0; j < 4; j++) { box(g, 0, j * 32 + 27, 128, 5, '#6a4526'); for (let i = 0; i < 5; i++) { const c = CR[(i * 3 + j * 2) % 7]; rrect(g, 3 + i * 25, j * 32 + 6 + (i * j) % 3, 21, 21, 3, c); box(g, 6 + i * 25, j * 32 + 12, 15, 6, 'rgba(255,255,255,.75)'); } } });
  tw('dtop', flat([140, 100, 60], 6, 4), g => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { box(g, 2 + i * 32, 2 + j * 32, 28, 28, '#5e4024'); for (const [a, b] of [[8, 8], [20, 8], [8, 20], [20, 20]]) disc(g, 2 + i * 32 + a, 2 + j * 32 + b, 6, CR[(i + j * 3) % 7]); } });
  tw('ice', flat([232, 240, 244], 4, 2), g => { box(g, 0, 44, 128, 40, '#3f8fd0'); txt(g, 'アイス', 64, 64, 34, '#fff'); });
  // ================= 外 =================
  tw('plate', flat([240, 240, 232], 3, 1), g => { txt(g, '18-00', 64, 66, 44, '#2f6a44'); });
  tw('vend', flat([196, 40, 38], 5, 3), g => { box(g, 10, 12, 82, 64, '#eef4f4'); for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { rrect(g, 14 + i * 15, 16 + j * 30, 11, 21, 3, CR[(i * 2 + j) % 7]); box(g, 14 + i * 15, 39 + j * 30, 11, 4, '#444'); } box(g, 98, 30, 18, 26, '#ddd'); box(g, 16, 88, 72, 22, '#1e1e22'); });
  tw('fairS', flat([196, 52, 60], 4, 2), g => { txt(g, 'ゆうえんち', 64, 68, 50, '#fff0c0', 122, .5); });
  tw('fairT', flat([244, 236, 210], 3, 1), g => { txt(g, 'きっぷ', 64, 68, 64, '#b8342c', 122, .6); });
  // 門の向こう：青い空と、大きな観覧車
  tw('fairG', flat([150, 206, 226], 3, 2), g => { box(g, 0, 98, 128, 30, '#e2ded0'); disc(g, 26, 26, 11, '#fff'); disc(g, 40, 28, 13, '#fff'); g.strokeStyle = '#f4f4f0'; g.lineWidth = 5; g.beginPath(); g.arc(76, 58, 32, 0, 7); g.stroke(); g.lineWidth = 3; for (let k = 0; k < 4; k++) cray(g, '#e8e8e4', 3, [[76 + Math.cos(k * .785) * 32, 58 + Math.sin(k * .785) * 32], [76 - Math.cos(k * .785) * 32, 58 - Math.sin(k * .785) * 32]]); cray(g, '#c8d4d8', 6, [[58, 100], [76, 58], [94, 100]]); for (let k = 0; k < 8; k++) box(g, 76 + Math.cos(k * .785) * 32 - 5, 58 + Math.sin(k * .785) * 32 - 3, 10, 10, CR[k % 7]); });
  tw('photo', flat([246, 244, 236], 3, 1), g => { box(g, 10, 10, 108, 84, '#b89a68'); box(g, 10, 62, 108, 32, '#8a9a5a'); disc(g, 48, 50, 11, '#e8c8a4'); box(g, 36, 60, 24, 34, '#5f7fa8'); disc(g, 78, 56, 9, '#e8c8a4'); box(g, 68, 64, 20, 30, '#b86a60'); });
  tw('num18', flat([236, 236, 230], 3, 1), g => txt(g, '3', 64, 68, 96, '#2d4f76'));
  return S18 = T;
}
