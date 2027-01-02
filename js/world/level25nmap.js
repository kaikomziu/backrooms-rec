// ---------- Level 25 η（作りかけの階層）の地形 ----------
// ・黄ばんだコンクリートと、抜けた天井。雑に作られたような場所。
function buildLevel25n(seed) {
  const T = bkSet('z25n', [(x, y, a) => a(x, y) > 0.12 ? [160, 148, 104] : [190, 176, 126]], [(x, y, a) => a(x, y) > 0.1 ? [126, 118, 90] : [152, 142, 108]], [12, 12, 16]);
  return bkWorld({ name: 'level25n', seed: seed + 5243, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.62, fog: [120, 112, 80], fogK: 0.045, light: 0.82, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { BOX(x - .5, y, x + 3.5, y + .18, .92, 1, p.P([110, 100, 80])); p.post(x + 2.6, y + 2.2, 1, [180, 168, 124], .22); BOX(x, y + 1, x + 2.4, y + 1.16, .78, .88, p.P([150, 154, 158])); }
      bkGate(c, p, 12.5, 2.5, 'paper', ['Level 0'], 'ring', [226, 204, 110]);
      bkGate(c, p, 20.5, 18.5, 'stair', ['Level 1'], 'ring', [200, 200, 200]);
      bkGate(c, p, 4.5, 10.5, 'blue', ['Level 34 η', 'Level 27 η'], 'ring', [90, 150, 240]);
      c.use(9.5, 9.5, 'lamp');
    } });
}
