// ---------- Level 18（在りし日の思い出）の地図 ----------
// 暗い虚空に、子どものころの思い出が 1 つずつ、舞台の書き割りのように浮いている。部屋のまわりには、むき出しの板の縁がある
// 島 o：{ id, x, y, z, a, b（部屋の広さ）, e（縁の幅）, H（天井。0 なら屋外）, q（面）, lite（面の元の明るさ）, ghost（にせの床）, r }
// w.solids：{ x0,y0,x1,y1,z0,z1 }　w.floors：立てる面 { x0,y0,x1,y1,z,o,roof }　w.bots：漂うアーモンドウォーター　w.near：描く順
const L18_E = .55;                                            // 部屋のまわりの板の幅
// 思い出ごとの、広さ・天井・板の幅・明るさ（周りの光と、灯り [x, y, z, 強さ, 色]）
const L18_DEF = {
  kinder: { a: 5, b: 4, H: 1, amb: .5, lamps: [[1.2, 1.2, .92, .8], [3.6, 1.2, .92, .8], [2.4, 2.8, .92, .8]] },
  school: { a: 9, b: 2.9, H: 1, amb: .42, lamps: [[.9, 2, .92, .7], [2.7, 2, .92, .7], [4.5, 2, .92, .7], [6.3, 2, .92, .7], [8.1, 2, .92, .6]] },
  living: { a: 2.6, b: 2.4, H: 1, amb: .24, lamps: [[1.05, .25, .62, 1.5, [1.15, 1, .76]]] },
  park: { a: 7, b: 6, H: 0, e: 0, amb: .46, sun: [-.75, .35, .5, .75, [1.25, .92, .62]], lamps: [[5.9, .8, 1.1, .5, [1.2, 1, .7]]] },
  road: { a: 6, b: 3.6, H: 0, e: 0, amb: .42, lamps: [[4.6, .5, .5, .9, [1, 1.02, 1.1]], [1, .5, 1.5, .9, [1.2, .95, .6]]] },
  dinner: { a: 2.6, b: 2.4, H: 1, amb: .34, lamps: [[1.3, 1.3, .66, 1.1, [1.2, .98, .7]], [2.4, .7, .6, .5, [1.3, .8, .5]]] },
  pool: { a: 5.6, b: 4, H: 0, e: 0, amb: .72, sun: [.3, -.45, .8, .6, [1.05, 1.02, .95]], lamps: [] },
  clinic: { a: 3.4, b: 2.8, H: 1, amb: .4, lamps: [[1.1, 1.4, .92, .7, [.9, 1.05, .95]], [2.5, 1.4, .92, .55, [.9, 1.05, .95]]] },
  candy: { a: 2.6, b: 2.3, H: 1, amb: .3, lamps: [[1.3, 1.1, .85, 1.1, [1.2, .98, .68]]] },
  fair: { a: 3.6, b: 3, H: 0, e: 0, amb: .34, lamps: [[1.8, 1.2, 1, 1.1, [1.25, 1, .7]], [.8, 1, .5, .6, [1.2, 1, .75]]] },
  room: { a: 2.6, b: 2.3, H: 1, amb: .26, lamps: [[2.2, .3, .45, .9, [1.25, 1, .66]], [.8, 1.2, .9, .4]] },
};

