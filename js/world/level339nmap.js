// ---------- Level 339η（公共建造物群）の地形 ----------
// ・学校・裁判所・病院。どれも同じロゴで、一定の高さから上が切り取られている
const q339Tex = () => bkTex('339', T => ({
  walls: [T((x, y) => (x % 64 > 14 && x % 64 < 50 && y % 128 > 30 && y % 128 < 96) ? [120, 166, 200] : [214, 208, 196])],
  floors: [T(bkTile([168, 170, 172], [138, 140, 144], 64)), T((x, y, a) => a(x, y) > .15 ? [98, 150, 70] : [80, 124, 56])],
  ceil: T(bkFlat([180, 200, 225])), wood: T(bkPlank([130, 96, 66], 16)), plain: T(bkFlat([236, 236, 234])),
}));
function buildLevel339n(seed) {
  const T = q339Tex();
  const w = bkWorld({ name: 'level339n', seed: seed + 339, walls: T.walls, floors: T.floors, floor: (x, y) => x >= 13 && x < 19 && y >= 13 && y < 19 ? 1 : 0, sky: [120, 160, 210], skyLow: [205, 218, 232], ambient: .88, fog: [196, 208, 224], fogK: .018, light: .92, lightPower: .2, spawn: [16, 22, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, door, lathe, Q } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      // 切り取られた建物（上面は平らな断面）と、同じロゴ
      for (const [x0, y0, x1, y1] of [[2, 2, 11, 9], [21, 2, 30, 9], [2, 23, 11, 30], [21, 23, 30, 30], [13, 2, 19, 7]]) { solid(x0, y0, x1, y1, 0, 2.2, { tex: T.walls[0].near, far: 40 }); BOX(x0 - .03, y0 - .03, x1 + .03, y1 + .03, 2.2, 2.26, { col: [150, 110, 100], far: 40 });
        const mx = (x0 + x1) / 2; for (const [y, s] of [[y0, -.03], [y1, .03]]) { BOX(mx - .5, Math.min(y, y + s), mx + .5, Math.max(y, y + s), 1.3, 1.66, { col: [40, 90, 160], emit: .4 }); BOX(mx - .2, Math.min(y, y + s * 2), mx + .2, Math.max(y, y + s * 2), 1.42, 1.54, { col: [255, 255, 255], emit: .8 }); } }
      door(5, 9.02, [90, 110, 140], 'school', null, 1, T.plain); door(8, 9.02, [200, 170, 80], 'slot', 'Level 399', 1, T.plain);
      door(24, 9.02, [230, 236, 240], 'hosp', null, 1, T.plain); door(27, 9.02, [140, 150, 160], 'locker', 'Level 176 η', 1, T.plain);
      door(5, 22.98, [150, 110, 80], 'court', null, -1, T.plain); door(8, 22.98, [70, 70, 80], 'basement', 'Level The White Building η', -1, T.plain);
      door(26, 22.98, [230, 150, 40], 'homec', 'Level 3008 η', -1, T.plain); door(16, 7.02, [90, 110, 140], 'city', null, 1, T.plain);
      // 和風の広場
      for (const x of [13.4, 18.4]) solid(x, 13.2, x + .18, 13.4, 0, 1, plain([190, 60, 44])); BOX(13.1, 13.2, 18.9, 13.4, .98, 1.1, plain([190, 60, 44])); solid(14.4, 16.4, 17.6, 17.2, 0, .14, wood); lathe(14, 15, 0, [[.2, 0], [.08, .1], [.08, .4], [.22, .48], [.02, .62]], T.plain, [150, 150, 144], 8, 20); use(16, 15.8, 'square');
      // 光る門、建物のすき間、生成の限界
      if (l20Has('Level 420 η')) { for (const y of [15, 17]) solid(2, y, 2.15, y + .15, 0, 1, plain([120, 220, 255])); BOX(2, 15, 2.15, 17.15, 1, 1.12, { col: [150, 230, 255], emit: 1.8 }); use(3, 16, 'portal'); }
      solid(29.5, 13, 30, 13.2, 0, 1.2, plain([140, 140, 146])); use(11.6, 5.5, 'gap');
      BOX(29, 14, 31.9, 18, 0, .012, plain([14, 14, 18])); use(28.5, 16, 'edge');
      // 屋上から下ろした畑と、物資の棚
      for (let x = 13; x < 19; x += .8) for (let y = 25; y < 29; y += .8) if (Q() < .7) lathe(x, y, 0, [[.01, 0], [.16, .08], [.08, .14], [.01, .16]], T.plain, [110, 180, 80], 7, 16); use(16, 24.4, 'field');
      for (let k = 0; k < 5; k++) BOX(11.2, 18.6 + k * .45, 11.7, 18.9 + k * .45, 0, .2 + (k % 2) * .12, plain([200, 170, 120])); use(12.4, 19.6, 'stock');
    } });
  w.rain = bkRain(w, T.plain); return w;
}
