// ---------- Level 555 η（果てのない図書館）の地形 ----------
// ・静かな図書館がどこまでも続く。本のない棚には気をつけること。
function buildLevel555n(seed) {
  const T = bkSet('z555n', [(x, y) => x % 32 < 1 || y % 32 < 1 ? [150, 130, 104] : [190, 170, 140]], [(x, y) => x % 16 < 1 || y % 16 < 1 ? [54, 80, 64] : [70, 100, 80]], [214, 200, 176]);
  return bkWorld({ name: 'level555n', seed: seed + 5635, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 16 === 0 && y % 16 !== 8) || (y % 16 === 0 && x % 16 !== 8) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.6, fog: [110, 96, 74], fogK: 0.04, light: 0.84, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 3; y < 30; y += 4) for (const x of [2, 6, 22, 26]) p.shelf(x, y, 2.6, [110, 76, 48], [[170, 60, 50], [60, 90, 150], [90, 130, 80], [200, 180, 120]]); for (const y of [7, 15, 23]) { p.table(13.5, y, [130, 92, 60], 1.6, .8); p.lamp(14.3, y - .3, [120, 220, 150], .6); }
      bkGate(c, p, 12.5, 2.5, 'shelf', ['The Void', 'The End'], 'door', [60, 60, 70]);
      bkGate(c, p, 20.5, 18.5, 'fall', ['Level 1986 η'], 'ring', [200, 170, 120]);
      bkGate(c, p, 4.5, 10.5, 'title', ['Level -22 η'], 'hole', [150, 40, 40]);
      bkGate(c, p, 4.5, 17.5, 'maze', ['Level 522 η'], 'ring', [200, 150, 90]);
      c.use(9.5, 9.5, 'table');
    } });
}
