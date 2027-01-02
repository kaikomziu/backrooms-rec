// ---------- Level 77.01η（NEON MALL）の地形 ----------
// ・桃色と紫のネオン。踊り場、遊戯場、プール、店が一つにつながる
const q7701Tex = () => bkTex('7701', T => ({
  walls: [T((x, y) => x % 64 < 3 ? [110, 40, 100] : [70, 20, 66])],
  floors: [T(bkTile([50, 16, 48], [110, 30, 96], 64)), T(bkTile([232, 232, 240], [40, 30, 50], 32)), T((x, y, a, b) => a(x, y) + b(x, y) > .1 ? [90, 220, 240] : [50, 180, 220])],
  ceil: T(bkFlat([40, 8, 36])), plain: T(bkFlat([240, 236, 240])),
}));
const Q7701_LAMPS = [[7, 7], [24, 7], [7, 24], [24, 24], [15, 15]];
const Q7701_POOL = (x, y) => x >= 20 && x < 28 && y >= 20 && y < 28;
function buildLevel7701n(seed) {
  const T = q7701Tex();
  return bkWorld({ name: 'level7701n', seed: seed + 7701, walls: T.walls, floors: T.floors, floor: (x, y) => Q7701_POOL(x, y) ? 2 : x >= 20 && y < 12 ? 1 : 0, ceilTex: T.ceil, ambient: .8, lamps: Q7701_LAMPS, lightPower: .9, fog: [80, 14, 66], fogK: .03, light: .94, spawn: [16, 17, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, door, tube, lathe } = c, plain = col => ({ tex: T.plain.near, col });
      // 天井をうねるネオン管
      for (let k = 0; k < 5; k++) { const pts = []; for (let i = 0; i <= 10; i++) pts.push([1 + i * 3, 4 + k * 6 + Math.sin(i * 1.3 + k) * 2.4, .93]); for (let i = 0; i < 60; i++) { const x = 1 + i * .5, y = 4 + k * 6 + Math.sin(x * .45 + k) * 2.4, y2 = 4 + k * 6 + Math.sin((x + .5) * .45 + k) * 2.4; BOX(x, Math.min(y, y2), x + .5, Math.max(y, y2) + .09, .84, .87, { col: k % 2 ? [255, 50, 200] : [220, 90, 255], emit: 1.35, far: 36 }); } }
      // 柱のネオン
      for (const x of [12.5, 19.4]) for (const y of [8, 13, 19, 24]) { solid(x, y, x + .14, y + .14, 0, 1, plain([90, 20, 80])); for (const z of [.2, .5, .8]) BOX(x - .02, y - .02, x + .16, y + .16, z, z + .045, { col: [255, 90, 220], emit: 2 }); }
      // 踊り場（北西）：台とミラーボールと音響
      solid(4, 2, 11, 3.4, 0, .14, plain([60, 20, 80])); for (const x of [4.2, 10.2]) { solid(x, 2.2, x + .6, 2.8, .14, .8, plain([24, 20, 28])); BOX(x + .15, 2.8, x + .45, 2.82, .3, .6, plain([90, 90, 100])); } lathe(7.5, 7, .72, [[.02, 0], [.14, .08], [.14, .18], [.02, .26]], T.plain, [230, 240, 255], 10, 30); use(7.5, 4.4, 'dance'); c.person(5.5, 8, [240, 210, 60], T.plain); use(6.2, 8, 'host');
      // 遊戯場（北東）
      for (let x = 21.5; x < 29; x += 1.5) { solid(x, 2.4, x + .7, 3.1, 0, .62, plain([40, 40, 110])); BOX(x + .1, 3.1, x + .6, 3.12, .34, .54, { col: [90, 240, 255], emit: 1.4 }); } use(23, 4, 'game');
      // プール（南東）と自販機
      for (const [x0, y0, x1, y1] of [[19.8, 19.8, 28.2, 20], [19.8, 28, 28.2, 28.2], [19.8, 20, 20, 28], [28, 20, 28.2, 28]]) BOX(x0, y0, x1, y1, 0, .05, plain([250, 250, 255])); use(24, 24, 'pool');
      solid(29.4, 23, 30, 24, 0, .82, plain([60, 120, 220])); BOX(29.38, 23.1, 29.4, 23.9, .4, .72, { col: [210, 236, 255], emit: 1.3 }); use(28.9, 23.5, 'vend');
      // 店（南西）と病院
      for (let y = 20; y < 29; y += 2.6) { solid(3, y, 5.4, y + 1.2, 0, .34, plain([150, 60, 130])); for (let k = 0; k < 5; k++) BOX(3.2 + k * .42, y + .3, 3.5 + k * .42, y + .8, .34, .48, plain([[250, 120, 90], [90, 220, 200], [250, 220, 90], [140, 150, 250], [250, 140, 210]][k])); } use(6.2, 21, 'mall');
      solid(9, 27, 11, 28, 0, .2, plain([240, 244, 250])); BOX(9.9, 28.2, 10.1, 28.25, .6, .9, { col: [90, 240, 140], emit: 1.3 }); BOX(9.75, 28.2, 10.25, 28.25, .7, .8, { col: [90, 240, 140], emit: 1.3 }); use(10, 26.4, 'clinic');
      // 扉
      door(16, 1.02, [250, 180, 60], 'staff', 'Level 77 η', 1, T.walls[0]); solid(14.5, .4, 17.5, 1, 0, 1, { tex: T.walls[0].near });
      door(16, 30.98, [90, 250, 150], 'exit', null, -1, T.walls[0]);   // 「出口」の行き先は、作った階層から選ぶ solid(14.5, 31, 17.5, 31.6, 0, 1, { tex: T.walls[0].near });
      BOX(1, 14, 2, 18, 0, .012, plain([30, 6, 30])); use(2.4, 16, 'corridor');
    } });
}
