// ---------- Level -0.1 η（閉店した喫茶店）の地形 ----------
// ・明かりの消えた、小さな喫茶店。時計が 24 時になる前に出ること。
function buildLevelm01n(seed) {
  const T = bkSet('zm01n', [(x, y) => x % 14 < 2 ? [72, 50, 38] : [92, 66, 50]], [(x, y) => x % 10 < 1 || y % 10 < 1 ? [54, 40, 30] : [84, 62, 46]], [60, 46, 38]);
  return bkWorld({ name: 'levelm01n', seed: seed + 5964, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => x % 16 === 0 && y % 16 !== 8 || y % 16 === 0 && x % 16 !== 8 ? 0 : -1, lamps: [[8, 8], [24, 8], [8, 24], [24, 24]], ambient: .38, fog: [26, 18, 14], fogK: .08, light: .68, spawn: [8.5, 13.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const oy of [3, 19]) for (const ox of [3, 19]) { solid(ox, oy, ox + 6, oy + .7, 0, .4, p.P([110, 72, 46])); for (let i = 0; i < 5; i++) BOX(ox + .5 + i * 1.2, oy + 1, ox + .8 + i * 1.2, oy + 1.3, 0, .24, p.P([70, 44, 30])); p.table(ox + 2, oy + 5, [120, 82, 52]); p.table(ox + 5, oy + 7, [120, 82, 52]); }
      bkGate(c, p, 12.5, 2.5, 'sleep', ['Level 1'], 'ring', [220, 190, 140]);
      bkGate(c, p, 20.5, 18.5, 'plate', ['Level 0.1'], 'door', [110, 80, 56]);
      c.use(9.5, 9.5, 'clock');
      c.use(22.5, 27.5, 'dish');
    } });
}
