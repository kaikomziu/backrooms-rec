// ---------- Level 696 η（高層階と照葉樹の森）の地形 ----------
// ・薄暗い高級な商業ビルの上層階と、窓の外の森。
function buildLevel696n(seed) {
  const T = bkSet('y696', [(x, y) => y % 128 > 100 ? [70, 44, 30] : [96, 62, 44]], [(x, y, a) => a(x, y) > .25 ? [150, 90, 48] : [134, 78, 42], (x, y, a) => a(x, y) > .2 ? [54, 92, 46] : [40, 74, 36]], [30, 24, 22]);
  return bkWorld({ name: 'level696n', seed: seed + 5677, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => y > 22 ? 1 : 0, wall: (x, y) => x % 16 === 0 && y < 21 && y % 8 > 2 ? 0 : -1, lamps: [[4, 4], [12, 4], [20, 4], [28, 4], [4, 12], [20, 12], [12, 18], [28, 18]], ambient: .68, fog: [60, 44, 34], fogK: .036, light: .86, spawn: [8, 19, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 3; y < 22; y += 6) for (let x = 3; x < 32; x += 6) { p.post(x, y, 1, [110, 66, 44], .34); p.glow(x + 1.4, y + 1.4, x + 1.5, y + 1.5, .97, .99, [255, 220, 170], 3); }
      solid(20, 6, 25, 7, 0, .34, p.P([196, 160, 110])); for (let x = 20.2; x < 25; x += .8) p.sofa(x, 7.3, [90, 40, 30], .45); solid(20.4, 4.4, 24.6, 5.2, .1, .6, p.P([50, 90, 110])); p.glow(20.5, 5.2, 24.5, 5.22, .2, .52, [90, 200, 230], .9); for (let i = 0; i < 9; i++) p.glow(20.7 + i * .4, 5.22, 20.86 + i * .4, 5.23, .26 + Q() * .2, .31 + Q() * .2, [255, 150, 90], 1);
      for (let i = 0; i < 60; i++) { const x = Q() * 31, y = 23.5 + Q() * 8; if (Math.abs(x - 8) < 1.6) continue; p.tree(x, y, 1.4 + Q(), [46, 100 + Q() * 30, 50], .6); }
      solid(27, 26, 28.4, 26.8, 0, .7, p.P([180, 186, 180]));
      bkGate(c, p, 6, 2, 'lift', ['Level 110 η'], 'door', [150, 130, 90]);
      bkGate(c, p, 27, 2, 'fire', ['Level 697 η'], 'door', [170, 60, 50]);
      bkGate(c, p, 27.7, 27, 'cubicle', ['Level 510 η'], 'door', [180, 186, 180]);
      c.use(22.5, 8.2, 'tank');
      c.use(22, 10, 'sushi');
    } });
}
