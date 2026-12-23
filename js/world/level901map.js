// ---------- Level 901η（書物）の地形 ----------
// ・本だらけの家。種で部屋割りが変わる（＝人によって形が違う）。フェーズが変わると、家の形も作り直す
//   1：窓のある長い廊下と、奥の花柄の部屋、横に並ぶ部屋 / 2：湿った、入り組んだ家 / 3：細かく仕切られた真っ暗な家 / 4：水没した大部屋の家 / 5：赤い大広間
// ・どの形でも、本は必ず 1000 冊より多い（足りなければ本棚を足す。w.books が冊数）
const L901_DIM = { 1: [23, 14], 2: [19, 15], 3: [21, 17], 4: [17, 17], 5: [15, 15] };
function l901Plan(R, ph) {
  const [MW, MH] = L901_DIM[ph], map = new Uint8Array(MW * MH).fill(T_WALL), rooms = [], doors = [], at = (x, y) => y * MW + x;
  const open = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) map[at(x, y)] = 0; };
  const isDoor = (x, y) => doors.some(d => d.x === x && d.y === y);
  // 部屋を二つに割っていく。壁の端に出入口が来ない所だけで割るので、必ず全部の部屋がつながる
  const split = (x0, y0, x1, y1, min, max) => {
    const w = x1 - x0 + 1, h = y1 - y0 + 1, cand = [];
    if (w > max) for (let x = x0 + min; x <= x1 - min; x++) if (!isDoor(x, y0 - 1) && !isDoor(x, y1 + 1)) cand.push([0, x]);
    if (h > max) for (let y = y0 + min; y <= y1 - min; y++) if (!isDoor(x0 - 1, y) && !isDoor(x1 + 1, y)) cand.push([1, y]);
    if (!cand.length) { rooms.push({ x0, y0, x1, y1 }); return; }
    const [v, p] = cand[R() * cand.length | 0], put = n => { for (let k = 0; k < n; k++) { const q = v ? { x: x0 + (R() * w | 0), y: p, v: 1 } : { x: p, y: y0 + (R() * h | 0), v: 0 }; if (doors.some(d => Math.abs(d.x - q.x) + Math.abs(d.y - q.y) < 2)) continue; doors.push(q); map[at(q.x, q.y)] = 0; } };
    if (v) for (let x = x0; x <= x1; x++) map[at(x, p)] = T_WALL; else for (let y = y0; y <= y1; y++) map[at(p, y)] = T_WALL;
    put(1); if (R() < .4) put(1);
    if (v) { split(x0, y0, x1, p - 1, min, max); split(x0, p + 1, x1, y1, min, max); } else { split(x0, y0, p - 1, y1, min, max); split(p + 1, y0, x1, y1, min, max); }
  };
  let spawn, hallX = 0;
  if (ph === 1) {                                     // 廊下 y=2。北は窓、南に部屋、東の端の戸口の先が花柄の部屋
    hallX = 12 + (R() * 4 | 0); open(1, 2, hallX, 2); open(hallX + 2, 1, MW - 2, 4 + (R() * 2 | 0)); doors.push({ x: hallX + 1, y: 2, v: 0 }); map[at(hallX + 1, 2)] = 0;
    const fy = (() => { let y = 5; while (!map[at(MW - 2, y)]) y++; return y - 1; })(); rooms.push({ x0: hallX + 2, y0: 1, x1: MW - 2, y1: fy, floral: true });
    open(1, 4, hallX, MH - 2); const n = 2 + (R() * 2 | 0); for (let k = 0; k < n; k++) { const x = 2 + (((k + R() * .8) * (hallX - 2)) / n | 0); if (!isDoor(x, 3) && !isDoor(x - 1, 3)) { doors.push({ x, y: 3, v: 1 }); map[at(x, 3)] = 0; } }
    split(1, 4, hallX, MH - 2, 3, 6); spawn = { x: 1.6, y: 2.5, a: 0 };
  } else {
    open(1, 1, MW - 2, MH - 2); split(1, 1, MW - 2, MH - 2, ...{ 2: [3, 6], 3: [2, 5], 4: [4, 8], 5: [9, 20] }[ph]);
  }
  return { MW, MH, map, rooms, doors, at, spawn, hallX };
}
// opt：{ th：フェーズ 5 の題材, poster：貼ってあるポスターの文字の種類（無ければ -1） }
function buildLevel901n(seed, ph = 1, opt = {}) {
  const R = mulberry32((seed ^ (ph * 7919)) >>> 0), S = l901Skin(ph, opt.th), T = l901Tex(), P = l901Plan(R, ph), { MW, MH, map, rooms, doors, at } = P;
  const K = l20Kit(), { BOX, use, boxes, sprites } = K, faceTex = new Map(), lamps = new Uint8Array(MW * MH), hazards = [], shelves = [], wood = { tex: T.frame }; let books = 0, crack = null;
  const inner = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && !map[at(x, y)], nearDoor = (x, y) => doors.some(d => Math.abs(d.x - x) + Math.abs(d.y - y) < 1.01);
  // 出入口の枠
  for (const d of doors) {
    const t = .06, x = d.x, y = d.y, F = (a, b, c, e, z0, z1) => BOX(a, b, c, e, z0, z1, wood);
    if (d.v) { for (const q of [y - .02, y + .94]) { F(x - .01, q, x + t, q + .08, 0, .9); F(x + 1 - t, q, x + 1.01, q + .08, 0, .9); } F(x, y - .01, x + 1, y + 1.01, .87, 1); } else { for (const q of [x - .02, x + .94]) { F(q, y - .01, q + .08, y + t, 0, .9); F(q, y + 1 - t, q + .08, y + 1.01, 0, .9); } F(x - .01, y, x + 1.01, y + 1, .87, 1); }
  }
  // 本棚：壁ぎわの 1 マス分。d：壁のある向き（0 西 1 東 2 北 3 南）
  const D = [[-1, 0], [1, 0], [0, -1], [0, 1]], DP = .17;
  const strip = (x, y, d, a, b, z0, z1, o, e0 = 0, e1 = 1) => d < 2 ? (d ? BOX(x + 1 - b, y + e0, x + 1 - a, y + e1, z0, z1, o) : BOX(x + a, y + e0, x + b, y + e1, z0, z1, o)) : d === 3 ? BOX(x + e0, y + 1 - b, x + e1, y + 1 - a, z0, z1, o) : BOX(x + e0, y + a, x + e1, y + b, z0, z1, o);
  const shelf = (x, y, d) => {
    strip(x, y, d, 0, DP, 0, .88, { tex: T.frame, solid: true }, .01, .99); strip(x, y, d, DP, DP + .006, .01, .87, { tex: S.shelf[R() * S.shelf.length | 0], fit: true }, .015, .985);
    if (R() < .4) { let e = .1; for (let k = 0; k < 3; k++) { const w = .1 + R() * .16; strip(x, y, d, .03, DP - .02, .88, .9 + R() * .05, { col: [[110, 46, 38], [54, 66, 86], [150, 132, 96]][R() * 3 | 0] }, e, e + w); e += w + .06; books++; } }
    books += L901_PER; shelves.push({ x, y, d }); const q = .5 + (.5 - DP) * .4; use(x + .5 + D[d][0] * (.5 - DP), y + .5 + D[d][1] * (.5 - DP), 'u901book', { n: shelves.length, mud: ph === 2 && R() < .45 });
  };
  const sides = [], wins = [];
  for (const r of rooms) for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) for (let d = 0; d < 4; d++) {
    const nx = x + D[d][0], ny = y + D[d][1]; if (inner(nx, ny)) continue; const outer = nx === 0 || ny === 0 || nx === MW - 1 || ny === MH - 1; sides.push({ x, y, d, r, outer, k: R() });
  }
  sides.sort((a, b) => a.k - b.k); const usedC = new Set();
  // 窓：外側の壁のいくつか（赤い広間は、窓の向こうも赤い）
  for (const s of sides) if (s.outer && wins.length < (ph === 1 ? 5 : 4) && !wins.some(w => Math.abs(w.x - s.x) + Math.abs(w.y - s.y) < 3)) { wins.push(s); s.win = true; }
  // 着く場所・割れ目・ポスターは、本棚で埋めないように先に決める
  const big = rooms.filter(r => !r.floral).sort((a, b) => (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0)), mid = r => [(r.x0 + r.x1 + 1) / 2, (r.y0 + r.y1 + 1) / 2];
  const free = sides.filter(s => !s.win && !nearDoor(s.x, s.y)), take = f => { const s = free.find(q => !q.used && (!f || f(q))); if (s) s.used = true; return s; };
  let post = null; if (opt.poster >= 0) post = take(s => !s.r.floral); if (ph === 5) crack = take();
  const want = Math.max(16, Math.round(free.length * (ph === 5 ? .72 : .62)));
  for (const s of free) { if (s.used || shelves.length >= want) continue; const c = s.x + ',' + s.y; if (usedC.has(c) && R() < .7) continue; usedC.add(c); s.used = true; shelf(s.x, s.y, s.d); }
  for (const s of free) if (!s.used && books < 1100) { s.used = true; shelf(s.x, s.y, s.d); }
  // 赤い広間：背中合わせの本棚の列
  if (ph === 5) for (let x = 4; x < MW - 3; x += 3) for (let y = 3; y < MH - 3; y++) { if (y === 7 || R() < .22) continue; BOX(x + .36, y, x + .64, y + 1, 0, .9, { tex: T.frame, solid: true }); for (const e of [x + .354, x + .64]) BOX(e, y + .01, e + .006, y + .99, .01, .89, { tex: S.shelf[R() * 2 | 0], fit: true }); books += L901_PER * 2; for (const q of [x + .3, x + .7]) use(q, y + .5, 'u901book', { n: 100 + x * 20 + y }); }

  // 窓辺：カーテンと、廊下のラジエーター
  const curtain = (x, y, d) => { for (const [a, b] of [[.02, .2], [.8, .98]]) strip(x, y, d, 0, .07, .2, .96, { tex: T.curtain }, a, b); strip(x, y, d, .02, .05, .95, .97, { col: [60, 44, 34] }, 0, 1); };
  const winAt = (x, y, d) => { const wx = x + D[d][0], wy = y + D[d][1]; faceTex.set(at(wx, wy) * 4 + [1, 0, 3, 2][d], S.win); curtain(x, y, d); };
  for (const s of wins) if (!s.used) winAt(s.x, s.y, s.d);
  const day = [];
  if (ph === 1) {
    for (let x = 3; x <= P.hallX - 1; x += 4) { winAt(x, 2, 2); day.push([x + .5, 2.5]); strip(x, 2, 2, .02, .08, .08, .3, { tex: T.rad, fit: true }, .1, .9); strip(x, 2, 2, .03, .05, .02, .08, { col: [180, 176, 166] }, .84, .87); }
    BOX(P.hallX - 1.4, 2.3, P.hallX - .5, 2.72, 0, .006, { tex: T.rug, ts: 256 });
    const r = rooms.find(q => q.floral); for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) for (let d = 0; d < 4; d++) { const i = at(x + D[d][0], y + D[d][1]) * 4 + [1, 0, 3, 2][d]; if (map[at(x + D[d][0], y + D[d][1])] && !faceTex.has(i)) faceTex.set(i, T.floral); }
    for (const [x, y] of [[(r.x0 + r.x1) >> 1, 2], [r.x1, r.y1]]) lamps[at(x, y)] = 2;
  }
  if (post) { strip(post.x, post.y, post.d, 0, .012, .3, .82, { tex: l901Poster(opt.poster), fit: true, L: ph === 1 ? .8 : undefined }, .22, .78); use(post.x + .5 + D[post.d][0] * .4, post.y + .5 + D[post.d][1] * .4, 'u901post'); }
  if (crack) { strip(crack.x, crack.y, crack.d, 0, .01, 0, 1, { tex: l901Crack(opt.th), fit: true }); use(crack.x + .5 + D[crack.d][0] * .4, crack.y + .5 + D[crack.d][1] * .4, 'u901crack'); }

  // 家具：机と椅子・床に積んだ本・開いたままの本
  const pile = (x, y, n) => { let z = 0; for (let k = 0; k < n; k++) { const w = .07 + R() * .05, d = .055 + R() * .04, h = .02 + R() * .02, ox = (R() - .5) * .05, oy = (R() - .5) * .05; BOX(x + ox - w, y + oy - d, x + ox + w, y + oy + d, z, z + h, { col: ph === 5 ? [[90, 12, 12], [34, 20, 20], [120, 90, 40]][R() * 3 | 0] : [[120, 46, 38], [54, 70, 98], [170, 156, 124], [70, 88, 62], [96, 74, 52]][R() * 5 | 0], far: 14 }); z += h; } books += n; };
  for (const r of rooms) {
    const [mx, my] = mid(r), w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1; if (ph !== 5) lamps[at(mx | 0, my | 0)] = ph === 3 ? 0 : 2;
    if (w >= 3 && h >= 3 && ph !== 5 && R() < .75) {
      BOX(mx - .32, my - .22, mx + .32, my + .22, .33, .36, { ...wood, solid: true }); for (const [a, b] of [[-.3, -.2], [.27, -.2], [-.3, .17], [.27, .17]]) BOX(mx + a, my + b, mx + a + .03, my + b + .03, 0, .33, wood);
      BOX(mx - .13, my - .08, mx + .13, my + .08, .36, .372, { tex: T.page, ts: 480 }); BOX(mx - .003, my - .08, mx + .003, my + .08, .372, .376, { col: [90, 70, 50] }); books++;
      const c = my + .36; BOX(mx - .13, c - .12, mx + .13, c + .12, .19, .215, { ...wood, solid: true }); BOX(mx - .13, c + .1, mx + .13, c + .12, .215, .46, wood); for (const [a, b] of [[-.12, -.11], [.1, -.11], [-.12, .1], [.1, .1]]) BOX(mx + a, c + b, mx + a + .02, c + b + .02, 0, .19, wood);
    }
    const n = 1 + (R() * w * h / 5 | 0); for (let k = 0; k < n; k++) { const x = r.x0 + .3 + R() * (w - .6), y = r.y0 + .3 + R() * (h - .6); if (Math.hypot(x - mx, y - my) > .75 && !nearDoor(x | 0, y | 0)) pile(x, y, 2 + (R() * 7 | 0)); }
  }
  if (ph === 5) for (let y = 2; y < MH - 1; y += 5) for (let x = 2; x < MW - 1; x += 3) lamps[at(x, y)] = 2;
  // フェーズ 3：床に散らばる、形の定まらない物（踏むと転ぶ・刺さる）
  if (ph === 3) for (const r of rooms) for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) {
    if (R() < .3) { const q = { x: x + .25 + R() * .5, y: y + .25 + R() * .5, sharp: R() < .45, r: .2 }; hazards.push(q); }
    for (let k = 0; k < 2; k++) if (R() < .5) { const a = x + R(), b = y + R(), s = .02 + R() * .05; BOX(a, b, a + s, b + s * 1.4, 0, .02 + R() * .06, { col: [70, 66, 64], far: 7 }); }
  }
  hazards.forEach(q => { q.b = []; const n = 4 + (R() * 4 | 0); for (let k = 0; k < n; k++) { const s = .025 + R() * .06, a = (R() - .5) * .22, b = (R() - .5) * .22, c = q.sharp ? [150, 146, 140] : [104, 92, 84]; q.b.push(BOX(q.x + a - s, q.y + b - s, q.x + a + s, q.y + b + s, 0, q.sharp && k < 3 ? .1 + R() * .14 : .04 + R() * .09, { col: c.map(v => v * (.7 + R() * .4)), far: 9 })); if (q.sharp && k < 3) { const e = q.b[k]; e.x0 += s * .7; e.x1 -= s * .7; e.y0 += s * .7; e.y1 -= s * .7; } } });
  // フェーズ 5 の題材の置き物（棚の列のあいだの、通路のじゃまにならない所）
  if (opt.th) for (let y = 2; y < MH - 2; y += 2) for (const x of [2.5, 12.5]) {
    if (R() < .35 || nearDoor(x | 0, y)) continue; const X = x + (R() - .5) * .3, Y = y + .5, k = opt.th;
    if (k === 'fire') for (let q = 0; q < 9; q++) { const a = (R() - .5) * .34, b = (R() - .5) * .34, z = .05 + R() * .07, e = R() * 6, F = (s, z0, z1, col) => BOX(X + a - s, Y + b - s, X + a + s, Y + b + s, z0, z1, { col, emit: 1 }); F(.028, 0, z, [250, 190, 90]); F(.018, z, z * 2, [236, 118, 36]); const f = F(.008, z * 2, z * 3, [170, 48, 18]); f.flame = e; f.zb = z * 2; }
    else if (k === 'ice') for (let q = 0; q < 4; q++) { const a = (R() - .5) * .3, b = (R() - .5) * .3, s = .03 + R() * .05, up = R() < .4; BOX(X + a - s, Y + b - s, X + a + s, Y + b + s, up ? .6 + R() * .2 : 0, up ? 1 : .2 + R() * .6, { col: [176, 208, 226] }); }
    else if (k === 'wood') { BOX(X - .09, Y - .09, X + .09, Y + .09, 0, 1, { tex: T.w_wood.near, solid: true }); for (let q = 0; q < 4; q++) { const a = (R() - .5) * .7, b = (R() - .5) * .7; BOX(Math.min(X, X + a), Y + b * .2, Math.max(X, X + a) + .02, Y + b * .2 + .03, .7 + R() * .25, .73 + R() * .25, { col: [48, 38, 30] }); } }
    else if (k === 'clock') { BOX(X - .13, Y - .1, X + .13, Y + .1, 0, .9, { tex: T.frame, solid: true }); BOX(X - .1, Y - .106, X + .1, Y + .106, .6, .84, { col: [214, 194, 150] }); for (const e of [-.11, .107]) { BOX(X - .008, Y + e, X + .008, Y + e + .003, .72, .82, { col: [20, 12, 10] }); BOX(X, Y + e, X + .06, Y + e + .003, .715, .73, { col: [20, 12, 10] }); } BOX(X - .03, Y - .104, X + .03, Y + .104, .2, .3, { col: [176, 130, 60] }); }
    else for (let q = 0; q < 3; q++) { const a = (R() - .5) * .4, b = (R() - .5) * .3; BOX(X + a - .12, Y + b - .02, X + a + .12, Y + b + .02, .0, .05 + R() * .08, { tex: T.frame }); }
  }

  const water = ph === 4 || opt.th === 'sea';
  const w = createWorld({ name: 'level901n', MW, MH, map, rand: R, LR: 5, fogK: S.fogK, eye: .52, fog: S.fog, ambient: S.amb, lightRadius: 4, lightPower: S.pow, wallVarRate: [2, 2], ceilStainRate: 0, floorVarFn: () => ph === 2 && R() < .22 ? 1 : 0,
    tex: { walls: [S.wall], floor: S.floor, floors: S.floors, ceil: [S.ceil], light: S.lamp, deadLight: S.ceil, doors: {} }, panelFn: (x, y) => lamps[at(x, y)] });
  // 窓から入る昼の光：窓の正面の壁と床を明るくする
  for (const m of [w.lmap, w.fmap]) for (let j = 0; j < w.LH; j++) for (let i = 0; i < w.LW; i++) { const x = (i + .5) / w.LR, y = (j + .5) / w.LR, q = j * w.LW + i; if (map[at(x | 0, y | 0)]) continue; if (ph === 1 && x > P.hallX + 1) { m[q] = m[q] + .2; continue; } if (y > 3) continue; for (const [a, b] of day) m[q] += 1.15 * Math.exp(-((x - a) ** 2) * 1.5) * (.35 + .65 * Math.max(0, y - 2)); }
  Object.assign(w, { boxes, sprites, faceTex, rooms, shelves, hazards, books, ph, th: opt.th || null, doorsAt: doors, crackAt: crack, posterAt: post });
  if (water) { w.water = true; w.reflect = .42; } w.boxFar = 22; w.boxMin = 1.6;
  if (P.spawn) w.spawn = P.spawn;
  else {                                              // 本棚や机に重ならない、大きい部屋の空いた所
    const r = big[0], ok = (x, y) => !boxes.some(b => b.solid && x > b.x0 - .26 && x < b.x1 + .26 && y > b.y0 - .26 && y < b.y1 + .26); let s = null; for (let k = 0; k < 300 && !s; k++) { const x = r.x0 + .4 + R() * (r.x1 - r.x0 + .2), y = r.y0 + .4 + R() * (r.y1 - r.y0 + .2); if (ok(x, y) && !hazards.some(h => Math.hypot(h.x - x, h.y - y) < .5)) s = { x, y }; }
    const [mx, my] = mid(r); s = s || { x: r.x0 + .5, y: r.y0 + .5 }; w.spawn = { ...s, a: Math.atan2(my - s.y, mx - s.x) };
  }
  return w;
}
