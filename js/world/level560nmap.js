// ---------- Level 560 η（タイルの迷路）の地形 ----------
// ・シャワー室のようなタイル張りの迷路。深い青の液がたまっている。
function buildLevel560n(seed) {
  const T = bkSet('y560', [(x, y) => x % 16 < 1 || y % 16 < 1 ? [150, 166, 178] : [214, 222, 226]], [(x, y) => x % 16 < 1 || y % 16 < 1 ? [140, 150, 160] : [190, 198, 202], (x, y, a) => a(x, y) > .2 ? [30, 64, 120] : [20, 44, 92]], [188, 196, 200]);
  return bkWorld({ name: 'level560n', seed: seed + 5607, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => { if (x % 6 === 0 && y % 6 === 0) return 0; if (x % 6 === 0) return ((x * 7 + (y / 6 | 0) * 13) % 5 < 2 && y % 6 > 0) ? 0 : -1; if (y % 6 === 0) return ((y * 11 + (x / 6 | 0) * 5) % 7 < 2) ? 0 : -1; return -1; }, floor: (x, y) => (x % 12 > 7 && y % 12 > 7) ? 1 : 0, lamps: [[3, 3], [15, 9], [27, 3], [9, 21], [21, 15], [27, 27]], ambient: .64, fog: [120, 150, 170], fogK: .065, light: .8, spawn: [3, 4.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 6; y < 32; y += 12) for (let x = 2; x < 32; x += 12) { for (let z = .24; z < .8; z += .07) c.tube([[x, y + 1.08, z], [x + 2, y + 1.08, z]], .016, T.plain, [170, 180, 188]); for (const a of [0, 2]) c.tube([[x + a, y + 1.08, .2], [x + a, y + 1.08, .82]], .022, T.plain, [140, 150, 160]); }
      for (let i = 0; i < 8; i++) { const x = 3 + (i % 4) * 8, y = 3 + (i / 4 | 0) * 14; p.post(x + 2, y, .82, [170, 176, 182], .04); BOX(x + 1.9, y - .1, x + 2.1, y + .1, .82, .86, p.P([150, 160, 170])); }
      bkGate(c, p, 22, 4, 'blue', ['Level 499 η', 'Level 37'], 'door', [120, 200, 230]);
      bkGate(c, p, 28, 22, 'iron', ['Level 906 η', 'Level 358 η'], 'door', [80, 84, 92]);
      bkGate(c, p, 3, 27, 'crawl', ['Level 930 η', 'Level 8 η'], 'hole', [60, 70, 80]);
      bkGate(c, p, 10, 10, 'fall', ['Level 665 η'], 'hole', [30, 60, 130]);

    } });
}
