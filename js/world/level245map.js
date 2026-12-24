// ---------- Level 245（ソビエトの倦怠）の町 ----------
// 200 マス四方（L420.P）の町が、端なくくり返す。座標の道具（l420W・l420B・l420Kind・l420Near）は Level 420η と共用
// 地面の種類は 1/4 マスごとの表 w.kind：0 草 1 土の道 2 ひび割れた車道 3 コンクリート 4 小川 5 むき出しの土 6 底の見えない穴
// w.blds：四角い建物（団地・薬局・車庫・塀）。壁はパネル（SV の番号）の並びで、描くのは js/render/soviet.js
//   入れる建物は、近づいたときに中を作る（svInside）。中と外は地続きで、窓からも戸口からも、たがいに見える
// w.frames：当たり判定。{ x, y, c, s, r, list: [[x0, y0, x1, y1]] }（建物の向きに回した座標）
const L245 = { SH: .93, SHOP: 1.12, RX: [30, 130], RY: [40, 140], RW: 1.55, LX: .81, LY: .59 };   // SH：1 階の高さ / LX・LY：影ののびる向き
const L245_PIT = 6;

function buildLevel245(seed) {
  const S = l245Tex(), T = S.T, R = mulberry32(seed + 245), { P, M, MW, N } = L420, K = l20Kit(), { BOX, use, boxes, sprites } = K, kind = new Uint8Array(N * N), sh = new Uint8Array(N * N), rr = (a, b) => a + R() * (b - a), pk = a => a[(R() * a.length) | 0], ph = [R() * 6.28, R() * 6.28, R() * 6.28];
  const meshes = [], trees = [], solids = [], frames = [], blds = [], lines = [], cars = [], zones = {};
  const w = { name: 'level245', open: true, field: true, soviet: true, MW, MH: MW, wrapP: P, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .0085, eye: .6, fog: [190, 203, 214], tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), noCeil: true, seed, kind, sh, all: boxes, boxes: [], props: sprites, sprites, boxFar: 34, boxMin: 1.3, meshes, trees, solids, frames, blds, lines, cars, zones, t: 0, fall: 0, lay: 0, wind: .5, steamT: 0 };
  w.inn = new Set(); w.lid = 0; w.night = null; w.inside = null; w.pits = [];
  w.sampleFn = () => .92; w.blockFn = (x, y, r) => l245Block(w, x, y, r); w.K = K;
  // ---- 地面を塗る ----
  const nzz = (x, y) => Math.sin(x * .7 + ph[0]) * Math.sin(y * .8 + ph[1]) * .5 + Math.sin(x * 1.9 + ph[1]) * Math.sin(y * 1.7 + ph[2]) * .28 + Math.sin(x * 4.1) * Math.sin(y * 3.7 + ph[0]) * .14, qi = (i, j) => ((j % N) + N) % N * N + ((i % N) + N) % N;
  const blob = (cx, cy, rx, ry, k, rough = .12, only) => { for (let j = Math.floor((cy - ry * 1.3) * 4); j <= (cy + ry * 1.3) * 4; j++) for (let i = Math.floor((cx - rx * 1.3) * 4); i <= (cx + rx * 1.3) * 4; i++) { const x = i / 4, y = j / 4, e = Math.hypot((x - cx) / rx, (y - cy) / ry) + nzz(x, y) * rough; if (e < 1) { const q = qi(i, j); if (!only || only.includes(kind[q])) kind[q] = k; } } };
  const rect = (x0, y0, x1, y1, k) => { for (let j = Math.round(y0 * 4); j < Math.round(y1 * 4); j++) for (let i = Math.round(x0 * 4); i < Math.round(x1 * 4); i++) kind[qi(i, j)] = k; };
  const trail = (a, b, wd = .5, k = 1) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = Math.ceil(L * 3), c = rr(-1, 1) * 3, s = R() * 6; for (let i = 0; i <= n; i++) { const t = i / n, o = Math.sin(t * Math.PI) * c + Math.sin(t * L * .2 + s) * .7 * Math.sin(t * Math.PI); blob(a[0] + dx * t - dy / L * o, a[1] + dy * t + dx / L * o, wd, wd, k, .3, [0, 5]); } };
  // 小川：南の草地を、横に曲がりくねって流れる
  const crk = x => 176 + 5 * Math.sin(x * Math.PI * .02 + ph[0]) + 2.6 * Math.sin(x * Math.PI * .06 + ph[1]); w.crk = crk;
  for (let i = 0; i < N; i++) { const x = i / 4, c = crk(x), h = .75 + .3 * Math.sin(x * Math.PI * .08 + ph[2]); for (let j = 160 * 4; j < 192 * 4; j++) { const d = Math.abs(j / 4 - c) / Math.sqrt(1 + (crk(x + .5) - crk(x - .5)) ** 2); if (d < h) kind[j * N + i] = 4; else if (d < h + .5 + nzz(x, j / 4) * .5) kind[j * N + i] = 5; } }
  // 広い車道と、割れた歩道
  const { RX, RY, RW } = L245; for (const v of [0, 1]) for (const c of v ? RX : RY) for (let i = 0; i < N; i++) for (let j = -11; j <= 10; j++) { const a = Math.abs(j + .5) / 4, along = i / 4, x = v ? c + j / 4 : along, y = v ? along : c + j / 4, q = qi(Math.round(x * 4), Math.round(y * 4)); if (a < RW) kind[q] = nzz(x * .8, y * .8) > .56 ? 5 : 2; else if (a > RW + .28 && a < RW + .95 && nzz(x, y) < .38 && kind[q] !== 2) kind[q] = 3; }

  // ================= 部品 =================
  const mesh = (x, y, a, r, fn, far = 80, light) => { const o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, light || l245Light); fn(B, o); const m = { x, y, r, q: B.Q, far }; meshes.push(m); return m; };
  const frame = (x, y, a, list) => { const r = Math.max(...list.map(q => Math.hypot(Math.max(Math.abs(q[0]), Math.abs(q[2])), Math.max(Math.abs(q[1]), Math.abs(q[3]))))) + .3; const f = { x, y, c: Math.cos(a), s: Math.sin(a), r, list }; frames.push(f); return f; };
  const round = (x, y, r) => solids.push({ x, y, r });
  // 影：建物の形を、影の向きへ少しずつずらして塗る
  const shade = (x, y, c, s, hx, hy, h) => { const L = h * .92, n = Math.ceil(L * 4) + 1, e = Math.hypot(hx, hy); for (let j = Math.floor((y - e) * 4); j <= (y + e + L) * 4; j++) for (let i = Math.floor((x - e) * 4); i <= (x + e + L) * 4; i++) { const X = (i + .5) / 4 - x, Y = (j + .5) / 4 - y; for (let k = 0; k <= n; k++) { const a = X - L245.LX * L * k / n, b = Y - L245.LY * L * k / n; if (Math.abs(a * c + b * s) < hx && Math.abs(-a * s + b * c) < hy) { sh[qi(i, j)] = 1; break; } } } };
  const tree = (k, x, y, h, wd) => { if (blds.some(b => Math.hypot(l420W(b.x - x), l420W(b.y - y)) < b.rad + .6 && l245In(b, x, y, .9))) return; const q = l420Kind(w, x, y); if (q === 2 || q === 4 || q === 6) return; trees.push({ x: l420B(x), y: l420B(y), h, wd: h * wd, T: pk(S.card[k]), k: rr(.88, 1.08), f: R() < .5, bush: k === 'bush' }); if (k !== 'bush') { round(l420B(x), l420B(y), .11); for (let i = 0; i < 9; i++) { const t = h * (.2 + i * .08), z = h * wd * (k === 'poplar' ? .42 : .36); const X = x + L245.LX * t, Y = y + L245.LY * t; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (u * u + v * v < z * z * 16) sh[qi(Math.floor(X * 4) + u, Math.floor(Y * 4) + v)] = 1; } } };
  // ---- 四角い建物。a：正面の向き（0 -y / 1 +x / 2 +y / 3 -x）。正面は、建物の座標で y が負の側 ----
  const block = (type, x, y, a, n, deep, fl, SH, fill, pw = 1) => {
    const c = [1, 0, -1, 0][a], s = [0, 1, 0, -1][a], L = n * pw, hx = L / 2, hy = deep / 2, b = { id: blds.length, type, x, y, c, s, a, n, fl, SH, L, D: deep, H: fl * SH, rad: Math.hypot(hx, hy), faces: [], balc: [], base: type === 'fence' ? 0 : 1 };
    const face = (ox, oy, ux, uy, nx, ny, m, side) => { const t = new Uint8Array(m * fl); for (let k = 0; k < fl; k++) for (let i = 0; i < m; i++) t[k * m + i] = fill(side, i, k, m); b.faces.push({ ox, oy, ux, uy, nx, ny, n: m, pw: side < 2 ? pw : deep / m, len: side < 2 ? L : deep, t }); }, dn = Math.max(1, Math.round(deep / pw));
    face(hx, -hy, -1, 0, 0, -1, n, 0); face(-hx, hy, 1, 0, 0, 1, n, 1); face(hx, hy, 0, -1, 1, 0, dn, 2); face(-hx, -hy, 0, 1, -1, 0, dn, 3);
    b.w = (X, Y) => [b.x + X * c - Y * s, b.y + X * s + Y * c]; b.frame = { x, y, c, s, r: b.rad + .5, list: [[-hx, -hy, hx, hy]] }; frames.push(b.frame); blds.push(b); shade(x, y, c, s, hx, hy, b.H);
    if (type !== 'fence') { const e = type === 'garage' ? .5 : .9, q = [b.w(-hx - .1, -hy - e), b.w(hx + .1, hy + .3)]; rect(Math.min(q[0][0], q[1][0]), Math.min(q[0][1], q[1][1]), Math.max(q[0][0], q[1][0]), Math.max(q[0][1], q[1][1]), 3); }
    return b;
  };
  const V = SV, winP = () => { const r = R(); return r < .4 ? V.dark : r < .62 ? V.broken : r < .72 ? V.curtain : r < .9 ? V.gone : V.boarded; };
  // 団地（フルシチョフカ）。入口は 5 枚ごと。1 か所だけ、開いている
  const flat = (x, y, a, n = 20, fl = 5, o = {}) => {
    const ent = []; for (let i = 2; i < n; i += 5) ent.push(i); const open = o.shut ? -1 : pk(ent), i0 = open - 2;
    const b = block('flat', x, y, a, n, 4, fl, L245.SH, (side, i, k, m) => {
      if (side > 1) return k === 0 && R() < .3 ? V.graf + (R() * 4 | 0) : V.blank;
      if (side === 0 && ent.includes(i)) return k === 0 ? (i === open ? V.hole : V.door) : V.stairs;
      const li = side ? m - 1 - i : i; if (k === 0 && open >= 0 && li >= i0 && li < i0 + 5) return side && li === open ? V.blank : V.open;   // 中に入れる所の窓は、本当に透けている
      if (k === 0 && R() < .13) return V.graf + (R() * 4 | 0); return winP();
    });
    for (let k = 1; k < fl; k++) for (let i = 0; i < n; i++) if ((i % 5 === 0 || i % 5 === 4) && R() < .8) b.balc.push({ X: b.L / 2 - i - .5, z: k * L245.SH + .04 });
    // ベランダ：近くだけ、立体で付ける
    if (b.balc.length) mesh(x, y, a * Math.PI / 2, b.rad, B => { for (const { X, z } of b.balc) { const y0 = -2.34, y1 = -2, f = [0, 0, .999, 0, .999, .999, 0, .999], P = (p, q, za, zb) => [[...p, zb], [...q, zb], [...q, za], [...p, za]]; B.quad(P([X + .46, y0], [X - .46, y0], z, z + .36), f, [0, -1, 0], T.balc); B.quad(P([X + .46, y1], [X + .46, y0], z, z + .36), f, [1, 0, 0], T.balc); B.quad(P([X - .46, y0], [X - .46, y1], z, z + .36), f, [-1, 0, 0], T.balc); B.quad([[X - .46, y0, z], [X + .46, y0, z], [X + .46, y1, z], [X - .46, y1, z]], [0, 0, .9, 0, .9, .34, 0, .34], [0, 0, -1], T.conc); } }, 46);
    for (const i of ent) { const X = b.L / 2 - i - .5, [px, py] = b.w(X, -2 - .34); mesh(px, py, a * Math.PI / 2, .8, B => { B.box(-.55, -.34, .55, .34, .8, .86, T.conc); B.box(-.5, -.34, .5, .3, 0, .025, T.conc); for (const q of [-.5, .5]) B.box(q - .03, -.32, q + .03, -.26, 0, .8, T.conc); }, 40); if (i !== open) { const [ux, uy] = b.w(X, -2.12); use(ux, uy, 'l245door', { b: b.id, i }); } }
    if (open >= 0) { b.open = { X: b.L / 2 - open - .5, x0: b.L / 2 - i0 - 5, w: 5, d: 4 }; b.seed = (seed * 7 + b.id * 131) >>> 0; } return b;
  };
  // 薬局：平屋。正面の真ん中が、開いた戸口
  const shop = (x, y, a, o = {}) => {
    const bd = R() < .5 ? 0 : 6, b = block('shop', x, y, a, 7, 4, 1, L245.SHOP, (side, i) => side === 0 ? (i === 3 ? V.shopHole : i === bd ? V.shopBoard : V.shopOpen) : R() < .2 ? V.graf + (R() * 4 | 0) : V.plaster); b.open = { X: 0, x0: -3.5, w: 7, d: 4 }; b.boarded = 6.5 - bd; b.seed = (seed * 7 + b.id * 131) >>> 0;
    const [px, py] = b.w(0, -2.05); mesh(px, py, a * Math.PI / 2, 2.2, B => { B.box(-1.5, -.05, 1.5, .04, 1.04, 1.4, T.dark); B.quad([[1.45, -.06, 1.38], [-1.45, -.06, 1.38], [-1.45, -.06, 1.06], [1.45, -.06, 1.06]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.sApt); B.box(-3.55, -.1, 3.55, .1, 1.0, 1.05, T.conc); }, 90); return b;
  };
  const garages = (x, y, a, n) => block('garage', x, y, a, n, 1.9, 1, .82, side => side === 0 ? V.garage + (R() * 3 | 0) : V.stucco, 1.15), fence = (x, y, a, n) => block('fence', x, y, a, n, .07, 1, .72, () => V.fence, .95);

  // ================= 北西：団地にかこまれた、広い草地と遊び場 =================
  flat(54, 46.5, 2, 20); flat(82, 47.5, 2, 20); flat(108, 46.8, 2, 15); flat(37.5, 74, 1, 20); flat(37, 104, 1, 20); flat(50, 133.4, 0, 20); flat(79, 132.6, 0, 20); flat(107, 133.2, 0, 15); flat(121.8, 88, 3, 20); shop(121.6, 113, 3);
  const px = 78 + rr(-3, 3), py = 90 + rr(-3, 3); zones.play = { x: px, y: py }; blob(px + 1.5, py - 2.5, 7, 5, 5, .4, [0]); l245Play(w, mesh, frame, round, use, lines, px, py, R);
  trail([px, py + 3], [82, 50.5], .4); trail([px - 3, py], [40.5, 74], .42); trail([px + 4, py + 2], [118.5, 113], .42); trail([px, py + 5], [79, 129.8], .4); trail([40.5, 104], [px - 4, py + 6], .34);
  // ================= 北東：団地の並ぶ区画 =================
  for (const [x, y] of [[148, 51], [176, 51], [148, 69], [176, 69], [203, 60], [148, 90], [176, 90], [203, 84]]) flat(l420B(x + rr(-1.5, 1.5)), y + rr(-.8, .8), R() < .5 ? 0 : 2, x > 200 ? 15 : 20); garages(150, 108, 0, 12); garages(150, 113.6, 2, 12); garages(172, 108.6, 0, 9); shop(163, 131.5, 0); shop(185, 44.6 + 1.6, 2); fence(190, 104, 0, 14); fence(183.4, 111, 1, 13); rect(142, 109, 180, 112.6, 5);
  for (const [a, b] of [[[162, 45], [162, 104]], [[134, 60], [196, 60]], [[134, 80], [198, 80]], [[134, 99], [198, 99]], [[162, 104], [163, 128]]]) trail(a, b, .75);
  // ================= 南西：小屋の村 =================
  { const V0 = zones.village = { x: 78, y: 160 }; trail([33, 158], [127, 161], .8); trail([V0.x, 160], [80, 198], .55); trail([V0.x, 160], [79, 143], .55); let k = 0; for (const [x, y, a] of [[46, 152, 2], [60, 152.5, 2], [90, 153, 2], [104, 153.5, 2], [117, 154, 2], [52, 166.5, 0], [66, 167, 0], [94, 168, 0], [110, 167.5, 0], [68, 190, 1], [92, 191, 3], [70, 202, 1]]) l245Cot(w, mesh, frame, shade, x + rr(-1.5, 1.5), y + rr(-1, 1), a * Math.PI / 2 + rr(-.14, .14), R, k++); for (let i = 0; i < 26; i++) { const x = 40 + i * 3.3; if (Math.abs(x - 78) < 2.4) continue; tree('poplar', x, 161.8 + rr(-.3, .3) + (i % 2 ? 0 : .4), rr(4, 6.2), .32); }
    const c = crk(79.6); BOX(78.7, c - 1.7, 80.5, c + 1.7, 0, .03, { tex: T.wood.near, far: 60 }); for (const X of [78.7, 80.44]) BOX(X, c - 1.7, X + .06, c + 1.7, .3, .34, { tex: T.wood.near, far: 40, solid: true }); }
  // ================= 南東：なにも無い草地。底の見えない穴 =================
  { const h = zones.hole = { x: 168 + rr(-6, 6), y: 158 + rr(-2, 2), r: 2.3 }; blob(h.x, h.y, 5.4, 4.8, 5, .35, [0]); w.pits = [h, { x: 188 + rr(-3, 3), y: 194 + rr(-2, 2), r: 1.5 }]; blob(w.pits[1].x, w.pits[1].y, 3.4, 3, 5, .35, [0]); for (const q of w.pits) l245Hole(mesh, blob, q, R);
    // 細い裂け目
    const f = w.fis = { x: 146, y: 196, a: rr(-.5, .5) }; for (let k = -14; k <= 14; k++) { const t = k * .3, x = f.x + Math.cos(f.a) * t + Math.sin(k * .8) * .12, y = f.y + Math.sin(f.a) * t + Math.sin(k * 1.3) * .2; blob(x, y, .75, .6, 5, .3, [0]); } for (let k = -13; k <= 13; k++) { const t = k * .3; blob(f.x + Math.cos(f.a) * t + Math.sin(k * .8) * .12, f.y + Math.sin(f.a) * t + Math.sin(k * 1.3) * .2, .33 - Math.abs(k) * .009, .3 - Math.abs(k) * .009, L245_PIT, .2); }
    const lone = flat(195, 160, 3, 5, 2, { shut: true }); zones.lone = { x: lone.x, y: lone.y }; trail([133, 158], [h.x - 5, h.y + 1], .4); trail([h.x + 4, h.y], [191, 160], .34); fence(150, 147, 0, 12); }
  // ================= 道ばた：車・長椅子・街灯・電柱 =================
  for (const v of [0, 1]) for (const c of v ? RX : RY) for (let k = 0; k < 9; k++) { const t = 9 + k * 22 + rr(-6, 6); if (RX.concat(RY).some(q => Math.abs(l420W(t - q)) < 4)) continue; const s = R() < .5 ? -1 : 1, off = c + s * (RW - .42), a = (v ? Math.PI / 2 : 0) + (s > 0 ? Math.PI : 0) + rr(-.07, .07); l245Car(w, mesh, frame, use, v ? off : t, v ? t : off, a, R); }
  for (const [x, y, a] of [[91, 84, .4], [57, 51.6, .2], [152, 77, 1.7], [172, 104.6, .1], [101, 161.6, .3]]) l245Car(w, mesh, frame, use, x, y, a, R);
  const bench = (x, y, a) => { mesh(x, y, a, .9, B => { for (const q of [-.42, .42]) B.box(q - .07, -.13, q + .07, .13, 0, .14, T.conc); for (const q of [-.11, -.035, .04]) B.box(-.62, q, .62, q + .065, .14, .165, T.wood); }, 34); frame(x, y, a, [[-.62, -.13, .62, .13]]); use(x, y, 'l245bench', { a }); };
  for (const b of blds) if (b.type === 'flat') for (let i = 2; i < b.n; i += 5) if (R() < .7) { const [x, y] = b.w(b.L / 2 - i - .5 + 1.35, -3.05); bench(x, y, b.a * Math.PI / 2); } bench(px - 3.6, py + 1.2, .3);
  // 長椅子で眠りこんでいる人。団地ぞいの道ばた、車のとなり（どんなに声を掛けても、起きない）
  { const X = 60.5, Y = 51.9, a = .06, co = { col: [92, 100, 84] }, tr = { col: [78, 84, 100] }, sk = { col: [176, 132, 106] }, cap = { col: [70, 78, 104] }; bench(X, Y, a); w.sleeper = { x: X, y: Y }; mesh(X, Y, a, .8, B => {
    B.box(-.13, -.12, .13, .06, .165, .24, T.cloth, tr); for (const s of [-.07, .07]) { B.bar([s, .02, .2], [s * 1.25, .24, .19], .043, T.cloth, tr); B.bar([s * 1.25, .24, .19], [s * 1.4, .27, .03], .036, T.cloth, tr); B.box(s * 1.4 - .035, .23, s * 1.4 + .035, .36, 0, .045, T.dark); }
    B.bar([0, -.05, .22], [.015, -.03, .36], .1, T.cloth, co); B.bar([.015, -.03, .36], [.03, .02, .47], .088, T.cloth, co); for (const s of [-1, 1]) { B.bar([s * .11 + .02, 0, .45], [s * .14, .06, .32], .036, T.cloth, co); B.bar([s * .14, .06, .32], [s * .03, .15, .26], .031, T.cloth, co); } B.cyl(0, .16, .26, 'z', .035, .03, T.cloth, T.cloth, 8, sk);
    for (const [z, r, dy] of [[.485, .04, .05], [.51, .056, .07], [.545, .066, .08], [.58, .07, .075], [.615, .064, .07]]) B.cyl(.035, dy, z, 'z', r, .02, T.cloth, T.cloth, 12, z > .56 ? cap : sk); B.box(.24, -.1, .46, .08, .165, .33, T.cloth, { col: [118, 92, 66] });
  }, 40); use(X, Y + .2, 'l245sleep', {}); } bench(px + 1, py + 4.4, 0);
  // 街灯と電線
  for (const v of [0, 1]) for (const c of v ? RX : RY) { const s = v ? -1 : 1, o = c + s * (RW + 1.1), pt = t => v ? [o, t] : [t, o], L = []; for (let k = 0; k < 20; k++) { const t = k * 10 + 5, [x, y] = pt(t); if (RX.concat(RY).some(q => Math.abs(l420W(t - q)) < 2.4)) continue; round(x, y, .06); const q = -s * .5; L.push([x, y, k]); lines.push({ x, y, far: 92, l: [[0, 0, 0, 0, 0, 2.3, .03, [142, 138, 130]], [0, 0, 2.25, v ? q : 0, v ? 0 : q, 2.42, .017, [142, 138, 130]], [v ? q : 0, v ? 0 : q, 2.42, v ? q * 1.4 : 0, v ? 0 : q * 1.4, 2.41, .034, [112, 112, 108]]] }); } for (let k = 0; k < L.length; k++) { const a = L[k], b = L[(k + 1) % L.length], d = v ? l420W(b[1] - a[1]) : l420W(b[0] - a[0]); if (d > 21) continue; const seg = []; for (let i = 0; i < 6; i++) { const p = i / 6, q = (i + 1) / 6, z = t => 2.2 - .9 * t * (1 - t); seg.push(v ? [0, d * p, z(p), 0, d * q, z(q), .006, [60, 60, 62]] : [d * p, 0, z(p), d * q, 0, z(q), .006, [60, 60, 62]]); } lines.push({ x: a[0], y: a[1], far: 60, l: seg }); } }
  // 物干し：鉄の柱と、置き去りの布
  for (const [x, y, a] of [[96, 72, .2], [58, 66, 1.4], [162, 74, 0], [190, 74, 0], [100, 162.8 + 6, .1], [57, 171, .2]]) { const c = Math.cos(a), s = Math.sin(a), l = []; for (const t of [-1.6, 1.6]) { l.push([c * t, s * t, 0, c * t, s * t, .78, .014, [150, 116, 92]], [c * t - s * .3, s * t + c * .3, .76, c * t + s * .3, s * t - c * .3, .76, .012, [150, 116, 92]]); round(x + c * t, y + s * t, .06); } for (const o of [-.26, .26]) l.push([c * -1.6 - s * o, s * -1.6 + c * o, .75, c * 1.6 - s * o, s * 1.6 + c * o, .75, .004, [70, 70, 70]]); lines.push({ x, y, far: 55, l }); mesh(x, y, a, 1.8, B => { for (let k = 0; k < 3; k++) { const X = -1.2 + k * .85 + rr(0, .2), W0 = rr(.35, .6), h = rr(.28, .42); B.quad([[X, .26, .75], [X + W0, .26, .75], [X + W0, .28, .75 - h], [X, .24, .75 - h]], [0, 0, W0, 0, W0, h, 0, h], [0, 1, 0], T.cloth, { two: true, col: pk([[200, 196, 186], [150, 166, 182], [196, 160, 140]]) }); } }, 45); }
  // ================= 木立と、草むら =================
  for (let k = 0; k < 150; k++) { const x = R() * P, y = R() * P, q = l420Kind(w, x, y); if (q !== 0 || Math.hypot(l420W(x - px), l420W(y - py)) < 11) continue; const v = y > 142 && x > 34 && x < 126 ? .7 : .4; R() < v * .6 ? tree('birch', x, y, rr(2.2, 3.6), .78) : R() < .3 ? tree('poplar', x, y, rr(4, 6), .32) : tree('bush', x, y, rr(.45, .95), 1.77); }
  for (const b of blds) if (b.type === 'flat') for (let k = 0; k < 4; k++) { const [x, y] = b.w(rr(-b.L / 2, b.L / 2), R() < .5 ? -3.6 - R() : 3.2 + R()); if (l420Kind(w, x, y) === 0) R() < .5 ? tree('bush', x, y, rr(.4, .8), 1.77) : tree('birch', x, y, rr(2, 3.2), .78); }
  // 着く所：遊び場の手前の草の中。回転遊具の向こうに、団地が見える
  const sx = px + .1, sy = py + 3.3; w.spawn = { x: l420B(sx - M) + M, y: l420B(sy - M) + M, a: -Math.PI / 2 + .16 };
  zones.flat = blds.filter(b => b.type === 'flat' && b.open); zones.shop = blds.filter(b => b.type === 'shop'); return w;
}
// 外の明るさ：太陽は見えないのに、光は一方から差している
function l245Light(x, y, z, nx, ny, nz) { const k = .7 + .26 * Math.max(0, -(nx * L245.LX + ny * L245.LY)) + .22 * Math.max(0, nz) - .16 * Math.max(0, -nz); l9Out[0] = k * 1.02; l9Out[1] = k; l9Out[2] = k * .98; }
// (x, y) が建物 b の中（外側へ m だけ広げた範囲）にあるか
function l245Loc(b, x, y) { const dx = l420W(x - b.x), dy = l420W(y - b.y); return [dx * b.c + dy * b.s, -dx * b.s + dy * b.c]; }
// 底の見えない穴の上か
const l245PitAt = (w, x, y) => w.pits.find(p => l245Edge(p, l420W(x - p.x), l420W(y - p.y)));
function l245In(b, x, y, m = 0) { const [X, Y] = l245Loc(b, x, y); return Math.abs(X) < b.L / 2 + m && Math.abs(Y) < b.D / 2 + m; }
function l245Block(w, x, y, r) {
  const q = r * .8; for (const f of w.frames) { const dx = l420W(x - f.x), dy = l420W(y - f.y); if (dx * dx + dy * dy > (f.r + q) ** 2) continue; const X = dx * f.c + dy * f.s, Y = -dx * f.s + dy * f.c; for (const o of f.list) if (X > o[0] - q && X < o[2] + q && Y > o[1] - q && Y < o[3] + q) return true; }
  for (const s of w.solids) { const dx = l420W(x - s.x); if (dx > 3 || dx < -3) continue; const dy = l420W(y - s.y), e = s.r + q; if (dx * dx + dy * dy < e * e) return true; } return false;
}

