// ---------- Level 394η（赤いチューリップ畑）の絵：花・空・風車・小屋 ----------
const L394T = {}, L394_SW = 1536, L394_SH = 220;               // 空の絵の大きさ（横は 1 周、縦は仰角。上端が真上）
function l394Tex() {
  if (L394T.near) return L394T;
  const T = L394T, R = mulberry32(394), nz = k => (R() - .5) * k, f = makeFbm(7), pk = a => a[(R() * a.length) | 0], rgb = (c, k = 1) => `rgb(${c.map(v => Math.max(0, Math.min(255, v * k)) | 0)})`;
  // 切り抜きの絵
  const card = (w, h, draw, cut = 120) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); draw(q); const d = q.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) };
    for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > cut ? 1 : 0; } return o;
  };
  // 花 1 つ：つぼみのように閉じかけた、赤いチューリップ。(x, y) は花の付け根、s は花の高さ
  const bloom = (q, x, y, s, k, tilt = 0) => {
    q.save(); q.translate(x, y); q.rotate(tilt); const w = s * .37, pet = (x0, x1, top, c0, c1, bend) => {
      const g = q.createLinearGradient(0, -s, 0, 0); g.addColorStop(0, rgb(c0, k)); g.addColorStop(.6, rgb(c1, k)); g.addColorStop(1, rgb([c1[0] * .8, c1[1] * .7, c1[2] * .7], k)); q.fillStyle = g;
      q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(x0 * 1.25, -s * .04, x0 * 1.35, -s * .55, bend, -top); q.bezierCurveTo(x1 * 1.35, -s * .55, x1 * 1.25, -s * .04, 0, 0); q.fill(); };
    pet(-w * .9, w * .1, s * .97, [196, 26, 28], [158, 16, 22], -w * .5); pet(-w * .1, w * .9, s * .98, [206, 30, 30], [164, 18, 22], w * .52);          // 奥の花びら
    pet(-w * 1.02, w * .25, s * .9, [236, 58, 44], [198, 26, 28], -w * .72); pet(-w * .2, w * 1.02, s * .92, [230, 50, 42], [184, 22, 26], w * .74);
    pet(-w * .68, w * .68, s * .94, [252, 84, 62], [222, 38, 36], w * .04);                                                                             // 手前の花びら
    q.strokeStyle = rgb([255, 138, 108], k * .95); q.lineWidth = Math.max(.7, s * .03); q.beginPath(); q.moveTo(-w * .2, -s * .24); q.quadraticCurveTo(-w * .32, -s * .6, -w * .06, -s * .84); q.stroke();
    q.strokeStyle = rgb([150, 12, 18], k); q.lineWidth = Math.max(.6, s * .022); q.beginPath(); q.moveTo(w * .5, -s * .1); q.quadraticCurveTo(w * .66, -s * .5, w * .34, -s * .8); q.stroke(); q.restore();
  };
  const leaf = (q, x, y, h, lean, k) => { const g = q.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, rgb([92, 128, 74], k)); g.addColorStop(.5, rgb([56, 92, 50], k)); g.addColorStop(1, rgb([22, 42, 22], k)); q.fillStyle = g; q.beginPath(); q.moveTo(x - 3, y); q.quadraticCurveTo(x - 7 + lean * .4, y - h * .55, x + lean, y - h); q.quadraticCurveTo(x + 8 + lean * .4, y - h * .5, x + 4, y); q.fill(); };
  // 近くの株：花 2〜3 本と葉。絵の下端が地面
  T.near = Array.from({ length: 6 }, (_, j) => card(112, 112, q => {
    const n = 2 + (j % 2), xs = n === 2 ? [32, 78] : [22, 57, 90]; for (let k = 0; k < 9; k++) leaf(q, 10 + R() * 92, 112, 34 + R() * 40, nz(34), .62 + R() * .5);
    xs.map(x => [x + nz(12), 6 + R() * 26, .88 + R() * .2]).sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => { const s = 33 + R() * 5, b = y + s, lx = nz(12); q.strokeStyle = rgb([86, 122, 62], .8 + R() * .3); q.lineWidth = 3; q.beginPath(); q.moveTo(x, b - 3); q.quadraticCurveTo(x + lx, 84, x + lx * .6, 112); q.stroke(); bloom(q, x, b, s, k, nz(.26)); });
    for (let k = 0; k < 4; k++) leaf(q, 8 + R() * 96, 112, 26 + R() * 30, nz(30), .8 + R() * .5);
  }));
  // 遠くの株：花の帯。下は葉の暗がり
  const strip = (hue, n) => card(150, 30, q => { for (let x = 0; x < 150; x += 2) { const h = 13 + R() * 6; q.fillStyle = rgb(hue ? [112, 92, 40] : [38, 34, 20], .7 + R() * .6); q.fillRect(x, 30 - h, 2, h); } for (let k = 0; k < n; k++) { const x = 3 + R() * 144, y = 9 + R() * 14, s = 8 + R() * 2.4; if (hue) { q.fillStyle = rgb([222, 186, 98], .74 + R() * .4); q.fillRect(x, y - s, 1.6, s + 5); } else bloom(q, x, y, s, .8 + R() * .3, nz(.3)); } }, 100);
  T.far = [0, 1, 2, 3].map(() => strip(0, 40)); T.wheat = [0, 1].map(() => strip(1, 90));
  // 踏み倒された花
  T.lying = [0, 1, 2].map(() => card(120, 40, q => { for (let k = 0; k < 6; k++) { q.save(); q.translate(20 + R() * 80, 40); q.rotate((R() < .5 ? -1 : 1) * (1.15 + R() * .3)); leaf(q, 0, 0, 30 + R() * 26, nz(10), .7 + R() * .5); q.restore(); } for (let k = 0; k < 3; k++) { const x = 24 + k * 34, s = k & 1 ? 1 : -1; q.strokeStyle = rgb([84, 118, 60]); q.lineWidth = 2.4; q.beginPath(); q.moveTo(x - s * 24, 38); q.quadraticCurveTo(x - s * 8, 30, x, 33); q.stroke(); bloom(q, x, 33, 25, .84 + R() * .2, s * (1.2 + R() * .25)); } }));
  // 水に浮く花（上から斜めに見た形）
  T.float = [0, 1, 2].map(() => card(60, 34, q => { q.fillStyle = 'rgb(70,18,22)'; q.beginPath(); q.ellipse(30, 25, 24, 6, 0, 0, 7); q.fill(); bloom(q, 22 + R() * 14, 28, 27, 1, (R() < .5 ? -1 : 1) * (.7 + R() * .6)); }));
  // ---- くり返しの絵 ----
  const two = t => { const o = withMip(t); return o.near ? o : { near: t, far: t }; }, plain = (r, g, b, a = 6, n = 10) => makeTex((x, y) => { const v = f(x, y) * a + nz(n); return [r + v, g + v, b + v]; });
  T.canopy = two(l53Draw(plain(30, 34, 20, 4, 10), q => { for (let k = 0; k < 300; k++) { const s = 7 + R() * 5, x = R() * 128, y = R() * 128; for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) if (x + ox > -12 && x + ox < 140 && y + oy > -12 && y + oy < 140) { q.fillStyle = rgb([206 + (k % 5) * 9, 34 + (k % 4) * 9, 32], .74 + (k % 7) * .05); q.beginPath(); q.ellipse(x + ox, y + oy, s * .55, s * .5, 0, 0, 7); q.fill(); } } }));
  T.under = two(l53Draw(plain(58, 46, 34, 7, 14), q => { for (let k = 0; k < 150; k++) { const x = R() * 128, y = R() * 128, a = R() * 6.3, l = 14 + R() * 18; q.strokeStyle = rgb([44, 74, 38], .5 + R() * .7); q.lineWidth = 3 + R() * 4; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); } }));
  T.dirt = two(l53Draw(plain(166, 142, 108, 9, 20), q => { for (let k = 0; k < 46; k++) { let x = R() * 128, y = R() * 128; q.strokeStyle = `rgba(92,72,50,${.25 + R() * .35})`; q.lineWidth = .8 + R(); q.beginPath(); q.moveTo(x, y); for (let j = 0; j < 4; j++) q.lineTo(x += nz(26), y += nz(26)); q.stroke(); } for (let k = 0; k < 60; k++) { q.fillStyle = rgb([188, 170, 138], .7 + R() * .4); q.fillRect(R() * 128, R() * 128, 2, 1.5); } }));
  T.bed = two(l53Draw(plain(96, 70, 54, 6, 14), q => { for (let k = 0; k < 170; k++) { const x = R() * 128, y = R() * 128, a = R() * 6.3, l = 8 + R() * 20; q.strokeStyle = rgb(pk([[92, 104, 58], [70, 84, 46], [118, 118, 74]]), .7 + R() * .5); q.lineWidth = 1.5 + R() * 3; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); } }));
  const planks = (c, w, a, n) => makeTex((x, y) => { const b = (x / w) | 0, e = x % w < 1.2, v = Math.sin(y * .22 + f(x, y) * 3 + b * 7) * a + nz(n) + ((b * 7) % 5) * 5 - 10; return e ? c.map(q => q * .5) : c.map(q => q + v); });
  T.planks = two(planks([152, 116, 80], 16, 7, 12)); T.inner = two(planks([182, 146, 104], 16, 6, 10)); T.floor = two(planks([146, 112, 78], 21, 6, 12)); T.beam = two(planks([104, 78, 54], 64, 6, 10)); T.white = two(plain(226, 224, 216, 4, 8)); T.whiteP = two(planks([234, 233, 228], 13, 3, 6)); T.dark = two(plain(40, 40, 42, 4, 8)); T.iron = two(l53Draw(plain(124, 118, 112, 8, 14), q => { for (let k = 0; k < 26; k++) { q.fillStyle = `rgba(150,84,44,${R() * .5})`; q.beginPath(); q.arc(R() * 128, R() * 128, 3 + R() * 10, 0, 7); q.fill(); } }));
  // 風車の建屋：土壁・煉瓦・板張り（色は面のほうで変える）
  T.tower = [two(l53Draw(plain(172, 140, 104, 10, 14), q => { for (let k = 0; k < 40; k++) { q.fillStyle = `rgba(${R() < .5 ? '214,184,142' : '118,90,62'},.16)`; q.beginPath(); q.ellipse(R() * 128, R() * 128, 6 + R() * 16, 10 + R() * 22, 0, 0, 7); q.fill(); } })), two(makeTex((x, y) => { const r = (y / 8) | 0, e = y % 8 < 1 || (x + (r & 1) * 10) % 20 < 1.2, v = nz(14) + f(x, y) * 5 + ((((x + (r & 1) * 10) / 20 | 0) * 7 + r * 13) % 5) * 5; return e ? [168, 158, 142] : [170 + v, 118 + v, 92 + v]; })), two(planks([178, 168, 152], 13, 5, 10))];
  T.cap = two(makeTex((x, y) => { const e = y % 12 < 1.5 || (x + ((y / 12 | 0) & 1) * 8) % 16 < 1, v = nz(14) + f(x, y) * 5; return e ? [52, 58, 54] : [104 + v, 114 + v, 106 + v]; }));
  T.win = two(l53Draw(plain(206, 192, 164, 4, 6), q => { q.fillStyle = '#e8e2d2'; q.fillRect(0, 0, 128, 128); for (let x = 10; x < 118; x += 9) { q.fillStyle = `rgba(150,130,104,${.2 + R() * .3})`; q.fillRect(x, 10, 4, 108); } q.strokeStyle = '#56665e'; q.lineWidth = 12; q.strokeRect(5, 5, 118, 118); q.lineWidth = 6; q.beginPath(); q.moveTo(64, 5); q.lineTo(64, 123); q.moveTo(5, 64); q.lineTo(123, 64); q.stroke(); }));
  // 羽：u が軸からの距離、v が幅。骨は緑、布は赤（透けた格子つき）。白い風車は別の色
  const sail = (cloth, frame, edge, kind) => { const t = card(128, 128, q => { q.lineCap = 'butt'; q.fillStyle = frame; q.fillRect(0, 30, 128, 15); q.fillStyle = edge; q.fillRect(6, 0, 122, 9); for (let k = 0; k < 13; k++) { q.fillStyle = frame; q.fillRect(6 + k * 10, 4, 3.4, 30); } for (let k = 0; k < 17; k++) { q.fillStyle = frame; q.fillRect(8 + k * 7.4, 40, 2.4, 86); } for (const y of [66, 94, 122]) { q.fillStyle = frame; q.fillRect(8, y, 120, 4); } const g = q.createLinearGradient(0, 45, 0, 122); g.addColorStop(0, rgb(cloth, .8)); g.addColorStop(.4, rgb(cloth, 1.08)); g.addColorStop(1, rgb(cloth, .9)); q.fillStyle = g; q.beginPath(); if (kind === 1) { q.rect(16, 45, 110, 72); } else if (kind === 2) { q.moveTo(20, 45); q.lineTo(126, 45); q.lineTo(126, 118); q.lineTo(20, 88); } else { q.moveTo(16, 45); q.lineTo(126, 45); q.lineTo(126, 116); q.quadraticCurveTo(70, 104, 16, 114); } q.fill(); q.strokeStyle = rgb(cloth, .7); q.lineWidth = 1.2; for (let k = 0; k < 9; k++) { const x = 24 + k * 12; q.beginPath(); q.moveTo(x, 48); q.lineTo(x + nz(5), 104); q.stroke(); } }); return { near: t, far: t }; };
  T.sail = [0, 1, 2].map(k => sail([196, 74, 54], 'rgb(44,92,78)', 'rgb(214,216,206)', k)); T.sailB = [sail([64, 96, 138], 'rgb(210,206,192)', 'rgb(160,60,50)', 0), sail([214, 176, 92], 'rgb(84,66,48)', 'rgb(226,222,208)', 1)]; T.sailW = [sail([244, 244, 240], 'rgb(226,226,222)', 'rgb(250,250,248)', 0)];
  // ---- 小屋の中 ----
  T.crate = two(l53Draw(planks([190, 154, 106], 128, 5, 10), q => { for (const y of [0, 44, 88]) { q.fillStyle = 'rgba(60,40,22,.85)'; q.fillRect(0, y + 38, 128, 6); } q.fillStyle = 'rgba(120,88,54,.9)'; q.fillRect(0, 0, 13, 128); q.fillRect(115, 0, 13, 128); q.fillStyle = '#c03028'; for (let k = 0; k < 12; k++) { q.beginPath(); q.arc(16 + R() * 96, pk([41, 85]) + nz(3), 2.6, 0, 7); q.fill(); } }));
  T.blooms = two(l53Draw(plain(120, 18, 20, 4, 10), q => { for (let k = 0; k < 90; k++) bloom(q, R() * 128, 14 + R() * 124, 25 + R() * 7, .76 + (k / 90) * .32, nz(5)); }));
  T.sack = two(l53Draw(makeTex((x, y) => { const v = ((x + y) & 3 ? 5 : -14) + ((x ^ y) & 1 ? 5 : -5) + f(x, y) * 8 + nz(10); return [174 + v, 146 + v, 102 + v]; }), q => { q.strokeStyle = 'rgba(80,58,34,.6)'; q.lineWidth = 2; for (let k = 0; k < 5; k++) { q.beginPath(); q.moveTo(R() * 128, 0); q.quadraticCurveTo(R() * 128, 64, R() * 128, 128); q.stroke(); } }));
  T.door = two(l53Draw(planks([168, 128, 86], 25, 6, 10), q => { q.fillStyle = 'rgba(92,64,38,.9)'; q.fillRect(0, 16, 128, 12); q.fillRect(0, 98, 128, 12); q.strokeStyle = 'rgba(92,64,38,.9)'; q.lineWidth = 11; q.beginPath(); q.moveTo(8, 100); q.lineTo(120, 26); q.stroke(); q.fillStyle = '#2e2c2a'; q.fillRect(106, 58, 12, 16); })); T.paper = two(makeTex((x, y) => { const e = x % 32 < 2, v = nz(6) + (Math.abs(x % 32 - 17) + Math.abs(y % 32 - 16) < 5 ? -26 : 0); return e ? [196, 182, 150] : [222 + v, 210 + v, 180 + v]; })); T.glass = two(plain(150, 184, 200, 5, 4));
  // ---- 空：やや雲の多い晴れ。上ほど濃い青。雲は上が白く、底が灰色 ----
  {
    const N = vlNoise(3941), SW = L394_SW, SH = L394_SH, S = T.sky = new Uint32Array(SW * SH), D = new Float32Array(SW * (SH + 12)), P = 24;
    for (let y = 0; y < SH + 12; y++) for (let x = 0; x < SW; x++) {
      const v = Math.min(1, y / SH), u = x / SW * P, k = 5 + v * 11, w = Math.pow(v, .72) * k;                                       // 地平線の近くほど、雲は薄く平たく重なる
      const a = N(u * .5, w * .5, P * .5), b = N(u, w * 1.15, P), c = N(u * 2, w * 2.3 + 9, P * 2), d = N(u * 4, w * 4.4 + 3, P * 4), e = N(u * 8, w * 8.5, P * 8), h = N(u * 16, w * 15, P * 16);
      let q = a * .42 + b * .28 + (1 - Math.abs(c * 2 - 1)) * .13 + d * .09 + e * .05 + h * .03; D[y * SW + x] = q - (.47 + (v > .45 ? (v - .45) * .28 : 0) - (v < .3 ? (.3 - v) * .12 : 0));
    }
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const v = y / SH, i = y * SW + x, q = D[i], o = Math.pow(1 - v, 2.2), sr = 52 + 112 * o, sg = 112 + 88 * o, sb = 196 + 34 * o;       // 下の行ほど地平線
      let r = sr, g = sg, b = sb; const al = Math.max(0, Math.min(1, q * 13 + .1));
      if (al > 0) { let th = 0; for (let k = 1; k <= 5; k++) th += Math.max(0, D[Math.min(SH + 11, y + k * 2) * SW + x]); const sh = Math.min(1, th * 1.5 + Math.max(0, q) * .5), hz = Math.max(0, 1 - v * 5), l = 254 - sh * 58 + (N(x / 7, y / 5, 0) - .5) * 14, cr = l * .985, cg = l * .995, cb = Math.min(255, l * 1.02 + 4); const c2 = al * (1 - hz * .25); r += (cr - r) * c2; g += (cg - g) * c2; b += (cb - b) * c2; }
      S[i] = 0xff000000 | (Math.min(255, b) << 16) | (Math.min(255, g) << 8) | Math.min(255, r);
    }
  }
  return T;
}
