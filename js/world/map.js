// ---------- ワールド（マップ・照明・テクスチャ・置物の組） ----------
// map の値：0 = 通路 / 1 = 壁 / 2 = 下り階段 / 3 = Manila Room の入口 / 4 = Level 0 への出入口
//           5 = 倉庫の棚（ただの壁） / 6 = Level 2 への扉
//           7 = 鉄の扉（開けられる） / 8・9 = 紺色の扉 A・B / 10 = エレベーター / 11 = 上り階段
//           12 = The Hub の茶色い扉（番号つき） / 13 = The Hub の黒い扉
const T_WALL = 1, T_STAIRS = 2, T_MANILA = 3, T_EXIT = 4, T_SHELF = 5, T_L2DOOR = 6;
const T_STEELDOOR = 7, T_DOOR_A = 8, T_DOOR_B = 9, T_ELEVATOR = 10, T_STAIRWELL = 11, T_HUBDOOR = 12, T_BLACKDOOR = 13;
const T_L02DOOR = 51; // Level 0 の端の改装された区画にある白い扉（先は Level 0.2）
const TRIGGERS = new Set([T_STAIRS, T_MANILA, T_EXIT, T_L2DOOR]); // 触れると何かが起きる壁
// floor の値：0 = 普通 / 1 = 穴
const F_CRACK = 2;   // 踏み割った床（Level 0。thevoid.js）
const F_HOLE = 1;

let world = null; // 今いるワールド

function solidIn(w, x, y) {
  if (w.open) return x < 0 || y < 0 || x >= w.MW || y >= w.MH;   // マス目の壁が無い階層（Level 9）。当たり判定は blockFn だけ
  if (x < 0 || y < 0 || x >= w.MW || y >= w.MH) return true;
  return w.map[(y | 0) * w.MW + (x | 0)] !== 0;
}
const solid = (x, y) => solidIn(world, x, y);
const cellAt = (w, x, y) => (x < 0 || y < 0 || x >= w.MW || y >= w.MH) ? T_WALL : w.map[(y | 0) * w.MW + (x | 0)];

// 壁の境界線（横 MH+1 本・縦 MW+1 本）ごとに壁の種類を決める。pick() → 種類番号
function makeLineVar(w, pick) {
  const lv = { h: new Uint8Array(w.MH + 1), v: new Uint8Array(w.MW + 1), seenH: new Float32Array(w.MH + 1), seenV: new Float32Array(w.MW + 1) };
  for (let i = 0; i <= w.MH; i++) lv.h[i] = pick();
  for (let i = 0; i <= w.MW; i++) lv.v[i] = pick();
  w.lineVar = lv;
  return lv;
}

// panelFn(cx, cy) → 0:照明なし 1:消えた照明 2:点灯中
function createWorld(o) {
  const R = o.rand || rnd;
  // eye：目の高さ（低いほど天井が高く見える） / fog：遠くが沈んでいく色
  const w = Object.assign({ sprites: [], LR: 6, fogK: .06, wallVarRate: [.6, .85], ceilStainRate: .12, eye: .5, fog: [26, 22, 11] }, o);
  const n = w.MW * w.MH;
  w.floor = w.floor || new Uint8Array(n);
  w.floorVar = new Uint8Array(n);
  if (w.floorVarFn) for (let i = 0; i < n; i++) w.floorVar[i] = w.floorVarFn(i % w.MW, (i / w.MW) | 0);
  w.wallVar = new Uint8Array(n); w.ceilVar = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const r = R();
    w.wallVar[i] = r < w.wallVarRate[0] ? 0 : r < w.wallVarRate[1] ? 1 : 2;
    w.ceilVar[i] = R() < w.ceilStainRate ? 1 : 0;
  }
  w.lightGrid = new Uint8Array(n);
  for (let cy = 0; cy < w.MH; cy++) for (let cx = 0; cx < w.MW; cx++)
    if (!w.map[cy * w.MW + cx]) w.lightGrid[cy * w.MW + cx] = w.panelFn(cx, cy);
  bakeLight(w);
  return w;
}

