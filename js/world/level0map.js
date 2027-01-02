// ---------- Level 0（The Lobby）の地図 ----------
// ・9×9 マスの区画を 7×7 並べる。区画のあいだの壁には、必ず真ん中あたりに広い出入口がある（遠くまで見通せて、行き先を選びやすい）
// ・迷わないための手がかり：出口を指す赤いテープの矢印 / 方角ごとに違う壁紙 / 立体の目印（机・じゅうたんの束など）
// ・種（seed）から同じ物ができる（マルチでも同じ）
let L0T3 = null;
function l0Tex3() {
  if (L0T3) return L0T3;
  const R = mulberry32(1990), fa = makeFbm(6), fb = makeFbm(5), nz = k => (R() - .5) * k;
  // 壁紙：0 北西・太い縦じま / 1 北東・山形 / 2 南西・ひし形 / 3 南東・下半分が腰板　（それぞれ、きれい・雨漏りの 2 種）
  const pat = [(x) => (x % 32 < 16 ? 7 : -7) - (x % 16 === 0 ? 9 : 0), (x, y) => (y + Math.abs(x % 32 - 16)) % 16 < 4 ? 11 : -3, (x, y) => { const d = Math.abs(x % 32 - 16) + Math.abs(y % 32 - 16); return d > 13 && d < 17 ? -15 : d < 4 ? 9 : 0; }, (x, y) => y > 74 ? (x % 32 < 2 ? -40 : -26) : y > 69 ? (y === 70 ? 18 : -30) : x % 8 === 0 ? -6 : 0];
  const wall = (p, wet) => withMip(makeTex((x, y) => {
    const v = fa(x, y) * 4 + nz(7) + pat[p](x, y); let r = 216 + v, g = 190 + v, b = 98 + v * .6; if (p === 3 && y > 69) { r -= 14; g -= 22; b -= 12; }
    if (wet) { const s = Math.max(0, fb(x, 0) * .9 - .3) * Math.max(0, 1 - y / (74 + fb(x, y) * 25)); r -= s * 75; g -= s * 80; b -= s * 50; }
    if (y >= 116) { const e = y === 116 ? -22 : y === 117 ? 16 : 0; return [110 + e + v * .3, 90 + e + v * .3, 52 + e * .5]; }
    return [r, g, b];
  }));
  const T = L0T3 = { walls: [0, 1, 2, 3].flatMap(p => [wall(p, 0), wall(p, 1)]) }, flat = (r, g, b, n = 10) => withMip(makeTex((x, y) => { const v = fa(x, y) * n * .5 + nz(n); return [r + v, g + v, b + v]; }));
  T.tape = flat(196, 40, 32, 16); T.wood = withMip(makeTex((x, y) => { const v = Math.sin(y * .5 + fa(x, y) * 4) * 8 + nz(9); return [146 + v, 104 + v, 62 + v]; }));
  T.metal = flat(150, 148, 132); T.dark = flat(48, 46, 42); T.white = flat(200, 200, 200, 6); T.cloth = flat(140, 96, 62, 22);
  T.roll = withMip(makeTex((x, y) => { const v = nz(26); return [150 + v, 124 + v, 62 + v * .5]; }));
  T.tile = withMip(makeTex((x, y) => { let v = nz(6); if (x % 6 === 3 && y % 6 === 3) v -= 24; return [206 + v, 198 + v, 166 + v]; }));
  return T;
}

