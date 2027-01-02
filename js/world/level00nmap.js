// ---------- Level 0.0 η（城の見える公園）の地形 ----------
// ・道と公園が連なる空間。遠くに黒い城、森の奥に白い扉。
function buildLevel00n(seed) {
  const T = bkSet('z00n', [(x, y) => y % 16 < 2 || (x + (y / 16 | 0) * 16) % 32 < 2 ? [22, 20, 20] : [46, 42, 40], (x, y) => [80, 130, 80]], [(x, y, a) => a(x, y) > 0.15 ? [76, 116, 60] : [92, 134, 70], (x, y) => x % 16 < 1 || y % 16 < 1 ? [130, 126, 118] : [164, 158, 146]], [150, 190, 230]);
  return bkWorld({ name: 'level00n', seed: seed + 5194, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x >= 14 && x < 18 ? 1 : 0, sky: [120, 172, 232], skyLow: [208, 226, 244], ambient: .82, fog: [190, 208, 224], fogK: .022, light: .98, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 70; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (x > 11 && x < 21) continue; p.tree(x, y, 2 + Q() * 1.4, [60, 120, 62], .5); } for (const y of [8, 20]) { BOX(12.6, y, 13.4, y + .9, .14, .2, p.P([26, 24, 24])); BOX(12.6, y, 12.7, y + .9, .2, .42, p.P([26, 24, 24])); } c.house(2.5, 13, 7.5, 18, .9, T.walls[1], [70, 130, 80], [50, 90, 60], .5, 40); for (const x of [13, 15.4, 17.8]) solid(x - .6, .5, x + .6, 1.6, 0, x === 15.4 ? 3.2 : 2.4, p.P([46, 42, 40]));
      bkGate(c, p, 12.5, 2.5, 'house', ['The Frontrooms', 'Level 7 η'], 'door', [70, 140, 80]);
      bkGate(c, p, 20.5, 18.5, 'blue', ['Level 5 η'], 'hole', [60, 130, 255]);
      bkGate(c, p, 4.5, 10.5, 'white', ['TH3 SH4DY GR3Y'], 'door', [235, 235, 235]);
      c.use(9.5, 9.5, 'bench');
    } });
}
