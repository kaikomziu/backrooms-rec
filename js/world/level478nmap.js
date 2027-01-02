// ---------- Level 478 η（操られる住宅街）の地形 ----------
// ・日本の地方の住宅街。長く居ると、体が勝手に動く。
function buildLevel478n(seed) {
  const T = bkSet('y478', [(x, y) => [206, 198, 186]], [(x, y, a) => a(x, y) > .3 ? [112, 110, 112] : [98, 96, 100], (x, y, a) => a(x, y) > .2 ? [140, 130, 108] : [122, 112, 92]], [160, 150, 170]);
  return bkWorld({ name: 'level478n', seed: seed + 5663, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 16 < 4 || y % 16 < 4 ? 0 : 1, sky: [140, 166, 206], skyLow: [238, 206, 180], ambient: .76, fog: [196, 178, 176], fogK: .028, light: .9, spawn: [2, 14, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const by of [0, 16]) for (const bx of [0, 16]) { const x = bx + 5.5, y = by + 5.5; for (const [a, b, k] of [[0, 0, 0], [5.4, 0, 1], [0, 5.6, 2], [5.4, 5.6, 0]]) c.house(x + a, y + b, x + a + 4, y + b + 3.4, .8 + Q() * .4, T.walls[0], [[212, 204, 192], [170, 180, 186], [190, 160, 132]][k], [78, 80, 94], Q() < .3 ? .3 : 0, 38);
        p.post(bx + 4.4, by + 4.4, 2.2, [110, 100, 88]); c.tube([[bx + 4.4, by, 2.1], [bx + 4.4, by + 16, 2.1]], .006, T.plain, [36, 36, 40], 36); p.post(bx + 3.6, by + 8, .8, [150, 150, 156], .05); lathe(bx + 3.6, by + 8, .8, [[.02, 0], [.22, .02], [.22, .24], [.02, .26]], T.plain, [200, 60, 50], 12, 30);
        for (let i = 0; i < 5; i++) BOX(bx + 1.2, by + 10 + i * .18, bx + 2.8, by + 10.08 + i * .18, .001, .006, p.P([232, 232, 228])); }
      solid(9, 20.6, 9.7, 21.1, 0, .8, p.P([190, 60, 60])); p.glow(9.05, 21.1, 9.65, 21.12, .36, .7, [200, 230, 255], 1);
      bkGate(c, p, 20, 10, 'candy', ['Level 56 η'], 'door', [150, 100, 60]);
      bkGate(c, p, 12, 20, 'floor', ['Level 1444 η'], 'hole', [120, 90, 60]);
      bkGate(c, p, 9.35, 21.2, 'vend', ['Level 483 η'], 'hole', [190, 60, 60]);
      bkGate(c, p, 26, 2, 'highway', ['Level 2013 η', 'Level 56 η', 'Level 1444 η'], 'ring', [255, 200, 120]);
      c.use(3.6, 8.5, 'sign');
    } });
}
