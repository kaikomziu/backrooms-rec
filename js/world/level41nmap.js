// ---------- Level 41η（絹の道）の地形 ----------
// ・硝子の丸天井の商店街がまっすぐ続く。両側に店の台
const q41Tex = () => bkTex('41', T => ({
  walls: [T((x, y) => x % 64 < 5 ? [120, 108, 96] : y % 128 > 40 && x % 64 > 10 && x % 64 < 58 ? [86, 74, 70] : [206, 196, 178])],
  floors: [T((x, y) => (x + (y / 24 | 0) * 12) % 32 < 2 || y % 24 < 2 ? [106, 100, 96] : [160, 152, 144])],
  ceil: T((x, y) => x % 64 < 4 || y % 64 < 4 ? [150, 140, 128] : [236, 242, 250]), plain: T(bkFlat([240, 236, 228])),
}));
const Q41_LAMPS = [1, 7, 13, 19, 25, 31].map(y => [15, y]);
const Q41_SHOPS = [['zakka', '雑貨屋', [220, 120, 90]], ['book', '書店', [110, 140, 200]], ['drug', '薬局', [110, 190, 130]], ['cloth', '服屋', [200, 130, 190]], ['elec', '電気屋', [230, 200, 90]], ['rest', 'レストラン', [230, 90, 80]]];
function buildLevel41n(seed) {
  const T = q41Tex();
  return bkWorld({ name: 'level41n', seed: seed + 410, wall: x => x === 12 || x === 19 ? 0 : -1, walls: T.walls, floors: T.floors, floor: () => 0, ceilTex: T.ceil, ambient: .84, lamps: Q41_LAMPS, lightPower: .5, fog: [196, 188, 176], fogK: .024, light: .92, spawn: [16, 18, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, lathe, tube, door, Q } = c, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q41_LAMPS) { BOX(16, y, 16.02, y + .02, .88, 1, plain([90, 80, 70])); lathe(16, y, .76, [[.02, 0], [.09, .05], [.08, .1], [.02, .13]], T.plain, [255, 244, 214], 10, 30); }
      // アーチの梁
      for (let y = 2; y < 32; y += 2.5) tube([[13, y, .45], [13.4, y, .72], [14.5, y, .93], [16, y, .99], [17.5, y, .93], [18.6, y, .72], [19, y, .45]], .075, T.plain, [150, 132, 110], 30);
      // 店の台と看板
      Q41_SHOPS.forEach(([id, , col], i) => { const west = i % 2 === 0, y = 3 + (i / 2 | 0) * 9, x = west ? 13 : 18.2;
        solid(x, y, x + .8, y + 2, 0, .34, plain([150, 108, 76])); for (let k = 0; k < 5; k++) BOX(x + .15, y + .15 + k * .36, x + .65, y + .4 + k * .36, .34, .4 + Q() * .14, plain(col.map(v => v * (.7 + Q() * .4))));
        const f = west ? 13.02 : 18.98, o = west ? .03 : -.03; BOX(Math.min(f, f + o), y + .2, Math.max(f, f + o), y + 1.8, .68, .88, { col, emit: .9 }); use(west ? x + 1.4 : x - .6, y + 1, id); });
      // 看板、豪華な扉、「出口」、噴水
      BOX(15.2, 30, 16.8, 30.04, .55, .8, { col: [230, 70, 60], emit: .8 }); for (const x of [15.25, 16.7]) solid(x, 30, x + .05, 30.04, 0, .55, plain([80, 70, 60])); use(16, 29.4, 'back');
      door(13.7, 30.02, [206, 170, 80], 'lux', 'Level 420.1 η', 1, T.plain);
      solid(13, 29.6, 14.4, 30, 0, 1, { tex: T.walls[0].near });
      solid(17.6, 29.6, 19, 30, 0, 1, { tex: T.walls[0].near }); door(18.3, 30.02, [90, 190, 120], 'exit', 'The Backrooms Expansion City η', 1, T.plain);
      lathe(16, 9, 0, [[1, 0], [1.05, .16], [.9, .17], [.2, .1], [.1, .45], [.34, .5], [.05, .56]], T.plain, [190, 206, 220], 14, 30); solid(15.2, 8.2, 16.8, 9.8, 0, .02, plain([150, 160, 170])); BOX(15.4, 8.4, 16.6, 9.6, .15, .155, { col: [120, 200, 240], emit: .6 }); use(16, 10.6, 'fountain');
      for (const [x, y, col] of [[18.1, 22, [255, 90, 190]], [18.5, 22.4, [90, 220, 255]], [18.8, 21.8, [255, 220, 90]]]) BOX(x, y, x + .1, y + .1, 0, .3 + Q() * .4, { col, emit: 1.4 }); use(17.9, 23, 'neon');
      c.person(14.6, 15, [60, 100, 130], T.plain); use(15.3, 15, 'talk'); c.person(17.4, 25, [130, 70, 70], T.plain); use(16.7, 25, 'trade');
    } });
}
