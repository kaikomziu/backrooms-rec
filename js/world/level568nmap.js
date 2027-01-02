// ---------- Level 568 η（おやすみの森）の地形 ----------
// ・三日月の下の、明るい夜の森。光るキノコと、強い眠気。
function buildLevel568n(seed) {
  const T = bkSet('z568n', [(x, y, a) => a(x, y) > 0.15 ? [44, 42, 62] : [60, 58, 80]], [(x, y, a) => a(x, y) > 0.1 ? [32, 50, 56] : [40, 62, 66]], [26, 30, 64]);
  return bkWorld({ name: 'level568n', seed: seed + 5663, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => 0, sky: [20, 24, 60], skyLow: [70, 80, 140], ambient: .52, fog: [44, 56, 96], fogK: .05, light: .8, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 64; i++) { const x = Q() * 31 + .5, y = Q() * 31 + .5; if (x > 11 && x < 22) continue; p.tree(x, y, 2 + Q() * 1.2, [36, 70, 78], .5); } for (let i = 0; i < 26; i++) { const x = 11 + Q() * 11, y = Q() * 31; if (x > 14.5 && x < 18) continue; p.post(x, y, .14, [200, 220, 220], .04); p.glow(x - .09, y - .09, x + .09, y + .09, .14, .2, [90, 250, 210], 1.6, 20); } for (const [a, b] of [[0, 0], [.14, .1], [.24, .28], [.24, .5], [.14, .68], [0, .78]]) p.glow(15.6 + a, .6, 15.82 + a, .64, 2.2 + b, 2.38 + b, [250, 240, 190], 2, 60);
      bkGate(c, p, 12.5, 2.5, 'moon', ['Level 24'], 'ring', [250, 240, 190]);
      bkGate(c, p, 20.5, 18.5, 'shroom', ['Level 23'], 'ring', [90, 250, 210]);
      bkGate(c, p, 4.5, 10.5, 'window', ['Level 569 η'], 'door', [120, 130, 150]);
      c.use(9.5, 9.5, 'sky');
    } });
}
