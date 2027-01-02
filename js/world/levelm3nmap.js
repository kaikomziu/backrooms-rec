// ---------- Level -3η（ロッカールーム）の地形 ----------
// ・十字に交わる白い廊下と、緑がかったロッカー。小部屋には床のハッチ
const vm3Tex = () => bkTex('m3', T => ({
  walls: [T((x, y) => y > TS * .9 ? [150, 160, 146] : [214, 224, 206])],
  floors: [T(bkTile([128, 156, 116], [104, 132, 96], 64))],
  ceil: T(bkTile([190, 200, 184], [140, 150, 136], 64)), metal: T((x, y) => x % 32 < 1 ? [120, 140, 112] : [176, 196, 160]),
}));
const VM3_LAMPS = [[1, 1], [9, 1], [17, 1], [25, 1], [1, 9], [9, 9], [17, 9], [25, 9], [1, 17], [9, 17], [17, 17], [25, 17], [1, 25], [9, 25], [17, 25], [25, 25]];
const VM3_ROOM = (x, y) => ((x / 8 | 0) + (y / 8 | 0) * 4) % 5 === 1;   // 中に入れる小部屋の区画
function buildLevelm3n(seed) {
  const T = vm3Tex();
  const wall = (x, y) => {
    const a = x % 8, b = y % 8; if (a < 3 || b < 3) return -1;
    if (VM3_ROOM(x, y)) return a === 3 || a === 7 || b === 3 || b === 7 ? (a === 5 ? -1 : 0) : -1;
    return 0;
  };
  return bkWorld({ name: 'levelm3n', seed: seed + 30, wall, walls: T.walls, floors: T.floors, ceilTex: T.ceil,
    ambient: .62, lamps: VM3_LAMPS, lightPower: .75, fog: [86, 104, 78], fogK: .05, light: .76, spawn: [1.5, 12, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, Q, door } = c, metal = { tex: T.metal.near };
      // ロッカー：廊下の西と東の壁に並べる。kind 0＝大型、1＝小型 2 段
      const bank = (bx, by, side) => { const x = side < 0 ? bx - .24 : bx, kind = Q() < .5 ? 0 : 1, f = side < 0 ? x - .012 : x + .24;
        for (let y = by + .1; y < by + 4.8; y += .42) {
          solid(x, y, x + .24, y + .4, 0, .88, metal);
          for (const z of kind ? [.06, .48] : [.06]) { const h = kind ? .36 : .78; BOX(f, y + .03, f + .012, y + .37, z, z + h, { tex: T.metal.near, col: [226, 240, 214] }); BOX(f + side * .006, y + .28, f + .012 + side * .006, y + .33, z + h * .55, z + h * .68, { col: [60, 70, 56] }); }
        }
        const uy = by + .3 + (Q() * 10 | 0) * .42; use(f + side * .2, uy, 'locker'); use(f + side * .2, by + 4.5, 'locker'); };
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 8 + 3, y = j * 8 + 3; if (VM3_ROOM(x, y)) { // 小部屋：ハッチ
          BOX(x + 2, y + 2, x + 3, y + 3, 0, .03, { col: [70, 78, 66] }); BOX(x + 2.3, y + 2.45, x + 2.7, y + 2.55, .03, .06, { col: [190, 194, 180] }); use(x + 2.5, y + 2.5, 'hatch'); }
        else { bank(x, y, -1); if ((i + j) % 2) bank(x + 5, y, 1); } }
      // 世界一周の旅行ポスターと、廊下の奥のエレベーター
      if (l20Has('Level 66 η')) { BOX(17.4, 7.99, 18.8, 8.01, .34, .82, { col: [110, 180, 235] }); BOX(17.7, 8.01, 18.5, 8.02, .45, .66, { col: [240, 210, 140] }); use(18.1, 8.35, 'poster'); }
      door(25.5, 8.01, [170, 176, 184], 'lift', 'Level 1 η', 1, T.metal);
    } });
}
