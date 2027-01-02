// ---------- Level 4049η（朽ちたトンネル）の地形 ----------
// ・丸い天井の古いトンネルが、まっすぐ続く。橙の灯りはまばら。床と壁に穴
const l4049Tex = () => bkTex('4049', T => ({
  walls: [T((x, y, a, b) => y % 16 < 2 || (x + ((y / 16 | 0) & 1) * 16) % 32 < 2 ? [52, 40, 32] : a(x, y) + b(x, y) > .25 ? [64, 52, 44] : [128, 96, 68])],
  floors: [T((x, y, a, b) => a(x, y) + b(x, y) > .2 ? [60, 52, 44] : [96, 78, 60])],
  vault: T((x, y, a) => a(x, y) > .2 ? [90, 66, 46] : y % 16 < 2 ? [70, 52, 38] : [140, 104, 70]),
}));
const L4049_LAMPS = [[3, 16], [11, 16], [22, 16]];
function buildLevel4049n(seed) {
  const T = l4049Tex();
  return bkWorld({ name: 'level4049n', seed: seed + 4049, wall: (x, y) => y >= 14 && y < 19 ? -1 : 0, walls: T.walls, floors: T.floors, ceilTex: T.vault,
    ambient: .34, lamps: L4049_LAMPS, lightRadius: 5, lightPower: 1.4, fog: [26, 14, 6], fogK: .09, light: .5, spawn: [7, 16.5, 0],
    build: c => {
      const { BOX, use, quad, person, Q } = c;
      // 丸い天井（両側から内側へ）
      const prof = [[0, .38], [.35, .68], [.9, .88], [1.6, .99]];
      for (let x = 0; x < 32; x += 2) for (let i = 0; i < 3; i++) for (const [y0, s] of [[14, 1], [19, -1]]) {
        const [a, za] = prof[i], [b, zb] = prof[i + 1];
        quad([[x, y0 + s * a, za], [x + 2, y0 + s * a, za], [x + 2, y0 + s * b, zb], [x, y0 + s * b, zb]], T.vault, [176, 132, 92], [1.05 - i * .12, 1.02 - i * .12, 1 - i * .12], 18);
      }
      // 灯り
      for (const [x, y] of L4049_LAMPS) BOX(x + .4, y + .4, x + .6, y + .6, .93, .99, { col: [255, 170, 70], emit: 2.2 });
      BOX(27.4, 16.4, 27.6, 16.6, .93, .99, { col: [70, 50, 34] });
      // 床の穴
      for (const [x, y, r] of [[9.5, 15, .45], [18, 17.6, .6], [29, 15.4, .35]]) { BOX(x - r, y - r * .7, x + r, y + r * .7, .001, .004, { col: [4, 3, 3], L: 0 }); BOX(x - r * .6, y - r, x + r * .6, y + r, .002, .005, { col: [4, 3, 3], L: 0 }); use(x, y, 'hole'); }
      // 瓦礫
      for (let i = 0; i < 40; i++) { const x = Q() * 31, y = Q() < .5 ? 14.05 + Q() * .4 : 18.5 + Q() * .4, s = .05 + Q() * .13; BOX(x, y, x + s, y + s, 0, s * .6, { col: [96, 74, 54] }); }
      // 避難扉（行き先があるものだけ）と、きれいな壁
      const door = (x, y, s, name, id) => { if (!l20Has(name)) return; BOX(x - .4, Math.min(y, y + s * .04), x + .4, Math.max(y, y + s * .04), 0, .72, { col: [80, 100, 70] }); BOX(x - .15, Math.min(y, y + s * .06), x + .15, Math.max(y, y + s * .06), .76, .84, { col: [120, 255, 140], emit: 1.5 }); use(x, y + s * .4, id); };
      door(6, 14, 1, 'Level 80 η', 'd80'); door(15, 19, -1, 'Level 100 η', 'd100'); door(21, 14, 1, 'Level 666 η', 'd666'); door(25, 19, -1, 'Level 560 η', 'd560');
      BOX(12.4, 14, 14.2, 14.015, 0, .7, { col: [226, 222, 214], emit: .45 }); use(13.3, 14.4, 'clean'); use(3, 18.6, 'door');
      BOX(2.6, 18.96, 3.4, 19, 0, .72, { col: [76, 66, 56] });
      // 穴のそばの人影
      person(18.6, 18.5, [2, 2, 3], T.vault);
    } });
}
