// ---------- Level 27 η（施錠された扉の街）の地形 ----------
// ・鍵のかかった建物がどこまでも続く。黒い姿の友好的な人がいる。
function buildLevel27n(seed) {
  const T = bkSet('y27', [(x, y) => x % 64 < 3 || y % 64 < 3 ? [90, 80, 66] : [150, 134, 112]], [(x, y, a) => a(x, y) > .3 ? [98, 94, 92] : [80, 76, 76]], [16, 18, 26]);
  return bkWorld({ name: 'level27n', seed: seed + 5257, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: () => 0, sky: [10, 14, 24], skyLow: [44, 46, 56], ambient: .58, fog: [34, 36, 42], fogK: .04, light: .84, lightPower: 1.6, spawn: [14.8, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const C = [[216, 180, 60], [150, 146, 136], [200, 70, 150], [70, 110, 190], [180, 60, 50]]; for (let x = 2, i = 0; x < 30; x += 7) for (let y = 3; y < 28; y += 8, i++) { c.house(x, y, x + 4.4, y + 3.6, 1 + Q() * .4, T.walls[0], C[i % 5].map(v => v * .75), [40, 40, 48], 0, 36); BOX(x + 1.8, y + 3.6, x + 2.5, y + 3.63, 0, .8, p.P(C[i % 5])); p.glow(x + 2.2, y + 3.9, x + 2.3, y + 3.93, .9, .97, [255, 230, 180], 2); }
      c.person(14.8, 20, [10, 10, 14], T.plain);
      bkGate(c, p, 4.1, 6.7, 'yellow', ['Level 337 η', 'Level 0'], 'door', [216, 180, 60]);
      bkGate(c, p, 11.1, 6.7, 'first', ['Level 30 η'], 'door', [150, 146, 136]);
      bkGate(c, p, 18.1, 6.7, 'neon', ['Level 77.01 η'], 'door', [200, 70, 150]);
      bkGate(c, p, 25.1, 6.7, 'stone', ['Level 66 η', 'Level -753 η'], 'door', [150, 146, 136]);
      bkGate(c, p, 4.1, 14.7, 'blue', ['Level 334 η'], 'door', [70, 110, 190]);
      bkGate(c, p, 11.1, 14.7, 'red', ['Level -2 η', 'Level 2 η'], 'door', [180, 60, 50]);
      c.use(14.8, 20.8, 'villager');
    } });
}
