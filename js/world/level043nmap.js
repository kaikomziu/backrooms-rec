// ---------- Level 0.43 η（落ちた日の景色）の地形 ----------
// ・外れ落ちた日の街並みが、そのまま広がる。いつも昼。
function buildLevel043n(seed) {
  const T = bkSet('z043n', [(x, y) => x % 24 < 1 || y % 24 < 1 ? [150, 140, 130] : [206, 196, 182], (x, y) => [150, 158, 166]], [(x, y) => [150, 146, 138], (x, y, a) => a(x, y) > 0.15 ? [80, 80, 84] : [92, 92, 96]], [150, 190, 230]);
  return bkWorld({ name: 'level043n', seed: seed + 5579, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x >= 14 && x < 18 ? 1 : 0, sky: [102, 166, 236], skyLow: [204, 228, 248], ambient: .86, fog: [198, 214, 230], fogK: .018, light: 1, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const y of [3, 10, 17, 24]) { c.house(5, y, 10.5, y + 4, .9, T.walls[0], [120, 96, 78], [80, 70, 70], .5, 40); c.house(21.5, y, 27, y + 4, .9, T.walls[0], [96, 110, 128], [64, 72, 86], 0, 40); } for (const y of [6, 14, 22, 28]) p.lamp(13.4, y, [255, 236, 190]);
      bkGate(c, p, 12.5, 2.5, 'yellow', ['Level 0.4 η'], 'door', [235, 200, 60]);
      bkGate(c, p, 20.5, 18.5, 'far', ['Level 0 η'], 'ring', [200, 200, 210]);
      c.use(9.5, 9.5, 'sign');
      c.use(22.5, 27.5, 'shadow');
    } });
}
