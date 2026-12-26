// ---------- Level 107η（クッキーは世界を救う）の地形 ----------
// ・C107.M マス四方の区画が、端なくくり返す（1 マス = 約 3 m）。座標は折り返さず、地形を読むときに区画の中の位置へ直す
// ・大きなクッキー（w.cooks）は、厚みのある本物の立体。形は「まわりの形 × 丸いふち × 傾き」の式で決め、当たり判定も描画も同じ式を使う
//   上面 z + 傾き + c107H / 下面 z + 傾き - c107H。傾きは回転ではなく「ずらし」なので、どの場所でも上と下の高さがすぐ求まる
// ・積み重なりは、大きい順に「いちばん低く落ち着く傾き」を選んで落として作る。すき間は、細かいクッキーの地面（w.G）が埋める
// ・光は低い西日 1 つと、まわりの明るさ。影の高さ（w.S.sh）と、まわりの高さの平均（b1・b3）を先に作っておき、頂点と地面に焼き込む
const C107 = { M: 96, N: 256, BK: 4, EYE: .5, STEP: .2, HEAD: .64, CLIMB: .78, SUN: [-.66, -.42, .62], O: 960 };
const C107_KIND = ['round', 'flower', 'star', 'heart', 'square', 'leaf', 'rhomb'];
// 味：[名前, 色, 形, 見た目（案内）, 食べたときの文]
const C107_TASTE = [
  ['プレーン', [232, 198, 148], 'round', '飾りのない、丸いクッキー', '小麦と、砂糖の味。……それだけなのに、ちゃんとおいしい。'],
  ['メープル', [212, 156, 94], 'leaf', '葉の形の、照りのあるクッキー', 'メープルだ。木の香りのする甘さが、ゆっくり広がる。'],
  ['バター', [240, 202, 126], 'square', '四角くて厚い、黄金色のクッキー', 'バターだ。噛む前から、ほろほろと崩れていく。'],
  ['チョコチップ', [224, 184, 134], 'round', '大きなチョコの粒がのったクッキー', 'チョコチップ。粒が、まだ少し温かくて、やわらかい。'],
  ['ミルク', [246, 230, 200], 'flower', '白っぽい、花の形のクッキー', 'ミルク味。寝る前に飲む、温めた牛乳の匂いがする。'],
  ['アーモンド', [222, 180, 126], 'round', '薄切りの木の実がのったクッキー', 'アーモンドだ。香ばしい。……飲みなれた、あの水の味に少し似ている。'],
  ['ココア', [142, 98, 70], 'round', 'こげ茶色の、粉っぽいクッキー', 'ココア。ほろ苦さのあとから、甘さが来る。'],
  ['キャラメル', [214, 152, 86], 'flower', '真ん中に、つやのある飴色のクッキー', 'キャラメルだ。歯に、くっつく。焦げる手前の、いちばんいい味。'],
  ['緑茶', [142, 158, 88], 'round', 'くすんだ緑色のクッキー', '緑茶だ。渋みがあって、ほっとする。湯のみが欲しくなる。'],
  ['サルミアッキ', [74, 68, 68], 'rhomb', '白い粒をのせた、灰色のひし形のクッキー', '……しょっぱい。薬みたいな匂いが、鼻へ抜ける。サルミアッキだ。好きな人は、好きらしい。'],
  ['レモン', [240, 214, 122], 'round', '白い砂糖衣のかかった、黄色いクッキー', 'レモンだ。酸っぱさで、目が覚める。'],
  ['クリームチーズ', [232, 202, 150], 'square', '真ん中が白くて、しっとりしたクッキー', 'クリームチーズ。塩気と、なめらかな甘さ。もう一枚、欲しくなる。'],
];
const C107_CHAR = [58, 52, 48], C107_RED = [212, 44, 34], C107_GRN = [38, 128, 62];
// 落ちているポスターの行き先。前の 3 つは、もとの設定に名前のあるもの（作って登録すると、自動で混ざる）
const C107_POST = [
  { to: 'Level 1.5 η', n: '薄暗い、廊下の写真' }, { to: 'Level 158 η', n: '見たことのない部屋の写真' }, { to: 'Level 906 η', n: 'ぼやけた、だれかの家の写真' },
  { to: 'Level 394 η', n: '赤いチューリップ畑の絵' }, { to: 'Level 393 η', n: '満開の桜並木の絵' }, { to: 'Level 420 η', n: '古い草原と、丸い家の絵' }, { to: 'Level 256 η', n: '空に浮かぶ島の絵' }, { to: 'Level 3645 η', n: '静かな森の絵' }, { to: 'Level 4 η', n: 'クッションの遊び場の絵' },
];
const c107Mod = v => { v %= C107.M; return v < 0 ? v + C107.M : v; }, c107D = v => { const M = C107.M; v -= Math.round(v / M) * M; return v; };

