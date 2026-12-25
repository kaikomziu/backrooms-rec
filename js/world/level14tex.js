// ---------- Level 14（血に染まった森）の絵 ----------
// L14T：128x128 の絵（near / far の 2 段。a があれば、0 の画素は透ける）/ L14B：立て看板用の絵（枝・草・動かない存在）
const L14T = {}, L14B = {};
(() => {
  const R = mulberry32(141414), fa = makeFbm(7), fb = makeFbm(6), fc = makeFbm(5), nz = k => (R() - .5) * k;
  const T = (name, fn) => { L14T[name] = withMip(makeTex(fn)); };
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); draw(g);
    const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) };
    for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 100 ? 1 : 0; }
    return o;
  };

  // ---- 地面：暗赤色の落ち葉。1 枚ずつ重ねて描く（端はつながる） ----
  const lf = canvas(TS, TS, g => {
    g.fillStyle = '#4a0a18'; g.fillRect(0, 0, TS, TS);
    for (let k = 0; k < 1500; k++) {
      const x = R() * TS, y = R() * TS, l = 2 + R() * 3.6, a = R() * 6.28, q = .35 + R() * .85 * Math.min(1, .4 + k / 1100), hot = R() < .16;
      g.fillStyle = hot ? `rgb(${255 * q | 0},${86 * q | 0},${74 * q | 0})` : `rgb(${206 * q | 0},${28 * q | 0},${50 * q | 0})`;
      for (const [ox, oy] of [[0, 0], [TS, 0], [-TS, 0], [0, TS], [0, -TS]]) { g.beginPath(); g.ellipse(x + ox, y + oy, l, l * .48, a, 0, 7); g.fill(); }
    }
    for (let k = 0; k < 46; k++) { g.fillStyle = '#ffc4cc'; g.fillRect(R() * TS | 0, R() * TS | 0, 1, 1); }   // 露
  });
  T('leaf', (x, y) => { const i = (y | 0) * TS + (x | 0); return [lf.r[i], lf.g[i], lf.b[i]]; });
  // ---- 樹皮：縦に裂けた、濡れた皮 ----
  T('bark', (x, y) => { const v = fb(x * 3, y * .5) * 24 + Math.sin(x * .59 + fa(x, y) * 4) * 13 + nz(20), w = R() < .012 ? 70 : 0; return [96 + v + w, 44 + v * .6 + w * .8, 66 + v * .75 + w]; });
  T('rock', (x, y) => { const v = fa(x, y) * 17 + fb(x * .6, y * 2) * 15 + nz(20); return [104 + v, 58 + v * .8, 80 + v * .9]; });
  T('soil', (x, y) => { const v = fa(x, y) * 12 + nz(26); return [92 + v, 34 + v * .6, 42 + v * .6]; });
  T('fall', (x, y) => { const n = fb(x * 3, y * .5) + fa(x * 5, y) * .6, v = n * 46 + nz(26), w = n > .75 ? 60 : 0; return [150 + v + w, 26 + v * .5 + w, 46 + v * .6 + w]; }); bloodFlow(L14T.fall);
  T('conc', (x, y) => { const v = fa(x, y) * 12 + nz(14) - (x % 64 < 2 || y % 64 < 2 ? 40 : 0) - Math.max(0, fc(x, y * .3)) * 26; return [150 + v, 134 + v, 146 + v]; });
  T('glass', (x, y) => { const e = x % 64 < 4 || y < 5 || y > 122, v = nz(8) + fa(x, y) * 8; return e ? [70 + v, 62 + v, 72 + v] : [150 + v + y * .3, 140 + v + y * .2, 118 + v]; });
  T('steel', (x, y) => { const v = fa(x, y) * 10 + nz(12) + (Math.abs(x % 32 - 16) < 1 ? 40 : 0); return [214 + v, 206 + v, 206 + v]; });
  T('gold', (x, y) => { const v = fa(x, y) * 14 + nz(20); return [190 + v, 140 + v, 66 + v * .6]; });
  T('cloth', (x, y) => { const v = nz(26) + ((x + y) % 4 < 2 ? 8 : 0) + fa(x, y) * 10; return [176 + v, 176 + v, 140 + v]; });
  T('denim', (x, y) => { const v = nz(24) + (x % 3 ? 0 : 14) + fa(x, y) * 10; return [104 + v, 112 + v, 150 + v]; });
  T('bone', (x, y) => { const v = fa(x, y) * 10 + nz(14); return [214 + v, 196 + v, 184 + v]; });
  { const t = canvas(TS, TS, g => { g.fillStyle = '#2a2026'; g.fillRect(0, 0, TS, TS); g.fillStyle = '#fff4d2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(64, 66); g.scale(.42, 2.3); g.font = 'bold 40px Arial, sans-serif'; g.fillText('SHOPPING MALL', 0, 0, 290); g.restore(); }); t.a = null; L14T.sign = { near: t, far: t }; }

  // ---- 立て看板：葉の落ちた枝 ----
  const twig = (g, x, y, a, l, w, n) => {
    const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l, q = .7 + R() * .5;
    g.strokeStyle = `rgb(${84 * q | 0},${36 * q | 0},${58 * q | 0})`; g.lineWidth = Math.max(1, w); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + X) / 2 + (R() - .5) * l * .3, (y + Y) / 2 + (R() - .5) * l * .3, X, Y); g.stroke();
    if (n <= 0) { if (R() < .16) { g.fillStyle = `rgb(${150 * q | 0},24,46)`; g.fillRect(X - 1, Y - 1, 3, 2); } return; }
    for (let k = 0, m = 2 + (R() < .4 ? 1 : 0); k < m; k++) twig(g, X, Y, a + (R() - .5) * 1.5 - (a + 1.57) * .08, l * (.62 + R() * .24), w * .62, n - 1);
  };
  L14B.crown = [0, 1, 2, 3, 4].map(() => canvas(200, 260, g => {
    g.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const y = 250 - k * 26 - R() * 12, s = k % 2 ? 1 : -1; twig(g, 100, y, -1.57 + s * (.55 + R() * .55), 34 - k * 1.8 + R() * 12, 4.6 - k * .36, 4); }
  }));
  // ---- 草とシダ：露に濡れた、暗い赤 ----
  L14B.grass = [0, 1, 2, 3].map(j => canvas(96, 60, g => {
    for (let k = 0; k < (j < 2 ? 60 : 9); k++) {
      const q = .45 + R() * .75, x = 48 + (R() - .5) * (j < 2 ? 74 : 20), h = 20 + R() * 36, b = (R() - .5) * (j < 2 ? 26 : 38);   // 葉先は垂らさない（虫の脚に見えるため）
      g.strokeStyle = `rgb(${176 * q | 0},${20 * q | 0},${46 * q | 0})`; g.lineWidth = 1 + R() * .9; g.beginPath(); g.moveTo(x, 60); g.quadraticCurveTo(x + b * .25, 60 - h, x + b, 60 - h); g.stroke();
      if (j >= 2) for (let i = 2; i < 12; i++) { const t = i / 12, u = 1 - t, px = u * u * x + 2 * u * t * (x + b * .25) + t * t * (x + b), py = u * u * 60 + 2 * u * t * (60 - h) + t * t * (60 - h), l = 7 * (1 - t) + 2; g.beginPath(); g.moveTo(px - l, py - 3); g.lineTo(px, py); g.lineTo(px + l, py - 3); g.stroke(); }
      if (R() < .4) { g.fillStyle = '#ffb6c4'; g.fillRect(x + b * .8, 60 - h * .85, 1, 1); }
    }
  }));
  // ---- 動かない存在（血や傷は描かない。暗がりの中の輪郭だけ） ----
  const dark = (g, q = 1) => { g.fillStyle = `rgb(${46 * q | 0},${22 * q | 0},${40 * q | 0})`; g.strokeStyle = g.fillStyle; g.lineCap = g.lineJoin = 'round'; };
  L14B.howl = canvas(120, 140, g => {                                        // 座って、右上の月へ鼻先を向けて吠えるもの
    dark(g); g.beginPath(); g.moveTo(26, 138); g.quadraticCurveTo(10, 104, 34, 78); g.quadraticCurveTo(50, 62, 54, 40); g.quadraticCurveTo(58, 26, 72, 24);          // 背中から首
    g.lineTo(98, 3); g.lineTo(101, 9); g.lineTo(85, 27); g.lineTo(104, 18); g.lineTo(104, 24); g.quadraticCurveTo(88, 42, 82, 52); g.quadraticCurveTo(78, 74, 80, 100); g.lineTo(82, 138); g.lineTo(70, 138); g.lineTo(66, 108); g.lineTo(58, 138); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(58, 34); g.lineTo(40, 30); g.lineTo(64, 24); g.fill();                                                                           // 後ろへ伏せた耳
    g.lineWidth = 8; g.beginPath(); g.moveTo(28, 132); g.quadraticCurveTo(12, 138, 3, 130); g.stroke();
    dark(g, 1.6); g.lineWidth = 1; for (let k = 0; k < 90; k++) { const y = 50 + R() * 78, x = 34 + R() * 34 - (y - 50) * .06; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 7); g.stroke(); }
  });
})();
// 地面に開いた星空・見上げた空の星（横：向き 360 度 / 縦：角度 0〜90 度）
const FO_SW = 2048, FO_SH = 512, foStar = new Uint8Array(FO_SW * FO_SH);
(() => {
  const R = mulberry32(1402);
  for (let k = 0; k < 15000; k++) { const x = R() * FO_SW | 0, y = R() * (FO_SH - 2) | 0, v = 70 + Math.pow(R(), 4) * 185 | 0, i = y * FO_SW + x; foStar[i] = v; if (v > 150) { foStar[i + 1] = v; foStar[i + FO_SW] = v; foStar[i + FO_SW + 1] = v * .8; } }
})();
