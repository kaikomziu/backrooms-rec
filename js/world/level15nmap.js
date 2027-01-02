// ---------- Level 15η（草原）の地形 ----------
// ・曇り空の下の草原。枝に物が吊るされた木と、1 本だけの黒い木
const q15Tex = () => bkTex('15', T => ({
  walls: [T(bkPlank([90, 66, 44], 16))],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [116, 156, 56] : (x * 7 + y * 3) % 13 < 2 ? [176, 190, 82] : [92, 130, 46])],
  ceil: T(bkFlat([150, 156, 166])), wood: T(bkPlank([96, 72, 50], 16)), plain: T(bkFlat([232, 232, 232])), leaf: T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [74, 120, 58] : [48, 86, 44]),
}));
const Q15_TREES = [[5, 5], [12, 3], [24, 6], [29, 13], [3, 16], [9, 11], [21, 12], [27, 24], [6, 27], [13, 22], [20, 29], [24, 18]];
const Q15_BLACK = [7, 21];
function buildLevel15n(seed) {
  const T = q15Tex();
  const w = bkWorld({ name: 'level15n', seed: seed + 150, walls: T.walls, floors: T.floors, floor: () => 0, sky: [92, 100, 116], skyLow: [172, 178, 188], ambient: .74, fog: [150, 158, 168], fogK: .022, light: .8, lightPower: .2, spawn: [16, 18, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, lathe } = c, wood = { tex: T.wood.near };
      const tree = (x, y, trunk, leaf, glow) => { tube([[x, y, 0], [x + .08, y, .6], [x - .05, y + .05, 1.1]], .16, T.wood, trunk, 26);
        for (const [dx, dy, z, r] of [[0, 0, 1, 1.1], [.6, .3, .9, .7], [-.6, -.2, .95, .75]]) lathe(x + dx, y + dy, z, [[.02, 0], [r * .8, .15], [r, .45], [r * .6, .75], [.02, .9]], T.leaf, leaf, 11, 30);
        solid(x - .2, y - .2, x + .2, y + .2, 0, .05, wood);
        // 麻紐で吊るされた物
        for (const [dx, dy] of [[.45, .1], [-.35, .4], [.05, -.5]]) { BOX(x + dx, y + dy, x + dx + .008, y + dy + .008, .52, 1.05, { col: [190, 166, 120] }); BOX(x + dx - .06, y + dy - .06, x + dx + .07, y + dy + .07, .4, .52, { col: glow, emit: .3 }); } };
      Q15_TREES.forEach(([x, y], i) => { tree(x, y, [130, 100, 70], [255, 255, 255], [[220, 190, 120], [170, 180, 190], [200, 100, 80]][i % 3]); use(x, y + .75, 'hang'); });
      tree(Q15_BLACK[0], Q15_BLACK[1], [22, 20, 24], [46, 40, 56], [240, 220, 140]); use(Q15_BLACK[0], Q15_BLACK[1] + .75, 'black');
      use(5.8, 5, 'trunk');
    } });
  w.rain = bkRain(w, T.plain); return w;
}
