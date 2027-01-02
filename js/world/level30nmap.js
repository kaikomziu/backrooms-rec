// ---------- Level 30η（スピーカールーム）の地形 ----------
// ・壁がスピーカーで埋まった部屋と、明るい廊下
const q30Tex = () => bkTex('30', T => {
  const spk = (x, y) => { const cx = x % 64, cy = y % 85, col = (x / 64 | 0) + (y / 85 | 0) * 3, body = [[122, 82, 50], [48, 46, 50], [168, 122, 72], [78, 56, 40]][col % 4];
    if (cx < 2 || cy < 2) return [24, 18, 14]; const d = Math.hypot(cx - 32, cy - 52), e = Math.hypot(cx - 32, cy - 18);
    return d < 7 ? [150, 150, 156] : d < 20 ? [28, 28, 32] : d < 23 ? [96, 96, 100] : e < 4 ? [170, 170, 176] : e < 10 ? [36, 36, 40] : body; };
  return { walls: [T(spk), T(bkFlat([230, 228, 222]))], floors: [T(bkPlank([150, 84, 52], 21)), T(bkTile([186, 180, 170], [150, 144, 136], 64))], ceil: T(spk), wood: T(bkPlank([112, 74, 48], 16)), plain: T(bkFlat([228, 226, 220])) };
});
const Q30_LAMPS = [0, 8, 16, 24].flatMap(x => [0, 8, 16, 24].map(y => [x + 1, y + 1])).concat([[4, 4], [20, 4], [12, 12], [28, 12], [4, 20], [20, 20], [12, 28], [28, 28]]);
function buildLevel30n(seed) {
  const T = q30Tex();
  // 8 マスごとに、幅 2 の廊下と 6×6 の部屋。部屋の壁の真ん中に入口
  const wall = (x, y) => { const a = x % 8, b = y % 8; if (a < 2 || b < 2) return -1; if (a === 2 || a === 7 || b === 2 || b === 7) return (a >= 4 && a <= 5) || (b >= 4 && b <= 5) ? -1 : 0; return -1; };
  return bkWorld({ name: 'level30n', seed: seed + 300, wall, floor: (x, y) => x % 8 > 2 && x % 8 < 7 && y % 8 > 2 && y % 8 < 7 ? 0 : 1, walls: T.walls, floors: T.floors, ceilTex: T.walls[1],
    ambient: .8, lamps: Q30_LAMPS, lightPower: .6, fog: [140, 132, 120], fogK: .03, light: .86, spawn: [1, 14, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, door } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 8, y = j * 8;
        // 切り替えスイッチと、床に埋まったスピーカー
        BOX(x + 3.1, y + 3, x + 3.4, y + 3.03, .38, .54, plain([210, 206, 190])); BOX(x + 3.2, y + 3.03, x + 3.3, y + 3.05, .44, .5, { col: [255, 90, 70], emit: 1 }); use(x + 3.4, y + 3.5, 'switch');
        for (const [dx, dy] of [[5.9, 5.9], [5.9, 3.5]]) { solid(x + dx, y + dy, x + dx + .5, y + dy + .5, 0, .24, wood); BOX(x + dx + .1, y + dy + .1, x + dx + .4, y + dy + .4, .24, .25, plain([30, 30, 34])); BOX(x + dx + .2, y + dy + .2, x + dx + .3, y + dy + .3, .25, .27, plain([150, 150, 156])); } }
      // 廊下の扉：突き当たりの面（部屋の外壁の、南向き・北向き）に置く
      door(3, 2 - .02, [132, 90, 56], 'wood', 'Level 178 η', -1, T.wood); door(15, 2 - .02, [200, 160, 80], 'ornate', 'Level 420.1 η', -1, T.wood); door(23, 2 - .02, [150, 146, 136], 'stone', 'Level -753 η', -1, T.walls[1]); door(27, 2 - .02, [240, 240, 240], 'white', 'Level 966 η', -1, T.walls[1]);
      // 階段（上り・下り）と排気口
      if (l20Has('Level 42 η') || l20Has('Level 420 η')) { for (let k = 0; k < 6; k++) solid(8.2, 11.4 - k * .36, 9.8, 11.76 - k * .36, 0, .08 + k * .15, plain([190, 184, 174])); use(9, 12.4, 'up'); }
      if (l20Has('Level 8 η')) { BOX(16.3, 13, 17.7, 15, 0, .012, plain([40, 38, 36])); for (const x of [16.2, 17.72]) solid(x, 13, x + .08, 15, 0, .4, wood); use(17, 15.4, 'down');
        BOX(22, 14.2, 22.03, 15, .02, .34, plain([150, 154, 160])); for (let z = .06; z < .32; z += .07) BOX(22.03, 14.22, 22.04, 14.98, z, z + .025, plain([60, 62, 68])); use(21.5, 14.6, 'vent'); }
      // 雨音のする、1 台だけのスピーカー
      if (l20Has('Level 353 η')) { solid(24.9, 20.3, 25.5, 20.9, 0, .6, plain([70, 90, 120])); BOX(25.05, 20.9, 25.35, 20.92, .24, .5, { col: [130, 200, 255], emit: 1.1 }); use(25.2, 21.4, 'rain'); }
    } });
}
