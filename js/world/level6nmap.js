// ---------- Level 6η（壊れかけの街）の地形 ----------
// ・32×32 マスの 1 区画を 3×3 に並べ、歩くと 1 区画ぶん送り返す（js/game/level6n.js）。どこまで行っても続く
// ・常に夜。街灯はほとんど壊れている。道は荒れ、車や自転車が乱雑に置かれ、マンホールから湯気が上がる
// ・区画の中身：北西は石造りの建物 ／ 北東はれんがの集合住宅（地下へ下りる階段） ／ 南西は食堂のある建物 ／ 南東は灯りのある集落
// ・建物の 1 階は壁のマス、2 階から上は箱（1 マス = 窓 1 つぶんの絵がくり返る）
const R6N = { P: 32, MW: 96, MH: 96, lamps: [[12, 6], [19, 25], [25, 25], [27, 23], [25, 11], [6, 20]] };   // lamps：生きている街灯のマス（区画内）
let l6nT = null;
function l6nTex() {
  if (l6nT) return l6nT; const a = makeFbm(6), b = makeFbm(19), z = k => (rnd() - .5) * k;
  const T = fn => withMip(makeTex((x, y) => { const c = fn(x, y), v = a(x, y) * 9 + b(x, y) * 4 + z(10); return [c[0] + v, c[1] + v, c[2] + v]; }));
  const UP = fn => T((x, y) => fn(x / TS, y / TS, x, y));   // 2 階より上の絵：v は下から上へ
  const arch = (u, v, w, top) => Math.abs(u - .5) < w && v > .08 && (v < top || Math.hypot(u - .5, v - top) < w);   // 下から数えた、上が丸い形
  const brick = (x, y) => y % 10 < 2 || (x + ((y / 10 | 0) & 1) * 12) % 24 < 2;
  const stoneC = (x, y) => y % 21 < 2 || (y % 42 < 21 ? x % 64 : (x + 32) % 64) < 2 ? [104, 94, 74] : [170, 156, 122];
  return l6nT = {
    // 1 階の壁（0：石 1：れんが 2：しっくい）
    walls: [
      T((x, y) => { const u = x / TS, v = 1 - y / TS; return arch(u, v, .2, .55) ? (Math.abs(u - .5) < .016 || Math.abs(v - .34) < .016 ? [60, 54, 40] : [16, 20, 26]) : arch(u, v, .27, .55) ? [188, 174, 140] : stoneC(x, y); }),
      T((x, y) => { const u = x / TS, v = 1 - y / TS; return v < .12 ? [96, 90, 82] : u > .22 && u < .78 && v > .3 && v < .76 ? (Math.abs(u - .5) < .02 ? [90, 84, 74] : [18, 20, 26]) : u > .18 && u < .82 && v > .26 && v < .8 ? [150, 140, 124] : brick(x, y) ? [70, 58, 50] : [118, 58, 42]; }),
      T((x, y) => y % 64 < 2 ? [86, 82, 74] : y > TS * .86 ? [78, 74, 68] : [140, 132, 116]),
    ],
    up: [
      UP((u, v, x, y) => v < .07 ? [186, 172, 138] : arch(u, v * 1.15, .17, .66) ? (Math.abs(u - .5) < .016 || Math.abs(v - .34) < .016 ? [58, 52, 40] : [14, 18, 26]) : arch(u, v * 1.15, .23, .66) ? [184, 170, 136] : stoneC(x, y)),
      UP((u, v, x, y) => v < .06 ? [128, 112, 96] : u > .24 && u < .76 && v > .24 && v < .76 ? (Math.abs(u - .5) < .018 || Math.abs(v - .52) < .018 ? [96, 90, 80] : [15, 17, 24]) : u > .2 && u < .8 && v > .19 && v < .8 ? [140, 130, 114] : brick(x, y) ? [64, 50, 44] : [104, 48, 36]),
    ],
    floors: [
      T((x, y) => Math.abs(a(x, y) - b(x, y) * .7) < .045 ? [26, 26, 28] : [66, 66, 68]),                       // 0 ひび割れた道路
      T((x, y) => x % 64 < 2 || y % 64 < 2 ? [78, 76, 72] : [118, 114, 106]),                                  // 1 歩道
      T((x, y) => x % 32 < 2 || y % 32 < 2 ? [60, 46, 34] : [120, 96, 70]),                                    // 2 集落の板と土
      T((x, y) => y % 21 < 3 ? [40, 40, 40] : [84, 82, 78]),                                                    // 3 階段
    ],
    metal: T((x, y) => [200, 200, 204]),
  };
}

