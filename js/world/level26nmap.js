// ---------- Level 26 η（グラファイトの商店街）の地形 ----------
// ・黒鉛でできた商店街。空は完全な闇で、動くと明かりが点く。
function buildLevel26n(seed) {
  const T = bkSet('z26', [(x, y) => x % 64 < 3 || y % 128 < 4 ? [104, 108, 116] : [46, 48, 56]], [(x, y, a, b) => a(x, y) + b(x, y) > .4 ? [96, 100, 112] : [36, 38, 46]], [8, 8, 10]);
  return bkWorld({ name: 'level26n', seed: seed + 5250, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: () => 0, sky: [2, 2, 4], skyLow: [10, 10, 14], ambient: 0.7, fog: [10, 10, 16], fogK: 0.04, light: 0.84, lightPower: 2, spawn: [4, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const sx of [0, 8, 16, 24]) { for (const [a, f] of [[0, 1], [6, -1]]) for (let y = .5; y < 31; y += 4) { const x = sx + a; solid(x, y, x + 2, y + 3.4, 0, 1.15, { tex: T.walls[0].near, col: [120, 126, 140], far: 30 }); const face = f > 0 ? x + 2 : x; BOX(Math.min(face, face + f * .3), y, Math.max(face, face + f * .3), y + 3.4, .84, .9, p.P([70, 74, 86])); for (let k = 0; k < 3; k++) BOX(Math.min(face, face + f * .03), y + .3 + k, Math.max(face, face + f * .03), y + 1.1 + k, .25, .7, p.P([24, 26, 32])); }
        for (let y = 2; y < 32; y += 8) { p.post(sx + 2.3, y, 1.3, [90, 94, 106], .06); p.glow(sx + 2.22, y - .08, sx + 2.38, y + .08, 1.3, 1.46, [220, 232, 255], 1.6); } }
      for (const [x, y] of [[3, 12], [13, 20], [19, 6]]) { solid(x, y, x + .45, y + .45, 0, .5, p.P([150, 150, 162])); p.glow(x + .17, y + .45, x + .28, y + .47, .24, .34, [200, 190, 150], .4); c.use(x + .22, y + .9, 'safe'); }
      lathe(12, 14, 0, [[.34, 0], [.34, .012], [.01, .014]], T.plain, [80, 82, 90], 12, 24); c.use(12, 14.4, 'hole');
      p.sofa(20.6, 22, [200, 60, 90], .9); p.glow(20.6, 22.5, 21.5, 22.52, .17, .19, [255, 110, 160], 1); c.use(21, 23, 'bench'); c.use(28, 12, 'walk');
    } });
}
