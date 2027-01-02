// ---------- Level 61η（薄暗い通路）の地形 ----------
// ・木の壁とコンクリートの床の、入り組んだ民家の廊下。電球はまばら
const q61Tex = () => bkTex('61x', T => ({
  walls: [T((x, y) => x % 32 < 2 ? [46, 32, 24] : y % 85 < 3 ? [58, 42, 30] : [96, 70, 48])],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [96, 92, 86] : [78, 74, 70]), T((x, y) => x % 64 < 3 || y % 128 < 3 ? [50, 56, 36] : [128, 122, 82])],
  ceil: T(bkPlank([62, 44, 32], 21)), wood: T(bkPlank([90, 60, 40], 16)), plain: T(bkFlat([220, 214, 200])),
}));
const Q61_LAMPS = [[1, 1], [16, 1], [6, 11], [21, 11], [11, 16], [26, 21], [1, 26], [16, 26]];
const Q61_DARK = (x, y) => x >= 20 && x < 27 && y >= 25 && y < 27;
function buildLevel61x(seed) {
  const T = q61Tex();
  // 5 マス周期の格子（廊下の幅 2）。ところどころを板壁で塞いで、曲がり角を作る
  const SHUT = new Set(['1,0,h', '3,2,h', '0,3,v', '2,4,v', '4,1,v', '1,3,h']);
  const wall = (x, y) => { const a = x % 5, b = y % 5, i = x / 5 | 0, j = y / 5 | 0; if (x >= 30 || y >= 30) return -1; if (a >= 2 && b >= 2) return 0; if (a >= 2 && b < 2 && SHUT.has(`${i},${j},h`) && a === 3) return 0; if (b >= 2 && a < 2 && SHUT.has(`${i},${j},v`) && b === 3) return 0; return -1; };
  return bkWorld({ name: 'level61x', seed: seed + 610, wall, floor: (x, y) => x >= 30 && y >= 30 ? 1 : 0, walls: T.walls, floors: T.floors, ceilTex: T.ceil,
    ambient: .46, lamps: Q61_LAMPS, lightRadius: 3.4, lightPower: 1.1, fog: [14, 10, 8], fogK: .07, light: .72, spawn: [1, 14, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, door, lathe } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q61_LAMPS) { BOX(x + .49, y + .49, x + .51, y + .51, .86, 1, plain([30, 26, 22])); BOX(x + .45, y + .45, x + .55, y + .55, .76, .87, { col: [255, 190, 100], emit: 1.5 }); }
      // 錆びた機械と、埃の山
      for (const [x, y] of [[.05, 7], [10.05, 22], [20.05, 3]]) { solid(x, y, x + .4, y + .8, 0, .5, plain([110, 84, 66])); BOX(x + .4, y + .15, x + .42, y + .35, .3, .44, plain([60, 70, 60])); lathe(x + .2, y + .6, .5, [[.1, 0], [.08, .12], [.02, .14]], T.plain, [140, 100, 70], 8, 14); use(x + .8, y + .4, 'machine'); }
      if (l20Has('Level 63 η')) { lathe(25.5, 16.4, 0, [[.4, 0], [.25, .12], [.08, .2], [.01, .22]], T.plain, [170, 164, 150], 10, 16); use(25.6, 16.2, 'dust'); }
      // 仏壇、食卓、便所、扉と玄関（どれも板壁の、南か北の面）
      solid(6.6, 2.02, 7.4, 2.3, 0, .82, plain([50, 34, 26])); BOX(6.75, 2.3, 7.25, 2.31, .3, .68, { col: [196, 156, 70], emit: .5 }); solid(6.7, 2.3, 7.3, 2.5, 0, .22, wood); for (const x of [6.8, 7.2]) BOX(x, 2.38, x + .025, 2.4, .22, .34, { col: [255, 170, 60], emit: 1.5 }); use(7, 3.1, 'butsudan');
      solid(11.9, 10.6, 12.9, 11.3, .18, .21, wood); solid(12.35, 10.9, 12.45, 11, 0, .18, wood); BOX(12.1, 10.75, 12.3, 10.95, .21, .24, plain([236, 232, 222])); use(11.4, 11, 'dining');
      solid(15.1, 20.6, 15.7, 21.2, 0, .26, plain([230, 232, 236])); BOX(15.05, 21.2, 15.75, 21.3, .26, .55, plain([230, 232, 236])); use(16.2, 20.9, 'toilet');
      door(17, 2 - .01 + 0, [190, 150, 110], 'newdoor', 'Level 178 η', -1, T.wood);
      door(23.5, 7 - .02, [110, 82, 60], 'genkan', 'Level 42 η', -1, T.wood);
    } });
}
