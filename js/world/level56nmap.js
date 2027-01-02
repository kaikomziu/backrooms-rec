// ---------- Level 56η（駄菓子屋）の地形 ----------
// ・昼の通りの両側に、木造の駄菓子屋がどこまでも並ぶ
const l56Tex = () => bkTex('56', T => ({
  walls: [T(bkPlank([150, 112, 76], 16)), T((x, y) => y % 21 < 3 ? [150, 140, 126] : [226, 218, 200])],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [188, 178, 158] : [174, 164, 146]), T(bkPlank([160, 124, 86], 21)), T(bkTile([150, 146, 140], [116, 112, 108], 32))],
  ceil: T(bkPlank([120, 88, 60], 21)), wood: T(bkPlank([128, 92, 60], 16)), tin: T((x, y) => x % 16 < 4 ? [110, 112, 118] : [150, 152, 158]), plain: T(bkFlat([240, 236, 226])),
}));
const L56_SHOP = x => x >= 5 && x <= 11 || x >= 20 && x <= 26;
function buildLevel56n(seed) {
  const T = l56Tex();
  // 店は 8 マスごと。通り側は開いていて、奥と仕切りが壁
  const wall = (x, y) => {
    if (x === 5 || x === 26) return y % 8 === 4 ? -1 : 0;
    if (L56_SHOP(x) && y % 8 === 0) return x < 16 ? 0 : 1;
    return -1;
  };
  return bkWorld({ name: 'level56n', seed: seed + 56, wall, floor: (x, y) => L56_SHOP(x) ? 1 : x >= 15 && x <= 16 ? 2 : 0, sky: [124, 180, 236], skyLow: [208, 230, 246], roof: x => L56_SHOP(x),
    walls: T.walls, floors: T.floors, ceilTex: T.ceil, ambient: .92, fog: [206, 220, 232], fogK: .016, light: .94, lightPower: .2, spawn: [15.5, 20, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, quad, Q, door } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      const CANDY = [[236, 80, 70], [250, 200, 60], [80, 180, 110], [80, 140, 230], [240, 130, 190], [250, 250, 240]];
      for (let s = 0; s < 4; s++) for (const east of [0, 1]) {
        const y = s * 8, front = east ? 20 : 12, k = s * 2 + east, F = (x0, x1) => east ? [31 - x1 + .0, 31 - x0 + .0] : [x0, x1];
        // ひさしと看板
        const aw = [[200, 60, 56], [50, 110, 160], [70, 130, 80], [214, 150, 50]][k % 4];
        for (let i = 0; i < 14; i++) quad(east ? [[front, y + 1 + i * .5, .98], [front - .9, y + 1 + i * .5, .78], [front - .9, y + 1.5 + i * .5, .78], [front, y + 1.5 + i * .5, .98]] : [[front, y + 1 + i * .5, .98], [front + .9, y + 1 + i * .5, .78], [front + .9, y + 1.5 + i * .5, .78], [front, y + 1.5 + i * .5, .98]], T.plain, i % 2 ? aw : [244, 240, 230], [1, 1, 1], 24);
        BOX(east ? front : front - .04, y + 2, east ? front + .04 : front, y + 6, 1, 1.28, wood); BOX(east ? front - .01 : front, y + 2.3, east ? front : front + .01, y + 5.7, 1.06, 1.22, plain([246, 234, 196]));
        for (const py of [y + 1.02, y + 7.9]) solid(front - .06, py, front + .06, py + .08, 0, 1, wood);
        // 菓子の台（通り寄り）と、奥の棚
        const bx = east ? 20.5 : 10.4; solid(bx, y + 1.6, bx + 1.1, y + 4, 0, .3, wood);
        for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const x = bx + .08 + i * .2, yy = y + 1.7 + j * .25, col = CANDY[(Q() * 6) | 0]; BOX(x, yy, x + .14, yy + .18, .3, .34 + Q() * .07, { col }); }
        const rx = east ? 25.6 : 6.05; solid(rx, y + 1.2, rx + .35, y + 7.8, 0, .82, wood); const f = east ? rx - .012 : rx + .35;
        for (let r = 0; r < 3; r++) for (let j = 0; j < 30; j++) BOX(f, y + 1.3 + j * .215, f + .012, y + 1.46 + j * .215, .12 + r * .24, .28 + r * .24, { col: CANDY[(Q() * 6) | 0], L: .9 });
        // アイスの冷凍庫か、ガラス瓶の台
        const ix = east ? 20.6 : 10.5; solid(ix, y + 5.2, ix + .9, y + 6.6, 0, .34, plain([226, 240, 250])); BOX(ix + .08, y + 5.3, ix + .82, y + 6.5, .34, .355, { col: [150, 210, 250], emit: .6 });
        const ux = east ? 19.6 : 12.4; use(ux, y + 2.8, 'candy'); use(ux, y + 5.9, k % 2 ? 'ice' : 'jar');
      }
      // 通り沿いの特別な店と、マンホール
      const sign = (x, y, col, id, name) => { if (!l20Has(name)) return; const e = x > 16; door(x, y, col, id, null, 1, T.wood); BOX(x - .6, y - .02, x + .6, y + .03, .92, 1.14, plain([250, 236, 200])); BOX(x - .45, y + .03, x + .45, y + .045, .98, 1.08, { col }); };
      sign(8, 8 + 1.02, [200, 70, 50], 'all', 'Level 6.1 η'); sign(23.5, 8 + 1.02, [60, 90, 120], 'inn', 'Level 178 η');
      sign(8, 24 + 1.02, [90, 60, 40], 'old', 'Level Fantasy'); sign(23.5, 24 + 1.02, [150, 120, 70], 'kyudo', 'Level 519 η');
      if (l20Has('Level 8 η')) { BOX(15.2, 11.2, 16.8, 12.8, 0, .012, plain([90, 92, 96])); BOX(15.5, 11.95, 16.5, 12.05, .012, .02, { col: [50, 52, 56] }); use(16, 12, 'manhole'); }
      if (l20Has('Level 107 η')) { solid(13.2, 27, 13.6, 27.4, 0, .5, plain([230, 120, 150])); use(13.4, 28, 'wrapper'); }
      c.person(11.4, 20.5, [90, 110, 80], T.plain); use(12.4, 20.5, 'talk');
    } });
}