function buildLevel0(seed) {
  const R = mulberry32(seed), T3 = l0Tex3(), NB = 7, B = 9, MW = NB * B, MH = MW, n = MW * MH, sx = MW >> 1, sy = sx;
  const map = new Uint8Array(n), at = (x, y) => y * MW + x, inb = (x, y) => x > 0 && y > 0 && x < MW - 1 && y < MH - 1, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const set = (x, y) => { if (inb(x, y)) map[at(x, y)] = T_WALL; }, clr = (x, y) => { if (inb(x, y)) map[at(x, y)] = 0; };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!inb(x, y)) map[at(x, y)] = T_WALL;
  // ---- 区画のあいだの壁と、出入口 ----
  const lintels = [];                                         // 出入口の上の下がり壁 [x0, y0, x1, y1]
  for (let by = 0; by < NB; by++) for (let bx = 0; bx < NB; bx++) for (const h of [0, 1]) {
    if (!(h ? by : bx) || R() < .22) continue;                // ときどき壁そのものが無く、となりと 1 つの広間になる
    const x0 = bx * B, y0 = by * B, o = 3 + (R() * 2 | 0), wd = 2 + (R() < .6 ? 1 : 0);
    for (let k = 0; k < B; k++) if (k < o || k >= o + wd) h ? set(x0 + k, y0) : set(x0, y0 + k);
    if (R() < .55) lintels.push(h ? [x0 + o, y0, x0 + o + wd, y0 + 1] : [x0, y0 + o, x0 + 1, y0 + o + wd]);
  }
  // ---- 区画の中 ----
  for (let by = 0; by < NB; by++) for (let bx = 0; bx < NB; bx++) {
    const x0 = bx * B, y0 = by * B, t = R(), sw = R() < .5, P = (a, b, f = set) => sw ? f(x0 + b, y0 + a) : f(x0 + a, y0 + b);
    if (t < .24) { for (const a of [3, 6]) for (const b of [3, 6]) P(a, b); }                                                       // 柱の広間
    else if (t < .46) {                                                                                                             // 食い違いの間仕切り
      const L = 5 + (R() * 2 | 0); for (let k = 0; k < L; k++) { P(1 + k, 3); P(8 - k, 6); }
    } else if (t < .68) {                                                                                                           // 4 つに分かれた部屋
      const c = R() < .5 ? 3 : 6, d = R() < .5 ? 3 : 6; for (let k = 1; k < B; k++) { P(c, k); P(k, d); }
      for (const [lo, hi, f] of [[1, d - 1, q => P(c, q, clr)], [d + 1, 8, q => P(c, q, clr)], [1, c - 1, q => P(q, d, clr)], [c + 1, 8, q => P(q, d, clr)]]) { const g = lo + (R() * (hi - lo) | 0); f(g); f(g + 1); }
    } else if (t < .84) {                                                                                                           // 部屋の中の部屋
      for (let k = 2; k <= 7; k++) { P(k, 2); P(k, 7); P(2, k); P(7, k); } const s = R() * 4 | 0;
      for (const q of [s, (s + 1 + (R() * 3 | 0)) % 4]) for (const k of [4, 5]) q < 2 ? P(k, q ? 7 : 2, clr) : P(q === 2 ? 2 : 7, k, clr);
    }                                                                                                                               // それ以外は、がらんとした広間
  }
  for (let y = sy - 2; y <= sy + 2; y++) for (let x = sx - 2; x <= sx + 2; x++) clr(x, y);
  const G = { MW, MH, map }; let dist = bfs(G, sx, sy);
  const seal = () => { for (let i = 0; i < n; i++) if (!map[i] && dist[i] < 0) map[i] = T_WALL; };                                     // 行けない隙間は埋める
  const count = d => { let c = 0; for (const v of d) if (v >= 0) c++; return c; };
  seal();

  // ---- 端の区画のひとつが、Level 0.2 のように改装されている（白い壁・赤茶のカーペット）。その奥の白い扉の先が Level 0.2 ----
  const zcands = [];
  for (let by = 0; by < NB; by++) for (let bx = 0; bx < NB; bx++) {
    if (bx && by && bx !== NB - 1 && by !== NB - 1) continue;
    let c = 0, s = 0; for (let y = by * B; y < by * B + B; y++) for (let x = bx * B; x < bx * B + B; x++) { const d = dist[at(x, y)]; if (d >= 0) { c++; s += d; } }
    if (c >= 10) zcands.push({ bx, by, score: s / c + R() * 14 });
  }
  zcands.sort((a, b) => b.score - a.score);
  const zc = zcands[0], zone = { x0: zc.bx * B, y0: zc.by * B, x1: zc.bx * B + B - 1, y1: zc.by * B + B - 1 }, inBox = (b, x, y, m = 0) => !!b && x >= b.x0 - m && x <= b.x1 + m && y >= b.y0 - m && y <= b.y1 + m, inZone = (x, y) => inBox(zone, x, y);
  for (let y = zone.y0; y <= zone.y1; y++) for (let x = zone.x0; x <= zone.x1; x++) clr(x, y);
  const sides = [];
  if (zc.bx === 0) sides.push([0, zone.y0 + 4, 1, 0]);
  if (zc.bx === NB - 1) sides.push([MW - 1, zone.y0 + 4, -1, 0]);
  if (zc.by === 0) sides.push([zone.x0 + 4, 0, 0, 1]);
  if (zc.by === NB - 1) sides.push([zone.x0 + 4, MH - 1, 0, -1]);
  const [ddx, ddy, dnx, dny] = sides[(R() * sides.length) | 0];
  map[at(ddx, ddy)] = T_L02DOOR; zone.door = { x: ddx, y: ddy, nx: dnx, ny: dny };
  const screens = [];                                         // 白い間仕切り
  for (let k = 0; k < 4; k++) {
    const h = R() < .5, len = 2 + (R() * 3 | 0), x = zone.x0 + 1 + (R() * (B - 3) | 0), y = zone.y0 + 1 + (R() * (B - 3) | 0);
    for (let q = 0; q < len; q++) { const a = h ? x + q : x, b = h ? y : y + q; if (!inZone(a, b) || !inb(a, b) || map[at(a, b)] || Math.abs(a - ddx - dnx) + Math.abs(b - ddy - dny) < 3) continue; map[at(a, b)] = T_WALL; screens.push(at(a, b)); }
  }
  dist = bfs(G, sx, sy); if (dist[at(ddx + dnx, ddy + dny)] < 0) { for (const i of screens) map[i] = 0; dist = bfs(G, sx, sy); }
  seal();

  // ---- 出口（下り階段 2 つ・穴 2 つ）を、始まる場所から離して置く ----
  const floor = new Uint8Array(n), pit = new Uint8Array(n), exits = [], keep = [[ddx + dnx, ddy + dny]], stairWalls = [];
  const farEnough = (x, y, d) => exits.every(e => Math.hypot(e.x - x, e.y - y) > d), kept = d => keep.every(([a, b]) => d[at(a, b)] >= 0);
  const far = []; for (let i = 0; i < n; i++) if (dist[i] > 17 && !inBox(zone, i % MW, (i / MW) | 0, 3)) far.push(i);
  for (let i = far.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [far[i], far[j]] = [far[j], far[i]]; }
  // 階段：手前の 1 マスから、壁に囲まれた 2 マスの穴へ下りていく
  for (const gap of [22, 12]) for (const i of far) {
    if (exits.length >= 2) break; const x = i % MW, y = (i / MW) | 0; if (map[i] || !farEnough(x, y, gap)) continue;
    const [dx, dy] = N4[R() * 4 | 0], C = (u, v) => [x + dx * u - dy * v, y + dy * u + dx * v], hole = [C(1, 0), C(2, 0)], ring = [C(1, -1), C(2, -1), C(1, 1), C(2, 1), C(3, 0), C(3, -1), C(3, 1)];
    if (hole.some(([a, b]) => !inb(a, b) || inBox(zone, a, b, 1)) || ring.some(([a, b]) => a < 0 || b < 0 || a >= MW || b >= MH || inZone(a, b)) || hole.concat(ring).some(([a, b]) => Math.hypot(a - sx, b - sy) < 6 || pit[at(a, b)])) continue;
    const old = hole.concat(ring).map(([a, b]) => [at(a, b), map[at(a, b)]]), c0 = count(dist); for (const [a, b] of ring) map[at(a, b)] = T_WALL; for (const [a, b] of hole) map[at(a, b)] = 0;
    const d2 = bfs(G, sx, sy); if (d2[i] < 0 || !kept(d2) || count(d2) < c0 - 12) { for (const [j, v] of old) map[j] = v; continue; }
    dist = d2; for (const [a, b] of hole) pit[at(a, b)] = 1; stairWalls.push(...ring.map(([a, b]) => at(a, b))); keep.push([x, y]);
    const s = hole.map(c => c[0]), q = hole.map(c => c[1]); exits.push({ type: 'stairs', x: hole[0][0], y: hole[0][1], ax: x, ay: y, dx, dy, pit: { ax: dy ? 1 : 0, dir: dx + dy, x0: Math.min(...s), y0: Math.min(...q), x1: Math.max(...s) + 1, y1: Math.max(...q) + 1 } });
  }
  seal();
  const free8 = (x, y) => { let c = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!map[at(x + a, y + b)] && !pit[at(x + a, y + b)]) c++; return c; };
  for (const i of far) {                                      // 穴：まわりが空いていて、よけて通れる所だけ
    if (exits.length >= 4) break; const x = i % MW, y = (i / MW) | 0; if (map[i] || pit[i] || dist[i] < 0 || !inb(x, y) || !farEnough(x, y, 13) || free8(x, y) < 9) continue;
    floor[i] = F_HOLE; keep.push([x, y]); exits.push({ type: 'pit', x, y });
  }

  // ---- 青い光に包まれた部屋（区画ひとつ）。ここで目を閉じると Level 1005η へ ----
  let blue = null; const bc = [];
  for (let by = 1; by < NB - 1; by++) for (let bx = 1; bx < NB - 1; bx++) {
    const b = { x0: bx * B, y0: by * B, x1: bx * B + B - 1, y1: by * B + B - 1 }; if (inBox(zone, b.x0 + 4, b.y0 + 4) || Math.abs(b.x0 + 4 - sx) + Math.abs(b.y0 + 4 - sy) < 10) continue;
    if (exits.some(e => inBox(b, e.x, e.y, 2))) continue; let c = 0; for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (dist[at(x, y)] >= 0) c++; if (c >= 18) bc.push([R(), b]);
  }
  if (bc.length) { blue = bc.sort((a, b) => a[0] - b[0])[0][1]; for (let y = blue.y0, k = 0; y <= blue.y1 && !k; y++) for (let x = blue.x0; x <= blue.x1; x++) if (dist[at(x, y)] >= 0) { keep.push([x, y]); k = 1; break; } }
  // ---- 白いパネルの通路の口（Level 8η へ。js/world/l0tunnel.js） ----
  const tun = l0TunPlace(map, MW, MH, sx, sy, seed, keep, (x, y) => inBox(zone, x, y, 1) || inBox(blue, x, y, 1) || exits.some(e => Math.abs(e.x - x) < 4 && Math.abs(e.y - y) < 4));
  dist = bfs(G, sx, sy); seal();
  const tunCell = new Set(tun ? tun.cells : []);

  // ---- 壁の絵 ----
  const region = (x, y) => (x < MW / 2 ? 0 : 1) + (y < MH / 2 ? 0 : 2), cellTex = new Map(), paper = i => T3.walls[region(i % MW, (i / MW) | 0) * 2];
  for (let y = zone.y0 - 1; y <= zone.y1 + 1; y++) for (let x = zone.x0 - 1; x <= zone.x1 + 1; x++) {     // 改装区画。ところどころ剥がしかけで、下から昔の黄色い壁紙が見える
    if (x < 0 || y < 0 || x >= MW || y >= MH || map[at(x, y)] !== T_WALL) continue; const r = R(); cellTex.set(at(x, y), l02WallTex[!inZone(x, y) ? (r < .5 ? 3 : 0) : r < .55 ? 0 : r < .72 ? 1 : r < .87 ? 3 : 2]);
  }
  if (blue) for (let y = blue.y0 - 1; y <= blue.y1 + 1; y++) for (let x = blue.x0 - 1; x <= blue.x1 + 1; x++) { const i = at(x, y); if (map[i] === T_WALL && !cellTex.has(i)) cellTex.set(i, l0BlueWallTex[(x + y) % 3]); }
  if (tun) for (const i of tun.walls) if (!cellTex.has(i)) cellTex.set(i, wallTex[0]);
  for (const i of stairWalls) if (!cellTex.has(i)) cellTex.set(i, paper(i));                                                        // 階段を囲う壁（ここに別の入口を出さない）

  // ---- 照明：いくつかの区画は、半分以上消えている ----
  const dark = Array.from({ length: NB * NB }, () => R() < .1), panel = new Uint8Array(n);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (inZone(x, y)) { panel[at(x, y)] = (x - zone.x0) % 3 === 1 && (y - zone.y0) % 2 === 1 ? 2 : 0; continue; } if (!lightPattern(x, y)) continue; const r = R();
    panel[at(x, y)] = inBox(blue, x, y) || Math.hypot(x - sx, y - sy) < 5 || r < (dark[((y / B) | 0) * NB + ((x / B) | 0)] ? .3 : .94) ? 2 : 1;
  }
  if (tun) for (const i of tun.cells) panel[i] = 2;
  const lin = lintels.filter(([x0, y0, x1, y1]) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (map[at(x, y)] || pit[at(x, y)] || tunCell.has(at(x, y)) || inBox(zone, x, y) || inBox(blue, x, y)) return false; const h = x1 - x0 > 1 || y1 - y0 === 1 && map[at(x0 - 1, y0)]; return h ? map[at(x0 - 1, y0)] && map[at(x1, y0)] : map[at(x0, y0 - 1)] && map[at(x0, y1)]; });
  for (const [x0, y0, x1, y1] of lin) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) panel[at(x, y)] = 0;
  for (const e of exits) if (e.type === 'stairs') { panel[at(e.ax, e.ay)] = 2; for (let y = e.pit.y0; y < e.pit.y1; y++) for (let x = e.pit.x0; x < e.pit.x1; x++) panel[at(x, y)] = 0; }     // 階段の手前は、いつも明るい

  // ---- 傷んだ床：ここだけは踏み破れる（The Void へ） ----
  const crack = new Map(), clear = (x, y, m) => !inBox(zone, x, y, 1) && !inBox(blue, x, y, 1) && !tunCell.has(at(x, y)) && exits.every(e => Math.hypot(e.x - x, e.y - y) > m), cells = [];
  for (let i = 0; i < n; i++) if (dist[i] > 8 && !map[i] && !pit[i] && !floor[i] && inb(i % MW, (i / MW) | 0)) cells.push(i); for (let i = cells.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const spots = []; for (const i of cells) { if (spots.length >= 3) break; const x = i % MW, y = (i / MW) | 0; if (free8(x, y) < 9 || !clear(x, y, 5) || spots.some(s => Math.hypot(s.x - x, s.y - y) < 16)) continue; spots.push({ x, y }); floor[i] = F_CRACK; crack.set(i, L0_WEAK / L0_STOMPS); }

  // 最初に向く方向：いちばん開けている方
  let bestA = 0, bestD = 0;
  for (let k = 0; k < 4; k++) { const [dx, dy] = N4[k]; let d = 0; while (d < 30 && !map[at(sx + dx * d, sy + dy * d)]) d++; if (d > bestD) { bestD = d; bestA = Math.atan2(dy, dx); } }

  const w = createWorld({ name: 'level0', MW, MH, map, floor, rand: R, tex: { ...level0Tex, walls: T3.walls }, LR: 4,
    floorVarFn: (x, y) => inZone(x, y) ? (Math.sin(x * 2.1 + y * 1.3 + seed % 5) > .93 ? 2 : 1) : inBox(blue, x, y) ? 3 : 0,
    panelFn: (cx, cy) => panel[cy * MW + cx] });
  for (let i = 0; i < n; i++) { const x = i % MW, y = (i / MW) | 0; w.wallVar[i] = region(x, y) * 2 + (w.wallVar[i] ? 1 : 0); if (inZone(x, y)) w.ceilVar[i] = 2; else if (inBox(blue, x, y)) w.ceilVar[i] = 3; }
  Object.assign(w, { cellTex, remodel: zone, blueRoom: blue, tun8n: tun, exits, pit, crack, weak: spots, ship: true, wet: new Float32Array(w.LW * w.LH), parts: [], panes: [], beams: [], wraiths: [], spawn: { x: sx + .5, y: sy + .5, a: bestA } });
  w.reach = bfs(w, sx, sy);
  if (typeof l20PlaceDoor === 'function') l20PlaceDoor(w, T_20DOWN, l20DownTex, seed, 12, 70);   // 駅の入口（Level 20η へ）
  if (typeof l188Put0 === 'function') l188Put0(w, seed);   // 壁の窓（Level 188 へ）
  if (typeof z01Put0 === 'function') z01Put0(w, seed);
  if (typeof r162Put0 === 'function') r162Put0(w, seed);   // ネオンに照らされた扉（Level 162η へ）   // 壁の通気口（Level 0.1 へ）
  if (typeof l0subPut === 'function') l0subPut(w, seed);   // 亜階層などへの扉
  l0Furnish(w, R, { lin, cells, clear, free8, sx, sy, region });
  if (typeof g6Put0 === 'function') g6Put0(w, seed, { cells, clear, free8 });   // 水のたまったバケツ（Level 0.6η へ）
  if (typeof p421Put0 === 'function') p421Put0(w, seed, { cells, clear, free8 });   // ボールプール（Level 421 へ）
  return w;
}

