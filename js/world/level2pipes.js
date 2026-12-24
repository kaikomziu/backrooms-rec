// ---------- Level 2（Pipe Dreams）の立体の配管 ----------
// 通路 1 本・節点（曲がり角）1 つ・円形の部屋 1 つごとに部品を組み立て、近づいたときに作る（l2Build）
// 通路が組み変わったら、その通路と両端の節点だけを作り直す（l2Dirty）
const l2V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
const l2Hash = (a, b = 0, c = 0) => { const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return h - Math.floor(h); };
const L2_RR = 4.45, L2_RH = 1.7;     // 円形の部屋の半径と天井の高さ

// 組み立ての道具。lamps：この部品を照らす灯り [x, y, z]　litFn(p, n)：明るさの決め方を変えるとき
function l2Kit(w, lamps, litFn) {
  const Q = [], W3 = [200, 200, 200], { sub, cross, unit } = l2V;
  const lit = litFn || ((p, n) => {
    const x = Math.max(.1, Math.min(w.MW - .1, p[0] + n[0] * .08)), y = Math.max(.1, Math.min(w.MH - .1, p[1] + n[1] * .08));
    const s = sampleL(w, w.lmap, x, y) * 1.25; let k = .52 + .12 * n[2], sp = 0;
    for (const l of lamps) { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2], d2 = dx * dx + dy * dy + dz * dz; if (d2 > 30) continue; const d = Math.sqrt(d2) + .01, c = (dx * n[0] + dy * n[1] + dz * n[2]) / d; if (c > 0) { k += c * .95 / (1 + d2 * .5); sp += c ** 7 * .4 / (1 + d2 * .3); } }
    const v = s * k + sp * s; return p[2] < 0 ? v * Math.max(.05, 1 + p[2] * .9) : v;
  });
  // 四角い面。n：面の向き / N：頂点ごとの向き（丸みを付ける） / emit：自分で光る
  const quad = (p, U, n, tex, col = W3, N, emit) => {
    const P = [], L = []; for (let k = 0; k < 4; k++) { P.push(p[k][0], p[k][1], p[k][2]); if (emit) L.push(emit[0], emit[1], emit[2]); else { const v = lit(p[k], N ? N[k] : n); L.push(v, v * .97, v * .9); } }
    Q.push({ P, U, L, nx: n[0], ny: n[1], nz: n[2], tex, cr: col[0] / 200, cg: col[1] / 200, cb: col[2] / 200, two: false });
  };

  // 点の並びをなぞる管。角は丸く曲げる（bend：曲がりの半径）
  const tube = (pts, r, tex, col = W3, seg = r < .026 ? 6 : 8, bend = r * 2.2) => {
    const S = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) {
      const a = sub(pts[i - 1], pts[i]), c = sub(pts[i + 1], pts[i]), la = Math.hypot(...a), lc = Math.hypot(...c), ua = unit(a), uc = unit(c); if (ua[0] * uc[0] + ua[1] * uc[1] + ua[2] * uc[2] < -.96) { S.push(pts[i]); continue; }
      const b = Math.min(bend, la * .49, lc * .49), A = pts[i].map((v, k) => v + ua[k] * b), C = pts[i].map((v, k) => v + uc[k] * b);
      for (const t of [0, .34, .67, 1]) S.push([0, 1, 2].map(k => (1 - t) * (1 - t) * A[k] + 2 * t * (1 - t) * pts[i][k] + t * t * C[k]));
    }
    S.push(pts[pts.length - 1]);
    const V = [S[0]]; for (let i = 1; i < S.length; i++) { const a = S[i - 1], c = S[i], L = Math.hypot(...sub(c, a)), n = Math.max(1, Math.round(L)); if (L < 1e-4) continue; for (let k = 1; k <= n; k++) V.push(a.map((v, j) => v + (c[j] - v) * k / n)); }
    let u = null, run = 0, pr = null, pn = null;
    for (let i = 0; i < V.length; i++) {
      const t = unit(sub(V[Math.min(V.length - 1, i + 1)], V[Math.max(0, i - 1)]));
      if (!u) u = Math.abs(t[2]) > .9 ? [1, 0, 0] : [0, 0, 1]; const dt = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = unit([u[0] - t[0] * dt, u[1] - t[1] * dt, u[2] - t[2] * dt]); const v = cross(t, u);
      const ring = [], nr = []; for (let k = 0; k <= seg; k++) { const a = k / seg * 6.28318, c = Math.cos(a), s = Math.sin(a), n = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]; nr.push(n); ring.push([V[i][0] + n[0] * r, V[i][1] + n[1] * r, V[i][2] + n[2] * r]); }
      const r0 = run; if (i) run += Math.hypot(...sub(V[i], V[i - 1]));
      if (pr) for (let k = 0; k < seg; k++) { const f = Math.max(1, Math.round(r * 25)) / seg, m = unit([nr[k][0] + nr[k + 1][0] + pn[k][0] + pn[k + 1][0], nr[k][1] + nr[k + 1][1] + pn[k][1] + pn[k + 1][1], nr[k][2] + nr[k + 1][2] + pn[k][2] + pn[k + 1][2]]); quad([pr[k], ring[k], ring[k + 1], pr[k + 1]], [r0 * 2, k * f, run * 2, k * f, run * 2, (k + 1) * f, r0 * 2, (k + 1) * f], m, tex, col, [pn[k], nr[k], nr[k + 1], pn[k + 1]]); }
      pr = ring; pn = nr;
    }
  };
  // 回転体。c：根元 / ax：軸の向き / prof：[[半径, 軸に沿った位置], …]（根元から順に）
  const lathe = (c, ax, prof, tex, col = W3, seg = 8, emit) => {
    const u = unit(cross(ax, Math.abs(ax[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), v = cross(ax, u), at = (k, r, h) => { const a = (k + .5) / seg * 6.28318, x = Math.cos(a) * r, y = Math.sin(a) * r; return [0, 1, 2].map(j => c[j] + u[j] * x + v[j] * y + ax[j] * h); };
    for (let i = 0; i + 1 < prof.length; i++) {
      const [r0, h0] = prof[i], [r1, h1] = prof[i + 1], nr = h1 - h0, nh = r0 - r1, l = Math.hypot(nr, nh) || 1, nrm = k => { const a = (k + .5) / seg * 6.28318, x = Math.cos(a) * nr / l, y = Math.sin(a) * nr / l; return [0, 1, 2].map(j => u[j] * x + v[j] * y + ax[j] * nh / l); };
      for (let k = 0; k < seg; k++) quad([at(k, r0, h0), at(k + 1, r0, h0), at(k + 1, r1, h1), at(k, r1, h1)], [k / seg * 2, h0 * 2 + r0, (k + 1) / seg * 2, h0 * 2 + r0, (k + 1) / seg * 2, h1 * 2 + r1, k / seg * 2, h1 * 2 + r1], nrm(k + .5), tex, col, [nrm(k), nrm(k + 1), nrm(k + 1), nrm(k)], emit);
    }
  };
  // 6 面の箱（a と c は向かい合う角）。skip：描かない向き（'-x' など）
  const box = (a, c, tex, col = W3, o = {}) => {
    const lo = a.map((v, k) => Math.min(v, c[k])), hi = a.map((v, k) => Math.max(v, c[k]));
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
      const n = [0, 0, 0]; n[ax] = s; if (o.skip && o.skip.includes((s < 0 ? '-' : '+') + 'xyz'[ax])) continue; const v = s < 0 ? lo[ax] : hi[ax], [i, j] = ax === 2 ? [0, 1] : [1 - ax, 2];
      const pt = (p, q) => { const z = [0, 0, 0]; z[ax] = v; z[i] = p; z[j] = q; return z; }, fit = o.fit === (ax === 2 ? '' : 'xy'[ax]), fl = ax === 0 ? s > 0 : s < 0;
      const U = fit ? (fl ? [.999, 0, 0, 0, 0, .999, .999, .999] : [0, 0, .999, 0, .999, .999, 0, .999]) : [lo[i], -hi[j], hi[i], -hi[j], hi[i], -lo[j], lo[i], -lo[j]];
      quad([pt(lo[i], hi[j]), pt(hi[i], hi[j]), pt(hi[i], lo[j]), pt(lo[i], lo[j])], U, n, tex, col, null, o.emit);
    }
  };
  // 絵を 1 枚貼った円い板（文字盤）。c：中心 / n：向き（水平）
  const disc = (c, n, r, tex, col = W3) => { const u = [-n[1], n[0], 0], g = 8, pt = a => [c[0] + u[0] * Math.cos(a) * r, c[1] + u[1] * Math.cos(a) * r, c[2] + Math.sin(a) * r], uv = a => [.5 + Math.cos(a) * .49, .5 - Math.sin(a) * .49]; for (let k = 0; k < g * 2; k += 2) { const A = [k, k + 1, k + 2].map(i => i / g * Math.PI); quad([c, ...A.map(pt)], [.5, .5, ...A.flatMap(uv)], n, tex, col); } };
  return { Q, quad, tube, lathe, box, disc };
}
// 壁の取り付け口（丸い座金）
const l2Flange = (B, T, c, n, r) => B.lathe(c, n, [[r * 1.9, 0], [r * 1.9, .014], [r * 1.02, .02]], T.iron, [200, 190, 180], 8);
// 管の継ぎ手（少し太い輪）
const l2Collar = (B, tex, col, c, ax, r, h = .02) => B.lathe(c.map((v, k) => v - ax[k] * h), ax, [[r, 0], [r * 1.28, .001], [r * 1.28, h * 2], [r, h * 2 + .001]], tex, col, 8);
// 手で回す弁：赤い輪と 3 本の腕。c：輪の中心 / n：壁から離れる向き / s：通路に沿う向き / back：管までの距離
function l2Valve(B, T, c, n, s, back, col) {
  const R = .06, at = a => [c[0] + s[0] * Math.cos(a) * R, c[1] + s[1] * Math.cos(a) * R, c[2] + Math.sin(a) * R], P = Array.from({ length: 11 }, (_, k) => at(k * .62832));
  B.tube(P, .009, T.paint, col, 5, 0); for (let k = 0; k < 3; k++) B.tube([c, at(.5 + k * 2.0944)], .006, T.paint, col, 4);
  const q = c.map((v, k) => v - n[k] * back); B.lathe(q, n, [[.03, 0], [.03, back * .45], [.012, back * .55], [.012, back + .008], [0, back + .009]], T.brass, [170, 160, 140], 6);
}
// 吊り下げ灯：傘の下に電球
function l2Lamp(B, T, x, y, z, top, on, leg = 0) {
  B.tube([[x, y, top], [x, y, z + .05]], .008, T.iron, [200, 200, 200], 5); if (leg) B.lathe([x, y, top - .012], [0, 0, 1], [[.035, 0], [.035, .012]], T.iron, [200, 200, 200], 8);
  B.lathe([x, y, z + .06], [0, 0, -1], [[.012, -.01], [.03, 0], [.034, .02], [.1, .055], [.1, .06]], T.paint, [70, 92, 80], 10);
  B.lathe([x, y, z], [0, 0, 1], [[.1, 0], [.034, .035], [0, .036]], T.white, on ? [250, 222, 160] : [90, 84, 70], 10, on ? [1.15, 1.02, .74] : null);
  B.lathe([x, y, z - .022], [0, 0, 1], [[0, 0], [.02, .008], [.026, .024], [.014, .05]], T.white, on ? [255, 240, 200] : [90, 86, 76], 8, on ? [2.4, 2.1, 1.6] : null);
}

// ================= 部品の一覧 =================
function l2Parts(w, seed) {
  l2Tex(); w.seedK = seed % 997; const { edges, N, nx } = w, parts = []; w.leaks = [];
  w.dens = new Uint8Array(edges.length); for (let i = 0; i < edges.length; i++) w.dens[i] = l2Hash(i, w.seedK, 5) < .35 ? 1 : 0;
  w.nodeEdge = (i, j) => { const g = (a, b, d) => a < 0 || b < 0 ? null : w.edgeAt.get(`${a},${b},${d}`) || null; return [g(i, j, 0), g(i - 1, j, 0), g(i, j, 1), g(i, j - 1, 1)]; };     // 東・西・南・北
  const rm = (i, j) => w.rooms.some(r => r.i === i && r.j === j);
  edges.forEach((e, k) => {
    // 円形の部屋へ入る所は、部屋の縁から外側だけ
    const s0 = rm(...e.a) ? 4 : 0, s1 = rm(...e.b) ? 1 : 5, X = nx(e.a[0]) + (e.horiz ? 1 : .5), Y = nx(e.a[1]) + (e.horiz ? .5 : 1), m = (s0 + s1) / 2;
    e.part = { x: e.horiz ? X + m : X, y: e.horiz ? Y : Y + m, r: (s1 - s0) / 2 + .6, far: 26, q: [], make: big => l2Edge(w, e, k, X, Y, s0, s1, big) };
    e.fine = { x: e.part.x, y: e.part.y, r: e.part.r, far: 11, q: [] }; e.part.fine = e.fine; e.part.on = () => e.open; parts.push(e.part);
  });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!rm(i, j)) { const p = { x: nx(i) + .5, y: nx(j) + .5, r: .8, far: 26, q: [], on: () => true, node: [i, j], make: big => l2Node(w, i, j, big) }; p.fine = { x: p.x, y: p.y, r: .8, far: 11, q: [] }; parts.push(p); w.nodePart[j * N + i] = p; }
  for (const r of w.rooms) { const p = { x: r.x, y: r.y, r: 5, far: 40, q: [], on: () => true, make: big => l2Room(w, r, big) }; p.fine = { x: r.x, y: r.y, r: 4.6, far: 16, q: [] }; parts.push(p); }
  w.lazy = parts; w.parts = []; w.panes = []; w.wraiths = []; w.beams = [];
}
// 近くの部品を組み立てて、w.parts に並べる。budget：1 回に組み立てる数
function l2Build(w, budget = 1) {
  const near = []; w.parts.length = 0; w.leaks.length = 0;
  for (const p of w.lazy) { const d = Math.hypot(p.x - cam.x, p.y - cam.y) - p.r; if (d > 27 || !p.on()) continue; if (!p.ok) near.push([d, p]); else l2Put(w, p, d); }      // 作り直し待ちの間は、前の形を出しておく
  if (!near.length) return 0;
  near.sort((a, b) => a[0] - b[0]); let n = 0;
  for (const [d, p] of near) { if (n >= budget && d > 2) { if (p.q.length) l2Put(w, p, d); continue; } n++; const o = p.make(); p.q = o.q; p.fine.q = o.fine; p.leaks = o.leaks; p.dyn2 = o.dyn; p.ok = true; l2Put(w, p, d); }
  return near.length - n;
}
function l2Put(w, p, d) { w.parts.push(p); if (d < 12) { if (p.fine.q.length) w.parts.push(p.fine); if (p.dyn2) w.parts.push(p.dyn2); if (p.leaks && d < 9) w.leaks.push(...p.leaks); } }
function l2Dirty(w, e) { e.part.ok = false; for (const [i, j] of [e.a, e.b]) { const p = w.nodePart[j * w.N + i]; if (p) p.ok = false; } }
// 灯りの場所（その通路と、両端の節点）
function l2LampsNear(w, x, y, r) { const a = [], X = x | 0, Y = y | 0; for (let j = Math.max(0, Y - r); j <= Math.min(w.MH - 1, Y + r); j++) for (let i = Math.max(0, X - r); i <= Math.min(w.MW - 1, X + r); i++) if (w.lightGrid[j * w.MW + i] === 2 && !w.map[j * w.MW + i]) a.push([i + .5, j + .5, !w.ceilMask || w.ceilMask[j * w.MW + i] ? .84 : 1.12]); return a; }

