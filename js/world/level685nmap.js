// ---------- Level 685 η（こわれたベランダ）の地形 ----------
// ・古いベランダがいくつも連なる夜。置いてある物は、どれも壊れている。
function buildLevel685n(seed) {
  const T = bkSet('z685n', [(x, y, a) => a(x, y) > 0.1 ? [84, 80, 76] : [110, 104, 98], (x, y) => [70, 72, 78]], [(x, y) => x % 6 < 1 || y % 6 < 1 ? [66, 62, 56] : [100, 94, 84]], [12, 14, 24]);
  return bkWorld({ name: 'level685n', seed: seed + 5663, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 32 === 11 || x % 32 === 22) && y % 8 !== 4 ? 0 : (x % 32 < 11 && y % 10 === 0 && x % 32 !== 4 ? 1 : -1), floor: (x, y) => 0, sky: [6, 8, 18], skyLow: [20, 24, 40], ambient: .3, fog: [8, 10, 18], fogK: .14, light: .72, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 1; y < 32; y += 4) { BOX(12, y, 12.06, y + 2, .06, .7, p.P([60, 70, 90])); p.glow(12.07, y + .4, 12.09, y + 1.2, .2, .55, [120, 100, 60], .5, 10); for (let a = 0; a < 3; a += .5) solid(21.4, y + a, 21.46, y + a + .06, 0, .4, p.P([90, 90, 96])); BOX(21.4, y, 21.46, y + 3, .4, .44, p.P([110, 110, 116])); p.crate(13 + Q() * 2, y + 1, .35); }
      bkGate(c, p, 12.5, 2.5, 'far', ['Level 966 η'], 'door', [170, 170, 180]);
      bkGate(c, p, 20.5, 18.5, 'glass', ['Level 6 η'], 'door', [140, 190, 220]);
      c.use(9.5, 9.5, 'broken');
    } });
}
