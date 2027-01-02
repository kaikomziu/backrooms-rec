// ---------- Level 600 η（冷たい海の廃墟）の地形 ----------
// ・広い海に囲まれた陸地と、廃れた建物。肌寒い夕焼け。
function buildLevel600n(seed) {
  const T = bkSet('y600', [(x, y, a) => a(x, y) > .1 ? [130, 116, 104] : [104, 94, 86]], [(x, y, a, b) => b(x, y) > .1 ? [96, 110, 70] : [128, 108, 80], (x, y, a) => y % 24 < 2 && a(x, y) > 0 ? [230, 130, 80] : [70, 46, 66]], [90, 44, 60]);
  return bkWorld({ name: 'level600n', seed: seed + 5572, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.hypot(x - 16, y - 16) < 11 + Math.sin(x * 1.7 + y) ? 0 : 1, sky: [96, 44, 60], skyLow: [255, 132, 50], ambient: .66, fog: [150, 70, 54], fogK: .022, light: .86, spawn: [16, 23, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y, w, h] of [[10, 10, 3, 1.4], [18, 9, 4, 1], [11, 18, 2, .8]]) { solid(x, y, x + w, y + .25, 0, h, { tex: T.walls[0].near }); solid(x, y + 2.4, x + w, y + 2.65, 0, h * .55, { tex: T.walls[0].near }); solid(x, y, x + .25, y + 2.6, 0, h * .8, { tex: T.walls[0].near }); }
      for (let i = 0; i < 120; i++) { const x = 6 + Q() * 20, y = 6 + Q() * 20; BOX(x, y, x + .02, y + .02, 0, .08 + Q() * .12, p.P([110, 124, 74])); }
      p.glow(17.4, -14, 18.6, -13.9, .06, .36, [255, 190, 90], 1.4, 90); p.fire(20, 20);
      bkGate(c, p, 30, 16, 'sea', ['Level 7'], 'hole', [60, 90, 140]);
      bkGate(c, p, 19.5, 10, 'pray', ['Level 23 η'], 'ring', [255, 190, 120]);
      c.use(16, 5.5, 'horizon');
      c.use(12, 12, 'can');
    } });
}
