// ---------- Level 0.89 η（壊れたロビー）の地形 ----------
// ・ロビーによく似ているが、あちこちが壊れたまま直らない。機械油の匂い。
function buildLevel089n(seed) {
  const T = bkSet('z089n', [(x, y) => x % 10 < 2 ? [156, 140, 74] : [176, 160, 88], (x, y, a) => a(x, y) > 0.02 ? [34, 30, 28] : [150, 136, 78]], [(x, y, a) => a(x, y) > 0.05 ? [60, 52, 40] : [132, 118, 74]], [170, 160, 110]);
  return bkWorld({ name: 'level089n', seed: seed + 5649, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.5, fog: [80, 72, 44], fogK: 0.06, light: 0.72, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 70; i++) { const x = Q() * 30 + 1, y = Q() * 30 + 1; if (Math.abs(x - 12.5) < 2 && Math.abs(y - 12.5) < 2) continue; BOX(x, y, x + .1 + Q() * .4, y + .1 + Q() * .3, 0, .03 + Q() * .12, p.P(Q() < .5 ? [150, 136, 80] : [62, 56, 48])); }
      bkGate(c, p, 12.5, 2.5, 'eyes', ['Level 0 η'], 'hole', [150, 130, 80]);
      bkGate(c, p, 20.5, 18.5, 'wall', ['Level 0.1', 'Level 0.2', 'Level 0.6η'], 'ring', [255, 180, 90]);
      c.use(9.5, 9.5, 'hole');
    } });
}
