// ---------- Level 14（Bloodstained Forest：血に染まった森）の地形 ----------
// ・果てしなく続く暗赤色の森。24 マス四方の区画に分け、近くの分だけ作る（種から決まるので、戻れば同じ物がある）
// ・5×5 区画をひとまとまりにして、その中に滝・星空・出口などを 1 つずつ散らす（L14_KINDS）。どの向きへ歩いても、いつかは全部に出会える
// ・立体を組み立てる道具（l10Kit）は Level 10、面の描き方（sbQuads）は Level 9 と共用。木は forest.js で円柱として描く
const L14 = { S: 24, C0: 200, G: 2.25, MOON: 2.2 };          // 区画の大きさ / 最初の区画の番号 / 木の間隔 / 月の方角
const L14_KINDS = ['fall', 'stars', 'yellow', 'sword', 'glitch', 'mall', 'arrow', 'climb', 'climb', 'howl', 'buried', 'buried', 'bones', 'pack', 'pack', 'pack', 'note', 'note', 'note', 'note', 'thin', '', '', ''];
function l14Light(x, y, z, nx, ny, nz) {                      // 紫の空と、月の光
  const m = Math.max(0, nx * Math.cos(L14.MOON) * .8 + ny * Math.sin(L14.MOON) * .8 + nz * .6), a = .26 + .12 * nz;
  l9Out[0] = a * 1.08 + m * .34; l9Out[1] = a * .8 + m * .36; l9Out[2] = a * 1.2 + m * .52;
}
const l14Use = (c, x, y, use, more) => { const s = { x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use, ...more }; c.uses.push(s); return s; };
// 出口になる物の行き先。まだ無い階層のものは出さない
const L14_NEED = { yellow: 'Level -25η', sword: 'Level -14η', arrow: 'Level -2' };
// その区画に何があるか
function l14Kind(w, cx, cy) {
  const bx = Math.floor((cx - L14.C0 + 2) / 5), by = Math.floor((cy - L14.C0 + 2) / 5), i = (cy - L14.C0 + 2 - by * 5) * 5 + cx - L14.C0 + 2 - bx * 5;
  if (i === 12) return bx || by ? '' : 'start';
  const key = bx + ',' + by; let a = w.blocks.get(key);
  if (!a) {
    const R = mulberry32((l9Hash(w.seed, bx, by, 14) * 1e9) | 0); a = L14_KINDS.slice();
    for (let k = a.length - 1; k > 0; k--) { const j = (R() * (k + 1)) | 0; [a[k], a[j]] = [a[j], a[k]]; }
    if (!bx && !by) { const near = [6, 7, 8, 11, 12, 15, 16, 17], j = near[(R() * 8) | 0], k = a.indexOf('pack'); [a[k], a[j]] = [a[j], a[k]]; }   // 最初の区画の隣には、必ず荷物がある
    w.blocks.set(key, a);
  }
  const k = a[i > 12 ? i - 1 : i]; return L14_NEED[k] && !l20Has(L14_NEED[k]) ? '' : k;
}
function l14Tree(c, x, y, r, R, more) {
  const t = { x, y, r, lx: (R() - .5) * .07, ly: (R() - .5) * .07, b: (R() - .5) * .16, p: R() * 6.28, hz: 9 + R() * 4, cr: (R() * 5) | 0, cz: 1.7 + R() * 1.7, ch: 5.4 + R() * 2.4, u: R(), k: .72 + R() * .5, ...more };
  c.trees.push(t); return t;
}

// なだらかな盛り上がり（土の山・頭の骨）。(x, y)：中心 / rx・ry：広さ / h：高さ / j：でこぼこ
function l14Dome(B, x, y, rx, ry, h, tex, j, opt = {}) {
  const N = 10, M = 4, P = (i, k) => { const a = i % N / N * 6.283, t = k / M * 1.571, q = 1 + (l9Hash(i % N, k, x * 99) - .5) * j * 4; return [x + Math.cos(a) * Math.cos(t) * rx * q, y + Math.sin(a) * Math.cos(t) * ry * q, Math.sin(t) * h * (k === M ? 1 : q)]; };
  for (let k = 0; k < M; k++) for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283, t = (k + .5) / M * 1.571, n = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), Math.sin(t)]; B.quad([P(i, k), P(i + 1, k), P(i + 1, k + 1), P(i, k + 1)], [i / 4, -k / 4, (i + 1) / 4, -k / 4, (i + 1) / 4, -(k + 1) / 4, i / 4, -(k + 1) / 4], n, tex, { ...opt, two: true }); }
}

