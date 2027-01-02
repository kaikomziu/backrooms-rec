// ---------- Level -753η（古の浴場）の地形 ----------
// ・32×32 マスの 1 区画を 3×3 に並べ、歩くと 1 区画ぶん送り返す（js/game/levelm753n.js）。どこまで行っても続く
// ・区画の中身：列柱の通路（0・15・16 の筋）／ 北西は大浴場 ／ 北東は円形劇場 ／ 南西は天幕の広場 ／ 南東は食堂・トイレ・工房・細い廊下
// ・通路と食堂などは屋根の下、浴場・劇場・広場は空が開けている。丸い柱は部品（l2Kit）で作る
const R753 = { P: 32, MW: 96, MH: 96, R: 6.2 };   // R：大浴場の円堂の半径
let vm753nT = null;
function vm753nTex() {
  if (vm753nT) return vm753nT; const a = makeFbm(6), b = makeFbm(19), z = k => (rnd() - .5) * k;
  const T = fn => withMip(makeTex((x, y) => { const c = fn(x, y), v = a(x, y) * 9 + b(x, y) * 4 + z(9); return [c[0] + v, c[1] + v, c[2] + v]; }));
  const joint = (x, y, w, h) => y % h < 2 || (x + ((y / h | 0) & 1) * w / 2) % w < 2;
  const meander = (x, y) => { const u = x % 32, v = y - 100; return v >= 0 && v < 20 && (v < 3 || v > 16 || (u < 20 && v > 6 && v < 10) || (u > 16 && u < 20 && v < 14) || (u > 6 && u < 20 && v > 11 && v < 14)); };
  return vm753nT = {
    wall: T((x, y) => meander(x, y) ? [122, 70, 48] : joint(x, y, 64, 32) ? [150, 134, 108] : [212, 196, 166]),
    floors: [
      T((x, y) => joint(x, y, 64, 64) ? [120, 108, 90] : [178, 164, 138]),                                    // 0 通路の石畳
      T((x, y) => { const h = TS / 2, u = x % h - h / 2, v = y % h - h / 2, o = ((x / h | 0) + (y / h | 0)) & 1, in_ = o ? Math.hypot(u, v) < h * .36 : Math.max(Math.abs(u), Math.abs(v)) < h * .34;   // 1 円堂の床：四角と円の色大理石
        return Math.abs(u) > h / 2 - 2 || Math.abs(v) > h / 2 - 2 ? [214, 204, 182] : in_ ? (o ? [138, 66, 56] : [150, 146, 142]) : (o ? [196, 160, 104] : [206, 196, 174]); }),
      T((x, y) => joint(x, y, 32, 32) ? [118, 98, 72] : [190, 162, 120]),                                     // 2 広場の砂岩
      T((x, y) => ((x / 32 | 0) + (y / 32 | 0)) & 1 ? [120, 66, 48] : [196, 180, 150]),                        // 3 食堂の素焼き
    ],
    ceil: T((x, y) => x % 32 < 4 || y % 32 < 4 ? [116, 96, 72] : x % 32 < 8 || y % 32 < 8 ? [146, 126, 98] : [184, 166, 134]),
    marble: T((x, y) => { const v = Math.abs(a(x, y) + b(x, y) * .6) < .12 ? -36 : 0; return [222 + v, 216 + v, 204 + v]; }),
    water: T((x, y) => { const r = Math.sin((x + a(x, y) * 14) * Math.PI / 16) * Math.sin((y + b(x, y) * 14) * Math.PI / 16); return [60 + r * 22, 142 + r * 34, 150 + r * 34]; }),
    // 丸天井の格間：四角いくぼみを 3 段
    coffer: T((x, y) => { const u = x / TS, v = y / TS, d = Math.min(u, 1 - u, v, 1 - v), top = v < Math.min(u, 1 - u), s = d < .08 ? 186 : d < .18 ? 150 : d < .27 ? 124 : 104, k = d >= .08 ? (top ? -34 : v > Math.max(u, 1 - u) ? 24 : 0) : 0; return [s + k, s - 6 + k, s - 18 + k]; }),
    // 円堂の上の段：色大理石の枠と、小窓
    attic: T((x, y) => { const u = x / TS, v = y / TS; if (v < .08 || v > .92) return [206, 192, 164]; if (u > .08 && u < .38 && v > .22 && v < .82) return u > .13 && u < .33 && v > .3 ? [54, 40, 32] : [224, 214, 192];
      if (u > .5 && u < .94 && v > .2 && v < .8) return u > .55 && u < .89 && v > .28 && v < .72 ? (Math.hypot(u - .72, (v - .5) * .8) < .12 ? [148, 142, 136] : [128, 62, 52]) : [220, 208, 184]; return [178, 140, 100]; }),
    // 下の段：赤と黄の大理石の鏡板
    revet: T((x, y) => { const u = x / TS, v = y / TS, n = Math.abs(a(x, y) + b(x, y) * .6) < .1 ? 26 : 0; const c = v < .1 || v > .9 ? [206, 194, 170] : u > .18 && u < .82 && v > .2 && v < .8 ? [122, 54, 48] : u > .1 && u < .9 && v > .14 && v < .86 ? [212, 200, 176] : [176, 132, 84]; return [c[0] + n, c[1] + n, c[2] + n]; }),
    gold: T((x, y) => { const s = ((x / 8 | 0) + (y / 8 | 0)) & 1 ? 14 : -10; return x % 8 < 1 || y % 8 < 1 ? [140, 100, 40] : [214 + s, 166 + s, 66 + s]; }),
    wood: T((x, y) => x % 21 < 2 ? [60, 38, 22] : [126, 84, 48]),
  };
}

