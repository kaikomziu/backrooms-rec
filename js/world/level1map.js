// ---------- Level 1 の地形 ----------
// 原作の写真に合わせた 2 つの見た目：柱と配管が並ぶ濡れた地下の大空間と、白く塗ったコンクリートの廊下
// The Hub への手順の区画（route）は、場所も形も変えない

// 白く塗ったコンクリートの壁（型枠の跡が薄く残る）
const level1WhiteTex = withMip(makeTex((x, y) => {
  let v = (rnd() - .5) * 7;
  if (y % 32 === 0) v -= 14;
  if (x % 64 === 0) v -= 8;
  if (Math.hypot((x % 32) - 16, (y % 32) - 16) < 1.8) v -= 30;
  if (y > 112) v -= (y - 112) * 1.6;                       // 裾の汚れ
  return [202 + v, 204 + v, 203 + v];
}));
const level1WhiteTex2 = withMip(makeTex((x, y) => {
  let v = (rnd() - .5) * 7;
  if (y % 32 === 0) v -= 14;
  const drip = Math.max(0, Math.sin(x * .17) * Math.sin(x * .053) - .25) * Math.max(0, 1 - y / 90);
  if (Math.abs(x - 78 - Math.sin(y * .11) * 5) < .8 && y > 30) v -= 60;   // ひび
  return [200 + v - drip * 50, 202 + v - drip * 55, 198 + v - drip * 65];
}));

// 白い廊下の床と天井
const level1WhiteFloor = withMip(makeTex((x, y) => {
  let v = (rnd() - .5) * 9 + Math.sin(x * .05) * Math.sin(y * .04) * 6;
  if (Math.abs(x - 44 - Math.sin(y * .09) * 9 - Math.sin(y * .31) * 2) < .7) v -= 45;   // 床のひび
  return [140 + v, 141 + v, 138 + v];
}));
const level1WhiteCeil = withMip(makeTex((x, y) => {
  let v = (rnd() - .5) * 6;
  if (x % 64 < 2) v -= 30;
  return [176 + v, 178 + v, 177 + v];
}));