// ================= 遊び場 =================
function l245Play(w, mesh, frame, round, use, lines, x, y, R) {
  const T = S245.T, rust = { col: [206, 200, 190] };
  // 回転遊具：白い塗装の下から、錆が浮いている。風と、手で回る（w.spin）
  { const o = { x: 0, y: 0, c: 1, s: 0 }, B = l10Kit(o, l245Light), n = 12, pt = (i, r) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r]; B.cyl(0, 0, .2, 'z', .05, .2, T.metal, T.metal, 8); B.cyl(0, 0, .09, 'z', .3, .012, T.metal, T.metal, 12);
    for (let i = 0; i < n; i++) { const [a, b] = pt(i, .86), [c, d] = pt(i + 1, .86), [e, f] = pt(i, .62), [g, h] = pt(i + 1, .62); B.quad([[e, f, .17], [a, b, .17], [c, d, .17], [g, h, .17]], [0, 0, .24, 0, .24, .4, 0, .4], [0, 0, 1], T.paint, { two: true, col: [206, 206, 200] }); B.quad([[a, b, .17], [c, d, .17], [c, d, .13], [a, b, .12]], [0, 0, .4, 0, .4, .04, 0, .04], [a, b, 0], T.paint, { two: true }); B.bar([a, b, .36], [c, d, .36], .02, T.metal, rust); if (i % 2 === 0) { B.bar([0, 0, .1], [a, b, .15], .013, T.metal, rust); B.bar([a, b, .14], [a, b, .37], .017, T.metal, rust); B.bar([0, 0, .38], [a, b, .36], .016, T.metal, rust); } }
    w.spin = { x: x + 1.1, y, q: B.Q, rot: R() * 6, v: 0 }; round(x + 1.1, y, .9); use(x + 1.1, y, 'l245spin'); }
  // 骨組みの遊具（細い線は、にじませて描く）
  const c0 = [176, 120, 84], c1 = [126, 146, 140], c2 = [190, 178, 120];
  { const X = x - 5.4, Y = y - 2.2, l = []; for (const s of [-1, 1]) { l.push([s * 1.1, -.4, 0, s * 1.1, 0, 1, .017, c0], [s * 1.1, .4, 0, s * 1.1, 0, 1, .017, c0]); round(X + s * 1.1, Y - .34, .07); round(X + s * 1.1, Y + .34, .07); } l.push([-1.1, 0, 1, 1.1, 0, 1, .017, c0]); w.swing = { l, i: l.length }; for (let k = 0; k < 6; k++) l.push([0, 0, 0, 0, 0, 0, .006, [96, 92, 88]]); lines.push({ x: X, y: Y, far: 70, l }); }   // ぶらんこ：ゆれる所は l245Wind で動かす
  { const X = x + 5, Y = y - 4.4, l = []; for (let k = 0; k < 5; k++) { let q = null; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI, p = [Math.cos(a) * 1.05, k * .32, Math.sin(a) * .92]; if (q) l.push([...q, ...p, .014, k % 2 ? c1 : c0]); q = p; } } for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI; l.push([Math.cos(a) * 1.05, 0, Math.sin(a) * .92, Math.cos(a) * 1.05, 1.28, Math.sin(a) * .92, .012, c2]); } lines.push({ x: X, y: Y, far: 80, l }); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) round(X + s * 1.05, Y + k * .32, .07); }   // 弓形のはしご
  { const X = x - 1, Y = y - 6.6, l = []; for (const [a, h] of [[-1.6, .5], [-.55, .72], [.5, .92], [1.55, .72]]) { l.push([a, 0, 0, a, 0, h, .016, c1]); round(X + a, Y, .06); } for (const [a, b, h] of [[-1.6, -.55, .48], [-.55, .5, .7], [.5, 1.55, .7]]) l.push([a, 0, h, b, 0, h, .012, c1]); lines.push({ x: X, y: Y, far: 70, l }); }   // 鉄棒
  { const X = x + 8.4, Y = y + .6, l = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832; let p = null; for (let k = 0; k <= 7; k++) { const h = k * .24, r = k < 5 ? .5 : [.42, .26, .03][k - 5], q = [Math.cos(a) * r, Math.sin(a) * r, h + (k > 4 ? (k - 4) * .06 : 0)]; if (p) l.push([...p, ...q, .012, i % 2 ? [168, 72, 56] : [170, 168, 160]]); if (k > 0 && k < 7) l.push([...q, Math.cos(b) * r, Math.sin(b) * r, q[2], .009, [170, 168, 160]]); p = q; } } lines.push({ x: X, y: Y, far: 85, l }); round(X, Y, .56); }   // ロケットの形の、のぼる遊具
  mesh(x + 3.4, y + 2.6, .3, 1.3, B => { for (const [a, b, c, d] of [[-.8, -.8, .8, -.72], [-.8, .72, .8, .8], [-.8, -.72, -.72, .72], [.72, -.72, .8, .72]]) B.box(a, b, c, d, 0, .11, T.wood, { col: [170, 150, 140] }); B.quad([[-.72, -.72, .03], [.72, -.72, .03], [.72, .72, .03], [-.72, .72, .03]], [0, 0, 1.4, 0, 1.4, 1.4, 0, 1.4], [0, 0, 1], T.conc, { col: [214, 196, 156] }); }, 40);   // 砂場
  mesh(x - 3.6, y - 5, 1.2, 1.5, B => { B.quad([[-.2, -.9, .02], [.2, -.9, .02], [.2, .3, .72], [-.2, .3, .72]], [0, 0, .4, 0, .4, 1.4, 0, 1.4], [0, -.5, .85], T.metal, { two: true }); for (const s of [-.2, .2]) { B.quad([[s, -.9, .1], [s, .3, .8], [s, .3, .72], [s, -.9, .02]], [0, 0, 1.4, 0, 1.4, .1, 0, .1], [s, 0, 0], T.metal, { two: true, col: [190, 120, 90] }); B.bar([s, .3, 0], [s, .3, .98], .014, T.metal, rust); B.bar([s, .86, 0], [s, .38, .74], .014, T.metal, rust); } for (let k = 0; k < 5; k++) B.bar([-.2, .78 - k * .1, .12 + k * .14], [.2, .78 - k * .1, .12 + k * .14], .011, T.metal, rust); }, 50); frame(x - 3.6, y - 5, 1.2, [[-.25, -.95, .25, .9]]);   // すべり台
}
// ================= 小屋（村の家） =================
function l245Cot(w, mesh, frame, shade, x, y, a, R, k) {
  const T = S245.T, col = [[150, 170, 184], [196, 184, 150], [168, 178, 150], [186, 156, 132], [176, 176, 170]][k % 5], hx = 1.35 + R() * .3, hy = 1.05 + R() * .15, H = .84, top = H + .72, wo = { col };
  mesh(x, y, a, 2.6, B => {
    B.wall(false, -hy, -hx, hx, 0, H, [0, -1, 0], T.plank, wo); B.wall(false, hy, -hx, hx, 0, H, [0, 1, 0], T.plank, wo); B.wall(true, -hx, -hy, hy, 0, H, [-1, 0, 0], T.plank, wo); B.wall(true, hx, -hy, hy, 0, H, [1, 0, 0], T.plank, wo);
    for (const s of [-1, 1]) { B.quad([[s * hx, 0, top], [s * hx, 0, top], [s * hx, hy, H], [s * hx, -hy, H]], [hy, 0, hy, 0, hy * 2, .72, 0, .72], [s, 0, 0], T.plank, { col: col.map(v => v * .86) }); B.quad([[-hx - .16, 0, top + .03], [hx + .16, 0, top + .03], [hx + .16, s * (hy + .2), H - .1], [-hx - .16, s * (hy + .2), H - .1]], [0, 0, 3, 0, 3, 1.5, 0, 1.5], [0, s * .6, .8], T.shing, { two: true, col: k % 3 ? [190, 186, 180] : [170, 110, 92] }); }
    const wq = (X, s) => B.quad([[X + .2, s * (hy + .012), .66], [X - .2, s * (hy + .012), .66], [X - .2, s * (hy + .012), .28], [X + .2, s * (hy + .012), .28]], [0, 0, .999, 0, .999, .999, 0, .999], [0, s, 0], T.win); wq(-.75, -1); wq(.1, -1); wq(-.6, 1); wq(.6, 1); for (const s of [-1, 1]) B.quad([[s * (hx + .012), .2, .66], [s * (hx + .012), -.2, .66], [s * (hx + .012), -.2, .28], [s * (hx + .012), .2, .28]], [0, 0, .999, 0, .999, .999, 0, .999], [s, 0, 0], T.win);
    B.quad([[1.05, -hy - .012, .68], [.7, -hy - .012, .68], [.7, -hy - .012, .02], [1.05, -hy - .012, .02]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.cdoor); B.box(.66, -hy - .3, 1.1, -hy, 0, .05, T.wood); B.box(-.5, .2, -.28, .42, H + .3, top + .26, T.rock, { col: [190, 130, 110] });
  }, 95); frame(x, y, a, [[-hx, -hy, hx, hy]]); shade(x, y, Math.cos(a), Math.sin(a), hx, hy, 1.2);
  // 家のまわりの、傾いた垣根
  mesh(x, y, a, 4, B => { for (let i = 0; i < 24; i++) { const X = -3 + i * .26, h = .32 + R() * .1; if (R() < .16 || (X > .4 && X < 1.4)) continue; B.quad([[X, -2.6, h], [X + .15, -2.6 + (R() - .5) * .06, h + (R() - .5) * .05], [X + .15, -2.6, 0], [X, -2.6, 0]], [0, 0, .15, 0, .15, h, 0, h], [0, -1, 0], T.plank, { two: true, col: [172, 166, 156] }); } }, 42);
}
// ================= 穴：真っ黒な底へ落ちこむ、岩の壁 =================
function l245Hole(mesh, blob, q, R) {
  const T = S245.T, n = 26, ed = Array.from({ length: n }, (_, i) => q.r * (1 + Math.sin(i * 1.7) * .07 + (R() - .5) * .16)), kindR = (a) => { const i = a / 6.28318 * n, k = Math.floor(i); return ed[k % n] + (ed[(k + 1) % n] - ed[k % n]) * (i - k); };
  const dark = (x, y, z, nx, ny, nz) => { const k = Math.max(0, .9 + z * .62) ** 1.6 * (.75 + .3 * (nx * L245.LX + ny * L245.LY)); l9Out[0] = k; l9Out[1] = k; l9Out[2] = k * 1.03; };
  mesh(q.x, q.y, 0, q.r + .4, B => { for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const pt = (i, j) => { const a = (i % n) / n * 6.28318, r = ed[i % n] * [1.05, .97, 1.02, .95, .98][j]; return [Math.cos(a) * r, Math.sin(a) * r, [.015, -.28, -.6, -1, -1.5][j]]; }, m = (i + .5) / n * 6.28318; B.quad([pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], [i * .5, j * .4, i * .5 + .5, j * .4, i * .5 + .5, j * .4 + .4, i * .5, j * .4 + .4], [-Math.cos(m), -Math.sin(m), .1], T.rock, { two: true }); } }, 70, dark);
  q.edge = kindR; blob(q.x, q.y, q.r + .7, q.r + .7, 7, 0);
}

