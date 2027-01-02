// ---------- Level 424 η（雪の工場通路）の地形 ----------
// ・薄く雪の積もった、工場のような通路と扉。昼と夜がある。
function buildLevel424n(seed) {
  const T = bkSet('y424', [(x, y) => y % 128 > 118 ? [110, 110, 116] : [226, 228, 232]], [(x, y, a) => a(x, y) > .15 ? [236, 240, 246] : [190, 196, 204]], [180, 190, 210]);
  return bkWorld({ name: 'level424n', seed: seed + 5600, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: () => 0, wall: (x, y) => { const a = x % 8, b = y % 8; return (a < 3 && b < 3) || (a === 0 && (y / 8 | 0) % 2 && b < 6) ? 0 : -1; }, sky: [170, 186, 208], skyLow: [214, 222, 232], ambient: .8, fog: [200, 208, 220], fogK: .036, light: .92, spawn: [5, 6, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 3; y < 32; y += 8) for (let x = 3; x < 32; x += 8) { for (const z of [.6, .78]) c.tube([[x - .05, y, z], [x - .05, y + 5, z]], .035, T.plain, [150, 160, 170], 30); if ((x + y) % 16 === 6) { solid(x - .02, y + 2, x + .02, y + 2.8, 0, .7, p.P([120, 130, 140])); } lathe(x + 1.5, y + 2.5, 0, [[.16, 0], [.16, .012], [.01, .014]], T.plain, [60, 60, 66], 10, 20); }
      BOX(12.5, 11.02, 13.6, 11.04, .42, .62, p.P([240, 232, 200])); for (let i = 0; i < 4; i++) BOX(12.7 + i * .2, 11.03, 12.8 + i * .2, 11.05, .24, .34, p.P([200, 60, 50]));
      bkGate(c, p, 13, 11.2, 'food', ['Level 24 η'], 'door', [200, 150, 90]);
      bkGate(c, p, 21, 20, 'net', ['Level 249 η'], 'stair', [110, 116, 120]);
      bkGate(c, p, 5, 20, 'fence', ['Level -620 η', 'Level 24 η'], 'ring', [180, 200, 220]);
      c.use(28, 12, 'pipe');
    } });
}