// 立体の部品：柱・配管・高窓の光・両開きの扉・立てかけた板・階段の手すり
function l1Build(w, o) {
  const { R, zones, Z, pillars, inRoute, inDup, exits, stairs, seed } = o, { MW, MH, map } = w;
  const B = [], WHITE = [188, 190, 186], CONC = [122, 120, 114], PIPE = [96, 100, 100], RUST = [118, 82, 58], DOOR = [52, 58, 62], WOOD = [176, 142, 92], HAZ = [196, 160, 36];
  const box = (x0, y0, x1, y1, z0, z1, col, more) => B.push({ x0, y0, x1, y1, z0, z1, col, ...more });
  const empty = (x, y) => x > 0 && y > 0 && x < MW - 1 && y < MH - 1 && !map[y * MW + x];
  const free = (x, y) => empty(x, y) && !inRoute(x, y) && !inDup(x, y);

  // 柱：白っぽい角柱。根元は黄色と黒
  w.pillars = [];
  for (const [x, y] of pillars) {
    if (!free(x, y) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => map[(y + dy) * MW + x + dx])) continue;   // 出口をふさがないよう、壁ぎわには立てない
    const X = x + .5, Y = y + .5, r = .17;
    box(X - r, Y - r, X + r, Y + r, .16, 1, WHITE, { solid: true });
    box(X - r - .012, Y - r - .012, X + r + .012, Y + r + .012, .1, .16, HAZ, { solid: true });
    box(X - r - .006, Y - r - .006, X + r + .006, Y + r + .006, 0, .1, [50, 48, 44], { solid: true });
    box(X - r - .07, Y - r - .07, X + r + .07, Y + r + .07, .93, 1, CONC);
    w.pillars.push([X, Y]);
  }

  for (const z of zones) {
    if (z.kind !== 'garage') continue;
    const { x0, y0 } = z, clear = (x, y) => !inRoute(x, y) && !inDup(x, y);
    if (![[x0, y0], [x0 + Z - 1, y0], [x0, y0 + Z - 1], [x0 + Z - 1, y0 + Z - 1]].every(p => clear(...p))) continue;
    const horiz = R() < .5;
    // 天井を走る配管（太いのと細いの）と梁
    const run = (v, r, zz, col) => horiz ? box(x0, y0 + v - r, x0 + Z, y0 + v + r, zz - r * 2, zz, col) : box(x0 + v - r, y0, x0 + v + r, y0 + Z, zz - r * 2, zz, col);
    run(1.2, .045, .985, PIPE); run(1.45, .025, .975, PIPE); run(5.1, .06, .97, RUST); run(8.8, .02, .99, PIPE); run(10.9, .035, .98, PIPE);
    for (let v = 2.5; v < Z; v += 4) horiz ? box(x0 + v - .09, y0, x0 + v + .09, y0 + Z, .955, 1, CONC) : box(x0, y0 + v - .09, x0 + Z, y0 + v + .09, .955, 1, CONC);
  }

  // 壁ぎわの部品：通路に面した壁の面を集める
  const faces = [];
  for (let y = 2; y < MH - 2; y++) for (let x = 2; x < MW - 2; x++) {
    if (map[y * MW + x] !== T_WALL || inRoute(x, y) || inDup(x, y)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (free(x + dx, y + dy)) faces.push({ x, y, dx, dy, k: o.kindAt[y * MW + x] });
  }
  // 面の上に薄い板を貼る。a・b：面に沿った範囲（-0.5〜0.5） / d：壁からの厚み
  const panel = (f, a, b, d, z0, z1, col, more) => {
    const cx = f.x + .5 + f.dx * .5, cy = f.y + .5 + f.dy * .5;
    if (f.dx) box(Math.min(cx, cx + f.dx * d), cy + a, Math.max(cx, cx + f.dx * d), cy + b, z0, z1, col, more);
    else box(cx + a, Math.min(cy, cy + f.dy * d), cx + b, Math.max(cy, cy + f.dy * d), z0, z1, col, more);
  };
  const used = [];
  const pickFaces = (k, count, gap, fn) => {
    const list = faces.filter(f => f.k === k);
    for (let t = 0; t < 900 && count > 0 && list.length; t++) {
      const f = list[R() * list.length | 0];
      if (used.some(u => Math.hypot(u.x - f.x, u.y - f.y) < gap)) continue;
      used.push(f); fn(f); count--;
    }
  };
  // 高窓から差す光（大空間の壁）
  pickFaces(0, 46, 3, f => { panel(f, -.32, .32, .025, .5, .88, [70, 72, 72]); panel(f, -.27, .27, .032, .54, .84, [238, 244, 246], { emit: .95 }); });
  // 両開きの暗い扉（白い廊下）
  pickFaces(1, 22, 5, f => {
    panel(f, -.36, .36, .02, 0, .7, [150, 152, 150]);
    panel(f, -.31, -.008, .035, 0, .66, DOOR); panel(f, .008, .31, .035, 0, .66, DOOR);
    panel(f, -.06, -.035, .06, .3, .36, [190, 190, 184]); panel(f, .035, .06, .06, .3, .36, [190, 190, 184]);
  });
  // 壁に立てかけた板（少しずつ壁へ寄せて、斜めに見せる）
  pickFaces(1, 18, 4, f => { for (let i = 0; i < 6; i++) panel(f, -.2, .16, .2 - i * .03, i * .09, i * .09 + .095, WOOD); });
  // 壁を這う配線と、分電盤
  pickFaces(1, 30, 3, f => { panel(f, -.5, .5, .018, .82, .84, [110, 112, 112]); if (R() < .5) panel(f, -.08, .12, .05, .42, .62, [120, 126, 128]); });
  // 立てかけた鉄筋（大空間）
  pickFaces(0, 24, 3, f => { for (let i = 0; i < 4; i++) { const a = -.22 + i * .11 + R() * .03; panel(f, a, a + .022, .03, 0, .45 + R() * .3, RUST); } });

  // 天井の蛍光灯（下がった器具）
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    if (!free(x, y) || w.lightGrid[y * MW + x] !== 2) continue;
    box(x + .18, y + .42, x + .82, y + .58, .955, .975, [90, 92, 90]);
    box(x + .2, y + .45, x + .8, y + .55, .943, .955, [250, 252, 246], { emit: 1 });
  }

  // 出口の目印：Level 2 への扉の上の赤い灯り
  for (const p of exits) for (const f of faces.filter(f => f.x === p.x && f.y === p.y)) { panel(f, -.09, .09, .06, .88, .94, [255, 70, 50], { emit: 1 }); }
  // 階段：上りは緑、下りは黄色の表示と手すり
  stairs.forEach((p, k) => {
    const down = k % 2, f = faces.find(f => f.x === p.x && f.y === p.y);
    if (!f) return;
    panel(f, -.16, .16, .03, .84, .96, down ? [240, 190, 30] : [60, 200, 110], { emit: .8 });
    for (let i = 0; i < 3; i++) { const t = down ? 2 - i : i; panel(f, -.46, -.43, .1 + i * .11, 0, .24 + t * .07, HAZ); panel(f, .43, .46, .1 + i * .11, 0, .24 + t * .07, HAZ); }
  });

  // ---- 水たまりの深さ（0.5 を超えた所が濡れて、部屋が映る） ----
  const wet = w.wet = new Float32Array(w.LW * w.LH), pools = [], ph = R() * 99;
  for (let t = 0; t < 150; t++) { const x = 1 + R() * (MW - 2), y = 1 + R() * (MH - 2); if (o.kindAt[(y | 0) * MW + (x | 0)] === 0) pools.push([x, y, 1 + R() * 2.2, .55 + R() * .6]); }
  pools.push([w.route.sx + .5, w.route.sy - 12, 1.6, .6]);
  for (const [px, py, r, sq] of pools) for (let y = Math.max(0, (py - r) * w.LR | 0); y < Math.min(w.LH, (py + r) * w.LR); y++) for (let x = Math.max(0, (px - r) * w.LR | 0); x < Math.min(w.LW, (px + r) * w.LR); x++) {
    const X = (x + .5) / w.LR, Y = (y + .5) / w.LR, d = Math.hypot(X - px, (Y - py) / sq) / r, v = .88 - d * .75 + Math.sin(X * 2.1 + ph) * Math.sin(Y * 2.6) * .13;
    if (v > wet[y * w.LW + x]) wet[y * w.LW + x] = v;
  }
  w.wetFloor = true;
  w.boxes = B; w.boxHide = true; w.boxFar = 22; w.boxMin = 1.2;
}

