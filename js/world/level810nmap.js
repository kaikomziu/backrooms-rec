// ---------- Level 810 η（雪のトンネル）の地形 ----------
// ・巨大なトンネルの中に雪が降り、線路と森がある。
function buildLevel810n(seed) {
  const T = bkSet('y810', [(x, y, a, b) => a(x, y) + b(x, y) > .2 ? [120, 92, 70] : [88, 66, 54]], [(x, y, a) => a(x, y) > .15 ? [226, 228, 236] : [192, 196, 210], (x, y, a) => [120, 116, 120]], [58, 44, 40]);
  return bkWorld({ name: 'level810n', seed: seed + 5593, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => x < 8 || x > 23 ? 0 : -1, floor: (x, y) => x >= 14 && x < 18 ? 1 : 0, lamps: [[15, 3], [15, 11], [15, 19], [15, 27]], ambient: .56, fog: [110, 80, 60], fogK: .055, light: .74, spawn: [12, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const x of [15.1, 16.8]) BOX(x, 0, x + .09, 32, .02, .07, p.P([150, 150, 160])); for (let y = .3; y < 32; y += .8) BOX(14.6, y, 17.4, y + .22, .005, .02, p.P([96, 70, 52]));
      for (let i = 0; i < 34; i++) { const x = (i % 2 ? 8.4 : 20.4) + Q() * 3, y = Q() * 31 + .5; p.tree(x, y, .8 + Q() * .16, [190, 196, 204], .34); }
      for (let y = 2; y < 32; y += 8) for (const x of [8.1, 23.9]) p.glow(x - .06, y - .2, x + .06, y + .2, .62, .74, [255, 170, 80], 2, 40);
      c.house(19.5, 8, 23, 11, .62, T.walls[0], [120, 90, 66], [200, 206, 216], .5, 30);
      bkGate(c, p, 21.2, 11.4, 'hut', ['Level 571 η', 'Level 234 η'], 'door', [140, 100, 70]);
      bkGate(c, p, 11, 6, 'drift', ['Level 0', 'Level 8 η', 'Level 424 η', 'Level 11'], 'hole', [220, 230, 255]);
      c.use(16, 16, 'rail');
    } });
}
