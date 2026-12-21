// ---------- Level 11.111η（活字欠乏恐怖症）の地形 ----------
// ・四畳ほどの小さな書斎。三面が本棚で、本が敷き詰められている。残りの一面に片開きの扉
//   扉に向かって立って（部屋の奥を向いて）左が A 面（小説・要旨集）、右が B 面（絵本・説話）、正面が C 面（羊皮紙のカバーの本）
// ・窓は、ある時とない時がある。あってもカーテンが閉じていて外は見えない。ごく稀に、壁の隙間から光が漏れている
// ・天井の豆電球ひとつで、本が読めるくらいに明るい
const T_L111A = 64, T_L111B = 65, T_L111C = 66, T_L111DOOR = 67, T_L111WALL = 68;

function buildLevel111(seed) {
  const R = mulberry32(seed);
  const MW = 6, MH = 6, n = MW * MH;
  const map = new Uint8Array(n).fill(T_WALL);
  // 部屋の中：x 2〜3、y 2〜3（2x2 マス）
  for (let y = 2; y <= 3; y++) for (let x = 2; x <= 3; x++) map[y * MW + x] = 0;
  for (const x of [2, 3]) map[1 * MW + x] = T_L111C;          // 北（正面）：C 面
  for (const y of [2, 3]) map[y * MW + 1] = T_L111A;          // 西（左）：A 面
  for (const y of [2, 3]) map[y * MW + 4] = T_L111B;          // 東（右）：B 面
  map[4 * MW + 2] = T_L111DOOR;                                // 南：扉
  map[4 * MW + 3] = T_L111WALL;                                // 南：扉の横の壁（窓があることも）

  // 部屋のようすは来るたびに違う：窓（カーテン）・光の漏れる隙間・何もない
  const r = R(), faceTex = new Map();
  const kind = r < .5 ? 'window' : r < .7 ? 'leak' : 'plain';
  if (kind === 'window') faceTex.set((4 * MW + 3) * 4 + 2, l111CurtainTex);
  if (kind === 'leak') faceTex.set((4 * MW + 3) * 4 + 2, l111LeakTex);

  // 家具（立体）：小さな読書用の椅子、床に積まれた本、豆電球
  const boxes = [], BOX = (x0, y0, x1, y1, z0, z1, col, o) => boxes.push(Object.assign({ x0, y0, x1, y1, z0, z1, col }, o || {}));
  const wood = [120, 80, 46], dark = [80, 52, 30];
  // 椅子（座面・背もたれ・脚）
  const cx = 3.35, cy = 2.75;
  BOX(cx - .2, cy - .2, cx + .2, cy + .2, .17, .2, [140, 50, 44], { solid: true });
  BOX(cx + .16, cy - .2, cx + .2, cy + .2, .2, .42, [140, 50, 44]);
  for (const [dx, dy] of [[-.18, -.18], [.16, -.18], [-.18, .16], [.16, .16]]) BOX(cx + dx, cy + dy, cx + dx + .03, cy + dy + .03, 0, .17, dark);
  // 床に積まれた本（色とりどり、少しずつずれて）
  const piles = [[2.25, 2.25], [2.2, 3.7], [3.75, 2.2]];
  for (const [px, py] of piles) {
    let z = 0; const cnt = 3 + ((R() * 5) | 0);
    for (let k = 0; k < cnt; k++) {
      const w = .09 + R() * .05, d = .07 + R() * .04, h = .018 + R() * .02, ox = (R() - .5) * .03, oy = (R() - .5) * .03;
      const c = [[150, 40, 36], [40, 60, 110], [200, 190, 170], [70, 100, 70], [196, 178, 140]][(R() * 5) | 0];
      BOX(px + ox - w, py + oy - d, px + ox + w, py + oy + d, z, z + h, c);
      z += h;
    }
  }
  // 天井から下がる豆電球（自分で光る）
  BOX(2.99, 2.99, 3.01, 3.01, .9, 1, [40, 36, 30]);
  BOX(2.975, 2.975, 3.025, 3.025, .86, .9, [255, 240, 200], { emit: 1 });

  const w = createWorld({
    name: 'level111', MW, MH, map, rand: R, LR: 4, fogK: .02, eye: .5, fog: [30, 22, 14], ambient: .78,
    lightRadius: 1, lightPower: 0, wallVarRate: [1, 1], ceilStainRate: 0,
    tex: { walls: [l111WallTex, l111WallTex, l111WallTex], floor: woodFloorTex, floors: [woodFloorTex], ceil: [l111CeilTex, l111CeilTex],
      light: l111BulbTex, deadLight: l111CeilTex,
      doors: { [T_L111A]: l111ShelfTex[0], [T_L111B]: l111ShelfTex[1], [T_L111C]: l111ShelfTex[2], [T_L111DOOR]: l111DoorTex, [T_L111WALL]: l111WallTex } },
    panelFn: () => 0,
  });
  w.faceTex = faceTex; w.boxes = boxes; w.sprites = [];
  w.kind = kind;
  // 着く場所：扉の前で、部屋の奥（C 面）を向いて立っている
  w.spawn = { x: 2.5, y: 3.55, a: -Math.PI / 2 };
  return w;
}
