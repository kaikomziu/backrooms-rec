// ---------- Level 295 η（これ以上ない廊下）の地形 ----------
// ・幅の変わる、ホテルのような廊下。灯りのまばらな区間には近づかない。
function buildLevel295n(seed) {
  const T = bkSet('z295n', [(x, y) => x % 16 < 2 ? [140, 104, 76] : [170, 130, 96]], [(x, y) => x % 8 < 1 || y % 8 < 1 ? [96, 38, 36] : [120, 50, 46]], [190, 176, 150]);
  return bkWorld({ name: 'level295n', seed: seed + 5642, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 5 === 3 && y % 16 !== 8) || (x % 5 === 4 && y % 22 > 25 && y % 16 !== 8 && x % 10 === 1) ? 0 : -1, floor: (x, y) => 0, lamps: [[12, 4], [17, 12], [22, 20], [7, 26], [2, 8]], ambient: 0.5, fog: [60, 44, 34], fogK: 0.07, light: 0.78, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 3; y < 32; y += 5) for (let x = 0; x < 30; x += 5) p.glow(x + 1.01, y, x + 1.05, y + .16, .56, .66, [255, 220, 150], 1.4, 14);
      bkGate(c, p, 12.5, 2.5, 'green', ['Level 15 η'], 'door', [80, 160, 100]);
      bkGate(c, p, 20.5, 18.5, 'cold', ['Level 24 η'], 'ring', [180, 220, 250]);
      bkGate(c, p, 4.5, 10.5, 'nuke', ['Level 76 η'], 'door', [230, 200, 40]);
      c.use(9.5, 9.5, 'stain');
    } });
}
