// ---------- Level 774 η（秘密基地）の地形 ----------
// ・薄暗い部屋に、デスクトップパソコンがずらりと並ぶ。涼しくて快適。
function buildLevel774n(seed) {
  const T = bkSet('y774', [(x, y) => y % 9 < 3 ? [128, 132, 136] : [170, 174, 178], (x, y) => [70, 74, 120]], [(x, y) => x % 40 < 2 || y % 40 < 2 ? [60, 70, 110] : [82, 96, 150]], [196, 198, 200]);
  return bkWorld({ name: 'level774n', seed: seed + 5656, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 16 === 0 && y % 16 !== 8) || (y % 16 === 0 && x % 16 !== 8) ? 0 : -1, lamps: [[4, 4], [12, 8], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: .56, fog: [40, 44, 56], fogK: .05, light: .74, spawn: [8, 12, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const oy of [2.5, 6, 10, 18.5, 22, 26]) for (const ox of [1.4, 3.6, 10.4, 12.6, 17.4, 19.6, 26.4, 28.6]) { p.desk(ox, oy, [188, 190, 192]); BOX(ox + .2, oy + .7, ox + .55, oy + 1.05, .16, .2, p.P([36, 36, 40])); BOX(ox + .2, oy + 1.0, ox + .55, oy + 1.06, .2, .52, p.P([36, 36, 40])); }
      for (const x of [6, 22]) { solid(x, 1.05, x + 1.6, 1.4, 0, .9, p.P([210, 212, 214])); p.glow(x + .2, 1.4, x + 1.4, 1.41, .6, .66, [120, 255, 170], 1); }
      bkGate(c, p, 8, 2.5, 'cafe', ['Level 77.2 η', 'Level 420.1 η'], 'door', [110, 80, 60]);
      bkGate(c, p, 24, 18, 'net', ['Level 8 η', 'Level 6 η'], 'ring', [120, 200, 255]);
      bkGate(c, p, 24, 2.5, 'hall', ['Level 6.1 η', 'Level 280 η'], 'door', [90, 100, 120]);
      c.use(4.0, 7.1, 'pc');
      c.use(6.8, 1.9, 'vend');
    } });
}
