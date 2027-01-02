// ---------- Level 40 η（刑務所）の地形 ----------
// ・コンクリートと鉄の刑務所。看守のような人影は、丁寧に接すること。
function buildLevel40n(seed) {
  const T = bkSet('z40n', [(x, y) => y % 16 < 2 || (x + (y / 16 | 0) * 16) % 32 < 2 ? [92, 92, 90] : [128, 128, 126], (x, y) => [70, 72, 78]], [(x, y, a) => a(x, y) > 0.15 ? [92, 90, 88] : [112, 110, 106]], [96, 94, 92]);
  return bkWorld({ name: 'level40n', seed: seed + 5222, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 8 === 0 && y % 8 !== 4) || (y % 16 === 0 && x % 8 !== 4) ? 0 : -1, floor: (x, y) => 0, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.46, fog: [50, 48, 46], fogK: 0.06, light: 0.7, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 6; y < 32; y += 16) for (let x = 1; x < 31; x += 8) { for (let a = 0; a < 6; a += .5) if (a < 2.5 || a > 3.5) solid(x + a, y, x + a + .08, y + .08, 0, 1, p.P([62, 66, 74])); p.bed(x + .3, y + 2, [120, 124, 130]); }
      bkGate(c, p, 12.5, 2.5, 'lock', ['Level 40.1 η', 'Level 1.5 η'], 'door', [110, 118, 130]);
      c.use(9.5, 9.5, 'radio');
    } });
}
