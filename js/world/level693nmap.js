// ---------- Level 693 η（蝕の夜の街）の地形 ----------
// ・いつまでも夜の、日本の街。空に蝕の天体がある。
function buildLevel693n(seed) {
  const T = bkSet('y693', [(x, y) => x % 64 < 3 ? [60, 50, 44] : [128, 110, 96]], [(x, y, a) => a(x, y) > .3 ? [96, 100, 110] : [78, 82, 92], bkTile([120, 118, 122], [90, 88, 94], 32)], [20, 22, 40]);
  return bkWorld({ name: 'level693n', seed: seed + 5656, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: x => x > 13 && x < 19 ? 0 : 1, sky: [12, 14, 34], skyLow: [44, 44, 72], ambient: .6, fog: [34, 36, 58], fogK: .036, light: .84, lightPower: 1.6, spawn: [16, 24, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x0, x1, f] of [[8, 12.4, 1], [19.6, 24, -1]]) for (let y = .5, i = 0; y < 30; y += 4, i++) { const h = 1.2 + Q() * .8; c.house(x0, y, x1, y + 3.6, h, T.walls[0], [[120, 96, 84], [96, 100, 112], [140, 120, 100]][i % 3], [40, 40, 50], 0, 38); const face = f > 0 ? x1 : x0; for (let k = 0; k < 5; k++) p.glow(Math.min(face, face + f * .04), y + .3 + k * .62, Math.max(face, face + f * .04), y + .8 + k * .62, .04, .5, [60, 40, 30], .4); p.glow(Math.min(face, face + f * .18), y + 1.4, Math.max(face, face + f * .18), y + 1.6, .6, .74, [255, 190, 110], 1.6); }
      for (let y = 3; y < 32; y += 7) p.lamp(13.1, y, [200, 220, 255], 1.6);
      lathe(16, 3, 2.6, [[.02, 0], [.5, .15], [.68, .6], [.5, 1.05], [.02, 1.2]], T.plain, [8, 8, 12], 16, 70); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; p.glow(16 + Math.cos(a) * .78 - .05, 3, 16 + Math.cos(a) * .78 + .05, 3.04, 3.2 + Math.sin(a) * .78, 3.28 + Math.sin(a) * .78, [255, 214, 140], 2.4, 70); }
      bkGate(c, p, 13.2, 16, 'clock', ['Level 339 η', 'Level 5 η'], 'ring', [255, 210, 130]);
      bkGate(c, p, 16, 30.4, 'tunnel', ['Level 4049 η'], 'door', [40, 40, 50]);
      bkGate(c, p, 18.8, 10, 'sleep', ['Level 629 η', 'Level -7596 η', 'Level Growth η'], 'hole', [120, 90, 120]);
      c.use(16, 14, 'sky');
    } });
}
