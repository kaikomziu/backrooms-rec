// ---------- Level 364 η（19時の裏路地）の地形 ----------
// ・いつまでも19時の一本道の裏路地。扉には入らないほうがいい。
function buildLevel364n(seed) {
  const T = bkSet('y364', [(x, y) => x % 64 < 3 || y % 128 < 4 ? [52, 40, 40] : [96, 78, 72]], [(x, y, a) => a(x, y) > .3 ? [80, 72, 76] : [62, 56, 62]], [40, 34, 54]);
  return bkWorld({ name: 'level364n', seed: seed + 5621, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: () => 0, wall: (x, y) => x % 8 > 2 && y % 16 > 1 ? 0 : -1, sky: [28, 28, 54], skyLow: [104, 70, 76], ambient: .58, fog: [44, 34, 44], fogK: .044, light: .84, lightPower: 1.7, spawn: [1.5, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let sx = 0; sx < 32; sx += 8) for (let y = 2; y < 32; y += 5) { solid(sx, y, sx + .25, y + .8, 0, .34, p.P([110, 100, 90])); BOX(sx + 2.96, y + 1.2, sx + 3, y + 1.9, 0, .8, p.P([70, 50, 46])); c.tube([[sx + .04, y + 2.6, 0], [sx + .04, y + 2.6, 1.3]], .04, T.plain, [110, 96, 90], 24); if (y % 10 === 2) p.glow(sx + 2.9, y + 3, sx + 3, y + 3.12, .82, .9, [255, 180, 100], 2); }
      p.glow(9.4, 10, 9.6, 10.02, .6, .8, [255, 250, 200], 2.2); for (const d of [9.44, 9.54]) p.glow(d, 10.02, d + .02, 10.03, .72, .74, [20, 10, 10], .1); p.glow(9.44, 10.02, 9.56, 10.03, .65, .665, [20, 10, 10], .1);
      bkGate(c, p, 1.5, 2.6, 'corner', ['Level 365 η'], 'ring', [120, 90, 100]);
      bkGate(c, p, 9.5, 14, 'woman', ['Level !', 'Level 254 η'], 'door', [110, 60, 60]);
      c.use(17.5, 20, 'camera');
    } });
}
