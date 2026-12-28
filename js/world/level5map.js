// ---------- Level 5（The Hotel）の地形 ----------
// ・高級ホテルのような建物が果てしなく続く。構造は安定していて、ふつうのユークリッド幾何学に従う
// ・メインルーム：廊下・客室・エントランス（無人の受付）・レストラン・ラウンジなど。鮮やかな装飾
// ・ビバリールーム：四方の壁一面に扉が並ぶ大きな正方形の部屋。中央に巨大なシャンデリアと麻雀卓
// ・ボイラールーム：機械がぎっしり並び、壁や天井を熱いアーモンドウォーターのパイプが這う
// ・エレベーターで別の階へ、階段を下りると Level 6。どこかに「LOBBY」の扉がある（入ってはいけない）
const T_L5RDOOR = 40, T_L5PAINT = 41, T_L5ELEV = 42, T_L5PHONE = 43, T_L5LOBBY = 44, T_L5SIGN = 45;
const T_L5STAIRS = 46, T_L5GAP = 47, T_L5PILLAR = 48, T_L5BDOOR = 49, T_L5PIPE = 50;
const T_L5FUSUMA = 217, T_L5DINE = 210, l5DineTex = (() => { let t; return () => t ||= withMip(bfDoorTex(l5Wall(0), 'レストランコーナー', '#3a0c0c', '#f0cf84', true)); })();
const T_L28PIC = 83;                                            // 青い田園の絵（Level 28 へ）
// 場所の種類（w.zone）
const Z5_HALL = 1, Z5_BOILER = 2, Z5_BEV = 3, Z5_ROOM = 4, Z5_LOUNGE = 5;

