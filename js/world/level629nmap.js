// ---------- Level 629 η（森の舗装路）の地形 ----------
// ・秋の曇り空。森を抜ける道と、警報の装置。
function buildLevel629n(seed) {
  const T = bkSet('y629', [(x, y) => [120, 124, 120]], [(x, y, a) => a(x, y) > .3 ? [118, 118, 120] : [100, 100, 104], (x, y, a, b) => a(x, y) + b(x, y) > .2 ? [128, 126, 62] : [96, 104, 52]], [150, 160, 170]);
  return bkWorld({ name: 'level629n', seed: seed + 5649, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: x => x > 13 && x < 19 ? 0 : 1, sky: [160, 172, 186], skyLow: [208, 212, 212], ambient: .72, fog: [170, 176, 172], fogK: .034, light: .86, spawn: [16, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 1; y < 31; y += 2.4) { BOX(15.95, y, 16.05, y + 1.2, .001, .006, p.P([230, 226, 200])); p.post(12.2, y, .7, [120, 120, 124], .05); } for (const z of [.4, .6]) c.tube([[12.2, 0, z], [12.2, 32, z]], .008, T.plain, [90, 90, 94], 36);
      for (let i = 0; i < 200; i++) { const x = Q() < .5 ? Q() * 10.5 + .3 : 21 + Q() * 10.5, y = Q() * 31; p.tree(x, y, 1.5 + Q(), [[70, 100, 56], [120, 110, 50], [60, 88, 50]][Q() * 3 | 0], .55); }
      p.post(20, 12, 2.4, [150, 150, 156], .14); for (const d of [-.3, .12]) lathe(20 + d + .09, 12, 2.4, [[.04, 0], [.22, .1], [.22, .16], [.03, .2]], T.plain, [200, 180, 60], 10, 40); BOX(19.4, 5.96, 20.6, 6.04, .5, .8, p.P([230, 200, 60])); p.post(19.5, 6, .5, [120, 120, 124], .05); solid(13.2, 18, 14, 18.4, 0, .18, p.P([120, 90, 62]));
      bkGate(c, p, 16, 2.4, 'dusk', ['Level 419 η', 'Level 83 η'], 'ring', [255, 150, 90]);
      bkGate(c, p, 20, 6.2, 'sign', ['Level 114 η'], 'hole', [230, 200, 60]);
      bkGate(c, p, 20, 13, 'siren', ['Level 218 η'], 'hole', [200, 180, 60]);
      bkGate(c, p, 19, 16, 'alarm', ['Level 338 η', 'Level 39 η', 'Level 36 η'], 'ring', [255, 90, 60]);
      c.use(13.6, 19, 'bench');
    } });
}
