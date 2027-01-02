// ---------- Level 906 η（水族館）の地形 ----------
// ・静かな水族館。水槽には、もういないはずの魚も泳いでいる。
function buildLevel906n(seed) {
  const T = bkSet('z906n', [(x, y) => [28, 40, 66], (x, y, a) => y < 8 || y > 54 ? [30, 44, 70] : (a(x, y) > .2 ? [70, 170, 220] : [36, 110, 180])], [(x, y) => x % 24 < 1 || y % 24 < 1 ? [28, 38, 62] : [40, 52, 80]], [18, 28, 52]);
  return bkWorld({ name: 'level906n', seed: seed + 5635, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (y % 8 === 0 && x % 16 > 2 && x % 16 < 14) ? 1 : ((x % 16 === 0 && y % 8 !== 4) ? 0 : -1), floor: (x, y) => 0, lamps: [[8, 4], [24, 12], [8, 20], [24, 28]], ambient: 0.42, fog: [14, 40, 80], fogK: 0.055, light: 0.74, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 0; y < 32; y += 8) for (let x = 3; x < 32; x += 16) for (let i = 0; i < 7; i++) { const a = x + Q() * 9, z = .2 + Q() * .55; const col = [[250, 160, 60], [230, 230, 240], [250, 220, 70]][i % 3]; p.glow(a, y + 1.02, a + .22, y + 1.04, z, z + .07, col, 1, 30); p.glow(a - .07, y + 1.02, a, y + 1.04, z + .015, z + .055, col, .8, 30); } for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { p.sofa(x, y + 2, [40, 60, 100], 1.4); }
      bkGate(c, p, 12.5, 2.5, 'roof', ['Level 37', 'Level 7'], 'door', [90, 180, 240]);
      c.use(9.5, 9.5, 'tank');
    } });
}
