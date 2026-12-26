// ---------- Level Fun（=)）の地形 ----------
// ・黄色い壁の小さなパーティー会場が、数えきれないほどつながっている。壁には子どもの絵、床は赤いじゅうたんに道の模様
// ・テーブル・ケーキ・風船・三角旗・ベンチ・壁の灯りは、すべて立体の部品（w.parts）
// ・長いテーブル（w.tables）は布が床まで垂れていて、下に隠れられる（js/game/levelfun.js）
// ・道の模様がずれた床（w.thin）が 2 か所。そこだけ床が薄く、踏み抜くと外れ落ちる。行き先の階層があるものだけ置く
// ・壁の絵は、このゲームのために描いた物だけ。ほかの作品のキャラクターは描かない
const PF = { NX: 7, NY: 6, TILE: 14 };
let PFT = null;
function pfTex() {
  if (PFT) return PFT;
  const T = PFT = {}, R = mulberry32(283), nz = k => (R() - .5) * k, fa = makeFbm(7), fb = makeFbm(6), H0 = TS - PF.TILE;
  // 横に n 枚つづきの絵。mirror：壁に貼る絵は左右が逆になるので、先に裏返しておく
  const wide = (n, m, draw, mirror, ns = 5) => {
    const c = document.createElement('canvas'); c.width = TS * n; c.height = TS * m; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = g.lineJoin = 'round'; draw(g); const out = [];
    for (let q = 0; q < m; q++) for (let p = 0; p < n; p++) { const d = g.getImageData(p * TS, q * TS, TS, TS).data; out.push(withMip(makeTex((x, y) => { const i = (y * TS + (mirror ? TS - 1 - x : x)) * 4, v = nz(ns) + fa(x, y) * ns * .35; return [d[i] + v, d[i + 1] + v, d[i + 2] + v]; }))); }
    return out;
  };
  const base = (g, W3) => {
    g.fillStyle = '#e8c23c'; g.fillRect(0, 0, W3, TS); g.fillStyle = '#dfb634'; for (let x = 0; x < W3; x += 32) g.fillRect(x, 0, 1, H0);
    g.fillStyle = '#e9e4d2'; g.fillRect(0, H0, W3, PF.TILE); g.fillStyle = '#b9b29c'; g.fillRect(0, H0, W3, 1); for (let x = 0; x < W3; x += 16) g.fillRect(x, H0, 1, PF.TILE); g.fillStyle = 'rgba(80,60,20,.18)'; g.fillRect(0, H0 + 1, W3, 2);
  };
  const INK = '#2c3a78', ell = (g, x, y, a, b, c, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 6.3); if (c) { g.fillStyle = c; g.fill(); } g.stroke(); }, dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); };
  const face = (g, x, y, s) => { dot(g, x - s * .36, y - s * .1, s * .11, INK); dot(g, x + s * .36, y - s * .1, s * .11, INK); g.beginPath(); g.arc(x, y + s * .05, s * .42, .35, 2.8); g.stroke(); };
  const poly = (g, P, c) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } g.stroke(); };
  const word = (g, s, x, y, z, c) => { g.font = `900 ${z}px "Arial Rounded MT Bold","Segoe UI",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...s].forEach((h, i) => { g.save(); g.translate(x + (i - (s.length - 1) / 2) * z * .74, y + (i % 2 ? 4 : -3)); g.rotate((i % 2 ? .1 : -.08)); g.lineWidth = z * .16; g.strokeStyle = '#fff6da'; g.strokeText(h, 0, 0); g.fillStyle = c[i % c.length]; g.fillText(h, 0, 0); g.restore(); }); };
  const COL = ['#d8402e', '#3b7fd0', '#3f9e58', '#e87fae', '#7d58b8', '#ef8a2c'];
  const art = [
    // 雲の車が、丘を越えていく
    g => { ell(g, 80, 128, 120, 36, '#58a860'); ell(g, 300, 132, 130, 44, '#6cba62'); g.fillStyle = '#58606c'; g.fillRect(0, 98, 384, 12); g.fillStyle = '#f4efd8'; for (let x = 6; x < 384; x += 26) g.fillRect(x, 103, 13, 2); for (const [x, c, s] of [[96, '#f6f4ee', 1], [258, '#a9d6ee', .85]]) { g.save(); g.translate(x, 80); g.scale(s, s); for (const [a, b, r] of [[-28, 0, 16], [-8, -14, 19], [16, -9, 17], [32, 2, 13]]) { ell(g, a, b, r, r, c); } g.fillStyle = c; g.fillRect(-34, -8, 70, 18); face(g, 6, -6, 17); ell(g, -20, 18, 9, 9, '#333a44'); ell(g, 22, 18, 9, 9, '#333a44'); dot(g, -20, 18, 3, '#fff'); dot(g, 22, 18, 3, '#fff'); g.restore(); } dot(g, 350, 24, 14, '#ef8a2c'); },
    // ロケットと、笑う星
    g => { g.save(); g.translate(190, 58); g.rotate(.5); poly(g, [[-16, 34], [-32, 48], [-16, 14]], '#d8402e'); poly(g, [[16, 34], [32, 48], [16, 14]], '#d8402e'); poly(g, [[-9, 38], [0, 62], [9, 38]], '#ef8a2c'); g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(26, -10, 16, 38); g.lineTo(-16, 38); g.quadraticCurveTo(-26, -10, 0, -46); g.fillStyle = '#eef0f0'; g.fill(); g.stroke(); ell(g, 0, -4, 10, 10, '#7cc0ea'); g.restore(); ell(g, 60, 42, 24, 24, '#7d58b8'); g.beginPath(); g.ellipse(60, 42, 38, 9, -.3, 0, 6.3); g.stroke(); face(g, 60, 42, 20); for (const [x, y, s, c] of [[318, 40, 25, '#fff0a0'], [118, 88, 12, '#e87fae'], [270, 92, 13, '#7cc0ea'], [360, 86, 11, '#fff0a0'], [20, 92, 11, '#fff0a0']]) { poly(g, Array.from({ length: 10 }, (_, i) => { const a = i * .6283 - 1.571, r = i % 2 ? s * .5 : s; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), c); if (s > 20) face(g, x, y + 2, 14); } },
    // 大きな魚と、泡
    g => { for (let k = 0; k < 4; k++) { g.strokeStyle = '#3b7fd0'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= 384; x += 8) g.lineTo(x, 96 + k * 6 + Math.sin(x * .07 + k) * 4); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 3; poly(g, [[262, 52], [304, 28], [296, 54], [306, 82]], '#ef8a2c'); ell(g, 200, 54, 70, 34, '#ef8a2c'); g.strokeStyle = '#fff0c8'; g.lineWidth = 7; for (const x of [200, 232]) { g.beginPath(); g.moveTo(x, 26); g.quadraticCurveTo(x + 12, 54, x, 82); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 3; face(g, 156, 52, 26); for (const [x, y, r] of [[106, 40, 8], [92, 22, 5], [112, 18, 4], [336, 34, 9], [352, 60, 5]]) ell(g, x, y, r, r, '#cfeaf6'); ell(g, 44, 58, 24, 14, '#e87fae'); poly(g, [[22, 58], [6, 46], [6, 70]], '#e87fae'); dot(g, 56, 54, 3, INK); },
    // 太陽と、花
    g => { for (let k = 0; k < 14; k++) { const a = k * .449; g.lineWidth = 6; g.strokeStyle = '#ef8a2c'; g.beginPath(); g.moveTo(192 + Math.cos(a) * 40, 52 + Math.sin(a) * 40); g.lineTo(192 + Math.cos(a) * 54, 52 + Math.sin(a) * 54); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 3; ell(g, 192, 52, 34, 34, '#fff0a0'); face(g, 192, 52, 28); [40, 96, 290, 344].forEach((x, k) => { const y = 54 + k % 2 * 14; g.strokeStyle = '#3f9e58'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, 90, x, H0); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; for (let q = 0; q < 6; q++) ell(g, x + Math.cos(q * 1.047) * 13, y + Math.sin(q * 1.047) * 13, 8, 8, COL[(k + 1) % 5]); ell(g, x, y, 10, 10, '#fff0a0'); face(g, x, y, 8); }); },
    // FUN =)
    g => { word(g, 'FUN', 138, 56, 74, COL); g.strokeStyle = '#d8402e'; g.lineWidth = 9; g.beginPath(); g.moveTo(286, 34); g.lineTo(286, 52); g.moveTo(320, 34); g.lineTo(320, 52); g.stroke(); g.beginPath(); g.arc(303, 58, 30, .3, 2.84); g.stroke(); for (let k = 0; k < 40; k++) dot(g, l2Hash(k, 1, 5) * 384, l2Hash(k, 2, 5) * 108, 2.4, COL[k % 6]); },
    // 手をつないだ、棒の人たち。全員が笑っている
    g => { for (let k = 0; k < 7; k++) { const x = 28 + k * 55, c = COL[k % 6]; g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); g.moveTo(x, 54); g.lineTo(x, 82); g.lineTo(x - 11, 108); g.moveTo(x, 82); g.lineTo(x + 11, 108); g.moveTo(x - 27, 72); g.lineTo(x, 60); g.lineTo(x + 28, 72); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5; ell(g, x, 36, 17, 17, '#f6d95a'); face(g, x, 36, 14); } },
    // 誕生日のケーキと、風船
    g => { poly(g, [[132, 108], [132, 74], [252, 74], [252, 108]], '#f4e3c4'); poly(g, [[152, 74], [152, 48], [232, 48], [232, 74]], '#e87fae'); g.fillStyle = '#fff'; for (let x = 136; x < 250; x += 15) { g.beginPath(); g.arc(x + 6, 76, 8, 0, 3.15); g.fill(); } for (let k = 0; k < 4; k++) { poly(g, [[162 + k * 18, 48], [162 + k * 18, 30], [167 + k * 18, 30], [167 + k * 18, 48]], COL[k]); ell(g, 164.5 + k * 18, 23, 3, 6, '#ef8a2c'); } for (const [x, y, c] of [[36, 36, 0], [72, 52, 1], [100, 28, 2], [292, 32, 4], [326, 54, 5], [360, 30, 1]]) { g.beginPath(); g.moveTo(x, y + 20); g.quadraticCurveTo(x + 8, y + 40, x - 2, H0); g.stroke(); ell(g, x, y, 15, 19, COL[c]); } },
  ];
  T.murals = art.map(f => wide(3, 1, g => { base(g, TS * 3); g.save(); g.beginPath(); g.rect(0, 0, TS * 3, H0); g.clip(); g.strokeStyle = INK; g.lineWidth = 3; f(g); g.restore(); }, true));
  const one = f => wide(1, 1, g => { base(g, TS); g.save(); g.beginPath(); g.rect(0, 0, TS, H0); g.clip(); f(g); g.restore(); }, true)[0];
  T.walls = [one(() => { }), one(g => { for (let k = 0; k < 26; k++) dot(g, l2Hash(k, 3, 9) * TS, l2Hash(k, 4, 9) * H0, 2.6, COL[k % 6]); }), one(g => { [[34, 66, 0], [86, 44, 1], [70, 88, 2]].forEach(([x, y, c], k) => { g.save(); g.translate(x, y); g.rotate(k * .5 - .4); dot(g, 0, 0, 9, COL[c]); g.strokeStyle = COL[c]; g.lineWidth = 5; for (let q = 0; q < 5; q++) { const a = -2.7 + q * .52; g.beginPath(); g.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); g.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); g.stroke(); } g.restore(); }); })];
  T.smile = one(g => { const c = '#b81e18'; g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); g.moveTo(46, 30); g.lineTo(46, 54); g.moveTo(82, 30); g.lineTo(82, 54); g.stroke(); g.beginPath(); g.arc(64, 58, 34, .25, 2.9); g.stroke(); g.lineWidth = 2.5; for (const [x, y, h] of [[46, 54, 22], [82, 54, 14], [58, 92, 18], [88, 80, 26]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke(); } });
  // 床：道の模様のじゅうたん（2×2 マスで 1 組）
  const carpet = g => {
    g.fillStyle = '#b22a24'; g.fillRect(0, 0, 256, 256); const way = f => { for (const [w, c] of [[40, '#e8dcb8'], [35, '#4a4c56']]) { g.lineWidth = w; g.strokeStyle = c; f(); } g.lineWidth = 3; g.strokeStyle = '#f0d060'; g.setLineDash([12, 11]); f(); g.setLineDash([]); };
    for (const [x, y, w, h, c] of [[10, 10, 68, 66, '#3b7a46'], [178, 12, 66, 62, '#c98a2c'], [12, 182, 66, 62, '#3462a4'], [182, 184, 62, 58, '#3b7a46']]) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); }
    way(() => { g.beginPath(); g.moveTo(-9, 128); g.lineTo(265, 128); g.stroke(); }); way(() => { g.beginPath(); g.moveTo(128, -9); g.lineTo(128, 265); g.stroke(); }); g.fillStyle = '#4a4c56'; g.fillRect(111, 111, 34, 34); g.fillStyle = '#e8e2cc'; for (const [x, y] of [[88, 0], [160, 0]]) for (let k = 0; k < 4; k++) g.fillRect(x, 114 + k * 8, 9, 4);
    for (const [x, y, c] of [[34, 40, '#e4c23c'], [206, 40, '#d8d2c0'], [40, 210, '#e4c23c'], [212, 214, '#d87a9c']]) { g.fillStyle = c; g.fillRect(x - 11, y - 6, 22, 14); g.beginPath(); g.moveTo(x - 15, y - 6); g.lineTo(x, y - 19); g.lineTo(x + 15, y - 6); g.fill(); g.fillStyle = '#3a3030'; g.fillRect(x - 3, y, 6, 8); }
  };
  T.floors = wide(2, 2, carpet, false, 15);
  // 模様のずれた、薄い床。道が途中で切れて、すきまから暗い下が見える
  T.floors.push(wide(1, 1, g => { for (let k = 0; k < 9; k++) { g.save(); g.beginPath(); g.rect(0, k * 14.3, 128, 14.4); g.clip(); g.translate(-20 - l2Hash(k, 2, 6) * 110, -k * 9 - 20); carpet(g); g.restore(); } g.fillStyle = 'rgba(10,6,12,.9)'; for (let k = 1; k < 9; k++) g.fillRect(l2Hash(k, 7, 6) * 40, k * 14.3 - 1, 60 + l2Hash(k, 8, 6) * 30, 2.4); }, false, 22)[0]);
  T.ceil = withMip(makeTex((x, y) => { const u = x % 64, v = y % 64, e = u < 2 || v < 2, s = fb(x, y) * 5; return e ? [176, 172, 158] : [226 + s + nz(9), 222 + s + nz(9), 206 + s + nz(9)]; }));
  T.light = withMip(makeTex((x, y) => { const e = Math.min(x - 34, 93 - x, y - 4, 123 - y); if (e < 0) { const c = x % 64 < 2 || y % 64 < 2; return c ? [176, 172, 158] : [226, 222, 206]; } return e < 3 ? [190, 188, 176] : Math.abs(x - 52) < 5 || Math.abs(x - 76) < 5 ? [255, 255, 250] : [250, 246, 226]; }));
  T.dead = withMip(makeTex((x, y) => { const e = Math.min(x - 34, 93 - x, y - 4, 123 - y); if (e < 0) { const c = x % 64 < 2 || y % 64 < 2; return c ? [176, 172, 158] : [226, 222, 206]; } return e < 3 ? [170, 168, 156] : [130, 126, 112]; }));
  const flat = (r, g, b, n = 8) => withMip(makeTex((x, y) => { const v = fa(x, y) * n * .5 + nz(n); return [r + v, g + v, b + v]; }));
  T.white = flat(214, 212, 206, 5); T.cloth = withMip(makeTex((x, y) => { const v = Math.sin(x * .39) * 11 + nz(6); return [206 + v, 206 + v, 206 + v]; })); T.wall = flat(232, 194, 60, 6); T.wood = withMip(makeTex((x, y) => { const v = Math.sin(y * .5 + fb(x, y) * 2) * 9 + nz(8); return [206 + v, 178 + v, 132 + v]; }));
  T.sponge = flat(212, 190, 150, 26); T.body = withMip(makeTex((x, y) => { const v = fb(x, y) * 5 + nz(3); return [212 + v, 206 + v, 196 + v]; }));
  // Partygoer の体：くすんだ黄色の布のような肌に、赤い汚れ。顔は、赤い塗料をこすりつけて描いてある
  { const skin = () => withMip(makeTex((x, y) => { const v = fb(x, y) * 13 + fa(x, y) * 6 + nz(8); return [204 + v, 170 + v, 40 + v * .5]; })), blot = L => { const M = new Float32Array(TS * TS); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { let m = 0; for (const [u, v, a, b, k] of L) { let dx = Math.abs(x / TS - u); dx = Math.min(dx, 1 - dx); const d = Math.hypot(dx / a, (y / TS - v) / b) + fb(x, y) * .32 + fa(x, y) * .16; m = Math.max(m, k * Math.max(0, Math.min(1, (1.15 - d) * 1.5))); } M[y * TS + x] = Math.min(.9, m); } return M; };
    T.goer = bloodTex(skin(), blot([[.09, .5, .09, .055, .8], [.055, .57, .05, .06, .6], [.93, .36, .05, .035, .45], [.5, .6, .12, .08, .7], [.72, .42, .06, .06, .6], [.95, .72, .04, .035, .5]]), 2, .95);
    const c = document.createElement('canvas'); c.width = c.height = TS; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, TS, TS); g.lineCap = 'round'; g.strokeStyle = g.fillStyle = g.shadowColor = '#fff'; g.shadowBlur = 7;
    for (const x of [48, 80]) { g.beginPath(); g.ellipse(x, 39, 6, 13, 0, 0, 6.3); g.fill(); } g.beginPath(); g.moveTo(27, 66); g.quadraticCurveTo(64, 84, 101, 66); g.quadraticCurveTo(94, 98, 64, 99); g.quadraticCurveTo(34, 98, 27, 66); g.fill(); g.globalAlpha = .28; g.lineWidth = 5; for (const [x, y, u, v] of [[98, 64, 109, 54], [30, 64, 20, 57], [50, 52, 48, 63], [82, 52, 85, 65], [58, 98, 55, 112], [76, 96, 80, 106]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); }
    const D = g.getImageData(0, 0, TS, TS).data, M = new Float32Array(TS * TS); for (let i = 0; i < M.length; i++) M[i] = Math.min(.96, D[i * 4] / 255 * (1 + fa(i % TS, i / TS | 0) * .22)); const f = skin(), n = f.near, r = [126, 22, 14]; T.goerF = bloodTex(f, M, 2, .85); T.goerN = { near: {}, far: {} }; ['r', 'g', 'b'].forEach((h, q) => { T.goerN.near[h] = n[h].slice(); for (let i = 0; i < M.length; i++) T.goerN.near[h][i] = n[h][i] * (1 - M[i]) + r[q] * M[i]; }); T.goerN = withMip(T.goerN.near); }
  { const M = new Float32Array(TS * TS); for (let i = 0; i < M.length; i++) M[i] = Math.max(0, Math.min(.92, .35 + fb(i % TS, i / TS | 0) * .5)); T.red = bloodTex(flat(214, 196, 176, 10), M); }
  T.note = withMip(canvasTex(makeTex(() => [240 + nz(6), 236 + nz(6), 218 + nz(6)]), g => { g.strokeStyle = '#b81e18'; g.lineWidth = 6; g.beginPath(); g.moveTo(46, 22); g.lineTo(46, 38); g.moveTo(82, 22); g.lineTo(82, 38); g.stroke(); g.beginPath(); g.arc(64, 42, 24, .3, 2.84); g.stroke(); g.fillStyle = '#3a4a80'; for (let k = 0; k < 5; k++) g.fillRect(16, 78 + k * 9, 96 - k * 11 % 30, 3); }));
  return T;
}

function buildLevelfun(seed) {
  const R = mulberry32(seed), T = pfTex(), { NX, NY } = PF, xs = [0], ys = [0]; for (let k = 0; k < NX; k++) xs.push(xs[k] + 6 + (R() * 4 | 0)); for (let k = 0; k < NY; k++) ys.push(ys[k] + 6 + (R() * 3 | 0));
  const MW = xs[NX] + 1, MH = ys[NY] + 1, n = MW * MH, map = new Uint8Array(n).fill(T_WALL), at = (x, y) => y * MW + x, rooms = [], doors = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const r = { i, j, k: j * NX + i, x0: xs[i] + 1, y0: ys[j] + 1, x1: xs[i + 1] - 1, y1: ys[j + 1] - 1 }; r.cx = (r.x0 + r.x1 + 1) / 2; r.cy = (r.y0 + r.y1 + 1) / 2; rooms.push(r); for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) map[at(x, y)] = 0; }
  // 部屋をつなぐ：全部がつながる木に、回り道を足す。いくつかは壁ごと抜いて、大きな部屋にする
  const E = []; for (const r of rooms) { if (r.i < NX - 1) E.push([r, rooms[r.k + 1], 0]); if (r.j < NY - 1) E.push([r, rooms[r.k + NX], 1]); } for (let k = E.length - 1; k > 0; k--) { const q = R() * (k + 1) | 0;[E[k], E[q]] = [E[q], E[k]]; }
  const G = rooms.map((_, k) => k), find = k => G[k] === k ? k : G[k] = find(G[k]); let halls = 0;
  for (const [a, b, h] of E) {
    const j = find(a.k) !== find(b.k); if (!j && R() > .62) continue; G[find(a.k)] = find(b.k); const lo = h ? a.x0 : a.y0, hi = h ? a.x1 : a.y1, L = h ? b.y0 - 1 : b.x0 - 1, put = p => { map[h ? at(p, L) : at(L, p)] = 0; };
    if (halls < 4 && R() < .16) { halls++; a.big = b.big = true; for (let p = lo; p <= hi; p++) put(p); continue; }
    const w = R() < .4 ? 2 : 1, s = lo + (R() * (hi - lo + 2 - w) | 0); for (let q = 0; q < w; q++) put(s + q); doors.push({ h, L, s, w });
  }
  const start = rooms[(R() * NY | 0) * NX], sx = start.cx | 0, sy = start.y1, reach = bfs({ MW, MH, map }, sx, sy), exits = [];
  const used = new Set(), cell = (x, y) => { used.add(at(x, y)); return at(x, y); }, near = (x, y, d) => doors.some(q => { const X = q.h ? q.s + q.w / 2 : q.L + .5, Y = q.h ? q.L + .5 : q.s + q.w / 2; return Math.hypot(X - x, Y - y) < d; });
  // 薄い床：遠い部屋に 1 つずつ
  const far = rooms.filter(r => reach[at(r.x0, r.y0)] > 20).map(r => [R(), r]).sort((a, b) => a[0] - b[0]).map(q => q[1]); for (const to of ['Level 0', 'Level 1']) { if (!l20Has(to)) continue; const r = far.find(r => !r.thin && exits.every(e => Math.hypot(e.x - r.cx, e.y - r.cy) > 14)) || far.find(r => !r.thin); if (!r) continue; const c = [[r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1], [r.x1, r.y1]].map(c => [near(...c, 1.8) + R() * .5, c]).sort((a, b) => a[0] - b[0])[0][1]; r.thin = true; cell(...c); exits.push({ x: c[0] + .5, y: c[1] + .5, to, i: at(...c) }); }
  const thin = new Set(exits.map(e => e.i)), panel = new Uint8Array(n); for (const r of rooms) { const x = Math.floor(r.cx), y = Math.floor(r.cy); for (const [a, b] of [[-1, 0], [1, 0]]) panel[at(x + a, y + b)] = r !== start && R() < .12 ? 1 : 2; } for (const d of doors) if (d.w === 2 && R() < .4) panel[d.h ? at(d.s, d.L) : at(d.L, d.s)] = 0;
  const w = createWorld({ name: 'levelfun', MW, MH, map, rand: R, LR: 4, fogK: .05, eye: .5, fog: [54, 42, 20], ambient: .62, lightPower: 1.12, tex: { walls: T.walls, floor: T.floors[0], floors: T.floors, ceil: [T.ceil, T.ceil], light: T.light, deadLight: T.dead, doors: {} }, floorVarFn: (x, y) => thin.has(at(x, y)) ? 4 : (x & 1) + (y & 1) * 2, panelFn: (x, y) => panel[at(x, y)] });
  for (let i = 0; i < n; i++) { const q = l2Hash(i % MW, i / MW | 0, seed % 71); w.wallVar[i] = q < .74 ? 0 : q < .92 ? 1 : 2; w.ceilVar[i] = 0; }
  Object.assign(w, { rooms, doorsF: doors, thin: exits, tables: [], notes: [], reach, ship: true, wet: null, parts: [], panes: [], beams: [], wraiths: [], solids: [], sprites: [], faceTex: new Map(), spawn: { x: sx + .5, y: sy + .5, a: -Math.PI / 2 } });
  pfPaint(w, R, start); w.navMap = map.slice(); pfFurnish(w, R, { start, sx, sy, used, near }); w.nav = { MW, MH, map: w.navMap };
  w.blockFn = (x, y, r) => { const q = r * .85; for (const s of w.solids) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q) return true; return false; };
  return w;
}

// 壁の絵：3 マス続く壁の真ん中に貼る。赤い「=)」は、ところどころ
function pfPaint(w, R, start) {
  const T = pfTex(), { MW, map } = w, at = (x, y) => y * MW + x; let q = R() * 7 | 0; w.bare = [];
  for (const r of w.rooms) for (const [n, f, len, pos] of [[[0, 1], 3, r.x1 - r.x0 + 1, k => [r.x0 + k, r.y0 - 1]], [[0, -1], 2, r.x1 - r.x0 + 1, k => [r.x1 - k, r.y1 + 1]], [[-1, 0], 0, r.y1 - r.y0 + 1, k => [r.x1 + 1, r.y0 + k]], [[1, 0], 1, r.y1 - r.y0 + 1, k => [r.x0 - 1, r.y1 - k]]]) {
    const runs = []; let s = -1; for (let k = 0; k <= len; k++) { const on = k < len && map[at(...pos(k))]; if (on && s < 0) s = k; if (!on && s >= 0) { runs.push([s, k - s]); s = -1; } }
    for (const [a, l] of runs) { let m = -9; if (l >= 3 && (r === start || R() < .72)) { m = a + ((l - 3) >> 1); const M = T.murals[q++ % T.murals.length]; for (let k = 0; k < 3; k++) w.faceTex.set(at(...pos(m + k)) * 4 + f, M[k]); } for (let k = a; k < a + l; k++) { if (k >= m && k < m + 3) continue; const [x, y] = pos(k); if (R() < .035) { w.faceTex.set(at(x, y) * 4 + f, T.smile); continue; } w.bare.push({ r, x, y, n, X: x + .5 + n[0] * .5, Y: y + .5 + n[1] * .5, cx: x + n[0], cy: y + n[1], z: R() }); } }
  }
  w.bare.sort((a, b) => a.z - b.z);
}

const PF_COL = [[214, 66, 48], [62, 124, 210], [66, 160, 88], [236, 132, 176], [130, 92, 190], [240, 146, 50], [244, 214, 92]];
// 指。p：根元 / d：向き（単位ベクトル） / k：大きさ
function pfFinger(B, T, p, d, k = 1, red = true) {
  const e = v => p.map((q, i) => q + d[i] * v * k), S = [232, 190, 164]; if (red) B.lathe(p, d, [[.0072 * k, -.002], [.0076 * k, .006 * k]], T.red, [200, 190, 190], 6);
  B.lathe(p, d, [[.0066 * k, 0], [.0074 * k, .012 * k], [.0068 * k, .026 * k], [.0072 * k, .03 * k], [.0062 * k, .046 * k], [.004 * k, .053 * k], [0, .055 * k]], T.body, S, 7);
  const u = Math.abs(d[2]) > .8 ? [1, 0, 0] : [0, 0, 1], a = e(.045), b = e(.054); B.tube([a.map((v, i) => v + u[i] * .0052 * k), b.map((v, i) => v + u[i] * .003 * k)], .003 * k, T.white, [240, 214, 200], 4);
}
// ケーキ。kind：0 ふつう / 1 指のケーキ
function pfCake(B, T, x, y, z, kind, c, R) {
  B.lathe([x, y, z], [0, 0, 1], [[0, .002], [.17, .002], [.175, .008]], T.white, [236, 236, 240], 14); const W3 = [250, 240, 226], tier = (r, h, b, col) => { B.lathe([x, y, b], [0, 0, 1], [[r, 0], [r, h - .006], [r - .006, h], [0, h + .001]], kind ? T.sponge : T.white, col, 16); for (let k = 0; k < 14; k++) { const a = k * .4488; B.lathe([x + Math.cos(a) * (r - .004), y + Math.sin(a) * (r - .004), b + h - .004], [0, 0, 1], [[0, -.009], [.012, 0], [.008, .009], [0, .014]], T.white, kind ? [214, 190, 170] : W3, 5); } };
  tier(.14, .07, z + .008, kind ? [226, 190, 160] : PF_COL[c].map(v => v * .4 + 150)); tier(.085, .06, z + .079, kind ? [214, 176, 150] : W3);
  if (!kind) { for (let k = 0; k < 5; k++) { const a = k * 1.257, X = x + Math.cos(a) * .05, Y = y + Math.sin(a) * .05; B.lathe([X, Y, z + .139], [0, 0, 1], [[.0045, 0], [.0045, .04], [0, .041]], T.white, PF_COL[(k + c) % 7], 5); B.lathe([X, Y, z + .182], [0, 0, 1], [[0, 0], [.0045, .006], [0, .018]], T.white, [255, 220, 130], 5, [3, 2.2, 1.1]); } return; }
  for (let k = 0; k < 7; k++) { const a = k * .897 + .2, t = .12 + R() * .3; pfFinger(B, T, [x + Math.cos(a) * .052, y + Math.sin(a) * .052, z + .134], [Math.cos(a) * Math.sin(t), Math.sin(a) * Math.sin(t), Math.cos(t)], .95 + R() * .2); }
  for (let k = 0; k < 8; k++) { const a = k * .785, X = x + Math.cos(a) * .115, Y = y + Math.sin(a) * .115; pfFinger(B, T, [X, Y, z + .083], [-Math.sin(a) * .97, Math.cos(a) * .97, .2], .9); }
  B.lathe([x + .06, y - .02, z + .0095], [0, 0, 1], [[0, .001], [.15, .0005]], T.red, [200, 200, 200], 12); for (let k = 0; k < 5; k++) { const a = k * 1.3 + .4; B.tube([[x + Math.cos(a) * .138, y + Math.sin(a) * .138, z + .077], [x + Math.cos(a) * .143, y + Math.sin(a) * .143, z + .05 - R() * .03]], .005, T.red, [200, 200, 200], 4); }
}
function pfBalloon(B, T, x, y, z, c, tie) {
  B.lathe([x, y, z], [0, 0, 1], [[0, 0], [.012, .012], [.05, .045], [.072, .09], [.07, .125], [.045, .16], [0, .176]], T.white, c, 10); B.lathe([x, y, z - .012], [0, 0, 1], [[.011, 0], [0, .014]], T.white, c, 5); if (tie) B.tube([[x, y, z - .01], [x + .02, y + .01, (z + tie) / 2], [x - .01, y - .015, tie]], .0022, T.white, [236, 236, 230], 3);
}

function pfFurnish(w, R, o) {
  const T = pfTex(), { MW, MH, map } = w, at = (x, y) => y * MW + x, { used, near, start } = o;
  const lit = (p, n) => { const x = Math.max(.1, Math.min(MW - .1, p[0] + n[0] * .08)), y = Math.max(.1, Math.min(MH - .1, p[1] + n[1] * .08)); return sampleL(w, w.lmap, x, y) * 1.2 * (n[2] > .5 ? 1 : n[2] < -.5 ? .55 : (Math.abs(n[1]) > .5 ? .86 : .97) * (.74 + .3 * p[2])); };
  const add = (x, y, r, far, f, q = {}) => { const B = l2Kit(w, [], lit); f(B); const p = Object.assign({ x, y, r, far, q: B.Q }, q); w.parts.push(p); return p; }, use = (x, y, u, e = {}) => w.sprites.push(Object.assign({ x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: u }, e)), solid0 = (x0, y0, x1, y1) => w.solids.push({ x0, y0, x1, y1 });
  // 出入口の上の下がり壁
  for (const d of w.doorsF) { const a = d.h ? [d.s, d.L] : [d.L, d.s], b = d.h ? [d.s + d.w, d.L + 1] : [d.L + 1, d.s + d.w]; add((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .9, 30, B => B.box([a[0], a[1], .84], [b[0], b[1], 1], T.wall, [206, 200, 190], { skip: ['+z'] })); }
  let wrong = 0, kind = R() * 9 | 0; const cup = (B, x, y, z, c) => { B.lathe([x, y, z], [0, 0, 1], [[.013, 0], [.019, .045], [.017, .045], [.016, .036], [0, .036]], T.white, PF_COL[c % 7], 8); B.lathe([x, y, z + .037], [0, 0, 1], [[.0165, 0], [0, .0005]], T.white, [236, 150, 40], 7); };
  const plate = (B, x, y, z, m) => { B.lathe([x, y, z], [0, 0, 1], [[0, .002], [.034, .002], [.046, .009]], T.white, [240, 240, 240], 10); if (m === 1) for (let q = 0; q < 3; q++) B.lathe([x + Math.cos(q * 2.1) * .016, y + Math.sin(q * 2.1) * .016, z + .003], [0, 0, 1], [[.013, 0], [.014, .005], [0, .008]], T.sponge, [206, 150, 90], 7); else if (m === 2) pfFinger(B, T, [x - .02, y, z + .009], [.98, .1, .05], .8); };
  for (const r of w.rooms) {
    const W0 = r.x1 - r.x0 + 1, H0 = r.y1 - r.y0 + 1, t = r === start ? 1 : r.big ? kind++ % 2 : kind++ % 4, bad = wrong < 9 && r !== start && R() < .34;
    if (t < 2) {                                          // 長いテーブル。布が床まで垂れる
      const hz = W0 >= H0, x0 = hz ? Math.floor(r.cx) - 1 : Math.floor(r.cx - .01), y0 = hz ? Math.floor(r.cy - .01) : Math.floor(r.cy) - 1, X = hz ? x0 + 1 : x0 + .5, Y = hz ? y0 + .5 : y0 + 1, a = hz ? .92 : .4, b = hz ? .4 : .92, z = .27, c = kind % 6, col = PF_COL[c].map(v => v * .75 + 40), P = (s, v) => hz ? [X + s, Y + v] : [X - v, Y + s];
      for (const [p, q] of hz ? [[0, 0], [1, 0]] : [[0, 0], [0, 1]]) { w.navMap[cell2(x0 + p, y0 + q)] = 1; } function cell2(p, q) { used.add(at(p, q)); return at(p, q); }
      if (bad) wrong++; w.tables.push({ x: X, y: Y, a, b, z, col }); solid0(X - a, Y - b, X + a, Y + b);
      add(X, Y, 1.2, 22, B => {
        B.box([X - a, Y - b, .02], [X + a, Y + b, z], T.cloth, col); B.box([X - a * .99, Y - b * .3, z], [X + a * .99, Y + b * .3, z + .002], T.white, [240, 236, 220]);
        for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) { const [p, q] = P(k * .1 * 2.1, s * .405); B.lathe([p, q, z - .012], hz ? [0, s, 0] : [-s, 0, 0], [[.03, 0], [.02, .004], [0, .005]], T.white, PF_COL[(k + 9) % 7], 6); }      // 布のふちの、丸い飾り
        pfCake(B, T, X, Y, z, bad ? 1 : 0, c, R); for (const s of [-.72, -.38, .38, .72]) for (const v of [-.26, .26]) { const [p, q] = P(s, v), [e, f] = P(s + .1, v * .82); plate(B, p, q, z, bad && R() < .6 ? 2 : R() < .7 ? 1 : 0); cup(B, e, f, z, c + (s * 9 | 0) + 9); }
      }); add(X, Y, 1.2, 9, B => { for (let k = 0; k < 14; k++) { const [p, q] = P((R() - .5) * 1.7, (R() - .5) * .7); B.box([p - .006, q - .006, z + .002], [p + .006, q + .006, z + .005], T.white, PF_COL[k % 7]); } });
      for (const s of [-.45, .45]) for (const v of [-1, 1]) { const [p, q] = P(s, v * .4); use(p, q, 'funhide', { t: w.tables.length - 1 }); } for (const v of [-1, 1]) { const [p, q] = P(0, v * .4); use(p, q, 'funcake', bad ? { bad: 1 } : {}); }
      // 椅子：片側に寄せて、いくつかは倒れている
      for (const s of [-.62, 0, .62]) for (const v of [-1, 1]) { if (R() < .4) continue; const [p, q] = P(s, v * .56), cc = PF_COL[(R() * 7) | 0]; add(p, q, .3, 14, B => { const h = .16, m = .075; B.box([p - m, q - m, h - .012], [p + m, q + m, h], T.white, cc); for (const e of [-1, 1]) for (const f of [-1, 1]) B.tube([[p + e * m * .85, q + f * m * .85, 0], [p + e * m * .8, q + f * m * .8, h]], .007, T.white, cc, 5); const [bx, by] = P(s, v * .63), [ux, uy] = hz ? [m, .006] : [.006, m]; B.box([bx - ux, by - uy, h], [bx + ux, by + uy, h + .17], T.white, cc); }); }
    } else if (t === 2) {                                 // 丸いテーブルに、大きなケーキ
      const x = Math.floor(r.cx), y = Math.floor(r.cy - .01), X = x + .5, Y = y + .5, c = kind % 6; used.add(at(x, y)); w.navMap[at(x, y)] = 1; solid0(X - .24, Y - .24, X + .24, Y + .24); if (bad) wrong++;
      add(X, Y, .5, 20, B => { B.lathe([X, Y, 0], [0, 0, 1], [[.15, 0], [.15, .015], [.03, .03], [.03, .24], [.26, .255], [.26, .272], [0, .273]], T.white, PF_COL[c].map(v => v * .6 + 70), 16); pfCake(B, T, X, Y, .273, bad ? 1 : 0, c, R); }); if (bad) use(X, Y, 'funcake', { bad: 1 }); else use(X, Y, 'funcake');
    } else {                                              // プレゼントの山
      for (let k = 0; k < 4; k++) { const x = r.x0 + 1 + (R() * (W0 - 2) | 0), y = r.y0 + 1 + (R() * (H0 - 2) | 0); if (used.has(at(x, y))) continue; used.add(at(x, y)); const s = .1 + R() * .08, h = .12 + R() * .14, X = x + .5 + (R() - .5) * .3, Y = y + .5 + (R() - .5) * .3, c = PF_COL[(R() * 7) | 0], c2 = PF_COL[(R() * 7) | 0]; solid0(X - s, Y - s, X + s, Y + s); w.navMap[at(x, y)] = 1; add(X, Y, .3, 16, B => { B.box([X - s, Y - s, 0], [X + s, Y + s, h], T.white, c); const e = s + .003; B.box([X - .014, Y - e, 0], [X + .014, Y + e, h + .003], T.white, c2); B.box([X - e, Y - .014, 0], [X + e, Y + .014, h + .003], T.white, c2); for (const m of [-1, 1]) B.tube([[X, Y, h], [X + m * .05, Y + .01, h + .045], [X + m * .06, Y - .02, h + .01], [X, Y, h + .004]], .007, T.white, c2, 5); }); }
    }
    // 天井の風船と、垂れたひも。床にも 1 つ 2 つ
    for (let k = 0, m = 2 + (R() * 4 | 0); k < m; k++) { const x = r.x0 + .4 + R() * (W0 - .8), y = r.y0 + .4 + R() * (H0 - .8), c = PF_COL[(R() * 7) | 0], f = R() < .3; if (f && used.has(at(x | 0, y | 0))) continue; add(x, y, .3, 18, B => pfBalloon(B, T, x, y, f ? .005 : .815, c, f ? 0 : .42 + R() * .15)); }
    // 三角の旗：部屋を横切って、たるむ
    for (const s of r.big ? [.5] : [.28, .74]) { const hz = R() < .5, A = hz ? [r.x0 + .01, r.y0 + H0 * s] : [r.x0 + W0 * s, r.y0 + .01], C = hz ? [r.x1 + .99, r.y0 + H0 * (1 - s)] : [r.x0 + W0 * (1 - s), r.y1 + .99], N = Math.ceil(Math.hypot(C[0] - A[0], C[1] - A[1]) * 2.6), P = u => [A[0] + (C[0] - A[0]) * u, A[1] + (C[1] - A[1]) * u, .96 - Math.sin(Math.PI * u) * .13], l = Math.hypot(C[0] - A[0], C[1] - A[1]), nn = [-(C[1] - A[1]) / l, (C[0] - A[0]) / l, 0], e = R() * 7 | 0; add((A[0] + C[0]) / 2, (A[1] + C[1]) / 2, l / 2 + .2, 22, B => { B.tube([0, .12, .25, .38, .5, .62, .75, .88, 1].map(P), .003, T.white, [230, 230, 224], 3); for (let k = 0; k < N; k++) { const p = P((k + .18) / N), q = P((k + .82) / N), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 - .11], U = [0, 0, .2, 0, .1, .2, .1, .2], c = PF_COL[(k + e) % 7]; B.quad([p, q, m, m], U, nn, T.white, c); B.quad([q, p, m, m], U, nn.map(v => -v), T.white, c); } }); }
  }
  // 壁ぎわ：木のベンチ・白い壁の灯り・貼り紙
  const okF = f => !used.has(at(f.cx, f.cy)) && !near(f.cx + .5, f.cy + .5, 1.3), fr = f => (s, d, z) => [f.X + f.n[0] * d - f.n[1] * s, f.Y + f.n[1] * d + f.n[0] * s, z];
  let nb = 0, nl = 0; for (const f of w.bare) {
    if (nb < 26 && okF(f) && !(f.r.bench > 1)) { nb++; f.r.bench = (f.r.bench || 0) + 1; f.used = true; used.add(at(f.cx, f.cy)); const c = fr(f), a = c(-.42, .02, 0), b = c(.42, .25, 0); solid0(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])); add(f.X + f.n[0] * .14, f.Y + f.n[1] * .14, .5, 18, B => { B.box(c(-.42, .03, .125), c(.42, .25, .15), T.wood, [226, 196, 150]); for (const s of [-.36, .36]) B.box(c(s - .02, .05, 0), c(s + .02, .23, .125), T.wood, [200, 168, 120]); B.box(c(-.36, .13, .05), c(.36, .15, .08), T.wood, [196, 164, 118]); }); }
  }
  for (const f of w.bare) if (nl < 30 && !(f.r.lamp > 0)) { nl++; f.r.lamp = 1; f.lamp = true; const c = fr(f); add(f.X, f.Y, .2, 24, B => { B.box(c(-.03, 0, .69), c(.03, .012, .77), T.white, [220, 220, 216]); B.lathe(c(0, .055, .68), [0, 0, 1], [[.02, 0], [.05, .008], [.05, .095], [.02, .1]], T.white, [250, 244, 224], 10, [1.25, 1.2, 1.05]); }); }
  // 貼り紙。1 枚目（着いた部屋の近く）だけ、人の手で書かれている
  const S = w.bare.filter(f => !f.lamp && !near(f.cx + .5, f.cy + .5, .8)).sort((a, b) => (a.r === start ? 0 : 1) - (b.r === start ? 0 : 1)); for (const f of S) { if (w.notes.length > 7) break; if (w.notes.some(q => q.r === f.r)) continue; const c = fr(f), k = w.notes.length; w.notes.push({ r: f.r, x: f.X, y: f.Y }); add(f.X, f.Y, .3, 16, B => { B.quad([c(.09, .006, .66), c(-.09, .006, .66), c(-.09, .012, .42), c(.09, .012, .42)], [0, 0, .999, 0, .999, .999, 0, .999], [f.n[0], f.n[1], 0], T.note, k ? [214, 212, 204] : [196, 186, 160]); }); use(f.X + f.n[0] * .06, f.Y + f.n[1] * .06, 'funnote', { k }); }
}

// ---------- Partygoer の体 ----------
// 裾の広がった、黄色い布のような体。足は見えない。首が無く、肩から、平らな頭へそのまま続く
// 顔には、赤い塗料をこすりつけたような笑顔。片手に、赤い風船を持っている
// g：{ x, y, a, ph（歩き）, k（0 立っている 〜 1 追っている）, tilt } / t：時刻（風船の揺れ）
const PF_FORM = [[0, .172, .152, 2], [.05, .158, .138, 2], [.18, .13, .112, 2], [.34, .113, .094, 2.1], [.5, .108, .086, 2.2], [.6, .102, .08, 2.4], [.68, .091, .076, 2.8], [.76, .084, .075, 3.2], [.86, .082, .074, 3.4], [.915, .079, .071, 3.4], [.938, .062, .055, 3]], PF_SEG = 20;
function pfBody(w, g, time = 0) {
  const T = pfTex(), B = l2Kit(w, [], (p, n) => { const s = sampleL(w, w.lmap, Math.max(.1, Math.min(w.MW - .1, p[0])), Math.max(.1, Math.min(w.MH - .1, p[1]))); return s * (.86 + .24 * n[2] + .34 * (n[0] * .5 - n[1] * .4)) * lightLevel * (.8 + .22 * Math.min(1, p[2] * 1.6)); }), c = Math.cos(g.a), s = Math.sin(g.a), k = g.k, W3 = [204, 204, 204];
  const sw = Math.sin(g.ph * .5), ln = .015 + k * .13, tilt = (g.tilt || 0) * .35, P = (f, a, z) => { const F = f + z * z * ln, A = a + sw * .035 * z + tilt * Math.max(0, z - .55); return [g.x + c * F - s * A, g.y + s * F + c * A, z]; };
  // 体と頭：高さごとの断面をつなぐ。頭へいくほど、四角くなる
  const ring = ([z, a, f, e]) => { const h = Math.max(0, 1 - z / .3), o = []; for (let i = 0; i <= PF_SEG; i++) { const t = i / PF_SEG * 6.28318, C = Math.cos(t), S = Math.sin(t), r = (Math.abs(C / f) ** e + Math.abs(S / a) ** e) ** (-1 / e) * (1 + h * (.07 * Math.sin(t * 4 + 1) + .05 * Math.sin(t * 3 - g.ph * .5))), N = [c * C - s * S, s * C + c * S, z > .92 ? .7 : .12]; o.push([P(C * r - h * k * .05, S * r - sw * h * .02, z), N]); } return o; }, R = PF_FORM.map(ring), face = BLOOD.off ? T.goerN : T.goerF;
  for (let j = 0; j + 1 < R.length; j++) { const z0 = PF_FORM[j][0], z1 = PF_FORM[j + 1][0]; for (let i = 0; i < PF_SEG; i++) {
    const A = R[j][i], D = R[j][i + 1], E = R[j + 1][i + 1], G = R[j + 1][i], m = [0, 1, 2].map(q => A[1][q] + D[1][q] + E[1][q] + G[1][q]), l = Math.hypot(...m), q = i < PF_SEG / 2 ? i : i - PF_SEG, on = z0 >= .67 && q >= -4 && q < 4, u = on ? v => .5 + (v - .001 * Math.sign(v)) / 8.02 : v => v / PF_SEG * .999, V = on ? z => Math.min(.999, (.94 - z) / .265) : z => (1 - z) * .999, i0 = on ? q : i;
    B.quad([A[0], D[0], E[0], G[0]], [u(i0), V(z0), u(i0 + 1), V(z0), u(i0 + 1), V(z1), u(i0), V(z1)], m.map(v => v / l), on ? face : T.goer, W3, [A[1], D[1], E[1], G[1]]);
  } }
  { const L = R[R.length - 1], o = P(0, 0, .944), n = [0, 0, 1]; for (let i = 0; i < PF_SEG; i++) B.quad([L[i][0], L[i + 1][0], o, o], [.1, .1, .2, .1, .15, .2, .15, .2], n, T.goer, W3); }
  // 腕：太い袖のような形。追うときは、前へ伸ばす。右手には風船のひも
  const red = BLOOD.off ? W3 : BLOOD.rgb.map((v, i) => Math.min(230, 70 + (v + 8) / [204, 170, 40][i] * 130)), limb = (p, q, r0, r1, cap) => { const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d) || 1; B.lathe(p, d.map(v => v / l), [[r0 * .7, -r0 * .5], [r0, l * .1], [(r0 + r1) / 2, l * .55], [r1, l], ...(cap ? [] : [[r1 * .6, l + r1 * .6]])], T.goer, W3, 9); if (cap) B.lathe(q, d.map(v => v / l), [[r1, 0], [r1 * 1.08, r1 * .5], [r1 * .95, r1 * 1.05], [r1 * .6, r1 * 1.45], [0, r1 * 1.6]], T.goer, red, 9); };
  let hand; for (const e of [-1, 1]) { const b = e < 0, r = k * .2 + Math.sin(g.ph * .5 + e) * .02, up = b ? .1 : 0, sh = P(0, e * .082, .605), el = P(.02 + r * .5, e * (.168 - .035 * k), .47 + k * .06), h = P(.045 + r * 1.1, e * (.195 - .09 * k * (b ? .5 : 1)), .345 + up + k * (b ? .07 : .2)); limb(sh, el, .052, .047); limb(el, h, .046, .036, 1); if (b) hand = h; }
  // 赤い風船：ひもの先で、少し遅れて揺れる
  const bx = Math.sin(time * .9 + g.role) * .02 - k * .09, by = Math.sin(time * .7 + g.role * 2) * .015, top = [hand[0] + c * bx - s * by, hand[1] + s * bx + c * by, .775 + Math.sin(time * 1.1) * .006];
  B.tube([[hand[0], hand[1], hand[2] - .06], hand, [hand[0] * .6 + top[0] * .4 + .008, hand[1] * .6 + top[1] * .4, hand[2] * .55 + top[2] * .45], top], .0024, T.white, [226, 222, 212], 3); pfBalloon(B, T, top[0], top[1], top[2], [150, 26, 22]);
  return B.Q;
}

// ================= 入口の置物 =================
// Level 1：床のコンクリートが薄くなり、下の明かりがもれている所
function pfPut1(w, seed) {
  if (!l20Key('Level Fun')) return; const R = mulberry32((seed ^ 0x1f0f) >>> 0), { MW, MH, map } = w, c = []; for (let y = 2; y < MH - 2; y++) for (let x = 2; x < MW - 2; x++) { const i = y * MW + x; if (map[i] || w.reach[i] < 12 || w.reach[i] > 60 || w.inRoute(x, y) || w.floorVar[i] === w.wetVar) continue; let k = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!map[i + b * MW + a]) k++; if (k === 9) c.push(i); } if (!c.length) return;
  const i = c[R() * c.length | 0], X = i % MW + .5, Y = (i / MW | 0) + .5, T = pfTex(), B = l2Kit(w, [], () => .5), E = [1.5, 1.25, .6], crack = (a, l, r0) => { let p = [X, Y], h = a; for (let k = 0; k < l; k++) { h += (R() - .5) * 1.1; const s = .06 + R() * .06, q = [p[0] + Math.cos(h) * s, p[1] + Math.sin(h) * s], u = [-Math.sin(h), Math.cos(h)], a0 = r0 * (1 - k / l), a1 = r0 * (1 - (k + 1) / l), z = .004; B.quad([[p[0] + u[0] * a0, p[1] + u[1] * a0, z], [q[0] + u[0] * a1, q[1] + u[1] * a1, z], [q[0] - u[0] * a1, q[1] - u[1] * a1, z], [p[0] - u[0] * a0, p[1] - u[1] * a0, z]], [0, 0, .1, 0, .1, .1, 0, .1], [0, 0, 1], T.white, [250, 214, 110], null, E); p = q; } };
  for (let k = 0; k < 7; k++) crack(k * .9 + R() * .5, 5 + (R() * 3 | 0), .016); for (let k = 0; k < 26; k++) { const a = R() * 6.28, r = .1 + R() * .55, x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r; B.box([x - .009, y - .009, .001], [x + .009, y + .009, .005], T.white, PF_COL[k % 7]); }
  w.funF = { x: X, y: Y }; w.parts = (w.parts || []).concat({ x: X, y: Y, r: .8, far: 22, q: B.Q }); for (const k of ['panes', 'beams', 'wraiths']) w[k] = w[k] || [];
}
// Level 7：浸水した部屋に浮かぶ、黄色いゴムのアヒル
function pfPut7(w, seed) {
  if (!l20Key('Level Fun')) return; const R = mulberry32((seed ^ 0x7f0f) >>> 0), hs = w.houses.filter(h => !(w.spawn.x > h.x0 && w.spawn.x < h.x1 + 1 && w.spawn.y > h.y0 && w.spawn.y < h.y1 + 1)), h = hs[R() * hs.length | 0]; if (!h) return; let q = null;
  for (let t = 0; t < 400 && !q; t++) { const x = h.x0 + 1.5 + R() * (h.x1 - h.x0 - 2), y = h.y0 + 1.5 + R() * (h.y1 - h.y0 - 2); if ([[-.3, 0], [.3, 0], [0, -.3], [0, .3]].some(([a, b]) => solidIn(w, x + a, y + b)) || w.boxes.some(b => b.z0 < .35 && b.z1 > -.1 && x > b.x0 - .3 && x < b.x1 + .3 && y > b.y0 - .3 && y < b.y1 + .3)) continue; q = { x, y }; } if (!q) return;
  const T = pfTex(), d = w.duckF = { x: q.x, y: q.y, a: 0 }; w.sprites.push({ x: q.x, y: q.y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'funduck' });
  const part = { x: q.x, y: q.y, r: .3, far: 24, q: [], dyn: t => { const B = l2Kit(w, [], (p, n) => 1.05 * (.72 + .22 * n[2] + .1 * n[0])), a = d.talk ? Math.atan2(cam.y - d.y, cam.x - d.x) : Math.sin(t * .3) * 1.4 + t * .1, c = Math.cos(a), s = Math.sin(a), z = Math.sin(t * 1.4) * .012, Y = [250, 208, 40], O = [240, 126, 30], P = (f, b, h) => [d.x + c * f - s * b, d.y + s * f + c * b, z + h]; d.a = a;
    B.lathe(P(-.01, 0, -.03), [0, 0, 1], [[.05, 0], [.088, .03], [.092, .055], [.07, .085], [.03, .1], [0, .103]], T.white, Y, 12); const tl = [-c * .8, -s * .8, .6]; B.lathe(P(-.07, 0, .03), tl, [[.045, 0], [.028, .03], [0, .06]], T.white, Y, 8); for (const e of [-1, 1]) B.lathe(P(-.02, e * .076, .03), [-s * e, c * e, .2], [[.042, 0], [.034, .012], [0, .018]], T.white, [240, 192, 32], 8);
    B.lathe(P(.045, 0, .06), [0, 0, 1], [[.03, 0], [.052, .025], [.055, .048], [.04, .078], [0, .092]], T.white, Y, 12); B.lathe(P(.09, 0, .103), [c, s, 0], [[.02, 0], [.017, .018], [0, .03]], T.white, O, 7); for (const e of [-1, 1]) B.lathe(P(.083, e * .032, .125), [c * .85 - s * e * .5, s * .85 + c * e * .5, 0], [[.0085, 0], [.006, .006], [0, .008]], T.white, [16, 14, 14], 6); return B.Q; } };
  w.parts = (w.parts || []).concat(part); for (const k of ['panes', 'beams', 'wraiths']) w[k] = w[k] || [];
}
