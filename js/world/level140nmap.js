// ---------- Level 140 η（衣装の部屋々）の地形 ----------
// ・生活感のない部屋に、新しい服がびっしり掛かっている。
function buildLevel140n(seed) {
  const T = bkSet('y140', [(x, y) => y % 128 > 116 ? [180, 176, 166] : [176, 196, 200], (x, y) => [224, 218, 206]], [(x, y) => y % 16 < 1 ? [90, 96, 108] : [118, 128, 148], (x, y) => x % 24 < 2 ? [110, 78, 52] : [150, 110, 76]], [218, 216, 208]);
  return bkWorld({ name: 'level140n', seed: seed + 5565, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => bkRooms(8, 1)(x, y), floor: (x, y) => ((x / 8 | 0) + (y / 8 | 0)) % 2, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: .72, fog: [150, 160, 164], fogK: .045, light: .84, spawn: [4, 6, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const C = [[226, 150, 170], [236, 232, 222], [120, 176, 180], [206, 120, 120], [230, 200, 130], [110, 120, 170], [150, 190, 140]];
      for (let y = 0; y < 32; y += 8) for (let x = 0; x < 32; x += 8) { for (const [u, v] of [[1.1, 2.9], [5.15, 6.95]]) BOX(x + u, y + 1.35, x + v, y + 1.4, .84, .87, p.P([80, 70, 60])); for (let a = 1.15; a < 6.8; a += .22) { if (a > 2.7 && a < 5.15) continue; const col = C[Q() * 7 | 0], len = .35 + Q() * .3; solid(x + a, y + 1.2, x + a + .15, y + 1.55, .84 - len, .82, p.P(col)); BOX(x + a + .04, y + 1.32, x + a + .11, y + 1.43, .82, .85, p.P([60, 60, 64])); }
        for (let i = 0; i < 6; i++) { const bx = x + (i % 2 ? 1.15 : 5.2) + Q() * 1.4; BOX(bx, y + 1.1, bx + .3, y + 1.5, 0, .14 + Q() * .1, p.P(C[Q() * 7 | 0])); } }
      bkGate(c, p, 12, 9.6, 'ward', ['Level -16 η', 'Level 140.1 η', 'Level 0'], 'door', [170, 130, 90]);
      bkGate(c, p, 20, 20, 'booth', ['Level -16 η', 'Level 142'], 'ring', [255, 255, 255]);
      bkGate(c, p, 28, 27, 'bed', ['Level 4112', 'Level 5'], 'hole', [220, 210, 200]);
      c.use(4, 2.4, 'coat');
    } });
}
