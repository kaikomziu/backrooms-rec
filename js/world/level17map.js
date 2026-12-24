// ---------- Level 17（廃貨物船）の地図 ----------
// 船の中の 5 つの場所を 1 枚の地図に並べ、階段で行き来する（level17.js の l17Stair）
//   1 客室のある層（青い床の廊下と客室）/ 3 上階（深緑の廊下と、浴びてはいけない光）/ 4 船橋 / 5 船倉 / 6 機関室
// 壁・床・天井はマス目、管・扉・家具・機械は部品（render/parts.js）
const T_S17DOOR = 123, T_S17EXIT = 124;      // 開けられる客室の扉 / 別の階層へ出る扉
const L17Z = {                               // 場所ごとの空気：霧の濃さと色・天井の有無・声の響き
  1: { fogK: .045, fog: [22, 24, 22] }, 3: { fogK: .075, fog: [6, 12, 10] }, 4: { fogK: .012, fog: [70, 84, 92] }, 5: { fogK: .05, fog: [8, 8, 9], open: true }, 6: { fogK: .042, fog: [12, 14, 12], open: true },
};
const l17ZoneAt = (x, y) => x > 58.99 && y < 27.5 ? 5 : x > 58.99 && y > 42 ? 6 : x > 61 && y > 28 ? 4 : y > 28 ? 3 : 1;
function buildLevel17(seed) {
  const R = mulberry32(seed), { G, T } = l17Tex(), MW = 96, MH = 72, at = (x, y) => y * MW + x, map = new Uint8Array(MW * MH).fill(T_WALL), lamps = new Uint8Array(MW * MH), cmask = new Uint8Array(MW * MH).fill(1), pit = new Uint8Array(MW * MH), kind = new Uint8Array(MW * MH);
  const rr = (a, b) => a + R() * (b - a), pk = a => a[(R() * a.length) | 0], K = l20Kit(), { sprites, use } = K, faceTex = new Map(), solids = [], parts = [], panes = [], beams = [], wraiths = [], ex = new Map(), doors = new Map();
  // kind：1 廊下 / 2 客室 / 3 上階 / 4 船橋 / 5 船倉 / 6 機関室 / 7 階段
  const open = (x0, y0, x1, y1, k) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { map[at(x, y)] = 0; kind[at(x, y)] = k; } }, sol = (x0, y0, x1, y1) => { solids.push([Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)]); }, lamp = (x, y) => { lamps[at(x, y)] = 1; };

  // ================= 間取り =================
  open(3, 8, 56, 8, 1); open(3, 18, 56, 18, 1); for (const x of [3, 20, 38, 56]) open(x, 8, x, 18, 1);
  const SL = [...[4, 9, 14, 24, 29, 34, 39, 44, 49].map(x => [x, 3, 4, 7, 1]), ...[5, 10, 15, 22, 27, 32, 40, 45, 50].flatMap(x => [[x, 10, 3, 9, -1], [x, 14, 3, 17, 1]]), ...[4, 9, 14, 19, 24, 29, 40, 45, 50].map(x => [x, 20, 4, 19, -1])]
    .map(([x, y, d, dy, s]) => ({ x, y, d, dy, s, dx: x + 1 + (R() * 2 | 0), wet: dy > 16 && x > 38 }));              // s：1 なら扉が南側（+y）
  const dry = SL.filter(s => !s.wet && s.x > 5), rooms = []; for (let k = 0; k < 11; k++) rooms.push(dry.splice(R() * dry.length | 0, 1)[0]); if (!rooms.some(r => r.dy === 7)) rooms[0] = dry.splice(dry.findIndex(r => r.dy === 7), 1)[0];
  const stores = l20Has('Level 20') ? [dry.splice(R() * dry.length | 0, 1)[0]] : [];
  for (const r of rooms) { open(r.x, r.y, r.x + 3, r.y + r.d - 1, 2); lamp(r.x + 1, r.y + 1); lamp(r.x + 2, r.y + 1); map[at(r.dx, r.dy)] = T_S17DOOR; doors.set(at(r.dx, r.dy), r); }
  const gate = (x, y, id) => { map[at(x, y)] = T_S17EXIT; ex.set(at(x, y), id); };
  for (const r of stores) gate(r.dx, r.dy, 'store'); gate(57, 8, 'russ'); if (l20Has('Level 54')) gate(2, 8, 'spiral'); if (l20Has('Level 27')) gate(2, 18, 'plank');
  // 上階：曲がり角の多い、2 マス幅の廊下
  for (const q of [[4, 32, 5, 45], [4, 32, 15, 33], [14, 32, 15, 43], [14, 42, 25, 43], [24, 30, 25, 43], [24, 30, 37, 31], [36, 30, 37, 41], [36, 40, 49, 41], [48, 34, 49, 41], [48, 34, 57, 35]]) open(...q, 3);
  open(62, 30, 79, 37, 4); open(62, 2, 93, 26, 5); open(62, 44, 93, 69, 6); gate(94, 8, 'sea'); gate(94, 19, 'sea');
  // 階段の入る奥まり：[入口の x, y, 奥への向き, 上り 1 / 下り -1, 行き先]
  const stairs = [[20, 7, 0, -1, 1, 'upper'], [38, 19, 0, 1, -1, 'hold'], [4, 46, 0, 1, -1, 'main'], [58, 34, 1, 0, 1, 'bridge'], [70, 38, 0, 1, -1, 'upperB'], [61, 14, -1, 0, 1, 'mainB'], [61, 22, -1, 0, -1, 'engine'], [61, 56, -1, 0, 1, 'holdB']];
  for (const [x, y, ix, iy, up] of stairs) for (let k = 0; k < 3; k++) { const i = at(x + ix * k, y + iy * k); map[i] = 0; kind[i] = 7; if (k) { if (up > 0) cmask[i] = 0; else pit[i] = 1; } if (!k) lamps[i] = 1; }

  // ================= 灯り =================
  for (let x = 5; x < 56; x += 3) { lamp(x, 8); if (x < 40) lamp(x, 18); } for (const x of [3, 20, 38]) for (const y of [11, 15]) lamp(x, y); lamp(56, 11); for (const x of [43, 47, 51]) lamp(x, 18);
  for (const [x, y] of [[4, 43], [5, 36], [11, 33], [19, 42], [25, 33], [28, 30], [41, 40], [48, 36], [56, 34]]) lamp(x, y);
  for (let x = 64; x < 80; x += 3) for (const y of [32, 35]) lamp(x, y); for (let x = 64; x < 94; x += 6) for (const y of [3, 8, 13, 18, 24]) lamp(x, y); for (let x = 64; x < 94; x += 5) for (const y of [46, 51, 61, 66]) lamp(x, y);

  // ================= 壁の絵 =================
  const lights = [[9, 31, 3], [16, 38, 0], [20, 44, 2], [23, 37, 1], [31, 29, 3], [38, 36, 0], [43, 42, 2], [50, 38, 0], [53, 33, 3]], lightAt = new Map(lights.map(([x, y, f], k) => [at(x, y) * 4 + f, k & 1 ? G.lightP : G.lightD])), F4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const plain = new Set([[20, 41, 3], [45, 39, 3]].map(([x, y, f]) => at(x, y) * 4 + f)), slotDoor = new Map(); for (const s of SL) slotDoor.set(at(s.dx, s.dy), s); const DOOR = { store: G.store, russ: G.russ, sea: G.hullD, spiral: G.greenD, plank: G.plank };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) for (let f = 0; f < 4; f++) {
    const nx = x + F4[f][0], ny = y + F4[f][1], i = at(x, y); if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; const k = kind[at(nx, ny)], key = i * 4 + f; if (!k && !doors.has(at(nx, ny))) continue; if (map[i] === 0) continue;
    if (ex.has(i)) { faceTex.set(key, DOOR[ex.get(i)]); continue; } if (lightAt.has(key)) { faceTex.set(key, lightAt.get(key)); continue; }
    if (k === 1 && slotDoor.has(i)) { faceTex.set(key, (x * 7 + y) % 3 ? G.cabin : G.cabinW); continue; }
    const z = l17ZoneAt(nx + .5, ny + .5), h = plain.has(key) ? (R(), 0) : R(); faceTex.set(key, k === 2 ? G.wood : k === 4 ? G.bwall : z === 5 ? G.hull : z === 6 ? G.eng : z === 4 ? G.bwall : z === 3 ? (k === 7 || h < .5 ? G.green : h < .76 ? G.greenB : G.greenD) : h < .55 ? G.white : h < .8 ? G.whiteB : G.whiteC);
  }

  const ceil = [G.ceilW, G.gceil, G.bceil, G.cceil, G.black, G.plank], floors = [G.blue, G.flood, G.gfloor, G.bfloor, G.carpet, G.plate, G.black, G.plank];
  const w = createWorld({ name: 'level17', MW, MH, map, rand: R, LR: 4, fogK: .045, eye: .52, fog: [22, 24, 22], ambient: .42, damp: .15, lightRadius: 4, lightPower: 1.35, wallVarRate: [2, 2], ceilStainRate: 0,
    tex: { walls: [G.white], floor: G.blue, floors, ceil, light: G.ceilW, lights: ceil, deadLight: G.ceilW, deadLights: ceil, doors: {} }, panelFn: (x, y) => lamps[at(x, y)] ? 2 : 0 });
  for (let i = 0; i < MW * MH; i++) { const x = i % MW, y = i / MW | 0, k = kind[i], z = l17ZoneAt(x + .5, y + .5); w.floorVar[i] = k === 2 ? 4 : z === 1 ? 0 : z === 3 ? 2 : z === 4 ? 3 : 5; w.ceilVar[i] = k === 2 ? 3 : z === 3 ? 1 : z === 4 ? 2 : 0; }
  // 浸水した廊下：東側の下の廊下
  w.wet = new Float32Array(w.LW * w.LH); const N = w.LR, wetAt = (x, y) => (y > 17.4 && x > 41 ? Math.min(1, (x - 41) / 2.2) : x > 55.4 && y > 12 ? Math.min(1, (y - 12) / 3) : 0);
  for (let j = 0; j < w.LH; j++) for (let i = 0; i < w.LW; i++) w.wet[j * w.LW + i] = l17ZoneAt(i / N, j / N) === 1 ? wetAt(i / N, j / N) * 1.2 : 0; for (let y = 12; y < 19; y++) for (let x = 41; x < 57; x++) if (!map[at(x, y)] && kind[at(x, y)] === 1 && wetAt(x + .5, y + .5) > .5) w.floorVar[at(x, y)] = 1;
  l20Dim(w, 0, 28, 59, 50, 1.8); l20Dim(w, 41, 17, 58, 20, .85); l20Dim(w, 62, 30, 80, 38, 1.1); l20Dim(w, 59, 0, 95, 28, 1.9); l20Dim(w, 59, 42, 95, 72, 2);
  const glowUp = (x, y, r, k) => { for (const m of [w.lmap, w.fmap]) for (let j = Math.max(0, (y - r) * N | 0); j < Math.min(w.LH, (y + r) * N); j++) for (let i = Math.max(0, (x - r) * N | 0); i < Math.min(w.LW, (x + r) * N); i++) { const d = Math.hypot((i + .5) / N - x, (j + .5) / N - y) / r; if (d < 1) m[j * w.LW + i] += k * (1 - d) * (1 - d); } };

  // ================= 部品を作る道具 =================
  const light = (x, y, z, nx, ny, nz) => { const l = sampleL(w, w.lmap, Math.max(.1, Math.min(MW - .1, x)), Math.max(.1, Math.min(MH - .1, y))) * 1.2 * (nz > .5 ? 1.05 : nz < -.5 ? .62 : .84 + nx * .06) * (z < 0 ? Math.max(.1, 1 + z * .8) : z > 1 ? Math.max(.25, 1.35 - z * .35) : 1); l9Out[0] = l; l9Out[1] = l; l9Out[2] = l * .98; };
  const day = (x, y, z, nx, ny, nz) => { const l = .74 + .3 * nz + .2 * nx + .1 * ny; l9Out[0] = l; l9Out[1] = l; l9Out[2] = l * 1.03; };
  const put = (zone, B, opt) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of B.Q) for (let k = 0; k < 12; k += 3) { a = Math.min(a, q.P[k]); c = Math.max(c, q.P[k]); b = Math.min(b, q.P[k + 1]); d = Math.max(d, q.P[k + 1]); } const p = { zone, x: (a + c) / 2, y: (b + d) / 2, r: Math.hypot(c - a, d - b) / 2 + .02, q: B.Q, far: 26, ...opt }; parts.push(p); return p; };
  const frame = (x, y, a) => ({ x, y, c: Math.round(Math.cos(a) * 1e6) / 1e6, s: Math.round(Math.sin(a) * 1e6) / 1e6 });
  const mesh = (zone, x, y, a, fn, opt) => { const o = frame(x, y, a), B = l10Kit(o, opt && opt.ext ? day : light); fn(B, o); return put(zone, B, opt); }, solAt = (o, x0, y0, x1, y1) => { const p = (x, y) => [o.x + x * o.c - y * o.s, o.y + x * o.s + y * o.c], [a, b] = p(x0, y0), [c, d] = p(x1, y1); sol(a, b, c, d); };
  const pane = (zone, a, b, z0, z1, round) => panes.push({ zone, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, r: Math.hypot(a[0] - b[0], a[1] - b[1]) / 2 + .05, P: [...a, z1, ...b, z1, ...b, z0, ...a, z0], round });
  const col = (r, g, b) => ({ col: [r, g, b] }), RED = col(176, 34, 28), CRM = col(206, 202, 182), EM = k => ({ emit: [1.45 * k, 1.45 * k, 1.36 * k] });
  w.mesh = mesh; Object.assign(w, { parts, panes, beams, wraiths, sprites, faceTex, kind, pit, ex, doors, ceilMask: cmask, ship: true, gloss: .34, reflect: .4, zoneNow: 1, far: 40, head: 0, t: 0, lights: [], items: [], rooms: [], stairs: {}, glyph: T });

  // ================= 丸い角の、防水扉の枠 =================
  const bulkhead = (zone, x, y, a, c, g, big) => mesh(zone, x, y, a, (B, o) => {
    const hw = big ? .36 : .29, top = .88, bot = .045, r = .13, pts = [], wall = g || T.paint, C = { col: c };
    for (const [cx, cz, a0] of [[hw - r, bot + r, -1.5708], [hw - r, top - r, 0], [-hw + r, top - r, 1.5708], [-hw + r, bot + r, 3.1416]]) for (let k = 0; k <= 4; k++) { const t = a0 + k / 4 * 1.5708; pts.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]); }
    for (const s of [-1, 1]) {                         // 板：開口部のまわり。X は廊下の向き
      const X = s * .035, q = (y0, y1, z0a, z1a, z0b, z1b) => B.quad([[X, y0, z1a], [X, y1, z1b], [X, y1, z0b], [X, y0, z0a]], [y0 + 1, -z1a, y1 + 1, -z1b, y1 + 1, -z0b, y0 + 1, -z0a], [s, 0, 0], wall, C);
      q(-.5, -hw, 0, 1, 0, 1); q(hw, .5, 0, 1, 0, 1); q(-hw, hw, 0, bot, 0, bot); q(-hw + r, hw - r, top, 1, top, 1);
      for (let k = 0; k < 4; k++) { const [a0, z0] = pts[5 + k], [a1, z1] = pts[6 + k]; q(a1, a0, z1, 1, z0, 1); q(-a0, -a1, z0, 1, z1, 1); const [b0, y0] = pts[k], [b1, y1] = pts[k + 1]; q(b0, b1, bot, y0, bot, y1); q(-b1, -b0, bot, y1, bot, y0); }
    }
    for (let k = 0; k < pts.length; k++) { const [a0, z0] = pts[k], [a1, z1] = pts[(k + 1) % pts.length], m = [0, -(a0 + a1) / 2, .46 - (z0 + z1) / 2], l = Math.hypot(...m) || 1; B.quad([[-.07, a0, z0], [.07, a0, z0], [.07, a1, z1], [-.07, a1, z1]], [0, 0, .14, 0, .14, .1, 0, .1], m.map(v => v / l), T.paint, { col: c.map(v => v * 1.05), two: true });
      for (const s of [-1, 1]) { const e = 1.11, f = z => .46 + (z - .46) * 1.07; B.quad([[s * .07, a0, z0], [s * .07, a1, z1], [s * .07, a1 * e, f(z1)], [s * .07, a0 * e, f(z0)]], [0, 0, .1, 0, .1, .05, 0, .05], [s, 0, 0], T.paint, { col: c.map(v => v * .92), two: true }); } }
    solAt(o, -.05, -.5, .05, -hw); solAt(o, -.05, hw, .05, .5);
  }, { far: 30 });
  const WC = [206, 202, 184]; for (const x of [12, 29, 47]) { bulkhead(1, x, 8.5, 0, WC); bulkhead(1, x + .5, 18.5, 0, WC); } for (const x of [3.5, 20.5, 38.5, 56.5]) bulkhead(1, x, 13, Math.PI / 2, WC);
  // 枠の上の、黄色い箱と赤い灯り
  for (const x of [12, 29, 47]) mesh(1, x - .09, 8.5, 0, B => { B.box(-.03, -.13, 0, .13, .9, .975, T.paint, col(214, 172, 40)); for (const y of [-.06, .06]) B.cyl(-.035, y, .937, 'y', .001, .001, T.dark, T.dark, 3), B.box(-.05, y - .028, -.03, y + .028, .912, .962, T.paint, { emit: [1.2, .12, .1] }); });

  // ================= 廊下の天井：電線の束・管・灯り =================
  const doorX = (side, a, b) => SL.filter(s => s.dy === side && s.dx + 1 > a && s.dx < b).map(s => s.dx + .5);
  const dress = (x, y, a, L, lampsAt, doorN, doorS) => mesh(1, x, y, a, B => {
    const e = [0, 0, -1], strip = (y0, y1, z) => { B.quad([[0, y0, z], [L, y0, z], [L, y1, z], [0, y1, z]], [0, 0, L, 0, L, (y1 - y0) * 2.4, 0, (y1 - y0) * 2.4], e, T.cable); for (const [Y, s] of [[y0, -1], [y1, 1]]) B.quad([[0, Y, 1], [L, Y, 1], [L, Y, z], [0, Y, z]], [0, 0, L, 0, L, .22, 0, .22], [0, s, 0], T.cable); };
    strip(-.32, .02, .895); strip(.14, .3, .93); B.bar([0, .37, .9], [L, .37, .9], .032, T.paint, CRM); B.bar([0, .45, .83], [L, .45, .83], .022, T.paint, CRM); B.bar([0, -.43, .87], [L, -.43, .87], .034, T.paint, CRM); B.bar([0, -.37, .945], [L, -.37, .945], .018, T.metal);
    for (let X = .5; X < L; X++) { B.box(X - .015, -.47, X + .015, .47, .872, .887, T.dark); if (R() < .5) { const s = R() < .5 ? 1 : -1; B.bar([X, s * .02, .89], [X + rr(.2, .5), s * .33, .9], .012, T.dark); } }
    for (const X of lampsAt) { B.box(X - .24, -.1, X + .24, .1, .855, .872, T.paint, CRM); B.box(X - .22, -.075, X + .22, .075, .825, .855, T.paint, EM(1)); }
    for (const [s, ds] of [[-1, doorN], [1, doorS]]) for (let k = 0; k < L; k++) { const X = k + rr(.02, .98); if (R() > .5 || ds.some(d => Math.abs(d - X) < .52)) continue; const Y = s * .468, h = R(), c = Math.cos(a), n = Math.sin(a); if (map[at(Math.floor(x + X * c - s * .7 * n), Math.floor(y + X * n + s * .7 * c))] === 0) continue; B.bar([X, Y, .06], [X, Y, .86], .024, T.paint, CRM); B.box(X - .035, Y - .03, X + .035, Y + .03, .3, .33, T.metal); if (h < .55) { B.bar([X, Y, .52], [X, Y - s * .06, .52], .012, T.metal); B.cyl(X, Y - s * .068, .52, 'y', .052, .009, T.paint, T.paint, 10, RED); } }
  }, { far: 20 });
  for (const [y, n, s] of [[8, 7, 9], [18, 17, 19]]) for (let x = 3; x < 57; x += 3) { const ls = []; for (let k = 0; k < 3; k++) if (lamps[at(x + k, y)] && x + k < 57) ls.push(k + .5); dress(x, y + .5, 0, 3, ls, doorX(n, x, x + 3).map(d => d - x), doorX(s, x, x + 3).map(d => d - x)); }
  for (const x of [3, 20, 38, 56]) for (const y of [9, 12, 15]) { const ls = []; for (let k = 0; k < 3; k++) if (lamps[at(x, y + k)]) ls.push(k + .5); dress(x + .5, y, Math.PI / 2, 3, ls, [], []); }
  // 消火ホース・番号札・案内板・廊下をふさぐ荷物
  const freeWall = (x, y) => !slotDoor.has(at(x, y)) && !ex.has(at(x, y)) && map[at(x, y)] !== 0;
  for (const [x, y, s] of [[10.5, 8, -1], [26.5, 8, 1], [41.5, 8, -1], [7.5, 18, 1], [31.5, 18, -1]]) { let X = Math.floor(x); while (!freeWall(X, y + (s < 0 ? -1 : 1))) X++; mesh(1, X + .5, y + .5 + s * .5, 0, B => { const Y = d => -s * d, q = (x0, x1, a, b, z0, z1, t, o) => B.box(x0, Math.min(Y(a), Y(b)), x1, Math.max(Y(a), Y(b)), z0, z1, t, o); q(-.2, -.06, .02, .05, .16, .74, T.hose, { fit: true }); q(-.03, .1, .02, .07, .13, .7, T.hose, { fit: true, col: [180, 176, 170] }); q(-.24, .16, .02, .1, .12, .15, T.paint, RED); q(-.02, .01, .07, .1, .13, .78, T.paint, RED); q(-.2, .1, .02, .07, .74, .8, T.rub); }); use(X + .5, y + .5 + s * .3, 'l17hose'); }
  for (const s of SL) mesh(1, s.dx + .5, s.dy + (s.s > 0 ? 1 : 0), 0, B => { const n = String(100 + SL.indexOf(s) * 7 % 90), Y = s.s * .006, f = s.s; [...n].forEach((c, k) => { const u = (+c % 5) * .199 + .005, v = +c < 5 ? 0 : .5, X = (k - 1) * .05 * f; B.quad([[X - .025 * f, Y, .965], [X + .025 * f, Y, .965], [X + .025 * f, Y, .9], [X - .025 * f, Y, .9]], [u, v, u + .19, v, u + .19, v + .49, u, v + .49], [0, f, 0], T.num); }); }, { far: 9 });
  mesh(1, 19.9, 8.004, 0, B => B.quad([[-.45, 0, .7], [.05, 0, .7], [.05, 0, .46], [-.45, 0, .46]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 1, 0], T.sign));
  const crate = (zone, x, y, a, s, h, z = 0, c = [200, 200, 200]) => mesh(zone, x, y, a, (B, o) => { B.box(-s, -s, s, s, z, z + h, T.crate, { fit: true, col: c }); if (!z) solAt(o, -s, -s, s, s); });
  for (const [x, y, s] of [[33.5, 8.27, .25], [50.5, 8.75, .24], [24.4, 18.26, .25], [8.4, 18.74, .24]]) { crate(1, x, y, 0, s, s * 1.7); if (R() < .7) crate(1, x + .02, y, 0, s * .62, s * 1.1, s * 1.7, [180, 190, 170]); }
  // 揺らいで見える管 → Level 2
  { const X = 44.5, n = freeWall(44, 9) ? 1 : -1; w.pipe = { x: X, y: 8.5 + n * .42 }; mesh(1, X, 8.5 + n * .43, 0, B => { B.cyl(0, 0, .43, 'z', .062, .43, T.paint, T.paint, 12, col(150, 158, 160)); for (const z of [.1, .4, .74]) B.cyl(0, 0, z, 'z', .078, .018, T.metal, T.metal, 12); }); use(X, 8.5 + n * .34, 'l17pipe'); }

  // ================= 階段 =================
  for (const [x, y, ix, iy, up, id] of stairs) {
    const zone = l17ZoneAt(x + .5 - ix, y + .5 - iy), a = Math.atan2(iy, ix), mx = x + .5 - ix * .5, my = y + .5 - iy * .5, c = zone === 3 ? [70, 104, 92] : zone >= 5 ? [120, 118, 112] : WC;
    mesh(zone, mx, my, a, (B, o) => {
      const n = 13, st = .2; for (let k = 0; k < n; k++) { const X = .55 + k * st, z = up > 0 ? (k + 1) * .125 : -k * .062; if (up > 0) { B.box(X, -.4, X + st + .02, .4, z - .03, z, T.metal, col(130, 134, 136)); B.quad([[X, -.4, z - .03], [X, .4, z - .03], [X, .4, z - .125], [X, -.4, z - .125]], [0, 0, .8, 0, .8, .1, 0, .1], [-1, 0, 0], T.dark); } else if (k) { B.flat(X, -.4, X + st, .4, z, 1, T.metal, col(196, 200, 202)); B.flat(X + st - .035, -.4, X + st, .4, z + .003, 1, T.paint, col(226, 186, 60)); B.quad([[X, -.4, z + .062], [X, .4, z + .062], [X, .4, z], [X, -.4, z]], [0, 0, .8, 0, .8, .12, 0, .12], [1, 0, 0], T.dark); } }
      for (const s of [-1, 1]) { const Y = s * .44; if (up > 0) { B.bar([.5, Y, .36], [3, Y, 1.92], .02, T.metal); B.bar([.55, Y, 0], [.55, Y, .39], .02, T.metal); B.quad([[0, s * .5, 2.3], [3, s * .5, 2.3], [3, s * .5, 1], [0, s * .5, 1]], [0, 0, 3, 0, 3, 1.3, 0, 1.3], [0, -s, 0], T.paint, { col: c }); } else { B.bar([.9, Y, .34], [3, Y, -.31], .02, T.metal); B.bar([.9, Y, 0], [.9, Y, .36], .02, T.metal); for (let k = 0; k < 4; k++) B.quad([[1 + k * .5, s * .5, 0], [1.5 + k * .5, s * .5, 0], [1.5 + k * .5, s * .5, -1.8], [1 + k * .5, s * .5, -1.8]], [0, 0, .5, 0, .5, 1.8, 0, 1.8], [0, -s, 0], T.paint, { col: c.map(v => v * .6) }); } }
      if (up > 0) B.quad([[3, -.5, 2.3], [3, .5, 2.3], [3, .5, 1], [3, -.5, 1]], [0, 0, 1, 0, 1, 1.3, 0, 1.3], [-1, 0, 0], T.paint, { col: c.map(v => v * .6) }); else B.quad([[3, -.5, 0], [3, .5, 0], [3, .5, -1.8], [3, -.5, -1.8]], [0, 0, 1, 0, 1, 1.8, 0, 1.8], [-1, 0, 0], T.paint, { col: c.map(v => v * .5) });
      solAt(o, up > 0 ? .6 : .92, -.5, 3, .5);
    }, { far: 24 });
    use(mx + ix * .7, my + iy * .7, 'l17stair', { to: id, up }); w.stairs[id] = { x: mx - ix * .35, y: my - iy * .35, a: Math.atan2(-iy, -ix) };
  }

  // ================= 客室 =================
  for (const r of rooms) {
    const cx = r.x + 2, back = r.s > 0 ? r.y : r.y + r.d, D = r.d, a = r.s > 0 ? 0 : Math.PI, nk = { col: [54, 70, 104] }, gold = col(206, 166, 90), room = { r, x: cx, y: r.y + r.d / 2, bed: [], items: [], open: false, messy: false, away: 0 }; w.rooms.push(room);
    const m = (fn, o) => mesh(1, cx, back, a, fn, { far: 12, ...o }), of = frame(cx, back, a), P = (x, y) => [cx + x * of.c, back + y * of.c], fx = (r.dx + .5 - cx) * of.c;   // fx：扉の位置（部屋の中での横）
    const bs = fx > 0 ? -1 : 1, S = (x0, x1) => [Math.min(bs * x0, bs * x1), Math.max(bs * x0, bs * x1)];           // 寝台は、扉から遠い側
    m(B => {
      const b = (x0, y0, x1, y1, z0, z1, t, o) => { const [p, q] = S(x0, x1); B.box(p, y0, q, y1, z0, z1, t, o); };
      b(.98, .03, 1.92, .1, 0, .46, T.dkwood); b(1.02, .1, 1.88, 1.06, .04, .15, T.dkwood); b(1.03, .1, 1.87, 1.04, .15, .23, T.cloth, col(232, 228, 214)); b(1, 1.04, 1.9, 1.1, .02, .28, T.dkwood); b(.98, .02, 1.92, .11, .46, .48, T.paint, gold);
      b(.7, .06, .94, .32, 0, .2, T.dkwood); b(.68, .04, .96, .34, .2, .215, T.dkwood); b(.8, .17, .84, .21, .215, .32, T.paint, gold); b(.75, .12, .89, .26, .31, .4, T.cloth, { emit: [1.5, 1.24, .82] });
      b(-1.95, .1, -1.6, .8, 0, .8, T.dkwood); b(-1.6, .44, -1.585, .46, .06, .76, T.paint, gold); for (const y of [.38, .52]) b(-1.59, y - .01, -1.57, y + .01, .36, .44, T.paint, gold); b(-1.97, .08, -1.58, .82, .8, .83, T.dkwood);
      b(-1.93, 1.15, -1.5, 2.05, .26, .285, T.dkwood); for (const y of [1.18, 2.0]) b(-1.9, y, -1.52, y + .03, 0, .26, T.dkwood); b(-1.9, 1.7, -1.6, 2.0, .285, .29, T.cloth, col(236, 230, 210)); b(-1.86, 1.2, -1.8, 1.26, .285, .4, T.paint, gold); b(-1.9, 1.16, -1.74, 1.3, .39, .46, T.cloth, { emit: [1.4, 1.15, .75] });
      b(-1.36, 1.44, -1.08, 1.74, .17, .2, T.cloth, col(150, 44, 46)); for (const x of [-1.34, -1.12]) for (const y of [1.46, 1.7]) b(x, y, x + .03, y + .03, 0, .17, T.dkwood); b(-1.11, 1.44, -1.07, 1.74, .2, .42, T.cloth, col(150, 44, 46));
      if (D > 3) { b(1.42, 1.7, 1.94, 2.9, .05, .19, T.cloth, col(96, 34, 40)); b(1.8, 1.7, 1.96, 2.9, .19, .4, T.cloth, col(104, 38, 44)); for (const y of [1.66, 2.86]) b(1.42, y, 1.94, y + .09, .05, .29, T.cloth, col(88, 30, 36)); b(.72, 1.95, 1.12, 2.65, .13, .15, T.dkwood); for (const x of [.75, 1.05]) for (const y of [1.98, 2.58]) b(x, y, x + .03, y + .03, 0, .13, T.dkwood); }
      B.flat(-.62, .5, .62, D - .7, .006, 1, T.cloth, col(60, 44, 66)); B.flat(-.55, .57, .55, D - .77, .009, 1, T.cloth, col(172, 146, 96)); B.flat(-.5, .62, .5, D - .82, .012, 1, T.cloth, col(74, 40, 52));
      B.quad([[bs * 1.99, D > 3 ? 1.95 : 1.4, .82], [bs * 1.99, D > 3 ? 2.65 : 2.1, .82], [bs * 1.99, D > 3 ? 2.65 : 2.1, .5], [bs * 1.99, D > 3 ? 1.95 : 1.4, .5]], bs > 0 ? [0, 0, .999, 0, .999, .999, 0, .999] : [.999, 0, 0, 0, 0, .999, .999, .999], [-bs, 0, 0], T.paint1);
      for (let k = 0; k < 18; k++) { const p = k / 18 * 6.2832, q = (k + 1) / 18 * 6.2832, e = (t, h, Y) => [Math.cos(t) * h, Y, .6 + Math.sin(t) * h]; B.quad([e(p, .165, .045), e(q, .165, .045), e(q, .205, .045), e(p, .205, .045)], [0, 0, .1, 0, .1, .04, 0, .04], [0, 1, 0], T.paint, { ...gold, two: true }); B.quad([e(p, .165, .045), e(q, .165, .045), e(q, .165, 0), e(p, .165, 0)], [0, 0, .1, 0, .1, .04, 0, .04], [0, 1, 0], T.paint, { col: [150, 120, 60], two: true }); }
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) B.box(s * .32 + (k - 2) * .05 * 1, .03 + (k & 1) * .02, s * .32 + (k - 1) * .05, .05 + (k & 1) * .02, .3, .88, T.cloth, col(k & 1 ? 120 : 138, 36, 42)); B.bar([-.48, .06, .89], [.48, .06, .89], .012, T.paint, gold);
      B.box(-.3, D / 2 - .3, .3, D / 2 + .3, .975, .995, T.paint, gold); B.box(-.26, D / 2 - .26, .26, D / 2 + .26, .95, .975, T.cloth, { emit: [1.5, 1.36, 1.08] });
    });
    { const p = P(-.165, .02), q = P(.165, .02); pane(1, p, q, .435, .765, true); }
    // 寝具：整っているとき / 乱れているとき
    const bd = f => m(B => { const b = (x0, y0, x1, y1, z0, z1, t, o) => { const [p, q] = S(x0, x1); B.box(p, y0, q, y1, z0, z1, t, o); }; f(b, B); });
    room.bed[0] = bd(b => { for (const x of [1.1, 1.5]) b(x, .14, x + .32, .32, .23, .29, T.cloth, col(240, 238, 228)); b(1.02, .42, 1.88, 1.05, .16, .25, T.cloth, nk); b(1.015, .38, 1.885, .47, .17, .258, T.cloth, col(240, 236, 222)); b(1.015, .84, 1.885, .92, .17, .256, T.cloth, gold); });
    room.bed[1] = bd((b, B) => { b(1.2, .2, 1.52, .38, .23, .3, T.cloth, col(236, 232, 220)); b(1.5, .8, 1.8, 1.0, .23, .3, T.cloth, col(236, 232, 220)); b(1.02, .5, 1.6, .86, .22, .29, T.cloth, nk); b(.86, .6, 1.1, 1.0, .02, .1, T.cloth, nk); b(1.3, .62, 1.7, .78, .28, .33, T.cloth, col(66, 84, 122)); }); room.bed[1].hidden = true;
    const s = (x0, y0, x1, y1) => { const [p, q] = S(x0, x1); solAt(of, p, y0, q, y1); }; s(1, 0, 1.92, 1.1); s(.7, 0, .94, .32); s(-1.95, .06, -1.58, .82); s(-1.93, 1.15, -1.5, 2.05); if (D > 3) { s(1.42, 1.66, 1.96, 2.94); s(.72, 1.95, 1.12, 2.65); }
    // 物資：片付くと、元の場所に戻る
    const it = (x, y, z, k) => { const q = m(B => { const [p, e] = S(x - .02, x + .02); if (k === 'W') { B.cyl((p + e) / 2, y, z + .05, 'z', .024, .05, T.paint, T.paint, 8, col(226, 234, 240)); B.cyl((p + e) / 2, y, z + .108, 'z', .011, .01, T.paint, T.paint, 6, col(70, 110, 170)); } else { B.cyl((p + e) / 2, y, z + .035, 'z', .034, .035, T.jam, T.paint, 10); B.cyl((p + e) / 2, y, z + .075, 'z', .036, .006, T.metal, T.metal, 10); } }, { far: 8 }), [X, Y] = P(bs * x, y), o = { q, k, s: use(X, Y, 'l17item', { it: null }) }; o.s.it = o; room.items.push(o); };
    if (R() < .75) it(-1.68, 1.84, .29, 'W'); if (R() < .5) it(D > 3 ? .92 : .74, D > 3 ? 2.2 : .3, D > 3 ? .15 : .215, 'F');
    { const [X, Y] = P(bs * 1.2, .7); use(X, Y, 'l17bed', { room }); const [p, q] = P(bs * .72, .8); room.wake = { x: p, y: q, a: Math.atan2(of.c, of.c * -bs) }; }
    // 開いた扉（廊下側の枠と、内側へ開いた板）
    room.leaf = mesh(1, r.dx + .5, r.s > 0 ? r.dy + 1 : r.dy, r.s > 0 ? -Math.PI / 2 : Math.PI / 2, B => { B.box(.06, -.42, .8, -.37, .02, .84, T.paint, col(170, 170, 156)); B.box(.68, -.37, .74, -.34, .4, .44, T.metal); for (const s of [-1, 1]) B.box(0, Math.min(s * .39, s * .5), .06, Math.max(s * .39, s * .5), 0, 1, T.paint, { col: WC }); B.box(0, -.39, .06, .39, .88, 1, T.paint, { col: WC }); B.box(0, -.39, .06, .39, 0, .03, T.metal); }); room.leaf.hidden = true;
  }

  // ================= 上階：浴びてはいけない光・大きな窓枠・手すり =================
  lights.forEach(([x, y, f], k) => {
    const [dx, dy] = F4[f], X = x + .5 + dx * .5, Y = y + .5 + dy * .5, L = 1.98, off = k & 1 ? [-.19, .22] : [-.13, 0, .13]; w.lights.push({ x: X, y: Y, dx, dy, L, round: !!(k & 1) });
    for (const e of off) { const px = X + dy * e, py = Y + dx * e; beams.push({ zone: 3, x: X + dx, y: Y + dy, P: k & 1 ? [px, py, .44, px, py, .72, px + dx * L, py + dy * L, .5, px + dx * L, py + dy * L, .02] : [px, py, .2, px, py, .78, px + dx * L, py + dy * L, .55, px + dx * L, py + dy * L, 0], col: k & 1 ? [255, 236, 200] : [236, 246, 255], k: .3 }); }
    glowUp(X + dx * .6, Y + dy * .6, 1.5, .85); glowUp(X + dx * 1.5, Y + dy * 1.5, 1.1, .6);
  });
  const gframe = (x, y, a, n) => mesh(3, x, y, a, B => { const c = col(58, 88, 78); for (let k = 0; k < n; k++) { const X = k * 1.02; B.quad([[X + .07, .012, .92], [X + .95, .012, .92], [X + .95, .012, .1], [X + .07, .012, .1]], [0, 0, .9, 0, .9, .8, 0, .8], [0, 1, 0], T.dark, col(70, 84, 84)); B.quad([[X + .2, .014, .9], [X + .5, .014, .9], [X + .34, .014, .12], [X + .1, .014, .12]], [0, 0, .3, 0, .3, .8, 0, .8], [0, 1, 0], T.dark, col(150, 176, 170)); } for (let k = 0; k <= n; k++) { const X = k * 1.02; B.box(X - .045, 0, X + .07, .045, .04, .97, T.paint, c); for (let z = .1; z < .95; z += .09) B.box(X + .006, .045, X + .022, .053, z, z + .016, T.metal); } const L = n * 1.02; B.box(0, 0, L, .045, .92, .98, T.paint, c); B.box(0, 0, L, .045, .03, .1, T.paint, c); B.bar([-.1, .14, .33], [L + .1, .14, .33], .022, T.metal); for (let k = 0; k <= n; k++) B.bar([k * 1.02, 0, .3], [k * 1.02, .14, .33], .012, T.metal); }, { far: 24 });
  gframe(14, 41.4, -Math.PI / 2, 5); gframe(6, 42.6, Math.PI / 2, 2); gframe(6, 34.5, Math.PI / 2, 5); gframe(27, 32, Math.PI, 0.99 | 0); gframe(35.2, 32, Math.PI, 6); gframe(36, 38.4, -Math.PI / 2, 5); gframe(47.4, 40, 0, 0); gframe(39, 40, 0, 4); gframe(56.6, 36, Math.PI, 5);
  for (let y = 30; y < 46; y++) for (let x = 4; x < 58; x++) if (lamps[at(x, y)] && kind[at(x, y)] === 3) mesh(3, x + .5, y + .5, 0, B => { B.cyl(0, 0, .985, 'z', .11, .015, T.metal, T.metal, 12); B.cyl(0, 0, .955, 'z', .08, .018, T.paint, T.paint, 12, EM(.75)); });
  for (const [x, y, a] of [[15, 32, 0], [25, 42, 0], [37, 30, 0], [49, 34, 0]]) mesh(3, x + .92, y + 1, 0, B => { for (const z of [.86, .91]) B.bar([0, -.9, z], [0, .9, z], .02, T.paint, col(70, 100, 90)); });

  // ================= 窓のエンティティ（何もしてこない） =================
  const windowMan = (zone, x, y, a) => { const o = { zone, x, y, wave: 0 }; mesh(zone, x, y, a, B => { B.quad([[-.24, .012, .82], [.24, .012, .82], [.24, .012, .34], [-.24, .012, .34]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 1, 0], T.window); B.box(-.28, 0, .28, .05, .31, .34, T.paint, col(226, 222, 210)); });
    const fr = frame(x, y, a); o.part = mesh(zone, x, y, a, B => B.box(-.1, .013, .1, .016, .35, .5, T.dark)); o.part.dyn = t => { const B = l10Kit(fr, light), c = { emit: [1.5, 1.7, 2.3] }, Y0 = .0135, Y1 = .0165, k = Math.sin(t * 1.1 + x) * .012, h = Math.sin(t * 5) * .045 * o.wave, b = (x0, x1, z0, z1) => B.quad([[x0, Y1, z1], [x1, Y1, z1], [x1, Y1, z0], [x0, Y1, z0]], [0, 0, .1, 0, .1, .1, 0, .1], [0, 1, 0], T.dark, c); b(-.1 + k, -.012, .35, .54); b(-.045 + k, .0, .55, .565); b(-.09 + k, -.012, .59, .7); b(.012, .1 + k, .35, .54); b(.012, .06 + k, .59, .7); if (o.wave > .05) b(.13 + h, .19 + h, .42, .565), b(.12 + h, .2 + h, .59, .59 + .11 * o.wave); return B.Q; }; use(x + -Math.sin(a) * .2, y + Math.cos(a) * .2, 'l17win', { o }); (w.wins = w.wins || []).push(o); };
  windowMan(3, 20.5, 42, 0); windowMan(3, 45.5, 40, 0); { let X = 22; while (!freeWall(X, 9)) X++; windowMan(1, X + .5, 9, Math.PI); }

  // ================= 船橋 =================
  {
    const z0 = .36, z1 = .9, XS = [62.25, 64.4, 66.6, 68.8, 71, 73.2, 75.4, 77.6, 79.75], white = col(214, 214, 206), gr = col(120, 122, 120); for (let k = 0; k < 8; k++) pane(4, [XS[k], 30.012], [XS[k + 1], 30.012], z0, z1); for (const [x, s] of [[62.012, 1], [79.988, -1]]) for (const y of [30.2, 31.9]) pane(4, s > 0 ? [x, y + 1.6] : [x, y], s > 0 ? [x, y] : [x, y + 1.6], z0, z1);
    mesh(4, 0, 0, 0, B => {
      for (const x of XS) B.box(x - .05, 30.0, x + .05, 30.12, z0, z1, T.paint, white); B.box(62, 30, 80, 30.16, z0 - .05, z0, T.paint, white); B.box(62, 30, 80, 30.14, z1, z1 + .05, T.paint, gr);
      for (const [x, s] of [[62, 1], [80, -1]]) { const a = Math.min(x, x + s * .12), b = Math.max(x, x + s * .12); for (const y of [30.15, 31.85, 33.55]) B.box(a, y - .05, b, y + .05, z0, z1, T.paint, white); B.box(a, 30, b, 33.6, z0 - .05, z0, T.paint, white); B.box(a, 30, b, 33.6, z1, z1 + .05, T.paint, gr); for (let k = 0; k < 5; k++) B.box(Math.min(x + s * .02, x + s * .1), 33.62 + k * .07, Math.max(x + s * .02, x + s * .1), 33.69 + k * .07, .28, .95, T.cloth, col(k & 1 ? 96 : 114, 40, 34)); }
      for (let x = 64; x < 80; x += 3) for (const y of [32.5, 35.5]) B.box(x - .1, y - .13, x + 1.1, y + .13, .975, .995, T.paint, EM(.95)); B.bar([62, 31.2, .96], [80, 31.2, .96], .02, T.paint, col(70, 120, 118)); B.cyl(70.4, 32.2, .93, 'z', .05, .06, T.metal, T.dark, 12); B.box(69.3, 30.9, 71.6, 31.1, .86, .95, T.paint, white); for (let k = 0; k < 6; k++) B.box(69.45 + k * .36, 31.1, 69.65 + k * .36, 31.105, .88, .93, T.dark);
    }, { far: 40 });
    const desk = (x0, x1, y) => mesh(4, x0, y, 0, (B, o) => { const L = x1 - x0, n = Math.round(L / .62); B.box(0, 0, L, .56, .02, .33, T.consF, { step: 1 }); B.box(-.03, -.03, L + .03, .6, .33, .35, T.paint, gr); for (let k = 0; k < n; k++) { const a = k * L / n + .015, b = (k + 1) * L / n - .015, t = k % 4 === 2 ? T.consB : T.consA; B.quad([[a, .12, .47], [b, .12, .47], [b, .56, .36], [a, .56, .36]], [0, 0, .999, 0, .999, .999, 0, .999], [0, .24, .97], t); B.quad([[a, -.02, .47], [b, -.02, .47], [b, .12, .47], [a, .12, .47]], [0, 0, .6, 0, .6, .14, 0, .14], [0, 0, 1], T.paint, gr); } B.quad([[L, -.02, .35], [0, -.02, .35], [0, -.02, .47], [L, -.02, .47]], [0, 0, L, 0, L, .12, 0, .12], [0, -1, 0], T.paint, gr); for (const X of [0, L]) B.quad([[X, -.02, .47], [X, .12, .47], [X, .56, .35], [X, -.02, .35]], [0, 0, .14, 0, .56, .12, 0, .12], [X ? 1 : -1, 0, 0], T.paint, { ...gr, two: true }); solAt(o, -.03, -.05, L + .03, .6); });
    desk(63.6, 67.3, 32.1); desk(68, 72.2, 32.1); desk(73.6, 77.9, 32.1);
    // 画面：電子海図（ここだけ点いている）・レーダー・無線機
    mesh(4, 64.6, 32.3, 0, B => { B.box(-.24, -.05, .24, .02, .47, .8, T.dark); B.quad([[-.21, .024, .78], [.21, .024, .78], [.21, .024, .5], [-.21, .024, .5]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 1, 0], T.chart, { emit: [1.35, 1.35, 1.35] }); }); use(64.6, 32.75, 'l17ecdis');
    for (const x of [66.3, 69.2, 74.6, 76.5]) mesh(4, x, 32.28, 0, B => { B.box(-.2, -.05, .2, .02, .47, .74, T.dark); B.box(-.17, .02, .17, .024, .5, .71, T.rub, col(60, 66, 72)); }); use(69.2, 32.75, 'l17con', { k: 0 }); use(74.6, 32.75, 'l17con', { k: 1 });
    const chair = (x, y) => mesh(4, x, y, -Math.PI / 2, (B, o) => { const b = col(44, 44, 48); B.box(-.42, -.14, .34, .14, 0, .012, T.metal, col(90, 92, 94)); for (const s of [-.1, .1]) B.box(-.4, s - .012, .32, s + .012, .012, .025, T.dark); B.cyl(0, 0, .1, 'z', .045, .1, T.metal, T.metal, 10); B.box(-.14, -.15, .15, .15, .2, .25, T.cloth, b); B.quad([[-.13, -.14, .25], [-.13, .14, .25], [-.21, .13, .58], [-.21, -.13, .58]], [0, 0, .3, 0, .3, .33, 0, .33], [1, 0, .2], T.cloth, { ...b, two: true }); B.box(-.25, -.13, -.17, .13, .27, .57, T.cloth, b); B.box(-.25, -.08, -.18, .08, .59, .68, T.cloth, b); for (const s of [-.17, .17]) { B.box(-.12, s - .022, .1, s + .022, .34, .365, T.cloth, b); B.box(-.05, s - .012, -.02, s + .012, .22, .34, T.dark); } solAt(o, -.24, -.17, .15, .17); });
    chair(65.4, 33.5); chair(70.1, 33.5); chair(75.8, 33.5); use(70.1, 33.5, 'l17chair');
    // 舵輪：回した分だけ、窓の外が回る
    { const x = 72.9, y = 32.55, fr = frame(x, y, 0); mesh(4, x, y, 0, (B, o) => { B.box(-.11, -.13, .11, .06, 0, .42, T.paint, white); B.box(-.13, -.15, .13, .08, .42, .44, T.dark); B.bar([0, .06, .5], [0, .17, .5], .02, T.metal); B.box(-.06, -.06, .06, .06, .44, .54, T.paint, gr); solAt(o, -.13, -.15, .13, .2); });
      const p = mesh(4, x, y, 0, B => B.box(-.18, .16, .18, .2, .32, .68, T.dark)); p.dyn = () => { const B = l10Kit(fr, light), n = 14, a0 = -(w.wheel || 0), e = (a, r) => [Math.cos(a) * r, .18, .5 + Math.sin(a) * r]; for (let k = 0; k < n; k++) B.bar(e(a0 + k / n * 6.2832, .15), e(a0 + (k + 1) / n * 6.2832, .15), .016, T.rub, col(60, 60, 64)); for (let k = 0; k < 3; k++) B.bar(e(0, 0), e(a0 + k * 2.0944 + 1.57, .15), .014, T.metal); return B.Q; }; use(x, y + .25, 'l17wheel'); }
    // 物資の卓・無線機・計算機の箱・地図・赤い箱
    mesh(4, 63.2, 36.6, 0, (B, o) => { B.box(-.9, -.35, 1.3, .3, .28, .31, T.paint, gr); for (const x of [-.85, 1.22]) for (const y of [-.3, .25]) B.box(x, y, x + .04, y + .04, 0, .28, T.metal); B.box(.6, -.2, 1.1, .1, .31, .46, T.gauge, { fit: true }); B.box(.62, .1, 1.08, .2, .31, .5, T.dark); B.bar([1.16, 0, .31], [1.16, 0, .62], .008, T.metal); solAt(o, -.92, -.36, 1.32, .4); }); use(64, 36.2, 'l17radio');
    w.bottles = [0, 1, 2].map(k => { const x = 62.55 + k * .17, q = mesh(4, x, 36.5, 0, B => { B.cyl(0, 0, .36, 'z', .024, .05, T.paint, T.paint, 8, col(226, 234, 240)); B.cyl(0, 0, .418, 'z', .011, .01, T.paint, T.paint, 6, col(70, 110, 170)); }); return { q, s: use(x, 36.35, 'l17bottle', { k }) }; });
    for (let k = 0; k < 3; k++) mesh(4, 79.7, 34.6 + k * .75, 0, (B, o) => { B.box(-.32, -.33, .3, .33, 0, .8, T.dark, col(150, 150, 154)); for (let j = 0; j < 7; j++) { B.box(-.325, -.28, -.32, .28, .08 + j * .1, .15 + j * .1, T.rub); if (k === 1 && j === 3) B.box(-.33, .2, -.325, .23, .4, .42, T.paint, { emit: [.2, 1.2, .4] }); } solAt(o, -.34, -.34, .3, .34); }); use(79.2, 35.3, 'l17srv');
    mesh(4, 74.5, 37.99, 0, B => B.quad([[.6, 0, .8], [-.6, 0, .8], [-.6, 0, .34], [.6, 0, .34]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.map)); use(74.5, 37.8, 'l17map'); mesh(4, 62.02, 35.2, 0, B => { B.box(0, -.2, .1, .2, .4, .6, T.paint, RED); B.box(.1, -.06, .115, .06, .52, .54, T.metal); });
    // 窓の外：甲板・ハッチ・黄色いクレーン
    const E = { ext: true, far: 70 }, yel = col(222, 176, 58), dk = col(120, 60, 48);
    mesh(4, 71, 20, 0, B => { for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) B.flat(-6 + i * 4, -13 + j * 5.4, -2 + i * 4, -7.6 + j * 5.4, -2.6, 1, T.paint, dk); for (let j = 0; j < 3; j++) { B.box(-3.6, -11 + j * 6, 3.6, -6.4 + j * 6, -2.6, -2.1, T.corr, col(140, 72, 56)); B.box(-3.8, -11.2 + j * 6, 3.8, -6.2 + j * 6, -2.6, -2.45, T.paint, col(96, 50, 42)); } for (const s of [-6, 6]) { for (const z of [-2.1, -2.3]) B.bar([s, -13, z], [s, 8, z], .03, T.paint, col(214, 214, 208)); for (let y = -13; y < 8; y += 1.5) B.bar([s, y, -2.6], [s, y, -2.1], .03, T.paint, col(214, 214, 208)); } }, E);
    mesh(4, 76.2, 22, 0, B => { B.box(-.45, -.45, .45, .45, -2.6, .3, T.paint, yel); B.box(-.7, -.7, .7, .7, .3, .9, T.paint, yel); B.box(-.5, .7, .2, .72, .42, .78, T.dark); B.bar([0, -.4, .8], [-6.2, -3.2, 1.9], .13, T.paint, yel); B.bar([0, -.1, 1.7], [-6.2, -3.2, 2.05], .03, T.dark); B.box(-.3, -.3, .3, .1, .9, 1.75, T.paint, yel); B.bar([-6.1, -3.15, 1.85], [-6.1, -3.15, -.6], .03, T.dark); B.box(-6.25, -3.3, -5.95, -3, -.9, -.6, T.paint, RED); }, E);
    mesh(4, 71, 6, 0, B => { B.bar([0, 0, -2.6], [0, 0, 2.4], .1, T.paint, col(230, 230, 224)); B.bar([-.8, 0, 1.6], [.8, 0, 1.6], .06, T.paint, col(230, 230, 224)); B.quad([[-6, 0, -1.9], [0, -3.4, -1.7], [0, -3.4, -2.8], [-6, 0, -2.8]], [0, 0, 6, 0, 6, 1, 0, 1], [0, 1, 0], T.paint, { ...dk, two: true }); B.quad([[6, 0, -1.9], [0, -3.4, -1.7], [0, -3.4, -2.8], [6, 0, -2.8]], [0, 0, 6, 0, 6, 1, 0, 1], [0, 1, 0], T.paint, { ...dk, two: true }); }, E);
  }

  // ================= 船倉 =================
  {
    const CC = [[172, 62, 46], [54, 96, 138], [74, 116, 84], [196, 152, 62], [150, 150, 146], [120, 72, 96]];
    for (const cx of [65.6, 70.4, 75.2, 80, 84.8, 89.6]) for (const cy of [5, 10.6, 16.2, 21.8]) {
      if (R() < .1) { for (let k = 0; k < 4; k++) crate(5, cx + rr(-.8, .8), cy + rr(-.6, .6), 0, rr(.16, .3), rr(.26, .5), 0, pk([[200, 200, 200], [170, 180, 160], [210, 190, 160]])); use(cx, cy, 'l17cargo', { k: (R() * 5) | 0 }); continue; }
      for (const s of [-1, 1]) { const n = 1 + (R() * 2.6 | 0), y = cy + s * .43; mesh(5, cx + rr(-.12, .12), y, 0, (B, o) => { for (let k = 0; k < n; k++) { const c = { col: pk(CC) }, z = k * .875, L = 1, h = .41, e = rr(-.03, .03); for (const q of [-1, 1]) { B.quad([[-L + e, q * h, z + .865], [L + e, q * h, z + .865], [L + e, q * h, z], [-L + e, q * h, z]], [0, 0, 2, 0, 2, .86, 0, .86], [0, q, 0], T.corr, c); const X = q * L + e; B.quad(q > 0 ? [[X, h, z + .865], [X, -h, z + .865], [X, -h, z], [X, h, z]] : [[X, -h, z + .865], [X, h, z + .865], [X, h, z], [X, -h, z]], [0, 0, .999, 0, .999, .999, 0, .999], [q, 0, 0], T.cdoor, c); for (const Z of [z, z + .84]) B.box(-L + e, Math.min(q * h, q * (h + .012)), L + e, Math.max(q * h, q * (h + .012)), Z, Z + .03, T.paint, { col: c.col.map(v => v * .7) }); } B.flat(-L + e, -h, L + e, h, z + .865, 1, T.corr, { col: c.col.map(v => v * .8) }); } solAt(o, -1.03, -.42, 1.03, .42); }); }
      if (R() < .55) { const x = cx + rr(-.7, .7), y = cy + 1.35 + rr(0, .3); crate(5, x, y, 0, .22, .36); if (R() < .5) crate(5, x + .45, y + .05, 0, .17, .28, 0, [180, 186, 160]); use(x, y, 'l17cargo', { k: (R() * 5) | 0 }); }
    }
    for (let x = 64; x < 94; x += 6) mesh(5, x + .5, 14, 0, B => { B.box(-.12, -12, .12, 12.9, 2.75, 3.05, T.paint, col(110, 80, 66)); for (const y of [3, 8, 13, 18, 24]) { B.bar([0, y - 13.5, 2.75], [0, y - 13.5, 2.35], .015, T.dark); B.cyl(0, y - 13.5, 2.3, 'z', .2, .06, T.dark, T.dark, 12); B.cyl(0, y - 13.5, 2.235, 'z', .15, .01, T.paint, T.paint, 12, EM(1)); } }, { far: 34 });
    for (const y of [8.5, 19.5]) { mesh(5, 93.985, y, 0, B => B.quad([[0, .5, 4], [0, -.5, 4], [0, -.5, 1], [0, .5, 1]], [0, 0, 1, 0, 1, 3, 0, 3], [-1, 0, 0], G.hull)); mesh(5, 93.9, y, 0, B => { B.cyl(0, .75, .8, 'z', .06, .05, T.paint, T.paint, 10, { emit: [1.4, .3, .15] }); for (let k = 0; k < 7; k++) B.flat(-1.1, -.5 + k * .15, -.1, -.42 + k * .15, .006, 1, T.paint, col(k & 1 ? 40 : 214, k & 1 ? 40 : 170, 34)); }); }
  }

  // ================= 機関室 =================
  {
    const gn = col(92, 128, 108), gd = col(66, 96, 82), si = col(170, 172, 170);
    mesh(6, 78, 56.2, 0, (B, o) => {
      B.box(-8, -1.7, 8, 1.7, 0, .24, T.paint, gd); B.box(-7.6, -1.35, 7.6, 1.35, .24, .95, T.paint, gn); B.box(-7.3, -.9, 7.3, .9, .95, 1.5, T.paint, gn); for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const X = -6 + k * 2; B.box(X - .55, Math.min(s * 1.35, s * 1.39), X + .55, Math.max(s * 1.35, s * 1.39), .36, .86, T.paint, gd); B.cyl(X - .4, s * 1.4, .6, 'y', .05, .02, T.metal, T.metal, 8); if (k % 3 === 1) B.box(X - .26, Math.min(s * .9, s * .95), X + .26, Math.max(s * .9, s * .95), 1.05, 1.42, T.gauge, { fit: true }); }
      for (let k = 0; k < 7; k++) { const X = -6 + k * 2; B.cyl(X, 0, 1.72, 'z', .62, .22, T.paint, T.paint, 16, si); B.cyl(X, 0, 1.98, 'z', .3, .05, T.metal, T.metal, 12); for (let j = 0; j < 6; j++) { const a = j * 1.047; B.cyl(X + Math.cos(a) * .48, Math.sin(a) * .48, 1.97, 'z', .05, .04, T.metal, T.metal, 6); } B.bar([X, .6, 1.75], [X, 1.15, 2.1], .09, T.paint, si); } B.cyl(0, 1.25, 2.2, 'z', .001, .001, T.dark, T.dark, 3); B.bar([-7.4, 1.2, 2.15], [7.4, 1.2, 2.15], .2, T.paint, si);
      for (const s of [-1, 1]) { B.box(-7.8, Math.min(s * 1.36, s * 1.95), 7.8, Math.max(s * 1.36, s * 1.95), 1.0, 1.03, T.metal, col(110, 114, 112)); for (let k = 0; k <= 10; k++) { const X = -7.8 + k * 1.56; B.bar([X, s * 1.93, 0], [X, s * 1.93, 1.4], .02, T.paint, col(212, 180, 60)); } for (const z of [1.2, 1.4]) B.bar([-7.8, s * 1.93, z], [7.8, s * 1.93, z], .018, T.paint, col(212, 180, 60)); }
      solAt(o, -8, -1.95, 8, 1.95);
    }, { far: 34 });
    // 動く棒：主機は、誰もいないのに回り続けている
    { const fr = frame(78, 56.2, 0), p = mesh(6, 78, 56.2, 0, B => B.box(-6.5, -1, 6.5, 1, 1.9, 2.3, T.metal)); p.r = 8; p.dyn = t => { const B = l10Kit(fr, light); for (let k = 0; k < 7; k++) { const X = -6 + k * 2, z = 2.03 + Math.abs(Math.sin(t * 3.1 + k * .9)) * .2; for (const s of [-.24, .24]) B.box(X + s - .035, -.35, X + s + .035, -.28, 1.9, z, T.metal, si); B.box(X - .3, -.38, X + .3, -.25, z, z + .07, T.metal, si); } return B.Q; }; }
    { const fr = frame(69.4, 56.2, Math.PI / 2), p = mesh(6, 69.4, 56.2, Math.PI / 2, B => B.box(-1, 0, 1, .2, 0, 2, T.metal)); p.dyn = t => { const B = l10Kit(fr, light); B.cyl(0, .12, .92, 'y', .86, .1, T.metal, T.metal, 20, si); for (let k = 0; k < 6; k++) { const a = t * 2.6 + k * 1.047; B.bar([Math.cos(a) * .2, .235, .92 + Math.sin(a) * .2], [Math.cos(a) * .72, .235, .92 + Math.sin(a) * .72], .05, T.dark); } B.cyl(0, .25, .92, 'y', .16, .05, T.paint, T.paint, 12, RED); return B.Q; }; sol(69, 55, 70, 57.4); }
    [66, 72.5, 79].forEach((x, k) => { mesh(6, x + .5, 47.2, 0, (B, o) => { const c = [col(196, 156, 56), col(72, 108, 142), col(196, 156, 56)][k]; B.box(-1.4, -.5, 1.4, .5, 0, .14, T.dark); B.box(-1.3, -.42, .3, .42, .14, .72, T.paint, c); B.cyl(.8, 0, .42, 'z', .4, .28, T.metal, T.metal, 14); for (let j = 0; j < 5; j++) B.box(-1.15 + j * .28, .42, -1.0 + j * .28, .43, .26, .6, T.dark); B.box(-.1, .42, .28, .46, .3, .66, T.gauge, { fit: true }); B.bar([-.8, 0, .72], [-.8, 0, 2.2], .08, T.metal); B.bar([-.8, 0, 2.2], [-.8, -3, 2.2], .08, T.metal); solAt(o, -1.4, -.5, 1.4, .5); }); use(x + .5, 48, 'l17mach', { k: 1, ox: 0, oy: 1 }); });
    [[87.2, 47], [89.2, 47], [91.2, 47]].forEach(([x, y]) => mesh(6, x, y, 0, (B, o) => { B.cyl(0, 0, .85, 'z', .55, .75, T.paint, T.paint, 18, col(176, 200, 210)); for (const z of [.2, .85, 1.5]) B.cyl(0, 0, z, 'z', .575, .03, T.metal, T.metal, 18); B.bar([0, 0, 1.6], [0, 0, 2.1], .06, T.paint, col(80, 130, 180)); B.bar([-1, 0, 2.1], [1, 0, 2.1], .06, T.paint, col(80, 130, 180)); B.bar([.4, .4, .3], [.4, .9, .3], .03, T.metal); B.box(.32, .72, .48, .74, .3, .42, T.gauge, { fit: true }); solAt(o, -.55, -.55, .55, .55); })); use(89.2, 47.9, 'l17water');
    mesh(6, 78, 69.6, 0, (B, o) => { B.box(-9, -.32, 9, .4, 0, .78, T.paint, col(150, 160, 156)); for (let k = 0; k < 18; k++) B.quad([[-8.05 + k, -.325, .74], [-8.95 + k, -.325, .74], [-8.95 + k, -.325, .3], [-8.05 + k, -.325, .3]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], k % 5 === 2 ? T.gauge : k % 3 ? T.consA : T.consB); solAt(o, -9, -.35, 9, .4); }); for (const x of [72, 80, 85]) use(x, 69, 'l17mach', { k: 2, ox: 0, oy: -1 });
    for (const [x, s] of [[73, 1], [79, 1], [84, 1], [76, -1], [82, -1]]) use(x, 56.2 + s * 2.05, 'l17mach', { k: 0, ox: 0, oy: s });
    mesh(6, 78, 57, 0, B => { for (const [y, z, r, c] of [[-12, 2.3, .1, col(190, 186, 170)], [-11.6, 2.05, .06, RED], [-7, 2.6, .14, col(190, 186, 170)], [7, 2.5, .12, col(80, 130, 180)], [7.5, 2.3, .06, col(196, 156, 56)], [11.8, 2.2, .1, col(190, 186, 170)]]) B.bar([-15.9, y, z], [15.9, y, z], r, T.paint, c); }, { far: 40 });
    for (let x = 64; x < 94; x += 5) for (const y of [46, 51, 61, 66]) mesh(6, x + .5, y + .5, 0, B => { B.bar([0, 0, 2.9], [0, 0, 2.2], .012, T.dark); B.box(-.3, -.09, .3, .09, 2.16, 2.2, T.dark); B.box(-.28, -.07, .28, .07, 2.12, 2.16, T.paint, EM(1)); }, { far: 30 });
    // 床に散らばる工具。触っても、すぐ元の場所へ戻る。踏むと足を取られる
    for (let k = 0; k < 12; k++) { let x, y, n = 0; do { x = rr(63, 93); y = rr(49, 68); n++; } while (n < 60 && (solids.some(s => x > s[0] - .5 && x < s[2] + .5 && y > s[1] - .5 && y < s[3] + .5) || w.items.some(i => Math.hypot(i.x - x, i.y - y) < 2.5) || (x < 65 && Math.abs(y - 56.5) < 2))); const g = k % 3, q = mesh(6, x, y, rr(0, 6.28), B => { if (g === 0) { B.box(-.13, -.02, .13, .02, .004, .025, T.metal); B.box(.11, -.045, .17, .045, .004, .03, T.metal); } else if (g === 1) { for (const [a, b] of [[0, 0], [.07, .05], [-.06, .06], [.03, -.07]]) B.cyl(a, b, .018, 'z', .026, .014, T.metal, T.dark, 6); } else { B.bar([-.2, 0, .035], [.2, 0, .035], .032, T.metal); } }, { far: 14 }), it = { x, y, g, q, back: 0, cd: 0 }; w.items.push(it); it.s = use(x, y, 'l17tool', { it }); }
  }

  // 触れる範囲・歩ける範囲
  w.blockFn = (x, y, r) => { const q = r * .8; for (const s of solids) if (x > s[0] - q && x < s[2] + q && y > s[1] - q && y < s[3] + q) return true; return false; };
  w.locked = new Set(SL.filter(s => !rooms.includes(s) && !stores.includes(s)).map(s => at(s.dx, s.dy))); w.solids = solids; w.wetAt = (x, y) => l17ZoneAt(x, y) === 1 && kind[at(Math.floor(x), Math.floor(y))] === 1 ? wetAt(x, y) : 0;
  w.spots = { main: { x: 6.5, y: 8.5, a: 0 }, flood: { x: 54.3, y: 18.5, a: Math.PI }, bridge: { x: 70.5, y: 36.4, a: -Math.PI / 2 }, upper: { x: 5, y: 44, a: -Math.PI / 2 }, hold: { x: 63, y: 14.5, a: 0 }, engine: { x: 63.4, y: 56.5, a: 0 }, light: { x: 6.6, y: 33, a: 0 }, russ: { x: 55, y: 8.5, a: 0 } }; w.spawn = w.spots.main;
  // インプリント：かつてここを歩いた誰かの、動作の写し
  w.imps = [{ x: 24, y: 8.45, a: 0, mode: 'walk', x0: 22.5, x1: 36.5, t: 0, leg: 0, col: [[52, 66, 104], [30, 34, 46]] }, { x: 20.4, y: 15.6, a: Math.PI / 2, mode: 'stand', t: 0, leg: 0, col: [[112, 56, 40], [34, 36, 44]] }]; for (const g of w.imps) { g.zone = 1; g.k = .55; g.q = []; g.tint = [.92, 1.02, 1.12]; wraiths.push(g); } w.light17 = light;
  return w;
}
// 人の形（X が前）。st：歩みの位相 / arm：前に伸ばした腕の高さ（0 なら振る）
function l17Body(g, light) {
  const { T } = l17Tex(), B = l10Kit({ x: g.x, y: g.y, c: Math.cos(g.a), s: Math.sin(g.a) }, light), [up, lo] = g.col.map(c => ({ col: c })), sk = { col: [214, 176, 150] }, sw = g.mode === 'walk' ? Math.sin(g.leg) * .13 : 0, bob = Math.abs(Math.cos(g.leg)) * (g.mode === 'walk' ? .008 : 0);
  for (const s of [-1, 1]) { const f = s * sw; B.bar([0, s * .045, .29 + bob], [f * .55, s * .045, .15], .038, T.cloth, lo); B.bar([f * .55, s * .045, .16], [f, s * .045, .03 + Math.max(0, -f) * .15], .034, T.cloth, lo); B.box(f - .035, s * .045 - .03, f + .06, s * .045 + .03, 0, .035, T.rub); const reach = g.arm && s > 0 ? g.arm : 0, hx = reach ? .16 : -f * .7, hz = reach ? .28 + reach * .2 : .27; B.bar([0, s * .108, .47 + bob], [hx * .5 - .01, s * .118, (.47 + hz) / 2 - .01], .03, T.cloth, up); B.bar([hx * .5 - .01, s * .118, (.47 + hz) / 2], [hx, s * .11, hz], .026, T.cloth, up); B.box(hx - .024, s * .11 - .022, hx + .024, s * .11 + .022, hz - .04, hz + .005, T.cloth, sk); }
  B.box(-.052, -.09, .052, .09, .28 + bob, .49 + bob, T.cloth, up); B.cyl(0, 0, .505 + bob, 'z', .026, .02, T.cloth, T.cloth, 8, sk); B.cyl(.006, 0, .562 + bob, 'z', .05, .046, T.cloth, T.cloth, 10, sk); B.cyl(-.008, 0, .59 + bob, 'z', .054, .03, T.cloth, T.cloth, 10, { col: [56, 46, 40] });
  return B.Q;
}
