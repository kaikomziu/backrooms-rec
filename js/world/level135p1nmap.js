// ---------- Level 135.1 η（雨音の唄）の地形 ----------
// ・雨の降り続く、日本の住宅街。手には、いつのまにか透明な傘。
function buildLevel135p1n(seed) {
  const T = bkSet('z135p1n', [(x, y) => x % 20 < 1 || y % 20 < 1 ? [134, 128, 120] : [170, 164, 154], (x, y) => [96, 100, 108]], [(x, y, a) => a(x, y) > 0.15 ? [62, 66, 74] : [74, 78, 86], (x, y, a) => a(x, y) > 0.15 ? [80, 86, 92] : [92, 98, 104]], [110, 120, 136]);
  return bkWorld({ name: 'level135p1n', seed: seed + 6720, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => x % 32 >= 13 && x % 32 < 19 ? 0 : 1, sky: [112, 122, 140], skyLow: [164, 172, 186], ambient: .6, fog: [136, 146, 162], fogK: .06, light: .8, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const y of [2, 10, 20, 27]) { c.house(5, y, 10.5, y + 4, .9, T.walls[0], [80, 84, 96], [56, 60, 70], .5, 40); c.house(21.5, y, 27, y + 4, .9, T.walls[0], [90, 80, 78], [62, 54, 54], 0, 40); } for (const y of [7, 17, 25]) p.lamp(12.6, y, [220, 230, 250]); for (let i = 0; i < 90; i++) { const x = 13 + Q() * 6, y = Q() * 32; p.glow(x, y, x + .012, y + .012, .2 + Q() * .6, .34 + Q() * .6, [150, 180, 220], .35, 14); }
      bkGate(c, p, 12.5, 2.5, 'shop', ['Level 26 η', 'Level 0.4 η'], 'door', [230, 230, 230]);
      bkGate(c, p, 20.5, 18.5, 'umb', ['Level 80 η', 'Level 113 η'], 'ring', [190, 215, 250]);
      c.use(9.5, 9.5, 'phone');
    } });
}
