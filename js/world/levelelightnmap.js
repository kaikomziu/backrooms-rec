// ---------- Level Electric Light η（電灯の塔）の地形 ----------
// ・鉄の塔と、果てしない街灯の階層。色によって意味が違う。
function buildLevelelightn(seed) {
  const T = bkSet('yel', [(x, y) => [90, 96, 110]], [(x, y, a) => a(x, y) > .25 ? [60, 62, 72] : [46, 48, 58]], [4, 4, 8]);
  return bkWorld({ name: 'levelelightn', seed: seed + 8981, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: () => 0, sky: [2, 2, 6], skyLow: [26, 28, 44], ambient: .6, fog: [18, 20, 34], fogK: .03, light: .82, lightPower: 1.7, spawn: [16, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 3; y < 32; y += 5) for (let x = 3; x < 32; x += 5) { if (Math.hypot(x - 16, y - 12) < 5) continue; const col = (x + y) % 30 === 6 ? [255, 60, 50] : (x * y) % 7 === 1 ? [90, 150, 255] : [255, 244, 210]; p.lamp(x, y, col, 1.5); p.glow(x - .6, y - .6, x + .6, y + .6, .001, .004, col.map(v => v * .5), .35); }
      const leg = (z) => 2.4 * (1 - z / 7.5); for (let k = 0; k < 10; k++) { const z0 = k * .7, z1 = z0 + .7, a = leg(z0), b = leg(z1); for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.tube([[16 + sx * a, 12 + sy * a, z0], [16 + sx * b, 12 + sy * b, z1]], .06, T.plain, [170, 178, 196], 70); c.tube([[16 + sx * a, 12 + sy * a, z0], [16 - sy * b, 12 + sx * b, z1]], .025, T.plain, [140, 148, 168], 70); } }
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) solid(16 + sx * 2.3 - .15, 12 + sy * 2.3 - .15, 16 + sx * 2.3 + .15, 12 + sy * 2.3 + .15, 0, .5, p.P([150, 156, 170]));
      BOX(22, 22, 22.5, 22.3, 0, .02, p.P([40, 40, 50])); p.glow(22.05, 22.05, 22.45, 22.25, .02, .03, [180, 220, 255], 1.6);
      bkGate(c, p, 22.25, 22.2, 'phone', ['Level 12'], 'hole', [120, 180, 220]);
      bkGate(c, p, 13, 18, 'blue', ['Level 34 η'], 'ring', [90, 150, 255]);
      bkGate(c, p, 9, 24, 'starhole', ['The star η'], 'hole', [220, 200, 90]);
      bkGate(c, p, 25, 25, 'round', ['Level 3.14 η'], 'hole', [120, 220, 200]);
      c.use(27, 16, 'red');
      c.use(16, 15.2, 'tower');
    } });
}
