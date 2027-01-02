// ---------- Level 221 η（海の見える島）の地形 ----------
// ・草の島から、薄い水色の海が水平線まで続く。小舟が一つ、止まっている。
function buildLevel221n(seed) {
  const T = bkSet('z221n', [(x, y) => [150, 190, 210]], [(x, y, a) => a(x, y) > 0.15 ? [86, 130, 70] : [104, 150, 82], (x, y) => [150, 206, 226]], [170, 215, 240]);
  return bkWorld({ name: 'level221n', seed: seed + 5565, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => Math.hypot(x % 32 - 16, y % 32 - 16) < 13.6 ? 0 : 1, sky: [150, 205, 244], skyLow: [232, 246, 252], ambient: .92, fog: [214, 236, 248], fogK: .012, light: 1, spawn: [16.5, 24.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      BOX(15, 1, 17.6, 1.8, .02, .2, p.P([214, 206, 190])); BOX(16.2, 1.35, 16.28, 1.43, .2, 1, p.P([120, 100, 80])); for (const [x, y] of [[8, 20], [24, 9], [25, 25]]) p.tree(x, y, 1.6, [96, 150, 80], .5); for (let i = 0; i < 40; i++) { const x = 5 + Q() * 22, y = 5 + Q() * 22; BOX(x, y, x + .05, y + .05, 0, .1, p.P([128, 176, 96])); }
      bkGate(c, p, 12.5, 2.5, 'down', ['Level 222 η'], 'hole', [110, 190, 90]);
      bkGate(c, p, 20.5, 18.5, 'back', ['Level 7'], 'ring', [180, 225, 245]);
      c.use(9.5, 9.5, 'boat');
    } });
}
