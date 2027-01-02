// ---------- Level 2.07 η（海上プラント）の地形 ----------
// ・厚い雲の下の海と、石油プラットフォーム。空気は有害。
function buildLevel2x07n(seed) {
  const T = bkSet('y207', [(x, y) => x % 64 < 4 || y % 128 < 6 ? [60, 62, 66] : [120, 112, 100]], [bkTile([96, 98, 100], [66, 68, 72], 32), (x, y, a, b) => a(x, y) + b(x, y) > .35 ? [50, 90, 96] : [20, 44, 58]], [26, 30, 38]);
  return bkWorld({ name: 'level2x07n', seed: seed + 6433, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 16 > 2 && x % 16 < 14 && y % 16 > 2 && y % 16 < 14 || (x % 16 > 6 && x % 16 < 10) || (y % 16 > 6 && y % 16 < 10) ? 0 : 1, sky: [22, 28, 38], skyLow: [62, 66, 74], ambient: .62, fog: [44, 50, 60], fogK: .032, light: .84, lightPower: 1.6, spawn: [8, 12, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const by of [0, 16]) for (const bx of [0, 16]) { for (const [x, y, h] of [[4, 4, 1.6], [12, 4, 2.4], [4, 11, 1.2]]) { lathe(bx + x, by + y, 0, [[.7, 0], [.7, h], [.5, h + .1], [.01, h + .14]], T.walls[0], [130, 124, 112], 12, 44); solid(bx + x - .6, by + y - .6, bx + x + .6, by + y + .6, 0, .02, p.P([80, 80, 80])); p.glow(bx + x + .68, by + y, bx + x + .74, by + y + .06, h - .2, h - .12, [255, 240, 190], 2.4, 60); }
        for (const z of [.8, 1]) c.tube([[bx + 4, by + 4, z], [bx + 12, by + 4, z], [bx + 12, by + 12, z]], .06, T.plain, [110, 96, 80], 40); p.post(bx + 12, by + 12, 3, [120, 110, 100], .14); p.glow(bx + 11.9, by + 11.9, bx + 12.1, by + 12.1, 3, 3.16, [255, 90, 60], 2.6, 60);
        for (let i = 0; i < 7; i++) p.glow(bx + 3 + i * 1.5, by + 2.6, bx + 3.1 + i * 1.5, by + 2.64, .3, .38, [200, 255, 220], 1.6, 50); }
      solid(22, 9.4, 25, 12, 0, .8, p.P([150, 150, 140]));
      bkGate(c, p, 23.5, 12.2, 'room', ['Level 2.04 η'], 'door', [90, 110, 130]);
      bkGate(c, p, 8, 5, 'stair', ['Level 2.02 η'], 'stair', [110, 112, 116]);
      bkGate(c, p, 24, 24, 'fall', ['Level 2 η'], 'hole', [30, 60, 80]);
      c.use(1.6, 24, 'sea');
      c.use(25.6, 9, 'mask');
    } });
}
