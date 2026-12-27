// ---------- Level 4η（プレイルーム）の地形 ----------
// ・部屋は 6 × 6 の区画（L4N.PIT マスおき）に 1 つずつ、離して置く。となり合う区画の部屋どうしが、つながっているわけではない
// ・扉でつながる相手は、来たときに決まって、もう変わらない（edges）。扉を開けると、相手の部屋の「中身」を扉の向こう側へ運んできて並べる（l4nMount）。
//   敷居をまたいだら、自分と 2 つの部屋をまとめて相手の区画へ移す。見た目は何も変わらないので、継ぎ目なく歩ける。
//   場所の数字はいつも「今いる部屋の区画」のものなので、マルチプレイでも、同じ部屋にいる人は同じ場所に見える
// ・部屋の中の位置は、左上を 0,0 とした数で書く。壁は外側の 1 マス。扉の所は壁に 1 マスの口が開き、相手の部屋の口とつながる
const L4N = { PIT: 36, M: 28, N: 6, LR: 4, EYE: .56, DH: .9, OPP: [1, 0, 3, 2], DV: [[0, -1], [0, 1], [-1, 0], [1, 0]] };   // 辺：0 北・1 南・2 西・3 東
const L4N_NAME = { car: '乗り物のような部屋', lilac: '薄紫の部屋', gym: '風船の体育館', ball: 'ボールプール', blocks: '積み木の部屋', books: '絵本の部屋', mats: 'マットの部屋', slide: 'すべり台の部屋', hall: '廊下', kitchen: 'おままごとの部屋', music: '音の部屋', paint: 'お絵かきの部屋', nap: 'おひるねの部屋', soft: 'やわらかい迷路', train: '線路のおもちゃの部屋', dark: '暗い通路', ladder: 'ものおき' };

