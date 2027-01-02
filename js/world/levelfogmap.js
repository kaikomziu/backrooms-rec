// ---------- Level Fog η（この道）の地形 ----------
// ・霧に包まれた道路。ただ歩き続ける。
function buildLevelfog(seed) {
  const T = bkSet('zfog', [(x, y, a) => a(x, y) > 0.15 ? [130, 130, 132] : [150, 150, 152]], [(x, y) => [66, 68, 72], (x, y, a) => a(x, y) > 0.15 ? [92, 96, 88] : [110, 114, 104], (x, y) => [200, 200, 196]], [180, 184, 188]);
  return bkWorld({ name: 'levelfog', seed: seed + 5964, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => x % 32 === 16 && y % 6 < 3 ? 2 : (x % 32 >= 12 && x % 32 < 21 ? 0 : 1), sky: [168, 174, 180], skyLow: [190, 194, 198], ambient: .66, fog: [178, 182, 188], fogK: .17, light: .8, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 2; y < 32; y += 6) { p.lamp(11.4, y, [230, 230, 210], 1.6); } for (const y of [8, 22]) p.car(13, y, [110, 116, 120]);
      bkGate(c, p, 12.5, 2.5, 'walk', ['Level ??? η'], 'ring', [230, 232, 236]);
      c.use(9.5, 9.5, 'can');
    } });
}
