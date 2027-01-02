// ---------- Level 232 η（初夏の麦畑と湖）の地形 ----------
// ・青空の下、麦畑と森と湖が果てなく続く。穏やかな階層。
function buildLevel232n(seed) {
  const T = bkSet('y232', [(x, y) => [180, 140, 90]], [(x, y, a, b) => a(x, y) + b(x, y) > .1 ? [214, 190, 104] : [188, 164, 86], (x, y, a) => a(x, y) > .3 ? [110, 170, 220] : [72, 130, 190], (x, y, a) => a(x, y) > .2 ? [120, 160, 80] : [102, 140, 68]], [90, 150, 235]);
  return bkWorld({ name: 'level232n', seed: seed + 5579, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => Math.hypot(x - 24, y - 8) < 6.5 ? 1 : (x > 14 && x < 18 ? 2 : 0), sky: [66, 130, 224], skyLow: [206, 228, 248], ambient: .9, fog: [196, 218, 242], fogK: .012, light: 1, spawn: [16, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 520; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if ((x > 13.6 && x < 18.4) || Math.hypot(x - 24, y - 8) < 7) continue; const h = .16 + Q() * .14; BOX(x, y, x + .022, y + .022, 0, h, p.P([214, 186, 100])); }
      for (let i = 0; i < 26; i++) p.tree(2 + Q() * 9, 1 + Q() * 7, 1.6 + Q(), [56, 110, 60], .5);
      c.house(5, 20, 9, 23.4, .85, T.walls[0], [208, 190, 160], [150, 80, 60], 0, 50);
      bkGate(c, p, 20, 24, 'steps', ['Level 233 η'], 'stair', [190, 186, 176]);
      bkGate(c, p, 6, 6, 'deep', ['Level -14 η'], 'ring', [150, 220, 150]);
      c.use(20, 11, 'lake');
      c.use(12, 20, 'ear');
    } });
}
