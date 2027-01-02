// ---------- Level 23.3 η（無限の社）の地形 ----------
// ・石段と鳥居と本殿が続く、静かな境内。
function buildLevel23x3n(seed) {
  const T = bkSet('y233', [(x, y) => x % 48 < 3 ? [120, 40, 30] : [196, 180, 150]], [(x, y, a, b) => a(x, y) + b(x, y) > .25 ? [86, 120, 60] : [66, 98, 48], bkTile([178, 176, 166], [140, 138, 128], 32)], [150, 196, 240]);
  return bkWorld({ name: 'level23x3n', seed: seed + 6426, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x > 13 && x < 19 ? 1 : 0, sky: [150, 196, 236], skyLow: [226, 236, 240], ambient: .8, fog: [190, 206, 196], fogK: .03, light: .92, spawn: [16, 28, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      const red = [184, 58, 40]; for (const y of [22, 25]) { for (const x of [13.6, 18.2]) p.post(x, y, 1.1, red, .18); BOX(13, y - .1, 18.8, y + .1, 1.1, 1.22, p.P(red)); BOX(13.4, y - .06, 18.4, y + .06, .92, .99, p.P(red)); }
      for (let i = 0; i < 5; i++) BOX(13.4, 19 - i * .3, 18.6, 19.3 - i * .3, 0, .02 + i * .012, p.P([150, 148, 138]));
      c.house(11, 6, 21, 11, 1.1, T.walls[0], [206, 186, 150], [70, 90, 84], .15, 44); solid(15.2, 12.4, 16.8, 12.9, 0, .3, p.P([130, 96, 62]));
      for (const x of [12.6, 19.4]) for (let y = 13; y < 22; y += 3) { p.post(x, y, .4, [150, 150, 142], .16); p.glow(x - .1, y - .1, x + .1, y + .1, .4, .56, [255, 190, 100], 1.3); BOX(x - .15, y - .15, x + .15, y + .15, .56, .62, p.P([130, 130, 122])); }
      for (let i = 0; i < 70; i++) { const x = Q() < .5 ? Q() * 9 + .5 : 22.5 + Q() * 9, y = Q() * 31; p.tree(x, y, 1.8 + Q(), [40, 88 + Q() * 30, 48], .55); }
      bkGate(c, p, 25, 16, 'portal', ['Level 420 η'], 'ring', [200, 240, 255]);
      bkGate(c, p, 7, 16, 'christ', ['Level 23 η'], 'door', [196, 180, 150]);
      bkGate(c, p, 7, 22, 'buddha', ['Level 23.1 η'], 'door', [150, 120, 80]);
      c.use(16, 13.3, 'pray');
      c.use(12, 17, 'water');
    } });
}
