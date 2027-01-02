// ---------- Level -111 η（悠か忘却の都市）の地形 ----------
// ・果てのない静かな都市と、丘の風車。敵はいない。
function buildLevelm111n(seed) {
  const T = bkSet('ym111', [(x, y) => y % 32 > 22 ? [90, 100, 116] : [172, 166, 154], (x, y) => [140, 150, 160]], [(x, y, a) => a(x, y) > .2 ? [176, 156, 116] : [156, 138, 104], (x, y, a) => [108, 108, 110]], [120, 170, 235]);
  return bkWorld({ name: 'levelm111n', seed: seed + 6314, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 16 < 3 ? 1 : 0, sky: [84, 142, 222], skyLow: [206, 224, 240], ambient: .86, fog: [196, 210, 224], fogK: .018, light: .98, spawn: [17.5, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y, h] of [[7, 4, 2.4], [22, 6, 3.2], [8, 20, 1.8], [24, 22, 2.6]]) c.house(x, y, x + 3, y + 3, h, T.walls[0], [180, 172, 160], [120, 118, 116], 0, 40);
      for (const [x, y] of [[4, 12], [12, 10], [28, 13], [13, 27], [29, 29]]) { p.post(x, y, 3.2, [232, 234, 236], .1); for (let k = 0; k < 3; k++) { const a = k * 2.094 + x; c.tube([[x, y, 3.2], [x + Math.cos(a) * 1.1, y, 3.2 + Math.sin(a) * 1.1]], .03, T.plain, [240, 242, 244], 40); } }
      p.car(19, 15, [150, 120, 100]); for (let i = 0; i < 60; i++) { const x = Q() * 31, y = Q() * 31; BOX(x, y, x + .08, y + .08, 0, .03 + Q() * .05, p.P([120, 130, 80])); }
      bkGate(c, p, 17, 2, 'gate', ['Level -8 η', 'Level -39 η', 'A Long Forgotten Exclamation'], 'ring', [200, 230, 255]);
      bkGate(c, p, 1.5, 8, 'tunnel', ['Level 892 η', 'Level 20 η'], 'door', [100, 100, 104]);
      bkGate(c, p, 27, 30, 'station', ['Level 20 η', 'Level 11'], 'door', [120, 110, 90]);
      c.use(15.4, 16, 'board');
    } });
}
