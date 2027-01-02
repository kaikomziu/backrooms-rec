// ---------- Level 0.2 Remodeled Mess（改装されたロビー）の地形 ----------
// ・赤いカーペットと白い壁に改装されたロビー。触れると崩れはじめる。
function buildLevel02w(seed) {
  const T = bkSet('z02w', [(x, y) => [234, 232, 226], (x, y, a) => a(x, y) > .1 ? [120, 120, 116] : [150, 110, 70]], [(x, y, a) => a(x, y) > 0.15 ? [124, 30, 34] : [150, 40, 44]], [230, 228, 220]);
  return bkWorld({ name: 'level02w', seed: seed + 5271, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.76, fog: [190, 184, 176], fogK: 0.035, light: 0.9, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { p.sofa(x, y, [150, 60, 62]); BOX(x + 2, y + 2, x + 2.4, y + 2.4, 0, .06, p.P([200, 196, 186])); }
      bkGate(c, p, 12.5, 2.5, 'door', ['Level 0 η'], 'door', [200, 196, 188]);
      c.use(9.5, 9.5, 'touch');
      c.use(22.5, 27.5, 'wifi');
    } });
}
