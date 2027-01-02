// ---------- Level 825 η（錆びた鉄塔の野）の地形 ----------
// ・黒い地面に、錆びた鉄塔が果てなく立つ。足元は滑りやすい。
function buildLevel825n(seed) {
  const T = bkSet('z825n', [(x, y) => x % 8 < 2 ? [90, 52, 36] : [120, 72, 48]], [(x, y, a) => a(x, y) > 0.1 ? [22, 22, 26] : [36, 36, 40], (x, y) => [48, 46, 50]], [120, 170, 230]);
  return bkWorld({ name: 'level825n', seed: seed + 5635, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x >= 14 && x < 18 ? 1 : 0, sky: [96, 158, 230], skyLow: [188, 214, 244], ambient: .72, fog: [140, 164, 196], fogK: .024, light: .9, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const x of [6, 24]) for (const y of [4, 12, 20, 28]) { for (const [a, b] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) p.post(x + a, y + b, 3.4, [128, 76, 48], .1); for (const z of [1.1, 2.2, 3.3]) { BOX(x - .75, y - .75, x + .75, y - .68, z, z + .07, p.P([128, 76, 48])); BOX(x - .75, y + .68, x + .75, y + .75, z, z + .07, p.P([128, 76, 48])); } } for (const [x, y] of [[11, 8], [20, 17], [10, 24]]) p.glow(x, y, x + 1.6, y + 1.2, .002, .008, [150, 210, 255], .7);
      bkGate(c, p, 12.5, 2.5, 'pool', ['Level 0 η'], 'hole', [150, 210, 255]);
      bkGate(c, p, 20.5, 18.5, 'pit', ['The Void'], 'hole', [4, 4, 8]);
      bkGate(c, p, 4.5, 10.5, 'tower', ['The End', 'Level 999 η'], 'ring', [180, 190, 200]);

    } });
}
