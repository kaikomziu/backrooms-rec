// ---------- Level 0.7 η（和のマニラルーム）の地形 ----------
// ・襖と畳の続く、静かな和室。敵は入れない。休める場所。
function buildLevel07n(seed) {
  const T = bkSet('z07n', [(x, y) => x % 32 < 2 ? [110, 82, 52] : [232, 226, 208], (x, y) => x % 8 < 2 ? [112, 80, 50] : [150, 112, 72]], [(x, y) => x % 32 < 1 || y % 32 < 1 ? [70, 84, 52] : [168, 160, 108]], [160, 128, 88]);
  return bkWorld({ name: 'level07n', seed: seed + 5243, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.62, fog: [120, 100, 70], fogK: 0.045, light: 0.8, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { p.table(x + 2, y + 2, [120, 84, 50]); BOX(x, y, x + .34, y + .34, 0, .16, p.P([150, 90, 60])); BOX(x + .05, y + .05, x + .29, y + .29, .16, .52, p.P([70, 124, 64])); }
      bkGate(c, p, 12.5, 2.5, 'kanji', ['The Manila Room', 'Level 0 η'], 'door', [120, 88, 56]);
      bkGate(c, p, 20.5, 18.5, 'green', ['Level 11', 'Level 4'], 'door', [90, 130, 90]);
      c.use(9.5, 9.5, 'doc');
      c.use(17.5, 11.5, 'fridge');
    } });
}