// ================= 車：角ばった古い車と、箱形の車 =================
function l245Car(w, mesh, frame, use, x, y, a, R) {
  const T = S245.T, k = R() * 3 | 0, col = [[176, 60, 46], [108, 134, 150], [196, 188, 160], [92, 112, 84], [190, 150, 74], [150, 154, 156]][R() * 6 | 0], o = { col }, id = w.cars.length, fit = [0, 0, .999, 0, .999, .999, 0, .999], van = k === 2, z0 = .1, zb = van ? .3 : .28;
  const car = { x, y, a, col, van, shut: true, seat: false, loot: R() < .34 ? (R() < .5 ? 'crate' : R() < .4 ? 'key' : 'water') : '' }; w.cars.push(car);
  mesh(x, y, a, 1, B => {
    const L = van ? .68 : .72, W2 = .275, side = (s, x0, x1, za, zc, tex, c = o) => B.quad([[s > 0 ? x0 : x1, s * W2, zc], [s > 0 ? x1 : x0, s * W2, zc], [s > 0 ? x1 : x0, s * W2, za], [s > 0 ? x0 : x1, s * W2, za]], fit, [0, s, 0], tex, c);
    for (const s of [-1, 1]) side(s, -L, L, z0, zb, T.cLow); B.quad([[L, -W2, zb], [L, W2, zb], [L, W2, z0], [L, -W2, z0]], fit, [1, 0, 0], T.cFront, o); B.quad([[-L, W2, zb], [-L, -W2, zb], [-L, -W2, z0], [-L, W2, z0]], fit, [-1, 0, 0], T.cBack, o); B.quad([[-L, -W2, z0], [L, -W2, z0], [L, W2, z0], [-L, W2, z0]], fit, [0, 0, -1], T.dark);
    B.quad([[-L, -W2, zb], [L, -W2, zb], [L, W2, zb], [-L, W2, zb]], [0, 0, 1.4, 0, 1.4, .5, 0, .5], [0, 0, 1], T.paint, o);
    // 上の部分：窓のある、すぼまった箱
    const [b0, b1, t0, t1, zt, wt] = van ? [-L, L * .94, -L * .98, L * .72, .62, .25] : k ? [-.46, .3, -.34, .12, .47, .22] : [-.5, .26, -.28, .06, .49, .2], g = [[b1, 1], [b0, -1]];
    for (const s of [-1, 1]) { const p = [[t0, s * wt, zt], [t1, s * wt, zt], [b1, s * W2, zb], [b0, s * W2, zb]]; B.quad(s > 0 ? p : [p[1], p[0], p[3], p[2]], fit, [0, s, .25], T.cSide, o); }
    B.quad([[t1, -wt, zt], [t1, wt, zt], [b1, W2, zb], [b1, -W2, zb]], fit, [.8, 0, .5], T.cGlass); B.quad([[t0, wt, zt], [t0, -wt, zt], [b0, -W2, zb], [b0, W2, zb]], fit, [-.8, 0, .5], T.cGlass); B.quad([[t0, -wt, zt], [t1, -wt, zt], [t1, wt, zt], [t0, wt, zt]], [0, 0, .6, 0, .6, .4, 0, .4], [0, 0, 1], T.paint, o);
    for (const X of [-.44, .45]) for (const s of [-1, 1]) { B.cyl(X, s * .25, .095, 'y', .1, .035, T.dark, T.dark, 12); B.cyl(X, s * .287, .095, 'y', .05, .004, T.metal, T.metal, 8); }
  }, 62); frame(x, y, a, [[-.72, -.28, .72, .28]]); const c = Math.cos(a), s = Math.sin(a); use(x - s * .3 + c * .1, y + c * .3 + s * .1, 'l245car', { car: id }); use(x + s * .3 + c * .1, y - c * .3 + s * .1, 'l245car', { car: id }); use(x - c * .74, y - s * .74, 'l245trunk', { car: id });
}

