// ---------- Level 500 η（青い団地）の地形 ----------
// ・青みがかった曇り空の下、団地と小さな公園がどこまでも続く。
function buildLevel500n(seed) {
  const T = bkSet('y500', [(x, y) => y % 32 < 5 ? [90, 100, 124] : x % 32 < 2 ? [120, 132, 156] : [156, 170, 194]], [bkTile([130, 140, 160], [104, 114, 136], 32), (x, y, a) => a(x, y) > .2 ? [86, 114, 120] : [70, 96, 104]], [120, 140, 176]);
  return bkWorld({ name: 'level500n', seed: seed + 5565, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x % 16 > 8 && y % 16 > 8 ? 1 : 0, sky: [110, 136, 180], skyLow: [170, 188, 214], ambient: .72, fog: [140, 158, 190], fogK: .026, light: .88, spawn: [13, 14, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (const by of [0, 16]) for (const bx of [0, 16]) { const x = bx + 1, y = by + 1; solid(x, y, x + 10, y + 3, 0, 4, { tex: T.walls[0].near, col: [180, 192, 214], far: 60 }); for (let z = .5; z < 3.8; z += .62) { BOX(x, y + 3, x + 10, y + 3.25, z, z + .06, p.P([200, 210, 228])); for (let i = .4; i < 9.5; i += 1.2) p.glow(x + i, y + 3.01, x + i + .6, y + 3.03, z + .12, z + .44, Q() < .12 ? [240, 220, 170] : [40, 52, 82], Q() < .12 ? 1 : .15, 50); }
        p.post(bx + 11, by + 12, 1.4, [110, 120, 140], .06); solid(bx + 10, by + 10, bx + 12.4, by + 10.1, .9, .96, p.P([150, 90, 80])); for (const a of [10, 12.3]) p.post(bx + a, by + 10.05, .96, [150, 90, 80], .08); p.tree(bx + 14.5, by + 14, 1.2, [50, 90, 100], .5); p.lamp(bx + 7, by + 8, [220, 230, 255], 1.5); }
      solid(13.4, 19, 15.4, 20.6, 0, .8, p.P([160, 166, 180]));
      bkGate(c, p, 14.4, 20.8, 'toilet', ['Level 62 η'], 'door', [150, 156, 176]);
      bkGate(c, p, 11.6, 12, 'park', ['Level 501 η'], 'ring', [180, 220, 255]);
      bkGate(c, p, 6, 4.4, 'room', ['Level 0', 'Level 61 η', 'Level 75 η'], 'door', [96, 110, 150]);
      c.use(27, 27, 'bench');
    } });
}
