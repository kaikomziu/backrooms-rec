// ---------- Level 11（The Endless City：無限の都市）の地形 ----------
// ・30 マス四方の区画（まわりが道路、真ん中が街区）を、種から決まる並びで果てしなく作る。戻れば同じ街がある
// ・区画は 2 段で作る：l11Lay（ビルの並びと影。遠くまで） → l11Detail（部屋の中・車・信号・小物。近くだけ）
// ・着いた所のまわり 6x6 区画に、出口や店をひとそろい置く（l11Ring）。遠くにも、まばらにある
// ・面を組み立てる道具は Level 9・10 と共用（l10Kit）。描き方は render/city.js
const L11 = { S: 30, C0: 200, SW: 1.5, G: 1.25, INNER: 62, OUT: 80 };   // 区画の大きさ / 最初の区画 / 歩道の幅 / 1 階の高さ / 内側の街の半径（区画） / 地下鉄の行き先
const L11_N = [[0, -1], [0, 1], [1, 0], [-1, 0]];                 // 壁の向き（city.js の ctWall と同じ順）

// ---- 特別な建物 ----
const L11_SP = {
  store: { name: 'なんでも商店', bg: '#2f6e4c', fg: '#fff8e0' }, metro: { name: '地下街・地下鉄', bg: '#1d4f91', fg: '#ffffff' }, park: { name: '公園' },
  l0: { name: 'ZERO BUILDING', bg: '#c8b04a', fg: '#2a2410', lv: 0 }, l1: { name: '第一倉庫', bg: '#5c6064', fg: '#f0f0ea', lv: 1 }, l2: { name: '第二配管所', bg: '#4a3226', fg: '#f2c27a', lv: 2 },
  l3: { name: '第三発電所', bg: '#6a2a22', fg: '#ffe9c8', lv: 3 }, l4: { name: 'OFFICE FOUR', bg: '#dcdcd4', fg: '#2c3840', lv: 4 }, l5: { name: 'HOTEL FIVE', bg: '#4a1420', fg: '#f0cf84', lv: 5 },
  snack: { name: 'スナック 裏口', bg: '#5a1c50', fg: '#ffb8d8' }, apart: { name: 'コーポ十三', bg: '#e4dcc8', fg: '#4a3a2a' }, fox: { name: 'FOX', bg: '#1d3c8c', fg: '#ffffff' },
  lib: { name: '図書館', bg: '#3c5a44', fg: '#f4ecd0' }, sand: { name: '砂原ビル', bg: '#caa66a', fg: '#3a2a14' }, kyoto: { name: '京風の屋敷' }, house: { name: '日本風の民家' }, hole: { name: '穴のある広場' }, yuen: { name: '遊園地' }, void: { name: '白い扉の部屋' }, buffet: { name: 'ビュッフェ', bg: '#7a2414', fg: '#ffe6b0' }, bow: { name: '弓具 まとば', bg: '#23324a', fg: '#f0e2b8' },
};
const L11_NEAR = ['store', 'metro', 'park', 'tower'], L11_MID = ['l0', 'l1', 'l2', 'l3', 'l4', 'l5', 'snack', 'apart', 'fox', 'lib', 'kyoto', 'house'], L11_FARSP = ['sand', 'hole', 'park', 'store', 'metro', 'park', 'hole', 'kyoto', 'yuen'];
const L11_ANY = ['store', 'store', 'metro', 'l0', 'l1', 'l2', 'l3', 'l4', 'l5', 'snack', 'apart', 'apart', 'fox', 'lib', 'sand', 'kyoto', 'house', 'house', 'hole', 'hole', 'yuen'];
function l11Ring(seed) {
  const R = mulberry32(seed + 77), m = new Map(), mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ring = k => { const o = []; for (let j = -k; j < k; j++) for (let i = -k; i < k; i++) if (Math.max(i < 0 ? -i : i + 1, j < 0 ? -j : j + 1) === k) o.push([i, j]); return o; };
  [[1, L11_NEAR], [2, L11_MID], [3, L11_FARSP]].forEach(([k, l]) => { const c = mix(ring(k)); mix(l).forEach((s, i) => m.set(c[i][0] + ',' + c[i][1], s)); if (k === 3) { const v = c[l.length]; m.set(v[0] + ',' + v[1], 'void'); const b = c[l.length + 1]; m.set(b[0] + ',' + b[1], 'bow'); const u = c[l.length + 2]; m.set(u[0] + ',' + u[1], 'buffet'); } });   // void：外側の街だけ（l11Kind）
  return m;
}
// 出口のある街区の行き先。まだ無い階層のものは、ふつうのビルにする
const L11_NEED = { kyoto: 'Level 178', sand: 'Level 48', house: 'Level 478η' };
const l11Kind = (w, cx, cy) => { const k = l11Kind0(w, cx, cy); return L11_NEED[k] && !l20Has(L11_NEED[k]) ? 'tower' : k; };
function l11Kind0(w, cx, cy) {
  const { C0, OUT } = L11, a = w.ring.get((cx - C0) + ',' + (cy - C0)) || w.ring.get((cx - C0 - OUT) + ',' + (cy - C0)); if (a) return a === 'void' && cx < C0 + OUT / 2 ? 'tower' : a;
  const h = l9Hash(w.seed, cx, cy, 5), q = l9Hash(w.seed, cx, cy, 6);
  return h < .3 ? L11_ANY[(q * L11_ANY.length) | 0] : h < .4 ? 'park' : 'tower';
}
const l11RW = (w, v, i) => (i - L11.C0) % L11.OUT === 0 || l9Hash(w.seed, v ? 71 : 72, i) < .35 ? 3.4 : 2.3;   // 道の幅の半分：大通りか、ふつうの通り
const l11Key = (cx, cy) => cx * 4096 + cy;
const l11Outer = w => Math.max(Math.abs(cam.x / L11.S - L11.C0), Math.abs(cam.y / L11.S - L11.C0)) > L11.INNER;

