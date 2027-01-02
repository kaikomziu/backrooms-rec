// ---------- Level 100η（発電区画）の地形 ----------
// ・銀色の配管と発電設備。北西が火力、北東が原子力、南西が水力
const q100Tex = () => bkTex('100', T => ({
  walls: [T((x, y, a) => y % 64 < 4 ? [70, 72, 76] : a(x, y) > .35 ? [120, 122, 124] : [100, 102, 106])],
  floors: [T(bkTile([84, 86, 90], [52, 54, 58], 32)), T((x, y, a) => a(x, y) > .2 ? [70, 130, 150] : [40, 90, 120]), T((x, y) => (x + y) % 64 < 32 ? [190, 160, 40] : [40, 40, 40])],
  ceil: T(bkFlat([46, 48, 54])), plain: T((x, y) => y % 40 < 5 ? [170, 176, 184] : [226, 230, 236]),
}));
const Q100_LAMPS = [[4, 4], [16, 2], [28, 4], [2, 16], [16, 16], [30, 16], [4, 28], [16, 30], [28, 28]];
const Q100_HOT = (x, y) => x < 13 && y < 13, Q100_NUKE = (x, y) => x > 20 && y < 12;
function buildLevel100n(seed) {
  const T = q100Tex();
  return bkWorld({ name: 'level100n', seed: seed + 100, walls: T.walls, ceilTex: T.ceil, floors: T.floors, floor: (x, y) => x > 2 && x < 12 && y > 21 && y < 29 ? 1 : (x === 20 && y < 12) || (y === 12 && x > 20) ? 2 : 0,
    wall: (x, y) => (x % 16 === 0 && y % 8 > 4) ? 0 : -1, ambient: .56, lamps: Q100_LAMPS, lightPower: .9, fog: [40, 44, 52], fogK: .038, light: .82, spawn: [16, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, lathe, door } = c, plain = col => ({ tex: T.plain.near, col });
      const SILVER = [214, 220, 228];
      for (const [x, y] of Q100_LAMPS) BOX(x + .2, y + .4, x + .8, y + .6, .96, 1, { col: [220, 236, 255], emit: 1.4 });
      // 天井を走る配管と、縦の配管の束
      for (const y of [6.3, 6.7, 14.2, 25.5]) tube([[.5, y, .86], [31.5, y, .86]], .11, T.plain, SILVER, 60);
      for (const x of [9.4, 22.6]) tube([[x, .5, .74], [x, 31.5, .74]], .09, T.plain, SILVER, 60);
      for (const [x, y] of [[9.4, 6.3], [9.4, 14.2], [22.6, 6.7], [22.6, 25.5], [14, 25.5], [27, 14.2]]) { for (const d of [0, .3, .6]) tube([[x + d, y, 0], [x + d, y, .9]], .07, T.plain, SILVER, 14); solid(x - .1, y - .1, x + .72, y + .1, 0, .04, plain(SILVER)); lathe(x + .3, y + .14, .42, [[.02, 0], [.09, .01], [.09, .04], [.02, .05]], T.plain, [220, 180, 60], 8, 14); }
      // 並んで立つ配管の列と、弁
      for (const [x0, y0, n] of [[12.2, 16.4, 9], [18.4, 22, 8], [12.6, 8.2, 7]]) { for (let k = 0; k < n; k++) { const x = x0 + k * .24; tube([[x, y0, 0], [x, y0, .6 + (k % 3) * .12], [x, y0 - .3, .96]], .075, T.plain, SILVER, 16); if (k % 2 === 0) lathe(x, y0 + .1, .34 + (k % 3) * .08, [[.02, 0], [.06, .01], [.06, .04], [.02, .05]], T.plain, [226, 186, 60], 8, 12); } solid(x0 - .1, y0 - .1, x0 + n * .24, y0 + .1, 0, .04, plain(SILVER)); }
      // 火力：炉
      for (const x of [3, 7.5]) { solid(x, 2, x + 2.4, 4.4, 0, .9, plain([120, 80, 66])); BOX(x + .6, 4.4, x + 1.8, 4.42, .15, .55, { col: [255, 120, 30], emit: 1.9 }); }
      // 原子力：炉心
      lathe(26.5, 5, 0, [[2, 0], [2, .35], [1.3, .75], [.5, .95], [.06, 1]], T.plain, [170, 180, 170], 16, 40); solid(24.6, 3.1, 28.4, 6.9, 0, .04, plain(SILVER)); BOX(26, 6.9, 27, 7, .2, .5, { col: [120, 255, 90], emit: 1.8 }); use(26.5, 7.6, 'core');
      // 水力：水車と、ラジオ。防護服の棚
      lathe(7, 25, .1, [[.2, 0], [1.4, .1], [1.4, .3], [.2, .4]], T.plain, [110, 130, 150], 14, 30); solid(5.8, 23.8, 8.2, 26.2, 0, .04, plain(SILVER)); use(7, 27.2, 'turbine');
      solid(17.5, 10.2, 18.9, 10.7, 0, .62, plain([90, 100, 90])); for (let x = 17.65; x < 18.8; x += .4) BOX(x, 10.7, x + .22, 10.72, .26, .56, plain([236, 190, 60])); use(18.2, 11.4, 'suit');
      // 送電線
      for (const y of [29.4, 29.9]) tube([[18, y, .9], [24, y, .55], [31.5, y, .9]], .012, T.plain, [30, 30, 34], 20); solid(23.8, 29.3, 24, 30, 0, 1, plain([90, 90, 96])); use(23.2, 29.6, 'line');
      door(2.5, 29.98, [96, 98, 110], 'lead', 'Level 101 η', -1, T.plain); door(29.5, 19.98, [200, 60, 40], 'bangs', 'Level Bangs', -1, T.plain);
      if (l20Has('Level Bangs')) solid(28.5, 20, 30.5, 20.3, 0, 1, { tex: T.walls[0].near });
      if (l20Has('Level 101 η')) solid(1.5, 30, 3.5, 30.3, 0, 1, { tex: T.walls[0].near });
    } });
}
