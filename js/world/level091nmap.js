// ---------- Level 0.91 η（黒いロビー）の地形 ----------
// ・壁も床も天井も黒い。濃い霧で、数歩先も見えない。
function buildLevel091n(seed) {
  const T = bkSet('z091n', [(x, y) => x % 10 < 2 ? [20, 20, 22] : [30, 30, 32]], [(x, y, a) => a(x, y) > 0.15 ? [14, 14, 16] : [24, 24, 26]], [22, 22, 24]);
  return bkWorld({ name: 'level091n', seed: seed + 5600, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.4, fog: [40, 42, 46], fogK: 0.16, light: 0.62, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[3, 3], [11, 6], [19, 3], [27, 6], [5, 14], [21, 13], [29, 18], [3, 22], [13, 21], [19, 27], [27, 27], [5, 29]]) { p.glow(x, y, x + .9, y + .16, .985, .99, [170, 180, 190], .7); }
      bkGate(c, p, 12.5, 2.5, 'wall', ['Level 0 η', 'Level 0 η', 'Level 0.89 η'], 'ring', [150, 160, 170]);
      bkGate(c, p, 20.5, 18.5, 'thick', ['The Frontrooms', 'Level 0 η'], 'ring', [235, 240, 245]);
      c.use(9.5, 9.5, 'dizzy');
    } });
}
