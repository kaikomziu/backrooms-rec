// ---------- Level 22 η（猫の部屋）の地形 ----------
// ・白い壁と木の床の猫カフェのような空間。猫が大勢いる。
function buildLevel22cn(seed) {
  const T = bkSet('y22', [(x, y) => y % 128 > 110 ? [196, 160, 120] : [244, 240, 232]], [bkPlank([196, 154, 108]), (x, y, a) => a(x, y) > .2 ? [120, 170, 90] : [104, 152, 78]], [240, 236, 228]);
  return bkWorld({ name: 'level22cn', seed: seed + 5915, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 16 > 9 && y % 16 > 9 ? 1 : 0, wall: bkRooms(16, 2), lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [20, 20], [12, 28], [28, 28]], ambient: .86, fog: [236, 224, 206], fogK: .024, light: .96, spawn: [8, 12, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const cat = (x, y, z, col) => { solid(x, y, x + .22, y + .12, z, z + .14, p.P(col)); BOX(x + .18, y, x + .3, y + .12, z + .1, z + .22, p.P(col)); for (const d of [0, .08]) BOX(x + .2, y + d, x + .24, y + d + .04, z + .22, z + .27, p.P(col)); c.tube([[x, y + .06, z + .1], [x - .1, y + .06, z + .24]], .012, T.plain, col, 18); };
      const K = [[30, 28, 30], [230, 150, 60], [236, 232, 226], [130, 126, 120]];
      for (const by of [0, 16]) for (const bx of [0, 16]) { for (const [x, y] of [[3, 3], [12, 4], [4, 12]]) { p.post(bx + x, by + y, .82, [196, 170, 130], .12); for (const [z, d] of [[.24, -.3], [.5, .1], [.8, -.15]]) solid(bx + x + d - .18, by + y - .18, bx + x + d + .18, by + y + .18, z, z + .05, p.P([226, 214, 196])); cat(bx + x - .35, by + y - .06, .29, K[(bx + x) % 4]); }
        for (let i = 0; i < 6; i++) { const x = bx + 2 + Q() * 12, y = by + 2 + Q() * 12; BOX(x, y, x + .4, y + .4, 0, .08, p.P([[240, 150, 160], [150, 190, 230], [250, 210, 120]][Q() * 3 | 0])); } for (let i = 0; i < 4; i++) cat(bx + 2.5 + Q() * 11, by + 2.5 + Q() * 11, 0, K[Q() * 4 | 0]); }
      bkGate(c, p, 8, 2, 'out', ['Level 4 η', 'Level 11'], 'door', [196, 160, 120]);
      c.use(6, 8, 'play');
      c.use(10, 6, 'treat');
    } });
}
