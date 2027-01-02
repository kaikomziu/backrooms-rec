// ---------- Level 48η（和室の残影）の地形 ----------
// ・同じ形の暗い和室が、奥へ奥へと連なる。南北の障子だけが開く
const q48Tex = () => bkTex('48', T => ({
  walls: [T((x, y) => x % 32 < 3 || y % 30 < 2 ? [50, 34, 34] : [118, 96, 128]), T((x, y) => x % 85 < 5 ? [42, 28, 22] : [92, 66, 50])],
  floors: [T((x, y) => x % 128 < 4 || y % 64 < 4 ? [40, 44, 28] : y % 4 < 2 ? [128, 122, 80] : [118, 112, 72])],
  ceil: T(bkPlank([52, 38, 30], 21)), wood: T(bkPlank([80, 52, 36], 16)), plain: T(bkFlat([230, 224, 212])),
}));
const Q48_LAMPS = [0, 1, 2, 3].map(i => [15, 3 + i * 8]);
const Q48_SHADOWS = [[13.5, 2.5], [18, 11], [14, 19.5], [17.5, 27]];
function buildLevel48n(seed) {
  const T = q48Tex();
  const wall = (x, y) => { if (x === 11 || x === 20) return 1; if (x > 11 && x < 20 && y % 8 === 0) return x >= 15 && x <= 16 ? -1 : 0; return -1; };
  return bkWorld({ name: 'level48n', seed: seed + 480, wall, walls: T.walls, floors: T.floors, floor: () => 0, ceilTex: T.ceil, ambient: .42, lamps: Q48_LAMPS, lightPower: 1, fog: [24, 16, 30], fogK: .06, light: .74, spawn: [16, 14, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, door } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q48_LAMPS) { BOX(x + .99, y + .99, x + 1.01, y + 1.01, .82, 1, plain([20, 16, 14])); BOX(x + .85, y + .85, x + 1.15, y + 1.15, .7, .82, { col: [255, 196, 120], emit: 1.3 }); }
      for (let i = 0; i < 4; i++) { const y = i * 8;
        solid(14, y + 4, 15, y + 4.8, .14, .17, wood); BOX(14.45, y + 4.35, 14.55, y + 4.45, 0, .14, wood); BOX(13.6, y + 4.2, 13.95, y + 4.6, 0, .05, plain([120, 50, 60]));
        solid(12.05, y + 2, 12.55, y + 3.2, 0, .62, wood); for (let z = .12; z < .6; z += .16) BOX(12.55, y + 2.3, 12.58, y + 2.9, z, z + .02, plain([200, 160, 90])); }
      for (const [x, y] of Q48_SHADOWS) { c.person(x, y, [10, 8, 14], T.plain); use(x, y + .65, 'shadow'); }
      // 掛け軸、鏡、床の穴、冷たい扉、本と玩具
      BOX(19.96, 12, 19.99, 12.8, .2, .82, plain([226, 214, 186])); BOX(19.94, 12.3, 19.96, 12.5, .36, .68, plain([30, 26, 26])); if (l20Has('Level 43 η')) use(19.2, 12.4, 'scroll');
      solid(19.6, 20, 19.95, 20.7, 0, .7, wood); BOX(19.58, 20.1, 19.6, 20.6, .14, .66, { col: [180, 200, 230], emit: .35 }); if (l20Has('Level 49 η')) use(18.9, 20.35, 'mirror');
      BOX(17, 4.4, 18.4, 5.8, 0, .012, plain([6, 6, 8])); if (l20Has('Level 665 η')) use(17.7, 6.3, 'hole');
      door(12.6, 24.02, [150, 190, 220], 'cold', 'Level 42.1 η', 1, T.wood);
      solid(13, 30, 14, 30.7, 0, .12, wood); BOX(13.1, 30.15, 13.45, 30.5, .12, .16, plain([160, 120, 80])); use(13.5, 29.4, 'book'); for (let k = 0; k < 4; k++) BOX(18 + k * .17, 29.5, 18.14 + k * .17, 29.64, 0, .1 + (k % 2) * .08, plain([[200, 70, 60], [220, 190, 80], [70, 130, 190]][k % 3])); use(18.3, 29, 'toy');
    } });
}
