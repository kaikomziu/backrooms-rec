// ---------- Level -382η（チーズプリン）の間取り ----------
// ・1 棟 = 4×4 の区画と、そのあいだの廊下（幅 2）。棟の東西南北の扉から隣の棟へ、どこまでも続く。棟は座標（wx, wy）と種で決まり、戻れば同じ棟に出る
// ・区画：客室（6 部屋）・大広間（2 区画分）・庭園（2×2 区画分。空が開いていて、川と橋がある）・レストラン・図書室・物置・白いチーズプリンの部屋（はじめの棟には無い）
// ・描き方は軍事病院（render/hospital.js）と共用（w.hosp）。庭の木と草は w.cards。w.jig はゆれるプリン
const T_CPD = 84, T_CWING = 85, T_CMOON = 86, T_CM15 = 195;
const CP = { P: 12, N: 4, S: 52, MID: 25 };
const cpWhite = (seed, wx, wy) => Math.abs(wx) + Math.abs(wy) >= 2 || (wx || wy) && l9Hash(seed, wx * 31 + wy, 382) < .4;

// ================= 家具 =================
const CPF = {
  // プリン。k：0 キャラメル / 1 白いレアチーズ / 2 四角いキャラメルチーズ。s：大きさ
  pud(B, x, y, z, s, k = 0, plate = true) {
    const T = CPT; if (plate) B.cyl(x, y, z + .004 * s, 'z', .1 * s, .004 * s, T.paint, T.paint, 12); z += .008 * s;
    if (k === 2) { B.box(x - .055 * s, y - .04 * s, x + .055 * s, y + .04 * s, z, z + .06 * s, T.pud); B.box(x - .055 * s, y - .04 * s, x + .055 * s, y + .04 * s, z + .06 * s, z + .072 * s, T.cara2); return; }
    const n = 12, a = [[.068, 0], [.064, .035], [.052, .078]], tex = k ? T.white : T.pud;
    for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const p = i / n * 6.2832, q = (i + 1) / n * 6.2832, m = (p + q) / 2, pt = (t, r) => [x + Math.cos(t) * a[r][0] * s, y + Math.sin(t) * a[r][0] * s, z + a[r][1] * s]; B.quad([pt(p, j + 1), pt(q, j + 1), pt(q, j), pt(p, j)], [p * .1, 0, q * .1, 0, q * .1, .1, p * .1, .1], [Math.cos(m), Math.sin(m), 0], tex); }
    B.cyl(x, y, z + .081 * s, 'z', .053 * s, .004 * s, k ? T.pud : T.cara2, k ? T.white : T.cara2, 12); // 垂れたカラメル：側面に沿わせる
    if (!k) for (const [t, d, e] of [[.2, .16, .03], [.95, .12, .05], [1.8, .2, .022], [2.7, .11, .045], [3.4, .17, .03], [4.3, .13, .05], [5.2, .2, .026]]) { const rr = h => (h > .035 ? .064 - (h - .035) * .28 : .068 - h * .115) + .0012, pt = (a, h) => [x + Math.cos(a) * rr(h) * s, y + Math.sin(a) * rr(h) * s, z + h * s], N = [Math.cos(t), Math.sin(t), 0], m = (.08 + e) / 2; B.quad([pt(t - d * 1.3, .08), pt(t + d * 1.3, .08), pt(t + d, m), pt(t - d, m)], [0, 0, .1, 0, .1, .1, 0, .1], N, T.cara2); B.quad([pt(t - d, m), pt(t + d, m), pt(t + d * .5, e), pt(t - d * .5, e)], [0, 0, .1, 0, .1, .1, 0, .1], N, T.cara2); }
  },
  ice(B, x, y, z) { const T = CPT; B.cyl(x, y, z + .03, 'z', .012, .03, T.metal, T.metal, 6); B.cyl(x, y, z + .075, 'z', .042, .018, T.metal, T.metal, 10); B.cyl(x, y, z + .11, 'z', .036, .02, T.pud, T.cara2, 10); B.cyl(x, y, z + .14, 'z', .022, .012, T.pud, T.cara2, 8); },
  // 焼菓子：まるい笑顔と、背の高い人影（虫に見える形は使わない）
  cookie(B, x, y, z, k) { const T = CPT; if (k) { B.box(x - .012, y - .07, x + .012, y + .03, z, z + .014, T.cookie); B.cyl(x, y + .05, z + .007, 'z', .022, .007, T.cookie, T.cookie, 8); for (const s of [-1, 1]) B.box(x + s * .024 - .006, y - .075, x + s * .024 + .006, y + .022, z, z + .012, T.cookie); return; } B.cyl(x, y, z + .008, 'z', .045, .008, T.cookie, T.cookie, 10); for (const s of [-1, 1]) B.box(x + s * .016 - .006, y + .008, x + s * .016 + .006, y + .018, z + .016, z + .019, T.paint); B.box(x - .024, y - .02, x + .024, y - .011, z + .016, z + .019, T.paint); },
  bed(B, S) { const T = CPT; B.box(-.38, -.55, .38, .5, .04, .15, T.wood); B.box(-.37, -.54, .37, .48, .15, .25, T.linen); B.box(-.39, -.57, .39, .16, .2, .262, T.rug); B.box(-.4, .5, .4, .55, 0, .46, T.sofa); B.box(-.42, .49, .42, .56, .46, .49, T.gold); for (const s of [-1, 1]) B.box(s * .18 - .15, .26, s * .18 + .15, .45, .25, .315, T.linen); S.push([-.4, -.57, .4, .56]); },
  lamp(B, S, lit) { const T = CPT; B.box(-.13, -.12, .13, .12, 0, .22, T.wood); B.box(-.15, -.14, .15, .14, .22, .235, T.paint); B.cyl(0, 0, .28, 'z', .014, .045, T.gold, T.gold, 6); B.cyl(0, 0, .37, 'z', .075, .05, T.flame, T.flame, 10); for (const q of B.Q.slice(-20)) for (let k = 0; k < 12; k++) q.L[k] = lit ? 1.5 : .8; S.push([-.15, -.14, .15, .14]); },
  // 折りたたみ脚の盆の台：電気ケトル・白いポット・縞のカップ・小袋
  tray(B, S) {
    const T = CPT, z = .3; for (const s of [-1, 1]) { B.bar([-.17, s * .1, 0], [.17, s * .1, z], .009, T.tray); B.bar([.17, s * .1, 0], [-.17, s * .1, z], .009, T.tray); } B.bar([0, -.1, .15], [0, .1, .15], .007, T.tray);
    B.box(-.23, -.14, .23, .14, z, z + .012, T.tray); for (const s of [-1, 1]) { B.box(-.23, s * .14 - .006, .23, s * .14 + .006, z, z + .05, T.tray); B.box(s * .23 - .006, -.14, s * .23 + .006, .14, z, z + .075, T.tray); }
    B.cyl(-.15, -.05, z + .07, 'z', .042, .058, T.linen, T.dark, 10); B.box(-.205, -.06, -.19, -.04, z + .03, z + .12, T.linen); B.cyl(-.03, -.06, z + .05, 'z', .042, .036, T.paint, T.paint, 10); B.cyl(-.03, -.06, z + .094, 'z', .012, .008, T.paint, T.paint, 6); B.bar([.01, -.06, z + .04], [.045, -.06, z + .075], .007, T.paint);
    for (const x of [-.03, .05]) { B.cyl(x, .05, z + .034, 'z', .027, .022, T.paint, T.dark, 8); B.cyl(x, .05, z + .036, 'z', .0275, .005, T.dark, T.dark, 8); } B.box(.08, -.08, .17, -.03, z + .012, z + .07, T.paint); for (let k = 0; k < 4; k++) B.box(.088 + k * .02, -.07, .1 + k * .02, -.04, z + .06, z + .1, k % 2 ? T.cara2 : T.sofa); B.box(.12, .03, .19, .09, z + .012, z + .03, T.linen); S.push([-.24, -.15, .24, .15]);
  },
  bin(B, S) { const T = CPT; B.cyl(0, 0, .09, 'z', .085, .09, T.paint, T.dark, 12); B.cyl(0, 0, .185, 'z', .092, .012, T.gold, T.dark, 12); S.push([-.08, -.08, .08, .08]); },
  luggage(B, S) { const T = CPT; for (const s of [-1, 1]) { B.bar([-.14, s * .18, 0], [.14, s * .18, .24], .012, T.wood); B.bar([.14, s * .18, 0], [-.14, s * .18, .24], .012, T.wood); } for (const s of [-1, 1]) B.bar([s * .14, -.2, .24], [s * .14, .2, .24], .012, T.wood); B.box(-.13, -.17, .13, .17, .245, .41, T.dark); B.bar([-.02, -.07, .41], [-.02, -.04, .47], .008, T.dark); B.bar([-.02, .07, .41], [-.02, .04, .47], .008, T.dark); B.bar([-.02, -.04, .47], [-.02, .04, .47], .008, T.dark); S.push([-.16, -.2, .16, .2]); },
  sofa(B, S, w = .5) { const T = CPT; B.box(-w, -.17, w, .2, .05, .18, T.sofa); B.box(-w, .12, w, .22, .18, .4, T.sofa); for (const s of [-1, 1]) { B.box(s * w - .05, -.17, s * w + .05, .22, .05, .27, T.sofa); for (const y of [-.14, .18]) B.cyl(s * (w - .04), y, .025, 'z', .016, .025, T.gold, T.gold, 6); } S.push([-w - .05, -.17, w + .05, .22]); },
  chair(B, S) { const T = CPT; for (const [x, y] of [[-.09, -.09], [.09, -.09], [-.09, .09], [.09, .09]]) B.bar([x, y, 0], [x, y, y > 0 ? .4 : .18], .009, T.wood); B.box(-.1, -.1, .1, .1, .17, .195, T.sofa); B.box(-.09, .083, .09, .097, .26, .39, T.sofa); if (S) S.push([-.1, -.1, .1, .1]); },
  round(B, S, r = .3) { const T = CPT; B.cyl(0, 0, .14, 'z', r * .82, .14, T.linen, T.linen, 14); B.cyl(0, 0, .285, 'z', r, .008, T.linen, T.linen, 14); S.push([-r * .8, -r * .8, r * .8, r * .8]); },
  shelf(B, S, L) { const T = CPT; B.box(-L / 2, -.09, L / 2, .1, 0, .88, T.wood); B.wall(false, -.1, -L / 2 + .03, L / 2 - .03, .05, .85, [0, -1, 0], T.books, { step: 1 }); B.box(-L / 2 - .02, -.12, L / 2 + .02, .1, .88, .91, T.gold); S.push([-L / 2, -.11, L / 2, .1]); },
  pic(B, k, w = .42, h = .42) { B.box(-w / 2, -.012, w / 2, 0, .42, .42 + h, CPT.gold); B.wall(false, -.014, -w / 2, w / 2, .42, .42 + h, [0, -1, 0], CPT['pic' + k], { fit: true, step: 9 }); },
};

