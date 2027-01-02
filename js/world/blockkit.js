// ---------- 「くり返す区画」の階層を作る共通の道具（Level 966η・519η・9η・13η・200η・23η・69η） ----------
// ・32×32 マスの区画を 3×3 に並べ、歩くと 1 区画ぶん送り返す（js/game/blockkit.js）
// ・bkWorld に「どのマスが壁か」「床の種類」「区画の中に置く物」を渡すと、世界ができる
const BK_P = 32;
const bkCache = {};
function bkTex(key, make) {
  if (bkCache[key]) return bkCache[key]; const a = makeFbm(6), b = makeFbm(19);
  const T = fn => withMip(makeTex((x, y) => { const c = fn(x, y, a, b), v = a(x, y) * 9 + b(x, y) * 4 + (rnd() - .5) * 10; return [c[0] + v, c[1] + v, c[2] + v]; }));
  return bkCache[key] = make(T);
}
const bkFlat = c => () => c;
const bkPlank = (c, w = 21) => (x, y) => x % w < 2 ? [c[0] * .6, c[1] * .6, c[2] * .6] : (x / w | 0) & 1 ? c : [c[0] * .9, c[1] * .9, c[2] * .9];
const bkTile = (c, d, s = 32) => (x, y) => x % s < 2 || y % s < 2 ? d : c;

