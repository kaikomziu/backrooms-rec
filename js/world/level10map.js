// ---------- Level 10（The Field of Wheat：小麦畑）の地形 ----------
// ・霧の中に、果てしなく続く青い麦畑。24 マス四方の区画に分け、近くの分だけ作る（種から決まるので、戻れば同じ物がある）
// ・ところどころに、農道・柵・小屋・トラクターや自動車・アーモンドウォーターの流れ出る灰色の塊がある
// ・面を組み立てる道具（l9Builder・l9Roof）と描き方（suburb.js の sbQuads）は Level 9 と共用
const L10 = { S: 24, C0: 200, PA: 150, PB: 190 };           // 区画の大きさ / 最初の区画の番号 / 農道の間隔（横・縦）

// ================= 農道 =================
const l10Wob = (t, p) => 14 * Math.sin(t / 47 + p) + 5 * Math.sin(t / 17 + p * 2.3), l10WobD = (t, p) => 14 / 47 * Math.cos(t / 47 + p) + 5 / 17 * Math.cos(t / 17 + p * 2.3);
function l10RoadD(w, x, y) {
  const { PA, PB } = L10;
  let q = y - w.offA - l10Wob(x, w.phA); q -= Math.round(q / PA) * PA;
  let p = x - w.offB - l10Wob(y, w.phB); p -= Math.round(p / PB) * PB;
  const a = Math.abs(q) / Math.hypot(1, l10WobD(x, w.phA)), b = Math.abs(p) / Math.hypot(1, l10WobD(y, w.phB));
  return a < b ? a : b;
}
// 土の見え具合：0 麦 〜 1 むき出しの土
function l10Bare(w, x, y) {
  const d = l10RoadD(w, x, y);
  let v = d < .13 ? .35 : d < .75 ? 1 : d < 1.15 ? 1 - (d - .75) / .4 : 0;
  for (const c of w.clears) { const dx = x - c.x, dy = y - c.y, q = c.r + .5, d2 = dx * dx + dy * dy; if (d2 < q * q) { const k = Math.min(1, (q - Math.sqrt(d2)) / .5); if (k > v) v = k; } }
  return v;
}

// ================= 立体を組み立てる道具 =================
function l10Light(x, y, z, nx, ny, nz) { const k = .8 + .2 * nz + .1 * (nx * .7 + ny * .5); l9Out[0] = k * .97; l9Out[1] = k; l9Out[2] = k * 1.03; }   // 曇り空：どの向きもほぼ同じ明るさ
function l10Kit(o, light = l10Light) {
  const B = l9Builder(o, light), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  // 2 点を結ぶ角材
  B.bar = (p, q, r, tex, opt = {}) => {
    const d = unit(sub(q, p)), u = unit(cross(d, Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), v = cross(d, u), L = Math.hypot(...sub(q, p)), at = (e, i, j) => [0, 1, 2].map(k => e[k] + (u[k] * i + v[k] * j) * r);
    for (const [n, i0, j0, i1, j1] of [[u, 1, -1, 1, 1], [u.map(k => -k), -1, 1, -1, -1], [v, 1, 1, -1, 1], [v.map(k => -k), -1, -1, 1, -1]]) B.quad([at(p, i0, j0), at(q, i0, j0), at(q, i1, j1), at(p, i1, j1)], [0, 0, L, 0, L, r * 2, 0, r * 2], n, tex, opt);
  };
  // 円柱。axis 'y'：車輪（左右が面）/ 'z'：石臼（上が面）
  B.cyl = (x, y, z, axis, r, h, side, cap, seg = 14, opt) => {
    const pt = (a, s) => axis === 'y' ? [x + Math.cos(a) * r, y + s * h, z + Math.sin(a) * r] : [x + Math.cos(a) * r, y + Math.sin(a) * r, z + s * h], uv = a => [.5 + Math.cos(a) * .49, .5 + Math.sin(a) * .49];
    for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832, m = (a + b) / 2; B.quad([pt(a, -1), pt(b, -1), pt(b, 1), pt(a, 1)], [a * r, 0, b * r, 0, b * r, h * 2, a * r, h * 2], axis === 'y' ? [Math.cos(m), 0, Math.sin(m)] : [Math.cos(m), Math.sin(m), 0], side, opt); }
    for (const s of [-1, 1]) for (let i = 0; i < seg; i += 2) { const A = [i, i + 1, i + 2].map(k => k / seg * 6.2832), c = axis === 'y' ? [x, y + s * h, z] : [x, y, z + s * h]; B.quad([c, ...A.map(a => pt(a, s))], [.5, .5, ...A.flatMap(uv)], axis === 'y' ? [0, s, 0] : [0, 0, s], cap, opt); }
  };
  // 4 点から、外（中心 c から離れる側）を向いた面を作る
  B.face = (p, uv, c, tex, opt) => { let n = unit(cross(sub(p[1], p[0]), sub(p[2], p[0]))); const m = sub([0, 1, 2].map(k => (p[0][k] + p[2][k]) / 2), c); if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = n.map(v => -v); B.quad(p, uv, n, tex, opt); };
  return B;
}