// 幅優先探索で、各マスへの歩数を求める（-1 = 行けない）
function bfs(w, sx, sy) {
  const { MW, MH, map } = w;
  const dist = new Int32Array(MW * MH).fill(-1);
  const q = new Int32Array(MW * MH);
  let h = 0, t = 0;
  const s = sy * MW + sx;
  if (map[s]) return dist;
  dist[s] = 0; q[t++] = s;
  while (h < t) {
    const i = q[h++], x = i % MW, y = (i / MW) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
      const j = ny * MW + nx;
      if (map[j] || dist[j] >= 0) continue;
      dist[j] = dist[i] + 1; q[t++] = j;
    }
  }
  return dist;
}

const lightPattern = (cx, cy) => ((cx % 3) + 3) % 3 === 1 && ((cy % 2) + 2) % 2 === 1;
// floors / ceil / lights の 1・2 番は、端の改装された区画（Level 0.2 のような見た目）用
// floors / ceil / lights の 3 番は、青い光に包まれた部屋（Level 1005η への入口）用
const level0Tex = { walls: wallTex, floor: floorTex, floors: [floorTex, l02FloorTex[0], l02FloorTex[1], l0BlueFloorTex],
  ceil: [...ceilTex, l02CeilTex, l0BlueCeilTex], light: lightTex, deadLight: deadLightTex,
  lights: [lightTex, lightTex, l02LightTex, l0BlueLightTex], deadLights: [deadLightTex, deadLightTex, l02DeadLightTex, deadLightTex],
  doors: { [T_STAIRS]: stairDoorTex, [T_MANILA]: manilaDoorTex, [T_L02DOOR]: l02DoorTex } };

// ---------- タイトル背景用の小さな Level 0 ----------
function buildTitleWorld() {
  const MW = 40, MH = 40, map = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
    if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = 1;
  for (let i = 0; i < 150; i++) {
    const x = 2 + (rnd() * (MW - 4)) | 0, y = 2 + (rnd() * (MH - 4)) | 0;
    const len = 2 + (rnd() * 6) | 0, horiz = rnd() < .5;
    for (let k = 0; k < len; k++) {
      const xx = horiz ? x + k : x, yy = horiz ? y : y + k;
      if (xx > 0 && yy > 0 && xx < MW - 1 && yy < MH - 1) map[yy * MW + xx] = 1;
    }
  }
  for (let i = 0; i < 60; i++) map[(2 + (rnd() * (MH - 4)) | 0) * MW + (2 + (rnd() * (MW - 4)) | 0)] = 1;
  for (let y = 18; y <= 22; y++) for (let x = 18; x <= 22; x++) map[y * MW + x] = 0;
  return createWorld({ name: 'title', MW, MH, map, tex: level0Tex, panelFn: (cx, cy) => lightPattern(cx, cy) ? 2 : 0 });
}

