// ---------- Level 203 η（炬燵の中）の地形 ----------
// ・橙の光の、布と支柱の通路。ひどく暑い。
function buildLevel203n(seed) {
  const T = bkSet('y203', [(x, y, a, b) => a(x, y) + b(x, y) > .2 ? [190, 70, 40] : [160, 50, 30]], [(x, y, a) => a(x, y) > .2 ? [150, 60, 40] : [128, 48, 34], (x, y) => [60, 130, 70]], [130, 40, 24]);
  return bkWorld({ name: 'level203n', seed: seed + 5565, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.hypot(x - 22, y - 22) < 2.5 ? 1 : 0, wall: (x, y) => { const a = x % 8, b = y % 8; return a < 2 && b < 2 ? 0 : (a === 0 && (y / 8 | 0) % 2 === 0 && b !== 4 && b !== 5) ? 0 : -1; }, lamps: [[4, 4], [12, 12], [20, 4], [28, 20], [4, 20], [20, 20], [12, 28], [28, 28]], ambient: .74, fog: [170, 60, 24], fogK: .05, light: .9, spawn: [4, 6, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 4; y < 32; y += 8) for (let x = 4; x < 32; x += 8) { p.glow(x - .35, y - .35, x + .35, y + .35, .92, .98, [255, 120, 40], 2); for (let i = 0; i < 5; i++) { const a = x + Q() * 3 - 1.5, b = y + Q() * 3 - 1.5; BOX(a, b, a + .3 + Q() * .6, b + .2 + Q() * .4, 0, .03 + Q() * .09, p.P([[170, 80, 50], [200, 150, 90], [130, 60, 70]][Q() * 3 | 0])); } }
      for (let y = 6; y < 32; y += 8) for (let x = 2; x < 32; x += 8) p.post(x + 4, y, 1, [110, 70, 40], .22);
      bkGate(c, p, 22, 22, 'rug', ['Level 117 η'], 'hole', [90, 200, 110]);
      bkGate(c, p, 12, 12, 'melt', ['Level ZH 336', 'Level 336 η'], 'ring', [255, 150, 60]);
      bkGate(c, p, 28, 4, 'crawl', ['Level 204 η'], 'door', [160, 60, 40]);
      c.use(20, 4, 'water');
    } });
}