// ================= 街区の並び =================
const L11_FAC = ['fins', 'stone', 'glass', 'bands', 'brick', 'paris', 'zakkyo', 'hk', 'arch', 'mansion'], L11_TALL = ['fins', 'stone', 'glass', 'bands', 'stone', 'glass', 'hk'];
const L11_TINT = [[1, 1, 1], [.94, .9, .84], [.88, .92, .98], [1.06, 1, .92], [.84, .84, .86], [.98, .92, .9]];
function l11Lay(w, cx, cy) {
  const key = l11Key(cx, cy); let c = w.lays.get(key); if (c) return c;
  const { S, SW, G } = L11, R = mulberry32((l9Hash(w.seed, cx, cy, 11) * 1e9) | 0), X = cx * S, Y = cy * S, pick1 = a => a[(R() * a.length) | 0];
  const sp = l11Kind(w, cx, cy), rl = l11RW(w, true, cx), rr = l11RW(w, true, cx + 1), rt = l11RW(w, false, cy), rb = l11RW(w, false, cy + 1);
  c = { cx, cy, sp, rl, rr, rt, rb, red: R() < .3, gt: L11G.walk, boxes: [], sh: [], cars: [], trees: [], room: null, on: false, ready: false, items: [], solids: [], uses: [], ramps: [] };
  const x0 = c.x0 = X + rl + SW, x1 = c.x1 = X + S - rr - SW, y0 = c.y0 = Y + rt + SW, y1 = c.y1 = Y + S - rb - SW;
  const box = (a, b, d, e, H, tall) => {
    const o = { x0: a, y0: b, x1: d, y1: e, H, fac: L11F[pick1(tall ? L11_TALL : L11_FAC)], store: L11S[pick1(['shop', 'shop', 'lobby', 'shutter', 'rust', 'plain'])], tint: pick1(L11_TINT) };
    c.boxes.push(o); c.sh.push(o);
    if (H > 11 && R() < .5) { const g = 1 + R() * 1.4, t = { ...o, x0: a + g, y0: b + g, x1: d - g, y1: e - g, z0: 3.25 + ((R() * 4) | 0) }; o.H = t.z0; c.boxes.push(t); c.sh.push(t); }   // 上が細くなるビル
    return o;
  };
  const lots = (special) => {
    const main = (cy === L11.C0 || cy === L11.C0 - 1) && cx < L11.C0 && cx > L11.C0 - 5, tallBlock = R() < .45 || main, nx = special ? 2 : 1 + ((R() * 2.6) | 0), ny = special ? 2 : 1 + ((R() * 2.6) | 0), al = R() < .6 ? 1.1 : 0, out = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const W1 = (x1 - x0) / nx, H1 = (y1 - y0) / ny, a = x0 + i * W1 + (i ? al / 2 : 0), b = y0 + j * H1 + (j ? al / 2 : 0), d = x0 + (i + 1) * W1 - (i < nx - 1 ? al / 2 : 0), e = y0 + (j + 1) * H1 - (j < ny - 1 ? al / 2 : 0);
      if (!special && nx * ny > 2 && R() < .13) { out.push(null); continue; }                       // 空き地
      const H = tallBlock ? G + (main ? 9 : 7) + ((R() * R() * 22) | 0) : G + 1 + ((R() * 7) | 0);
      out.push(Object.assign(box(a, b, d, e, H, H > 9), { i, j, nx, ny }));
    }
    return out;
  };
  if (sp === 'park' || sp === 'yuen') c.gt = L11G.grass;
  else if (sp === 'kyoto' || sp === 'house') { c.gt = L11G.gravel; }
  else if (sp === 'hole') { c.gt = L11G.tile; box(x0 + 1, y0 + 1, (x0 + x1) / 2 - 1, y1 - 1, G + 8 + ((R() * 12) | 0), true); }
  else if (sp === 'tower') { c.gt = R() < .5 ? L11G.walk : L11G.tile; lots(false); }
  else {
    const L = lots(true), b = L[(l9Hash(w.seed, cx, cy, 12) * 4) | 0], vert = R() < .5, side = vert ? (b.i ? 2 : 3) : (b.j ? 1 : 0), n = L11_N[side], P = L11_SP[sp];
    // 上が細くなるビルでも、下の段は必ず 2 階ぶんより高い
    const hw = (side < 2 ? b.x1 - b.x0 : b.y1 - b.y0) / 2, hd = (side < 2 ? b.y1 - b.y0 : b.x1 - b.x0) / 2, wide = sp === 'store' || sp === 'metro';
    b.fac = L11F[sp === 'apart' ? 'mansion' : sp === 'lib' ? 'paris' : sp === 'l5' ? 'stone' : sp === 'l3' || sp === 'l1' ? 'brick' : sp === 'snack' ? 'zakkyo' : sp === 'l4' ? 'bands' : sp === 'sand' ? 'arch' : sp === 'void' ? 'stone' : 'zakkyo']; b.store = L11S[sp === 'lib' || sp === 'l5' ? 'rust' : 'plain'];
    if (sp === 'fox') b.tint = [.72, .86, 1.2];
    if (sp === 'void') b.tint = [.76, .76, .75];
    c.room = { type: sp, P, box: b, x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, c: -n[1], s: n[0], n, hw, hd, rw: Math.min(sp === 'snack' || sp === 'void' ? 2.4 : 4, hw - .2), dp: sp === 'metro' ? 3.2 : sp === 'snack' || sp === 'void' ? 5 : Math.min(8, hd * 2 - .3), rad: Math.hypot(hw, hd), goods: [], q: [], deepQ: [], solids: [], deepS: [], uses: [], deep: P.lv !== undefined || sp === 'sand' };
    b.hole = { side, w: wide ? 3 : 1.1, z: 1 }; b.room = c.room;
  }
  // ---- 街路樹・公園の木 ----
  const door = c.room && [c.room.x + c.room.n[0] * (c.room.hd + 1), c.room.y + c.room.n[1] * (c.room.hd + 1)];
  const tree = (x, y, s) => { if (door && Math.hypot(x - door[0], y - door[1]) < 2.6) return; const k = s * (.85 + R() * .35); c.trees.push({ x, y, h: 3.1 * k, w: 2.7 * k, sw: .03, set: L11B.tree[(R() * 3) | 0], cr: 1.05 * k, z: 2 * k }); };
  const sides = [[true, X + rl + .42], [true, X + S - rr - .42], [false, Y + rt + .42], [false, Y + S - rb - .42]];
  for (const [v, at] of sides) if (R() < .72) for (let t = 6.5; t < S - 6; t += 4.3) if (R() < .86) tree(v ? at : X + t, v ? Y + t : at, 1);
  if (sp === 'park') { for (let k = 0; k < 15; k++) tree(x0 + 1.5 + R() * (x1 - x0 - 3), y0 + 1.5 + R() * (y1 - y0 - 3), 1.15); c.bush = { x: (x0 + x1) / 2 + (R() - .5) * 6, y: (y0 + y1) / 2 + (R() - .5) * 6 }; for (let k = -4; k <= 4; k++) c.trees.push({ x: c.bush.x + k * .55, y: c.bush.y + (R() - .5) * .2, h: .8 + R() * .2, w: 1.15, sw: .02, set: L11B.bush[k & 1], bush: true }); }
  if (sp === 'yuen') { c.yuen = { x: (x0 + x1) / 2, y: y0 + 1.6 }; for (let t = x0 + 1.5; t < x1 - 1; t += 2.6) { tree(t, y1 - 1.3, 1.2); if (Math.abs(t - c.yuen.x) > 6) tree(t, y0 + 1.4, 1); } }   // 遊園地の門（Level ??? η へ）
  // ---- 停まったままの車 ----
  for (const [v, at, sg] of [[true, X + rl - .34, 1], [true, X + S - rr + .34, -1], [false, Y + rt - .34, 1], [false, Y + S - rb + .34, -1]]) for (let t = 7; t < S - 6; t += 2.3) if (R() < .16) {
    const o = { x: v ? at : X + t, y: v ? Y + t : at, a: (v ? Math.PI / 2 : 0) + (R() < .5 ? Math.PI : 0) + (R() - .5) * .05, col: pick1([[230, 230, 226], [70, 74, 80], [150, 154, 158], [156, 52, 44], [58, 84, 122], [196, 176, 120], [44, 70, 58]]), van: R() < .2, id: R() };
    c.cars.push(o); const e = v ? [.33, .84] : [.84, .33]; c.sh.push({ x0: o.x - e[0], y0: o.y - e[1], x1: o.x + e[0], y1: o.y + e[1], H: .46 });
  }
  if (sp === 'kyoto') { c.kyoto = { x: (x0 + x1) / 2, y: y0 + 4.2 }; c.sh.push({ x0: c.kyoto.x - 6, y0: c.kyoto.y - 2.6, x1: c.kyoto.x + 6, y1: c.kyoto.y + 2.6, H: 1.5 }); }
  if (sp === 'house') { c.homes = [[x0 + 5, y0 + 6], [x1 - 5, y0 + 6]].map(([x, y]) => ({ x, y })); for (const h of c.homes) c.sh.push({ x0: h.x - 2.4, y0: h.y - .5, x1: h.x + 2.4, y1: h.y + 3.3, H: 1.5 }); }
  w.lays.set(key, c); return c;
}
// ---- 日陰：その場所から光の来るほうへたどって、ぶつかるビルの高さから決める ----
function l11Shadow(w, c) {
  const { S } = L11, n = S * CT_R, N = n * CT_M, ox = (c.cx % CT_M) * n, oy = (c.cy % CT_M) * n, X = c.cx * S, Y = c.cy * S, s = w.sh, [ux, uy] = CT_SUN;
  for (let y = 0; y < n; y++) s.fill(0, (oy + y) * N + ox, (oy + y) * N + ox + n);
  const at = v => (v + .5) / CT_R, ix = v => Math.max(0, Math.min(n, Math.floor(v * CT_R)));
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const L = l11Lay(w, c.cx + i, c.cy + j);
    for (const b of L.sh) {
      const a0 = ix(b.x0 - b.H * ux - X), a1 = ix(b.x1 - X + 1), b0 = ix(b.y0 - b.H * uy - Y), b1 = ix(b.y1 - Y + 1);
      for (let y = b0; y < b1; y++) { const py = Y + at(y), t0 = Math.max(0, (b.y0 - py) / uy), t1 = (b.y1 - py) / uy; if (t1 < 0) continue; for (let x = a0; x < a1; x++) { const px = X + at(x), q0 = Math.max(t0, (b.x0 - px) / ux), q1 = Math.min(t1, (b.x1 - px) / ux); if (q0 > q1) continue; const v = b.H - q0, k = (oy + y) * N + ox + x; if (v > s[k]) s[k] = v; } }
    }
    if (i < 2) for (const t of L.trees) if (!t.bush) {        // 木の影は、葉のすきまから光がもれる
      const tx = t.x - ux * t.z - X, ty = t.y - uy * t.z - Y, r = t.cr;
      for (let y = ix(ty - r); y < ix(ty + r + 1); y++) for (let x = ix(tx - r); x < ix(tx + r + 1); x++) { const d = Math.hypot(at(x) - tx, at(y) - ty) / r, k = (oy + y) * N + ox + x; if (d < 1 && l9Hash(x, y, c.cx) > d * .7 - .1 && s[k] < .42) s[k] = .42; }
    }
  }
}
const l11Out3 = [0, 0, 0];
function l11Light(w) {                                       // 小物に当たる光
  return (x, y, z, nx, ny, nz) => { const h = ctShade(w, x, y), k = Math.max(0, Math.min(1, (z - h) * 5 + .6)) * Math.max(0, (nx * CT_SUN[0] + ny * CT_SUN[1]) + nz) * .95, a = .86 + .16 * nz; for (let i = 0; i < 3; i++) l9Out[i] = CT_AMB[i] * a + CT_LIT[i] * k; };
}
// 見る人から正しい向きに読める、1 枚の絵（n のほうを向く）
function l11Pic(B, x, y, nx, ny, wd, z0, z1, tex, opt) { const a = x - ny * wd / 2, b = y + nx * wd / 2, c = x + ny * wd / 2, d = y - nx * wd / 2; B.quad([[a, b, z1], [c, d, z1], [c, d, z0], [a, b, z0]], [0, 0, .999, 0, .999, .999, 0, .999], [nx, ny, 0], tex, opt); }
const l11Use = (c, x, y, use, more) => { const s = { x, y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use, l11: true, ...more }; c.uses.push(s); return s; };

