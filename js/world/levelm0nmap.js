// ---------- Level -0 η（紫のロビー）の地形 ----------
// ・紫に染まったロビー。蛍光灯にまぎれて、笑い声が聞こえる。
function buildLevelm0n(seed) {
  const T = bkSet('zm0n', [(x, y) => x % 10 < 2 ? [94, 50, 114] : [120, 70, 140]], [(x, y, a) => a(x, y) > 0.1 ? [56, 28, 70] : [82, 44, 96]], [110, 84, 128]);
  return bkWorld({ name: 'levelm0n', seed: seed + 5621, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.46, fog: [60, 24, 74], fogK: 0.065, light: 0.7, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { p.glow(x, y, x + 1, y + .18, .985, .99, [230, 200, 255], .9); }
      bkGate(c, p, 12.5, 2.5, 'floor', ['The Void'], 'hole', [10, 0, 16]);
      bkGate(c, p, 20.5, 18.5, 'wall', ['Level 0 η'], 'ring', [200, 150, 255]);
      c.use(9.5, 9.5, 'voice');
    } });
}
