// ---------- 以前の Level 14（The Military Hospital：軍事病院）の絵 ----------
// HST：壁・床・天井・家具の絵（128x128、near / far）/ HSG：幽霊の絵（64x128、a は濃さ）/ hsWetN：水たまりの縁のでこぼこ
const HST = {}, HSG = {}, hsWetN = new Float32Array(TS * TS);
(() => {
  const R = mulberry32(140014), fa = makeFbm(7), fb = makeFbm(6), fc = makeFbm(5), nz = k => (R() - .5) * k, px = t => t.m ? bloodTex({ near: t }, t.m, 1) : { near: t, far: blurTex(t, 1) };   // m：血の濃さ（色は core/blood.js が塗る）
  const T = (name, fn) => { HST[name] = withMip(makeTex(fn)); };
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) hsWetN[y * TS + x] = fa(x, y) * .16 + fb(x, y) * .05;

  // ---- 青いタイルの壁（kind：0 きれい 1 くすみ 2 血と錆の筋 3 タイルの剥がれ） ----
  const tile = kind => {
    const shade = Array.from({ length: 256 }, () => R()), gone = new Uint8Array(256);
    if (kind === 3) for (let k = 0; k < 3; k++) { const cx = R() * 16, cy = R() * 12 + 2, r = 1.5 + R() * 2; for (let j = 0; j < 16; j++) for (let i = 1; i < 15; i++) if (Math.hypot(i - cx, (j - cy) * .8) < r + R() * .9) gone[j * 16 + i] = 1; }
    const drips = Array.from({ length: kind === 2 ? 7 : kind === 1 ? 3 : 1 }, () => [R() * 120 + 4, R() * 60, 20 + R() * 70, 1 + R() * 3, R() < .5]);
    const M = new Float32Array(TS * TS), t = makeTex((x, y) => {
      let m = 0; const i = (y >> 3) * 16 + (x >> 3), g = x % 8 === 0 || y % 8 === 0, hi = x % 8 === 1 || y % 8 === 1, s = shade[i], n = fa(x, y);
      let v = (s - .5) * 34 + nz(12) + (hi ? 18 : 0), r, gg, b;
      if (gone[i]) { v = fb(x, y) * 14 + nz(26) - (y % 8 < 2 ? 22 : 0); r = 122 + v; gg = 108 + v; b = 90 + v; }
      else if (g) { r = 46 + v * .4; gg = 62 + v * .4; b = 66 + v * .4; }
      else { r = 74 + v * .8 + (s > .88 ? 24 : 0); gg = 134 + v; b = 150 + v; }
      const low = Math.max(0, (y - 92) / 36), d = Math.max(0, n * .34 + low * .8 + (kind ? .16 : .02)) + Math.max(0, (14 - y) / 14) * .35;   // 床ぎわ・天井ぎわの汚れ
      const q = Math.min(.8, d); r = r * (1 - q) + 58 * q; gg = gg * (1 - q) + 48 * q; b = b * (1 - q) + 34 * q;
      for (const [dx, y0, l, w, red] of drips) if (y > y0 && y < y0 + l) { const e = Math.abs(x - dx - Math.sin(y * .1 + dx) * 1.2), k = Math.max(0, 1 - e / w) * (1 - (y - y0) / l) * (kind === 2 ? .85 : .5); if (red) { m += (1 - m) * k; continue; } m *= 1 - k; r = r * (1 - k) + 104 * k; gg = gg * (1 - k) + 66 * k; b = b * (1 - k) + 34 * k; }
      M[y * TS + x] = m; return [r, gg, b];
    });
    t.m = M; return t;
  };
  // 血のしみ：はねた跡（赤黒く乾いたもの）
  const inkOf = f => { const c = document.createElement('canvas'); c.width = c.height = TS; const g = c.getContext('2d'); f(g); const d = g.getImageData(0, 0, TS, TS).data; return Float32Array.from({ length: TS * TS }, (_, i) => d[i * 4 + 3] / 255); };
  const spat = base => { const a = inkOf(g => { g.fillStyle = 'rgba(0,0,0,.75)'; const cx = 40 + R() * 48, cy = 50 + R() * 26; for (let k = 0; k < 60; k++) { const a = R() * 6.28, d = R() * R() * 34; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, .5 + R() * 3 * (1 - d / 40), 0, 7); g.fill(); } for (let k = 0; k < 5; k++) g.fillRect(cx + nz(26), cy, 1.4, 14 + R() * 34); }); return { r: base.r, g: base.g, b: base.b, m: base.m.map((v, i) => 1 - (1 - v) * (1 - a[i])) }; };
  // 意味の分からない落書き
  const COL = ['rgba(26,30,96,.9)', 'rgba(20,20,22,.9)', 'rgba(120,24,28,.85)', 'rgba(30,72,40,.9)'];
  const graf = (base, j) => Object.assign(canvasTex(base, g => {
    g.strokeStyle = g.fillStyle = COL[j % 4]; g.lineCap = 'round'; g.lineJoin = 'round';
    if (j === 0) { g.lineWidth = 4; for (let k = 0; k < 4; k++) { const x = 14 + k * 26; g.beginPath(); g.moveTo(x, 40); for (let i = 0; i < 6; i++) g.lineTo(x + R() * 22, 36 + R() * 42); g.closePath(); g.stroke(); } g.lineWidth = 1.5; g.beginPath(); for (let x = 12; x < 116; x += 2) g.lineTo(x, 92 + Math.sin(x * .9) * 4 + nz(5)); g.stroke(); }
    else if (j === 1) { g.lineWidth = 2; for (let k = 0; k < 26; k++) { const x = 16 + (k % 13) * 7.6, y = 40 + (k / 13 | 0) * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + nz(3), y + 16); g.stroke(); if (k % 5 === 4) { g.beginPath(); g.moveTo(x - 30, y + 13); g.lineTo(x + 2, y + 2); g.stroke(); } } }
    else if (j === 2) { g.lineWidth = 2.5; for (let r = 5; r < 34; r += 5) { g.beginPath(); g.ellipse(64, 60, r * 1.25, r, .1, R(), 6.1 + R()); g.stroke(); } g.beginPath(); g.arc(64, 60, 3, 0, 7); g.fill(); }
    else { g.lineWidth = 2; for (let l = 0; l < 4; l++) { let x = 18; while (x < 106) { const w = 5 + R() * 7; g.beginPath(); g.moveTo(x, 40 + l * 14); for (let i = 0; i < 3; i++) g.lineTo(x + R() * w, 36 + l * 14 + R() * 10); g.stroke(); x += w + 4; } } }
  }), { m: base.m });
  const t0 = tile(0), t1 = tile(1), t2 = tile(2), t3 = tile(3);
  HST.walls = [t0, t1, t2, t3, spat(t2), graf(t1, 0), graf(t0, 1), graf(t2, 2), graf(t1, 3)].map(px);
  HST.tile = px(t1); HST.tileClean = HST.walls[0];

  // ---- 床：泥と瓦礫のかけらに覆われた、割れたタイル。矢印は 1:→ 2:← 3:↓ 4:↑ ----
  const fl = makeTex((x, y) => { const g = x % 16 === 0 || y % 16 === 0, n = fa(x, y), m = Math.max(0, Math.min(1, n * .7 + .45)), v = nz(20) + fb(x, y) * 7, c = R() < .02 ? 44 : 0; return [(g ? 62 : 126) * (1 - m) + 82 * m + v + c, (g ? 58 : 122) * (1 - m) + 66 * m + v + c, (g ? 52 : 108) * (1 - m) + 48 * m + v + c]; });
  const arrow = a => { const c = Math.cos(a), s = Math.sin(a); return makeTex((x, y) => { const i = y * TS + x, u = (x - 64) * c + (y - 64) * s, v = Math.abs(-(x - 64) * s + (y - 64) * c), on = (u > -46 && u < 10 && v < 9) || (u >= 10 && u < 46 && v < (46 - u) * .85), k = on ? Math.max(.25, Math.min(.92, .85 - fb(x, y) * .22 + nz(.3))) : 0; return [fl.r[i] * (1 - k) + 214 * k, fl.g[i] * (1 - k) + 176 * k, fl.b[i] * (1 - k) + 52 * k]; }); };
  HST.floors = [fl, arrow(0), arrow(Math.PI), arrow(Math.PI / 2), arrow(-Math.PI / 2)].map(withMip);

  // ---- 天井：木の板。腐って黒ずみ、ところどころ抜けている ----
  const board = rot => makeTex((x, y) => { const j = y >> 4, e = y % 16, off = (j * 53) % 128, end = (x + off) % 128 < 2, v = Math.sin(x * .11 + fb(x, y * 4) * 3 + j * 2) * 8 + nz(14) + (j * 37 % 5) * 5 - 10; if (e < 1 || end) return [20, 16, 12]; const m = Math.max(0, Math.min(1, fa(x, y) * .8 + (rot ? .55 : .1))), h = rot && fb(x + j * 9, y * .4) > .78 ? .16 : 1; return [(128 * (1 - m) + 52 * m + v) * h, (112 * (1 - m) + 44 * m + v) * h, (90 * (1 - m) + 32 * m + v) * h]; });
  HST.ceil = [withMip(board(false)), withMip(board(true))];
  T('wood', (x, y) => { const v = Math.sin(y * .5 + fb(x * .5, y * 2) * 4) * 12 + nz(20); return [120 + v, 98 + v, 72 + v]; });
  T('rot', (x, y) => { const v = Math.sin(y * .5 + fb(x * .5, y * 2) * 4) * 12 + nz(26) + fa(x, y) * 14; return [74 + v, 60 + v, 44 + v]; });
  T('rust', (x, y) => { const n = fa(x, y), v = nz(26) + n * 14; return n > .1 ? [126 + v, 76 + v * .7, 44 + v * .5] : [172 + v, 166 + v, 150 + v]; });
  T('green', (x, y) => { const n = fa(x, y), v = nz(16) + n * 9; return n > .75 ? [112 + v, 78 + v, 50 + v] : [62 + v, 142 + v, 104 + v]; });
  T('white', (x, y) => { const n = fa(x, y) + fb(x, y) * .4, v = nz(12) + n * 6; return n > .9 ? [132 + v, 92 + v, 60 + v] : [196 + v, 194 + v, 178 + v]; });
  T('iron', (x, y) => { const v = nz(20) + fa(x, y) * 14; return [104 + v, 104 + v, 100 + v]; });
  T('moss', (x, y) => { const n = fa(x, y), v = nz(34) + n * 14; return n > .15 ? [92 + v, 94 + v, 56 + v * .6] : [74 + v, 68 + v, 56 + v]; });
  T('linen', (x, y) => { const n = fa(x, y), v = nz(16) + n * 10 - (Math.sin(x * .3 + fb(x, y) * 3) > .7 ? 24 : 0), s = Math.max(0, Math.min(.7, fb(x + 40, y) * .8 - .25)); return [(176 + v) * (1 - s) + 92 * s, (170 + v) * (1 - s) + 52 * s, (150 + v) * (1 - s) + 38 * s]; });
  T('plaster', (x, y) => { const v = nz(30) + fa(x, y) * 16; return [140 + v, 130 + v, 116 + v]; });
  T('locker', (x, y) => { const e = x % 64 < 2 || y < 3 || y > 124, sl = y > 14 && y < 34 && y % 5 < 2 && x % 64 > 16 && x % 64 < 48, h = x % 64 > 52 && x % 64 < 56 && y > 58 && y < 72, n = fa(x, y), v = nz(12) + n * 9; if (e || sl) return [36, 40, 38]; if (h) return [190, 190, 180]; return n > .7 ? [120 + v, 78 + v, 48 + v] : [98 + v, 118 + v, 106 + v]; });
  const cv = (base, fn) => { const c = canvasTex(base, g => { g.save(); g.translate(TS, 0); g.scale(-1, 1); fn(g); g.restore(); }); return c; };   // 立体に貼る絵は鏡写しにしない
  const flat = (r, g, b) => makeTex(() => { const v = nz(14); return [r + v, g + v, b + v]; });
  // 手術灯：銀の皿に、丸い反射鏡が 12 個（いくつかは割れている）
  HST.lamp = px(cv(flat(150, 150, 144), g => {
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, '#d2d0c6'); gr.addColorStop(.7, '#8e8c84'); gr.addColorStop(1, '#56544e'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const spot = (x, y, r, dead) => { g.fillStyle = '#3a3a36'; g.beginPath(); g.arc(x, y, r + 1.5, 0, 7); g.fill(); const q = g.createRadialGradient(x - 2, y - 3, 1, x, y, r); if (dead) { q.addColorStop(0, '#2c4c58'); q.addColorStop(1, '#141c1e'); } else { q.addColorStop(0, '#fffdf0'); q.addColorStop(.35, '#b4b2a4'); q.addColorStop(.6, '#5c5a52'); q.addColorStop(1, '#c4c2b4'); } g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    for (let k = 0; k < 9; k++) spot(64 + Math.cos(k * .698) * 43, 64 + Math.sin(k * .698) * 43, 10.5, k === 2 || k === 6); for (let k = 0; k < 3; k++) spot(64 + Math.cos(k * 2.09 + .5) * 17, 64 + Math.sin(k * 2.09 + .5) * 17, 11, k === 1);
    g.strokeStyle = 'rgba(80,50,28,.5)'; for (let k = 0; k < 26; k++) { g.lineWidth = .5 + R(); g.beginPath(); const x = R() * 128, y = R() * 128; g.moveTo(x, y); g.lineTo(x + nz(8), y + R() * 16); g.stroke(); }
  }));
  HST.kit = px(cv(flat(74, 96, 66), g => { g.fillStyle = '#e4e0cc'; g.fillRect(34, 22, 60, 84); g.fillStyle = '#3f6b42'; g.fillRect(54, 34, 20, 60); g.fillRect(36, 54, 56, 20); g.strokeStyle = '#26301f'; g.lineWidth = 5; g.strokeRect(2, 2, 124, 124); }));
  HST.paper = px(cv(flat(206, 198, 172), g => { g.fillStyle = 'rgba(40,36,32,.8)'; for (let y = 16; y < 114; y += 9) for (let x = 12; x < 112; x += 9) if (R() < .82) g.fillRect(x, y, 4 + R() * 5, 3); }));
  { const c = document.createElement('canvas'); c.width = c.height = TS; const g = c.getContext('2d'); g.strokeStyle = '#8a8478'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); g.lineWidth = 2; for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(k * .5236) * 58, 64 + Math.sin(k * .5236) * 58); g.stroke(); } g.beginPath(); g.arc(64, 64, 8, 0, 7); g.fillStyle = '#6a5a48'; g.fill(); const d = g.getImageData(0, 0, TS, TS).data, t = { r: new Uint8Array(TS * TS), g: new Uint8Array(TS * TS), b: new Uint8Array(TS * TS), a: new Uint8Array(TS * TS) }; for (let i = 0; i < TS * TS; i++) { t.r[i] = d[i * 4]; t.g[i] = d[i * 4 + 1]; t.b[i] = d[i * 4 + 2]; t.a[i] = d[i * 4 + 3] > 90 ? 1 : 0; } HST.wheel = { near: t, far: t }; }

  // ---- 壁にはまる物：窓・扉・正面玄関 ----
  const wall = (draw, emit) => { const t = canvasTex(t1, draw), o = px(t); if (emit) { const e = new Uint8Array(TS * TS); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) if (emit(TM - x, y)) e[y * TS + x] = 190; o.near.emit = o.far.emit = e; } return o; };
  const WX = 28, WY = 26, WW = 72, WH = 58, pane = (x, y) => x > WX + 2 && x < WX + WW - 2 && y > WY + 2 && y < WY + WH - 2 && Math.abs(x - 64) > 2 && Math.abs(y - WY - 24) > 1;
  const window = view => wall(g => {
    g.save(); g.beginPath(); g.rect(WX, WY, WW, WH); g.clip(); g.translate(WX, WY); view(g); g.restore();
    g.strokeStyle = '#4c4438'; g.lineWidth = 5; g.strokeRect(WX, WY, WW, WH); g.lineWidth = 3.4; g.beginPath(); g.moveTo(64, WY); g.lineTo(64, WY + WH); g.moveTo(WX, WY + 24); g.lineTo(WX + WW, WY + 24); g.stroke(); g.fillStyle = '#6e665a'; g.fillRect(WX - 6, WY + WH, WW + 12, 5);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = .8; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(84, 38); g.lineTo(84 + nz(26), 38 + nz(24)); g.stroke(); }
  }, pane);
  const sky = (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, WH); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, WW, WH); }, haze = (g, k) => { g.fillStyle = `rgba(206,212,212,${k})`; g.fillRect(0, 0, WW, WH); };
  HST.win = window(g => { sky(g, '#c4cccc', '#aab2b0'); g.globalAlpha = .25; for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? '#dfe5e4' : '#949c9a'; g.beginPath(); g.ellipse(R() * 72, R() * 58, 22, 6, 0, 0, 7); g.fill(); } });
  // 霧の切れ間に見えるもの：Level 0 の黄色い部屋 / Level 10 の麦畑 / Level 11 の街 / Level 14 の赤い森 / 表の世界の夕方の町
  HST.views = [
    g => { g.fillStyle = '#cdb85e'; g.fillRect(0, 0, 72, 58); g.fillStyle = '#e8dca4'; g.beginPath(); g.moveTo(0, 0); g.lineTo(72, 0); g.lineTo(46, 20); g.lineTo(26, 20); g.fill(); g.fillStyle = '#94803e'; g.beginPath(); g.moveTo(0, 58); g.lineTo(72, 58); g.lineTo(46, 38); g.lineTo(26, 38); g.fill(); g.fillStyle = '#fffef0'; for (const [x, y, w] of [[26, 4, 20], [30, 12, 12]]) g.fillRect(x, y, w, 3); g.fillStyle = '#a8944a'; g.fillRect(26, 20, 7, 18); haze(g, .16); },
    g => { sky(g, '#c2cac8', '#d4dad4'); g.fillStyle = '#7d9354'; g.fillRect(0, 34, 72, 24); g.strokeStyle = '#a5b56c'; for (let k = 0; k < 90; k++) { const x = R() * 72, y = 36 + R() * 24; g.beginPath(); g.moveTo(x, y); g.lineTo(x + nz(3), y - 7); g.stroke(); } haze(g, .22); },
    g => { sky(g, '#7fb2dc', '#d3e4ee'); for (let k = 0; k < 8; k++) { const x = k * 9.5, h = 18 + R() * 28; g.fillStyle = ['#8c8f94', '#a69a8a', '#6f7c88'][k % 3]; g.fillRect(x, 58 - h, 9, h); g.fillStyle = '#d8e2e6'; for (let y = 60 - h; y < 56; y += 4) for (let i = 1; i < 8; i += 3) g.fillRect(x + i, y, 1.6, 2); } haze(g, .2); },
    g => { sky(g, '#2c2450', '#6b3070'); g.fillStyle = '#8c1626'; g.fillRect(0, 40, 72, 18); g.fillStyle = '#1b0f1e'; for (let k = 0; k < 13; k++) g.fillRect(R() * 72, 0, 1.5 + R() * 3, 42 + R() * 10); haze(g, .12); },
    g => { sky(g, '#54608c', '#f0a468'); g.fillStyle = '#3a3644'; g.beginPath(); g.moveTo(0, 58); g.lineTo(0, 36); g.lineTo(12, 27); g.lineTo(26, 36); g.lineTo(26, 40); g.lineTo(44, 40); g.lineTo(44, 34); g.lineTo(58, 25); g.lineTo(72, 34); g.lineTo(72, 58); g.fill(); g.fillStyle = '#ffd98a'; for (const [x, y] of [[7, 41], [15, 41], [52, 40], [61, 40]]) g.fillRect(x, y, 5, 5); g.strokeStyle = '#2b2832'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(35, 58); g.lineTo(35, 12); g.moveTo(29, 16); g.lineTo(41, 16); g.stroke(); g.lineWidth = .6; g.beginPath(); g.moveTo(0, 13); g.quadraticCurveTo(20, 21, 35, 16); g.quadraticCurveTo(52, 23, 72, 14); g.stroke(); haze(g, .1); },
  ].map(window);
  const door = (label, col, more) => wall(g => {
    g.fillStyle = '#2b2620'; g.fillRect(24, 22, 80, 106); g.fillStyle = col; g.fillRect(28, 26, 72, 102); g.fillStyle = 'rgba(0,0,0,.22)'; for (const y of [34, 84]) g.fillRect(36, y + (y < 50 ? 26 : 0), 56, y < 50 ? 18 : 34);
    g.strokeStyle = 'rgba(70,44,24,.55)'; for (let k = 0; k < 30; k++) { const x = 28 + R() * 72, y = 26 + R() * 90; g.lineWidth = .5 + R() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + nz(4), y + R() * 20); g.stroke(); }
    if (label) { g.fillStyle = '#d8d0b4'; g.fillRect(44, 34, 40, 20); g.fillStyle = '#1e1c1a'; g.font = 'bold 18px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 64, 45); }
    g.fillStyle = '#b8ae94'; g.beginPath(); g.arc(92, 80, 3.4, 0, 7); g.fill(); if (more) more(g);
  });
  HST.d409 = door('409', '#7b8a80'); HST.d312 = door('312', '#8c7a58'); HST.stuck = door('', '#6f7a74', g => { g.fillStyle = '#6a5438'; for (const [y, a] of [[52, .12], [88, -.1]]) { g.save(); g.translate(64, y); g.rotate(a); g.fillRect(-48, -5, 96, 10); g.fillStyle = '#7a6244'; g.restore(); } });
  HST.gate = wall(g => {
    g.fillStyle = '#23201c'; g.fillRect(4, 8, 120, 120); g.fillStyle = '#6d6a58'; g.fillRect(8, 24, 55, 104); g.fillRect(65, 24, 55, 104); g.fillStyle = '#d9d6bc'; for (const x of [15, 72]) for (const y of [32, 58]) g.fillRect(x, y, 41, 22); g.fillStyle = '#cfcab0'; g.fillRect(30, 9, 68, 13); g.fillStyle = '#2a2622'; g.font = 'bold 10px Arial, sans-serif'; g.textAlign = 'center'; g.fillText('MAIN GATE', 64, 19); g.fillStyle = '#fff6d4'; g.fillRect(63, 24, 2, 104); g.fillStyle = '#b09a5c'; g.fillRect(56, 82, 5, 16); g.fillRect(67, 82, 5, 16);
  }, (x, y) => (x >= 62 && x <= 65 && y > 24) || (y > 32 && y < 80 && Math.abs(y - 56) > 2 && ((x > 15 && x < 56) || (x > 72 && x < 113))));

  // ---- 幽霊：衛生兵（medic）と、頭に包帯を巻いた兵士（patient）。view：side（右向き）・front・back・sit ----
  const ghost = (kind, view, step) => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }); g.filter = 'blur(.8px)'; g.lineCap = 'round'; g.lineJoin = 'round';
    const M = kind === 'medic', coat = M ? '#dfe6e4' : '#a9b4a4', dk = M ? '#aab6b8' : '#7d8a7c', skin = '#cfd2c8', leg = M ? '#8d9896' : '#8f9a8c', s = Math.sin(step * 1.571) * 11, side = view === 'side', sit = view === 'sit', hy = sit ? 34 : 14, cx = 32;
    const line = (w, col, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    if (sit) { line(9, leg, cx, 86, cx + 17, 90, cx + 17, 120); line(9, dk, cx - 2, 86, cx + 13, 91, cx + 12, 121); }
    else if (side) { line(8, dk, cx, 72, cx - s * .5, 94, cx - s, 122); line(8, leg, cx, 72, cx + s * .7, 94, cx + s, 122); line(5, '#5c6260', cx + s, 123, cx + s + 5, 123); line(5, '#5c6260', cx - s, 123, cx - s + 5, 123); }
    else { line(8, leg, cx - 5, 72, cx - 6, 98 - s * .3, cx - 6, 122 - Math.max(0, s * .5)); line(8, leg, cx + 5, 72, cx + 6, 98 + s * .3, cx + 6, 122 - Math.max(0, -s * .5)); }
    if (side || sit) line(6, dk, cx - 1, hy + 22, cx - 3 - s * .5, hy + 40, cx + 2 - s, hy + 54);
    g.fillStyle = coat; g.beginPath(); const w = side || sit ? 8.5 : 13, b = hy + 62 + (M ? 14 : 0); g.moveTo(cx - w * .8, hy + 14); g.quadraticCurveTo(cx, hy + 10, cx + w * .8, hy + 14); g.lineTo(cx + w, sit ? 90 : b); g.lineTo(cx - w, sit ? 90 : b); g.closePath(); g.fill();
    if (side || sit) line(6.5, coat, cx, hy + 20, cx + 1 + s * .5, hy + 38, sit ? cx + 12 : cx + 6 + s, hy + 52); else { line(6, dk, cx - 13, hy + 19, cx - 16, hy + 38, cx - 15, hy + 56); line(6, dk, cx + 13, hy + 19, cx + 16, hy + 38, cx + 15, hy + 56); }
    g.fillStyle = skin; g.beginPath(); g.ellipse(cx + (sit ? 5 : side ? 1 : 0), hy + (sit ? 5 : 2), side || sit ? 7 : 6.8, 8.6, sit ? .35 : 0, 0, 7); g.fill(); g.fillRect(cx - 3, hy + 7, 6, 7);
    if (M) { g.fillStyle = '#c9d2cf'; g.beginPath(); g.ellipse(cx, hy - 4, 8, 4.4, 0, 3.14, 6.29); g.fill(); g.fillStyle = '#7f8d80'; g.fillRect(cx - 8, hy - 5, 16, 2.5); g.fillStyle = '#5d7c62'; g.fillRect(side ? cx - 2 : cx - 18, hy + 26, side ? 6 : 5, 6); if (!side) { g.fillStyle = dk; g.fillRect(cx - .8, hy + 16, 1.6, 58); } }
    else { g.strokeStyle = '#f0f0e6'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(cx + (sit ? 5 : side ? 1 : 0), hy + (sit ? 0 : -2), 7.2, 3, .12, 0, 7); g.stroke(); if (!sit) line(2.6, '#8b8168', cx + (side ? 12 : 20), hy + 26, cx + (side ? 13 + s * .4 : 21), 123); }
    if (view === 'front' || side || sit) { g.fillStyle = 'rgba(52,60,62,.75)'; const y = hy + (sit ? 5 : 2); if (view === 'front') { g.fillRect(cx - 4, y, 2.4, 1.8); g.fillRect(cx + 1.8, y, 2.4, 1.8); } else g.fillRect(cx + 5 + (sit ? 3 : 0), y, 2, 1.8); }
    const d = g.getImageData(0, 0, 64, 128).data, o = { w: 64, h: 128, r: new Uint8Array(8192), g: new Uint8Array(8192), b: new Uint8Array(8192), a: new Uint8Array(8192) };
    for (let i = 0; i < 8192; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] * Math.min(1, (128 - (i >> 6)) / 34); }   // 足もとは薄れて消える
    return o;
  };
  for (const k of ['medic', 'patient']) HSG[k] = { side: [0, 1, 2, 3].map(s => ghost(k, 'side', s)), front: [0, 1, 2, 3].map(s => ghost(k, 'front', s)), back: [0, 1, 2, 3].map(s => ghost(k, 'back', s)), sit: [ghost(k, 'sit', 0)] };
})();
