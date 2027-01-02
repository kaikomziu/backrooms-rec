// ---------- Level 888 η（終わらない縁日）の地形 ----------
// ・夏の夜の縁日。無人の屋台が並び、会場ごとゆっくり動いている。
function buildLevel888n(seed) {
  const T = bkSet('y888', [(x, y) => x % 32 < 16 ? [200, 50, 50] : [240, 230, 210]], [(x, y, a) => a(x, y) > .3 ? [96, 90, 92] : [76, 72, 76], (x, y, a) => a(x, y) > .2 ? [96, 84, 62] : [80, 70, 52]], [20, 18, 34]);
  return bkWorld({ name: 'level888n', seed: seed + 5698, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: x => x > 12 && x < 20 ? 0 : 1, sky: [10, 12, 30], skyLow: [60, 36, 40], ambient: .62, fog: [50, 30, 30], fogK: .034, light: .86, lightPower: 1.6, spawn: [16, 24, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const awn = [[230, 60, 60], [60, 110, 220], [240, 190, 50], [80, 180, 100]]; for (const [x0, f] of [[10.6, 1], [20, -1]]) for (let y = .5, i = 0; y < 31; y += 2.6, i++) { solid(x0, y, x0 + 1.4, y + 2, 0, .36, p.P([150, 110, 70])); for (const a of [0, 1.34]) for (const b of [0, 1.94]) BOX(x0 + a, y + b, x0 + a + .06, y + b + .06, .36, .96, p.P([200, 200, 190])); BOX(x0 - .2, y - .1, x0 + 1.6, y + 2.1, .96, 1.06, p.P(awn[(i + (f > 0 ? 0 : 2)) % 4])); const face = f > 0 ? x0 + 1.6 : x0 - .22; p.glow(face, y + .2, face + .02, y + 1.8, .86, .96, [255, 220, 160], 1.4); for (let k = 0; k < 6; k++) p.glow(x0 + .2 + Q() * .9, y + .2 + Q() * 1.5, x0 + .35 + Q() * .9, y + .35 + Q() * 1.5, .37, .46, awn[Q() * 4 | 0], .7); }
      for (let y = 0; y < 32; y += 1.1) { p.glow(12.5, y, 12.72, y + .22, 1.24, 1.54, [255, 90, 50], 1.8); p.glow(19.3, y + .5, 19.52, y + .72, 1.24, 1.54, [255, 190, 90], 1.8); }
      bkGate(c, p, 16, 4, 'dead', ['Level 42 η', 'Level 138', 'Level 500 η'], 'ring', [60, 60, 90]);
      bkGate(c, p, 25, 16, 'vanish', ['The Void'], 'ring', [30, 30, 50]);
      c.use(12.6, 20, 'stall');
      c.use(19.4, 12, 'food');
    } });
}
