// ---------- Level 0.2（Remodeled Mess：改装された惨状）の地形 ----------
// ・Level 0 を誰かが改装しかけて、そのまま放り出したような場所。白い塗り壁にえんじ色の帯、赤茶のカーペット
// ・広い床に白い間仕切りが勝手な向きに立ち、ところどころは石膏ボードのまま・骨組みがむき出し・昔の黄色い壁紙が残る
// ・脚立・ペンキ缶・石膏ボードの束が置きっぱなし。開けても壁しかない扉がある
// ・着いた所の白い扉から Level 0 に戻れる
const T_L02BACK = 52, T_L02FAKE = 53;

function buildLevel02(seed) {
  const R = mulberry32(seed);
  const MW = 64, MH = 64, B = 8, n = MW * MH;
  const ri = (a, b) => a + ((R() * (b - a + 1)) | 0);
  let map, dist, rooms;
  const set = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = T_WALL; };
  const seg = (x, y, len, horiz) => { for (let k = 0; k < len; k++) horiz ? set(x + k, y) : set(x, y + k); };
  // 帰りの扉：西の外周の真ん中あたり
  const by = 28 + ri(0, 8), sx = 1, sy = by;

  for (let tries = 0; ; tries++) {
    map = new Uint8Array(n); rooms = [];
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
    for (let bj = 0; bj < MH / B; bj++) for (let bi = 0; bi < MW / B; bi++) {
      const x0 = bi * B, y0 = bj * B, t = R();
      if (t < .4) {                          // 広い床に、間仕切りが勝手な向きで立っている
        for (let k = 0; k < 3; k++) {
          const x = x0 + ri(1, B - 2), y = y0 + ri(1, B - 2), len = ri(2, 5), h = R() < .5;
          seg(x, y, len, h);
          if (R() < .4) seg(h ? x + len - 1 : x, h ? y : y + len - 1, ri(2, 3), !h);   // L 字
        }
      } else if (t < .7) {                   // 部屋（入口は 1〜2 か所。壁の一部が取り払われていることも）
        const ax = x0 + 1, ay = y0 + 1, bx = x0 + B - 2, byy = y0 + B - 2;
        seg(ax, ay, bx - ax + 1, true); seg(ax, byy, bx - ax + 1, true); seg(ax, ay, byy - ay + 1, false); seg(bx, ay, byy - ay + 1, false);
        rooms.push({ ax, ay, bx, by: byy });
        const gaps = ri(1, 2) + (R() < .3 ? 1 : 0);
        for (let k = 0; k < gaps; k++) {
          const side = ri(0, 3), p = ri(1, B - 4), wide = R() < .35 ? 2 : 1;
          for (let q = 0; q < wide; q++) {
            const [x, y] = [[ax + p + q, ay], [ax + p + q, byy], [ax, ay + p + q], [bx, ay + p + q]][side];
            map[y * MW + x] = 0;
          }
        }
      } else if (t < .85) {                  // 柱だけが残った、取り壊しの途中
        for (let y = y0 + 1; y < y0 + B; y += 3) for (let x = x0 + 1; x < x0 + B; x += 3) if (R() < .7) set(x, y);
      } else {                               // 細い廊下が折れ曲がる
        const h = R() < .5;
        for (let k = 1; k < B; k += 3) seg(h ? x0 : x0 + k, h ? y0 + k : y0, B - ri(1, 3), h);
      }
    }
    for (let y = sy - 2; y <= sy + 2; y++) for (let x = 1; x <= 4; x++) map[y * MW + x] = 0;
    dist = bfs({ MW, MH, map }, sx + 1, sy);
    let reach = 0, open = 0;
    for (let i = 0; i < n; i++) { if (!map[i]) open++; if (dist[i] >= 0) reach++; }
    if (reach > open * .85 || tries > 20) break;
  }
  // たどり着けない隙間は埋める
  for (let i = 0; i < n; i++) if (!map[i] && dist[i] < 0) map[i] = T_WALL;
  map[sy * MW] = T_L02BACK;

  // ---- ひと部屋だけ、凍りついている（壁に霜、床に雪、真ん中にラジオ。ラジオの先が Level 0.3）----
  let ice = null, best = -1;
  for (const r of rooms) {
    const c = (r.ay + 3) * MW + r.ax + 3;
    if (r.bx - r.ax < 5 || map[c] || dist[c] < 0 || r.ax <= 1) continue;
    if (dist[c] > best) { best = dist[c]; ice = r; }
  }
  const inIce = (x, y) => ice && x >= ice.ax && x <= ice.bx && y >= ice.ay && y <= ice.by;
  if (ice) for (let y = ice.ay + 1; y < ice.by; y++) for (let x = ice.ax + 1; x < ice.bx; x++) if (map[y * MW + x] === T_WALL) map[y * MW + x] = 0;

  // ---- 壁の見た目：剥がしかけ・骨組み（cellTex で上書き）。開けても壁しかない扉 ----
  const cellTex = new Map();
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const facesOpen = i => { const x = i % MW, y = (i / MW) | 0; return N4.find(([dx, dy]) => !map[(y + dy) * MW + x + dx] && dist[(y + dy) * MW + x + dx] >= 0); };
  const wallCells = [];
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) if (map[y * MW + x] === T_WALL && facesOpen(y * MW + x)) wallCells.push(y * MW + x);
  const iceWalls = new Set();
  for (const i of wallCells) {
    if (inIce(i % MW, (i / MW) | 0)) { cellTex.set(i, l02IceWallTex); iceWalls.add(i); continue; }
    const r = R();
    if (r < .1) cellTex.set(i, l02WallTex[3]); else if (r < .15) cellTex.set(i, l02WallTex[4]);
  }
  const fakes = new Set();
  for (let k = 0; k < 10; k++) {
    const i = wallCells[(R() * wallCells.length) | 0];
    if (cellTex.has(i) || fakes.has(i) || iceWalls.has(i)) continue;
    map[i] = T_L02FAKE; fakes.add(i);
  }

  // ---- 置きっぱなしの道具 ----
  const sprites = [];
  const PROPS = [[l02LadderSprite, .7, .75, .3], [l02CansSprite, .45, .3, .2], [l02BoardsSprite, .9, .45, .35], [l02WorkLightSprite, .45, .55, .15]];
  const freeCell = () => {
    for (let t = 0; t < 60; t++) {
      const x = ri(2, MW - 3), y = ri(2, MH - 3), i = y * MW + x;
      if (map[i] || dist[i] < 0 || Math.abs(x - sx) + Math.abs(y - sy) < 6 || inIce(x, y)) continue;
      if (sprites.some(s => Math.hypot(s.x - x - .5, s.y - y - .5) < 2)) continue;
      return [x, y];
    }
    return null;
  };
  for (let k = 0; k < 34; k++) {
    const c = freeCell();
    if (!c) continue;
    const [tex, w, h, r] = PROPS[k % PROPS.length];
    sprites.push({ x: c[0] + .3 + R() * .4, y: c[1] + .3 + R() * .4, w, h, tex, r });
  }

  if (ice) {
    const cx = (ice.ax + ice.bx) / 2 + .5, cy = (ice.ay + ice.by) / 2 + .5;
    sprites.push({ x: cx, y: cy, w: .5, h: .42, tex: l02RadioSprite, r: .2, use: 'l02radio' });
    for (const [ox, oy] of [[-1.6, -1.4], [1.5, 1.2], [-1.3, 1.5], [1.6, -1.1]]) sprites.push({ x: cx + ox, y: cy + oy, w: .7 + R() * .4, h: .35, tex: l03IceSprite, r: .25 });
    sprites.push({ x: cx + .4, y: cy - .9, w: 1, h: 1, tex: l03IcicleSprite, r: 0, noShadow: true });
  }

  // ---- 照明：細長い蛍光灯が整然と並ぶ（ところどころ切れている）----
  const grid = new Uint8Array(n);
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++)
    if (x % 3 === 1 && y % 2 === 1) grid[y * MW + x] = R() < .9 ? 2 : 1;

  const w = createWorld({
    name: 'level02', MW, MH, map, rand: R, LR: 3, fogK: .05, eye: .5, fog: [112, 108, 100], ambient: .5,
    lightRadius: 5, lightPower: 1.8, wallVarRate: [.72, .86], ceilStainRate: .06,
    tex: { walls: [l02WallTex[0], l02WallTex[1], l02WallTex[2]], floor: l02FloorTex[0], floors: l02FloorTex, ceil: [l02CeilTex, l02CeilOpenTex],
      light: l02LightTex, deadLight: l02DeadLightTex,
      doors: { [T_L02BACK]: l02DoorTex, [T_L02FAKE]: l02FakeDoorTex } },
    floorVarFn: (x, y) => { if (inIce(x, y)) return 3; const v = Math.sin(x * .37 + seed % 11) * Math.sin(y * .41 + seed % 7); return v > .9 ? 1 : v < -.96 ? 2 : 0; },
    panelFn: (cx, cy) => grid[cy * MW + cx],
  });
  w.cellTex = cellTex;
  w.fakes = fakes;
  w.ice = ice; w.iceWalls = iceWalls;
  w.sprites = sprites;
  w.back = { x: 0, y: sy };
  w.spawn = { x: 1.6, y: sy + .5, a: 0 };
  return w;
}