// ================= 通路 1 本 =================
// s：通路に沿った位置（マス）/ v：横の位置（-.5〜.5）
function l2Edge(w, e, id, X, Y, s0, s1) {
  const T = l2Tex(), h = e.horiz, pt = h ? (s, v, z) => [X + s, Y + v, z] : (s, v, z) => [X + v, Y + s, z], along = h ? [1, 0, 0] : [0, 1, 0], neg = along.map(v => -v), H = (a, b = 0) => l2Hash(id + a * 17.3, w.seedK, b), lamps = l2LampsNear(w, e.part.x, e.part.y, 5);
  const B = l2Kit(w, lamps), F = l2Kit(w, lamps), leaks = [], lv = w.dens[id], full = s1 - s0 > 4, wall = (s, sd) => { const p = pt(s + .5, sd * .6, 0); return cellAt(w, p[0], p[1]); };
  const nrm = sd => h ? [0, -sd, 0] : [-sd, 0, 0];     // 壁から離れる向き
  // 天井の管
  const cz = L2CZ[h ? 0 : 1], ceil = L2CEIL.slice(); if (lv > 0) ceil.push([-.3, .03, 'steel', [120, 124, 122]]); if (lv > 1) ceil.push([.385, .036, 'foil', [180, 180, 180]]); if (lv > 2) ceil.push([-.39, .034, 'rust', [160, 140, 128]]);
  ceil.forEach(([v, r, m, col], i) => {
    if (i < 3) B.tube([pt(s0, v, cz), pt(s1, v, cz)], r, T[m], col); else { B.tube([pt(s0 + .12, v, 1), pt(s0 + .12, v, cz), pt(s1 - .12, v, cz), pt(s1 - .12, v, 1)], r, T[m], col); }
    for (let s = s0 + .5 + (i % 2) * .5; s < s1; s += 2) l2Collar(F, T.iron, [180, 180, 180], pt(s, v, cz), along, r, .014);
  });
  if (full) for (const s of [1.25, 3.75]) { F.box(pt(s - .02, -.44, cz - .062), pt(s + .02, .44, cz - .046), T.iron); for (const v of [-.42, .42]) F.box(pt(s - .012, v - .012, cz - .05), pt(s + .012, v + .012, 1), T.iron); }   // 管を受ける横木
  if (full) l2Lamp(B, T, ...pt(2.5, 0, 0).slice(0, 2), .84, 1, w.lightGrid[l2At(w, pt(2.5, 0, 0))] === 2);
  // 壁に沿う管
  for (const sd of [-1, 1]) {
    const n = nrm(sd), tone = [[196, 190, 170], [150, 172, 158], [186, 120, 100], [200, 200, 204]][H(1, sd) * 4 | 0], foil = tone[2] > 200, door = []; for (let s = 0; s < 5; s++) { const t = wall(s, sd); door.push(t === T_L2LOCK || t === T_L2SHELF ? 1 : 0); }
    L2LANE.forEach((l, i) => {
      const v = sd * (.5 - l.d);
      if (i === 3) {                                       // 床ぎわの管は、扉や棚の前で壁の中へ入る
        let a = -1; for (let s = s0; s <= s1; s++) { const no = s === s1 || door[s]; if (!no && a < 0) a = s; if (no && a >= 0) { const P = []; if (a > s0) P.push(pt(a + .04, sd * .5, l.z), pt(a + .04, v, l.z)); else P.push(pt(a, v, l.z)); if (s < s1) P.push(pt(s - .04, v, l.z), pt(s - .04, sd * .5, l.z)); else P.push(pt(s, v, l.z)); B.tube(P, l.r, T[l.mat], l.col); a = -1; } }
      } else if (i === 1 && full) {                        // 太い管は、通路ごとに断熱材の色が違う
        B.tube([pt(s0, v, l.z), pt(s0 + .2, v, l.z)], l.r, T[l.mat], l.col); B.tube([pt(s0 + .2, v, l.z), pt(s1 - .2, v, l.z)], l.r + .006, foil ? T.foil : H(2, sd) < .5 ? T.wrap : T.paint, tone); B.tube([pt(s1 - .2, v, l.z), pt(s1, v, l.z)], l.r, T[l.mat], l.col);
        for (const s of [s0 + .2, s1 - .2]) l2Collar(B, T.iron, [200, 200, 200], pt(s, v, l.z), along, l.r + .004, .025);
      } else B.tube([pt(s0, v, l.z), pt(s1, v, l.z)], l.r, T[l.mat], l.col);
    });
    // 留め具：壁の帯板と、赤い留め輪
    for (let s = s0 + .5; s < s1; s += 1) { if (door[s | 0]) continue; F.box(pt(s - .022, sd * .5, .62), pt(s + .022, sd * .488, .835), T.iron); for (const i of [0, 1, 2]) { const l = L2LANE[i]; l2Collar(F, T.paint, i === 1 ? [150, 34, 28] : [90, 90, 88], pt(s, sd * (.5 - l.d), l.z), along, l.r + (i === 1 ? .005 : 0), .011); } }
    if (!full) continue;
    // 増えていく管：間を走って、両端で壁の中へ入る
    const Z = [.58, .5, .42, .345, .27, .195, .13], cnt = [1, 2, 4, 7][lv]; let used = 0;
    let best = [0, 0], a = -1; for (let s = 0; s <= 5; s++) { const no = s === 5 || door[s]; if (!no && a < 0) a = s; if (no && a >= 0) { if (s - a > best[1] - best[0]) best = [a, s]; a = -1; } }
    const clear = best[1] - best[0] > 1.5, vent = []; for (let s = 0; s < 5; s++) if (wall(s, sd) === T_VENT) vent.push(s);
    if (clear) for (let i = 0; i < cnt; i++) {
      const z = Z[(lv < 2 ? i * 2 + (H(3, sd) * 2 | 0) : i) % 7]; if (vent.length && z > .17 && z < .6) continue;
      const r = .018 + H(4 + i, sd) * .02 + lv * .003, d = .045 + r * .5 + H(14 + i, sd) * .02 * lv, m = ['rust', 'steel', 'wrap', 'steel', 'foil'][H(24 + i, sd) * 5 | 0], q = 90 + H(34 + i, sd) * 90, v = sd * (.5 - d), b0 = best[0] + .1 + H(44 + i, sd) * .7, b1 = best[1] - .1 - H(54 + i, sd) * .7; used++;
      const P = [pt(b0, sd * .5, z), pt(b0, v, z)];
      if (H(64 + i, sd) < .3 && lv < 2) { const c = (b0 + b1) / 2, up = z > .4 ? -.12 : .12; P.push(pt(c - .22, v, z), pt(c - .22, v, z + up), pt(c + .22, v, z + up), pt(c + .22, v, z)); }     // 伸び縮みを逃がす曲がり
      if (H(74 + i, sd) < .25) P.push(pt(b1, v, z), pt(b1, v, L2LANE[2].z)); else { P.push(pt(b1, v, z), pt(b1, sd * .5, z)); l2Flange(F, T, pt(b1, sd * .5, z), n, r); }
      B.tube(P, r, T[m], [q + 20, q + 14, q]); l2Flange(F, T, pt(b0, sd * .5, z), n, r);
      for (const k of [.3, .7]) l2Collar(F, T.iron, [190, 190, 190], pt(b0 + (b1 - b0) * k, v, z), along, r, .012);
    }
    // 縦の管・弁・圧力計・箱
    const spots = [0, 1, 2, 3, 4].filter(s => wall(s, sd) === T_WALL).sort((p, q) => H(80 + p, sd) - H(80 + q, sd)), l1 = L2LANE[1], l2l = L2LANE[2];
    spots.slice(0, 3).forEach((s, i) => {
      const k = H(90 + i, sd), c = s + .28 + H(95 + i, sd) * .16;
      if (k < .3) { const v = sd * (.5 - l2l.d); B.tube([pt(c, v, l2l.z), pt(c, v, L2LANE[3].z)], .02, T.rust, [180, 160, 150]); for (const z of [l2l.z - .05, .13]) l2Collar(F, T.iron, [200, 200, 200], pt(c, v, z), [0, 0, 1], .02, .016); l2Valve(F, T, pt(c, v - sd * .075, .46), n, along, .075, [176, 34, 28]); l2Collar(F, T.brass, [170, 160, 140], pt(c, v, .46), [0, 0, 1], .024, .04); if (H(99, sd) < .5) leaks.push({ p: pt(c, v - sd * .03, .4), n, k: H(98, i) }); }
      else if (k < .55) { const v = sd * (.5 - l1.d); l2Valve(F, T, pt(c, v - sd * .1, l1.z), n, along, .1, H(97, i) < .6 ? [176, 34, 28] : [40, 84, 120]); l2Collar(F, T.iron, [190, 180, 170], pt(c, v, l1.z), along, l1.r + .006, .05); if (H(96, sd) < .4) leaks.push({ p: pt(c + .1, v, l1.z - .03), n: [n[0], n[1], -.6], k: H(98, i) }); }
      else if (k < .8) { const v = sd * (.5 - l2l.d), z = .57; F.tube([pt(c, v, l2l.z), pt(c, v, z)], .011, T.brass, [190, 180, 160], 5); const q = pt(c, sd * .47, z - .03); F.lathe(q, n, [[.052, 0], [.052, .035], [.046, .042]], T.brass, [180, 170, 150], 12); F.disc(q.map((a, j) => a + n[j] * .038), n, .048, T.dial); }
      else { F.box(pt(c - .1, sd * .5, .4), pt(c + .1, sd * .43, .56), T.paint, [104, 116, 108]); F.box(pt(c - .012, sd * .43, .47), pt(c + .012, sd * .42, .5), T.iron); F.tube([pt(c, sd * .465, .56), pt(c, sd * (.5 - L2LANE[0].d), .6), pt(c, sd * (.5 - L2LANE[0].d), L2LANE[0].z)], .01, T.steel, [150, 150, 150], 5); }
    });
    for (let s = 0; s < 5; s++) l2Deco(w, B, F, T, wall(s, sd), (a, d, z) => pt(s + .5 + a, sd * (.5 - d), z), n, h, id * 5 + s);
  }
  return { q: B.Q, fine: F.Q, leaks };
}
const l2At = (w, p) => (p[1] | 0) * w.MW + (p[0] | 0);