// ---------- 本編の Level 0（広い。5 分歩けば出口が見つかるかもしれない程度） ----------
function buildLevel0(seed) {
  const R = mulberry32(seed);
  const MW = 72, MH = 72, n = MW * MH, B = 9;
  const sx = 36, sy = 36;
  let map, dist;
  const set = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = 1; };
  const clr = (x, y) => { if (x > 0 && y > 0 && x < MW - 1 && y < MH - 1) map[y * MW + x] = 0; };
  const seg = (x, y, len, horiz) => { for (let k = 0; k < len; k++) horiz ? set(x + k, y) : set(x, y + k); };

  for (let tries = 0; ; tries++) {
    map = new Uint8Array(n);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
      if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = 1;
    // 9x9 の区画ごとに雰囲気を変える
    for (let by = 0; by < MH / B; by++) for (let bx = 0; bx < MW / B; bx++) {
      const x0 = bx * B, y0 = by * B, t = R();
      if (t < .25) {                       // 柱の並ぶ広間
        for (let y = y0; y < y0 + B; y++) for (let x = x0; x < x0 + B; x++)
          if (x % 3 === 1 && y % 3 === 1 && R() < .85) set(x, y);
      } else if (t < .6) {                 // 壁の切れ端が散らばる
        for (let k = 0; k < 9; k++) seg(x0 + (R() * B | 0), y0 + (R() * B | 0), 2 + (R() * 5 | 0), R() < .5);
      } else if (t < .85) {                // 入口つきの部屋
        const ax = x0 + 1, ay = y0 + 1, bx2 = x0 + B - 2, by2 = y0 + B - 2;
        seg(ax, ay, bx2 - ax + 1, true); seg(ax, by2, bx2 - ax + 1, true);
        seg(ax, ay, by2 - ay + 1, false); seg(bx2, ay, by2 - ay + 1, false);
        const doors = 2 + (R() * 2 | 0);
        for (let k = 0; k < doors; k++) {
          const side = R() * 4 | 0, p = 2 + (R() * (B - 5) | 0), wide = R() < .4;
          for (let q = 0; q <= (wide ? 1 : 0); q++) {
            if (side === 0) clr(ax + p + q, ay); else if (side === 1) clr(ax + p + q, by2);
            else if (side === 2) clr(ax, ay + p + q); else clr(bx2, ay + p + q);
          }
        }
        if (R() < .5) set(x0 + 4, y0 + 4);
      } else {                             // 細い通路が入り組む区画
        for (let y = y0; y < y0 + B; y += 2) for (let x = x0; x < x0 + B; x += 2) {
          set(x, y);
          if (R() < .6) R() < .5 ? set(x + 1, y) : set(x, y + 1);
        }
      }
    }
    for (let k = 0; k < 120; k++) set(1 + (R() * (MW - 2) | 0), 1 + (R() * (MH - 2) | 0));
    for (let y = sy - 2; y <= sy + 2; y++) for (let x = sx - 2; x <= sx + 2; x++) map[y * MW + x] = 0;
    dist = bfs({ MW, MH, map }, sx, sy);
    let reach = 0; for (let i = 0; i < n; i++) if (dist[i] >= 0) reach++;
    if (reach > n * .5 || tries > 20) break;
  }

  // ---- 端の区画のひとつが、Level 0.2 のように改装されている（白い壁・赤茶のカーペット）。その奥の白い扉の先が Level 0.2 ----
  const NB = MW / B, zcands = [];
  for (let by = 0; by < NB; by++) for (let bx = 0; bx < NB; bx++) {
    if (bx && by && bx !== NB - 1 && by !== NB - 1) continue;
    let reach = 0, dsum = 0;
    for (let y = by * B; y < by * B + B; y++) for (let x = bx * B; x < bx * B + B; x++) { const d = dist[y * MW + x]; if (d >= 0) { reach++; dsum += d; } }
    if (reach >= 10) zcands.push({ bx, by, score: dsum / reach + R() * 12 });
  }
  zcands.sort((a, b) => b.score - a.score);
  const zc = zcands[0];
  const zone = { x0: zc.bx * B, y0: zc.by * B, x1: zc.bx * B + B - 1, y1: zc.by * B + B - 1 };
  const inZone = (x, y) => x >= zone.x0 && x <= zone.x1 && y >= zone.y0 && y <= zone.y1;
  // 中を片づけて、白い間仕切りを何枚か立てる
  for (let y = zone.y0; y <= zone.y1; y++) for (let x = zone.x0; x <= zone.x1; x++) clr(x, y);
  // 扉は外周の壁に（角の区画なら、どちらかの辺）
  const sides = [];
  if (zc.bx === 0) sides.push([0, zone.y0 + 4, 1, 0]);
  if (zc.bx === NB - 1) sides.push([MW - 1, zone.y0 + 4, -1, 0]);
  if (zc.by === 0) sides.push([zone.x0 + 4, 0, 0, 1]);
  if (zc.by === NB - 1) sides.push([zone.x0 + 4, MH - 1, 0, -1]);
  const [ddx, ddy, dnx, dny] = sides[(R() * sides.length) | 0];
  map[ddy * MW + ddx] = T_L02DOOR;
  zone.door = { x: ddx, y: ddy, nx: dnx, ny: dny };
  const parts = [];
  for (let k = 0; k < 4; k++) {
    const horiz = R() < .5, len = 2 + (R() * 3 | 0);
    const x = zone.x0 + 1 + (R() * (B - 3) | 0), y = zone.y0 + 1 + (R() * (B - 3) | 0);
    for (let q = 0; q < len; q++) {
      const xx = horiz ? x + q : x, yy = horiz ? y : y + q;
      if (!inZone(xx, yy) || Math.abs(xx - ddx - dnx) + Math.abs(yy - ddy - dny) < 3) continue;   // 扉の前は空ける
      if (xx > 0 && yy > 0 && xx < MW - 1 && yy < MH - 1 && !map[yy * MW + xx]) { map[yy * MW + xx] = T_WALL; parts.push(yy * MW + xx); }
    }
  }
  dist = bfs({ MW, MH, map }, sx, sy);
  if (dist[(ddy + dny) * MW + ddx + dnx] < 0) { for (const i of parts) map[i] = 0; dist = bfs({ MW, MH, map }, sx, sy); }
  // 区画の壁（となりの区画との境の壁も）は白い塗り壁に。ところどころ剥がしかけで、下から昔の黄色い壁紙が見える
  const cellTex = new Map();
  for (let y = zone.y0 - 1; y <= zone.y1 + 1; y++) for (let x = zone.x0 - 1; x <= zone.x1 + 1; x++) {
    if (x < 0 || y < 0 || x >= MW || y >= MH || map[y * MW + x] !== T_WALL) continue;
    const edge = !inZone(x, y), r = R();
    cellTex.set(y * MW + x, l02WallTex[edge ? (r < .5 ? 3 : 0) : r < .55 ? 0 : r < .72 ? 1 : r < .87 ? 3 : 2]);
  }

  // ---- 出口（下り階段 2 つ・穴 2 つ）を、スタートから遠い所に置く ----
  const floor = new Uint8Array(n);
  let maxD = 0; for (let i = 0; i < n; i++) maxD = Math.max(maxD, dist[i]);
  const far = [];
  for (let i = 0; i < n; i++) if (dist[i] > maxD * .55 && !inZone(i % MW, (i / MW) | 0)) far.push(i);
  for (let i = far.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [far[i], far[j]] = [far[j], far[i]]; }
  const exits = [];
  const farEnough = i => exits.every(e => Math.hypot(e.x - i % MW, e.y - ((i / MW) | 0)) > 18);
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const i of far) {
    if (exits.length >= 4) break;
    if (!farEnough(i)) continue;
    const x = i % MW, y = (i / MW) | 0;
    if (exits.filter(e => e.type === 'pit').length < 2) {
      floor[i] = F_HOLE;
      exits.push({ type: 'pit', x, y });
      continue;
    }
    // 階段：入口の手前（1 マス）だけ開け、残りの隣は壁で囲う
    const ap = N4.map(([dx, dy]) => [x + dx, y + dy]).find(([ax, ay]) => dist[ay * MW + ax] === dist[i] - 1);
    if (!ap) continue;
    const changed = [];
    map[i] = T_STAIRS;
    for (const [dx, dy] of N4) {
      const nx = x + dx, ny = y + dy, j = ny * MW + nx;
      if (nx === ap[0] && ny === ap[1]) continue;
      if (!map[j]) { map[j] = T_WALL; changed.push(j); }
    }
    const d2 = bfs({ MW, MH, map }, sx, sy);
    const ok = d2[ap[1] * MW + ap[0]] >= 0 && exits.every(e => e.type !== 'pit' || d2[e.y * MW + e.x] >= 0);
    if (!ok) { map[i] = 0; for (const j of changed) map[j] = 0; continue; }
    exits.push({ type: 'stairs', x, y, ax: ap[0], ay: ap[1] });
  }

  // ---- 照明：区画によっては半分以上消えている ----
  const darkBlock = new Uint8Array((MW / B) * (MH / B)).map(() => R() < .14 ? 1 : 0);
  const panel = new Uint8Array(n);
  for (let cy = 0; cy < MH; cy++) for (let cx = 0; cx < MW; cx++) {
    if (!lightPattern(cx, cy)) continue;
    const dark = darkBlock[((cy / B) | 0) * (MW / B) + ((cx / B) | 0)];
    panel[cy * MW + cx] = R() < (dark ? .3 : .93) ? 2 : 1;
  }
  for (let cy = zone.y0; cy <= zone.y1; cy++) for (let cx = zone.x0; cx <= zone.x1; cx++)   // 改装区画は明るい
    panel[cy * MW + cx] = (cx - zone.x0) % 3 === 1 && (cy - zone.y0) % 2 === 1 ? 2 : 0;

  // ---- 青い光に包まれた部屋（区画ひとつ）。ここで目を閉じると Level 1005η へ ----
  let blue = null;
  {
    const NB2 = MW / B, bc = [];
    for (let by = 1; by < NB2 - 1; by++) for (let bx = 1; bx < NB2 - 1; bx++) {
      if (bx === zc.bx && by === zc.by) continue;
      const x0 = bx * B, y0 = by * B;
      if (exits.some(e => e.x >= x0 - 1 && e.x <= x0 + B && e.y >= y0 - 1 && e.y <= y0 + B)) continue;
      let reach = 0, dsum = 0;
      for (let y = y0; y < y0 + B; y++) for (let x = x0; x < x0 + B; x++) { const d = dist[y * MW + x]; if (d >= 0) { reach++; dsum += d; } }
      if (reach < 18 || Math.abs(bx * B + 4 - sx) + Math.abs(by * B + 4 - sy) < 18) continue;
      bc.push({ bx, by, score: R() });
    }
    bc.sort((a, b) => b.score - a.score);
    if (bc.length) {
      const b = bc[0];
      blue = { x0: b.bx * B, y0: b.by * B, x1: b.bx * B + B - 1, y1: b.by * B + B - 1 };
      for (let cy = blue.y0; cy <= blue.y1; cy++) for (let cx = blue.x0; cx <= blue.x1; cx++) {
        if (lightPattern(cx, cy)) panel[cy * MW + cx] = 2;
      }
      for (let y = blue.y0 - 1; y <= blue.y1 + 1; y++) for (let x = blue.x0 - 1; x <= blue.x1 + 1; x++) {
        const i = y * MW + x;
        if (x < 0 || y < 0 || x >= MW || y >= MH || map[i] !== T_WALL || cellTex.has(i)) continue;
        cellTex.set(i, l0BlueWallTex[(x + y) % 3]);
      }
    }
  }
  const inBlue = (x, y) => blue && x >= blue.x0 && x <= blue.x1 && y >= blue.y0 && y <= blue.y1;

  // ---- 白いパネルの通路の口（Level 8η へ。js/world/l0tunnel.js） ----
  const keep = [[ddx + dnx, ddy + dny], ...exits.map(e => e.type === 'pit' ? [e.x, e.y] : [e.ax, e.ay])], near = (b, x, y, m) => b && x >= b.x0 - m && x <= b.x1 + m && y >= b.y0 - m && y <= b.y1 + m;
  if (blue) for (let y = blue.y0, k = 0; y <= blue.y1 && !k; y++) for (let x = blue.x0; x <= blue.x1; x++) if (dist[y * MW + x] >= 0) { keep.push([x, y]); k = 1; break; }
  const tun = l0TunPlace(map, MW, MH, sx, sy, seed, keep, (x, y) => near(zone, x, y, 1) || near(blue, x, y, 1) || exits.some(e => Math.abs(e.x - x) < 3 && Math.abs(e.y - y) < 3));
  if (tun) { for (const i of tun.walls) if (!cellTex.has(i)) cellTex.set(i, wallTex[0]); for (const i of tun.cells) panel[i] = 2; }

  // 最初に向く方向：いちばん開けている方
  let bestA = 0, bestD = 0;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4;
    let d = 0; while (d < 20 && !map[((sy + .5 + Math.sin(a) * d) | 0) * MW + ((sx + .5 + Math.cos(a) * d) | 0)]) d += .2;
    if (d > bestD) { bestD = d; bestA = a; }
  }

  const w = createWorld({ name: 'level0', MW, MH, map, floor, rand: R, tex: level0Tex, LR: 4,
    floorVarFn: (x, y) => inZone(x, y) ? (Math.sin(x * 2.1 + y * 1.3 + seed % 5) > .93 ? 2 : 1) : inBlue(x, y) ? 3 : 0,
    panelFn: (cx, cy) => panel[cy * MW + cx] });
  for (let y = zone.y0; y <= zone.y1; y++) for (let x = zone.x0; x <= zone.x1; x++) w.ceilVar[y * MW + x] = 2;
  if (blue) for (let y = blue.y0; y <= blue.y1; y++) for (let x = blue.x0; x <= blue.x1; x++) w.ceilVar[y * MW + x] = 3;
  w.cellTex = cellTex;
  w.remodel = zone;
  w.blueRoom = blue;
  w.tun8n = tun;
  w.exits = exits;
  w.spawn = { x: sx + .5, y: sy + .5, a: bestA };
  w.reach = bfs(w, sx, sy);
  if (typeof l20PlaceDoor === 'function') l20PlaceDoor(w, T_20DOWN, l20DownTex, seed, 14, 60);   // 駅の入口（Level 20η へ）
  return w;
}

