// ---------- Level -1（黒い扉の廊下）の地形 ----------
// ・白い壁に黒い扉が並ぶ、一本の廊下。遠くでピアノが鳴る。
function buildLevelm1a(seed) {
  const T = bkSet('ym1a', [(x, y) => y % 128 > 74 && y % 128 < 82 ? [40, 40, 44] : [206, 206, 204]], [(x, y, a) => [78, 78, 82], (x, y) => x % 32 < 3 ? [160, 160, 160] : [104, 104, 108]], [210, 210, 208]);
  return bkWorld({ name: 'levelm1a', seed: seed + 5537, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => x < 15 || x > 16 ? 0 : -1, floor: (x, y) => 0, lamps: [[15, 2], [15, 8], [15, 14], [15, 20], [15, 26]], ambient: .62, fog: [40, 40, 44], fogK: .075, light: .84, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 3; y < 32; y += 4) for (const [x, s] of [[15, 1], [17, -1]]) { BOX(Math.min(x, x + s * .02), y - .4, Math.max(x, x + s * .02), y + .4, 0, .82, p.P([16, 16, 18])); BOX(Math.min(x + s * .02, x + s * .035), y + .22, Math.max(x + s * .02, x + s * .035), y + .28, .38, .43, p.P([180, 180, 176])); }
      bkGate(c, p, 15.4, 23.2, 'd0', ['Level 0', 'Level 2'], 'hole', [20, 20, 22]);
      bkGate(c, p, 16.6, 11.2, 'd2', ['Level -2', 'Level -2 η'], 'hole', [20, 20, 22]);
      c.use(16, 4, 'far');
    } });
}
