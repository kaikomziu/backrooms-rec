// ---------- Level 68 η（果てない果樹園）の地形 ----------
// ・地中海のような果樹園と石垣の小屋。夜は霧で危うくなる。
function buildLevel68n(seed) {
  const T = bkSet('y68', [(x, y, a, b) => x % 30 < 3 || y % 22 < 3 ? [150, 144, 128] : a(x, y) > .1 ? [200, 192, 172] : [182, 174, 154]], [(x, y, a, b) => b(x, y) > .15 ? [166, 150, 112] : [142, 128, 92], (x, y, a) => a(x, y) > .2 ? [214, 200, 170] : [196, 182, 150]], [110, 170, 240]);
  return bkWorld({ name: 'level68n', seed: seed + 5292, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x > 14 && x < 18 ? 1 : 0, sky: [80, 146, 232], skyLow: [214, 232, 248], ambient: .88, fog: [204, 220, 236], fogK: .018, light: 1, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const FR = [[130, 60, 130], [240, 150, 40], [232, 214, 60], [240, 130, 130]]; for (let y = 3; y < 31; y += 4) for (let x = 3; x < 31; x += 4) { if (x > 12 && x < 20) continue; p.tree(x, y, 1.15, [86, 120, 70], .6); const col = FR[(y / 4 | 0) % 4]; for (let i = 0; i < 9; i++) { const a = Q() * 6.28; p.glow(x + Math.cos(a) * .55, y + Math.sin(a) * .55, x + Math.cos(a) * .55 + .07, y + Math.sin(a) * .55 + .07, .55 + Q() * .35, .64 + Q() * .35, col, .25, 20); } }
      for (const x of [13, 18.7]) for (let y = 0; y < 32; y += 3.2) solid(x, y, x + .3, y + 2.2, 0, .26, { tex: T.walls[0].near });
      c.house(19.4, 12, 22.4, 15, .8, T.walls[0], [206, 198, 178], [180, 100, 70], 0, 40);
      bkGate(c, p, 5, 29, 'night', ['Level 17 η', 'Level 57 η', 'Level 995 η', 'Level 1079'], 'ring', [90, 110, 160]);
      bkGate(c, p, 21.6, 15.4, 'cellar', ['Level 66 η'], 'stair', [150, 144, 128]);
      bkGate(c, p, 27, 5, 'portal', ['Level 420 η'], 'ring', [200, 255, 220]);
      bkGate(c, p, 8, 13, 'clean', ['Level 420.1 η', 'Level -14 η'], 'door', [240, 240, 232]);
      c.use(7, 7.9, 'fruit');
      c.use(19.8, 15.4, 'dusk');
    } });
}
