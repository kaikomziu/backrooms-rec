// ---------- Level 3（Electrical Station）の絵と、立体の部品 ----------
// 組み立ての道具（l2Kit）と、近づいたら組み立てる仕組み（l2Build・l2Dirty）は Level 2 と同じ物を使う
// 通路・節点・電気室・独房・上り階段・機械ごとに部品を作る。通路が組み変わったら、そこだけ作り直す
let ESB = null;
// 壁に沿う 3 本の管（どの通路でも同じ高さ）
const ESLANE = [{ z: .8, r: .014, d: .026, mat: 'paint', col: [52, 50, 50] }, { z: .752, r: .026, d: .042, mat: 'brass', col: [196, 142, 118] }, { z: .7, r: .016, d: .03, mat: 'steel', col: [142, 144, 146] }];
const ESCZ = [.935, .87];          // 天井の管と電線の棚の高さ（東西の通路 / 南北の通路）
const esCv = (bg, f) => withMip(canvasTex(makeTex(() => bg.map(v => v + (rnd() - .5) * 7)), g => { g.translate(TS, 0); g.scale(-1, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; f(g); }));
function esTex() {
  if (ESB) return ESB;
  const R = mulberry32(3303), fa = makeFbm(6), fb = makeFbm(5), nz = k => (R() - .5) * k, L2 = l2Tex(), T = { ...L2 };
  // 艶のあるレンガ：1 段 5 画素・横 16 画素。腰から下は、黒ずんだ濃い色で、境目に細い帯
  T.wall = [0, 40, 90].map((s, q) => withMip(makeTex((x, y) => {
    const row = y / 5 | 0, by = y % 5, X = (x + (row % 2) * 8) % 128, bx = X % 16, h = l2Hash(X >> 4, row, s), v = fa(x + s, y) * 7 + nz(6), low = y > 84, z = 1 - y / TS;
    if (y >= 81 && y <= 84) return y === 81 ? [176 + v, 150 + v, 108 + v] : [138 + v, 112 + v, 76 + v];
    if (by === 4 || bx === 15) return [44 + v * .5, 36 + v * .5, 32 + v * .5];
    let r = 134 + h * 40 + v, g = 52 + h * 18 + v * .6, b = 38 + h * 13 + v * .5; if (low) { r *= .5; g *= .72; b *= .82; }
    const gl = by === 0 ? 30 : by === 1 && bx > 2 && bx < 8 + h * 5 ? 44 * h + 12 : 0;                         // 釉薬の照り
    let k = 1; for (const l of ESLANE) { const u = (z - (l.z - l.r)) / (l.r * 2.4); if (Math.abs(u) < 1) k *= 1 - .5 * (1 - u * u); } if (y > 118) k *= .72;      // 管の影と足元の汚れ
    const so = q === 2 ? Math.max(0, fb(x, y * .5) - .15) * 70 : 0;                                              // 煤けた壁
    return [(r + gl - so) * k, (g + gl * .8 - so * .5) * k, (b + gl * .7 - so * .4) * k];
  })));
  const cl = f => withMip(makeTex((x, y) => { const v = fb(x, y) * 10 + nz(8), a = f(x, y) / TS - .5, q = Math.abs(a + .18) < .12 ? .62 : Math.abs(a - .2) < .07 ? .68 : 1, j = f(y, x) % 32 < 1.5 ? .7 : 1; return [74 + v, 66 + v, 58 + v].map(c => c * q * j); }));
  T.ceil = [cl((x, y) => y), cl(x => x)];
  // 計器盤・制御盤の扉（丸い計器 2 つ・表示灯・通気口・警告札）
  T.cab = esCv([128, 134, 124], g => {
    g.strokeStyle = '#4a4e48'; g.lineWidth = 3; g.strokeRect(4, 4, 120, 120); g.fillStyle = '#3a3e3a'; for (let k = 0; k < 6; k++) g.fillRect(24, 88 + k * 5, 80, 2.4);
    g.fillStyle = '#e0b52a'; g.beginPath(); g.moveTo(64, 22); g.lineTo(88, 62); g.lineTo(40, 62); g.fill(); g.fillStyle = '#1c1a14'; g.beginPath(); g.moveTo(67, 32); g.lineTo(58, 48); g.lineTo(64, 48); g.lineTo(60, 59); g.lineTo(71, 44); g.lineTo(65, 44); g.fill();
    g.fillStyle = '#2a2c2a'; g.fillRect(108, 58, 6, 22);
  });
  T.gauge = esCv([112, 120, 112], g => {
    for (const [x, y] of [[36, 38], [92, 38]]) { g.fillStyle = '#23241f'; g.beginPath(); g.arc(x, y, 25, 0, 7); g.fill(); g.fillStyle = '#e6dfc6'; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); g.strokeStyle = '#2a2620'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const a = 2.5 + k * .52; g.beginPath(); g.moveTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); g.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); g.stroke(); } g.strokeStyle = '#b02418'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 15, y - 7 + (x > 60 ? 12 : 0)); g.stroke(); }
    g.fillStyle = '#262a28'; for (let k = 0; k < 7; k++) g.fillRect(16, 76 + k * 6, 96, 3);
  });
  // 旧式のコンピューターの前面・画面・監視映像・テープのリール
  T.pc = esCv([176, 170, 148], g => { g.fillStyle = '#2b2a26'; g.fillRect(10, 8, 108, 62); for (let y = 0; y < 3; y++) for (let x = 0; x < 11; x++) { g.fillStyle = (x * 7 + y * 5) % 4 ? '#5c2018' : '#ff9a4a'; g.fillRect(14 + x * 9.4, 80 + y * 8, 5, 4); } g.fillStyle = '#6a6656'; g.fillRect(10, 110, 108, 8); });
  T.scr = esCv([12, 32, 18], g => { g.fillStyle = '#7dff9a'; g.font = 'bold 15px monospace'; ['> BREAKER', '> CHECK', '> PRINT', '> _'].forEach((s, i) => { g.textAlign = 'left'; g.fillText(s, 14, 26 + i * 25); }); });
  T.reel = esCv([60, 58, 54], g => { g.fillStyle = '#c9c4b2'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#3c241a'; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill(); g.fillStyle = '#c9c4b2'; g.beginPath(); g.arc(64, 64, 24, 0, 7); g.fill(); g.fillStyle = '#2c2a26'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(64 + Math.cos(k * 2.094) * 14, 64 + Math.sin(k * 2.094) * 14, 6, 0, 7); g.fill(); } });
  T.cam = [0, 1, 2].map(k => esCv([24, 34, 30], g => { const q = (x0, y0, x1, y1, x2, y2, x3, y3, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.fill(); }, c = 50 + k * 16; q(0, 128, 128, 128, c + 14, 74, c, 74, '#6f8a7a'); q(0, 0, c, 52, c, 74, 0, 128, '#4c6456'); q(128, 0, c + 14, 52, c + 14, 74, 128, 128, '#3f564a'); g.fillStyle = '#0c1210'; g.fillRect(c, 52, 14, 22); g.fillStyle = 'rgba(200,255,220,.18)'; for (let y = 0; y < 128; y += 4) g.fillRect(0, y, 128, 1.4); }));
  T.bars = withMip(makeTex((x, y) => { const v = fa(x, y) * 18 + nz(14); return [92 + v, 82 + v, 74 + v]; }));
  T.cloth = withMip(makeTex((x, y) => { const v = fa(x, y) * 16 + nz(12) - (x % 32 < 3 ? 26 : 0); return [142 + v, 136 + v, 118 + v]; }));
  return ESB = T;
}
// 札（A：横÷縦の比）。同じ札は一度だけ作る
const esCache = new Map();
function esPlate(text, sub, bg, fg, A) {
  const key = [text, sub, bg, fg, A].join('|');
  if (!esCache.has(key)) esCache.set(key, esCv(bg, g => {
    g.strokeStyle = g.fillStyle = fg; g.lineWidth = 4; g.strokeRect(6, 8, 116, 112);
    const put = (s, y, px) => { g.save(); g.font = `bold ${px}px sans-serif`; const k = Math.min(1 / A, 106 / g.measureText(s).width); g.translate(64, y); g.scale(k, 1); g.fillText(s, 0, 0); g.restore(); };
    put(text, sub ? 50 : 66, sub ? 58 : 74); if (sub) put(sub, 99, 27);
  }));
  return esCache.get(key);
}
const ES_COL = { room: [[34, 74, 150], '#f4f6ff'], danger: [[222, 180, 38], '#17140c'], exit: [[24, 128, 62], '#f4fff4'], stop: [[228, 224, 210], '#ae1f18'], name: [[230, 226, 212], '#1d3e8a'] };
const esSign = (kind, text, sub, A) => esPlate(text, sub, ...ES_COL[kind], A);

// ---------- 部品の一覧 ----------
function esParts(w, seed) {
  esTex(); w.seedK = seed % 991; const { edges, N, nx } = w, parts = []; w.leaks = []; w.nodePart = []; w.solids = [];
  const add = (x, y, r, far, make, on = () => true) => { const p = { x, y, r, far, q: [], on, fine: { x, y, r, far: 10, q: [] } }; p.make = () => make(p); parts.push(p); return p; };
  edges.forEach((e, k) => { const X = nx(e.a[0]) + (e.horiz ? 1 : .5), Y = nx(e.a[1]) + (e.horiz ? .5 : 1); e.part = add(X + (e.horiz ? 2.5 : 0), Y + (e.horiz ? 0 : 2.5), 2.6, 22, () => esEdge(w, e, k, X, Y), () => e.open); });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) w.nodePart[j * N + i] = add(nx(i) + .5, nx(j) + .5, .8, 22, () => esNode(w, i, j));
  for (const r of w.rooms) { r.part = add(r.x0 + 3.5, r.y0 + 3.5, 3.6, 15, p => esRoom(w, r, p)); esRoomSolids(w, r); }
  for (const c of w.cells) add(c.x + c.ix * .5, c.y + c.iy * .5, 1.2, 13, () => c.pit ? p421Cell3(w, c) : esCell(w, c), () => c.e.open);
  add(w.up.x, w.up.y + .5, 1.3, 20, () => esUp(w));
  for (const s of w.sprites) if (s.machine) add(s.x, s.y, .5, 18, p => esMachine(w, s, p));
  w.lazy = parts; w.parts = []; w.panes = []; w.wraiths = []; w.beams = [];
}
const esLamps = (w, x, y, r) => l2LampsNear(w, x, y, r).map(l => [l[0], l[1], .9]);
// 金網の付いた天井灯
function esLamp(B, T, x, y, on) {
  B.lathe([x, y, 1], [0, 0, -1], [[.075, 0], [.075, .025], [.055, .03]], T.iron, [210, 210, 210], 10);
  B.lathe([x, y, .97], [0, 0, -1], [[.05, 0], [.052, .03], [.036, .062], [0, .07]], T.white, on ? [255, 232, 190] : [92, 86, 74], 8, on ? [1.9, 1.68, 1.25] : null);
  for (const [a, b] of [[1, 0], [0, 1]]) B.tube([[x - a * .066, y - b * .066, .975], [x - a * .05, y - b * .05, .905], [x, y, .89], [x + a * .05, y + b * .05, .905], [x + a * .066, y + b * .066, .975]], .005, T.iron, [150, 150, 150], 4);
}
// 天井の銅の管と、電線を載せた棚。s0〜s1 の間
function esOver(w, B, F, T, q, s0, s1, h) {
  const z = ESCZ[h ? 0 : 1], al = h ? [1, 0, 0] : [0, 1, 0]; B.tube([q(s0, .2, z), q(s1, .2, z)], .04, T.brass, [188, 128, 104]); for (const v of [-.27, -.09]) B.box(q(s0, v - .006, z - .035), q(s1, v + .006, z + .012), T.steel, [118, 122, 122]);
  [[-.235, .015, [48, 46, 46]], [-.195, .018, [120, 40, 32]], [-.15, .015, [44, 44, 50]], [-.118, .011, [150, 120, 44]]].forEach(([v, r, c]) => B.tube([q(s0, v, z - .02), q(s1, v, z - .02)], r, T.paint, c, 6));
  for (let s = Math.ceil(s0 * 2) / 2 + .25; s < s1; s += .5) F.box(q(s - .012, -.27, z - .045), q(s + .012, -.09, z - .036), T.steel, [118, 122, 122]);
  for (let s = Math.ceil(s0) + .5; s < s1; s += 2) l2Collar(F, T.iron, [180, 180, 180], q(s, .2, z), al, .04, .016);
}

