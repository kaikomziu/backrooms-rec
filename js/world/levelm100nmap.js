// ---------- Level -100 η（凍てついた山脈）の地形 ----------
// ・雪と氷の山の夜。光はなく、風が強い。洞窟の泉だけが温かい。
function buildLevelm100n(seed) {
  const T = bkSet('zm100n', [(x, y, a) => a(x, y) > 0.1 ? [140, 165, 200] : [190, 210, 235]], [(x, y, a) => a(x, y) > 0.1 ? [184, 198, 222] : [214, 226, 244], (x, y) => [70, 190, 190]], [10, 14, 30]);
  return bkWorld({ name: 'levelm100n', seed: seed + 6300, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (Math.hypot(x % 32 - 27, y % 32 - 5) < 3.4 || Math.hypot(x % 32 - 27, y % 32 - 29) < 2) ? 0 : -1, floor: (x, y) => Math.hypot(x % 32 - 6, y % 32 - 24) < 2 ? 1 : 0, sky: [6, 10, 26], skyLow: [40, 52, 90], ambient: .38, fog: [60, 76, 110], fogK: .085, light: .72, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 46; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (x > 8 && x < 24) continue; const h = .3 + Q() * 1.3; solid(x, y, x + .4 + Q() * .5, y + .4, 0, h, p.P([170, 196, 226])); } for (let i = 0; i < 80; i++) { const x = Q() * 32, y = Q() * 32; p.glow(x, y, x + .02, y + .02, .1 + Q() * .8, .13 + Q() * .8, [230, 240, 255], .5, 12); } c.house(13, .5, 19, 1.5, .8, T.walls[0], [90, 70, 60], [60, 46, 40], 0, 30); p.fire(8, 24);
      bkGate(c, p, 12.5, 2.5, 'acid', ['Level 8'], 'ring', [150, 230, 120]);
      bkGate(c, p, 20.5, 18.5, 'alm', ['The Void', 'Level 102 η'], 'ring', [230, 210, 150]);
      bkGate(c, p, 4.5, 10.5, 'moon', ['Level 399'], 'hole', [250, 245, 200]);
      c.use(9.5, 9.5, 'warm');
    } });
}
