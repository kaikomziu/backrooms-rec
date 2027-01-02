// ---------- Level 676 η（古書店）の地形 ----------
// ・通路に畳の敷かれた、入り組んだ古い書店。
function buildLevel676n(seed) {
  const T = bkSet('y676', [(x, y) => x % 64 < 4 ? [80, 52, 32] : [150, 108, 70]], [bkTile([170, 168, 108], [96, 84, 50], 64), bkPlank([120, 84, 54])], [110, 80, 54]);
  return bkWorld({ name: 'level676n', seed: seed + 5663, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: x => x % 6 > 1 && x % 6 < 5 ? 0 : 1, lamps: [[3, 3], [9, 9], [15, 3], [21, 9], [27, 3], [3, 19], [15, 25], [27, 19], [9, 27], [21, 27]], ambient: .7, fog: [96, 66, 40], fogK: .04, light: .86, spawn: [3, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const book = [[150, 50, 50], [50, 70, 120], [90, 120, 80], [196, 176, 130], [90, 60, 40], [220, 210, 190]]; for (let x = 6; x < 32; x += 6) for (const y of [2, 10, 18, 25]) { solid(x - .3, y, x + .3, y + 5, 0, .94, p.P([110, 74, 46])); for (const s of [-.32, .3]) for (const z of [.06, .3, .54, .76]) for (let i = 0; i < 4.8; i += .2) BOX(x + s, y + .1 + i, x + s + .02, y + .26 + i, z, z + .12 + Q() * .07, p.P(book[Q() * book.length | 0])); }
      for (let x = 3; x < 32; x += 6) for (const y of [8, 23]) { BOX(x - .34, y, x + .34, y + .05, .7, .92, p.P([230, 220, 190])); BOX(x - .06, y + .05, x + .06, y + .06, .74, .88, p.P([30, 26, 22])); }
      solid(13.6, 29, 16.4, 29.6, 0, .34, p.P([130, 92, 58])); c.person(15, 30.2, [70, 60, 50], T.plain);
      bkGate(c, p, 3, 2, 'page', ['Level 11.111 η', 'Level 420 η', 'Level 901 η', 'Level 28 η', 'Level 4 η'], 'ring', [255, 230, 170]);
      bkGate(c, p, 15, 28, 'close', ['Level 26 η'], 'door', [110, 74, 46]);
      bkGate(c, p, 27, 16, 'shelf', ['Level 1986 η'], 'hole', [110, 74, 46]);
      bkGate(c, p, 21, 16, 'yowa', ['Level -24 η'], 'door', [40, 40, 90]);
      c.use(15, 30.8, 'owner');
      c.use(9, 15, 'book');
    } });
}
