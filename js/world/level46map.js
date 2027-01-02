// ---------- Level 46（砂漠の遺跡）の地形 ----------
// ・夜の砂漠と遺跡。昼は焼けるように暑く、夜は凍える。
function buildLevel46(seed) {
  const T = bkSet('z46', [(x, y) => y % 16 < 2 || (x + (y / 16 | 0) * 16) % 32 < 2 ? [140, 114, 76] : [196, 164, 112]], [(x, y, a) => a(x, y) > 0.15 ? [166, 138, 92] : [186, 158, 108], (x, y) => [150, 124, 84]], [24, 26, 52]);
  return bkWorld({ name: 'level46', seed: seed + 4494, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x >= 14 && x < 18 ? 1 : 0, sky: [12, 16, 44], skyLow: [70, 60, 86], ambient: .52, fog: [50, 44, 66], fogK: .032, light: .72, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[6, 5], [24, 8], [5, 20], [23, 24]]) { solid(x, y, x + 4, y + .4, 0, 1.2, p.P([196, 164, 112])); solid(x, y, x + .4, y + 3, 0, .9, p.P([196, 164, 112])); for (let i = 0; i < 3; i++) p.post(x + 1 + i * 1.3, y + 3.4, .7 + Q(), [180, 150, 104], .3); p.fire(x + 2.2, y + 1.8); } p.glow(12.6, 12, 13.4, 12.8, .002, .008, [60, 120, 160], .5);
      bkGate(c, p, 12.5, 2.5, 'oasis', ['Level α', 'Level 7'], 'hole', [60, 140, 180]);
      bkGate(c, p, 20.5, 18.5, 'office', ['Level 4'], 'door', [150, 150, 154]);
      bkGate(c, p, 4.5, 10.5, 'float', ['Level 149'], 'ring', [230, 210, 150]);
      c.use(9.5, 9.5, 'warm');
    } });
}
