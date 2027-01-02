// ---------- Level 1.5η（収容所）の地形 ----------
// ・窓の無いコンクリートの廊下に、鉄の扉が並ぶ。中は高級な客室
const q15xTex = () => bkTex('1x5', T => ({
  walls: [T((x, y, a) => a(x, y) > .42 ? [176, 170, 156] : y > 200 ? [120, 114, 104] : [196, 190, 176]), T((x, y) => x % 64 < 3 ? [180, 160, 130] : [226, 212, 186])],
  floors: [T((x, y, a) => a(x, y) > .3 ? [128, 114, 94] : [108, 96, 80]), T((x, y) => x % 32 < 2 || y % 32 < 2 ? [96, 30, 40] : [134, 44, 54])],
  ceil: T((x, y, a) => a(x, y) > .4 ? [120, 116, 108] : [100, 96, 90]), wood: T(bkPlank([116, 76, 48], 16)), plain: T(bkFlat([236, 232, 224])),
}));
const Q15X_LAMPS = [3, 9, 15, 21, 27].flatMap(x => [[x, 15]]).concat([[15, 3], [15, 9], [15, 22], [15, 28], [5, 4], [25, 4], [5, 26], [25, 26]]);
function buildLevel1x5n(seed) {
  const T = q15xTex();
  // 十字の廊下（幅 4）と、四隅の客室。階層には端がある
  const wall = (x, y) => { if (x === 0 || y === 0 || x === 31 || y === 31) return x >= 14 && x < 18 || y >= 14 && y < 18 ? -1 : 0; const corr = x >= 14 && x < 18 || y >= 14 && y < 18; if (corr) return -1;
    const edge = x === 13 || x === 18 || y === 13 || y === 18; if (edge) return (x === 13 || x === 18) && (y === 6 || y === 7 || y === 24 || y === 25) ? -1 : 0; return -1; };
  const suite = (x, y) => (x < 13 || x > 18) && (y < 13 || y > 18);
  return bkWorld({ name: 'level1x5n', seed: seed + 150, wall, walls: T.walls, floors: T.floors, floor: (x, y) => suite(x, y) ? 1 : 0, ceilTex: T.ceil, ambient: .6, lamps: Q15X_LAMPS, lightPower: .85, fog: [90, 84, 72], fogK: .04, light: .82, spawn: [16, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, lathe, tube, door } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q15X_LAMPS) BOX(x + .3, y + .45, x + .7, y + .55, .95, 1, { col: [250, 252, 244], emit: 1.6 });
      for (const x of [14.3, 17.7]) tube([[x, .5, .9], [x, 31.5, .9]], .04, T.plain, [150, 146, 136], 50);
      // 廊下の鉄の扉（飾り）
      for (const y of [2.5, 4.5, 9.5, 11.5, 20.5, 22.5, 27.5, 29.5]) for (const [x, s] of [[14, 1], [18, -1]]) { BOX(Math.min(x, x + s * .03), y, Math.max(x, x + s * .03), y + .8, 0, .78, plain([120, 124, 124])); BOX(Math.min(x, x + s * .05), y + .3, Math.max(x, x + s * .05), y + .5, .52, .6, plain([40, 40, 44])); }
      // 客室
      for (const [x, y] of [[3, 3], [24, 3], [3, 24], [24, 24]]) { solid(x, y, x + 2.2, y + 1.6, 0, .16, wood); BOX(x + .05, y + .05, x + 2.15, y + 1.55, .16, .22, plain([240, 238, 232])); BOX(x + .2, y + .15, x + .7, y + .7, .22, .28, plain([255, 255, 255])); BOX(x + .1, y + .9, x + 2.1, y + 1.5, .22, .24, plain([150, 40, 50]));
        solid(x + 3.4, y + .2, x + 4.6, y + .9, 0, .18, plain([110, 80, 50])); BOX(x + 3.4, y + .2, x + 4.6, y + .35, .18, .38, plain([96, 70, 44])); lathe(x + 5.4, y + 2.6, 0, [[.15, 0], [.03, .05], [.03, .5], [.16, .52], [.1, .68], [.02, .7]], T.plain, [255, 226, 170], 10, 18); }
      use(5, 5.4, 'bed'); use(25, 5.4, 'food'); use(5, 23.4, 'bath'); use(27.5, 23.6, 'rest');
      // エレベーター、黄色い壁、階段、住人
      for (const x of [14.8, 17.1]) solid(x, .4, x + .12, .9, 0, .9, plain([150, 156, 164])); BOX(14.8, .4, 17.22, .6, .9, 1, { col: [255, 200, 90], emit: .8 }); BOX(15, .3, 17, .4, 0, .9, plain([186, 192, 200])); use(16, 1.5, 'lift');
      BOX(.5, 14.5, .54, 17.5, 0, 1, plain([206, 190, 90])); use(1.4, 16, 'yellow');
      for (let k = 0; k < 5; k++) solid(29.5 + k * .4, 14.2, 29.9 + k * .4, 17.8, 0, .1 + k * .14, plain([150, 144, 132])); use(28.8, 16, 'stairs');
      c.person(15, 24, [80, 100, 120], T.plain); use(15.7, 24, 'talk');
    } });
}
