// ---------- Level 9η（雨の公園）の地形 ----------
// ・いつも小雨の、広い公園。すべり台・ブランコ・ベンチ・マンホールがまばらにある。南東の角は深い森
const l9nTex = () => bkTex('9n', T => ({
  walls: [T(bkFlat([90, 96, 90]))],
  floors: [
    T((x, y, a, b) => a(x, y) + b(x, y) > .1 ? [92, 124, 74] : [78, 108, 66]),       // 0 ぬれた芝
    T((x, y, a) => a(x, y) > .15 ? [120, 132, 140] : [172, 158, 128]),               // 1 砂場と水たまり
    T(bkTile([128, 128, 124], [98, 98, 96], 21)),                                     // 2 小道
    T((x, y, a) => a(x, y) > 0 ? [62, 60, 44] : [50, 56, 38]),                        // 3 森の土
  ],
  paint: T(bkFlat([200, 200, 200])), wood: T(bkPlank([134, 100, 70], 16)), leaf: T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [60, 100, 62] : [40, 72, 48]),
}));

function buildLevel9n(seed) {
  const T = l9nTex();
  return bkWorld({ name: 'level9n', seed: seed + 900, sky: [146, 158, 170], skyLow: [168, 178, 186], walls: T.walls, floors: T.floors,
    floor: (x, y) => x >= 20 && y >= 20 ? 3 : (x >= 14 && x < 17) || (y >= 14 && y < 17) ? 2 : (x >= 3 && x < 11 && y >= 3 && y < 11) ? 1 : 0,
    ambient: .8, fog: [168, 178, 186], fogK: .075, light: .72, spawn: [15.5, 18.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, lathe, Q } = c, red = [170, 82, 70], iron = [150, 156, 162], wood = { tex: T.wood.near };
      // ブランコ（2 組）
      const swing = (x, y) => {
        for (const e of [0, 2.4]) { tube([[x + e, y - .55, 0], [x + e, y, 1.25], [x + e, y + .55, 0]], .032, T.paint, red); solid(x + e - .05, y - .6, x + e + .05, y - .5, 0, .05, { col: red }); solid(x + e - .05, y + .5, x + e + .05, y + .6, 0, .05, { col: red }); }
        tube([[x, y, 1.25], [x + 2.4, y, 1.25]], .032, T.paint, red);
        for (const s of [.7, 1.7]) { for (const d of [-.16, .16]) tube([[x + s + d, y, 1.25], [x + s + d, y, .2]], .006, T.paint, iron); BOX(x + s - .19, y - .08, x + s + .19, y + .08, .18, .21, wood); use(x + s, y + .3, 'swing'); }
      };
      swing(5, 5.5); swing(20, 9);
      // すべり台
      for (let k = 0; k < 10; k++) BOX(9 + k * .22, 8.2, 9.23 + k * .22, 8.75, .72 - k * .07 - .02, .72 - k * .07, { col: [190, 200, 210] });
      solid(8.45, 8.2, 9, 8.75, .68, .72, { col: red }); for (const a of [8.47, 8.94]) for (const b of [8.22, 8.69]) solid(a, b, a + .05, b + .05, 0, .68, { col: iron });
      for (let k = 0; k < 4; k++) BOX(8.2, 8.25, 8.45, 8.7, .12 + k * .16, .15 + k * .16, { col: iron }); use(8.2, 8.45, 'slide');
      // ベンチ
      for (const [x, y] of [[13.2, 6], [17.4, 11], [6, 13.2], [24, 17.6], [11, 22], [4, 27]]) {
        solid(x - .55, y - .14, x + .55, y + .14, .14, .17, wood); BOX(x - .55, y - .18, x + .55, y - .14, .2, .38, wood); for (const a of [-.48, .42]) BOX(x + a, y - .12, x + a + .06, y + .12, 0, .14, { col: [60, 64, 68] }); use(x, y + .35, 'bench');
      }
      // 街灯と、アーモンドウォーターの水飲み場
      for (const [x, y] of [[14, 4], [17, 25], [27, 14], [4, 17]]) { tube([[x, y, 0], [x, y, 1.6]], .03, T.paint, [80, 84, 90]); BOX(x - .09, y - .09, x + .09, y + .09, 1.6, 1.72, { col: [250, 240, 210], emit: 1.2 }); solid(x - .05, y - .05, x + .05, y + .05, 0, .06, { col: iron }); }
      for (const [x, y] of [[13.4, 13], [26, 6]]) { lathe(x, y, 0, [[.12, 0], [.07, .3], [.16, .38], [.15, .42], [.02, .4]], T.paint, [180, 186, 190]); solid(x - .12, y - .12, x + .12, y + .12, 0, .05, { col: iron }); use(x, y + .35, 'water'); }
      // マンホール（真新しいものが 1 つ）
      for (const [x, y, id] of [[15.5, 9, 'hole'], [24, 15.5, 'oldhole']]) { lathe(x, y, 0, [[.3, .002], [.26, .016], [.02, .02]], T.paint, id === 'hole' ? [128, 134, 140] : [80, 72, 62], 14, 16); use(x, y, id); }
      // 木：まばらな公園の木と、南東の深い森
      const tree = (x, y, s) => { tube([[x, y, 0], [x + .02, y, .9 * s]], .07 * s, T.wood, [110, 84, 62], 20); for (const [dz, r] of [[.7, .5], [1.05, .4], [1.4, .24]]) lathe(x, y, dz * s, [[.02, 0], [r * s, .12 * s], [r * .7 * s, .34 * s], [.02, .5 * s]], T.leaf, [220, 230, 220], 8, 20); solid(x - .09, y - .09, x + .09, y + .09, 0, .05, { col: [80, 60, 44] }); };
      for (const [x, y] of [[2, 2], [12.5, 2.5], [28, 3], [30, 11], [2, 12], [12, 19], [3, 22], [9, 30], [19, 3]]) tree(x, y, 1);
      for (let x = 21; x < 31; x += 2.1) for (let y = 21; y < 31; y += 2.1) tree(x + Q() * .9, y + Q() * .9, 1.25);
    } });
}
