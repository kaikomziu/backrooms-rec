// ---------- Level 353η（肌寒い街）の地形 ----------
// ・ずっと雨の夜の街。信号と街灯、行き先の違う店や扉が並ぶ
const q353Tex = () => bkTex('353', T => ({
  walls: [T((x, y) => y % 21 < 2 || x % 64 < 3 ? [52, 56, 66] : [86, 92, 104])],
  floors: [T((x, y, a) => a(x, y) > .25 ? [52, 60, 78] : [28, 32, 44]), T(bkTile([80, 84, 96], [52, 56, 66], 32)), T((x, y) => x % 64 < 32 ? [170, 176, 190] : [36, 40, 52])],
  ceil: T(bkFlat([20, 22, 32])), wood: T(bkPlank([104, 76, 58], 16)), plain: T(bkFlat([226, 230, 238])),
}));
const Q353_LAMPS = [[12, 2], [19, 8], [12, 14], [19, 20], [12, 26], [19, 28]];
// 通りの西と東に並ぶ扉：[y, 東か, 札の色, id, 行き先]
const Q353_DOORS = [
  [3, 0, [255, 140, 90], 'rest', 'Level 6.1 η'], [7, 0, [255, 110, 190], 'play', 'Level 4 η'], [11, 0, [110, 230, 130], 'green', 'Level 5 η'], [19, 0, [230, 70, 60], 'break', 'Level 6 η'], [23, 0, [190, 190, 200], 'stair8', 'Level 8 η'], [27, 0, [250, 220, 110], 'swing', 'Level 9 η'], [31, 0, [130, 200, 140], 'mount', 'Level 13 η'],
  [3, 1, [240, 100, 50], 'maple', 'Level 16 η'], [7, 1, [100, 190, 255], 'train', 'Level 20 η'], [11, 1, [180, 140, 255], 'speaker', 'Level 30 η'], [19, 1, [220, 200, 130], 'safe', 'Level 42 η'], [23, 1, [255, 255, 255], 'poster', 'Level 43 η'], [27, 1, [255, 230, 60], 'yellow', 'Level 0']];
function buildLevel353n(seed) {
  const T = q353Tex();
  const wall = (x, y) => (x === 8 || x === 23) ? (y >= 14 && y <= 16 ? -1 : 0) : x < 8 || x > 23 ? (y >= 14 && y <= 16 ? -1 : x === 0 || x === 31 ? 0 : -1) : -1;
  const w = bkWorld({ name: 'level353n', seed: seed + 353, wall, floor: (x, y) => y >= 14 && y <= 16 && x >= 11 && x <= 20 ? 2 : x >= 12 && x < 20 ? 0 : 1, walls: T.walls, floors: T.floors, sky: [10, 14, 24], skyLow: [50, 60, 86],
    ambient: .5, lamps: Q353_LAMPS, lightPower: 1, fog: [34, 42, 62], fogK: .03, light: .76, spawn: [16, 22, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, door } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      // 通りの両側の建物（壁の上に伸ばす）と窓の明かり
      for (const [x0, east] of [[8, 0], [23, 1]]) for (const [a, b] of [[0, 14], [17, 32]]) { BOX(x0, a, x0 + 1, b, 1, 2.6, { tex: T.walls[0].near, far: 36 });
        const f = east ? x0 - .02 : x0 + 1; for (let y = a + .6; y < b - 1; y += 1.3) for (const z of [1.15, 1.65, 2.15]) if (((y * 7 + z * 13) | 0) % 3 === 0) BOX(f, y, f + .02, y + .6, z, z + .26, { col: [255, 214, 140], emit: .9, far: 32 }); }
      // 扉と、その上の明るい札
      for (const [y, east, col, id, name] of Q353_DOORS) { if (!l20Has(name)) continue; const x = east ? 23 - .02 : 9 + .02, s = east ? -1 : 1;
        BOX(Math.min(x, x + s * .02), y - .34, Math.max(x, x + s * .02), y + .34, 0, .8, plain([110, 80, 66])); BOX(Math.min(x, x + s * .06), y - .5, Math.max(x, x + s * .06), y + .5, .86, 1.08, { col, emit: 1.4 }); BOX(Math.min(x, x + s * .04), y + .16, Math.max(x, x + s * .04), y + .24, .38, .42, { col: [230, 200, 120], emit: .6 }); use(x + s * .4, y, id); }
      // 街灯と信号（赤）
      for (const [x, y] of Q353_LAMPS) { solid(x - .04, y - .04, x + .04, y + .04, 0, 1.5, plain([80, 86, 100])); BOX(x - .1, y - .1, x + .1, y + .1, 1.5, 1.58, { col: [255, 244, 220], emit: 1.9 }); }
      for (const [x, y] of [[11.6, 13.4], [20.4, 17.6]]) { solid(x - .05, y - .05, x + .05, y + .05, 0, 1.25, plain([80, 86, 100])); BOX(x - .3, y - .06, x + .3, y + .06, 1.25, 1.45, plain([50, 54, 62])); for (const s of [-.07, .07]) { BOX(x - .22, y + s - .008, x - .12, y + s + .008, 1.3, 1.4, { col: [255, 60, 50], emit: 1.8 }); } }
      // 傘立てと、止まった車
      solid(12.4, 20, 12.9, 20.5, 0, .3, plain([90, 96, 110])); for (let i = 0; i < 4; i++) BOX(12.48 + i * .1, 20.2, 12.5 + i * .1, 20.22, .3, .6, { col: [220, 230, 240], emit: .4 }); use(13.4, 20.3, 'umbrella');
      for (const [x, y] of [[17.4, 5], [13, 10], [17.4, 27]]) { solid(x, y, x + 1.1, y + 2, .08, .3, plain([60, 70, 100])); solid(x + .08, y + .5, x + 1.02, y + 1.5, .3, .48, plain([40, 48, 70])); for (const s of [.08, .88]) { BOX(x + s, y - .01, x + s + .14, y, .16, .22, { col: [255, 244, 210], emit: 1.8 }); BOX(x + s, y + 2, x + s + .14, y + 2.01, .16, .22, { col: [255, 60, 50], emit: 1.4 }); } }
    } });
  w.rain = bkRain(w, T.plain); w.rain.off = false; return w;
}
