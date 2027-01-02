// ---------- Level -14 η（穏やかな枯れ森）の地形 ----------
// ・早朝の薄暗い枯れ森と、小さな滝。争う気持ちが消える。
function buildLevelm14n(seed) {
  const T = bkSet('ym14', [(x, y, a) => a(x, y) > .1 ? [110, 104, 96] : [86, 82, 76]], [(x, y, a, b) => b(x, y) > .1 ? [124, 104, 74] : [96, 86, 66], (x, y, a) => a(x, y) > .2 ? [150, 150, 148] : [130, 130, 130]], [160, 168, 180]);
  return bkWorld({ name: 'levelm14n', seed: seed + 5992, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.abs(x - 16 - Math.sin(y / 5.1) * 3) < 2 ? 1 : 0, sky: [168, 176, 188], skyLow: [208, 208, 210], ambient: .66, fog: [184, 188, 192], fogK: .055, light: .8, spawn: [16, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 80; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (Math.abs(x - 16) < 5.5) continue; const h = 1.2 + Q() * 1.6; p.post(x, y, h, [112, 102, 94], .1 + Q() * .08); for (let k = 0; k < 4; k++) { const a = Q() * 6.28, z = h * (.45 + k * .16); c.tube([[x, y, z], [x + Math.cos(a) * .6, y + Math.sin(a) * .6, z + .3 + Q() * .3]], .022, T.plain, [112, 102, 94], 24); } }
      for (let i = 0; i < 300; i++) { const x = Q() * 31, y = Q() * 31; BOX(x, y, x + .09, y + .05, 0, .012, p.P([150, 110, 60])); } p.crate(9, 16, .5); p.crate(23, 8, .4); c.house(5, 5, 8.5, 8, .75, T.walls[0], [126, 108, 88], [90, 84, 78], 0, 30);
      solid(27, 14, 30, 18, 0, 1.6, p.P([126, 128, 128])); for (let k = 0; k < 5; k++) p.glow(26.96, 15 + k * .3, 27, 15.2 + k * .3, .02, 1.6, [200, 220, 232], .5);
      bkGate(c, p, 16, 2, 'gravel', ['Level -14', 'Level -11 η', 'Level 0'], 'ring', [220, 224, 230]);
      bkGate(c, p, 24, 27, 'camp', ['Level 14 η'], 'ring', [140, 220, 140]);
      bkGate(c, p, 6.8, 8.4, 'ruin', ['Level 14', 'Level 14 (OLD)'], 'door', [130, 132, 128]);
      c.use(25.5, 16, 'fall');
      c.use(9.3, 16.9, 'box');
    } });
}
