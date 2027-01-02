// ---------- Level 966.11 η（コンピューター室）の地形 ----------
// ・未完成のようなコンピューター室と、その廊下と倉庫。
function buildLevel966p11n(seed) {
  const T = bkSet('z966p11n', [(x, y) => x % 10 < 2 ? [228, 226, 218] : [228, 226, 218], (x, y, a) => a(x, y) > 0.15 ? [146, 110, 76] : [170, 130, 90]], [(x, y) => x % 8 < 1 || y % 8 < 1 ? [116, 82, 54] : [150, 108, 70], (x, y) => x % 16 < 1 || y % 16 < 1 ? [100, 100, 104] : [120, 120, 124]], [150, 150, 148]);
  return bkWorld({ name: 'level966p11n', seed: seed + 7147, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 12 === 3 && y % 12 !== 6 && y % 12 !== 5) || (y % 12 === 0 && x % 12 !== 6) ? 0 : -1, floor: (x, y) => y % 12 < 4 ? 0 : 1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.6, fog: [100, 98, 94], fogK: 0.045, light: 0.84, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const by of [2, 14]) for (const bx of [2, 14]) for (let i = 0; i < 2; i++) { p.desk(bx + 1 + i * 3, by + 3); p.desk(bx + 1 + i * 3, by + 7); } p.shelf(2, 27, 2.4, [130, 130, 130], [[170, 60, 50], [60, 90, 150], [90, 130, 80], [200, 180, 120]]); p.crate(26, 26, .6); p.crate(26.7, 26, .5);
      bkGate(c, p, 12.5, 2.5, 'back', ['Level 966 η', 'Level 77 η'], 'door', [170, 130, 90]);
      c.use(9.5, 9.5, 'board');
    } });
}