// ---------- 通路 1 本（s：通路に沿う位置 0〜5 / v：横の位置）----------
function esEdge(w, e, id, X, Y) {
  const T = esTex(), h = e.horiz, pt = h ? (s, v, z) => [X + s, Y + v, z] : (s, v, z) => [X + v, Y + s, z], al = h ? [1, 0, 0] : [0, 1, 0], lamps = esLamps(w, e.part.x, e.part.y, 4), B = l2Kit(w, lamps), F = l2Kit(w, lamps), H = (a, b = 0) => l2Hash(id + a * 13.7, w.seedK, b), leaks = [];
  esOver(w, B, F, T, pt, 0, 5, h); const g = w.lightGrid[l2At(w, pt(2.5, 0, 0))]; if (g) esLamp(B, T, ...pt(2.5, 0, 0).slice(0, 2), g === 2);
  for (const sd of [-1, 1]) {
    const n = h ? [0, -sd, 0] : [-sd, 0, 0], W = (c, a, d, z) => pt(c + a, sd * (.5 - d), z);
    for (const l of ESLANE) { B.tube([W(0, 0, l.d, l.z), W(5, 0, l.d, l.z)], l.r, T[l.mat], l.col, l.r > .02 ? 8 : 6); }
    for (const s of [.6, 2.5, 4.4]) { F.box(W(s, -.014, 0, .675), W(s, .014, .012, .83), T.iron, [220, 220, 220]); for (const l of ESLANE) l2Collar(F, T.iron, [190, 190, 190], W(s, 0, l.d, l.z), al, l.r, .01); }
    for (let k = 0; k < 5; k++) {
      const p = pt(k + .5, sd * .6, 0), t = cellAt(w, p[0], p[1]), i = l2At(w, p), P = (a, d, z) => W(k + .5, a, d, z); if (t === 0) continue;
      if (t === T_L3SIGN || t === T_L3VALVE) { esWall(w, B, F, T, t, i, P, n, h, al); continue; }
      const q = H(k + 7, sd), z0 = .24;
      if (q < .13) {                                                                       // 制御盤
        B.box(P(-.2, 0, z0), P(.2, .085, .61), T.cab, [205, 210, 200], { fit: h ? 'y' : 'x' }); F.box(P(-.215, 0, .61), P(.215, .1, .625), T.iron); B.tube([P(-.1, .04, .62), P(-.1, .04, .7)], .014, T.steel, [150, 150, 150], 6); B.tube([P(.08, .042, .62), P(.08, .042, .752)], .018, T.brass, [180, 130, 106], 6);
        const on = H(k, 5 + sd) < .5; F.lathe(P(.12, .085, .575), n, [[.012, 0], [.01, .01], [0, .014]], T.white, on ? [90, 255, 120] : [255, 150, 60], 6, on ? [.5, 1.5, .7] : [1.7, .85, .3]);
      } else if (q < .21) {                                                                // 計器の板
        B.box(P(-.24, 0, .34), P(.24, .04, .6), T.gauge, [200, 206, 196], { fit: h ? 'y' : 'x' }); for (const s of [-1, 1]) F.tube([P(s * .13, .03, .6), P(s * .13, .03, .7)], .01, T.steel, [150, 150, 150], 5); F.tube([P(0, .03, .34), P(0, .03, 0)], .012, T.paint, [50, 48, 48], 5);
      } else if (q < .28) {                                                                // 床まで下りる銅の管
        B.tube([P(0, .042, .752), P(0, .042, 0)], .026, T.brass, [188, 134, 110]); for (const z of [.12, .6]) l2Collar(F, T.iron, [190, 190, 190], P(0, .042, z), [0, 0, 1], .026, .014); F.lathe(P(0, .042, .02), [0, 0, 1], [[.055, -.02], [.055, 0], [.03, .01]], T.iron, [190, 190, 190], 8);
        if (H(k, 9) < .3) leaks.push({ p: P(0, .075, .6), n: [n[0], n[1], .3], k: H(k, 4) });
      } else if (q < .36) for (const a of [-.17, 0, .17]) { B.box(P(a - .07, 0, .42), P(a + .07, .06, .6), T.paint, a ? [96, 104, 98] : [148, 60, 42]); F.box(P(a - .012, .06, .47), P(a + .012, .085, .54), T.iron, [230, 230, 230]); F.tube([P(a, .024, .6), P(a, .024, .7)], .01, T.steel, [150, 150, 150], 5); }      // 開閉器の箱が 3 つ
      else if (q < .42) { const c = H(k, 3) < .5 ? [52, 50, 50] : [128, 44, 34]; B.tube([P(-.42, .03, .7), P(-.36, .05, .56), P(-.1, .06, .47), P(.2, .06, .5), P(.38, .05, .58), P(.42, .03, .7)], .013, T.paint, c, 6, .1); }                                     // たるんだ電線
    }
  }
  return { q: B.Q, fine: F.Q, leaks };
}
// 札とバルブ
function esWall(w, B, F, T, t, i, P, n, h, al) {
  if (t === T_L3SIGN) { const s = w.signs.get(i); B.box(P(-.27, 0, .4), P(.27, .014, .62), T.iron); B.box(P(-.255, .014, .412), P(.255, .022, .608), esSign(s[0], s[1], s[2], 2.6), [215, 215, 215], { fit: h ? 'y' : 'x' }); return; }
  B.tube([P(0, .042, .752), P(0, .042, 0)], .026, T.rust, [200, 160, 140]); for (const z of [.14, .62]) l2Collar(F, T.iron, [200, 200, 200], P(0, .042, z), [0, 0, 1], .026, .016); l2Collar(F, T.brass, [170, 160, 140], P(0, .042, .46), [0, 0, 1], .03, .04); l2Valve(B, T, P(0, .125, .46), n, al, .08, [186, 34, 26]);
}

