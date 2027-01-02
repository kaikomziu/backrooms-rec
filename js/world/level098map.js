// ---------- Level 0.98（のっぺりした迷路）の地形 ----------
// ・大きさのまちまちな、空っぽの黄色い部屋。表面はつるりとして、傷もつかない。
function buildLevel098(seed) {
  const T = bkSet('z098', [(x, y) => [196, 176, 96]], [(x, y) => [176, 158, 88]], [204, 188, 120]);
  return bkWorld({ name: 'level098', seed: seed + 4879, walls: T.walls, floors: T.floors, ceilTex: T.ceil, wall: (x, y) => (x % 16 === 0 && y % 16 !== 5) || (y % 16 === 0 && x % 16 !== 11) || (x % 16 === 9 && y % 16 < 7) ? 0 : -1, lamps: [[4, 4], [12, 12], [20, 4], [28, 12], [4, 20], [12, 28], [20, 20], [28, 28]], ambient: .74, fog: [170, 154, 88], fogK: .04, light: .82, spawn: [12.5, 12.5, -Math.PI / 2],
    build: c => {
      const { solid, BOX, lathe, Q } = c, p = bkProps(c, T);
      
      bkGate(c, p, 12.5, 2.5, 'flux', ['Level 0 η', 'Level 4'], 'ring', [255, 250, 200]);
      c.use(9.5, 9.5, 'smooth');
    } });
}
