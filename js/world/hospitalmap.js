// ---------- 以前の Level 14（The Military Hospital）の間取り ----------
// ・幅 1 マスの廊下が碁盤の目に通り、そのあいだに病室・手術室などが並ぶ。外側の廊下には、霧しか見えない窓がある
// ・壁・床・天井はマス目の描画（renderer.js）。家具・梁・戸口は面で組み立て、hospital.js が重ねて描く
// ・着いた手術室から正面玄関（Level 2）まで、床に矢印が描かれている。ほかの出口は 409 番の扉・スタッフルームの 312 番の扉・崩れた天井・歩き続ける廊下
const T_HSWIN = 70, T_HS409 = 71, T_HS312 = 72, T_HSGATE = 73, T_HSSTUCK = 74;
const HS = { PX: 19, PY: 12, NX: 4, NY: 3, WALK: 210 };      // 廊下の間隔 / 区画の数 / 廊下を歩き続けて Level 16 に着く距離

// ================= 家具（B：l10Kit、x・y：床の上の位置、a：向き。solid は [x0,y0,x1,y1]） =================
const HSF = {
  // 病院の寝台。長さは x 方向。op：手術台（背もたれが上がり、苔むした布）
  bed(B, S, op) {
    const T = HST, L = .34, w = .14, z = op ? .24 : .17, f = op ? T.rust : T.white;
    for (const [x, y] of [[-L, -w], [L, -w], [-L, w], [L, w]]) B.bar([x, y, 0], [x, y, z], .009, f);
    for (const s of [-1, 1]) { B.bar([-L, s * w, z], [L, s * w, z], .01, f); B.bar([-L, s * w, z * .4], [L, s * w, z * .4], .006, f); }
    if (op) { B.box(-L, -w - .01, .1, w + .01, z, z + .045, T.moss); for (const s of [-1, 1]) B.quad([[.1, s * (w + .01), z], [.4, s * (w + .01), z + .1], [.4, s * (w + .01), z + .145], [.1, s * (w + .01), z + .045]], [0, 0, .3, 0, .3, .05, 0, .05], [0, s, 0], T.moss, { two: true }); B.quad([[.1, -w - .01, z + .045], [.4, -w - .01, z + .145], [.4, w + .01, z + .145], [.1, w + .01, z + .045]], [0, 0, .3, 0, .3, .3, 0, .3], [-.3, 0, .95], T.moss, { two: true }); B.quad([[.4, -w - .01, z + .1], [.4, w + .01, z + .1], [.4, w + .01, z + .145], [.4, -w - .01, z + .145]], [0, 0, .3, 0, .3, .05, 0, .05], [1, 0, 0], T.moss, { two: true }); }
    else { B.box(-L + .02, -w, L - .02, w, z, z + .05, T.linen); B.box(L - .15, -w + .03, L - .03, w - .03, z + .05, z + .085, T.linen, { col: [225, 225, 225] }); for (const [s, h] of [[-1, .3], [1, .38]]) { for (const y of [-w, w]) B.bar([s * L, y, 0], [s * L, y, h], .01, f); B.bar([s * L, -w, h], [s * L, w, h], .01, f); for (let k = 1; k < 4; k++) B.bar([s * L, -w + k * w / 2, z], [s * L, -w + k * w / 2, h], .005, f); } }
    S.push([-L - .02, -w - .02, L + .04, w + .02]);
  },
  // 天井から下がる大きな手術灯。皿は斜め下（-x の側）を向く
  lamp(B) {
    const T = HST, c = [0, 0, .66], n = [-.9, 0, -.43], u = [0, 1, 0], v = [-.43, 0, .9], N = 18, r = .27, at = (a, q, d) => [0, 1, 2].map(k => c[k] + (u[k] * Math.cos(a) + v[k] * Math.sin(a)) * q + n[k] * d), uv = a => [.5 + Math.cos(a) * .497, .5 - Math.sin(a) * .497], lit = { emit: [.92, .95, .9], two: true };
    for (let i = 0; i < N; i += 2) { const A = [i, i + 1, i + 2].map(k => k / N * 6.2832); B.quad([at(0, 0, .03), ...A.map(a => at(a, r, .05))], [.5, .5, ...A.flatMap(uv)], n, T.lamp, lit); B.quad([at(0, 0, -.09), ...A.map(a => at(a, r * .72, -.06))], [0, 0, ...A.flatMap(uv)], n.map(k => -k), T.iron, { two: true }); }
    for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, m = (a + b) / 2, q = [0, 1, 2].map(k => u[k] * Math.cos(m) + v[k] * Math.sin(m)); B.quad([at(a, r, .05), at(b, r, .05), at(b, r * .72, -.06), at(a, r * .72, -.06)], [i * .1, 0, i * .1 + .1, 0, i * .1 + .1, .12, i * .1, .12], q, T.green, { two: true }); if (i > 8) B.bar(at(a, r + .035, 0), at(b, r + .035, 0), .009, T.green); }
    B.bar(at(3.1416, r + .035, 0), at(3.1416, r * .7, -.05), .008, T.green); B.bar(at(0, r + .035, 0), at(0, r * .7, -.05), .008, T.green);
    B.bar([.08, 0, .72], [.2, 0, .93], .022, T.green); B.bar([.2, 0, .93], [-.25, .28, .97], .024, T.green); B.bar([-.62, .3, .975], [.6, .22, .975], .016, T.green); B.bar([-.62, .36, .985], [.6, .28, .985], .01, T.iron); for (const x of [-.6, 0, .58]) B.bar([x, .3 - x * .06, .97], [x, .3 - x * .06, 1.05], .008, T.iron);
  },
  cart(B, S) { const T = HST; for (const [x, y] of [[-.13, -.09], [.13, -.09], [-.13, .09], [.13, .09]]) B.bar([x, y, 0], [x, y, .27], .006, T.rust); for (const z of [.09, .25]) B.box(-.15, -.1, .15, .1, z, z + .012, T.rust); B.cyl(-.07, 0, .275, 'z', .035, .013, T.white, T.white, 8); B.box(.02, -.05, .11, .02, .262, .29, T.iron); S.push([-.15, -.1, .15, .1]); },
  iv(B, S, h = .56) { const T = HST; for (let k = 0; k < 3; k++) B.bar([0, 0, .03], [Math.cos(k * 2.1) * .08, Math.sin(k * 2.1) * .08, .008], .006, T.iron); B.bar([0, 0, 0], [0, 0, h], .006, T.iron); B.bar([-.05, 0, h], [.05, 0, h], .005, T.iron); B.box(-.062, -.012, -.034, .012, h - .1, h - .01, T.white); },
  // 薬品棚（kit：救急箱を載せる）
  shelf(B, S, kit) { const T = HST; for (const [x, y] of [[-.28, -.09], [.28, -.09], [-.28, .09], [.28, .09]]) B.bar([x, y, 0], [x, y, .62], .009, T.rust); for (const z of [.06, .24, .42, .6]) B.box(-.29, -.1, .29, .1, z, z + .012, T.rust); for (let k = 0; k < 7; k++) { const x = -.22 + k * .07, z = [.072, .252, .432][k % 3]; if (kit && k % 3 === 2 && x > -.12 && x < .12) continue; B.cyl(x, .02 * (k % 2), z + .035, 'z', .015, .035, k % 2 ? T.green : T.white, T.white, 6); } S.push([-.3, -.11, .3, .11]); },
  kit(B, z) { B.box(-.075, -.05, .075, .05, z, z + .09, HST.kit, { fit: true }); B.flat(-.075, -.05, .075, .05, z + .0905, 1, HST.kit, { fit: true }); },
  cabinet(B, S) { const T = HST; B.box(-.17, -.08, .17, .08, .03, .55, T.white); B.bar([0, -.082, .08], [0, -.082, .5], .003, T.iron); for (const s of [-1, 1]) { B.bar([s * .03, -.085, .25], [s * .03, -.085, .32], .006, T.iron); B.bar([s * .15, -.06, 0], [s * .15, -.06, .03], .008, T.iron); } S.push([-.18, -.1, .18, .09]); },
  sink(B, S) { const T = HST; B.box(-.11, -.1, .11, .08, .2, .28, T.white); B.flat(-.09, -.08, .09, .06, .2815, 1, T.iron, { col: [70, 66, 60] }); B.bar([0, .06, .28], [0, .06, .36], .007, T.iron); B.bar([0, .06, .36], [0, -.01, .35], .006, T.iron); B.bar([0, .04, 0], [0, .04, .2], .016, T.rust); S.push([-.12, -.11, .12, .1]); },
  desk(B, S) { const T = HST; B.box(-.24, -.12, .24, .12, .225, .245, T.wood); for (const s of [-1, 1]) B.box(s * .2 - .035, -.1, s * .2 + .035, .1, 0, .225, T.wood); B.quad([[-.12, -.07, .2465], [.02, -.09, .2465], [.04, .05, .2465], [-.1, .07, .2465]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, 1], T.paper); B.box(.1, -.03, .17, .06, .245, .3, T.iron); S.push([-.25, -.13, .25, .13]); },
  chair(B, S) { const T = HST; for (const [x, y] of [[-.06, -.06], [.06, -.06], [-.06, .06], [.06, .06]]) B.bar([x, y, 0], [x, y, y > 0 ? .28 : .14], .007, T.rust); B.box(-.07, -.07, .07, .07, .14, .155, T.wood); B.box(-.07, .055, .07, .068, .2, .28, T.wood); S.push([-.08, -.08, .08, .08]); },
  wheelchair(B, S) { const T = HST; for (const s of [-1, 1]) { const y = s * .105; B.quad([[-.1, y, .2], [.1, y, .2], [.1, y, 0], [-.1, y, 0]], [0, 0, .999, 0, .999, .999, 0, .999], [0, s, 0], T.wheel, { two: true }); B.bar([-.03, s * .085, .15], [.1, s * .085, .15], .007, T.iron); B.bar([-.03, s * .085, .15], [-.07, s * .085, .32], .007, T.iron); B.bar([-.07, s * .085, .32], [-.12, s * .085, .32], .007, T.iron); B.bar([.1, s * .085, .15], [.15, s * .06, .03], .006, T.iron); B.box(.13, s * .05 - .03, .19, s * .05 + .03, .025, .032, T.iron); } B.box(-.05, -.085, .1, .085, .14, .155, T.moss); B.quad([[-.035, -.085, .155], [-.035, .085, .155], [-.068, .085, .31], [-.068, -.085, .31]], [0, 0, .17, 0, .17, .16, 0, .16], [1, 0, .2], T.moss, { two: true }); S.push([-.11, -.11, .16, .11]); },
  lockers(B, S, n = 3) { for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * .15; B.box(x - .072, -.07, x + .072, .07, 0, .56, HST.locker, { fit: true }); } S.push([-n * .076, -.08, n * .076, .08]); },
  tub(B, S) { const T = HST; for (const s of [-1, 1]) { B.box(-.28, s * .12 - .015, .28, s * .12 + .015, .04, .2, T.white); B.box(s * .27 - .015, -.12, s * .27 + .015, .12, .04, .2, T.white); } B.flat(-.27, -.12, .27, .12, .09, 1, T.rot, { col: [90, 90, 90] }); for (const [x, y] of [[-.24, -.1], [.24, -.1], [-.24, .1], [.24, .1]]) B.bar([x, y, 0], [x, y, .05], .012, T.iron); S.push([-.29, -.14, .29, .14]); },
  // 天井が落ちてできた瓦礫の山（登れる）
  heap(B, S, R) { l14Dome(B, 0, 0, .62, .5, .34, HST.plaster, .12); l14Dome(B, .3, .24, .34, .3, .16, HST.plaster, .16); for (let k = 0; k < 9; k++) { const a = R() * 6.28, r = R() * .4, L = .3 + R() * .35, b = a + 1.6 + R(); const x = Math.cos(a) * r, y = Math.sin(a) * r; B.bar([x - Math.cos(b) * L, y - Math.sin(b) * L, .04 + R() * .14], [x + Math.cos(b) * L, y + Math.sin(b) * L, .2 + R() * .3], .016 + R() * .012, k % 2 ? HST.rot : HST.wood); } S.push([-.42, -.34, .42, .34]); },
  debris(B, S, R) { for (let k = 0; k < 6; k++) { const a = R() * 6.28, x = (R() - .5) * .6, y = (R() - .5) * .6, L = .08 + R() * .2; B.bar([x - Math.cos(a) * L, y - Math.sin(a) * L, .012], [x + Math.cos(a) * L, y + Math.sin(a) * L, .014 + R() * .03], .01 + R() * .008, HST.rot); } for (let k = 0; k < 3; k++) l14Dome(B, (R() - .5) * .6, (R() - .5) * .6, .05 + R() * .06, .05 + R() * .05, .03 + R() * .03, HST.plaster, .15); },
};

