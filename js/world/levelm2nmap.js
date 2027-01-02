// ---------- Level -2η（階層ホテル）の地形 ----------
// ・客室の無いホテル。客室の扉の先は、別の階層
const qm2Tex = () => bkTex('m2', T => ({
  walls: [T((x, y) => y > 176 ? (x % 64 < 4 || y % 40 < 3 ? [86, 52, 34] : [116, 72, 46]) : x % 64 < 3 ? [196, 170, 130] : [232, 220, 196])],
  floors: [T((x, y) => x % 128 < 6 || y % 128 < 6 ? [70, 48, 30] : (x % 128 < 12 || y % 128 < 12) ? [200, 166, 100] : [236, 230, 218])],
  ceil: T(bkTile([240, 234, 220], [206, 188, 150], 128)), wood: T(bkPlank([112, 68, 42], 16)), plain: T(bkFlat([244, 240, 232])),
}));
const Qm2_LAMPS = [[4, 4], [12, 4], [20, 4], [28, 4], [8, 16], [16, 16], [24, 16], [4, 27], [12, 27], [20, 27], [28, 27]];
const Qm2_FOES = [['vamp', 3.5, 16, [110, 30, 40]], ['slime', 28, 27.5, [90, 110, 50]], ['native', 27.5, 4.5, [170, 200, 210]]];
function buildLevelm2n(seed) {
  const T = qm2Tex();
  const wall = (x, y) => (y === 9 || y === 22) ? (x % 8 >= 3 && x % 8 <= 4 ? -1 : 0) : -1;
  return bkWorld({ name: 'levelm2n', seed: seed + 2000, wall, walls: T.walls, floors: T.floors, floor: () => 0, ceilTex: T.ceil, ambient: .7, lamps: Qm2_LAMPS, lightPower: .8, fog: [120, 104, 80], fogK: .03, light: .9, spawn: [16, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, lathe, door } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Qm2_LAMPS) { BOX(x + .49, y + .49, x + .51, y + .51, .9, 1, plain([180, 150, 90])); lathe(x + .5, y + .5, .8, [[.02, 0], [.26, .05], [.14, .1], [.03, .12]], T.plain, [255, 236, 180], 12, 18); }
      // 受付と、ソファ
      solid(12, 12.2, 18, 13, 0, .36, wood); BOX(11.9, 12.1, 18.1, 13.1, .36, .39, plain([220, 196, 140])); lathe(15, 12.6, .39, [[.07, 0], [.05, .05], [.015, .07]], T.plain, [220, 180, 80], 10, 14); use(15, 13.8, 'front');
      for (const x of [3, 25]) { solid(x, 12, x + 3, 12.7, 0, .18, plain([150, 50, 56])); BOX(x, 12, x + 3, 12.2, .18, .42, plain([130, 40, 48])); } use(4.5, 13.3, 'sofa');
      // 客室の扉（仕切りの南北の面）
      for (const x of [1.5, 6.5, 9.5, 14.5, 17.5, 22.5, 25.5, 30.5]) for (const [y, d] of [[9.98, -1], [22.02, 1]]) door(x, y, [120, 74, 46], 'room', null, d, T.wood);
      // 玄関
      BOX(13.5, 31.5, 18.5, 31.9, 0, .012, plain([150, 40, 44])); for (const x of [13.3, 18.6]) solid(x, 31.4, x + .1, 31.9, 0, .9, plain([200, 170, 100])); use(16, 30.9, 'entrance');
      // 武器の台と、3 体。客室と、顔見知りに似た人影
      solid(20, 18.4, 21.4, 18.9, 0, .3, wood); BOX(20.2, 18.55, 21.2, 18.65, .3, .33, plain([190, 196, 204])); use(20.7, 19.6, 'weapon');
      for (const [id, x, y, col] of Qm2_FOES) { c.person(x, y, col, T.plain); use(x, y + .65, id); }
      c.person(9, 17, [80, 90, 130], T.plain); use(9.7, 17, 'family');
    } });
}
