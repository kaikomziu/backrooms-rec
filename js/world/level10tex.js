// ---------- Level 10（小麦畑）の絵 ----------
// L10T：128x128 の絵（near / far の 2 段。a があれば、0 の画素は透ける）/ L10B：立て看板用の絵（麦・天使の影）
const L10T = {}, L10B = {};
(() => {
  const R = mulberry32(101010);
  const fa = makeFbm(7), fb = makeFbm(6), fc = makeFbm(5);
  const nz = k => (R() - .5) * k;
  const T = (name, fn) => { L10T[name] = withMip(makeTex(fn)); };
  const canvas = (w, h, draw, soft) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    draw(g);
    const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) };
    for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = soft ? d[i * 4 + 3] : d[i * 4 + 3] > 110 ? 1 : 0; }
    return o;
  };
  const alphaTex = (name, draw) => { const t = canvas(TS, TS, draw); L10T[name] = { near: t, far: t }; };

  // ---- 地面 ----
  T('crop', (x, y) => { const v = fb(x, y) * 10 + nz(44), t = R() < .06 ? 1 : 0; return [78 + v + t * 46, 106 + v + t * 18, 58 + v * .7 + t * 8]; });
  T('dirt', (x, y) => { const v = fa(x, y) * 9 + nz(24) + (R() < .02 ? 34 : 0); return [122 + v, 104 + v, 80 + v * .9]; });

  // ---- 小屋と道具 ----
  T('planks', (x, y) => {                                                   // 風雨にさらされて灰色になった縦板
    const c = (x / 16) | 0, e = x % 16, v = fb(x * 3, y * .35 + c * 23) * 15 + nz(16) + Math.sin(c * 5.7) * 14 - (e === 0 ? 74 : e === 1 ? 16 : 0) - (Math.hypot(e - 8, (y + c * 37) % 90 - 40) < 2.4 ? 44 : 0);
    return [138 + v, 128 + v, 114 + v];
  });
  T('beam', (x, y) => { const v = fb(x * .4, y * 3) * 13 + nz(16); return [116 + v, 98 + v, 78 + v]; });
  T('roof', (x, y) => { const e = y % 21, v = fb(x * 2, y) * 12 + nz(18) - (e < 2 ? 50 : 0) - ((x + ((y / 21) | 0) * 13) % 26 < 1 ? 40 : 0); return [104 + v, 96 + v, 88 + v]; });
  T('hay', (x, y) => { const v = Math.sin(x * .9 + fa(x, y) * 3) * 10 + nz(62) - (x % 64 < 3 ? 40 : 0); return [176 + v, 152 + v, 88 + v * .7]; });
  T('stone', (x, y) => { const v = fa(x, y) * 9 + nz(26); return [142 + v, 140 + v, 134 + v]; });
  T('iron', (x, y) => { const k = fc(x, y) > .1 ? 1 : 0, v = fa(x, y) * 8 + nz(20); return k ? [116 + v, 74 + v * .8, 48 + v * .6] : [96 + v, 94 + v, 92 + v]; });
  T('bone', (x, y) => { const v = fa(x, y) * 9 + nz(14); return [206 + v, 198 + v, 176 + v]; });
  const paint = (r0, g0, b0) => (x, y) => { const q = fb(x, y) + fc(x, y) * .6, v = fa(x, y) * 6 + nz(12); return q > .75 ? [118 + v, 70 + v, 42 + v] : [r0 + v, g0 + v, b0 + v]; };
  T('red', paint(150, 52, 42)); T('blue', paint(104, 128, 138));
  T('dark', (x, y) => { const v = nz(14); return [40 + v, 40 + v, 40 + v]; });
  T('wheel', (x, y) => { const d = Math.hypot(x - 63.5, y - 63.5) / 64, v = nz(16); if (d > .62) return [42 + v + (Math.sin(Math.atan2(y - 63.5, x - 63.5) * 24) > .3 && d > .86 ? 22 : 0), 41 + v, 40 + v]; return d < .16 ? [70 + v, 60 + v, 52 + v] : [142 + v, 112 + v * .8, 60 + v * .6]; });
  T('glass', (x, y) => { const e = x < 7 || y < 7 || x > 120 || y > 120 || Math.abs(x - 64) < 4, v = nz(10); return e ? [104 + v, 126 + v, 134 + v] : [66 + y * .2 + v, 76 + y * .2 + v, 80 + y * .2 + v]; });
  alphaTex('hide', g => {                                                   // 壁に掛けた毛皮
    g.fillStyle = '#6b5038'; g.beginPath(); g.moveTo(52, 6); g.lineTo(76, 6); g.lineTo(84, 26); g.lineTo(118, 18); g.lineTo(122, 34); g.lineTo(96, 48); g.lineTo(98, 84); g.lineTo(120, 104); g.lineTo(108, 116); g.lineTo(84, 104); g.lineTo(68, 124); g.lineTo(60, 124); g.lineTo(44, 104); g.lineTo(20, 116); g.lineTo(8, 104); g.lineTo(30, 84); g.lineTo(32, 48); g.lineTo(6, 34); g.lineTo(10, 18); g.lineTo(44, 26); g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-atop';
    for (let k = 0; k < 2600; k++) { const x = R() * 128, y = R() * 128, c = 50 + R() * 90 - Math.abs(x - 64) * -.5; g.strokeStyle = `rgb(${c * 1.2 | 0},${c * .92 | 0},${c * .68 | 0})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - 64) * .06, y + 4 + R() * 4); g.stroke(); }
  });

  // ---- 穴だらけの灰色の塊と、流れ出る水 ----
  const holes = Array.from({ length: 58 }, () => [R() * 128, R() * 128, 1.6 + R() * R() * 6.5]);
  T('lump', (x, y) => {
    let v = fa(x, y) * 13 + nz(20), k = 1;
    for (const h of holes) { let dx = Math.abs(x - h[0]), dy = Math.abs(y - h[1]); dx = Math.min(dx, 128 - dx); dy = Math.min(dy, 128 - dy); const d = Math.hypot(dx, dy) / h[2]; if (d < 1) k = Math.min(k, .26 + d * d * .5); else if (d < 1.35) v += 7; }
    return [(116 + v) * k, (117 + v) * k, (113 + v) * k];
  });
  alphaTex('stream', g => { for (let k = 0; k < 90; k++) { const c = 190 + R() * 65; g.fillStyle = `rgb(${c * .92 | 0},${c * .97 | 0},${c | 0})`; const x = 34 + R() * 60, y = R() * 128, l = 14 + R() * 50; g.fillRect(x, y, 2 + R() * 6, l); g.fillRect(x, y - 128, 2 + R() * 6, l); } });
  T('pool', (x, y) => { const v = fa(x, y) * 8 + nz(6) + (Math.abs(fb(x, y)) < .06 ? 30 : 0); return [132 + v, 138 + v, 134 + v]; });

  // ---- 遠くに現れる街 ----
  T('tower', (x, y) => { const e = x % 16 < 5 || y % 16 < 6, v = nz(10) + fa(x, y) * 5, l = Math.sin(((x / 16) | 0) * 12.9 + ((y / 16) | 0) * 78.2) > .8 ? 60 : 0; return e ? [142 + v, 140 + v, 136 + v] : [62 + v + l, 74 + v + l, 86 + v + l * .8]; });
  T('road', (x, y) => { const v = fa(x, y) * 5 + nz(22); return [92 + v, 93 + v, 95 + v]; });

  // ---- 立て看板：麦。穂は出ているのに、いつまでも青い ----
  L10B.wheat = [0, 1, 2, 3].map(() => canvas(160, 80, g => {
    for (let k = 0; k < 150; k++) {
      const x = 4 + R() * 152, h = 40 + R() * 34, b = (R() - .5) * 20, q = .5 + R() * .65, tan = R() < .1;
      const col = tan ? [168, 148, 92] : [96, 128, 66];
      g.strokeStyle = `rgb(${col[0] * q | 0},${col[1] * q | 0},${col[2] * q | 0})`; g.lineWidth = 1 + R() * 1.3;
      g.beginPath(); g.moveTo(x, 80); g.quadraticCurveTo(x + b * .2, 80 - h * .6, x + b, 80 - h); g.stroke();
      if (R() < .5) {                                                       // 青い穂
        g.lineWidth = 3; g.strokeStyle = `rgb(${(col[0] + 26) * q | 0},${(col[1] + 18) * q | 0},${(col[2] + 14) * q | 0})`;
        g.beginPath(); g.moveTo(x + b, 80 - h); g.lineTo(x + b * 1.18, 80 - h - 8); g.stroke();
      }
    }
  }));
  // 天使の影：翼を広げた、輪郭のぼやけた人の形（透け具合をそのまま使う）
  L10B.angel = canvas(128, 128, g => {
    g.filter = 'blur(2.5px)'; g.fillStyle = '#fff';
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { g.globalAlpha = .55; g.beginPath(); const a = -1.25 + k * .22, L = 58 - k * 3.4; g.ellipse(64 + s * (6 + Math.cos(a) * L * .5), 44 + Math.sin(a) * L * .5, L * .52, 4.6, s > 0 ? a : Math.PI - a, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.beginPath(); g.arc(64, 26, 6.5, 0, 7); g.fill();
    g.beginPath(); g.moveTo(56, 35); g.lineTo(72, 35); g.lineTo(78, 112); g.lineTo(50, 112); g.closePath(); g.fill();
  }, true);
})();
