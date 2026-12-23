// ---------- Level 420η（古代の草原）の絵 ----------
// L420T：128×128 の絵（near / far の 2 段）／ L420B：立て看板用の絵（草・木・動物。w・h・r・g・b・a）／ L420S：空の絵
const L420T = {}, L420B = {}, L420S = { w: 1024, h: 200 };
function l420Tex() {
  if (L420T.grass) return L420T;
  const T = L420T, B = L420B, R = mulberry32(420420), fa = makeFbm(7), fb = makeFbm(6), fc = makeFbm(5), nz = k => (R() - .5) * k, ri = (a, b) => a + ((R() * (b - a + 1)) | 0), pk = a => a[(R() * a.length) | 0], rgb = (c, k = 1) => `rgb(${c.map(v => Math.max(0, Math.min(255, v * k)) | 0)})`;
  const S = (n, fn) => { T[n] = mip(makeTex(fn)); }, D = (n, base, fn, em) => { T[n] = mip(l53Draw(base, fn, em)); return T[n]; };
  // 地面と天幕は near / far を、箱はそのままの r・g・b を読むので、両方を持たせる
  const mip = t => ({ ...withMip(t), r: t.r, g: t.g, b: t.b });
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g); const d = g.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } return o; };
  // ---- 地面。草は、緑と枯れ草色の 2 枚を、場所ごとに混ぜる ----
  S('grass', (x, y) => { const v = fb(x, y) * 9 + nz(46), t = R() < .08 ? 26 : 0; return [80 + v + t, 98 + v + t, 52 + v * .7 + t * .6]; });
  S('dry', (x, y) => { const v = fa(x, y) * 9 + nz(44), t = R() < .1 ? 24 : 0; return [134 + v + t, 122 + v + t, 82 + v * .7 + t * .7]; });
  S('path', (x, y) => { const v = fa(x, y) * 8 + nz(22) + (R() < .02 ? 30 : 0); return [138 + v, 120 + v, 90 + v * .9]; });
  S('mud', (x, y) => { const v = fa(x, y) * 12 + nz(22); return [82 + v, 76 + v, 52 + v * .8]; });
  S('wheat', (x, y) => { const v = fb(x, y) * 8 + nz(52); return [176 + v, 146 + v, 74 + v * .7]; });
  S('forest', (x, y) => { const v = fb(x, y) * 10 + nz(34), t = R() < .06 ? 36 : 0; return [70 + v + t, 72 + v + t * .7, 42 + v * .7]; });
  S('sand', (x, y) => { const v = fa(x, y) * 7 + nz(22), t = R() < .025 ? -40 : R() < .012 ? 50 : 0; return [170 + v + t, 156 + v + t, 126 + v * .9 + t]; });
  T.kinds = [T.grass, T.path, T.sand, T.mud, T.wheat, T.forest, T.sand, T.sand];
  // 大きなむら：0〜255。広い草原が一色にならないように（端はつながる）
  T.macro = new Uint8Array(TS * TS); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) T.macro[y * TS + x] = Math.max(0, Math.min(255, 118 + fa(x, y) * 44 + fc(x * 2, y * 3) * 30 + nz(34)));
  // ---- 天幕・木・布 ----
  const felt = c => (x, y) => { const v = fa(x, y) * 6 + nz(12) - (y % 64 < 1 ? 26 : 0); return c.map(q => q + v); };
  S('felt', felt([214, 206, 188])); S('felt2', felt([196, 180, 152])); S('felt3', felt([170, 160, 148]));
  const band = (n, base, a, b) => D(n, base.near, c => { for (const y of [8, 92]) { c.fillStyle = a; c.fillRect(0, y, 128, 22); c.strokeStyle = b; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 128; x += 16) c.lineTo(x, y + (x / 16 % 2 ? 4 : 18)); c.stroke(); } c.strokeStyle = 'rgba(90,70,50,.55)'; c.lineWidth = 2; for (const y of [44, 72]) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke(); } });
  band('yurt0', T.felt, '#a8432f', '#ecd9a8'); band('yurt1', T.felt2, '#2f5f7a', '#e8e0c8'); band('yurt2', T.felt, '#4e7040', '#f0dca0'); band('yurt3', T.felt3, '#8a5a24', '#f2e2ba');
  S('wood', (x, y) => { const p = (x / 32) | 0, v = fb(x * 2, y * .4 + p * 21) * 10 + nz(14) - (x % 32 < 1 ? 50 : 0) + (p % 2) * 8; return [142 + v, 106 + v, 68 + v]; });
  S('log', (x, y) => { const v = fb(x * .4, y * 3) * 14 + nz(20); return [112 + v, 88 + v, 62 + v]; });
  S('stone', (x, y) => { const v = fa(x, y) * 12 + nz(20); return [142 + v, 140 + v, 130 + v]; }); S('white', (x, y) => { const v = nz(5); return [240 + v, 241 + v, 243 + v]; }); S('dark', () => { const v = nz(8); return [24 + v, 22 + v, 20 + v]; }); S('red', (x, y) => { const v = fa(x, y) * 7 + nz(12); return [184 + v, 62 + v, 40 + v]; });
  S('mound', (x, y) => { const v = fb(x, y) * 9 + nz(48); return [96 + v, 110 + v, 58 + v * .7]; });
  S('straw', (x, y) => { const v = Math.sin(x * .9 + fa(x, y) * 3) * 9 + nz(48); return [186 + v, 160 + v, 100 + v * .8]; });
  D('door', T.wood.near, c => { c.strokeStyle = '#e4c98a'; c.lineWidth = 4; c.strokeRect(10, 8, 108, 112); c.beginPath(); c.moveTo(64, 8); c.lineTo(64, 120); c.stroke(); c.fillStyle = '#a8432f'; for (const x of [36, 92]) { c.beginPath(); c.arc(x, 48, 14, 0, 7); c.fill(); } });
  T.cloth = [[178, 62, 46], [54, 100, 124], [206, 160, 70], [92, 120, 70], [138, 84, 126], [222, 212, 190]].map((k, i) => { const t = mip(l53Draw(l53Flat(...k, 14), c => { c.fillStyle = 'rgba(250,236,200,.6)'; for (let x = 0; x < 128; x += 32) i & 1 ? c.fillRect(x, 0, 12, 128) : (c.beginPath(), c.arc(x + 16, 64, 6, 0, 7), c.fill()); })); return t; });
  // 市の品：かご・壺・織物
  T.wares = [0, 1, 2, 3].map(k => mip(l53Draw(T.wood.near, c => { for (let r = 0; r < 3; r++) for (let x = 0; x < 4; x++) { const X = x * 32 + 16, Y = r * 42 + 24, col = [['#6f9fc0', '#d8d4c4', '#9c5a38'], ['#c84a34', '#d8a03a', '#7a9a48'], ['#3c8a5a', '#d6c14a', '#4a5a6a'], ['#b0563c', '#40688a', '#d8b864']][k][(x + r) % 3]; c.fillStyle = '#5c4226'; c.beginPath(); c.ellipse(X, Y + 8, 14, 9, 0, 0, 7); c.fill(); c.fillStyle = col; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(X - 8 + i * 4, Y + (i & 1) * 5, 5, 0, 7); c.fill(); } } })));
  const sign = (n, list, bg = [150, 116, 76]) => { const f = l53Flat(...bg, 12); T[n] = mip(l53Draw(f, c => l20Text(c, list))); };
  sign('sMarket', [['市', 64, 42, 64, '#3a2414', 80], ['とりかえっこ', 64, 100, 38, '#3a2414', 122]]); sign('sFood', [['みんなの', 64, 34, 26, '#3a2414', 118], ['食 堂', 64, 84, 46, '#a8322a', 118]], [226, 208, 170]); sign('sWood', [['木材', 64, 40, 50, '#3a2414', 110], ['ご自由に', 64, 98, 34, '#3a2414', 118]]); sign('sSite', [['ここに', 64, 34, 28, '#3a2414', 118], ['建てる', 64, 84, 36, '#3a2414', 118]]); sign('sYu', [['湯', 64, 66, 84, '#f4efe0', 110]], [44, 76, 110]); sign('sStn', [['駅', 64, 46, 58, '#fff', 100], ['二月 20η', 64, 102, 22, '#fff', 118]], [46, 90, 134]);
  T.target = mip(l53Draw(T.straw.near, c => { for (let k = 5; k > 0; k--) { c.fillStyle = k & 1 ? '#22201e' : '#f0ece0'; c.beginPath(); c.arc(64, 64, k * 11, 0, 7); c.fill(); } }));
  T.portal = l53Draw(T.dark.near, c => { for (let k = 60; k > 0; k -= 2) { c.strokeStyle = `hsl(${190 + k * 1.6},80%,${30 + (60 - k) * .8}%)`; c.lineWidth = 3; c.beginPath(); c.ellipse(64 + Math.sin(k) * 3, 64, k, k * 1.05, k * .1, 0, 7); c.stroke(); } }, () => 190);
  // ---- 草 ----
  const blades = (g, n, w, h, cols, lo, seed) => { for (let k = 0; k < n; k++) { const x = 3 + R() * (w - 6), l = h * (lo + R() * (1 - lo)), b = (R() - .5) * h * .42, q = .55 + R() * .6, c = pk(cols); g.strokeStyle = rgb(c, q); g.lineWidth = .8 + R() * 1.1; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + b * .15, h - l * .6, x + b, h - l); g.stroke(); if (seed && R() < seed) { g.lineWidth = 2.2; g.strokeStyle = rgb([190, 172, 128], q); g.beginPath(); g.moveTo(x + b * .8, h - l * .86); g.lineTo(x + b, h - l); g.stroke(); } } };
  const G = [104, 126, 62], G2 = [82, 108, 56], Y = [166, 150, 100], Y2 = [146, 124, 84];
  B.grass = [[G, G2, G, Y], [G, G2, Y], [Y, Y2, G], [Y, Y2, Y, G2]].map((c, i) => canvas(168, 84, g => blades(g, 170, 168, 84, c, .38, i > 1 ? .3 : .1)));
  B.wheat = [0, 1].map(() => canvas(160, 84, g => { blades(g, 120, 160, 84, [[196, 162, 82], [170, 136, 66]], .6, 0); for (let k = 0; k < 60; k++) { const x = 6 + R() * 148, y = 4 + R() * 26; g.fillStyle = rgb([214, 178, 92], .75 + R() * .4); g.beginPath(); g.ellipse(x, y + 6, 2.2, 7, (R() - .5) * .6, 0, 7); g.fill(); } }));
  B.reed = [0, 1].map(() => canvas(110, 150, g => { blades(g, 54, 110, 150, [[108, 130, 70], [150, 142, 90]], .5, 0); for (let k = 0; k < 9; k++) { const x = 12 + R() * 86, y = 12 + R() * 34; g.strokeStyle = '#8a8250'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 150); g.lineTo(x, y); g.stroke(); g.fillStyle = '#6a4326'; g.fillRect(x - 2.5, y, 5, 20); } }));
  // ---- 木：葉のかたまりを、下から上へ明るく重ねる ----
  const tree = (col, wide, fruit) => canvas(220, 260, g => {
    g.lineCap = 'round'; const br = (x, y, a, l, w, n) => { const X = x + Math.cos(a) * l, Y1 = y + Math.sin(a) * l; g.strokeStyle = rgb([92, 74, 56], .7 + R() * .4); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y1); g.stroke(); if (n) for (let k = 0; k < 3; k++) br(X, Y1, a + (R() - .5) * 1.5, l * .72, w * .6, n - 1); }; br(110, 260, -1.57, 78, 15, 3);
    const pts = []; for (let k = 0; k < 46; k++) { const a = R() * 6.28, d = Math.sqrt(R()); pts.push([110 + Math.cos(a) * d * wide, 100 + Math.sin(a) * d * 76]); } pts.sort((p, q) => q[1] - p[1]);
    for (const [x, y] of pts) for (let k = 0; k < 44; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * 25, X = x + Math.cos(a) * d, Y1 = y + Math.sin(a) * d * .8, q = .5 + (1 - Y1 / 220) * .5 + (Y1 < y ? .16 : -.12) + R() * .22; g.fillStyle = rgb(col, q); g.beginPath(); g.ellipse(X, Y1, 3.6, 2.2, R() * 3, 0, 7); g.fill(); }
    if (fruit) for (let k = 0; k < 34; k++) { const p = pk(pts); g.fillStyle = pk(['#c8402c', '#d8682e', '#b83428']); g.beginPath(); g.arc(p[0] + nz(34), p[1] + nz(30), 3.4, 0, 7); g.fill(); }
  });
  B.tree = [tree([96, 122, 58], 88), tree([84, 112, 62], 74), tree([118, 128, 62], 84), tree([74, 104, 60], 60)]; B.fruit = tree([98, 126, 60], 76, true);
  // ---- 動物：横・前・後ろ × 走る 4 コマ（0 は立ち止まった姿、graze は草を食む姿） ----
  const beast = (o, view, ph, graze) => canvas(128, 96, g => {
    const { c, leg, body, neck, head, H: hy } = o, dk = c.map(v => v * .68), lt = c.map(v => Math.min(255, v * 1.2)), hoof = [44, 36, 32], gy = 94; g.lineCap = g.lineJoin = 'round';
    const limb = (x, y, a, b, l, w, col) => { const x1 = x + Math.sin(a) * l * .52, y1 = y + Math.cos(a) * l * .52, x2 = x1 + Math.sin(b) * l * .5, y2 = y1 + Math.cos(b) * l * .5; g.strokeStyle = rgb(col); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); g.lineWidth = w * .66; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.strokeStyle = rgb(o.sock || hoof); g.lineWidth = w * .75; g.beginPath(); g.moveTo(x2, y2 - 1); g.lineTo(x2 + 1, y2); g.stroke(); };
    if (view) {   // 前・後ろ
      for (const s of [-1, 1]) limb(64 + s * body[1] * .55, gy - leg - 2, 0, 0, leg + 1, o.lw * 1.1, s < 0 ? dk : c);
      g.fillStyle = rgb(c); g.beginPath(); g.ellipse(64, hy, body[1] * .92, body[1] * 1.08, 0, 0, 7); g.fill(); g.fillStyle = rgb(lt); g.beginPath(); g.ellipse(64, hy - body[1] * .4, body[1] * .6, body[1] * .45, 0, 0, 7); g.fill(); if (o.fluff) fluff(64, hy, body[1], body[1] * 1.1);
      const hx = 64, hh = graze ? gy - 12 : hy - neck[1]; if (view === 1) { g.strokeStyle = rgb(c); g.lineWidth = neck[2]; g.beginPath(); g.moveTo(64, hy - 4); g.lineTo(hx, hh); g.stroke(); g.fillStyle = rgb(o.face || c, 1.04); g.beginPath(); g.ellipse(hx, hh + head[0] * .3, head[1] * .8, head[0] * .62, 0, 0, 7); g.fill(); g.fillStyle = '#1c1614'; for (const s of [-1, 1]) g.fillRect(hx + s * head[1] * .6 - 1, hh, 2, 2); ears(hx, hh - head[0] * .3, 1); }
      else { g.strokeStyle = rgb(o.mane || dk); g.lineWidth = o.tail[1]; g.beginPath(); g.moveTo(64, hy - 6); g.lineTo(66, hy - 6 + o.tail[0]); g.stroke(); if (!graze) { g.fillStyle = rgb(o.mane || dk); g.beginPath(); g.ellipse(64, hy - neck[1] * .8, head[1] * .7, head[0] * .5, 0, 0, 7); g.fill(); ears(64, hy - neck[1] - 2, 1); } } return;
    }
    const run = ph >= 0, p = ph * 1.5708, L = body[0], xF = 64 + L * .74, xB = 64 - L * .74, sw = (k, q) => run ? Math.sin(p + k) * .75 + q : 0, kn = k => run ? sw(k, 0) - Math.max(0, Math.cos(p + k)) * 1.05 : 0, up = run ? Math.sin(p) * 1.5 : 0, by = hy + up, ly = by + body[1] * .5, ll = gy - (hy + body[1] * .5);
    limb(xB + 3, ly, sw(.5, 0), kn(.5), ll, o.lw, dk); limb(xF - 3, ly, sw(2.4, 0), kn(2.4), ll, o.lw, dk);
    g.strokeStyle = rgb(o.mane || dk); g.lineWidth = o.tail[1]; g.beginPath(); g.moveTo(64 - L, by - body[1] * .4); g.quadraticCurveTo(64 - L - (run ? 12 : 5), by - (run ? 6 : 0), 64 - L - (run ? 18 : 5), by + o.tail[0] * (run ? .35 : 1)); g.stroke();
    g.fillStyle = rgb(c); g.beginPath(); g.ellipse(64, by, L, body[1], 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64 + L * .62, by - 1, body[1] * .98, body[1] * 1.04, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64 - L * .6, by - 1.5, body[1] * 1.02, body[1] * 1.03, 0, 0, 7); g.fill();
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(lt); g.globalAlpha = .5; g.beginPath(); g.ellipse(64, by - body[1] * .65, L * .95, body[1] * .42, 0, 0, 7); g.fill(); g.fillStyle = rgb(dk); g.beginPath(); g.ellipse(64, by + body[1] * .8, L * .9, body[1] * .34, 0, 0, 7); g.fill(); g.restore();
    if (o.spot) { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(o.spot); for (const [a, b, r] of [[-.5, -.3, .5], [.2, .2, .46], [.7, -.5, .4]]) { g.beginPath(); g.ellipse(64 + a * L, by + b * body[1], r * L * .7, r * body[1], .3, 0, 7); g.fill(); } g.restore(); }
    if (o.fluff) fluff(64, by, L * 1.02, body[1] * 1.06);
    limb(xB - 2, ly, sw(0, 0), kn(0), ll, o.lw, c); limb(xF + 1, ly, sw(1.9, 0), kn(1.9), ll, o.lw, c);
    const nx = 64 + L * .78, ny = by - body[1] * .35, hx = graze ? nx + neck[0] * 1.05 : nx + neck[0] + (run ? 3 : 0), hh = graze ? gy - 9 : by - neck[1] + (run ? 4 : 0); g.strokeStyle = rgb(c); g.lineWidth = neck[2]; g.beginPath(); g.moveTo(nx, ny); g.lineTo(hx, hh); g.stroke();
    if (o.mane) { g.strokeStyle = rgb(o.mane); g.lineWidth = neck[2] * .42; g.beginPath(); g.moveTo(nx - neck[2] * .55, ny - 3); g.lineTo(hx - neck[2] * .5, hh - 3); g.stroke(); }
    const ta = graze ? 1.25 : .62; g.fillStyle = rgb(o.face || c, 1.04); g.beginPath(); g.ellipse(hx + Math.cos(ta) * head[0] * .5, hh + Math.sin(ta) * head[0] * .5, head[0] * .72, head[1] * .56, ta, 0, 7); g.fill(); g.fillStyle = '#1a1412'; g.fillRect(hx + 2, hh, 1.8, 1.8); ears(hx, hh - 3, 0);
    function ears(x, y, both) { g.strokeStyle = rgb(o.ear || dk); g.lineWidth = 2.4; for (const s of both ? [-1, 1] : [0]) { g.beginPath(); g.moveTo(x + s * 4, y); g.lineTo(x + s * (o.flop ? 9 : 5) - (both ? 0 : 1), y + (o.flop ? 2 : -5)); g.stroke(); } if (o.horn) { g.strokeStyle = '#d8ceb4'; g.lineWidth = 2; for (const s of both ? [-1, 1] : [1]) { g.beginPath(); g.moveTo(x + s * 2, y - 1); g.quadraticCurveTo(x + (both ? s * 9 : -1), y - 4, x + (both ? s * 9 : o.horn[0]), y - o.horn[1]); g.stroke(); } } }
    function fluff(x, y, a, b) { for (let k = 0; k < 90; k++) { const t = R() * 6.28, d = Math.sqrt(R()); g.fillStyle = rgb(c, .82 + R() * .3 - Math.sin(t) * d * .14); g.beginPath(); g.arc(x + Math.cos(t) * a * d, y + Math.sin(t) * b * d, 3.6, 0, 7); g.fill(); } }
  });
  const horse = (c, mane, more) => ({ c, mane, leg: 38, lw: 6.4, body: [25, 11.5], neck: [15, 27, 11], head: [15, 11], tail: [24, 5], H: 46, ...more });
  const kinds = {
    horse0: horse([116, 70, 42], [40, 28, 24]), horse1: horse([54, 40, 36], [22, 18, 18]), horse2: horse([150, 96, 56], [92, 56, 34]), horse3: horse([176, 166, 150], [110, 104, 98]),
    cow0: { c: [142, 88, 56], leg: 28, lw: 7.6, body: [28, 15], neck: [12, 12, 14], head: [16, 13], tail: [24, 2.4], H: 52, horn: [6, 9], flop: true }, cow1: { c: [214, 206, 192], spot: [64, 52, 46], leg: 28, lw: 7.6, body: [28, 15], neck: [12, 12, 14], head: [16, 13], tail: [24, 2.4], H: 52, horn: [6, 9], flop: true },
    sheep: { c: [222, 214, 194], face: [96, 82, 70], leg: 22, lw: 4.6, body: [21, 14], neck: [10, 10, 9], head: [11, 9], tail: [6, 5], H: 60, fluff: true, flop: true, ear: [90, 76, 66] }, goat: { c: [178, 160, 134], leg: 28, lw: 4.6, body: [19, 10], neck: [10, 17, 7], head: [11, 8], tail: [-5, 4], H: 56, horn: [-7, 12] },
    boar: { c: [94, 78, 64], mane: [58, 46, 40], leg: 19, lw: 5.4, body: [23, 14], neck: [11, 3, 17], head: [18, 13], tail: [10, 2], H: 62 }, wolf: { c: [132, 130, 124], mane: [96, 94, 92], sock: [160, 154, 144], leg: 28, lw: 4.6, body: [22, 9.5], neck: [11, 13, 10], head: [13, 8], tail: [16, 6], H: 54 },
  };
  B.beast = {}; for (const k in kinds) B.beast[k] = { run: [0, 1, 2, 3].map(p => beast(kinds[k], 0, p)), stand: beast(kinds[k], 0, -1), graze: beast(kinds[k], 0, -1, true), front: beast(kinds[k], 1, -1), back: beast(kinds[k], 2, -1), frontG: beast(kinds[k], 1, -1, true) };
  B.salmon = canvas(64, 32, g => { g.fillStyle = '#8c9298'; g.beginPath(); g.ellipse(32, 16, 23, 7.5, 0, 0, 7); g.fill(); g.fillStyle = '#d8b8a8'; g.beginPath(); g.ellipse(32, 19, 20, 4, 0, 0, 7); g.fill(); g.fillStyle = '#6a7076'; g.beginPath(); g.moveTo(12, 16); g.lineTo(1, 6); g.lineTo(4, 16); g.lineTo(1, 27); g.fill(); g.fillStyle = '#181818'; g.fillRect(48, 13, 3, 3); });
  // ---- 空：うすい水色。低い所に、筋のような薄い雲（横 1 周はつながる） ----
  { const { w, h } = L420S; for (const k of 'rgb') L420S[k] = new Uint8Array(w * h); const s1 = makeFbm(9), s2 = makeFbm(8);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y / h, u = x / w * 128, n = s1(u * 3, y * 1.7) * .5 + s2(u * 5, y * 3.1) * .35, c = Math.max(0, Math.min(1, (n - .1) * 1.1)) * Math.min(1, q * 7) * (1 - q * .55) * .55, i = y * w + x, b = [186 - q * 62, 199 - q * 44, 208 - q * 16]; L420S.r[i] = b[0] + (232 - b[0]) * c; L420S.g[i] = b[1] + (235 - b[1]) * c; L420S.b[i] = b[2] + (238 - b[2]) * c; } }
  return T;
}
