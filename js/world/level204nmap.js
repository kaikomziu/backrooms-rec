// ---------- Level 204 η（音のない扉の部屋）の地形 ----------
// ・白い壁紙の部屋と廊下が、木の扉でつながる。自分の声しか聞こえない。
function buildLevel204n(seed) {
  const T = bkSet('y204', [(x, y) => y % 128 > 118 ? [120, 90, 60] : x % 14 < 1 ? [222, 222, 216] : [236, 236, 230]], [(x, y) => x % 20 < 2 ? [134, 102, 70] : [166, 130, 92]], [228, 228, 222]);
  return bkWorld({ name: 'level204n', seed: seed + 5572, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => { const m = (x / 9 | 0) * 3 + (y / 9 | 0); return x % 9 === 0 && y % 9 !== 2 + m % 5 ? 0 : y % 9 === 0 && x % 9 !== 3 + m % 4 ? 0 : -1; }, lamps: [[4, 4], [22, 4], [13, 13], [31, 13], [4, 22], [22, 22]], ambient: .68, fog: [170, 176, 180], fogK: .05, light: .82, spawn: [4, 7, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      for (let y = 0; y < 27; y += 9) for (let x = 0; x < 27; x += 9) { const m = (x / 9) * 3 + y / 9, dx = x + 3 + m % 4, dy = y + 2 + m % 5; BOX(dx + .05, y + 1.02, dx + .11, y + 1.75, 0, .84, p.P([150, 106, 66])); BOX(x + 1.02, dy + .05, x + 1.75, dy + .11, 0, .84, p.P([150, 106, 66])); }
      p.crate(5, 13, .55, [176, 140, 96]); p.crate(5.6, 13.2, .4, [176, 140, 96]); p.crate(24, 3, .5, [176, 140, 96]);
      bkGate(c, p, 13, 25, 'dark', ['Level 205 η'], 'door', [90, 70, 56]);
      bkGate(c, p, 22, 12, 'reopen', ['Level 234 η'], 'door', [150, 106, 66]);
      bkGate(c, p, 31, 22, 'break', ['Level 90 η'], 'door', [110, 80, 54]);
      bkGate(c, p, 5.8, 14.6, 'box', ['Level 📦 η'], 'hole', [176, 140, 96]);
      c.use(4, 3, 'say');
    } });
}