// ---- 形：中心からの向き a での、まわりまでの長さ（半径 1 に対する割合） ----
function c107Rad(kind, a) {
  if (kind === 'flower') return .93 + .07 * Math.cos(a * 9); if (kind === 'star') return .8 + .2 * Math.cos(a * 5) - .03 * Math.cos(a * 10);
  if (kind === 'square') return Math.min(1, .84 / Math.pow(Math.abs(Math.cos(a)) ** 7 + Math.abs(Math.sin(a)) ** 7, 1 / 7)); if (kind === 'rhomb') return Math.min(1, .74 / Math.pow((Math.abs(Math.cos(a)) * .74) ** 1.6 + Math.abs(Math.sin(a)) ** 1.6, 1 / 1.6));
  if (kind === 'heart') { const q = Math.atan2(Math.sin(a), Math.cos(a)); return .86 - .24 * Math.exp(-q * q * 7) + .14 * Math.exp(-((Math.abs(q) - Math.PI) ** 2) * 6) - .05 * Math.cos(q * 2 + Math.PI); }
  if (kind === 'leaf') return .8 + .16 * Math.cos(a * 5) + .06 * Math.cos(a) + .04 * Math.cos(a * 15); return 1 - .012 * Math.cos(a * 3 + 1) - .008 * Math.cos(a * 7);
}
const C107_RT = {}; for (const k of C107_KIND) { const t = C107_RT[k] = new Float32Array(257); for (let i = 0; i <= 256; i++) t[i] = c107Rad(k, i / 256 * 6.2831853); }
const c107R = (c, a) => { a = (a - c.rot) / 6.2831853; a = (a - Math.floor(a)) * 256; const i = a | 0, t = C107_RT[c.kind]; return c.R * (t[i] + (t[i + 1] - t[i]) * (a - i)); };
// ふちからの深さ d での、厚みの半分（ふっくら丸いふち）
const c107H = (c, d) => { if (d >= c.e) return c.h; const u = 1 - d / c.e; return c.h * Math.sqrt(1 - u * u); };
// (dx, dy)：中心からの位置。その柱でクッキーが占める高さを c107Lo・c107Hi に入れる。外なら false
let c107Lo = 0, c107Hi = 0;
function c107Span(c, dx, dy) {
  if (c.up !== undefined) {                                                       // 立っているクッキー（丸だけ）
    const t = Math.abs(dx * c.ux + dy * c.uy), s = dy * c.ux - dx * c.uy; if (t >= c.h) return false; const u = t / c.h, r = c.R - c.e * (1 - Math.sqrt(1 - u * u)), q = r * r - s * s; if (q <= 0) return false; const v = Math.sqrt(q); c107Lo = c.z - v; c107Hi = c.z + v; return true;
  }
  const r2 = dx * dx + dy * dy; if (r2 >= c.R * c.R) return false; const r = Math.sqrt(r2), R = c.kind === 'round' ? c.R * .99 : c107R(c, Math.atan2(dy, dx)), d = R - r; if (d <= 0) return false;
  const m = c.z + c.gx * dx + c.gy * dy, h = c107H(c, d), q = r / R; c107Lo = m - h; c107Hi = m + h + c.h * .1 * (1 - q * q); return true;
}
// 高さの地図を読む（端は折り返す）
function c107Grid(A, x, y) { const N = C107.N, k = N / C107.M, a = x * k, b = y * k, i0 = Math.floor(a), j0 = Math.floor(b), u = a - i0, v = b - j0, i = i0 & N - 1, j = (j0 & N - 1) * N, i1 = i0 + 1 & N - 1, j1 = (j0 + 1 & N - 1) * N; return (A[j + i] * (1 - u) + A[j + i1] * u) * (1 - v) + (A[j1 + i] * (1 - u) + A[j1 + i1] * u) * v; }
const c107Bk = (w, x, y) => { const n = C107.M / C107.BK; return w.bk[Math.floor(c107Mod(y) / C107.BK) % n * n + Math.floor(c107Mod(x) / C107.BK) % n]; };
function c107Add(w, c) { const { BK, M } = C107, n = M / BK, r = Math.ceil(c.R / BK) + 1, i0 = Math.floor(c.x / BK), j0 = Math.floor(c.y / BK); w.cooks.push(c); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = (i0 + i) * BK, Y = (j0 + j) * BK, dx = Math.max(X - c.x, 0, c.x - X - BK), dy = Math.max(Y - c.y, 0, c.y - Y - BK); if (dx * dx + dy * dy < c.R * c.R) w.bk[((j0 + j) % n + n) % n * n + ((i0 + i) % n + n) % n].push(c); } }
// いちばん高い面
function c107Top(w, x, y) { let z = c107Grid(w.G, x, y); for (const c of c107Bk(w, x, y)) if (c107Span(c, c107D(x - c.x), c107D(y - c.y)) && c107Hi > z) z = c107Hi; return z; }
// feet から step までの段差で立てる、いちばん高い面。c：乗っているクッキー（地面なら null）
const c107F = { z: 0, c: null };
function c107Floor(w, x, y, feet, step = C107.STEP) { let z = c107Grid(w.G, x, y), b = null; for (const c of c107Bk(w, x, y)) if (c107Span(c, c107D(x - c.x), c107D(y - c.y)) && c107Hi > z && c107Hi <= feet + step) { z = c107Hi; b = c; } c107F.z = z; c107F.c = b; return z; }
// 高さ z に立ったとき、体の高さに何かがあるか（soft：崩れるクッキーは含めない）
function c107Hit(w, x, y, z, step = C107.STEP) { for (const c of c107Bk(w, x, y)) if (c107Span(c, c107D(x - c.x), c107D(y - c.y)) && c107Hi > z + step && c107Lo < z + C107.HEAD) return true; return false; }