// ================= 小屋 =================
function l10Hut(c, R, x, y, nx, ny) {
  // -y の側に戸口。戸口が (nx, ny) を向くように回す
  const T = L10T, h = { x, y, c: -ny, s: nx, hw: 1.45 + R() * .3, hd: 1.1 + R() * .2, H: 1.08, wallTex: T.planks, col: [[200, 200, 200], [190, 170, 150], [170, 176, 176]][(R() * 3) | 0], roofCol: [200, 200, 200], rad: 2.4 };
  const { hw, hd, H } = h, B = l10Kit(h), W = { col: h.col, step: 1.5 }, win = { a: .1, w: .46, z0: .46, z1: .8 }, door = { a: 0, w: .7, z0: 0, z1: .92 };
  // 中の明るさ：戸口と窓から入る、外の白い光だけ
  const I = l10Kit(h, (px, py, z, ax, ay, az) => {
    const q = l9Loc(h, px, py); let k = .2;
    for (const [lx, ly, lz, p] of [[0, -hd, .5, 1.5], [hw, .1, .63, .7]]) { const dx = lx - q[0], dy = ly - q[1], dz = lz - z, d = Math.hypot(dx, dy, dz) + .05, wx = dx * h.c - dy * h.s, wy = dx * h.s + dy * h.c; k += p * Math.max(0, (wx * ax + wy * ay + dz * az) / d + .15) / (1 + d * d * 1.1); }
    l9Out[0] = k * .97; l9Out[1] = k; l9Out[2] = k * 1.02;
  });
  const t = .05, inn = { step: .8 };
  B.wall(false, -hd, -hw, hw, 0, H, [0, -1, 0], T.planks, { ...W, holes: [door] }); I.wall(false, -hd + t, -hw, hw, 0, H, [0, 1, 0], T.planks, { ...inn, holes: [door] });
  B.wall(false, hd, -hw, hw, 0, H, [0, 1, 0], T.planks, W); I.wall(false, hd - t, -hw, hw, 0, H, [0, -1, 0], T.planks, inn);
  B.wall(true, -hw, -hd, hd, 0, H, [-1, 0, 0], T.planks, W); I.wall(true, -hw + t, -hd, hd, 0, H, [1, 0, 0], T.planks, inn);
  B.wall(true, hw, -hd, hd, 0, H, [1, 0, 0], T.planks, { ...W, holes: [win] }); I.wall(true, hw - t, -hd, hd, 0, H, [-1, 0, 0], T.planks, { ...inn, holes: [win] });
  I.flat(-hw, -hd, 0, hd, .012, 1, T.dirt); I.flat(0, -hd, hw, hd, .012, 1, T.dirt); I.flat(-hw, -hd, 0, hd, H - .01, -1, T.planks); I.flat(0, -hd, hw, hd, H - .01, -1, T.planks);
  for (const a of [-hw * .5, 0, hw * .5]) I.box(a - .04, -hd + t, a + .04, hd - t, H - .1, H - .02, T.beam);
  l9Roof({ ...h, wallTex: T.planks }, B, 0, 0, hw, hd, H, .62, 'x');
  for (const q of B.Q) if (q.tex === L9T.trim) { q.tex = T.beam; q.cr = q.cg = q.cb = 1.05; }                 // 縁の板も、塗装の無い古い木
  for (const [u, v] of [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]]) B.box(u - .045, v - .045, u + .045, v + .045, 0, H, T.beam);
  B.box(-.42, -hd - .03, -.35, -hd + .08, 0, .99, T.beam); B.box(.35, -hd - .03, .42, -hd + .08, 0, .99, T.beam); B.box(-.42, -hd - .03, .42, -hd + .08, .92, .99, T.beam);
  B.box(-1.1, -hd - .06, -.44, -hd - .02, .02, .92, T.planks, { col: [170, 150, 130] });                 // 開いたままの戸
  B.box(hw - .06, -.16, hw + .03, -.13, .44, .82, T.beam); B.box(hw - .06, .33, hw + .03, .36, .44, .82, T.beam); B.box(hw - .06, -.16, hw + .03, .36, .42, .46, T.beam); B.box(hw - .06, -.16, hw + .03, .36, .8, .84, T.beam);
  // ---- 置いてある物 ----
  const uses = [], use = (lx, ly, id) => { const q = B.wp(lx, ly); uses.push({ x: q[0], y: q[1], w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, hut: h }); };
  const solid = (x0, y0, x1, y1) => c.solids.push({ x, y, r: 2.6, o: h, b: [x0, y0, x1, y1] });
  I.box(-hw + .1, hd - .52, -hw + .78, hd - .1, 0, .32, T.hay); I.box(-hw + .82, hd - .5, -hw + 1.4, hd - .1, 0, .3, T.hay); I.box(-hw + .3, hd - .48, -hw + .98, hd - .1, .32, .62, T.hay); solid(-hw, hd - .52, -hw + 1.4, hd); use(-hw + .8, hd - .4, 'l10hay');
  const mx = hw - .42, my = hd - .42; I.cyl(mx, my, .1, 'z', .3, .1, T.stone, T.stone); I.cyl(mx, my, .27, 'z', .26, .065, T.stone, T.stone); I.cyl(mx, my, .345, 'z', .05, .012, T.dark, T.dark, 8); I.bar([mx - .19, my, .33], [mx - .19, my, .5], .018, T.beam); solid(mx - .3, my - .3, mx + .3, my + .3); use(mx, my, 'l10mill');
  I.quad([[-.32, hd - .06, .98], [.42, hd - .06, .98], [.42, hd - .06, .36], [-.32, hd - .06, .36]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.hide, { two: true }); use(.05, hd - .1, 'l10hide');
  // 鋤：左の壁ぎわ
  const px = -hw + .3; I.bar([px, -.75, .3], [px + .06, .2, .16], .028, T.beam); I.bar([px, -.75, .3], [px - .1, -.98, .56], .02, T.beam); I.bar([px, -.75, .3], [px + .14, -.98, .56], .02, T.beam); I.bar([px + .02, -.3, .24], [px + .02, -.12, .02], .03, T.iron);
  I.face([[px + .02, -.3, .2], [px + .02, .04, .02], [px + .2, -.32, .03], [px + .18, -.4, .2]], [0, 0, 1, 0, 1, 1, 0, 1], [px - 1, 0, 0], T.iron, { two: true }); use(px, -.4, 'l10plow');
  // 鍬と鎌：右の壁に立てかけてある
  const gx = hw - .1; h.hoe = []; const n0 = I.Q.length; I.bar([gx - .2, -.62, .02], [gx, -.62, .88], .016, T.beam); I.face([[gx - .02, -.7, .86], [gx - .02, -.54, .86], [gx - .22, -.54, .8], [gx - .22, -.7, .8]], [0, 0, 1, 0, 1, 1, 0, 1], [gx, -.62, 0], T.iron, { two: true }); h.hoe = I.Q.splice(n0); use(gx - .1, -.62, 'l10hoe');
  let sp = [gx, -.36, .52]; I.bar([gx, -.36, .3], sp, .016, T.beam); for (let k = 0; k < 7; k++) { const a = 1.2 - k * .42, e = [gx, sp[1] + Math.cos(a) * .07, sp[2] + Math.sin(a) * .07]; I.bar(sp, e, .011, T.iron); sp = e; } use(gx, -.3, 'l10sickle');
  // 骨：床に散らばる肋骨と、長い骨
  const bx = .05, by = .22; I.bar([bx - .3, by, .03], [bx + .22, by + .06, .03], .02, T.bone); for (let k = 0; k < 6; k++) { const q = bx - .22 + k * .075; for (const s of [-1, 1]) { I.bar([q, by + .02, .04], [q + .02, by + .02 + s * .1, .12 - k * .008], .008, T.bone); I.bar([q + .02, by + .02 + s * .1, .12 - k * .008], [q + .03, by + .02 + s * .15, .03], .008, T.bone); } } I.bar([bx - .1, by - .3, .02], [bx + .2, by - .22, .02], .016, T.bone); I.box(bx + .26, by - .02, bx + .42, by + .11, 0, .1, T.bone); use(bx, by, 'l10bone');
  // 壁の当たり
  solid(-hw, -hd - .02, -.35, -hd + .05); solid(.35, -hd - .02, hw, -hd + .05); solid(-hw, hd - .05, hw, hd); solid(-hw, -hd, -hw + .05, hd); solid(hw - .05, -hd, hw, hd);
  h.q = B.Q; h.inq = I.Q; h.uses = uses; c.huts.push(h); c.uses.push(...uses); c.clears.push({ x, y, r: 2.1 });
  c.items.push({ x, y, r: 2.6, hut: h });
  return h;
}

