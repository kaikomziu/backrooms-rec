// ---------- Level 0.8（浸水したロビー）の地形 ----------
// ・冷たい水が深く入り込んだロビー。天井板が抜け、照明の消えた区画もある。
function buildLevel08(seed) {
  const T = bkSet('z08', [(x, y, a) => a(x, y) > 0.1 ? [74, 94, 70] : [150, 146, 92]], [(x, y, a) => a(x, y) > 0.05 ? [42, 70, 80] : [56, 92, 100]], [150, 148, 120]);
  return bkWorld({ name: 'level08', seed: seed + 4480, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 16 === 0 && y % 16 !== 8) || (y % 16 === 0 && x % 16 !== 8) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.46, fog: [40, 66, 72], fogK: 0.07, light: 0.72, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 70; i++) { const x = Q() * 29 + 1, y = Q() * 29 + 1; p.glow(x, y, x + .5 + Q(), y + .5 + Q(), .06, .065, [70, 140, 160], .2); } for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { BOX(x, y, x + .7, y + .7, .99, 1, p.P([20, 22, 24])); }
      bkGate(c, p, 12.5, 2.5, 'blue', ['Level 0.11'], 'door', [60, 100, 190]);
      bkGate(c, p, 20.5, 18.5, 'dive', ['Level 7', 'Level 37'], 'hole', [20, 60, 90]);
      bkGate(c, p, 4.5, 10.5, 'dry', ['Level 0 η'], 'ring', [220, 210, 140]);

    } });
}
