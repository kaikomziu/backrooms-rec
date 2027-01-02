// ---------- Level 570 η（レモン街）の地形 ----------
// ・空も家もレモン色の町。風が冷たい。
function buildLevel570n(seed) {
  const T = bkSet('z570n', [(x, y) => x % 24 < 1 || y % 24 < 1 ? [204, 180, 66] : [240, 216, 90], (x, y) => [250, 232, 140], (x, y) => [70, 130, 200]], [(x, y, a) => a(x, y) > 0.15 ? [182, 166, 78] : [206, 188, 90], (x, y, a) => a(x, y) > 0.15 ? [200, 184, 88] : [226, 208, 100]], [250, 232, 130]);
  return bkWorld({ name: 'level570n', seed: seed + 5614, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => x % 16 >= 6 && x % 16 < 10 ? 0 : 1, sky: [252, 226, 100], skyLow: [255, 244, 176], ambient: .86, fog: [250, 232, 150], fogK: .022, light: 1, spawn: [8.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const y of [2, 11, 21]) { c.house(13, y, 19, y + 6, 1.4, T.walls[0], [230, 196, 40], [180, 150, 30], .5, 40); c.house(26, y, 31, y + 5, .9, T.walls[1], [120, 140, 60], [90, 110, 44], 0, 40); } for (const [x, y] of [[3, 5], [3, 15], [3, 24], [23, 10], [23, 28]]) p.tree(x, y, 1.7, [220, 220, 60], .6);
      bkGate(c, p, 12.5, 2.5, 'cookie', ['Level 107 η'], 'door', [190, 120, 70]);
      bkGate(c, p, 20.5, 18.5, 'mall', ['Level 131 η'], 'door', [200, 200, 210]);
      bkGate(c, p, 4.5, 10.5, 'blue', ['Level 571 η'], 'door', [60, 120, 220]);
      c.use(9.5, 9.5, 'lemon');
    } });
}
