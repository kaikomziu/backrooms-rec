// ---------- Level 1165 η（とある路地）の地形 ----------
// ・昔の繁華街の一本の路地と、そこからしか行けない通り。
function buildLevel1165n(seed) {
  const T = bkSet('y1165', [(x, y) => y % 12 < 2 || (x + (y / 12 | 0) * 13) % 26 < 2 ? [110, 90, 80] : [150, 82, 62], (x, y) => y % 40 > 12 && x % 32 > 8 && x % 32 < 26 ? [58, 70, 88] : [176, 150, 120]], [(x, y, a) => x % 16 < 2 || y % 16 < 2 ? [66, 62, 60] : [102, 96, 92]], [160, 176, 200]);
  return bkWorld({ name: 'level1165n', seed: seed + 5957, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => { const a = x % 16, b = y % 16; if (a > 4 && b > 4) return (x / 16 + y / 16 | 0) % 2; return -1; }, sky: [140, 172, 220], skyLow: [238, 208, 170], ambient: .72, fog: [186, 168, 150], fogK: .035, light: .88, spawn: [2.5, 30, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const [x, y] of [[4.6, 4.6], [4.6, 20.6], [20.6, 4.6], [20.6, 20.6]]) { p.post(x, y, 1.5, [40, 44, 40], .09); p.glow(x - .09, y - .09, x + .09, y + .09, 1.5, 1.66, [255, 214, 140], 1.8); }
      for (let y = 7; y < 15; y += 2.4) for (let z = 1.15; z < 2.4; z += .5) { BOX(5, y, 5.5, y + .9, z, z + .04, p.P([60, 60, 64])); for (let k = 0; k < 5; k++) BOX(5.46, y + k * .2, 5.5, y + k * .2 + .03, z, z + .3, p.P([60, 60, 64])); }
      for (const [x, y] of [[.6, 9], [15, 21], [9, .6], [27, 15.2]]) p.crate(x, y, .5);
      for (const y of [12, 28]) { p.post(.5, y, 1.1, [50, 50, 54], .08); p.glow(.46, y - .1, .56, y + .1, 1.1, 1.22, [255, 70, 60], 1.6); }
      bkGate(c, p, 16.5, 2.5, 'yellow', ['Level 0'], 'door', [214, 186, 80]);
      bkGate(c, p, 2.5, 18, 'hole', ['Level 8 η'], 'hole', [70, 70, 76]);
      bkGate(c, p, 18, 30, 'stone', ['Level 66 η', 'Level 450', 'Level 339 η'], 'door', [140, 132, 118]);
      bkGate(c, p, 30, 2.5, 'wander', ['Level 11', 'The Backrooms Expansion City η'], 'ring', [200, 220, 255]);
      c.use(4.4, 26, 'map');
    } });
}
