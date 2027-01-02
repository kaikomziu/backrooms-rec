// ---------- Level 31 η（観光地の遊園地）の地形 ----------
// ・電気も食料もある、観光地として知られる遊園地。
function buildLevel31n(seed) {
  const T = bkSet('y31', [(x, y) => x % 32 < 16 ? [230, 80, 80] : [244, 240, 230]], [bkTile([216, 190, 160], [180, 154, 128], 32), (x, y, a) => a(x, y) > .2 ? [96, 160, 70] : [78, 140, 58]], [140, 196, 250]);
  return bkWorld({ name: 'level31n', seed: seed + 5222, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 16 < 5 || y % 16 < 5 ? 0 : 1, sky: [120, 190, 250], skyLow: [220, 236, 250], ambient: .84, fog: [200, 220, 240], fogK: .022, light: .96, spawn: [2, 14, -Math.PI / 2],
    build: c => {
      bkGate(c, bkProps(c, T), 3.6, 12.6, 'to109n', ['Level 109 η'], 'ring', [255, 130, 70]);
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const rail = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283; rail.push([22 + Math.cos(a) * 7, 23 + Math.sin(a) * 6, 1.4 + Math.sin(a * 3) * .9]); } c.tube(rail, .07, T.plain, [220, 70, 60], 60); for (let i = 0; i < 40; i += 2) solid(rail[i][0] - .05, rail[i][1] - .05, rail[i][0] + .05, rail[i][1] + .05, 0, rail[i][2], p.P([236, 236, 230]));
      for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = 8 + Math.cos(a) * 3, z = 3.4 + Math.sin(a) * 3; c.tube([[8, 7, 3.4], [x, 7, z]], .025, T.plain, [230, 230, 240], 60); p.glow(x - .22, 6.8, x + .22, 7.2, z - .2, z + .1, [[255, 90, 90], [255, 210, 60], [80, 170, 255], [120, 220, 130]][i % 4], .8, 60); }
      for (const x of [6.4, 9.6]) p.post(x, 7, 3.4, [200, 200, 210], .2);
      for (const [x, y, col] of [[22, 6, [240, 130, 160]], [27, 10, [120, 180, 240]], [7, 23, [250, 200, 90]]]) { c.house(x - 1.5, y - 1, x + 1.5, y + 1, .7, T.walls[0], col, [200, 60, 60], .35, 36); }
      bkGate(c, p, 14, 13, 'pool', ['Level 37.5', 'Level 37'], 'hole', [80, 190, 230]);
      bkGate(c, p, 28, 14, 'kart', ['Level 278'], 'ring', [255, 120, 80]);
      bkGate(c, p, 22, 7.4, 'mirror', ['Level 308', 'Level 49 η'], 'door', [120, 180, 240]);
      bkGate(c, p, 27, 11.4, 'tenant', ['Level 455'], 'door', [120, 180, 240]);
      bkGate(c, p, 7, 24.4, 'hotel', ['Level 1.5 η'], 'door', [250, 200, 90]);
      bkGate(c, p, 12.6, 24.4, 'resto', ['Level 6.1 η'], 'door', [230, 80, 80]);
      bkGate(c, p, 2.5, 22, 'manhole', ['Level 8 η'], 'hole', [80, 80, 90]);
      c.use(8, 9, 'wheel');
      c.use(14, 20, 'crepe');
    } });
}
