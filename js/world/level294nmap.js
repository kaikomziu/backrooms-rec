// ---------- Level 294 η（終わらない駐車場）の地形 ----------
// ・平面と立体と地下の駐車場が混ざりあう。霧の中に街灯が立つ。
function buildLevel294n(seed) {
  const T = bkSet('y294', [(x, y) => y % 128 > 70 && y % 128 < 92 ? [200, 170, 60] : [140, 140, 138]], [(x, y, a) => x % 128 < 5 && y % 128 < 88 ? [224, 224, 220] : a(x, y) > .25 ? [90, 90, 94] : [74, 74, 78], (x, y, a) => a(x, y) > .25 ? [90, 90, 94] : [74, 74, 78]], [120, 124, 128]);
  return bkWorld({ name: 'level294n', seed: seed + 5635, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => y % 8 < 5 ? 0 : 1, wall: (x, y) => x % 8 === 0 && y % 8 === 0 && y > 14 ? 0 : -1, sky: [172, 176, 180], skyLow: [208, 210, 212], roof: (x, y) => y > 14, ambient: .68, fog: [188, 192, 196], fogK: .07, light: .82, spawn: [16, 12, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[6, 5], [22, 3], [28, 11], [10, 13]]) { p.post(x, y, 2.6, [60, 62, 66], .1); p.glow(x - .22, y - .12, x + .22, y + .12, 2.6, 2.72, [255, 250, 230], 2.2, 60); }
      p.car(12, 3, [120, 124, 132]); p.car(4, 25, [140, 60, 56]); p.car(26, 18.4, [60, 80, 110]);
      for (let y = 18; y < 32; y += 8) for (let x = 4; x < 32; x += 8) p.glow(x - .6, y - .08, x + .6, y + .08, .94, .98, [200, 220, 200], 1.5);
      bkGate(c, p, 16, 2, 'flat', ['Level 11', 'Level 9'], 'ring', [255, 240, 200]);
      bkGate(c, p, 20, 30, 'under', ['Level 1'], 'stair', [110, 110, 112]);
      bkGate(c, p, 2.5, 18, 'office', ['Level 4', 'Level 251 η'], 'door', [90, 120, 150]);
      bkGate(c, p, 30, 24, 'gap', ['The Void', 'Level 295 η'], 'hole', [40, 40, 60]);
      c.use(12.8, 4.2, 'car');
    } });
}
