// ---------- Level 75 η（重なる古い日本家屋）の地形 ----------
// ・畳と障子の部屋が、幾重にも連なる。暑い夏の匂い。
function buildLevel75n(seed) {
  const T = bkSet('y75', [(x, y) => x % 32 < 3 || y % 42 < 3 ? [108, 74, 46] : y % 128 < 100 ? [236, 228, 206] : [96, 68, 46], (x, y) => x % 40 < 3 ? [70, 48, 32] : [112, 80, 54]], [(x, y) => x % 64 < 3 || y % 128 < 3 ? [60, 66, 40] : (y % 4 < 2 ? [168, 162, 104] : [156, 150, 94])], [120, 84, 56]);
  return bkWorld({ name: 'level75n', seed: seed + 5278, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => bkRooms(7, 1)(x, y) >= 0 ? ((x / 7 + y / 7 | 0) % 2) : -1, lamps: [[3, 3], [17, 10], [10, 24], [24, 17], [31, 31]], ambient: .66, fog: [140, 100, 60], fogK: .045, light: .84, spawn: [3.5, 5.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const chest = (x, y) => { solid(x, y, x + .9, y + .38, 0, .6, p.P([128, 82, 48])); for (const z of [.1, .26, .42]) { BOX(x + .05, y + .38, x + .85, y + .39, z, z + .13, p.P([150, 100, 60])); BOX(x + .4, y + .39, x + .5, y + .4, z + .05, z + .08, p.P([40, 36, 32])); } };
      for (let y = 0; y < 28; y += 14) for (let x = 0; x < 28; x += 14) { chest(x + 1.2, y + 1.05); p.table(x + 2.8, y + 3, [110, 72, 44], 1, .7); p.glow(x + 3.2, y + 3.25, x + 3.4, y + 3.45, .3, .36, [255, 220, 150], .8); lathe(x + 11, y + 10, .84, [[.02, 0], [.3, .02], [.26, .1], [.05, .14]], T.plain, [230, 224, 200], 12, 20); }
      solid(10.5, 1.05, 12, 1.6, 0, .82, p.P([56, 36, 28])); p.glow(10.8, 1.6, 11.7, 1.62, .34, .68, [220, 180, 80], .7);
      bkGate(c, p, 17.5, 1.6, 'scroll', ['Level 178 η'], 'door', [206, 196, 170]);
      bkGate(c, p, 24.5, 1.6, 'glass', ['Level 76 η', 'Level 483 η'], 'door', [150, 190, 200]);
      bkGate(c, p, 10, 17, 'floor', ['Level 95 η', 'Level 324 η'], 'hole', [90, 70, 50]);
      bkGate(c, p, 11.2, 2.4, 'altar', ['Level 23.1 η'], 'ring', [255, 214, 130]);
      bkGate(c, p, 24.5, 22, 'cold', ['Level 42.1 η', 'Level 6.1 η'], 'door', [170, 200, 230]);
      c.use(4, 4, 'tv');
      c.use(3.5, 11, 'sweet');
    } });
}