function buildLevel1(seed) {
  const R = mulberry32(seed);
  const MW = 72, MH = 72, n = MW * MH, Z = 12;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let map = new Uint8Array(n);
  const inb = (x, y) => x > 0 && y > 0 && x < MW - 1 && y < MH - 1;
  const put = (x, y, t = T_WALL) => { if (inb(x, y)) map[y * MW + x] = t; };
  const clr = (x, y) => { if (inb(x, y)) map[y * MW + x] = 0; };
  const rect = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) t ? put(x, y, t) : clr(x, y); };

  // ---- 外周と柱 ----
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
    if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;

  // ---- 12x12 の区画ごとに作りを変える ----
  // garage：柱の列と配管の大空間（床が濡れて光る） / white：白く塗った廊下 / store：物置きの棚 / rooms：小部屋
  const zones = [], kindAt = new Uint8Array(n), KINDS = ['garage', 'white', 'store', 'rooms'], pillars = [];
  for (let zy = 0; zy < MH / Z; zy++) for (let zx = 0; zx < MW / Z; zx++) {
    const x0 = zx * Z, y0 = zy * Z, t = R();
    // 着く場所のまわりは、大空間と白い廊下が見えるように決めておく
    const kind = zx === 1 && zy === 0 ? 'garage' : t < .46 ? 'garage' : t < .76 ? 'white' : t < .9 ? 'store' : 'rooms';
    zones.push({ x0, y0, kind });
    for (let y = y0; y < y0 + Z; y++) for (let x = x0; x < x0 + Z; x++) kindAt[y * MW + x] = KINDS.indexOf(kind);
    if (kind === 'garage') {
      // 細い角柱が、そろって並ぶ（マスは塞がず、あとで立体の柱を立てる）
      for (let y = y0 + 2; y < y0 + Z; y += 4) for (let x = x0 + 2; x < x0 + Z; x += 4) pillars.push([x, y]);
      if (R() < .5) { const horiz = R() < .5, at = R() < .5 ? 0 : Z - 1; for (let k = 0; k < Z; k++) if (k < 4 || k > 7) horiz ? put(x0 + k, y0 + at) : put(x0 + at, y0 + k); }
    } else if (kind === 'white') {
      // 幅 1 の長い廊下が、壁を挟んで何本も走る。ところどころで隣へ抜けられる
      const horiz = R() < .5, at = (u, v) => horiz ? [x0 + u, y0 + v] : [x0 + v, y0 + u];
      for (const v of [2, 5, 8]) for (let u = 0; u < Z; u++) put(...at(u, v));
      for (const v of [2, 5, 8]) for (const u of [R() * 5 | 0, 6 + (R() * 5 | 0)]) clr(...at(u, v));
    } else if (kind === 'store') {
      const horiz = R() < .5;
      for (let k = 2; k < Z - 1; k += 3) for (let q = 1; q < Z - 1; q++) {
        if (q % 5 === 0 && R() < .8) continue;                                  // 棚の切れ目
        horiz ? put(x0 + q, y0 + k, T_SHELF) : put(x0 + k, y0 + q, T_SHELF);
      }
    } else {
      const sx = 3 + (R() * 2 | 0), sy = 3 + (R() * 2 | 0);
      for (let y = y0; y < y0 + Z; y++) for (let x = x0; x < x0 + Z; x++)
        if ((x - x0) % (sx + 1) === 0 || (y - y0) % (sy + 1) === 0) put(x, y);
      for (let ry = y0; ry < y0 + Z; ry += sy + 1) for (let rx = x0; rx < x0 + Z; rx += sx + 1) {
        clr(rx + 1 + (R() * sx | 0), ry);
        clr(rx, ry + 1 + (R() * sy | 0));
        if (R() < .4) clr(rx + 1 + (R() * sx | 0), ry + sy + 1);
      }
    }
  }

  // ---- The Hub への手順の区画 ----
  const sx = 12, sy = 34;                      // 着く場所
  const RX0 = sx - 4, RX1 = sx + 14, RY0 = sy - 18, RY1 = sy + 14;
  rect(RX0 - 1, RY0 - 1, RX1 + 1, RY1 + 1, 0); // 周りは通路にしておく（迷路の出口がつながるように）
  rect(RX0, RY0, RX1, RY1, T_WALL);
  const route = { sx, sy, seals: [[sx - 1, sy], [sx + 1, sy]], door: [sx, sy - 9], deadEnd: [sx, sy - 16],
    room: { x0: sx + 8, y0: sy + 9, x1: sx + 12, y1: sy + 11 }, doorA: [sx + 9, sy + 12], doorB: [sx + 11, sy + 12] };
  rect(sx, sy - 16, sx, sy, 0);                // 着いた場所からまっすぐな廊下
  put(sx, sy - 9, T_STEELDOOR);                // 途中に鉄の扉
  // 戻ってきた人から見て：左（東）→ 右（南）→ 左（東）→ 右（南）
  rect(sx + 1, sy, sx + 5, sy, 0);             // S から東
  rect(sx + 5, RY0, sx + 5, sy - 1, 0);        // J1 の外れ（北へ、倉庫に出る）
  rect(sx + 5, sy + 1, sx + 5, sy + 5, 0);     // J1 → 南
  rect(RX0, sy + 5, sx + 4, sy + 5, 0);        // J2 の外れ（西へ、倉庫に出る）
  rect(sx + 6, sy + 5, sx + 10, sy + 5, 0);    // J2 → 東
  rect(sx + 10, RY0, sx + 10, sy + 4, 0);      // J3 の外れ（北へ、倉庫に出る）
  rect(sx + 10, sy + 6, sx + 10, sy + 8, 0);   // J3 → 南
  rect(RX0, sy, sx - 1, sy, 0);                // S から西（外れ、倉庫に出る）
  const rm = route.room;
  rect(rm.x0, rm.y0, rm.x1, rm.y1, 0);
  put(route.doorA[0], route.doorA[1], T_DOOR_A);
  put(route.doorB[0], route.doorB[1], T_DOOR_B);
  // 最初は S の左右を塞いでおく（行き止まりまで行くと開く）
  for (const [x, y] of route.seals) put(x, y);

  // ---- 同じ内装の部屋（B の扉の先）：どこにもつながっていない ----
  const DX = 54 - rm.x0, DY = 56 - rm.y0;      // 元の部屋からのずれ
  rect(rm.x0 + DX - 2, rm.y0 + DY - 5, rm.x1 + DX + 2, rm.y1 + DY + 2, T_WALL);
  rect(rm.x0 + DX, rm.y0 + DY, rm.x1 + DX, rm.y1 + DY, 0);
  rect(sx + 10 + DX, sy + 6 + DY, sx + 10 + DX, sy + 8 + DY, 0);   // 部屋に入る短い廊下（先は壁）
  put(route.doorA[0] + DX, route.doorA[1] + DY, T_DOOR_A);
  put(route.doorB[0] + DX, route.doorB[1] + DY, T_DOOR_B);
  route.dup = { dx: DX, dy: DY };

  // ---- 行ける範囲を調べる（倉庫側から） ----
  const startW = [sx + 5, RY0 - 1];
  const dist = bfs({ MW, MH, map }, startW[0], startW[1]);
  let maxD = 0; for (let i = 0; i < n; i++) maxD = Math.max(maxD, dist[i]);
  const inRoute = (x, y) => x >= RX0 - 1 && x <= RX1 + 1 && y >= RY0 - 1 && y <= RY1 + 1;
  const inDup = (x, y) => x >= rm.x0 + DX - 2 && x <= rm.x1 + DX + 2 && y >= rm.y0 + DY - 5 && y <= rm.y1 + DY + 2;

  // ---- 階段とエレベーター（壁の、通路に面した所） ----
  const wallCand = [];
  for (let i = 0; i < n; i++) {
    if (map[i] !== T_WALL) continue;
    const x = i % MW, y = (i / MW) | 0;
    if (!inb(x, y) || inRoute(x, y) || inDup(x, y)) continue;
    const faces = N4.filter(([dx, dy]) => dist[(y + dy) * MW + x + dx] >= 0);
    if (faces.length && faces.length < 3) wallCand.push({ i, x, y, d: dist[(y + faces[0][1]) * MW + x + faces[0][0]] });
  }
  for (let i = wallCand.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [wallCand[i], wallCand[j]] = [wallCand[j], wallCand[i]]; }
  const placed = [];
  const place = (t, count, test) => {
    for (const c of wallCand) {
      if (count <= 0) break;
      if (map[c.i] !== T_WALL || !test(c) || placed.some(p => Math.hypot(p.x - c.x, p.y - c.y) < 12)) continue;
      map[c.i] = t; placed.push(c); count--;
    }
  };
  const exits = [];
  place(T_L2DOOR, 2, c => c.d > maxD * .5);
  for (const p of placed) exits.push({ type: 'door', x: p.x, y: p.y });
  place(T_ELEVATOR, 4, () => true);
  const stairs0 = placed.length;
  place(T_STAIRWELL, 6, () => true);
  // 階段は、上り（Level 0 へ）と下り（Level 2 へ）を交互に置く
  const downStairs = new Set(), stairs = placed.slice(stairs0);
  stairs.forEach((p, k) => { if (k % 2) downStairs.add(p.i); });

  // ---- 照明：天井から吊るされた蛍光灯（消えているものも多い） ----
  const panel = new Uint8Array(n);
  for (let cy = 0; cy < MH; cy++) for (let cx = 0; cx < MW; cx++) {
    if (inRoute(cx, cy) || inDup(cx, cy)) panel[cy * MW + cx] = (cx + cy) % 3 === 0 ? (R() < .9 ? 2 : 1) : 0;
    else if (kindAt[cy * MW + cx] === 1) { if ((cx + cy) % 3 === 0) panel[cy * MW + cx] = R() < .9 ? 2 : 1; }   // 白い廊下は明るい
    else if (cx % 4 === 0 && cy % 4 === 0) panel[cy * MW + cx] = R() < .8 ? 2 : 1;                           // 大空間は暗め
  }
  panel[sy * MW + sx] = 2;
  panel[(rm.y0 + 1) * MW + rm.x0 + 2] = 2; panel[(rm.y0 + 1 + DY) * MW + rm.x0 + 2 + DX] = 2;

  // ---- 床の水たまり：霧が結露して、ところどころ水が溜まっている ----
  const fbW = (x, y) => Math.sin(x * .31 + seed % 7) * Math.sin(y * .27 + seed % 5) + Math.sin(x * .13 - y * .17) * .6;
  const w = createWorld({
    name: 'level1', MW, MH, map, rand: R, LR: 4, fogK: .05, eye: .36, fog: [52, 55, 55], ambient: .4, damp: 0,
    groundFog: .28,          // 床を這う霧の濃さ
    wallVarRate: [.55, .82], ceilStainRate: 0,
    tex: { walls: [...level1WallTexR, level1WhiteTex, level1WhiteTex2], floor: level1FloorTex[0], floors: [...level1FloorTex, level1WhiteFloor], ceil: [level1CeilTex, level1WhiteCeil],
      light: level1LightTex, deadLight: level1DeadLightTex,
      doors: { [T_SHELF]: shelfTex, [T_L2DOOR]: metalDoorTex, [T_STEELDOOR]: steelDoorTex, [T_DOOR_A]: doorATex,
        [T_DOOR_B]: doorBTex, [T_ELEVATOR]: elevatorTex, [T_STAIRWELL]: stairwellTex } },
    floorVarFn: (x, y) => kindAt[y * MW + x] === 1 ? 3 : fbW(x, y) > .95 ? 1 : R() < .03 ? 2 : 0,
    wetVar: 1,
    panelFn: (cx, cy) => panel[cy * MW + cx],
  });
  // 鉄筋のむき出しになった壁と、落書き
  w.graffiti = new Uint8Array(n);
  w.seenAt = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (map[i] !== T_WALL) continue;
    if (kindAt[i] === 1 && !inRoute(i % MW, i / MW | 0)) { w.wallVar[i] = R() < .8 ? 4 : 5; if (R() < .04) w.graffiti[i] = 1 + (R() * GRAFFITI.length | 0); continue; }
    if (R() < .1) w.wallVar[i] = 3;
    else if (R() < .14) w.graffiti[i] = 1 + (R() * GRAFFITI.length | 0);
  }
  // 部屋とその複製は、同じ内装にする（落書き・壁の模様もそろえる）
  for (let y = rm.y0 - 5; y <= rm.y1 + 2; y++) for (let x = rm.x0 - 2; x <= rm.x1 + 2; x++) {
    const a = y * MW + x, b = (y + DY) * MW + x + DX;
    if (!inb(x, y) || !inb(x + DX, y + DY)) continue;
    w.wallVar[b] = w.wallVar[a]; w.graffiti[b] = w.graffiti[a]; w.floorVar[b] = w.floorVar[a];
  }
  w.sprites = [];
  w.exits = exits;
  w.route = route;
  w.reach = dist;
  // 白い廊下は、天井も白い
  for (let i = 0; i < n; i++) w.ceilVar[i] = kindAt[i] === 1 && !inRoute(i % MW, i / MW | 0) ? 1 : 0;
  w.downStairs = downStairs;
  l1Build(w, { R, zones, Z, pillars, kindAt, inRoute, inDup, exits, stairs, seed });
  w.spawn = { x: sx + .5, y: sy + .5, a: -Math.PI / 2 };   // 廊下の奥（北）を向いて立つ
  // 倉庫側のどこか（The Hub から戻ったときなど）
  w.randomSpot = () => {
    for (let k = 0; k < 500; k++) {
      const x = 1 + (Math.random() * (MW - 2) | 0), y = 1 + (Math.random() * (MH - 2) | 0), i = y * MW + x;
      if (map[i] || dist[i] < 0 || inRoute(x, y)) continue;
      return { x: x + .5, y: y + .5, a: Math.random() * Math.PI * 2 };
    }
    return { x: startW[0] + .5, y: startW[1] + .5, a: 0 };
  };
  w.inRoute = inRoute;
  if (typeof l20PlaceDoor === 'function') l20PlaceDoor(w, T_20TRAIN, l20TrainDoorTex, seed, 14, 80, inRoute);   // 電車のロゴの扉（Level 20η へ）
  if (typeof pfPut1 === 'function') pfPut1(w, seed);   // 明かりのもれる床（Level Fun へ）
  return w;
}