function buildLevel18(seed) {
  const R = mulberry32(seed ^ 0x18a7), T = l18Tex(), rr = (a, b) => a + R() * (b - a), solids = [], floors = [], sprites = [], isl = [], bots = [], EM = k => ({ emit: Array.isArray(k) ? k : [k, k, k] }), col = (r, g, b) => ({ col: [r, g, b] }), two = c => ({ ...c, two: true });
  const RED = col(214, 58, 50), YEL = col(240, 190, 44), BLU = col(52, 98, 190), GRN = col(60, 158, 84), NAV = col(38, 50, 92), WOOD = col(214, 176, 120), CREAM = col(236, 226, 200), STEEL = col(196, 200, 204);

  // ================= 1 つの思い出を組み立てる =================
  const island = (id, X, Y, Z) => {
    const D = L18_DEF[id], { a, b, H } = D, e = D.e ?? L18_E, o = { id, x: X, y: Y, z: Z, a, b, e, H, q: [], cx: X + a / 2, cy: Y + b / 2, r: Math.hypot(a / 2 + e, b / 2 + e) + .2, k: 1, uses: [] }, kits = [];
    const light = (px, py, z, nx, ny, nz) => {
      let r = D.amb, g = D.amb, bl = D.amb; const lx = px - X, ly = py - Y;
      if (D.sun) { const s = D.sun, k = Math.max(0, nx * s[0] + ny * s[1] + nz * s[2]) * s[3]; r += k * s[4][0]; g += k * s[4][1]; bl += k * s[4][2]; }
      for (const [x, y, zz, p, c] of D.lamps) { const dx = x - lx, dy = y - ly, dz = zz - z, d = Math.hypot(dx, dy, dz) + .05, k = p * Math.max(0, (dx * nx + dy * ny + dz * nz) / d * .8 + .2) / (1 + d * d * .7); r += k * (c ? c[0] : 1); g += k * (c ? c[1] : 1); bl += k * (c ? c[2] : 1); }
      l9Out[0] = r; l9Out[1] = g; l9Out[2] = bl;
    };
    o.light = light;
    // K：部屋の中の (x, y) に、角度 ang で置く組み立て台
    const K = (x = 0, y = 0, ang = 0) => { const B = l10Kit({ x: X + x, y: Y + y, c: Math.cos(ang), s: Math.sin(ang) }, light); kits.push(B); return B; }, B = K();
    const sol = (x0, y0, x1, y1, z1 = .6, z0 = 0) => solids.push({ x0: X + x0, y0: Y + y0, x1: X + x1, y1: Y + y1, z0: Z + z0, z1: Z + z1, o });
    const use = (x, y, u, ex) => { const s = { x: X + x, y: Y + y, z: Z, w: .1, h: .1, hidden: true, r: 0, use: u, o, ...ex }; o.uses.push(s); return s; };
    // 床：光がなめらかに変わるように、細かく分けて貼る
    const floor = (x0, y0, x1, y1, tex, z = 0, opt = {}, st = .7) => { const n = Math.max(1, Math.ceil((x1 - x0) / st)), m = Math.max(1, Math.ceil((y1 - y0) / st)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) B.flat(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * j / m, x0 + (x1 - x0) * (i + 1) / n, y0 + (y1 - y0) * (j + 1) / m, z, opt.down ? -1 : 1, tex, opt); };
    // 面を 1 枚：中心 (x, y)・下端 z・幅 w・高さ h。d は表の向き。文字は表から正しく読める
    const pic = (d, x, y, z, w, h, tex, opt = {}) => { const [nx, ny, ux, uy] = { '+y': [0, 1, 1, 0], '-y': [0, -1, -1, 0], '+x': [1, 0, 0, -1], '-x': [-1, 0, 0, 1] }[d], p = (s, t) => [x + ux * s * w / 2, y + uy * s * w / 2, z + t * h]; B.quad([p(-1, 1), p(1, 1), p(1, 0), p(-1, 0)], [0, 0, .999, 0, .999, .999, 0, .999], [nx, ny, 0], tex, opt); };
    // 壁：内側は部屋の壁、外側はむき出しの板
    const wall = (d, at, p0, p1, tex, opt = {}) => {
      const v = d === '+x' || d === '-x', s = d[0] === '+' ? 1 : -1, n = v ? [s, 0, 0] : [0, s, 0], t = -.07 * s, h = opt.h || H;
      B.wall(v, at, p0, p1, 0, h, n, tex, { step: .6, zs: [h / 2], ...opt }); B.wall(v, at + t, p0, p1, 0, h, n.map(k => -k), T.back, { step: 1.2, ...EM([.62, .58, .5]) });
      const c = (x0, y0, x1, y1) => B.flat(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1), h + .001, 1, T.back);
      if (v) { c(at, p0, at + t, p1); for (const [y, m] of [[p0, -1], [p1, 1]]) B.wall(false, y, Math.min(at, at + t), Math.max(at, at + t), 0, h, [0, m, 0], T.back, {}); sol(Math.min(at, at + t), p0, Math.max(at, at + t), p1, h); }
      else { c(p0, at, p1, at + t); for (const [x, m] of [[p0, -1], [p1, 1]]) B.wall(true, x, Math.min(at, at + t), Math.max(at, at + t), 0, h, [m, 0, 0], T.back, {}); sol(p0, Math.min(at, at + t), p1, Math.max(at, at + t), h); }
    };
    // 土台と、天井
    const base = (tex, under = T.under) => { const x0 = -e, y0 = -e, x1 = a + e, y1 = b + e; if (e) { floor(x0, y0, x1, 0, T.back); floor(x0, b, x1, y1, T.back); floor(x0, 0, 0, b, T.back); floor(a, 0, x1, b, T.back); } if (tex) floor(0, 0, a, b, tex); for (const [v, at, p, q, n] of [[false, y0, x0, x1, [0, -1, 0]], [false, y1, x0, x1, [0, 1, 0]], [true, x0, y0, y1, [-1, 0, 0]], [true, x1, y0, y1, [1, 0, 0]]]) B.wall(v, at, p, q, -.22, 0, n, under, { step: 1.5 }); floor(x0, y0, x1, y1, under, -.22, { down: true }, 2); floors.push({ x0: X + x0, y0: Y + y0, x1: X + x1, y1: Y + y1, z: Z, o }); };
    const ceil = (tex, x0 = 0, y0 = 0, x1 = a, y1 = b) => { floor(x0, y0, x1, y1, tex, H, { down: true }); floor(x0 - .07, y0 - .07, x1 + .07, y1 + .07, T.back, H + .07, {}, 1.4); for (const [v, at, p, q, n] of [[false, y0 - .07, x0 - .07, x1 + .07, [0, -1, 0]], [false, y1 + .07, x0 - .07, x1 + .07, [0, 1, 0]], [true, x0 - .07, y0 - .07, y1 + .07, [-1, 0, 0]], [true, x1 + .07, y0 - .07, y1 + .07, [1, 0, 0]]]) B.wall(v, at, p, q, H, H + .07, n, T.back, {}); solids.push({ x0: X + x0, y0: Y + y0, x1: X + x1, y1: Y + y1, z0: Z + H, z1: Z + H + .07, o, lid: true }); floors.push({ x0: X + x0 - .07, y0: Y + y0 - .07, x1: X + x1 + .07, y1: Y + y1 + .07, z: Z + H + .07, o, roof: true }); };
    const lamp = (x, y, w = .5, d = .2) => { B.box(x - w / 2 - .02, y - d / 2 - .02, x + w / 2 + .02, y + d / 2 + .02, H - .02, H - .001, T.paint, col(210, 210, 204)); B.flat(x - w / 2, y - d / 2, x + w / 2, y + d / 2, H - .022, -1, T.light, { ...EM(1.7), fit: true }); };
    // ---- 使い回す物 ----
    const chair = (x, y, ang, c = NAV, s = 1) => { const k = K(x, y, ang), h = .14 * s; k.box(-.075, -.075, .075, .075, h, h + .018, T.paint, c); k.box(-.085, -.07, -.065, .07, h + .07, h + .19, T.paint, c); for (const [u, v] of [[-.065, -.065], [.065, -.065], [-.065, .065], [.065, .065]]) k.box(u - .009, v - .009, u + .009, v + .009, 0, u < 0 ? h + .1 : h, T.metal, STEEL); sol(x - .06, y - .06, x + .06, y + .06, h + .1); };
    const table = (x, y, w, d, h, c, tex = T.paint) => { B.box(x - w / 2, y - d / 2, x + w / 2, y + d / 2, h - .025, h, tex, c); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(x + u * (w / 2 - .03) - .014, y + v * (d / 2 - .03) - .014, x + u * (w / 2 - .03) + .014, y + v * (d / 2 - .03) + .014, 0, h - .025, T.metal, col(90, 92, 98)); sol(x - w / 2, y - d / 2, x + w / 2, y + d / 2, h); };
    const photo = (x, y, z, k) => { const n = o.q18 = K(x, y, .4); n.flat(-.05, -.04, .05, .04, z + .006, 1, T.photo, { fit: true, ...EM(.9) }); n.isPhoto = true; use(x, y, 'l18photo', { id }); };
    const plant = (x, y, z, s = 1) => { B.cyl(x, y, z + .05 * s, 'z', .05 * s, .05 * s, T.paint, T.paint, 10, col(160, 92, 64)); for (const [u, v, h, r] of [[0, 0, .2, .075], [.06, .02, .15, .055], [-.055, -.02, .16, .055], [.01, -.05, .25, .05], [-.02, .05, .27, .045]]) B.cyl(x + u * s, y + v * s, z + h * s, 'z', r * s, .035 * s, T.leaf, T.leaf, 8); };

    // ================= それぞれの思い出 =================
    if (id === 'kinder') {
      base(T.kfloor); wall('+y', 0, 0, a, T.kwall); wall('-x', a, 0, b, T.kgreen); wall('+x', 0, 0, 1.5, T.kwall); ceil(T.kceil); lamp(1.2, 1.2, .62, .26); lamp(3.6, 1.2, .62, .26); lamp(2.4, 2.8, .62, .26);
      B.box(.35, .0, 1.95, .03, .42, .9, T.paint, col(200, 150, 60)); pic('+y', 1.15, .032, .44, 1.54, .44, T.welcome); pic('+y', 2.75, .012, .58, .42, .32, T.rainbow); pic('+y', 3.32, .012, .7, .2, .2, T.sun); pic('+y', 2.76, .012, .4, .17, .17, T.draw); pic('+y', 3.75, .012, .5, .2, .22, T.draw); pic('+y', 4.15, .012, .52, .2, .22, T.sun); pic('+x', .012, .8, .72, .18, .18, T.clock);
      // 緑の壁：窓と、行事の板
      B.box(a - .03, .8, a, 1.5, .4, .86, T.paint, CREAM); pic('-x', a - .032, 1.15, .43, .62, .4, T.dusk, EM(1.1)); for (const y of [.82, 1.42]) B.box(a - .06, y, a - .035, y + .1, .38, .88, T.cloth, col(150, 156, 160)); B.box(a - .03, 1.85, a, 2.95, .42, .88, T.paint, RED); pic('-x', a - .032, 2.4, .45, 1.04, .4, T.cal);
      // 古いコンピューターの並ぶ机
      table(1.1, .28, 1.6, .36, .2, col(150, 130, 100), T.lwood); for (const x of [.6, 1.1, 1.6]) { B.box(x - .13, .14, x + .13, .38, .2, .43, T.paint, col(206, 200, 182)); pic('+y', x, .383, .21, .25, .21, T.crtOff); B.box(x - .11, .4, x + .11, .46, .2, .215, T.paint, col(190, 184, 166)); chair(x, .66, -1.57, col(120, 40, 44)); }
      // 赤い棚と、色とりどりの箱
      { const x = 3.45, y = 1.05; B.box(x - .6, y - .12, x + .6, y + .12, 0, .03, T.paint, RED); for (const z of [.16, .3]) B.box(x - .6, y - .12, x + .6, y + .12, z, z + .02, T.paint, RED); for (const u of [-.61, .59]) B.box(x + u, y - .13, x + u + .02, y + .13, 0, .34, T.paint, RED); B.box(x - .6, y - .13, x + .6, y - .115, 0, .33, T.paint, RED); let n = 0; for (const z of [.03, .18, .32]) for (let k = 0; k < 4; k++) { const c = [YEL, col(150, 90, 170), CREAM, BLU, col(224, 120, 160), GRN, YEL, BLU][n++ % 8]; B.box(x - .54 + k * .28, y - .09, x - .32 + k * .28, y + .1, z, z + .09, T.paint, c); } sol(x - .62, y - .13, x + .62, y + .13, .42); }
      // 木枠の、斜めの玩具棚
      { const x = 1.35, y = 2.3; for (const u of [-.32, .3]) { B.quad([[x + u, y - .16, .42], [x + u, y + .06, .42], [x + u, y + .2, 0], [x + u, y - .16, 0]], [0, 0, .3, 0, .4, .42, 0, .42], [1, 0, 0], T.paint, two(WOOD)); B.box(x + u, y - .16, x + u + .02, y - .13, 0, .42, T.paint, WOOD); } for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) { const z = .06 + k * .1, y0 = y + .15 - k * .055, x0 = x - .29 + j * .3, c = [[RED, BLU], [YEL, RED], [BLU, YEL], [RED, GRN]][3 - k][j]; B.box(x0, y0 - .17, x0 + .28, y0, z, z + .06, T.paint, c); B.box(x0 + .02, y0 - .15, x0 + .26, y0 - .02, z + .05, z + .062, T.dark); for (let i = 0; i < 4; i++) B.box(x0 + .03 + i * .058, y0 - .13 + (i & 1) * .04, x0 + .075 + i * .058, y0 - .06 + (i & 1) * .04, z + .06, z + .085, T.paint, [YEL, RED, GRN, BLU, CREAM][(i + k + j) % 5]); } sol(x - .33, y - .17, x + .33, y + .18, .44); }
      // 花の形の、緑の机
      { const x = 2.75, y = 2.85, c = col(48, 168, 104); for (let k = 0; k < 5; k++) { const g = k * 1.2566 + .3; B.cyl(x + Math.cos(g) * .24, y + Math.sin(g) * .24, .185, 'z', .19, .013, T.paint, T.paint, 14, c); } B.cyl(x, y, .1855, 'z', .25, .013, T.paint, T.paint, 14, c); for (let k = 0; k < 4; k++) { const g = k * 1.57 + .8; B.box(x + Math.cos(g) * .26 - .014, y + Math.sin(g) * .26 - .014, x + Math.cos(g) * .26 + .014, y + Math.sin(g) * .26 + .014, 0, .17, T.metal); chair(x + Math.cos(g) * .6, y + Math.sin(g) * .6, g + Math.PI, NAV); } sol(x - .34, y - .34, x + .34, y + .34, .2); B.cyl(x - .2, y + .1, .24, 'z', .03, .045, T.paint, T.paint, 10, col(150, 210, 60)); photo(x + .1, y - .05, .2); }
      table(2.35, 1.35, .6, .4, .18, YEL); chair(2.35, 1.72, -1.57); chair(1.92, 1.35, 0); table(.55, 3.3, .66, .42, .18, RED); chair(.55, 2.95, 1.57); chair(1.02, 3.35, 3.14); table(4.25, 3.35, .64, .5, .18, BLU); chair(3.8, 3.35, 0); chair(4.25, 2.95, 1.57);
      // 足ぶみオルガン
      B.box(4.62, 1.9, 4.96, 2.7, 0, .27, T.dkwood); B.box(4.76, 1.9, 4.96, 2.7, .27, .38, T.dkwood); B.box(4.6, 1.95, 4.75, 2.65, .27, .285, T.paint, col(240, 236, 224)); for (let k = 0; k < 14; k++) if (k % 7 !== 2 && k % 7 !== 6) B.box(4.67, 1.99 + k * .047, 4.75, 2.015 + k * .047, .285, .297, T.dark); sol(4.6, 1.9, 4.98, 2.7, .4); use(4.5, 2.3, 'l18organ');
    }
    if (id === 'school') {
      base(T.stile); const y0 = 1.2;
      wall('+y', y0, 0, 1, T.swall); wall('+y', y0, 3.4, a, T.swall); wall('+x', 1, 0, y0 - .07, T.swall); wall('-x', 3.4, 0, y0 - .07, T.swall); wall('+y', 0, 1, 3.4, T.swall); wall('-y', b, 0, a, T.swall); wall('-x', a, y0, b, T.swall); ceil(T.kceil, 0, y0, a, b); ceil(T.kceil, 1, 0, 3.4, y0 - .0);
      for (const x of [.9, 2.7, 4.5, 6.3, 8.1]) lamp(x, 2.05, .8, .24); lamp(2.2, .55, .5, .2);
      // 床の、色タイルの線
      const tl = (x, y, w, d, c) => B.flat(x, y, x + w, y + d, .004, 1, T.paint, c), G = col(66, 158, 74), Y = col(236, 206, 52), O = col(232, 118, 40), P = col(136, 92, 168), M = col(190, 212, 84);
      for (let k = 0; k < 40; k++) tl(1 + k * .2, 1.72, .2, .18, k < 12 ? k & 1 ? Y : G : k % 9 === 8 ? P : Y); for (let k = 0; k < 30; k++) if (k % 5 !== 4) tl(3 + k * .2, 2.36, .19, .18, k % 7 === 5 ? P : M); for (const x of [2.55, 6.2]) tl(x, y0, .17, b - y0, x < 3 ? O : P); for (const [x, y] of [[1.4, .3], [1.9, .6], [2.5, .35]]) tl(x, y, .5, .1, Y);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) tl(.15 + i * .13, 1.32 + j * .11, .13, .11, [RED, NAV, M, NAV, RED, M][(i + j * 2) % 6]);
      // 水飲み場
      for (const [x, z] of [[.3, .3], [.68, .24]]) { B.box(x - .16, y0, x + .16, y0 + .2, z, z + .1, T.steel, STEEL); B.box(x - .13, y0, x + .13, y0 + .15, z - .14, z, T.paint, col(206, 200, 184)); B.cyl(x, y0 + .1, z + .102, 'z', .1, .003, T.dark, T.metal, 12); B.box(x + .08, y0 + .05, x + .1, y0 + .07, z + .1, z + .15, T.metal); } sol(.12, y0, .86, y0 + .2, .5); use(.5, y0 + .3, 'l18tap');
      // 手洗い場
      B.box(1.6, .0, 2.9, .3, .22, .27, T.paint, col(206, 170, 130)); for (const x of [1.95, 2.55]) { B.cyl(x, .16, .272, 'z', .1, .002, T.dark, T.paint, 12, CREAM); B.bar([x, .03, .27], [x, .03, .36], .012, T.metal); B.bar([x, .03, .36], [x, .12, .36], .01, T.metal); } B.box(1.7, 0, 2.8, .012, .42, .82, T.metal, col(150, 166, 172)); B.box(1.18, 0, 1.4, .08, .46, .58, T.dark); sol(1.6, 0, 2.9, .3, .3);
      for (const x of [4.3, 4.62]) { B.box(x, y0, x + .28, y0 + .02, .4, .86, T.metal, col(170, 176, 178)); B.box(x + .22, y0 + .02, x + .24, y0 + .03, .6, .66, T.dark); } pic('+y', 5.6, y0 + .012, .48, .5, .34, T.draw); pic('+y', 6.9, y0 + .012, .48, .5, .34, T.sun); pic('+y', 7.7, y0 + .012, .48, .5, .34, T.rainbow); pic('-y', 1.7, b - .012, .5, .3, .3, T.draw); pic('-y', 5, b - .012, .66, .22, .22, T.clock);
      for (const x of [2.6, 3.4, 6.4]) { B.box(x, b - .02, x + .5, b, 0, .8, T.lwood); pic('-y', x + .25, b - .021, .02, .46, .76, T.hdoor); }
      B.box(7.2, 1.85, 7.24, 2.25, .82, .98, T.paint, col(230, 234, 230)); pic('-x', 7.198, 2.05, .83, .38, .14, T.exit, EM(1.3)); pic('-x', a - .012, 2.05, 0, 1.2, .82, T.sdoor); use(a - .15, 2.05, 'l18door');
      B.box(8.3, b - .3, 8.7, b - .02, 0, .22, T.lwood); sol(8.3, b - .3, 8.7, b, .3); photo(8.5, b - .15, .22);
    }
    if (id === 'living') {
      base(T.lwood); wall('+y', 0, 0, a, T.floral); wall('-x', a, 0, b, T.floral); ceil(T.kceil);
      // 明るい窓と、窓辺の植木鉢
      B.box(.3, 0, 1.8, .04, .26, .95, T.lwood); pic('+y', 1.05, .042, .3, 1.4, .62, T.lace, EM([1.7, 1.5, 1.15])); B.box(.24, 0, 1.86, .24, .25, .28, T.lwood); for (const [x, s] of [[.5, 1.05], [.98, 1.15], [1.5, 1]]) plant(x, .16, .28, s); sol(.24, 0, 1.86, .24, .5);
      for (let k = 0; k < 5; k++) B.cyl(1.86 + k * .055, .1 + (k & 1) * .025, .49, 'z', .034, .47, T.cloth, T.cloth, 8, col(196, 178, 142)); for (let k = 0; k < 4; k++) B.cyl(.1 + k * .055, .1 + (k & 1) * .025, .49, 'z', .034, .47, T.cloth, T.cloth, 8, col(196, 178, 142)); B.bar([.03, .1, .97], [2.12, .1, .97], .014, T.dkwood);
      // テレビ
      B.box(2.14, .42, 2.56, .92, 0, .2, T.dkwood); B.box(2.2, .46, 2.54, .88, .2, .5, T.lwood); pic('-x', 2.198, .67, .2, .42, .3, T.tv); B.bar([2.4, .66, .5], [2.36, .5, .72], .007, T.metal); B.bar([2.4, .68, .5], [2.36, .84, .72], .007, T.metal); sol(2.14, .42, 2.56, .92, .55); o.tv = { x: X + 2.19, y: Y + .72, z: Z + .28 }; use(2.05, .67, 'l18tv');
      floor(.6, .85, 1.9, 2.0, T.rug, .006, {}, .7); table(1.25, 1.4, .5, .34, .15, col(150, 110, 70), T.lwood); photo(1.25, 1.4, .15); { const k = K(.45, 1.7, -.3); k.box(-.2, -.2, .2, .2, .05, .16, T.cloth, col(140, 96, 64)); k.box(-.26, -.24, -.16, .24, .05, .38, T.cloth, col(130, 88, 58)); for (const s of [-.27, .19]) k.box(-.2, s, .2, s + .08, .05, .23, T.cloth, col(130, 88, 58)); sol(.22, 1.48, .68, 1.92, .4); }
      B.box(2.2, 1.5, 2.56, 2.2, 0, .5, T.dkwood); for (let k = 0; k < 3; k++) B.box(2.17, 1.55, 2.2, 2.15, .04 + k * .15, .16 + k * .15, T.lwood); pic('-x', a - .012, 1.85, .62, .3, .24, T.photo); sol(2.17, 1.5, 2.56, 2.2, .5); B.cyl(2.4, 1.7, .56, 'z', .035, .06, T.paint, T.paint, 10, col(150, 170, 180));
    }
    if (id === 'park') {
      base(T.grass); floor(1, 1, 6, 5, T.sand, .004); D.H = 0;
      // ブランコ
      for (const x of [1.4, 3]) for (const s of [-1, 1]) B.bar([x, 1.9, 1], [x, 1.9 + s * .36, 0], .025, T.paint, BLU); B.bar([1.4, 1.9, 1], [3, 1.9, 1], .025, T.paint, BLU); for (const x of [1.8, 2.6]) { for (const s of [-.09, .09]) B.bar([x + s, 1.9, 1], [x + s, 1.9, .17], .008, T.metal); B.box(x - .12, 1.84, x + .12, 1.96, .15, .17, T.lwood); } sol(1.36, 1.55, 1.46, 2.25, 1); sol(2.95, 1.55, 3.05, 2.25, 1); use(1.8, 1.9, 'l18swing');
      // すべり台
      { const x = 4.6, y = 1.7; for (const s of [-.14, .14]) { B.bar([x - .5, y + s, 0], [x - .16, y + s, .66], .018, T.paint, RED); B.bar([x - .16, y + s, .66], [x - .12, y + s, .84], .014, T.paint, RED); } for (let k = 1; k < 6; k++) B.bar([x - .5 + k * .058, y - .14, k * .11], [x - .5 + k * .058, y + .14, k * .11], .014, T.paint, YEL); B.box(x - .2, y - .16, x + .06, y + .16, .5, .53, T.paint, YEL); B.quad([[x + .06, y - .13, .53], [x + .06, y + .13, .53], [x + .95, y + .13, .06], [x + .95, y - .13, .06]], [0, 0, .26, 0, .26, 1, 0, 1], [.46, 0, .88], T.metal, two(STEEL)); for (const s of [-.14, .14]) B.bar([x + .06, y + s, .57], [x + .95, y + s, .1], .02, T.paint, RED); B.bar([x + .06, y, .5], [x + .06, y, 0], .02, T.paint, BLU); sol(x - .5, y - .16, x + .95, y + .16, .6); }
      // 砂場
      for (const [x0, y0, x1, y1] of [[2.4, 3.4, 3.9, 3.48], [2.4, 4.5, 3.9, 4.58], [2.4, 3.4, 2.48, 4.58], [3.82, 3.4, 3.9, 4.58]]) B.box(x0, y0, x1, y1, 0, .07, T.lwood, col(210, 190, 160)); B.cyl(3.1, 3.95, .05, 'z', .14, .06, T.sand, T.sand, 12); B.cyl(3.1, 3.95, .14, 'z', .08, .04, T.sand, T.sand, 10); { const k = K(3.45, 4.2, .6); k.cyl(0, 0, .05, 'z', .05, .05, T.paint, T.paint, 10, RED); k.box(.12, -.02, .26, .02, .01, .03, T.paint, YEL); } photo(3.45, 3.75, .02);
      // 長いすと、街灯と、木
      B.box(4.6, 4.5, 5.6, 4.72, .13, .155, T.lwood); B.box(4.6, 4.7, 5.6, 4.73, .2, .33, T.lwood); for (const x of [4.7, 5.5]) B.box(x - .02, 4.52, x + .02, 4.72, 0, .32, T.dark); sol(4.6, 4.5, 5.6, 4.75, .35);
      B.bar([5.9, .8, 0], [5.9, .8, 1.15], .022, T.paint, col(70, 90, 80)); B.cyl(5.9, .8, 1.2, 'z', .08, .06, T.paint, T.paint, 10, EM([1.6, 1.4, 1])); sol(5.85, .75, 5.95, .85, 1.2);
      for (const [x, y, s] of [[.6, 4.7, 1.15], [6.3, 3.1, 1], [.55, .7, .85]]) { B.cyl(x, y, .35 * s, 'z', .07 * s, .35 * s, T.lwood, T.lwood, 9, col(150, 130, 110)); for (const [u, v, h, r, t] of [[0, 0, .78, .42, .13], [.12, .08, .98, .36, .12], [-.12, -.06, 1.16, .3, .11], [.02, 0, 1.34, .18, .09]]) B.cyl(x + u * s, y + v * s, h * s, 'z', r * s, t * s, T.leaf, T.leaf, 12, col(200, 186, 150)); sol(x - .08, y - .08, x + .08, y + .08, .9); }
    }
    if (id === 'road') {
      base(T.asph); floor(0, 0, a, .75, T.deck, .03); B.wall(false, .75, 0, a, 0, .03, [0, 1, 0], T.deck, {}); for (let k = 0; k < 5; k++) B.flat(.3 + k * 1.2, 2.95, .95 + k * 1.2, 3.02, .004, 1, T.paint, col(230, 228, 214));
      // 家の車：後ろの扉が、開いたまま
      const k = K(3, 1.85, 0), W1 = col(150, 176, 196), S = k.box; k.box(-1.0, -.4, 1.0, .4, .09, .28, T.paint, W1); k.box(-.55, -.36, .5, -.33, .28, .3, T.paint, W1); k.box(-.55, .33, .5, .36, .28, .3, T.paint, W1); k.box(-.5, -.35, .42, .35, .47, .49, T.paint, W1);
      for (const s of [-1, 1]) { for (const [x0, x1] of [[-.72, -.5], [.72, .42]]) k.bar([x0, s * .35, .28], [x1, s * .33, .48], .017, T.paint, W1); k.bar([-.03, s * .35, .28], [-.03, s * .33, .48], .016, T.paint, W1); for (const x of [-.62, .62]) { k.cyl(x, s * .39, .1, 'y', .1, .035, T.rub, T.rub, 14); k.cyl(x, s * .428, .1, 'y', .055, .004, T.metal, T.metal, 12, STEEL); } }
      for (const [x0, x1] of [[-.72, -.5], [.72, .42]]) k.quad([[x1, -.33, .47], [x1, .33, .47], [x0, .35, .285], [x0, -.35, .285]], [0, 0, .7, 0, .7, .3, 0, .3], [x0 > 0 ? .7 : -.7, 0, .7], T.dark, two(col(120, 150, 170)));
      for (const x of [-.36, .12]) { k.box(x - .13, -.29, x + .1, .29, .2, .27, T.cloth, col(120, 104, 92)); k.box(x - .17, -.29, x - .1, .29, .24, .43, T.cloth, col(120, 104, 92)); } k.cyl(.36, .16, .34, 'z', .06, .008, T.dark, T.dark, 12); for (const s of [-.28, .28]) { k.box(.995, s - .08, 1.01, s + .08, .17, .24, T.paint, EM([1.5, 1.35, .9])); k.box(-1.01, s - .08, -.995, s + .08, .17, .24, T.paint, EM([1.1, .16, .1])); } k.quad([[1.012, -.13, .16], [1.012, .13, .16], [1.012, .13, .1], [1.012, -.13, .1]], [0, 0, .999, 0, .999, .999, 0, .999], [1, 0, 0], T.plate);
      { const d = K(2.52, 1.46, -1.9); d.box(0, -.015, .42, .015, .1, .28, T.paint, W1); d.bar([0, 0, .28], [.05, 0, .47], .012, T.paint, W1); d.bar([.05, 0, .47], [.4, 0, .47], .012, T.paint, W1); } sol(2, 1.43, 4, 2.27, .5); use(2.62, 1.6, 'l18car'); photo(4.9, .6, .032);
      // 自動販売機と、街灯
      B.box(4.4, .1, 4.95, .4, .03, .68, T.paint, RED); pic('+y', 4.675, .403, .04, .54, .63, T.vend, EM(1.15)); sol(4.4, .1, 4.95, .4, .7); use(4.67, .55, 'l18vend'); B.bar([1, .3, 0], [1, .3, 1.6], .03, T.metal, col(130, 134, 134)); B.bar([1, .3, 1.6], [1, .75, 1.66], .02, T.metal); B.box(.93, .6, 1.07, .85, 1.62, 1.68, T.paint, EM([1.7, 1.35, .8])); sol(.95, .25, 1.05, .35, 1.6);
      for (let j = 0; j < 6; j++) B.box(.25 + j * .62, .02, .33 + j * .62, .06, .03, .4, T.lwood); B.box(.1, .03, 3.5, .05, .3, .34, T.lwood); B.box(.1, .03, 3.5, .05, .12, .16, T.lwood); sol(.1, 0, 3.5, .06, .42);
    }
    if (id === 'dinner') {
      base(T.tatami); wall('+y', 0, 0, a, T.kwall); wall('-x', a, 0, b, T.kwall); wall('+x', 0, 0, 1.1, T.kwall); ceil(T.lwood);
      B.box(a - .03, .35, a, 1.15, .36, .82, T.lwood); pic('-x', a - .032, .75, .39, .72, .4, T.dusk, EM([1.6, 1.25, .9])); pic('+y', .7, .012, .08, 1, .82, T.shoji, EM([.95, .85, .66])); B.box(.18, 0, 1.22, .02, .9, .93, T.lwood); B.box(1.75, .02, 2.15, .36, 0, .66, T.paint, col(232, 232, 224)); pic('+y', 1.95, .363, 0, .4, .66, T.fridge); sol(1.75, 0, 2.15, .36, .7); pic('+y', 1.48, .012, .5, .24, .32, T.cal); pic('+x', .012, .6, .62, .18, .18, T.clock);
      B.cyl(1.3, 1.35, .115, 'z', .36, .012, T.lwood, T.lwood, 18, col(230, 200, 160)); B.flat(1.05, 1.1, 1.55, 1.6, .129, 1, T.meal, { fit: true }); for (const [u, v] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) B.box(1.3 + u - .018, 1.35 + v - .018, 1.3 + u + .018, 1.35 + v + .018, 0, .105, T.dkwood); sol(1.0, 1.05, 1.6, 1.65, .13); for (const [x, y, c] of [[1.3, .78, RED], [1.3, 1.92, BLU], [.72, 1.35, YEL], [1.88, 1.35, GRN]]) B.box(x - .13, y - .13, x + .13, y + .13, 0, .025, T.cloth, c);
      for (const [u, v] of [[.2, .2], [-.2, .2], [.2, -.2]]) { B.cyl(1.3 + u * 1.25, 1.35 + v * .6, .145, 'z', .035, .015, T.paint, T.paint, 10, CREAM); } B.bar([1.3, 1.35, 1], [1.3, 1.35, .72], .006, T.dark); B.cyl(1.3, 1.35, .7, 'z', .16, .025, T.paint, T.paint, 14, CREAM); B.cyl(1.3, 1.35, .67, 'z', .07, .012, T.paint, T.paint, 12, EM([1.8, 1.5, 1.05])); photo(2.3, 1.75, .12); B.box(2.12, 1.55, 2.5, 1.95, 0, .12, T.dkwood); sol(2.12, 1.55, 2.5, 1.95, .2); use(1.3, 1.35, 'l18meal');
    }
    if (id === 'pool') {
      const p = o.pit = { x0: X + .9, y0: Y + .9, x1: X + 4.7, y1: Y + 3.1, d: .2 }; base(null); floor(0, 0, a, .9, T.deck); floor(0, 3.1, a, b, T.deck); floor(0, .9, .9, 3.1, T.deck); floor(4.7, .9, a, 3.1, T.deck); floor(.9, .9, 4.7, 3.1, T.water, -.05, {}, .8);
      for (const [v, at, q0, q1, n] of [[false, .9, .9, 4.7, [0, 1, 0]], [false, 3.1, .9, 4.7, [0, -1, 0]], [true, .9, .9, 3.1, [1, 0, 0]], [true, 4.7, .9, 3.1, [-1, 0, 0]]]) B.wall(v, at, q0, q1, -.05, 0, n, T.ptile, {}); void p;
      for (const y of [1.64, 2.38]) for (let k = 0; k < 19; k++) B.cyl(1.0 + k * .2, y, -.035, 'z', .035, .02, T.paint, T.paint, 7, k % 4 < 2 ? RED : CREAM);
      for (const y of [1.27, 2, 2.74]) { B.box(.45, y - .16, .8, y + .16, 0, .15, T.deck); pic('-x', .449, y, .02, .2, .12, T.num18); sol(.45, y - .16, .8, y + .16, .2); } for (const y of [1.1, 1.3]) { B.bar([4.6, y, -.05], [4.6, y, .28], .014, T.metal, STEEL); B.bar([4.6, y, .28], [4.9, y, .28], .014, T.metal, STEEL); B.bar([4.9, y, .28], [4.9, y, 0], .014, T.metal, STEEL); }
      for (let k = 0; k < 7; k++) B.box(.1 + k * .53, .04, .14 + k * .53, .08, 0, .62, T.metal, col(120, 160, 130)); for (const z of [.2, .4, .6]) B.box(.1, .05, 3.32, .07, z, z + .02, T.metal, col(120, 160, 130)); sol(.1, 0, 3.32, .1, .65); { const k = K(5.1, 3.5, .5); k.cyl(0, 0, .04, 'z', .17, .035, T.paint, T.paint, 16, RED); k.cyl(0, 0, .041, 'z', .09, .036, T.deck, T.deck, 12); } B.box(2.3, 3.5, 3.3, 3.75, .12, .14, T.paint, col(80, 140, 200)); for (const x of [2.4, 3.2]) B.box(x - .02, 3.52, x + .02, 3.73, 0, .12, T.metal); sol(2.3, 3.5, 3.3, 3.75, .2); photo(2.8, 3.62, .14);
    }
    if (id === 'clinic') {
      base(T.lino); wall('+y', 0, 0, a, T.hwall); wall('-x', a, 0, b, T.hwall); wall('+x', 0, 0, 1.2, T.hwall); ceil(T.kceil); lamp(1.1, 1.4); lamp(2.5, 1.4);
      pic('+y', .75, .012, .5, .4, .24, T.hsign); pic('+y', 1.5, .012, .42, .28, .4, T.eye); B.box(2.3, 0, 2.85, .02, 0, .84, T.lwood); pic('+y', 2.575, .022, .01, .52, .81, T.hdoor); pic('-x', a - .012, .9, .7, .18, .18, T.clock);
      for (const [y, n] of [[1.15, 1], [1.85, 1]]) { for (let k = 0; k < 4; k++) { const x = .75 + k * .34; B.box(x - .15, y - .1, x + .15, y + .1, .13, .15, T.paint, col(92, 140, 130)); B.box(x - .15, y + .09, x + .15, y + .11, .19, .36, T.paint, col(92, 140, 130)); } B.box(.58, y - .02, 1.94, y + .02, .09, .13, T.metal); for (const x of [.7, 1.8]) B.box(x - .02, y - .1, x + .02, y + .1, 0, .1, T.metal); sol(.6, y - .1, 1.92, y + .12, .36); }
      B.box(2.95, 1.5, 3.36, 2.7, 0, .32, T.lwood); B.box(2.92, 1.46, 3.38, 2.74, .32, .345, T.paint, CREAM); sol(2.92, 1.46, 3.38, 2.74, .36); photo(3.12, 1.8, .345); plant(.2, .3, 0, 1.5); sol(.12, .2, .3, .4, .4); B.box(3.05, 2.3, 3.25, 2.5, .345, .4, T.paint, col(200, 90, 80)); use(2.575, .2, 'l18clinic');
    }
    if (id === 'candy') {
      base(T.lwood); wall('+y', 0, 0, a, T.swood); wall('-x', a, 0, b, T.swood); wall('+x', 0, 0, b, T.swood); ceil(T.lwood); B.bar([1.3, 1.1, 1], [1.3, 1.1, .9], .006, T.dark); B.cyl(1.3, 1.1, .86, 'z', .05, .045, T.paint, T.paint, 10, EM([1.8, 1.45, .95]));
      B.box(.15, .02, 1.75, .3, 0, .76, T.dkwood); for (const x of [.55, 1.35]) pic('+y', x, .303, .03, .78, .72, T.dshelf); sol(.15, 0, 1.75, .3, .8); B.box(2.3, .5, 2.58, 1.9, 0, .7, T.dkwood); for (const y of [.85, 1.55]) pic('-x', 2.298, y, .02, .68, .66, T.dshelf); sol(2.28, .5, 2.6, 1.9, .8);
      B.box(.7, .95, 1.75, 1.45, 0, .2, T.dkwood); B.flat(.72, .97, 1.22, 1.43, .206, 1, T.dtop, { fit: true }); B.flat(1.23, .97, 1.73, 1.43, .206, 1, T.dtop, { fit: true }); sol(.7, .95, 1.75, 1.45, .25); use(1.2, 1.2, 'l18candy');
      B.box(.08, 1.2, .42, 1.95, 0, .28, T.paint, col(226, 234, 238)); pic('+x', .423, 1.575, .02, .72, .24, T.ice); B.box(.08, 1.2, .42, 1.95, .28, .29, T.metal, col(170, 200, 210)); sol(.08, 1.2, .42, 1.95, .35); photo(.25, 1.55, .29);
      B.box(.1, b + .02, a - .1, b + .06, .78, 1.02, T.dkwood); pic('+y', a / 2, b + .062, .79, 1.4, .22, T.dsign); for (let k = 0; k < 4; k++) B.box(.55 + k * .39, b + .03, .91 + k * .39, b + .04, .58, .77, T.cloth, col(60, 84, 140));
    }
    if (id === 'room') {
      base(T.lwood); wall('+y', 0, 0, a, T.kwall); wall('-x', a, 0, b, T.kwall); wall('+x', 0, 0, b, T.kwall); ceil(T.kceil); floor(.8, .9, 1.9, 1.8, T.rug, .006);
      B.box(.06, .15, .62, 1.3, 0, .12, T.lwood); B.box(.08, .17, .6, 1.28, .12, .19, T.cloth, CREAM); B.box(.07, .5, .61, 1.29, .17, .21, T.cloth, col(90, 130, 190)); B.box(.16, .22, .52, .42, .19, .24, T.cloth, col(236, 236, 230)); B.box(.05, .1, .63, .15, 0, .36, T.lwood); sol(.05, .1, .63, 1.3, .25); use(.5, .9, 'l18bed'); pic('+x', .012, .75, .5, .34, .42, T.poster);
      table(2.05, .28, .9, .42, .24, col(214, 180, 130), T.lwood); chair(2, .64, -1.57, BLU, 1.2); B.cyl(2.3, .16, .25, 'z', .05, .01, T.paint, T.paint, 10, RED); B.bar([2.3, .16, .25], [2.3, .2, .43], .01, T.paint, RED); B.cyl(2.28, .27, .43, 'z', .055, .03, T.paint, T.paint, 10, EM([1.8, 1.45, .95])); photo(1.85, .3, .24); pic('+y', 1.3, .012, .5, .26, .28, T.draw); B.box(.75, 0, 1.1, .03, .36, .86, T.lwood); pic('+y', .925, .032, .4, .3, .42, T.dusk, EM([.5, .42, .5]));
      for (const [x, y, z, c, g] of [[1.2, 1.2, 0, RED, .3], [1.36, 1.3, 0, YEL, .8], [1.25, 1.24, .09, BLU, .1], [1.55, 1.1, 0, GRN, 1.1], [1.05, 1.5, 0, YEL, .5]]) K(x, y, g).box(-.045, -.045, .045, .045, z, z + .09, T.paint, c); B.box(2.2, 1.2, 2.56, 2.0, 0, .5, T.lwood); pic('-x', 2.198, 1.6, .02, .76, .46, T.bins); sol(2.2, 1.2, 2.58, 2, .55);
      { const k = K(1.65, 1.6, 2.2); k.cyl(0, 0, .075, 'z', .06, .065, T.cloth, T.cloth, 10, col(176, 124, 76)); k.cyl(0, 0, .185, 'z', .05, .045, T.cloth, T.cloth, 10, col(176, 124, 76)); for (const s of [-1, 1]) { k.cyl(0, s * .045, .235, 'z', .02, .012, T.cloth, T.cloth, 8, col(150, 100, 60)); k.box(.02, s * .045 - .025, .1, s * .045 + .025, 0, .045, T.cloth, col(176, 124, 76)); } }   // くまのぬいぐるみ
    }

    if (id === 'fair') {
      base(T.asph); floor(1.2, 0, 2.4, b, T.rug, .004, {}, .75);
      // 電球の並ぶ門
      for (const x of [1.15, 2.45]) { B.box(x - .1, .55, x + .1, .75, 0, 1.05, T.paint, x < 2 ? RED : BLU); sol(x - .1, .55, x + .1, .75, 1); for (let k = 0; k < 6; k++) B.box(x - .03, .75, x + .03, .77, .12 + k * .16, .18 + k * .16, T.paint, EM([1.7, 1.45, .9])); }
      B.box(1.0, .56, 2.6, .74, 1.05, 1.36, T.paint, CREAM); pic('+y', 1.8, .742, 1.07, 1.5, .27, T.fairS, EM(1.1)); for (let k = 0; k < 11; k++) B.box(1.02 + k * .152, .74, 1.07 + k * .152, .77, 1.36, 1.41, T.paint, EM(k & 1 ? [1.7, .7, .5] : [1.7, 1.5, .8]));
      B.quad([[1.25, .5, 1.04], [2.35, .5, 1.04], [2.35, .5, 0], [1.25, .5, 0]], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 0], T.fairG, two(EM([1.25, 1.35, 1.4]))); sol(1.2, .4, 2.4, .5, 1); use(1.8, .75, 'l18fair');
      // 切符売り場と、風船
      B.box(.3, .9, .9, 1.5, 0, .3, T.paint, RED); B.box(.3, .9, .36, 1.5, .3, .74, T.paint, CREAM); B.box(.84, .9, .9, 1.5, .3, .74, T.paint, CREAM); B.box(.3, .9, .9, .96, .3, .74, T.paint, CREAM); B.box(.24, .84, .96, 1.56, .74, .8, T.paint, YEL); B.box(.28, 1.46, .92, 1.58, .3, .32, T.lwood); pic('+y', .6, 1.503, .06, .5, .2, T.fairT); sol(.28, .88, .92, 1.58, .8); photo(.6, 1.53, .32);
      for (const [x, y, z, c] of [[2.9, 1.3, .8, RED], [3.03, 1.42, .92, YEL], [2.82, 1.44, 1, BLU]]) { for (const [h, r] of [[-.07, .07], [0, .1], [.07, .075]]) B.cyl(x, y, z + h, 'z', r, .035, T.paint, T.paint, 12, c); B.bar([x, y, z - .1], [2.92, 1.4, .34], .004, T.paint, CREAM); } B.cyl(2.92, 1.4, .17, 'z', .05, .17, T.paint, T.paint, 10, CREAM); sol(2.85, 1.33, 2.99, 1.47, .4); B.box(2.7, 2.2, 3.3, 2.45, .13, .155, T.lwood); for (const x of [2.8, 3.2]) B.box(x - .02, 2.22, x + .02, 2.43, 0, .13, T.dark); sol(2.7, 2.2, 3.3, 2.45, .2);
    }

    // ---- 組み立てた面を集め、島の高さへ持ち上げる ----
    for (const k of kits) { for (const q of k.Q) { for (let i = 2; i < 12; i += 3) q.P[i] += Z; q.L0 = q.L.slice(); if (k.isPhoto) q.photo = true; } if (k.isPhoto) o.card = k.Q; else o.q.push(...k.Q); }
    // にせの床：不安が強くなると、部屋の先に床が続いて見える（乗ると、すり抜ける）
    { const s = [[1, 0], [-1, 0], [0, 1], [0, -1]][R() * 4 | 0], g = l10Kit({ x: X, y: Y, c: 1, s: 0 }, light), w = 1.1, L = 2.3, x0 = s[0] ? (s[0] > 0 ? a + e : -e - L) : a * .5 - w, y0 = s[1] ? (s[1] > 0 ? b + e : -e - L) : b * .5 - w, x1 = s[0] ? x0 + L : x0 + 2 * w, y1 = s[1] ? y0 + L : y0 + 2 * w; g.flat(x0, y0, x1, y1, 0, 1, { park: T.grass, road: T.asph, pool: T.deck, fair: T.asph }[id] || T.back); for (const q of g.Q) { for (let i = 2; i < 12; i += 3) q.P[i] += Z; q.L0 = q.L.slice(); } o.ghost = g.Q; o.gdir = s; }
    if (id === 'pool') o.h = (x, y) => { const p = o.pit; return x > p.x0 && x < p.x1 && y > p.y0 && y < p.y1 ? -p.d : 0; };
    isl.push(o); return o;
  };

  // ================= 虚空に並べる =================
  // 幼稚園から始めて、もう置いた島のどれかの隣へ、跳んで届く間をあけて置いていく
  const rest = ['school', 'living', 'park', 'road', 'dinner', 'pool', 'clinic', 'candy', 'room', 'fair']; for (let i = rest.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0;[rest[i], rest[j]] = [rest[j], rest[i]]; }
  const put = [], box = (id, x, y) => { const D = L18_DEF[id], e = D.e ?? L18_E; return { x0: x - e, y0: y - e, x1: x + D.a + e, y1: y + D.b + e }; };
  const plan = [{ id: 'kinder', x: 57.5, y: 58, z: 20, n: 0 }]; plan[0].bx = box('kinder', 57.5, 58); const links = [];
  for (const id of rest) {
    const D = L18_DEF[id], e = D.e ?? L18_E, A = D.a + 2 * e, Bb = D.b + 2 * e; let ok = null;
    for (let t = 0; t < 900 && !ok; t++) {
      const p = plan[t < 500 ? Math.max(0, plan.length - 1 - (R() * 3 | 0)) : R() * plan.length | 0], b = p.bx, g = rr(2.1, 3), s = R() * 4 | 0, lx = rr(b.x0 - A + 1.6, b.x1 - 1.6), ly = rr(b.y0 - Bb + 1.6, b.y1 - 1.6);
      const x0 = s === 0 ? b.x1 + g : s === 1 ? b.x0 - g - A : lx, y0 = s === 2 ? b.y1 + g : s === 3 ? b.y0 - g - Bb : ly, n = { x0, y0, x1: x0 + A, y1: y0 + Bb };
      if (plan.some(q => q.bx.x0 < n.x1 + 1.9 && q.bx.x1 > n.x0 - 1.9 && q.bx.y0 < n.y1 + 1.9 && q.bx.y1 > n.y0 - 1.9)) continue;
      ok = { id, x: x0 + e, y: y0 + e, z: p.z + rr(-.55, .4), bx: n, s, p }; links.push([p, ok, s]);
    }
    if (ok) plan.push(ok);
  }
  for (const p of plan) island(p.id, p.x, p.y, p.z);
  // アーモンドウォーター：島と島のあいだに浮いている
  for (const [p, q, s] of links) { const v = s < 2, m0 = v ? Math.max(p.bx.y0, q.bx.y0) : Math.max(p.bx.x0, q.bx.x0), m1 = v ? Math.min(p.bx.y1, q.bx.y1) : Math.min(p.bx.x1, q.bx.x1), c = (m0 + m1) / 2, f = [[p.bx.x1, q.bx.x0], [q.bx.x1, p.bx.x0], [p.bx.y1, q.bx.y0], [q.bx.y1, p.bx.y0]][s], h = (f[0] + f[1]) / 2; bots.push({ x: v ? h : c, y: v ? c : h, z: Math.max(p.z, q.z) + .75, t: R() * 9, cd: 0 }); }

  const w = { name: 'level18', memory: true, open: true, MW: 120, MH: 120, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .055, eye: .53, fog: [5, 5, 9], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), sprites, isl, solids, floors, bots, links: links.map(l => [l[0].id, l[1].id, l[2]]), far: 46, feet: 20, dim: 1, ghosts: 0, foes: [], tvN: 0, tvOn: true };
  w.by = {}; for (const o of isl) { w.by[o.id] = o; for (const s of o.uses) sprites.push(s); }
  const k = w.by.kinder; w.spawn = { x: k.x + .55, y: k.y + 2.55, a: -.42, o: k };
  // 当たり判定：足から頭までの高さが重なる物だけ
  w.blockFn = (x, y, r) => { const q = r * .55, z = w.feet; for (const s of solids) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q && z < s.z1 - .03 && z + .58 > s.z0) return true; return false; };
  w.groundZ = (x, y) => { let b = null; for (const f of floors) if (x > f.x0 && x < f.x1 && y > f.y0 && y < f.y1 && f.z <= w.feet + .3 && (!b || f.z > b.z)) b = f; return b; };
  w.sampleFn = () => .8 * w.dim;
  return w;
}
// 島の明るさを変える（不安が強くなると、思い出が暗くなる）
function l18Dim(o, k) { if (Math.abs(o.k - k) < .012) return; o.k = k; for (const l of [o.q, o.card || [], o.ghost]) for (const q of l) for (let i = 0; i < 12; i++) q.L[i] = q.L0[i] * k; }

