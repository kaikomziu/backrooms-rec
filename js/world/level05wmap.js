// ---------- Level 0.5（水没した医務室）の地形 ----------
// ・停電した区画の奥。脚を浸す水と、狭い医務室の廊下。
function buildLevel05w(seed) {
  const T = bkSet('z05w', [(x, y) => x % 12 < 1 || y % 12 < 1 ? [70, 90, 92] : [120, 142, 140]], [(x, y, a) => a(x, y) > 0.05 ? [22, 42, 48] : [34, 60, 66]], [70, 84, 86]);
  return bkWorld({ name: 'level05w', seed: seed + 5292, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 6 === 5 && y % 6 !== 3) || (y % 12 === 0 && x % 6 !== 2) ? 0 : -1, lamps: [[3, 3], [15, 15], [27, 3], [9, 27], [27, 21]], ambient: .32, fog: [14, 32, 38], fogK: .1, light: .62, spawn: [15.5, 15.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { p.bed(x, y, [168, 180, 176]); p.glow(x - .4, y - .4, x + 2, y + 2, .08, .085, [60, 130, 140], .2); }
      bkGate(c, p, 12.5, 2.5, 'up', ['Level 0 η', 'Level 1'], 'door', [150, 170, 166]);
      c.use(9.5, 9.5, 'chart');
    } });
}
