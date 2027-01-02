// ---------- Level 57 η（巨頭村）の地形 ----------
// ・山奥の廃村。入口に「巨頭村」の標。頭の大きな人影が寄ってくる。
function buildLevel57n(seed) {
  const T = bkSet('z57', [(x, y) => x % 40 < 3 ? [60, 46, 34] : [104, 82, 58]], [(x, y, a, b) => a(x, y) + b(x, y) > .1 ? [78, 94, 50] : [96, 82, 58], (x, y, a) => a(x, y) > .25 ? [110, 96, 72] : [92, 80, 60], (x, y, a) => a(x, y) > .2 ? [110, 160, 180] : [80, 130, 160]], [160, 166, 170]);
  return bkWorld({ name: 'level57n', seed: seed + 5278, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: x => x > 14 && x < 18 ? 1 : x > 27 && x < 30 ? 2 : 0, sky: [188, 196, 200], skyLow: [206, 210, 208], ambient: .68, fog: [168, 176, 170], fogK: .045, light: .82, spawn: [16, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const hut = (x, y, tilt) => { c.house(x, y, x + 3.4, y + 2.6, .9, T.walls[0], [128, 100, 70], [84, 76, 70], 0, 34); for (let i = 0; i < 5; i++) BOX(x + Q() * 3.6, y + 2.7 + Q() * .6, x + Q() * 3.6 + .5, y + 2.8 + Q() * .6, 0, .04 + Q() * .06, p.P([120, 94, 66])); if (tilt) BOX(x + .2, y + 2.62, x + 1.6, y + 2.66, .1, .95, p.P([90, 70, 52])); };
      for (const [x, y, t] of [[6, 4, 0], [21, 4, 1], [5, 13, 1], [22, 13, 0], [6, 22, 0], [21, 22, 1]]) hut(x, y, t);
      for (let i = 0; i < 60; i++) { const x = Q() < .5 ? Q() * 4 + .3 : Q() * 1.5 + 30.2, y = Q() * 31 + .3; p.tree(x, y, 1.6 + Q(), [40, 74 + Q() * 20, 44], .5); }
      p.post(14.4, 26, .9, [90, 70, 52], .14); BOX(14.2, 25.96, 15.1, 26.04, .6, .84, p.P([190, 174, 140])); c.use(14.6, 26.6, 'sign');
      for (const [x, y, id] of [[7.7, 7.4, 'dojo'], [22.7, 16.4, 'meal'], [7.7, 25.4, 'temple'], [22.7, 7.4, 'shrine']]) c.use(x, y, id);
      for (const x of [21.9, 23.5]) p.post(x, 8.2, .9, [180, 60, 44]); BOX(21.6, 8.15, 23.9, 8.25, .86, .94, p.P([180, 60, 44]));
      bkExit(c, 16, 1.5, 'city', ['Level 11', 'Level 339 η']); bkExit(c, 14.6, 16, 'old', ['Level 6 η', 'Level 42 η']); bkExit(c, 28.5, 12, 'river', ['Level 16 η']); bkExit(c, 2.5, 18, 'forest', ['Level 17 η', 'Level 3645 η']);
      // 頭の大きな人影（近づくと襲われる）
      const hx = 19.4, hy = 18.6; p.post(hx, hy, .34, [60, 54, 50], .18); lathe(hx, hy, .32, [[.08, 0], [.24, .14], [.27, .3], [.18, .46], [.02, .52]], T.plain, [188, 158, 134], 10, 24);
    } });
}
