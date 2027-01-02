// ---------- Level 450（叶えられた街）の地形 ----------
// ・望んだものが現れる街。叶うほど、帰れなくなる。
function buildLevel450(seed) {
  const T = bkSet('y450', [(x, y) => y % 32 > 20 && x % 32 > 10 ? [80, 100, 128] : [198, 190, 178], (x, y) => y % 32 > 22 ? [70, 80, 100] : [150, 130, 120]], [(x, y, a) => [96, 96, 100], (x, y) => x % 24 < 2 || y % 24 < 2 ? [140, 136, 128] : [176, 170, 158]], [150, 180, 220]);
  return bkWorld({ name: 'level450', seed: seed + 4823, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 16 < 5 || y % 16 < 5 ? 0 : 1, sky: [130, 168, 228], skyLow: [232, 222, 208], ambient: .82, fog: [206, 200, 196], fogK: .025, light: .94, spawn: [2.5, 14, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y, h, t] of [[6, 6, 2.6, 0], [22, 6, 3.4, 1], [6, 22, 1.8, 1], [22, 22, 2.8, 0]]) c.house(x, y, x + 6, y + 5, h, T.walls[t], [214, 206, 192], [86, 90, 104], t ? 0 : .3, 40);
      for (let y = 2; y < 32; y += 8) { p.lamp(5.4, y, [255, 240, 200], 1.5); p.lamp(16.4, y + 4, [255, 240, 200], 1.5); }
      solid(9, 11.2, 12, 11.4, .7, .95, p.P([60, 120, 90])); p.glow(9.2, 11.4, 11.8, 11.42, .74, .9, [240, 250, 230], 1); p.car(2, 20, [90, 130, 190]);
      bkGate(c, p, 28, 16, 'blank', ['Level 11', 'Level 0', 'Level 966 η'], 'door', [226, 226, 222]);
      c.use(10.5, 12, 'shop');
      c.use(9, 27.6, 'home');
      c.use(12, 12, 'food');
    } });
}