// 壁の扉・換気口・棚。P(a, d, z)：a 横（中心から）/ d 壁からの出っ張り / z 高さ。n：壁から離れる向き。h：壁が東西に走るか
function l2Deco(w, B, F, T, t, P, n, h, id) {
  const fit = h ? 'y' : 'x';
  if (t === T_L2LOCK) {
    B.box(P(-.2, 0, 0), P(.2, .022, .61), T.door, [200, 200, 200], { fit });
    for (const s of [-1, 1]) B.box(P(s * .2, 0, 0), P(s * .245, .045, .635), T.iron, [230, 220, 210]); B.box(P(-.245, 0, .61), P(.245, .045, .64), T.iron, [230, 220, 210]);
    const s = h ? [1, 0, 0] : [0, 1, 0]; l2Valve(F, T, P(0, .085, .33), n, s, .065, [150, 150, 146]); for (const z of [.12, .5]) F.box(P(-.205, .02, z - .03), P(-.15, .04, z + .03), T.iron); F.box(P(.11, .02, .3), P(.215, .04, .35), T.iron);
  } else if (t === T_VENT) {
    B.box(P(-.24, 0, .24), P(.24, .012, .54), T.iron, [24, 24, 24]); for (const s of [-1, 1]) B.box(P(s * .24, 0, .22), P(s * .27, .06, .56), T.paint, [130, 134, 130]); for (const z of [.22, .54]) B.box(P(-.27, 0, z), P(.27, .06, z + .025), T.paint, [130, 134, 130]);
    for (let k = 0; k < 6; k++) { const z = .265 + k * .046; F.quad([P(-.24, .02, z + .03), P(.24, .02, z + .03), P(.24, .055, z + .006), P(-.24, .055, z + .006)], [0, 0, 1, 0, 1, .1, 0, .1], [n[0] * .7, n[1] * .7, .7], T.paint, [150, 154, 150]); F.quad([P(-.24, .02, z + .026), P(.24, .02, z + .026), P(.24, .055, z + .002), P(-.24, .055, z + .002)], [0, 0, 1, 0, 1, .1, 0, .1], [-n[0] * .7, -n[1] * .7, -.7], T.iron, [120, 120, 120]); }
  } else if (t === T_L2SHELF) {
    for (const a of [-.4, .4]) for (const d of [.012, .13]) B.box(P(a - .012, d - .01, 0), P(a + .012, d + .01, .58), T.iron, [220, 224, 228]);
    const zs = [.08, .25, .42, .57]; for (const z of zs) B.box(P(-.41, 0, z), P(.41, .142, z + .012), T.steel, [120, 126, 130]);
    zs.slice(0, 3).forEach((z, j) => { for (let k = 0; k < 4; k++) {
      const r = l2Hash(id, j, k + w.seedK), a = -.29 + k * .195, b = z + .012; if (r < .2) continue;
      if (r < .45) F.box(P(a - .07, .02, b), P(a + .07, .125, b + .06 + r * .08), T.wood, [230, 210, 190]);
      else if (r < .7) { F.lathe(P(a - .03, .07, b), [0, 0, 1], [[.034, 0], [.034, .085], [.026, .094], [0, .094]], T.paint, r < .58 ? [150, 60, 44] : [70, 96, 110], 8); F.lathe(P(a + .05, .06, b), [0, 0, 1], [[.026, 0], [.026, .06], [0, .061]], T.steel, [170, 170, 170], 8); }
      else if (r < .88) { F.tube([P(a - .06, .04, b + .024), P(a + .05, .04, b + .024), P(a + .05, .11, b + .024)], .022, T.rust, [190, 170, 160]); l2Flange(F, T, P(a - .066, .04, b + .034), h ? [1, 0, 0] : [0, 1, 0], .017); }
      else for (let q = 0; q < 3; q++) F.tube([P(a - .08, .03 + q * .035, b + .014), P(a + .08, .035 + q * .034, b + .014)], .012, T.steel, [160, 156, 150], 6);
    } });
  }
}

