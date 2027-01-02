// ---------- Level 11 η（一服分の夜景）の地形 ----------
// ・夜の山頂の広場。焚火と、麓の町の明かり。手には見覚えのないタバコが 1 本。
function buildLevel11n(seed) {
  const T = bkSet('z11', [(x, y) => [24, 30, 22]], [(x, y, a) => a(x, y) > .2 ? [96, 84, 62] : [78, 68, 52], (x, y, a, b) => a(x, y) + b(x, y) > .1 ? [44, 58, 34] : [56, 48, 30]], [20, 22, 30]);
  return bkWorld({ name: 'level11n', seed: seed + 5208, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.hypot(x - 16, y - 16) < 6 ? 0 : 1, sky: [16, 20, 40], skyLow: [112, 100, 60], ambient: .5, fog: [30, 30, 36], fogK: .04, light: .66, lightPower: 1.5, spawn: [16, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      p.fire(16, 15); c.use(16, 15.6, 'fire');
      // 麓の町の明かり（北のほうに広がる）
      for (let i = 0; i < 220; i++) { const x = 7 + Q() * 18, y = .6 + Q() * 8, z = .02 + (8.6 - y) * .022 + Q() * .03; p.glow(x, y, x + .06, y + .06, z, z + .05, [[255, 214, 130], [255, 240, 200], [150, 190, 255], [255, 140, 70]][Q() * 4 | 0], 2.2, 44); }
      for (const [x, y] of [[13.4, 15], [18.2, 16]]) solid(x, y, x + .9, y + .25, 0, .14, p.P([104, 76, 50]));
      for (let i = 0; i < 90; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (Math.hypot(x - 16, y - 16) < 7.5 || (y < 11 && Math.abs(x - 16) < 11)) continue; p.tree(x, y, 1.4 + Q(), [22 + Q() * 20, 50 + Q() * 24, 30], .5 + Q() * .3); }
      for (const x of [10.5, 21.5]) { p.post(x, 10, .3, [110, 90, 70]); } solid(10.5, 10, 21.5, 10.05, .22, .26, p.P([110, 90, 70]));
      c.use(16, 10.7, 'view'); c.use(5, 16, 'woods'); c.use(27, 16, 'woods');
    } });
}