// ================= 車 =================
function l10Vehicle(c, R, x, y, a, tractor) {
  const T = L10T, o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o), P = tractor ? T.red : R() < .5 ? T.blue : T.red;
  if (tractor) {
    B.box(-.12, -.13, .6, .13, .2, .46, P); B.box(.6, -.12, .64, .12, .2, .44, T.dark); B.box(-.5, -.19, -.1, .19, .2, .26, T.iron); B.box(-.42, -.1, -.22, .1, .36, .41, T.dark); B.box(-.46, -.1, -.42, .1, .36, .58, T.dark); B.bar([-.32, 0, .26], [-.32, 0, .36], .025, T.iron);
    for (const s of [-1, 1]) { B.cyl(-.32, s * .28, .27, 'y', .29, .07, T.dark, T.wheel, 16); B.cyl(.46, s * .2, .13, 'y', .15, .04, T.dark, T.wheel, 12); B.box(-.58, s * .28 - .08, -.1, s * .28 + .08, .58, .61, P); }
    B.bar([.36, .07, .46], [.36, .07, .78], .018, T.iron); B.bar([-.1, 0, .44], [-.2, 0, .58], .012, T.iron); B.cyl(-.2, 0, .59, 'z', .09, .008, T.dark, T.dark, 10);
  } else {
    B.box(-.8, -.32, .8, .32, .1, .31, P); B.box(-.84, -.31, -.8, .31, .12, .19, T.iron); B.box(.8, -.31, .84, .31, .12, .19, T.iron);
    for (const s of [-1, 1]) { B.box(.8, s * .22 - .05, .815, s * .22 + .05, .21, .28, T.bone); for (const q of [-.5, .5]) B.cyl(q, s * .3, .1, 'y', .13, .045, T.dark, T.wheel, 12); }
    const lo = [[-.46, -.3], [.36, -.3], [.36, .3], [-.46, .3]], hi = [[-.3, -.25], [.16, -.25], [.16, .25], [-.3, .25]];
    for (let k = 0; k < 4; k++) { const j = (k + 1) & 3; B.face([[...lo[k], .31], [...lo[j], .31], [...hi[j], .52], [...hi[k], .52]], [0, .999, .999, .999, .999, 0, 0, 0], [0, 0, .3], T.glass); }
    B.flat(-.31, -.26, .17, .26, .525, 1, P);
  }
  c.items.push({ x, y, r: 1, q: B.Q }); c.clears.push({ x, y, r: .75 });
  c.solids.push({ x, y, r: 1.2, o, b: tractor ? [-.6, -.34, .65, .34] : [-.84, -.33, .84, .33] });
  c.uses.push({ x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: tractor ? 'l10tractor' : 'l10car', id: l9Hash(x * 10, y * 10) });
}