// ================= 建物の中：近づいたときに作る =================
// o.x0 から幅 o.w・奥行き o.d の範囲。中の座標は X 0〜w（建物の向き）・Y 0（正面）〜d
function svInside(w, b) {
  const { x0, w: iw, d } = b.open, S = l245Tex(), T = S.T, hy = b.D / 2, [ox, oy] = b.w(x0, -hy), K = w.K, H = b.type === 'shop' ? 1.04 : .88, F = [], segs = [], lit = [], q = (x, y) => b.w(x0 + x, y - hy); b.done = true;
  const o = { x: ox, y: oy, c: b.c, s: b.s }, inv = (x, y) => { const dx = x - ox, dy = y - oy; return [dx * b.c + dy * b.s, -dx * b.s + dy * b.c]; };
  // 影：灯りとのあいだに壁があれば届かない
  const hid = (ax, ay, bx, by) => { for (const [x, y, X, Y] of segs) { const d1 = (X - x) * (ay - y) - (Y - y) * (ax - x), d2 = (X - x) * (by - y) - (Y - y) * (bx - x); if (d1 * d2 >= 0) continue; const e1 = (bx - ax) * (y - ay) - (by - ay) * (x - ax), e2 = (bx - ax) * (Y - ay) - (by - ay) * (X - ax); if (e1 * e2 < 0) return true; } return false; };
  let on = true; const light = (x, y, z, nx, ny, nz) => {
    const [X, Y] = inv(x, y), n0 = nx * b.c + ny * b.s, n1 = -nx * b.s + ny * b.c; let r = .055, g = .06, bl = .068;
    for (const l of lit) { if (l.fl && !on) continue; const dx = l.x - X, dy = l.y - Y, dz = l.z - z, e = Math.hypot(dx, dy, dz) + .08, f = l.p * Math.max(0, (dx * n0 + dy * n1 + dz * nz) / e + .22) / (1 + e * e * l.k); if (f < .004 || hid(X, Y, l.x, l.y)) continue; r += f * l.c[0]; g += f * l.c[1]; bl += f * l.c[2]; }
    l9Out[0] = r; l9Out[1] = g; l9Out[2] = bl;
  };
  const sky = [.95, 1, 1.06], win = (x, y, p = 1.15) => lit.push({ x, y, z: .55, p, k: .62, c: sky }), sol = (a, e, c, f) => F.push([x0 + a, e - hy, x0 + c, f - hy]);
  b.ms = []; const mesh = (fn, far = 26, hidden = false) => { const B = l10Kit(o, light); fn(B); const [cx, cy] = q(iw / 2, d / 2), m = { x: cx, y: cy, r: Math.hypot(iw, d) / 2, q: B.Q, far, hidden, inn: b }; w.meshes.push(m); b.ms.push(m); return m; }, use = (x, y, id, more) => { const [a, e] = q(x, y); return K.use(a, e, id, { b, ...more }); };
  // 仕切り壁。gap：[中心, 幅]。gap の所は、上の鴨居だけ
  const parts = [], part = (v, at, a0, a1, gaps, t0, t1 = t0, t = .04) => { parts.push([v, at, a0, a1, gaps, t0, t1, t]); let p = a0; for (const [c, g] of [...gaps, [a1 + 9, 18]]) { const e = Math.min(a1, c - g / 2); if (e > p) { segs.push(v ? [at, p, at, e] : [p, at, e, at]); v ? sol(at - t, p, at + t, e) : sol(p, at - t, e, at + t); } p = c + g / 2; } };
  const drawParts = B => { for (const [v, at, a0, a1, gaps, t0, t1, t] of parts) { const ho = gaps.map(([a, g]) => ({ a, w: g, z0: 0, z1: .78 })), s = { step: .6, zs: [H * .5], holes: ho }; if (ho.length) delete s.zs; B.wall(v, at - t, a0, a1, 0, H, v ? [-1, 0, 0] : [0, -1, 0], t0, s); B.wall(v, at + t, a0, a1, 0, H, v ? [1, 0, 0] : [0, 1, 0], t1, s); for (const [a, g] of gaps) { for (const e of [-1, 1]) { const A = a + e * g / 2; v ? B.wall(false, A, at - t, at + t, 0, .78, [0, -e, 0], T.dkwood) : B.wall(true, A, at - t, at + t, 0, .78, [-e, 0, 0], T.dkwood); } v ? B.flat(at - t, a - g / 2, at + t, a + g / 2, .78, -1, T.dkwood) : B.flat(a - g / 2, at - t, a + g / 2, at + t, .78, -1, T.dkwood); } } };
  const shell = (B, zones, ceil, front, back, sides) => {   // 床・天井・外まわりの壁の内側
    for (const [x, y, X, Y, t] of zones) for (let j = 0, m = Math.ceil((Y - y) / .7); j < m; j++) for (let i = 0, n = Math.ceil((X - x) / .7); i < n; i++) B.flat(x + (X - x) * i / n, y + (Y - y) * j / m, x + (X - x) * (i + 1) / n, y + (Y - y) * (j + 1) / m, .014, 1, t);
    for (let j = 0, m = Math.ceil(d / .8); j < m; j++) for (let i = 0, n = Math.ceil(iw / .8); i < n; i++) B.flat(iw * i / n, d * j / m, iw * (i + 1) / n, d * (j + 1) / m, H, -1, ceil);
    B.wall(false, .03, 0, iw, 0, H, [0, 1, 0], sides[0], { step: .6, holes: front }); B.wall(false, d - .03, 0, iw, 0, H, [0, -1, 0], sides[1], { step: .6, holes: back }); B.wall(true, .02, 0, d, 0, H, [1, 0, 0], sides[2], { step: .6, zs: [H * .5] }); B.wall(true, iw - .02, 0, d, 0, H, [-1, 0, 0], sides[3], { step: .6, zs: [H * .5] });
  };
  const wh = (a, shop) => shop ? { a, w: 110 / 128, z0: L245.SHOP * (1 - 96 / 128), z1: L245.SHOP * (1 - 34 / 128) } : { a, w: 60 / 128, z0: L245.SH * (1 - 86 / 128), z1: L245.SH * (1 - 30 / 128) }, dh = { a: iw / 2, w: 82 / 128, z0: 0, z1: b.type === 'shop' ? L245.SHOP * 100 / 128 : L245.SH * 108 / 128 };
  // 外まわりの当たり判定：戸口だけ開いている
  const L = b.L / 2, dx0 = b.open.X - .32, dx1 = b.open.X + .32; F.push([-L, -hy, x0, hy], [x0 + iw, -hy, L, hy], [x0, -hy, dx0, -hy + .05], [dx1, -hy, x0 + iw, -hy + .05], [x0, hy - .05, x0 + iw, hy]);
  const R0 = b.seed + 3; (b.type === 'shop' ? svShop : svFlat)({ w, b, T, S, H, iw, d, lit, win, wh, dh, mesh, use, sol, part, drawParts, shell, segs, R0, setOn: v => { on = v; }, q });
  b.frame.list = F; l420Near(w);
}
// ---------- 団地の 1 階：真ん中が廊下、左右に、ちぐはぐに区切られた部屋 ----------
function svFlat(A) {
  const { w, b, T, H, iw, d, win, wh, dh, mesh, use, sol, part, drawParts, shell, R0 } = A, R = mulberry32(R0), rr = (a, c) => a + R() * (c - a), pk = a => a[(R() * a.length) | 0], fl = R() < .5, X = x => fl ? iw - x : x, bx = (B, x0, y0, x1, y1, z0, z1, t, o) => B.box(Math.min(X(x0), X(x1)), y0, Math.max(X(x0), X(x1)), y1, z0, z1, t, o), so = (x0, y0, x1, y1) => sol(Math.min(X(x0), X(x1)), y0, Math.max(X(x0), X(x1)), y1);
  for (const x of [.5, 1.5, 3.5, 4.5]) { win(x, .12); win(x, d - .12, .9); } win(2.5, .1, .8);
  const V = (at, a0, a1, g, t0, t1) => fl ? part(true, iw - at, a0, a1, g, t1 || t0, t0) : part(true, at, a0, a1, g, t0, t1), Hz = (at, a0, a1, g, t0, t1) => part(false, at, Math.min(X(a0), X(a1)), Math.max(X(a0), X(a1)), g.map(([c, e]) => [X(c), e]), t0, t1);
  V(2, .03, d - .03, [[1.2, .66]], T.panel, T.paper); V(3, .03, d - .03, [[.9, .66], [3.1, .66]], T.paper, T.mold); Hz(2.1, .02, 1.96, [[1.35, .66]], T.panel, T.paper); Hz(1.95, 3.04, 4.98, [[4.4, .62]], T.paper, T.mold); V(3.95, .7, 1.4, [], T.panel); Hz(1.2, .02, .42, [], T.panel);
  const food = R() < .8, water = R() < .85, log = !w.logPut || R() < .25; w.logPut = true; const black = l20Has('Level 412'), rust = l20Has('Level 521') && R() < .4;
  mesh(B => {
    shell(B, [[0, 0, 2, 2.1, T.parq], [0, 2.1, 2, d, T.parq], [2, 0, 3, d, T.conc], [3, 0, iw, 1.95, T.rub], [3, 1.95, iw, d, T.lino]].map(([x, y, x1, y1, t]) => [Math.min(X(x), X(x1)), y, Math.max(X(x), X(x1)), y1, t]), T.ceil, [wh(.5), wh(1.5), dh, wh(3.5), wh(4.5)], [wh(.5), wh(1.5), wh(3.5), wh(4.5)], [T.panel, T.paper, fl ? T.mold : T.panel, fl ? T.panel : T.mold]); drawParts(B);
    // 居間と台所：流し台の島・蛇口・吊り灯り・つぶれた大きな座布団・冷蔵庫
    bx(B, .72, .95, 1.52, 1.27, 0, .29, T.dkwood); bx(B, .68, .91, 1.56, 1.31, .29, .315, T.wood); { const x = X(1.12), y = 1.16; B.bar([x, y, .315], [x, y, .46], .009, T.metal); B.bar([x, y, .46], [x, y - .05, .485], .009, T.metal); B.bar([x, y - .05, .485], [x, y - .11, .46], .009, T.metal); B.bar([X(1.1), 1.1, H], [X(1.1), 1.1, .7], .004, T.dark); B.cyl(X(1.1), 1.1, .67, 'z', .07, .03, T.dark, T.white, 10); }
    B.cyl(X(.42), .6, .06, 'z', .2, .06, T.cloth, T.cloth, 12); B.cyl(X(.42), .58, .15, 'z', .13, .035, T.cloth, T.cloth, 10); bx(B, 1.62, 1.72, 1.9, 2.02, 0, .56, T.white, { col: [196, 190, 170] }); bx(B, 1.6, 1.7, 1.62, 2.0, .24, .27, T.metal); bx(B, .1, 1.78, 1.05, 2.03, 0, .3, T.wood); bx(B, .1, 1.76, 1.05, 2.03, .3, .32, T.conc); bx(B, .1, 1.86, 1.05, 2.04, .56, .76, T.wood, { col: [170, 176, 160] }); for (let k = 0; k < 5; k++) { const x = .2 + k * .17; bx(B, x, 1.84, x + .07, 1.92, .32, .32 + rr(.03, .09), k & 1 ? T.goo : T.white); }
    // 寝室：ほかより荒れていない。寝台・枕・壁の敷物・小さな棚
    bx(B, .1, 3.0, .62, 3.92, .05, .15, T.dkwood); bx(B, .12, 3.02, .6, 3.86, .15, .2, T.cloth, { col: [176, 178, 172] }); bx(B, .11, 3.02, .61, 3.5, .2, .215, T.cloth, { col: [128, 92, 82] }); bx(B, .2, 3.66, .52, 3.84, .2, .245, T.cloth); bx(B, .08, 3.88, .64, 3.95, .05, .34, T.dkwood);
    { const e = fl ? iw - .035 : .035, n = fl ? -1 : 1, p = [[e, 3.0, .74], [e, 3.84, .74], [e, 3.84, .3], [e, 3.0, .3]]; B.quad(p, [0, 0, .999, 0, .999, .999, 0, .999], [n, 0, 0], T.rug, { two: true }); } bx(B, .7, 3.62, .98, 3.9, 0, .22, T.wood); bx(B, 1.5, 3.55, 1.94, 3.93, 0, .7, T.dkwood); bx(B, 1.48, 3.73, 1.5, 3.75, .3, .42, T.metal); B.flat(Math.min(X(.75), X(1.6)), 2.7, Math.max(X(.75), X(1.6)), 3.4, .02, 1, T.rug, { fit: true });
    // がれきの部屋：倒れた椅子・板・壁のかけら。ちぐはぐな間仕切り
    const P = mulberry32(R0 + 9), p2 = (a, c) => a + P() * (c - a); for (let k = 0; k < 26; k++) { const x = p2(3.15, 4.85), y = p2(.2, 1.8), s = p2(.02, .1), z = p2(.02, .07); bx(B, x - s, y - s * .7, x + s, y + s * .7, .012, .012 + z, k % 3 ? T.conc : T.wood); } for (let k = 0; k < 6; k++) { const x = X(p2(3.3, 4.7)), y = p2(.4, 1.7), a = p2(0, 6.28); B.bar([x, y, .03], [x + Math.cos(a) * .5, y + Math.sin(a) * .5, p2(.03, .22)], .018, T.wood); } bx(B, 4.3, .25, 4.75, .5, 0, .17, T.dkwood); B.quad([[X(3.2), 1.9, .5], [X(3.62), 1.9, .5], [X(3.7), 1.5, .02], [X(3.24), 1.48, .02]], [0, 0, .45, 0, .45, .5, 0, .5], [0, -.7, .7], T.white, { two: true });
    // 水まわり：黴ときのこ
    bx(B, 4.3, 2.9, 4.9, 3.9, 0, .2, T.white, { col: [186, 190, 180] }); bx(B, 4.36, 2.96, 4.84, 3.84, .2, .203, T.goo); bx(B, 3.2, 3.62, 3.5, 3.94, .22, .3, T.white); B.bar([X(3.35), 3.8, 0], [X(3.35), 3.8, .22], .03, T.white); for (let k = 0; k < 13; k++) { const x = X(p2(3.7, 4.85)), y = p2(2.1, 2.8), h = p2(.04, .12), r = p2(.03, .075); B.cyl(x, y, h / 2, 'z', r * .32, h / 2, T.cloth, T.cloth, 7); B.cyl(x, y, h + .01, 'z', r, .014, T.cloth, T.cloth, 10); }
    // 廊下の奥：どこにも着かない、浮いた階段
    for (let k = 0; k < 8; k++) B.box(2.12, d - .5 - k * .17, 2.88, d - .3 - k * .17, .08 + k * .1, .11 + k * .1, T.dkwood); B.quad([[2.045, .3, .72], [2.045, .62, .72], [2.045, .62, .4], [2.045, .3, .4]], [0, 0, .999, 0, .999, .999, 0, .999], [1, 0, 0], T.white, { col: [150, 146, 130] });
    if (black) B.quad([[X(2.045), 1.7, .74], [X(2.045), 2.12, .74], [X(2.045), 2.12, 0], [X(2.045), 1.7, 0]], [0, 0, .999, 0, .999, .999, 0, .999], [fl ? -1 : 1, 0, 0], T.bdoor, { two: true }); if (rust) B.quad([[X(4.965), 2.2, .74], [X(4.965), 2.62, .74], [X(4.965), 2.62, 0], [X(4.965), 2.2, 0]], [0, 0, .999, 0, .999, .999, 0, .999], [fl ? 1 : -1, 0, 0], T.metal, { two: true, col: [190, 110, 76] });
  }, 28);
  so(.7, .93, 1.54, 1.29); so(1.6, 1.7, 1.92, 2.05); so(.08, 1.76, 1.07, 2.05); so(.22, .4, .62, .8); so(.08, 2.98, .64, 3.95); so(.7, 3.62, .98, 3.9); so(1.48, 3.55, 1.96, 3.95); so(4.28, 2.88, 4.92, 3.95); so(3.18, 3.6, 3.52, 3.96); so(4.3, .25, 4.75, .5); sol(2.1, d - 1.75, 2.9, d);
  const it = (cond, x, y, z, s, t, id, more) => { if (!cond) return; const m = mesh(B => { const c = X(x); B.box(c - s, y - s, c + s, y + s, z, z + s * 1.5, t[0], t[1]); }, 14); use(X(x), y, id, { m, ...more }); };
  it(food, 1.62, 3.5, .02, .055, [T.cloth, { col: [150, 146, 110] }], 'l245item', { k: 'F' }); it(water, .8, 3.72, .22, .03, [T.white, { col: [190, 214, 230] }], 'l245item', { k: 'W' }); it(log, .9, 3.8, .22, .035, [T.white, { col: [220, 212, 180] }], 'l245note', { n: 'log' });
  use(X(.35), 3.4, 'l245bed', {}); use(X(1.76), 1.86, 'l245fridge', {}); use(X(4.2), 2.45, 'l245shroom', {}); use(X(4.5), 1.0, 'l245graf', {}); if (black) use(X(2.1), 1.9, 'l245out', { ex: 'black' }); if (rust) use(X(4.9), 2.4, 'l245out', { ex: 'rust' }); if (l20Has('Level 238')) use(X(4.8), 1.5, 'l245out', { ex: 'wall' });
}
// ---------- 薬局：倒れた棚・散らばった薬・垂れた電線・古い計算機 ----------
function svShop(A) {
  const { w, b, T, H, iw, d, lit, win, wh, dh, mesh, use, sol, shell, R0, setOn } = A, R = mulberry32(R0), rr = (a, c) => a + R() * (c - a);
  const ws = [.5, 1.5, 2.5, 4.5, 5.5, 6.5].filter(x => Math.abs(x - b.boarded) > .1); for (const x of ws) win(x, .12, .75); win(3.5, .1, .7);
  const lamps = [[1.4, 1.2, 0], [3.5, 2.2, 1], [5.6, 1.2, 1], [1.4, 3, 1]]; for (const [x, y, f] of lamps) lit.push({ x, y, z: H - .06, p: .5, k: .9, c: [.92, 1.06, 1], fl: !!f });
  lit.push({ x: 5.55, y: 2.92, z: .5, p: .2, k: 3, c: [.5, 1.1, .75] });
  const body = lampOn => B => {
    const P = mulberry32(R0 + 5), p2 = (a, c) => a + P() * (c - a);
    shell(B, [[0, 0, iw, d, T.lino]], T.ceil, [...ws.map(x => wh(x, true)), dh], [], [T.white, T.mold, T.mold, T.white]);
    for (const [x, y, f] of lamps) { const o = f && !lampOn ? { col: [120, 126, 122] } : { emit: [1.5, 1.6, 1.55] }; B.box(x - .5, y - .06, x + .5, y + .06, H - .035, H - .005, T.white, o); }
    // 立っている棚・倒れた棚
    for (const [x, y] of [[1.1, 2.0], [2.4, 1.15]]) { B.box(x - .6, y - .09, x + .6, y + .09, 0, .62, T.dark); for (const s of [-1, 1]) B.quad([[x - s * -.6, y + s * .095, .62], [x - s * .6, y + s * .095, .62], [x - s * .6, y + s * .095, 0], [x - s * -.6, y + s * .095, 0]], [0, 0, .999, 0, .999, .999, 0, .999], [0, s, 0], T.shelf); }
    for (const [x, y, a] of [[4.6, 1.5, 1], [1.7, 3.0, -1]]) { const s = a * .08; B.box(x - .62, y - .3 + s, x + .62, y + .3 + s, .03, .2, T.dark); B.quad([[x - .62, y - .3 + s, .205], [x + .62, y - .3 + s, .205], [x + .62, y + .3 + s, .205], [x - .62, y + .3 + s, .205]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, 1], T.shelf); }
    for (let k = 0; k < 70; k++) { const x = p2(.3, 6.7), y = p2(.3, 3.7), s = p2(.015, .045); B.box(x - s, y - s * .7, x + s, y + s * .7, .012, .02 + s, k % 3 ? T.cloth : T.wood, { col: [[196, 190, 172], [140, 168, 158], [172, 96, 74], [204, 190, 130]][k & 3] }); }
    for (const [x, y, s] of [[2.6, 2.2, .7], [5.3, 1.9, .6], [.9, 1.1, .5]]) B.flat(x - s, y - s * .7, x + s, y + s * .7, .017, 1, T.litter, { fit: true });
    B.quad(Array.from({ length: 4 }, (_, i) => [3.1 + Math.cos(i * 1.57 + .4) * .5, 1.5 + Math.sin(i * 1.57 + .4) * .32, .019]), [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, 1], T.goo);   // 染み出した、正体の分からない液
    // 勘定台と計算機
    B.box(4.7, 2.7, 6.5, 3.05, 0, .34, T.wood, { col: [170, 160, 140] }); B.box(4.66, 2.66, 6.54, 3.09, .34, .365, T.dkwood); B.box(5.3, 2.78, 5.82, 3.02, .365, .44, T.eng); B.box(5.36, 2.78, 5.76, 3.02, .44, .7, T.white, { col: [196, 188, 160] }); B.box(5.0, 2.8, 5.24, 2.98, .365, .47, T.metal); for (let k = 0; k < 3; k++) B.box(.2 + k * .9, 3.72, 1.02 + k * .9, 3.94, 0, .8, T.dkwood); for (let k = 0; k < 3; k++) B.quad([[1.0 + k * .9, 3.71, .78], [.22 + k * .9, 3.71, .78], [.22 + k * .9, 3.71, .02], [1.0 + k * .9, 3.71, .02]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.shelf);
    // 片側が落ちた灯りと、垂れた電線
    B.quad([[3.7, 3.1, H - .02], [3.82, 3.1, H - .02], [3.98, 3.36, .48], [3.86, 3.36, .48]], [0, 0, .12, 0, .12, .6, 0, .6], [0, -1, .3], T.metal, { two: true }); let p = [3.6, 3.0, H]; for (let k = 1; k <= 7; k++) { const e = [3.6 - k * .02, 3 + Math.sin(k * .8) * .05, H - k * .085]; B.bar(p, e, .007, T.dark); p = e; }
  };
  setOn(true); b.mOn = mesh(body(true)); setOn(false); b.mOff = mesh(body(false)); b.mOff.hidden = true; setOn(true);
  // 画面だけは、映像を入れかえる
  b.scr = mesh(B => B.quad([[5.72, 2.772, .67], [5.4, 2.772, .67], [5.4, 2.772, .47], [5.72, 2.772, .47]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.scr[0], { emit: [.95, 1.12, .98] })); b.spark = { x: 3.46, y: 3.05 };
  for (const [x, y] of [[1.1, 2.0], [2.4, 1.15]]) sol(x - .6, y - .1, x + .6, y + .1); sol(3.98, 1.28, 5.22, 1.88); sol(1.08, 2.62, 2.32, 3.22); sol(4.66, 2.66, 6.54, 3.09); sol(.2, 3.7, 2.84, 3.96); sol(3.7, 3.1, 3.98, 3.4);
  use(5.55, 2.6, 'l245pc', {}); use(3.46, 3.05, 'l245wire', {}); use(4.6, 1.6, 'l245shelf', { k: 0 }); use(1.55, 3.75, 'l245shelf', { k: 1 }); use(3.1, 1.5, 'l245goo', {}); if (l20Has('Level 570')) use(6.8, 1.8, 'l245out', { ex: 'shop' });
}
