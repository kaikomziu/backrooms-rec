// ---------- Level 19 η（熱帯の島）の地形 ----------
// ・森と浜の大きな島。午後は豪雨。前線基地がある。
function buildLevel19n(seed) {
  const T = bkSet('y19', [(x, y) => x % 32 < 2 ? [90, 96, 70] : [128, 138, 98]], [(x, y, a) => a(x, y) > .25 ? [236, 220, 180] : [220, 202, 160], (x, y, a, b) => a(x, y) + b(x, y) > .2 ? [66, 130, 56] : [50, 104, 44], (x, y, a, b) => a(x, y) + b(x, y) > .3 ? [150, 230, 230] : [40, 160, 190]], [140, 190, 240]);
  return bkWorld({ name: 'level19n', seed: seed + 5264, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => { const d = Math.hypot(x - 16, y - 16); return d < 10 ? 1 : d < 14 ? 0 : 2; }, sky: [120, 186, 244], skyLow: [214, 232, 246], ambient: .82, fog: [190, 216, 230], fogK: .024, light: .94, spawn: [16, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let i = 0; i < 110; i++) { const x = Q() * 31, y = Q() * 31, d = Math.hypot(x - 16, y - 16); if (d > 9.6 || d < 3.5 || Math.abs(x - 16) < 1.5) continue; p.tree(x, y, 1.6 + Q(), [40, 100 + Q() * 40, 50], .6); }
      c.house(14, 12, 18, 14.4, .8, T.walls[0], [110, 120, 84], [80, 90, 64], .25, 40); for (const x of [12.4, 19.2]) for (let y = 12; y < 18; y += .5) p.crate(x, y, .3, [128, 120, 86]);
      for (const [x, y] of [[3, 20], [27, 8]]) { let px = x; for (let i = 0; i < 4; i++) { solid(px - .07, y - .07, px + .07, y + .07, i * .26, i * .26 + .28, p.P([170, 160, 140])); px += .14; } c.tube([[px, y, 1.04], [px + .8, y - .3, 1.3]], .04, T.plain, [170, 160, 140], 40); }
      bkGate(c, p, 16, 31.4, 'sea', ['Level 7', 'Level 100', 'Level 3314', 'Level 81 η', 'Level 316 η'], 'ring', [170, 220, 255]);
      bkGate(c, p, 16, 16, 'gate', ['Level -753 η', 'Level 200 η', 'Level 420 η'], 'ring', [140, 255, 220]);
      c.use(16, 15.2, 'base');
      c.use(5, 20.8, 'coco');
    } });
}