// ================= 灰色の塊 =================
function l10Lump(c, R, x, y) {
  const o = { x, y, c: 1, s: 0 }, B = l10Kit(o), N = 14, M = 7, ph = R() * 6, sz = .8 + R() * .3;
  const pt = (i, j) => { const a = i / N * 6.2832, e = j / M * 1.571, r = sz * (1 + .16 * Math.sin(a * 3 + ph) * Math.cos(e) + .12 * Math.sin(a * 5 - ph * 2 + e * 4)); return [Math.cos(a) * Math.cos(e) * r, Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r * 1.05]; };
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const u = i * .36, v = 2 - j * .22; B.face([pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], [u, v, u + .36, v, u + .36, v - .22, u, v - .22], [0, 0, 0], L10T.lump); }
  const st = [], n0 = B.Q.length;
  for (let k = 0; k < 6; k++) {                                              // 穴から流れ出る水
    const i = (k * N / 6 + R() * 1.6) | 0, top = 2 + (R() * 3 | 0), w2 = .1;
    for (let j = top; j > 0; j--) { const a = pt(i, j), b = pt(i, j - 1), an = i / N * 6.2832, tx = -Math.sin(an) * w2, ty = Math.cos(an) * w2, ox = Math.cos(an) * .05, oy = Math.sin(an) * .05, z = j * .4; B.face([[a[0] + ox - tx, a[1] + oy - ty, a[2] + .02], [a[0] + ox + tx, a[1] + oy + ty, a[2] + .02], [b[0] + ox + tx, b[1] + oy + ty, b[2]], [b[0] + ox - tx, b[1] + oy - ty, b[2]]], [0, -z, .999, -z, .999, -z + .4, 0, -z + .4], [0, 0, 0], L10T.stream, { two: true }); }
  }
  for (const q of B.Q.slice(n0)) st.push({ q, U: q.U.slice() });
  for (let i = 0; i < 12; i += 2) { const A = [i, i + 1, i + 2].map(k => k / 12 * 6.2832), r = a => 1.5 + .14 * Math.sin(a * 3 + ph); B.quad([[0, 0, .012], ...A.map(a => [Math.cos(a) * r(a), Math.sin(a) * r(a), .012])], [0, 0, ...A.flatMap(a => [Math.cos(a) * 1.5, Math.sin(a) * 1.5])], [0, 0, 1], L10T.pool, { col: [200, 200, 200] }); }
  c.items.push({ x, y, r: 1.6, q: B.Q, st }); c.clears.push({ x, y, r: 1.5 }); c.lumps.push({ x, y });
  c.solids.push({ x, y, r: 1.4, o, b: [-sz * .85, -sz * .85, sz * .85, sz * .85] });
  c.uses.push({ x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'l10lump' });
}

