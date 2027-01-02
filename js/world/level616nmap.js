// ---------- Level 616 η（裏道）の地形 ----------
// ・山に挟まれた、夏の一本道。いちばん安全な場所のひとつ。
function buildLevel616n(seed) {
  const T = bkSet('z616n', [(x, y, a) => a(x, y) > 0.1 ? [52, 88, 50] : [70, 110, 64]], [(x, y) => [76, 78, 82], (x, y, a) => a(x, y) > 0.15 ? [92, 130, 64] : [110, 150, 76], (x, y) => [232, 220, 130]], [140, 190, 240]);
  return bkWorld({ name: 'level616n', seed: seed + 5621, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 32 < 2 || x % 32 >= 30) ? 0 : -1, floor: (x, y) => x % 32 === 16 && y % 4 < 2 ? 2 : (x % 32 >= 12 && x % 32 < 21 ? 0 : 1), sky: [96, 164, 240], skyLow: [196, 226, 250], ambient: .88, fog: [190, 216, 236], fogK: .016, light: 1, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 1; y < 32; y += 2) { p.tree(3.5 + Q() * 3, y + Q(), 2 + Q(), [56, 110, 56], .6); p.tree(25 + Q() * 3, y + Q(), 2 + Q(), [56, 110, 56], .6); p.post(11.4, y, .22, [230, 230, 230], .06); } for (const y of [9, 24]) { p.post(22, y, .8); BOX(21.4, y - .03, 22.6, y + .03, .6, .95, p.P([40, 90, 160])); } p.car(17.6, 14, [200, 50, 40]);
      bkGate(c, p, 12.5, 2.5, 'tunnel', ['Level 95 η'], 'door', [60, 60, 70]);
      bkGate(c, p, 20.5, 18.5, 'side', ['Level 13 η'], 'ring', [150, 200, 110]);
      bkGate(c, p, 4.5, 10.5, 'sport', ['Level 617 η'], 'door', [200, 50, 40]);
      c.use(9.5, 9.5, 'sign');
    } });
}
