// ---------- Level 9（暗闇の郊外）の絵 ----------
// L9T：128x128 の絵（near / far の 2 段。a があれば、0 の画素は透ける）
// L9B：木や草の立て看板用の絵（{ w, h, r, g, b, a }。大きさは自由）
const L9T = {}, L9B = {};
(() => {
  const R = mulberry32(90909);
  const fa = makeFbm(7), fb = makeFbm(6), fc = makeFbm(5);
  const nz = k => (R() - .5) * k;
  const T = (name, fn) => { L9T[name] = withMip(makeTex(fn)); };
  // canvas に描いた絵を取り出す
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    draw(g);
    const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) };
    for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; }
    return o;
  };
  const alphaTex = (name, draw) => { const t = canvas(TS, TS, draw); L9T[name] = { near: t, far: t }; };

  // ---- 地面 ----
  T('asphalt', (x, y) => {
    let v = fa(x, y) * 4 + nz(26);
    if (R() < .05) v += 26;                                       // 骨材の粒
    if (Math.abs(fb(x, y) - .35) < .035) v -= 26;                 // ひび割れ
    return [66 + v, 69 + v, 72 + v];
  });
  T('conc', (x, y) => { const v = fa(x, y) * 7 + nz(16); return [142 + v, 141 + v, 134 + v]; });
  T('walk', (x, y) => { const v = fa(x, y) * 7 + nz(16) - (x < 2 || y < 2 ? 60 : 0); return [138 + v, 138 + v, 132 + v]; });
  T('lawn', (x, y) => { const v = fb(x, y) * 10 + nz(46); return [52 + v * .8, 78 + v, 34 + v * .5]; });
  T('field', (x, y) => { const v = fb(x, y) * 14 + nz(56); return [98 + v, 92 + v, 50 + v * .6]; });
  // 落ち葉（乗せる所だけ a=1）
  alphaTex('leaves', g => {
    for (let k = 0; k < 150; k++) {
      const x = R() * TS, y = R() * TS, s = 1.6 + R() * 2.6, a = R() * 6.3;
      g.fillStyle = ['#8a5a22', '#6b3d18', '#a8762c', '#54321a', '#93431c'][(R() * 5) | 0];
      for (const [ox, oy] of [[0, 0], [-TS, 0], [0, -TS], [-TS, -TS], [TS, 0], [0, TS]]) { g.beginPath(); g.ellipse(x + ox, y + oy, s, s * .55, a, 0, 7); g.fill(); }
    }
  });

  // ---- 家の外側（白っぽく描き、家ごとの色を掛ける） ----
  T('siding', (x, y) => { const e = y % 8; let v = fa(x, y) * 4 + nz(9); if (e === 0) v -= 62; else if (e === 1) v += 12; if ((x + ((y / 8) | 0) * 47) % 128 === 0) v -= 26; return [186 + v, 186 + v, 182 + v]; });
  T('brick', (x, y) => {
    const r = (y / 8) | 0, bx = (x + (r & 1 ? 8 : 0)) % 16;
    if (y % 8 === 0 || bx === 0) { const v = nz(16); return [168 + v, 164 + v, 156 + v]; }
    const id = (((x + (r & 1 ? 8 : 0)) / 16) | 0) * 7 + r * 13, v = Math.sin(id * 12.9) * 20 + nz(22);
    return [172 + v, 104 + v * .7, 82 + v * .6];
  });
  T('stucco', (x, y) => { const v = fa(x, y) * 8 + nz(26); return [180 + v, 176 + v, 166 + v]; });
  T('shingle', (x, y) => { const r = (y / 11) | 0, bx = (x + (r % 3) * 6) % 18; let v = nz(26) + Math.sin(r * 5.1 + ((x / 18) | 0) * 9) * 10; if (y % 11 === 0) v -= 58; if (bx === 0) v -= 34; return [120 + v, 118 + v, 116 + v]; });
  T('trim', (x, y) => { const v = nz(9) + fa(x, y) * 4; return [204 + v, 204 + v, 198 + v]; });
  T('garage', (x, y) => { const r = y % 32; let v = nz(8) + fa(x, y) * 3; if (r === 0) v -= 90; const px = x % 32, in1 = px > 4 && px < 28 && r > 6 && r < 27; if ((px === 4 || px === 28) && r > 5 && r < 28 || (r === 6 || r === 27) && px > 3 && px < 29) v -= 36; else if (in1) v -= 6; return [196 + v, 194 + v, 186 + v]; });
  const door = (r0, g0, b0) => (x, y) => {
    let v = nz(9) + fa(x, y) * 4;
    const p = (x0, x1, y0, y1) => { if (x < x0 || x > x1 || y < y0 || y > y1) return 0; const e = Math.min(x - x0, x1 - x, y - y0, y1 - y); return e < 2 ? -34 : e < 4 ? 14 : -5; };
    v += p(14, 58, 12, 48) + p(70, 114, 12, 48) + p(14, 58, 58, 116) + p(70, 114, 58, 116);
    if (x < 3 || x > 124 || y < 3) v -= 40;
    if (Math.hypot(x - 116, (y - 66) * 1.6) < 6) return [196, 172, 96];     // 取っ手
    return [r0 + v, g0 + v, b0 + v];
  };
  T('door0', door(122, 46, 38)); T('door1', door(46, 70, 58)); T('door2', door(92, 66, 44)); T('door3', door(188, 184, 172));
  // 「Fantasy」と書かれた扉（Level Fantasy へ）。暗い中でも読めるように、板を白く塗ってある
  L9T.doorF = withMip(canvasTex(makeTex(door(70, 104, 150)), g => { g.fillStyle = '#f4efdc'; g.fillRect(8, 40, 112, 30); g.strokeStyle = '#c8a24a'; g.lineWidth = 2; g.strokeRect(9, 41, 110, 28); g.fillStyle = '#28406e'; g.font = 'italic bold 27px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Fantasy', 64, 56, 104); }));
  L9T.doorD = withMip(canvasTex(makeTex(door(120, 62, 40)), g => { g.fillStyle = '#23386a'; g.fillRect(4, 6, 120, 46); g.fillStyle = '#16244a'; for (const x of [33, 63, 93]) g.fillRect(x, 14, 2, 38); g.fillStyle = '#f6efdc'; g.font = 'bold 26px "Yu Mincho",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'大衆食堂'].forEach((c, i) => g.fillText(c, 19 + i * 30, 30)); g.fillStyle = '#ffd890'; g.fillRect(24, 60, 80, 24); g.fillStyle = '#5a2c1a'; g.fillRect(62, 60, 4, 24); }));
  // 窓：暗いガラスと白い枠。横木の入り方が家ごとに違う
  [[2, 2], [1, 2], [3, 3], [1, 1]].forEach(([nx, ny], k) => T('glass' + k, (x, y) => {
    const fx = (x / TS * nx) % 1 * TS / nx, fy = (y / TS * ny) % 1 * TS / ny;
    if (x < 8 || y < 8 || x > 119 || y > 117 || (nx > 1 && (fx < 2.5 || fx > TS / nx - 2.5)) || (ny > 1 && (fy < 2.5 || fy > TS / ny - 2.5))) { const v = nz(10); return [200 + v, 200 + v, 194 + v]; }
    const c = x < 40 + fa(0, y) * 2 || x > 92 ? 16 : 0;                       // 奥に、閉じかけのカーテン
    const s = (x + y * .7) % 128 > 88 && (x + y * .7) % 128 < 98 ? 8 : 0;      // 空の映り込み
    return [11 + c + s, 14 + c + s, 17 + c * .8 + s];
  }));
  T('fence', (x, y) => { const px = x % 16; if (px < 1) return [10, 9, 8]; const v = fa(x * 3, y) * 9 + nz(18) - (y < 4 ? 20 : 0); return [116 + v, 96 + v, 74 + v]; });
  T('bark', (x, y) => { const v = fa(x * 4, y) * 14 + nz(26); return [70 + v, 58 + v, 46 + v]; });
  T('metal', (x, y) => { const v = fa(x, y * 3) * 5 + nz(10); return [120 + v, 122 + v, 124 + v]; });

  // ---- 家の中 ----
  T('plaster', (x, y) => { const v = fa(x, y) * 5 + nz(8); return [186 + v, 180 + v, 164 + v]; });
  T('paper', (x, y) => { const s = (x % 32), f = Math.hypot((x % 32) - 16, (y % 32) - 16); const v = fa(x, y) * 6 + nz(8) + (s < 2 ? -18 : 0) - (f < 6 ? 34 - f * 3 : 0); return [170 + v, 176 + v, 158 + v]; });
  T('paper2', (x, y) => { const v = fa(x, y) * 6 + nz(8) + ((x >> 3) & 1 ? 12 : -8); return [176 + v, 150 + v, 138 + v]; });
  T('boards', (x, y) => { const r = (y / 16) | 0, j = (x + r * 53) % 128; const v = fb(x * 2, r * 31 + y * .2) * 12 + nz(12) + Math.sin(r * 7) * 9 - (y % 16 === 0 || j === 0 ? 48 : 0); return [138 + v, 98 + v * .85, 62 + v * .7]; });
  T('tile', (x, y) => { const e = x % 32 < 1 || y % 32 < 1; const v = fa(x, y) * 5 + nz(8) + (((x >> 5) + (y >> 5)) & 1 ? 8 : -12) - (e ? 40 : 0); return [168 + v, 166 + v, 156 + v]; });
  T('rug', (x, y) => { const e = Math.min(x, y, 127 - x, 127 - y), v = nz(26) + ((x + y) % 24 < 3 ? 18 : 0); return e < 8 ? [150 + v, 128 + v, 90 + v] : [116 + v, 46 + v * .7, 42 + v * .7]; });
  T('wood', (x, y) => { const v = fb(x * 3, y * .5) * 14 + nz(12); return [150 + v, 108 + v * .85, 70 + v * .7]; });
  T('cloth', (x, y) => { const v = ((x >> 2) + (y >> 2) & 1 ? 3 : -3) + fa(x, y) * 9 + nz(12); return [186 + v, 186 + v, 182 + v]; });
  T('knit', (x, y) => {                                                     // V 字の編み目
    const c = x % 16, q = (y + Math.abs(c - 8) * 1.1) % 12; const v = nz(20) + (q < 3 ? -60 : q < 7 ? 22 : 0) - (c === 8 ? 26 : 0), band = ((y / 32) | 0) & 1;
    return band ? [176 + v, 62 + v * .8, 58 + v * .8] : [196 + v, 184 + v, 156 + v];
  });
  T('stove', (x, y) => { const v = nz(8); if (y < 24) return Math.hypot((x % 32) - 16, y - 12) < 6 ? [30, 30, 30] : [176 + v, 176 + v, 172 + v]; if (y > 40 && y < 92 && x > 16 && x < 112) return [22 + v, 22 + v, 24 + v]; return [196 + v, 196 + v, 190 + v]; });

  // ---- 矢印（標識と、路面の白い塗装） ----
  const arrow = (g, x0, y0, w, h, head) => { g.beginPath(); g.moveTo(x0, y0 + h * .32); g.lineTo(x0 + w - head, y0 + h * .32); g.lineTo(x0 + w - head, y0); g.lineTo(x0 + w, y0 + h / 2); g.lineTo(x0 + w - head, y0 + h); g.lineTo(x0 + w - head, y0 + h * .68); g.lineTo(x0, y0 + h * .68); g.closePath(); g.fill(); };
  alphaTex('sign', g => { g.fillStyle = '#17181a'; g.fillRect(0, 0, TS, TS); g.fillStyle = '#c9c6b8'; g.fillRect(4, 6, 120, 116); g.fillStyle = '#17181a'; arrow(g, 14, 24, 100, 80, 44); g.fillStyle = 'rgba(70,50,30,.5)'; for (let k = 0; k < 14; k++) g.fillRect(R() * TS, R() * TS, 1 + R() * 3, 3 + R() * 14); });
  alphaTex('paint', g => { g.fillStyle = '#d6d4c8'; arrow(g, 4, 26, 120, 76, 46); g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 420; k++) g.fillRect(R() * TS, R() * TS, 1 + R() * 3, 1 + R() * 2); });

  // ---- 立て看板：木・茂み・草 ----
  const shadeC = (r, g, b, k) => `rgb(${(r * k) | 0},${(g * k) | 0},${(b * k) | 0})`;
  // 針葉樹：枝を下から順に重ねる
  L9B.fir = [0, 1].map(() => canvas(150, 240, g => {
    g.fillStyle = '#3a2e22'; g.fillRect(71, 190, 8, 50);
    for (let y = 222; y > 8; y -= 3) {
      const k = (y - 6) / 216, w = 66 * Math.pow(k, .82) * (.72 + R() * .42);
      for (let s = -1; s < 2; s += 2) for (let q = 0; q < 5; q++) {
        const L = w * (.35 + R() * .65);
        g.strokeStyle = shadeC(58, 84, 52, .5 + R() * .8); g.lineWidth = 1 + R() * 2.4;
        g.beginPath(); g.moveTo(75, y - 10); g.quadraticCurveTo(75 + s * L * .5, y - 4 + R() * 6, 75 + s * L, y + 4 + R() * 8); g.stroke();
      }
    }
  }));
  // 枝分かれする木。leaf：葉の量
  const branchy = (leaf, cols) => canvas(200, 240, g => {
    const tips = [];
    const grow = (x, y, a, len, w, d) => {
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      g.strokeStyle = shadeC(94, 78, 62, .55 + R() * .5); g.lineWidth = w; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
      if (d < 4) tips.push([x2, y2]);
      if (d <= 0) return;
      const n = d > 4 ? 3 : 2 + (R() < .4 ? 1 : 0);
      for (let k = 0; k < n; k++) grow(x2, y2, a + (k - (n - 1) / 2) * (.42 + R() * .3) + (R() - .5) * .3 - Math.cos(a) * .06, len * (.68 + R() * .16), Math.max(1.1, w * .66), d - 1);
    };
    grow(100, 238, -Math.PI / 2, 62, 11, 6);
    for (let k = 0; k < leaf; k++) {
      const t = tips[(R() * tips.length) | 0], c = cols[(R() * cols.length) | 0];
      g.fillStyle = shadeC(c[0], c[1], c[2], .5 + R() * .8);
      g.beginPath(); g.ellipse(t[0] + (R() - .5) * 26, t[1] + (R() - .5) * 22, 1.5 + R() * 2.6, 1 + R() * 1.8, R() * 3, 0, 7); g.fill();
    }
  });
  L9B.bare = [branchy(0, []), branchy(60, [[120, 80, 40]])];
  L9B.leafy = [branchy(3400, [[120, 74, 34], [96, 58, 26], [130, 96, 44]]), branchy(3600, [[62, 82, 40], [78, 92, 44], [52, 70, 36]]), branchy(2200, [[136, 62, 34], [110, 48, 28]])];
  L9B.bush = [0, 1].map(() => canvas(120, 80, g => {
    for (let k = 0; k < 1500; k++) { const a = R() * 6.3, r = Math.sqrt(R()), x = 60 + Math.cos(a) * r * 54, y = 46 + Math.sin(a) * r * 34; g.fillStyle = shadeC(58, 80, 44, .35 + R() * .8 - (y - 40) * .006); g.beginPath(); g.ellipse(x, y, 2 + R() * 2, 1.4 + R() * 1.5, R() * 3, 0, 7); g.fill(); }
  }));
  L9B.grass = [0, 1, 2].map(() => canvas(96, 80, g => {
    for (let k = 0; k < 75; k++) { const x = 8 + R() * 80, h = 26 + R() * 52, b = (R() - .5) * 26; g.strokeStyle = shadeC(150, 138, 82, .4 + R() * .8); g.lineWidth = 1 + R() * 1.4; g.beginPath(); g.moveTo(x, 80); g.quadraticCurveTo(x + b * .3, 80 - h * .6, x + b, 80 - h); g.stroke(); }
  }));
})();