// ================= 近くの細かい物 =================
const L11_ADS = [['喫茶みなみ', '#6b3a22', '#f8ead0'], ['MERIDIAN', '#c4622a', '#fff2dc'], ['晴天薬局', '#2a7a58', '#ffffff'], ['ORCHARD', '#28405e', '#e8e4d4'], ['貸ビル', '#e6e2d2', '#a02c24'], ['CAFÉ SOLEIL', '#7a1f2c', '#f6e6c4'], ['無限書房', '#e8d9a8', '#33302a'], ['光南飯店', '#b02a22', '#ffe08a'], ['NOON HOTEL', '#20282e', '#f2d480'], ['時計', '#eeeeea', '#24323c'], ['歯科', '#dfeaf0', '#2c5c8c']];
const L11_LOOK = {
  stairs: '階段は、壁に突き当たって終わっている。登った先には、何も無い。……何のための階段だろう。', door2: '2 階の壁に、扉だけがある。階段も、足場も無い。開けた人は、落ちるしかない。', bricked: 'ひさしの下の窓は、丁寧にレンガで塞がれている。ひさしだけが、今も日陰を作っている。',
  pure: '昇って、降りるだけの階段。どこにもつながっていないのに、手すりはよく磨かれている。', gate: '壁の無い、門だけが立っている。横を通れば済むのに、鍵が掛かっている。',
};
function l11Car(w, c, o) {
  const T = L11T, f = { x: o.x, y: o.y, c: Math.cos(o.a), s: Math.sin(o.a) }, B = l10Kit(f, l11Light(w)), P = T.paint, C = { col: o.col }, top = o.van ? .66 : .52;
  B.box(-.8, -.32, .8, .32, .1, .3, P, C); B.box(-.84, -.3, -.8, .3, .12, .19, T.dark); B.box(.8, -.3, .84, .3, .12, .19, T.dark);
  for (const s of [-1, 1]) { B.box(.8, s * .22 - .05, .815, s * .22 + .05, .21, .27, T.white); B.box(-.815, s * .22 - .05, -.8, s * .22 + .05, .21, .27, P, { col: [220, 40, 30] }); for (const q of [-.5, .5]) B.cyl(q, s * .3, .12, 'y', .125, .04, T.dark, T.wheel, 10); }
  const lo = o.van ? [[-.78, -.31], [.5, -.31], [.5, .31], [-.78, .31]] : [[-.52, -.3], [.4, -.3], [.4, .3], [-.52, .3]], hi = o.van ? [[-.74, -.28], [.32, -.28], [.32, .28], [-.74, .28]] : [[-.34, -.25], [.16, -.25], [.16, .25], [-.34, .25]];
  for (let k = 0; k < 4; k++) { const j = (k + 1) & 3; B.face([[...lo[k], .3], [...lo[j], .3], [...hi[j], top], [...hi[k], top]], [0, .999, .999, .999, .999, 0, 0, 0], [0, 0, .3], T.carglass); B.bar([...lo[k], .3], [...hi[k], top], .015, P, C); }
  B.flat(hi[0][0], hi[0][1], hi[2][0], hi[2][1], top + .005, 1, P, C);
  c.items.push({ x: o.x, y: o.y, r: 1, q: B.Q }); c.solids.push({ x: o.x, y: o.y, r: 1.2, o: f, b: [-.84, -.33, .84, .33] }); l11Use(c, o.x, o.y, 'l11car', { id: o.id });
}
// 遊園地の門と、その奥で止まっている小さな観覧車。門の絵は Level ??? η と同じ
function l11Yuen(w, c) {
  pkTex(); const T = PKT, x = c.yuen.x, y = c.yuen.y, h = { x, y, c: 1, s: 0 }, B = l10Kit(h, l11Light(w)), RED = { col: [206, 92, 84] }, CRM = { col: [236, 224, 200] }, ST = { col: [120, 132, 138] };
  for (const s of [-1, 1]) { B.box(s * 2.4 - .3, -.3, s * 2.4 + .3, .3, 0, 2, T.white, { ...RED, solid: true }); B.box(s * 2.4 - .36, -.36, s * 2.4 + .36, .36, 2, 2.14, T.white, CRM); for (let k = 0; k < 9; k++) B.bar([s * (2.8 + k * .42), 0, 0], [s * (2.8 + k * .42), 0, .7], .02, T.metal, RED); for (const z of [.2, .62]) B.bar([s * 2.7, 0, z], [s * 6.3, 0, z], .02, T.metal, RED); B.solids.push(s < 0 ? [-6.3, -.08, -2.7, .08] : [2.7, -.08, 6.3, .08]); }
  B.box(-2.1, -.1, 2.1, .1, 1.5, 2.2, T.white, CRM); B.quad([[-2, -.11, 2.14], [2, -.11, 2.14], [2, -.11, 1.56], [-2, -.11, 1.56]], [0, 0, .999, 0, .999, .999, 0, .999], [0, -1, 0], T.sign);
  const Y = 9.5, R = 5, Z = 6.1, N = 16, p = (k, r) => [Math.cos(k / N * 6.2832) * r, Y, Z + Math.sin(k / N * 6.2832) * r]; for (let k = 0; k < N; k++) { B.bar(p(k, R), p(k + 1, R), .06, T.metal, ST); B.bar(p(k, R - .8), p(k + 1, R - .8), .04, T.metal, ST); B.bar(p(k, .2), p(k, R), .03, T.metal, ST); const g = p(k, R); B.box(g[0] - .28, Y - .26, g[0] + .28, Y + .26, g[2] - .75, g[2] - .15, T.white, { col: PK_COL[['blue', 'green', 'yellow', 'red', 'purple'][k % 5]] }); }
  for (const s of [-1, 1]) for (const e of [-1, 1]) B.bar([0, Y + e * .5, Z], [s * 2.3, Y + e * 1.1, 0], .1, T.metal, ST); B.solids.push([-2.6, Y - 1.3, 2.6, Y + 1.3]);
  for (const b of B.solids) c.solids.push({ x, y, r: 14, o: h, b }); c.items.push({ x, y: y + 4, r: 8, q: B.Q, far: 90 }); l11Use(c, x, y + .1, 'l11yuen');
}
function l11Hole(w, c, x, y, R) {
  const B = l10Kit({ x, y, c: 1, s: 0 }, l11Light(w)), T = L11T, r = .27, ring = (r0, r1, z, tex, opt) => { for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832, b = (k + 1) / 12 * 6.2832; B.quad([[Math.cos(a) * r0, Math.sin(a) * r0, z], [Math.cos(b) * r0, Math.sin(b) * r0, z], [Math.cos(b) * r1, Math.sin(b) * r1, z], [Math.cos(a) * r1, Math.sin(a) * r1, z]], [0, 0, .2, 0, .2, .2, 0, .2], [0, 0, 1], tex, opt); } };
  ring(0, r, .008, T.black, { emit: [0, 0, 0] }); ring(r - .015, r + .05, .012, T.conc, { col: [150, 146, 140] });
  for (let k = 0; k < 5; k++) { const a = R() * 6.28, d = .55 + R() * .35, u = Math.cos(a) * d, v = Math.sin(a) * d, s = .09 + R() * .06; B.box(u - s, v - s, u + s, v + s, 0, s * 1.7, R() < .6 ? T.dark : T.wood); }
  c.items.push({ x, y, r: 1, q: B.Q }); c.solids.push({ x, y, r: .6, o: { x, y, c: 1, s: 0 }, b: [-.2, -.2, .2, .2] }); l11Use(c, x, y, 'l11hole');
}
// 上れる階段：足もとの高さは l11Floor が答える
function l11Ramp(w, c, x, y, a, len, rise, down) {
  const o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, l11Light(w)), T = L11T, n = Math.round(rise / .11), wd = .3, end = down ? len * 2 + .7 : len + .7;
  for (let k = 0; k < n; k++) { const u = len * k / n, v = len * (k + 1) / n, z = rise * (k + 1) / n; B.box(u, -wd, v, wd, 0, z, T.conc); if (down) B.box(end - v, -wd, end - u, wd, 0, z, T.conc); }
  B.box(len, -wd, len + .7, wd, 0, rise, T.conc);
  const rail = s => { const p = [[0, 0], [len, rise], [len + .7, rise]]; if (down) p.push([end, 0]); for (let k = 0; k + 1 < p.length; k++) { B.bar([p[k][0], s * wd, p[k][1] + .36], [p[k + 1][0], s * wd, p[k + 1][1] + .36], .014, T.metal); for (let q = 0; q < 3; q++) { const t = q / 2, u = p[k][0] + (p[k + 1][0] - p[k][0]) * t, z = p[k][1] + (p[k + 1][1] - p[k][1]) * t; B.bar([u, s * wd, z], [u, s * wd, z + .36], .01, T.metal); } } };
  rail(1); rail(-1);
  c.items.push({ x: x + o.c * end / 2, y: y + o.s * end / 2, r: end / 2 + .4, q: B.Q }); c.ramps.push({ o, len, rise, end, down: !!down, n, wd });
  return end;
}
function l11Floor(w, x, y) {
  if (w.under) return 0;
  const { S } = L11, cx = Math.floor(x / S), cy = Math.floor(y / S);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = w.lays.get(l11Key(cx + i, cy + j)); if (!c || !c.ready) continue; for (const r of c.ramps) { const q = l9Loc(r.o, x, y); if (Math.abs(q[1]) > r.wd || q[0] < 0 || q[0] > r.end) continue; const t = r.down ? Math.min(q[0], r.end - q[0]) : q[0]; return r.rise * Math.min(1, Math.ceil(t / r.len * r.n) / r.n); } }
  return 0;
}
function l11Detail(w, c) {
  const { S, SW, G } = L11, R = mulberry32((l9Hash(w.seed, c.cx, c.cy, 21) * 1e9) | 0), T = L11T, X = c.cx * S, Y = c.cy * S, { rl, rt, x0, y0, x1, y1 } = c, Lt = l11Light(w), pick1 = a => a[(R() * a.length) | 0], W0 = { c: 1, s: 0 };
  c.ready = true; c.items = []; c.solids = []; c.uses = []; c.ramps = [];
  const kit = (x, y, a) => l10Kit({ x, y, c: a === undefined ? 1 : Math.cos(a), s: a === undefined ? 0 : Math.sin(a) }, Lt), post = (x, y, r = .06) => c.solids.push({ x, y, r: .4, o: { x, y, ...W0 }, b: [-r, -r, r, r] });
  for (const o of c.cars) l11Car(w, c, o);
  for (const t of c.trees) if (!t.bush) post(t.x, t.y, .07); else c.solids.push({ x: t.x, y: t.y, r: .7, o: { x: t.x, y: t.y, ...W0 }, b: [-.3, -.12, .3, .12] });
  // ---- 信号と、通りの名前 ----
  { const B = kit(X, Y), sg = [l10Kit({ x: X, y: Y, ...W0 }, Lt), l10Kit({ x: X, y: Y, ...W0 }, Lt)];
    for (const s of [1, -1]) {
      const px = s * (rl + .3), py = s * (rt + .3), ex = s * rl * .4; B.bar([px, py, 0], [px, py, 2.5], .035, T.metal); B.bar([px, py, 2.4], [ex, py, 2.44], .022, T.metal); post(X + px, Y + py);
      const head = (x, y, z, nx, ny, v) => { B.box(x - .07, y - .07, x + .07, y + .07, z - .19, z + .19, T.dark); for (const d of [1, -1]) [[.12, [255, 50, 36]], [0, [255, 180, 40]], [-.12, [60, 255, 150]]].forEach(([dz, col], i) => { for (const p of [0, 1]) { const go = (p === 1) === v, on = go ? i === 2 : i === 0, e = on ? col.map(k => k / 200 * 1.5) : col.map(k => k / 200 * .16); l11Pic(sg[p], x + nx * d * .073, y + ny * d * .073, nx * d, ny * d, .095, z + dz - .048, z + dz + .048, T.white, { emit: e }); } }); };
      head(ex, py, 2.24, 0, 1, true); head(px, py, 1.45, 1, 0, false); 
      const nm = k => { const v = Math.abs(k - L11.C0) + 1; return v + (v % 10 === 1 && v % 100 !== 11 ? 'st' : v % 10 === 2 && v % 100 !== 12 ? 'nd' : v % 10 === 3 && v % 100 !== 13 ? 'rd' : 'th'); };
      for (const d of [1, -1]) { l11Pic(B, px - s * .55, py + d * .02, 0, d, .75, 2.02, 2.2, l11Sign(nm(c.cx) + ' Ave', '#1c4a8a', '#ffffff', 4)); l11Pic(B, px + d * .04, py, d, 0, .7, 1.75, 1.92, l11Sign(nm(c.cy) + ' St', '#1c4a8a', '#ffffff', 4)); }
      B.box(px - .06, py + s * .3 - .06, px + .06, py + s * .3 + .06, 0, .22, T.paint, { col: [226, 178, 40] }); B.box(px - .04, py + s * .3 - .04, px + .04, py + s * .3 + .04, .22, .29, T.paint, { col: [226, 178, 40] });   // 消火栓
    }
    c.items.push({ x: X, y: Y, r: 4.6, q: B.Q, sig: [sg[0].Q, sg[1].Q], far: 60 }); }
  // ---- 街灯・ベンチ・自動販売機・郵便受け ----
  for (const [v, at, n] of [[true, X + rl + .22, -1], [false, Y + rt + .22, -1]]) for (const t of [9.5, 20.5]) {
    const x = v ? at : X + t, y = v ? Y + t : at, B = kit(x, y), e = v ? [n * .9, 0] : [0, n * .9]; B.bar([0, 0, 0], [0, 0, 2.9], .03, T.metal); B.bar([0, 0, 2.86], [e[0], e[1], 3], .02, T.metal); B.box(e[0] - .1, e[1] - .06, e[0] + .1, e[1] + .06, 2.96, 3.02, T.metal); c.items.push({ x, y, r: 1.2, q: B.Q, far: 50 }); post(x, y);
  }
  const sideWalk = () => { const k = (R() * 4) | 0, t = 7 + R() * (S - 14), n = L11_N[k]; return k === 0 ? [X + t, y0 - .22, n] : k === 1 ? [X + t, y1 + .22, n] : k === 2 ? [x1 + .22, Y + t, n] : [x0 - .22, Y + t, n]; };
  const clear = (x, y, r) => !(c.room && Math.hypot(x - c.room.x - c.room.n[0] * c.room.hd, y - c.room.y - c.room.n[1] * c.room.hd) < r + 1.8) && !c.ramps.some(q => Math.hypot(q.o.x + q.o.c * q.end / 2 - x, q.o.y + q.o.s * q.end / 2 - y) < q.end / 2 + r) && !c.used.some(q => Math.hypot(q[0] - x, q[1] - y) < r + q[2]);
  c.used = [];
  if (sideTrue(c)) for (let k = 0; k < 4; k++) {
    const [x, y, n] = sideWalk(); if (!clear(x, y, .6)) continue; c.used.push([x, y, .7]);
    const o = { x, y, c: -n[1], s: n[0] }, B = l10Kit(o, Lt), q = R();
    c.items.push({ x, y, r: .8, q: B.Q });                   // 描くための登録（面は、このあと B に足していく）
    if (q < .55) { B.box(-.2, -.14, .2, .16, 0, .74, T.metal, { col: [210, 214, 216] }); l11PicL(B, 0, -.142, .4, 0, .74, T.vend, { emit: [.95, .96, .98] }); c.solids.push({ x, y, r: .6, o, b: [-.2, -.14, .2, .16] }); l11Use(c, x + n[0] * .1, y + n[1] * .1, 'l11vend'); }
    else { B.box(-.55, -.12, .55, .12, .17, .2, T.wood); B.box(-.55, .1, .55, .13, .2, .42, T.wood); for (const s of [-1, 1]) B.box(s * .42 - .03, -.1, s * .42 + .03, .1, 0, .17, T.dark); c.solids.push({ x, y, r: .8, o, b: [-.55, -.12, .55, .13] }); l11Use(c, x, y, 'l11bench'); }
  }
  // ---- ビルの隙間の奥にある、「!」と書かれた扉（→ Level !） ----
  const bg = l11Bang(w, c); if (bg) { const { x, y, n } = bg, o = { x, y, c: -n[1], s: n[0] }, B = l10Kit(o, Lt); c.used.push([x, y, 1.6]); B.box(-.57, 0, .57, .12, 0, 1.24, T.conc, { col: [168, 164, 156] }); B.box(-.29, -.03, .29, .01, 0, .93, T.metal, { col: [120, 116, 110] }); l11PicL(B, 0, -.032, .5, .01, .89, runTex().bang); B.box(.17, -.06, .2, -.03, .4, .45, T.metal); B.box(-.08, -.07, .08, 0, .98, 1.06, T.white, { emit: [1.5, .16, .1] }); c.items.push({ x, y, r: 1, q: B.Q, far: 40 }); c.solids.push({ x, y, r: .8, o, b: [-.57, -.06, .57, .12] }); l11Use(c, x + n[0] * .1, y + n[1] * .1, 'l11bang'); }
  // ---- 紫に光る、不安定な壁（→ Level 3999） ----
  const vw = l11Violet(w, c); if (vw) { const { x, y, n } = vw, o = { x, y, c: -n[1], s: n[0] }, B = l10Kit(o, Lt), N = 6; c.used.push([x, y, 1.8]); for (let j = 0; j < 5; j++) for (let i = 0; i < N; i++) { const X = u => -1.1 + 2.2 * u / N, Z = v => 2.6 * v / 5, D = (u, v) => .06 * Math.sin(u * 2.3 + v * 1.7); B.quad([[X(i), D(i, j + 1), Z(j + 1)], [X(i + 1), D(i + 1, j + 1), Z(j + 1)], [X(i + 1), D(i + 1, j), Z(j)], [X(i), D(i, j), Z(j)]], [i / N * .999, (1 - (j + 1) / 5) * .999, (i + 1) / N * .999, (1 - (j + 1) / 5) * .999, (i + 1) / N * .999, (1 - j / 5) * .999, i / N * .999, (1 - j / 5) * .999], [0, -1, 0], l11VioletTex(), { emit: [1.35, 1.35, 1.35], two: true }); } const it = { x, y, r: 1.4, q: B.Q, far: 80, violet: true }; c.items.push(it); (w.violets = w.violets || []).push({ x, y, q: B.Q, L: B.Q.map(q => Array.from(q.L)) }); c.solids.push({ x, y, r: 1.3, o, b: [-1.1, -.06, 1.1, .1] }); l11Use(c, x + n[0] * .1, y + n[1] * .1, 'l11violet'); }
  // ---- 袖看板 ----
  for (const b of c.boxes) { if (b.z0 || R() < .35) continue; const k = (R() * 4) | 0, n = L11_N[k], len = k < 2 ? b.x1 - b.x0 : b.y1 - b.y0; if (len < 3) continue; const t = (R() - .5) * (len - 1.6), x = (k < 2 ? (b.x0 + b.x1) / 2 + t : n[0] > 0 ? b.x1 : b.x0), y = (k < 2 ? (n[1] > 0 ? b.y1 : b.y0) : (b.y0 + b.y1) / 2 + t), h = Math.min(2.6, b.H - G - .4), a = pick1(L11_ADS), B = kit(x, y), z = G + .15, tx = l11Sign(a[0], a[1], a[2], Math.max(2, h / .42), true), ux = n[0] * .3, uy = n[1] * .3; if (h < 1) continue;
    for (const s of [1, -1]) l11Pic(B, ux + n[1] * s * .04, uy + n[0] * s * .04, n[1] * s, n[0] * s, .42, z, z + h, tx); l11Pic(B, n[0] * .51, n[1] * .51, n[0], n[1], .08, z, z + h, T.metal); c.items.push({ x, y, r: 1, q: B.Q, far: 55 }); }
  // ---- トマソン：役に立たないのに、手入れされている物 ----
  const walls = c.boxes.filter(b => !b.z0 && !b.room);
  const tomason = () => {
    const b = pick1(walls); if (!b) return; const k = (R() * 4) | 0, n = L11_N[k], len = k < 2 ? b.x1 - b.x0 : b.y1 - b.y0, tx = -n[1], ty = n[0], road = k === 0 ? b.y0 - y0 < .1 : k === 1 ? y1 - b.y1 < .1 : k === 2 ? x1 - b.x1 < .1 : b.x0 - x0 < .1; if (!road || len < 4.5) return;
    const mx = k < 2 ? (b.x0 + b.x1) / 2 : n[0] > 0 ? b.x1 : b.x0, my = k < 2 ? (n[1] > 0 ? b.y1 : b.y0) : (b.y0 + b.y1) / 2, t = (R() - .5) * (len - 4), x = mx + tx * t, y = my + ty * t, q = R(); if (!clear(x, y, 1.6)) return; c.used.push([x, y, 1.7]);
    if (q < .45) { const a = Math.atan2(ty, tx) + (R() < .5 ? Math.PI : 0), cs = Math.cos(a), sn = Math.sin(a), sx = x - cs * 1.4 + n[0] * .34, sy = y - sn * 1.4 + n[1] * .34; l11Ramp(w, c, sx, sy, a, 2.1, 1.32); const B = kit(x + cs * 1.05, y + sn * 1.05); l11Pic(B, n[0] * .012, n[1] * .012, n[0], n[1], .5, 1.32, 2.2, T.bricked); c.items.push({ x, y, r: 2, q: B.Q }); l11Use(c, sx + cs * .2, sy + sn * .2, 'l11tom', { k: 'stairs' }); }
    else if (q < .75) { const B = kit(x, y); l11Pic(B, n[0] * .02, n[1] * .02, n[0], n[1], .5, 1.36, 2.24, L9T.trim, { col: [180, 180, 176] }); l11Pic(B, n[0] * .03, n[1] * .03, n[0], n[1], .42, 1.36, 2.2, T.darkwood); B.box(n[0] * .05 + tx * .14 - .02, n[1] * .05 + ty * .14 - .02, n[0] * .05 + tx * .14 + .02, n[1] * .05 + ty * .14 + .02, 1.76, 1.8, T.metal); c.items.push({ x, y, r: 1, q: B.Q }); l11Use(c, x + n[0] * .2, y + n[1] * .2, 'l11tom', { k: 'door2' }); }
    else { const B = kit(x, y); l11Pic(B, n[0] * .02, n[1] * .02, n[0], n[1], .8, .3, .92, T.bricked); const a = tx * .5, d = ty * .5; B.quad([[-a, -d, 1.06], [a, d, 1.06], [a + n[0] * .4, d + n[1] * .4, .96], [-a + n[0] * .4, -d + n[1] * .4, .96]], [0, 0, 1, 0, 1, .4, 0, .4], [n[0] * .2, n[1] * .2, .97], T.metal, { two: true, col: [120, 60, 50] }); c.items.push({ x, y, r: 1, q: B.Q }); l11Use(c, x + n[0] * .2, y + n[1] * .2, 'l11tom', { k: 'bricked' }); }
  };
  if (walls.length) for (let k = 0; k < 7 && c.used.length < 7; k++) tomason();
  // ---- 広場・公園 ----
  if (c.sp === 'hole') {
    const hx = x1 - 4, hy = (y0 + y1) / 2; l11Hole(w, c, hx, hy, R); l11Hole(w, c, x1 - 3, y1 - 4, R);
    const px = (x0 + x1) / 2 + 2, py = y0 + 4; l11Ramp(w, c, px, py, 0, 1.6, .99, true); l11Use(c, px + .1, py, 'l11tom', { k: 'pure' });
    const gx = (x0 + x1) / 2 + 3.5, gy = y1 - 5, B = kit(gx, gy); for (const s of [-1, 1]) { B.box(s * .55 - .1, -.1, s * .55 + .1, .1, 0, 1.3, T.conc); c.solids.push({ x: gx, y: gy, r: 1.2, o: { x: gx, y: gy, ...W0 }, b: [s * .55 - .1, -.1, s * .55 + .1, .1] }); } B.box(-.75, -.12, .75, .12, 1.3, 1.42, T.conc); B.box(-.45, -.02, .45, .02, .05, 1.15, T.darkwood); c.solids.push({ x: gx, y: gy, r: 1, o: { x: gx, y: gy, ...W0 }, b: [-.45, -.02, .45, .02] }); c.items.push({ x: gx, y: gy, r: 1.2, q: B.Q }); l11Use(c, gx, gy, 'l11tom', { k: 'gate' });
  } else if (c.sp !== 'park' && c.sp !== 'yuen' && c.sp !== 'house' && c.sp !== 'kyoto' && R() < .3) { const x = X + S - c.rr - 1.05, y = Y + S - c.rb - 1.05; l11Hole(w, c, x, y, R); }
  if (c.sp === 'park') { l11Use(c, c.bush.x, c.bush.y, 'l11bush'); for (let k = 0; k < 3; k++) { const x = x0 + 3 + R() * (x1 - x0 - 6), y = y0 + 3 + R() * (y1 - y0 - 6), a = R() * 6.28, o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, Lt); if (Math.hypot(x - c.bush.x, y - c.bush.y) < 3.4) continue; B.box(-.55, -.12, .55, .12, .17, .2, T.wood); B.box(-.55, .1, .55, .13, .2, .42, T.wood); for (const s of [-1, 1]) B.box(s * .42 - .03, -.1, s * .42 + .03, .1, 0, .17, T.dark); c.items.push({ x, y, r: .8, q: B.Q }); c.solids.push({ x, y, r: .8, o, b: [-.55, -.12, .55, .13] }); l11Use(c, x, y, 'l11bench'); } }
  if (c.yuen) l11Yuen(w, c); if (c.kyoto) l11Kyoto(w, c); if (c.homes) for (const h of c.homes) l11House(w, c, h);
  // ---- 街の案内図（最初の交差点） ----
  // ネオンのように輝くマンホール（→ Level -206）。最初に立つ交差点のすぐ横
  if ((c.cx - L11.C0) % L11.OUT === 0 && c.cy === L11.C0) { const x = X + 2.7, y = Y - .75, B = l10Kit({ x, y, ...W0 }, Lt), r = .52; B.quad([[-r, -r, .014], [r, -r, .014], [r, r, .014], [-r, r, .014]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, 1], n6Tex().man, { emit: [1.3, 1.3, 1.3], two: true }); c.items.push({ x, y, r: .8, q: B.Q, far: 40 }); l11Use(c, x, y, 'l11neon'); }
  if ((c.cx - L11.C0) % L11.OUT === 0 && c.cy === L11.C0) { const x = X + rl + 1.05, y = Y + rt + 1.05, a = .785, o = { x, y, c: Math.cos(a), s: Math.sin(a) }, B = l10Kit(o, Lt); B.box(-.42, -.03, .42, .03, .2, .95, T.metal, { col: [90, 104, 120] }); for (const s of [-1, 1]) { B.bar([s * .38, 0, 0], [s * .38, 0, .2], .03, T.metal); l11PicL(B, 0, s * .035, .76, .24, .91, T.map, {}, s); } c.items.push({ x, y, r: .8, q: B.Q }); c.solids.push({ x, y, r: .8, o, b: [-.42, -.04, .42, .04] }); l11Use(c, x, y, 'l11map'); }
  // 休憩室の広告と招待カードの掲示板（→ Level 521）。最初の交差点の、案内図のとなりの角
  if ((c.cx - L11.C0) % L11.OUT === 0 && c.cy === L11.C0 && l20Has('Level 521')) { const x = X + rl + 1.05, y = Y + rt + 3.4, o = { x, y, c: 0, s: -1 }, B = l10Kit(o, Lt), P5 = l52Tex(); B.box(-.4, -.03, .4, .03, .22, 1.06, L9T.trim, { col: [120, 84, 56] }); for (const s of [-1, 1]) { B.bar([s * .36, 0, 0], [s * .36, 0, .24], .025, T.metal); l11PicL(B, 0, s * .035, .7, .28, 1, P5.ad, {}, s); B.box(-.12, s * .03, .12, s * .075, .2, .24, T.metal); l11PicL(B, 0, s * .06, .15, .22, .33, P5.card, {}, s); } c.items.push({ x, y, r: .8, q: B.Q }); c.solids.push({ x, y, r: .8, o, b: [-.4, -.08, .4, .08] }); l11Use(c, x, y, 'ad521'); }
  if (c.room) l11Room(w, c, c.room);
}
// 表の歩道から見える、ビルとビルの隙間
function l11Gaps(c) {
  const L = [], A = c.boxes.filter(b => !b.z0 && b.nx); for (const a of A) for (const b of A) {
    if (a.j === b.j && b.i === a.i + 1 && b.x0 - a.x1 > 1) { if (!a.j) L.push({ x: (a.x1 + b.x0) / 2, y: a.y0 + 1.35, n: L11_N[0] }); if (a.j === a.ny - 1) L.push({ x: (a.x1 + b.x0) / 2, y: a.y1 - 1.35, n: L11_N[1] }); }
    if (a.i === b.i && b.j === a.j + 1 && b.y0 - a.y1 > 1) { if (!a.i) L.push({ x: a.x0 + 1.35, y: (a.y1 + b.y0) / 2, n: L11_N[3] }); if (a.i === a.nx - 1) L.push({ x: a.x1 - 1.35, y: (a.y1 + b.y0) / 2, n: L11_N[2] }); }
  } return L;
}
// 着いた所からいちばん近い隙間に必ず 1 つ。ほかの隙間にも、まばらにある
function l11Bang(w, c) {
  if (w.bang === undefined) { const { C0 } = L11; let m = 1e9; w.bang = null; for (let j = -4; j < 4; j++) for (let i = -4; i < 4; i++) for (const g of l11Gaps(l11Lay(w, C0 + i, C0 + j))) { const d = Math.hypot(g.x - w.spawn.x, g.y - w.spawn.y); if (d < m) { m = d; w.bang = { ...g, key: l11Key(C0 + i, C0 + j) }; } } }
  if (w.bang && w.bang.key === l11Key(c.cx, c.cy)) return w.bang; const L = l11Gaps(c); return L.length && l9Hash(w.seed, c.cx, c.cy, 31) < .07 ? L[l9Hash(w.seed, c.cx, c.cy, 32) * L.length | 0] : null;
}
// 紫の壁の絵：真ん中ほど明るく、煙のようなむらがある
let l11VioT = null;
function l11VioletTex() {
  if (l11VioT) return l11VioT; const n = TS * TS, t = { r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n) }, f = makeFbm(5);
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const d = Math.hypot(x / TS - .5, y / TS - .5) * 1.5, q = Math.max(.12, Math.min(1.1, 1.05 - d + f(x, y) * .55)), k = y * TS + x; t.r[k] = Math.min(255, 150 * q + 70 * q * q * q); t.g[k] = Math.min(255, 34 * q + 90 * q * q * q * q); t.b[k] = Math.min(255, 240 * q + 14); }
  return l11VioT = { near: t, far: t };
}
// 紫の壁は、街に 1 つだけ。着いた所から少し歩いた隙間（内側の街）
function l11Violet(w, c) {
  if (!l20Key('Level 3999')) return null; if (w.violet === undefined) { const { C0 } = L11; let m = 1e9; w.violet = null; l11Bang(w, c); for (let j = -4; j < 4; j++) for (let i = -4; i < 4; i++) for (const g of l11Gaps(l11Lay(w, C0 + i, C0 + j))) { const d = Math.hypot(g.x - w.spawn.x, g.y - w.spawn.y), q = Math.abs(d - 34 - l9Hash(w.seed, i, j, 41) * 16); if (q < m && !(w.bang && Math.hypot(g.x - w.bang.x, g.y - w.bang.y) < 4)) { m = q; w.violet = { ...g, key: l11Key(C0 + i, C0 + j) }; } } }
  return w.violet && w.violet.key === l11Key(c.cx, c.cy) ? w.violet : null;
}
const sideTrue = c => c.sp !== 'house' && c.sp !== 'kyoto';
// 自分の座標で、-y 側（s=1 なら +y 側）を向いた絵
function l11PicL(B, x, y, wd, z0, z1, tex, opt, s = -1) { l11Pic(B, x, y, 0, s, wd, z0, z1, tex, opt); }

