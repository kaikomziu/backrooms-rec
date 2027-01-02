// ---------- Level 1.2 η（扉の続く廊下）の地形 ----------
// ・黄色い壁紙と、橙と白の市松の床。扉だらけの廊下。
function buildLevel1x2n(seed) {
  const T = bkSet('y1x2', [(x, y) => y % 128 > 74 ? [184, 84, 40] : (x % 32 < 2 || (x + y) % 40 < 2) ? [196, 172, 100] : [226, 206, 136]], [bkTile([214, 110, 50], [236, 228, 214], 32), (x, y) => [236, 228, 214]], [222, 208, 160]);
  return bkWorld({ name: 'level1x2n', seed: seed + 6055, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => (x + y) % 2, wall: (x, y) => { const a = x % 8, b = y % 16; if (a === 0) return b > 2 && b < 6 ? -1 : 0; return b === 0 ? (a > 2 && a < 6 ? -1 : 0) : a >= 6 && b > 7 ? 0 : -1; }, lamps: [[3, 3], [11, 11], [19, 3], [27, 11], [3, 19], [19, 27], [11, 27], [27, 19]], ambient: .72, fog: [150, 110, 60], fogK: .042, light: .88, spawn: [3, 12, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 1; y < 32; y += 16) for (let x = 1; x < 32; x += 8) for (const d of [1.6, 3.8]) { BOX(x + d, y + .005, x + d + .66, y + .025, 0, .8, p.P([170, 76, 38])); p.glow(x + d + .5, y + .025, x + d + .56, y + .04, .38, .42, [230, 200, 130], .6); }
      bkGate(c, p, 11, 9.2, 'metal', ['Level 1.5 η'], 'door', [150, 156, 166]);
      bkGate(c, p, 19, 9.2, 'smell', ['Level 411 η', 'Level 6.1 η'], 'door', [170, 110, 60]);
      bkGate(c, p, 27, 25.2, 'wander', ['Level 1 η'], 'door', [200, 180, 110]);
      c.use(4, 2, 'knob');
    } });
}
