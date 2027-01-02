// ---------- Level 178.1η（神々の休憩所）の地形 ----------
// ・引き出しが天井まで並ぶ、古い温泉旅館。玄関・浴場・厨房・宴会場・ボイラー室
const q1781Tex = () => bkTex('1781', T => ({
  walls: [T((x, y) => { const cx = x % 43, cy = y % 32; if (cx < 2 || cy < 2) return [44, 26, 16]; if (Math.abs(cx - 22) < 4 && Math.abs(cy - 17) < 3) return [196, 164, 100]; return ((x / 43 | 0) + (y / 32 | 0)) % 3 === 0 ? [112, 68, 40] : [132, 82, 48]; }),
    T((x, y) => x % 64 < 3 || y % 85 < 3 ? [92, 66, 44] : [226, 214, 188])],
  floors: [T(bkPlank([146, 96, 58], 21)), T((x, y) => x % 128 < 3 || y % 64 < 3 ? [60, 72, 40] : [168, 164, 106]), T(bkTile([150, 158, 166], [110, 116, 124], 32))],
  ceil: T(bkPlank([86, 60, 40], 21)), wood: T(bkPlank([104, 70, 44], 16)), plain: T(bkFlat([236, 232, 224])),
}));
const Q1781_LAMPS = [0, 1, 2].flatMap(i => [0, 1, 2].map(j => [5 + i * 11, 5 + j * 11]));
function buildLevel1781n(seed) {
  const T = q1781Tex();
  // 3×3 の部屋。仕切りの壁の中ほどは開いている
  const wall = (x, y) => { const vx = x === 10 || x === 21, hy = y === 10 || y === 21; if (!vx && !hy) return -1; const a = vx ? y % 11 : x % 11; return a >= 4 && a <= 6 && !(vx && hy) ? -1 : y === 21 && x > 10 ? 1 : 0; };
  return bkWorld({ name: 'level1781n', seed: seed + 1781, wall, floor: (x, y) => { const rx = x / 11 | 0, ry = y / 11 | 0; return ry === 0 ? (rx === 0 ? 2 : 1) : rx === 2 && ry === 2 ? 2 : ry === 2 ? 1 : 0; }, walls: T.walls, floors: T.floors, ceilTex: T.ceil,
    ambient: .66, lamps: Q1781_LAMPS, lightPower: .9, fog: [56, 38, 26], fogK: .035, light: .86, spawn: [16, 19, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, lathe, door } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q1781_LAMPS) BOX(x + .35, y + .35, x + .65, y + .65, .8, .96, { col: [255, 214, 150], emit: 1.5 });
      // 玄関（中央）：帳場と、引き出しの壁際の箱
      solid(13, 12.5, 16, 13.2, 0, .34, wood); BOX(13.4, 12.7, 13.9, 13, .34, .56, plain([40, 40, 46])); BOX(13.45, 13, 13.85, 13.01, .37, .53, { col: [150, 210, 255], emit: 1.1 }); use(14.5, 13.9, 'front');
      for (let k = 0; k < 8; k++) BOX(16.5 + k * .45, 11.05, 16.85 + k * .45, 11.5, 0, .14 + (k % 3) * .08, plain([[200, 170, 120], [230, 225, 210], [150, 90, 70]][k % 3])); use(17.5, 12.1, 'goods');
      // 浴場（北西）：湯船と湯気
      solid(2, 2, 8, 2.2, 0, .22, wood); solid(2, 6, 8, 6.2, 0, .22, wood); solid(2, 2.2, 2.2, 6, 0, .22, wood); solid(7.8, 2.2, 8, 6, 0, .22, wood); BOX(2.2, 2.2, 7.8, 6, .1, .12, { col: [140, 210, 200], emit: .45 }); use(5, 6.8, 'bath'); use(8.6, 4, 'secret');
      // 厨房と宴会場
      solid(12, 1.05, 20, 1.9, 0, .36, plain([170, 178, 186])); for (let x = 12.4; x < 19.5; x += 1.4) lathe(x, 1.45, .36, [[.14, 0], [.17, .08], [.17, .16], [.03, .18]], T.plain, [110, 114, 122], 10, 16); use(15, 2.6, 'cook');
      for (const [x, y] of [[24, 3], [27, 3], [24, 6], [27, 6]]) { solid(x, y, x + 1.2, y + .7, .14, .18, wood); BOX(x + .1, y + .2, x + .2, y + .5, 0, .14, wood); BOX(x + 1, y + .2, x + 1.1, y + .5, 0, .14, wood); for (const dy of [-.5, .95]) BOX(x + .35, y + dy, x + .85, y + dy + .35, 0, .06, plain([150, 60, 60])); } use(25.5, 4.8, 'eat');
      // ボイラー室（南東）
      for (const x of [24, 27.5]) { lathe(x, 27, 0, [[.9, 0], [.9, .7], [.5, .9], [.08, .95]], T.plain, [96, 90, 90], 12, 30); BOX(x - .2, 27.88, x + .2, 27.92, .1, .3, { col: [255, 130, 40], emit: 1.8 }); solid(x - .8, 26.2, x + .8, 27.8, 0, .02, wood); } use(25.7, 27.5, 'boiler');
      // ゲームコーナーと、傷んだ廊下
      for (let x = 12; x < 16; x += 1.2) { solid(x, 30.2, x + .7, 30.95, 0, .66, plain([70, 50, 120])); BOX(x + .1, 30.19, x + .6, 30.2, .34, .56, { col: [120, 255, 190], emit: 1.4 }); } use(13.4, 29.4, 'game');
      BOX(1, 24, 2.6, 26, 0, .012, plain([50, 34, 24])); use(1.6, 25, 'rot');
      // 扉（仕切り壁の南北の面）
      const D = [[2.5, 10, -1, 'exit', 'Level 118'], [8.5, 10, -1, 'gate', 'Level Fantasy'], [24.5, 10, -1, 'renraku', 'Level 178 η'], [29.5, 10, -1, 'back', 'Level 200 η'], [2.5, 10, 1, 'gaibu', 'Level 420.1 η'], [8.5, 10, 1, 'yokan', 'Level -753 η'], [24.5, 10, 1, 'office', 'Level 1216 η'], [29.5, 10, 1, 'pantry', 'Level 6.1 η']];
      for (const [x, y, d, id, name] of D) door(x, d === 1 ? y + 1 - .02 : y + .02, [196, 160, 110], id, name, d, T.wood);
      c.person(18, 19, [60, 70, 110], T.plain); use(18.7, 19, 'talk'); solid(3, 14, 5, 14.6, 0, .4, wood); use(4, 15.4, 'break');
    } });
}