// ---------- 節点（曲がり角・分かれ道）----------
function esNode(w, i, j) {
  const T = esTex(), X = w.nx(i) + .5, Y = w.nx(j) + .5, lamps = esLamps(w, X, Y, 4), B = l2Kit(w, lamps), F = l2Kit(w, lamps), op = w.nodeEdge(i, j).map(e => !!(e && e.open)), ex = i === w.exit.ni && j === w.exit.nj;
  for (const sx of [1, -1]) for (const sy of [1, -1]) {
    const ox = op[sx > 0 ? 0 : 1], oy = op[sy > 0 ? 2 : 3];
    for (const l of ESLANE) {
      const px = X + sx * (.5 - l.d), py = Y + sy * (.5 - l.d), z = l.z, go = p => B.tube(p, l.r, T[l.mat], l.col, l.r > .02 ? 8 : 6);
      if (ox && oy) go([[X + sx * .5, py, z], [px, py, z], [px, Y + sy * .5, z]]); else if (ox) go([[X, py, z], [X + sx * .5, py, z]]); else if (oy) go([[px, Y, z], [px, Y + sy * .5, z]]); else go([[X, py, z], [px, py, z], [px, Y, z]]);
    }
  }
  for (const h of [1, 0]) { const a = op[h ? 1 : 3], b = op[h ? 0 : 2]; if (a || b) { const q = h ? (s, v, z) => [X + s, Y + v, z] : (s, v, z) => [X + v, Y + s, z], al = h ? [1, 0, 0] : [0, 1, 0]; esOver(w, B, F, T, q, -.5, .5, h); if (!a) l2Flange(F, T, q(-.5, .2, ESCZ[h ? 0 : 1]), al, .036); if (!b) l2Flange(F, T, q(.5, .2, ESCZ[h ? 0 : 1]), al.map(v => -v), .036); } }
  esLamp(B, T, X, Y, w.lightGrid[l2At(w, [X, Y])] === 2);
  // 分かれ道の吊り札：いちばん近い電気室（錠が外れたあとは非常口）を、どの向きから見ても指す
  const d = w.guide && w.guide[j * w.N + i];
  if (d && !ex && op.filter(v => v).length > 2) {
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], [tx, ty] = D[d.k], r = .19; for (const s of [-1, 1]) F.tube([[X + s * .12, Y + s * .12, .81], [X + s * .12, Y + s * .12, 1]], .006, T.iron, [200, 200, 200], 4);
    B.box([X - r - .008, Y - r - .008, .805], [X + r + .008, Y + r + .008, .82], T.iron); B.box([X - r - .008, Y - r - .008, .655], [X + r + .008, Y + r + .008, .665], T.iron);
    for (const [nx, ny] of D) {
      const f = [-nx, -ny], a = f[0] * tx + f[1] * ty > .5 ? '↑' : f[0] * tx + f[1] * ty < -.5 ? '↓' : -f[1] * tx + f[0] * ty > 0 ? '→' : '←', nm = d.exit ? '非常口' : '電気室', tex = esSign(d.exit ? 'exit' : 'room', a === '←' ? a + nm : nm + a, '', 2.6);
      const c = (u, z) => [X + nx * r - ny * u, Y + ny * r + nx * u, z]; B.quad([c(-r, .805), c(r, .805), c(r, .665), c(-r, .665)], [.999, 0, 0, 0, 0, .999, .999, .999], [nx, ny, 0], tex, [210, 210, 210], null, [.95, .95, .92]);
    }
  }
  if (ex) {                                                                                // 非常口：両開きの扉・押し棒・灯り
    const P = (a, d, z) => [X + .5 - d, Y + a, z], on = w.map[w.exit.i] === T_L3EXIT1; for (const s of [-1, 1]) { B.box(P(s * .005, 0, 0), P(s * .27, .03, .6), T.paint, on ? [84, 128, 100] : [76, 98, 86]); B.box(P(s * .27, 0, 0), P(s * .31, .05, .635), T.iron, [230, 220, 210]); B.box(P(s * .08, .03, .34), P(s * .2, .032, .54), T.white, [62, 76, 74]); B.tube([P(s * .03, .065, .27), P(s * .24, .065, .27)], .012, T.steel, [190, 190, 190], 6); for (const a of [.05, .22]) F.box(P(s * a - .01, .03, .255), P(s * a + .01, .07, .285), T.iron); }
    B.box(P(-.31, 0, .6), P(.31, .05, .635), T.iron, [230, 220, 210]); B.box(P(-.24, .0, .65), P(.24, .09, .82), T.iron); B.quad([P(-.225, .092, .81), P(.225, .092, .81), P(.225, .092, .66), P(-.225, .092, .66)], [0, 0, .999, 0, .999, .999, 0, .999], [-1, 0, 0], esSign('exit', '非常口', 'EXIT', 2.9), on ? [220, 220, 220] : [90, 90, 90], null, on ? [1.5, 1.5, 1.4] : null);
    F.box(P(.35, 0, .3), P(.45, .05, .46), T.iron); F.lathe(P(.4, .05, .42), [-1, 0, 0], [[.016, 0], [.013, .012], [0, .018]], T.white, on ? [80, 255, 120] : [255, 60, 40], 8, on ? [.6, 2, .9] : [2, .5, .35]);
  }
  return { q: B.Q, fine: F.Q };
}
// いちばん近い、まだ暗い電気室（開いたあとは非常口）へ向かう向きを、節点ごとに求める。変わった節点の札だけ作り直す
function esGuide(w) {
  const { MW, N } = w, n = w.map.length, d = new Int32Array(n).fill(-1), Q = [], open = w.map[w.exit.i] === T_L3EXIT1, old = w.guide || [];
  if (open) Q.push(w.exit.i - 1); else for (const r of w.rooms) if (!r.powered) Q.push(r.y0 * MW + r.x0 + 3); for (const i of Q) d[i] = 0;
  for (let h = 0; h < Q.length; h++) for (const o of [1, -1, MW, -MW]) { const j = Q[h] + o; if (!w.map[j] && d[j] < 0) { d[j] = d[Q[h]] + 1; Q.push(j); } }
  w.guide = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = w.nx(j) * MW + w.nx(i), k = [1, -1, MW, -MW].findIndex(o => !w.map[c + o] && d[c + o] >= 0 && d[c + o] === d[c] - 1), q = j * N + i; w.guide[q] = k < 0 ? null : { k, exit: open }; if ((old[q] && old[q].k * 2 + old[q].exit) !== (w.guide[q] && k * 2 + open)) w.nodePart[q].ok = false; }
}