// ---- 京風の屋敷・日本風の民家 ----
function l11Kyoto(w, c) {
  const T = L11T, h = { x: c.kyoto.x, y: c.kyoto.y, c: 1, s: 0, wallTex: T.plaster, col: [200, 196, 186], roofCol: [104, 108, 114] }, B = l10Kit(h, l11Light(w)), HW = 6, HD = 2.6, H = 1.5;
  B.wall(false, -HD, -HW, HW, 0, .98, [0, -1, 0], T.lattice, { step: 1.5 }); B.wall(false, -HD, -HW, HW, .98, H, [0, -1, 0], T.plaster, { step: 2 }); B.wall(false, HD, -HW, HW, 0, H, [0, 1, 0], T.darkwood, { step: 2 }); for (const s of [-1, 1]) B.wall(true, s * HW, -HD, HD, 0, H, [s, 0, 0], T.darkwood, { step: 1.5 });
  l11PicL(B, 0, -HD - .02, .95, 0, .95, T.shoji); for (const s of [-1, 1]) B.box(s * .52 - .05, -HD - .06, s * .52 + .05, -HD, 0, 1, T.darkwood); B.box(-.6, -HD - .07, .6, -HD, .95, 1.03, T.darkwood);
  for (let k = 0; k < 3; k++) l11PicL(B, -.3 + k * .3, -HD - .09, .28, .68, .97, T.paint, { col: [54, 62, 96] });
  B.quad([[-HW, -HD, 1.12], [HW, -HD, 1.12], [HW, -HD - .55, .99], [-HW, -HD - .55, .99]], [0, 0, 12, 0, 12, .6, 0, .6], [0, -.2, .97], L9T.shingle, { two: true, col: h.roofCol });
  l9Roof(h, B, 0, 0, HW, HD, H, 1.15, 'x');
  for (const s of [-1, 1]) { B.box(s * 1.4 - .09, -HD - .32, s * 1.4 + .09, -HD - .14, .5, .82, T.paint, { emit: [1.15, .9, .62] }); B.bar([s * 1.4, -HD - .23, .82], [s * 1.4, -HD - .23, .98], .008, T.dark); }
  c.items.push({ x: h.x, y: h.y, r: 7, q: B.Q, far: 80 }); c.solids.push({ x: h.x, y: h.y, r: 7.2, o: h, b: [-HW, -HD - .06, HW, HD] }); l11Use(c, h.x, h.y - HD - .1, 'l11kyoto');
}
function l11House(w, c, p) {
  // 塀に囲まれた敷地。門は -y の側
  const T = L11T, h = { x: p.x, y: p.y, c: 1, s: 0, wallTex: T.plaster, col: [200, 194, 178], roofCol: [86, 98, 116] }, B = l10Kit(h, l11Light(w)), HW = 3.4, D0 = -3.4, D1 = 3.8, Z = .72, sol = (a, b, d, e) => c.solids.push({ x: h.x, y: h.y, r: 6, o: h, b: [a, b, d, e] });
  for (const [a, b, d, e] of [[-HW, D0, -.55, D0 + .1], [.55, D0, HW, D0 + .1], [-HW, D1 - .1, HW, D1], [-HW, D0, -HW + .1, D1], [HW - .1, D0, HW, D1]]) { B.box(a, b, d, e, 0, Z, T.blockwall); B.box(a - .03, b - .03, d + .03, e + .03, Z, Z + .05, T.conc); sol(a, b, d, e); }
  for (const s of [-1, 1]) B.box(s * .62 - .09, D0 - .05, s * .62 + .09, D0 + .15, 0, .95, T.conc);
  l11PicL(B, .62, D0 - .06, .16, .62, .7, l11Sign('四七八', '#e8e4d8', '#222222', 2));
  B.box(-2.4, -.4, 2.4, 3.2, 0, 1.5, T.plaster, { step: 1.2 }); sol(-2.4, -.4, 2.4, 3.2);
  l11PicL(B, 0, -.42, .8, 0, .9, T.shoji); l11PicL(B, -1.5, -.42, .9, .32, .86, T.shoji); l11PicL(B, 1.5, -.42, .9, .32, .86, T.shoji); B.box(-.6, -.95, .6, -.4, .98, 1.04, T.darkwood);
  l9Roof({ ...h }, B, 0, 1.4, 2.5, 1.9, 1.5, .9, 'hip');
  c.items.push({ x: h.x, y: h.y, r: 5.4, q: B.Q, far: 80 }); (c.yards = c.yards || []).push({ x: h.x, y: h.y, hw: HW, y0: D0 });
}