function buildLevel107n(seed) {
  const { M, N, BK, O } = C107, R = mulberry32(seed + 107), rr = (a, b) => a + R() * (b - a), nb = M / BK, T = c107Tex();
  const w = { name: 'level107n', open: true, field: true, cookie: true, wrapP: C107.M, noCeil: true, MW: O * 2, MH: O * 2, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .036, eye: C107.EYE, fog: [206, 150, 96], tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, boxes: [], sprites: [], sampleFn: (x, y) => w.S ? c107Lit(w, x, y, c107Grid(w.S.top, x, y), 0, 0, 1)[0] * .8 : .6, t: 0, cooks: [], bk: Array.from({ length: nb * nb }, () => []), grains: [], props: [], items: [], soft: [], bits: [], puffs: [], small: new Map(), feet: 0 };
  // ---- 地面：細かいクッキーの、なだらかな起伏 ----
  const G = w.G = new Float32Array(N * N), ph = Array.from({ length: 7 }, (_, k) => [1 + (R() * (k < 3 ? 2 : 5) | 0), 1 + (R() * (k < 3 ? 2 : 5) | 0), R() * 6.28, R() * 6.28, [.42, .36, .3, .16, .13, .1, .08][k]]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let z = 0; for (const [a, b, p, q, k] of ph) z += Math.sin(i / N * 6.2831853 * a + p) * Math.sin(j / N * 6.2831853 * b + q) * k; G[j * N + i] = z; }
  // ---- 1 枚を落とす：いくつかの傾きを試し、いちばん低く落ち着く向きで置く ----
  const PT = [[0, 0]]; for (const [r, n] of [[.4, 6], [.72, 10], [.93, 14]]) for (let k = 0; k < n; k++) PT.push([r, k / n * 6.2831853 + r]);
  const drop = (c, tilts, sink) => {
    const P = PT.map(([r, a]) => { const l = c107R(c, a) * r, x = Math.cos(a) * l, y = Math.sin(a) * l; return [x, y, c107Top(w, c.x + x, c.y + y) + c107H(c, c107R(c, a) - l)]; }); let best = null;
    for (const s of tilts) for (let k = 0; k < (s ? 12 : 1); k++) { const a = k / 12 * 6.2831853 + c.rot, gx = Math.cos(a) * s, gy = Math.sin(a) * s; let z = -9; for (const p of P) z = Math.max(z, p[2] - gx * p[0] - gy * p[1]); const q = z + s * c.R * .1; if (!best || q < best.q) best = { q, z, gx, gy }; }
    c.gx = best.gx; c.gy = best.gy; c.z = best.z - sink; c107Add(w, c); return c;
  };
  const cook = (x, y, r, o = {}) => { const h = r * rr(.105, .135) + .03; return { x: c107Mod(x), y: c107Mod(y), R: r, h, e: Math.min(r * .4, h * rr(1.35, 1.75)), kind: 'round', rot: R() * 6.28, gx: 0, gy: 0, z: 0, fl: 0, col: C107_TASTE[0][1], ...o }; };
  // 大きなクッキーの味と飾り。sug：散っている粗い砂糖（1 赤・2 緑・3 両方・0 なし）
  const flavor = c => { const q = R(); if (q < .62) c.sug = pickR([1, 2, 3, 3, 0]); else if (q < .72) { c.fl = 2; c.sug = 0; } else if (q < .79) { c.fl = pickR([6, 7, 11]); c.sug = 0; } else if (q < .81) { c.fl = 8; c.sug = 0; } else if (q < .94) { c.fl = 3; c.chip = 1; } else c.fl = pickR([1, 4, 10]); const b = C107_TASTE[c.fl][1], v = rr(.93, 1.06); c.col = [b[0] * v, b[1] * v, b[2] * v]; return c; }, pickR = a => a[(R() * a.length) | 0];
  // ---- 目印の場所を先に取る：高く積まれたクッキーと、小さな祈りの場所 ----
  const far = (x, y, L, d) => L.every(p => Math.hypot(c107D(p.x - x), c107D(p.y - y)) > d), keep = [], spot = (d) => { for (let k = 0; k < 400; k++) { const x = R() * M, y = R() * M; if (far(x, y, keep, d)) { const p = { x, y }; keep.push(p); return p; } } const p = { x: R() * M, y: R() * M }; keep.push(p); return p; };
  w.start = spot(1); w.tower = spot(26); w.shrine = spot(26);
  // ---- 巨大なクッキーの山 ----
  const hills = []; for (let k = 0; k < 900 && hills.length < 17; k++) { const x = R() * M, y = R() * M; if (far(x, y, hills, 17.5) && far(x, y, keep, 11.5)) hills.push({ x, y }); }
  hills.forEach((p, n) => {
    const r = rr(6.8, 8.4), b = flavor(cook(p.x, p.y, r, { kind: n % 4 === 3 ? pickR(['flower', 'square']) : 'round' })), s = rr(0, .1), a = R() * 6.28; b.gx = Math.cos(a) * s; b.gy = Math.sin(a) * s; b.z = c107Grid(G, b.x, b.y) - b.h * rr(.38, .62); c107Add(w, b); p.c = b;
    const m = 3 + (R() * 3 | 0); for (let k = 0; k < m; k++) { const rk = rr(3.2, 6.6) * (1 - k * .09), q = R() * 6.28, l = rr(2.2, 6.4); drop(flavor(cook(p.x + Math.cos(q) * l, p.y + Math.sin(q) * l, rk, { kind: R() < .62 ? 'round' : pickR(['star', 'heart', 'flower', 'square', 'leaf']) })), [0, .08, .16, .24, .33, .42], rk * .035); }
  });
  // 立ったまま、埋まっているクッキー
  for (let k = 0; k < 9; k++) { const x = R() * M, y = R() * M, r = rr(1.5, 3); if (!far(x, y, keep, 7) || c107Top(w, x, y) > c107Grid(G, x, y) + .6) continue; const c = flavor(cook(x, y, r)); c.up = c.rot; c.ux = Math.cos(c.up); c.uy = Math.sin(c.up); c.h = r * .15; c.e = c.h * 1.5; c.z = c107Top(w, x, y) + r * rr(.25, .6); c107Add(w, c); }
  // すそに散った、中くらいのクッキー
  for (let k = 0; k < 120; k++) { const x = R() * M, y = R() * M, r = rr(.55, 2.1) * (R() < .3 ? 1.3 : 1); if (!far(x, y, keep, r + 3.2)) continue; const c = flavor(cook(x, y, r, { kind: R() < .5 ? 'round' : pickR(C107_KIND.slice(1, 6)) })); if (k % 11 === 5) { c.col = C107_CHAR; c.char = true; c.sug = 0; c.fl = 0; c.chip = 0; } drop(c, [0, .12, .24, .36], r * .05); }
  // 高く積まれたクッキー（丸いものだけ、12 枚）
  { let z = c107Grid(G, w.tower.x, w.tower.y) - .1; for (let k = 0; k < 13; k++) { const r = 1.75 - k * .035, c = cook(w.tower.x + rr(-.14, .14), w.tower.y + rr(-.14, .14), r); c.h = .27; c.e = .36; c.sug = [1, 0, 2, 0][k & 3]; c.gx = rr(-.02, .02); c.gy = rr(-.02, .02); c.z = z + .25; z = c.z + .25; c.tower = true; c107Add(w, c); } w.tower.top = z; }

  // ---- 光の地図：いちばん高い面 → 影の高さ・まわりの高さ ----
  const S = w.S = { top: new Float32Array(N * N), sh: new Float32Array(N * N), b1: null, b3: null }, cell = M / N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) S.top[j * N + i] = c107Top(w, i * cell, j * cell);
  const sl = Math.hypot(C107.SUN[0], C107.SUN[1]), sx = C107.SUN[0] / sl, sy = C107.SUN[1] / sl, st = C107.SUN[2] / sl; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let v = -9; for (let k = 1; k < 34; k++) { const t = k * 1.25 + (k > 8 ? (k - 8) * .5 : 0), q = S.top[(j + Math.round(sy * t) & N - 1) * N + (i + Math.round(sx * t) & N - 1)] - t * cell * st; if (q > v) v = q; } S.sh[j * N + i] = v; }
  const blur = (A, r) => { const B = new Float32Array(N * N), C = new Float32Array(N * N), n = r * 2 + 1; for (let j = 0; j < N; j++) { let s = 0; for (let i = -r; i <= r; i++) s += A[j * N + (i & N - 1)]; for (let i = 0; i < N; i++) { B[j * N + i] = s / n; s += A[j * N + (i + r + 1 & N - 1)] - A[j * N + (i - r & N - 1)]; } } for (let i = 0; i < N; i++) { let s = 0; for (let j = -r; j <= r; j++) s += B[(j & N - 1) * N + i]; for (let j = 0; j < N; j++) { C[j * N + i] = s / n; s += B[(j + r + 1 & N - 1) * N + i] - B[(j - r & N - 1) * N + i]; } } return C; };
  S.sh = blur(S.sh, 1); S.b1 = blur(S.top, 3); S.b3 = blur(S.top, 10);
  // 地面の明るさ（赤・緑・青）
  w.GL = [0, 1, 2].map(() => new Float32Array(N * N)); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, gx = (G[j * N + (i + 1 & N - 1)] - G[j * N + (i - 1 & N - 1)]) / (2 * cell), gy = (G[(j + 1 & N - 1) * N + i] - G[(j - 1 & N - 1) * N + i]) / (2 * cell), l = Math.hypot(gx, gy, 1), c = c107Lit(w, i * cell, j * cell, G[k], -gx / l, -gy / l, 1 / l); for (let q = 0; q < 3; q++) w.GL[q][k] = c[q]; }

  // ---- 粗い砂糖と、チョコの粒：大きなクッキーの上にだけ、本物の大きさの塊で載る ----
  for (const c of w.cooks) {
    const big = c.R > 2.6, up = c.up !== undefined; if (up || c.char || !(c.sug || c.chip)) continue; const n = c.chip ? Math.round(3 + c.R * 2.2) : Math.round(14 + c.R * (big ? 26 : 16)), mids = Array.from({ length: c.chip ? 1 : 3 }, () => [R() * 6.28, Math.sqrt(R()) * .75]);
    for (let k = 0; k < n; k++) {
      let a = R() * 6.28, r = Math.sqrt(R()) * .93; const m = mids[k % mids.length]; let dx = Math.cos(a) * r, dy = Math.sin(a) * r; if (!c.chip && k % 4) { dx = Math.cos(m[0]) * m[1] + (R() + R() - 1) * .5; dy = Math.sin(m[0]) * m[1] + (R() + R() - 1) * .5; }
      dx *= c.R; dy *= c.R; if (!c107Span(c, dx, dy) || c107R(c, Math.atan2(dy, dx)) - Math.hypot(dx, dy) < c.e * .35) continue; const x = c.x + dx, y = c.y + dy, z = c107Hi; if (c107Grid(S.top, x, y) > z + .22 || c107Grid(G, x, y) > z - .02) continue;
      const s = c.chip ? c.R * rr(.045, .075) : (big ? rr(.05, .13) : rr(.03, .055)) * (R() < .12 ? 1.5 : 1), hue = c.sug === 3 ? (k % 3 < 1 ? 1 : 2) : c.sug; w.grains.push({ x: c107Mod(x), y: c107Mod(y), z, s, a: R() * 6.28, t: rr(-.35, .35), u: rr(-.35, .35), chip: !!c.chip, col: c.chip ? [112, 68, 42] : hue === 1 ? C107_RED : C107_GRN, L: c107Lit(w, x, y, z + .04, 0, 0, 1).slice(), sh: rr(.85, 1.2) });
    }
  }
  w.gk = Array.from({ length: nb * nb }, () => []); for (const g of w.grains) w.gk[Math.floor(g.y / BK) * nb + Math.floor(g.x / BK)].push(g);
  for (const c of w.cooks) c.mesh = null;                                          // 面は、近づいたときに作る（c107Mesh）
  c107Reach(w, R); c107Place(w, R, T); return w;
}
// その場所・向きの明るさ [赤, 緑, 青]。低い西日の、暖かい光
const c107L = [0, 0, 0];
function c107Lit(w, x, y, z, nx, ny, nz) {
  const S = w.S, U = C107.SUN, n = Math.hypot(U[0], U[1], U[2]), dt = Math.max(0, (nx * U[0] + ny * U[1] + nz * U[2]) / n * .82 + .18), q = (z - c107Grid(S.sh, x, y) + .14) / .4, s = q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q), top = c107Grid(S.top, x, y), cov = Math.max(0, top - z - .12);
  const o = Math.max(.46, 1 / (1 + 1.15 * Math.max(0, c107Grid(S.b1, x, y) - z) + .5 * Math.max(0, c107Grid(S.b3, x, y) - z)) * (.52 + .48 * Math.exp(-cov * 2.6))), k = dt * s * (cov > .1 ? .35 : 1), a = o * (.72 + .28 * nz); c107L[0] = .98 * k + .62 * a; c107L[1] = .86 * k + .545 * a; c107L[2] = .7 * k + .47 * a; return c107L;
}

