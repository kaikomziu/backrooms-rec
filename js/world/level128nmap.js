// ---------- Level 128 η（ひらがなの商店街）の地形 ----------
// ・昔ながらの商店街。看板の文字が、ぜんぶひらがなになっている。
function buildLevel128n(seed) {
  const T = bkSet('y128', [(x, y) => y % 128 < 30 ? [150, 70, 60] : y % 128 < 44 ? [230, 224, 204] : x % 40 < 3 ? [110, 96, 80] : [172, 156, 132], (x, y) => y % 16 < 2 ? [120, 122, 128] : [160, 164, 170]], [(x, y) => x % 32 < 2 || y % 32 < 2 ? [120, 112, 104] : [158, 148, 136]], [120, 180, 240]);
  return bkWorld({ name: 'level128n', seed: seed + 5607, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x < 12 || x > 19) && y % 6 !== 5 ? ((y / 6 | 0) % 2) : -1, sky: [96, 160, 236], skyLow: [214, 232, 246], ambient: .84, fog: [204, 214, 224], fogK: .025, light: .96, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 1; y < 30; y += 6) for (const x of [12, 19.3]) { BOX(x, y, x + .7, y + 3.6, .78, .84, p.P((y / 6 | 0) % 2 ? [60, 110, 90] : [180, 80, 60])); p.crate(x + .15, y + .6, .36, [180, 140, 90]); p.crate(x + .15, y + 1.4, .36, [140, 170, 100]); p.crate(x + .15, y + 2.4, .36, [200, 120, 80]); }
      for (const [x, y] of [[13.4, 8], [18.6, 22]]) { p.post(x, y, 2.8, [226, 228, 230], .09); for (const a of [-.3, .12]) BOX(x + a, y - .08, x + a + .18, y + .08, 2.4, 2.56, p.P([200, 204, 208])); }
      bkGate(c, p, 16, 2, 'town', ['Level 11'], 'ring', [190, 220, 255]);
      bkGate(c, p, 14, 9, 'heckle', ['Level 30 η'], 'hole', [110, 110, 120]);
      c.use(13, 4, 'sign');
      c.use(18.4, 13, 'ramune');
    } });
}
