// ---------- Level 93η（キノコの森）の地形 ----------
// ・落ち葉の森に大小のキノコ。区画を南北に流れる川、買取の屋台、キノコの家
const kinTex = () => bkTex('93', T => ({
  walls: [T(bkPlank([92, 66, 44], 13))],
  floors: [T((x, y, a, b) => a(x, y) > .15 ? [146, 96, 52] : b(x, y) > .1 ? [112, 80, 46] : [88, 70, 40]), T((x, y, a) => a(x, y * 3 % 256) > .15 ? [150, 196, 200] : [80, 132, 140]), T((x, y, a) => a(x, y) > 0 ? [96, 132, 66] : [74, 108, 54])],
  ceil: T(bkFlat([70, 90, 60])), bark: T((x, y, a) => x % 16 < 3 ? [62, 46, 32] : [100, 76, 52]), plain: T(bkFlat([230, 226, 216])), leaf: T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [88, 128, 62] : [56, 92, 44]),
}));
const KIN_RIVER = x => x >= 24 && x < 27;
function buildLevel93n(seed) {
  const T = kinTex();
  return bkWorld({ name: 'level93n', seed: seed + 93, floor: (x, y) => KIN_RIVER(x) ? 1 : x >= 3 && x <= 9 && y >= 22 && y <= 28 ? 2 : 0,
    walls: T.walls, floors: T.floors, sky: [150, 170, 140], skyLow: [184, 196, 160], ambient: .84, fog: [128, 140, 104], fogK: .05, light: .8, lightPower: .2, spawn: [16, 18, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, lathe, Q, door } = c, wood = { tex: T.bark.near };
      const clear = (x, y) => (x > 13.5 && x < 18.5 && y > 12 && y < 20) || KIN_RIVER(x) || KIN_RIVER(x + .8) || (x > 2 && x < 10 && y > 21 && y < 29) || (x < 10 && y < 9) || (x > 27 && y > 20);
      // 木
      for (let i = 0; i < 44; i++) { const x = 1 + Q() * 30, y = 1 + Q() * 30, r = .1 + Q() * .12; if (clear(x, y)) continue;
        tube([[x, y, 0], [x + Q() * .14 - .07, y, .8], [x, y, 1.7]], r, T.bark, [150, 124, 100], 20); solid(x - r, y - r, x + r, y + r, 0, .04, wood); if (i % 2) lathe(x, y, 1.15, [[.02, 0], [.75, .16], [.5, .5], [.02, .66]], T.leaf, [200, 225, 180], 8, 20); }
      // キノコ
      const CAPS = [[230, 150, 60], [200, 120, 50], [236, 180, 100], [180, 60, 44]];
      const shroom = (x, y, s, col) => { lathe(x, y, 0, [[.06 * s, 0], [.04 * s, .1 * s], [.035 * s, .24 * s]], T.plain, [240, 232, 214], 8, 16); lathe(x, y, .22 * s, [[.03 * s, 0], [.17 * s, .015 * s], [.14 * s, .07 * s], [.07 * s, .11 * s], [.01, .125 * s]], T.plain, col, 11, 18); };
      for (let i = 0; i < 300; i++) { const x = .8 + Q() * 30.4, y = .8 + Q() * 30.4, s = .5 + Q() * .9, k = Q() * 4 | 0; if (KIN_RIVER(x) || (x < 10 && y < 9) || (x > 2 && x < 10 && y > 21 && y < 29)) continue; shroom(x, y, s, CAPS[k]); }
      for (const [x, y] of [[12, 12], [19, 9], [13, 25], [30, 14]]) { shroom(x, y, 3.4, CAPS[(x | 0) % 4]); solid(x - .16, y - .16, x + .16, y + .16, 0, .05, wood); }
      for (const [x, y] of [[14.6, 15.4], [17.6, 14.6], [14, 12.6], [18.2, 16.8]]) for (let k = 0; k < 7; k++) shroom(x + Math.cos(k * 2.4) * k * .09, y + Math.sin(k * 2.4) * k * .09, 1.5 - k * .14, CAPS[(x | 0) % 3]);
      use(12, 12.8, 'pick'); use(19, 9.8, 'pick'); use(13, 25.8, 'pick'); use(15, 14, 'pick');
      // 川：上流（北）と下流（南）の道しるべ
      for (const [y, id, name] of [[3, 'up', 'Level 13 η'], [29, 'down', 'Level 16 η']]) { if (!l20Has(name)) continue; solid(23.4, y, 23.52, y + .12, 0, .6, wood); BOX(23.1, y - .02, 23.9, y + .02, .42, .6, { tex: T.plain.near, col: [200, 170, 120] }); use(23.4, y + .6, id); }
      use(23.8, 16, 'river');
      // キノコの家（傘の屋根の小屋）
      solid(4, 2.5, 8, 5.5, 0, .82, { tex: T.plain.near }); lathe(6, 4, .8, [[.1, 0], [2.9, .12], [2.3, .6], [1.2, .95], [.05, 1.08]], T.plain, [196, 70, 50], 16, 30); for (const x of [4.7, 7.3]) BOX(x - .3, 5.5, x + .3, 5.52, .34, .6, { col: [255, 220, 150], emit: 1.1 });
      door(6, 5.52, [150, 100, 64], 'house', null, 1, T.bark);
      // 買取の屋台
      if (l20Has('Level 420.1 η')) { solid(5, 24, 8, 24.6, 0, .34, wood); for (const x of [4.9, 8]) solid(x, 23.2, x + .1, 23.3, 0, .96, wood); BOX(4.7, 23, 8.3, 25, .92, .98, { col: [120, 60, 50] }); for (let x = 5.2; x < 7.8; x += .4) shroom(x, 24.3, .5, CAPS[(x * 5 | 0) % 4]); c.person(6.5, 23.6, [80, 100, 90], T.plain); use(6.5, 25.4, 'stall'); }
      // キノコの生えていない空き地
      if (l20Has('Level 3645 η')) { for (const [x, y] of [[28.5, 23], [30.5, 23]]) { tube([[x, y, 0], [x, y, .9]], .07, T.bark, [170, 150, 120], 20); solid(x - .07, y - .07, x + .07, y + .07, 0, .04, wood); } use(29.5, 24, 'bare'); }
    } });
}
