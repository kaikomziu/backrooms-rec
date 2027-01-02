// ---------- Level 0.7（狭い通路）の地形 ----------
// ・どこまでも続く狭い通路。傷んだ壁。「左へ曲がれ」の放送。
function buildLevel07(seed) {
  const T = bkSet('z07', [(x, y, a) => a(x, y) > 0.08 ? [98, 80, 60] : [150, 128, 96]], [(x, y, a) => a(x, y) > 0.1 ? [66, 54, 42] : [92, 76, 58]], [120, 104, 84]);
  return bkWorld({ name: 'level07', seed: seed + 4473, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 4 === 2 && y % 8 !== 2) || (y % 8 === 0 && x % 8 !== 4) ? 0 : -1, lamps: [[2, 4], [10, 12], [18, 4], [26, 12], [6, 20], [14, 28], [22, 20], [30, 28]], ambient: .4, fog: [50, 40, 30], fogK: .085, light: .66, spawn: [4.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const x of [2.5, 10.5, 18.5, 26.5]) { BOX(x, 4, x + .4, 4.4, .6, .86, p.P([70, 72, 70])); p.glow(x + .1, 4.4, x + .3, 4.41, .68, .76, [255, 120, 60], 1); }
      bkGate(c, p, 12.5, 2.5, 'left', ['Level 0 η'], 'ring', [230, 190, 120]);
      bkGate(c, p, 20.5, 18.5, 'signal', ['Level 1', 'Level 2'], 'door', [90, 90, 86]);
      c.use(9.5, 9.5, 'radio');
    } });
}
