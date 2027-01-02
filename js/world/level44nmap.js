// ---------- Level 44 η（徘徊禁止領域）の地形 ----------
// ・黄色い蛍光灯の続く病院。薄暗い所でナースコールが鳴る。
// 血だまりの床。色は設定の「血の色」に従う（core/blood.js）
let z44Blood = null;
function buildLevel44n(seed) {
  const T = bkSet('z44', [(x, y) => y % 128 > 70 && y % 128 < 80 ? [90, 130, 110] : [214, 200, 140]], [bkTile([188, 176, 130], [150, 140, 104], 32), bkTile([130, 140, 128], [104, 112, 104], 32)], [220, 210, 150]);
  if (!z44Blood) { const b = T.floors[0].near.r, n = Math.round(Math.sqrt(b.length)), fb = makeFbm(44); z44Blood = bloodTex(T.floors[0], Float32Array.from(b, (_, q) => Math.max(0, Math.min(1, .45 + fb(q % n, q / n | 0) * 1.6)))); }
  return bkWorld({ name: 'level44n', seed: seed + 5250, walls: T.walls, floors: [...T.floors, z44Blood], ceilTex: T.ceil, floor: (x, y) => x >= 26 && x < 30 && y >= 18 && y < 21 ? 2 : x > 16 && y > 16 ? 1 : 0, wall: (x, y) => { const a = x % 8, b = y % 16; if (b >= 6 && b <= 10) return -1; if (b === 5 || b === 11) return a >= 3 && a <= 5 ? -1 : 0; return a === 0 ? 0 : -1; }, lamps: [[4, 8], [12, 8], [20, 8], [4, 24], [12, 24], [4, 2], [20, 14], [28, 30]], ambient: .56, fog: [120, 108, 60], fogK: .052, light: .8, spawn: [2, 8, 0],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let x = .5; x < 32; x += 8) for (const y of [1, 12]) { p.bed(x + .4, y + .3, [150, 170, 190]); p.bed(x + 5.8, y + .3, [150, 170, 190]); p.post(x + 1.4, y + .4, .6, [190, 192, 196], .04); p.glow(x + 1.33, y + .33, x + 1.47, y + .47, .6, .68, [230, 240, 250], .5); p.crate(x + 5.8, y + 2.6, .3, [200, 200, 190]); }
      for (let x = 3; x < 32; x += 8) for (const y of [6.1, 22.1]) solid(x, y, x + 1.4, y + .25, 0, .18, p.P([110, 130, 120]));
      p.glow(28.2, 17.04, 28.6, 17.08, .82, .9, [255, 60, 50], 2.4);
      c.use(4, 2.4, 'sleep'); c.use(12.5, 9.5, 'ward'); c.use(20, 24, 'noclip'); p.glow(19.6, 23.6, 20.4, 24.4, .001, .006, [40, 30, 20], .2);
    } });
}
