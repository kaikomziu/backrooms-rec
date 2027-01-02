// ---------- Level 49 η（暗い部屋の迷路）の地形 ----------
// ・弱い灯りの部屋が入り組んで続く。とても静かで、幻聴がする。
function buildLevel49n(seed) {
  const T = bkSet('y49', [(x, y) => x % 32 < 2 ? [110, 92, 66] : [150, 128, 94]], [(x, y, a) => a(x, y) > .25 ? [106, 86, 66] : [90, 72, 56], bkTile([196, 196, 190], [140, 140, 136], 16)], [60, 50, 40]);
  return bkWorld({ name: 'level49n', seed: seed + 5285, walls: T.walls, floors: T.floors, ceilTex: T.ceil, floor: (x, y) => x > 24 && y < 8 ? 1 : 0, wall: bkRooms(8), lamps: [[4, 4], [20, 4], [12, 12], [28, 12], [4, 20], [20, 20], [12, 28], [28, 28]], ambient: .62, fog: [40, 32, 22], fogK: .052, light: .82, lightPower: 1.7, spawn: [4, 5, 0],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let ry = 0; ry < 4; ry++) for (let rx = 0; rx < 4; rx++) { const x = rx * 8 + 1, y = ry * 8 + 1; p.glow(x + 2.9, y + 2.9, x + 3.1, y + 3.1, .86, .9, [255, 200, 130], 1.8); if ((rx + ry) % 3 === 0) p.sofa(x + .2, y + .2, [90, 66, 52], .6); if ((rx * 2 + ry) % 5 === 1) p.table(x + 5.2, y + 5.4, [110, 80, 54]); }
      const sink = (x, y) => { solid(x, y, x + .6, y + .34, .24, .36, p.P([240, 242, 244])); BOX(x + .24, y + .1, x + .36, y + .2, 0, .24, p.P([220, 222, 226])); p.glow(x + .08, y + .34, x + .52, y + .35, .44, .82, [140, 170, 190], .35); }; sink(26, 1.05); sink(2, 17.05);
      bkGate(c, p, 4, 2, 'bright', ['Level 11'], 'door', [230, 220, 190]);
      bkGate(c, p, 12.5, 10, 'chair', ['Level 4'], 'hole', [120, 80, 50]);
      bkGate(c, p, 26.3, 2, 'sinklit', ['Level 37'], 'hole', [120, 200, 220]);
      bkGate(c, p, 2.3, 18, 'sinkdark', ['Level 37.1', 'Level -34'], 'hole', [60, 60, 90]);
      bkGate(c, p, 20, 2, 'mirror', ['Level 49.14 η'], 'door', [90, 120, 140]);

    } });
}