// ---------- 電気室（横 5×奥行き 4 マス。入口は北、ブレーカーは南の壁）----------
function esRoomSolids(w, r) { const x = r.x0, y = r.y0, S = (a, b, c, d) => w.solids.push({ x0: x + a, y0: y + b, x1: x + c, y1: y + d }); S(2.75, 3.5, 4.3, 4.25); S(1, 2, 2.75, 2.42); S(4.25, 2, 6, 2.42); S(1, 3.85, 1.34, 5.15); S(5.62, 3.85, 6, 5.15); S(1, 5.5, 1.5, 6); }
function esRoom(w, r, part) {
  const T = esTex(), x0 = r.x0, y0 = r.y0, lamps = esLamps(w, x0 + 3, y0 + 4, 4), B = l2Kit(w, lamps), F = l2Kit(w, lamps), on = r.powered, at = (a, b, z) => [x0 + a, y0 + b, z], bx = (a, b, z, c, d, e, t, col, o) => B.box(at(a, b, z), at(c, d, e), t, col, o), fx = (a, b, z, c, d, e, t, col, o) => F.box(at(a, b, z), at(c, d, e), t, col, o);
  for (const [a, b] of [[2, 4.5], [5, 4.5], [3.5, 2.5]]) esLamp(B, T, x0 + a, y0 + b, on);
  // 入口：下がり壁・枠・光る看板・表示灯
  bx(3, 1, .7, 4, 2, 1, T.wall[0]); for (const s of [3, 3.95]) bx(s, 1.02, 0, s + .05, 1.1, .7, T.iron, [230, 220, 210]); bx(3, 1.02, .66, 4, 1.1, .7, T.iron, [230, 220, 210]);
  bx(3.12, .9, .83, 3.88, .98, .99, T.iron); B.quad([at(3.14, .895, .98), at(3.86, .895, .98), at(3.86, .895, .84), at(3.14, .895, .84)], [.999, 0, 0, 0, 0, .999, .999, .999], [0, -1, 0], esSign('room', `第${r.no}電気室`, '', 5), [220, 220, 220], null, [1.1, 1.1, 1.05]);
  B.lathe(at(4.12, .995, .56), [0, -1, 0], [[.03, 0], [.026, .02], [0, .034]], T.white, on ? [90, 255, 130] : [255, 60, 40], 8, on ? [.6, 2, .9] : [2, .45, .3]);
  // 部屋の名札
  bx(2.23, .986, .4, 2.77, 1, .62, T.iron); bx(2.245, .978, .412, 2.755, .987, .608, esSign('name', `第${r.no}電気室`, `ELECTRICAL ROOM ${r.no}`, 2.6), [215, 215, 215], { fit: 'y' });
  // 発電機：台・胴・はずみ車・排気管
  bx(2.75, 3.52, 0, 4.25, 4.23, .06, T.iron, [200, 200, 200]); B.lathe(at(2.95, 3.875, .33), [1, 0, 0], [[0, 0], [.17, 0], [.235, .03], [.235, .68], [.17, .71], [0, .71]], T.paint, [92, 116, 96], 14); for (const s of [.12, .34, .56]) B.lathe(at(2.95 + s, 3.875, .33), [1, 0, 0], [[.235, 0], [.25, .001], [.25, .03], [.235, .031]], T.iron, [210, 210, 210], 14);
  for (const s of [3, 3.52]) bx(s, 3.65, .06, s + .1, 4.1, .16, T.iron); bx(3.7, 3.65, .06, 3.96, 4.1, .52, T.paint, [104, 124, 104]); B.tube([at(3.83, 3.875, .52), at(3.83, 3.875, 1)], .035, T.rust, [190, 150, 130]); l2Flange(F, T, at(3.83, 3.875, 1), [0, 0, -1], .035); B.lathe(at(3.96, 3.875, .33), [1, 0, 0], [[.03, 0], [.03, .22], [0, .221]], T.steel, [170, 170, 170], 8); B.lathe(at(4.06, 3.875, .33), [1, 0, 0], [[.2, 0], [.26, 0], [.26, .07], [.2, .07], [.2, 0]], T.iron, [235, 230, 225], 18);
  F.disc(at(3.83, 3.645, .4), [0, -1, 0], .06, T.dial); F.disc(at(3.83, 4.105, .4), [0, 1, 0], .06, T.dial); bx(3.15, 3.75, .56, 3.45, 4, .62, T.iron); B.tube([at(3.3, 3.875, .6), at(3.3, 3.875, .88), at(3.3, 5.9, .88), at(3.3, 5.9, .86)], .022, T.paint, [120, 40, 32], 6);
  // 変圧器：北の壁の左右に 2 台ずつ。放熱板と、白い碍子
  for (const s of [1.08, 1.92, 4.32, 5.16]) {
    bx(s, 2.03, .04, s + .74, 2.34, .5, T.paint, [104, 110, 108]); for (let k = 0; k < 7; k++) fx(s + .07 + k * .1, 2.34, .1, s + .085 + k * .1, 2.41, .44, T.paint, [120, 126, 122]);
    for (const a of [.16, .37, .58]) { B.lathe(at(s + a, 2.18, .5), [0, 0, 1], [[.05, 0], [.05, .015], [.028, .02], [.048, .045], [.028, .055], [.044, .08], [.026, .09], [.036, .115], [0, .12]], T.white, [206, 200, 186], 8); B.tube([at(s + a, 2.18, .61), at(s + a, 2.18, .72)], .012, T.brass, [200, 140, 110], 5); } B.box(at(s + .1, 2.165, .715), at(s + .64, 2.195, .735), T.brass, [200, 140, 110]);
  }
  for (const [a, b] of [[1.1, 2.9], [4.2, 5.9]]) B.tube([at(a, 2.18, .725), at(b, 2.18, .725)], .012, T.brass, [200, 140, 110], 5); bx(1.3, 2.41, .22, 1.62, 2.425, .4, esSign('danger', '高電圧', 'DANGER', 1.8), [210, 210, 210], { fit: 'y' }); bx(5.4, 2.41, .22, 5.72, 2.425, .4, esSign('danger', '触るな', 'DANGER', 1.8), [210, 210, 210], { fit: 'y' });
  F.tube([at(2.2, 2.42, .018), at(2.5, 3, .018), at(2.85, 3.7, .018)], .018, T.paint, [46, 44, 44], 5); F.tube([at(4.7, 2.42, .018), at(4.6, 3.1, .018), at(4, 3.6, .018)], .018, T.paint, [46, 44, 44], 5);
  // ブレーカー盤：南の壁いっぱい
  bx(1.62, 5.91, .12, 5.38, 6, .84, T.paint, [112, 120, 114]); bx(1.6, 5.88, .84, 5.4, 6, .87, T.warn); bx(1.6, 5.88, .09, 5.4, 6, .12, T.iron); for (const s of [2.98, 4.02]) fx(s - .008, 5.9, .12, s + .008, 5.912, .84, T.iron, [120, 120, 120]);
  const lev = [];
  [2, 1, 0].forEach(side => { const k = 2 - side, c = 2.5 + k; bx(c - .17, 5.885, .26, c + .17, 5.915, .66, T.iron, [170, 170, 170]); fx(c - .02, 5.88, .29, c + .02, 5.886, .63, T.iron, [40, 40, 40]); bx(c - .16, 5.89, .69, c + .16, 5.912, .81, esPlate(['右', '中', '左'][k], '', [230, 226, 212], '#1c1a16', 2.6), [215, 215, 215], { fit: 'y' });
    for (const [z, s] of [[.585, '入'], [.305, '切']]) fx(c + .07, 5.878, z, c + .15, 5.888, z + .06, esPlate(s, '', s === '入' ? [40, 120, 60] : [150, 40, 30], '#ffffff', 1.3), [210, 210, 210], { fit: 'y' });
    lev.push([0, 1].map(up => { const L = l2Kit(w, lamps), z = up ? .61 : .31; L.tube([at(c, 5.89, .46), at(c, 5.75, z)], .016, T.steel, [180, 180, 180], 6); L.lathe(at(c - .06, 5.75, z), [1, 0, 0], [[0, 0], [.024, .004], [.028, .06], [.024, .116], [0, .12]], T.paint, [206, 40, 30], 8); L.lathe(at(c - .11, 5.885, .61), [0, -1, 0], [[.02, 0], [.016, .012], [0, .02]], T.white, up ? [255, 210, 90] : [80, 30, 26], 8, up ? [2.2, 1.6, .6] : [.35, .1, .08]); return L.Q; }));
  });
  // 西の壁：古いコンピューター。印字の紙が垂れている（ブレーカーの向きが書いてある）
  bx(1, 3.95, 0, 1.28, 5.05, .82, T.paint, [176, 172, 154]); bx(1, 3.85, .3, 1.34, 5.15, .33, T.iron, [220, 220, 210]); fx(1.28, 4.3, .335, 1.34, 4.7, .345, T.iron, [70, 70, 70]); B.quad([at(1.284, 4.28, .54), at(1.284, 4.72, .54), at(1.284, 4.72, .37), at(1.284, 4.28, .37)], [.999, 0, 0, 0, 0, .999, .999, .999], [1, 0, 0], T.scr, [210, 210, 210], null, [1.15, 1.15, 1.1]);
  bx(1.28, 4.26, .36, 1.3, 4.28, .55, T.iron); bx(1.28, 4.72, .36, 1.3, 4.74, .55, T.iron); bx(1.28, 4.76, .36, 1.29, 5.02, .54, T.pc, [205, 205, 205], { fit: 'x' });
  const pp = r.pattern, ud = k => (pp >> k) & 1 ? '上' : '下', pk = 'paper' + pp; if (!esCache.has(pk)) esCache.set(pk, esCv([226, 222, 206], g => { g.fillStyle = '#26241e'; g.font = 'bold 34px sans-serif'; [['左', 2], ['中', 1], ['右', 0]].forEach(([s, k], i) => g.fillText(`${s} ${ud(k)}`, 64, 28 + i * 37)); g.fillStyle = '#9a9684'; for (let y = 4; y < 128; y += 9) { g.fillRect(3, y, 4, 4); g.fillRect(121, y, 4, 4); } }));
  bx(1.28, 4, .5, 1.33, 4.24, .54, T.iron); B.quad([at(1.325, 4.02, .5), at(1.325, 4.22, .5), at(1.35, 4.22, .3), at(1.35, 4.02, .3)], [.999, 0, 0, 0, 0, .999, .999, .999], [1, 0, 0], esCache.get(pk), [205, 205, 205], null, [.62, .62, .58]);
  // 東の壁：監視モニター 4 台
  bx(5.66, 3.9, .3, 6, 5.1, .33, T.iron, [220, 220, 220]); for (const b of [3.92, 5.04]) bx(5.68, b, 0, 5.72, b + .04, .3, T.iron); bx(5.9, 3.9, .33, 6, 5.1, .9, T.iron);
  [[4, .345], [4.52, .345], [4, .62], [4.52, .62]].forEach(([b, z], k) => { bx(5.72, b, z, 5.92, b + .48, z + .25, T.paint, [84, 84, 80]); B.quad([at(5.716, b + .44, z + .22), at(5.716, b + .04, z + .22), at(5.716, b + .04, z + .03), at(5.716, b + .44, z + .03)], [0, 0, .999, 0, .999, .999, 0, .999], [-1, 0, 0], k === 2 ? T.foil : T.cam[k % 3], [190, 205, 196], null, k === 2 ? [.5, .56, .54] : [.95, 1.05, 1]); });
  // 隅：ドラム缶
  B.lathe(at(1.25, 5.74, 0), [0, 0, 1], [[.2, 0], [.2, .1], [.208, .105], [.208, .12], [.2, .125], [.2, .26], [.208, .265], [.208, .28], [.2, .285], [.2, .38], [.18, .39], [0, .385]], T.rust, [150, 130, 120], 12);
  // 動く物：はずみ車の輻・テープのリール・ブレーカーの取っ手
  const wh = Array.from({ length: 8 }, (_, f) => { const L = l2Kit(w, lamps); for (let k = 0; k < 6; k++) { const a = (k + f / 8) * 1.0472, c = Math.cos(a), s = Math.sin(a); for (const [px, m] of [[4.075, -1], [4.115, 1]]) { const p = (q, e) => at(px, 3.875 + c * q - s * e, .33 + s * q + c * e); L.quad([p(.02, .018), p(.21, .018), p(.21, -.018), p(.02, -.018)], [0, 0, .2, 0, .2, .04, 0, .04], [m, 0, 0], T.steel, [180, 180, 180]); } } return L.Q; });
  const re = Array.from({ length: 6 }, (_, f) => { const L = l2Kit(w, lamps); for (const [b, m] of [[4.28, 1], [4.72, -1]]) { const a0 = m * f * .349, g = 12, c = at(1.29, b, .68), pt = a => [c[0], c[1] + Math.cos(a) * .115, c[2] + Math.sin(a) * .115], uv = a => [.5 + Math.cos(a + a0) * .49, .5 - Math.sin(a + a0) * .49]; for (let k = 0; k < g; k += 2) { const A = [k, k + 1, k + 2].map(i => i / g * 6.28318); L.quad([c, ...A.map(pt)], [.5, .5, ...A.flatMap(uv)], [1, 0, 0], T.reel); } } return L.Q; });
  const dyn = { x: part.x, y: part.y, r: 3.2, far: 12, q: [], dyn: t => [...wh[(t * 40 | 0) % 8], ...re[(t * 9 | 0) % 6], ...lev.flatMap((l, k) => l[w.map[r.brk[k]] === T_L3BRK1 ? 1 : 0])] };
  return { q: B.Q, fine: F.Q, dyn };
}

