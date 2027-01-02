// ---------- Level 0.41（朽ちたロビー）の地形 ----------
// ・緑がかった壁と、赤い明かり。天井は割れ、所々が欠けている。
function buildLevel041(seed) {
  const T = bkSet('z041', [(x, y, a) => a(x, y) > 0.08 ? [70, 70, 62] : [116, 116, 60]], [(x, y, a) => a(x, y) > 0.1 ? [52, 50, 46] : [78, 76, 70]], [130, 128, 122]);
  return bkWorld({ name: 'level041', seed: seed + 4795, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.4, fog: [66, 20, 18], fogK: 0.07, light: 0.66, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { p.glow(x, y, x + .9, y + .16, .985, .99, [255, 60, 50], 1); BOX(x + 2, y + 1, x + 2.6, y + 1.5, 0, .05, p.P([140, 138, 130])); }
      bkGate(c, p, 12.5, 2.5, 'chunk', ['The Void'], 'hole', [4, 4, 6]);
      bkGate(c, p, 20.5, 18.5, 'noclip', ['Level 0 η', 'Level 0.98'], 'ring', [170, 180, 90]);
      c.use(9.5, 9.5, 'wire');
    } });
}
