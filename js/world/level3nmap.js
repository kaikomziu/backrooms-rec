// ---------- Level 3η（色褪せない記憶）の地形 ----------
// ・昭和のころの下町。木の家が並ぶ細い路地が、どこまでも続く。蒸し暑い昼
const l3nTex = () => bkTex('3n', T => ({
  walls: [T(bkFlat([120, 100, 80]))],
  floors: [T((x, y, a) => a(x * 2, y * 2) > .1 ? [136, 132, 124] : [120, 116, 110]), T(bkTile([150, 144, 132], [112, 108, 100], 21))],
  plank: T((x, y) => x % 11 < 2 ? [74, 54, 38] : [132, 100, 70]), mortar: T((x, y, a) => a(x, y) > .2 ? [170, 154, 128] : [188, 172, 146]),
  glass: T((x, y) => x % 16 < 2 || y % 32 < 2 ? [86, 62, 44] : [86, 104, 104]), tile: T((x, y) => x % 8 < 2 || y % 20 < 2 ? [52, 56, 62] : [88, 94, 102]),
  leaf: T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [60, 120, 56] : [40, 88, 40]), paint: T(bkFlat([210, 206, 196])),
}));
function buildLevel3n(seed) {
  const T = l3nTex();
  return bkWorld({ name: 'level3n', seed: seed + 300, sky: [128, 176, 226], skyLow: [226, 230, 232], walls: T.walls, floors: T.floors,
    floor: (x, y) => x % 8 >= 3 && x % 8 < 5 ? 1 : 0, ambient: .9, fog: [206, 206, 198], fogK: .03, light: .78, spawn: [4, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, lathe, quad, person, Q } = c;
      // 家並み：x = 0, 8, 16, 24 の通りの間（幅 5.4）に家を建てる。y は 16 と 0 に横道
      const house = (x0, y0, x1, y1) => {
        const h = .95 + Q() * .6, tex = [T.plank.near, T.mortar.near][Q() * 2 | 0];
        solid(x0, y0, x1, y1, 0, h, { tex, far: 28 });
        // 瓦屋根とひさし
        BOX(x0 - .2, y0 - .08, x1 + .2, y1 + .08, h, h + .07, { tex: T.tile.near, far: 28 }); BOX(x0 + .6, y0, x1 - .6, y1, h + .07, h + .2, { tex: T.tile.near, far: 28 });
        for (const [fx, s] of [[x0, -1], [x1, 1]]) { BOX(Math.min(fx, fx + s * .28), y0, Math.max(fx, fx + s * .28), y1, .62, .66, { tex: T.tile.near });
          for (let y = y0 + .3; y < y1 - .6; y += 1.1) BOX(Math.min(fx, fx + s * .02), y, Math.max(fx, fx + s * .02), y + .7, .12, .56, { tex: T.glass.near }); }
      };
      for (let col = 0; col < 4; col++) for (const [y0, y1] of [[1, 5.2], [5.7, 10], [10.6, 15], [17, 22], [22.6, 26.4], [27, 31]]) {
        const x0 = col * 8 + 5.2, x1 = col * 8 + 10.8;
        if (col === 1 && y0 === 10.6) continue;                       // 古民家の場所
        if (x1 > 32) { house(x0, y0, 32, y1); house(0, y0, x1 - 32, y1); } else house(x0, y0, x1, y1);
      }
      // 鉢植え・自転車・電柱
      for (let i = 0; i < 70; i++) { const col = Q() * 4 | 0, x = col * 8 + (Q() < .5 ? 3.05 : 4.95), y = Q() * 31, r = .07 + Q() * .07; lathe(x, y, 0, [[r * .6, 0], [r * .7, r], [.01, r * 1.05]], T.paint, [166, 98, 72], 7, 10); lathe(x, y, r, [[.02, 0], [r * 1.2, r * .8], [r, r * 2], [.01, r * 2.6]], T.leaf, [220, 240, 210], 7, 10); }
      for (const [x, y] of [[3.2, 8], [11.2, 24], [19.2, 6], [27.2, 19]]) { for (const dy of [0, .5]) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10 * 6.28318; pts.push([x, y + dy + Math.cos(t) * .17, .18 + Math.sin(t) * .17]); } tube(pts, .016, T.paint, [40, 40, 44], 14); } tube([[x, y, .18], [x, y + .2, .42], [x, y + .5, .18]], .014, T.paint, [130, 60, 50], 14); solid(x - .04, y - .17, x + .04, y + .67, 0, .05, { col: [60, 60, 60] }); }
      for (const x of [3.15, 12.85, 19.15, 28.85]) for (const y of [4, 20]) { tube([[x, y, 0], [x, y, 2.4]], .045, T.plank, [130, 110, 90], 30); BOX(x - .25, y - .02, x + .25, y + .02, 2.1, 2.14, { col: [60, 50, 40] }); solid(x - .06, y - .06, x + .06, y + .06, 0, .04, { col: [80, 70, 60] }); }
      for (const x of [3.15, 19.15]) quad([[x, 4, 2.12], [x + .02, 4, 2.12], [x + .02, 20, 2.12], [x, 20, 2.12]], T.paint, [30, 30, 32], [1, 1, 1], 30);
      // 食堂・教会・民宿（通りに面した戸と看板）
      const shop = (x, y, s, col, id) => { BOX(Math.min(x, x + s * .05), y - .42, Math.max(x, x + s * .05), y + .42, 0, .6, { tex: T.glass.near, col: [220, 200, 160] }); BOX(Math.min(x, x + s * .2), y - .45, Math.max(x, x + s * .2), y + .45, .62, .82, { col, emit: .9 }); use(x + s * .45, y, id); };
      shop(5.2, 3, -1, [200, 60, 50], 'dining'); shop(13.2, 19, -1, [236, 232, 220], 'church'); shop(18.8, 12, 1, [70, 100, 170], 'inn');
      // 古民家（路地の奥の 1 点）と、立ちこめる霧
      solid(13.6, 11, 18.6, 11.4, 0, .8, { tex: T.plank.near }); solid(13.6, 14.2, 18.6, 14.6, 0, .8, { tex: T.plank.near }); solid(18.2, 11.4, 18.6, 14.2, 0, .8, { tex: T.plank.near }); BOX(13.4, 10.8, 18.8, 14.8, .82, .96, { tex: T.tile.near });
      BOX(18.18, 12.4, 18.2, 13.2, 0, .68, { col: [40, 28, 20] }); use(17.6, 12.8, 'oldhouse');
      // マンホールと、色あせた看板の公衆電話
      for (const [x, y] of [[4, 12], [20, 25]]) { lathe(x, y, 0, [[.3, .002], [.26, .016], [.02, .02]], T.paint, [96, 92, 88], 14, 14); use(x, y, 'hole'); }
      solid(27.1, 9.7, 27.5, 10.1, 0, .5, { col: [210, 70, 60] }); BOX(27.15, 10.1, 27.45, 10.12, .22, .42, { col: [236, 236, 230] }); use(27.3, 10.5, 'phone'); use(12, 16, 'move');
      solid(11.9, 16.4, 12.1, 16.5, 0, .4, { col: [90, 70, 50] }); BOX(11.6, 16.38, 12.4, 16.42, .4, .68, { col: [230, 224, 206] });
      // 静かに立っている住人
      for (const [x, y, col] of [[4.4, 6, [90, 90, 110]], [20.4, 18, [120, 90, 70]], [28, 27, [80, 110, 100]]]) { person(x, y, col, T.paint); use(x, y + .35, 'talk'); }
    } });
}