// ================= 部屋の中 =================
const L11_IN = () => ({
  l0: [wallTex[0], floorTex, ceilTex[0], lightTex, [150, 132, 62]], l1: [level1WallTex[0], level1FloorTex[0], level1CeilTex, lightTex, [96, 100, 100]], l2: [l2WallTex[0], l2FloorTex[0], l2CeilTex[0], lightTex, [70, 48, 30]],
  l3: [l3WallTex[0], l3FloorTex[0], l3CeilTex[0], lightTex, [70, 40, 26]], l4: [l4WallTex[0], l4FloorTex[0], l4CeilTex[0], lightTex, [150, 154, 152]], l5: [l5WallTex[0], l5FloorTex[0], l5CeilTex[0], l5LightTex, [84, 48, 36]],
  fox: [fxWallTex[0], fxFloorTex[0], fxCeilTex[0], fxLightTex, [30, 44, 110]], sand: [L11T.plaster, L11T.sand, L11T.ceil, lightTex, [200, 176, 132]], lib: [l111WallTex, L11T.wood, L11T.ceil, lightTex, [120, 104, 80]],
  void: [L11T.white, L11T.wood, L11T.white, null, [190, 190, 186]], bow: [L11T.plaster, L11T.wood, L11T.ceil, lightTex, [176, 160, 132]], buffet: [L11T.plaster, L11T.wood, L11T.ceil, lightTex, [196, 176, 140]],
  store: [L11T.plaster, L11T.floor, L11T.ceil, lightTex, [190, 190, 180]], snack: [l61InWallTex[0], l61CheckerTex, l61CeilTex, null, [60, 30, 30]], apart: [L11T.conc, L11T.floor, L11T.ceil, lightTex, [120, 116, 108]], metro: [L11T.subtile, L11T.floor, L11T.ceil, lightTex, [90, 96, 100]],
});
const l11Dune = (x, y) => .02 + .2 * Math.max(0, Math.sin(x * .9 + y * .35) * .6 + Math.sin(y * .8 - x * .3) * .5) * Math.min(1, Math.abs(x) / 1.6) + .34 * Math.max(0, Math.abs(x) - 2.4) * .3;
function l11Room(w, c, o) {
  const T = L11T, { type, hw, hd, rw, dp, P } = o, [wl, fl, ce, lt, fog] = L11_IN()[type], F = -hd + .05, H = 1.15, R = mulberry32((o.x * 31 + o.y * 17) | 0), dim = type === 'snack' ? .62 : type === 'fox' ? .8 : type === 'l2' || type === 'l3' ? .74 : .96;
  o.fog = fog; o.solids = []; o.deepS = []; o.goods = []; o.F = F;
  const lin = (x, y, z, nx, ny, nz) => { const k = dim * (.84 + .1 * nz + .08 * (nx * .6 + ny * .4)); l9Out[0] = k * 1.02; l9Out[1] = k; l9Out[2] = k * .97; };
  const shell = (B, half, depth, S, deep) => {
    const hole = { a: 0, w: o.box.hole.w, z0: 0, z1: 1 }, q = { step: 40 };
    B.wall(false, F, -half, half, 0, H, [0, 1, 0], wl, { ...q, holes: [hole] }); B.wall(false, F + depth, -half, half, 0, H, [0, -1, 0], wl, q); for (const s of [-1, 1]) B.wall(true, s * half, F, F + depth, 0, H, [-s, 0, 0], wl, q);
    if (type !== 'sand') B.flat(-half, F - .06, half, F + depth, .012, 1, fl); else { const g = .5; for (let y = F; y < F + depth; y += g) for (let x = -half; x < half; x += g) { const e = Math.min(1, (y - F) / 1.4), f = Math.min(1, (y + g - F) / 1.4), z = (u, v, k) => .012 + l11Dune(u, v) * k, a = z(x, y, e), b = z(x + g, y, e), d = z(x + g, y + g, f), k = z(x, y + g, f), n = [-(b - a) / g, -(k - a) / g, 1], l = Math.hypot(...n), sh = Math.round(150 + 90 * n[0] / l + 60 * n[1] / l + 40); B.quad([[x, y, a], [x + g, y, b], [x + g, y + g, d], [x, y + g, k]], [x, y, x + g, y, x + g, y + g, x, y + g], n.map(v => v / l), fl, { col: [sh, sh, sh] }); } B.flat(-hole.w / 2, F - .06, hole.w / 2, F + .02, .012, 1, T.conc); }
    B.flat(-half, F, half, F + depth, H, -1, ce);
    if (lt) for (let y = F + 1.5; y < F + depth - .4; y += 3) for (let x = -Math.floor((half - .6) / 3) * 3; x < half - .4; x += 3) B.flat(x - .5, y - .5, x + .5, y + .5, H - .004, -1, lt, { emit: type === 'fox' ? [1, 1.05, 1.3] : [1.25, 1.24, 1.16], fit: true });
    if (P.lv !== undefined) for (let y = F + 2.6; y < F + depth - 1; y += 2.6) for (let x = -Math.floor(half / 2.6) * 2.6; x < half - .6; x += 2.6) {          // どこまでも続くように、仕切りの壁を立てる
      const h = l9Hash(x * 10, y * 10, P.lv, 3); if (h > .52 || (Math.abs(x) < 1.4 && (y < F + 6 || h > .2))) continue; const lx = h < .2 ? 1.3 : .2, ly = h < .2 ? .2 : 1.3; B.box(x - lx, y - ly, x + lx, y + ly, 0, H, wl, { step: 40 }); S.push([x - lx, y - ly, x + lx, y + ly]);
    }
  };
  const I = l10Kit(o, lin), use = (x, y, id, m) => { const q = I.wp(x, y); return l11Use(c, q[0], q[1], id, m); }, sol = (...b) => o.solids.push(b);
  shell(I, rw, dp, o.solids, false);
  if (o.deep) { const D = l10Kit(o, lin); o.dw = 11; o.dd = 30; shell(D, o.dw, o.dd, o.deepS, true); o.deepQ = D.Q; }
  // ---- 入口まわり：看板・枠・ひさし ----
  const O = l10Kit(o, l11Light(w)), dw = o.box.hole.w / 2, big = type === 'store' || type === 'metro' ? 3.2 : 2.2;
  if (P.bg) l11PicL(O, 0, -hd - .03, big, 1.03, 1.03 + big / 7, l11Sign(P.name, P.bg, P.fg, 7)); for (const s of [-1, 1]) O.box(s * dw - .04, -hd - .05, s * dw + .04, -hd + .06, 0, 1.02, T.metal); O.box(-dw, -hd - .05, dw, -hd + .06, .97, 1.02, T.metal);
  if (type === 'store') { for (const s of [-1, 1]) { l11PicL(O, s * (dw - .4), -hd - .01, .8, 0, .98, T.window, { two: true }); sol(s * (dw - .4) - .4, -hd - .05, s * (dw - .4) + .4, -hd + .1); } }
  if (type === 'apart') O.box(-.9, -hd - .5, .9, -hd, 1.38, 1.43, T.conc);
  // ---- 中の物 ----
  const B1 = F + dp;
  if (type === 'store') {
    I.wall(false, B1 - .5, -rw, rw, 0, .95, [0, -1, 0], T.fridge, { step: 40 }); I.flat(-rw, B1 - .5, rw, B1, .95, 1, T.metal); sol(-rw, B1 - .5, rw, B1);
    for (const x of [-1.9, .1]) { I.box(x - .22, F + 2.6, x + .22, B1 - 1.6, 0, .66, T.shelf, { step: 40 }); sol(x - .22, F + 2.6, x + .22, B1 - 1.6); }
    I.box(2, F + 1.2, 2.45, F + 3.6, 0, .42, T.wood); I.box(1.96, F + 1.2, 2.49, F + 3.6, .42, .45, T.white); I.box(2.1, F + 2.8, 2.35, F + 3.1, .45, .6, T.dark); sol(1.96, F + 1.2, 2.49, F + 3.6);
    // 持っていける物：手前の台に並ぶ。見ていないうちに補充される
    I.box(-1.1, F + 1.55, .9, F + 1.95, 0, .34, T.wood); sol(-1.1, F + 1.55, .9, F + 1.95);
    [['water', [190, 214, 222], .05, .2], ['food', [206, 140, 70], .09, .1], ['cell', [60, 70, 84], .05, .09], ['tool', [180, 60, 44], .1, .08]].forEach(([k, col, s, h], i) => { const x = -.85 + i * .5, n0 = I.Q.length; for (let j = 0; j < 2; j++) I.box(x - s / 2 + j * .13 - .06, F + 1.71, x + s / 2 + j * .13 - .06, F + 1.71 + s, .34, .34 + h, T.paint, { col }); const g = { q: I.Q.splice(n0), taken: false, k }; o.goods.push(g); g.s = use(x, F + 1.75, 'l11goods', { g }); });
  } else if (type === 'snack') {
    I.box(-1.5, F + 1.5, -1.1, B1 - 1, 0, .4, { near: l61PanelTex, far: l61PanelTex }); I.box(-1.56, F + 1.44, -1.04, B1 - .94, .4, .43, T.darkwood); sol(-1.56, F + 1.44, -1.04, B1 - .94); I.wall(true, -rw + .02, F + 1, B1 - .6, .3, 1, [1, 0, 0], T.shelf, { step: 40, col: [150, 110, 90] });
    for (let k = 0; k < 4; k++) { const y = F + 1.8 + k * .65; I.cyl(-.75, y, .24, 'z', .12, .03, T.dark, T.paint, 10); I.bar([-.75, y, 0], [-.75, y, .22], .02, T.metal); sol(-.85, y - .1, -.65, y + .1); }
    for (const y of [F + 1.6, F + 3.4]) { I.box(-.9, y - .08, -.74, y + .08, .92, 1.02, T.paint, { emit: [1.3, .82, .5] }); }
    l11PicL(I, 1.2, B1 - .012, .72, 0, .98, l61StaffDoorTex); use(1.2, B1 - .1, 'l11back');
  } else if (type === 'lib') {
    for (const s of [-1, 1]) I.wall(true, s * (rw - .02), F + .8, B1, 0, 1, [-s, 0, 0], l111ShelfTex[0], { step: 40 });
    for (const x of [-2.3, -.9, 1.1]) for (const y of [F + 1.8, F + 4]) { I.box(x - .16, y, x + .16, y + 1.6, 0, .95, l111ShelfTex[(R() * 2) | 0], { step: 40 }); sol(x - .16, y, x + .16, y + 1.6); }
    // 個室ブース
    I.box(1.9, B1 - 1.4, 1.95, B1, 0, 1, T.darkwood); I.box(1.95, B1 - 1.4, 2.25, B1 - 1.35, 0, 1, T.darkwood); I.box(2.85, B1 - 1.4, rw - .02, B1 - 1.35, 0, 1, T.darkwood); I.box(2.2, B1 - .4, 3, B1 - .05, .34, .38, T.wood); I.box(2.4, B1 - .3, 2.6, B1 - .1, .38, .42, T.paint, { col: [120, 40, 40] }); sol(1.9, B1 - 1.4, 1.95, B1); sol(1.95, B1 - 1.4, 2.25, B1 - 1.35); sol(2.85, B1 - 1.4, rw, B1 - 1.35); sol(2.2, B1 - .4, 3, B1);
    l11PicL(I, 2.55, B1 - 1.41, .6, .96, 1.1, l11Sign('個室', '#e8e0c8', '#3a2a1c', 4)); use(2.55, B1 - .55, 'l11booth'); use(-2.3, F + 2.6, 'l11book');
  } else if (type === 'fox') { l11PicL(I, 0, B1 - .012, 1.2, .35, .85, l11Sign('FOX', '#16307a', '#dfe8ff', 2.4)); use(0, F + dp * .6, 'l11fox'); }
  else if (type === 'apart') { for (const s of [-1, 1]) { I.wall(true, s * (rw - .03), F + .6, F + 2.6, .4, .9, [-s, 0, 0], T.shutter, { step: 40 }); } for (let k = 0; k < 3; k++) l11PicL(I, -2 + k * 2, B1 - .012, .6, 0, .95, T.darkwood); }
  else if (type === 'void') {                                  // 白い部屋の奥で、両開きの扉が開いている。向こうは、完全な黒（The Void）
    const W = T.white, y = B1 - .012, dk = { col: [196, 196, 192] };
    l11PicL(I, 0, y, .8, .012, .96, W, { emit: [0, 0, 0] });
    for (const s of [-1, 1]) {
      I.box(s * .43 - .03, B1 - .04, s * .43 + .03, B1, 0, 1.02, W, dk);
      const px = s * .45, py = B1 - .04, ex = px + s * .37, ey = py - .16, nx = -s * .4, ny = -.92, at = (u, z, o) => [px + (ex - px) * u + nx * o, py + (ey - py) * u + ny * o, z], pn = (u0, u1, z0, z1, o, col) => I.quad([at(u0, z1, o), at(u1, z1, o), at(u1, z0, o), at(u0, z0, o)], [0, 0, 1, 0, 1, 1, 0, 1], [nx, ny, 0], W, { col, two: true });   // 開いた扉
      pn(0, 1, .02, .96, 0, [236, 236, 232]); for (const [a, b] of [[.08, .3], [.37, .6], [.67, .9]]) { pn(.16, .84, a, b, .004, [176, 176, 172]); pn(.2, .8, a + .015, b - .015, .008, [226, 226, 222]); }
      I.box(ex - s * .05 - .012, ey - .05, ex - s * .05 + .012, ey - .02, .46, .5, T.metal); sol(Math.min(px, ex), ey, Math.max(px, ex), B1);
      I.box(Math.min(s * .9, s * rw), B1 - .02, Math.max(s * .9, s * rw), B1, 0, .07, W, dk); I.box(Math.min(s * rw, s * (rw - .02)), F, Math.max(s * rw, s * (rw - .02)), B1, 0, .07, W, dk);   // 幅木
    }
    I.box(-.46, B1 - .04, .46, B1, .96, 1.02, W, dk);
  }
  else if (type === 'bow') {                                   // 弓具店：台の弓は 2 つ。奥に、両側へ弓をはめる転送装置
    const bow = (x, y, z) => { let p = null; for (let k = -8; k <= 8; k++) { const t = k / 8, q = [x + t * .42, y, z + .13 * (1 - t * t) - (Math.abs(t) > .82 ? (Math.abs(t) - .82) * -.28 : 0)]; if (p) I.bar(p, q, Math.abs(t) < .16 ? .02 : .013, T.paint, { col: Math.abs(t) < .16 ? [60, 44, 36] : [168, 92, 48] }); p = q; } I.bar([x - .42, y, z + .05], [x + .42, y, z + .05], .004, T.paint, { col: [240, 236, 220] }); };
    for (const s of [-1, 1]) {
      const x = s * Math.min(1.5, rw - .7), y = F + dp * .38; I.box(x - .55, y - .2, x + .55, y + .2, 0, .38, T.wood); for (const q of [-.3, .3]) I.box(x + q - .015, y - .03, x + q + .015, y + .03, .38, .5, T.darkwood); sol(x - .55, y - .2, x + .55, y + .2);
      const n0 = I.Q.length; bow(x, y, .47); const g = { q: I.Q.splice(n0), taken: false, k: 'bow', keep: true }; o.goods.push(g); g.s = use(x, y - .1, 'l11bow', { g });
      for (let k = 0; k < 5; k++) I.bar([s * (rw - .05), F + .9 + k * .1, .3], [s * (rw - .05), F + .9 + k * .1, .92], .008, T.paint, { col: [206, 180, 130] });   // 壁の矢
    }
    const y = B1 - .75, lit = { emit: [.7, 1.15, 1.3] }; I.cyl(0, y, 0, 'z', .55, .07, T.metal, T.metal, 18); I.cyl(0, y, .07, 'z', .44, .012, T.white, T.white, 18, lit);
    for (const s of [-1, 1]) { I.box(s * .66 - .07, y - .1, s * .66 + .07, y + .1, 0, .98, T.metal); I.box(s * .66 - .075, y - .11, s * .66 + .075, y - .1, .2, .8, T.dark); I.box(s * .66 - .02, y - .115, s * .66 + .02, y - .11, .24, .76, T.white, lit); sol(s * .66 - .07, y - .1, s * .66 + .07, y + .1); } I.box(-.73, y - .1, .73, y + .1, .98, 1.08, T.metal); I.box(-.5, y - .11, .5, y - .1, 1.0, 1.05, T.white, lit);
    use(0, y - .1, 'l11gate');
  }
  else if (type === 'buffet') {                                // 料理の台が 1 本と、奥の両開きの扉（→ Level 6.1η）
    const x0 = -Math.min(2.6, rw - .3), y0 = F + 1.6, y1 = Math.min(B1 - 1.4, F + 4.4), dish = [[196, 92, 44], [226, 180, 70], [120, 150, 60], [214, 140, 60], [236, 226, 200]]; I.box(x0, y0, x0 + .55, y1, 0, .3, T.darkwood, { step: 40 }); I.box(x0 - .03, y0 - .03, x0 + .58, y1 + .03, .3, .325, T.wood, { step: 40 }); sol(x0 - .03, y0 - .03, x0 + .58, y1 + .03);
    for (let k = 0, y = y0 + .25; y < y1 - .15; y += .42, k++) { I.cyl(x0 + .28, y, .325, 'z', .15, .05, T.metal, T.metal, 14); I.cyl(x0 + .28, y, .36, 'z', .125, .035, T.paint, T.paint, 12, { col: dish[k % 5] }); }
    for (const [a, b] of [[1, F + 2], [1.6, F + 3.7]]) if (a < rw - .5 && b < B1 - 1) { I.cyl(a, b, .27, 'z', .32, .02, T.white, T.white, 16); I.cyl(a, b, 0, 'z', .05, .27, T.metal, T.metal, 8); sol(a - .3, b - .3, a + .3, b + .3); }
    for (const s of [-1, 1]) { I.box(s > 0 ? .02 : -.4, B1 - .05, s > 0 ? .4 : -.02, B1, 0, .86, T.darkwood); I.box(s * .08 - .012, B1 - .08, s * .08 + .012, B1 - .05, .36, .5, T.metal); } for (const s of [-1, 1]) I.box(s * .43 - .03, B1 - .06, s * .43 + .03, B1, 0, .92, T.wood); I.box(-.46, B1 - .06, .46, B1, .86, .92, T.wood);
    l11PicL(I, 0, B1 - .065, 1, .94, 1.1, l11Sign('お食事処', '#7a2414', '#ffe6b0', 5)); use(0, B1 - .1, 'l11buffet');
  }
  else if (type === 'metro') { l11PicL(I, 0, B1 - .012, 2.6, 0, H, T.down); }
  if (type === 'sand') { const q = I.wp(0, F + 9); o.sandUse = l11Use(c, q[0], q[1], 'l11sand'); }
  o.q = [...I.Q, ...O.Q]; if (o.deep) o.deepQ = [...o.deepQ, ...O.Q];
}
const l11Before = (o, x, y) => l9Loc(o, x, y)[1] < -o.hd + .3;  // 建物の前（通り側）にあるか
function l11RoomAt(w, x, y) {
  const c = w.lays.get(l11Key(Math.floor(x / L11.S), Math.floor(y / L11.S))), was = w.inB;
  if (was) { const q = l9Loc(was, x, y); if (was.deep ? Math.abs(q[0]) < was.dw && q[1] > was.F && q[1] < was.F + was.dd : Math.abs(q[0]) < was.rw && q[1] > was.F && q[1] < was.F + was.dp) return was; }
  if (!c || !c.room || !c.ready) return null;
  const o = c.room, q = l9Loc(o, x, y); return Math.abs(q[0]) < o.rw && q[1] > o.F && q[1] < o.F + o.dp ? o : null;
}

