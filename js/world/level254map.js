// ---------- Level 254η（The Void Corridor：虚空回廊）の地形 ----------
// ・1 マスは約 1.9 m。NN×NN の交差点が SP マスおきに並び、廊下・階段・スロープでつながる。交差点ごとに床の高さが違う
// ・地図の端は反対側とつながっていて、どこまで歩いても終わらない。まわりに M マスぶんの写しを付けて、境目を越えたら N だけ戻す
// ・床の高さは Z0（マスの低い側の端）＋ DZ（マスの中での上がり方）。AX：0 平ら / 1・2 x・y 方向のスロープ / 3・4 x・y 方向の階段
// ・壁の面ごとの物は feat[マス * 4 + 向き]（向き 0:+x 1:-x 2:+y 3:-y）
const L254 = { NN: 10, SP: 9, N: 90, M: 30, H: 1.36, RISE: 1.3, STEP: 5, EYE: .84, R: 5.4 };
const F254 = { none: 0, window: 1, sky: 2, temple: 3, white: 4, steel: 5, up: 6, down: 7 };
const D254 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function buildLevel254(seed) {
  for (let k = 0; ; k++) { const w = l254Try(seed + k * 7919); if (w) { w.seed = seed; return w; } }
}
function l254Try(seed) {
  const { NN, SP, N, M, H, RISE } = L254, R = mulberry32(seed), ri = (a, b) => a + (R() * (b - a + 1) | 0), md = v => ((v % N) + N) % N, I = (x, y) => md(y) * N + md(x);
  // ----- 交差点の高さ（段の数 -3〜3） -----
  const pa = R() * 6.28, pb = R() * 6.28, lv = new Int8Array(NN * NN), nd = (i, j) => ((j + NN) % NN) * NN + (i + NN) % NN;
  for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) lv[j * NN + i] = Math.max(-3, Math.min(3, Math.round(2 * Math.sin(i / NN * 6.283 + pa) + 1.7 * Math.sin(j / NN * 6.283 + pb) + (R() - .5) * 1.2)));
  if (Math.max(...lv) < 3 || Math.min(...lv) > -3) return null;
  // ----- 交差点をつなぐ廊下。つながりが切れないように木を作り、残りの一部は「変わる廊下」（l254Shift が開け閉めする） -----
  const all = [], par = Array.from({ length: NN * NN }, (_, i) => i), find = a => par[a] === a ? a : par[a] = find(par[a]);
  for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) for (let v = 0; v < 2; v++) { const a = nd(i, j), b = v ? nd(i, j + 1) : nd(i + 1, j), d = lv[b] - lv[a]; if (Math.abs(d) <= 2) all.push({ i, j, v, a, b, d, k: R() }); }
  all.sort((p, q) => p.k - q.k); const edges = [];
  for (const e of all) { const a = find(e.a), b = find(e.b); if (a !== b) { par[a] = b; e.tree = true; edges.push(e); } else if (R() < .42) { e.tree = false; edges.push(e); } }
  if (new Set(par.map((_, i) => find(i))).size > 1) return null;
  // ----- マス -----
  const n2 = N * N, map = new Uint8Array(n2).fill(1), Z0 = new Float32Array(n2), DZ = new Float32Array(n2), AX = new Uint8Array(n2), HC = new Float32Array(n2).fill(H), zone = new Uint8Array(n2), feat = new Uint8Array(n2 * 4), rsv = new Uint8Array(n2);
  const at = (e, k, s = 0) => e.v ? [e.i * SP + s, e.j * SP + k] : [e.i * SP + k, e.j * SP + s];
  for (const e of edges) for (let k = 0; k <= SP; k++) rsv[I(...at(e, k))]++;
  const dig = (x, y, z, o = {}) => { const i = I(x, y); map[i] = 0; Z0[i] = z; DZ[i] = o.dz || 0; AX[i] = o.ax || 0; if (o.h) HC[i] = o.h; if (o.zone) zone[i] = o.zone; return i; };
  const free = (x0, y0, x1, y1, ok = () => false) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = I(x, y); if ((!map[i] || rsv[i]) && !ok(x, y)) return false; } return true; };
  for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) {
    const z = lv[nd(i, j)] * RISE, big = R() < .24, h = big ? H + ri(0, 2) * .3 : H;
    if (big) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) dig(i * SP + a, j * SP + b, z, { h, zone: 2 }); else dig(i * SP, j * SP, z);
  }
  for (const e of edges) {
    const z = lv[e.a] * RISE, dz = e.d * RISE; e.cells = [];
    // 平らな廊下は、ときどき途中で折れ曲がる
    if (!e.d && R() < .5) {
      const s = (R() < .5 ? -1 : 1) * ri(1, 2), a = ri(2, 3), b = ri(6, 7), own = new Set(); for (let k = 0; k <= SP; k++) own.add(I(...at(e, k)));
      const P = []; for (let k = 1; k <= a; k++) P.push([k, 0]); for (let q = Math.sign(s); Math.abs(q) <= Math.abs(s); q += Math.sign(s)) P.push([a, q]); for (let k = a + 1; k <= b; k++) P.push([k, s]); for (let q = s - Math.sign(s); q !== 0; q -= Math.sign(s)) P.push([b, q]); P.push([b, 0]); for (let k = b + 1; k < SP; k++) P.push([k, 0]);
      const lo = Math.min(0, s) - 1, hi = Math.max(0, s) + 1, p = at(e, a - 1, lo), q = at(e, b + 1, hi);
      if (free(p[0], p[1], q[0], q[1], (x, y) => own.has(I(x, y)) && map[I(x, y)])) {
        for (const [k, t] of P) e.cells.push(dig(...at(e, k, t), z, { zone: 1 })); for (let k = a + 1; k < b; k++) rsv[I(...at(e, k))]--; e.jog = true; continue;
      }
    }
    const kind = !e.d ? 0 : Math.abs(e.d) === 1 && R() < .45 ? 1 : 3, n = !e.d ? 0 : kind === 1 ? 6 : Math.abs(e.d) === 2 ? 8 : 4, k0 = 1 + (SP - 1 - n) / 2;
    for (let k = 1; k < SP; k++) { const q = k - k0; e.cells.push(q < 0 ? dig(...at(e, k), z) : q >= n ? dig(...at(e, k), z + dz) : dig(...at(e, k), z + dz * q / n, { dz: dz / n, ax: kind + e.v })); }
    e.kind = kind;
  }
  for (const e of edges) { const C = e.cells.filter(i => zone[i] !== 2); e.ends = [C[0], C[C.length - 1]]; }
  // ----- ロッカー室：平らな横の廊下の、片側に付ける -----
  const rooms = [], lockers = [], benches = [];
  for (const e of edges) {
    if (rooms.length >= 13 || !e.tree || e.d || e.v || e.jog) continue;
    const s = R() < .5 ? 1 : -1, x0 = e.i * SP + 2, x1 = x0 + 4, ya = e.j * SP + s, ys = [2, 3, 4].map(k => e.j * SP + s * k), y0 = Math.min(...ys), y1 = Math.max(...ys), z = lv[e.a] * RISE;
    if (!free(x0 - 1, Math.min(y0 - 1, ya + (s < 0 ? 0 : 0)), x1 + 1, y1 + 1, (x, y) => y === e.j * SP) || !free(x0 - 1, y0 - (s > 0 ? 0 : 1), x1 + 1, y1 + (s > 0 ? 1 : 0))) continue;
    const dx = x0 + ri(1, 3); dig(dx, ya, z, { h: 1.16, zone: 3 }); for (const y of ys) for (let x = x0; x <= x1; x++) dig(x, y, z, { h: H + .1, zone: 3 });
    const r = { x0, y0, x1: x1 + 1, y1: y1 + 1, z, s, dx: dx + .5, id: rooms.length }; rooms.push(r);
    // 奥の壁と左右の壁に、ロッカーを並べる
    const far = s > 0 ? r.y1 : r.y0; for (let k = 0; k < 16; k++) { const c = x0 + .5 + (k + .5) * .25; lockers.push({ x: c, y: far - s * .16, z, d: s > 0 ? 3 : 2, r }); }
    for (const side of [0, 1]) for (let k = 0; k < 7; k++) { const c = (s > 0 ? r.y0 : r.y0 + .9) + .2 + (k + .5) * .25; lockers.push({ x: side ? r.x1 - .16 : r.x0 + .16, y: c, z, d: side ? 1 : 0, r }); }
    benches.push({ x0: x0 + 1.4, x1: x0 + 3.6, y: (r.y0 + r.y1) / 2 - s * .1, z });
  }
  if (rooms.length < 5) return null;
  // ロッカーの中身：ほとんどは空。食べ物は部屋に 1 つか 2 つ、黒いスーツが 1 つ、書き置きは全部で 5 枚
  let note = 0; rooms.forEach((r, n) => { const L = lockers.filter(l => l.r === r).map(l => [R(), l]).sort((a, b) => a[0] - b[0]).map(q => q[1]); L[0].has = 'food'; L[1].has = 'suit'; if (R() < .4) L[2].has = 'food'; if (note < 5) { L[3].has = 'note'; L[3].note = note++; } L.slice(4).forEach(l => { if (R() < .12) l.ajar = true; }); if (l20Has('Level 146 η') && n % 4 === 1) L[4].gate = 'black'; if (l20Has('Level -3 η') && n % 4 === 2) L[4].gate = 'white'; });
  lockers.forEach((l, i) => { l.id = i; l.open = !!l.ajar; });
  // ----- 行き先のある自動扉：その交差点の、廊下の無い面 -----
  const face = (i, j) => [0, 1, 2, 3].map(d => { const z = zone[I(i * SP, j * SP)] === 2 ? 1 : 0, [a, b] = D254[d], x = i * SP + a * z, y = j * SP + b * z; return map[I(x + a, y + b)] ? { x: md(x), y: md(y), d, f: I(x, y) * 4 + d } : null; }).filter(Boolean);
  const nodes = []; for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) nodes.push({ i, j, l: lv[nd(i, j)], k: R(), z: lv[nd(i, j)] * RISE });
  nodes.sort((a, b) => a.k - b.k); const doors = [], used = new Set(), far = (a, b) => { const f = v => Math.min(Math.abs(v), NN - Math.abs(v)); return f(a.i - b.i) + f(a.j - b.j); };
  const start = nodes.find(q => q.l === 0 && zone[I(q.i * SP, q.j * SP)] === 0); if (!start) return null;
  const place = (t, ok, cnt) => { let c = 0; for (const q of nodes) { if (c >= cnt) break; if (!ok(q) || used.has(q) || far(q, start) < 3) continue; const f = face(q.i, q.j); if (!f.length) continue; const p = f[R() * f.length | 0]; feat[p.f] = t; used.add(q); doors.push({ t, x: p.x + .5 + D254[p.d][0] * .5, y: p.y + .5 + D254[p.d][1] * .5, d: p.d, z: q.z, o: 0, ci: p.f >> 2, f: p.f }); c++; } return c; };
  if (!place(F254.sky, q => q.l === 3, 2)) return null;
  if (l20Has('Level 379 η')) place(F254.temple, q => Math.abs(q.l) <= 1, 2); if (l20Has('Level 254.1 η')) place(F254.white, q => q.l <= -2, 2);
  // 開かない鉄の扉（壊すこともできない）
  for (const q of nodes) { if (used.has(q) || q === start || R() > .3) continue; const f = face(q.i, q.j); if (f.length) feat[f[R() * f.length | 0].f] = F254.steel; }
  // 階段・スロープの上り口に、上か下かの印
  for (const e of edges) { if (!e.d) continue; for (const end of [0, 1]) { const i = I(...at(e, end ? SP - 1 : 1)), up = (e.d > 0) !== !!end, s = e.v ? (R() < .5 ? 0 : 1) : (R() < .5 ? 2 : 3); if (!AX[i] && !feat[i * 4 + s]) feat[i * 4 + s] = up ? F254.up : F254.down; } }
  // ----- 灯り：廊下の壁の高い所。ところどころ切れている -----
  const lamps = [], solidAt = (x, y) => map[I(x, y)];
  const lampAt = (x, y, d, o = {}) => { const [a, b] = D254[d], i = I(x, y), z = Z0[i] + DZ[i] * .5; lamps.push({ x: md(x) + .5 + a * .42, y: md(y) + .5 + b * .42, d, z: z + 1.04, p: 1, ci: i, ...o }); };
  for (const e of edges) {
    const C = e.cells, side = R() < .5 ? 0 : 1; for (let k = ri(1, 2); k < C.length - 1; k += 4) {
      const i = C[k], x = i % N, y = i / N | 0, ds = [0, 1, 2, 3].filter(d => solidAt(x + D254[d][0], y + D254[d][1]) && !feat[i * 4 + d]); if (!ds.length) continue; const d = ds.length > 1 ? ds[side % ds.length] : ds[0], q = R(); if (q < .1) continue;
      lampAt(x, y, d, { p: q < .2 ? 0 : q < .27 ? .5 : .8 + R() * .45, fl: q > .2 && q < .33 });
    }
  }
  for (const r of rooms) { const y = r.s > 0 ? r.y0 : r.y1 - 1; for (const x of [r.x0, r.x1 - 1]) if (Math.floor(r.dx) !== x) lampAt(x, y, r.s > 0 ? 3 : 2, { p: x === r.x0 ? 1.25 : R() < .4 ? 0 : 1, fl: R() < .3 }); }
  for (const r of rooms) lampAt(r.x0, r.s > 0 ? r.y0 : r.y0 + 1, 1, { p: 1.1 });   // ロッカーの上の 1 つは、いつも点いている
  for (const q of nodes) if (q === start || R() < .3) { const f = face(q.i, q.j).filter(p => !feat[p.f]); if (f.length) lampAt(f[0].x, f[0].y, f[0].d, { p: 1, fl: false }); }
  for (const d of doors) if (d.t === F254.sky) { const [a, b] = D254[d.d]; lamps.push({ x: d.x - a * .1, y: d.y - b * .1, z: d.z + .7, d: d.d, p: 1.5, ci: d.ci, sky: true }); }
  // ----- 窓：外側に何も無い壁 -----
  for (const e of edges) for (const i of e.cells) { if (AX[i] || R() > .2) continue; const x = i % N, y = i / N | 0, ds = [0, 1, 2, 3].filter(d => solidAt(x + D254[d][0], y + D254[d][1]) && solidAt(x + 2 * D254[d][0], y + 2 * D254[d][1]) && !feat[i * 4 + d] && !lamps.some(l => l.ci === i && l.d === d)); if (ds.length) feat[i * 4 + ds[R() * ds.length | 0]] = F254.window; }
  const w = l254Unroll({ map, Z0, DZ, AX, HC, zone, feat, lamps, lockers, benches, rooms, doors, edges, start, N, M });
  w.shiftR = mulberry32(seed ^ 0x5a5a); for (const e of edges) if (!e.tree) { e.open = true; if (w.shiftR() < .5) l254Set(w, e, false); }
  l254Light(w); return w;
}

