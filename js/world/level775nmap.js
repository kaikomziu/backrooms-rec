// ---------- Level 775 η（楽園への道）の地形 ----------
// ・一本道だけが続く屋外。決して、道から外れないこと。
function buildLevel775n(seed) {
  const T = bkSet('z775n', [(x, y, a) => a(x, y) > 0.15 ? [72, 118, 66] : [90, 140, 80]], [(x, y) => [200, 180, 140], (x, y, a) => a(x, y) > 0.1 ? [98, 144, 66] : [120, 166, 80]], [130, 190, 248]);
  return bkWorld({ name: 'level775n', seed: seed + 5663, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => x % 32 >= 14 && x % 32 < 19 ? 0 : 1, sky: [90, 166, 248], skyLow: [214, 236, 255], ambient: .94, fog: [214, 232, 248], fogK: .012, light: 1, spawn: [16.5, 28.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 0; y < 32; y += 1) { for (const x of [13.8, 19.2]) p.post(x, y + .5, .16, [240, 236, 220], .08); } for (let i = 0; i < 90; i++) { const x = Q() < .5 ? 2 + Q() * 10 : 21 + Q() * 9, y = Q() * 31; if (Math.abs(x - 12.5) < 1 || Math.abs(x - 4.5) < 1 || Math.abs(x - 9.5) < 1 || Math.abs(x - 22.5) < 1 || Math.abs(x - 25.5) < 1) continue; p.glow(x, y, x + .06, y + .06, .04, .12, [255, 240 - Q() * 100, 200], .8, 20); }
      bkGate(c, p, 12.5, 2.5, 'end', ['Level 399', 'Level 72'], 'door', [255, 250, 220]);
      bkGate(c, p, 20.5, 18.5, 'off', ['Level 55 η', 'The Void'], 'ring', [110, 150, 90]);
      c.use(9.5, 9.5, 'phone');
    } });
}
