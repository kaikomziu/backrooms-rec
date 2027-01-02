// ---------- Level 52（学校）の地形 ----------
// ・アメリカの高校のような白い廊下。両側に教室とロッカーが続く。
function buildLevel52(seed) {
  const T = bkSet('y52', [(x, y) => y % 128 > 112 ? [120, 120, 128] : [214, 214, 206], (x, y) => x % 16 < 2 || y % 128 < 3 ? [40, 66, 100] : y % 40 > 34 && x % 16 > 11 ? [200, 200, 200] : [62, 100, 148]], [(x, y) => x % 32 < 2 || y % 32 < 2 ? [150, 150, 146] : [192, 190, 180]], [222, 222, 216]);
  return bkWorld({ name: 'level52', seed: seed + 4473, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => { if (x === 12 || x === 19) return y % 8 === 3 || y % 8 === 4 ? -1 : 1; if ((x < 12 || x > 19) && y % 8 === 0) return 0; return x === 0 ? 0 : -1; }, lamps: [[15, 2], [16, 8], [15, 14], [16, 20], [15, 26], [6, 4], [26, 12], [6, 20], [26, 28]], ambient: .8, fog: [150, 150, 146], fogK: .04, light: .9, spawn: [16, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 1; y < 32; y += 8) for (const bx of [2, 22]) for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { const x = bx + r * 2.6, yy = y + 1.4 + q * 2.6; p.table(x, yy, [196, 160, 110], .7, .45); BOX(x + .2, yy + .6, x + .5, yy + .9, .14, .18, p.P([80, 110, 150])); BOX(x + .2, yy + .86, x + .5, yy + .9, .18, .4, p.P([80, 110, 150])); }
      for (let y = 7; y < 32; y += 8) { p.glow(13.02, y - .4, 13.04, y + .4, .5, .72, [255, 240, 190], .6); }
      bkGate(c, p, 15.5, 2, 'front', ['Level 11'], 'door', [70, 100, 150]);
      bkGate(c, p, 15.5, 24, 'exit', ['Level 53', 'Level 53 η'], 'door', [150, 80, 70]);
      c.use(13, 12, 'sign');
      c.use(3, 3.4, 'desk');
      c.use(24.6, 20, 'snack');
    } });
}
