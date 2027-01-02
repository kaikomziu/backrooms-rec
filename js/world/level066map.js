// ---------- Level 0.66（凍ったロビー）の地形 ----------
// ・ロビーと同じ造りだが、凍りついている。壁がときどき動く。
function buildLevel066(seed) {
  const T = bkSet('z066', [(x, y) => x % 10 < 2 ? [140, 160, 170] : [170, 188, 190]], [(x, y, a) => a(x, y) > 0.05 ? [150, 172, 188] : [186, 204, 214]], [200, 214, 220]);
  return bkWorld({ name: 'level066', seed: seed + 4844, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.6, fog: [150, 176, 196], fogK: 0.07, light: 0.8, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { for (let i = 0; i < 4; i++) BOX(x + i * .22, y + .02, x + i * .22 + .06, y + .08, .82 - i % 2 * .12, 1, p.P([220, 238, 248])); }
      bkGate(c, p, 12.5, 2.5, 'cold', ['Level 1.5', 'Level 1'], 'door', [90, 140, 210]);
      bkGate(c, p, 20.5, 18.5, 'hot', ['Level 0 η'], 'door', [210, 90, 60]);
      c.use(9.5, 9.5, 'frost');
    } });
}