// ================= 目印になる場所 =================
const L14_MAKE = {
  // 着いた所：注意書きの貼られた木が 1 本
  start(c, R, x, y, w) { const s = w.spawn; const t = l14Tree(c, s.x + 2.6, s.y + .55, .15, R, { note: { a: Math.PI, id: 0 } }); l14Use(c, t.x, t.y, 'l14note', { note: 0 }); c.clears.push({ x: s.x + 1.2, y: s.y + .2, r: 2 }); },
  // 滝：暗い赤の水が、岩壁から落ち続けている
  fall(c, R, x, y) {
    const a = R() * 6.28, o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, l14Light), T = L14T, N = 12, M = 6, HW = 6, H0 = 4.6;
    const pt = (i, j) => { const u = i / N * 2 - 1, v = j / M, gap = Math.abs(u) < .2 ? .34 : 0; return [u * HW + (l9Hash(i, j, 5, x) - .5) * .5, (u * u * 1.6 - (1 - v) * .75 + (l9Hash(i, j, 6, x) - .5) * .8 + gap), v * (H0 - u * u * 1.9 + (l9Hash(i, 7, x) - .5) * .9)]; };
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) B.face([pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], [i, -j * .8, i + 1, -j * .8, i + 1, -j * .8 - .8, i, -j * .8 - .8], [0, 40, 1], T.rock, { two: true });
    for (let i = 0; i < N; i++) { const p = pt(i, M), q = pt(i + 1, M); B.quad([p, q, [q[0], q[1] + 4, q[2] * .5], [p[0], p[1] + 4, p[2] * .5]], [i, 0, i + 1, 0, i + 1, 4, i, 4], [0, 0, 1], T.leaf, { two: true }); }
    const n0 = B.Q.length, st = [];
    for (let k = 0; k < 9; k++) {                                          // 太さも勢いも違う、何本もの筋
      const u = -1.15 + k * .25 + (l9Hash(k, x, 1) - .5) * .1, q = u + .2 + l9Hash(k, x, 2) * .2, o = .1 + l9Hash(k, x, 3) * .3, f = i => -.42 - o - .55 * Math.sqrt(i / 5), z = i => 4.35 * (1 - (i / 5) ** 2) + .02, e = .6 + l9Hash(k, x, 4) * .4, w = .06 * l9Hash(k, x, 8);
      for (let j = 0; j < 5; j++) B.quad([[u - w * j, f(j), z(j)], [q + w * j, f(j), z(j)], [q + w * (j + 1), f(j + 1), z(j + 1)], [u - w * (j + 1), f(j + 1), z(j + 1)]], [k * .37, -z(j) * .35, k * .37 + q - u, -z(j) * .35, k * .37 + q - u, -z(j + 1) * .35, k * .37, -z(j + 1) * .35], [0, -1, 0], T.fall, { two: true, emit: [e, e, e * 1.2] });
    }
    for (const q of B.Q.slice(n0)) st.push({ q, U: q.U.slice() });
    c.items.push({ x, y, r: 6.6, q: B.Q, st });
    const p = B.wp(0, -2.6); c.pools.push({ x: p[0], y: p[1], r: 2.7, k: 'blood', w: .16 }); c.src.push({ x: p[0], y: p[1], k: 'fall', a });
    c.solids.push({ x, y, r: 8, o, b: [-HW - .3, -.55, HW + .3, 4.6] }); c.solids.push({ x, y, r: 4, o, b: [-1.3, -1.3, 1.3, 0] });
    c.clears.push({ x: p[0], y: p[1], r: 3.6 }, { x, y, r: 3 }); c.rects.push({ o, b: [-HW - .7, -1.6, HW + .7, 5] });
    const q = B.wp(0, -2.2); l14Use(c, q[0], q[1], 'l14fall');
  },
  // 地面の薄い所：落ち葉の下から、昼の光と緑が透けている（落ちると Level Fantasy）
  thin(c, R, x, y) { c.pools.push({ x, y, r: 1.7, k: 'thin', w: .22 }); c.clears.push({ x, y, r: 2.6 }); },
  // 星空：地面が抜け落ちたように、足もとに星が広がっている
  stars(c, R, x, y) { c.pools.push({ x, y, r: 5, k: 'stars', w: .12 }); c.src.push({ x, y, k: 'stars' }); c.clears.push({ x, y, r: 5.7 }); },
  // 不自然に黄色い所と、大穴
  yellow(c, R, x, y) {
    c.pools.push({ x, y, r: 6.5, k: 'yellow', w: .1 }, { x, y, r: 1.15, k: 'hole', w: .1 }); c.clears.push({ x, y, r: 2.4 }); c.yellow.push({ x, y, r: 6 });
  },
  // 地面に突き立てられた、炎を帯びる剣
  sword(c, R, x, y) {
    const a = R() * 6.28, o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, l14Light), T = L14T, e = [1.5, 1.05, .62], g = z => [.05 * z];
    for (const s of [-1, 1]) { B.quad([[g(.04)[0] - .035, 0, .04], [g(.04)[0], s * .012, .04], [g(.74)[0], s * .012, .74], [g(.74)[0] - .045, 0, .74]], [0, 0, .1, 0, .1, .7, 0, .7], [0, s, 0], T.steel, { two: true, emit: e }); B.quad([[g(.04)[0], s * .012, .04], [g(.04)[0] + .035, 0, .04], [g(.74)[0] + .045, 0, .74], [g(.74)[0], s * .012, .74]], [.1, 0, .2, 0, .2, .7, .1, .7], [0, s, 0], T.steel, { two: true, emit: e.map(v => v * .8) }); }
    B.bar([-.12, 0, .75], [.2, 0, .74], .02, T.gold, { emit: [1.3, .95, .6] }); B.bar([.038, 0, .76], [.05, 0, .96], .014, T.cloth, { emit: [.8, .5, .4] }); B.box(.022, -.03, .082, .03, .95, 1.01, T.gold, { emit: [1.3, .95, .6] });
    c.items.push({ x, y, r: .5, q: B.Q }); c.fires.push({ x, y }); c.pools.push({ x, y, r: 4.6, k: 'glow', w: 0 }); c.clears.push({ x, y, r: 1.5 }); c.solids.push({ x, y, r: 1, o, b: [-.02, -.02, .08, .02] }); l14Use(c, x, y, 'l14sword');
  },
  // 映像の乱れている木
  glitch(c, R, x, y) { l14Tree(c, x, y, .17, R, { glitch: true }); l14Use(c, x, y, 'l14glitch', { hits: 0 }); c.clears.push({ x, y, r: 1.3 }); },
  // 森の中のショッピングモール
  mall(c, R, x, y) {
    const a = R() * 6.28, o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, l14Light), T = L14T, W2 = 6.4, D = 3.4, H1 = 2.5;
    B.wall(false, -D, -W2, W2, 0, H1, [0, -1, 0], T.conc, { step: 1.6, holes: [{ a: -3.9, w: 3, z0: .12, z1: 1.15 }, { a: 0, w: 1.9, z0: 0, z1: 1.2 }, { a: 3.9, w: 3, z0: .12, z1: 1.15 }] });
    B.wall(false, D, -W2, W2, 0, H1, [0, 1, 0], T.conc, { step: 1.6 }); B.wall(true, -W2, -D, D, 0, H1, [-1, 0, 0], T.conc, { step: 1.7 }); B.wall(true, W2, -D, D, 0, H1, [1, 0, 0], T.conc, { step: 1.7 });
    B.flat(-W2, -D, 0, D, H1, 1, T.leaf); B.flat(0, -D, W2, D, H1, 1, T.leaf);
    const lit = { emit: [1.25, 1.15, .82], step: 1.6 };
    for (const s of [-3.9, 3.9]) B.wall(false, -D + .06, s - 1.5, s + 1.5, .12, 1.15, [0, -1, 0], T.glass, lit);
    B.wall(false, -D + .1, -.95, .95, 0, 1.2, [0, -1, 0], T.glass, { emit: [1.5, 1.4, 1], step: .95 });
    B.box(-1.6, -D - .7, 1.6, -D, 1.24, 1.34, T.conc); B.box(-1.56, -D - .66, -1.46, -D - .56, 0, 1.24, T.conc); B.box(1.46, -D - .66, 1.56, -D - .56, 0, 1.24, T.conc);
    const n0 = B.Q.length; B.box(-2, -D - .08, 2, -D - .02, 1.55, 2.25, T.sign, { fit: true, flip: true, emit: [1.5, 1.35, 1.1] }); const sign = B.Q.slice(n0);
    c.items.push({ x, y, r: 7.6, q: B.Q, sign }); c.solids.push({ x, y, r: 8, o, b: [-W2, -D, W2, D] }); c.rects.push({ o, b: [-W2 - .6, -D - 2.2, W2 + .6, D + .6] });
    for (const s of [-1.51, 1.51]) c.solids.push({ x, y, r: 6, o, b: [s - .05, -D - .66, s + .05, -D - .56] });
    const p = B.wp(0, -D - .1); l14Use(c, p[0], p[1], 'l14mall'); const q = B.wp(0, -D - 1.2); c.pools.push({ x: q[0], y: q[1], r: 3.4, k: 'pale', w: 0 });
  },
  // 矢印の落書き：木から木へ。順番にたどると Level -2 への下り口
  arrow(c, R, x, y) {
    const P = [[-9.5, -8.5], [-3, -9.3], [3.2, -7], [8.4, -2.2], [3.6, 2.2], [-2.6, .6], [-7.6, 4.4], [-2.4, 8.8]], m = R() < .5 ? 1 : -1, T = P.map(p => ({ x: x + p[0] * m, y: y + p[1] })), list = [];
    T.forEach((p, i) => {
      const prev = T[i - 1] || { x: p.x - (T[1].x - p.x), y: p.y - 3 }, nx = T[i + 1], n = Math.atan2(prev.y - p.y, prev.x - p.x), d = nx ? Math.atan2(nx.y - p.y, nx.x - p.x) : 0;
      list.push(l14Tree(c, p.x, p.y, .23, R, { lx: 0, ly: 0, b: 0, arrow: { a: n, r: nx ? Math.cos(d - n + Math.PI / 2) : 0, u: nx ? -Math.cos(d - n) : -1, i } })); c.clears.push({ x: p.x, y: p.y, r: 1.3 });
      if (nx) for (const k of [.33, .66]) c.clears.push({ x: p.x + (nx.x - p.x) * k, y: p.y + (nx.y - p.y) * k, r: 1.05 });
    });
    c.arrows = list;
  },
  // 登れる木：低い枝が、はしごのように出ている
  climb(c, R, x, y) {
    const t = l14Tree(c, x, y, .24, R, { lx: 0, ly: 0, b: 0, cz: 2.4 }), B = l10Kit({ x, y, c: 1, s: 0 }, l14Light), a0 = R() * 6.28;
    for (let k = 0; k < 7; k++) { const a = a0 + (k % 2 ? 1 : -1) * (.5 + R() * .3), z = .35 + k * .36, L = .62 + R() * .3; B.bar([0, 0, z], [Math.cos(a) * L, Math.sin(a) * L, z + .1], .035, L14T.bark); if (k > 1) B.bar([Math.cos(a) * L, Math.sin(a) * L, z + .1], [Math.cos(a + .3) * L * 1.8, Math.sin(a + .3) * L * 1.8, z + .4], .016, L14T.bark); }
    c.items.push({ x, y, r: 1.4, q: B.Q }); c.clears.push({ x, y, r: 1.9 }); l14Use(c, x, y, 'l14climb', { a: a0, t });
  },
  // 月に向かって吠え続けるもの / 土に潜ろうとしたまま動かないもの / 骨：どれも襲ってこない
  howl(c, R, x, y) { c.cards.push({ x, y, h: 1.05, w: .9, tex: L14B.howl, moon: true, k: .62 }); c.howls.push({ x, y }); c.clears.push({ x, y, r: 2.4 }); c.circ.push({ x, y, r: .3 }); l14Use(c, x, y, 'l14howl'); },
  // 盛り上がった土の中へ、頭から潜ったまま動かない人（足だけが見える。脚を曲げた形にはしない：虫に見えるため）
  buried(c, R, x, y) {
    const a = R() * 6.28, B = l10Kit({ x, y, c: Math.cos(a), s: Math.sin(a) }, l14Light), T = L14T;
    l14Dome(B, .3, 0, .62, .46, .27, T.soil, .08);
    for (const s of [-1, 1]) { B.bar([.1, s * .07, .1], [-.42, s * .1, .075], .062, T.denim); B.bar([-.42, s * .1, .075], [-.8, s * .13, .055], .05, T.denim); B.box(-.93, s * .14 - .045, -.8, s * .14 + .045, 0, .15, T.bark, { col: [230, 230, 230] }); }
    c.items.push({ x, y, r: 1, q: B.Q }); c.clears.push({ x, y, r: 1.7 }); const p = B.wp(.3, 0), q = B.wp(-.3, 0); c.circ.push({ x: p[0], y: p[1], r: .42 }, { x: q[0], y: q[1], r: .2 }); l14Use(c, x, y, 'l14buried');
  },
  // 落ち葉に沈んだ、あばら骨と頭の骨
  bones(c, R, x, y) {
    const a = R() * 6.28, B = l10Kit({ x, y, c: Math.cos(a), s: Math.sin(a) }, l14Light), T = L14T, e = { col: [250, 250, 250] };
    B.bar([-.42, 0, .03], [.4, .03, .04], .02, T.bone, e);
    for (let k = 0; k < 7; k++) { const q = -.3 + k * .095, r = .17 - Math.abs(k - 3) * .018; for (const s of [-1, 1]) { const P = [0, 1, 2, 3].map(i => { const t = i / 3 * 2.3; return [q + i * .012, s * Math.sin(t) * r, .03 + (1 - Math.cos(t)) * r * .72]; }); for (let i = 0; i < 3; i++) B.bar(P[i], P[i + 1], .008, T.bone, e); } }
    l14Dome(B, .6, .05, .1, .08, .15, T.bone, 0, e); B.box(.68, .02, .705, .045, .06, .09, T.soil, { col: [30, 20, 20] }); B.box(.68, .065, .705, .09, .06, .09, T.soil, { col: [30, 20, 20] });
    B.bar([-.5, .2, .02], [-.95, .3, .02], .016, T.bone, e); B.bar([-.5, -.16, .02], [-.98, -.12, .02], .016, T.bone, e);
    c.items.push({ x, y, r: 1.1, q: B.Q }); c.clears.push({ x, y, r: 1.5 }); l14Use(c, x, y, 'l14bones');
  },
  // 置き去りの荷物：アーモンドウォーター
  pack(c, R, x, y) {
    const a = R() * 6.28, B = l10Kit({ x, y, c: Math.cos(a), s: Math.sin(a) }, l14Light), T = L14T; B.box(-.16, -.1, .16, .1, 0, .36, T.cloth); B.box(-.13, -.16, .13, -.1, .04, .2, T.cloth, { col: [170, 170, 170] }); B.box(-.16, -.11, .16, .11, .36, .4, T.cloth, { col: [230, 230, 230] }); B.box(.24, -.03, .3, .03, 0, .18, T.steel, { col: [230, 230, 240] });
    c.items.push({ x, y, r: .5, q: B.Q }); c.clears.push({ x, y, r: 1.1 }); c.circ.push({ x, y, r: .12 }); l14Use(c, x, y, 'l14pack', { key: 'p' + c.cx + ',' + c.cy });
  },
  note(c, R, x, y) { const a = R() * 6.28, id = 1 + ((R() * 8) | 0), t = l14Tree(c, x, y, .16, R, { lx: 0, ly: 0, b: 0, note: { a, id } }); l14Use(c, t.x, t.y, 'l14note', { note: id }); c.clears.push({ x, y, r: 1.2 }, { x: x + Math.cos(a) * 1.6, y: y + Math.sin(a) * 1.6, r: 1.1 }); },
};