// ================= 節点（曲がり角・分かれ道） =================
function l2Node(w, i, j) {
  const T = l2Tex(), X = w.nx(i) + .5, Y = w.nx(j) + .5, lamps = l2LampsNear(w, X, Y, 4), B = l2Kit(w, lamps), F = l2Kit(w, lamps), leaks = [], op = w.nodeEdge(i, j).map(e => !!(e && e.open)), H = (a, b = 0) => l2Hash(i * 31 + j * 7 + a * 3.7, w.seedK, b);   // op：東・西・南・北
  const cell = (dx, dy) => cellAt(w, X + dx, Y + dy), elev = (dx, dy) => cell(dx, dy) === T_ELEVATOR, door = (dx, dy) => { const t = cell(dx, dy); return t === T_L2LOCK || t === T_L2SHELF || t === T_ELEVATOR; };
  for (const sx of [1, -1]) for (const sy of [1, -1]) {
    const ox = op[sx > 0 ? 0 : 1], oy = op[sy > 0 ? 2 : 3];
    L2LANE.forEach((l, k) => {
      const px = X + sx * (.5 - l.d), py = Y + sy * (.5 - l.d), z = l.z, go = p => B.tube(p, l.r, T[l.mat], l.col), bx = !ox && (k === 3 ? door(sx, 0) : elev(sx, 0)), by = !oy && (k === 3 ? door(0, sy) : elev(0, sy));      // bx・by：扉があって管を通せない壁
      if (ox && oy) { go([[X + sx * .5, py, z], [px, py, z], [px, Y + sy * .5, z]]); l2Collar(F, T.iron, [170, 170, 170], [px + sx * .02 * 0, Y + sy * .47, z], [0, 1, 0], l.r, .012); }
      else if (ox) { if (by) go([[X + sx * .5, py, z], [X + sx * .46, py, z], [X + sx * .46, Y + sy * .5, z]]); else go([[X, py, z], [X + sx * .5, py, z]]); }
      else if (oy) { if (bx) go([[px, Y + sy * .5, z], [px, Y + sy * .46, z], [X + sx * .5, Y + sy * .46, z]]); else go([[px, Y, z], [px, Y + sy * .5, z]]); }
      else if (bx && by) return; else if (bx) go([[X, py, z], [X + sx * .5, py, z]]); else if (by) go([[px, Y, z], [px, Y + sy * .5, z]]); else go([[X, py, z], [px, py, z], [px, Y, z]]);
    });
  }
  // 天井の管は、まっすぐ抜けるか、壁の中へ入る
  for (const h of [1, 0]) { const a = op[h ? 1 : 3], b = op[h ? 0 : 2]; if (!a && !b) continue; for (const [v, r, m, col] of L2CEIL) { const z = L2CZ[h ? 0 : 1], q = s => h ? [X + s, Y + v, z] : [X + v, Y + s, z]; B.tube([q(-.5), q(.5)], r, T[m], col); if (!a) l2Flange(F, T, q(-.5), h ? [1, 0, 0] : [0, 1, 0], r); if (!b) l2Flange(F, T, q(.5), h ? [-1, 0, 0] : [0, -1, 0], r); } }
  l2Lamp(B, T, X, Y, .8, 1, w.lightGrid[l2At(w, [X, Y])] === 2);
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy], k) => {
    if (op[k]) return; const n = [-dx, -dy, 0], h = !dx, t = cell(dx, dy); l2Deco(w, B, F, T, t, (a, d, z) => dx ? [X + dx * (.5 - d), Y + a, z] : [X + a, Y + dy * (.5 - d), z], n, h, i * 40 + j * 640 + k);
    if (elev(dx, dy)) { const P = (a, d, z) => dx ? [X + dx * (.5 - d), Y + a, z] : [X + a, Y + dy * (.5 - d), z]; for (const s of [-1, 1]) B.box(P(s * .3, 0, 0), P(s * .36, .04, .9), T.iron, [220, 220, 220]); }
  });
  // 行き止まりには、湯沸かしの釜
  const b = l2Boiler(w, i, j);
  if (b) {
    const c = [b.x, b.y, 0], n = [Math.sign(X - b.x), Math.sign(Y - b.y), 0].map((v, k) => Math.abs([X - b.x, Y - b.y, 0][k]) > .01 ? v : 0), col = [[150, 84, 66], [96, 116, 104], [168, 160, 140]][H(1) * 3 | 0], f = d => [b.x + n[0] * d, b.y + n[1] * d];
    B.lathe(c, [0, 0, 1], [[b.r * .92, 0], [b.r * .92, .06], [b.r, .07], [b.r, .52], [b.r * .8, .59], [b.r * .3, .625], [0, .63]], T.paint, col, 14); for (const z of [.1, .3, .49]) B.lathe([b.x, b.y, z - .012], [0, 0, 1], [[b.r, 0], [b.r + .009, .001], [b.r + .009, .024], [b.r, .025]], T.iron, [200, 200, 200], 14);
    B.tube([[b.x, b.y, .6], [b.x, b.y, 1]], .045, T.foil, [180, 180, 180]); const s = [-n[1], n[0], 0], g = f(b.r - .012);
    F.lathe([g[0], g[1], .44], n, [[.055, 0], [.055, .03], [.05, .036]], T.brass, [180, 170, 150], 12); F.disc([...f(b.r + .021), .44], n, .05, T.dial);
    F.lathe([g[0], g[1], .19], n, [[.075, 0], [.075, .03], [.06, .034]], T.iron, [200, 200, 200], 10); F.lathe([...f(b.r + .012), .19], n, [[.058, 0], [.05, .008], [0, .009]], T.white, [255, 150, 60], 10, [1.5, .72, .24]);
    F.tube([[g[0] + s[0] * .1, g[1] + s[1] * .1, .3], [g[0] + s[0] * .1 + n[0] * .05, g[1] + s[1] * .1 + n[1] * .05, .3], [g[0] + s[0] * .1 + n[0] * .05, g[1] + s[1] * .1 + n[1] * .05, 0]], .013, T.brass, [180, 170, 150], 6); leaks.push({ p: [g[0] + s[0] * .1 + n[0] * .06, g[1] + s[1] * .1 + n[1] * .06, .1], n: [n[0] * .4, n[1] * .4, 0], k: H(2) });
  }
  return { q: B.Q, fine: F.Q, leaks };
}
// 行き止まりの釜の場所（通路が 1 本だけの節点。着いた場所と、扉のある壁の前には置かない）
function l2Boiler(w, i, j) {
  const op = w.nodeEdge(i, j).map(e => !!(e && e.open)); if (op.filter(Boolean).length !== 1 || (i === w.sp[0] && j === w.sp[1])) return null;
  const k = op.indexOf(true), d = [[1, 0], [-1, 0], [0, 1], [0, -1]][k], X = w.nx(i) + .5, Y = w.nx(j) + .5; if (cellAt(w, X - d[0], Y - d[1]) !== T_WALL) return null;
  return { x: X - d[0] * .24, y: Y - d[1] * .24, r: .2 };
}