// o：{ name, seed, wall(x,y)：壁の絵の番号か -1 / floor(x,y) / walls / floors / ceilTex / sky（無ければ屋内） / roof(x,y) / lamps / ambient / ... / build(c) }
function bkWorld(o) {
  const P = BK_P, N = P * 3, map = new Uint8Array(N * N), R = mulberry32(o.seed), K = l20Kit(), parts = [], ceilMask = new Uint8Array(N * N), lamps = o.lamps || [];
  const wallAt = (x, y) => o.wall ? o.wall(x % P, y % P) : -1, edge = (x, y) => x === 0 || y === 0 || x === N - 1 || y === N - 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) map[y * N + x] = wallAt(x, y) >= 0 || edge(x, y) ? T_WALL : 0;
  const w = createWorld({ name: o.name, MW: N, MH: N, map, rand: R, LR: 2, eye: .5, fogK: o.fogK ?? .04, fog: o.fog || [30, 28, 24], ambient: o.ambient ?? .8, lightRadius: o.lightRadius ?? 4, lightPower: o.lightPower ?? 1.2, damp: 0,
    tex: { walls: o.walls, floor: o.floors[0], floors: o.floors, ceil: [o.ceilTex || o.walls[0], o.ceilTex || o.walls[0]], ceils: [o.ceilTex || o.walls[0]], light: o.ceilTex || o.walls[0], deadLight: o.ceilTex || o.walls[0], doors: {} },
    panelFn: (x, y) => lamps.some(([a, b]) => a === x % P && b === y % P) ? 2 : 0 });
  Object.assign(w, { ryokan: true, boxes: K.boxes, sprites: K.sprites, parts, panes: [], beams: [], wraiths: [], solids: [], ceilMask, boxMin: 1.3, far: 40 });
  if (o.sky) { w.sky = o.sky; w.skyLow = o.skyLow || o.fog; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, t = wallAt(x, y); w.wallVar[i] = Math.max(0, t); w.ceilVar[i] = 0;
    w.floorVar[i] = o.floor ? o.floor(x % P, y % P) : 0; ceilMask[i] = !o.sky || (o.roof && o.roof(x % P, y % P)) ? 1 : 0;
  }
  const lv = o.light ?? .8, lit = (p, n) => lv + .14 * n[0] - .1 * n[1] + .12 * n[2];
  for (let by = 0; by < 3; by++) for (let bx = 0; bx < 3; bx++) {
    const ox = bx * P, oy = by * P, Q = mulberry32(o.seed + 99);   // 乱数は区画ごとに同じ順で引くので、どの区画も同じ中身になる
    const c = { w, ox, oy, bx, by, Q, lit };
    c.BOX = (x0, y0, x1, y1, z0, z1, k) => K.BOX(x0 + ox, y0 + oy, x1 + ox, y1 + oy, z0, z1, { far: 24, ...k });
    c.solid = (x0, y0, x1, y1, z0, z1, k) => c.BOX(x0, y0, x1, y1, z0, z1, { solid: true, ...k });
    c.use = (x, y, id, m) => K.use(x + ox, y + oy, o.name, { o: id, id: `${bx},${by},${x},${y}`, ...m });
    // 部品（面の集まり）を 1 つ置く。x, y は区画の中の位置、r は大きさの半径
    c.part = (x, y, r, far, fn, ext) => { const B = l2Kit(w, [], lit); fn(B, ox, oy); for (const q of B.Q) q.two = true; parts.push({ x: x + ox, y: y + oy, r, far, ext, q: B.Q }); };
    c.tube = (pts, rad, tex, col, far = 18) => c.part(pts[0][0], pts[0][1], 2.5, far, B => B.tube(pts.map(p => [p[0] + ox, p[1] + oy, p[2]]), rad, tex, col, 5, 0));
    c.lathe = (x, y, z, prof, tex, col, seg = 10, far = 20) => c.part(x, y, 1, far, B => B.lathe([x + ox, y + oy, z], [0, 0, 1], prof, tex, col, seg), z > .8);
    // 4 点の面。U を省くと、絵を 1 枚貼る
    c.quad = (pts, tex, col, emit, far = 24, U) => { const X = pts.reduce((s, p) => s + p[0], 0) / 4, Y = pts.reduce((s, p) => s + p[1], 0) / 4, r = Math.max(...pts.map(p => Math.hypot(p[0] - X, p[1] - Y))) + .5;
      c.part(X, Y, r, far, B => B.quad(pts.map(p => [p[0] + ox, p[1] + oy, p[2]]), U || [0, .999, .999, .999, .999, 0, 0, 0], [0, 0, 1], tex, col, null, emit), pts.some(p => p[2] > 1.05)); };
    // 扉。dir は触れる側（1：扉の南、-1：扉の北）。行き先 name がまだ無い階層なら置かない
    c.door = (x, y, col, id, name, dir = -1, tex = o.walls[0]) => { if (name && !l20Has(name)) return; const s = dir * .02, f = { tex: tex.near, col: [Math.min(255, col[0] * 1.3), col[1] * 1.2, col[2]] };
      c.BOX(x - .34, y + Math.min(0, s), x + .34, y + Math.max(0, s), 0, .8, { col });
      for (const [a, b, z0, z1] of [[-.42, -.34, 0, .88], [.34, .42, 0, .88], [-.42, .42, .8, .88]]) c.BOX(x + a, y + Math.min(0, s * 2), x + b, y + Math.max(0, s * 2), z0, z1, f);
      c.BOX(x + .18, y + Math.min(s, s * 2), x + .24, y + Math.max(s, s * 2), .38, .42, { col: [230, 200, 120], emit: .6 }); c.use(x, y + dir * .35, id); };
    // 瓦屋根の家。h は軒の高さ、lit は窓の明かり（0 なら暗い窓）。南北の面に窓を付ける
    c.house = (x0, y0, x1, y1, h, tex, col, roof, lit_ = 0, far = 30) => { c.solid(x0, y0, x1, y1, 0, h, { tex: tex.near, col, far });
      for (let i = 0; i < 3; i++) c.BOX(x0 - .25 + i * .22, y0 - .25 + i * .22, x1 + .25 - i * .22, y1 + .25 - i * .22, h + i * .09, h + .1 + i * .09, { col: roof, far });
      for (let x = x0 + .5; x < x1 - .6; x += 1.3) for (const [fy, s] of [[y0, -1], [y1, 1]]) for (let z = .3; z + .3 < h; z += .62) { const Y = v => fy + s * v;
        c.BOX(x, Math.min(Y(0), Y(.015)), x + .7, Math.max(Y(0), Y(.015)), z, z + .32, lit_ ? { col: [255, 206, 128], emit: lit_, far } : { col: [52, 60, 76], far });
        for (let k = 0; k <= 4; k++) c.BOX(x + k * .17, Math.min(Y(.015), Y(.025)), x + k * .17 + .025, Math.max(Y(.015), Y(.025)), z, z + .32, { col: [56, 42, 34], far }); } };
    // 立っている人（顔は描かない）
    c.person = (x, y, col, tex) => { c.lathe(x, y, 0, [[.14, 0], [.12, .2], [.095, .38], [.13, .45], [.04, .48]], tex, col, 9, 16); c.lathe(x, y, .47, [[.02, 0], [.08, .045], [.09, .1], [.06, .16], [.01, .18]], tex, [206, 166, 134], 9, 16); c.solid(x - .09, y - .09, x + .09, y + .09, 0, .02, { col }); };
    o.build(c);
    if (typeof bkExtraPut === 'function') bkExtraPut(c, o);
  }
  w.spawn = { x: P + o.spawn[0], y: P + o.spawn[1], a: o.spawn[2] };
  return w;
}