// ---------- 立体の部品：下がり壁・階段・矢印・目印 ----------
function l0Furnish(w, R, o) {
  const T = l0Tex3(), { MW, MH, map, pit, floor } = w, at = (x, y) => y * MW + x, solids = w.solids = [], N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // 壁と同じ明るさの付き方にそろえる
  const lit = (p, n) => { const x = Math.max(.1, Math.min(MW - .1, p[0] + n[0] * .08)), y = Math.max(.1, Math.min(MH - .1, p[1] + n[1] * .08)), s = sampleL(w, w.lmap, x, y) * 1.25, z = p[2]; return (n[2] > .5 ? .95 : n[2] < -.5 ? .5 : (Math.abs(n[1]) > .5 ? .88 : 1) * (.7 + .42 * z)) * s * (z < 0 ? Math.max(.04, 1 + z * .95) : 1); };
  const add = (x, y, r, far, f) => { const B = l2Kit(w, [], lit); f(B); w.parts.push({ x, y, r, far, q: B.Q }); };
  for (const [x0, y0, x1, y1] of o.lin) add((x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0) / 2, 30, B => B.box([x0, y0, .8], [x1, y1, 1], T.walls[o.region(x0, y0) * 2], undefined, { skip: '+z' }));
  for (const e of w.exits) if (e.type === 'stairs') add(e.x + .5 + e.dx * .5, e.y + .5 + e.dy * .5, 1.5, 24, B => {
    l2Stairs(B, l2Tex(), e.pit); const p = e.pit, q = (s, v, z) => p.ax ? [p.x0 + .5 + v, (p.dir > 0 ? p.y0 : p.y1) + p.dir * s, z] : [(p.dir > 0 ? p.x0 : p.x1) + p.dir * s, p.y0 + .5 + v, z];
    for (const v of [-.44, .44]) B.tube([q(.05, v * 1.13, .3), q(.05, v, .3), q(1.95, v, -.8)], .016, T.metal, [120, 116, 104], 6); B.box(q(.004, -.497, .84), q(.12, .497, 1), T.walls[o.region(e.x, e.y) * 2]);
  });
  // ---- 出口を指す、赤いテープの矢印 ----
  const E = new Int32Array(MW * MH).fill(-1), Q = []; for (const e of w.exits) { const i = e.type === 'pit' ? at(e.x, e.y) : at(e.ax, e.ay); E[i] = 0; Q.push(i); }
  for (let h = 0; h < Q.length; h++) for (const [a, b] of N4) { const j = Q[h] + b * MW + a; if (!map[j] && !pit[j] && E[j] < 0) { E[j] = E[Q[h]] + 1; Q.push(j); } }
  const cand = []; w.arrows = []; w.arrowWalls = new Set();
  for (let i = 0; i < E.length; i++) { if (E[i] < 3 || (w.tun8n && w.tun8n.cells.includes(i))) continue; const x = i % MW, y = (i / MW) | 0; for (const [a, b] of N4) { const W1 = i + b * MW + a; if (map[W1] !== T_WALL || w.cellTex.has(W1)) continue; for (const s of [1, -1]) { const u = -b * s, v = a * s, j = i + v * MW + u, k = j + v * MW + u; if (E[j] === E[i] - 1 && E[k] === E[i] - 2) cand.push([R() + (Math.hypot(x - o.sx, y - o.sy) < 6 ? 0 : 1), x, y, a, b, u, v, W1]); } } }
  cand.sort((a, b) => a[0] - b[0]);
  for (const [, x, y, a, b, u, v, W1] of cand) {
    if (w.arrows.length >= 44) break; if (w.arrows.some(q => Math.hypot(q.x - x, q.y - y) < 5.5)) continue; w.arrows.push({ x, y, a, b }); w.arrowWalls.add(W1);
    const k = .488, tilt = (R() - .5) * .12, P = (s, z) => [x + .5 + a * k + u * s, y + .5 + b * k + v * s, .53 + z + s * tilt], n = [-a, -b, 0];
    // テープ 3 本。p から q へ、幅 .034
    add(x + .5 + a * .5, y + .5 + b * .5, .3, 15, B => { for (const [s0, z0, s1, z1] of [[-.2, 0, .19, 0], [.2, 0, .08, .1], [.2, 0, .08, -.1]]) { const l = Math.hypot(s1 - s0, z1 - z0), nx = -(z1 - z0) / l * .017, nz = (s1 - s0) / l * .017; const q = [P(s0 + nx, z0 + nz), P(s1 + nx, z1 + nz), P(s1 - nx, z1 - nz), P(s0 - nx, z0 - nz)]; B.quad(q, [0, 0, l, 0, l, .04, 0, .04], n, T.tape); } });
  }
  // ---- 目印になる物 ----
  // P(a, b, z)：物の向きに合わせた位置。a 横・b 奥行き。so：ぶつかる範囲
  const put = (x, y, sw, f) => { const P = (a, b, z) => sw ? [x + b, y + a, z] : [x + a, y + b, z], so = (a0, b0, a1, b1) => { const p = P(a0, b0, 0), q = P(a1, b1, 0); solids.push({ x0: Math.min(p[0], q[0]), y0: Math.min(p[1], q[1]), x1: Math.max(p[0], q[0]), y1: Math.max(p[1], q[1]) }); }; add(x, y, 1.1, 24, B => f(B, P, so, (a0, b0, z0, a1, b1, z1, t, c) => B.box(P(a0, b0, z0), P(a1, b1, z1), t, c), sw)); };
  const paper = (x, y) => T.walls[o.region(x, y) * 2];
  const chair = (bx, a, b, col) => { bx(a - .13, b - .13, .15, a + .13, b + .13, .18, T.cloth, col); bx(a - .13, b + .11, .18, a + .13, b + .14, .36, T.cloth, col); for (const s of [-.115, .115]) { bx(a + s - .012, b - .12, 0, a + s + .012, b - .096, .15, T.metal); bx(a + s - .012, b + .1, 0, a + s + .012, b + .124, .15, T.metal); } };
  const kinds = {
    desk: (B, P, so, bx) => { bx(-.42, -.2, .24, .42, .2, .262, T.wood); for (const s of [-1, 1]) bx(s * .4, -.19, 0, s * .26, .19, .24, T.metal, [170, 168, 150]); bx(-.13, -.06, .262, .13, .16, .45, T.metal, [190, 182, 150]); bx(-.1, -.066, .29, .1, -.06, .43, T.dark, [130, 140, 130]); bx(-.12, -.17, .262, .1, -.1, .272, T.metal, [180, 174, 146]); chair(bx, .1, -.44, [120, 120, 124]); so(-.42, -.2, .42, .2); so(-.04, -.58, .24, -.3); },
    chairs: (B, P, so, bx) => { for (let k = -1; k <= 1; k++) chair(bx, k * .31, 0, [214, 150, 90]); so(-.45, -.14, .45, .15); },
    rolls: (B, P, so, bx, sw) => { const ax = sw ? [0, 1, 0] : [1, 0, 0]; for (const [b, z, a] of [[-.13, .1, -.5], [.09, .1, -.44], [-.02, .275, -.47]]) B.lathe(P(a, b, z), ax, [[0, 0], [.03, 0], [.1, .001], [.1, .95], [.03, .951], [0, .95]], T.roll, [200, 200, 200], 12); so(-.5, -.23, .5, .2); },
    cabinets: (B, P, so, bx) => { for (let k = 0; k < 3; k++) { const a = -.3 + k * .2; bx(a, -.12, 0, a + .19, .14, .42, T.metal, [176, 180, 160]); for (let j = 0; j < 3; j++) { const z = .02 + j * .135, d = k === 1 && j === 1 ? .16 : .008; bx(a + .012, -.12 - d, z, a + .178, -.12, z + .12, T.metal, [196, 198, 178]); bx(a + .07, -.13 - d, z + .08, a + .12, -.12 - d, z + .092, T.dark); } } so(-.3, -.28, .29, .14); },
    tiles: (B, P, so, bx) => { for (const [a, b, z, s] of [[-.2, -.1, .012, .24], [.1, .16, .03, .22], [.24, -.2, .012, .18]]) bx(a - s, b - s, 0, a + s, b + s, z, T.tile); bx(-.24, -.24, .985, .24, .24, 1, T.dark, [30, 28, 26]); B.tube([P(.08, .05, 1), P(.1, .06, .84), P(.04, .02, .7)], .012, T.dark, [120, 116, 110], 6); },
    low: (B, P, so, bx) => { const t = paper(P(0, 0)[0], P(0, 0)[1]); for (const [a0, b0, a1, b1] of [[-.75, -.09, .75, .09], [-.75, .09, -.57, .75]]) { bx(a0, b0, 0, a1, b1, .34, t); bx(a0 - .02, b0 - (b0 < 0 ? .02 : 0), .34, a1 + .02, b1 + (b0 < 0 ? 0 : .02), .365, T.wood); so(a0, b0, a1, b1); } },
    crate: (B, P, so, bx) => { bx(-.3, -.22, .02, .06, .14, .32, T.wood); bx(-.26, -.16, .32, .02, .1, .54, T.wood, [180, 176, 168]); bx(.1, -.12, 0, .38, .16, .24, T.wood, [214, 206, 190]); so(-.3, -.22, .06, .14); so(.1, -.12, .38, .16); },
  };
  const names = Object.keys(kinds), used = [{ x: o.sx, y: o.sy }]; w.props = []; const lintel = new Set(); for (const [x0, y0, x1, y1] of o.lin) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) lintel.add(at(x, y));
  // まわり 3×3 マスが空いている所だけに置くので、必ずよけて通れる
  const pool = names.slice().sort(() => R() - .5); let k = 0;
  for (const i of o.cells) {
    if (w.props.length >= 14) break; const x = i % MW, y = (i / MW) | 0; if (floor[i] || map[i] || lintel.has(i) || o.free8(x, y) < 9 || !o.clear(x, y, 4) || w.weak.some(s => Math.hypot(s.x - x, s.y - y) < 3) || used.some(s => Math.hypot(s.x - x, s.y - y) < 7.5) || (w.station && Math.hypot(w.station.x - x, w.station.y - y) < 3)) continue;
    const kind = pool[k++ % pool.length]; used.push({ x, y }); w.props.push({ x: x + .5, y: y + .5, kind }); put(x + .5, y + .5, R() < .5, kinds[kind]);
    if (kind === 'tiles') l0Wet(w, x + .5, y + .5, .8);
  }
  // 始まる場所：受付のカウンター
  { const fx = Math.round(Math.cos(w.spawn.a)), fy = Math.round(Math.sin(w.spawn.a)), x = o.sx + .5 + fx * 1.5 - fy * 1.75, y = o.sy + .5 + fy * 1.5 + fx * 1.75; put(x, y, !!fx === false, (B, P, so, bx) => { bx(-.7, -.17, 0, .7, .17, .34, T.wood, [170, 164, 150]); bx(-.76, -.23, .34, .76, .23, .37, T.wood); B.lathe(P(.3, 0, .37), [0, 0, 1], [[.05, 0], [.05, .008], [.04, .03], [.012, .042], [.008, .054], [0, .055]], l2Tex().brass, [220, 210, 190], 10); bx(-.42, -.1, .37, -.16, .1, .378, T.white, [214, 206, 176]); so(-.76, -.23, .76, .23); }); }
  for (let j = 0; j < 7; j++) { const i = o.cells[(R() * o.cells.length) | 0]; l0Wet(w, i % MW + R(), ((i / MW) | 0) + R(), .4 + R() * .5); }
  for (const q of w.weak) l0Wet(w, q.x + .5, q.y + .5, .95);       // 傷んだ床のまわりは湿っている
  w.blockFn = (x, y, r) => { const q = r * .85; for (const s of solids) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q) return true; return false; };
}
// 水たまりを足す
function l0Wet(w, px, py, q) { for (let j = Math.max(0, (py - q) * 4 | 0); j < Math.min(w.LH, (py + q) * 4 + 1); j++) for (let i = Math.max(0, (px - q) * 4 | 0); i < Math.min(w.LW, (px + q) * 4 + 1); i++) { const v = 1 - Math.hypot((i + .5) / 4 - px, (j + .5) / 4 - py) / q; if (v > 0) w.wet[j * w.LW + i] = Math.max(w.wet[j * w.LW + i], v); } }
