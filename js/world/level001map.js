// ---------- Level 0.01（出口のような廊下）の地形 ----------
// ・果てしない廊下。目を離すたび、つながり方が変わる。
function buildLevel001(seed) {
  const T = bkSet('z001', [(x, y) => x % 10 < 2 ? [160, 148, 84] : [182, 168, 98]], [(x, y, a) => a(x, y) > 0.1 ? [112, 98, 60] : [140, 124, 78]], [190, 182, 132]);
  return bkWorld({ name: 'level001', seed: seed + 4767, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => x % 4 === 2 && y % 12 !== 6 ? 0 : -1, lamps: [[2, 4], [10, 12], [18, 4], [26, 12], [6, 20], [14, 28], [22, 20], [30, 28]], ambient: .42, fog: [78, 70, 40], fogK: .08, light: .68, spawn: [15.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const x of [4, 12, 20, 28]) for (const y of [4, 12, 20, 28]) BOX(x - .6, y, x + .6, y + .14, .99, 1, p.P([230, 224, 180]));
      bkGate(c, p, 12.5, 2.5, 'crawl', ['Level 28'], 'hole', [90, 80, 40]);
      bkGate(c, p, 20.5, 18.5, 'hum', ['Level 0 η'], 'ring', [255, 240, 150]);
      bkGate(c, p, 4.5, 10.5, 'long', ['Level 529', 'Level 221'], 'ring', [200, 190, 130]);

    } });
}