function buildHospital(seed) {
  const R = mulberry32(seed), ri = (a, b) => a + ((R() * (b - a + 1)) | 0), { PX, PY, NX, NY } = HS, MW = NX * PX + 3, MH = NY * PY + 3, n = MW * MH, map = new Uint8Array(n).fill(T_WALL), hall = new Uint8Array(n), at = (x, y) => y * MW + x;
  for (let j = 0; j <= NY; j++) for (let x = 1; x < MW - 1; x++) { map[at(x, 1 + j * PY)] = 0; hall[at(x, 1 + j * PY)] = 1; }
  for (let i = 0; i <= NX; i++) for (let y = 1; y < MH - 1; y++) { map[at(1 + i * PX, y)] = 0; hall[at(1 + i * PX, y)] = 1; }
  // ---- 部屋：区画ごとに 3 部屋 × 2 段。上の段は上の廊下、下の段は下の廊下へ開く ----
  const rooms = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) for (const up of [true, false]) {
    const bx = 1 + i * PX, by = 1 + j * PY, ws = [[5, 5, 4], [4, 5, 5], [5, 4, 5], [10, 5]][(R() * 4) | 0]; let x = bx + 2;
    for (const w of ws) {
      const r = { x0: x, x1: x + w - 1, y0: up ? by + 2 : by + 7, y1: up ? by + 5 : by + 10, up, w, id: rooms.length }; if (w === 10) r.x1 = x + 9;
      for (let y = r.y0; y <= r.y1; y++) for (let q = r.x0; q <= r.x1; q++) map[at(q, y)] = 0;
      r.dx = ri(r.x0 + 1, r.x1 - 1); r.dy = up ? r.y0 - 1 : r.y1 + 1; r.cx = (r.x0 + r.x1 + 1) / 2; r.cy = (r.y0 + r.y1 + 1) / 2; r.ny = up ? -1 : 1; rooms.push(r); x += w + 1;
    }
  }
  // ---- 役割を決める ----
  const small = rooms.filter(r => r.w < 10), take = f => { const c = small.filter(r => !r.kind && (!f || f(r))); const r = c[(R() * c.length) | 0]; return r; };
  const start = take(r => r.w === 5 && r.y0 > PY && r.y1 < MH - PY); start.kind = 'op';
  const far = d => r => Math.hypot(r.cx - start.cx, r.cy - start.cy) > d;
  const r409 = take(far(14)); r409.kind = 'sealed'; const staff = take(far(12)); staff.kind = 'staff'; const fallen = take(far(12)); fallen.kind = 'fallen';
  for (const [k, c] of [['sealed', 9], ['op', 3], ['store', 6], ['wash', 5], ['fallen2', 4]]) for (let t = 0; t < c; t++) { const r = take(); if (r) r.kind = k; }
  for (const r of rooms) if (!r.kind) r.kind = r.w === 10 ? 'ward' : R() < .7 ? 'ward' : 'store';
  for (const r of rooms) map[at(r.dx, r.dy)] = r === r409 && l20Has('Level 409') ? T_HS409 : r.kind === 'sealed' ? T_HSSTUCK : 0;
  // スタッフルームの奥の壁に 312 番
  staff.bx = ri(staff.x0 + 1, staff.x1 - 1); staff.by = staff.up ? staff.y1 + 1 : staff.y0 - 1; if (l20Has('Level 312')) map[at(staff.bx, staff.by)] = T_HS312;
  // ---- 正面玄関：手術室から遠い、外側の廊下の突き当たり ----
  const W0 = { map, MW, MH }, dist = bfs(W0, start.dx, start.dy), ends = [];
  for (let j = 0; j <= NY; j++) { ends.push([0, 1 + j * PY, 1, 0], [MW - 1, 1 + j * PY, -1, 0]); } for (let i = 1; i < NX; i++) ends.push([1 + i * PX, 0, 0, 1], [1 + i * PX, MH - 1, 0, -1]);
  const good = ends.filter(e => dist[at(e[0] + e[2], e[1] + e[3])] > 38), gate = good[(R() * good.length) | 0]; map[at(gate[0], gate[1])] = T_HSGATE;
  // ---- 外側の廊下の窓 ----
  const wins = [];
  for (let x = 3; x < MW - 3; x += 3) for (const y of [0, MH - 1]) if (map[at(x, y)] === T_WALL && R() < .7) { map[at(x, y)] = T_HSWIN; wins.push(at(x, y)); }
  for (let y = 3; y < MH - 3; y += 3) for (const x of [0, MW - 1]) if (map[at(x, y)] === T_WALL && R() < .7) { map[at(x, y)] = T_HSWIN; wins.push(at(x, y)); }
  // ---- 矢印：正面玄関から逆にたどった、いちばん短い道 ----
  const back = bfs(W0, gate[0] + gate[2], gate[1] + gate[3]), arrows = new Uint8Array(n); let ax = start.dx, ay = start.dy + start.ny, k = 0, pd = -1; const path = [];
  while (back[at(ax, ay)] > 0) {
    const c = [[1, 0, 1], [-1, 0, 2], [0, 1, 3], [0, -1, 4]].map(d => [...d, back[at(ax + d[0], ay + d[1])]]).filter(d => d[3] >= 0 && d[3] < back[at(ax, ay)]); const d = c.find(q => q[2] === pd) || c[0];
    if (d[2] !== pd || k % 4 === 0) { arrows[at(ax, ay)] = d[2]; k = 0; } path.push([ax, ay]); pd = d[2]; k++; ax += d[0]; ay += d[1];
  }
  // ---- 天井の穴 ----
  const ceilMask = new Uint8Array(n).fill(1), holes = [], hole = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) ceilMask[at(x, y)] = 0; holes.push([x0, y0, x1 + 1, y1 + 1]); };
  for (const r of rooms) { const cx = Math.floor(r.cx), cy = Math.floor(r.cy); if (r.kind === 'op') { const s = R() < .5 ? r.x0 : r.x1 - 1; const e = s === r.x0 ? s : s - 1; hole(e, r.y0 + (r.up ? 1 : 0), e + 2, r.y0 + (r.up ? 3 : 2)); r.holeX = s + 1; } else if (r.kind === 'fallen') hole(cx - 1, r.up ? cy - 1 : cy - 1, cx, cy); else if (r.kind === 'fallen2' || (r.kind === 'ward' && R() < .3)) hole(ri(r.x0, r.x1 - 1), cy - 1, ri(r.x0, r.x1 - 1), cy); }
  for (const h of holes) if (h[2] <= h[0]) { const a = h[0], b = h[2] - 1; h[0] = b; h[2] = a + 1; for (let y = h[1]; y < h[3]; y++) for (let x = h[0]; x < h[2]; x++) ceilMask[at(x, y)] = 0; }
  // ---- 明かり：天井の穴・窓・まだ点いている蛍光灯 ----
  const lamps = []; for (let i = 0; i < n; i++) if (hall[i] && R() < .1) { const x = i % MW, y = (i / MW) | 0; if (!lamps.some(l => Math.hypot(l[0] - x, l[1] - y) < 7)) lamps.push([x, y, R() < .3]); }
  for (const r of rooms) if (r === staff || (['ward', 'store', 'wash'].includes(r.kind) && !holes.some(h => h[0] >= r.x0 && h[2] <= r.x1 + 1 && h[1] >= r.y0 && h[3] <= r.y1 + 1) && R() < .5)) lamps.push([Math.floor(r.cx), Math.floor(r.cy), R() < .3]);
  const lit = new Uint8Array(n); for (const l of lamps) lit[at(l[0], l[1])] = 2; for (const h of holes) for (let y = h[1]; y < h[3]; y++) for (let x = h[0]; x < h[2]; x++) lit[at(x, y)] = 2;
  for (const i of wins) { const x = i % MW, y = (i / MW) | 0; lit[at(Math.max(1, Math.min(MW - 2, x)), Math.max(1, Math.min(MH - 2, y)))] = 2; } lit[at(gate[0] + gate[2], gate[1] + gate[3])] = 2;
  const w = createWorld({ name: 'level14old', hosp: true, MW, MH, map, rand: R, LR: 4, fogK: .075, eye: .5, fog: [46, 46, 42], ambient: .24, damp: .3, lightRadius: 5, lightPower: 2.4, wallVarRate: [2, 2], ceilStainRate: .32, ceilMask, sky: [640, 640, 628], skyLow: [560, 560, 548],
    tex: { walls: HST.walls, floor: HST.floors[0], floors: HST.floors, ceil: HST.ceil, light: HST.ceil[0], deadLight: HST.ceil[0], doors: { [T_HSWIN]: HST.win, [T_HS409]: HST.d409, [T_HS312]: HST.d312, [T_HSGATE]: HST.gate, [T_HSSTUCK]: HST.stuck } },
    floorVarFn: (x, y) => arrows[at(x, y)], panelFn: (x, y) => lit[at(x, y)] });
  for (const m of [w.lmap, w.fmap]) for (let i = 0; i < m.length; i++) m[i] *= 1.3 + 1.3 * Math.max(0, m[i] - .24);      // 穴や窓から入る霧の明かりを、はっきり明るく
  for (let i = 0; i < n; i++) { const r = R(); w.wallVar[i] = r < .3 ? 0 : r < .62 ? 1 : r < .76 ? 2 : r < .86 ? 3 : r < .91 ? 4 : 5 + ((R() * 4) | 0); }
  Object.assign(w, { hall, rooms, start, staff, fallen, r409, gate, wins, path, holes, lamps, cellTex: new Map(), boxes: [], items: [], planks: [], ghosts: [], uses: [] });
  // ---- 水たまりの深さ（ライトマップと同じ細かさ。0.5 あたりで水が見え始める） ----
  const wet = w.wet = new Float32Array(w.LW * w.LH), ph = R() * 99;
  const pools = holes.map(h => [(h[0] + h[2]) / 2, (h[1] + h[3]) / 2, 2.3 + R()]); for (let t = 0; t < 26; t++) { const i = (R() * path.length) | 0, q = R() < .4 ? path[i] : [ri(1, MW - 2), ri(1, MH - 2)]; pools.push([q[0] + R(), q[1] + R(), .8 + R() * 1.3]); }
  for (let y = 0; y < w.LH; y++) for (let x = 0; x < w.LW; x++) { const X = (x + .5) / w.LR, Y = (y + .5) / w.LR; let v = 0; for (const p of pools) { const d = Math.hypot(X - p[0], Y - p[1]) / p[2]; if (d < 1.3) v = Math.max(v, 1.05 - d * .8); } wet[y * w.LW + x] = v + Math.sin(X * 1.7 + ph) * Math.sin(Y * 1.9 + ph) * .13; }

  // ================= 立体 =================
  const light = (x, y, z, nx, ny, nz) => { const s = sampleL(w, w.lmap, x, y) * 1.02 * (.74 + .26 * nz + .08 * (nx * .6 + ny * .8)); l9Out[0] = s * 1.02; l9Out[1] = s; l9Out[2] = s * .97; };
  const put = (x, y, a, f, ...arg) => {                      // a：0・1・2・3 で 90 度ずつ。中途半端な向きは家具の当たり判定を広めに取る
    const o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, light), S = []; f(B, S, ...arg); w.items.push({ x, y, r: 1, q: B.Q });
    for (const s of S) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [px, py] of [[s[0], s[1]], [s[2], s[1]], [s[2], s[3]], [s[0], s[3]]]) { const q = B.wp(px, py); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } w.boxes.push({ x0, y0, x1, y1, z0: 0, z1: .5, hidden: true, solid: true }); }
    return B;
  };
  const use = (x, y, id, more) => { const s = { x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, ...more }; w.sprites.push(s); return s; }, H = Math.PI / 2;
  // 戸口：上の垂れ壁と、両側の枠
  for (const r of rooms) if (!map[at(r.dx, r.dy)]) {
    const B = l10Kit({ x: r.dx + .5, y: r.dy + .5, c: 1, s: 0 }, light), T = HST, t = .13, zt = .78, c = { step: .5 };
    for (const s of [-1, 1]) { B.wall(false, s * .501, -.5, .5, zt, 1, [0, s, 0], T.tile, c); for (const q of [-1, 1]) { B.wall(false, s * .501, q > 0 ? .5 - t : -.5, q > 0 ? .5 : -.5 + t, 0, zt, [0, s, 0], T.tile, c); B.bar([q * (.5 - t), s * .5, 0], [q * (.5 - t), s * .5, zt], .014, T.wood); } B.bar([-.5 + t, s * .5, zt], [.5 - t, s * .5, zt], .014, T.wood); B.wall(true, s * (.5 - t), -.5, .5, 0, zt, [-s, 0, 0], T.tile, c); }
    B.flat(-.5 + t, -.5, .5 - t, .5, zt, -1, T.plaster); w.items.push({ x: r.dx + .5, y: r.dy + .5, r: .8, q: B.Q });
    for (const s of [0, 1]) w.boxes.push({ x0: r.dx + (s ? 1 - t : -.01), x1: r.dx + (s ? 1.01 : t), y0: r.dy, y1: r.dy + 1, z0: 0, z1: 1, hidden: true, solid: true });
    if (R() < .45 && r.kind !== 'op') { const s = R() < .5 ? -1 : 1, D = l10Kit({ x: r.dx + .5 + s * .35, y: r.dy + .5 - r.ny * .47, c: Math.cos(-r.ny * H + s * r.ny * .25), s: Math.sin(-r.ny * H + s * r.ny * .25) }, light); D.box(0, -.014, .66, .014, 0, .75, T.white, { col: [150, 168, 156] }); w.items.push({ x: r.dx + .5, y: r.dy + .5 - r.ny * .8, r: .7, q: D.Q }); }   // 開いたままの扉
  }
  // 天井の穴：残った梁と、折れて垂れた板
  for (const h of holes) {
    const o = { x: 0, y: 0, c: 1, s: 0 }, B = l10Kit(o, light), T = HST, [x0, y0, x1, y1] = h;
    for (let x = x0 + .3; x < x1; x += .62) { const br = R() < .35, m = y0 + (y1 - y0) * (.3 + R() * .3); if (br) { B.bar([x, y0 - .1, 1.03], [x + .05, m, .9 - R() * .12], .028, T.rot); B.bar([x, y1 + .1, 1.03], [x - .04, m + .8, .97], .028, T.rot); } else B.bar([x, y0 - .1, 1.03], [x + (R() - .5) * .1, y1 + .1, 1.03], .03, T.rot); }
    for (let y = y0 + .4; y < y1; y += .8) B.bar([x0 - .1, y, 1.08], [x1 + .1, y + (R() - .5) * .3, 1.08], .02, T.iron);
    const P = 2 * (x1 - x0 + y1 - y0); for (let k = 0; k < P * 3; k++) { let t = R() * P, x, y, nx = 0, ny = 0; const a = x1 - x0, b = y1 - y0; if (t < a) { x = x0 + t; y = y0; ny = 1; } else if ((t -= a) < b) { x = x1; y = y0 + t; nx = -1; } else if ((t -= b) < a) { x = x0 + t; y = y1; ny = -1; } else { x = x0; y = y0 + t - a; nx = 1; } const L = .1 + R() * .42, z = 1 - R() * R() * .3; B.quad([[x - ny * .05, y - nx * .05, 1], [x + ny * .05, y + nx * .05, 1], [x + ny * .045 + nx * L, y + nx * .045 + ny * L, z], [x - ny * .05 + nx * L * .9, y - nx * .05 + ny * L * .9, z]], [0, 0, 0, .1, L, .1, L, 0], [0, 0, -1], k % 3 ? T.rot : T.wood, { two: true }); }
    w.items.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: 2.4, q: B.Q });
  }
  // 点いている蛍光灯（傾いて下がっている）
  for (const l of lamps) { const B = l10Kit({ x: l[0] + .5, y: l[1] + .5, c: 1, s: 0 }, light), t = (R() - .5) * .08, e = { emit: [1.4, 1.5, 1.42], two: true }; B.box(-.3, -.045, .3, .045, .955, .985, HST.white); const q = B.bar([-.27, 0, .945 + t * .2], [.27, 0, .945 - t], .013, HST.white, e); w.items.push({ x: l[0] + .5, y: l[1] + .5, r: .5, q: B.Q, tube: l[2] ? B.Q.slice(-4) : null }); }
  // ---- 部屋ごとの家具 ----
  const kits = []; const kitAt = (x, y, z, a) => { put(x, y, a, B => HSF.kit(B, z)); kits.push(use(x, y, 'hskit', {})); };
  for (const r of rooms) {
    const iy = r.up ? 1 : -1, back = r.up ? r.y1 + 1 : r.y0, front = r.up ? r.y0 : r.y1 + 1;            // iy：戸口から奥への向き
    if (r.kind === 'op') {
      const s = r.holeX > r.cx ? 1 : -1; r.s = s; put(r.cx + .1 * s, r.cy + .25 * iy, s > 0 ? 0 : Math.PI, (B, S) => HSF.bed(B, S, true)); put(r.cx + .12 * s, r.cy + .1 * iy, Math.atan2(r.cy - (r.dy + .5), r.cx - (r.dx + .5)) + .3 * s * iy, HSF.lamp); w.items[w.items.length - 1].hang = true;
      put(r.cx - .75 * s, r.cy + .75 * iy, .4, HSF.cart); put(r.cx + .1, back - .16 * iy, r.up ? 0 : Math.PI, HSF.cabinet); put(r.cx - 1.4 * s, back - .14 * iy, r.up ? 0 : Math.PI, HSF.sink); put(r.cx + 1.2 * s, r.cy - .5 * iy, 0, HSF.debris, R); put(r.cx - .6, front + .5 * iy, 0, HSF.debris, R); r.bed = [r.cx + .1 * s, r.cy + .25 * iy];
    } else if (r.kind === 'ward') {
      for (let x = r.x0 + .5, k = 0; x < r.x1 + 1; x += 1.15, k++) { if (R() < .84) { put(x, back - .46 * iy, r.up ? H : -H, HSF.bed); if (R() < .5) put(x + .28, back - .2 * iy, 0, HSF.iv); if (R() < .04) kitAt(x, back - .45 * iy, .225, H); } if (Math.abs(x - r.dx - .5) > 1.05 && R() < .6) put(x, front + .46 * iy, r.up ? -H : H, HSF.bed); }
      if (R() < .5) put(r.cx, r.cy, R() * 6, HSF.wheelchair); if (R() < .6) put(r.x0 + 1 + R() * (r.w - 2), r.cy, R() * 6, HSF.debris, R);
    } else if (r.kind === 'staff') {
      const s = staff.bx + .5 > r.cx ? -1 : 1, X = s > 0 ? r.x1 + 1 : r.x0; put(X - .14 * s, r.cy, -H * s, (B, S) => HSF.lockers(B, S, 5)); put(r.cx + .5 * s, r.cy + .2, H, HSF.desk); put(r.cx + .2 * s, r.cy + .2, H, HSF.chair); use(r.cx + .5 * s, r.cy + .2, 'hsnote'); put(r.cx - .7, front + .6 * iy, 1, HSF.chair);
      const Sg = l10Kit({ x: r.dx + .5, y: r.dy + .5 + r.ny * .515, c: r.ny < 0 ? 1 : -1, s: 0 }, light), sg = hsSign('STAFF ONLY'); Sg.quad([[-.24, 0, .93], [.24, 0, .93], [.24, 0, .83], [-.24, 0, .83]], [0, .3, .999, .3, .999, .7, 0, .7], [0, -1, 0], sg, { two: true }); w.items.push({ x: r.dx + .5, y: r.dy + .5 + r.ny * .5, r: .5, q: Sg.Q });
    } else if (r.kind === 'store') {
      for (let x = r.x0 + .5, k = 0; x < r.x1 + .8; x += .85, k++) if (R() < .75) { const kit = R() < .1; put(x, back - .15 * iy, r.up ? 0 : Math.PI, HSF.shelf, kit); if (kit) kitAt(x, back - .15 * iy, .432, r.up ? 0 : Math.PI); } put(r.cx, r.cy, R() * 6, HSF.debris, R); if (R() < .5) put(r.x0 + .3, r.cy, H, HSF.cabinet);
    } else if (r.kind === 'wash') { for (let x = r.x0 + .5; x < r.x1 + 1; x += .7) put(x, back - .14 * iy, r.up ? 0 : Math.PI, HSF.sink); put(r.x0 + .5, r.cy - .2, H, HSF.tub); if (R() < .6) put(r.x1 + .5, r.cy - .2, H, HSF.tub); }
    else if (r.kind === 'fallen') { const cx = Math.floor(r.cx), cy = Math.floor(r.cy) - (r.up ? 0 : 0); put(cx, cy, 0, HSF.heap, R); if (l20Has('Level 359')) r.heap = use(cx, cy, 'hsheap'); put(r.x0 + .5, r.cy, H, HSF.bed); }
    else if (r.kind === 'fallen2') { put(r.cx + .4, r.cy, 1, HSF.debris, R); put(r.cx - .6, r.cy + .5, 2, HSF.debris, R); put(r.x0 + .5, r.cy, H + .2, HSF.bed); put(r.x1 + .3, r.cy, 2, HSF.wheelchair); }
  }
  // ---- 廊下の物：車いす・寝台・瓦礫（通り抜けられるように壁へ寄せる） ----
  const onPath = new Set(path.map(p => at(p[0], p[1])));
  for (let i = 0; i < n; i++) if (hall[i] && R() < .1) { const x = i % MW, y = (i / MW) | 0, hz = (y - 1) % PY === 0, vt = (x - 1) % PX === 0; if (hz && vt) continue; const nearDoor = rooms.some(r => r.dx === x && Math.abs(r.dy - y) === 1) || arrows[i], t = R(); if (nearDoor || onPath.has(i) && t < .5) { if (!arrows[i]) put(x + .5, y + .5, 0, HSF.debris, R); continue; } const sd = R() < .5 ? .15 : .85; if (t < .3) hz ? put(x + .5, y + sd, 0, HSF.bed) : put(x + sd, y + .5, H, HSF.bed); else if (t < .55) put(x + (hz ? .5 : sd), y + (hz ? sd : .5), hz ? 0 : H, HSF.wheelchair); else if (t < .7) put(x + (hz ? .5 : sd), y + (hz ? sd : .5), 0, HSF.iv); else put(x + .5, y + .5, 0, HSF.debris, R); }
  // 「336」と書かれた包帯（アーモンドウォーターをかけると、Level ZH 336 へ外れ落ちる）
  { const r = rooms.find(q => q.kind === 'ward') || start, x = r.cx + .7, y = r.cy; put(x, y, .4, B => { B.box(.16, -.05, .25, .05, 0, .09, HST.white); B.flat(-.2, -.05, .17, .05, .004, 1, hsBand336(), { fit: true }); }); w.band = use(x, y, 'hsband'); }
  if (kits.length < 3) kitAt(start.cx - 1.7 * start.s, start.cy, 0, 0);
  // ---- 幽霊：生きていた時のように、一人で行動している ----
  const ops = rooms.filter(r => r.kind === 'op' && r !== start), wards = rooms.filter(r => r.kind === 'ward'), hy = j => 1 + j * PY + .5, vx = i => 1 + i * PX + .5;
  const gw = (kind, a, b, sp) => w.ghosts.push({ kind, mode: 'walk', a: 0, a0: a, b0: b, len: Math.hypot(b[0] - a[0], b[1] - a[1]), sp, t: R() * 200, x: a[0], y: a[1], ph: R() * 60 });
  { const j = ri(1, 2), i = ri(1, 3), i2 = ri(1, 3); gw('medic', [2.5, hy(j)], [MW - 2.5, hy(j)], .55); gw('patient', [vx(i), 2.5], [vx(i), MH - 2.5], .3); gw('medic', [vx(i2 === i ? i % 3 + 1 : i2), 2.5], [vx(i2 === i ? i % 3 + 1 : i2), MH - 2.5], .5); }
  for (const r of ops.slice(0, 2)) w.ghosts.push({ kind: 'medic', mode: 'stand', x: r.bed[0], y: r.bed[1] - .34 * (r.up ? 1 : -1), a: r.up ? H : -H, ph: R() * 60 });
  for (let t = 0; t < 4; t++) { const r = wards[(R() * wards.length) | 0], iy = r.up ? 1 : -1; w.ghosts.push({ kind: 'patient', mode: 'sit', x: r.x0 + .5 + 1.15 * ri(0, r.w > 6 ? 5 : 2), y: (r.up ? r.y1 + 1 : r.y0) - .52 * iy, a: 0, ph: R() * 60 }); }
  const sx = start.dx + .5, sy = start.up ? start.y0 + .5 : start.y1 + .5; w.spawn = { x: sx, y: sy, a: Math.atan2(start.cy + .2 * (start.up ? 1 : -1) - sy, start.cx - sx) };
  return w;
}
const hsSigns = {};
function hsSign(text) {
  if (hsSigns[text]) return hsSigns[text];
  const c = document.createElement('canvas'); c.width = c.height = TS; const g = c.getContext('2d'); g.fillStyle = '#c9c3a6'; g.fillRect(0, 0, TS, TS); g.fillStyle = '#2c2a26'; g.font = 'bold 19px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(64, 64); g.scale(.95, 1.5); g.fillText(text, 0, 0, 126); g.restore();
  const d = g.getImageData(0, 0, TS, TS).data, t = { r: new Uint8Array(TS * TS), g: new Uint8Array(TS * TS), b: new Uint8Array(TS * TS) }; for (let i = 0; i < TS * TS; i++) { t.r[i] = d[i * 4]; t.g[i] = d[i * 4 + 1]; t.b[i] = d[i * 4 + 2]; }
  return (hsSigns[text] = { near: t, far: t });
}
let hsB336 = null;
function hsBand336() { return hsB336 || (hsB336 = withMip(l53Draw(l53Flat(214, 206, 184, 8), c => { c.strokeStyle = 'rgba(120,110,90,.5)'; for (let y = 8; y < 128; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke(); } l20Text(c, [['336', 64, 66, 84, '#6a1c18', 120, .6]]); }))); }
