// ---------- Level 111 η（繁華街）の地形 ----------
// ・看板だらけの雑居ビルが建ち並ぶ、日本の繁華街に似た街。比較的安全。
function buildLevel111n(seed) {
  const T = bkSet('z111', [(x, y) => x % 64 > 20 && x % 64 < 44 && y % 128 > 40 && y % 128 < 96 ? [250, 220, 150] : [120, 116, 124]], [(x, y, a) => a(x, y) > .3 ? [92, 88, 100] : [76, 72, 86], bkTile([140, 120, 124], [110, 96, 100], 16)], [200, 200, 220]);
  return bkWorld({ name: 'level111n', seed: seed + 5551, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: x => x > 13 && x < 19 ? 0 : 1, sky: [150, 196, 232], skyLow: [236, 214, 220], ambient: .78, fog: [180, 170, 200], fogK: .03, light: .9, spawn: [16, 24, -Math.PI / 2],
    build: c => {
      bkGate(c, bkProps(c, T), 17.8, 23, 'to31n', ['Level 31 η'], 'ring', [255, 200, 90]);
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const C = [[255, 70, 90], [255, 214, 50], [60, 200, 255], [110, 240, 140], [255, 120, 220], [250, 250, 245]];
      for (const [x0, x1, f] of [[8, 12.4, 1], [19.6, 24, -1]]) for (let y = .5; y < 30; y += 4) { const h = 2 + Q() * 1.4, col = [[150, 140, 150], [170, 150, 130], [110, 120, 150], [190, 180, 176]][Q() * 4 | 0]; solid(x0, y, x1, y + 3.6, 0, h, { tex: T.walls[0].near, col, far: 40 });
        const face = f > 0 ? x1 : x0; for (let i = 0; i < 4; i++) { const Y = y + .2 + i * .85, z = .6 + Q() * .8, s = .7 + Q() * .6, cl = C[Q() * C.length | 0]; p.glow(Math.min(face, face + f * .34), Y, Math.max(face, face + f * .34), Y + .06, z, z + s, cl, 1.1); for (let k = 0; k < 4; k++) BOX(Math.min(face + f * .06, face + f * .28), Y + .06, Math.max(face + f * .06, face + f * .28), Y + .07, z + .08 + k * s / 5, z + .14 + k * s / 5, p.P([30, 30, 40])); }
        p.glow(Math.min(face, face + f * .03), y + .5, Math.max(face, face + f * .03), y + 2.9, .06, .56, [255, 226, 170], .8); }
      for (let y = 2; y < 32; y += 7) { p.post(13, y, 2.4); p.post(19, y + 3, 2.4); } c.tube([[13, 0, 2.3], [13, 32, 2.3]], .007, T.plain, [30, 30, 34], 36); c.tube([[19, 0, 2.2], [19, 32, 2.2]], .007, T.plain, [30, 30, 34], 36);
      for (let i = 0; i < 7; i++) p.glow(12.6, 10 + i * .45, 12.9, 10.3 + i * .45, .9, 1.16, [255, 90, 50], 1.6);
      solid(16.4, 2, 17.8, 2.12, 0, .9, p.P([70, 90, 80])); p.glow(16.4, 2.12, 17.8, 2.14, .7, .86, [120, 230, 160], 1.1); c.use(17.1, 2.6, 'station');
      c.use(13.2, 7, 'shop'); c.use(18.8, 16, 'ramen'); c.use(13.2, 18, 'unsigned');
    } });
}
