// ---------- Level 🥞 η（パンケーキの釜戸）の地形 ----------
// ・海に囲まれた小島のカフェ。行儀よく食事をすれば、安全な場所へ送ってくれる。
function buildLevelpancake(seed) {
  const T = bkSet('zpancake', [(x, y) => x % 8 < 2 ? [140, 96, 60] : [180, 128, 82], (x, y) => [70, 160, 200]], [(x, y, a) => a(x, y) > 0.15 ? [204, 180, 132] : [222, 200, 150], (x, y) => [60, 170, 200], (x, y) => x % 10 < 1 || y % 10 < 1 ? [120, 82, 52] : [160, 110, 72]], [130, 200, 250]);
  return bkWorld({ name: 'levelpancake', seed: seed + 8813, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => -1, floor: (x, y) => Math.hypot(x % 32 - 16, y % 32 - 16) > 14 ? 1 : (x % 32 >= 8 && x % 32 < 24 && y % 32 >= 5 && y % 32 < 14 ? 2 : 0), sky: [84, 178, 250], skyLow: [208, 240, 255], ambient: .94, fog: [206, 232, 248], fogK: .01, light: 1, spawn: [16.5, 26.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      c.house(1.5, 13, 3.5, 16, .8, T.walls[0], [120, 80, 50], [90, 60, 40], 0, 30); solid(8, 5, 24, 5.3, 0, 1, p.P([180, 128, 82])); for (const x of [8, 23.7]) solid(x, 5.3, x + .3, 12, 0, 1, p.P([180, 128, 82])); for (const x of [10, 14, 18, 21]) { p.table(x, 8, [200, 170, 130], .8, .8); for (let k = 0; k < 4; k++) BOX(x + .25, 8.25, x + .55, 8.55, .3 + k * .03, .32 + k * .03, p.P([232, 176, 90])); } p.glow(15.5, 5.31, 17, 5.34, .2, .55, [255, 140, 60], 1.4); for (const [x, y] of [[5, 22], [27, 20], [26, 8]]) p.tree(x, y, 1.9, [80, 150, 70], .55);
      bkGate(c, p, 12.5, 2.5, 'thanks', ['Level 1', 'Level 11'], 'door', [240, 180, 90]);
      bkGate(c, p, 20.5, 18.5, 'door', ['Level 399', 'Level 6 η'], 'ring', [200, 140, 90]);
      c.use(9.5, 9.5, 'menu');
    } });
}
