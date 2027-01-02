// ---------- Level 386 η（乗り換え通路）の地形 ----------
// ・ホームも出口もない地下鉄の通路。案内板は、あてにならない。
function buildLevel386n(seed) {
  const T = bkSet('z386n', [(x, y) => x % 8 < 1 || y % 8 < 1 ? [190, 188, 182] : [230, 228, 222], (x, y) => y > 22 && y < 34 ? [240, 150, 40] : [222, 222, 216]], [(x, y) => x % 16 < 1 || y % 16 < 1 ? [124, 124, 128] : [150, 150, 152], (x, y) => [232, 196, 40]], [200, 200, 196]);
  return bkWorld({ name: 'level386n', seed: seed + 5649, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (y % 10 === 0 && x % 16 > 4) || (x % 16 === 0 && y % 10 > 5) ? 1 : -1, floor: (x, y) => x % 16 === 8 ? 1 : 0, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.7, fog: [170, 170, 166], fogK: 0.035, light: 0.88, spawn: [24.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 5; y < 32; y += 10) for (const x of [6, 22]) { p.glow(x, y - .04, x + 2, y + .04, .72, .88, [250, 210, 60], .9, 30); BOX(x + .2, y - .02, x + .24, y + .02, .88, 1, p.P([80, 80, 84])); }
      bkGate(c, p, 12.5, 2.5, 'sign', ['Level 3 η'], 'ring', [255, 170, 60]);
      bkGate(c, p, 20.5, 18.5, 'voice', ['Level 202 η'], 'ring', [150, 190, 250]);
      bkGate(c, p, 4.5, 10.5, 'walk', ['Level 8 η'], 'door', [150, 150, 150]);
      c.use(9.5, 9.5, 'board');
    } });
}