// ---------- 独房：鉄格子の奥に、寝台とバケツ ----------
// P(a, u, z)：a 横 / u 格子から奥への距離 / z 高さ
const esIn = c => (a, u, z) => [c.x + c.ix * (u - .5) - c.iy * a, c.y + c.iy * (u - .5) + c.ix * a, z];
function esCell(w, c) {
  const T = esTex(), lamps = esLamps(w, c.x, c.y, 3), B = l2Kit(w, lamps), F = l2Kit(w, lamps), P = esIn(c), bx = (a, u, z, b, v, y, t, col) => B.box(P(a, u, z), P(b, v, y), t, col);
  bx(-.5, 0, .66, .5, .12, 1, T.wall[0]); bx(-.5, .01, 0, .5, .05, .03, T.iron); for (const z of [.3, .63]) bx(-.5, .015, z, .5, .045, z + .025, T.iron, [210, 200, 190]); for (let k = 0; k < 9; k++) B.tube([P(-.44 + k * .11, .03, 0), P(-.44 + k * .11, .03, .66)], .012, T.bars, [190, 180, 170], 6); bx(.02, .0, .28, .14, .06, .38, T.iron, [230, 220, 210]);
  bx(-.48, .9, .13, -.08, 1.92, .16, T.iron, [200, 200, 200]); bx(-.47, .92, .16, -.09, 1.9, .2, T.cloth); bx(-.45, 1.66, .2, -.11, 1.88, .235, T.cloth, [230, 230, 220]); for (const u of [.92, 1.88]) for (const a of [-.47, -.11]) bx(a, u, 0, a + .02, u + .02, .13, T.iron);
  F.lathe(P(.3, 1.7, 0), [0, 0, 1], [[.075, 0], [.095, .15], [.085, .15], [.07, .02], [0, .02]], T.steel, [150, 152, 150], 10); for (let k = 0; k < 11; k++) if (k % 6 < 5) F.box(P(-.1 + k * .03, 1.985, .5), P(-.094 + k * .03, 2, .57), T.white, [170, 160, 140]);
  return { q: B.Q, fine: F.Q };
}
// ---------- 上りの階段：途中で、崩れたレンガに塞がれている ----------
function esUp(w) {
  const T = esTex(), x = w.up.x, y = w.up.y, lamps = esLamps(w, x + 1, y, 3), B = l2Kit(w, lamps), P = (u, a, z) => [x + 1 - u, y + .5 + a, z];
  for (let k = 0; k < 7; k++) B.box(P(.12 + k * .2, -.5, 0), P(1.95, .5, (k + 1) * .085), T.conc, [150 - k * 6, 144 - k * 6, 134 - k * 6]); for (const s of [-1, 1]) B.tube([P(.08, s * .42, 0), P(.08, s * .42, .32), P(1.3, s * .42, .84)], .016, T.steel, [150, 150, 148], 6);
  for (let k = 0; k < 46; k++) { const h = (q) => l2Hash(k, q, w.seedK), u = .95 + h(1) * .7, z = Math.max(.42, .36 + (u - .9) * .62) + h(3) * .3 * (u - .7), a = (h(2) - .5) * .86, q = k % 5 ? .055 : .1; B.box(P(u, a - q, z), P(u + q * 1.1, a + q, z + q * .85), T.wall[k % 3], [150 + h(4) * 60, 150 + h(4) * 40, 150 + h(4) * 40]); }
  B.box(P(1.55, -.5, .3), P(1.6, .5, 1), T.conc, [40, 36, 32]); B.box(P(0, -.5, .84), P(.1, .5, 1), T.wall[0]);
  return { q: B.Q, fine: [] };
}