// ----- まわりに写しを付けて、1 枚の地図にする -----
function l254Unroll(c) {
  const { N, M } = c, MW = N + M * 2, n = MW * MW, G = { map: new Uint8Array(n), Z0: new Float32Array(n), DZ: new Float32Array(n), AX: new Uint8Array(n), HC: new Float32Array(n), zone: new Uint8Array(n), feat: new Uint8Array(n * 4) };
  for (let y = 0; y < MW; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x, q = ((y - M + N) % N) * N + (x - M + N) % N; for (const k of ['map', 'Z0', 'DZ', 'AX', 'HC', 'zone']) G[k][i] = c[k][q]; for (let d = 0; d < 4; d++) G.feat[i * 4 + d] = c.feat[q * 4 + d]; }
  const T = l254Tex(), boxes = [], sprites = [], lamps = [], each = (x, y, fn) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + M + a * N, Y = y + M + b * N; if (X > 1 && Y > 1 && X < MW - 1 && Y < MW - 1) fn(X - x, Y - y); } };
  const BOX = (x0, y0, x1, y1, z0, z1, o) => { const b = { x0, y0, x1, y1, z0, z1, L: .3, far: 17, ...o }; boxes.push(b); return b; };
  for (const l of c.lamps) each(l.x, l.y, (ox, oy) => {
    const X = l.x + ox, Y = l.y + oy, [a, b] = D254[l.d], q = { x: X, y: Y, z: l.z, nx: -a, ny: -b, p: l.p, k: l.p, src: l, sky: !!l.sky }; lamps.push(q); if (l.sky) return;
    const wx = X + a * .08, wy = Y + b * .08, A = b ? .17 : 0, B = a ? .17 : 0, on = l.p > 0;           // 壁に付いた、細長い蛍光灯
    BOX(Math.min(wx, wx - a * .03) - A * 1.15, Math.min(wy, wy - b * .03) - B * 1.15, Math.max(wx, wx - a * .03) + A * 1.15, Math.max(wy, wy - b * .03) + B * 1.15, l.z - .055, l.z + .06, { col: [70, 72, 74], L: .5 });
    q.box = BOX(Math.min(wx - a * .03, wx - a * .085) - A, Math.min(wy - b * .03, wy - b * .085) - B, Math.max(wx - a * .03, wx - a * .085) + A, Math.max(wy - b * .03, wy - b * .085) + B, l.z - .04, l.z + .045, on ? { col: [236, 243, 246], emit: 1.5, far: 40 } : { col: [120, 122, 122], L: .3 });
  });
  for (const l of c.lockers) { l.bx = []; each(l.x, l.y, (ox, oy) => {
    const X = l.x + ox, Y = l.y + oy, [a, b] = D254[l.d], t = l.gate === 'black' ? T.lkBlack : l.gate === 'white' ? T.lkWhite : T.locker, hx = a ? .155 : .121, hy = b ? .155 : .121;   // d：正面の向き
    const body = BOX(X - hx, Y - hy, X + hx, Y + hy, l.z, l.z + .98, { tex: l.open ? T.lkOpen : t, fit: true, solid: true }), px = -b, py = a, fx = X + a * .155 + px * .11, fy = Y + b * .155 + py * .11;
    const leaf = BOX(Math.min(fx, fx + a * .2) - Math.abs(px) * .008, Math.min(fy, fy + b * .2) - Math.abs(py) * .008, Math.max(fx, fx + a * .2) + Math.abs(px) * .008, Math.max(fy, fy + b * .2) + Math.abs(py) * .008, l.z + .04, l.z + .95, { col: [70, 76, 80], hidden: !l.open });
    l.bx.push({ body, leaf, t }); sprites.push({ x: X + a * .1, y: Y + b * .1, w: .2, h: .2, z: l.z, tex: l61Smoke[0], hidden: true, r: 0, use: 'l254lk', lk: l });
  }); }
  for (const q of c.benches) each(q.x0, q.y, (ox, oy) => { const x0 = q.x0 + ox, x1 = q.x1 + ox, y = q.y + oy; BOX(x0, y - .1, x1, y + .1, q.z + .2, q.z + .235, { tex: T.wood, solid: true }); for (const x of [x0 + .2, x1 - .2]) BOX(x - .03, y - .08, x + .03, y + .08, q.z, q.z + .2, { col: [54, 57, 60] }); });
  const doorBy = new Map(); for (const d of c.doors) each(d.x - D254[d.d][0] * .5, d.y - D254[d.d][1] * .5, (ox, oy) => { const i = Math.floor(d.y - D254[d.d][1] * .5 + oy) * MW + Math.floor(d.x - D254[d.d][0] * .5 + ox); doorBy.set(i * 4 + d.d, d); });
  const LI = Array.from({ length: n }, () => null), s = c.start;
  return { ...G, name: 'level254', corr: true, wrapP: N, open: false, MW, MH: MW, N, M, nmask: new Uint8Array(1), LR: 1, fogK: .045, eye: L254.EYE, fog: [2, 2, 3], sprK: 1.5, floor: new Uint8Array(0), floorVar: new Uint8Array(0), boxHide: true, boxFar: 17,
    boxes, sprites, lamps, LI, tex: {}, doors: c.doors, doorBy, rooms: c.rooms, lockers: c.lockers, edges: c.edges, seenF: new Float32Array(n).fill(-9), falls: [], hal: null, lampK: 1,
    sampleFn: () => .3, spawn: { x: s.i * L254.SP + M + .5, y: s.j * L254.SP + M + .5, a: 0 } };
}

