// ---------- Level -27 η（足元にご注意）の地形 ----------
// ・黄色いタイルの湿った通路と、果てのない階段室。走らないこと。
function buildLevelm27n(seed) {
  const T = bkSet('zm27n', [(x, y) => x % 8 < 1 || y % 8 < 1 ? [150, 132, 56] : [216, 190, 80], (x, y, a) => a(x, y) > 0.15 ? [118, 118, 114] : [150, 150, 146]], [(x, y) => x % 8 < 1 || y % 8 < 1 ? [140, 122, 50] : [200, 176, 72], (x, y) => x % 32 < 1 || y % 32 < 1 ? [90, 90, 90] : [140, 140, 138]], [190, 176, 120]);
  return bkWorld({ name: 'levelm27n', seed: seed + 6020, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 7 === 0 && y % 14 !== 10) || (y % 14 === 0 && x % 7 !== 3) ? (y % 28 > 14 ? 1 : 0) : -1, floor: (x, y) => y % 28 > 14 ? 1 : 0, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.56, fog: [130, 114, 56], fogK: 0.06, light: 0.8, spawn: [17.5, 25.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[2, 16], [16, 16], [23, 16]]) for (let k = 0; k < 8; k++) solid(x, y + k * .3, x + 1.4, y + (k + 1) * .3, 0, .06 + k * .11, p.P([130 + k * 6, 130 + k * 6, 128 + k * 6]));
      bkGate(c, p, 12.5, 2.5, 'wall', ['Level 0'], 'ring', [240, 220, 110]);
      bkGate(c, p, 20.5, 18.5, 'iron', ['Level 61 η', 'Level 67 η'], 'door', [130, 136, 144]);
      bkGate(c, p, 4.5, 10.5, 'deep', ['Level 64 η', 'Level 115 η'], 'hole', [90, 90, 100]);
      c.use(9.5, 9.5, 'mask');
    } });
}
