// ---------- Level -999η（最後の裏世界）の地形 ----------
// ・白い吹き抜けの螺旋階段。横穴から、住宅街や草原が見える
const qm999Tex = () => bkTex('m999', T => ({
  walls: [T((x, y) => x % 64 < 3 || y % 64 < 3 ? [180, 186, 192] : [224, 228, 232])],
  floors: [T(bkTile([190, 194, 198], [150, 156, 162], 32))],
  ceil: T(bkFlat([230, 234, 240])), plain: T(bkFlat([240, 242, 244])),
}));
const QM999_C = [16, 12];
function buildLevelm999n(seed) {
  const T = qm999Tex();
  const wall = (x, y) => { const d = Math.hypot(x + .5 - QM999_C[0], y + .5 - QM999_C[1]); return d > 10 && !(x >= 14 && x < 18 && y >= 20) && !(x >= 11 && x < 21 && y >= 24) ? 0 : -1; };
  return bkWorld({ name: 'levelm999n', seed: seed + 999, wall, walls: T.walls, floors: T.floors, floor: () => 0, ceilTex: T.ceil, ambient: .86, fog: [214, 220, 228], fogK: .03, light: .94, spawn: [16, 27, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, lathe } = c, plain = col => ({ tex: T.plain.near, col });
      const [cx, cy] = QM999_C;
      // 中央の穴と、下へ巻いていく手すり
      for (let k = 0; k < 8; k++) { const r = 4.4 - k * .52, g = 190 - k * 24; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 + k * .22, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; BOX(x - .45 + k * .03, y - .45 + k * .03, x + .45 - k * .03, y + .45 - k * .03, .002 + k * .001, .004 + k * .001, plain([g, g + 4, g + 10])); } }
      BOX(cx - 1.2, cy - 1.2, cx + 1.2, cy + 1.2, .012, .016, plain([6, 8, 12]));
      // 上へ巻いていく階段：中心の柱と、少しずつ高くなる段・手すり
      solid(cx - .18, cy - .18, cx + .18, cy + .18, 0, 2.4, plain([150, 158, 170]));
      const up = []; for (let i = 0; i < 34; i++) { const a = i * .4 + 1.9, z = .03 + i * .045, x = cx + Math.cos(a) * 1.5, y = cy + Math.sin(a) * 1.5, g = i % 2 ? 226 : 176; BOX(x - .42, y - .42, x + .42, y + .42, z, z + .04, plain([g, g + 3, g + 8])); tube([[cx, cy, z + .01], [x, y, z + .01]], .02, T.plain, [110, 118, 130], 30); up.push([cx + Math.cos(a) * 1.95, cy + Math.sin(a) * 1.95, z + .34]); }
      tube(up, .03, T.plain, [180, 140, 90], 30);
      // 放射状の段
      for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; tube([[cx + Math.cos(a) * 4.5, cy + Math.sin(a) * 4.5, .014], [cx + Math.cos(a) * 6.4, cy + Math.sin(a) * 6.4, .014]], .025, T.plain, [140, 146, 154], 24); }
      // 手すり
      const rail = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 5.4 + 2.0; rail.push([cx + Math.cos(a) * 6.6, cy + Math.sin(a) * 6.6, .38]); } tube(rail, .035, T.plain, [180, 150, 100], 30);
      for (let i = 0; i <= 40; i += 4) { const [x, y] = rail[i]; solid(x - .03, y - .03, x + .03, y + .03, 0, .38, plain([150, 156, 164])); }
      // 手すりの切れ目（飛び降りる）、滑る所、階段を下りる所、横穴の景色
      use(22.4, 12, 'jump'); if (l20Has('Level -10000 η')) use(9.6, 12, 'slide'); use(16, 5.2, 'down');
      BOX(8, 6.4, 8.1, 8.4, .25, .8, { col: [140, 200, 120], emit: .7 }); BOX(8.05, 6.9, 8.12, 7.5, .25, .5, plain([190, 120, 100])); use(8.8, 7.4, 'window');
      BOX(23.9, 6.4, 24, 8.4, .25, .8, { col: [140, 190, 240], emit: .7 }); use(23.2, 7.4, 'window');
      use(16, 20, 'noclip'); lathe(12, 26, 0, [[.16, 0], [.2, .24], [.17, .25]], T.plain, [180, 110, 80], 10, 20); solid(11.85, 25.85, 12.15, 26.15, 0, .02, plain([180, 110, 80]));
    } });
}