// ---------- The Manila Room（一辺 約10m の正方形の部屋） ----------
function buildManila() {
  const MW = 7, MH = 7, map = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++)
    if (x === 0 || y === 0 || x === MW - 1 || y === MH - 1) map[y * MW + x] = T_WALL;
  // 入口は 2 つ。どちらも Level 0 に繋がっている
  map[3 * MW + 0] = T_EXIT;
  map[3 * MW + 6] = T_EXIT;
  const manilaWalls = [manilaWallTex, manilaWallTex, manilaWallTex];
  const w = createWorld({
    name: 'manila', MW, MH, map, LR: 8, fogK: .03, ambient: .5, lightPower: 1.3, damp: .05, ceilStainRate: 0,
    tex: { walls: manilaWalls, floor: woodFloorTex, ceil: [manilaCeilTex, manilaCeilTex], light: bigLightTex, deadLight: bigLightTex,
      doors: { [T_EXIT]: manilaExitTex } },
    panelFn: (cx, cy) => (cx === 2 || cx === 4) && (cy === 2 || cy === 4) ? 2 : 0,
  });
  // 小さな木のテーブル・椅子・アーモンドウォーターのサーバー
  w.sprites = [
    { x: 3.5, y: 3.5, w: .62, h: .3, tex: tableSprite, r: .42, use: 'pamphlet' },
    { x: 2.75, y: 3.5, w: .26, h: .34, tex: chairSprite, r: .16 },
    { x: 4.25, y: 3.5, w: .26, h: .34, tex: chairSprite, r: .16 },
    { x: 3.5, y: 2.72, w: .26, h: .34, tex: chairSprite, r: .16 },
    { x: 3.5, y: 4.3, w: .26, h: .34, tex: chairSprite, r: .16 },
    { x: 5.55, y: 1.45, w: .24, h: .5, tex: coolerSprite, r: .2, use: 'water' },
  ];
  w.spawnW = { x: 1.5, y: 3.5, a: 0 };          // 西の入口から入った所
  w.spawnE = { x: 5.5, y: 3.5, a: Math.PI };    // 東の入口から入った所
  return w;
}

