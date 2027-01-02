// ---------- Level 117 η（最後に居た場所の気候）の地形 ----------
// ・ここへ来る直前の場所の気候を映す、自然の広がり。
function buildLevel117n(seed) {
  const T = bkSet('y117', [(x, y) => [96, 104, 70]], [(x, y, a, b) => a(x, y) + b(x, y) > .15 ? [90, 140, 56] : [70, 116, 46], (x, y, a, b) => a(x, y) + b(x, y) > .25 ? [120, 170, 110] : [70, 124, 100], (x, y, a) => a(x, y) > .2 ? [134, 116, 84] : [116, 100, 72]], [150, 196, 230]);
  return bkWorld({ name: 'level117n', seed: seed + 5593, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.hypot(x - 10, y - 12) < 4 ? 1 : Math.abs(x - 18) < 1.4 ? 2 : 0, sky: [140, 190, 236], skyLow: [214, 232, 214], ambient: .8, fog: [180, 204, 170], fogK: .03, light: .92, spawn: [18, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 260; i++) { const x = 6 + Q() * 9, y = 8 + Q() * 9; if (Math.hypot(x - 10, y - 12) > 5) continue; BOX(x, y, x + .02, y + .02, 0, .14 + Q() * .2, p.P([110, 170, 60])); }
      for (let i = 0; i < 110; i++) { const x = Q() * 31, y = Q() * 31; if (Math.hypot(x - 10, y - 12) < 5.5 || Math.abs(x - 18) < 2.2) continue; p.tree(x, y, 1.4 + Q() * 1.2, [46, 92 + Q() * 40, 44], .62); }
      lathe(10, 12, 0, [[.2, 0], [.26, .16], [.16, .3], [.06, .34]], T.plain, [120, 140, 160], 9, 30); c.tube([[10, 12, .3], [10.1, 12, .52], [10.28, 12, .54]], .03, T.plain, [120, 140, 160], 30); for (const d of [-.07, .07]) p.post(10 + d, 12, .02, [90, 80, 60], .02);
      for (const [x, y] of [[24, 20], [24.5, 20.6], [23.7, 20.9]]) { p.post(x, y, .16, [230, 220, 200], .07); lathe(x, y, .14, [[.02, 0], [.14, .02], [.08, .09], [.01, .11]], T.plain, [190, 70, 50], 9, 20); }
      bkGate(c, p, 27, 5, 'fog', ['Level -667 η'], 'ring', [220, 228, 232]);
      bkGate(c, p, 18, 2.4, 'nature', ['Level 16 η', 'Level 3645 η', 'Level 543 η'], 'ring', [180, 230, 150]);
      bkGate(c, p, 12.5, 14, 'note', ['Level 555 η'], 'hole', [220, 210, 180]);
      c.use(10, 13, 'bird');
      c.use(24, 21.6, 'kinoko');
    } });
}