// ----- 高さ -----
function l254Z(w, x, y) {
  const X = Math.floor(x), Y = Math.floor(y), i = Y * w.MW + X, a = w.AX[i]; if (!a) return w.Z0[i];
  const u = a & 1 ? x - X : y - Y; return w.Z0[i] + w.DZ[i] * (a < 3 ? u : l254Stair(u, w.DZ[i]));
}
// 階段の中での高さ（0〜1）。上がる向きでも下がる向きでも、段の縁が同じ所に来る
const l254Stair = (u, dz) => { const n = L254.STEP, k = Math.min(n - 1, Math.max(0, Math.floor(u * n))); return dz > 0 ? (k + 1) / n : k / n; };

// ----- 廊下を開け閉めする（写しも全部） -----
function l254Set(w, e, on) {
  e.open = on; for (const c of e.ends) l254Copies(w, c, i => { w.map[i] = on ? 0 : 1; });
}
function l254Copies(w, c, fn) { const x = c % w.N, y = c / w.N | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + w.M + a * w.N, Y = y + w.M + b * w.N; if (X >= 0 && Y >= 0 && X < w.MW && Y < w.MH) fn(Y * w.MW + X); } }

// ----- 灯りの届くマスごとに、灯りの一覧を作る -----
function l254Light(w) {
  const { MW, map, LI } = w, R = Math.ceil(L254.R); LI.fill(null);
  const see = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .12); for (let k = 1; k < n; k++) if (map[Math.floor(y0 + (y1 - y0) * k / n) * MW + Math.floor(x0 + (x1 - x0) * k / n)]) return false; return true; };
  for (const l of w.lamps) {
    if (!l.p) continue; const X = Math.floor(l.x), Y = Math.floor(l.y);
    for (let y = Math.max(1, Y - R); y <= Math.min(MW - 2, Y + R); y++) for (let x = Math.max(1, X - R); x <= Math.min(MW - 2, X + R); x++) {
      const i = y * MW + x; if (map[i] || Math.hypot(x + .5 - l.x, y + .5 - l.y) > L254.R + .5) continue;
      if (![[.5, .5], [.04, .04], [.96, .04], [.04, .96], [.96, .96]].some(([a, b]) => see(l.x, l.y, x + a, y + b))) continue; (LI[i] = LI[i] || []).push(l);
    }
  }
  // 1 マスにつき 5 つまで。近くて明るいものを残す
  LI.forEach((a, i) => { if (!a || a.length < 6) return; const x = i % MW + .5, y = (i / MW | 0) + .5, v = l => l.p / (.4 + (l.x - x) ** 2 + (l.y - y) ** 2); a.sort((p, q) => v(q) - v(p)); a.length = 5; });
  for (const b of w.boxes) if (!b.emit) b.L = Math.min(.95, .22 + .5 * l254Lit(w, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2));   // ロッカー・長椅子・灯りの台
}
// ある場所の明るさ（灯りに照らされているか）
function l254Lit(w, x, y) { let e = 0; const L = w.LI[Math.floor(y) * w.MW + Math.floor(x)]; if (L) for (const l of L) { const d = Math.hypot(l.x - x, l.y - y); e += l.k * Math.max(0, 1 - d / L254.R) ** 2; } return e; }
