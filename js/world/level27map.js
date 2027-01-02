// ---------- Level 27（洞窟の温泉）の地形 ----------
// ・滝の落ちる小さな温泉。敵はいない。落ち着く場所。
function buildLevel27(seed) {
  const T = bkSet('z27', [(x, y, a) => a(x, y) > 0.1 ? [88, 74, 62] : [118, 100, 84]], [(x, y, a) => a(x, y) > 0.15 ? [116, 98, 80] : [140, 120, 100], (x, y) => [70, 160, 170]], [76, 66, 58]);
  return bkWorld({ name: 'level27', seed: seed + 4487, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => Math.hypot(x % 32 - 16, y % 32 - 16) > 15 && x % 32 !== 16 && y % 32 !== 16 ? 0 : -1, floor: (x, y) => Math.hypot(x % 32 - 16, y % 32 - 16) < 6 ? 1 : 0, lamps: [[16, 16], [9, 9], [23, 23]], ambient: .54, fog: [110, 120, 116], fogK: .055, light: .76, spawn: [16.5, 26.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      p.glow(9.9, 15.4, 10.3, 16.6, 0, 1, [190, 235, 245], .6); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, x = 16 + Math.cos(a) * 6.2, y = 16 + Math.sin(a) * 6.2; if (Math.abs(x - 16) > 1) BOX(x - .25, y - .2, x + .25, y + .2, 0, .14 + Q() * .1, p.P([130, 112, 96])); }
      bkGate(c, p, 12.5, 2.5, 'stair', ['Level 0 η'], 'ring', [230, 220, 190]);
      c.use(9.5, 9.5, 'soak');
      c.use(17.5, 11.5, 'drink');
    } });
}
