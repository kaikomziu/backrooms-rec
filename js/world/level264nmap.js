// ---------- Level 264 η（タイルの監獄）の地形 ----------
// ・四方をタイルに囲まれた、四メートル四方の部屋だけの階層。
function buildLevel264n(seed) {
  const T = bkSet('y264', [(x, y) => y % 128 > 112 ? [84, 112, 88] : x % 12 < 1 || y % 12 < 1 ? [176, 178, 168] : [226, 228, 218]], [(x, y, a) => a(x, y) > .25 ? [134, 136, 122] : [150, 152, 138]], [214, 216, 208]);
  return bkWorld({ name: 'level264n', seed: seed + 5614, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => x >= 14 && x < 18 && y >= 14 && y < 18 ? -1 : 0, lamps: [[15, 15]], ambient: .7, fog: [140, 148, 128], fogK: .08, light: .84, spawn: [16, 17.3, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      BOX(14.02, 14.6, 14.04, 14.9, .12, .42, p.P([150, 156, 150])); p.glow(15.94, 15.94, 16.06, 16.06, .001, .004, [70, 80, 76], .1);
      bkGate(c, p, 14.6, 14.5, 'despair', ['Level !'], 'hole', [70, 60, 60]);
      bkGate(c, p, 17.4, 14.5, 'stay', ['Level 0 η'], 'hole', [200, 190, 120]);
      bkGate(c, p, 17.4, 17.4, 'break', ['The Void'], 'hole', [40, 40, 60]);
      c.use(14.5, 16, 'wallm');
    } });
}