// ================= 歩ける所を調べる =================
// 半マスごとの柱の、立てる面を全部調べ、着く場所から行って戻れる所だけに物を置く
function c107Reach(w, R) {
  const { M } = C107, n = M * 2, lay = new Array(n * n), id = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / 2, y = j / 2, L = [], sp = [], g = c107Grid(w.G, x, y); for (const c of c107Bk(w, x, y)) if (c107Span(c, c107D(x - c.x), c107D(y - c.y))) sp.push([c107Lo, c107Hi, c]);
    for (const [z, c] of [[g, null], ...sp.map(s => [s[1], s[2]])]) if (z >= g - .001 && !sp.some(s => s[2] !== c && s[1] > z + .001 && s[0] < z + C107.HEAD)) L.push({ z, i, j, k: id.length + L.length, c, o: [], b: [] }); lay[j * n + i] = L; id.push(...L);
  }
  // 登りは 1 段 CLIMB まで、下りは自由
  for (const p of id) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let q = null; for (const t of lay[((p.j + b) % n + n) % n * n + ((p.i + a) % n + n) % n]) if (t.z <= p.z + C107.CLIMB * .8 && (!q || t.z > q.z)) q = t; if (q && c107Way2(w, p.i / 2, p.j / 2, p.z, a, b)) { p.o.push(q); q.b.push(p); } }
  const walk = (s, key) => { const seen = new Uint8Array(id.length), Q = [s]; seen[s.k] = 1; for (let h = 0; h < Q.length; h++) for (const t of Q[h][key]) if (!seen[t.k]) { seen[t.k] = 1; Q.push(t); } return [seen, Q.length]; };
  let best = null; for (let k = 0; k < 30; k++) { const x = c107Mod(w.start.x + (k ? (R() - .5) * 14 : 0)), y = c107Mod(w.start.y + (k ? (R() - .5) * 14 : 0)), p = lay[(Math.round(y * 2) % n) * n + Math.round(x * 2) % n].find(t => !t.c); if (!p) continue; const f = walk(p, 'o'), b = walk(p, 'b'); if (!best || f[1] > best.f[1]) best = { p, f, b }; if (f[1] > id.length * .5 && b[1] > id.length * .5) break; }
  w.nodes = id.filter(p => best.f[0][p.k] && best.b[0][p.k]); w.trap = id.filter(p => best.f[0][p.k] && !best.b[0][p.k]).length; w.nodeN = id.length; w.home = { x: best.p.i / 2, y: best.p.j / 2, z: best.p.z }; for (const p of id) { p.x = p.i / 2; p.y = p.j / 2; p.o = p.b = null; }
}

