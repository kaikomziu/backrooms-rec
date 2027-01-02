// ---------- Level 695 η（川）の地形 ----------
// ・夜のように暗い、長い川。ほとりの民家には、番号の表札。
function buildLevel695n(seed) {
  const T = bkSet('z695n', [(x, y, a) => a(x, y) > 0.15 ? [70, 60, 50] : [92, 80, 66]], [(x, y, a) => a(x, y) > 0.15 ? [46, 48, 38] : [56, 60, 46], (x, y) => [26, 40, 58]], [22, 26, 44]);
  return bkWorld({ name: 'level695n', seed: seed + 5670, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => x % 32 >= 14 && x % 32 < 19 ? 1 : 0, sky: [16, 20, 38], skyLow: [48, 58, 86], ambient: .36, fog: [28, 36, 56], fogK: .065, light: .7, spawn: [10.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const y of [3, 13, 23]) { c.house(23, y, 28, y + 4, .9, T.walls[0], [60, 44, 40], [40, 30, 30], .5, 30); p.glow(22.98, y + .6, 23, y + 1.4, .3, .55, [255, 200, 110], 1.2, 40); p.lamp(21.5, y + 5, [255, 190, 110], .8); } for (let i = 0; i < 40; i++) { const x = Q() * 8 + .5, y = Q() * 31; p.tree(x, y, 1.6 + Q(), [34, 52, 40], .45); } for (let y = 2; y < 32; y += 3) p.glow(15 + Q() * 3, y, 15.6 + Q() * 3, y + .04, .01, .02, [90, 130, 190], .6, 30);
      bkGate(c, p, 12.5, 2.5, 'house', ['Level 5 η', 'Level 8 η', 'Level 11'], 'door', [255, 200, 110]);
      bkGate(c, p, 20.5, 18.5, 'up', ['The Frontrooms', 'Level 958'], 'ring', [150, 180, 220]);
      bkGate(c, p, 4.5, 10.5, 'down', ['The Backrooms Expansion City η'], 'ring', [120, 160, 200]);
      c.use(9.5, 9.5, 'name');
    } });
}