function buildLevelm753n(seed) {
  const T = vm753nTex(), R = mulberry32(seed + 753), { P, MW, MH } = R753, K = l20Kit(), { boxes, sprites } = K, map = new Uint8Array(MW * MH).fill(T_WALL), parts = [], ceilMask = new Uint8Array(MW * MH);
  const w = createWorld({ name: 'levelm753n', MW, MH, map, rand: R, LR: 2, eye: .5, fogK: .035, fog: [196, 182, 156], ambient: 1, lightRadius: 1, lightPower: 1, damp: 0,
    tex: { walls: [T.wall, T.wall, T.wall], floor: T.floors[0], floors: T.floors, ceil: [T.ceil, T.ceil], ceils: [T.ceil], light: T.ceil, deadLight: T.ceil, doors: {} }, panelFn: () => 0 });
  Object.assign(w, { ryokan: true, boxes, sprites, parts, panes: [], beams: [], wraiths: [], solids: [], ceilMask, sky: [640, 760, 900], skyLow: [196, 182, 156], boxMin: 1.4 });
  const lit = (p, n) => .74 + .18 * n[0] - .12 * n[1] + .1 * n[2];
  for (let by = 0; by < 3; by++) for (let bx = 0; bx < 3; bx++) {
    const ox = bx * P, oy = by * P, Q = mulberry32(seed + 7530), qq = (a, b) => a + Q() * (b - a), has = l20Has;   // 乱数は区画ごとに同じ順で引くので、どの区画も同じ中身になる
    const fill = (x0, y0, x1, y1, f, roof) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y + oy) * MW + x + ox; map[i] = 0; w.floorVar[i] = f; w.ceilVar[i] = 0; ceilMask[i] = roof; } };
    const BOX = (x0, y0, x1, y1, z0, z1, o) => K.BOX(x0 + ox, y0 + oy, x1 + ox, y1 + oy, z0, z1, { far: 24, ...o });
    const solid = (x0, y0, x1, y1, z0, z1, o) => BOX(x0, y0, x1, y1, z0, z1, { solid: true, ...o });
    const use = (x, y, o, m) => K.use(x + ox, y + oy, 'vm753n', { o, ...m });
    const stone = { tex: T.marble.near }, wood = { tex: T.wood.near };   // 箱に貼る絵は、1 枚だけ（near）を渡す
    // 丸い柱（台座・胴・柱頭）。h は高さ（1 = 3 m）
    const column = (x, y, h = 1, r = .17) => {
      const B = l2Kit(w, [], lit), X = x + ox, Y = y + oy;
      B.lathe([X, Y, 0], [0, 0, 1], [[r * 1.4, 0], [r * 1.4, .06], [r * 1.05, .09], [r, .12], [r * .84, h - .14], [r * 1.05, h - .09], [r * 1.4, h - .06], [r * 1.4, h], [.01, h]], T.marble, [224, 218, 206], 10);
      parts.push({ x: X, y: Y, r: r * 2, far: 20, q: B.Q });
      solid(x - r * .7, y - r * .7, x + r * .7, y + r * .7, 0, .05, stone);
    };
    // 壺
    const jar = (x, y, s = 1) => { const B = l2Kit(w, [], lit), X = x + ox, Y = y + oy; B.lathe([X, Y, 0], [0, 0, 1], [[.07 * s, 0], [.14 * s, .08 * s], [.15 * s, .16 * s], [.06 * s, .26 * s], [.09 * s, .3 * s]], T.wall, [176, 100, 66], 9); parts.push({ x: X, y: Y, r: .3, far: 14, q: B.Q }); solid(x - .07 * s, y - .07 * s, x + .07 * s, y + .07 * s, 0, .05, { col: [150, 86, 56] }); };
    // 噴水（水盤と、立ちのぼる水）
    const fountain = (x, y) => { const B = l2Kit(w, [], lit), X = x + ox, Y = y + oy; B.lathe([X, Y, 0], [0, 0, 1], [[.18, 0], [.14, .05], [.08, .18], [.34, .25], [.38, .3], [.32, .3], [.05, .27], [.04, .46], [.13, .5], [.01, .52]], T.marble, [224, 218, 206], 12); parts.push({ x: X, y: Y, r: .5, far: 20, q: B.Q }); solid(x - .22, y - .22, x + .22, y + .22, 0, .1, stone); BOX(x - .22, y - .22, x + .22, y + .22, .282, .29, { tex: T.water.near, emit: .9 }); BOX(x - .012, y - .012, x + .012, y + .012, .52, .64, { col: [190, 230, 232], emit: 1 }); use(x, y, 'fountain'); };
    // ---- 列柱の通路（区画のふちと真ん中） ----
    fill(0, 0, P - 1, 0, 0, 1); fill(0, 15, P - 1, 16, 0, 1); fill(0, 0, 0, P - 1, 0, 1); fill(15, 0, 16, P - 1, 0, 1);
    for (let x = 3.5; x < P; x += 4) if (x < 13.5 || x > 18) { column(x, 15.22, 1, .12); column(x, 16.78, 1, .12); }
    for (let y = 3.5; y < P; y += 4) if (y < 13.5 || y > 18) { column(15.22, y, 1, .12); column(16.78, y, 1, .12); }
    // ---- 大浴場（北西）：丸天井の円堂。まん中に円い湯舟、天窓から光が落ちる ----
    const RR = R753.R, CX = 8, CY = 8;
    for (let y = 1; y <= 14; y++) for (let x = 1; x <= 14; x++) if (Math.hypot(Math.max(x - CX, 0, CX - x - 1), Math.max(y - CY, 0, CY - y - 1)) < RR) fill(x, y, x, y, 1, 0);
    for (const [x, y] of [[7, 1], [8, 1], [7, 14], [8, 14], [1, 7], [1, 8], [14, 7], [14, 8]]) fill(x, y, x, y, 1, 0);
    vm753nRotunda(w, T, CX + ox, CY + oy, RR);
    // 湯舟の縁に入れないようにするのは blockFn。ここは、触れる所だけ
    for (const [x, y] of [[4.9, 8], [11.1, 8], [8, 4.9], [8, 11.1]]) use(x, y, 'bath');
    fountain(4.4, 11.4); jar(4.3, 4.3, 1.2); jar(11.8, 4.4);

    // ---- 円形劇場（北東）：南へ向かって高くなる客席。真ん中は通り道 ----
    fill(18, 2, 29, 13, 2, 0); for (const [x, y] of [[23, 1], [24, 1], [23, 14], [24, 14], [17, 7], [17, 8], [30, 7], [30, 8]]) fill(x, y, x, y, 2, 1);
    BOX(20.5, 2.4, 27.5, 4.2, 0, .05, stone); for (const x of [20.8, 22.2, 25.8, 27.2]) column(x, 2.5, 1.7, .14); BOX(20.5, 2.25, 27.5, 2.75, 1.7, 1.86, stone);
    for (const [r, h] of [[3.6, .1], [4.9, .2], [6.2, .3]]) for (let t = 14; t <= 166; t += 228 / r / 4.2 * 3) {
      if (Math.abs(t - 90) < 12) continue; const a = t * Math.PI / 180, x = 24 + Math.cos(a) * r * .86, y = 3.6 + Math.sin(a) * r;
      if (x < 18.4 || x > 29.6) continue; solid(x - .34, y - .34, x + .34, y + .34, 0, h, stone);
    }
    use(24, 3.4, 'stage');
    if (has('Level 6 η')) { BOX(29.9, 11, 29.99, 12, 0, .8, { col: [150, 136, 112] }); for (let k = 0; k < 5; k++) BOX(29.8, 11.1 + (k % 2) * .4, 29.9, 11.5 + (k % 2) * .4, .12 + k * .15, .16 + k * .15, stone); use(29.5, 11.5, 'climb'); }
    // ---- 天幕の広場（南西） ----
    fill(2, 18, 13, 29, 2, 0); for (const [x, y] of [[7, 17], [8, 17], [14, 23], [14, 24], [1, 23], [1, 24], [7, 30], [8, 30]]) fill(x, y, x, y, 2, 1);
    const tent = (x, y, col, id) => {
      for (const [a, b] of [[-1.1, -.8], [1.1, -.8], [-1.1, .8], [1.1, .8]]) solid(x + a - .03, y + b - .03, x + a + .03, y + b + .03, 0, .72, wood);
      for (let k = 0; k < 8; k++) BOX(x - 1.25 + k * .3125, y - .95, x - 1.25 + (k + 1) * .3125, y + .95, .72, .75, { col: k & 1 ? [232, 222, 196] : col });
      BOX(x - .25, y - .25, x + .25, y + .25, .75, .82, { col });
      solid(x - .8, y - .55, x - .2, y - .1, 0, .2, wood); solid(x - .65, y - .5, x - .3, y - .2, .2, .36, wood); solid(x + .3, y - .6, x + .85, y - .2, 0, .15, wood); jar(x + .75, y + .35);
      for (let k = 0; k < 4; k++) BOX(x + .34 + k * .12, y - .5, x + .41 + k * .12, y - .43, .15, .27, { col: [206, 232, 226] });
      use(x - .1, y - .2, 'supply', { id });
    };
    tent(4.8, 21, [164, 52, 40], `${bx},${by},a`); tent(10.8, 21, [48, 88, 130], `${bx},${by},b`); tent(10.4, 27, [164, 52, 40], `${bx},${by},c`);
    fountain(7.5, 24); jar(2.5, 18.5, 1.3); jar(13.4, 29.4, 1.1); column(2.8, 29.2, 1.8); column(13.2, 18.8, 1.8);
    if (has('Level 420 η')) {                                                       // 相互移動のポータル：石の門と、光る膜
      solid(3, 27, 3.25, 27.3, 0, 1.05, stone); solid(4.55, 27, 4.8, 27.3, 0, 1.05, stone); BOX(2.9, 26.95, 4.9, 27.35, 1.05, 1.22, stone);
      BOX(3.25, 27.13, 4.55, 27.16, 0, 1.05, { col: [120, 190, 255], emit: 1.35 }); use(3.9, 27.15, 'portal');
    }
    // ---- 食堂（南東の北側） ----
    fill(18, 18, 29, 23, 3, 1); for (const [x, y] of [[17, 20], [17, 21], [23, 17], [24, 17], [30, 20], [30, 21]]) fill(x, y, x, y, 3, 1);
    const table = (x, y) => {
      solid(x - .7, y - .32, x + .7, y + .32, .22, .25, wood); for (const a of [-.62, .56]) solid(x + a, y - .26, x + a + .06, y + .26, 0, .22, wood);
      for (const s of [-.62, .46]) { solid(x - .65, y + s, x + .65, y + s + .16, .11, .14, wood); for (const a of [-.6, .54]) BOX(x + a, y + s + .04, x + a + .06, y + s + .12, 0, .11, wood); }
      for (let k = 0; k < 6; k++) { const u = x - .55 + k * .22, v = y + qq(-.18, .12); BOX(u, v, u + .14, v + .11, .25, .258, { col: [226, 218, 200] }); BOX(u + .03, v + .02, u + .11, v + .09, .258, .258 + qq(.015, .06), { col: [[176, 118, 60], [150, 46, 38], [112, 140, 62], [214, 170, 90]][k % 4] }); }
      use(x, y + .6, 'food');
    };
    table(20.3, 19.6); table(23.6, 19.6); table(20.3, 22.2); table(23.6, 22.2);
    solid(26.6, 18.6, 27, 22, 0, .3, stone); for (let y = 18.8; y < 21.8; y += .5) jar(29.6, y + .1); solid(28, 22.9, 29.2, 23.6, 0, .28, { col: [110, 96, 84] }); BOX(28.25, 23.05, 28.95, 23.45, .28, .31, { col: [255, 140, 50], emit: 1.2 });
    use(28.6, 22.9, 'kitchen');
    if (has('Level 420 η')) { BOX(20.6, 18.001, 22.2, 18.03, .34, .86, { col: [255, 246, 214], emit: 1.4 }); for (const x of [20.6, 21.37, 22.14]) BOX(x, 18.03, x + .07, 18.06, .34, .86, wood); BOX(20.55, 18, 22.25, 18.12, .3, .34, stone); use(21.4, 18.3, 'window'); }
    if (has('Level 966 η')) { BOX(25, 18.001, 25.9, 18.05, 0, .78, wood); BOX(25.72, 18.05, 25.8, 18.09, .36, .4, { col: [200, 170, 90] }); use(25.45, 18.3, 'door'); }
    // ---- トイレ・工房・細い廊下（南東の南側） ----
    fill(17, 25, 27, 25, 0, 1);
    fill(18, 27, 20, 29, 3, 1); fill(19, 26, 19, 26, 3, 1);
    for (const x of [18.5, 19.5, 20.5]) { solid(x - .2, 29.55, x + .2, 29.95, 0, .17, stone); BOX(x + .44, 29.1, x + .48, 29.99, 0, .6, stone); } use(19.5, 29.5, 'toilet');
    fill(22, 27, 25, 29, 0, 1); fill(23, 26, 24, 26, 0, 1);
    for (const x of [22.5, 24.6]) { solid(x - .35, 28.9, x + .35, 29.5, 0, .22, wood); BOX(x - .25, 29, x + .05, 29.35, .22, .34, { col: [96, 100, 108] }); BOX(x + .12, 29.1, x + .22, 29.25, .22, .42, { col: [150, 110, 60] }); }
    solid(25.5, 27.2, 25.95, 27.65, 0, .3, { col: [80, 74, 70] }); use(22.8, 28.9, 'factory');
    if (has('Level 4009')) { for (let k = 0; k < 4; k++) BOX(23.5, 29.2 + k * .2, 24.2, 29.4 + k * .2, 0, .012, { col: [90 - k * 22, 80 - k * 20, 66 - k * 16] }); use(23.85, 29.3, 'down'); }
    fill(27, 26, 27, 29, 0, 1); fill(28, 29, 28, 29, 0, 1); fill(29, 25, 29, 29, 0, 1);   // 細い廊下：折れた先へ
    for (let y = 26; y < 30; y++) { BOX(27, y, 27.22, y + 1, 0, 1, { tex: T.wall.near }); BOX(29.78, y - 1, 30, y, 0, 1, { tex: T.wall.near }); }
  }
  // 円堂の壁と、まん中の湯舟は通れない（戸口 4 つは空ける）
  w.blockFn = (x, y, r) => { const lx = x % P - 8, ly = y % P - 8; if (Math.abs(lx) >= 7 || Math.abs(ly) >= 7) return false; const d = Math.hypot(lx, ly); return d < 2.55 + r || d > R753.R - .12 - r && !(Math.abs(lx) < 1 - r * .6 || Math.abs(ly) < 1 - r * .6); };
  w.spawn = { x: P + 15.9, y: P + 12.5, a: -Math.PI / 2 }; w.spawnBath = { x: P + 7.9, y: P + 12.6, a: -Math.PI / 2 };
  return w;
}

