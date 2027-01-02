// ---------- Level 18 η（警告色の町）の地形 ----------
// ・白い東南アジア風の町並みを、赤と橙の光が染める夜。雨と水たまり。
function buildLevel18n(seed) {
  const T = bkSet('z18', [(x, y) => [230, 226, 220]], [(x, y, a, b) => a(x, y) + b(x, y) > .3 ? [120, 70, 60] : [96, 90, 92], bkTile([150, 130, 120], [110, 96, 90], 32)], [40, 24, 24]);
  return bkWorld({ name: 'level18n', seed: seed + 5257, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 16 < 4 || y % 16 < 4 ? 0 : 1, sky: [40, 20, 22], skyLow: [120, 60, 36], ambient: .55, fog: [96, 42, 30], fogK: .042, light: .8, spawn: [2, 14, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const by of [0, 16]) for (const bx of [0, 16]) { const x = bx + 5.5, y = by + 5.5, col = [236, 232, 226];
        c.house(x, y, x + 4, y + 3.6, 1.5, T.walls[0], col, [168, 160, 154], .5, 36); c.house(x + 5, y + 5, x + 9, y + 8.6, 1.05, T.walls[0], [224, 220, 214], [150, 144, 140], Q() < .5 ? .4 : 0, 36);
        for (const z of [.72, 1.34]) BOX(x - .2, y + 3.6, x + 4.2, y + 3.85, z, z + .05, p.P(col));
        for (let i = 0; i < 38; i++) { const u = i * .26; p.post(x - .8 + u, y + 9.4, .55, [44, 40, 44], .035); } solid(x - .8, y + 9.38, x + 9.1, y + 9.42, .46, .5, p.P([44, 40, 44]));
        p.lamp(bx + 4.4, by + 4.4, [255, 150, 40], 1.7); p.crate(x + 4.4, y + 1, .4, [120, 100, 90]); }
      solid(22, 2, 25, 2.2, 0, 1.2, p.P([240, 236, 230])); p.glow(22.4, 2.2, 24.6, 2.22, .9, 1.12, [90, 220, 255], 1.2);
      c.door(23.5, 2.22, [140, 50, 44], 'gate', null, 1); c.use(18, 14, 'smell');
    } });
}