// 床の 2 マスの穴を下りていく階段（Level 0 でも使う）。p：{ ax, dir, x0, y0, x1, y1 }。返り値：q(下りる向きの位置, 横, 高さ) → 座標
function l2Stairs(B, T, p) {
  const { x0, y0, x1, y1, ax, dir } = p, n = 10, len = 2, stp = len / n, s0 = dir > 0 ? (ax ? y0 : x0) : (ax ? y1 : x1), q = (s, v, z) => ax ? [v, s0 + dir * s, z] : [s0 + dir * s, v, z], v0 = ax ? x0 : y0, v1 = v0 + 1, back = ax ? [0, -dir, 0] : [-dir, 0, 0], dp = 1.2;
  for (let k = 0; k < n; k++) { const z = -(k + 1) * dp / n, a = k * stp, b = a + stp; B.quad([q(a, v0, z), q(b, v0, z), q(b, v1, z), q(a, v1, z)], [0, 0, .2, 0, .2, 1, 0, 1], [0, 0, 1], T.conc, [200, 196, 186]); B.quad([q(b, v0, z), q(b, v1, z), q(b, v1, z - dp / n), q(b, v0, z - dp / n)], [0, 0, 1, 0, 1, .1, 0, .1], [-back[0], -back[1], 0], T.conc, [150, 146, 136]); if (k < 6) B.quad([q(a, v0, z + .002), q(a + .03, v0, z + .002), q(a + .03, v1, z + .002), q(a, v1, z + .002)], [0, 0, .06, 0, .06, 2, 0, 2], [0, 0, 1], T.warn, [170, 170, 170]); }
  for (const [v, m] of [[v0, 1], [v1, -1]]) for (let k = 0; k < 4; k++) B.quad([q(k * .5, v, 0), q(k * .5 + .5, v, 0), q(k * .5 + .5, v, -1.3), q(k * .5, v, -1.3)], [k * .5, 0, k * .5 + .5, 0, k * .5 + .5, 1.3, k * .5, 1.3], ax ? [m, 0, 0] : [0, m, 0], T.conc, [170, 166, 156]);
  B.quad([q(len, v0, 0), q(len, v1, 0), q(len, v1, -.55), q(len, v0, -.55)], [0, 0, 1, 0, 1, .55, 0, .55], back, T.conc, [170, 166, 156]); B.quad([q(len, v0, -.55), q(len, v1, -.55), q(len, v1, -1.4), q(len, v0, -1.4)], [0, 0, 1, 0, 1, 1, 0, 1], back, T.white, [0, 0, 0], null, [0, 0, 0]);
  return q;
}

