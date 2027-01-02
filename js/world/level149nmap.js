// ---------- Level 149 η（不可能網路）の地形 ----------
// ・折れ曲がる壁にはさまれた、狭くて白い隙間。木の扉がどこまでも並ぶ。
function buildLevel149n(seed) {
  const T = bkSet('z149n', [(x, y) => x % 20 < 2 ? [204, 200, 192] : [226, 222, 214]], [(x, y) => x % 4 < 1 || y % 4 < 1 ? [184, 178, 168] : [206, 200, 190]], [214, 210, 200]);
  return bkWorld({ name: 'level149n', seed: seed + 5628, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => ((x + (y % 12 < 6 ? y % 12 : 12 - y % 12) + 2) % 9 === 0 && y % 8 !== 1) ? 0 : -1, floor: (x, y) => 0, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: 0.56, fog: [120, 114, 104], fogK: 0.065, light: 0.76, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 1; y < 32; y += 3) for (let x = 2; x < 32; x += 9) { const ox = x + (y % 12 < 6 ? y % 12 : 12 - y % 12) * -1 + 2; if (ox > 1 && ox < 30) BOX(ox + .02, y, ox + .08, y + .7, 0, .72, p.P([140, 100, 62])); }
      bkGate(c, p, 12.5, 2.5, 'lift', ['Level 110 η'], 'door', [150, 160, 170]);
      bkGate(c, p, 20.5, 18.5, 'fire', ['Level 150 η'], 'door', [190, 60, 50]);
      bkGate(c, p, 4.5, 10.5, 'name', ['Level 51 η'], 'door', [160, 120, 70]);
      c.use(9.5, 9.5, 'door');
    } });
}