// ---------- 電源につながっていないのに動く機械 ----------
function esMachine(w, s, part) {
  const T = esTex(), lamps = esLamps(w, s.x, s.y, 3), kit = () => l2Kit(w, lamps), o = s.face, P = (a, d, z) => [s.x + o[0] * d - o[1] * a, s.y + o[1] * d + o[0] * a, z], fit = o[0] ? 'x' : 'y', n = [o[0], o[1], 0], col = s.hostile ? [150, 92, 78] : [118, 134, 122];
  const B = kit(), base = (K, c) => { K.box(P(-.17, -.15, 0), P(.17, .15, .04), T.iron); K.box(P(-.16, -.14, .04), P(.16, .14, .5), T.paint, c); };
  base(B, col); B.box(P(-.145, .14, .2), P(.145, .152, .47), T.gauge, [210, 212, 204], { fit }); for (const a of [-.09, .09]) B.lathe(P(a, -.05, .5), [0, 0, 1], [[.04, 0], [.024, .014], [.04, .035], [.022, .045], [.034, .068], [0, .075]], T.white, [206, 200, 186], 8);
  B.tube([P(-.09, -.05, .57), P(-.09, -.05, .62), P(.09, -.05, .62), P(.09, -.05, .57)], .01, T.brass, [200, 140, 110], 6); B.tube([P(.16, -.08, .12), P(.2, -.08, .1), P(.2, .05, .016), P(.12, .2, .014)], .013, T.paint, [46, 44, 44], 6);      // どこにもつながっていない線
  const lampQ = (c, e) => { const K = kit(); K.lathe(P(0, .07, .5), [0, 0, 1], [[.05, 0], [.05, .012], [.036, .014], [.036, .05], [.02, .068], [0, .072]], T.white, c, 10, e); return K.Q; }, L = s.hostile ? [lampQ([255, 50, 36], [2.6, .5, .3]), lampQ([90, 24, 20])] : [lampQ([90, 255, 120], [.7, 1.9, .9]), lampQ([30, 70, 38])];
  const hot = kit(); for (let k = 0; k < 4; k++) hot.box(P(-.12, .14, .06 + k * .034), P(.12, .15, .076 + k * .034), T.white, [255, 120, 40], { emit: [2, .85, .3] });
  const K = kit(); K.box(P(-.17, -.15, 0), P(.17, .15, .04), T.iron, [70, 66, 62]); K.box(P(-.16, -.14, .04), P(.16, -.11, .4), T.paint, [40, 34, 30]); K.box(P(-.16, -.14, .04), P(-.13, .14, .26), T.paint, [44, 36, 30]); K.box(P(.13, -.14, .04), P(.16, .06, .17), T.paint, [40, 32, 28]); K.quad([P(-.15, .3, .05), P(.13, .36, .03), P(.12, .17, .012), P(-.15, .15, .012)], [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, 1], T.paint, [54, 44, 38]); K.box(P(-.08, -.08, .04), P(.07, .07, .13), T.rust, [80, 60, 50]);
  const cold = [B.Q.concat(L[0]), B.Q.concat(L[1])], heat = [cold[0].concat(hot.Q), cold[1].concat(hot.Q)];
  part.dyn = t => s.wreck ? K.Q : s.heat > .2 ? heat[Math.sin(t * (10 + s.heat * 30)) > 0 ? 0 : 1] : cold[Math.sin(t * (s.hostile ? 7 : 2.5) + s.ph) > 0 ? 0 : 1];
  return { q: cold[0], fine: [] };
}