// ================= 円形の部屋 =================
function l2Room(w, r) {
  const T = l2Tex(), X = r.x, Y = r.y, lamps = l2LampsNear(w, X, Y, 5).filter(l => Math.hypot(l[0] - X, l[1] - Y) < 4.4), B = l2Kit(w, lamps), F = l2Kit(w, lamps), RR = L2_RR, RH = L2_RH, P2 = Math.PI / 2, leaks = [];
  const at = (a, q, z) => [X + Math.cos(a) * q, Y + Math.sin(a) * q, z], th = Math.asin(.5 / RR);
  // 丸い壁。四方に通路の口が開く
  const seg = (a, b, z0, z1) => { const inw = t => [-Math.cos(t), -Math.sin(t), 0]; B.quad([at(a, RR, z1), at(b, RR, z1), at(b, RR, z0), at(a, RR, z0)], [a * RR, -z1, b * RR, -z1, b * RR, -z0, a * RR, -z0], inw((a + b) / 2), T.conc, [200, 196, 186], [inw(a), inw(b), inw(b), inw(a)]); };
  for (let q = 0; q < 4; q++) {
    const c = q * P2; for (let k = 0; k < 9; k++) { const a = c + th + (P2 - 2 * th) * k / 9, b = c + th + (P2 - 2 * th) * (k + 1) / 9; seg(a, b, 0, .5); seg(a, b, .5, 1); seg(a, b, 1, RH); } for (const s of [0, 1]) seg(c - th + s * th, c + s * th, 1, RH);
    const d = [Math.round(Math.cos(c)), Math.round(Math.sin(c))], s = [-d[1], d[0]], f = (u, v, z) => [X + d[0] * u + s[0] * v, Y + d[1] * u + s[1] * v, z], u0 = Math.sqrt(RR * RR - .25) - .01;
    for (const v of [-1, 1]) B.quad([f(u0, v * .5, 1), f(4.5, v * .5, 1), f(4.5, v * .5, 0), f(u0, v * .5, 0)], [0, 0, .1, 0, .1, 1, 0, 1], [-s[0] * v, -s[1] * v, 0], T.conc, [200, 196, 186]);
    B.quad([f(u0, -.5, 1), f(4.52, -.5, 1), f(4.52, .5, 1), f(u0, .5, 1)], [0, 0, .1, 0, .1, 1, 0, 1], [0, 0, -1], T.conc, [150, 146, 136]);
    // 口の枠と、上の注意の縞
    for (const v of [-1, 1]) B.box(f(u0 - .05, v * .5, 0), f(u0 + .02, v * .56, 1.06), T.iron, [230, 224, 214]); B.box(f(u0 - .05, -.56, 1), f(u0 + .02, .56, 1.07), T.warn);
    // 壁に沿う管：通路の管が、そのまま部屋の壁へ回り込む
    for (const l of L2LANE) { const R0 = RR - l.d - (l.z < 1 ? .02 : 0), v = .5 - l.d, a0 = Math.asin(v / R0), pts = [f(4.5, v, l.z), f(R0 * Math.cos(a0), v, l.z)], n = 9; for (let k = 1; k < n; k++) pts.push(at(c + a0 + (P2 - 2 * a0) * k / n, R0, l.z)); const e = [-d[1], d[0]]; pts.push([X + e[0] * R0 * Math.cos(a0) + d[0] * v, Y + e[1] * R0 * Math.cos(a0) + d[1] * v, l.z], [X + e[0] * 4.5 + d[0] * v, Y + e[1] * 4.5 + d[1] * v, l.z]); B.tube(pts, l.r, T[l.mat], l.col, 0 || undefined, .05); }
    for (let k = 1; k < 9; k += 1) { const a = c + P2 * k / 9 + .02; if (Math.abs(a - c) < .16 || Math.abs(a - c - P2) < .16) continue; const tan = [-Math.sin(a), Math.cos(a), 0]; for (const [z, rr] of [[.73, .04], [1.17, .03], [1.32, .052]]) l2Collar(F, T.paint, [150, 34, 28], at(a, RR - (z < 1 ? .078 : z < 1.2 ? .05 : .075), z), tan, rr, .014); }
    // 天井の管は、部屋の中で上へ曲がり、中央の太い管へ集まる
    const h = !!d[0], cz = L2CZ[h ? 0 : 1]; for (const [v, rr, m, col] of L2CEIL.slice(0, 2)) { const vv = h ? v * d[0] : -v * d[1]; B.tube([f(4.5, vv, cz), f(4.32, vv, cz), f(4.32, vv, 1.52), f(.12, vv, 1.52)], rr, T[m], col, undefined, .1); for (const u of [1.4, 2.9]) l2Collar(F, T.iron, [190, 190, 190], f(u, vv, 1.52), [d[0], d[1], 0], rr, .016); }
    { const v = L2CEIL[2][0] * (h ? d[0] : -d[1]), p = f(4.4, v, cz); B.tube([f(4.5, v, cz), p, f(4.4, v, 1.17)], L2CEIL[2][1], T.steel, L2CEIL[2][3]); }
    // 弁と圧力計
    const a = c + .55 + l2Hash(q, w.seedK, r.i) * .4, nn = [-Math.cos(a), -Math.sin(a), 0], tt = [-Math.sin(a), Math.cos(a), 0]; B.tube([at(a, RR - .05, .06), at(a, RR - .05, 1.32)], .03, T.rust, [180, 160, 150]); l2Valve(F, T, at(a, RR - .16, .5), nn, tt, .1, [176, 34, 28]); for (const z of [.3, 1]) l2Collar(F, T.iron, [200, 200, 200], at(a, RR - .05, z), [0, 0, 1], .03, .02);
    const g = a + .28; F.lathe(at(g, RR, .52), nn, [[.07, 0], [.07, .05], [.062, .058]], T.brass, [180, 170, 150], 12); F.disc(at(g, RR - .054, .52), [-Math.cos(g), -Math.sin(g), 0], .063, T.dial); if (q % 2) leaks.push({ p: at(a, RR - .1, .64), n: nn, k: l2Hash(q, r.i, 3), big: 1 });
  }
  // 口の上をまわる太い輪の管
  for (const [z, rr, d, m, col] of [[1.17, .026, .05, 'steel', [130, 132, 130]], [1.32, .05, .075, 'wrap', [196, 190, 170]], [1.45, .032, .055, 'rust', [170, 150, 140]]]) B.tube(Array.from({ length: 37 }, (_, k) => at(k / 36 * 6.28318, RR - d, z)), rr, T[m], col, 8, 0);
  // 天井
  for (let k = 0; k < 24; k++) for (const [q0, q1] of [[0, 1.6], [1.6, 3.1], [3.1, RR]]) { const a = k / 24 * 6.28318, b = (k + 1) / 24 * 6.28318, p = [at(a, q0, RH), at(b, q0, RH), at(b, q1, RH), at(a, q1, RH)]; B.quad(p, p.flatMap(v => [v[0] - X, v[1] - Y]), [0, 0, -1], T.conc, [120, 116, 106]); }
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28318, x = Math.floor(X + Math.cos(a) * 3.4) + .5, y = Math.floor(Y + Math.sin(a) * 3.4) + .5; l2Lamp(B, T, x, y, 1.12, RH, true, 1); }
  // ---- 中央：柱時計のような機械 ----
  B.lathe([X, Y, 0], [0, 0, 1], [[.44, 0], [.44, .05], [.38, .07], [.38, .12], [.3, .14]], T.iron, [230, 220, 210], 16);
  for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) B.box([X + a * .19 - .03, Y + b * .19 - .03, .12], [X + a * .19 + .03, Y + b * .19 + .03, .66], T.brass);
  B.box([X - .13, Y - .13, .12], [X + .13, Y + .13, .66], T.wood, [150, 140, 130]);
  B.box([X - .25, Y - .25, .66], [X + .25, Y + .25, .7], T.brass); B.box([X - .23, Y - .23, .7], [X + .23, Y + .23, 1.12], T.wood, [210, 200, 190]); B.box([X - .26, Y - .26, 1.12], [X + .26, Y + .26, 1.16], T.brass); B.lathe([X, Y, 1.16], [0, 0, 1], [[.2, 0], [.17, .06], [.1, .12], [.1, .16]], T.brass, [200, 200, 200], 12);
  B.tube([[X, Y, 1.3], [X, Y, RH]], .1, T.foil, [190, 186, 176], 12); for (const z of [1.36, 1.66]) B.lathe([X, Y, z - .02], [0, 0, 1], [[.1, 0], [.14, .001], [.14, .04], [.1, .041]], T.iron, [200, 200, 200], 12);
  const face = [[1, 0], [-1, 0], [0, 1], [0, -1]]; for (const [a, b] of face) { const c = [X + a * .23, Y + b * .23, .91]; B.lathe(c, [a, b, 0], [[.19, 0], [.19, .02], [.172, .024]], T.brass, [200, 200, 200], 16); B.disc([c[0] + a * .014, c[1] + b * .014, .91], [a, b, 0], .176, T.clock); }
  for (const [a, b] of [[1, 1], [-1, -1]]) { const x = X + a * .34, y = Y + b * .34; B.tube([[x, y, .06], [x, y, .34]], .05, T.brass, [190, 190, 190], 10); B.lathe([x, y, .34], [0, 0, 1], [[.06, 0], [.06, .02], [.016, .021]], T.iron, [200, 200, 200], 10); }
  // 動く所：針・歯車・ピストン・振り子
  const cog = (K, c, n, R0, teeth, ang, tex, col) => { const s = [-n[1], n[0], 0], p = (a, q, d) => [c[0] + s[0] * Math.cos(a) * q + n[0] * d, c[1] + s[1] * Math.cos(a) * q + n[1] * d, c[2] + Math.sin(a) * q]; const m = teeth * 2; for (let k = 0; k < m; k++) { const a = ang + k / m * 6.28318, b = ang + (k + 1) / m * 6.28318, q = k & 1 ? R0 : R0 * .82; K.quad([p(a, .02, .02), p(a, q, .02), p(b, q, .02), p(b, .02, .02)], [0, 0, .5, 0, .5, .1, 0, .1], n, tex, col); const e = [s[0] * Math.cos((a + b) / 2), s[1] * Math.cos((a + b) / 2), Math.sin((a + b) / 2)]; K.quad([p(a, q, .02), p(b, q, .02), p(b, q, 0), p(a, q, 0)], [0, 0, .1, 0, .1, .1, 0, .1], e, tex, col); } };
  const dyn = { x: X, y: Y, r: .6, far: 12, q: [], dyn: t => {
    const K = l2Kit(w, []), tk = Math.floor(t * 2), a1 = -tk * Math.PI / 6 + P2, a2 = -t * .05;
    for (const [a, b] of face) { const c = [X + a * .262, Y + b * .262, .91], s = [-b, a, 0], arm = (g, L, r0) => K.tube([c, [c[0] + s[0] * Math.cos(g) * L, c[1] + s[1] * Math.cos(g) * L, .91 + Math.sin(g) * L]], r0, T.iron, [90, 80, 70], 4); arm(-a1 + Math.PI, .14, .006); arm(-a2, .09, .009); K.lathe([c[0] - a * .01, c[1] - b * .01, .91], [a, b, 0], [[.018, 0], [.018, .02], [0, .021]], T.brass, [200, 200, 200], 6); }
    for (const [a, b] of face) { const c = [X + a * .135, Y + b * .135, 0], s = [-b, a]; cog(K, [c[0] + s[0] * .035, c[1] + s[1] * .035, .5], [a, b, 0], .1, 9, t * .7, T.brass, [200, 200, 200]); cog(K, [c[0] - s[0] * .07, c[1] - s[1] * .07, .37], [a, b, 0], .065, 6, -t * 1.05 + .3, T.iron, [230, 220, 200]); const g = Math.sin(t * Math.PI) * .3, L = .2; K.tube([[c[0] + a * .05, c[1] + b * .05, .4], [c[0] + a * .05 + s[0] * Math.sin(g) * L, c[1] + b * .05 + s[1] * Math.sin(g) * L, .4 - Math.cos(g) * L]], .006, T.brass, [200, 200, 200], 4); K.lathe([c[0] + a * .04 + s[0] * Math.sin(g) * L, c[1] + b * .04 + s[1] * Math.sin(g) * L, .4 - Math.cos(g) * L], [a, b, 0], [[.035, 0], [.035, .014], [0, .018]], T.brass, [220, 220, 210], 10); }
    for (const [i, [a, b]] of [[1, 1], [-1, -1]].entries()) { const x = X + a * .34, y = Y + b * .34, z = .42 + Math.sin(t * Math.PI + i * Math.PI) * .06; K.tube([[x, y, .34], [x, y, z]], .016, T.steel, [200, 200, 200], 6); K.lathe([x, y, z], [0, 0, 1], [[.03, 0], [.03, .03], [0, .031]], T.brass, [200, 200, 200], 8); }
    return K.Q; } };
  leaks.push({ p: [X + .3, Y - .3, .2], n: [.5, -.5, .4], k: .3, big: 1 });
  // ---- Level 3 への下り階段：床に開いた四角い穴 ----
  if (r.pit) {
    const q = l2Stairs(B, T, r.pit), len = 2, v0 = r.pit.ax ? r.pit.x0 : r.pit.y0, v1 = v0 + 1;
    // 手すり（入口の側だけ開いている）と、縁の注意の縞
    for (const z of [.17, .34]) B.tube([q(0, v0 - .05, z), q(len + .05, v0 - .05, z), q(len + .05, v1 + .05, z), q(0, v1 + .05, z)], .013, T.paint, [190, 150, 44], 6, .04); for (const [s, v] of [[0, v0 - .05], [1, v0 - .05], [len + .05, v0 - .05], [0, v1 + .05], [1, v1 + .05], [len + .05, v1 + .05]]) B.tube([q(s, v, 0), q(s, v, .345)], .013, T.paint, [190, 150, 44], 6);
    B.quad([q(-.1, v0, .004), q(0, v0, .004), q(0, v1, .004), q(-.1, v1, .004)], [0, 0, .2, 0, .2, 2, 0, 2], [0, 0, 1], T.warn);
  }
  return { q: B.Q, fine: F.Q, leaks, dyn };
}