function buildLevel6n(seed) {
  const T = l6nTex(), R = mulberry32(seed + 600), { P, MW, MH, lamps } = R6N, K = l20Kit(), { boxes, sprites } = K, map = new Uint8Array(MW * MH), parts = [], ceilMask = new Uint8Array(MW * MH);
  // 壁を先に決める（明かりの焼き込みに使うので、createWorld の前）
  const solidCells = (x, y) => {
    const B = (x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
    if (B(24, 9, 25, 10)) return 0;                                          // 地下へ下りる階段のくぼみ
    if (B(2, 2, 10, 10)) return 1; if (B(21, 2, 29, 10)) return 2; if (B(2, 21, 10, 29)) return 3;
    if (B(21, 21, 29, 29) && (x === 21 || x === 29 || y === 21 || y === 29) && !(y === 21 && (x === 25 || x === 26)) && !(x === 21 && (y === 25 || y === 26))) return 4;
    return 0;
  };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) map[y * MW + x] = solidCells(x % P, y % P) ? T_WALL : 0;
  const w = createWorld({ name: 'level6n', MW, MH, map, rand: R, LR: 3, eye: .5, fogK: .05, fog: [9, 10, 16], ambient: .4, lightRadius: 6, lightPower: 2.6, damp: .3,
    tex: { walls: T.walls, floor: T.floors[0], floors: T.floors, ceil: [T.walls[2], T.walls[2]], ceils: [T.walls[2]], light: T.walls[2], deadLight: T.walls[2], doors: {} },
    panelFn: (x, y) => lamps.some(([a, b]) => a === x % P && b === y % P) ? 2 : 0 });
  Object.assign(w, { ryokan: true, boxes, sprites, parts, panes: [], beams: [], wraiths: [], solids: [], ceilMask, sky: [20, 28, 56], skyLow: [34, 30, 40], boxMin: 1.2 });
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const i = y * MW + x, X = x % P, Y = y % P, s = solidCells(X, Y), near = (a, b) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => [1, 2, 3].includes(solidCells((a + p + P) % P, (b + q + P) % P)));
    w.wallVar[i] = s === 1 ? 0 : s === 2 || s === 3 ? 1 : 2;
    w.floorVar[i] = X >= 22 && X <= 28 && Y >= 22 && Y <= 28 ? 2 : X >= 24 && X <= 25 && Y >= 9 && Y <= 10 ? 3 : near(X, Y) ? 1 : 0;
  }
  const lit = (p, n) => .34 + .12 * n[0] - .08 * n[1] + .1 * n[2];
  for (let by = 0; by < 3; by++) for (let bx = 0; bx < 3; bx++) {
    const ox = bx * P, oy = by * P, Q = mulberry32(seed + 6000), has = l20Has;   // 乱数は区画ごとに同じ順で引くので、どの区画も同じ中身になる
    const BOX = (x0, y0, x1, y1, z0, z1, o) => K.BOX(x0 + ox, y0 + oy, x1 + ox, y1 + oy, z0, z1, { far: 30, ...o });
    const solid = (x0, y0, x1, y1, z0, z1, o) => BOX(x0, y0, x1, y1, z0, z1, { solid: true, ...o });
    const use = (x, y, o, m) => K.use(x + ox, y + oy, 'l6n', { o, ...m });
    const part = (B, x, y, r, far) => { for (const q of B.Q) q.two = true; parts.push({ x: x + ox, y: y + oy, r, far, q: B.Q }); };
    const tube = (pts, r, col, x, y, far = 18) => { const B = l2Kit(w, [], lit); B.tube(pts.map(p => [p[0] + ox, p[1] + oy, p[2]]), r, T.metal, col, 5, 0); part(B, x, y, 2, far); };
    // ---- 2 階より上と、屋根の縁 ----
    const tower = (x0, y0, x1, y1, h, k, cols) => {
      BOX(x0, y0, x1, y1, 1, h, { tex: T.up[k].near, far: 45, L: .42 });
      BOX(x0 - .08, y0 - .08, x1 + .08, y1 + .08, h, h + .12, { col: [70, 64, 54], far: 45, L: .3 });
      BOX(x0 - .05, y0 - .05, x1 + .05, y1 + .05, 1, 1.06, { col: k ? [110, 100, 90] : [172, 158, 126], L: .45 });
      for (let i = 0; i < cols; i++) {                                    // 明かりの残っている窓（ごく少し）
        const face = Q() * 4 | 0, fl = 1 + (Q() * (h - 1) | 0), len = face < 2 ? x1 - x0 : y1 - y0, c = (Q() * len | 0) + .5, col = Q() < .75 ? [255, 206, 128] : [190, 220, 255];
        const u = (face < 2 ? x0 : y0) + c, z0 = fl + (k ? .25 : .12), z1 = fl + (k ? .74 : .66), o = { col, emit: .95, far: 45 };
        if (face === 0) BOX(u - .22, y0 - .012, u + .22, y0, z0, z1, o); else if (face === 1) BOX(u - .22, y1, u + .22, y1 + .012, z0, z1, o); else if (face === 2) BOX(x0 - .012, u - .22, x0, u + .22, z0, z1, o); else BOX(x1, u - .22, x1 + .012, u + .22, z0, z1, o);
      }
    };
    tower(2, 2, 11, 11, 4, 0, 4); tower(21, 2, 30, 11, 6, 1, 14); tower(2, 21, 11, 30, 5, 1, 9);
    // ---- 街灯：生きているのは少しだけ ----
    const lamp = (x, y, on, dx = .55) => {
      tube([[x, y, 0], [x, y, 1.45], [x + dx * .4, y, 1.62], [x + dx, y, 1.62]], .028, [70, 72, 78], x, y, 24);
      solid(x - .05, y - .05, x + .05, y + .05, 0, .06, { col: [50, 52, 56] });
      BOX(x + dx - .11, y - .08, x + dx + .11, y + .08, 1.55, 1.62, { col: on ? [255, 240, 200] : [40, 40, 44], emit: on ? 1.4 : 0, far: 40 });
    };
    lamp(12.5, 6.5, true); lamp(19.5, 25.5, true, -.55); lamp(19.6, 6, false, -.55); lamp(12.4, 25, false); lamp(6, 19.4, false); lamp(27, 12.6, false, -.55);
    // 集落の灯り（柱と、連なる豆電球）
    for (const [x, y] of [[25.5, 25.5], [27.5, 23.5]]) { solid(x - .04, y - .04, x + .04, y + .04, 0, .9, { col: [90, 66, 46] }); BOX(x - .08, y - .08, x + .08, y + .08, .9, 1.02, { col: [255, 196, 110], emit: 1.4 }); }
    for (let k = 0; k < 12; k++) BOX(22.6 + k * .5, 23.46, 22.66 + k * .5, 23.52, .86 - Math.sin(k / 11 * Math.PI) * .1, .92 - Math.sin(k / 11 * Math.PI) * .1, { col: k & 1 ? [255, 210, 130] : [255, 150, 90], emit: 1.3 });
    // ---- 乱雑に置かれた車と自転車 ----
    const car = (x, y, along, col, id) => {
      const q = (u0, v0, u1, v1, z0, z1, o) => along ? BOX(x + u0, y + v0, x + u1, y + v1, z0, z1, o) : BOX(x + v0, y + u0, x + v1, y + u1, z0, z1, o);
      q(-.72, -.31, .72, .31, .09, .3, { col, solid: true }); q(-.34, -.29, .36, .29, .3, .47, { col: [20, 26, 36] }); q(-.36, -.3, .38, .3, .47, .52, { col });
      for (const s of [-.33, -.005, .32]) q(s, -.3, s + .03, .3, .3, .47, { col });
      for (const u of [-.52, .34]) for (const v of [-.34, .27]) q(u, v, u + .18, v + .07, 0, .17, { col: [14, 14, 16] });
      for (const v of [-.27, .15]) { q(-.735, v, -.72, v + .12, .19, .25, { col: [255, 40, 30], emit: 1.25 }); q(.72, v, .735, v + .12, .19, .25, { col: [150, 150, 140] }); }
      if (id) use(along ? x - .95 : x, along ? y : y - .95, 'trunk', { id: `${bx},${by},${id}` });
    };
    car(15.2, 5, false, [40, 44, 52], 'a'); car(17.3, 14.2, true, [128, 26, 26]); car(14, 22.5, false, [170, 170, 166], 'b'); car(6.5, 14.2, true, [28, 60, 96]); car(26, 17.4, true, [38, 38, 40], 'c'); car(17.8, 28.6, false, [120, 100, 40]);
    const bike = (x, y) => { for (const s of [-.22, .22]) { const ring = []; for (let i = 0; i <= 8; i++) ring.push([x + s + Math.cos(i / 8 * 6.283) * .14, y, .15 + Math.sin(i / 8 * 6.283) * .14]); tube(ring, .012, [40, 40, 44], x, y, 10); } tube([[x - .22, y, .15], [x - .04, y, .32], [x + .18, y, .3], [x + .22, y, .15]], .012, [150, 40, 40], x, y, 10); tube([[x - .04, y, .32], [x - .06, y, .15], [x + .18, y, .3], [x + .15, y, .44]], .012, [150, 40, 40], x, y, 10); };
    bike(12.6, 16.8); bike(19.4, 10.4); bike(9, 19.6);
    // ---- マンホールと湯気。東の 1 つだけ、湯気に毒がある ----
    for (const [x, y, bad] of [[16.2, 9, 0], [9, 16.4, 0], [24.5, 15.5, 1]]) {
      const B = l2Kit(w, [], lit); B.lathe([x + ox, y + oy, 0], [0, 0, 1], [[.3, .001], [.28, .012], [.22, .014], [.02, .016]], T.metal, [54, 50, 46], 12); part(B, x, y, .4, 14);
      for (const t of [0, 1.05, 2.1]) { const dx = Math.cos(t) * .2, dy = Math.sin(t) * .2, X = x + ox, Y = y + oy; w.beams.push({ x: X, y: Y, k: .2, col: bad ? [150, 190, 130] : [170, 172, 180], P: [X - dx, Y - dy, .02, X + dx, Y + dy, .02, X + dx * 1.9 + .1, Y + dy * 1.9, 1.15, X - dx * 1.9 + .1, Y - dy * 1.9, 1.15] }); }
      use(x, y, 'manhole', { bad });
    }
    // ---- 葉の無い木 ----
    const tree = (x, y) => { const col = [62, 52, 44], h = .8; tube([[x, y, 0], [x + .03, y, h]], .045, col, x, y); for (let i = 0; i < 6; i++) { const a = i * 1.9 + Q(), z = h * (.6 + i * .09), ex = x + Math.cos(a) * .32, ey = y + Math.sin(a) * .32; tube([[x, y, z], [ex, ey, z + .32]], .016, col, x, y); tube([[ex, ey, z + .32], [ex + Math.cos(a + 1) * .16, ey + Math.sin(a + 1) * .16, z + .5]], .008, col, x, y, 12); } solid(x - .06, y - .06, x + .06, y + .06, 0, .1, { col }); };
    tree(11.7, 3.4); tree(11.7, 8.8); tree(20.4, 20.4); tree(3.5, 11.7);
    // ---- 道に引かれた線と、転がった石 ----
    for (let y = 1; y < 32; y += 2.5) BOX(15.94, y, 16.06, y + 1.1, 0, .004, { col: [170, 160, 90], L: .4 });
    for (const [x, y, s] of [[13.4, 12.8, .22], [19, 18.6, .15], [1, 8, .18]]) { solid(x - s, y - s * .7, x + s, y + s * .7, 0, s * 1.1, { col: [120, 118, 112] }); }
    // ---- 地下へ下りる階段（北東の建物）と手すり ----
    for (let k = 0; k < 5; k++) BOX(24, 10.6 - k * .34, 26, 10.9 - k * .34, 0, .006, { col: [120 - k * 24, 116 - k * 23, 108 - k * 21], L: .7 });
    BOX(24, 9, 26, 9.02, 0, 1, { col: [4, 4, 6], L: 0 });
    for (const x of [23.94, 26.02]) { tube([[x, 11.6, 0], [x, 11.6, .42], [x, 10.4, .42], [x, 10.4, 0]], .018, [140, 142, 150], x, 11, 16); }
    BOX(24.85, 10.9, 25.15, 11.02, .92, 1, { col: [255, 214, 150], emit: 1.3 });   // 階段の上の灯り
    if (has('Level 8 η')) use(25, 9.5, 'basement');
    // ---- 食堂の入口（南西の建物の北の面）：ひさしと、明かりのついた窓 ----
    const door = (x0, x1, y, col) => { BOX(x0, y - .03, x1, y, 0, .8, { col }); BOX(x1 - .18, y - .045, x1 - .12, y - .03, .36, .4, { col: [210, 180, 110] }); };
    door(5.55, 6.45, 21, [96, 52, 32]); BOX(4.4, 20.55, 7.6, 21, .84, .94, { col: [150, 34, 30], L: .6 });
    for (const x of [4.3, 6.75]) { BOX(x, 20.975, x + .95, 21, .22, .74, { col: [255, 192, 112], emit: 1.05 }); BOX(x + .46, 20.96, x + .49, 20.975, .22, .74, { col: [80, 50, 30] }); }
    if (has('Level 6.1 η')) use(6, 20.75, 'restaurant');
    // ---- 集合住宅と石の建物の入口（行き先ができるまで、閉まっている） ----
    door(22.5, 23.3, 11.031, [50, 56, 60]); door(6, 6.8, 11.031, [70, 50, 34]);
    if (has('Level 167 η')) use(22.9, 11.3, 'apart');
    if (has('Level 685 η')) { BOX(27, 11, 28.8, 11.25, .02, .06, { col: [120, 120, 124] }); tube([[27, 11.25, 0], [27, 11.25, .4], [28.8, 11.25, .4], [28.8, 11.25, 0]], .015, [140, 142, 150], 28, 11.2); use(27.9, 11.35, 'veranda'); }
    if (has('Level 23 η')) { door(5.5, 6.5, 2, [80, 60, 40]); BOX(5.96, 1.95, 6.04, 2, .95, 1.4, { col: [220, 200, 140], emit: 1 }); BOX(5.82, 1.95, 6.18, 2, 1.2, 1.28, { col: [220, 200, 140], emit: 1 }); use(6, 1.7, 'church'); }
    if (has('Level 🥞 η')) { door(11, 11.031, 26, [60, 96, 90]); BOX(11, 24.6, 11.03, 25.6, .24, .72, { col: [255, 210, 140], emit: 1 }); use(11.3, 25.9, 'cafe'); }
    if (has('Level 10 η')) { BOX(1.7, 24, 2, 25, 0, .7, { col: [80, 72, 60] }); use(1.6, 24.5, 'jump'); }
    if (has('Level 666 η')) { use(2.1, 8, 'despair'); use(2.1, 9.2, 'diary'); BOX(2, 9.1, 2.24, 9.28, 0, .035, { col: [112, 78, 54] }); BOX(2.03, 9.12, 2.21, 9.26, .035, .045, { col: [222, 212, 184] }); }
    // ---- 集落：仮面の人と屋台 ----
    for (const [x, y, c] of [[23.3, 27.6, [90, 70, 110]], [27.6, 27.2, [70, 96, 74]], [26.6, 22.8, [120, 80, 50]], [23.6, 24, [60, 70, 100]]]) {
      const B = l2Kit(w, [], lit), X = x + ox, Y = y + oy;
      B.lathe([X, Y, 0], [0, 0, 1], [[.15, 0], [.13, .2], [.1, .36], [.13, .44], [.04, .47]], T.metal, c, 9);
      B.lathe([X, Y, .46], [0, 0, 1], [[.02, 0], [.085, .05], [.095, .11], [.06, .17], [.01, .19]], T.metal, [60, 52, 46], 9); part(B, x, y, .4, 16);
      const dx = 25 - x, dy = 25 - y, d = Math.hypot(dx, dy) || 1, mx = x + dx / d * .095, my = y + dy / d * .095;      // 白い仮面は、広場のまん中を向く
      BOX(mx - .045, my - .045, mx + .045, my + .045, .5, .63, { col: [236, 232, 224], emit: .8 });
      solid(x - .09, y - .09, x + .09, y + .09, 0, .02, { col: c }); use(x, y, 'masked');
    }
    for (const [x, y, col] of [[23.2, 22.6, [150, 60, 46]], [27.4, 25.4, [52, 90, 120]]]) {
      solid(x - .55, y - .25, x + .55, y + .25, 0, .26, { col: [110, 80, 52] }); for (const a of [-.52, .46]) BOX(x + a, y - .22, x + a + .06, y - .16, .26, .74, { col: [90, 66, 44] });
      BOX(x - .65, y - .42, x + .65, y + .18, .74, .79, { col, L: .6 }); for (let k = 0; k < 4; k++) BOX(x - .4 + k * .24, y - .12, x - .26 + k * .24, y + .08, .26, .34, { col: [[214, 160, 80], [180, 60, 50], [140, 170, 90], [220, 210, 190]][k] });
      use(x, y + .45, 'stall', { id: `${bx},${by},s${x}` });
    }
  }
  w.spawn = { x: P + 16.6, y: P + 18.5, a: -Math.PI / 2 }; w.spawnStair = { x: P + 25, y: P + 12.4, a: Math.PI / 2 };
  return w;
}