// 丸天井の円堂（壁・列柱・軒・丸天井・天窓の光・円い湯舟）。(cx, cy) が中心、R が半径
function vm753nRotunda(w, T, cx, cy, R) {
  const N = 40, Z1 = 1.35, Z2 = 1.48, Z3 = 2.15, Z4 = 2.28, HD = R * .62, TOP = Math.acos(1.15 / R), TAU = Math.PI * 2;
  const lit = (p, n) => p[2] > Z4 ? .5 + .42 * (p[2] - Z4) / HD + .16 * (n[0] * .6 - n[1] * .8) : p[2] < .05 && n[2] > 0 ? .9 : .78 + .14 * n[0] - .1 * n[1];
  const at = (a, r, z) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], ang = k => k / N * TAU, door = k => { const m = (ang(k + .5) % (TAU / 4) + TAU / 4) % (TAU / 4); return Math.min(m, TAU / 4 - m) < .17; };
  const part = (B, a, r, rad, far, ext) => { for (const q of B.Q) q.two = true; w.parts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, r: rad, far, ext, q: B.Q }); };
  // 輪の帯：角度 k の 1 枚分。r0,z0 → r1,z1
  const band = (B, k, r0, z0, r1, z1, tex, col, v0 = 0, v1 = .999) => { const a = ang(k), c = ang(k + 1), m = ang(k + .5); B.quad([at(a, r0, z0), at(c, r0, z0), at(c, r1, z1), at(a, r1, z1)], [0, v1, .999, v1, .999, v0, 0, v0], [-Math.cos(m), -Math.sin(m), 0], tex, col); };
  for (let s = 0; s < 8; s++) {
    const low = l2Kit(w, [], lit), high = l2Kit(w, [], lit), am = ang(s * 5 + 2.5);
    for (let k = s * 5; k < s * 5 + 5; k++) {
      if (!door(k)) band(low, k, R, 0, R, Z1, T.revet, [220, 214, 204]); else band(low, k, R, 1, R, Z1, T.revet, [220, 214, 204]);
      band(low, k, R - .34, Z1, R - .34, Z2, T.marble, [232, 224, 206]); band(low, k, R - .34, Z1, R, Z1, T.marble, [150, 140, 120]);   // 軒
      band(high, k, R, Z2, R, Z3, T.attic, [224, 216, 202]); band(high, k, R - .2, Z3, R - .2, Z4, T.marble, [236, 228, 208]); band(high, k, R - .2, Z3, R, Z3, T.marble, [150, 140, 120]);
    }
    part(low, am, R - .2, 3.4, 20, true); part(high, am, R - .2, 3.4, 16, true);
    // 丸天井（格間 5 段）と、天窓の縁
    const dome = l2Kit(w, [], lit);
    for (let k = s * 4; k < s * 4 + 4; k++) {
      const a = k / 32 * TAU, c = (k + 1) / 32 * TAU, m = (a + c) / 2;
      for (let i = 0; i < 6; i++) {
        const f0 = TOP * i / 6, f1 = TOP * (i + 1) / 6, r0 = R * Math.cos(f0), r1 = R * Math.cos(f1), z0 = Z4 + HD * Math.sin(f0), z1 = Z4 + HD * Math.sin(f1);
        dome.quad([at(a, r0, z0), at(c, r0, z0), at(c, r1, z1), at(a, r1, z1)], [0, .999, .999, .999, .999, 0, 0, 0], [-Math.cos(m) * Math.cos(f0), -Math.sin(m) * Math.cos(f0), -Math.sin(f0)], i < 5 ? T.coffer : T.marble, i < 5 ? [210, 206, 196] : [190, 180, 160]);
      }
      const rr = R * Math.cos(TOP), zz = Z4 + HD * Math.sin(TOP);
      dome.quad([at(a, rr, zz), at(c, rr, zz), at(c, rr - .14, zz + .04), at(a, rr - .14, zz + .04)], [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, -1], T.gold, [200, 190, 160], null, [1.1, 1.05, .9]);
    }
    const dm = (s + .5) / 8 * TAU; part(dome, dm, R * .6, 4.4, 15, true);
  }
  // 列柱（黄色と赤の大理石）と、柱頭
  for (let k = 0; k < N; k += 2) {
    const a = ang(k + 1); if (door(k) || door(k + 1) || door(k - 1) || door(k + 2)) continue;
    const B = l2Kit(w, [], lit), p = at(a, R - .24, 0), r = .13, red = (k / 2) % 3 === 0;
    B.lathe(p, [0, 0, 1], [[r * 1.35, 0], [r * 1.35, .07], [r, .11], [r * .86, Z1 - .2]], T.marble, red ? [170, 92, 78] : [226, 184, 122], 8);
    B.lathe(p, [0, 0, 1], [[r * .86, Z1 - .2], [r * 1.25, Z1 - .12], [r * 1.05, Z1 - .09], [r * 1.5, Z1 - .02], [r * 1.5, Z1]], T.marble, [236, 226, 200], 8);
    part(B, a, R - .24, .5, 20, true);
  }
  // 戸口の上のアーチ。北だけは金色の半円（壁のくぼみ）
  for (let d = 0; d < 4; d++) {
    const a = d * TAU / 4, nx = Math.cos(a), ny = Math.sin(a), B = l2Kit(w, [], lit), pt = (t, r, z) => [cx + nx * (R - .42) - ny * Math.cos(t) * r, cy + ny * (R - .42) + nx * Math.cos(t) * r, z + Math.sin(t) * r], gold = d === 3;
    for (let i = 0; i < 10; i++) {
      const t0 = i / 10 * Math.PI, t1 = (i + 1) / 10 * Math.PI;
      B.quad([pt(t0, 1.12, 1), pt(t1, 1.12, 1), pt(t1, .94, 1), pt(t0, .94, 1)], [0, 0, 1, 0, 1, 1, 0, 1], [-nx, -ny, 0], T.marble, [240, 232, 212]);
      B.quad([pt(t0, .94, 1), pt(t1, .94, 1), pt(t1, .01, 1), pt(t0, .01, 1)], [i / 10, 0, (i + 1) / 10, 0, (i + 1) / 10, 1, i / 10, 1], [-nx, -ny, 0], gold ? T.gold : T.attic, gold ? [226, 206, 150] : [180, 170, 156]);
    }
    for (const s of [-1.04, 1.04]) { const x = cx + nx * (R - .3) - ny * s, y = cy + ny * (R - .3) + nx * s; B.lathe([x, y, 0], [0, 0, 1], [[.14, 0], [.14, .06], [.09, .1], [.08, .9], [.14, .98], [.14, 1.02]], T.marble, [226, 184, 122], 8); }
    part(B, a, R - .4, 1.4, 20, true);
  }
  // 円い湯舟：低い縁と水面
  const pool = l2Kit(w, [], lit);
  for (let k = 0; k < N; k++) {
    band(pool, k, 2.55, 0, 2.55, .12, T.marble, [216, 208, 190]); band(pool, k, 2.3, .06, 2.3, .12, T.marble, [170, 180, 176]); band(pool, k, 2.55, .12, 2.3, .12, T.marble, [238, 232, 218]);
    const a = ang(k), c = ang(k + 1); pool.quad([at(a, 2.3, .06), at(c, 2.3, .06), at(c, 0, .06), at(a, 0, .06)], [Math.cos(a), Math.sin(a), Math.cos(c), Math.sin(c), 0, 0, 0, 0], [0, 0, 1], T.water, [210, 226, 226], null, [.92, .92, .92]);
  }
  for (const q of pool.Q) q.two = true; w.parts.push({ x: cx, y: cy, r: 2.8, far: 20, q: pool.Q });
  // 天窓から落ちる光
  const z = Z4 + HD * Math.sin(TOP);
  for (const a of [0, Math.PI / 3, Math.PI * 2 / 3]) { const dx = Math.cos(a) * 1.05, dy = Math.sin(a) * 1.05; w.beams.push({ x: cx, y: cy, k: .16, col: [255, 244, 214], P: [cx - dx, cy - dy, z, cx + dx, cy + dy, z, cx + dx + .5, cy + dy + 1.2, .06, cx - dx + .5, cy - dy + 1.2, .06] }); }
}
