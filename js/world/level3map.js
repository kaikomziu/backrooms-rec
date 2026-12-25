// ---------- Level 3（Electrical Station）の地形 ----------
// ・艶のあるレンガの壁に、パイプと機械。扉・廊下・牢屋・電気室・標示板でできていて、ときどき組み変わる
// ・節点（6 マスおき）を通路でつなぐ（Level 2 と同じ作り）。通路の開け閉めで組み変わる（game/level3.js）
// ・電気室は通路の脇にある、横 5×奥行き 4 マスの暗い部屋。発電機・変圧器と、ブレーカー 3 つ・古いコンピューター・監視モニターがある
// ・見た目は立体の部品（level3parts.js）。マス目の壁は、ただのレンガ
// ・反対側の端に「非常口」。電気室の電気を 3 つ戻すと錠が外れる
const T_L2STAIRS = 20, T_L3BRK0 = 22, T_L3BRK1 = 23, T_L3PC = 24, T_L3MON = 25;
const T_L3SIGN = 27, T_L3EXIT0 = 28, T_L3EXIT1 = 29, T_L3VALVE = 30;
const L3_NEED = 3;        // 非常口を開けるのに要る電気室の数

function buildLevel3(seed) {
  const R = mulberry32(seed);
  const N = 12, S = 6, O = 3;
  const MW = O * 2 + (N - 1) * S + 1, MH = MW, n = MW * MH;
  const map = new Uint8Array(n).fill(T_WALL);
  const nx = i => O + i * S;

  // ---- 通路（節点と節点を結ぶ辺）----
  const edges = [], edgeAt = new Map();
  const ek = (i, j, d) => `${i},${j},${d}`;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    for (const d of [0, 1]) {
      const i2 = i + (d === 0 ? 1 : 0), j2 = j + (d === 1 ? 1 : 0);
      if (i2 >= N || j2 >= N) continue;
      const cells = [];
      for (let k = 1; k < S; k++) cells.push((nx(j) + (d === 1 ? k : 0)) * MW + nx(i) + (d === 0 ? k : 0));
      const e = { a: [i, j], b: [i2, j2], cells, open: false, horiz: d === 0, fixed: false };
      edgeAt.set(ek(i, j, d), e); edges.push(e);
    }
  }
  const edgeBetween = (i, j, i2, j2) => i2 > i ? edgeAt.get(ek(i, j, 0)) : i2 < i ? edgeAt.get(ek(i2, j, 0))
    : j2 > j ? edgeAt.get(ek(i, j, 1)) : edgeAt.get(ek(i, j2, 1));

  // 着いた場所：西の端の節点（背中に上りの階段）。非常口：東の端の節点の、さらに東の壁
  const si = 0, sj = 6, ei = N - 1, ej = 1 + ((R() * (N - 2)) | 0);

  // ---- 電気室（節点 4 つに囲まれた区画の中に作る。入口は北の通路に向く）----
  const rooms = [];
  for (let t = 0; t < 300 && rooms.length < 5; t++) {
    const bi = 1 + ((R() * (N - 3)) | 0), bj = 1 + ((R() * (N - 3)) | 0);
    if (Math.hypot(bi - si, bj - sj) < 3.5) continue;
    if (rooms.some(r => Math.max(Math.abs(r.bi - bi), Math.abs(r.bj - bj)) < 2)) continue;
    rooms.push({ bi, bj, x0: nx(bi), y0: nx(bj) });
  }
  // 部屋の西・東・南の通路は塞いだまま（部屋の中の機械が外から見えないように）。北の通路は必ず開ける
  const banned = new Set();
  for (const r of rooms) {
    r.top = edgeBetween(r.bi, r.bj, r.bi + 1, r.bj);
    for (const e of [edgeBetween(r.bi, r.bj, r.bi, r.bj + 1), edgeBetween(r.bi + 1, r.bj, r.bi + 1, r.bj + 1), edgeBetween(r.bi, r.bj + 1, r.bi + 1, r.bj + 1)]) {
      banned.add(e); e.fixed = true;
    }
  }

  // ---- まっすぐ進みやすい迷路 ----
  const seen = new Uint8Array(N * N), DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const stack = [[si, sj, -1]];
  seen[sj * N + si] = 1;
  while (stack.length) {
    const [i, j, pd] = stack[stack.length - 1];
    const cand = [];
    DIRS.forEach(([dx, dy], d) => {
      const i2 = i + dx, j2 = j + dy;
      if (i2 < 0 || j2 < 0 || i2 >= N || j2 >= N || seen[j2 * N + i2]) return;
      if (banned.has(edgeBetween(i, j, i2, j2))) return;
      cand.push(d);
    });
    if (!cand.length) { stack.pop(); continue; }
    const d = cand.includes(pd) && R() < .7 ? pd : cand[(R() * cand.length) | 0];
    const i2 = i + DIRS[d][0], j2 = j + DIRS[d][1];
    edgeBetween(i, j, i2, j2).open = true;
    seen[j2 * N + i2] = 1;
    stack.push([i2, j2, d]);
  }
  for (const e of edges) if (!e.open && !banned.has(e) && R() < .12) e.open = true;
  for (const r of rooms) { r.top.open = true; r.top.fixed = true; }
  for (const [dx, dy] of DIRS) { const e = edgeBetween(si, sj, si + dx, sj + dy); if (e) e.fixed = true; }

  // ---- 掘る ----
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) map[nx(j) * MW + nx(i)] = 0;
  const edgeCell = new Uint8Array(n);
  for (const e of edges) for (const c of e.cells) { edgeCell[c] = 1; if (e.open) map[c] = 0; }
  const roomCell = new Uint8Array(n);       // 電気室とその壁（飾りを置かない）
  rooms.forEach((r, k) => {
    const { x0, y0 } = r;
    for (let y = y0; y <= y0 + 6; y++) for (let x = x0; x <= x0 + 6; x++) roomCell[y * MW + x] = 1;
    for (let y = y0 + 2; y <= y0 + 5; y++) for (let x = x0 + 1; x <= x0 + 5; x++) map[y * MW + x] = 0;
    map[(y0 + 1) * MW + x0 + 3] = 0;                                       // 入口
    r.brk = [0, 1, 2].map(t => (y0 + 6) * MW + x0 + 2 + t);                // 奥の壁のブレーカー（西から）
    for (const i of r.brk) map[i] = T_L3BRK0;
    r.pc = (y0 + 4) * MW + x0; map[r.pc] = T_L3PC;                         // 西の壁：古いコンピューター
    r.mon = (y0 + 4) * MW + x0 + 6; map[r.mon] = T_L3MON;                  // 東の壁：監視モニター
    r.sign = (y0 + 1) * MW + x0 + 2; map[r.sign] = T_L3SIGN;               // 入口の横：部屋の名札
    r.center = (y0 + 4) * MW + x0 + 3;
    r.lamps = [(y0 + 4) * MW + x0 + 1, (y0 + 4) * MW + x0 + 5, (y0 + 2) * MW + x0 + 3];
    r.no = k + 1;
    // 正しい組み合わせ（全部「切」の状態とは違うもの）
    r.pattern = 1 + ((R() * 7) | 0);
    r.powered = false;
  });
  // 着いた場所：背中側（西）に上りの階段（2 マス奥まで。崩れたレンガで塞がれている）
  const spX = nx(si), spY = nx(sj);
  map[spY * MW + spX - 1] = map[spY * MW + spX - 2] = 0;
  // 非常口
  const exX = nx(ei) + 1, exY = nx(ej);
  map[exY * MW + exX] = T_L3EXIT0;

  // ---- 独房：通路の脇の、1×2 マスのくぼみ。鉄格子で入れない ----
  const cells = [], busy = new Uint8Array(n);
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = y * MW + x; if (map[i] !== T_WALL || edgeCell[i] || roomCell[i] || busy[i]) continue;
    const d = DIRS.find(([dx, dy]) => map[(y - dy) * MW + x - dx] === 0 && edgeCell[(y - dy) * MW + x - dx]); if (!d || R() > .03) continue;
    const [ix, iy] = d, k = (iy ? x - O : y - O) % S; if (k < 2 || k > 4) continue;                    // 曲がり角の近くには作らない
    const at = (a, u) => (y + iy * u + ix * a) * MW + x + ix * u - iy * a, ring = [[-1, 0], [1, 0], [-1, 1], [1, 1], [0, 1], [-1, 2], [0, 2], [1, 2]].map(([a, u]) => at(a, u));
    if (x + ix * 2 < 0 || y + iy * 2 < 0 || x + ix * 2 >= MW || y + iy * 2 >= MH || ring.some(q => map[q] !== T_WALL || roomCell[q] || busy[q] || edgeCell[q])) continue;
    map[i] = map[at(0, 1)] = 0; for (const q of ring.concat(i)) busy[q] = 1;
    const o = (y - iy) * MW + x - ix; cells.push({ x: x + .5, y: y + .5, ix, iy, e: edges.find(e => e.cells.includes(o)) });
  }

  const ball = p421Put3({ map, MW, MH, edges, edgeCell, roomCell, busy, seed, DIRS, S, O, sx: spX, sy: spY }); if (ball) cells.push(ball);      // ボールで埋まったくぼみ（Level 421 へ。js/world/level421map.js）

  // ---- 壁の飾り：バルブ・標示板 [種類, 文字, 小さな文字, 調べたときの文] ----
  const signs = new Map(); for (const r of rooms) signs.set(r.sign, ['name', '', '', `「第${r.no}電気室」と書かれた琺瑯の札。`]);
  const misc = [
    ['danger', '高電圧', 'HIGH VOLTAGE', '「高電圧　危険」。黄色い札が、熱で少し反っている。'],
    ['stop', '立入禁止', 'NO ENTRY', '「立入禁止」。……どこへの？'],
    ['danger', '触るな', 'DO NOT TOUCH', '「機械に触るな」。誰かが爪で、何度も下線を引いている。'],
  ];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = y * MW + x;
    if (map[i] !== T_WALL || edgeCell[i] || roomCell[i] || busy[i]) continue;
    const open = DIRS.filter(([dx, dy]) => map[(y + dy) * MW + x + dx] === 0);
    if (open.length !== 1) continue;
    const rr = R();
    if (rr < .02) map[i] = T_L3VALVE;
    else if (rr < .045) { map[i] = T_L3SIGN; signs.set(i, misc[(R() * misc.length) | 0]); }
    else if (rr < .07) {
      // 非常口の方向を指す矢印（見ている人の右か左か）
      const [ox, oy] = open[0], fx = -ox, fy = -oy, rx = -fy, ry = fx, rt = (exX - x) * rx + (exY - y) * ry > 0;
      map[i] = T_L3SIGN; signs.set(i, ['exit', rt ? '非常口→' : '←非常口', 'EXIT', rt ? '緑の札。「非常口 →」' : '緑の札。「← 非常口」']);
    }
  }

  // ---- 照明：金網の作業灯。電気室の中は真っ暗 ----
  const hash = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7 + seed % 1000) * 43758.5453; return h - Math.floor(h); };
  const lampAt = (x, y) => {
    if ((x - O) % S === 0 && (y - O) % S === 0) return hash(x, y) < .68 ? 2 : 1;
    if (((x - O) % S === 3 && (y - O) % S === 0) || ((y - O) % S === 3 && (x - O) % S === 0)) return hash(x, y) < .4 ? 2 : 0;
    return 0;
  };
  const dark = new Set(rooms.flatMap(r => r.lamps)), T = esTex();
  const w = createWorld({
    name: 'level3', MW, MH, map, rand: R, LR: 3, fogK: .13, eye: .5, fog: [24, 14, 10], ambient: .45, damp: 0,
    wallVarRate: [.5, .82], ceilStainRate: 0,
    tex: { walls: T.wall, floor: l3FloorTex[0], floors: l3FloorTex, ceil: T.ceil, light: T.ceil[0], deadLight: T.ceil[0], lights: T.ceil, deadLights: T.ceil,
      doors: Object.fromEntries([T_L3BRK0, T_L3BRK1, T_L3PC, T_L3MON, T_L3SIGN, T_L3EXIT0, T_L3EXIT1, T_L3VALVE].map(t => [t, T.wall[0]])) },
    floorVarFn: (x, y) => (Math.sin(x * .13 + seed % 17) + Math.sin(y * .1)) > .5 ? 1 : 0,
    panelFn: (cx, cy) => roomCell[cy * MW + cx] ? (dark.has(cy * MW + cx) ? 1 : 0) : lampAt(cx, cy),
  });
  // 今は塞がっている通路にも、開いたときのための照明を決めておく
  for (const e of edges) for (const c of e.cells) if (!w.lightGrid[c]) w.lightGrid[c] = lampAt(c % MW, (c / MW) | 0);
  w.lightGrid[spY * MW + spX] = 2; if (ball) { w.lightGrid[ball.i] = 2; p421Fit3(w, ball); }
  bakeLight(w);
  for (const e of edges) for (const c of e.cells) w.ceilVar[c] = e.horiz ? 0 : 1;
  w.seenAt = new Float32Array(n);
  makeLineVar(w, () => { const r = R(); return r < .5 ? 0 : r < .82 ? 1 : 2; });
  w.edges = edges; w.edgeCell = edgeCell; w.rooms = rooms; w.N = N; w.S = S; w.O = O;
  // 開いている通路の方を向いて立つ（背中は階段）
  const face = DIRS.find(([dx, dy]) => map[(spY + dy) * MW + spX + dx] === 0) || [1, 0];
  w.spawn = { x: spX + .5, y: spY + .5, a: Math.atan2(face[1], face[0]) };
  w.exit = { i: exY * MW + exX, x: exX + .5, y: exY + .5 };

  // ---- 調べる物（見た目は level3parts.js の部品なので、置物の絵は描かない）----
  // 発電機（各電気室に 1 台）・電源につながっていない機械（節点の隅）・独房・上りの階段
  const sprites = rooms.map((r, k) => ({ x: r.x0 + 3.5, y: r.y0 + 3.87, use: 'esgen', room: k, hidden: true }));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if ((i === si && j === sj) || (i === ei && j === ej) || Math.abs(i - si) + Math.abs(j - sj) < 3) continue;
    if (R() > .2) continue;
    const ox = R() < .5 ? -.28 : .28, oy = R() < .5 ? -.28 : .28;
    sprites.push({ x: nx(i) + .5 + ox, y: nx(j) + .5 + oy, r: .22, use: 'esmach', machine: true, hidden: true, face: R() < .5 ? [-Math.sign(ox), 0] : [0, -Math.sign(oy)],
      hostile: R() < .4, heat: 0, wreck: false, id: sprites.length, ph: R() * 6 });
  }
  for (const c of cells) sprites.push({ x: c.x - c.ix * .5, y: c.y - c.iy * .5, use: c.pit ? 'jbpit' : 'escell', pit: c.p, hidden: true });
  sprites.push({ x: spX - .1, y: spY + .5, use: 'esup', hidden: true });
  w.sprites = sprites;
  Object.assign(w, { signs, cells, up: { x: spX - 1, y: spY }, nx, edgeAt, ship: true });
  w.exit.ni = ei; w.exit.nj = ej;
  w.nodeEdge = (i, j) => { const g = (a, b, d) => a < 0 || b < 0 ? null : edgeAt.get(ek(a, b, d)) || null; return [g(i, j, 0), g(i - 1, j, 0), g(i, j, 1), g(i, j - 1, 1)]; };     // 東・西・南・北
  esParts(w, seed);
  for (const c of cells) { const X = c.x - c.ix * .5, Y = c.y - c.iy * .5; w.solids.push({ x0: X - (c.iy ? .5 : 0), y0: Y - (c.ix ? .5 : 0), x1: X + (c.iy ? .5 : 0), y1: Y + (c.ix ? .5 : 0) }); }
  w.solids.push({ x0: spX - 2, y0: spY, x1: spX - .1, y1: spY + 1 });
  w.blockFn = (x, y, r) => { const q = r * .85; for (const s of w.solids) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q) return true; return false; };
  esGuide(w);
  return w;
}
