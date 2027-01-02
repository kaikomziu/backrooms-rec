// ---------- Level 666η（Hell 2）の地形 ----------
// ・夜の日本の町。落書きと、街灯に照らされた小屋
const q666Tex = () => bkTex('666', T => ({
  walls: [T((x, y, a) => y % 30 < 3 ? [60, 52, 48] : a(x, y) > .35 ? [110, 90, 70] : [86, 72, 60])],
  floors: [T((x, y, a) => a(x, y) > .25 ? [52, 54, 62] : [36, 38, 46]), T((x, y, a) => a(x, y) > .2 ? [50, 90, 40] : [36, 66, 30])],
  ceil: T(bkFlat([20, 16, 50])), plain: T(bkFlat([236, 232, 226])),
}));
function buildLevel666n(seed) {
  const T = q666Tex();
  const w = bkWorld({ name: 'level666n', seed: seed + 666, walls: T.walls, floors: T.floors, floor: (x, y) => (x >= 13 && x < 19) ? 0 : 1, sky: [16, 14, 52], skyLow: [70, 56, 130], ambient: .46, lamps: [[17, 13], [8, 24], [25, 6]], lightPower: 1.2, fog: [24, 20, 58], fogK: .036, light: .8, spawn: [16, 22, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, house, lathe, Q } = c, plain = col => ({ tex: T.plain.near, col });
      // 電柱と灯り
      for (const [x, y] of [[17, 13], [8, 24], [25, 6]]) { solid(x - .05, y - .05, x + .05, y + .05, 0, 2, plain([80, 70, 60])); lathe(x - .18, y, 1.7, [[.02, 0], [.11, .07], [.02, .16]], T.plain, [255, 255, 250], 10, 40); BOX(x - .22, y - .05, x - .13, y + .05, 1.72, 1.85, { col: [255, 255, 240], emit: 3, far: 50 }); }
      // 小屋（中に五芒星）
      solid(13, 8, 13.2, 12, 0, 1.1, { tex: T.walls[0].near }); solid(18.8, 8, 19, 12, 0, 1.1, { tex: T.walls[0].near }); solid(13.2, 8, 18.8, 8.2, 0, 1.1, { tex: T.walls[0].near }); for (let i = 0; i < 4; i++) BOX(12.7 + i * .5, 7.7, 19.3 - i * .5, 12.3, 1.1 + i * .1, 1.2 + i * .1, { col: i ? [150, 156, 166] : [170, 90, 60] });
      const P = [0, 2, 4, 1, 3, 0].map(k => [16 + Math.sin(k * 1.2566) * .8, 10 - Math.cos(k * 1.2566) * .8, .02]); tube(P, .02, T.plain, [230, 40, 40], 30); if (l20Has('The Err0r η')) use(16, 10, 'sigil');
      // 家並みと落書き
      for (const [x0, y0, x1, y1] of [[2, 2, 7, 6], [2, 13, 7, 17], [24, 12, 29, 16], [22, 22, 28, 27], [3, 27, 8, 30]]) house(x0, y0, x1, y1, 1.05, T.walls[0], [140, 120, 110], [60, 50, 56], .15, 36);
      for (const [x, y, n] of [[3, 6.01, 9], [24.5, 16.01, 11], [3.5, 17.01, 7]]) for (let k = 0; k < n; k++) BOX(x + k * .3 + Q() * .1, y, x + k * .3 + .2, y + .02, .25 + Q() * .3, .6 + Q() * .2, plain(k % 3 ? [200, 40, 40] : [230, 230, 220]));
      use(4.5, 6.6, 'graffiti'); use(26, 16.6, 'graffiti'); use(5, 17.6, 'graffiti');
      for (let i = 0; i < 26; i++) { const x = 9 + Q() * 3.4, y = 2 + Q() * 28; BOX(x, y, x + .06, y + .06, 0, .12 + Q() * .3, plain([40, 74, 34])); }
      // 裂け目と、赤い廊下の入口
      BOX(20, 18.5, 23.5, 19.4, 0, .012, plain([2, 2, 4])); use(21.7, 19.9, 'crack');
      for (const x of [27, 29]) solid(x, 29, x + .2, 31, 0, 1, plain([150, 20, 20])); BOX(27, 30.8, 29.2, 31, 0, .9, { col: [255, 30, 30], emit: 1.2 }); if (l20Has('Level Fun')) use(28.1, 29.4, 'redhall');
    } });
  return w;
}
