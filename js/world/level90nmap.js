// ---------- Level 90 η（改修工事）の地形 ----------
// ・下へ無限に伸びる、改修中の高層ビル。屋上にはクレーン。
function buildLevel90n(seed) {
  const T = bkSet('y90', [(x, y) => (x + y) % 40 < 20 ? [216, 176, 50] : [56, 54, 52], (x, y) => x % 32 < 2 || y % 32 < 2 ? [120, 122, 126] : [168, 168, 170]], [(x, y, a) => a(x, y) > .2 ? [150, 146, 140] : [128, 126, 122], (x, y) => x % 16 < 2 ? [60, 62, 66] : [130, 134, 140]], [90, 150, 230]);
  return bkWorld({ name: 'level90n', seed: seed + 5257, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 11 < 2 ? 1 : 0, sky: [50, 110, 214], skyLow: [196, 220, 246], ambient: .86, fog: [180, 208, 240], fogK: .014, light: .98, spawn: [6, 29, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y, w] of [[2, 22, 2.2], [9, 25, 1.4], [2, 14, 1.6], [10, 17, 2]]) { solid(x, y, x + w, y + 1, 0, .7, p.P([150, 152, 158])); BOX(x - .05, y - .05, x + w + .05, y + 1.05, .7, .76, p.P([90, 92, 96])); } for (let x = 0; x < 32; x += 1.6) { p.post(x, .6, .5, [220, 180, 50], .06); BOX(x, .58, x + 1.6, .62, .44, .5, p.P([220, 180, 50])); }
      const crane = (x, y, h, a) => { for (const [dx, dy] of [[0, 0], [.4, 0], [0, .4], [.4, .4]]) p.post(x + dx, y + dy, h, [180, 60, 44], .05); for (let z = .4; z < h; z += .5) BOX(x - .02, y - .02, x + .42, y + .02, z, z + .03, p.P([180, 60, 44])); c.tube([[x + .2, y + .2, h], [x + .2 + Math.cos(a) * 4, y + .2 + Math.sin(a) * 4, h + 1.2]], .06, T.plain, [196, 70, 50], 60); };
      crane(8, 5, 3.4, -.4); crane(24, 10, 4.2, 2.6); crane(16, 22, 2.8, .9);
      for (let x = 20; x <= 28; x += 2) for (const y of [24, 27]) p.post(x, y, 1.7, [150, 154, 160], .06); for (const z of [.8, 1.6]) BOX(19.8, 23.8, 28.2, 27.2, z, z + .05, p.P([150, 120, 80]));
      for (let i = 0; i < 46; i++) { const x = Q() * 31, y = Q() * 31; if (Math.abs(x - 6) < 2) continue; BOX(x, y, x + .3 + Q() * .5, y + .06, 0, .05, p.P([[150, 110, 70], [110, 114, 120], [200, 150, 60]][Q() * 3 | 0])); }
      for (const [x, y] of [[3, 8], [29, 4], [12, 17]]) { p.post(x, y, .7, [90, 94, 100], .06); p.glow(x - .06, y - .06, x + .06, y + .06, .7, .82, [255, 140, 30], 2.2); }
      bkGate(c, p, 14, 12, 'mat', ['Level 20'], 'hole', [150, 110, 70]);
      bkGate(c, p, 12.6, 26, 'cool', ['Level 55'], 'hole', [70, 130, 190]);
      bkGate(c, p, 2.5, 2, 'lift', ['Level 8 η'], 'door', [160, 164, 170]);
      bkGate(c, p, 27, 2, 'rest', ['Level 6.1 η'], 'door', [170, 80, 60]);
      bkGate(c, p, 30, 20, 'park', ['Level 503 η'], 'ring', [255, 220, 100]);
      bkGate(c, p, 22, 25.5, 'board', ['The Void', 'Level 11'], 'hole', [120, 90, 60]);
      c.use(6, 2, 'edge');
      c.use(12, 26.8, 'tea');
    } });
}