function buildLevel5(seed) {
  const R = mulberry32(seed);
  const ri = (a, b) => a + ((R() * (b - a + 1)) | 0);
  const B = 12, SX = 7, SY = 7, MW = SX * B + 5, MH = SY * B + 5, n = MW * MH;
  const map = new Uint8Array(n).fill(T_WALL), fv = new Uint8Array(n), cv = new Uint8Array(n), zone = new Uint8Array(n), grid = new Uint8Array(n);
  const I = (x, y) => y * MW + x;
  const open = (x, y, f = 0, z = 0) => { const i = I(x, y); map[i] = 0; fv[i] = f; zone[i] = z; };
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const cellTex = new Map(), sprites = [], lounges = [];

  // ---- 廊下（3 マス幅の碁盤の目）----
  for (let k = 0; k <= SX; k++) for (let y = 1; y < MH - 1; y++) for (let x = k * B + 1; x <= k * B + 3; x++) open(x, y);
  for (let k = 0; k <= SY; k++) for (let x = 1; x < MW - 1; x++) for (let y = k * B + 1; y <= k * B + 3; y++) open(x, y);

  // ---- 特別な区画（ビバリールーム 3×3、ボイラールーム 2×2、エントランス 2×2）----
  const used = new Uint8Array(SX * SY);
  // gap：まわりに 1 区画あけるか（置けないときは、あけずに隣り合わせる）
  const fits = (bx, by, w, h, gap) => { for (let j = by - gap; j < by + h + gap; j++) for (let i = bx - gap; i < bx + w + gap; i++) if (i >= 0 && j >= 0 && i < SX && j < SY && used[j * SX + i]) return false; return true; };
  const claim = (w, h, lo = 0) => {
    for (let t = 0; t < 400; t++) {
      const bx = ri(lo, SX - w - lo), by = ri(lo, SY - h - lo);
      if (!fits(bx, by, w, h, t < 200 ? 1 : 0)) continue;
      for (let j = by; j < by + h; j++) for (let i = bx; i < bx + w; i++) used[j * SX + i] = 1;
      return { x0: bx * B + 4, y0: by * B + 4, x1: (bx + w - 1) * B + 12, y1: (by + h - 1) * B + 12 };
    }
    return null;
  };
  const bev = claim(3, 3, 1), hall = claim(2, 2), boil = claim(2, 2);
  // 区画の中を一度ぜんぶ壁にしてから、内側を開ける
  const region = (r, f, z) => {
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) {
      const ring = x === r.x0 || x === r.x1 || y === r.y0 || y === r.y1;
      if (ring) { map[I(x, y)] = T_WALL; zone[I(x, y)] = 0; } else open(x, y, f, z);
    }
  };
  const ringCells = r => {
    const out = [];
    for (let x = r.x0 + 1; x < r.x1; x++) { out.push([x, r.y0, 0, 1]); out.push([x, r.y1, 0, -1]); }
    for (let y = r.y0 + 1; y < r.y1; y++) { out.push([r.x0, y, 1, 0]); out.push([r.x1, y, -1, 0]); }
    return out;   // [x, y, 中へ向かう nx, ny]
  };

  // ビバリールーム：四方の壁一面が扉
  region(bev, 4, Z5_BEV);
  for (const [x, y] of ringCells(bev)) map[I(x, y)] = T_L5BDOOR;
  const bcx = (bev.x0 + bev.x1) / 2 + .5, bcy = (bev.y0 + bev.y1) / 2 + .5;
  sprites.push({ x: bcx, y: bcy, w: 3.8, h: 1, tex: l5ChandelierSprite, noShadow: true, lit: 1.6 });
  sprites.push({ x: bcx, y: bcy + .01, w: 2, h: .55, tex: l5MahjongSprite, r: .8, lit: 1 });
  for (let k = 0; k < 7; k++) {
    let x, y;
    do { x = ri(bev.x0 + 2, bev.x1 - 2) + .5; y = ri(bev.y0 + 2, bev.y1 - 2) + .5; } while (Math.hypot(x - bcx, y - bcy) < 8);
    sprites.push({ x, y, w: .5, h: 1, tex: l5BagSprite, noShadow: true, use: 'bag' });
  }
  for (let y = bev.y0 + 3; y < bev.y1; y += 6) for (let x = bev.x0 + 3; x < bev.x1; x += 6) grid[I(x, y)] = 2;

  // ボイラールーム：パイプの壁、機械がぎっしり、細い緑の通路
  region(boil, 2, Z5_BOILER);
  for (const [x, y] of ringCells(boil)) map[I(x, y)] = T_L5PIPE;
  const bmx = ((boil.x0 + boil.x1) / 2) | 0, bmy = ((boil.y0 + boil.y1) / 2) | 0;
  const ends = [[bmx, boil.y0], [bmx, boil.y1], [boil.x0, bmy], [boil.x1, bmy]];
  const path = new Uint8Array(n);
  const carve = (ax, ay, bx2, by2) => {   // くねくねと通路を通す
    let x = ax, y = ay;
    while (x !== bx2 || y !== by2) {
      path[I(x, y)] = 1;
      if (x !== bx2 && (y === by2 || R() < .5)) x += Math.sign(bx2 - x); else y += Math.sign(by2 - y);
    }
    path[I(x, y)] = 1;
  };
  for (const [ex, ey] of ends) {
    open(ex, ey, 3, Z5_BOILER);                     // 入口
    const ix = ex === boil.x0 ? ex + 1 : ex === boil.x1 ? ex - 1 : ex, iy = ey === boil.y0 ? ey + 1 : ey === boil.y1 ? ey - 1 : ey;
    carve(ix, iy, bmx + ri(-3, 3), bmy + ri(-3, 3));
    carve(bmx + ri(-3, 3), bmy + ri(-3, 3), bmx, bmy);
  }
  const steam = [];
  for (let y = boil.y0 + 1; y < boil.y1; y++) for (let x = boil.x0 + 1; x < boil.x1; x++) {
    const i = I(x, y);
    cv[i] = 1;
    if (path[i]) { fv[i] = 3; if ((x + y) % 4 === 0) grid[i] = 3; continue; }
    if (R() < .72) {
      const k = ri(0, 2), s = { x: x + .5 + (R() - .5) * .2, y: y + .5 + (R() - .5) * .2, w: .95, h: .7 + R() * .35, tex: l5MachineSprites[k], r: .42, use: 'machine' };
      if (R() < .05) { s.steam = true; steam.push(s); }
      sprites.push(s);
    }
  }

  // エントランス：赤い大理石の柱、白黒の大理石の床、無人の受付
  region(hall, 1, Z5_HALL);
  const hmx = ((hall.x0 + hall.x1) / 2) | 0, hmy = ((hall.y0 + hall.y1) / 2) | 0;
  for (let d = -1; d <= 1; d++) { open(hmx + d, hall.y1, 1, Z5_HALL); open(hall.x0, hmy + d, 1, Z5_HALL); open(hall.x1, hmy + d, 1, Z5_HALL); open(hmx + d, hall.y0, 1, Z5_HALL); }
  for (const px of [hall.x0 + 5, hall.x1 - 5]) for (const py of [hall.y0 + 5, hmy, hall.y1 - 5]) map[I(px, py)] = T_L5PILLAR;
  for (let y = hall.y0 + 2; y < hall.y1; y += 4) for (let x = hall.x0 + 2; x < hall.x1; x += 4) if (!map[I(x, y)]) grid[I(x, y)] = 2;
  const hallElev = { x: hall.x0 + 4, y: hall.y0 };
  map[I(hallElev.x, hallElev.y)] = T_L5ELEV;
  sprites.push({ x: hmx + .5, y: hall.y0 + 2.6, w: 2.4, h: .62, tex: l5DeskSprite, r: .9, use: 'bell' });
  for (const [x, y] of [[hall.x0 + 1.6, hall.y0 + 1.6], [hall.x1 - .6, hall.y0 + 1.6], [hall.x0 + 1.6, hall.y1 - .6], [hall.x1 - .6, hall.y1 - .6], [hall.x0 + 5.5, hall.y0 + 3.6], [hall.x1 - 4.5, hall.y0 + 3.6]])
    sprites.push({ x, y, w: .9, h: .95, tex: l5PlantSprite, r: .3 });
  for (const [x, y] of [[hall.x0 + 2.5, hmy + 2.5], [hall.x0 + 3.7, hmy + 2.5], [hall.x1 - 2.5, hmy - 1.5], [hall.x1 - 3.7, hmy - 1.5]])
    sprites.push({ x, y, w: .7, h: .62, tex: l5ChairSprite, r: .3 });
  const spawn = { x: hallElev.x + .5, y: hallElev.y + 1.4, a: Math.PI / 2 };

  // ---- 廊下を少し塞いで、行き止まりや遠回りを作る（どこへでも歩いて行けるまま）----
  const reachCount = () => {
    const d = bfs({ MW, MH, map }, spawn.x | 0, spawn.y | 0);
    let c = 0; for (let i = 0; i < n; i++) if (d[i] >= 0) c++;
    return c;
  };
  let total = reachCount();
  const segs = [];
  for (let k = 0; k <= SX; k++) for (let j = 0; j < SY; j++) segs.push({ v: true, k, j });
  for (let k = 0; k <= SY; k++) for (let j = 0; j < SX; j++) segs.push({ v: false, k, j });
  for (let t = segs.length - 1; t > 0; t--) { const s = (R() * (t + 1)) | 0; [segs[t], segs[s]] = [segs[s], segs[t]]; }
  let removed = 0;
  for (const s of segs) {
    if (removed >= 18) break;
    const cells = [];
    for (let a = s.j * B + 4; a <= s.j * B + 12; a++) for (let b = s.k * B + 1; b <= s.k * B + 3; b++) cells.push(s.v ? I(b, a) : I(a, b));
    if (cells.some(i => map[i] || zone[i])) continue;           // 区画に飲み込まれた所は対象外
    for (const i of cells) map[i] = T_WALL;
    const c = reachCount();
    if (c === total - cells.length) { total = c; removed++; } else for (const i of cells) map[i] = 0;
  }

  // ---- 残りの区画：客室 / レストラン / ラウンジ ----
  const rdoors = new Map();
  let roomNo = 1;
  const floorNo = 2 + (seed % 97);
  for (let by = 0; by < SY; by++) for (let bx = 0; bx < SX; bx++) {
    if (used[by * SX + bx]) continue;
    const x0 = bx * B + 4, y0 = by * B + 4;
    const kind = R();
    const doorFor = (cells, list) => {   // 廊下に面した壁を 1 つ選ぶ
      const c = cells.filter(([x, y, nx, ny]) => !map[I(x - nx, y - ny)] && !zone[I(x - nx, y - ny)]);
      return c.length ? c[(R() * c.length) | 0] : null;
    };
    if (kind < .75) {
      // 客室 2 つ（上下）。扉は廊下側
      for (const top of [true, false]) {
        const ry0 = top ? y0 + 1 : y0 + 5, ry1 = ry0 + 2;
        for (let y = ry0; y <= ry1; y++) for (let x = x0 + 1; x <= x0 + 7; x++) open(x, y, 5, Z5_ROOM);
        grid[I(x0 + 4, ry0 + 1)] = 2;
        const cands = [];
        for (let x = x0 + 2; x <= x0 + 6; x++) cands.push(top ? [x, y0, 0, 1] : [x, y0 + 8, 0, -1]);
        for (let y = ry0; y <= ry1; y++) { cands.push([x0, y, 1, 0]); cands.push([x0 + 8, y, -1, 0]); }
        const d = doorFor(cands);
        if (d) {
          const i = I(d[0], d[1]), no = floorNo * 100 + roomNo++;
          map[i] = T_L5RDOOR; cellTex.set(i, l5RoomDoorTex(no));
          rdoors.set(i, { no, locked: R() < .55, x: d[0], y: d[1], nx: d[2], ny: d[3] });
        }
        const bedX = d && d[2] === 1 ? x0 + 6.2 : x0 + 1.8;
        sprites.push({ x: bedX, y: ry0 + 1.5, w: 1.3, h: .55, tex: l5BedSprite, r: .5, use: 'bed', room: { x0, y0: ry0, top, east: bedX > x0 + 4, no: roomNo } });
      }
    } else {
      // レストラン か ラウンジ（大きく開いた部屋）
      const rest = kind < .88;
      for (let y = y0 + 1; y <= y0 + 7; y++) for (let x = x0 + 1; x <= x0 + 7; x++) open(x, y, rest ? 5 : 0, Z5_LOUNGE);
      for (let y = y0 + 2; y <= y0 + 7; y += 3) for (let x = x0 + 2; x <= x0 + 7; x += 3) grid[I(x, y)] = 2;
      const sides = [[[x0 + 3, y0, 0, 1], [x0 + 4, y0, 0, 1], [x0 + 5, y0, 0, 1]], [[x0 + 3, y0 + 8, 0, -1], [x0 + 4, y0 + 8, 0, -1], [x0 + 5, y0 + 8, 0, -1]],
        [[x0, y0 + 3, 1, 0], [x0, y0 + 4, 1, 0], [x0, y0 + 5, 1, 0]], [[x0 + 8, y0 + 3, -1, 0], [x0 + 8, y0 + 4, -1, 0], [x0 + 8, y0 + 5, -1, 0]]];
      const ok = sides.filter(s => s.every(([x, y, nx, ny]) => !map[I(x - nx, y - ny)] && !zone[I(x - nx, y - ny)]));
      for (const s of ok.slice(0, 2)) for (const [x, y] of s) open(x, y, rest ? 5 : 0, Z5_LOUNGE);
      if (rest) for (const [x, y] of [[x0 + 2.5, y0 + 2.5], [x0 + 6.5, y0 + 2.5], [x0 + 2.5, y0 + 6.5], [x0 + 6.5, y0 + 6.5], [x0 + 4.5, y0 + 4.5]]) {
        sprites.push({ x, y, w: .9, h: .62, tex: l5TableSprite, r: .4 });
        sprites.push({ x: x + .7, y, w: .55, h: .55, tex: l5ChairSprite, r: .2, face: [-1, 0], dine: true });
      } else {
        sprites.push({ x: x0 + 1.6, y: y0 + 1.6, w: 1.1, h: .95, tex: l5ShelfSprite, r: .4, use: 'shelf' });
        sprites.push({ x: x0 + 7.4, y: y0 + 1.6, w: 1.1, h: .95, tex: l5ShelfSprite, r: .4, use: 'shelf' });
        lounges.push([x0 + 4.5, y0 + 5]);
        for (const [x, y, face] of [[x0 + 3.5, y0 + 4.5, [1, 0]], [x0 + 5.5, y0 + 4.5, [-1, 0]], [x0 + 4.5, y0 + 6.6, [0, -1]]]) sprites.push({ x, y, w: .75, h: .62, tex: l5ChairSprite, r: .3, face });
        sprites.push({ x: x0 + 7.4, y: y0 + 7.4, w: .9, h: .95, tex: l5PlantSprite, r: .3 });
      }
    }
  }

  // ---- 廊下の照明（廊下の真ん中の線に沿って）----
  for (let k = 0; k <= SX; k++) for (let y = 2; y < MH - 1; y += 4) { const i = I(k * B + 2, y); if (!map[i] && !zone[i]) grid[i] = 2; }
  for (let k = 0; k <= SY; k++) for (let x = 2; x < MW - 1; x += 4) { const i = I(x, k * B + 2); if (!map[i] && !zone[i]) grid[i] = 2; }

  // ---- 廊下に面した壁：絵・電話・案内板・隙間・エレベーター・階段・LOBBY ----
  const dist = bfs({ MW, MH, map }, spawn.x | 0, spawn.y | 0);
  const walls = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = I(x, y);
    if (map[i] !== T_WALL || cellTex.has(i)) continue;
    const o = N4.filter(([dx, dy]) => { const j = I(x + dx, y + dy); return !map[j] && !zone[j] && dist[j] >= 0; });
    if (o.length !== 1) continue;
    const [nx, ny] = o[0];
    walls.push({ i, x, y, nx, ny, d: dist[I(x + nx, y + ny)] });
  }
  for (let t = walls.length - 1; t > 0; t--) { const s = (R() * (t + 1)) | 0; [walls[t], walls[s]] = [walls[s], walls[t]]; }
  const taken = new Set();
  const take = (pred, t) => {
    const c = walls.find(c => !taken.has(c.i) && pred(c) && ![-1, 1, -MW, MW].some(o => taken.has(c.i + o)));
    if (!c) return null;
    taken.add(c.i); map[c.i] = t; return c;
  };
  const maxD = Math.max(...walls.map(c => c.d));
  const stairs = take(c => c.d > maxD * .8, T_L5STAIRS);
  const lobby = take(c => c.d > maxD * .35 && c.d < maxD * .6, T_L5LOBBY);
  for (let k = 0; k < 2; k++) take(c => c.d > 10, T_L5ELEV);
  for (let k = 0; k < 3; k++) take(c => c.d > 15, T_L5GAP);
  for (let k = 0; k < 6; k++) take(() => true, T_L5PHONE);
  // 案内板：矢印は LOBBY のほうを指す（見る人の右手側にあれば →）
  for (let k = 0; k < 14 && lobby; k++) {
    const c = take(c => Math.hypot(c.x - lobby.x, c.y - lobby.y) > 6, T_L5SIGN);
    if (!c) break;
    const rx = c.ny, ry = -c.nx;
    cellTex.set(c.i, l5LobbySign((lobby.x - c.x) * rx + (lobby.y - c.y) * ry > 0 ? 1 : -1));
  }
  const keepPic = take(c => c.d > 12, T_L28PIC);                 // Level 28 へ続く、青い田園の絵
  if (keepPic) cellTex.set(keepPic.i, K28T.painting);
  for (let k = 0; k < 2; k++) take(c => c.d > 9, T_L5DINE);        // 「レストランコーナー」（Level 6.1η へ）
  if (l20Has('Level 178 η')) for (let k = 0; k < 2; k++) take(c => c.d > 7, T_L5FUSUMA);        // 襖（Level 178η へ）
  const paintings = [];
  for (const c of walls) if (!taken.has(c.i) && R() < .1 && ![-1, 1, -MW, MW].some(o => taken.has(c.i + o))) {
    taken.add(c.i); map[c.i] = T_L5PAINT; paintings.push(c);
  }
  // 廊下の置物（鉢植えと椅子をところどころに）
  for (const c of walls) if (!taken.has(c.i) && R() < .04) {
    const x = c.x + .5 + c.nx * .7, y = c.y + .5 + c.ny * .7;
    sprites.push(R() < .6 ? { x, y, w: .9, h: .95, tex: l5PlantSprite, r: .3 } : { x, y, w: .7, h: .62, tex: l5ChairSprite, r: .3 });
  }

  const w = createWorld({
    name: 'level5', MW, MH, map, rand: R, LR: 3, fogK: .055, eye: .5, fog: [44, 30, 16], ambient: .42, damp: 0,
    lightRadius: 4, lightPower: 1.4, wallVarRate: [.72, .9], ceilStainRate: 0,
    tex: { walls: l5WallTex, floor: l5FloorTex[0], floors: l5FloorTex, ceil: l5CeilTex, light: l5LightTex, deadLight: l5DeadLightTex,
      doors: { [T_L5RDOOR]: l5RoomDoorTex(101), [T_L5PAINT]: l5PortraitTex[1], [T_L5ELEV]: l5ElevTex, [T_L5PHONE]: l5PhoneTex, [T_L5LOBBY]: l5LobbyTex,
        [T_L5SIGN]: l5LobbySign(1), [T_L5STAIRS]: l5StairsTex, [T_L5GAP]: l5GapTex, [T_L5PILLAR]: l5PillarTex, [T_L5BDOOR]: l5BevDoorTex, [T_L5PIPE]: l5PipeWallTex, [T_L5DINE]: l5DineTex(), [T_L5FUSUMA]: r178FusumaTex(l5Wall(0)) } },
    floorVarFn: (x, y) => fv[y * MW + x],
    panelFn: (cx, cy) => grid[cy * MW + cx] ? 2 : 0,
  });
  // ボイラールームの灯りは天井に描かず、明るさだけ足す（天井はパイプのまま）
  for (let i = 0; i < n; i++) if (grid[i] === 3) w.lightGrid[i] = 0;
  w.ceilVar = cv;
  w.cellTex = cellTex; w.zone = zone; w.rdoors = rdoors; w.paintings = paintings;
  w.walls = walls.filter(c => map[c.i] === T_WALL);   // 何も掛かっていない廊下の壁（顔が浮き出る所）
  w.bev = { ...bev, cx: bcx, cy: bcy }; w.boil = boil; w.hall = hall; w.steam = steam;
  w.keepPic = keepPic; w.lobby = lobby; w.stairs = stairs; w.floorNo = floorNo;
  w.spawn = spawn;
  w.sprites = sprites; w.lounges = lounges;
  l5Furnish(w);                                                  // 家具を立体にする（js/world/level5furn.js）
  return w;
}
