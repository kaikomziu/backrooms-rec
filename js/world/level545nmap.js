// ---------- Level 545 η（雨の夜光街）の地形 ----------
// ・夜と雨の地方都市。古いビルと、ライトの点いた車。
function buildLevel545n(seed) {
  const T = bkSet('z545n', [(x, y) => x % 16 < 1 || y % 16 < 1 ? [46, 48, 58] : [70, 74, 86]], [(x, y, a) => a(x, y) > 0.15 ? [30, 32, 40] : [38, 40, 48], (x, y) => [120, 110, 70]], [20, 24, 40]);
  return bkWorld({ name: 'level545n', seed: seed + 5628, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => x % 32 === 16 && y % 4 < 2 ? 1 : 0, sky: [14, 18, 34], skyLow: [52, 56, 84], ambient: .34, fog: [30, 34, 56], fogK: .05, light: .7, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const y of [1, 9, 17, 25]) for (const x of [4, 22]) { solid(x, y, x + 5, y + 5, 0, 2.6, p.P([70, 74, 86])); for (let z = .35; z < 2.4; z += .5) for (let a = .4; a < 4.6; a += .8) if (Q() < .55) p.glow(x === 4 ? 9 : 21.98, y + a, x === 4 ? 9.02 : 22, y + a + .4, z, z + .22, [255, 214, 130], 1, 40); } for (const y of [6, 19]) { p.car(13, y, [60, 70, 110]); p.glow(14.5, y + .1, 14.53, y + .25, .16, .22, [255, 250, 220], 2, 40); } for (const y of [4, 14, 24]) p.lamp(11, y, [150, 190, 255]);
      bkGate(c, p, 12.5, 2.5, 'office', ['Level 139 η'], 'door', [255, 214, 130]);
      bkGate(c, p, 20.5, 18.5, 'car', ['Level 94.00007 N'], 'door', [90, 110, 170]);
      bkGate(c, p, 4.5, 10.5, 'alley', ['Level 490 η'], 'ring', [170, 150, 200]);
      bkGate(c, p, 20.5, 18.5, 'city', ['The Backrooms Expansion City η'], 'ring', [255, 200, 120]);
      c.use(9.5, 9.5, 'kit');
    } });
}
