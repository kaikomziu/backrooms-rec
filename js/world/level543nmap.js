// ---------- Level 543 η（晩秋の山道）の地形 ----------
// ・紅葉の里山の道。太陽は、いつも目に入る所にある。
function buildLevel543n(seed) {
  const T = bkSet('y543', [(x, y) => [96, 76, 54]], [(x, y, a, b) => a(x, y) + b(x, y) > .2 ? [150, 130, 100] : [126, 108, 82], (x, y, a, b) => a(x, y) + b(x, y) > .15 ? [110, 92, 44] : [86, 82, 40]], [150, 190, 230]);
  return bkWorld({ name: 'level543n', seed: seed + 5614, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.abs(x - 16 - Math.sin(y / 32 * 12.566) * 3) < 1.6 ? 0 : 1, sky: [150, 188, 226], skyLow: [236, 220, 192], ambient: .76, fog: [206, 188, 150], fogK: .034, light: .92, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 230; i++) { const x = Q() * 31 + .4, y = Q() * 31 + .4; if (Math.abs(x - 16 - Math.sin(y / 32 * 12.566) * 3) < 2.2) continue; p.tree(x, y, 1.5 + Q(), [[190, 70, 40], [210, 140, 40], [80, 110, 50], [150, 50, 40]][Q() * 4 | 0], .55); }
      for (let i = 0; i < 120; i++) { const x = Q() * 31, y = Q() * 31; BOX(x, y, x + .09, y + .07, .002, .008, p.P([[200, 80, 40], [220, 160, 40]][Q() * 2 | 0])); }
      p.post(18, 24, .6, [110, 84, 60], .1); BOX(17.6, 23.96, 18.5, 24.04, .46, .64, p.P([200, 184, 150]));
      bkGate(c, p, 3, 14, 'woods', ['Level 3645 η'], 'ring', [200, 230, 160]);
      bkGate(c, p, 16, 2.4, 'cloudy', ['Level 544 η', 'Level 3645 η'], 'ring', [180, 188, 200]);
      c.use(18, 24.6, 'sign');
    } });
}
