// ---------- Level 118（雪桜）の地形 ----------
// ・雪の積もった温泉町風の村。中央を冷たい川が流れ、雪をかぶった桜が咲く
const q118Tex = () => bkTex('118', T => ({
  walls: [T(bkPlank([128, 88, 60], 16))],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [238, 242, 250] : [222, 228, 240]), T((x, y, a) => a(x, y * 3 % 256) > .2 ? [90, 120, 140] : [40, 62, 84]), T(bkPlank([150, 100, 70], 16))],
  ceil: T(bkFlat([200, 205, 215])), wood: T(bkPlank([146, 100, 66], 16)), plain: T(bkFlat([244, 244, 246])), bloom: T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [248, 196, 214] : [236, 228, 236]),
}));
const Q118_BRIDGE = x => (x >= 14 && x < 18) || x < 2;
function buildLevel118(seed) {
  const T = q118Tex();
  const w = bkWorld({ name: 'level118', seed: seed + 118, floor: (x, y) => y >= 14 && y < 18 ? (Q118_BRIDGE(x) ? 2 : 1) : 0, walls: T.walls, floors: T.floors, sky: [150, 170, 200], skyLow: [206, 214, 228],
    ambient: .84, fog: [198, 208, 224], fogK: .028, light: .88, lightPower: .3, spawn: [16, 21, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, lathe, house, door, Q } = c, wood = { tex: T.wood.near }, plain = col => ({ tex: T.plain.near, col });
      // 川べりの手すり（川へは下りられない）と、橋の欄干
      for (const y of [13.9, 18]) for (const [a, b] of [[2, 14], [18, 32]]) { solid(a, y, b, y + .1, .16, .22, wood); for (let x = a; x < b; x += .8) solid(x, y, x + .08, y + .1, 0, .16, wood); }
      for (const x of [13.9, 18]) { solid(x, 14, x + .1, 18, .22, .27, { col: [170, 60, 46] }); for (let y = 14.1; y < 18; y += .6) solid(x, y, x + .1, y + .08, 0, .22, { col: [170, 60, 46] }); }
      // 2〜3 階建ての宿
      for (const [x0, y0, x1, y1, h] of [[2, 6, 7, 11, 1.5], [9, 7, 13, 11.5, 1.9], [19, 7, 24, 11.5, 1.6], [26, 6, 31, 11, 2], [2, 21, 8, 26, 1.9], [24, 21, 30, 26, 1.5]]) house(x0, y0, x1, y1, h, T.wood, [200, 170, 150], [236, 240, 248], 1.2);
      // 灯り
      for (const x of [4, 10, 22, 28]) for (const y of [13, 19]) { solid(x, y, x + .06, y + .06, 0, .92, plain([50, 50, 60])); BOX(x - .08, y - .08, x + .14, y + .14, .92, 1.08, { col: [255, 196, 110], emit: 1.7 }); }
      // 雪をかぶった桜
      for (let i = 0; i < 16; i++) { const x = 1.5 + Q() * 29, y = i < 8 ? 1 + Q() * 4 : 27.5 + Q() * 3.5;
        tube([[x, y, 0], [x + .1, y, .55], [x, y + .08, .9]], .09, T.wood, [120, 90, 80], 22); lathe(x, y, .72, [[.02, 0], [.72, .16], [.55, .42], [.02, .6]], T.bloom, [255, 238, 244], 10, 24); solid(x - .1, y - .1, x + .1, y + .1, 0, .05, wood); }
      // 茶屋の台、道路標識、宿と道場の戸
      solid(19.5, 20, 21.5, 20.6, 0, .32, plain([170, 50, 50])); lathe(20.5, 20.3, .32, [[.08, 0], [.12, .06], [.1, .12], [.02, .13]], T.plain, [90, 96, 100], 10, 16); use(20.5, 19.4, 'tea');
      if (l20Has('Level 11')) { solid(15, 28, 15.1, 28.1, 0, .9, plain([90, 90, 100])); BOX(14.4, 28, 15.7, 28.08, .72, 1.02, { col: [60, 100, 190], emit: .5 }); BOX(14.55, 28.08, 15.5, 28.09, .84, .9, { col: [255, 255, 255], emit: 1 }); use(15, 28.7, 'tokyo'); }
      if (l20Has('Level 178 η')) door(5, 21 - .02, [120, 70, 50], 'inn', null, -1, T.wood);
      if (l20Has('Level 519 η')) door(27, 21 - .02, [90, 60, 40], 'dojo', null, -1, T.wood);
      if (l20Has('Level 92')) { for (let k = 0; k < 7; k++) lathe(12 + Math.cos(k) * .3, 24 + Math.sin(k) * .3, 0, [[.01, 0], [.18, .12], [.01, .2]], T.plain, [120, 180, 110], 6, 16); use(12, 24, 'hosta'); }
      // 「いわくつき温泉宿」の戸
      if (l20Has('Level 178.1 η')) { door(22, 7 - .02 + 4.5 + .04, [150, 60, 60], 'spa', null, 1, T.wood); }
      c.person(11, 20, [80, 60, 100], T.plain); use(11.7, 20, 'talk');
    } });
  bkSnow(w, q118Tex().plain); return w;
}