// ---------- Level 1（霧のかかった、コンクリートの巨大な倉庫） ----------
// ・倉庫・普通の部屋・廊下・階段・エレベーターなど、区画ごとに作りが違う（構造は変化しない）
// ・着いた場所は、まっすぐな廊下の端。廊下の先に鉄の扉、その先は行き止まり
// ・行き止まりまで行って戻ると、着いた場所の左右に道が現れる（The Hub への手順）
//   左 → 右 → 左 → 右 と進むと、紺色の扉「A」「B」のある小部屋に出る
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
  const zones = [];
  for (let zy = 0; zy < MH / Z; zy++) for (let zx = 0; zx < MW / Z; zx++) {
    const x0 = zx * Z, y0 = zy * Z, t = R();
    const kind = t < .22 ? 'hall' : t < .44 ? 'shelves' : t < .64 ? 'rooms' : t < .8 ? 'corridors' : 'partition';
    zones.push({ x0, y0, kind });
    if (kind === 'hall') {
      // 太い柱だけが並ぶ広い空間
      for (let y = y0 + 3; y < y0 + Z; y += 6) for (let x = x0 + 3; x < x0 + Z; x += 6) put(x, y);
    } else if (kind === 'shelves') {
      const horiz = R() < .5;
      for (let k = 2; k < Z - 1; k += 3) for (let m = 1; m < Z - 1; m++) {
        if (m % 5 === 0 && R() < .8) continue;                                  // 棚の切れ目
        horiz ? put(x0 + m, y0 + k, T_SHELF) : put(x0 + k, y0 + m, T_SHELF);
      }
    } else if (kind === 'rooms') {
      // 普通の部屋が並ぶ：4x4 前後の部屋を壁で区切り、出入口を開ける
      const sx = 3 + (R() * 2 | 0), sy = 3 + (R() * 2 | 0);
      for (let y = y0; y < y0 + Z; y++) for (let x = x0; x < x0 + Z; x++)
        if ((x - x0) % (sx + 1) === 0 || (y - y0) % (sy + 1) === 0) put(x, y);
      for (let ry = y0; ry < y0 + Z; ry += sy + 1) for (let rx = x0; rx < x0 + Z; rx += sx + 1) {
        clr(rx + 1 + (R() * sx | 0), ry);                                       // 上の出入口
        clr(rx, ry + 1 + (R() * sy | 0));                                       // 左の出入口
        if (R() < .4) clr(rx + 1 + (R() * sx | 0), ry + sy + 1);
      }
    } else if (kind === 'corridors') {
      // 幅 1 の廊下が入り組む（壁で埋めてから掘る）
      rect(x0, y0, x0 + Z - 1, y0 + Z - 1, T_WALL);
      const cells = [], seen = new Set();
      const go = (cx, cy) => {
        seen.add(cx + ',' + cy); clr(x0 + 1 + cx * 2, y0 + 1 + cy * 2);
        const dirs = N4.slice().sort(() => R() - .5);
        for (const [dx, dy] of dirs) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx > 4 || ny > 4 || seen.has(nx + ',' + ny)) continue;
          clr(x0 + 1 + cx * 2 + dx, y0 + 1 + cy * 2 + dy);
          go(nx, ny);
        }
      };
      go(0, 0);
      for (let k = 0; k < 4; k++) clr(x0 + 1 + (R() * 10 | 0), y0 + 1 + (R() * 10 | 0));
      // 区画の四辺に出入口
      for (let m = 1; m < Z - 1; m += 4) { clr(x0 + m, y0); clr(x0, y0 + m); clr(x0 + m, y0 + Z - 1); clr(x0 + Z - 1, y0 + m); }
    } else {
      // 間仕切りの壁（ところどころ通れる）
      const horiz = R() < .5, at = 3 + (R() * (Z - 6) | 0);
      for (let m = 0; m < Z; m++) horiz ? put(x0 + m, y0 + at) : put(x0 + at, y0 + m);
      for (let d = 0; d < 2; d++) { const m = 1 + (R() * (Z - 3) | 0); for (let q = 0; q < 2; q++) horiz ? clr(x0 + m + q, y0 + at) : clr(x0 + at, y0 + m + q); }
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
    if (faces.length === 1) wallCand.push({ i, x, y, d: dist[(y + faces[0][1]) * MW + x + faces[0][0]] });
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
  place(T_STAIRWELL, 4, () => true);

  // ---- 照明：天井から吊るされた蛍光灯（消えているものも多い） ----
  const panel = new Uint8Array(n);
  for (let cy = 0; cy < MH; cy++) for (let cx = 0; cx < MW; cx++) {
    if (inRoute(cx, cy) || inDup(cx, cy)) panel[cy * MW + cx] = (cx + cy) % 3 === 0 ? (R() < .9 ? 2 : 1) : 0;
    else if (cx % 4 === 1 && cy % 3 === 0) panel[cy * MW + cx] = R() < .76 ? 2 : 1;
  }
  panel[sy * MW + sx] = 2;
  panel[(rm.y0 + 1) * MW + rm.x0 + 2] = 2; panel[(rm.y0 + 1 + DY) * MW + rm.x0 + 2 + DX] = 2;

  // ---- 床の水たまり：霧が結露して、ところどころ水が溜まっている ----
  const fbW = (x, y) => Math.sin(x * .31 + seed % 7) * Math.sin(y * .27 + seed % 5) + Math.sin(x * .13 - y * .17) * .6;
  const w = createWorld({
    name: 'level1', MW, MH, map, rand: R, LR: 4, fogK: .085, eye: .36, fog: [66, 68, 66], ambient: .38, damp: 0,
    groundFog: .55,          // 床を這う霧の濃さ
    wallVarRate: [.55, .82], ceilStainRate: 0,
    tex: { walls: level1WallTexR, floor: level1FloorTex[0], floors: level1FloorTex, ceil: [level1CeilTex, level1CeilTex],
      light: level1LightTex, deadLight: level1DeadLightTex,
      doors: { [T_SHELF]: shelfTex, [T_L2DOOR]: metalDoorTex, [T_STEELDOOR]: steelDoorTex, [T_DOOR_A]: doorATex,
        [T_DOOR_B]: doorBTex, [T_ELEVATOR]: elevatorTex, [T_STAIRWELL]: stairwellTex } },
    floorVarFn: (x, y) => fbW(x, y) > .95 ? 1 : R() < .06 ? 2 : 0,
    wetVar: 1,
    panelFn: (cx, cy) => panel[cy * MW + cx],
  });
  // 鉄筋のむき出しになった壁と、落書き
  w.graffiti = new Uint8Array(n);
  w.seenAt = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (map[i] !== T_WALL) continue;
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
  return w;
}

const titleWorld = buildTitleWorld();
world = titleWorld;