// アーモンドウォーターの瓶
function l18Bottle(b, t, k) {
  const T = l18Tex(), z = b.z + Math.sin(t * .9 + b.t) * .05, B = l10Kit({ x: b.x, y: b.y, c: Math.cos(t * .5 + b.t), s: Math.sin(t * .5 + b.t) }, () => { l9Out[0] = l9Out[1] = l9Out[2] = k; });
  B.cyl(0, 0, z, 'z', .05, .085, T.paint, T.paint, 10, { col: [226, 226, 214] }); B.cyl(0, 0, z + .11, 'z', .022, .03, T.paint, T.paint, 8, { col: [226, 226, 214] }); B.cyl(0, 0, z + .145, 'z', .026, .014, T.paint, T.paint, 8, { col: [70, 120, 190] }); B.cyl(0, 0, z - .005, 'z', .052, .04, T.paint, T.paint, 10, { col: [196, 150, 90] }); return B.Q;
}
// 描画
function renderMemory(w, dirX, dirY, plX, plY, F, horizon, eye, VL) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * w.fogK); zbuf.fill(1e9); dbuf.fill(1e9);
  // 虚空：まっ暗。目の高さのあたりだけ、ごくわずかに青い
  for (let y = 0; y < H; y++) { const k = Math.exp(-(((y - horizon) / (H * .55)) ** 2)) * w.dim, r = TONE[5 + 9 * k | 0], g = TONE[5 + 9 * k | 0], b = TONE[8 + 20 * k | 0]; buf.fill(0xff000000 | b << 16 | g << 8 | r, y * W, y * W + W); }
  FOG[0] = 5 + 9 * w.dim; FOG[1] = 5 + 9 * w.dim; FOG[2] = 8 + 20 * w.dim;
  const far = LDM ? 24 : w.far, env = { dirX, dirY, F, horizon, eye, VL, far }, pl = W / 2 / F, half = Math.hypot(1, pl), t = w.t || 0, see = (x, y, r) => { const dx = x - cam.x, dy = y - cam.y, z = dx * dirX + dy * dirY; return z > -r && z < far + r && Math.abs(dy * dirX - dx * dirY) < Math.max(0, z) * pl + r * half; };
  const vis = w.isl.filter(o => see(o.cx, o.cy, o.r)).sort((p, q) => Math.hypot(p.cx - cam.x, p.cy - cam.y) - p.r - Math.hypot(q.cx - cam.x, q.cy - cam.y) + q.r);
  for (const o of vis) {
    sbQuads(o.q, env); if (o.card && !o.took) sbQuads(o.card, env);
    if (o.tv && w.tvOn) { const v = o.tv, k = (1.1 + .25 * Math.sin(t * 31)) * Math.max(.35, w.dim), P = [v.x, v.y - .13, v.z + .16, v.x, v.y + .1, v.z + .16, v.x, v.y + .1, v.z - .02, v.x, v.y - .13, v.z - .02]; sbQuad({ P, U: [0, 0, .9, 0, .9, .9, 0, .9], L: Array(12).fill(k), nx: -1, ny: 0, nz: 0, tex: l18Tex()['noise' + ((t * 14 | 0) % 3)], cr: 1, cg: 1, cb: 1 }, env); }
  }
  for (const b of w.bots) if (b.cd <= 0 && see(b.x, b.y, .3)) sbQuads(l18Bottle(b, t, 1.05), env);
  if (w.ghosts > .02) { const q = []; for (const o of vis) if (Math.hypot(o.cx - cam.x, o.cy - cam.y) < o.r + 9) q.push(...o.ghost); if (q.length) ptWraith({ q, k: w.ghosts * (.72 + .22 * Math.sin(t * 1.7)) }, env); }
  for (const g of w.foes) if (g.k > .02 && g.q && see(g.x, g.y, .4)) ptWraith(g, env);
}
