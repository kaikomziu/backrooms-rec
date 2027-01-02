// ---------- Level 338 η（緑の夜間灯の廊下）の地形 ----------
// ・緑の夜間灯に照らされた、静かすぎる廊下と部屋。
function buildLevel338n(seed) {
  const T = bkSet('y338', [(x, y) => y % 128 > 112 ? [90, 120, 100] : [170, 196, 176]], [bkPlank([160, 170, 160])], [150, 176, 158]);
  return bkWorld({ name: 'level338n', seed: seed + 5628, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: () => 0, wall: bkRooms(8), lamps: [[4, 4], [20, 12], [12, 20], [28, 28]], ambient: .66, fog: [40, 96, 66], fogK: .046, light: .84, lightPower: 1.6, spawn: [4, 5, 0],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let ry = 0; ry < 4; ry++) for (let rx = 0; rx < 4; rx++) { const x = rx * 8 + 1, y = ry * 8 + 1; p.glow(x + .1, y + .02, x + .5, y + .06, .6, .72, [90, 255, 150], 2); if ((rx + ry) % 2) p.shelf(x + 5, y, 1.6, [180, 200, 184], [[200, 220, 204], [140, 170, 150]]); if ((rx * 3 + ry) % 4 === 0) { for (let i = 0; i < 4; i++) solid(x + 1 + i * .42, y + 5.9, x + 1.38 + i * .42, y + 6.3, 0, .82, p.P([110, 140, 120])); } }
      BOX(12, 9.02, 13.6, 9.04, .55, .72, p.P([20, 40, 30])); p.glow(12.1, 9.04, 13.5, 9.05, .58, .69, [120, 255, 170], 2); BOX(2.4, 17.02, 2.9, 17.04, .24, .8, p.P([230, 220, 190])); p.glow(20.2, 25.02, 20.9, 25.04, .2, .8, [170, 220, 220], .6);
      bkGate(c, p, 12.8, 9.2, 'neon', ['Level 339 η'], 'door', [90, 140, 110]);
      bkGate(c, p, 2.4, 15, 'locker', ['Level -3 η'], 'hole', [80, 120, 100]);
      bkGate(c, p, 2.6, 17.2, 'scroll', ['Level -666 η'], 'door', [190, 180, 150]);
      bkGate(c, p, 20.5, 25.2, 'mirror', ['The Insanity town η'], 'door', [150, 200, 200]);
      c.use(28, 4, 'clock');
    } });
}