// ================= 当たり =================
function l11Blocked(w, x, y) {
  const r = .17;
  if (w.under) {
    const u = w.ug, X = x - u.x, Y = y - u.y, ok = (a, b) => u.area.some(q => a > q[0] && a < q[2] && b > q[1] && b < q[3]);
    for (const [a, b] of [[r, r], [-r, r], [r, -r], [-r, -r]]) if (!ok(X + a, Y + b)) return true;
    return u.solids.some(q => X > q[0] - r && X < q[2] + r && Y > q[1] - r && Y < q[3] + r);
  }
  const hit = (l, q) => l.some(b => q[0] > b[0] - r && q[0] < b[2] + r && q[1] > b[1] - r && q[1] < b[3] + r);
  // 部屋の中と、戸口
  const inRoom = (o, big) => {
    const q = l9Loc(o, x, y), W1 = big ? o.dw : o.rw, D = big ? o.dd : o.dp;
    if (Math.abs(q[0]) < o.box.hole.w / 2 - r && q[1] > -o.hd - .4 && q[1] < o.F + r + .01) return hit(o.solids, q) && !big ? 2 : 1;
    if (Math.abs(q[0]) < W1 - r && q[1] > o.F + r && q[1] < o.F + D - r) return hit(big ? o.deepS : o.solids, q) ? 2 : 1;
    return 0;
  };
  if (w.inB) { const k = inRoom(w.inB, w.inB.deep); if (k) return k === 2; if (w.inB.deep && l9Loc(w.inB, x, y)[1] > -w.inB.hd - .1) return true; }
  const { S } = L11, cx = Math.floor(x / S), cy = Math.floor(y / S);
  if (Math.abs(l11Floor(w, x, y) - w.fz) > .2) return true;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const c = w.lays.get(l11Key(cx + i, cy + j)); if (!c) continue;
    if (!i && !j) for (const b of c.boxes) { if (b.z0 || x < b.x0 - r || x > b.x1 + r || y < b.y0 - r || y > b.y1 + r) continue; if (b.room && c.ready) { const k = inRoom(b.room); if (k) return k === 2; } return true; }
    if (c.ready) for (const s of c.solids) { if ((s.x - x) ** 2 + (s.y - y) ** 2 > s.r * s.r) continue; const q = l9Loc(s.o, x, y); if (q[0] > s.b[0] - r && q[0] < s.b[2] + r && q[1] > s.b[1] - r && q[1] < s.b[3] + r) return true; }
  }
  return false;
}

