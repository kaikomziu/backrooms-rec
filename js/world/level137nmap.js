// ---------- Level 137 η（杉沢村）の地形 ----------
// ・苔むした石段と鳥居の先の村。どこからか、わらべ歌が聞こえる。
function buildLevel137n(seed) {
  const T = bkSet('y137', [(x, y, a) => a(x, y) > .1 ? [62, 48, 36] : [84, 64, 46]], [(x, y, a, b) => b(x, y) > .15 ? [76, 96, 60] : [96, 100, 92], (x, y, a) => y % 24 < 3 ? [60, 66, 56] : a(x, y) > .2 ? [96, 112, 80] : [118, 118, 110], (x, y, a) => a(x, y) > .2 ? [62, 82, 50] : [80, 78, 58]], [170, 180, 180]);
  return bkWorld({ name: 'level137n', seed: seed + 5607, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x >= 14 && x < 18 ? 1 : (x > 11 && x < 21 ? 0 : 2), sky: [176, 190, 190], skyLow: [208, 214, 208], ambient: .66, fog: [150, 162, 154], fogK: .065, light: .8, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 90; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (x > 11 && x < 21) continue; p.tree(x, y, 2.4 + Q() * 1.4, [52, 96, 56], .5); }
      for (const y of [6, 22]) { for (const x of [13.6, 18.4]) p.post(x, y, 1.9, [120, 110, 100], .22); BOX(12.9, y - .12, 19.1, y + .12, 1.86, 2.02, p.P([104, 96, 88])); BOX(13.4, y - .06, 18.6, y + .06, 1.56, 1.66, p.P([104, 96, 88])); }
      for (let i = 0; i < 46; i++) { const x = (i % 2 ? 13.2 : 18.4) + Q() * .5, y = Q() * 31 + .5; BOX(x, y, x + .012, y + .012, 0, .14, p.P([90, 120, 70])); p.glow(x - .05, y - .05, x + .06, y + .06, .14, .17, [214, 40, 40], .35, 14); }
      c.house(6, 12, 11, 16, .9, T.walls[0], [96, 78, 60], [52, 56, 60], 0, 40); c.house(21.5, 12, 26.5, 16, .9, T.walls[0], [96, 78, 60], [52, 56, 60], .5, 40);
      bkGate(c, p, 10, 5, 'woods', ['Level 494 η'], 'ring', [140, 200, 140]);
      bkGate(c, p, 16, 5.4, 'torii', ['Level 178 η', 'Level 66 η'], 'ring', [255, 120, 90]);
      bkGate(c, p, 23.5, 16.4, 'hut', ['Level 75 η', 'Level 324 η'], 'door', [110, 84, 62]);
      c.use(12.4, 20, 'stone');
    } });
}
