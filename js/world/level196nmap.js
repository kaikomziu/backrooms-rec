// ---------- Level 196η（廃れし地域型商店街）の地形 ----------
// ・冠水した古い商店街。小舟が浮かび、黒い猫がいる
const q196Tex = () => bkTex('196', T => ({
  walls: [T((x, y, a) => x % 64 < 4 || y % 128 < 6 ? [60, 58, 52] : a(x, y) > .35 ? [150, 150, 136] : [128, 130, 118])],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > .15 ? [96, 124, 112] : [64, 90, 84]), T((x, y, a) => a(x, y) > .25 ? [104, 100, 90] : [86, 82, 74])],
  ceil: T(bkFlat([190, 198, 196])), plain: T(bkFlat([236, 234, 226])),
}));
const Q196_CANAL = x => x >= 13 && x < 19;
function buildLevel196n(seed) {
  const T = q196Tex();
  return bkWorld({ name: 'level196n', seed: seed + 196, walls: T.walls, floors: T.floors, floor: x => Q196_CANAL(x) ? 0 : 1, sky: [196, 206, 208], skyLow: [220, 224, 220], ambient: .7, fog: [170, 184, 180], fogK: .036, light: .86, spawn: [16, 22, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, house, lathe, Q } = c, plain = col => ({ tex: T.plain.near, col });
      for (const [x0, x1, f] of [[8, 11.6, 1], [20.4, 24, -1]]) for (let y = 1, i = 0; y < 30; y += 3.6, i++) { const col = [[140, 130, 116], [110, 100, 92], [160, 156, 140], [100, 112, 108]][i % 4], h = 1.2 + Q() * .6; house(x0, y, x1, y + 3.2, h, T.walls[0], col, [56, 58, 60], .12, 36);
        const face = f > 0 ? x1 : x0; BOX(Math.min(face, face + f * .35), y + .1, Math.max(face, face + f * .35), y + 3.1, .82, .88, plain([70, 66, 60])); BOX(Math.min(face, face + f * .03), y + .6, Math.max(face, face + f * .03), y + 1.5, .9, 1.08, plain([200, 190, 160])); }
      // 電柱と電線、船の支柱と小舟
      for (let y = 3; y < 32; y += 8) { solid(12.2, y, 12.3, y + .1, 0, 2.2, plain([80, 74, 66])); solid(19.7, y + 4, 19.8, y + 4.1, 0, 2.2, plain([80, 74, 66])); } tube([[12.25, 0, 2], [12.25, 32, 2]], .006, T.plain, [40, 40, 40], 36);
      for (const [x, y] of [[13.6, 8], [17.2, 18], [14, 27]]) { solid(x, y, x + .9, y + 2, 0, .1, plain([120, 90, 62])); BOX(x, y, x + .08, y + 2, .1, .18, plain([140, 106, 74])); BOX(x + .82, y, x + .9, y + 2, .1, .18, plain([140, 106, 74])); solid(x - .3, y, x - .22, y + .08, 0, .34, plain([90, 70, 50])); }
      use(14, 10.6, 'boat'); use(17.6, 17.4, 'boat'); use(12.3, 14, 'shop'); use(19.7, 24, 'can');
      // 黒猫、裏路地、地下鉄の入口
      const cat = [18.4, 7]; solid(cat[0], cat[1], cat[0] + .22, cat[1] + .12, 0, .16, plain([16, 16, 18])); solid(cat[0] + .18, cat[1], cat[0] + .3, cat[1] + .12, .12, .26, plain([16, 16, 18])); for (const dy of [0, .08]) BOX(cat[0] + .2, cat[1] + dy, cat[0] + .24, cat[1] + dy + .04, .26, .31, plain([16, 16, 18])); BOX(cat[0] + .3, cat[1] + .02, cat[0] + .31, cat[1] + .045, .18, .21, { col: [255, 214, 60], emit: 2 }); tube([[cat[0], cat[1] + .06, .12], [cat[0] - .12, cat[1] + .06, .26]], .012, T.plain, [16, 16, 18], 20); use(18.4, 7.7, 'cat');
      for (const y of [1.2, 2.4]) solid(24.4, y, 27, y + .15, 0, 1, plain([70, 66, 60])); use(25, 1.9, 'back');
      for (const x of [4, 6.6]) solid(x, 15, x + .15, 17, 0, .55, plain([60, 90, 70])); BOX(4, 15, 6.75, 15.2, .9, 1.15, { col: [120, 220, 160], emit: 1 }); use(5.4, 17.6, 'metro');
    } });
}
