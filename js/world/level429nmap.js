// ---------- Level 429 η（要求過多の住宅地）の地形 ----------
// ・現代の住宅地。人はいない。置かれたメモやパソコンは、読みすぎないこと。
function buildLevel429n(seed) {
  const T = bkSet('z429n', [(x, y) => x % 32 < 1 || y % 32 < 1 ? [190, 188, 182] : [222, 220, 214], (x, y) => [110, 112, 118]], [(x, y, a) => a(x, y) > 0.15 ? [132, 132, 130] : [150, 150, 148], (x, y, a) => a(x, y) > 0.15 ? [92, 128, 78] : [110, 146, 92]], [170, 190, 210]);
  return bkWorld({ name: 'level429n', seed: seed + 5635, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => x % 16 >= 6 && x % 16 < 10 ? 0 : 1, sky: [186, 198, 212], skyLow: [228, 232, 236], ambient: .76, fog: [206, 212, 220], fogK: .032, light: .9, spawn: [8.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const y of [3, 13, 23]) { c.house(13, y, 19, y + 5, 1.1, T.walls[0], [90, 94, 104], [60, 62, 72], .5, 40); c.house(26, y, 31, y + 5, 1.1, T.walls[0], [120, 110, 100], [80, 72, 66], .5, 40); } for (const y of [6, 16, 26]) p.desk(2, y);
      bkGate(c, p, 12.5, 2.5, 'hall', ['Level -429 η', 'Level 431 η'], 'door', [230, 230, 226]);
      bkGate(c, p, 20.5, 18.5, 'alley', ['Level 310 η', 'Level 0.12 η'], 'ring', [200, 206, 214]);
      c.use(9.5, 9.5, 'memo');
    } });
}