// ================= 1 棟 =================
function buildLevel382(seed, wx = 0, wy = 0) {
  cpTex(); const ws = (seed ^ Math.imul(wx * 7919 + 17, 73856093) ^ Math.imul(wy * 6271 + 5, 19349663)) >>> 0, R = mulberry32(ws), MW = CP.S, MH = MW, n = MW * MH, at = (x, y) => y * MW + x, map = new Uint8Array(n), fv = new Uint8Array(n), mask = new Uint8Array(n).fill(1), lit = new Uint8Array(n), H = Math.PI / 2;
  for (let i = 0; i < MW; i++) map[at(i, 0)] = map[at(i, MW - 1)] = map[at(0, i)] = map[at(MW - 1, i)] = T_WALL;
  const o = i => 3 + CP.P * i, used = new Set(), key = (i, j) => i + ',' + j, take = (...a) => a.forEach(([i, j]) => used.add(key(i, j)));
  const ring = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1) map[at(x, y)] = T_WALL; };
  const fill = (x0, y0, w, h, v) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) fv[at(x, y)] = v; }, skins = [], Z = {};
  // ---- 庭園 ----
  const gi = (R() * 3) | 0, gj = (R() * 3) | 0, G = Z.garden = { x: o(gi), y: o(gj), w: 22, h: 22 }; take([gi, gj], [gi + 1, gj], [gi, gj + 1], [gi + 1, gj + 1]); ring(G.x, G.y, 22, 22);
  for (const k of [10, 11]) for (const e of [0, 21]) map[at(G.x + k, G.y + e)] = map[at(G.x + e, G.y + k)] = 0;
  fill(G.x, G.y, 22, 22, 4); for (let k = 0; k < 22; k++) for (const e of [10, 11]) fv[at(G.x + k, G.y + e)] = fv[at(G.x + e, G.y + k)] = 5; const ry = G.ry = G.y + (R() < .5 ? 15 : 4); for (let x = G.x + 1; x < G.x + 21; x++) for (let y = ry; y < ry + 3; y++) if (x < G.x + 10 || x > G.x + 11) fv[at(x, y)] = 6;
  for (let y = G.y; y < G.y + 22; y++) for (let x = G.x; x < G.x + 22; x++) if (!map[at(x, y)]) mask[at(x, y)] = 0; skins.push([G, 'out']);
  // ---- 大広間（横に 2 区画） ----
  const pairs = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (!used.has(key(i, j)) && !used.has(key(i + 1, j))) pairs.push([i, j]);
  const [hi, hj] = pairs[(R() * pairs.length) | 0], A = Z.hall = { x: o(hi), y: o(hj), w: 22, h: 10 }; take([hi, hj], [hi + 1, hj]); ring(A.x, A.y, 22, 10); for (const k of [10, 11]) map[at(A.x + k, A.y)] = map[at(A.x + k, A.y + 9)] = 0; fill(A.x, A.y, 22, 10, 1); skins.push([A, 'hall']);
  // ---- のこりの区画 ----
  const rest = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (!used.has(key(i, j))) rest.push([i, j]); for (let k = rest.length - 1; k > 0; k--) { const m = (R() * (k + 1)) | 0; [rest[k], rest[m]] = [rest[m], rest[k]]; }
  const kinds = ['rest', 'lib', 'store']; if (cpWhite(seed, wx, wy)) kinds.push('white'); if (R() < .5) kinds.push('rest'); const guests = [], blocks = [];
  rest.forEach(([i, j], q) => { const b = { x: o(i), y: o(j), w: 10, h: 10, k: kinds[q] || 'guest' }; blocks.push(b); if (b.k !== 'guest' && !Z[b.k]) Z[b.k] = b; ring(b.x, b.y, 10, 10); });
  for (const b of blocks) {
    if (b.k === 'guest') {
      for (let k = 1; k < 9; k++) { map[at(b.x + 3, b.y + k)] = map[at(b.x + 6, b.y + k)] = T_WALL; map[at(b.x + k, b.y + 5)] = T_WALL; }
      for (let c = 0; c < 3; c++) for (const top of [1, 0]) { const du = R() < .6 ? 1 : 0, a = b.x + 1 + c * 3, g = { a, b: b.y + (top ? 1 : 6), h: top ? 4 : 3, top, du }; const dx = top ? a + du : a + 1 - du, dy = top ? b.y : b.y + 9; g.door = at(dx, dy); g.dx = dx; g.dy = dy; map[g.door] = T_CPD; guests.push(g); lit[at(a, g.b + 1)] = 2; }
    } else {
      const m = 4 + ((R() * 2) | 0); b.dx = b.x + m; b.dy = b.y + (R() < .5 ? 0 : 9); map[at(b.dx, b.dy)] = 0; fill(b.x + 1, b.y + 1, 8, 8, b.k === 'rest' ? 2 : b.k === 'white' ? 3 : b.k === 'lib' ? 1 : 0); skins.push([b, b.k === 'rest' ? 'kwall' : b.k === 'white' ? 'white' : b.k === 'lib' ? 'cara' : 'cream']);
      if (b.k === 'white') { fv[at(b.dx, b.dy)] = 3; const y = b.dy === b.y ? b.y + 8 : b.y + 1; for (let k = 1; k < 9; k++) map[at(b.x + k, y)] = T_WALL; map[at(b.dx, y)] = T_CMOON; b.my = y; }
    }
  }
  // ---- 大広間の西の壁：地階（Level -1.5η）への扉 ----
  map[at(A.x, A.y + 4)] = T_CM15;
  // ---- 隣の棟への扉 ----
  const M = CP.MID; for (const [x, y] of [[0, M], [MW - 1, M], [M, 0], [M, MW - 1]]) map[at(x, y)] = T_CWING;
  // ---- 明かり：廊下は 4 マスごと ----
  const cor = x => (x - 1) % CP.P < 2 && x > 0 && x < MW - 1; for (let y = 1; y < MW - 1; y++) for (let x = 1; x < MW - 1; x++) if (!map[at(x, y)] && mask[at(x, y)]) { const cx = cor(x), cy = cor(y), hall = x > A.x && x < A.x + 21 && y > A.y && y < A.y + 9; if (hall) { if ((x - A.x) % 4 === 3 && (y - A.y) % 4 === 2) lit[at(x, y)] = 2; } else if (cx && (x - 1) % CP.P === 0 && y % 4 === 1 || cy && (y - 1) % CP.P === 0 && x % 4 === 1) lit[at(x, y)] = 2; }
  for (const b of blocks) if (b.k !== 'guest') for (const u of [2, 6]) for (const v of [2, 6]) lit[at(b.x + u, b.y + v)] = 2;
  const w = zhWorld({ name: 'level382', MW, MH, map, rand: R, seed: ws, ceilMask: mask, sky: [120, 176, 205], skyLow: [350, 285, 190], fogK: .03, fog: [176, 140, 90], ambient: .56, lightRadius: 4, lightPower: 1.5,
    tex: { walls: [CPT.wall], floor: CPT.carpet, floors: [CPT.carpet, CPT.parq, CPT.ktile, CPT.white, CPT.grass, CPT.path, CPT.water, CPT.rug], ceil: [CPT.ceil], light: CPT.light, deadLight: CPT.light, doors: { [T_CPD]: CPT.recM, [T_CWING]: CPT.recM, [T_CMOON]: CPT.moon, [T_CM15]: CPT.wall } }, floorVarFn: (x, y) => fv[at(x, y)], panelFn: (x, y) => lit[at(x, y)] });
  w.wallVar.fill(0); Object.assign(w, { zones: Z, wx, wy, gloss: 0, far: 26, cards: [], jig: [], faceTex: new Map(), guests, base: seed });
  // 区画の内側だけ、壁の絵を変える（廊下の側は、いつもの壁紙）
  for (const [z, t] of skins) for (let y = z.y + 1; y < z.y + z.h - 1; y++) for (let x = z.x + 1; x < z.x + z.w - 1; x++) if (!map[at(x, y)]) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b], f) => { const j = at(x + a, y + b); if (map[j] === T_WALL) w.faceTex.set(j * 4 + f, CPT[t]); });
  // 庭は、いつも明るい。戸口のまわりだけ少しずつ暗くなる。白い部屋も明るい
  for (const [z, v] of [[G, .93], ...(Z.white ? [[Z.white, 1.02]] : [])]) for (let j = z.y * w.LR; j < (z.y + z.h) * w.LR; j++) for (let i = z.x * w.LR; i < (z.x + z.w) * w.LR; i++) { const x = (i + .5) / w.LR, y = (j + .5) / w.LR, e = Math.min(x - z.x, z.x + z.w - x, y - z.y, z.y + z.h - y), k = v * (.86 + .14 * Math.min(1, e / 2)); w.lmap[j * w.LW + i] = w.fmap[j * w.LW + i] = k; }
  const { put, use } = zhPut(w), jig = (x, y, r, f, s = 1) => { const it = put(x, y, 0, r, f); w.jig.push({ q: it.q, base: it.q.map(q => q.P.slice()), x, y, k: 0, v: 0, s, ph: R() * 6 }); return it; };
  // ---- 客室 ----
  guests.forEach((g, gi) => {
    const r = (u, v) => g.top ? [g.a + u, g.b + v] : [g.a + 2 - u, g.b + g.h - v], a0 = g.top ? 0 : Math.PI, P = (u, v, a, rad, f) => { const p = r(u, v); return put(p[0], p[1], a0 + a, rad, f); }, U = (u, v, id, m) => { const p = r(u, v); use(p[0], p[1], id, m); };
    const s = g.du ? 1 : -1, X = u => s > 0 ? u : 2 - u, h = g.h;                                      // 扉の側を右に見立てる
    P(X(.5), .004, Math.PI, .4, B => CPF.pic(B, gi % 7 === 3 ? 1 : gi % 5 === 2 ? 2 : 0, .44, .44)); P(X(.52), .24, Math.PI, .4, CPF.tray); U(X(.52), .3, 'cptray', { k: gi }); P(X(.12), .5, 0, .2, CPF.bin);
    P(X(1.8), 1.02, s > 0 ? 0 : Math.PI, .4, CPF.luggage); U(X(1.8), 1.02, 'cpbag', { k: gi });
    P(X(.5), h - .6, 0, .9, CPF.bed); U(X(.55), h - .7, 'cpbed'); P(X(1.12), h - .18, 0, .3, (B, S) => CPF.lamp(B, S, true)); P(X(.5), h - .004, 0, .4, B => CPF.pic(B, (gi + 1) % 3, .5, .36));
    if (h > 3) { P(X(1.62), h - .3, -.5 * s, .7, (B, S) => CPF.sofa(B, S, .2)); }
    P(X(1), .012, Math.PI, .2, B => { B.box(-.03, 0, .03, .012, .46, .53, CPT.gold); B.box(-.045, 0, .045, .01, .83, .9, CPT.paint); });   // 真鍮のスイッチと、上の小さな白い箱
    const pk = r(X(1.12), h - .18); if (gi % 2) { jig(pk[0] + .07 * (g.top ? -1 : 1), pk[1] + .08 * (g.top ? -1 : 1), .15, B => CPF.pud(B, 0, 0, .235, .7, gi % 3)); use(pk[0], pk[1], 'cpeat', { k: gi % 3 }); }
  });
  // はじめから少しだけ開いている部屋もある
  const ajar = guests.filter((_, k) => k % 4 === 1); for (const g of ajar) cpOpen(w, g.door, put);
  // ---- 大広間：シャンデリア・巨大なプリン・長椅子 ----
  { const cx = A.x + 5.5, cy = A.y + 5, bx = A.x + 16.5;
    put(cx, cy, 0, 1.2, (B, S) => { B.cyl(0, 0, .09, 'z', .82, .09, CPT.linen, CPT.linen, 18); B.cyl(0, 0, .19, 'z', .86, .012, CPT.gold, CPT.paint, 18); S.push([-.72, -.72, .72, .72]); }); w.big = w.jig.length; jig(cx, cy, 1.3, B => CPF.pud(B, 0, 0, .2, 8.2, 0, false), 1.6); use(cx - .6, cy, 'cpbig'); use(cx + .6, cy, 'cpbig'); use(cx, cy - .6, 'cpbig'); use(cx, cy + .6, 'cpbig');
    for (const [x, y] of [[cx, cy - 2.6], [bx, cy]]) put(x, y, 0, .8, B => { B.bar([0, 0, 1], [0, 0, .86], .008, CPT.gold); for (let k = 0; k < 8; k++) { const a = k * .7854, X = Math.cos(a) * .42, Y = Math.sin(a) * .42; B.bar([0, 0, .8], [X, Y, .78], .008, CPT.gold); B.cyl(X, Y, .82, 'z', .012, .03, CPT.paint, CPT.paint, 6); B.quad([[X - .012, Y, .89], [X + .012, Y, .89], [X + .012, Y, .85], [X - .012, Y, .85]], [0, 0, .1, 0, .1, .1, 0, .1], [0, 1, 0], CPT.flame, { two: true, emit: [3, 3, 3] }); } B.cyl(0, 0, .82, 'z', .06, .05, CPT.gold, CPT.gold, 10); });
    put(bx, cy, 0, 1.6, B => B.flat(-1.6, -1.2, 1.6, 1.2, .006, 1, CPT.rug)); for (const [y, a] of [[-1.25, Math.PI], [1.25, 0]]) { put(bx, cy + y, a, .8, CPF.sofa); use(bx, cy + y * .9, 'cprest'); } for (const [x, a] of [[-1.7, H], [1.7, -H]]) put(bx + x, cy, a, .5, (B, S) => CPF.sofa(B, S, .2)); put(bx, cy, 0, .5, (B, S) => { B.box(-.36, -.2, .36, .2, .15, .175, CPT.wood); for (const [x, y] of [[-.32, -.16], [.32, -.16], [-.32, .16], [.32, .16]]) B.bar([x, y, 0], [x, y, .15], .014, CPT.gold); S.push([-.36, -.2, .36, .2]); }); jig(bx - .12, cy, .2, B => CPF.pud(B, 0, 0, .176, 1.1, 1)); put(bx + .2, cy, 0, .2, B => { B.cyl(0, 0, .2, 'z', .03, .025, CPT.pud, CPT.pud, 8); B.cyl(0, 0, .236, 'z', .005, .012, CPT.flame, CPT.flame, 5); }); use(bx + .1, cy, 'cpcandle');
    for (const x of [3, 8, 13, 19]) for (const y of [2, 8]) put(A.x + x, A.y + y, 0, .3, (B, S) => { B.box(-.13, -.13, .13, .13, 0, .1, CPT.gold); B.cyl(0, 0, .5, 'z', .1, .5, CPT.white, CPT.white, 12); B.box(-.13, -.13, .13, .13, .92, 1, CPT.gold); S.push([-.13, -.13, .13, .13]); }); }
  // ---- レストラン ----
  for (const b of blocks.filter(q => q.k === 'rest')) {
    const wall = b.dy === b.y ? 8.72 : 1.28; let q = 0;
    for (const u of [2, 5, 8]) for (const v of b.dy === b.y ? [2.6, 5.6] : [4.4, 7.4]) { const x = b.x + u - .0, y = b.y + v; if (Math.abs(x - b.dx - .5) < .7 && Math.abs(y - b.dy) < 1.6) continue; put(x, y, 0, .4, CPF.round); for (const s of [-1, 1]) put(x, y + s * .42, s > 0 ? 0 : Math.PI, .25, CPF.chair); const k = q++ % 4; for (const s of [-1, 1]) if (k < 3) jig(x + s * .04, y + s * .13, .15, B => CPF.pud(B, 0, 0, .293, .95, k)); else put(x, y + s * .12, 0, .1, B => CPF.ice(B, 0, 0, .293)); use(x, y, 'cpeat', { k }); }
    const sx = b.x + 5; put(sx, b.y + wall, wall > 5 ? 0 : Math.PI, 3.4, (B, S) => { B.box(-3.2, -.2, 3.2, .25, 0, .3, CPT.wood); B.box(-3.24, -.23, 3.24, .27, .3, .318, CPT.linen); for (let k = 0; k < 7; k++) CPF.cookie(B, -2.9 + k * .22, 0, .318, k % 2); for (let k = 0; k < 5; k++) CPF.ice(B, 1.9 + k * .24, 0, .318); S.push([-3.24, -.23, 3.24, .27]); }); for (let k = 0; k < 6; k++) jig(sx + (wall > 5 ? 1 : -1) * (-1.1 + k * .46), b.y + wall, .2, B => CPF.pud(B, 0, 0, .318, 1.5, k % 3)); const m = wall > 5 ? 1 : -1; use(sx - 2.2 * m, b.y + wall, 'cpcookie'); use(sx, b.y + wall, 'cpeat', { k: 0 }); use(sx + 2.4 * m, b.y + wall, 'cpeat', { k: 3 }); use(sx + 1.2 * m, b.y + wall, 'cptake');
  }
  // ---- 図書室 ----
  { const b = Z.lib, far = b.dy === b.y ? 8.88 : 1.12, a = far > 5 ? 0 : Math.PI; for (const u of [2.5, 7.5]) put(b.x + u, b.y + far, a, 1.6, (B, S) => CPF.shelf(B, S, 2.9)); for (const [u, g] of [[1.12, H], [8.88, -H]]) for (const v of [3.4, 6.6]) put(b.x + u, b.y + v, g, 1.5, (B, S) => CPF.shelf(B, S, 2.6)); use(b.x + 2.5, b.y + far, 'cpbook', { k: 0 }); use(b.x + 7.5, b.y + far, 'cpbook', { k: 1 }); use(b.x + 1.2, b.y + 5, 'cpbook', { k: 2 });
    put(b.x + 5, b.y + 5, 0, 1.2, B => B.flat(-1.2, -1.2, 1.2, 1.2, .006, 1, CPT.rug)); for (const s of [-1, 1]) { put(b.x + 5 + s * .8, b.y + 5, -s * H, .5, (B, S) => CPF.sofa(B, S, .2)); use(b.x + 5 + s * .75, b.y + 5, 'cprest'); } put(b.x + 5, b.y + 5, 0, .3, (B, S) => { CPF.round(B, S, .2); B.cyl(0, 0, .32, 'z', .035, .027, CPT.pud, CPT.pud, 8); B.cyl(0, 0, .36, 'z', .005, .014, CPT.flame, CPT.flame, 5); }); use(b.x + 5, b.y + 5.1, 'cpcandle'); }
  // ---- 物置：物資 ----
  { const b = Z.store; [[2.4, 0], [5, 1], [7.6, 2]].forEach(([u, k]) => { put(b.x + u, b.y + 5, H, 1, (B, S) => { B.box(-.8, -.25, .8, .25, .27, .3, CPT.wood); for (const [x, y] of [[-.74, -.2], [.74, -.2], [-.74, .2], [.74, .2]]) B.bar([x, y, 0], [x, y, .27], .02, CPT.wood); S.push([-.8, -.25, .8, .25]);
      if (k === 0) { for (const [x, z] of [[-.45, .02], [-.45, .05], [-.45, .08]]) for (let i = 0; i < 10; i++) { const p = i * .6283, q = p + .6283; B.bar([x + Math.cos(p) * .13, Math.sin(p) * .13, .3 + z], [x + Math.cos(q) * .13, Math.sin(q) * .13, .3 + z], .016, CPT.cookie); } B.cyl(.05, 0, .312, 'z', .06, .012, CPT.gold, CPT.paint, 12); B.box(.04, -.045, .06, .045, .325, .328, CPT.cara2); B.box(.35, -.08, .6, .08, .3, .43, CPT.wood); B.cyl(.42, -.085, .365, 'y', .04, .006, CPT.dark, CPT.dark, 10); B.bar([.55, 0, .43], [.62, 0, .6], .004, CPT.metal); }
      else if (k === 1) { B.bar([-.75, .05, .32], [.6, .05, .32], .014, CPT.wood); B.bar([.6, .05, .325], [.72, -.1, .325], .016, CPT.metal); B.bar([.72, -.1, .325], [.55, -.22, .325], .01, CPT.metal); for (const y of [-.1, -.18]) B.cyl(-.2, y, .34, 'z', .03, .04, CPT.pud, CPT.pud, 8); }
      else for (const [y, c] of [[-.12, 'wood'], [.1, 'dark']]) { const pt = i => [-.6 + i * .2, y + Math.sin(i / 6 * Math.PI) * .1, .32]; for (let i = 0; i < 6; i++) B.bar(pt(i), pt(i + 1), .01, CPT[c]); B.bar(pt(0), pt(6), .003, CPT.linen); B.bar([-.3, y - .03, .315], [.4, y - .03, .315], .004, CPT.wood); } });
      for (const v of k === 0 ? [['cprope', -.45], ['cpcomp', 0], ['cpradio', .45]] : k === 1 ? [['cpscythe', .4], ['cpcandle', -.3]] : [['cpbow', 0]]) use(b.x + u, b.y + 5 + v[1], v[0]); }); }
  { const b = Z.store, far = b.dy === b.y ? 8.88 : 1.12, a = far > 5 ? 0 : Math.PI; for (const u of [2.5, 7.5]) put(b.x + u, b.y + far, a, 1.5, (B, S) => { for (let k = 0; k < 4; k++) B.box(-1.2, -.16, 1.2, .1, .08 + k * .22, .1 + k * .22, CPT.wood); for (const s of [-1.2, 0, 1.2]) B.box(s - .015, -.16, s + .015, .1, 0, .78, CPT.wood); for (let k = 0; k < 14; k++) { const x = -1.05 + (k % 7) * .35 + R() * .05, z = .1 + (k / 7 | 0) * .22 + (u > 5 ? .22 : 0); if (R() < .4) B.box(x - .1, -.1, x + .1, .06, z, z + .1 + R() * .06, R() < .5 ? CPT.linen : CPT.path); else B.cyl(x, -.03, z + .05, 'z', .045, .05, R() < .5 ? CPT.sofa : CPT.paint, CPT.gold, 8); } S.push([-1.2, -.18, 1.2, .1]); });
    for (const [u, v, s, g] of [[1.5, 2.2, .3, .2], [1.45, 7.6, .26, -.3], [8.5, 2.4, .32, .1], [8.4, 7.4, .24, .5]]) put(b.x + u, b.y + v, g, .6, (B, S) => { B.box(-s, -s, s, s, 0, s * 1.5, CPT.wood); B.box(-s - .01, -s - .01, s + .01, s + .01, s * .7, s * .8, CPT.dark); if (s > .28) B.box(-s * .5, -s * .5, s * .5, s * .5, s * 1.5, s * 2.3, CPT.path); S.push([-s, -s, s, s]); }); }
  // ---- 白いチーズプリンの部屋：なめらかな白い山と、森と月の扉 ----
  if (Z.white) { const b = Z.white, side = b.dy === b.y; for (const [u, v, s] of [[2, 3, 5], [7.8, 4.6, 6.4], [2.3, 6.2, 7], [7.4, 2.6, 4]]) { jig(b.x + u, b.y + (side ? v : 10 - v), 1, B => CPF.pud(B, 0, 0, 0, s, 1, false), 1.4); const r = .055 * s; w.boxes.push({ x0: b.x + u - r, x1: b.x + u + r, y0: b.y + (side ? v : 10 - v) - r, y1: b.y + (side ? v : 10 - v) + r, z0: 0, z1: .6, hidden: true, solid: true }); } }
  // ---- 廊下の飾り ----
  for (let k = 0, q = 0; k < 400 && q < 34; k++) { const x = 1 + ((R() * 50) | 0), y = 1 + ((R() * 50) | 0); if (map[at(x, y)] || !(cor(x) || cor(y)) || !mask[at(x, y)] || fv[at(x, y)]) continue; const d = [[0, -1, Math.PI], [0, 1, 0], [-1, 0, H], [1, 0, -H]].find(([a, b]) => map[at(x + a, y + b)] === T_WALL && !w.pics?.has(at(x + a, y + b))); if (!d) continue; (w.pics ||= new Set()).add(at(x + d[0], y + d[1])); q++; const px = x + .5 + d[0] * .496, py = y + .5 + d[1] * .496; put(px, py, d[2], .4, B => CPF.pic(B, q % 3, .46, .44)); if (q % 3 === 0) { const tx = x + .5 + d[0] * .36, ty = y + .5 + d[1] * .36; put(tx, ty, d[2], .4, (B, S) => { B.box(-.24, -.1, .24, .1, .27, .29, CPT.wood); for (const s of [-.2, .2]) B.bar([s, 0, 0], [s, 0, .27], .014, CPT.gold); S.push([-.24, -.1, .24, .1]); }); jig(tx, ty, .15, B => CPF.pud(B, 0, 0, .29, .9, q % 2)); use(tx, ty, 'cpeat', { k: q % 2 }); } }
  // ---- 庭園：川・橋・木・草・屋根 ----
  { const cx = G.x + 11; for (const s of [0, 3]) for (const [a, b] of [[1, 10], [12, 21]]) { for (let x = a; x < b; x += 3) put(G.x + x + 1.5, ry + s, 0, 1.6, B => B.box(-1.5, -.06, 1.5, .06, 0, .035, CPT.path, { col: [225, 215, 200] })); } for (const [a, b] of [[1, 9.95], [12.05, 21]]) w.boxes.push({ x0: G.x + a, x1: G.x + b, y0: ry + .05, y1: ry + 2.95, z0: 0, z1: .1, hidden: true, solid: true });
    put(cx, ry + 1.5, 0, 2.2, (B, S) => { for (let k = 0; k < 14; k++) B.flat(-1, -1.75 + k * .25, 1, -1.51 + k * .25, .012, 1, CPT.wood); for (const s of [-1, 1]) { const z = k => .16 + .13 * Math.sin(k / 8 * Math.PI); for (let k = 0; k < 8; k++) { const y = -1.8 + k * .45; B.bar([s, y, z(k)], [s, y + .45, z(k + 1)], .022, CPT.paint); B.bar([s, y, 0], [s, y, z(k)], .016, CPT.paint); } B.bar([s, 1.8, 0], [s, 1.8, z(8)], .016, CPT.paint); S.push([s - .04, -1.8, s + .04, 1.8]); } }); use(cx, ry + 1.5, 'cpriver'); use(G.x + 6, ry + .1, 'cpriver'); use(G.x + 16, ry + 2.9, 'cpriver');
    const free = (x, y, m) => { for (const [a, b] of [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]]) { const i = at((x + a) | 0, (y + b) | 0); if (map[i] || fv[i] !== 4) return false; } return true; }, trees = [];
    for (let k = 0; k < 500 && trees.length < 15; k++) { const x = G.x + 1.6 + R() * 18.8, y = G.y + 1.6 + R() * 18.8; if (!free(x, y, .5) || trees.some(t => Math.hypot(t[0] - x, t[1] - y) < 2.4)) continue; trees.push([x, y]); const s = 1.3 + R() * .8; w.cards.push({ x, y, h: s, w: s * .8, t: CPB.tree[(R() * 3) | 0], f: R() < .5, k: 1 }); w.boxes.push({ x0: x - .09, x1: x + .09, y0: y - .09, y1: y + .09, z0: 0, z1: 1, hidden: true, solid: true }); }
    for (let k = 0; k < 330; k++) { const x = G.x + 1.1 + R() * 19.8, y = G.y + 1.1 + R() * 19.8; if (!free(x, y, .12)) continue; const s = .13 + R() * .14, j = R(); w.cards.push({ x, y, h: s, w: s * 1.6, t: CPB.tuft[j < .7 ? 0 : j < .85 ? 1 : 2], f: k & 1, k: .95, near: 11 }); }
    const bench = (x, y, a) => { put(x, y, a, .6, (B, S) => { for (let k = 0; k < 3; k++) B.box(-.42, -.11 + k * .075, .42, -.05 + k * .075, .15, .168, CPT.wood); for (let k = 0; k < 2; k++) B.box(-.42, .12, .42, .135, .24 + k * .08, .3 + k * .08, CPT.wood); for (const s of [-.34, .34]) { B.box(s - .015, -.1, s + .015, .1, 0, .15, CPT.gold); B.bar([s, .12, .1], [s, .14, .4], .012, CPT.gold); } S.push([-.42, -.12, .42, .14]); }); use(x, y, 'cprest'); }; bench(G.x + 9.5, G.y + 8.6, -H); bench(G.x + 12.6, G.y + 13.2, H);
    for (const [x, y] of [[9.6, 9.6], [12.4, 12.4], [9.6, 12.4], [12.4, 9.6]]) put(G.x + x, G.y + y, 0, .3, (B, S) => { B.bar([0, 0, 0], [0, 0, .72], .014, CPT.dark); B.box(-.05, -.05, .05, .05, .72, .84, CPT.flame, { emit: [1.5, 1.5, 1.4] }); B.box(-.065, -.065, .065, .065, .84, .86, CPT.dark); S.push([-.04, -.04, .04, .04]); });
    put(G.x + 7.4, G.y + 11, 0, 0, () => { });
    // 屋根：庭から見える、キャラメル色の瓦
    for (let k = 1; k < 21; k += 4) for (const [x, y, a] of [[k + 2, 1.3, 0], [k + 2, 20.7, Math.PI], [1.3, k + 2, -H], [20.7, k + 2, H]]) { const it = put(G.x + x, G.y + y, a, 3, B => { B.quad([[-2, -1.5, 1.62], [2, -1.5, 1.62], [2, -.12, .98], [-2, -.12, .98]], [0, 0, 4, 0, 4, 1.4, 0, 1.4], [0, .42, .9], CPT.roof, { two: true, emit: [1.05, 1.05, 1.05] }); B.quad([[-2, -.12, 1.0], [2, -.12, 1.0], [2, -.12, .95], [-2, -.12, .95]], [0, 0, 4, 0, 4, .05, 0, .05], [0, 1, 0], CPT.wood, { two: true }); if (k % 8 === 5) { B.box(-.2, -1.2, .1, -.95, 1.3, 1.95, CPT.path); B.box(-.23, -1.23, .13, -.92, 1.95, 2, CPT.cara2); } }); it.roof = true; } }
  // 川：水面に、空と木が映る
  w.wet = new Float32Array(w.LW * w.LH); for (let j = 0; j < w.LH; j++) for (let i = 0; i < w.LW; i++) if (fv[at((i / w.LR) | 0, (j / w.LR) | 0)] === 6) w.wet[j * w.LW + i] = 1.2;
  // ---- 出てくる所 ----
  const deep = guests.filter(g => g.h > 3), g0 = deep[(R() * deep.length) | 0]; w.first = g0; w.spawn = { x: g0.a + 1, y: g0.top ? g0.b + 2.05 : g0.b + g0.h - 2.05, a: (g0.top ? -H : H) }; w.put = put;
  // 地階への扉（立体）：濃い木の両開き。上に札と、下向きの矢印
  put(A.x + 1.002, A.y + 4.5, H, .9, B => { const T = CPT; for (const s of [-1, 1]) { B.box(s * .34 - .03, -.05, s * .34 + .03, 0, 0, .8, T.gold); const a = s < 0 ? -.31 : .004, b = s < 0 ? -.004 : .31; B.box(a, -.025, b, 0, 0, .74, T.dark); for (const [z0, z1] of [[.06, .33], [.4, .69]]) B.box(a + .04, -.035, b - .04, -.024, z0, z1, T.wood); B.cyl(s * .04, -.045, .37, 'z', .014, .03, T.gold, T.gold, 8); } B.box(-.37, -.05, .37, 0, .74, .8, T.gold); B.box(-.4, -.03, .4, 0, .83, .97, T.paint); B.wall(false, -.032, -.39, .39, .838, .962, [0, -1, 0], esPlate('The Habitable Basements', '↓ 地階', [58, 74, 66], '#f4f0dc', 6), { fit: true, flip: true, step: 9 }); }); w.faceTex.set(at(A.x, A.y + 4) * 4 + 1, CPT.hall);
  w.m15Spawn = { x: A.x + 1.75, y: A.y + 4.5, a: 0 };
  w.sideSpawn = { w: { x: 1.6, y: M + .5, a: 0 }, e: { x: MW - 1.6, y: M + .5, a: Math.PI }, n: { x: M + .5, y: 1.6, a: H }, s: { x: M + .5, y: MW - 1.6, a: -H } };
  return w;
}
// 客室の扉を開ける：壁を抜き、開いた戸の板を立てる
function cpOpen(w, i, put = w.put) {
  if (w.map[i] !== T_CPD) return; w.map[i] = 0; w.nmask = null; const g = w.guests.find(q => q.door === i), s = g.du ? 1 : -1, a0 = g.top ? 0 : Math.PI, X = g.dx + .5, Y = g.dy + .5;
  put(X, Y, a0, .9, (B, S) => { const x = s * .47; B.box(x - .012, .5, x + .012, 1.32, 0, .91, CPT.paint); for (const n of [-1, 1]) B.wall(true, x + n * .014, .5, 1.32, .01, .9, [n, 0, 0], CPT.rec, { fit: true, flip: n > 0, step: 9 }); for (const n of [-1, 1]) B.cyl(x + n * .03, 1.24, .4, 'z', .018, .018, CPT.gold, CPT.gold, 8);
    for (const n of [-1, 1]) { B.box(n * .47 - .03, -.5, n * .47 + .03, .5, 0, .93, CPT.paint); } B.box(-.5, -.5, .5, .5, .93, 1, CPT.paint); S.push([x - .02, .5, x + .02, 1.32]); });
}