// ================= 区画 =================
function l10Chunk(w, cx, cy) {
  const { S, C0 } = L10, ox = cx * S, oy = cy * S, R = mulberry32((l9Hash(w.seed, cx, cy, 10) * 1e9) | 0);
  const c = { cx, cy, items: [], solids: [], uses: [], clears: [], huts: [], lumps: [] }, T = L10T, first = cx === C0 && cy === C0;
  const roll = first ? 0 : cx === C0 - 1 && cy === C0 ? .2 : R();
  if (roll < .3) {
    let x = 0, y = 0, k = 0;
    do {
      if (first) { const a = R() * 6.28, d = 7.5 + R() * 2.5; x = w.spawn.x + Math.cos(a) * d; y = w.spawn.y + Math.sin(a) * d; }   // 最初の小屋は、着いた所から見える距離に必ず置く
      else { x = ox + S / 2 + (R() - .5) * 12; y = oy + S / 2 + (R() - .5) * 12; }
      k++;
    } while (k < (first ? 300 : 12) && l10RoadD(w, x, y) < 4.2);
    if (l10RoadD(w, x, y) > 4) {
      if (roll < .17) {
        const a = first ? Math.atan2(w.spawn.y - y, w.spawn.x - x) + .5 : R() * 6.28;
        const h = l10Hut(c, R, x, y, Math.cos(a), Math.sin(a));
        if (first || R() < .65) { const s = R() < .5 ? 1 : -1, q = l10Kit(h).wp(s * (h.hw + 1.5), -.3 + R() * .8); if (Math.hypot(q[0] - w.spawn.x, q[1] - w.spawn.y) > 2.5) l10Vehicle(c, R, q[0], q[1], a + (R() - .5) * 1.4, R() < .55); }
      } else if (roll < .25) l10Lump(c, R, x, y);
      else l10Vehicle(c, R, x, y, R() * 6.28, R() < .5);
    }
  }
  // 柵：区画の辺に沿って。ところどころ倒れて無くなっている
  for (const v of [false, true]) {
    if (l9Hash(w.seed, cx, cy, v ? 31 : 32) > .3) continue;
    for (let s = 0; s < 6; s++) {
      const a = s * 4, mx = ox + (v ? 0 : a + 2), my = oy + (v ? a + 2 : 0);
      if (R() < .22 || l10RoadD(w, mx, my) < 3 || Math.hypot(mx - w.spawn.x, my - w.spawn.y) < 4) continue;
      const o = { x: ox + (v ? 0 : a), y: oy + (v ? a : 0), c: v ? 0 : 1, s: v ? 1 : 0 }, B = l10Kit(o);
      for (const p of [0, 1.33, 2.67, 4]) { const t = (R() - .5) * .06; B.bar([p, 0, 0], [p + t, t, .5 + R() * .05], .035, T.beam); }
      for (const z of [.2, .4]) B.bar([0, .045, z + (R() - .5) * .04], [4, .045, z + (R() - .5) * .06], .02, T.beam);
      c.items.push({ x: mx, y: my, r: 2.1, q: B.Q }); c.solids.push({ x: mx, y: my, r: 2.4, o, b: [0, -.04, 4, .06] });
    }
  }
  return c;
}
// まわりの区画をそろえる
function l10Stream(w) {
  const { S } = L10, cx = Math.floor(cam.x / S), cy = Math.floor(cam.y / S);
  if (w.ccx === cx && w.ccy === cy) return;
  w.ccx = cx; w.ccy = cy;
  for (const [k, c] of w.chunks) if (Math.max(Math.abs(c.cx - cx), Math.abs(c.cy - cy)) > 2) w.chunks.delete(k);
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = (cx + i) + ',' + (cy + j); if (!w.chunks.has(k)) w.chunks.set(k, l10Chunk(w, cx + i, cy + j)); }
  l10Gather(w);
}
function l10Gather(w) { const cs = [...w.chunks.values()]; w.clears = cs.flatMap(c => c.clears); if (w.hole) w.clears.push(w.hole); const keep = w.sprites.filter(s => !s.use); w.sprites.length = 0; w.sprites.push(...keep, ...cs.flatMap(c => c.uses)); }
function l10HutAt(w, x, y) { for (const c of w.chunks.values()) for (const h of c.huts) { const q = l9Loc(h, x, y); if (Math.abs(q[0]) < h.hw && Math.abs(q[1]) < h.hd) return h; } return null; }
function l10Blocked(w, x, y) {
  const r = .17;
  for (const c of w.chunks.values()) for (const s of c.solids) { if ((s.x - x) ** 2 + (s.y - y) ** 2 > s.r * s.r) continue; const q = l9Loc(s.o, x, y); if (q[0] > s.b[0] - r && q[0] < s.b[2] + r && q[1] > s.b[1] - r && q[1] < s.b[3] + r) return true; }
  return false;
}
// Level 11 の街並み：草原の中に、突然現れる。(x, y) から (nx, ny) の向きへ通りが続く
function l10City(x, y, a) {
  const T = L10T, o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o), R = mulberry32(1111);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) { const u = i * 4.4 + R(), v = s * (2.6 + k * 4.4), d = s * (3.4 + R() * .5), H = 4 + R() * 8 + k * 4; B.box(u, Math.min(v, v + d), u + 3.4 + R() * .6, Math.max(v, v + d), 0, H, T.tower, { col: [[200, 200, 200], [186, 176, 166], [170, 182, 194]][(R() * 3) | 0] }); }
  B.flat(-1.5, -2.4, 24, 2.4, .012, 1, T.stone); B.flat(-1.5, -1.5, 24, 1.5, .016, 1, T.road);
  return { x, y, a, q: B.Q };
}

function buildLevel10(seed) {
  const { S, C0, PA, PB } = L10, MW = C0 * 2 * S, R = mulberry32(seed), sx = C0 * S + 12, sy = C0 * S + 12;
  const w = { name: 'level10', open: true, MW, MH: MW, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .062, eye: .6, fog: [190, 198, 203], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0),
    seed, field: true, chunks: new Map(), clears: [], phA: R() * 6, phB: R() * 6, spawn: { x: sx, y: sy, a: 0 }, tor: null, angel: null, city: null, hole: null };
  w.offA = (sy + 8 - l10Wob(sx, w.phA)) % PA; w.offB = (sx + 70 - l10Wob(sy, w.phB)) % PB;   // 着いた所の近くに農道が 1 本
  w.sampleFn = () => .9; w.blockFn = (x, y) => l10Blocked(w, x, y);
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) w.chunks.set((C0 + i) + ',' + (C0 + j), l10Chunk(w, C0 + i, C0 + j));
  w.ccx = w.ccy = C0; l10Gather(w);
  const h = w.chunks.get(C0 + ',' + C0).huts[0]; if (h) w.spawn.a = Math.atan2(h.y - sy, h.x - sx) + .35;   // 霧の向こうに、小屋の影が見える向き
  return w;
}
