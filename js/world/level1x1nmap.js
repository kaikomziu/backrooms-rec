// ---------- Level 1.1η（逆転）の地形 ----------
// ・Level 1η の裏返し。白く光る床と壁、暗い蛍光灯
const q11Tex = () => bkTex('1x1', T => ({
  walls: [T((x, y) => y > 240 ? [150, 150, 210] : x % 32 < 2 ? [206, 206, 244] : [226, 228, 255])],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [196, 198, 236] : [214, 216, 250])],
  ceil: T(bkTile([190, 194, 236], [150, 154, 200], 64)), plain: T(bkFlat([236, 236, 244])),
}));
const Q11_DARK = [[2, 2], [14, 2], [26, 6], [8, 10], [20, 12], [2, 18], [14, 18], [28, 20], [8, 26], [20, 28]];
const Q11_DOG = [27, 27];
function buildLevel1x1n(seed) {
  const T = q11Tex();
  const wall = (x, y) => { const a = x % 8, b = y % 8; if (a === 5 && b < 5 && (b !== 2 || (x + y) % 3 === 0)) return 0; if (b === 5 && a > 1 && a < 7 && !((x / 8 | 0) + (y / 8 | 0) & 1 && a === 3)) return 0; return -1; };
  return bkWorld({ name: 'level1x1n', seed: seed + 110, wall, walls: T.walls, floors: T.floors, floor: () => 0, ceilTex: T.ceil, ambient: .8, fog: [168, 170, 224], fogK: .04, light: .9, spawn: [16, 16, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, lathe, door } = c, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q11_DARK) BOX(x + .1, y + .2, x + .9, y + .8, .985, 1, plain([6, 6, 14]));
      // 鎖と、犬のような影
      for (let k = 0; k < 9; k++) BOX(24.6 + k * .22, 26.8 + (k % 2) * .07, 24.76 + k * .22, 26.92 + (k % 2) * .07, 0, .04, plain([50, 52, 66]));
      solid(26.7, 26.8, 27.4, 27.2, .16, .4, plain([24, 22, 34])); for (const [x, y] of [[26.75, 26.82], [27.3, 26.82], [26.75, 27.12], [27.3, 27.12]]) solid(x, y, x + .07, y + .07, 0, .16, plain([24, 22, 34]));
      for (let k = 0; k < 5; k++) { const x = 26.55 + (k % 2) * .16, y = 26.72 + k * .12, z = .38 + (k % 3) * .11; BOX(x, y, x + .15, y + .15, z, z + .17, plain([196, 210, 232])); BOX(x - .01, y + .03, x, y + .06, z + .09, z + .11, plain([8, 8, 10])); BOX(x - .01, y + .09, x, y + .12, z + .09, z + .11, plain([8, 8, 10])); }
      // 漆黒の顔
      for (const [x, y] of [[3, 12], [29, 4]]) lathe(x, y, .42, [[.02, 0], [.13, .08], [.12, .2], [.02, .26]], T.plain, [4, 4, 8], 10, 24);
      // 貯蔵庫の扉と、銀色のエレベーター、アーモンドウォーター
      door(18.6, 5.98, [110, 110, 150], 'store', null, -1, T.plain); BOX(18.25, 6, 18.95, 6.02, .84, .96, plain([240, 210, 60]));
      for (const x of [9.6, 11.3]) solid(x, 22, x + .1, 22.5, 0, .88, plain([190, 196, 208])); BOX(9.6, 22, 11.4, 22.2, .88, .98, plain([190, 196, 208])); BOX(9.75, 21.9, 11.25, 22, 0, .86, plain([214, 220, 232])); use(10.5, 23, 'lift');
      for (const [x, y] of [[3, 3], [28, 14], [13, 29]]) { lathe(x, y, 0, [[.07, 0], [.07, .2], [.03, .24], [.03, .28]], T.plain, [240, 240, 180], 10, 20); use(x, y + .6, 'water'); }
      BOX(15, 27, 17, 29, 0, .012, plain([30, 30, 60])); use(16, 26.4, 'clip');
    } });
}
