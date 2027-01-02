// ---------- Level 24 η（氷菓子の洞窟）の地形 ----------
// ・氷菓子の壁と、色のついた液体の流れる極寒の洞窟。水はアーモンドウォーター。
function buildLevel24n(seed) {
  const T = bkSet('z24', [(x, y, a, b) => a(x, y) + b(x, y) > .25 ? [150, 210, 250] : [60, 140, 220]], [(x, y, a) => a(x, y) > .3 ? [190, 230, 250] : [120, 180, 230], (x, y) => [240, 130, 170], (x, y) => [250, 210, 90], (x, y) => [120, 230, 190]], [40, 100, 180]);
  return bkWorld({ name: 'level24n', seed: seed + 5236, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.abs(y - 16 - Math.sin(x / 32 * 12.566) * 3) < 1 ? 1 + (x / 8 | 0) % 3 : 0, wall: (x, y) => { const v = Math.sin(x / 32 * 18.85 + Math.sin(y / 32 * 12.566) * 2) + Math.sin(y / 32 * 25.13 + Math.cos(x / 32 * 6.283) * 2); return v > 1.05 && Math.hypot(x - 16, y - 16) > 3 ? 0 : -1; }, ambient: .66, fog: [40, 100, 180], fogK: .045, light: .9, spawn: [16, 19, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 130; i++) { const x = Q() * 31 + .4, y = Q() * 31 + .4; if (Math.hypot(x - 16, y - 16) < 3.5) continue; const h = .1 + Q() * .35; if (Q() < .5) lathe(x, y, 1 - h, [[.005, 0], [.07, h * .7], [.12, h]], T.plain, [190, 232, 255], 6, 22); else lathe(x, y, 0, [[.09, 0], [.05, h * .5], [.005, h * .8]], T.plain, [210, 240, 255], 6, 22); }
      for (const [x, y, col, id] of [[12, 16, [150, 150, 160], 'metal'], [20, 16, [30, 30, 36], 'black'], [16, 12, [130, 124, 110], 'stone']]) { solid(x - .35, y - .06, x + .35, y + .06, 0, .84, p.P(col)); p.glow(x + .18, y + .06, x + .24, y + .08, .38, .42, [240, 220, 140], 1.4); c.use(x, y + .45, id); }
      p.glow(14, 20.6, 14.08, 20.68, 0, .8, [140, 255, 230], 2); p.glow(15, 20.6, 15.08, 20.68, 0, .8, [140, 255, 230], 2); p.glow(14, 20.6, 15.08, 20.68, .8, .88, [140, 255, 230], 2); c.use(14.5, 21.1, 'portal');
      c.use(18.5, 20, 'spring'); p.glow(18.2, 19.4, 18.8, 19.6, .001, .02, [255, 226, 150], 1.4);
    } });
}
