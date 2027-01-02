// ---------- Level 252 η（聞いている部屋）の地形 ----------
// ・クリーム色の壁と大理石の部屋が連なる。この空間は、感想を聞いている。
function buildLevel252n(seed) {
  const T = bkSet('y252', [(x, y) => y % 128 > 30 && y % 128 < 100 && x % 128 > 14 && x % 128 < 114 ? [232, 230, 210] : [224, 214, 166]], [(x, y, a, b) => b(x, y) > .25 ? [150, 156, 160] : [196, 198, 196]], [226, 222, 204]);
  return bkWorld({ name: 'level252n', seed: seed + 5593, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => bkRooms(8, 0)(x, y), lamps: [[4, 4], [20, 12], [12, 20], [28, 28]], ambient: .78, fog: [180, 172, 130], fogK: .04, light: .88, spawn: [4, 6.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const stand = (x, y) => { solid(x - .04, y - .04, x + .04, y + .04, 0, .62, p.P([36, 32, 30])); for (const [a, h] of [[-.16, .66], [0, .74], [.16, .66]]) { c.tube([[x, y, .54], [x + a, y, h - .04]], .014, T.plain, [36, 32, 30]); BOX(x + a - .015, y - .015, x + a + .015, y + .015, h - .04, h + .03, p.P([220, 214, 196])); } for (const a of [-.14, .14]) c.tube([[x, y, .14], [x + a, y, .01]], .016, T.plain, [36, 32, 30]); };
      for (let y = 4; y < 32; y += 8) for (let x = 4; x < 32; x += 8) { stand(x, y); p.glow(x - .9, y - .9, x + .9, y + .9, .985, .995, [255, 255, 246], 1.1); }
      bkGate(c, p, 12, 1.6, 'door', ['Level 0', 'Level 4', 'Level 188'], 'door', [210, 200, 160]);

      c.use(20, 20.6, 'voice');
    } });
}
