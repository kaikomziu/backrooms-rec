// ---------- Level 20.2η（洞門駅）の地形 ----------
// ・長いトンネルの途中の駅。2 面 2 線。階段の上に待合室と食堂
const q202Tex = () => bkTex('20x2', T => ({
  walls: [T((x, y, a) => y % 64 < 3 || x % 128 < 3 ? [86, 90, 84] : a(x, y) > .38 ? [142, 146, 136] : [122, 128, 120])],
  floors: [T(bkTile([136, 136, 132], [108, 108, 104], 64)), T((x, y) => y % 32 < 8 ? [84, 62, 46] : (x % 21 < 10 ? [66, 62, 58] : [52, 48, 46])), T(bkFlat([230, 190, 60]))],
  ceil: T((x, y, a) => a(x, y) > .36 ? [104, 110, 100] : [86, 92, 86]), plain: T(bkFlat([236, 236, 232])),
}));
const Q202_TRACK = x => (x >= 12 && x < 16) || (x >= 17 && x < 21);
const Q202_LAMPS = [2, 8, 14, 20, 26].flatMap(y => [[8, y], [24, y]]);
function buildLevel20x2n(seed) {
  const T = q202Tex();
  // 線路は南北に続く。両脇がホーム、その外はトンネルの壁
  return bkWorld({ name: 'level20x2n', seed: seed + 202, wall: (x, y) => x === 5 || x === 27 ? (y >= 12 && y < 20 ? -1 : 0) : (x === 0 || x === 31) && y >= 11 && y < 21 ? 0 : (y === 11 || y === 20) && (x < 5 || x > 27) ? 0 : -1,
    walls: T.walls, floors: T.floors, floor: x => Q202_TRACK(x) ? 1 : x === 11 || x === 21 ? 2 : 0, ceilTex: T.ceil, ambient: .6, lamps: Q202_LAMPS, lightPower: .9, fog: [52, 58, 54], fogK: .035, light: .84, spawn: [8, 18, -Math.PI / 2],
    build: c => {
      const { solid, BOX, use, tube, door } = c, plain = col => ({ tex: T.plain.near, col });
      for (const [x, y] of Q202_LAMPS) for (const dx of [-2.5, 2.5]) { const f = x === 8 ? 6 : 26.96; BOX(f, y, f + .04, y + .5, .6, .72, { col: [240, 255, 236], emit: 2 }); }
      // トンネルの梁
      for (let y = 1; y < 32; y += 3) tube([[5.9, y, .35], [6.6, y, .75], [9, y, .96], [16, y, .99], [23, y, .96], [25.4, y, .75], [26.1, y, .35]], .09, T.plain, [140, 146, 134], 30);
      // レールと架線
      for (const x of [12.9, 14.9, 17.9, 19.9]) BOX(x, 0, x + .1, 32, 0, .05, plain([170, 174, 178]));
      for (const x of [14, 19]) tube([[x, 0, .93], [x, 32, .93]], .008, T.plain, [30, 30, 30], 30);
      // 時刻表、自販機、線路へ下りる端
      BOX(6, 8, 6.04, 10.2, .25, .75, plain([240, 238, 228])); for (let z = .3; z < .72; z += .07) BOX(6.04, 8.15, 6.05, 10, z, z + .018, plain([40, 40, 60])); use(6.8, 9, 'table');
      for (const y of [22, 23.1]) { solid(6.05, y, 6.6, y + .9, 0, .82, plain([200, 50, 44])); BOX(6.6, y + .08, 6.62, y + .82, .4, .72, { col: [210, 236, 255], emit: 1.2 }); use(7.3, y + .45, 'vend'); }
      use(11.4, 16, 'board'); use(21.6, 16, 'board'); use(11.4, 4, 'rail'); use(21.6, 28, 'rail');
      // 休憩室（西）と、長い非常階段（東）
      solid(2, 13, 3.4, 14, 0, .2, plain([90, 110, 130])); solid(2, 18, 3.4, 19, 0, .2, plain([90, 110, 130])); use(3, 15, 'wait'); solid(1.2, 16.4, 1.8, 17.4, 0, .82, plain([50, 80, 160])); BOX(1.8, 16.5, 1.82, 17.3, .4, .72, { col: [210, 236, 255], emit: 1.2 }); use(2.4, 16.9, 'vend');
      for (let k = 0; k < 7; k++) solid(28.5 + k * .35, 14, 28.85 + k * .35, 18, 0, .1 + k * .13, plain([150, 150, 142])); use(28, 16, 'exitstair');
    } });
}
