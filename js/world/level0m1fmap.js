// ---------- Level 0.-1（赤い月の野原）の地形 ----------
// ・星空と赤い月の野原。遠くに、どこまでも高い石の塔。夜は明けない。
function buildLevel0m1f(seed) {
  const T = bkSet('z0m1f', [(x, y) => y % 16 < 2 || (x + (y / 16 | 0) * 16) % 32 < 2 ? [76, 70, 66] : [120, 112, 104], (x, y) => x % 6 < 2 ? [70, 52, 36] : [108, 82, 56]], [(x, y, a) => a(x, y) > 0.15 ? [42, 52, 36] : [54, 66, 46], (x, y, a) => a(x, y) > 0.15 ? [72, 60, 48] : [92, 78, 60]], [20, 20, 44]);
  return bkWorld({ name: 'level0m1f', seed: seed + 5908, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x >= 14 && x < 18 ? 1 : 0, sky: [8, 8, 30], skyLow: [44, 24, 40], ambient: .5, fog: [28, 18, 34], fogK: .04, light: .7, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      p.glow(22, -6, 24.5, -5.8, 2.6, 4.6, [235, 70, 50], 1.4); solid(14.6, 1, 17.4, 3.8, 0, 7, p.P([112, 104, 96])); c.house(10, 24, 12.6, 26.6, .8, T.walls[1], [108, 82, 56], [70, 52, 36], 0, 30); for (let i = 0; i < 40; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (x > 13 && x < 19) continue; p.glow(x, y, x + .04, y + .04, .05, .18, [120, 150, 90], .25); }
      bkGate(c, p, 12.5, 2.5, 'tower', ['Level 0.-1', 'Level 0 η'], 'door', [70, 64, 60]);
      c.use(9.5, 9.5, 'moon');
      c.use(17.5, 11.5, 'light');
    } });
}
