// ---------- Level 158 η（空っぽの商業施設）の地形 ----------
// ・三階建ての無人のモール。店はすべてシャッターが下りている。
function buildLevel158n(seed) {
  const T = bkSet('z158n', [(x, y) => x % 24 < 1 || y % 24 < 1 ? [180, 176, 170] : [220, 216, 208], (x, y) => y % 6 < 1 ? [120, 122, 128] : [170, 172, 178]], [(x, y) => x % 32 < 1 || y % 32 < 1 ? [160, 152, 140] : [196, 188, 174]], [226, 224, 220]);
  return bkWorld({ name: 'level158n', seed: seed + 5628, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 32 < 8 || x % 32 >= 24) ? ((x % 32 === 7 || x % 32 === 24) && y % 8 !== 4 ? 1 : (y % 8 === 0 ? 0 : -1)) : -1, floor: (x, y) => 0, lamps: [[12, 4], [20, 12], [12, 20], [20, 28], [4, 4], [28, 12], [4, 20], [28, 28]], ambient: 0.72, fog: [196, 192, 184], fogK: 0.028, light: 0.9, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const y of [5, 13, 21, 29]) { solid(14, y, 14.9, y + .9, 0, .24, p.P([150, 110, 80])); p.tree(14.45, y + .45, 1.1, [70, 130, 70], .35); p.sofa(17.6, y, [90, 100, 130], 1.4); }
      bkGate(c, p, 12.5, 2.5, 'cloth', ['Level 140 η'], 'ring', [200, 120, 160]);
      bkGate(c, p, 20.5, 18.5, 'glass', ['Level 475 η'], 'door', [150, 210, 230]);
      bkGate(c, p, 4.5, 10.5, 'yard', ['Level -3 η'], 'door', [120, 120, 116]);
      c.use(9.5, 9.5, 'vision');
    } });
}
