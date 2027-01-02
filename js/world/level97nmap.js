// ---------- Level 97 η（階段と小ホール）の地形 ----------
// ・狭い通路と小さなホール。自販機やロッカーがある。気温はいつも16度。
function buildLevel97n(seed) {
  const T = bkSet('y97', [(x, y) => y % 128 > 112 ? [130, 110, 80] : [224, 220, 208]], [bkTile([196, 186, 160], [160, 150, 126], 32), (x, y) => [20, 20, 22]], [214, 212, 202]);
  return bkWorld({ name: 'level97n', seed: seed + 5306, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x === 27 && y === 27 ? 1 : 0, wall: (x, y) => { const a = x % 16, b = y % 16; if (a < 9 && b < 9) return a === 0 && (b < 3 || b > 6) || b === 0 && (a < 3 || a > 6) ? 0 : -1; if (a >= 9 && b >= 3 && b <= 5) return -1; if (b >= 9 && a >= 3 && a <= 5) return -1; return 0; }, lamps: [[4, 4], [12, 4], [20, 4], [28, 4], [4, 12], [4, 20], [20, 20], [28, 20], [12, 20], [20, 12], [4, 28]], ambient: .76, fog: [180, 176, 164], fogK: .032, light: .9, spawn: [4, 7, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const by of [0, 16]) for (const bx of [0, 16]) { const x = bx + 1, y = by + 1; solid(x, y, x + .7, y + .45, 0, .82, p.P([230, 232, 238])); p.glow(x + .05, y + .45, x + .65, y + .47, .36, .72, [170, 210, 255], 1); for (let i = 0; i < 4; i++) solid(x + 5.4 + i * .42, y, x + 5.78 + i * .42, y + .4, 0, .82, p.P(i % 2 ? [150, 156, 160] : [130, 140, 146])); solid(x + .2, y + 6.4, x + .6, y + 6.8, 0, .4, p.P([200, 60, 50])); }
      solid(5, 3.5, 6, 4.2, .14, .34, p.P([120, 130, 140]));
      bkGate(c, p, 12, 4, 'stay', ['Level 98 η'], 'door', [190, 180, 150]);
      bkGate(c, p, 20, 12.2, 'dark', ['Level 338 η'], 'door', [60, 60, 66]);
      bkGate(c, p, 5.5, 4.4, 'cart', ['Level 536 η'], 'stair', [120, 130, 140]);
      bkGate(c, p, 27.4, 27.4, 'tile', ['Level 52 η'], 'hole', [10, 10, 12]);
      bkGate(c, p, 4, 28, 'hall', ['Level 966 η'], 'door', [170, 140, 100]);
      bkGate(c, p, 28, 4, 'marble', ['Level -753 η'], 'door', [236, 236, 232]);
      c.use(1.5, 8, 'post');
      c.use(2, 2, 'vend');
    } });
}