// 半マス先まで、頭も体もつかえずに進めるか（(a, b)：向き）
function c107Way2(w, x, y, z, a, b) { for (const d of [.17, .34, .5, .64]) { const X = x + a * d, Y = y + b * d; z = c107Floor(w, X, Y, z, C107.CLIMB * .8); if (c107Hit(w, X, Y, z)) return false; } return true; }

// ================= 置く物 =================
function c107Place(w, R, T) {
  const { O } = C107, h = w.home, used = [h, w.tower, w.shrine], dist = (p, q) => Math.hypot(c107D(p.x - q.x), c107D(p.y - q.y)), rr = (a, b) => a + R() * (b - a), flat = p => { const g = c107Floor(w, p.x + .3, p.y, p.z + .1), a = c107Floor(w, p.x - .3, p.y, p.z + .1), b = c107Floor(w, p.x, p.y + .3, p.z + .1), c = c107Floor(w, p.x, p.y - .3, p.z + .1); return Math.max(Math.abs(g - p.z), Math.abs(a - p.z), Math.abs(b - p.z), Math.abs(c - p.z)); };
  const find = (d0, d1, gap, ok = () => true) => { for (let k = 0; k < 600; k++) { const p = w.nodes[(R() * w.nodes.length) | 0], d = dist(p, h), g = k > 400 ? .5 : 1; if (d < d0 * g || d > d1 / g || !used.every(q => dist(p, q) > gap * g) || !ok(p, k)) continue; used.push(p); return p; } return null; };
  const near = (p, q) => w.cooks.every(c => c === q || dist(c, p) > c.R + .1);
  // 着いたときの向き：近くの大きな山が、斜め前に見えるように
  let a = 0, bd = 1e9; for (const c of w.cooks) if (c.R > 6) { const d = dist(c, h); if (d < bd && d > 8) { bd = d; a = Math.atan2(c107D(c.y - h.y), c107D(c.x - h.x)); } } w.spawn = { x: O + h.x, y: O + h.y, a: a + .35 };
  const put = (p, o) => { const it = { x: p.x, y: p.y, z: p.z, ...o }; w.items.push(it); return it; };
  // 調査の書き置き：着いた所のすぐ前
  { const x = h.x + Math.cos(a + .25) * 1.5, y = h.y + Math.sin(a + .25) * 1.5, z = c107Floor(w, x, y, h.z + .3, .3); put({ x, y, z }, { use: 'note', q: c107Paper(w, x, y, a + 1.7, .1, .135, T.note) }); used.push({ x, y }); }
  // ポスター：クッキーの平らな面に落ちている。1 枚は、着いた所の近く
  const P = C107_POST.filter(p => l20Has(p.to)); for (let i = P.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [P[i], P[j]] = [P[j], P[i]]; } const named = C107_POST.slice(0, 3).filter(p => P.includes(p)), use = [...named, ...P.filter(p => !named.includes(p))].slice(0, 5);
  use.forEach((q, k) => { const p = find(k ? 14 : 9, k ? 60 : 20, 9, p => p.c && !p.c.char && p.c.R > 2.4 && p.z - c107Grid(w.G, p.x, p.y) < 1.3 && flat(p) < .11); if (!p) return; const r = R() * 6.28; put(p, { use: 'poster', po: q, r, q: c107Paper(w, p.x, p.y, r, .2, .28, T.post[C107_POST.indexOf(q)]) }); });
  // 12 の味 × 3 枚ずつ
  for (let k = 0; k < 36; k++) { const f = k % 12, p = find(k < 3 ? 2.5 : 5, k < 3 ? 9 : 70, 3.6, p => flat(p) < .12); if (p) { const z = p.z + .055; put({ x: p.x, y: p.y, z }, { use: 'taste', fl: f, q: c107Paper(w, p.x, p.y, R() * 6.28, .19, .19, T.nap), m: c107Small(w, p.x, p.y, z, f, rr(.115, .13), R) }); } }
  // 触れただけで崩れる、やわらかいクッキー：立てかかるように、ふんわり立っている
  for (let k = 0; k < 24; k++) { const p = find(k < 2 ? 3.5 : 6, k < 2 ? 10 : 70, 3.2, p => flat(p) < .2 && !c107Hit(w, p.x, p.y, p.z, .1)); if (!p) continue; const r = rr(.34, .56), a = R() * 6.28, c = { x: p.x, y: p.y, z: p.z + r * .72, R: r, h: r * .3, e: r * .32, kind: 'round', rot: a, up: a, ux: Math.cos(a), uy: Math.sin(a), gx: 0, gy: 0, col: [238, 206, 156], soft: true, base: p.z }; w.soft.push(c); }
  // 炭になったクッキーと、機械
  for (const c of w.cooks) if (c.char && c.up === undefined) put({ x: c.x, y: c.y, z: c.z }, { use: 'char', c });
  const K = ['oven', 'clock', 'phone', 'drill']; for (const k of K) c107Mach(w, R, k, used, dist);
  c107Shrine(w, R, T);
}
// 落ちている紙：足もとの面に沿わせ、角を少しめくれさせる。a：向き、hw・hh：半分の大きさ
function c107Paper(w, x, y, a, hw, hh, tex) {
  const B = l2Kit(w, [], (p, n) => { const c = c107Lit(w, p[0], p[1], p[2] + .1, 0, 0, 1); return Math.max(.45, c[0]) * .92; }), c = Math.cos(a), s = Math.sin(a), z0 = c107Top(w, x, y), at = (u, v) => { const X = x + c * u * hw - s * v * hh, Y = y + s * u * hw + c * v * hh, q = Math.max(0, Math.abs(u) + Math.abs(v) - 1.3) * (u * v > 0 ? .032 : .014); return [X, Y, c107Floor(w, X, Y, z0, .25) + .035 + q]; };
  const g = [-1, -.45, .3, 1]; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const u0 = g[i], u1 = g[i + 1], v0 = g[j], v1 = g[j + 1], U = u => (u * .998 + 1) / 2, V = v => (v * .998 + 1) / 2; B.quad([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], [U(u0), V(v0), U(u1), V(v0), U(u1), V(v1), U(u0), V(v1)], [0, 0, 1], tex); } for (const q of B.Q) q.two = true; return B.Q;
}

