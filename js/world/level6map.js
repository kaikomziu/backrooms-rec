// ---------- Level 6（Lights Out：消灯）の地形 ----------
// ・コンクリート・鉄板・レンガ・タイルなどを継ぎはぎにした、壊れない壁と床。天井は無く、壁は上へどこまでも続く
// ・まっすぐな廊下が、八つ又の交差点（それぞれから 8 本の廊下が出る）で網の目のようにつながっている
// ・つながり方は変わらない（いつ来ても同じ地形。変わるのは、どこに着くかだけ）
// ・上り階段（先は Level 5）と、潮の匂いのする扉（先は Level 7）がどこかにある
const T_L6STAIRS = 56, T_L6SEA = 57;
const L6_SEED = 60606;          // 地形は固定

function buildLevel6(seed) {
  const R = mulberry32(L6_SEED), RS = mulberry32(seed);     // R：地形（固定） / RS：今回どこに着くか
  const NN = 7, S = 11, O = 6, MW = O * 2 + S * (NN - 1) + 1, MH = MW, n = MW * MH;
  const map = new Uint8Array(n).fill(T_WALL);
  const clr = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = 0; };
  const nodes = [];
  for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) {
    const cx = O + i * S, cy = O + j * S;
    nodes.push({ i, j, cx, cy });
    // 交差点：5x5 の広場、真ん中に柱
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) clr(x, y);
    map[cy * MW + cx] = T_WALL;
    // 東へ 2 本・南へ 2 本（隣の交差点からも同じだけ来るので、ひとつの交差点から 8 本）
    if (i < NN - 1) for (const ry of [cy, cy - 2]) for (let x = cx + 3; x < cx + S - 2; x++) clr(x, ry);
    if (j < NN - 1) for (const rx of [cx, cx + 2]) for (let y = cy + 3; y < cy + S - 2; y++) clr(rx, y);
  }
  // 端の交差点からも外へ廊下が延び、行き止まりのくぼみになる（どこまでも続いているように見せる）
  for (const nd of nodes) {
    if (nd.i === 0) for (let x = 1; x < nd.cx - 2; x++) clr(x, nd.cy);
    if (nd.i === NN - 1) for (let x = nd.cx + 3; x < MW - 1; x++) clr(x, nd.cy - 2);
    if (nd.j === 0) for (let y = 1; y < nd.cy - 2; y++) clr(nd.cx + 2, y);
    if (nd.j === NN - 1) for (let y = nd.cy + 3; y < MH - 1; y++) clr(nd.cx, y);
  }

  // ---- 階段と扉：交差点の壁の、廊下の口ではない所に埋める（位置は固定） ----
  const nodeWall = nd => {
    const c = [[nd.cx + 3, nd.cy + 2, -1, 0], [nd.cx - 3, nd.cy + 1, 1, 0], [nd.cx - 1, nd.cy + 3, 0, -1], [nd.cx + 1, nd.cy - 3, 0, 1]];
    return c.filter(([x, y]) => map[y * MW + x] === T_WALL).map(([x, y, nx, ny]) => ({ x, y, nx, ny, i: y * MW + x }));
  };
  const pickNode = (i, j) => nodes[j * NN + i];
  const stairsN = pickNode(1 + ((R() * 2) | 0), NN - 2), seaN = pickNode(NN - 2, 1 + ((R() * 2) | 0));
  const stairs = nodeWall(stairsN)[(R() * 2) | 0];
  map[stairs.i] = T_L6STAIRS;
  const sea = nodeWall(seaN).find(w => w.i !== stairs.i);
  map[sea.i] = T_L6SEA;

  // ---- 落ちているメモ（固定の場所。前にここへ来た人の走り書き） ----
  const sprites = [];
  const notes = [];
  for (let k = 0; k < 9; k++) {
    const nd = nodes[(R() * nodes.length) | 0], dx = R() < .5 ? -1 : 1;
    const p = { x: nd.cx + dx * 1.5 + .5, y: nd.cy + (R() < .5 ? -1.5 : 1.5) + .5 };
    if (notes.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 4)) continue;
    notes.push(p);
    sprites.push({ x: p.x, y: p.y, w: .5, h: .5, tex: l6NoteSprite, r: 0, use: 'l6note', note: notes.length - 1, noShadow: true });
  }

  const w = createWorld({
    name: 'level6', MW, MH, map, rand: R, LR: 2, fogK: .3, eye: .5, fog: [0, 0, 0], ambient: .025, damp: 0,
    lightRadius: 1, lightPower: 0, ceilStainRate: 0,
    tex: { walls: l6WallTex, floor: l6FloorTex[0], floors: l6FloorTex, ceil: [l6NoneTex, l6NoneTex], light: l6NoneTex, deadLight: l6NoneTex,
      doors: { [T_L6STAIRS]: l6StairsTex, [T_L6SEA]: l6SeaDoorTex } },
    floorVarFn: (x, y) => { const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5) % 1; return h < .6 ? 0 : h < .82 ? 1 : 2; },
    panelFn: () => 0,
  });
  // 壁は継ぎはぎ：マスごとに違う貼り合わせ
  for (let i = 0; i < n; i++) w.wallVar[i] = (R() * l6WallTex.length) | 0;
  w.noCeil = true;
  w.lightAbsorb = .9;
  w.sprites = sprites;
  w.stairs = stairs; w.sea = sea;
  w.stairsDist = bfs(w, stairs.x + stairs.nx, stairs.y + stairs.ny);
  w.seaDist = bfs(w, sea.x + sea.nx, sea.y + sea.ny);
  w.baseFogK = w.fogK;
  // 着く場所：階段から遠い交差点のどれか（今回の種で決まる）
  let maxD = 0; for (let i = 0; i < n; i++) maxD = Math.max(maxD, w.stairsDist[i]);
  let maxS = 0; for (let i = 0; i < n; i++) maxS = Math.max(maxS, w.seaDist[i]);
  const at = (d, nd) => d[(nd.cy - 1) * MW + nd.cx - 1];
  const far = nodes.filter(nd => at(w.stairsDist, nd) > maxD * .5 && at(w.seaDist, nd) > maxS * .4);
  const sp = far[(RS() * far.length) | 0] || nodes[0];
  w.spawn = { x: sp.cx - 1 + .5, y: sp.cy - 1 + .5, a: RS() * Math.PI * 2 };
  return w;
}
