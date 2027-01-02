// ---------- Level 55 η（帰りたい森）の地形 ----------
// ・黒い雲の下の暗い森。墓石と、人が住んでいた跡。帰りたくなる。
function buildLevel55n(seed) {
  const T = bkSet('z55n', [(x, y, a) => a(x, y) > 0.15 ? [52, 50, 46] : [70, 66, 60]], [(x, y, a) => a(x, y) > 0.15 ? [46, 52, 38] : [58, 66, 48], (x, y) => [34, 48, 60]], [40, 44, 52]);
  return bkWorld({ name: 'level55n', seed: seed + 5264, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => x % 32 >= 24 && x % 32 < 27 ? 1 : 0, sky: [34, 38, 48], skyLow: [78, 82, 92], ambient: .4, fog: [52, 58, 68], fogK: .075, light: .66, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 60; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if ((x > 11 && x < 22) || x > 23) continue; p.tree(x, y, 2 + Q(), [40, 62, 42], .5); } for (let y = 4; y < 30; y += 3) for (const x of [13.5, 15]) solid(x, y, x + .5, y + .14, 0, .34 + Q() * .16, p.P([140, 140, 146])); c.house(12, .5, 20, 1.6, 1, T.walls[0], [60, 50, 44], [40, 34, 32], 0, 30);
      bkGate(c, p, 12.5, 2.5, 'well', ['The Void'], 'hole', [60, 40, 90]);
      bkGate(c, p, 20.5, 18.5, 'water', ['Level 37'], 'ring', [80, 150, 200]);
      bkGate(c, p, 4.5, 10.5, 'manhole', ['Level 8 η'], 'door', [110, 110, 110]);
      c.use(9.5, 9.5, 'grave');
    } });
}
