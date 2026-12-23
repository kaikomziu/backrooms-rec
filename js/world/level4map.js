// ---------- Level 4（The Abandoned Office）の地形 ----------
// ・白い光が差し込む窓のある、がらんとしたオフィスの部屋がいくつもある
// ・部屋どうしは壁でへだてられていて、ドアを開けると「別の場所にある部屋」のドアから出てくる（非ユークリッド的なつながり）
// ・構造は安定していて組み変わらない。天井の蛍光灯は管が抜かれて空っぽ（明かりは窓から）
// ・ウォータークーラー・自動販売機・トイレ・更衣室・Wi-Fi ルーター・壁際の机とコンセントがある
// ・どこかの部屋にエレベーターがあり、乗ると Level 5 へ行く
// ・着いた部屋の壁に、扉の開いたエレベーターがもうひとつある。歩いて乗ると Level 110η
const T_L4DOOR = 31, T_L4WIN = 32, T_L4VEND = 33, T_L4LOCKER = 34, T_L4WC = 35, T_L4WIFI = 36, T_L4OUTLET = 37, T_L4BACK = 38, T_L4ELEV = 39;

function buildLevel4(seed) {
  const R = mulberry32(seed);
  const SX = 4, SY = 3, SW = 24, SH = 20;
  const MW = SX * SW + 2, MH = SY * SH + 2, n = MW * MH;
  const map = new Uint8Array(n).fill(T_WALL);
  const ri = (a, b) => a + ((R() * (b - a + 1)) | 0);

  // ---- 部屋（区画ごとに 1 つ。いくつかの区画は空ける）----
  const slots = [];
  for (let j = 0; j < SY; j++) for (let i = 0; i < SX; i++) slots.push([i, j]);
  for (let k = slots.length - 1; k > 0; k--) { const t = (R() * (k + 1)) | 0; [slots[k], slots[t]] = [slots[t], slots[k]]; }
  const rooms = slots.slice(0, 9).map(([i, j], k) => {
    const w = ri(12, SW - 5), h = ri(9, SH - 5);
    const x0 = 1 + i * SW + ri(2, SW - w - 2), y0 = 1 + j * SH + ri(2, SH - h - 2);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) map[y * MW + x] = 0;
    return { k, x0, y0, x1: x0 + w - 1, y1: y0 + h - 1, w, h };
  });

  // 壁の辺（内側から見た向き）: side 0=北 1=南 2=西 3=東。normal は壁から部屋の中への向き
  const sideCells = (r, s) => {
    const out = [];
    if (s < 2) for (let x = r.x0 + 1; x < r.x1; x++) out.push([x, s === 0 ? r.y0 - 1 : r.y1 + 1]);
    else for (let y = r.y0 + 1; y < r.y1; y++) out.push([s === 2 ? r.x0 - 1 : r.x1 + 1, y]);
    return out;
  };
  const NORMAL = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  const used = new Uint8Array(n);
  const free = (x, y) => map[y * MW + x] === T_WALL && !used[y * MW + x] && !used[y * MW + x - 1] && !used[y * MW + x + 1] && !used[(y - 1) * MW + x] && !used[(y + 1) * MW + x];

  // ---- 窓（1 辺か、となり合う 2 辺）----
  for (const r of rooms) {
    const s0 = ri(0, 3);
    r.winSides = [s0];
    if (R() < .45) r.winSides.push(s0 < 2 ? ri(2, 3) : ri(0, 1));
    for (const s of r.winSides) sideCells(r, s).forEach(([x, y], t) => { if (t % 3 !== 2) { map[y * MW + x] = T_L4WIN; used[y * MW + x] = 1; } });
    r.otherSides = [0, 1, 2, 3].filter(s => !r.winSides.includes(s));
  }
  // 壁の空いている所を 1 つ選ぶ（窓のない辺から）
  const pickWall = r => {
    for (let t = 0; t < 80; t++) {
      const s = r.otherSides[(R() * r.otherSides.length) | 0], cells = sideCells(r, s), [x, y] = cells[(R() * cells.length) | 0];
      if (free(x, y)) { used[y * MW + x] = 1; return { i: y * MW + x, x, y, nx: NORMAL[s][0], ny: NORMAL[s][1] }; }
    }
    return null;
  };

  // ---- ドア：部屋どうしを結ぶ（全部の部屋にたどり着けるように木を作り、輪を少し足す）----
  const doors = new Map(), pairs = [];
  for (let k = 1; k < rooms.length; k++) pairs.push([ri(0, k - 1), k]);
  for (let t = 0; t < 4; t++) { const a = ri(0, rooms.length - 1), b = ri(0, rooms.length - 1); if (a !== b) pairs.push([a, b]); }
  const cellTex = new Map();
  for (const [a, b] of pairs) {
    const da = pickWall(rooms[a]), db = pickWall(rooms[b]);
    if (!da || !db) continue;
    map[da.i] = map[db.i] = T_L4DOOR;
    doors.set(da.i, { ...da, to: db, room: a }); doors.set(db.i, { ...db, to: da, room: b });
  }
  // 着いた場所：最初の部屋。背中は今くぐってきた非常口の扉（こちらからは開かない）
  const back = pickWall(rooms[0]);
  map[back.i] = T_L4BACK;
  // 奥の部屋のどこかに、エレベーター（先は Level 5）
  const elev = pickWall(rooms[rooms.length - 1]);
  if (elev) map[elev.i] = T_L4ELEV;

  // ---- 設備 ----
  const sprites = [], extra = new Map();
  const place = (r, t, tex) => { const d = pickWall(r); if (d) { map[d.i] = t; if (tex) cellTex.set(d.i, tex); } return d; };
  // トイレ（個室が並ぶ部屋）と更衣室（ロッカーが並ぶ部屋）。入口の扉に札
  const wcRoom = rooms[1 + ((R() * (rooms.length - 1)) | 0)];
  let lockRoom = rooms[1 + ((R() * (rooms.length - 1)) | 0)];
  if (lockRoom === wcRoom) lockRoom = rooms[(wcRoom.k % (rooms.length - 1)) + 1];
  for (let t = 0; t < 3; t++) place(wcRoom, T_L4WC);
  for (let t = 0; t < 4; t++) place(lockRoom, T_L4LOCKER);
  for (const [i, d] of doors) {
    if (d.to.i && doors.get(d.to.i).room === wcRoom.k) cellTex.set(i, l4DoorWcTex);
    if (d.to.i && doors.get(d.to.i).room === lockRoom.k) cellTex.set(i, l4DoorLockerTex);
  }
  wcRoom.label = 'WC'; lockRoom.label = '更衣室';
  rooms.forEach((r, k) => {
    if (r !== wcRoom && r !== lockRoom && R() < .45) place(r, T_L4VEND);
    if (R() < .6) place(r, T_L4WIFI);
    // 壁際の机（そばの壁にコンセント）
    if (R() < .4) {
      const d = place(r, T_L4OUTLET);
      // 机はコンセントの隣（コンセントの前は空けておく）
      if (d) sprites.push({ x: d.x + .5 - d.ny + d.nx * .75, y: d.y + .5 + d.nx + d.ny * .75, w: 1.2, h: .55, tex: l4DeskSprite, r: .35, use: 'desk' });
    }
    // ウォータークーラー（部屋の隅）
    if (r !== wcRoom && R() < .55) {
      const cx = R() < .5 ? r.x0 + .55 : r.x1 + .45, cy = R() < .5 ? r.y0 + .55 : r.y1 + .45;
      sprites.push({ x: cx, y: cy, w: .55, h: .62, tex: l4CoolerSprite, r: .25, use: 'cooler' });
    }
    // 広い部屋には柱
    for (let y = r.y0 + 4; y <= r.y1 - 4; y += 6) for (let x = r.x0 + 4; x <= r.x1 - 4; x += 6) map[y * MW + x] = T_WALL;
  });
  // 扉の開いたエレベーター（Level 110η）：最初の部屋の壁を 1 マスくり抜いて、かごを置く。歩いて乗れる
  const boxes = [];
  let elev110 = null;
  for (const r of rooms) {
    const d = pickWall(r);
    if (!d) continue;
    map[d.i] = 0;
    elev110 = l110Cabin(boxes, [d.x + .5 + d.nx * .5, d.y + .5 + d.ny * .5], [d.nx, d.ny], false);
    break;
  }
  // Wi-Fi の名前は毎回ばらばら
  const ssids = ['FRONTROOMS_GUEST', 'Office-5G', 'linksys', 'HOME-2E41', 'NETGEAR_old', 'みんなのWiFi', 'aterm-c03f', '0000docomo'];

  // ---- 照明：窓ぎわが白く明るい。天井の灯具は空っぽ ----
  const grid = new Uint8Array(n);
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const i = y * MW + x;
    if (map[i]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => map[(y + dy) * MW + x + dx] === T_L4WIN)) grid[i] = 2;
  }
  for (const r of rooms) for (let y = r.y0 + 1; y < r.y1; y += 3) for (let x = r.x0 + 2; x < r.x1; x += 4) if (!grid[y * MW + x] && !map[y * MW + x]) grid[y * MW + x] = 1;

  const w = createWorld({
    name: 'level4', MW, MH, map, rand: R, LR: 3, fogK: .03, eye: .5, fog: [214, 216, 218], ambient: .95, damp: 0,
    lightRadius: 8, lightPower: 2.6, wallVarRate: [.8, .9], ceilStainRate: 0,
    tex: { walls: l4WallTex, floor: l4FloorTex[0], floors: l4FloorTex, ceil: l4CeilTex, light: [l4LightTex][0], deadLight: l4EmptyFixtureTex,
      doors: { [T_L4DOOR]: l4DoorTex, [T_L4WIN]: l4WinTex, [T_L4VEND]: l4VendTex, [T_L4LOCKER]: l4LockerTex, [T_L4WC]: l4WcTex,
        [T_L4WIFI]: l4WifiTex, [T_L4OUTLET]: l4OutletTex, [T_L4BACK]: l3ExitOpenTex, [T_L4ELEV]: l5ElevTex } },
    floorVarFn: (x, y) => Math.sin(x * 1.7 + y * 2.3 + seed % 7) > .985 ? 1 : 0,
    panelFn: (cx, cy) => grid[cy * MW + cx],
  });
  w.cellTex = cellTex;
  w.doors = doors; w.rooms = rooms;
  w.ssid = ssids[seed % ssids.length];
  w.windows = []; for (let i = 0; i < n; i++) if (map[i] === T_L4WIN) w.windows.push(i);
  w.spawn = { x: back.x + .5 + back.nx * 1.2, y: back.y + .5 + back.ny * 1.2, a: Math.atan2(back.ny, back.nx) };
  w.sprites = sprites;
  w.boxes = boxes; w.elev110 = elev110;
  if (elev110) w.blockFn = (x, y) => { const [lx, ly] = elev110.toLocal(x, y); return Math.abs(lx) < .5 && ly > -.16 && l110Blocked(lx, ly, true); };
  if (typeof l20PlaceDoor === 'function') l20PlaceDoor(w, T_20METRO, l20MetroDoorTex, seed, 10, 90);   // 地下鉄のロゴの扉（Level 20η へ）
  return w;
}
