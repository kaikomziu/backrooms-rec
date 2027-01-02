// ---------- Level 665 η（遊歩道の鍾乳洞）の地形 ----------
// ・歩道と手すりと照明のある、寒くて湿った鍾乳洞。地底湖がある。
function buildLevel665n(seed) {
  const T = bkSet('y665', [(x, y, a, b) => a(x, y) + b(x, y) > .25 ? [146, 130, 96] : [106, 94, 70]], [(x, y, a) => a(x, y) > .25 ? [124, 112, 90] : [104, 94, 76], bkTile([150, 146, 136], [118, 114, 106], 32), (x, y, a, b) => a(x, y) + b(x, y) > .3 ? [80, 170, 170] : [34, 110, 130]], [50, 44, 32]);
  return bkWorld({ name: 'level665n', seed: seed + 5649, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.abs(x - 16) < 2 ? 1 : Math.hypot(x - 24, y - 14) < 5 ? 2 : 0, wall: (x, y) => { const v = Math.sin(x / 32 * 18.85 + Math.sin(y / 32 * 12.566) * 2) + Math.sin(y / 32 * 18.85 + Math.cos(x / 32 * 6.283) * 2); return v > 1.2 && Math.abs(x - 16) > 3 && Math.abs(y - 21) > 1.5 && Math.hypot(x - 9.4, y - 21) > 3 && Math.hypot(x - 24, y - 14) > 6 ? 0 : -1; }, ambient: .62, fog: [50, 42, 26], fogK: .045, light: .86, lightPower: 1.7, spawn: [16, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 1; y < 32; y += 1.4) for (const x of [13.9, 18.1]) { if ((x > 16 && y > 11 && y < 18) || (x < 16 && y > 19 && y < 22)) continue; p.post(x, y, .36, [170, 150, 110], .05); solid(x - .02, y, x + .02, y + 1.4, .34, .37, p.P([170, 150, 110])); }
      for (let y = 4; y < 32; y += 8) p.lamp(13.5, y, [255, 210, 130], .7);
      for (let i = 0; i < 160; i++) { const x = Q() * 31 + .4, y = Q() * 31 + .4; if (Math.abs(x - 16) < 2.6) continue; const h = .1 + Q() * .3; if (Q() < .6) lathe(x, y, 1 - h, [[.004, 0], [.05, h * .6], [.11, h]], T.walls[0], [190, 172, 130], 6, 22); else lathe(x, y, 0, [[.1, 0], [.05, h * .6], [.005, h]], T.walls[0], [180, 162, 120], 6, 22); }
      for (const [x, y] of [[9, 20], [10, 21.4], [8.4, 22]]) { p.post(x, y, .2, [60, 110, 50], .04); lathe(x, y, .18, [[.02, 0], [.14, .08], [.01, .2]], T.plain, [70, 140, 60], 7, 20); }
      bkGate(c, p, 20.6, 14, 'lake', ['Level 81 η', 'Level 178 η', 'Level 906 η'], 'hole', [40, 160, 170]);
      bkGate(c, p, 9.4, 21, 'burn', ['Level 995 η'], 'hole', [200, 120, 50]);
      bkGate(c, p, 16, 2, 'grey', ['Level 666 η'], 'door', [110, 110, 112]);
      bkGate(c, p, 27.4, 16, 'bottom', ['The Void'], 'hole', [10, 10, 20]);
      c.use(18.5, 12, 'water');
    } });
}
