// ---------- Level 612 η（果てない道と草原）の地形 ----------
// ・どこまでも続く道路と草原。朝と夜が、短い周期でめぐる。
function buildLevel612n(seed) {
  const T = bkSet('y612', [(x, y) => [150, 110, 74]], [(x, y, a, b) => a(x, y) + b(x, y) > .1 ? [186, 132, 62] : [156, 112, 56], (x, y, a) => a(x, y) > .3 ? [78, 78, 84] : [62, 62, 68], (x, y) => y % 128 < 60 && x % 128 > 58 && x % 128 < 70 ? [230, 226, 210] : [64, 64, 70]], [90, 130, 200]);
  return bkWorld({ name: 'level612n', seed: seed + 5593, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x === 16 ? 2 : (x > 13 && x < 19 ? 1 : 0), sky: [76, 128, 196], skyLow: [244, 190, 128], ambient: .74, fog: [206, 170, 136], fogK: .015, light: .9, spawn: [15, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 420; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (x > 13 && x < 19.4) continue; BOX(x, y, x + .03, y + .03, 0, .07 + Q() * .16, p.P([190, 140, 70])); }
      for (let y = 2; y < 32; y += 8) { p.post(19.6, y, 2.2, [96, 74, 56], .09); BOX(19.3, y - .03, 19.9, y + .03, 2.06, 2.11, p.P([96, 74, 56])); }
      c.house(5, 10, 9, 13.5, .8, T.walls[0], [180, 130, 90], [90, 60, 50], .6, 50); solid(9.4, 12.6, 9.9, 13.1, 0, .72, p.P([200, 50, 50])); p.glow(9.46, 13.1, 9.84, 13.12, .3, .62, [220, 240, 255], 1.2);
      p.crate(12.4, 20, .36);
      bkGate(c, p, 2, 16, 'forest', ['Level -43 η'], 'ring', [140, 200, 130]);
      c.use(12.6, 20.8, 'phone');
      c.use(9.65, 13.5, 'cabin');
    } });
}
