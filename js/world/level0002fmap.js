// ---------- Level 0.002（瞬く大廊下）の地形 ----------
// ・息苦しいほど長い大廊下。明かりが激しく瞬く。まれに休める広間がある。
function buildLevel0002f(seed) {
  const T = bkSet('z0002f', [(x, y) => x % 10 < 2 ? [164, 146, 68] : [188, 168, 80]], [(x, y, a) => a(x, y) > 0.1 ? [110, 94, 52] : [140, 120, 68]], [170, 156, 96]);
  return bkWorld({ name: 'level0002f', seed: seed + 5824, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => x % 8 === 0 && y % 16 !== 8 ? 0 : -1, lamps: [[4, 2], [12, 18], [20, 2], [28, 18]], ambient: .36, fog: [58, 50, 22], fogK: .085, light: .74, spawn: [12.5, 29.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const x of [4, 12, 20, 28]) for (let y = 2; y < 32; y += 5) p.glow(x - .5, y, x + .5, y + .16, .985, .99, [255, 240, 150], y % 2 ? 1.4 : .3); p.table(26, 8, [140, 110, 70]); p.sofa(27, 11, [110, 120, 80]);
      bkGate(c, p, 12.5, 2.5, 'back', ['Level 0 η'], 'ring', [255, 235, 130]);
      c.use(17.5, 11.5, 'meal');
    } });
}