// ---- "Grandma" の銘の機械：巨大なクッキーのふちに、半分埋まっている ----
function c107Mach(w, R, kind, used, dist) {
  const h = w.home; let P = null; for (let k = 0; k < 900 && !P; k++) {
    const c = w.cooks[(R() * w.cooks.length) | 0]; if (c.R < 3 || c.up !== undefined || c.tower || c.char) continue; const a = R() * 6.28, r = c107R(c, a), ca = Math.cos(a), sa = Math.sin(a), x = c107Mod(c.x + ca * (r - .06)), y = c107Mod(c.y + sa * (r - .06)), fx = c.x + ca * (r + .85), fy = c.y + sa * (r + .85), g = c107Grid(w.G, x, y);
    if (!used.every(q => dist(q, { x, y }) > (k > 600 ? 5 : 11)) || !c107Span(c, ca * (r - .75), sa * (r - .75)) || c107Hi < g + .3 || c107Hi > g + 1.5 || c107Lo > g + .1 || c107Top(w, fx, fy) > g + .16 || c107Top(w, x, y) > g + 1.5 || Math.abs(c107Grid(w.G, fx, fy) - g) > .2) continue; const f = w.nodes.find(p => !p.c && dist(p, { x: fx, y: fy }) < .5); if (!f) continue; P = { x, y, a, g, c };
  }
  if (!P) return; used.push(P); const T = c107Tex(), z = P.g - .06, ca = Math.cos(P.a), sa = Math.sin(P.a), m = { kind, x: P.x, y: P.y, z, a: P.a, use: 'mach', r: .42, n: 0, op: 0, q: null, dyn: null }; m.at = (f, s, u) => [P.x + ca * f - sa * s, P.y + sa * f + ca * s, z + u]; m.fx = P.x + ca * .5; m.fy = P.y + sa * .5; w.items.push(m); w.machs = (w.machs || []).concat(m); m.q = c107MachQ(w, m, T);
}
function c107MachQ(w, m, T) {
  const B = l2Kit(w, [], (p, n) => { const c = c107Lit(w, p[0], p[1], p[2] + .06, n[0], n[1], n[2]); return c[0] * 1.15 + .05; }), at = m.at, F = [Math.cos(m.a), Math.sin(m.a), 0], S = [-F[1], F[0], 0], Z = [0, 0, 1], neg = v => v.map(t => -t), COP = [196, 122, 78], BRA = [206, 164, 82], IRN = [112, 104, 98], RED = [170, 58, 44];
  // 向きの付いた箱：f 奥行き・s 横・u 高さ
  const box = (f0, f1, s0, s1, u0, u1, tex, col, front) => { const q = (f, s, u) => at(f, s, u), UV = [0, 0, .999, 0, .999, .999, 0, .999], t = [0, 0, (s1 - s0) * 2, 0, (s1 - s0) * 2, (u1 - u0) * 2, 0, (u1 - u0) * 2]; B.quad([q(f1, s1, u1), q(f1, s0, u1), q(f1, s0, u0), q(f1, s1, u0)], front ? UV : t, F, front || tex, front ? [200, 200, 200] : col); B.quad([q(f0, s0, u1), q(f0, s1, u1), q(f0, s1, u0), q(f0, s0, u0)], t, neg(F), tex, col); B.quad([q(f0, s1, u1), q(f1, s1, u1), q(f1, s1, u0), q(f0, s1, u0)], t, S, tex, col); B.quad([q(f1, s0, u1), q(f0, s0, u1), q(f0, s0, u0), q(f1, s0, u0)], t, neg(S), tex, col); B.quad([q(f0, s0, u1), q(f1, s0, u1), q(f1, s1, u1), q(f0, s1, u1)], t, Z, tex, col); };
  const plate = (f, s, u, k = 1) => box(f - .02, f, s - .13 * k, s + .13 * k, u - .042 * k, u + .042 * k, T.metal, BRA, T.plate), rivets = (f, L) => L.forEach(([s, u]) => B.lathe(at(f, s, u), F, [[.012, 0], [.009, .007], [0, .01]], T.metal, BRA, 6));
  if (m.kind === 'oven') {          // 焼き窯：丸いのぞき窓と、横の取っ手、煙突
    box(-.42, .26, -.3, .3, 0, .06, T.metal, IRN); B.lathe(at(-.42, 0, .36), F, [[.33, 0], [.33, .62], [.3, .66], [.25, .67]], T.metal, COP, 18); for (const f of [-.1, .12]) B.lathe(at(f, 0, .36), F, [[.335, 0], [.348, .004], [.348, .03], [.335, .034]], T.metal, BRA, 18);
    B.lathe(at(.25, 0, .36), F, [[.25, 0], [.22, .012], [.17, .012]], T.metal, IRN, 18); { const k = B.Q.length; B.disc(at(.258, 0, .36), F, .172, T.glow); m.glow = B.Q.slice(k); for (const q of m.glow) q.L.fill(.62); } B.quad([at(.262, .15, .37), at(.262, -.15, .37), at(.262, -.15, .35), at(.262, .15, .35)], [0, 0, .3, 0, .3, .05, 0, .05], F, T.metal, IRN); B.tube([at(-.05, 0, .66), at(-.05, 0, .98), at(.06, .02, 1.06)], .055, T.metal, IRN, 8); plate(.3, 0, .1); box(.2, .28, -.2, .2, .03, .16, T.metal, COP); rivets(.25, [[-.2, .56], [.2, .56], [-.27, .3], [.27, .3]]);
    B.lathe(at(.04, .33, .4), S, [[.035, 0], [.035, .05], [0, .055]], T.metal, BRA, 8); box(.24, .44, -.13, .13, .02, .045, T.metal, IRN);
  } else if (m.kind === 'clock') {  // 動力の無い歯車の箱。歯車は毎回回す（c107Gears）
    box(-.4, .12, -.36, .36, 0, .8, T.metal, [120, 88, 62]); box(-.42, .15, -.39, .39, .8, .85, T.metal, BRA); box(-.42, .15, -.39, .39, 0, .06, T.metal, BRA); for (const s of [-.36, .36]) box(.1, .15, s - .02, s + .02, .06, .8, T.metal, BRA); plate(.155, 0, .145); rivets(.12, [[-.3, .74], [.3, .74], [-.3, .24], [.3, .24]]); B.lathe(at(-.15, .12, .85), Z, [[.09, 0], [.1, .03], [.075, .09], [.03, .12], [0, .13]], T.metal, BRA, 12);
    m.gears = [[-.14, .5, .16, 1, 14], [.115, .59, .1, -1.6, 9], [.1, .345, .125, -1.28, 11]];
  } else if (m.kind === 'phone') {  // 話しかけてくる箱：ラッパ形の口と、生地の中へ続く管
    box(-.36, .1, -.24, .24, 0, .58, T.metal, RED); box(-.38, .13, -.26, .26, .58, .62, T.metal, BRA); box(-.38, .13, -.26, .26, 0, .05, T.metal, BRA); const d = [F[0] * .86, F[1] * .86, .5]; B.lathe(at(-.02, 0, .62), Z, [[.045, 0], [.035, .1], [.03, .16]], T.metal, BRA, 10); B.lathe(at(-.04, 0, .8), d, [[.028, 0], [.04, .08], [.07, .17], [.125, .24], [.2, .29], [.21, .3]], T.metal, BRA, 16); B.lathe(at(-.04, 0, .8), d, [[.2, .29], [.12, .225], [.05, .13], [.0, .06]], T.metal, [96, 66, 40], 16); plate(.135, 0, .14);
    B.lathe(at(.1, 0, .38), F, [[.1, 0], [.1, .02], [.08, .03], [.05, .03]], T.metal, BRA, 14); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; B.lathe(at(.13, Math.cos(a) * .066, .38 + Math.sin(a) * .066), F, [[.013, 0], [.01, .006], [0, .007]], T.metal, [236, 226, 200], 6); } for (const s of [-.16, .17]) B.tube([at(-.2, s, .5), at(-.24, s * 1.9, .3), at(-.5, s * 2.4, .16)], .026, T.metal, COP, 7);
  } else {                          // 掘る機械：ねじ山のある先端と、台の上の抜き取った芯
    box(-.4, .2, -.22, .22, .16, .5, T.metal, [148, 130, 74]); for (const s of [-.26, .26]) { box(-.36, .24, s - .05, s + .05, .02, .15, T.metal, IRN); for (const f of [-.28, -.06, .16]) B.lathe(at(f, s > 0 ? s + .05 : s - .05, .085), s > 0 ? S : neg(S), [[.075, 0], [.07, .02], [.03, .026], [0, .026]], T.metal, [150, 140, 128], 12); }
    const pr = []; for (let k = 0; k <= 9; k++) { const r = .15 * (1 - k / 9.6); pr.push([r, k * .046], [Math.max(.01, r - .022), k * .046 + .03]); } B.lathe(at(.2, 0, .33), F, pr, T.metal, [186, 180, 172], 12); B.lathe(at(.17, 0, .33), F, [[.18, 0], [.18, .04], [.12, .05]], T.metal, BRA, 14); B.tube([at(-.2, .1, .5), at(-.2, .1, .72), at(-.3, .14, .78)], .03, T.metal, IRN, 7); box(-.34, -.02, -.23, -.22, .3, .42, T.metal, IRN); plate(.1, 0, .53, .01);
    const sp = (f, u) => at(f, -.24, u); B.quad([sp(-.28, .47), sp(.1, .47), sp(.1, .35), sp(-.28, .35)].reverse(), [.999, .999, 0, .999, 0, 0, .999, 0], neg(S), T.plate); { const tp = at(0, 0, .502); B.quad([at(.17, .17, .503), at(.17, -.17, .503), at(.03, -.17, .503), at(.03, .17, .503)], [0, .999, .999, .999, .999, 0, 0, 0], Z, T.plate); }
    for (let k = 0; k < 3; k++) { const o = .42 + k * .11; for (let j = 0; j < 4; j++) B.lathe(at(.05 + j * .085, o, .045), F, [[0, 0], [.04, .001], [.043, .01], [.043, .072], [.04, .083], [0, .084]], T.dough, [[222, 178, 118], [122, 78, 52], [206, 150, 88], [226, 186, 128]][(k + j) & 3], 10); }
  }
  return B.Q;
}
// 回る歯車。tm：時刻
function c107Gears(w, m, tm) {
  const T = c107Tex(), B = l2Kit(w, [], (p, n) => c107Lit(w, p[0], p[1], p[2] + .06, n[0], n[1], n[2])[0] * 1.2 + .06), at = m.at, F = [Math.cos(m.a), Math.sin(m.a), 0]; for (const [s, u, r, v, n] of m.gears) { const a0 = tm * v * .5, col = [214, 168, 80], f = .15; B.lathe(at(.12, s, u), F, [[.02, 0], [.02, .05], [0, .052]], T.metal, [120, 110, 100], 8); const p = (a, q, k) => at(k, s + Math.cos(a) * q, u + Math.sin(a) * q); for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.2831853, d = 3.1415927 / n; B.quad([p(a - d, r * .22, f), p(a + d, r * .22, f), p(a + d, r * .86, f), p(a - d, r * .86, f)], [0, 0, .3, 0, .3, .6, 0, .6], F, T.metal, k % 3 ? col : [190, 146, 68]); B.quad([p(a - d * .55, r * .84, f), p(a + d * .55, r * .84, f), p(a + d * .36, r, f), p(a - d * .36, r, f)], [0, 0, .2, 0, .2, .2, 0, .2], F, T.metal, col); B.quad([p(a - d * .36, r, f), p(a + d * .36, r, f), p(a + d * .36, r, f - .03), p(a - d * .36, r, f - .03)], [0, 0, .1, 0, .1, .1, 0, .1], [0, 0, 1], T.metal, [150, 112, 52]); } } for (const q of B.Q) q.two = true; return B.Q;
}
// 祈りの場所：クッキーの棒を組んだ門と、平たいクッキーを積んだ小さな塔が 5 つ（Level 23η を作ると、近くにいるだけで移ることがある）
function c107Shrine(w, R, T) {
  const s = w.shrine, a = R() * 6.28, F = [Math.cos(a), Math.sin(a)], q = (f, l) => [c107Mod(s.x + F[0] * f - F[1] * l), c107Mod(s.y + F[1] * f + F[0] * l)], B = l2Kit(w, [], (p, n) => { const c = c107Lit(w, p[0], p[1], p[2] + .06, n[0], n[1], n[2]); return c[0] * 1.1; }), gz = p => c107Top(w, p[0], p[1]) - .05, col = [214, 158, 96], p0 = q(0, -.62), p1 = q(0, .62), z = Math.max(gz(p0), gz(p1)), P = (l, u) => [s.x - F[1] * l, s.y + F[0] * l, z + u]; s.a = a; s.z = z;
  for (const l of [-.62, .62]) B.tube([P(l, -.15), P(l * .94, 1.32)], .062, T.dough, col, 10); B.tube([P(-.86, 1.42), P(-.45, 1.35), P(.45, 1.35), P(.86, 1.42)], .07, T.dough, [196, 134, 78], 10); B.tube([P(-.7, 1.1), P(.7, 1.1)], .045, T.dough, col, 9); w.props.push({ x: s.x, y: s.y, r: 1.2, far: 40, q: B.Q }); s.posts = [p0, p1].map(p => ({ x: p[0], y: p[1], r: .1 }));
  w.cairn = []; for (let k = 0; k < 5; k++) { const t = k / 5 * 6.28 + a + .6, x = s.x + Math.cos(t) * (1.7 + (k & 1) * .5), y = s.y + Math.sin(t) * (1.7 + (k & 1) * .5); let z = c107Top(w, x, y) - .02; for (let j = 0; j < 6; j++) { const r = .2 - j * .028, m = c107Small(w, x, y, z, [0, 4, 2, 6, 10, 0][j], r, R, true); w.cairn.push({ x: c107Mod(x), y: c107Mod(y), z, m }); z += m.t; } }
}
