// ---------- Level 2η（工場地帯）の地形 ----------
// ・真夜中の工場。月も星も無く、照明だけが頼り。所々に汚染の溜まり
const q2Tex = () => bkTex('2eta', T => ({
  walls: [T((x, y, a) => y % 48 < 4 || x % 64 < 3 ? [48, 54, 58] : a(x, y) > .4 ? [94, 100, 104] : [76, 84, 88])],
  floors: [T((x, y, a) => a(x, y) > .25 ? [58, 58, 62] : [42, 42, 46]), T((x, y, a) => a(x, y) > .2 ? [86, 118, 46] : [58, 80, 36]), T((x, y, a) => a(x, y) > .2 ? [22, 26, 30] : [10, 12, 16])],
  ceil: T(bkFlat([8, 10, 14])), plain: T((x, y) => y % 48 < 4 ? [150, 160, 166] : [220, 226, 230]),
}));
const Q2_LAMPS = [[4, 12], [12, 4], [20, 14], [28, 6], [6, 24], [16, 20], [26, 28], [16, 30]];
const Q2_GAS = [[8, 17, 2.5], [24, 10, 2.5]];
const Q2_SEWER = y => y >= 25 && y < 27;
function buildLevel2n(seed) {
  const T = q2Tex();
  return bkWorld({ name: 'level2n', seed: seed + 200, walls: T.walls, floors: T.floors, floor: (x, y) => Q2_GAS.some(([gx, gy, r]) => Math.hypot(x - gx, y - gy) < r) ? 1 : Q2_SEWER(y) && x < 10 ? 2 : 0, sky: [4, 5, 10], skyLow: [16, 22, 30],
    ambient: .52, lamps: Q2_LAMPS, lightPower: 1.1, fog: [20, 28, 34], fogK: .026, light: .82, spawn: [16, 17, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, lathe, door, Q } = c, plain = col => ({ tex: T.plain.near, col });
      const STEEL = [150, 160, 170], lamp = (x, y, z) => BOX(x - .035, y - .035, x + .035, y + .035, z, z + .07, { col: [235, 248, 255], emit: 2.2, far: 40 });
      // 塔と球形タンク。足場と、無数の灯り
      for (const [x, y, r, h] of [[4, 4, 1, 3.2], [9, 8, .6, 2.6], [22, 4, .8, 3.6], [27, 14, 1.1, 2.4], [20, 23, .7, 3], [4, 20, .9, 2.2], [28, 24, .6, 3.4], [12, 13, .5, 2.8]]) {
        lathe(x, y, 0, [[r, 0], [r, h - .4], [r * .6, h - .1], [.1, h]], T.plain, STEEL, 12, 40); solid(x - r * .8, y - r * .8, x + r * .8, y + r * .8, 0, .05, plain(STEEL));
        for (let z = .7; z < h; z += .6) { lathe(x, y, z, [[r + .14, 0], [r + .14, .035]], T.plain, [96, 100, 104], 12, 36); for (let a = 0; a < 6.3; a += 1.57) lamp(x + Math.cos(a + z) * (r + .16), y + Math.sin(a + z) * (r + .16), z + .04); } }
      for (const [y, z] of [[8.5, 1.1], [13.4, 1.4], [22.6, 1.2]]) tube([[.5, y, z], [31.5, y, z]], .13, T.plain, STEEL, 60);
      for (const x of [13.5, 18.5]) tube([[x, .5, .92], [x, 31.5, .92]], .1, T.plain, [180, 140, 90], 60);
      for (const [x, y] of Q2_LAMPS) { solid(x - .04, y - .04, x + .04, y + .04, 0, 1.1, plain([70, 76, 84])); lamp(x, y, 1.1); }
      // 足場の架台と配管の列、鈴なりの灯り
      for (const [x0, y0, n] of [[11.4, 9.6, 12], [19, 12, 10], [8, 21.4, 11], [20, 27, 12]]) { for (let k = 0; k < n; k++) { const x = x0 + k * .36, h = 1 + Q() * 1.4; tube([[x, y0, 0], [x, y0, h]], .06 + Q() * .05, T.plain, k % 4 ? STEEL : [196, 160, 100], 30); if (k % 2) lamp(x, y0 + .12, .5 + Q() * (h - .4)); }
        for (const z of [.8, 1.35]) { BOX(x0 - .1, y0 - .1, x0 + n * .36, y0 + .1, z, z + .035, plain([90, 96, 102])); for (let x = x0; x < x0 + n * .36; x += .72) lamp(x, y0 - .13, z + .04); } solid(x0 - .1, y0 - .1, x0 + n * .36, y0 + .1, 0, .04, plain(STEEL)); }
      // 扉と階段
      const hut = (x0, y0, x1, y1) => { solid(x0, y0, x1, y1, 0, 1.1, { tex: T.walls[0].near }); BOX(x0 - .05, y0 - .05, x1 + .05, y1 + .05, 1.1, 1.18, plain([60, 66, 72])); };
      hut(23, 17, 27, 19); door(25, 19.02, [196, 60, 44], 'canteen', 'Level 6.1 η', 1, T.plain); hut(5, 27.6, 9, 29.4); door(7, 27.58, [90, 110, 130], 'ship', 'Level 966 η', -1, T.plain);
      for (let k = 0; k < 6; k++) solid(30, 18 - k * .4, 31.5, 18.4 - k * .4, 0, .1 + k * .16, plain([130, 134, 140])); if (l20Has('Level 999 η')) use(30.7, 19.2, 'up');
      BOX(1, 14, 2.6, 16.4, 0, .012, plain([14, 14, 16])); for (const x of [.9, 2.65]) solid(x, 14, x + .08, 16.4, 0, .4, plain([200, 180, 60])); if (l20Has('Level -999 η')) use(1.8, 17, 'down');
      BOX(16, 2, 17.6, 3.6, 0, .012, plain([16, 20, 20])); for (const x of [15.9, 17.65]) solid(x, 2, x + .08, 3.6, 0, .4, plain([200, 180, 60])); use(16.8, 4.2, 'base');
      BOX(21, 29, 23.4, 31, 0, .03, plain([240, 244, 252])); if (l20Has('Level 424 η')) use(22.2, 28.4, 'snow'); if (l20Has('Level 2.07 η')) use(8.5, 24.4, 'liquid');
      BOX(12, 22, 13.4, 23.4, 0, .012, plain([92, 96, 104])); use(12.7, 23.9, 'pit');
      // 装備と鉄の棒、巡回する人形、獣
      solid(14.6, 18.6, 15.6, 19.1, 0, .34, plain([110, 96, 80])); BOX(14.75, 18.75, 15, 19, .34, .48, plain([70, 90, 70])); BOX(15.15, 18.8, 15.5, 18.88, .34, .38, plain([196, 200, 208])); use(15.1, 19.8, 'gear');
      c.person(21, 18, [240, 190, 210], T.plain); use(21.7, 18, 'doll');
      for (const [dx, dy, z, r, col] of [[0, 0, .22, .3, [180, 130, 70]], [.34, 0, .42, .2, [220, 160, 60]], [-.38, 0, .2, .1, [80, 140, 80]]]) lathe(9 + dx, 12 + dy, z - r, [[.02, 0], [r, r * .6], [r * .8, r * 1.5], [.02, r * 2]], T.plain, col, 9, 20); for (const dx of [-.2, .16]) for (const dy of [-.14, .12]) solid(9 + dx, 12 + dy, 9.06 + dx, 12.06 + dy, 0, .2, plain([150, 110, 60])); BOX(9.52, 11.94, 9.56, 11.98, .46, .5, { col: [255, 80, 40], emit: 2 }); use(9, 12.9, 'chimera');
    } });
}
