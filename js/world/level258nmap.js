// ---------- Level 258 η（孤島の小屋）の地形 ----------
// ・エメラルドの海に浮かぶ、小さな砂浜の島と青いトタン屋根の小屋。
function buildLevel258n(seed) {
  const T = bkSet('y258', [(x, y) => x % 32 < 2 ? [120, 96, 70] : [176, 146, 108]], [(x, y, a) => a(x, y) > .25 ? [240, 228, 190] : [228, 212, 172], (x, y, a, b) => a(x, y) + b(x, y) > .3 ? [150, 236, 226] : [60, 196, 196]], [120, 190, 250]);
  return bkWorld({ name: 'level258n', seed: seed + 5635, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.hypot((x - 16) * .7, y - 16) < 6 ? 0 : 1, sky: [100, 176, 248], skyLow: [208, 236, 250], ambient: .88, fog: [190, 228, 240], fogK: .018, light: .98, spawn: [16, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      c.house(18, 12, 22, 15, .8, T.walls[0], [176, 146, 108], [50, 100, 190], 0, 44); p.bed(22.4, 12.4, [90, 130, 190]); p.table(16.6, 14, [150, 110, 70]);
      for (const [x, y] of [[10, 13], [9, 15.5], [11.5, 11.5], [12, 16]]) { let px = x; for (let i = 0; i < 5; i++) { solid(px - .07, y - .07, px + .07, y + .07, i * .3, i * .3 + .32, p.P([150, 114, 76])); px += .06; } for (let a = 0; a < 6; a++) c.tube([[px, y, 1.52], [px + Math.cos(a) * .45, y + Math.sin(a) * .45, 1.6], [px + Math.cos(a) * .8, y + Math.sin(a) * .8, 1.36]], .035, T.plain, [56, 150, 70], 40); }
      lathe(11, 13.5, 0, [[2.2, 0], [1.6, .2], [.6, .34], [.01, .38]], T.walls[0], [120, 150, 90], 12, 40);
      bkGate(c, p, 20, 15.4, 'door', ['Level 4 η'], 'door', [110, 130, 150]);
      bkGate(c, p, 13, 19, 'can', ['Level 102 η'], 'hole', [120, 200, 220]);
      bkGate(c, p, 24, 22, 'sink', ['Level 138 η'], 'hole', [40, 120, 140]);
      bkGate(c, p, 6, 16, 'star', ['Level 314 N', 'Level 515 η', 'Level 102 η'], 'ring', [200, 220, 255]);
      c.use(17, 14.8, 'table');
    } });
}
