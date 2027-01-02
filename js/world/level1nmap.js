// ---------- Level 1η（ザ・リミナルルームズ）の地形 ----------
// ・Level 0 より暗い、黄ばんだ部屋。遠くに、こちらを見る影
const q1Tex = () => bkTex('1eta', T => ({
  walls: [T((x, y) => y > 240 ? [96, 84, 48] : (x % 32 < 2 || (x % 32 === 16 && y % 24 < 4)) ? [128, 122, 66] : [150, 142, 76]), T((x, y, a) => a(x, y) > .3 ? [128, 128, 126] : [106, 106, 104])],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > 0 ? [92, 84, 46] : [74, 68, 38])],
  ceil: T(bkTile([170, 166, 132], [130, 126, 100], 64)), plain: T(bkFlat([226, 222, 200])),
}));
const Q1_LAMPS = [[2, 2], [14, 2], [26, 6], [8, 10], [20, 12], [2, 18], [14, 18], [28, 20], [8, 26], [20, 28]];
const Q1_EYES = [[6.5, 2.5], [28.5, 10.5], [2.5, 28.5]];
function buildLevel1n(seed) {
  const T = q1Tex();
  const wall = (x, y) => { const a = x % 8, b = y % 8; if (x === 31 && y >= 14 && y < 18) return 1; if (a === 5 && (b < 5 && (b !== 2 || (x + y) % 3 === 0))) return 0; if (b === 5 && a > 1 && a < 7 && !((x / 8 | 0) + (y / 8 | 0) & 1 && a === 3)) return 0; return -1; };
  return bkWorld({ name: 'level1n', seed: seed + 1000, wall, walls: T.walls, floors: T.floors, floor: () => 0, ceilTex: T.ceil, ambient: .46, lamps: Q1_LAMPS, lightPower: .85, fog: [52, 46, 22], fogK: .05, light: .74, spawn: [16, 16, -Math.PI / 2],
    build: c => {
      const { BOX, use, door } = c, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q1_LAMPS) BOX(x + .1, y + .2, x + .9, y + .8, .985, 1, { col: [250, 240, 180], emit: 1.4 });
      for (const [x, y] of Q1_EYES) { c.person(x, y, [28, 26, 30], T.plain); for (const dx of [-.05, .04]) BOX(x + dx, y + .11, x + dx + .02, y + .12, .52, .54, { col: [255, 255, 255], emit: 1.6 }); }
      // 掛け時計（壁の南の面）
      for (const [x, y] of [[3.5, 6], [19.5, 14], [11.5, 22]]) { BOX(x - .18, y + .0, x + .18, y + .03, .46, .82, plain([240, 236, 220])); BOX(x - .01, y + .03, x + .01, y + .04, .64, .78, plain([20, 20, 20])); BOX(x - .01, y + .03, x + .11, y + .04, .63, .65, plain([20, 20, 20])); use(x, y + .6, 'clock'); }
      // 扉（部屋の壁の南北の面）
      const D = [[2.6, 13.02, 1, [236, 236, 236], 'white', 'Level 30 η'], [10.6, 13.02, 1, [96, 140, 70], 'grass', 'Level 420 η'], [18.6, 5.98, -1, [180, 130, 60], 'latin', 'Level 420.1 η'], [26.6, 13.02, 1, [70, 100, 190], 'blue', 'Level 1.1 η'], [2.6, 20.98, -1, [140, 50, 44], 'red', 'Level 18 η'], [10.6, 20.98, -1, [70, 130, 220], 'bluec', 'Level 334 η'], [18.6, 20.98, -1, [80, 150, 80], 'green', 'Level 338 η'], [26.6, 20.98, -1, [150, 90, 50], 'rust', 'Level 21 η'], [18.6, 29.02, 1, [190, 225, 240], 'ice', 'Level 24 η']];
      for (const [x, y, d, col, id, name] of D) door(x, y, col, id, name, d, T.plain);
      // コンクリートの壁と通路、狭い横道、駅の入口、グリッチした壁
      use(30.4, 16, 'concrete'); BOX(23, .02, 25, .04, 0, .78, { tex: T.walls[1].near }); BOX(23.25, .04, 24.75, .05, 0, .7, plain([16, 16, 16])); use(24, .7, 'passage');
      if (l20Has('Level 1.2 η')) { BOX(30.2, 25, 30.5, 25.02, 0, .7, plain([12, 12, 10])); use(30.3, 25.6, 'narrow'); }
      for (const x of [14.6, 17]) BOX(x, 30.4, x + .14, 30.6, 0, .6, plain([90, 94, 100])); BOX(14.6, 30.4, 17.14, 30.6, .6, .82, { col: [90, 230, 150], emit: .9 }); use(15.9, 29.8, 'station');
      for (let k = 0; k < 9; k++) BOX(.02, 9 + (k * .37) % 1.6, .04, 9.5 + (k * .37) % 1.6, .08 * k, .08 * k + .05, { col: [[255, 60, 200], [60, 240, 255], [255, 255, 255]][k % 3], emit: 1.3 }); use(.9, 10, 'glitch');
    } });
}
