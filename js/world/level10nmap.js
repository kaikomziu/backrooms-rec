// ---------- Level 10 η（落下地点）の地形 ----------
// ・壁の続く直径 10m ほどの穴。体が浮くように軽く、壊れた照明と配管、漂うがらくた。
function buildLevel10n(seed) {
  const T = bkSet('z10', [(x, y, a, b) => y % 32 < 3 ? [40, 40, 42] : a(x, y) + b(x, y) > .3 ? [110, 108, 102] : [76, 76, 74]], [(x, y, a) => a(x, y) > .25 ? [50, 50, 52] : [30, 30, 34]], [12, 12, 14]);
  return bkWorld({ name: 'level10n', seed: seed + 5201, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: () => 0, wall: (x, y) => { const d = Math.hypot((x % 16) - 7.5, (y % 16) - 7.5), a = x % 16, b = y % 16; if (d < 6.6) return -1; if ((a >= 6 && a <= 9) || (b >= 6 && b <= 9)) return -1; return 0; }, lamps: [[8, 4], [24, 12], [4, 24], [20, 28]], ambient: 0.64, fog: [14, 14, 16], fogK: 0.04, light: 0.9, lightPower: 1.8, spawn: [8, 11, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const by of [0, 16]) for (const bx of [0, 16]) { const cx = bx + 8, cy = by + 8;
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 5.8; if (Math.abs(Math.sin(a * 2)) < .6) continue; c.tube([[cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0], [cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1]], .05 + Q() * .05, T.plain, [130, 100, 80], 24); }
        for (let i = 0; i < 26; i++) { const x = cx - 4 + Q() * 8, y = cy - 4 + Q() * 8, s = .06 + Q() * .16, z = .5 + Q() * .4; BOX(x, y, x + s, y + s * (1 + Q()), z, z + s * .5, p.P([120 + Q() * 80, 110 + Q() * 60, 90])); }
        for (const z of [.2, .55, .9]) c.tube([[cx - 4.6, cy - 4.6, z], [cx, cy - 6.3, z], [cx + 4.6, cy - 4.6, z]], .025, T.plain, [60, 60, 66], 24);
        p.glow(cx - 5.4, cy + 2, cx - 5.3, cy + 3, .7, .76, [230, 240, 220], 1.4); }
      for (const [x, y, col, id] of [[5, 5, [120, 130, 140], 'door'], [11, 5, [96, 60, 40], 'iron'], [21, 5, [160, 120, 80], 'wood']]) { solid(x - .35, y - .05, x + .35, y + .05, 0, .84, p.P(col)); p.glow(x + .18, y + .05, x + .24, y + .07, .38, .42, [230, 210, 140], 1.2); c.use(x, y + .45, id); }
      c.use(8, 8, 'faint'); p.glow(7.5, 7.5, 8.5, 8.5, .001, .008, [60, 70, 120], .5);
    } });
}