// ================= 蒸気 =================
// 継ぎ目から噴き出す白い湯気。出たり止まったりする
function l2Steam(w, env) {
  const t = performance.now() / 1000, { dirX, dirY, F, horizon, eye, VL } = env, n = LDM ? 4 : 8, lv = lightLevel, puffs = [];
  for (const l of w.leaks) {
    const on = Math.min(1, Math.max(0, (Math.sin(t * .55 + l.k * 40) + .35) * 3)); if (on <= 0) continue; const L = sampleL(w, w.lmap, l.p[0], l.p[1]) * lv, big = l.big ? 1.7 : 1;
    for (let k = 0; k < n; k++) { const a = (t * .75 + k / n + l.k) % 1, sw = Math.sin(t * 2 + k * 2.4 + l.k * 9) * .05 * a, x = l.p[0] + l.n[0] * a * .34 * big + sw, y = l.p[1] + l.n[1] * a * .34 * big + sw, z = l.p[2] + ((l.n[2] || 0) * a * .2 + a * a * .28) * big, rx = x - cam.x, ry = y - cam.y, d = rx * dirX + ry * dirY; if (d > .22) puffs.push([d, ry * dirX - rx * dirY, z, (.018 + a * .12) * big, on * (1 - a) * Math.min(1, a * 8) * .62 * Math.min(1, (d - .22) * 5), L]); }
  }
  puffs.sort((a, b) => b[0] - a[0]);
  for (const [d, lat, z, r, al, L] of puffs) {
    const px = F * r / d, X = W / 2 + F * lat / d, Y = horizon + F * (eye - z) / d, x0 = Math.max(0, Math.ceil(X - px)), x1 = Math.min(W - 1, X + px | 0), y1 = Math.min(H - 1, Y + px | 0), i2 = 1 / (px * px), lamp = VL ? VL * .9 / (1 + d * d * .16) : 0;
    for (let y = Math.max(0, Math.ceil(Y - px)); y <= y1; y++) for (let x = x0, i = y * W + x0; x <= x1; x++, i++) { const q = 1 - ((x - X) * (x - X) + (y - Y) * (y - Y)) * i2; if (q <= 0 || d > dbuf[i]) continue; const a = al * q * Math.min(1, (dbuf[i] - d) * 9 + .15), c = buf[i], v = Math.min(235, 215 * (L * 1.55 + lamp * SPOT[i])); buf[i] = 0xff000000 | (((c >> 16 & 255) + (v * .92 - (c >> 16 & 255)) * a) << 16) | (((c >> 8 & 255) + (v * .97 - (c >> 8 & 255)) * a) << 8) | ((c & 255) + (v - (c & 255)) * a); }
  }
}
