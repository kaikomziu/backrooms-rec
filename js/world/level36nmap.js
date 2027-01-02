// ---------- Level 36η（暗き病院）の地形 ----------
// ・暗い病院の長い廊下。治療を受けられる
const q36Tex = () => bkTex('36', T => ({
  walls: [T((x, y) => y > 150 && y < 170 ? [120, 100, 80] : y > 170 ? [150, 140, 116] : [196, 188, 160])],
  floors: [T((x, y, a) => x % 64 < 1 || y % 64 < 1 ? [66, 70, 66] : a(x, y) > .3 ? [104, 112, 104] : [90, 98, 92])],
  ceil: T(bkTile([92, 94, 90], [60, 62, 60], 64)), plain: T(bkFlat([236, 236, 232])),
}));
const Q36_LAMPS = [2, 8, 14, 20, 26].flatMap(y => [[15, y]]).concat([[4, 15], [26, 15]]);
function buildLevel36n(seed) {
  const T = q36Tex();
  const wall = (x, y) => { if (y >= 13 && y < 18) return -1; if (x === 13 || x === 19) return y % 6 === 3 || y % 6 === 4 ? -1 : 0; if (x > 13 && x < 19) return -1; return y % 6 === 0 ? 0 : -1; };
  return bkWorld({ name: 'level36n', seed: seed + 360, wall, walls: T.walls, floors: T.floors, floor: () => 0, ceilTex: T.ceil, ambient: .42, lamps: Q36_LAMPS, lightPower: .95, fog: [28, 32, 30], fogK: .055, light: .74, spawn: [16, 22, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube } = c, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q36_LAMPS) BOX(x + .2, y, x + .36, y + 1.4, .97, 1, { col: [236, 246, 236], emit: 1.7 });
      for (const [x, s] of [[14, 1], [19, -1]]) for (const [a, b] of [[0, 3], [5, 9], [11, 13], [18, 21], [23, 27], [29, 32]]) tube([[x + s * .06, a + .1, .36], [x + s * .06, b - .1, .36]], .018, T.plain, [200, 196, 180], 30);
      for (const [x, y] of [[3, 2], [3, 20], [24, 2], [24, 20], [3, 26], [24, 26]]) { solid(x, y, x + 1.8, y + .8, .12, .2, plain([240, 240, 244])); for (const dx of [.05, 1.68]) BOX(x + dx, y + .1, x + dx + .07, y + .7, 0, .12, plain([140, 146, 150])); BOX(x + .1, y + .15, x + .5, y + .65, .2, .26, plain([255, 255, 255])); solid(x + 2.1, y + .3, x + 2.16, y + .36, 0, .8, plain([170, 176, 184])); BOX(x + 2.06, y + .27, x + 2.2, y + .39, .66, .8, plain([200, 230, 240])); }
      use(4, 3.4, 'treat'); use(25, 3.4, 'treat'); use(4, 21.4, 'bed');
      for (let y = 5; y < 10; y += .5) BOX(13.99, y, 14.02, y + .35, .5, .72, plain([60, 80, 70])); use(14.7, 7, 'photos');
      BOX(15.5, 13.2, 16.5, 14, 0, .012, plain([8, 8, 10])); if (l20Has('Level 44.4 η')) use(16, 14.6, 'clip');
      c.person(17.5, 9, [236, 240, 244], T.plain); use(16.9, 9, 'doctor');
    } });
}
