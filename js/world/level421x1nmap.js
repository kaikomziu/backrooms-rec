// ---------- Level 42.1η（雪の箱庭）の地形 ----------
// ・雪の降り続く住宅街。電柱と、葉の無い木
const q421Tex = () => bkTex('421x1', T => ({
  walls: [T(bkPlank([120, 100, 88], 21))],
  floors: [T((x, y, a) => a(x, y) > .3 ? [236, 240, 246] : [224, 230, 238]), T((x, y, a) => a(x, y) > .2 ? [190, 198, 208] : [170, 178, 190])],
  ceil: T(bkFlat([200, 204, 212])), plain: T(bkFlat([238, 238, 240])),
}));
function buildLevel421x1n(seed) {
  const T = q421Tex();
  const w = bkWorld({ name: 'level421x1n', seed: seed + 421, walls: T.walls, floors: T.floors, floor: (x, y) => (x >= 14 && x < 18) || (y >= 15 && y < 17) ? 1 : 0, sky: [178, 184, 196], skyLow: [214, 218, 226], ambient: .82, fog: [206, 212, 222], fogK: .045, light: .96, spawn: [16, 22, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, house, lathe, Q } = c, plain = col => ({ tex: T.plain.near, col });
      const H = [[3, 3, 7.5, 6.5, [188, 176, 164], 'home', 'office'], [22, 4, 26, 7, [150, 100, 90], 'ghost'], [4, 21, 8, 24, [190, 150, 110], 'cafe'], [23, 21, 28, 25, [220, 210, 196], 'western'], [9, 9, 12, 12, [170, 170, 180], '']];
      for (const [x0, y0, x1, y1, col, id] of H) { house(x0, y0, x1, y1, 1.05, T.plain, col, [236, 240, 246], .5, 36); const need = { ghost: 'Level 45 η', cafe: 'Level 50 η', western: 'Level 966 η' }[id]; if (id && (!need || l20Has(need))) use((x0 + x1) / 2, y1 + .6, id); }
      for (let y = 2; y < 32; y += 7) { for (const x of [13.5, 18.4]) { solid(x, y, x + .1, y + .1, 0, 2, plain([90, 80, 70])); BOX(x - .25, y + .02, x + .35, y + .08, 1.8, 1.86, plain([90, 80, 70])); } } for (const x of [13.55, 18.45]) tube([[x, 0, 1.84], [x, 32, 1.84]], .006, T.plain, [60, 60, 64], 36);
      for (const [x, y] of [[11, 4], [20, 12], [2, 14], [29, 11], [11, 26], [20.5, 27.5], [30, 30]]) { tube([[x, y, 0], [x, y, 1.1]], .04, T.plain, [86, 70, 60], 30); for (let k = 0; k < 5; k++) { const a = k * 1.4 + Q(), z = .55 + k * .11; tube([[x, y, z], [x + Math.cos(a) * .35, y + Math.sin(a) * .35, z + .3]], .012, T.plain, [86, 70, 60], 20); } solid(x - .05, y - .05, x + .05, y + .05, 0, .04, plain([86, 70, 60])); }
      for (let i = 0; i < 20; i++) { const x = 1 + Q() * 30, y = 1 + Q() * 30; if ((x > 13 && x < 19) || (y > 14 && y < 18)) continue; lathe(x, y, 0, [[.35, 0], [.24, .07], [.03, .11]], T.plain, [240, 244, 250], 8, 16); }
      // 黒い狭い通り、水浸し、日の当たる所
      for (const y of [12.6, 13.6]) solid(25, y, 30, y + .2, 0, 1.1, plain([20, 20, 26])); if (l20Has('Level 26 η')) use(29, 13.4, 'alley');
      BOX(5, 28, 8.5, 30.5, 0, .012, plain([70, 100, 130])); if (l20Has('Level 113 η')) use(6.7, 27.6, 'water');
      BOX(20, 19, 22, 20.6, 0, .01, { col: [255, 236, 190], emit: .5 }); if (l20Has('Level 420 η')) use(21, 19.8, 'sun');
    } });
  bkSnow(w, q421Tex().plain); return w;
}
