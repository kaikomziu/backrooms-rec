// ---------- Level 46 η（無限の廊下）の地形 ----------
// ・白い壁と黒い床の、階段と廊下だけの空間。離れるほど不安定になる。
function buildLevel46n(seed) {
  const T = bkSet('y46', [(x, y) => [224, 224, 220]], [(x, y, a) => a(x, y) > .3 ? [34, 34, 36] : [18, 18, 20], (x, y) => y % 16 < 3 ? [90, 90, 94] : [40, 40, 44]], [208, 208, 204]);
  return bkWorld({ name: 'level46n', seed: seed + 5264, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => { const a = x % 12, b = y % 12; return a > 3 && b > 3 ? 0 : -1; }, floor: (x, y) => x % 12 < 4 && y % 12 > 5 && y % 12 < 10 ? 1 : 0, lamps: [[1, 1], [13, 13], [25, 25], [1, 25]], ambient: .52, fog: [60, 60, 66], fogK: .06, light: .72, spawn: [2, 2.5, Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[0, 14], [12, 2], [24, 14], [12, 26]]) { for (let i = 0; i <= 14; i++) p.post(x + 3.2, y + i * .12, .62, [236, 236, 232], .035); BOX(x + 3.17, y, x + 3.23, y + 1.7, .6, .66, p.P([236, 236, 232])); }
      for (let i = 0; i < 6; i++) solid(.6, 20 - i * .3, 2.6, 20.3 - i * .3, 0, .05 + i * .09, p.P([200, 200, 196]));
      for (let i = 0; i < 24; i++) { const x = Q() * 31, y = Q() * 31; if (x % 12 > 3.6 && y % 12 > 3.6) continue; BOX(x, y, x + .12, y + .08, 0, .05, p.P([110, 100, 90])); }
      bkGate(c, p, 14, 1.4, 'brown', ['Level 11', 'Level 1', 'Level 4', 'Level 5'], 'door', [120, 80, 48]);
      bkGate(c, p, 2, 30, 'green', ['Level 8 η', 'Level 6.1 η'], 'door', [60, 130, 80]);
      bkGate(c, p, 26, 13.5, 'gl', ['The Void', 'Level 0'], 'hole', [180, 80, 200]);
      c.use(4.6, 2, 'sw');
      c.use(13, 14, 'item');
    } });
}
