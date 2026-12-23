// ---------- Level 8η（地下通路）の絵：白いパネルのトンネル・タイル・煉瓦・岩・いろいろな扉とマンホール ----------
const L8NT = {};
function l8nTex() {
  if (L8NT.mat) return L8NT;
  const T = L8NT, R = mulberry32(888), f = makeFbm(7), g = makeFbm(5), nz = k => (R() - .5) * k, W2 = (a, o = {}) => ({ w: withMip(a), fs: 1, ...o });
  const plain = (r, gg, b, a = 8, n = 12) => makeTex((x, y) => { const v = f(x, y) * a + nz(n); return [r + v, gg + v, b + v]; });
  const stain = (t, n, col = '60,48,30') => canvasTex(t, c => { for (let k = 0; k < n; k++) { const x = R() * 128, y = R() * 128, h = 14 + R() * 60, q = c.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, `rgba(${col},.32)`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x, y, 2 + R() * 7, h); } });
  const cracks = (t, n, col = 'rgba(20,18,16,.75)') => canvasTex(t, c => { c.strokeStyle = col; for (let k = 0; k < n; k++) { let x = R() * 128, y = R() * 128, a = R() * 6.3; c.lineWidth = .8 + R() * 1.4; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (R() - .5) * 1.5; x += Math.cos(a) * 8; y += Math.sin(a) * 8; c.lineTo(x, y); } c.stroke(); } });
  const tiles = (px, col, gr, vr) => makeTex((x, y) => { const e = x % px < 1 || y % px < 1, k = (((x / px) | 0) * 7 + ((y / px) | 0) * 13) % 5, v = (k - 2) * vr + f(x, y) * 3 + nz(6); return e ? gr.map(q => q + nz(10)) : col.map(q => q + v); });
  const brick = (col, gr) => makeTex((x, y) => { const r = (y / 11) | 0, X = (x + (r & 1) * 16) % 32, e = X < 1.5 || y % 11 < 1.4, k = ((r * 5 + (((x + (r & 1) * 16) / 32) | 0) * 3) % 7) - 3, v = k * 5 + f(x, y) * 9 + nz(18); return e ? gr.map(q => q + nz(12)) : col.map(q => q + v); });
  const conc = makeTex((x, y) => { const v = f(x, y) * 9 + nz(12), j = y % 64 < 1.5 || x < 1.5 ? -30 : 0, h = Math.hypot(x % 64 - 32, y % 64 - 32) < 2.4 ? -44 : 0; return [142 + v + j + h, 140 + v + j + h, 132 + v + j + h]; });
  const floorC = plain(116, 114, 108, 10, 18), wood = (a, dk) => makeTex((x, y) => { const b = (y / 16) | 0, e = y % 16 < 1.2 || (x + b * 37) % 128 < 1.2, v = Math.sin((x * .25 + f(x, y) * 3 + b * 9)) * 7 + nz(12) + ((b * 7) % 4) * 4; return e ? dk : a.map(q => q + v); });
  const rock = makeTex((x, y) => { const v = f(x, y) * 24 + nz(24), c = Math.abs(g(x, y)) < .06 ? -26 : 0; return [104 + v + c, 98 + v + c, 90 + v + c]; });
  const leafy = (base, n, cs, r0) => canvasTex(base, c => { for (let k = 0; k < n; k++) { c.fillStyle = cs[(R() * cs.length) | 0]; c.beginPath(); c.ellipse(R() * 128, R() * 128, r0 + R() * 3, r0 * .6 + R(), R() * 3, 0, 7); c.fill(); } });
  const stone = makeTex((x, y) => { const r = (y / 32) | 0, X = (x + (r & 1) * 32) % 64, e = X < 2.4 || y % 32 < 2.4, v = f(x, y) * 14 + nz(20); return e ? [52, 50, 46] : [124 + v, 120 + v, 110 + v]; });
  const mv = makeFbm(4), marble = makeTex((x, y) => { const m = Math.abs(Math.sin((x + y * 2) * .0491 + mv(x, y) * 1.1)), v = m < .16 ? -46 * (1 - m / .16) : m * 5, e = x % 64 < 1 || y % 64 < 1 ? -40 : 0; return [226 + v + e + nz(4), 224 + v + e + nz(4), 218 + v + e + nz(4)]; });
  const M = T.mat = [];
  M[0] = { w: withMip(stain(plain(206, 204, 196, 4, 7), 2)), f: withMip(plain(74, 74, 73, 4, 9)), fs: 1, panel: true, lamp: true, ref: .34 };                         // 白いパネルのトンネル
  M[1] = { w: withMip(stain(tiles(16, [204, 204, 194], [150, 146, 132], 3), 5)), f: withMip(tiles(32, [138, 122, 100], [84, 74, 62], 7)), fs: 1, lamp: true, ref: .13 };   // タイル張りの地下道
  M[2] = { w: withMip(stain(conc, 9)), f: withMip(floorC), fs: 1, lamp: false };                                                                                        // コンクリートの廊下
  M[3] = { w: withMip(stain(brick([112, 74, 58], [66, 60, 52]), 6, '20,26,16')), f: withMip(plain(82, 80, 72, 12, 18)), fs: 1, ws: 1.8, ref: .1 };                                    // 下水道
  M[4] = { w: withMip(rock), f: withMip(plain(92, 84, 74, 16, 26)), fs: 1 };                                                                                           // 洞窟
  M[5] = { w: withMip(stain(makeTex((x, y) => { const v = f(x, y) * 9 + nz(12), j = x % 64 < 3 ? -34 : 0; return [116 + v + j, 114 + v + j, 108 + v + j]; }), 10)), f: withMip(makeTex((x, y) => { const v = f(x * 3, y * 3) * 18 + nz(60); return [92 + v, 84 + v, 76 + v]; })), fs: 1 };   // 地下鉄
  M[6] = { w: withMip(marble), f: withMip(marble), fs: 1, ref: .26 };
  M[7] = { w: withMip(tiles(16, [218, 182, 62], [150, 122, 44], 5)), f: withMip(tiles(16, [204, 170, 60], [140, 114, 44], 5)), fs: 1, ref: .12 };
  M[8] = { w: withMip(plain(206, 194, 168, 4, 8)), f: withMip(wood([146, 98, 58], [76, 48, 28])), fs: 1, turn: true, ref: .1 };
  M[9] = { w: withMip(cracks(conc, 9)), f: withMip(cracks(floorC, 10)), fs: 1 };
  M[10] = { w: withMip(stain(plain(120, 112, 92, 14, 18), 14)), f: withMip(cracks(wood([84, 70, 50], [30, 24, 18]), 7)), fs: 1, turn: true };
  M[11] = { w: withMip(stone), f: withMip(stone), fs: 1 };
  M[12] = { w: withMip(leafy(stain(conc, 8, '30,60,20'), 150, ['#3c6a2c', '#4f8038', '#2c5222', '#6a9444'], 3)), f: withMip(leafy(floorC, 40, ['#3c6a2c', '#4f8038', '#2c5222'], 2.4)), fs: 1 };
  M[13] = { w: withMip(stain(conc, 4)), f: withMip(leafy(floorC, 90, ['#b8462a', '#d8782c', '#d8a83a', '#8e2e22'], 2.6)), fs: 1 };
  M[14] = { w: withMip(plain(222, 222, 216, 3, 5)), f: withMip(canvasTex(plain(168, 168, 164, 4, 8), c => { c.fillStyle = 'rgba(250,250,240,.85)'; c.beginPath(); c.moveTo(64, 34); c.lineTo(84, 60); c.lineTo(70, 60); c.lineTo(70, 94); c.lineTo(58, 94); c.lineTo(58, 60); c.lineTo(44, 60); c.fill(); })), fs: 1, lamp: true, ref: .16 };   // 店へ続く、白い通路
  M[15] = { w: withMip(plain(226, 184, 194, 4, 7)), f: withMip(tiles(32, [216, 196, 186], [170, 140, 140], 5)), fs: 1, lamp: true, ref: .12 };                                    // 甘い香り
  M[16] = { w: withMip(stain(canvasTex(conc, c => { c.fillStyle = 'rgba(214,176,40,.8)'; c.fillRect(0, 70, 128, 8); }), 6)), f: withMip(canvasTex(floorC, c => { c.fillStyle = 'rgba(224,224,214,.75)'; c.fillRect(0, 60, 128, 7); })), fs: 1 };   // 駐車場

  // ---- 扉 ----
  const wash = c => { for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(20,16,10,${.05 + R() * .12})`; c.fillRect(R() * 128, 60 + R() * 60, 3 + R() * 14, 80); } };
  const door = T.door = (o = {}) => l53Draw(o.base || l53Flat(...(o.c || [120, 124, 122]), 8), c => {
    c.strokeStyle = o.line || 'rgba(0,0,0,.45)'; c.lineWidth = 4; c.strokeRect(2, 2, 124, 124); if (!o.flat) { c.lineWidth = 2; c.strokeRect(20, 14, 88, 44); c.strokeRect(20, 70, 88, 46); }
    c.fillStyle = o.knob || '#c8c0a0'; c.fillRect(104, 62, 12, 5); if (o.draw) o.draw(c); if (o.sign) { c.fillStyle = o.sbg || '#ece6d2'; c.fillRect(14, 18, 100, 28); l20Text(c, [[o.sign, 64, 33, 22, o.sc || '#2a2a2a', 94, o.sx || .8]]); } if (o.old) wash(c);
  }, o.em);
  T.doors = {
    marble: door({ base: marble, flat: true, knob: '#c8a040' }), old: door({ c: [104, 92, 76], old: true }), pink: door({ c: [232, 140, 176] }),
    moss: door({ base: leafy(stone, 90, ['#3f6030', '#53783a', '#2f4a26'], 3), flat: true, knob: '#555' }), board: door({ c: [86, 104, 116], sign: '関係者以外 立入可', sx: .62 }),
    myst: door({ c: [38, 26, 66], flat: true, draw: c => { c.strokeStyle = '#a890f0'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(64, 58, 12 + k * 9, k, k + 4.4); c.stroke(); } }, em: (x, y, r) => r > 110 ? 190 : 0 }),
    audio: door({ c: [70, 62, 58], sign: 'オーディオルーム', sx: .6 }), stone: door({ base: stone, flat: true, knob: '#444' }), ship: door({ c: [30, 44, 60], flat: true, draw: c => { c.strokeStyle = '#6ff0ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(26, 52); c.lineTo(102, 52); c.lineTo(88, 72); c.lineTo(40, 72); c.closePath(); c.moveTo(62, 50); c.lineTo(62, 18); c.lineTo(90, 46); c.lineTo(62, 46); c.stroke(); }, em: (x, y, r, gg) => gg > 150 ? 230 : 0 }),
    gold: door({ c: [222, 176, 62], line: '#8a6412', knob: '#fff0b0', em: () => 46 }), mold: door({ base: leafy(wood([96, 76, 52], [40, 30, 20]), 60, ['rgba(60,74,44,.6)', 'rgba(30,38,26,.6)'], 3), old: true }),
    purple: door({ c: [112, 58, 150] }), salt: door({ base: makeTex((x, y) => { const v = Math.abs(f(x, y)) * 16 + nz(34); return [226 + v * .6, 222 + v * .6, 216 + v * .6]; }), flat: true, knob: '#d8d4cc', line: 'rgba(160,156,150,.8)' }),
    hatch: l53Draw(l53Flat(176, 176, 168, 6), c => { c.strokeStyle = '#6a6a64'; c.lineWidth = 4; c.strokeRect(6, 6, 116, 116); c.fillStyle = '#555'; c.fillRect(56, 104, 16, 8); l20Text(c, [['点 検 口', 64, 56, 26, '#444', 100, .9]]); }),
    lift: l53Draw(makeTex((x, y) => { const v = Math.sin(x * 2.1) * 4 + nz(8); return [150 + v, 152 + v, 152 + v]; }), c => { c.fillStyle = '#2a2a2a'; c.fillRect(63, 0, 2, 128); c.fillRect(0, 0, 3, 128); c.fillRect(125, 0, 3, 128); }),
    thin: l53Draw(conc, c => { const q = c.createRadialGradient(64, 60, 6, 64, 60, 62); q.addColorStop(0, 'rgba(226,206,120,.9)'); q.addColorStop(.6, 'rgba(180,160,90,.55)'); q.addColorStop(1, 'rgba(140,130,100,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }),
  };
  // ---- 案内板・貼り紙 ----
  T.sign = (s, o = {}) => l53Draw(l53Flat(...(o.bg || [236, 236, 226]), 3), c => { if (o.bar) { c.fillStyle = o.bar; c.fillRect(0, 100, 128, 28); } l20Text(c, [[s, 64, o.bar ? 50 : 66, 62, o.c || '#20242a', 122, o.sx || .34]]); }, (x, y, r, gg, b) => o.dim ? 0 : (r + gg + b) / 3 * .85);
  T.lost = [['作業着', '青い帽子'], ['二人組', '黄色い鞄'], ['背の高い人', '左足に包帯']].map(q => l53Draw(l53Flat(226, 218, 196, 6), c => { l20Text(c, [['行方不明', 64, 20, 24, '#a02c24', 116, .9], [q[0], 64, 92, 18, '#333', 112, .9], [q[1], 64, 114, 18, '#333', 112, .9]]); c.fillStyle = '#8a8478'; c.fillRect(40, 36, 48, 44); c.fillStyle = '#5a564e'; c.beginPath(); c.arc(64, 54, 10, 0, 7); c.fill(); c.fillRect(48, 66, 32, 14); }));
  T.map = l53Draw(l53Flat(44, 60, 52, 6), c => { c.strokeStyle = '#d8dcd0'; c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(12, k * 21); c.lineTo(116, k * 21 + (R() - .5) * 8); c.stroke(); c.beginPath(); c.moveTo(k * 21, 12); c.lineTo(k * 21 + (R() - .5) * 8, 116); c.stroke(); } c.strokeStyle = '#e8a04a'; c.beginPath(); c.arc(64, 62, 9, 0, 7); c.stroke(); l20Text(c, [['ココ', 84, 50, 15, '#e8a04a', 40, 1]]); });
  // 水の染み出した壁：上の割れ目から、濡れた跡が広がって下りる。きれいな壁は透き通った照り、汚れた壁は黒いぬめり
  const wetT = (base, clean) => l53Draw(base, c => { const col = clean ? '96,112,116' : '34,38,20'; for (let k = 0; k < 16; k++) { const x = 18 + R() * 92, w = 5 + R() * 15, h = 50 + R() * 78, q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, `rgba(${col},${clean ? .2 : .34})`); q.addColorStop(.75, `rgba(${col},${clean ? .14 : .26})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - w / 2, 0, w, h); }
    if (clean) for (let k = 0; k < 11; k++) { c.fillStyle = `rgba(240,250,252,${.22 + R() * .3})`; c.fillRect(20 + R() * 88, R() * 50, 1 + R(), 20 + R() * 60); } else for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(20,24,12,${.2 + R() * .35})`; c.beginPath(); c.arc(16 + R() * 96, 128 - R() * R() * 120, 1 + R() * 5, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(30,28,24,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(10, 5); for (let x = 20; x < 122; x += 10) c.lineTo(x, 3 + R() * 7); c.stroke(); });
  const tileT = tiles(16, [204, 204, 194], [150, 146, 132], 3); T.wet = { t1: wetT(tileT, true), t0: wetT(tileT, false), c1: wetT(conc, true), c0: wetT(conc, false) };
  T.cloth = [[92, 110, 84], [120, 92, 64], [84, 96, 120]].map(c => plain(...c, 10, 18)); T.box = wood([150, 116, 72], [84, 62, 38]); T.steel = plain(128, 130, 130, 6, 10); T.conc = conc; T.wood = wood([146, 104, 64], [70, 46, 28]); T.stoneT = stone; T.floorC = floorC;
  return T;
}
