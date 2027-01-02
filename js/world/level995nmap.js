// ---------- Level 995 η（果てない小麦畑）の地形 ----------
// ・どこまでも続く小麦畑と、遠い山。小屋が点々とある。
function buildLevel995n(seed) {
  const T = bkSet('y995', [(x, y) => [170, 130, 80]], [(x, y, a, b) => a(x, y) + b(x, y) > .1 ? [206, 172, 80] : [180, 148, 66], (x, y, a) => a(x, y) > .25 ? [150, 128, 96] : [132, 112, 84]], [150, 196, 240]);
  return bkWorld({ name: 'level995n', seed: seed + 5691, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: x => x > 14 && x < 18 ? 1 : 0, sky: [120, 180, 240], skyLow: [220, 232, 244], ambient: .84, fog: [206, 218, 226], fogK: .022, light: .96, spawn: [16, 24, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 520; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (x > 13.6 && x < 18.4) continue; const h = .18 + Q() * .16; BOX(x, y, x + .025, y + .025, 0, h, p.P([196, 160, 70])); BOX(x - .015, y - .015, x + .04, y + .04, h, h + .09, p.P([232, 196, 96])); }
      c.house(6, 7, 11, 11, .9, T.walls[0], [170, 130, 88], [110, 74, 52], 0, 40); p.shelf(12, 9, 1.2, [120, 84, 56], [[210, 180, 110], [170, 60, 50]]);
      for (const [x, y, h] of [[3, 2, 3], [9, 1, 2.2], [22, 2, 3.4], [29, 1.5, 2.6]]) lathe(x, y, 0, [[3, 0], [1.8, h * .6], [.5, h], [.01, h * 1.05]], T.walls[0], [96, 130, 110], 9, 60);
      bkGate(c, p, 12.6, 10.4, 'tool', ['Level 6.1 η'], 'hole', [120, 90, 60]);
      bkGate(c, p, 16, 12, 'manhole', ['Level 8 η'], 'hole', [80, 80, 90]);
      bkGate(c, p, 8.5, 12.4, 'ladder', ['Level 8 η', 'Level 66 η'], 'hole', [90, 60, 40]);
      bkGate(c, p, 8.5, 11.5, 'hut', ['Level 234 η', 'Level 966 η'], 'door', [130, 90, 60]);
      bkGate(c, p, 22, 6, 'hill', ['Level 16 η'], 'ring', [200, 240, 160]);
      c.use(20, 20, 'wheat');
    } });
}
