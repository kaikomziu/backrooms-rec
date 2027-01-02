// ---------- Level 195 η（金属の森）の地形 ----------
// ・木も草も水も、すべて金属でできた森。長くいてはいけない。
function buildLevel195n(seed) {
  const T = bkSet('z195n', [(x, y, a) => a(x, y) > 0.1 ? [112, 118, 130] : [150, 158, 170]], [(x, y, a) => a(x, y) > 0.1 ? [92, 88, 84] : [116, 112, 104], (x, y) => [196, 204, 214]], [140, 150, 165]);
  return bkWorld({ name: 'level195n', seed: seed + 5635, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => Math.hypot(x % 32 - 24, y % 32 - 10) < 4.5 ? 1 : 0, sky: [128, 140, 160], skyLow: [200, 206, 216], ambient: .72, fog: [170, 180, 195], fogK: .035, light: .96, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 70; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (x > 11 && x < 22) continue; p.tree(x, y, 1.8 + Q() * 1.4, Q() < .5 ? [190, 196, 210] : [200, 150, 90], .45); } for (let i = 0; i < 14; i++) { const x = 3 + Q() * 26, y = 3 + Q() * 26; if (x > 8 && x < 24) continue; p.glow(x, y, x + .12, y + .12, 0, .12, [240, 200, 90], .9); }
      bkGate(c, p, 12.5, 2.5, 'mine', ['Level 2', 'Level 3'], 'door', [200, 160, 80]);
      bkGate(c, p, 20.5, 18.5, 'tunnel', ['Level 8', 'Level 8 η'], 'hole', [120, 130, 150]);
      c.use(9.5, 9.5, 'fruit');
    } });
}
