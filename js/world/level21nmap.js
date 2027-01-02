// ---------- Level 21 η（錆び果てた工場）の地形 ----------
// ・錆と瓦礫の工場。壊れた配管から有害な液が漏れ、廃材のゴーレムがいる。
function buildLevel21n(seed) {
  const T = bkSet('z21', [(x, y, a, b) => a(x, y) + b(x, y) > .3 ? [110, 60, 34] : x % 64 < 4 ? [40, 38, 36] : [84, 76, 68]], [(x, y, a) => a(x, y) > .25 ? [80, 72, 66] : [62, 58, 56], (x, y, a) => a(x, y) > .15 ? [136, 72, 40] : [104, 52, 32], (x, y, a) => a(x, y) > .25 ? [120, 190, 60] : [86, 140, 50]], [40, 36, 34]);
  return bkWorld({ name: 'level21n', seed: seed + 5215, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.hypot(x - 24, y - 24) < 3 ? 1 : Math.hypot(x - 8, y - 9) < 1.6 || Math.hypot(x - 22, y - 10) < 1.2 ? 2 : 0, wall: (x, y) => (x % 16 === 0 && y % 16 > 5 && y % 16 < 11) || (y % 16 === 0 && x % 16 > 11) ? 0 : -1, lamps: [[4, 4], [20, 4], [12, 12], [28, 20], [4, 20], [20, 28]], ambient: 0.72, fog: [40, 30, 22], fogK: 0.034, light: 0.92, lightPower: 1.6, spawn: [16, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const rust = [140, 78, 46], iron = [88, 84, 80];
      for (let x = 3; x < 32; x += 6.5) for (let y = 3.5; y < 32; y += 7) { if (Math.abs(x - 16) < 2) continue; solid(x, y, x + .18, y + .18, 0, 1, p.P(iron)); BOX(x - .1, y - .1, x + .28, y + .28, .9, 1, p.P(rust)); }
      for (const [x, y] of [[5, 6], [20, 6], [4, 22], [27, 13]]) { lathe(x + 1, y + .8, 0, [[.7, 0], [.75, .5], [.5, .68], [.15, .74]], T.plain, rust, 12, 30); solid(x + .35, y + .15, x + 1.65, y + 1.45, 0, .04, p.P(iron)); c.tube([[x + 1, y + .8, .72], [x + 1, y + .8, .92], [x + 4, y + .8, .92]], .07, T.plain, rust, 30); }
      for (const z of [.78, .88]) { c.tube([[0, 15, z], [32, 15, z]], .035, T.plain, iron, 30); c.tube([[14, 0, z + .05], [14, 32, z + .05]], .05, T.plain, rust, 30); }
      for (let i = 0; i < 90; i++) { const x = Q() * 31, y = Q() * 31; if (Math.hypot(x - 16, y - 20) < 2) continue; BOX(x, y, x + .05 + Q() * .3, y + .05 + Q() * .16, 0, .02 + Q() * .08, p.P([80 + Q() * 70, 60 + Q() * 30, 40])); }
      // 廃材のゴーレム
      const gx = 11, gy = 24; lathe(gx, gy, .08, [[.1, 0], [.34, .18], [.3, .4], [.12, .52]], T.plain, [110, 100, 92], 9, 30); solid(gx - .25, gy - .25, gx + .25, gy + .25, 0, .06, p.P(iron)); p.glow(gx - .06, gy + .3, gx + .06, gy + .33, .34, .4, [255, 60, 30], 2.4); lathe(gx + .46, gy, .2, [[.18, 0], [.19, .02], [.01, .03]], T.plain, [200, 204, 210], 14, 24);
      c.use(24, 24, 'ground'); c.use(30, 28, 'under'); solid(29.4, 27.2, 30.6, 27.34, 0, .5, p.P(iron)); c.use(8, 12, 'leak'); c.use(3, 13, 'junk');
    } });
}