// ================= 地下街と、地下鉄のホーム =================
function l11Under() {
  const T = L11T, o = { x: 1000, y: 1000, c: 1, s: 0 }, H = 1.25, uses = [], solids = [], q = { step: 40 };
  const B = l10Kit(o, (x, y, z, nx, ny, nz) => { const X = x - o.x, k = (.8 + .12 * nz + .06 * nx) * (.93 + .07 * Math.sin(X * 1.6)); l9Out[0] = k; l9Out[1] = k * 1.01; l9Out[2] = k * .98; });
  const sol = (...b) => solids.push(b), use = (x, y, id, m) => uses.push({ x: o.x + x, y: o.y + y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, l11: true, ...m }), face = (x, y, ny, wd, z0, z1, t, op) => l11Pic(B, x, y, 0, ny, wd, z0, z1, t, op);
  for (let x = 0; x < 40; x += 4) { B.wall(false, -2.6, x, x + 4, 0, H, [0, 1, 0], T.subtile, q); B.wall(false, 2.6, x, x + 4, 0, H, [0, -1, 0], T.subtile, q); }
  for (let x = 0; x < 56; x += 4) { B.flat(x, -2.6, x + 4, x < 40 ? 2.6 : 4.2, 0, 1, T.floor); B.flat(x, -2.6, x + 4, x < 40 ? 2.6 : 4.2, H, -1, T.ceil); for (const y of [-1.3, 1.3]) B.flat(x + .6, y - .12, x + 3.2, y + .12, H - .01, -1, T.white, { emit: [1.4, 1.4, 1.34] }); }
  l11Pic(B, .012, 0, 1, 0, 3.4, 0, H, T.down); B.wall(true, 0, -2.6, 2.6, 0, H, [1, 0, 0], T.subtile, q); l11Pic(B, .4, 0, 1, 0, 2.4, 1.02, 1.22, l11Sign('地上へ', '#e0b22c', '#1c1c1c', 9)); use(.5, 0, 'l11up');
  // 店：ほとんどはシャッター、いくつかは明かりがついている
  const shops = ['喫茶みなみ', '光南飯店', '時計', '無限書房', '晴天薬局', '花', '理容', '靴'];
  for (let k = 0; k < 8; k++) { const x = 4 + (k >> 1) * 8 + (k & 1 ? 2.4 : 0), s = k & 1 ? 1 : -1, y = s * 2.58, a = L11_ADS[k % L11_ADS.length], lit = k === 1 || k === 4 || k === 6; face(x, y, -s, 2.6, 0, .92, lit ? (k === 4 ? T.fridge : T.shelf) : T.shutter, lit ? { emit: [1, .98, .92] } : {}); face(x, y - s * .02, -s, 2.7, .94, 1.2, l11Sign(shops[k], a[1], a[2], 9), lit ? { emit: [1.05, 1.05, 1.02] } : {}); if (lit) use(x, y - s * .2, 'l11shop', { k }); }
  for (let x = 7; x < 38; x += 6) { B.box(x - .18, -.18, x + .18, .18, 0, H, T.subtile, q); sol(x - .18, -.18, x + .18, .18); }
  for (const [x, s] of [[13.2, -1], [29.6, 1]]) { B.box(x - .2, s * 2.58 - .15, x + .2, s * 2.58 + .15, 0, .74, T.metal); face(x, s * (2.58 - .152), -s, .4, 0, .74, T.vend, { emit: [1, 1, 1.02] }); sol(x - .2, s * 2.58 - .2, x + .2, s * 2.58 + .2); use(x, s * 2.4, 'l11vend'); }
  face(20.6, -2.585, 1, 1.4, .3, 1, T.map, { emit: [1, 1, .98] }); use(20.6, -2.4, 'l11map');
  // 拡張都市 η の地下街へ続く、明るい通路
  face(18.4, 2.585, -1, 2, 0, .96, l11Sign('▒', '#ffe9c0', '#f6d79a', 2), { emit: [1.15, 1.08, .94] }); face(18.4, 2.56, -1, 2.3, .97, 1.21, l11Sign('拡張都市 η 地下街', '#1f5fae', '#ffffff', 9), { emit: [1, 1, 1] }); use(18.4, 2.35, 'l11city');
  // 改札
  B.box(39.7, -2.6, 40.1, 2.6, 1.02, 1.22, T.dark); l11Pic(B, 39.69, 0, -1, 0, 4, 1.03, 1.21, l11Sign('外側の街 方面', '#1d4f91', '#ffffff', 16), { emit: [1, 1, 1] }); for (let k = 0; k < 6; k++) { const y = -2.4 + k * .96; B.box(39.3, y - .09, 40.5, y + .09, 0, .4, T.metal, { col: [214, 218, 220] }); sol(39.3, y - .09, 40.5, y + .09); }
  // ホームと電車
  B.wall(false, -2.6, 40, 56, 0, H, [0, 1, 0], T.subtile, q); B.wall(true, 40, 2.6, 4.2, 0, H, [1, 0, 0], T.subtile, q); B.wall(true, 56, -2.6, 4.2, 0, H, [-1, 0, 0], T.subtile, q);
  for (let x = 40; x < 56; x += 4) B.flat(x, 3.7, x + 4, 3.86, .006, 1, T.paint, { col: [236, 190, 40] });
  const D = [47.1, 48.9], ty = 4.26; B.wall(false, ty, 40, 56, 0, 1.12, [0, -1, 0], T.train, { step: 2, holes: [{ a: 48, w: 1.8, z0: 0, z1: .98 }] }); B.wall(false, ty, 40, 56, 1.12, H, [0, -1, 0], T.dark, q);
  B.flat(44, ty, 52, 6.1, .005, 1, T.floor, { col: [150, 160, 170] }); B.flat(44, ty, 52, 6.1, 1.06, -1, T.white); B.wall(false, 6.1, 44, 52, 0, 1.06, [0, -1, 0], T.train, q); B.wall(false, ty + .03, 44, 52, 0, 1.06, [0, 1, 0], T.train, { step: 40, holes: [{ a: 48, w: 1.8, z0: 0, z1: .98 }] }); for (const [x, n] of [[44, 1], [52, -1]]) B.wall(true, x, ty, 6.1, 0, 1.06, [n, 0, 0], T.train, q);
  B.box(44, 5.7, 52, 6.1, .12, .2, T.paint, { col: [60, 84, 130] }); B.box(44, 6, 52, 6.1, .2, .42, T.paint, { col: [60, 84, 130] }); B.flat(45, 5.1, 51, 5.3, 1.05, -1, T.white, { emit: [1.4, 1.4, 1.36] }); for (let k = 0; k < 8; k++) { B.bar([44.6 + k, 5.5, 1.05], [44.6 + k, 5.5, .82], .006, T.dark); B.box(44.56 + k, 5.49, 44.64 + k, 5.51, .76, .82, T.white); }
  B.box(42.4, -2.3, 44.6, -2, .16, .2, T.wood); sol(42.4, -2.3, 44.6, -2); use(43.5, -2.1, 'l11bench'); face(51, -2.58, 1, 1.8, .7, 1, l11Sign('内側の街', '#f2f2ec', '#1d4f91', 6));
  return { x: o.x, y: o.y, q: B.Q, solids, uses, area: [[.5, -2.6, 40.6, 2.6], [39.6, -2.6, 56, 4.2], [D[0], 3.6, D[1], 5.7]] };
}

