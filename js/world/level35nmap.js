// ---------- Level 35η（太古社）の地形 ----------
// ・朱塗りの外廊下が、社の建物をつなぐ。夕方から灯籠がともる
const q35Tex = () => bkTex('35', T => ({
  walls: [T((x, y) => x % 85 < 8 ? [176, 52, 36] : y < 40 ? [190, 62, 42] : [226, 214, 190])],
  floors: [T(bkPlank([178, 146, 108], 21)), T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [70, 110, 140] : [56, 92, 120])],
  ceil: T(bkFlat([90, 40, 34])), wood: T(bkPlank([150, 52, 38], 16)), plain: T(bkFlat([240, 236, 228])),
}));
const Q35_WALK = (x, y) => (x >= 14 && x < 18) || (y >= 14 && y < 18);
const Q35_LAMPS = [[13, 3], [18, 9], [13, 22], [18, 28], [3, 13], [9, 18], [22, 13], [28, 18]];
function buildLevel35n(seed) {
  const T = q35Tex();
  return bkWorld({ name: 'level35n', seed: seed + 350, walls: T.walls, floors: T.floors, floor: (x, y) => Q35_WALK(x, y) || (x < 12 && y < 12) || (x > 19 && y < 12) || (x < 12 && y > 19) || (x > 19 && y > 19) ? 0 : 1, sky: [120, 110, 160], skyLow: [240, 170, 120],
    ambient: .74, lamps: Q35_LAMPS, lightPower: .8, fog: [180, 130, 120], fogK: .024, light: .86, spawn: [16, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, door, lathe } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      const RED = [206, 66, 44];
      // 廊下の柱と梁と屋根
      for (let t = 1; t < 32; t += 2.6) { if (t > 12 && t < 20) continue; for (const e of [13.9, 18]) { solid(e, t, e + .14, t + .14, 0, .98, plain(RED)); solid(t, e, t + .14, e + .14, 0, .98, plain(RED)); } BOX(13.9, t, 18.14, t + .14, .96, 1.08, plain(RED)); BOX(t, 13.9, t + .14, 18.14, .96, 1.08, plain(RED)); }
      for (const [a, b] of [[0, 12], [20, 32]]) { BOX(13.7, a, 18.3, b, 1.08, 1.14, wood); BOX(a, 13.7, b, 18.3, 1.08, 1.14, wood); for (const e of [13.9, 18]) { BOX(e, a, e + .08, b, .18, .22, plain(RED)); BOX(a, e, b, e + .08, .18, .22, plain(RED)); } }
      // 四隅の社
      const hall = (x0, y0, x1, y1) => { solid(x0, y0, x1, y1, 0, 1.2, { tex: T.walls[0].near, far: 36 }); for (let i = 0; i < 3; i++) BOX(x0 - .4 + i * .35, y0 - .4 + i * .35, x1 + .4 - i * .35, y1 + .4 - i * .35, 1.2 + i * .12, 1.34 + i * .12, { col: [70, 62, 66], far: 36 }); };
      hall(3, 3, 10, 9); hall(22, 3, 29, 9); hall(3, 23, 10, 29); hall(22, 23, 29, 29);
      // 灯籠
      for (const [x, y] of Q35_LAMPS) { solid(x - .07, y - .07, x + .07, y + .07, 0, .42, plain([150, 148, 140])); BOX(x - .13, y - .13, x + .13, y + .13, .42, .6, { col: [255, 140, 60], emit: 1.6 }); BOX(x - .19, y - .19, x + .19, y + .19, .6, .66, plain([120, 118, 112])); }
      door(6.5, 9.02, [120, 80, 56], 'archery', 'Level 519 η', 1, T.wood); door(25.5, 9.02, [236, 224, 200], 'closed', 'Level 47 η', 1, T.wood); door(6.5, 22.98, [20, 16, 20], 'dark', 'Level -35 η', -1, T.wood); door(25.5, 22.98, [150, 110, 70], 'med', null, -1, T.wood);
      // 鳥居
      for (const x of [15, 17]) solid(x, 1, x + .16, 1.16, 0, 1.2, plain(RED)); BOX(14.6, 1, 17.5, 1.16, 1.18, 1.3, plain(RED)); BOX(15, 1.04, 17.1, 1.12, .96, 1.02, plain(RED)); use(16, 2, 'torii');
    } });
}
