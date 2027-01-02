// ---------- Level 77η（ネオンの街）の地形 ----------
// ・夜 8 時のままの街。ネオンの縁取りのビルが、十字の通りを囲む
const q77Tex = () => bkTex('77', T => ({
  walls: [T(bkTile([60, 52, 58], [40, 34, 40], 32))],
  floors: [T((x, y, a) => a(x, y) > .2 ? [46, 48, 62] : [34, 36, 48]), T(bkTile([92, 86, 92], [62, 58, 66], 32))],
  ceil: T(bkFlat([20, 20, 30])), brick: T((x, y) => y % 32 < 2 || x % 64 < 3 ? [70, 52, 46] : [128, 90, 70]), plain: T(bkFlat([230, 230, 236])),
}));
const Q77_LAMPS = [[13, 4], [18, 10], [13, 16], [18, 22], [13, 28], [4, 13], [24, 18], [28, 13]];
function buildLevel77n(seed) {
  const T = q77Tex();
  const w = bkWorld({ name: 'level77n', seed: seed + 770, floor: (x, y) => (x >= 13 && x <= 18) || (y >= 13 && y <= 18) ? 0 : 1, walls: T.walls, floors: T.floors, sky: [8, 10, 28], skyLow: [56, 40, 96],
    ambient: .55, lamps: Q77_LAMPS, lightPower: .9, fog: [36, 30, 60], fogK: .022, light: .8, spawn: [16, 22, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, Q, door } = c, plain = col => ({ tex: T.plain.near, col });
      const NEON = [[90, 200, 255], [255, 90, 180], [120, 255, 160], [255, 210, 80]];
      // 4 つのビル。角にネオンの柱、面に窓の明かり
      [[1, 1, 11, 12, 3.4], [20, 1, 31, 12, 2.6], [1, 20, 11, 31, 2.4], [20, 20, 31, 31, 3.8]].forEach(([x0, y0, x1, y1, h], i) => {
        solid(x0, y0, x1, y1, 0, h, { tex: T.brick.near, col: [110, 84, 72], far: 40 });
        const col = NEON[i];
        for (const [x, y] of [[x0, y0], [x1 - .5, y0], [x0, y1 - .5], [x1 - .5, y1 - .5]]) BOX(x - .02, y - .02, x + .52, y + .52, .9, h + .05, { col, emit: 1.3, far: 40 });
        BOX(x0 - .03, y0 - .03, x1 + .03, y1 + .03, .88, .94, { col: NEON[(i + 1) % 4], emit: 1.2, far: 40 });
        for (let z = 1.1; z < h - .3; z += .42) for (let x = x0 + .8; x < x1 - 1; x += .9) for (const [fy, s] of [[y0, -.02], [y1, .02]]) if (Q() < .45) BOX(x, Math.min(fy, fy + s), x + .45, Math.max(fy, fy + s), z, z + .22, { col: Q() < .8 ? [255, 214, 140] : [170, 210, 255], emit: 1, far: 36 });
        for (let z = 1.1; z < h - .3; z += .42) for (let y = y0 + .8; y < y1 - 1; y += .9) for (const [fx, s] of [[x0, -.02], [x1, .02]]) if (Q() < .45) BOX(Math.min(fx, fx + s), y, Math.max(fx, fx + s), y + .45, z, z + .22, { col: [255, 214, 140], emit: 1, far: 36 });
      });
      // 1 階の扉と、上のネオン看板
      const D = [[3.5, 12, 1, 'y', 'Level 0'], [8.5, 12, 1, 'play', 'Level 4 η'], [23.5, 12, 1, 'eat', 'Level 6.1 η'], [28, 12, 1, 'church', 'Level 23 η'], [3.5, 20, -1, 'temple', 'Level 23.1 η'], [8.5, 20, -1, 'alley', 'Level 43 η'], [23.5, 20, -1, 'wood', 'Level 519 η'], [28, 20, -1, 'dark', 'Level 6 η']];
      D.forEach(([x, y, d, id, name], i) => { if (!l20Has(name)) return; door(x, y + d * .02, [130, 96, 84], id, null, d, T.brick); BOX(x - .6, Math.min(y, y + d * .06), x + .6, Math.max(y, y + d * .06), .92, 1.12, { col: NEON[i % 4], emit: 1.4 }); });
      // 通り：地上駅の階段、地下鉄の入口、商店の台、ロボット
      for (const x of [15, 17]) solid(x - .1, 2, x + .1, 4.5, 0, .5, plain([90, 94, 110])); BOX(15, 2, 17, 2.2, .8, 1.1, { col: [120, 255, 170], emit: 1.2 }); use(16, 4.8, 'station');
      for (const y of [15, 17]) solid(2, y - .1, 4.5, y + .1, 0, .5, plain([90, 94, 110])); BOX(2, 15, 2.2, 17, .8, 1.1, { col: [90, 190, 255], emit: 1.2 }); use(4.8, 16, 'subway');
      solid(21, 18, 23, 18.8, 0, .36, plain([180, 90, 70])); for (let x = 21.15; x < 22.8; x += .3) BOX(x, 18.15, x + .18, 18.6, .36, .46, { col: NEON[(x * 10 | 0) % 4], emit: .5 }); use(22, 17.4, 'shop');
      c.lathe(12, 17, 0, [[.17, 0], [.15, .1], [.17, .34], [.1, .4]], T.plain, [210, 214, 226], 10, 18); c.lathe(12, 17, .4, [[.05, 0], [.15, .06], [.15, .16], [.05, .22]], T.plain, [236, 200, 150], 10, 18); BOX(12.12, 16.94, 12.17, 17.06, .5, .54, { col: [90, 255, 220], emit: 1.6 }); solid(11.85, 16.85, 12.15, 17.15, 0, .02, plain([60, 60, 70])); use(12.6, 17, 'robot');
    } });
  w.rain = bkRain(w, T.plain); return w;
}
