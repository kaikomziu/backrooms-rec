// ---------- Level 723η（暗闇と灯り）の地形 ----------
// ・真っ暗な廃墟の町。まばらに立つ街灯のまわりだけが、見える
const l723Tex = () => bkTex('723', T => ({
  walls: [T(bkFlat([50, 44, 40]))],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > .1 ? [104, 88, 68] : [84, 72, 58])],
  brick: T((x, y) => y % 16 < 2 || (x + ((y / 16 | 0) & 1) * 16) % 32 < 2 ? [70, 52, 40] : [138, 96, 68]), metal: T(bkFlat([160, 160, 166])),
}));
const L723_LIGHTS = [[16, 22], [16, 8], [5, 15], [27, 15], [5, 28], [27, 2]];
function buildLevel723n(seed) {
  const T = l723Tex();
  const w = bkWorld({ name: 'level723n', seed: seed + 7230, sky: [2, 2, 4], skyLow: [5, 4, 5], walls: T.walls, floors: T.floors,
    ambient: .3, lamps: L723_LIGHTS, lightRadius: 5, lightPower: 1.6, fog: [3, 3, 5], fogK: .13, light: .5, spawn: [16, 23.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, person, Q } = c, brick = { tex: T.brick.near };
      // 壊れた壁の建物
      for (const [x0, y0, x1, y1] of [[7, 2, 13, 9], [20, 3, 24, 10], [2, 19, 10, 24], [20, 19, 25, 26], [10, 26, 14, 30], [1, 3, 4, 9]]) {
        const wall = (a, b, d, e) => { const h = .45 + Q() * .9; solid(a, b, d, e, 0, h, brick); BOX(a, b, a + (d - a) * .4, b + (e - b) * .4 || e, h, h + .2 + Q() * .3, brick); };
        for (let x = x0; x < x1 - .5; x += 1.6) { wall(x, y0, x + 1.1, y0 + .25); wall(x + .4, y1 - .25, x + 1.5, y1); }
        for (let y = y0 + .25; y < y1 - 1; y += 1.7) { wall(x0, y, x0 + .25, y + 1.1); wall(x1 - .25, y + .3, x1, y + 1.4); }
      }
      for (let i = 0; i < 40; i++) { const x = 1 + Q() * 30, y = 1 + Q() * 30, s = .1 + Q() * .2; if (!L723_LIGHTS.some(([a, b]) => Math.hypot(x - a, y - b) < 2)) solid(x, y, x + s, y + s, 0, s * .6, brick); }
      // 最初の街灯の後ろの、扉のある建物
      solid(13.2, 19.2, 18.8, 19.6, 0, 1.5, brick); BOX(13, 19.1, 19, 19.7, 1.5, 1.6, brick); BOX(15.6, 19.6, 16.4, 19.62, 0, .78, { col: [96, 70, 48] }); for (const x of [15.45, 16.4]) BOX(x, 19.6, x + .15, 19.66, 0, .92, brick); for (const x of [13.8, 17.4]) BOX(x, 19.6, x + .8, 19.62, .4, .8, { col: [22, 20, 22] });
      // 街灯
      for (const [x, y] of L723_LIGHTS) { tube([[x, y, 0], [x, y, 1.15], [x + .24, y, 1.28]], .025, T.metal, [90, 92, 98], 26); BOX(x + .16, y - .08, x + .34, y + .08, 1.2, 1.3, { col: [255, 200, 120], emit: 2, far: 40 }); solid(x - .05, y - .05, x + .05, y + .05, 0, .08, { col: [70, 72, 78] }); use(x + .2, y + .35, 'lamp'); }
      // 黒い金属の扉（建物の跡の前）
      if (l20Has('Level 999')) { BOX(26, 28.98, 27, 29.02, 0, .82, { col: [20, 20, 24], emit: .3 }); use(26.5, 29.4, 'black'); }
      // 遠くの人影
      for (const [x, y] of [[15, 15], [30, 24], [12, 2]]) person(x, y, [4, 4, 6], T.metal);
    } });
  return w;
}