// ================= 区画 =================
function l14Chunk(w, cx, cy) {
  const { S, G } = L14, ox = cx * S, oy = cy * S, R = mulberry32((l9Hash(w.seed, cx, cy, 141) * 1e9) | 0), kind = l14Kind(w, cx, cy);
  const c = { cx, cy, kind, trees: [], items: [], cards: [], solids: [], circ: [], uses: [], clears: [], rects: [], pools: [], src: [], fires: [], howls: [], yellow: [] };
  const x = ox + S / 2 + (R() - .5) * 3, y = oy + S / 2 + (R() - .5) * 3; c.fx = x; c.fy = y;
  if (kind) L14_MAKE[kind](c, R, x, y, w);
  const n = Math.floor(S / G), g = S / n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const px = ox + (i + .12 + R() * .76) * g, py = oy + (j + .12 + R() * .76) * g, big = R(), skip = R() < .17;
    if (skip || c.clears.some(q => (q.x - px) ** 2 + (q.y - py) ** 2 < q.r * q.r) || c.rects.some(q => { const l = l9Loc(q.o, px, py); return l[0] > q.b[0] && l[0] < q.b[2] && l[1] > q.b[1] && l[1] < q.b[3]; })) continue;
    const t = l14Tree(c, px, py, .055 + big * big * .13, R);
    for (const q of c.yellow) { const d = Math.hypot(q.x - px, q.y - py); if (d < q.r) t.yel = Math.min(1, (q.r - d) / 2.5); }
    for (const q of c.fires) { const d = Math.hypot(q.x - px, q.y - py); if (d < 7) { t.fa = Math.atan2(q.y - py, q.x - px); t.fk = 1.5 / (1 + d * d * .16); } }
  }
  return c;
}
// まわりの区画をそろえる
function l14Stream(w) {
  const { S } = L14, cx = Math.floor(cam.x / S), cy = Math.floor(cam.y / S);
  if (w.ccx === cx && w.ccy === cy) return;
  w.ccx = cx; w.ccy = cy;
  for (const [k, c] of w.chunks) if (Math.max(Math.abs(c.cx - cx), Math.abs(c.cy - cy)) > 2) w.chunks.delete(k);
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = (cx + i) + ',' + (cy + j); if (!w.chunks.has(k)) w.chunks.set(k, l14Chunk(w, cx + i, cy + j)); }
  l14Gather(w);
}
function l14Gather(w) {
  const cs = [...w.chunks.values()], keep = w.sprites.filter(s => !s.use), all = k => cs.flatMap(c => c[k]);
  w.pools = all('pools'); w.src = all('src'); w.howls = all('howls'); w.fires = all('fires'); w.bare = [...all('clears')];
  w.sprites.length = 0; w.sprites.push(...keep, ...all('uses').filter(s => !(s.key && l14 && l14.took[s.key])));   // 調べ終えた荷物は除く
}
function l14Blocked(w, x, y) {
  const r = .16;
  for (const c of w.chunks.values()) {
    if (x < c.cx * L14.S - 2 || y < c.cy * L14.S - 2 || x > (c.cx + 1) * L14.S + 2 || y > (c.cy + 1) * L14.S + 2) continue;
    for (const t of c.trees) { const q = t.r + r; if ((t.x - x) ** 2 + (t.y - y) ** 2 < q * q) return true; }
    for (const t of c.circ) { const q = t.r + r; if ((t.x - x) ** 2 + (t.y - y) ** 2 < q * q) return true; }
    for (const s of c.solids) { if ((s.x - x) ** 2 + (s.y - y) ** 2 > s.r * s.r) continue; const q = l9Loc(s.o, x, y); if (q[0] > s.b[0] - r && q[0] < s.b[2] + r && q[1] > s.b[1] - r && q[1] < s.b[3] + r) return true; }
  }
  return false;
}
function buildLevel14(seed) {
  const { S, C0 } = L14, MW = C0 * 2 * S, sx = C0 * S + 12, sy = C0 * S + 12;
  const w = { name: 'level14', open: true, forest: true, MW, MH: MW, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .075, eye: .62, fog: [112, 42, 88], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0),
    seed, chunks: new Map(), blocks: new Map(), pools: [], src: [], howls: [], fires: [], bare: [], t: 0, starK: 0, spawn: { x: sx, y: sy, a: .1 } };
  w.sampleFn = () => .55; w.blockFn = (x, y) => l14Blocked(w, x, y);
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) w.chunks.set((C0 + i) + ',' + (C0 + j), l14Chunk(w, C0 + i, C0 + j));
  w.ccx = w.ccy = C0; l14Gather(w);
  return w;
}
