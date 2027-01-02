// ---------- Level 109 η（日没後の遊園地）の地形 ----------
// ・レンガの道と遊具が延々と続く、日没後の遊園地。
function buildLevel109n(seed) {
  const T = bkSet('y109', [(x, y) => x % 32 < 16 ? [110, 50, 80] : [180, 150, 130]], [bkTile([140, 72, 56], [96, 50, 40], 24)], [40, 24, 54]);
  return bkWorld({ name: 'level109n', seed: seed + 5600, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: () => 0, sky: [22, 22, 60], skyLow: [220, 110, 60], ambient: .62, fog: [90, 52, 60], fogK: .03, light: .86, lightPower: 1.6, spawn: [16, 29, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, x = 16 + Math.cos(a) * 3.4, z = 3.8 + Math.sin(a) * 3.4; c.tube([[16, 8, 3.8], [x, 8, z]], .025, T.plain, [230, 230, 250], 70); p.glow(x - .14, 7.9, x + .14, 8.1, z - .14, z + .14, [[255, 120, 200], [140, 220, 255], [255, 230, 120]][i % 3], 2, 70); }
      for (const x of [14.4, 17.6]) p.post(x, 8, 3.8, [200, 200, 220], .2);
      for (const [cx, cy] of [[7, 20], [25, 20]]) { lathe(cx, cy, 0, [[2.2, 0], [2.2, .08], [.01, .1]], T.walls[0], [200, 170, 150], 16, 30); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, x = cx + Math.cos(a) * 1.3, y = cy + Math.sin(a) * 1.3; lathe(x, y, .1, [[.22, 0], [.34, .22], [.36, .24], [.3, .24]], T.plain, [[240, 140, 170], [150, 200, 240], [250, 220, 130]][i % 3], 12, 30); solid(x - .3, y - .3, x + .3, y + .3, 0, .02, p.P([160, 120, 100])); } }
      for (let y = 4; y < 32; y += 5) { p.lamp(12.6, y, [255, 210, 140], 1.4); p.lamp(19.4, y, [255, 210, 140], 1.4); }
      bkGate(c, p, 27, 27, 'lost', ['Level 11', 'Level 4', 'Level 420 η'], 'door', [120, 160, 200]);
      bkGate(c, p, 5, 27, 'lift', ['Level 110 η'], 'door', [170, 172, 180]);
      bkGate(c, p, 5, 5, 'hotel', ['Level 5'], 'door', [180, 150, 130]);
      bkGate(c, p, 27, 5, 'ghost', ['Level 45 η', 'Level 6'], 'door', [60, 40, 70]);
      c.use(16, 9.6, 'wheel');
    } });
}