// 遠くの山並み（いつも自分のまわりにある）。peaks：[[方角, 高さ, 幅]]
function bkRidge(w, tex, layers) {
  for (const L of layers) {
    const B = l2Kit(w, [], () => 1), N = 72, hs = [], R = mulberry32(L.seed);
    for (let i = 0; i < N; i++) hs.push(L.h * (.55 + R() * .45) + (L.peak && Math.abs(i - L.peak.at) < L.peak.w ? L.peak.h * (1 - Math.abs(i - L.peak.at) / L.peak.w) : 0));
    const make = (cx, cy) => { B.Q.length = 0; for (let i = 0; i < N; i++) { const a = i / N * 6.28318, c = (i + 1) / N * 6.28318, h0 = hs[i], h1 = hs[(i + 1) % N], at = (t, z) => [cx + Math.cos(t) * L.r, cy + Math.sin(t) * L.r, z];
        const s = L.snow ? .72 : 1, shade = .82 + .22 * Math.sin(i * 1.7);
        B.quad([at(a, 0), at(c, 0), at(c, h1 * s), at(a, h0 * s)], [0, 1, 1, 1, 1, 0, 0, 0], [0, 0, 1], tex, L.col, null, [shade, shade, shade]);
        if (L.snow) B.quad([at(a, h0 * s), at(c, h1 * s), at(c, h1), at(a, h0)], [0, 1, 1, 1, 1, 0, 0, 0], [0, 0, 1], tex, L.snow, null, [shade, shade, shade]); }
      for (const q of B.Q) q.two = true; return B.Q; };
    const p = { x: 48, y: 48, r: L.r * 2, far: 999, ext: true, q: make(48, 48), lx: 48, ly: 48 };
    p.dyn = () => { if (Math.hypot(cam.x - p.lx, cam.y - p.ly) > .25) { p.lx = p.x = cam.x; p.ly = p.y = cam.y; p.q = make(cam.x, cam.y); } return p.q; };
    w.parts.push(p);
  }
}

// 雨（自分のまわりに降る細い線）
function bkRain(w, tex) {
  const B = l2Kit(w, [], () => 1), drops = Array.from({ length: 90 }, (_, i) => [Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random()]);
  const p = { x: 48, y: 48, r: 20, far: 999, ext: true, q: B.Q, off: true };
  p.dyn = t => { B.Q.length = 0; p.x = cam.x; p.y = cam.y; if (p.off) return B.Q;
    for (const [dx, dy, ph] of drops) { const z = 1.8 - ((t * 1.9 + ph * 1.8) % 1.8), x = cam.x + dx, y = cam.y + dy; B.quad([[x, y, z], [x + .006, y + .006, z], [x + .006, y + .006, z + .13], [x, y, z + .13]], [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, 1], tex, [190, 200, 214], null, [.9, .9, .9]); }
    for (const q of B.Q) q.two = true; return B.Q; };
  w.parts.push(p); return p;
}

