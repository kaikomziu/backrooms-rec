// ---------- Level 45 η（無限のお化け屋敷）の地形 ----------
// ・教室の飾りつけ、暗い日本家屋、病院、団地が続くお化け屋敷。
function buildLevel45n(seed) {
  const T = bkSet('z45', [(x, y) => x % 32 < 3 ? [50, 36, 26] : [92, 66, 44]], [bkPlank([84, 60, 40]), (x, y, a) => a(x, y) > .25 ? [80, 72, 60] : [62, 56, 48]], [30, 22, 18]);
  return bkWorld({ name: 'level45n', seed: seed + 5257, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x > 16 ? 1 : 0, wall: (x, y) => { const a = x % 8, b = y % 8; if (!a) return (y % 16 < 8 ? b >= 5 : b <= 2) && b ? -1 : 0; if (!b) return (x % 16 < 8 ? a <= 2 : a >= 5) ? -1 : 0; return -1; }, lamps: [[4, 4], [20, 12], [12, 20], [28, 28]], ambient: 0.6, fog: [16, 10, 8], fogK: 0.046, light: 0.86, lightPower: 1.9, spawn: [3, 4, 0],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let ry = 0; ry < 4; ry++) for (let rx = 0; rx < 4; rx++) { const x = rx * 8 + 1, y = ry * 8 + 1, k = (rx + ry) % 4;
        if (k === 0) { for (const [a, b] of [[3, 2], [5, 2], [3, 4.4], [5, 4.4]]) p.table(x + a, y + b, [150, 118, 80], .6, .45); BOX(x + 2, y, x + 5, y + .03, .3, .72, p.P([30, 60, 46])); }
        if (k === 1) { for (let i = 0; i < 5; i++) { BOX(x + 1 + i, y, x + 1.06 + i, y + .05, 0, 1, p.P([60, 42, 30])); BOX(x + 1.1 + i, y, x + 1.9 + i, y + .02, .12, .82, p.P([190, 180, 156])); } for (let i = 0; i < 6; i++) p.glow(x + 2 + Q() * 3, y + 2 + Q() * 3, x + 2.05 + Q() * 3, y + 2.05 + Q() * 3, .6 + Q() * .3, .68 + Q() * .3, [120, 220, 255], 1.6); }
        if (k === 2) { p.bed(x + 4.8, y + .3, [120, 140, 150]); p.post(x + 4.4, y + .6, .7, [180, 182, 188], .04); BOX(x + 2, y + .02, x + 2.5, y + .05, .1, .7, p.P([200, 196, 186])); }
        if (k === 3) { for (let i = 0; i < 3; i++) { solid(x + 1.4 + i * 1.6, y + .02, x + 2.2 + i * 1.6, y + .1, 0, .76, p.P([96, 110, 100])); p.glow(x + 1.7 + i * 1.6, y + .1, x + 1.86 + i * 1.6, y + .12, .6, .66, [255, 120, 60], .6); } }
        if ((rx * 3 + ry) % 5 === 1) for (let i = 0; i < 9; i++) p.post(x + 5.9 + (i % 3) * .06, y + 5.9 + (i / 3 | 0) * .06, .4 + Q() * .3, [236, 234, 228], .025); }
      const gx = 13.4, gy = 11.6; lathe(gx, gy, .06, [[.17, 0], [.1, .3], [.07, .42]], T.plain, [236, 238, 240], 9, 20); lathe(gx, gy, .46, [[.03, 0], [.09, .06], [.08, .14], [.01, .17]], T.plain, [20, 18, 18], 9, 20); solid(gx - .12, gy - .12, gx + .12, gy + .12, 0, .02, p.P([20, 16, 14]));
      bkExit(c, 30, 20, 'deep', ['Level 44 η', 'Level 48 η', 'Level 61 η']); c.door(20, 25.02, [60, 110, 80], 'exit', null, 1); c.use(13.4, 12.4, 'ghost'); c.use(2.4, 2.4, 'card');
    } });
}
