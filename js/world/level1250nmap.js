// ---------- Level 1250 η（民ノ道駅）の地形 ----------
// ・改札と売店の並ぶ、にぎやかな駅の中。切符なしで改札を通らないこと。
function buildLevel1250n(seed) {
  const T = bkSet('z1250n', [(x, y) => x % 16 < 1 || y % 16 < 1 ? [190, 182, 166] : [232, 224, 206], (x, y) => y < 22 ? [180, 40, 40] : [110, 80, 56]], [(x, y) => x % 16 < 1 || y % 16 < 1 ? [146, 140, 130] : [176, 168, 156]], [218, 210, 196]);
  return bkWorld({ name: 'level1250n', seed: seed + 5922, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 16 === 0 && y % 8 > 4) || (y % 16 === 0 && x % 16 > 11) ? 1 : -1, floor: (x, y) => 0, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.72, fog: [190, 170, 140], fogK: 0.03, light: 0.92, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let x = 2; x < 10; x += 1.4) solid(x, 20, x + .35, 21.2, 0, .34, p.P([150, 160, 176])); for (const y of [3, 8, 13]) { solid(26, y, 28, y + 2.4, 0, .36, p.P([140, 96, 60])); BOX(25.9, y, 28, y + 2.4, .72, .82, p.P([190, 50, 44])); p.glow(26.1, y + .2, 27.8, y + 2.2, .36, .4, [255, 210, 130], .9); } for (const x of [2, 4, 6]) p.glow(x, 1.01, x + 1, 1.06, .3, .7, [90, 200, 160], .8);
      bkGate(c, p, 12.5, 2.5, 'gate', ['Level 1250.1 η'], 'door', [150, 190, 170]);
      bkGate(c, p, 20.5, 18.5, 'out', ['Level 11', 'The Backrooms Expansion City η'], 'door', [90, 170, 90]);
      bkGate(c, p, 4.5, 10.5, 'under', ['Level 8 η', 'Level 6.1 η'], 'hole', [110, 110, 120]);
      c.use(9.5, 9.5, 'ticket');
    } });
}