// 雪（自分のまわりに、ゆっくり降る）
function bkSnow(w, tex) {
  const B = l2Kit(w, [], () => 1), flakes = Array.from({ length: 130 }, () => [Math.random() * 9 - 4.5, Math.random() * 9 - 4.5, Math.random()]);
  const p = { x: 48, y: 48, r: 20, far: 999, ext: true, q: B.Q };
  p.dyn = t => { B.Q.length = 0; p.x = cam.x; p.y = cam.y;
    for (const [dx, dy, ph] of flakes) { const z = 1.6 - ((t * .22 + ph * 1.6) % 1.6), x = cam.x + dx + Math.sin(t + ph * 9) * .12, y = cam.y + dy; B.quad([[x, y, z], [x + .016, y + .016, z], [x + .016, y + .016, z + .018], [x, y, z + .018]], [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, 1], tex, [255, 255, 255], null, [1, 1, 1]); }
    for (const q of B.Q) q.two = true; return B.Q; };
  w.parts.push(p); return p;
}

// ---------- よく使う小物 ----------
const bkSet = (key, walls, floors, ceil) => bkTex(key, T => ({ walls: walls.map(T), floors: floors.map(T), ceil: T(bkFlat(ceil)), plain: T(bkFlat([236, 234, 226])) }));
// n マスごとの部屋。壁の中ほどに出入り口
const bkRooms = (n, g = 1) => (x, y) => { const a = x % n, b = y % n, m = n >> 1; if (!a && !b) return 0; if (!a) return Math.abs(b - m) <= g ? -1 : 0; if (!b) return Math.abs(a - m) <= g ? -1 : 0; return -1; };
// まだ無い階層ばかりのときは、触れる所を置かない
const bkExit = (c, x, y, id, list) => { if (list.some(n => l20Has(n))) c.use(x, y, id); };
function bkProps(c, T) {
  const P = col => ({ tex: T.plain.near, col }), { solid, BOX, lathe, Q } = c;
  const o = {
    P,
    glow: (x0, y0, x1, y1, z0, z1, col, e = 1, far = 30) => BOX(x0, y0, x1, y1, z0, z1, { col, emit: e, far }),
    table: (x, y, col = [140, 100, 66], w = .8, d = .5) => { solid(x, y, x + w, y + d, .26, .3, P(col)); for (const [a, b] of [[0, 0], [w - .06, 0], [0, d - .06], [w - .06, d - .06]]) BOX(x + a, y + b, x + a + .06, y + b + .06, 0, .26, P(col)); },
    sofa: (x, y, col, w = 1.2) => { solid(x, y, x + w, y + .5, 0, .18, P(col)); BOX(x, y, x + w, y + .14, .18, .42, P(col)); for (const a of [0, w - .12]) BOX(x + a, y, x + a + .12, y + .5, .18, .28, P(col)); },
    shelf: (x, y, w, col, goods) => { solid(x, y, x + w, y + .28, 0, .72, P(col)); for (const z of [.08, .3, .52]) for (let i = 0; i + .14 <= w - .06; i += .15) BOX(x + .04 + i, y + .28, x + .14 + i, y + .3, z, z + .1 + Q() * .07, P(goods[Q() * goods.length | 0])); },
    bed: (x, y, col, w = .7, d = 1.3) => { solid(x, y, x + w, y + d, 0, .18, P([180, 180, 176])); BOX(x, y + .35, x + w, y + d, .18, .22, P(col)); BOX(x + .08, y + .05, x + w - .08, y + .3, .18, .25, P([240, 240, 236])); },
    tree: (x, y, h = 1.5, leaf = [50, 96, 52], r = .55) => { solid(x - .08, y - .08, x + .08, y + .08, 0, h * .55, P([86, 62, 44])); lathe(x, y, h * .4, [[r * .7, 0], [r, h * .2], [r * .55, h * .45], [.02, h * .68]], T.plain, leaf, 7, 30); },
    post: (x, y, h = 1, col = [90, 90, 96], w = .1) => solid(x - w / 2, y - w / 2, x + w / 2, y + w / 2, 0, h, P(col)),
    lamp: (x, y, col, h = 1.4) => { o.post(x, y, h, [60, 62, 68], .08); o.glow(x - .1, y - .1, x + .1, y + .1, h, h + .14, col, 1.8, 40); },
    crate: (x, y, s = .4, col = [150, 110, 70], z = 0) => { solid(x, y, x + s, y + s, z, z + s * .8, P(col)); BOX(x - .01, y - .01, x + s + .01, y + s + .01, z + s * .36, z + s * .42, P(col.map(v => v * .6))); },
    car: (x, y, col) => { solid(x, y, x + 1.5, y + .7, .1, .3, P(col)); BOX(x + .35, y + .05, x + 1.15, y + .65, .3, .48, P(col.map(v => v * .8))); BOX(x + .4, y + .04, x + 1.1, y + .66, .33, .45, P([40, 50, 60])); for (const a of [.15, 1.15]) for (const b of [-.02, .62]) BOX(x + a, y + b, x + a + .22, y + b + .1, 0, .18, P([24, 24, 26])); },
    desk: (x, y, col = [200, 200, 196]) => { o.table(x, y, col, .9, .5); BOX(x + .25, y + .1, x + .65, y + .14, .34, .58, P([30, 32, 36])); o.glow(x + .27, y + .14, x + .63, y + .15, .36, .56, [120, 170, 230], .8); },
    fire: (x, y) => { for (const [a, b] of [[-.25, -.05], [-.05, -.25]]) BOX(x + a, y + b, x - a, y - b, .01, .09, P([96, 62, 40])); o.glow(x - .14, y - .14, x + .14, y + .14, .06, .18, [255, 130, 40], 2.2); o.glow(x - .07, y - .07, x + .07, y + .07, .18, .36, [255, 200, 70], 2.4); solid(x - .2, y - .2, x + .2, y + .2, 0, .03, P([50, 40, 34])); },
  };
  return o;
}
// 出口になる物を 1 つ置く。行き先がどれも無いうちは、形だけ残して触れないようにする
// kind：door 扉 / hole 穴・床 / stair 階段 / ring 光る枠
function bkGate(c, p, x, y, id, list, kind, col) {
  const { solid, BOX, lathe } = c;
  if (kind === 'door') { solid(x - .36, y - .06, x + .36, y + .06, 0, .84, p.P(col)); BOX(x - .42, y - .07, x - .36, y + .07, 0, .9, p.P(col.map(v => v * .55))); BOX(x + .36, y - .07, x + .42, y + .07, 0, .9, p.P(col.map(v => v * .55))); p.glow(x + .18, y + .06, x + .24, y + .08, .38, .42, [240, 220, 150], 1.2); }
  else if (kind === 'hole') p.glow(x - .4, y - .4, x + .4, y + .4, .002, .008, col.map(v => v * .4), .25);
  else if (kind === 'stair') for (let i = 0; i < 4; i++) solid(x - .45, y - .06 - i * .14, x + .45, y + .08 - i * .14, 0, .06 + i * .07, p.P(col.map(v => v * (1 - i * .1))));
  else { for (const a of [-.42, .36]) p.glow(x + a, y - .03, x + a + .06, y + .03, 0, .86, col, 1.8); p.glow(x - .42, y - .03, x + .42, y + .03, .86, .92, col, 1.8); }
  bkExit(c, x, y + (kind === 'hole' ? 0 : .48), id, list);
}