function buildLevel4n(seed) {
  const T = l4nTex(), R = mulberry32(seed + 404), pk = a => a[(R() * a.length) | 0], ri = (a, b) => a + ((R() * (b - a + 1)) | 0), CK = Object.keys(L4N_COL), shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const { PIT, M, N, LR } = L4N, MW = N * PIT + M * 2, rooms = [];
  const room = (type, w, h, o, make) => {
    const K = l20Kit(), r = Object.assign({ id: rooms.length, type, w, h, H: 1, wall: 0, floor: 0, amb: .5, lamps: [], sides: {}, doors: [], balloons: [], fl: null }, o); r.boxes = K.boxes; r.sprites = K.sprites; r.K = K;
    r.ox = M + (r.id % N) * PIT + ((PIT - w) >> 1) - 4; r.oy = M + ((r.id / N) | 0) * PIT + ((PIT - h) >> 1) - 4; rooms.push(r); make(r, K.BOX, K.use); return r;
  };
  // ---- よく使う物 ----
  const V = (B, x0, y0, x1, y1, z0, z1, c, o) => B(x0, y0, x1, y1, z0, z1, { tex: T.vinyl[c], fit: true, solid: z0 < .3, ...o });
  // 壁に沿って、クッションの板を並べる。side の壁の a〜b
  const pad = (r, side, a, b, cols, h = .5, th = .13) => { let k = 0; for (let p = a; p < b - .05; k++) { const e = Math.min(b, p + 1), c = Array.isArray(cols) ? cols[k % cols.length] : cols; if (side < 2) V(r.K.BOX, p, side ? r.h - th : 0, e, side ? r.h : th, 0, h, c); else V(r.K.BOX, side === 3 ? r.w - th : 0, p, side === 3 ? r.w : th, e, 0, h, c); p = e; } };
  const tube = (r, x0, y0, x1, y1, p = .5) => { const z = r.H; r.K.BOX(x0 - .05, y0 - .05, x1 + .05, y1 + .05, z - .03, z, { tex: T.white, L: .9, far: 40 }); r.K.BOX(x0, y0, x1, y1, z - .055, z - .03, { col: [255, 255, 246], emit: 1.25, far: 40 }); const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.6)); for (let k = 0; k < n; k++) r.lamps.push([x0 + (x1 - x0) * (k + .5) / n, y0 + (y1 - y0) * (k + .5) / n, p, 4.2]); };
  const tubes = (r, p) => { for (let x = 1.6; x < r.w; x += 2.6) tube(r, x - .06, 1, x + .06, Math.min(r.h - 1, 2.2 + r.h * .3), p); };
  const poster = (r, side, a, z, tex, w = .4, h = .4) => { const o = { tex, fit: true, far: 18 }, B = r.K.BOX; if (side === 0) B(a, 0, a + w, .012, z, z + h, o); if (side === 1) B(a, r.h - .012, a + w, r.h, z, z + h, o); if (side === 2) B(0, a, .012, a + w, z, z + h, o); if (side === 3) B(r.w - .012, a, r.w, a + w, z, z + h, o); };
  // 丸みのある塊（輪切りを重ねる）
  const blob = (B, x, y, z, rx, ry, h, col, n = 5, o) => { for (let k = 0; k < n; k++) { const q = Math.sqrt(Math.max(.08, 1 - ((k + .5) / n * 2 - 1) ** 2)); B(x - rx * q, y - ry * q, x + rx * q, y + ry * q, z + h * k / n, z + h * (k + 1) / n, { tex: l61ClothTex, col, ts: 256, far: 13, ...o }); } };
  const F4 = d => [d === 2 ? -1 : d === 3 ? 1 : 0, d === 0 ? -1 : d === 1 ? 1 : 0];
  // 動物のぬいぐるみ：くま・うさぎ・かめ・いるか・ぞう
  const plush = (r, x, y, z, d, kind, s = 1) => {
    const B = r.K.BOX, [fx, fy] = F4(d), at = (f, l) => [x + (fx * f - fy * l) * s, y + (fy * f + fx * l) * s], b = (f, l, z0, rr, h, col, n) => { const [a, c] = at(f, l); blob(B, a, c, z + z0 * s, rr * s, rr * s, h * s, col, n); }, eye = (f, l, z0, q = .012) => { const [a, c] = at(f, l); B(a - q * s, c - q * s, a + q * s, c + q * s, z + z0 * s, z + (z0 + .024) * s, { col: [24, 20, 20], far: 7 }); };
    if (kind === 'turtle') { b(0, 0, .04, .17, .15, [86, 146, 84], 5); b(0, 0, .05, .185, .05, [218, 196, 128], 1); b(.2, 0, .06, .065, .11, [168, 196, 110], 4); for (const [f, l] of [[.12, .15], [.12, -.15], [-.12, .15], [-.12, -.15]]) b(f, l, 0, .045, .06, [168, 196, 110], 2); for (const l of [-.035, .035]) eye(.262, l, .11); }
    else if (kind === 'dolphin') { for (const [f, q, h] of [[-.26, .035, .07], [-.18, .06, .11], [-.08, .085, .15], [.03, .095, .17], [.13, .08, .14]]) b(f, 0, .02, q, h, [104, 152, 196], 4); b(.22, 0, .04, .035, .05, [150, 186, 214], 2); b(-.02, 0, .18, .022, .07, [84, 130, 176], 3); b(-.33, .07, .05, .035, .02, [84, 130, 176], 1); b(-.33, -.07, .05, .035, .02, [84, 130, 176], 1); for (const l of [-.075, .075]) eye(.155, l, .1); }
    else {
      const c = { bear: [176, 122, 74], rabbit: [232, 212, 204], elephant: [150, 166, 184] }[kind], c2 = { bear: [228, 194, 146], rabbit: [246, 236, 230], elephant: [176, 190, 206] }[kind]; b(0, 0, 0, .13, .22, c, 5); b(.03, 0, .18, .115, .2, c, 5); b(.1, .1, 0, .055, .08, c, 3); b(.1, -.1, 0, .055, .08, c, 3); b(.09, 0, .06, .075, .13, c2, 4);
      if (kind === 'bear') { for (const l of [-.09, .09]) b(.02, l, .34, .042, .07, c, 3); b(.125, 0, .22, .042, .07, c2, 3); eye(.17, 0, .265, .014); } if (kind === 'rabbit') { for (const l of [-.05, .05]) b(0, l, .35, .032, .2, c, 4); eye(.148, 0, .26, .012); } if (kind === 'elephant') { for (const l of [-.14, .14]) b(0, l, .22, .06, .14, c2, 4); for (let k = 0; k < 4; k++) b(.14 + k * .015, 0, .24 - k * .05, .03, .055, c, 2); } for (const l of [-.045, .045]) eye(.138, l, .3);
    }
    const [ux, uy] = at(0, 0); r.K.use(ux, uy, 'l4nplush', { kind });
  };
  const PL = ['bear', 'rabbit', 'turtle', 'dolphin', 'elephant'];
  const shelf = (r, side, a, b, h = .62) => { const B = r.K.BOX, n = Math.max(1, Math.round(b - a)); for (let k = 0; k < n; k++) { const p = a + k * (b - a) / n, e = a + (k + 1) * (b - a) / n, o = { tex: T.books[k & 1], fit: true, solid: true }; if (side === 0) B(p, 0, e, .22, 0, h, o); if (side === 1) B(p, r.h - .22, e, r.h, 0, h, o); if (side === 2) B(0, p, .22, e, 0, h, o); if (side === 3) B(r.w - .22, p, r.w, e, 0, h, o); const m = (p + e) / 2; r.K.use(side === 2 ? .25 : side === 3 ? r.w - .25 : m, side === 0 ? .25 : side === 1 ? r.h - .25 : m, 'l4nbook', { k: ri(0, 11) }); } };
  const table = (r, x, y, w, h, z, c) => { const B = r.K.BOX; B(x - w, y - h, x + w, y + h, z - .03, z, { tex: T.wood, solid: true }); for (const a of [-1, 1]) for (const b of [-1, 1]) B(x + a * (w - .05) - .02, y + b * (h - .05) - .02, x + a * (w - .05) + .02, y + b * (h - .05) + .02, 0, z - .03, { col: L4N_COL[c || 'red'], far: 11 }); };
  const stool = (r, x, y, c) => { r.K.BOX(x - .11, y - .11, x + .11, y + .11, 0, .17, { tex: T.rim[c || pk(CK)] }); };
  const cube = (r, x, y, z, s) => r.K.BOX(x - s, y - s, x + s, y + s, z, z + s * 2, { tex: pk(T.block), fit: true, solid: z < .2 && s > .07, far: 14 });
  const win = (r, a, b) => { for (let x = a; x < b; x += 1.05) r.K.BOX(x, r.h - .03, x + .85, r.h, .42, .86, { tex: T.curtain, fit: true, far: 26 }); };

  // ================= 部屋の型 =================
  const M4 = {
    // 写真 1：乗り物の中のような、細長い部屋。低い仕切りの奥が遊び場で、右を灰色の廊下が通る
    car: (o = {}) => room('car', 9, 3, { wall: 0, wallSide: { 3: 1 }, sides: { 2: 1, 3: 2 }, amb: .5, tint: o.c, fl: (x, y) => y < 2 && x > 1 ? 0 : 1, dk: 0 }, (r, B, use) => {
      const [ca, cb, cc, rim] = o.c || ['red', 'green', 'lime', 'green']; pad(r, 0, 1.8, 9, [ca, cb, cc, cc, cb, cc, cc, cc], .5);
      const low = (x0, y0, x1, y1, c) => { B(x0, y0, x1, y1, 0, .27, { tex: T.walls[0].near, solid: true }); B(x0 - .04, y0 - .04, x1 + .04, y1 + .04, .27, .34, { tex: T.rim[c], ts: 90 }); };
      low(1.72, 0, 1.82, 1.4, rim); low(1.72, 1.4, 1.82, 1.98, rim); low(1.82, 1.9, 3.1, 1.98, rim); low(4, 1.9, 5.4, 1.98, 'yellow'); low(5.4, 1.9, 8.95, 1.98, rim);
      V(B, 4.05, 1.76, 4.5, 1.88, 0, .3, 'red'); V(B, 4.55, 1.76, 5.3, 1.88, 0, .3, 'blue'); V(B, 5.35, 1.74, 6.1, 1.88, 0, .3, 'yellow');
      V(B, 8.3, .2, 9, 1.35, 0, .5, cb); r.tv = B(8.26, .48, 8.3, 1.08, .13, .47, { tex: T.tvOff, fit: true, far: 30 }); use(8.2, .78, 'l4ntv'); V(B, 8.6, 1.35, 9, 1.88, 0, .42, cc); V(B, 7.2, .15, 8.2, .5, 0, .16, cc);
      win(r, 3.6, 8.2); poster(r, 0, 2.5, .62, T.notice, .28, .24); poster(r, 0, 5.8, .64, T.draw[ri(0, 3)], .26, .24); B(9 - .012, 1.35, 9, 1.6, .66, .82, { tex: T.notice, fit: true }); B(8.97, 2.28, 9, 2.72, .96, 1, { col: [60, 110, 160] });
      tube(r, 1.2, .95, 4.6, 1.03, .55); tube(r, 5, .95, 8.4, 1.03, .55); tube(r, 1.6, 2.36, 5, 2.44, .4); tube(r, 5.4, 2.36, 8.6, 2.44, .4); for (const x of [3.6, 6.4]) B(x, 1.45, x + .9, 1.8, .985, .99, { tex: T.vent, fit: true, far: 30 });
      if (!o.c) { plush(r, 6.6, .45, 0, 1, 'bear', .9); cube(r, 5, .7, 0, .08); cube(r, 5.25, .85, 0, .08); cube(r, 5.1, .76, .16, .08); }
    }),
    // 写真 2：薄紫の壁と、ヘリンボーンの床。紺色の長椅子が角を囲む
    lilac: (o = {}) => room('lilac', 6, 5, { wall: 2, floor: 2, sides: { 1: 1, 3: 3, 2: 3 } }, (r, B, use) => {
      const seat = (x0, y0, x1, y1, bx) => { V(B, x0, y0, x1, y1, .05, .2, 'navy'); for (const [a, b] of [[x0 + .05, y0 + .05], [x1 - .09, y1 - .09], [x0 + .05, y1 - .09], [x1 - .09, y0 + .05]]) B(a, b, a + .04, b + .04, 0, .05, { col: [170, 174, 178], far: 9 }); };
      for (let k = 0; k < 4; k++) seat(.9 + k * 1.05, .02, 1.93 + k * 1.05, .52); seat(5.45, .02, 5.98, 1.1); seat(5.45, 1.12, 5.98, 2.2);
      plush(r, 1.5, .3, .2, 3, 'dolphin', 1.1); plush(r, 2.5, .28, .2, 1, 'rabbit', .75); plush(r, 3.7, .3, .2, 3, 'turtle', 1); plush(r, 5.7, .7, .2, 2, 'bear', .8); plush(r, 5.72, 1.7, .2, 2, 'dolphin', .9); for (const [x, y, c] of [[4.7, 2.6, 'red'], [5.4, 2.7, 'yellow'], [4.3, 1.4, 'lime']]) { V(B, x - .2, y - .2, x + .2, y + .2, 0, .2, c); } plush(r, 4.7, 2.6, .2, 0, 'elephant', .7);
      B(2.6, 0, 3.4, .015, .72, .96, { tex: T.sign([['PLAYROOM', 64, 64, 30, '#f6e27a', 116]], [46, 112, 176]), fit: true }); for (const x of [1.6, 3, 4.4]) use(x, .55, 'l4nsit'); poster(r, 2, 1.4, .5, T.draw[1]); tubes(r, .5);
    }),
    ball: () => { const c = pk(['red', 'blue', 'green', 'orange']); return room('ball', 8, 7, { wall: 3, floor: 3, sides: { 0: 1, 1: 5, 2: 5, 3: 1 }, pool: [1.8, 1.8, 6.4, 5.4] }, (r, B) => {
      const [a, b, e, f] = r.pool; V(B, a - .2, b - .2, e + .2, b, 0, .3, c); V(B, a - .2, f, 3.6, f + .2, 0, .3, c); V(B, 4.5, f, e + .2, f + .2, 0, .3, c); V(B, a - .2, b, a, f, 0, .3, c); V(B, e, b, e + .2, f, 0, .3, c); V(B, 3.6, f, 4.5, f + .2, 0, .07, 'yellow', { solid: false });
      B(a, b, e, f, 0, .15, { tex: T.balls, ts: 118, far: 22 }); for (let k = 0; k < 70; k++) { const out = k > 63, x = out ? .6 + R() * 6.8 : a + .06 + R() * (e - a - .12), y = out ? f + .4 + R() * .9 : b + .06 + R() * (f - b - .12); r.sprites.push({ x, y, w: .095, h: .095, z: out ? 0 : .12 + R() * .04, tex: pk(T.ballS), r: 0, noShadow: !out }); }
      V(B, 7.4, 3, 7.95, 5.6, 0, .2, 'blue'); poster(r, 0, 4, .5, T.draw[ri(0, 3)]); tubes(r, .5); r.K.use(4, 3.6, 'l4nball'); }); },
    blocks: () => room('blocks', 7, 6, { wall: 4, floor: 4, sides: { 0: 5, 1: 2, 2: 2, 3: 3 } }, (r, B) => {
      B(1.8, 1.4, 5, 4.2, 0, .008, { tex: T.rug, ts: 40, map: true }); const at = (x, y, n, s) => { for (let k = 0; k < n; k++) cube(r, x + (R() - .5) * .03, y + (R() - .5) * .03, k * s * 2, s); }; at(2.4, 1.8, 5, .09); at(2.62, 1.82, 3, .09); at(4.4, 1.7, 4, .11); at(3.4, 3.6, 2, .13); at(3.7, 3.6, 1, .13); at(3.55, 3.86, 1, .13); for (let k = 0; k < 14; k++) cube(r, 1.4 + R() * 4, 1.2 + R() * 3.2, 0, .055 + R() * .02);
      // 門の形に積んだ、大きな積み木
      for (const x of [.5, 1.3]) B(x - .14, .3, x + .14, .58, 0, .5, { tex: T.rim.blue, solid: true }); B(.3, .28, 1.5, .6, .5, .66, { tex: T.rim.yellow }); B(.7, .3, 1.1, .58, .66, .8, { tex: T.rim.red }); r.K.use(3.5, 3.5, 'l4nblock'); shelf(r, 1, 4, 6, .5); plush(r, 5.6, .9, 0, 2, pk(PL)); tubes(r, .5); poster(r, 3, 1.2, .5, T.notice, .34, .3);
    }),
    books: () => room('books', 6, 5, { wall: 5, floor: 6, sides: { 0: 0, 1: 4, 2: 3, 3: 1 } }, (r, B) => {
      shelf(r, 0, 1.4, 5.8); shelf(r, 1, .3, 3.4); shelf(r, 2, .4, 2.4); for (const [x, y, c] of [[2.2, 2.2, 'orange'], [3.6, 2.7, 'sky'], [4.6, 1.5, 'pink'], [1.4, 3.6, 'lime']]) { blob(B, x, y, 0, .3, .3, .17, L4N_COL[c], 4, { solid: true }); r.K.use(x, y, 'l4nsit'); } plush(r, 3, 3.4, 0, 0, 'elephant'); for (let k = 0; k < 6; k++) { const x = 1.6 + R() * 3.2, y = 1.2 + R() * 2.4; B(x, y, x + .2, y + .15, 0, .015, { tex: T.covers[k], ts: 128 / .2, far: 10 }); } tubes(r, .5); poster(r, 3, 2.7, .5, T.draw[2]);
    }),
    mats: () => room('mats', 8, 5, { wall: 6, floor: 3, sides: { 0: 6, 1: 1, 2: 1, 3: 3 } }, (r, B) => {
      pad(r, 0, 0, 5.6, ['blue', 'yellow', 'red'], .62); pad(r, 1, 2.4, 8, ['yellow', 'blue', 'green'], .62); for (let k = 0; k < 3; k++) V(B, 1.4 + k * 1.75, 1.6, 3.05 + k * 1.75, 3.2, 0, .05, ['blue', 'green', 'blue'][k], { solid: false, ts: 80, fit: false });
      // 立てかけたマットと、そのすき間
      V(B, 6.9, .2, 7.15, 1.5, 0, .7, 'green'); V(B, 7.35, .2, 7.6, 1.5, 0, .7, 'green'); B(7.15, .3, 7.35, 1.4, 0, .66, { col: [6, 6, 8], solid: true }); r.K.use(7.25, 1.6, 'l4ngap'); for (let k = 0; k < 4; k++) V(B, .4, 3.4, 1.5, 4.5, k * .1, k * .1 + .095, ['red', 'yellow'][k & 1]); V(B, 3.3, 3.5, 4.3, 3.95, 0, .3, 'orange'); V(B, 4.4, 3.5, 5, 3.95, 0, .2, 'lime'); tubes(r, .5);
    }),
    slide: () => { const c = pk(['red', 'blue', 'yellow', 'green']); return room('slide', 8, 6, { H: 1.9, wall: 3, floor: 5, sides: { 0: 5, 1: 5, 2: 1, 3: 3 }, amb: .55 }, (r, B) => {
      const z = .84; for (let k = 0; k < 5; k++) B(.9, 1.5 + k * .24, 1.7, 1.74 + k * .24, 0, (k + 1) * z / 5, { tex: T.rim.yellow, solid: true }); B(.9, 2.7, 1.8, 3.5, 0, z, { tex: T.wood, solid: true }); for (const [x, y] of [[.92, 2.72], [.92, 3.44], [1.72, 3.44], [1.72, 2.66]]) B(x, y, x + .06, y + .06, z, z + .6, { tex: T.rim.blue }); for (let k = 0; k < 4; k++) B(.85 + k * .12, 2.6 + k * .12, 1.9 - k * .12, 3.6 - k * .12, z + .6 + k * .08, z + .68 + k * .08, { tex: T.rim[c] });
      const n = 18; for (let k = 0; k < n; k++) { const x = 1.8 + k * .17, q = z * (1 - (k + .5) / n) ** 1.15 + .03; B(x, 2.78, x + .171, 3.42, Math.max(0, q - .06), q, { tex: T.rim[c], solid: true }); for (const y of [2.72, 3.42]) B(x, y, x + .171, y + .06, Math.max(0, q - .06), q + .1, { tex: T.rim[c], solid: true }); } r.slide = z; r.K.use(1.3, 1.4, 'l4nslide'); V(B, 4.9, 2.6, 5.9, 3.6, 0, .05, 'blue', { solid: false });
      B(6.6, 4.4, 7.6, 5.4, 0, .16, { tex: T.wood, solid: true }); B(6.7, 4.5, 7.5, 5.3, .16, .165, { col: [214, 194, 150] }); plush(r, 6.6, 1, 0, 2, pk(PL)); poster(r, 0, 2.6, .5, T.draw[ri(0, 3)]); tube(r, 2, 1.4, 2.12, 4.6, .6); tube(r, 5.4, 1.4, 5.52, 4.6, .6); }); },
    hall: k => { const lng = k % 3 !== 1, w = lng ? 11 : 5, h = lng ? 2 : 7, wl = [0, 5, 7, 1][k & 3]; return room('hall', w, h, { wall: wl, floor: [1, 4, 1, 1][k & 3], sides: lng ? { 0: ri(2, 4), 1: ri(6, 9), 2: 0, 3: 1 } : { 0: 2, 1: 2, 2: 5, 3: 1 }, amb: .42 }, (r, B) => {
      if (lng) { for (let x = 1; x < w - 1; x += 3.2) tube(r, x, .95, x + 1.6, 1.05, .5); pad(r, 0, 6, 10, pk([['green', 'lime'], ['blue', 'sky'], ['orange', 'yellow']]), .36, .06); poster(r, 0, 1.2 + (r.sides[0] < 3 ? 2.4 : 0), .5, T.notice, .32, .3); poster(r, 1, 4.4, .5, T.draw[ri(0, 3)], .34, .3); if (k === 2) win(r, 1, 4); }
      else { tube(r, 2.4, 1, 2.52, 3, .5); tube(r, 2.4, 4, 2.52, 6, .5); shelf(r, 2, .8, 2.8, .5); V(B, 4.4, 3, 4.95, 5.6, 0, .2, 'orange'); r.K.use(4.5, 4.3, 'l4nsit'); poster(r, 3, 3.4, .5, T.rule); }
    }); },
    kitchen: () => room('kitchen', 6, 5, { wall: 6, floor: 4, sides: { 0: 0, 1: 4, 2: 2, 3: 3 } }, (r, B) => {
      B(1.5, .02, 2.3, .4, 0, .34, { tex: T.rim.pink, solid: true }); B(1.5, .02, 2.3, .4, .34, .36, { tex: T.stove, ts: 128 / .8 }); B(2.3, .02, 3.1, .4, 0, .36, { tex: T.rim.sky, solid: true }); B(2.5, .1, 2.9, .32, .36, .365, { col: [120, 130, 136] }); B(3.1, .02, 3.6, .4, 0, .66, { tex: T.rim.cream, solid: true }); B(1.6, .02, 3, .06, .5, .8, { tex: T.wood }); r.K.use(2.4, .5, 'l4ntoy'); table(r, 3, 2.6, .5, .5, .26, 'pink'); for (const [x, y] of [[3, 1.85], [3, 3.35], [2.2, 2.6], [3.8, 2.6]]) stool(r, x, y);
      for (const [x, y, c] of [[2.8, 2.5, 'red'], [3.1, 2.8, 'lime'], [3.2, 2.35, 'orange']]) blob(B, x, y, .26, .05, .05, .08, L4N_COL[c], 3); plush(r, 2.2, 2.6, .17, 3, 'rabbit', .7); plush(r, 3, 3.35, .17, 0, 'bear', .7); B(4.8, .3, 5.6, 1.1, 0, .3, { tex: T.wood, solid: true }); tubes(r, .5); poster(r, 1, 1.4, .5, T.draw[0]);
    }),
    music: () => room('music', 6, 5, { wall: 4, floor: 8, sides: { 0: 4, 1: 1, 2: 3, 3: 2 } }, (r, B) => {
      B(1.2, .04, 2.5, .5, 0, .5, { tex: T.wood, solid: true }); B(1.2, .5, 2.5, .72, .24, .29, { tex: T.wood }); B(1.25, .5, 2.45, .7, .29, .295, { tex: T.keys, ts: 128 / 1.2 }); stool(r, 1.85, 1, 'red'); r.K.use(1.85, .62, 'l4npiano'); table(r, 3.4, 2.8, .7, .3, .24, 'yellow'); ['red', 'orange', 'yellow', 'lime', 'sky', 'blue', 'purple'].forEach((c, k) => B(2.8 + k * .17, 2.6 + k * .012, 2.94 + k * .17, 3 - k * .012, .24, .262, { col: L4N_COL[c] })); r.K.use(3.4, 2.5, 'l4nxylo');
      for (const [x, y, c] of [[4.9, 3.6, 'red'], [5.3, 3.2, 'blue']]) { blob(B, x, y, 0, .22, .22, .26, L4N_COL[c], 3, { solid: true }); B(x - .18, y - .18, x + .18, y + .18, .26, .27, { col: [240, 234, 220] }); r.K.use(x, y, 'l4ndrum'); } plush(r, 1, 3.4, 0, 3, 'elephant', 1.2); tubes(r, .5); poster(r, 1, 3, .5, T.draw[1]);
    }),
    paint: () => room('paint', 6, 5, { wall: 0, floor: 4, sides: { 0: 4, 1: 1, 2: 1, 3: 2 } }, (r, B) => {
      poster(r, 0, 1.4, .46, T.draw[0]); poster(r, 0, 1.95, .5, T.bow, .46, .46); poster(r, 0, 2.6, .44, T.draw[3]); poster(r, 0, 3.15, .5, T.draw[1]); r.K.use(2.18, .1, 'l4ndraw', { bow: true }); poster(r, 1, 2.8, .48, T.draw[2]); poster(r, 1, 3.4, .5, T.draw[0]); poster(r, 3, 3.6, .5, T.draw[3]); r.K.use(3.6, 4.9, 'l4ndraw', {});
      table(r, 2.9, 2.6, .9, .45, .26, 'blue'); for (let k = 0; k < 4; k++) { const x = 2.2 + k * .42; B(x, 2.4 + (k & 1) * .2, x + .3, 2.62 + (k & 1) * .2, .26, .263, { tex: T.draw[k], ts: 128 / .3 }); } for (let k = 0; k < 8; k++) { const x = 2.1 + R() * 1.6, y = 2.25 + R() * .7; B(x, y, x + .08, y + .014, .263, .277, { col: L4N_COL[pk(CK)], far: 7 }); } for (const x of [2.4, 3.4]) for (const y of [1.9, 3.3]) stool(r, x, y); tubes(r, .5);
    }),
    nap: () => room('nap', 6, 5, { wall: 2, floor: 6, sides: { 0: 1, 1: 4, 2: 3, 3: 3 }, amb: .3 }, (r, B) => {
      for (let k = 0; k < 3; k++) { const x = 2.5 + k * 1.15; B(x, .3, x + .9, 1.9, 0, .09, { tex: T.white, solid: false }); B(x + .02, .75, x + .88, 1.92, .09, .13, { tex: T.blanket[k], ts: 80 }); B(x + .2, .36, x + .7, .64, .09, .15, { tex: T.rim.cream }); plush(r, x + .45, .98, .13, 1, pk(PL), .6); } r.K.use(3.1, 1.6, 'l4nsleep'); for (const k of [0, 1]) V(B, .9 + k * 1.1, 4.4, 1.95 + k * 1.1, 4.95, 0, .22, 'purple'); r.lamps.push([5.4, 4, .5, 3.6]); B(5.3, 4.2, 5.5, 4.4, 0, .3, { tex: T.wood }); blob(B, 5.4, 4.3, .3, .1, .1, .18, [255, 220, 150], 4, { emit: .95 }); tube(r, 2, 1.6, 2.12, 3.4, .22);
    }),
    soft: () => room('soft', 9, 9, { wall: 5, floor: 3, sides: { 0: 4, 1: 4, 2: 4, 3: 4 } }, (r, B) => {
      for (const x of [1, 3, 5, 7]) for (const y of [1, 3, 5, 7]) { const c = pk(CK), h = .5 + R() * .5; V(B, x, y, x + 1, y + 1, 0, h, c); const d = ri(0, 4), q = pk(CK); if (d < 4) { const [a, b] = L4N.DV[d], cx = x + .5 + a * .76, cy = y + .5 + b * .76; V(B, cx - .25, cy - .25, cx + .25, cy + .25, 0, .32, q); } } tubes(r, .5); r.K.use(4.5, 4.5, 'l4nsoft');
    }),
    train: () => room('train', 7, 5, { wall: 3, floor: 4, sides: { 0: 5, 1: 5, 2: 3, 3: 1 } }, (r, B) => {
      B(1.4, 1, 4.6, 3.6, 0, .008, { tex: T.rug, ts: 64, map: true }); const N = 30, P = k => { const a = k / N * 6.2832; return [3 + Math.cos(a) * 1.25, 2.3 + Math.sin(a) * .9]; }; for (let k = 0; k < N; k++) { const [x, y] = P(k); B(x - .09, y - .09, x + .09, y + .09, .008, .022, { tex: T.wood, far: 12 }); B(x - .03, y - .03, x + .03, y + .03, .022, .028, { col: [120, 78, 46], far: 8 }); }
      r.train = ['red', 'blue', 'yellow'].map(c => [B(0, 0, 0, 0, .03, .13, { col: L4N_COL[c] }), B(0, 0, 0, 0, .13, .18, { col: [240, 232, 214] })]); r.trainP = P; r.trainN = N; r.K.use(3, 2.3, 'l4ntrain'); V(B, 2.4, .2, 3.8, .55, 0, .16, 'sky'); table(r, 6.2, 3.4, .4, .5, .26, 'blue'); shelf(r, 1, 1, 3, .5); plush(r, 1, 1, 0, 3, pk(PL)); tubes(r, .5); poster(r, 0, 1.2, .5, T.draw[0]);
    }),
    // 奥へ行くほど灯りの切れた通路。突き当たりは Level 8η へ
    dark: () => room('dark', 13, 2, { wall: 7, floor: 7, sides: { 2: 1 }, amb: .02, dim: true, darkEnd: 11.6 }, (r, B) => { tube(r, .8, .95, 2.2, 1.05, .42); for (const x of [4, 7, 10]) B(x, .95, x + 1.4, 1.05, .955, .97, { col: [96, 96, 92], far: 40 }); B(12.6, 0, 13, 2, 0, 1, { col: [0, 0, 0], solid: true, L: 0 }); V(B, 3.2, 1.6, 4, 1.98, 0, .2, 'red'); }),
    // ものおき：床の口から、はしごが下りている
    ladder: () => room('ladder', 4, 4, { wall: 7, floor: 1, sides: { 0: 0, 1: 0, 2: 3 }, amb: .34, hole: [2, 1] }, (r, B) => {
      for (const [x0, y0, x1, y1] of [[1.95, .95, 3.05, 1.1], [1.95, 1.9, 3.05, 2.05], [1.95, 1.1, 2.1, 1.9], [2.9, 1.1, 3.05, 1.9]]) B(x0, y0, x1, y1, 0, .03, { tex: T.metal }); B(2.1, 1.1, 2.9, 1.9, 0, .02, { hidden: true, solid: true }); for (const y of [1.3, 1.7]) B(2.84, y - .02, 2.88, y + .02, 0, .5, { tex: T.metal }); for (const z of [.12, .28, .44]) B(2.84, 1.3, 2.88, 1.7, z, z + .03, { tex: T.metal }); r.K.use(2.5, 1.5, 'l4nladder');
      B(3.5, .9, 3.95, 2.4, 0, .8, { tex: T.wood, solid: true }); V(B, 1.4, .1, 2.6, .35, 0, .6, 'blue'); V(B, 2.7, .1, 3.7, .35, 0, .5, 'red'); V(B, 2.9, 3, 3.9, 3.9, 0, .12, 'green'); V(B, 2.9, 3, 3.9, 3.9, .12, .24, 'yellow'); plush(r, 3.4, 3.4, .24, 2, 'bear', .8); tube(r, 1.2, 1.5, 1.32, 2.7, .4); poster(r, 1, 1.4, .5, T.sign([['↓ したへ', 64, 64, 30, '#345', 110]]), .5, .24);
    }),
    // 体育館：天井に突き当たった、たくさんの風船
    gym: () => room('gym', 20, 14, { H: 3.3, wall: 8, floor: 8, sides: { 0: 14, 1: 6, 2: 9, 3: 4 }, amb: .5 }, (r, B, use) => {
      const ln = (x0, y0, x1, y1, c = [240, 236, 224]) => B(x0, y0, x1, y1, 0, .004, { col: c, far: 24, L: .8 }); ln(1.5, 1.8, 18.5, 1.86); ln(1.5, 12.2, 18.5, 12.26); ln(1.5, 1.8, 1.56, 12.2); ln(18.44, 1.8, 18.5, 12.2); ln(9.97, 1.8, 10.03, 12.2); for (const x of [4.6, 15.4]) ln(x - .03, 5, x + .03, 9, [196, 60, 50]);
      for (const s of [0, 1]) { const x = s ? 19.9 : .1, k = s ? -1 : 1, X = (a, b, y0, y1, z0, z1, o) => B(Math.min(x + k * a, x + k * b), y0, Math.max(x + k * a, x + k * b), y1, z0, z1, { far: 40, ...o }); X(0, .5, 6.9, 7.1, 1.75, 1.82, { tex: T.metal }); X(.5, .54, 6.4, 7.6, 1.5, 2.2, { tex: T.white }); X(.54, .55, 6.8, 7.2, 1.62, 1.9, { col: [200, 60, 50] }); for (const [a, b, c, d] of [[.55, .95, 6.8, 6.83], [.55, .95, 7.17, 7.2], [.92, .95, 6.8, 7.2]]) X(a, b, c, d, 1.6, 1.63, { col: [226, 96, 40] }); }
      for (let k = 0; k < 5; k++) { const y = 1.6 + k * 2.7; B(0, y, 20, y + .12, 2.98, 3.12, { tex: T.metal, far: 60, L: .55 }); for (const x of [3.5, 7.8, 12.2, 16.5]) { B(x - .5, y + 1.2, x + .5, y + 1.4, 3.1, 3.2, { col: [255, 252, 236], emit: 1.2, far: 60 }); r.lamps.push([x, y + 1.3, .34, 6]); } }
      for (let k = 0; k < 6; k++) B(2 + k * 1.7, 13.94, 3.2 + k * 1.7, 14, 1.9, 2.6, { col: [226, 238, 244], emit: .9, far: 60 });
      // ---- 暮らしの場所：毛布の天幕・寝床・机・無線・本 ----
      const tent = (x, y, k) => { for (let z = 0; z < 9; z++) B(x - .95, y - .72 + z * .075, x + .95, y + .72 - z * .075, z * .1, z * .1 + .1, { tex: T.blanket[k], ts: 90, solid: z === 0, far: 40 }); B(x + .955, y - .2, x + .96, y + .2, 0, .45, { col: [30, 26, 26], far: 30 }); }; tent(3.2, 2.9, 0); tent(3.4, 5.1, 1); tent(6, 2.7, 2); tent(3.1, 11.4, 3);
      for (const [x, y, k] of [[8.4, 2.6, 1], [9.6, 2.6, 3]]) { B(x - .38, y - .75, x + .38, y + .75, 0, .07, { tex: T.white }); B(x - .39, y - .35, x + .39, y + .76, .07, .11, { tex: T.blanket[k], ts: 90 }); } table(r, 7, 5.9, .75, .4, .29, 'blue'); for (const [x, y, c] of [[6.4, 5.2, 'red'], [7.5, 5.2, 'yellow'], [6.5, 6.65, 'lime'], [7.6, 6.65, 'sky']]) stool(r, x, y, c); B(7.25, 5.75, 7.55, 5.95, .29, .43, { tex: T.dark }); B(7.52, 5.8, 7.53, 5.81, .43, .75, { col: [180, 180, 180] }); use(7.4, 5.85, 'l4nradio'); B(6.5, 5.7, 6.8, 5.95, .29, .295, { tex: T.draw[3], ts: 420 });
      B(12.2, .1, 13.8, .5, 0, .62, { tex: T.books[0], fit: true, rep: 2, solid: true }); use(13, .55, 'l4nbook', { k: 5 }); poster(r, 0, 9.6, .5, T.rule, .8, .6); use(10, .1, 'l4nrule'); poster(r, 0, 11, .52, T.bow, .6, .6); use(11.3, .1, 'l4ndraw', { bow: true }); poster(r, 0, 4, .5, T.draw[3], .5, .5); poster(r, 0, 4.7, .55, T.draw[1], .5, .5); poster(r, 0, 7, .5, T.sign([['むかえの人を', 64, 40, 18, '#345', 116], ['さがしています', 64, 64, 18, '#345', 116], ['― 有志 ―', 64, 94, 14, '#a33', 90]]), .7, .56); use(7.35, .1, 'l4nboard');
      B(4.6, 8.2, 8.2, 11, 0, .012, { tex: T.rug, ts: 46, map: true }); for (let k = 0; k < 7; k++) cube(r, 5 + R() * 2.6, 8.8 + R() * 1.8, 0, .07); plush(r, 7.9, 10.6, .012, 0, 'bear', 1.3); plush(r, 4.8, 8.5, .012, 3, 'turtle'); V(B, 14.6, 11.2, 16.8, 12, 0, .3, 'blue'); V(B, 14.8, 11.3, 16.6, 11.9, .3, .5, 'green'); for (const x of [12.8, 13.5]) V(B, x, 12.9, x + .6, 13.5, 0, .4, x < 13 ? 'red' : 'yellow');
      // 灯りをまたぐように張ったひもに、毛布が干してある
      B(8.8, 4.02, 12, 4.03, 1.02, 1.03, { col: [220, 216, 200] }); for (const x of [8.8, 12]) B(x - .02, 4, x + .02, 4.04, 0, 1.05, { tex: T.metal, solid: true }); B(9.3, 4, 10.1, 4.04, .5, 1.02, { tex: T.blanket[0], ts: 90 }); B(10.6, 4, 11.4, 4.04, .45, 1.02, { tex: T.blanket[1], ts: 90 });
      for (let k = 0; k < 150; k++) { const col = ri(0, 7), h = .78 + R() * .16, cl = R() < .55, a = R() * 6.28, q = R() ** .6 * 3.4, x = Math.max(.5, Math.min(19.5, cl ? [6, 14][k & 1] + Math.cos(a) * q * 1.3 : .5 + R() * 19)), y = Math.max(.5, Math.min(13.5, cl ? 7 + Math.sin(a) * q : .5 + R() * 13)), s = { x, y, bx: x, by: y, w: h * .5, h, z: 3.28 - h - (R() < .3 ? R() * .12 : 0), tex: T.balloon[col], r: 0, noShadow: true, lit: .12, p: R() * 6.28, q: .5 + R() * .7 }; r.balloons.push(s); r.sprites.push(s); }
      const P = [[7.1, 4.75, 1, 1, 'lead'], [8.35, 6, 2, .97, 'radio'], [5.2, 9.6, 3, .66, 'mat'], [6.5, 9.4, 2, .6, 'small'], [10.6, 8, 1, .72, 'balloon'], [12.6, 1.2, 1, .68, 'reader']]; P.forEach(([x, y, d, k, role], i) => l4nPerson(r.K, x, y, d, k, i, 'l4ntalk', { role }));
    }),
  };
  // ================= 並べる =================
  const car = M4.car(), lil = M4.lilac(); const hub = M4.hall(0), gym = M4.gym();
  const rest = shuf([() => M4.hall(1), () => M4.hall(2), () => M4.hall(3), () => M4.hall(4), () => M4.hall(5), M4.ball, M4.ball, M4.blocks, M4.blocks, M4.books, M4.books, M4.mats, M4.mats, M4.slide, M4.slide, M4.kitchen, M4.music, M4.music, M4.paint, M4.paint, M4.nap, M4.soft, M4.soft, M4.train, M4.lilac, () => M4.car({ c: ['blue', 'sky', 'yellow', 'orange'] }), () => M4.car({ c: ['pink', 'purple', 'sky', 'purple'] })]).map(f => f()), ends = [M4.dark(), M4.dark(), M4.ladder(), M4.ladder(), M4.kitchen()];
  // ---- 扉のつながり：まず全部がつながる木を作り、あとから輪を足す。向かい合う辺どうし（北と南、西と東）だけをつなぐ ----
  const edges = [], free = r => Object.keys(r.sides).map(Number).filter(s => !r.doors.some(d => d.side === s)), link = (a, sa, b) => { const e = { a, b, open: 0, want: 0, tex: 0 }; e.da = { r: a, side: sa, c: a.sides[sa], e, to: b }; e.db = { r: b, side: L4N.OPP[sa], c: b.sides[L4N.OPP[sa]], e, to: a }; e.da.pair = e.db; e.db.pair = e.da; a.doors.push(e.da); b.doors.push(e.db); e.tex = a.type === 'car' && a.id === 0 ? 0 : [a, b].some(r => r.type === 'ladder') ? 5 : ri(0, 4); edges.push(e); };
  link(car, 3, hub); link(car, 2, lil);
  const placed = [car, lil, hub]; const add = r => { const c = []; for (const p of placed) for (const s of free(p)) if (free(r).includes(L4N.OPP[s])) c.push([p, s]); if (!c.length) return false; const [p, s] = pk(c); link(p, s, r); placed.push(r); return true; };
  // 体育館は、始まりから 3〜4 つ目あたりに来るようにする。行き止まりの部屋は最後
  const q = [rest[0], rest[1], gym, ...rest.slice(2), ...ends]; let guard = 0; while (q.length && guard++ < 400) { const r = q.shift(); if (!add(r)) q.push(r); }
  const cand = shuf(placed.flatMap(r => free(r).map(s => [r, s]))); let extra = 0; for (const [r, s] of cand) { if (extra >= 13 || !free(r).includes(s)) continue; const m = cand.find(([p, t]) => p !== r && t === L4N.OPP[s] && free(p).includes(t) && !p.doors.some(d => d.to === r)); if (m && r.type !== 'gym') { link(r, s, m[0]); extra++; } }
  // 騒がしい声の聞こえる扉（Level 258η・6.1η）は、余った辺に 2 つ
  const noisy = []; for (const r of shuf(placed.filter(r => free(r).length && !['gym', 'dark', 'ladder', 'car'].includes(r.type)))) { if (noisy.length >= 2 || !l20Has('Level 258 η', 'Level 6.1 η')) break; const s = pk(free(r)), e = { a: r, b: null, open: 0, want: 0, tex: 6, noisy: true }; e.da = { r, side: s, c: r.sides[s], e, to: null }; r.doors.push(e.da); edges.push(e); noisy.push(e.da); }
  // ================= 仕上げ：天井・扉の口・明るさ =================
  const map = new Uint8Array(MW * MW).fill(T_WALL), w = createWorld({ name: 'level4n', MW, MH: MW, map, rand: R, LR, lightRadius: 1, eye: L4N.EYE, damp: 0, fogK: .012, fog: [150, 150, 142], wallVarRate: [1, 1], ceilStainRate: 0, panelFn: () => 0, tex: { walls: T.walls, floor: T.floors[0], floors: T.floors, ceil: [withMip(T.ceil)], light: withMip(T.ceil), deadLight: withMip(T.ceil), doors: {} } });
  if (typeof g6Put4n === 'function') g6Put4n(w, placed, free, seed);   // 灰色にちらつく壁（Level 0.6η へ）
  for (const r of rooms) {
    const B = r.K.BOX, W2 = r.w + 2, H2 = r.h + 2; r.cb = B(-1, -1, r.w + 1, r.h + 1, r.H, r.H + .02, { tex: r.type === 'gym' ? T.roof : T.ceil, map: true, far: 90, ts: r.type === 'gym' ? 64 : 128, col: [346, 346, 346] });
    for (const d of r.doors) {
      const [dx, dy] = L4N.DV[d.side], c = d.c, ns = d.side < 2, at = (a0, a1, d0, d1, z0, z1, o) => { const p = d.side === 0 ? -d1 : d.side === 1 ? r.h + d0 : d.side === 2 ? -d1 : r.w + d0, e = p + (d1 - d0); return ns ? B(c + a0, p, c + a1, e, z0, z1, o) : B(p, c + a0, e, c + a1, z0, z1, o); }, wl = T.walls[(r.wallSide && r.wallSide[d.side]) ?? r.wall].near;   // d0・d1：部屋の内側の壁の面から外へ
      d.top = [at(0, 1, 0, 1, L4N.DH, 1, { tex: wl, far: 60 })]; for (let z = 1; z < r.H; z++) d.top.push(at(0, 1, 0, 1, z, z + 1, { tex: wl, fit: true, far: 60 })); for (const [a, b] of [[-.07, 0], [1, 1.07]]) at(a, b, -.03, .03, 0, 1, { tex: T.frame, far: 34 }); at(0, 1, -.03, .03, L4N.DH, 1, { tex: T.frame, far: 34 });
      if (r.type === 'gym') at(-.6, 1.6, -.02, 0, 1.05, 1.5, { tex: T.sign([[['北', '南', '西', '東'][d.side] + 'の扉', 64, 64, 40, '#fff', 118, .5]], [70, 104, 140]), fit: true, far: 40 });
      d.leaf = at(0, 1, .975, 1.025, 0, L4N.DH, { tex: [...T.doors, T.store, T.noisy][d.e.tex], fit: true, solid: true, far: 34 }); d.lx = [d.leaf.x0, d.leaf.x1, d.leaf.y0, d.leaf.y1]; d.ns = ns; const ux = ns ? c + .5 : d.side === 2 ? -.7 : r.w + .7, uy = ns ? (d.side === 0 ? -.7 : r.h + .7) : c + .5; d.use = r.K.use(ux, uy, 'l4ndoor', { door: d }); d.dir = [dx, dy];
      if (d.e.noisy) { d.glow = at(0, 1, 1.03, 1.05, 0, L4N.DH, { col: [255, 226, 170], emit: 1.2 }); r.lamps.push([ns ? c + .5 : ux, ns ? uy : c + .5, .12, 2]); }
    }
    // 明るさ：灯りからの距離と、壁ぎわ・物の下の陰
    const lw = W2 * LR, lh = H2 * LR, lm = r.lm = new Float32Array(lw * lh), fm = r.fm = new Float32Array(lw * lh); for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) { const x = (i + .5) / LR - 1, y = (j + .5) / LR - 1; let v = r.amb; for (const [a, b, p, q] of r.lamps) { const d = Math.hypot(x - a, y - b) / q; if (d < 1) v += p * (1 - d) * (1 - d) * 1.5; } const e = Math.min(x, y, r.w - x, r.h - y); if (e < 0) v *= Math.max(.55, 1 + e * .45); v = v > .8 ? .8 + (1 - Math.exp(-(v - .8) * 1.6)) * .28 : v; lm[j * lw + i] = v; fm[j * lw + i] = v; }
    for (const b of r.boxes) if (b.z0 < .3 && b.z1 > .04 && b.L === undefined && (b.x1 - b.x0) * (b.y1 - b.y0) > .02 && b !== r.cb) for (let j = Math.max(0, Math.floor((b.y0 + .75) * LR)); j < Math.min(lh, (b.y1 + 1.25) * LR); j++) for (let i = Math.max(0, Math.floor((b.x0 + .75) * LR)); i < Math.min(lw, (b.x1 + 1.25) * LR); i++) { const x = (i + .5) / LR - 1, y = (j + .5) / LR - 1, d = Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1)); if (d < .4) fm[j * lw + i] = Math.min(fm[j * lw + i], lm[j * lw + i] * (.62 + d * .95)); }
    // 扉の上の壁：となりの壁（マス目の壁）と同じ明るさにする
    for (const d of r.doors) { const i = Math.round(((d.side < 2 ? d.c + .5 : d.side === 2 ? .1 : r.w - .1) + 1) * LR), j = Math.round(((d.side < 2 ? d.side === 0 ? .1 : r.h - .1 : d.c + .5) + 1) * LR), v = lm[Math.min(lh - 1, j) * lw + Math.min(lw - 1, i)] * (d.side < 2 ? 1.2 : 1.66); d.top.forEach((b, k) => { b.L = v * (k ? Math.exp(-(k - .5) * .45) : 1); }); }
    // 絵本や人をふくめ、場所を世界の座標へ
    r.px = r.ox; r.py = r.oy; for (const b of r.boxes) { b.x0 += r.ox; b.x1 += r.ox; b.y0 += r.oy; b.y1 += r.oy; } for (const s of r.sprites) { s.x += r.ox; s.y += r.oy; if (s.bx !== undefined) { s.bx += r.ox; s.by += r.oy; } } for (const d of r.doors) d.lx = [d.lx[0] + r.ox, d.lx[1] + r.ox, d.lx[2] + r.oy, d.lx[3] + r.oy];
    for (const b of r.boxes) if (b.L === undefined && !b.emit) { const i = Math.max(0, Math.min(lw - 1, ((b.x0 + b.x1) / 2 - r.ox + 1) * LR | 0)), j = Math.max(0, Math.min(lh - 1, ((b.y0 + b.y1) / 2 - r.oy + 1) * LR | 0)); b.L = lm[j * lw + i]; }
  }
  Object.assign(w, { noCeil: true, boxes: [], boxFar: 20, boxMin: 1.4, rooms, edges, gym, noisy, mounted: [], cur: car, spawn: { x: car.ox + .5, y: car.oy + 1.72, a: -.12 } });
  l4nMount(w, [car]); return w;
}
// 人の形：k は大きさ（こどもは .6〜.7）
const L4N_LOOK = [{ s: [74, 122, 160], p: [62, 66, 84], h: [58, 42, 34], a: [226, 190, 96] }, { s: [118, 142, 96], p: [70, 62, 54], h: [140, 136, 130] }, { s: [226, 150, 70], p: [72, 92, 130], h: [44, 34, 30] }, { s: [222, 128, 150], p: [120, 96, 140], h: [92, 60, 38] }, { s: [96, 168, 132], p: [90, 84, 74], h: [36, 30, 30] }, { s: [232, 206, 104], p: [76, 104, 146], h: [120, 74, 40] }];
function l4nPerson(K, x, y, dir, k, look, id, o) {
  const fx = dir === 2 ? -1 : dir === 3 ? 1 : 0, fy = dir === 0 ? -1 : dir === 1 ? 1 : 0, L = L4N_LOOK[look], sk = [[226, 184, 152], [206, 160, 126], [240, 200, 168]][look % 3], hd = 1 + (1 - k) * .55;   // こどもは、頭が大きめ
  const B = (s, f, hs, hf, z0, z1, col, ex) => { s *= k; f *= k; hs *= k; hf *= k; const cx = x - fy * s + fx * f, cy = y + fx * s + fy * f, ax = Math.abs(fy) * hs + Math.abs(fx) * hf, ay = Math.abs(fx) * hs + Math.abs(fy) * hf; K.BOX(cx - ax, cy - ay, cx + ax, cy + ay, z0 * k, z1 * k, { tex: l61ClothTex, col, ts: 256, far: 26, ...ex }); };
  for (const s of [-.06, .06]) { B(s, 0, .045, .055, .03, .3, L.p); B(s, .02, .05, .075, 0, .035, [70, 60, 56]); } B(0, 0, .135, .085, .3, .53, L.s); if (L.a) B(0, .088, .1, .006, .24, .48, L.a); for (const s of [-.17, .17]) { B(s, 0, .035, .045, .36, .52, L.s); B(s, .01, .03, .04, .29, .36, sk); } B(0, 0, .04, .04, .53, .56, sk);
  const z = .555, h = .16 * hd, r = .07 * hd; B(0, 0, r * .9, r * .9, z, z + h * .25, sk); B(0, 0, r, r, z + h * .25, z + h * .8, sk); B(0, -.012, r * 1.09, r * 1.02, z + h * .66, z + h * 1.06, L.h); B(0, -r * .75, r * 1.09, r * .4, z + h * .2, z + h * .8, L.h); B(0, -.01, r * .8, r * .8, z + h * 1.06, z + h * 1.16, L.h); for (const s of [-.4, .4]) B(s * r, r, .009 * hd, .004, z + h * .42, z + h * .56, [28, 22, 22], { far: 10 }); B(0, r, .014 * hd, .003, z + h * .2, z + h * .24, [170, 90, 84], { far: 8 });
  return K.use(x, y, id, { r: .15 * k + .03, tex: L4NT.balloon[0], w: .1, h: .1, ...o });
}
// 部屋 r を (x, y) へ動かす（箱・置物・扉ごと）
function l4nMove(r, x, y) {
  const dx = x - r.px, dy = y - r.py; if (!dx && !dy) return; r.px = x; r.py = y; for (const b of r.boxes) { b.x0 += dx; b.x1 += dx; b.y0 += dy; b.y1 += dy; } for (const s of r.sprites) { s.x += dx; s.y += dy; if (s.bx !== undefined) { s.bx += dx; s.by += dy; } } for (const d of r.doors) { d.lx[0] += dx; d.lx[1] += dx; d.lx[2] += dy; d.lx[3] += dy; }
}
// 扉 d の向こう側へ、相手の部屋を運ぶときの左上
function l4nBeside(d) { const a = d.r, b = d.to, p = d.pair; return d.side === 0 ? [a.px + d.c - p.c, a.py - b.h - 2] : d.side === 1 ? [a.px + d.c - p.c, a.py + a.h + 2] : d.side === 2 ? [a.px - b.w - 2, a.py + d.c - p.c] : [a.px + a.w + 2, a.py + d.c - p.c]; }
// 世界に出す部屋を入れ替える（マス目・床・明るさ・箱・置物）
function l4nMount(w, list) {
  const { MW, map, LR, LW } = w; for (const [i, r] of (w.dug || [])) map[i] = r; w.dug = []; w.floor.fill(0);
  for (const r of list) {
    for (let y = -1; y <= r.h; y++) for (let x = -1; x <= r.w; x++) {
      const i = (r.py + y) * MW + r.px + x, inn = x >= 0 && y >= 0 && x < r.w && y < r.h, d = !inn && r.doors.find(d => d.side === 0 ? y === -1 && x === d.c : d.side === 1 ? y === r.h && x === d.c : d.side === 2 ? x === -1 && y === d.c : x === r.w && y === d.c); if (i < 0 || i >= map.length) continue;
      if (inn || d) { w.dug.push([i, map[i]]); map[i] = 0; w.floorVar[i] = r.fl ? r.fl(Math.max(0, Math.min(r.w - 1, x)), Math.max(0, Math.min(r.h - 1, y))) : r.floor; if (r.hole && x === r.hole[0] && y === r.hole[1]) w.floor[i] = F_HOLE; } else { const s = y === -1 ? 0 : y === r.h ? 1 : x === -1 ? 2 : 3; w.wallVar[i] = (r.wallSide && r.wallSide[s]) ?? r.wall; }
    }
    const lw = (r.w + 2) * LR, lh = (r.h + 2) * LR, x0 = (r.px - 1) * LR, y0 = (r.py - 1) * LR; for (let j = 0; j < lh; j++) if (y0 + j >= 0 && y0 + j < w.LH) for (let i = 0; i < lw; i++) { const k = (y0 + j) * LW + x0 + i; w.lmap[k] = r.lm[j * lw + i]; w.fmap[k] = r.fm[j * lw + i]; }
  }
  w.nmask = null; w.mounted = list; const mp = w.sprites.filter(s => s.mp); w.boxes = list.flatMap(r => r.boxes); w.sprites = [...list.flatMap(r => r.sprites), ...mp];
  // 同じ扉が 2 枚重ならないように、今いる部屋の側だけを見せる
  for (const r of list) for (const d of r.doors) { const dup = r !== list[0] && list.includes(d.to) && w.link === d.e; d.leaf.hidden = dup; d.use.use = dup ? null : 'l4ndoor'; if (dup) d.leaf.solid = false; }
}
