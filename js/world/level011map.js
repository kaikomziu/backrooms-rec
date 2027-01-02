// ---------- Level 0.11（水浸しの部屋）の地形 ----------
// ・水に浸かったコンクリートの部屋。部屋の形は、ひとつも同じでない。
function buildLevel011(seed) {
  const T = bkSet('z011', [(x, y, a) => a(x, y) > 0.1 ? [96, 98, 92] : [132, 132, 126]], [(x, y, a) => a(x, y) > 0.05 ? [52, 68, 72] : [70, 90, 92]], [196, 196, 188]);
  return bkWorld({ name: 'level011', seed: seed + 4774, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 16 === 0 && y % 16 !== 5) || (y % 16 === 0 && x % 16 !== 5) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.48, fog: [54, 66, 68], fogK: 0.065, light: 0.72, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 40; i++) { const x = Q() * 29 + 1, y = Q() * 29 + 1; p.glow(x, y, x + .6 + Q(), y + .6 + Q(), .002, .006, [90, 140, 160], .25); } for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { solid(x, y, x + .3, y + .3, 0, 1, p.P([120, 120, 114])); }
      bkGate(c, p, 12.5, 2.5, 'beige', ['Level 35', 'Level 0 η'], 'ring', [214, 196, 150]);
      bkGate(c, p, 20.5, 18.5, 'blue', ['Level 7.5', 'Level 7'], 'ring', [80, 180, 255]);

    } });
}
