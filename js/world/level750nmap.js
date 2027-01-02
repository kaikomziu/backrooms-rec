// ---------- Level 750 η（退屈かリスクかの部屋）の地形 ----------
// ・タイルの床とコンクリートの壁、大きな窓。安全だが何もない。
function buildLevel750n(seed) {
  const T = bkSet('y750', [(x, y) => y % 128 < 6 ? [140, 140, 140] : [196, 194, 188]], [bkTile([190, 188, 180], [80, 80, 84], 24), bkTile([120, 118, 112], [80, 80, 84], 48)], [200, 198, 192]);
  return bkWorld({ name: 'level750n', seed: seed + 5614, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => (x % 16 > 4 && x % 16 < 12) ? 0 : 1, wall: (x, y) => y % 16 === 0 && !(x % 16 > 5 && x % 16 < 11) ? 0 : x % 16 === 0 && y % 16 < 5 ? 0 : -1, lamps: [[8, 4], [8, 12], [24, 4], [24, 12], [8, 20], [24, 28]], ambient: .8, fog: [200, 198, 192], fogK: .024, light: .92, spawn: [8, 13, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const by of [0, 16]) for (const bx of [0, 16]) { const y = by + 1; for (let i = 0; i < 5; i++) p.glow(bx + 1.2 + i * .7, y + .005, bx + 1.8 + i * .7, y + .02, .3, .95, [236, 244, 255], 1.1); for (let i = 0; i < 6; i++) BOX(bx + 1.18 + i * .7, y + .02, bx + 1.22 + i * .7, y + .03, .3, .95, p.P([60, 60, 66])); for (const x of [3, 13]) p.post(bx + x, by + 8, 1, [180, 178, 170], .4); }
      solid(7.9, 8, 8.02, 8.12, 0, .18, p.P([150, 200, 240])); BOX(8.2, 8, 8.5, 8.08, .002, .05, p.P([200, 130, 60]));
      bkGate(c, p, 3.5, 2, 'window', ['Level 233', 'Level 420.2 η', 'Level 999 η', 'Level 4 η', 'Level 11'], 'ring', [220, 236, 255]);
      bkGate(c, p, 25, 20, 'stairs', ['Level 233', 'Level 420.2 η', 'Level 999 η'], 'stair', [170, 168, 160]);
      c.use(8, 8.6, 'snack');
    } });
}