// ================= 流し込み =================
function l11Gather(w) { const keep = w.sprites.filter(s => !s.l11); w.sprites.length = 0; w.sprites.push(...keep); if (w.under) w.sprites.push(...w.ug.uses); else for (const c of w.lays.values()) if (c.ready) w.sprites.push(...c.uses); }
// 近い順に、1 コマに少しずつ作る。n：影を作る数 / m：細かい物を作る数
function l11Stream(w, n = 2, m = 1) {
  if (w.under) return;
  const { S } = L11, cx = Math.floor(cam.x / S), cy = Math.floor(cam.y / S);
  if (w.ccx !== cx || w.ccy !== cy) {
    w.ccx = cx; w.ccy = cy; let ch = false;
    for (const [k, c] of w.lays) { const d = Math.max(Math.abs(c.cx - cx), Math.abs(c.cy - cy)); if (d > 5) c.on = false; if (d > 3 && c.ready) { c.ready = false; c.items = []; c.uses = []; c.solids = []; c.ramps = []; ch = true; if (c.room) { c.room.q = []; c.room.deepQ = []; } c.yards = null; } if (d > 8) w.lays.delete(k); }
    w.todo = []; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) w.todo.push([i * i + j * j, cx + i, cy + j]); w.todo.sort((a, b) => a[0] - b[0]);
    if (ch) l11Gather(w);
  }
  let made = false;
  for (const [d, x, y] of w.todo) {
    if (n <= 0 && m <= 0) break;
    const c = l11Lay(w, x, y);
    if (!c.on && n > 0) { n--; l11Shadow(w, c); c.on = true; for (const t of c.trees) { const s = ctShade(w, t.x, t.y) < 1.5, k = s ? 1 : 0; t.lo = CT_AMB.map((a, i) => a * .92 + CT_LIT[i] * .18 * k); t.hi = CT_AMB.map((a, i) => a * 1.08 + CT_LIT[i] * .62 * k); } }
    if (c.on && !c.ready && d <= 8 && m > 0) { m--; l11Detail(w, c); made = true; }
  }
  if (made) l11Gather(w);
}
function l11SpotAt(w, type, side) {                          // その建物の入口の前（最初の街 or 地下鉄の先の街）
  const { C0, OUT, S } = L11, bx = side ? C0 + OUT : C0;
  for (const [k, v] of w.ring) if (v === type) { const [i, j] = k.split(',').map(Number), c = l11Lay(w, bx + i, C0 + j); if (c.room) { const o = c.room, d = o.hd + .75; return { x: o.x + o.n[0] * d, y: o.y + o.n[1] * d, a: Math.atan2(o.n[1], o.n[0]) }; } }
  return { x: bx * S + 5, y: C0 * S + .4, a: Math.PI };
}
function buildLevel11(seed) {
  const { S, C0 } = L11, MW = C0 * 2 * S, n = S * CT_R * CT_M;
  const w = { name: 'level11', open: true, MW, MH: MW, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .0085, eye: .6, fog: [214, 222, 214], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0),
    seed, city: true, lays: new Map(), ring: l11Ring(seed), sh: new Float32Array(n * n), todo: [], sigP: 0, fz: 0, inB: null, under: false, ug: l11Under(), weather: { wind: .5, dx: 1, dy: 0 }, windT: 0, spawn: { x: C0 * S + 5.2, y: C0 * S + .45, a: Math.PI } };
  w.blank = { rl: 3, rr: 3, rt: 3, rb: 3, gt: L11G.walk, red: false };
  w.sampleFn = () => .9; w.blockFn = (x, y) => l11Blocked(w, x, y);
  return w;
}
