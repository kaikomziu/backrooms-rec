// ---------- Level 77.1η（ネオンのルテティア）の地形 ----------
// ・紫の夜空の下、色とりどりのネオンの石畳。北に古代の神殿、西に鉄の塔
const q771Tex = () => bkTex('771', T => ({
  walls: [T((x, y) => x % 40 < 2 || y % 24 < 2 ? [190, 176, 160] : [226, 214, 196])],
  floors: [T(bkTile([66, 56, 86], [36, 30, 52], 32)), T(bkTile([190, 180, 166], [150, 140, 128], 64))],
  ceil: T(bkFlat([40, 20, 70])), plain: T(bkFlat([240, 236, 232])),
}));
const Q771_LAMPS = [[12, 4], [19, 10], [12, 16], [19, 22], [12, 28], [4, 15], [26, 15]];
const Q771_COL = [[230, 50, 80], [60, 220, 120], [250, 160, 40], [90, 130, 255], [240, 80, 200]];
function buildLevel771n(seed) {
  const T = q771Tex();
  return bkWorld({ name: 'level771n', seed: seed + 771, walls: T.walls, floors: T.floors, floor: (x, y) => y < 12 && (x < 11 || x > 20) ? 1 : 0, sky: [84, 26, 150], skyLow: [230, 90, 190], ambient: .6, lamps: Q771_LAMPS, lightPower: .9, fog: [90, 40, 120], fogK: .022, light: .86, spawn: [16, 22, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, door, tube, lathe, Q } = c, plain = col => ({ tex: T.plain.near, col });
      // 通りの両側の、色の違う家（赤い屋根）と、ネオンの看板
      const row = (x0, x1, y0, y1, face) => { for (let y = y0, i = 0; y < y1; y += 2.6, i++) { const col = Q771_COL[(i + face + 5) % 5], h = 1.3 + Q() * .8;
        solid(x0, y, x1, y + 2.4, 0, h, { tex: T.walls[0].near, col: col.map(v => v * .55 + 60), far: 40 }); BOX(x0 - .08, y - .05, x1 + .08, y + 2.45, h, h + .12, { col: [170, 70, 50], far: 40 });
        const f = face > 0 ? x1 : x0, o = face > 0 ? .04 : -.04; BOX(Math.min(f, f + o), y + .3, Math.max(f, f + o), y + 2.1, .74, .94, { col, emit: 1.5, far: 36 });
        for (let z = 1.05; z + .25 < h; z += .45) for (let k = .35; k < 2; k += .8) BOX(Math.min(f, f + o / 2), y + k, Math.max(f, f + o / 2), y + k + .35, z, z + .25, { col: [255, 226, 160], emit: .9, far: 30 }); } };
      row(7, 11, 13, 31, 1); row(21, 25, 13, 31, -1);
      // 神殿と、鉄の塔
      solid(11.5, 1, 20.5, 2, 0, 1.6, { tex: T.walls[0].near }); for (let x = 12; x <= 20; x += 1.6) for (const y of [3, 5]) { lathe(x, y, 0, [[.24, 0], [.17, .08], [.15, 1.3], [.26, 1.42]], T.plain, [236, 224, 214], 10, 30); solid(x - .18, y - .18, x + .18, y + .18, 0, .1, plain([200, 190, 180])); } BOX(11.5, 2.6, 20.5, 5.4, 1.42, 1.7, plain([230, 200, 196])); use(16, 6.4, 'temple');
      for (const [dx, dy] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) tube([[4 + dx, 6 + dy, 0], [4 + dx * .35, 6 + dy * .35, 1.4], [4, 6, 3.4]], .07, T.plain, [220, 150, 80], 30); BOX(3.2, 5.2, 4.8, 6.8, 1.38, 1.46, { col: [255, 190, 90], emit: 1 }); use(4, 8.2, 'tower');
      // 街灯
      for (const [x, y] of Q771_LAMPS) { solid(x - .03, y - .03, x + .03, y + .03, 0, 1, plain([70, 60, 90])); BOX(x - .08, y - .08, x + .08, y + .08, 1, 1.14, { col: [255, 230, 190], emit: 1.9 }); }
      door(9, 12.02, [255, 80, 200], 'club', 'Level 77.01 η', 1, T.walls[0]); solid(8, 11.6, 10, 12, 0, 1, { tex: T.walls[0].near });
      // 扉
      door(27, 12.02, [240, 200, 60], 'yellow', 'Level 0', 1, T.walls[0]); solid(26, 11.6, 28, 12, 0, 1, { tex: T.walls[0].near });
      // 地上駅と地下鉄、地下への階段、路地裏、暗い部屋、仮装の舞台
      for (const x of [27, 30]) solid(x, 20, x + .15, 23, 0, .55, plain([110, 100, 140])); BOX(27, 20, 30.15, 20.2, .85, 1.15, { col: [120, 255, 170], emit: 1.3 }); use(28.5, 23.6, 'station');
      for (const y of [20, 23]) solid(1, y, 4, y + .15, 0, .5, plain([110, 100, 140])); BOX(1, 20, 1.2, 23.15, .8, 1.1, { col: [90, 190, 255], emit: 1.3 }); use(4.6, 21.5, 'subway');
      BOX(27, 27, 30, 29, 0, .012, plain([22, 16, 34])); for (const y of [26.9, 29]) solid(27, y, 30, y + .1, 0, .3, plain([120, 110, 140])); use(26.4, 28, 'under');
      for (const y of [18, 19.2]) solid(25, y, 26.6, y + .15, 0, 1, plain([60, 40, 80])); use(25.4, 18.8, 'alley');
      solid(2, 27, 5, 27.2, 0, 1, plain([30, 22, 44])); solid(2, 29.8, 5, 30, 0, 1, plain([30, 22, 44])); solid(2, 27.2, 2.2, 29.8, 0, 1, plain([30, 22, 44])); BOX(2, 27, 5, 30, 1, 1.08, plain([30, 22, 44])); use(3.2, 28.5, 'dark');
      solid(14, 11, 18, 12, 0, .18, plain([150, 60, 130])); for (let x = 14.2; x < 18; x += .5) BOX(x, 11.3, x + .16, 11.46, .18, .3, { col: Q771_COL[(x * 2 | 0) % 5], emit: 1 }); use(16, 12.7, 'parade');
      c.person(13.5, 19, [240, 120, 60], T.plain); use(14.2, 19, 'robot');
    } });
}
