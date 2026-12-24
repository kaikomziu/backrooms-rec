// ---------- Level 2（Pipe Dreams）の地形 ----------
// ・長くて薄暗いコンクリートの通路が網目のようにつながる。通路はところどころで曲がる
// ・節点（6 マスおき）を通路でつなぐ。通路の開け閉めで、構造がときどき組み変わる（game/level2.js）
// ・ときどき円形の広い部屋があり、中央で柱時計のような機械が回っている
// ・壁・床・天井だけがマス目。配管・灯り・扉・機械・階段は立体の部品（level2pipes.js）
const T_L2LOCK = 14, T_VENT = 15, T_L2SHELF = 16;

function buildLevel2(seed) {
  const R = mulberry32(seed);
  const N = 16, S = 6, O = 3;                 // 節点の数・間隔・端からのずれ
  const MW = O * 2 + (N - 1) * S + 1, MH = MW, n = MW * MH;
  const map = new Uint8Array(n).fill(T_WALL);
  const nx = i => O + i * S;
  const inb = (x, y) => x > 0 && y > 0 && x < MW - 1 && y < MH - 1;

  // ---- 通路（節点と節点を結ぶ辺）----
  // edges[k] = { a:[i,j], b:[i,j], cells:[マス番号…], open }
  const edges = [], edgeAt = new Map();
  const ek = (i, j, d) => `${i},${j},${d}`;     // d: 0=東 1=南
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

  // 着いた場所：中央の節点。西隣のマスには動かないエレベーターを置くので、西への通路は作らない
  const si = 8, sj = 8;
  const banned = new Set([edgeBetween(si, sj, si - 1, sj)]);

  // まっすぐ進みやすい迷路（長い通路と、ところどころの曲がり角）
  const seen = new Uint8Array(N * N), DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const stack = [[si, sj, -1]];
  seen[sj * N + si] = 1;
  while (stack.length) {
    const top = stack[stack.length - 1], [i, j, pd] = top;
    const cand = [];
    DIRS.forEach(([dx, dy], d) => {
      const i2 = i + dx, j2 = j + dy;
      if (i2 < 0 || j2 < 0 || i2 >= N || j2 >= N || seen[j2 * N + i2]) return;
      if (banned.has(edgeBetween(i, j, i2, j2))) return;
      cand.push(d);
    });
    if (!cand.length) { stack.pop(); continue; }
    const d = cand.includes(pd) && R() < .78 ? pd : cand[(R() * cand.length) | 0];
    const i2 = i + DIRS[d][0], j2 = j + DIRS[d][1];
    edgeBetween(i, j, i2, j2).open = true;
    seen[j2 * N + i2] = 1;
    stack.push([i2, j2, d]);
  }
  // ところどころ輪になるように、少しだけ通路を足す
  for (const e of edges) if (!e.open && !banned.has(e) && R() < .1) e.open = true;

  // ---- 円形の部屋（3 つ）----
  const rooms = [];
  const roomR = 5.6;                         // 通路を動かさない範囲（部屋の半径は level2pipes.js の L2_RR）
  for (let k = 0; k < 40 && rooms.length < 3; k++) {
    const i = 2 + ((R() * (N - 4)) | 0), j = 2 + ((R() * (N - 4)) | 0);
    if (Math.hypot(i - si, j - sj) < 4) continue;
    if (rooms.some(r => Math.hypot(r.i - i, r.j - j) < 5)) continue;
    rooms.push({ i, j, x: nx(i) + .5, y: nx(j) + .5 });
  }
  const inRoom = (x, y) => rooms.some(r => Math.hypot(x + .5 - r.x, y + .5 - r.y) < roomR + .8);
  // 部屋の周りの通路は動かさない（部屋が孤立しないように、四方の通路は必ず開ける）
  for (const r of rooms) for (const [dx, dy] of DIRS) {
    const e = edgeBetween(r.i, r.j, r.i + dx, r.j + dy);
    if (e) { e.open = true; e.fixed = true; }
  }
  for (const e of edges) if (e.cells.some(c => inRoom(c % MW, (c / MW) | 0))) e.fixed = true;
  // 着いた場所のすぐそばも動かさない
  for (const [dx, dy] of DIRS) { const e = edgeBetween(si, sj, si + dx, sj + dy); if (e) e.fixed = true; }

  // ---- 掘る ----
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) map[nx(j) * MW + nx(i)] = 0;
  const edgeCell = new Uint8Array(n);            // 開け閉めされうるマス
  for (const e of edges) for (const c of e.cells) { edgeCell[c] = 1; if (e.open) map[c] = 0; }
  for (const r of rooms) {
    for (let y = Math.floor(r.y - roomR - 1); y <= r.y + roomR + 1; y++) for (let x = Math.floor(r.x - roomR - 1); x <= r.x + roomR + 1; x++)
      if (inb(x, y) && Math.hypot(Math.max(0, Math.abs(x + .5 - r.x) - .5), Math.max(0, Math.abs(y + .5 - r.y) - .5)) < L2_RR) map[y * MW + x] = 0;   // 丸い壁の内側に少しでもかかるマス
  }
  // 着いた場所：背中側（西）に動かないエレベーター
  const spX = nx(si), spY = nx(sj);
  map[spY * MW + spX - 1] = T_ELEVATOR;

  // ---- Level 3 への下りの階段：着いた場所から一番遠い円形の部屋の、床に開いた穴（2 マス）----
  const farRoom = rooms.slice().sort((a, b) => Math.hypot(b.i - si, b.j - sj) - Math.hypot(a.i - si, a.j - sj))[0], pit = new Uint8Array(n);
  let stairs = -1;
  {
    // 部屋の中心から (±1〜2, ±2) のマス。ax：階段の向き（0 東西 / 1 南北）、dir：下りていく向き
    const ax = R() < .5 ? 1 : 0, sg = R() < .5 ? -1 : 1, dir = R() < .5 ? -1 : 1, cx = Math.floor(farRoom.x), cy = Math.floor(farRoom.y), cs = [1, 2].map(k => ax ? [cx + sg * 2, cy + dir * k] : [cx + dir * k, cy + sg * 2]);
    for (const [x, y] of cs) pit[y * MW + x] = 1;
    stairs = cs[0][1] * MW + cs[0][0];
    farRoom.pit = { ax, dir, x0: Math.min(...cs.map(c => c[0])), y0: Math.min(...cs.map(c => c[1])), x1: Math.max(...cs.map(c => c[0])) + 1, y1: Math.max(...cs.map(c => c[1])) + 1 };
  }

  // ---- 壁の飾り：鍵のかかった扉・換気ダクト・金属の棚 ----
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = y * MW + x;
    if (map[i] !== T_WALL || edgeCell[i] || inRoom(x, y)) continue;
    const open = DIRS.filter(([dx, dy]) => map[(y + dy) * MW + x + dx] === 0).length;
    if (open !== 1) continue;
    const r = R();
    if (r < .035) map[i] = T_L2LOCK;
    else if (r < .075) map[i] = T_VENT;
    else if (r < .1) map[i] = T_L2SHELF;
  }

  // ---- 照明：かごに入った裸電球。点いていないものも多く、全体に薄暗い ----
  const hash = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7 + seed % 1000) * 43758.5453; return h - Math.floor(h); };
  const panel = new Uint8Array(n);
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    if ((x - O) % S === 0 && (y - O) % S === 0) panel[y * MW + x] = hash(x, y) < .7 ? 2 : 1;      // 節点（曲がり角）
    else if (((x - O) % S === 3 && (y - O) % S === 0) || ((y - O) % S === 3 && (x - O) % S === 0)) panel[y * MW + x] = hash(x, y) < .5 ? 2 : 0;
  }
  for (const r of rooms) for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2, x = Math.floor(r.x + Math.cos(a) * 3.4), y = Math.floor(r.y + Math.sin(a) * 3.4);
    panel[y * MW + x] = 2;
  }
  panel[spY * MW + spX] = 2;

  const T = l2Tex(), cmask = new Uint8Array(n).fill(1);
  for (const r of rooms) for (let y = Math.floor(r.y) - 4; y <= r.y + 4; y++) for (let x = Math.floor(r.x) - 4; x <= r.x + 4; x++) cmask[y * MW + x] = 0;   // 円形の部屋は天井が高い（天井も部品で描く）
  const w = createWorld({
    name: 'level2', MW, MH, map, rand: R, LR: 3, fogK: .1, eye: .5, fog: [30, 23, 15], ambient: .36, damp: 0,
    wallVarRate: [.5, .8], ceilStainRate: 0,
    tex: { walls: T.wall, floor: l2FloorTex[0], floors: [l2FloorTex[0], T.floor], ceil: T.ceil, light: T.ceil[0], deadLight: T.ceil[0], lights: T.ceil, deadLights: T.ceil,
      doors: { [T_L2LOCK]: T.wall[0], [T_VENT]: T.wall[0], [T_L2SHELF]: T.wall[0], [T_ELEVATOR]: elevatorTex } },
    floorVarFn: (x, y) => (Math.sin(x * .11 + seed % 13) + Math.sin(y * .09)) > .4 ? 1 : 0,
    panelFn: (cx, cy) => panel[cy * MW + cx],
  });
  // 天井の影は通路の向きに沿わせる
  for (const e of edges) for (const c of e.cells) w.ceilVar[c] = e.horiz ? 0 : 1;
  // 濡れた床：配管から落ちた水がたまっている
  w.wet = new Float32Array(w.LW * w.LH); const puds = [];
  for (const e of edges) if (R() < .3) { const c = e.cells[(R() * 5) | 0]; puds.push([c % MW + .3 + R() * .4, ((c / MW) | 0) + .3 + R() * .4, .5 + R() * .7]); }
  for (const r of rooms) for (let k = 0; k < 3; k++) { const a = R() * 6.28; puds.push([r.x + Math.cos(a) * 2.6, r.y + Math.sin(a) * 2.6, .6 + R() * .6]); }
  for (const [px, py, q] of puds) for (let j = Math.max(0, (py - q) * 3 | 0); j <= Math.min(w.LH - 1, (py + q) * 3); j++) for (let i = Math.max(0, (px - q) * 3 | 0); i <= Math.min(w.LW - 1, (px + q) * 3); i++) { const v = 1 - Math.hypot((i + .5) / 3 - px, (j + .5) / 3 - py) / q; if (v > 0) w.wet[j * w.LW + i] = Math.max(w.wet[j * w.LW + i], v * 1.1); }
  Object.assign(w, { edges, edgeAt, edgeCell, rooms, roomR, N, nx, sp: [si, sj], nodePart: [], ceilMask: cmask, pit, ship: true, far: 40, stairs });
  // 着いた場所：エレベーターを背に、開いている通路の方を向く
  const sd = DIRS.findIndex(([dx, dy]) => edgeBetween(si, sj, si + dx, sj + dy).open);
  w.spawn = { x: spX + .5, y: spY + .5, a: [0, Math.PI, Math.PI / 2, -Math.PI / 2][sd] };
  w.sprites = rooms.map(r => ({ x: r.x, y: r.y, w: 1.1, h: .92, r: .45, use: 'clock', clock: true, hidden: true }));
  const p = farRoom.pit, in0 = p.dir > 0 ? .1 : 1.9;
  w.sprites.push({ x: p.ax ? p.x0 + .5 : p.x0 + in0, y: p.ax ? p.y0 + in0 : p.y0 + .5, w: .1, h: .1, use: 'l2down', hidden: true });
  l2Parts(w, seed);
  // 丸い壁・階段の穴・行き止まりの釜にはぶつかる
  w.blockFn = (x, y, q) => {
    for (const r of rooms) {
      const dx = x - r.x, dy = y - r.y, ax = Math.abs(dx), ay = Math.abs(dy); if (ax > 4.7 || ay > 4.7) continue;
      if (Math.hypot(dx, dy) > L2_RR - .06 - q && Math.min(ax, ay) > .5 - q + .001) return true;
      const h = r.pit; if (h && x > h.x0 - q * .6 && x < h.x1 + q * .6 && y > h.y0 - q * .6 && y < h.y1 + q * .6) return true;
    }
    const i = Math.round((x - O - .5) / S), j = Math.round((y - O - .5) / S); if (i < 0 || j < 0 || i >= N || j >= N || Math.abs(x - nx(i) - .5) > .7 || Math.abs(y - nx(j) - .5) > .7) return false;
    const b = l2Boiler(w, i, j); return !!b && Math.hypot(x - b.x, y - b.y) < b.r + q * .8;
  };
  return w;
}
