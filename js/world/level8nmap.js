// ---------- Level 8η（地下通路）の地形 ----------
// 6 × 6 の交差点を、白いトンネル・タイルの地下道・コンクリートの廊下・下水道・洞窟・地下鉄でつなぐ。P マスごとに同じ形がくり返し、端は無い
// （地図はまわりに M マス余分に写しを作っておき、外へ出そうになったら P マス戻す。まっすぐな通路は 24 マスまでなので、写しの端は見えない）
// 交差点を結ぶ通路の横に、出口（扉・横道・マンホール・階段）へのくぼみが付く
const L8N = { P: 72, M: 30, RES: 10, C: 12, N: 6 };
// 通路の種類：m 絵 / r 半分の幅 / H 高さ / flat 天井が平ら / L 明るさ / n 交差点どうしを結ぶ本数の割合
const L8N_KIND = {
  white: { m: 0, r: .95, H: 1.12, L: .98, n: 9 }, tile: { m: 1, r: .95, H: .98, flat: true, L: .8, n: 8 }, conc: { m: 2, r: .85, H: .93, flat: true, L: .42, n: 7 },
  sewer: { m: 3, r: 1.55, H: 1.32, L: .3, n: 6, wl: -.16, can: .5 }, cave: { m: 4, r: 1.05, H: 1.12, L: .13, n: 6 }, subway: { m: 5, r: 1.7, H: 1.5, L: .34, n: 5 },
};
// 出口。k：door 扉 / path 横道 / hole マンホール / stair 上り階段 / lift エレベーター / thin 透ける壁。to：行き先（複数ならどれか）。x：本文
const L8N_EXITS = [
  { k: 'path', to: ['Level 20 η'], id: 'small', mat: 3, r: .46, H: .7, x: '身をかがめて、小さなトンネルを進む。……先のほうから、電車の音がした。', end: [250, 240, 210] },
  { k: 'stair', to: ['Level 20 η'], id: 'stair', maybe: true, x: '階段を上る。踊り場の壁に、色あせた時刻表が貼ってある。' },
  { k: 'lift', to: Array.from({ length: 101 }, (_, i) => `Level ${-200 - i} η`), x: '' },
  { k: 'door', tex: 'marble', to: ['Level -753 η'], lb: '大理石のドアを開ける', x: '冷たく磨かれた石の廊下が、どこまでもまっすぐ続いている。' },
  { k: 'path', mat: 6, L: .8, to: ['Level -753 η'], x: '大理石の床に、自分の足音だけが返ってくる。通路は、少しずつ狭くなっていく。' },
  { k: 'hole', tex: 'wet', to: ['Level -193 η'], lb: '濡れたマンホールを開ける', x: '蓋の裏から、水が滴り落ちた。はしごの下は、暗い水音で満ちている。' },
  { k: 'path', mat: 7, L: .75, to: ['Level -27 η'], x: '黄色いタイルが、足もとから壁、天井まで続いている。' },
  { k: 'thin', to: ['Level 0 η'], lb: '透けて見える壁に、体を預ける', x: '壁の感触が、ふいに無くなった。湿ったカーペットの匂いがする。' },
  { k: 'door', tex: 'old', to: ['Level 3 η'], lb: '古びたドアを開ける', x: '錆びた階段を上がる。上の階から、機械の唸る音が聞こえてくる。' },
  { k: 'door', tex: 'pink', to: ['Level 4 η'], lb: 'ピンク色のドアを開ける', x: 'ドアの向こうは、同じ色の壁紙の、静かな部屋だ。' },
  { k: 'door', tex: 'moss', to: ['Level 5 η'], lb: '苔むした石のドアを押す', x: '重い石が、砂をこすりながら動いた。湿った土と、草の匂い。' },
  { k: 'stair', cave: true, steel: true, to: ['Level 6 η'], lb: '非常階段を上る', x: '鉄の階段が、岩穴の上へ延びている。上のほうに、集合住宅の廊下の明かりが見えた。' },
  { k: 'door', tex: 'board', to: ['Level 6.1 η'], lb: '看板のあるドアを開ける', x: '皿の触れ合う音と、温かい食べ物の匂いがする。' },
  { k: 'hole', tex: 'fresh', to: ['Level 9 η'], lb: '真新しいマンホールを開ける', x: '傷ひとつ無い蓋の下から、夜の住宅街の空気が上がってきた。' },
  { k: 'path', mat: 2, sign: '山岳方面 →', to: ['Level 13 η'], x: '空気が薄く、冷たくなっていく。遠くで、風が岩に当たる音がする。' },
  { k: 'path', mat: 13, L: .6, to: ['Level 16 η'], x: '紅葉が、踏むたびに乾いた音を立てる。どこから入ってきたのだろう。' },
  { k: 'stair', wood: true, to: ['Level 670 η'], lb: '木製のかね折れ階段を上る', x: '踊り場で直角に折れて、また上り。……同じ踊り場を、もう何度も通った気がする。' },
  { k: 'door', tex: 'myst', to: ['Level 23 η'], lb: '神秘的なドアを開ける', x: '紙と、古いインクの匂い。大きな図書館の、正面玄関のようだ。' },
  { k: 'path', mat: 8, L: .7, to: ['Level 23.1 η', 'Level 35 η', 'Level 178 η', 'Level 519 η'], x: '木の床が、一歩ごとに小さく鳴る。壁も、いつの間にか家の廊下のものになっている。' },
  { k: 'door', tex: 'audio', to: ['Level 30 η'], lb: '「オーディオルーム」のドアを開ける', x: 'ドアを閉めると、すべての音が消えた。自分の呼吸だけが、やけに近い。' },
  { k: 'path', mat: 9, to: ['Level 43 η', 'Level 723 η', 'Level 1165 η', 'Level 5963 η'], x: 'ひび割れが、進むほど深くなる。割れ目の向こうに、別の街の明かりが見えた。' },
  { k: 'path', mat: 10, L: .28, to: ['Level 48 η', 'Level 61 η', 'Level 75 η'], x: '朽ちた床板が、足の下でたわむ。' },
  { k: 'path', mat: 15, L: .85, to: ['Level 56 η'], id: 'sweet', x: '焼き菓子のような、甘い香りが強くなっていく。' },
  { k: 'door', tex: 'stone', to: ['Level 66 η'], lb: '石のドアを押す', x: '石のドアの向こうも、石だった。壁に、読めない文字が刻まれている。' },
  { k: 'path', mat: 11, to: ['Level 66 η'], x: '石の通路は、少しずつ下っている。松明の跡が、壁に黒く残っている。' },
  { k: 'stair', sun: true, to: ['Level 68 η'], lb: '日の差し込む階段を上る', x: 'まぶしい。……本物の、昼の光だ。' },
  { k: 'door', tex: 'ship', to: ['Level 77 η'], lb: '船のネオンサインのドアを開ける', x: '足もとが、ゆっくりと揺れている。遠くで、汽笛が鳴った。' },
  { k: 'path', mat: 14, L: 1, sign: 'AEON BACKROOMS →', sx: .24, to: ['Level 77.01 η'], x: '案内のとおりに進む。遠くで、店内放送のチャイムが鳴っている。' },
  { k: 'door', tex: 'gold', rare: .14, to: ['Level 200 η'], lb: '金色の扉を開ける', x: '取っ手は、温かかった。扉の隙間から、音楽と光があふれてくる。' },
  { k: 'door', tex: 'mold', to: ['Level 264 η'], lb: 'カビ臭い木製のドアを開ける', x: '湿った空気が、顔にかかった。奥に、誰かの部屋がある。' },
  { k: 'path', mat: 16, L: .5, sign: 'P 駐車場', to: ['Level 294 η'], x: '天井が低くなり、白線の引かれた床が広がる。車は、一台も無い。' },
  { k: 'door', tex: 'hatch', small: true, to: ['Level 295 η'], lb: '点検口を開ける', x: '四つんばいで入る。配管のあいだを、温かい風が流れている。' },
  { k: 'door', tex: 'purple', to: ['Level 335 η'], lb: '紫色のドアを開ける', x: 'ドアの向こうは、紫色の霧で何も見えない。' },
  { k: 'stair', sign: '353', to: ['Level 353 η'], lb: '「353」の階段を上る', x: '階段を上っても、また「353」の札がある。もう一階。……もう一階。' },
  { k: 'door', tex: 'salt', to: ['Level 569 η'], lb: '塩でできたドアを開ける', x: '取っ手が、手の中で少し崩れた。唇が、塩辛い。' },
  { k: 'path', mat: 2, id: 'late', to: ['Level 966 η'], x: 'さっきまで無かった廊下。……同じ形の部屋が、ずっと奥まで並んでいる。' },
  { k: 'path', mat: 1, L: .75, sign: '民ノ道駅', to: ['Level 1250 η'], x: '改札の電子音が、かすかに聞こえる。' },
  { k: 'path', mat: 14, L: 1, sign: 'ホームセンター →', sx: .5, to: ['Level 3008 η'], x: '矢印に沿って歩く。組み立てられた部屋が、いくつも、いくつも続いている。' },
  { k: 'path', mat: 12, L: .55, to: ['Level 3645 η'], x: '蔓をかき分けて進む。夜の森の匂いがした。' },
  { k: 'hole', tex: 'rusty', to: ['Level 4049 η'], lb: '古びたマンホールを開ける', x: '蓋は、錆びてほとんど崩れかけている。底のほうに、星のような光が見えた。' },
  { k: 'thin', to: ['Level 64 η'], lb: '白く光って見える壁に、手をつく', x: '手が、壁を突き抜けた。……体ごと、向こう側の白い光へ倒れていく。' },
];

function buildLevel8n(seed) {
  const T = l8nTex(), R = mulberry32(seed + 8), { P, M, RES, C, N } = L8N, MW = P + M * 2, wrap = v => ((v % P) + P) % P, node = i => i * C + C / 2;
  // ================= 交差点を結ぶ =================
  let H, V, ok = false;
  const at = (A, i, j) => A[((j + N) % N) * N + (i + N) % N], run = (A, i, j, v) => { let n = 1; for (const s of [-1, 1]) for (let k = 1; k < N && at(A, i + (v ? 0 : k * s), j + (v ? k * s : 0)); k++) n++; return n; };
  for (let tr = 0; tr < 300 && !ok; tr++) {
    H = new Uint8Array(N * N); V = new Uint8Array(N * N); const par = Array.from({ length: N * N }, (_, i) => i), root = a => par[a] === a ? a : (par[a] = root(par[a])), es = []; let left = N * N - 1;
    const add = (v, i, j) => { const A = v ? V : H; if (A[j * N + i] || run(A, i, j, v) > 2) return false; A[j * N + i] = 1; const a = root(j * N + i), b = root(v ? ((j + 1) % N) * N + i : j * N + (i + 1) % N); if (a !== b) { par[a] = b; left--; } return true; };
    add(0, 1, 3); add(0, 2, 3); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) es.push([0, i, j], [1, i, j]); for (let k = es.length - 1; k > 0; k--) { const q = (R() * (k + 1)) | 0; [es[k], es[q]] = [es[q], es[k]]; }
    for (const [v, i, j] of es) { const a = root(j * N + i), b = root(v ? ((j + 1) % N) * N + i : j * N + (i + 1) % N); if (a !== b) add(v, i, j); } for (const [v, i, j] of es) if (R() < .42) add(v, i, j); ok = left === 0;
  }
  const edges = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (H[j * N + i]) edges.push({ v: 0, i, j }); if (V[j * N + i]) edges.push({ v: 1, i, j }); }
  const deck = []; while (deck.length < edges.length) for (const k in L8N_KIND) for (let q = 0; q < L8N_KIND[k].n; q += 3) deck.push(k); deck.length = Math.max(edges.length, deck.length); { const d = deck.splice(0, edges.length); for (let k = d.length - 1; k > 0; k--) { const q = (R() * (k + 1)) | 0; [d[k], d[q]] = [d[q], d[k]]; } deck.push(...d); deck.splice(0, deck.length - d.length); }
  const segs = [], rects = [];                                                   // segs：基本の区画での管。写しはあとで作る
  const hit = (a, b, m) => { const ov = (p0, p1, q0, q1) => { const c = (p0 + p1) / 2, d = (q0 + q1) / 2; let e = Math.abs(c - d) % P; if (e > P / 2) e = P - e; return e < (p1 - p0 + q1 - q0) / 2 + m; }; return ov(a[0], a[2], b[0], b[2]) && ov(a[1], a[3], b[1], b[3]); };
  edges.forEach((e, k) => {
    const first = !e.v && e.j === 3 && (e.i === 1 || e.i === 2); e.kind = first ? 'white' : deck[k]; const K = L8N_KIND[e.kind], c = node(e.v ? e.i : e.j), a = node(e.v ? e.j : e.i);
    const s = { v: e.v, c, a0: a - .9, a1: a + C + .9, m: K.m, r: K.r, H: K.H, flat: K.flat, L: K.L * (first ? 1 : .82 + R() * .3), cave: e.kind === 'cave', main: true }; if (K.wl) Object.assign(s, { wl: K.wl, can: K.can, c0: a + 1.9, c1: a + C - 1.9 });
    e.s = s; segs.push(s); e.rect = e.v ? [c - K.r, s.a0, c + K.r, s.a1] : [s.a0, c - K.r, s.a1, c + K.r]; rects.push(e.rect);
  });
  // ================= 置く物（基本の区画の座標で作り、あとで写す） =================
  const K = l20Kit(), { BOX, use } = K, lights = [], paths = [], ex = [], cells = [], flick = R() < .5;
  // 通路の横にくぼみを付ける。len：奥行き / al：くぼみの口からの距離 / lat：横
  const stub = (o, test) => {
    for (let k = 0; k < 900; k++) {
      const e = edges[(R() * edges.length) | 0]; if (test && !test(e) || o.cave !== (e.kind === 'cave')) continue; const s = R() < .5 ? -1 : 1, r = e.s.r, pos = e.s.a0 + .9 + 1.7 + o.r + R() * (C - 3.4 - o.r * 2), y0 = e.s.c + s * r, y1 = y0 + s * o.len, lo = Math.min(y0 + s * .12, y1), hi = Math.max(y0 + s * .12, y1), rc = e.v ? [lo, pos - o.r, hi, pos + o.r] : [pos - o.r, lo, pos + o.r, hi];
      if (rects.some(q => q !== e.rect && hit(q, rc, .45))) continue; if (hit(e.rect, rc, -.1)) continue; rects.push(rc);
      const g = { v: 1 - e.v, c: pos, a0: Math.min(e.s.c, y1), a1: Math.max(e.s.c, y1), m: o.m, r: o.r, H: o.H, flat: o.flat !== false, L: o.L, stub: true }; segs.push(g);
      const W = (al, lat) => e.v ? [y0 + s * al, pos + lat] : [pos + lat, y0 + s * al], B = (a0, a1, l0, l1, z0, z1, q) => { const a = W(a0, l0), b = W(a1, l1); return BOX(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), z0, z1, q); };
      return { g, e, W, B, U: (al, lat, id, q) => { const p = W(al, lat); return use(p[0], p[1], id, q); }, back: { x: W(-.45, 0)[0], y: W(-.45, 0)[1], a: e.v ? (s > 0 ? Math.PI : 0) : (s > 0 ? -Math.PI / 2 : Math.PI / 2) }, len: o.len, light: (al, lat, p, rr) => { const q = W(al, lat); lights.push([q[0], q[1], p, rr]); } };
    }
    return null;
  };
  // ---- 集落：広い部屋に、天幕と灯り。人が 3 人ずつ ----
  const camps = [];
  for (let n = 0; n < 2; n++) {
    const q = stub({ r: 2.5, len: 5.2, H: 1.5, m: 2, L: .5, cave: false }, e => e.kind !== 'sewer' && e.kind !== 'subway'); if (!q) continue; const { B, U, W } = q; camps.push(q);
    for (const [al, l, k] of [[3.9, -1.55, 0], [3.9, 1.5, 1], [1.7, 1.75, 2]]) { const c = { tex: T.cloth[k] }; for (let z = 0; z < 10; z++) B(al - .62, al + .62, l - .55 + z * .054, l + .55 - z * .054, z * .078, z * .078 + .078, { ...c, solid: z === 0 }); B(al - .64, al - .62, l - .2, l + .2, 0, .42, { col: [18, 16, 14] }); }
    B(2.4, 2.75, -.2, .2, 0, .04, { col: [50, 48, 44] }); B(2.5, 2.65, -.08, .08, .04, .2, { col: [255, 196, 110], emit: 1 }); q.light(2.55, 0, .75, 3.4); B(4.7, 5.05, -.5, .5, 0, .34, { tex: T.box, solid: true }); B(4.75, 5, -.1, .06, .34, .5, { col: [255, 210, 140], emit: .9 }); q.light(4.4, 0, .4, 2.2);
    B(1.1, 1.5, -2.4, -1.7, 0, .3, { tex: T.box, solid: true }); B(1.15, 1.45, -2.3, -1.95, .3, .56, { tex: T.steel }); B(5.06, 5.1, -.62, .62, .62, 1.2, { tex: T.map, fit: true }); U(4.75, 0, 'l8nmap'); U(1.35, -2, 'l8ntank'); B(2.2, 2.6, -1.35, -1, 0, .17, { tex: T.box, solid: true }); U(2.4, -1.2, 'l8nseat');
    B(.12, .15, -.62, .62, 1.02, 1.22, { tex: T.sign('集 落　どなたでも', { bg: [226, 214, 180], sx: .3, dim: true }), fit: true }); B(3.4, 3.8, 2.42, 2.46, .5, .9, { tex: T.lost[n], fit: true }); U(3.6, 2.3, 'l8nlost'); B(3, 3.4, -2.46, -2.42, .5, .9, { tex: T.lost[2], fit: true }); U(3.2, -2.3, 'l8nlost');
    [[2.95, .75, 'guide', 'stand'], [2.3, -1.18, 'elder', 'stool'], [4.35, .28, 'trade', 'stand']].forEach(([al, l, role, pose], i) => {
      const p = W(al, l), f = W(role === 'trade' ? 0 : 2.55, 0), dx = f[0] - p[0], dy = f[1] - p[1], dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 0 : 1, pal = L61_PALS[(n * 3 + i + (seed & 3)) % L61_PALS.length], s = l61Person(K.boxes, K.sprites, p[0], p[1], dir, pose, pal, 'l8ntalk', { role, camp: n }); s.hidden = true; s.r = .16;
      const z = pose === 'stand' ? .545 : .5, fx = dir === 2 ? -1 : dir === 3 ? 1 : 0, fy = dir === 0 ? -1 : dir === 1 ? 1 : 0, hb = (h, z0, z1, col, o = 0) => BOX(p[0] - h + fx * o, p[1] - h + fy * o, p[0] + h + fx * o, p[1] + h + fy * o, z0, z1, { col }); hb(.06, z, z + .14, pal.skin); hb(.068, z + .1, z + .175, [[60, 44, 34], [150, 146, 140], [30, 28, 30]][i], -.012); for (const e of [-1, 1]) { const ex0 = p[0] + fx * .061 + fy * e * .026, ey0 = p[1] + fy * .061 + fx * e * .026; BOX(ex0 - .009, ey0 - .009, ex0 + .009, ey0 + .009, z + .062, z + .078, { col: [24, 20, 20] }); }
    });
  }
  // ---- 出口 ----
  L8N_EXITS.forEach((E, i) => {
    if (!l20Has(E.to)) return;   // 行き先の階層がまだ無い出口は、横道ごと作らない
    if (E.rare && R() > E.rare) return; const cave = !!E.cave || (E.k === 'hole' ? false : !E.sign && E.k !== 'lift' && E.k !== 'stair' && E.k !== 'path' && R() < .12), door = E.k === 'door' || E.k === 'thin';
    const o = door ? { r: .55, len: 1.05, H: .96, m: cave ? 4 : E.k === 'thin' ? 2 : 2, L: .62 } : E.k === 'path' ? { r: E.r || .72, len: 5.4, H: E.H || .95, m: E.mat, L: E.L || .4, flat: E.id !== 'small' } : E.k === 'hole' ? { r: .75, len: 1.6, H: .95, m: 2, L: .55 } : E.k === 'stair' ? { r: .62, len: 2.3, H: 1.45, m: E.cave ? 4 : E.wood ? 8 : 2, L: E.sun ? .9 : .5 } : { r: .7, len: 1.3, H: .98, m: 1, L: .8 };
    let q = stub({ ...o, cave }); if (!q && cave) q = stub({ ...o, cave: false }); if (!q) return; const { B, U, len } = q, u = (al, z) => { const s = U(al, 0, 'l8nx', { ex: i, back: q.back }); ex.push(s); return s; };
    if (E.sign) { const t = T.sign(E.sign, { bar: E.k === 'path' ? '#2a5a9a' : null, sx: E.sx }); B(.1, .13, -Math.min(.55, o.r - .1), Math.min(.55, o.r - .1), o.H - .24, o.H - .03, { tex: t, fit: true, far: 40 }); }
    if (door) { const h = E.small ? .5 : .84, w = E.small ? .3 : .34; if (E.k === 'door' && !E.small) { B(len - .15, len, -w - .05, w + .05, 0, h + .05, { col: [70, 68, 64] }); } B(len - .18, len - .14, -w, w, E.small ? .08 : 0, h, { tex: T.doors[E.tex || 'thin'], fit: true }); u(len - .2); }
    if (E.k === 'path') { const c = E.end || [0, 0, 0]; B(len - .1, len, -o.r, o.r, 0, o.H, { col: c, emit: E.end ? .9 : 0, L: 0 }); if (E.end) q.light(len - .3, 0, .6, 2); const s = u(len - .3); s.use = ''; s.path = true; if (E.id === 'late') { const b = B(.35, .5, -o.r - .05, o.r + .05, 0, o.H, { tex: T.conc, solid: true }); b.late = true; s.late = true; } if (E.id === 'sweet') s.sweet = true; }
    if (E.k === 'hole') { // 丸い蓋：細い帯を並べて円にする
      const c = { wet: [92, 104, 110], fresh: [172, 176, 178], rusty: [112, 80, 58] }[E.tex], disc = (r, z0, z1, k) => { for (let j = -5; j < 5; j++) { const h = Math.sqrt(1 - ((j + .5) / 5) ** 2) * r; B(len - .7 + j * r / 5, len - .7 + (j + 1) * r / 5, -h, h, z0, z1, { col: c.map(v => v * k) }); } };
      if (E.tex === 'wet') for (let j = -5; j < 5; j++) { const h = Math.sqrt(1 - ((j + .5) / 5) ** 2) * .6; B(len - .7 + j * .1, len - .6 + j * .1, -h, h, 0, .003, { col: [52, 62, 68] }); }
      disc(.36, 0, .01, .5); disc(.32, 0, .022, 1); disc(.2, 0, .027, .72); disc(.15, 0, .031, 1.06); for (const j of [-.24, .24]) B(len - .73 + j, len - .67 + j, -.05, .05, 0, .03, { col: [20, 20, 20] }); u(len - .7); }
    if (E.k === 'stair') { const t = E.wood ? T.wood : E.steel ? T.steel : T.floorC; for (let k = 0; k < 7; k++) B(.75 + k * .21, len, -o.r, o.r, k * .13, (k + 1) * .13, { tex: t, solid: k === 0 }); B(len - .06, len, -o.r, o.r, .9, o.H, { col: E.sun ? [255, 246, 214] : [10, 10, 10], emit: E.sun ? 1 : 0, L: 0 }); if (E.sun) q.light(1.4, 0, 1.1, 3); for (const l of [-1, 1]) B(.7, .74, l * (o.r - .05) - .015, l * (o.r - .05) + .015, 0, .5, { col: [70, 70, 68] }); u(.8); }
    if (E.k === 'lift') { B(len - .14, len, -.5, .5, 0, .9, { col: [60, 60, 60] }); B(len - .18, len - .14, -.42, .42, 0, .84, { tex: T.doors.lift, fit: true }); B(len - .2, len - .16, .5, .6, .4, .56, { col: [30, 30, 32] }); B(len - .21, len - .2, .53, .57, .46, .5, { col: [255, 170, 60], emit: 1 }); u(len - .2); }
    q.g.ex = i; cells.push(q);
  });
  // ---- 通路ごとの造作 ----
  const alongE = (e, al, lat) => e.v ? [e.s.c + lat, e.s.a0 + .9 + al] : [e.s.a0 + .9 + al, e.s.c + lat], EB = (e, a0, a1, l0, l1, z0, z1, o) => { const a = alongE(e, a0, l0), b = alongE(e, a1, l1); return BOX(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), z0, z1, o); };
  const busy = (x, y, m = .35) => segs.some(g => g.stub && (g.v ? hit([g.c - g.r, g.a0, g.c + g.r, g.a1], [x, y, x, y], m) : hit([g.a0, g.c - g.r, g.a1, g.c + g.r], [x, y, x, y], m)));
  for (const e of edges) {
    const k = e.kind, r = e.s.r;
    if (k === 'conc' || k === 'subway' || k === 'sewer') for (let a = 2; a < C - 1; a += k === 'conc' ? 3 : 4) { const s = R() < .5 ? 1 : -1, on = R() < .82, z = k === 'conc' ? .86 : .82, l = k === 'conc' ? 0 : s * (r * Math.sqrt(1 - (z / e.s.H) ** 2) - .16), c = k === 'sewer' ? [255, 206, 130] : [236, 240, 226]; if (k === 'conc') EB(e, a - .28, a + .28, -.05, .05, .88, .925, { col: on ? c : [70, 70, 66], emit: on ? 1 : 0 }); else EB(e, a - .09, a + .09, l - .05, l + .05, z, z + .1, { col: on ? c : [60, 60, 56], emit: on ? 1 : 0 }); if (on) { const p = alongE(e, a, l * .7); lights.push([p[0], p[1], k === 'conc' ? .5 : .62, 2.6]); } }
    if (k === 'conc') { for (const [l, z, d] of [[-.72, .8, .05], [-.6, .84, .035], [.72, .78, .06]]) for (let a = 1.8; a < C - 1.8; a += 2.1) EB(e, a, a + 2.1, l - d, l + d, z - d, z + d, { tex: T.steel }); }
    if (k === 'subway') { for (const l of [-.42, .42]) for (let a = 0; a < C; a += 1.2) EB(e, a, a + 1.2, l - .025, l + .025, .035, .08, { col: [120, 112, 104] }); for (let a = 0; a < C; a += .4) EB(e, a, a + .13, -.6, .6, 0, .035, { col: [66, 54, 44], far: 14 }); for (let a = 2; a < C - 2; a += 1) { const p = alongE(e, a + .5, 1.5); if (!busy(p[0], p[1])) EB(e, a, a + 1, 1.5, 1.54, .55, .6, { col: [28, 28, 30] }); } }
    if (k === 'cave') { for (let a = 1.5; a < C - 1; a += 3.6) if (R() < .75) { const s = R() < .5 ? 1 : -1, p = alongE(e, a, s * .55); BOX(p[0] - .035, p[1] - .035, p[0] + .035, p[1] + .035, 0, .13, { col: [255, 190, 100], emit: 1 }); BOX(p[0] - .045, p[1] - .045, p[0] + .045, p[1] + .045, .13, .15, { col: [60, 50, 40] }); lights.push([p[0], p[1], .5, 2.4]); } }
    if (k === 'sewer') for (const s of [-1, 1]) for (const a of [e.s.c0 - e.s.a0 - .9, e.s.c1 - e.s.a0 - .9]) if (s > 0) EB(e, a - .07, a + .07, -.6, .6, 0, .05, { tex: T.steel });
    if (k === 'white') for (const a of [3.2, 8.8]) for (const s of [-1, 1]) { const p = alongE(e, a, s * .72); if (busy(p[0], p[1], 1.2) || R() < .25 && e.i !== 2) continue; EB(e, a - .32, a + .32, s * .74 - .09, s * .74 + .09, .2, .23, { col: [168, 40, 34], solid: true }); for (const b of [-.28, .28]) EB(e, a + b - .015, a + b + .015, s * .74 - .08, s * .74 + .08, 0, .2, { col: [120, 34, 30] }); const u = use(p[0], p[1], 'l8nbench'); u.w = .3; }
    if (k === 'tile' || k === 'conc') for (let q = 0; q < 2; q++) { const s = R() < .5 ? 1 : -1, a = 2 + R() * 8, p = alongE(e, a, s * r); if (busy(p[0], p[1], .9)) continue; const clean = R() < .62; EB(e, a - .3, a + .3, s * r - .03, s * r + .03, .02, k === 'conc' ? .7 : .9, { tex: T.wet[(k === 'conc' ? 'c' : 't') + (clean ? 1 : 0)], fit: true }); const w = alongE(e, a, s * (r - .1)); use(w[0], w[1], 'l8nwet', { clean }); }
  }
  // ---- 落とし物 ----
  const items = [], kinds = ['water', 'food', 'cell', 'note', 'food', 'water', 'note'];
  for (let k = 0; k < 16; k++) { const e = edges[(R() * edges.length) | 0], s = R() < .5 ? 1 : -1, l = s * (e.kind === 'sewer' ? .95 : .5), [x, y] = alongE(e, 1.8 + R() * 8.4, l), kd = kinds[k % 7], b0 = K.boxes.length; if (kd === 'water') { BOX(x - .035, y - .035, x + .035, y + .035, 0, .13, { col: [214, 196, 150] }); BOX(x - .02, y - .02, x + .02, y + .02, .13, .16, { col: [70, 110, 160] }); } else if (kd === 'food') BOX(x - .06, y - .045, x + .06, y + .045, 0, .05, { col: [190, 120, 60] }); else if (kd === 'cell') BOX(x - .05, y - .03, x + .05, y + .03, 0, .04, { col: [40, 120, 70] }); else BOX(x - .06, y - .045, x + .06, y + .045, 0, .006, { col: [232, 226, 206] }); for (let q = b0; q < K.boxes.length; q++) K.boxes[q].item = k; use(x, y, 'l8nitem', { kind: kd, item: k }); }

  // ================= 高さの地図（写しもふくめて塗る） =================
  const GW = MW * RES, hf = new Float32Array(GW * GW), hc = new Float32Array(GW * GW).fill(-.02), seg = new Uint16Array(GW * GW), fseg = new Uint16Array(GW * GW), all = [{ v: 1, c: 0, a0: 0, a1: 1, m: 2, r: 1, H: 1, flat: true, L: .3 }], nA = vlNoise(seed + 5);
  segs.sort((a, b) => (a.main ? a.cave ? 1 : 0 : 2) - (b.main ? b.cave ? 1 : 0 : 2));
  for (const g of segs) for (let sy = -1; sy <= 1; sy++) for (let sx = -1; sx <= 1; sx++) {
    const ox = M + sx * P, oy = M + sy * P, ac = g.v ? ox : oy, aa = g.v ? oy : ox, w = g.r * (g.cave ? 1.25 : 1), c = g.c + ac, a0 = g.a0 + aa, a1 = g.a1 + aa; if (c + w < 0 || c - w > MW || a1 < 0 || a0 > MW) continue;
    const id = all.length; all.push({ ...g, c, a0, a1, base: g, v: g.cave ? 2 : g.v, ax: g.v }); const l0 = Math.max(1, Math.floor((c - w) * RES)), l1 = Math.min(GW - 2, Math.ceil((c + w) * RES)), b0 = Math.max(1, Math.floor(a0 * RES)), b1 = Math.min(GW - 2, Math.ceil(a1 * RES));
    for (let q = b0; q <= b1; q++) {
      const al = (q + .5) / RES; if (al < a0 || al > a1) continue; const ba = al - aa, wob = g.cave ? .72 + nA(ba * .55, g.c * 3) * .5 : 1, can = g.can && ba > g.c0 && ba < g.c1;
      for (let l = l0; l <= l1; l++) {
        const la = (l + .5) / RES - c, d = Math.abs(la) / (g.r * wob); if (d >= 1) continue; const k = g.v ? q * GW + l : l * GW + q; let h = g.flat ? g.H : g.H * Math.sqrt(1 - d * d), f0 = 0;
        if (g.cave) { const n = nA(ba * 1.3 + 40, la * 1.3 + g.c); h = g.H * (.82 + n * .5) * Math.sqrt(1 - d * d * d); f0 = nA(ba * 1.7, la * 1.7 + g.c * 2) * .07 * Math.min(1, (ba - g.a0) * .5, (g.a1 - ba) * .5); }
        if (can && Math.abs(la) < g.can) f0 = -.5; if (h > hc[k] + .001 && h > .04) { hc[k] = h; seg[k] = id; } if (!fseg[k] && h > .04) { fseg[k] = id; hf[k] = f0; }
      }
    }
  }
  // 壁のすぐ外の点にも、となりの管の番号を入れておく（壁の絵を選ぶため）
  for (let pass = 0; pass < 2; pass++) { const add = []; for (let y = 1; y < GW - 1; y++) for (let x = 1, k = y * GW + 1; x < GW - 1; x++, k++) if (!seg[k]) { const n = seg[k - 1] || seg[k + 1] || seg[k - GW] || seg[k + GW]; if (n) add.push(k, n, fseg[k - 1] || fseg[k + 1] || fseg[k - GW] || fseg[k + GW] || n); } for (let i = 0; i < add.length; i += 3) { seg[add[i]] = add[i + 1]; fseg[add[i]] = add[i + 2]; } }

  // ================= 写しを作って、世界にする =================
  const boxes = [], sprites = [], inside = (x0, y0, x1, y1) => x1 > .5 && y1 > .5 && x0 < MW - .5 && y0 < MW - .5;
  for (let sy = -1; sy <= 1; sy++) for (let sx = -1; sx <= 1; sx++) { const ox = M + sx * P, oy = M + sy * P; for (const b of K.boxes) if (inside(b.x0 + ox, b.y0 + oy, b.x1 + ox, b.y1 + oy)) boxes.push({ ...b, x0: b.x0 + ox, x1: b.x1 + ox, y0: b.y0 + oy, y1: b.y1 + oy }); for (const s of K.sprites) if (inside(s.x + ox, s.y + oy, s.x + ox, s.y + oy)) sprites.push({ ...s, x: s.x + ox, y: s.y + oy, ox, oy }); }
  const map = new Uint8Array(MW * MW); for (let i = 0; i < MW * MW; i++) { const x = i % MW, y = (i / MW) | 0; if (!x || !y || x === MW - 1 || y === MW - 1) map[i] = T_WALL; }
  const w = createWorld({ name: 'level8n', MW, MH: MW, map, rand: R, LR: 1, lightRadius: 1, eye: .6, fogK: .035, fog: [16, 16, 15], tex: { floor: [], ceil: [], walls: [], doors: {} }, panelFn: () => 0, ambient: .5 });
  Object.assign(w, { boxes, sprites, boxFar: 25, tubeMat: T.mat, tube: { RES, GW, GH: GW, hf, hc, seg, fseg, segs: all }, camps, lights });
  // 明るさ：管ごとの明るさに灯りを足し、境目をなじませる
  const LR = 2, LW = MW * LR, lm = new Float32Array(LW * LW), wt = new Float32Array(LW * LW); for (let y = 0; y < LW; y++) for (let x = 0; x < LW; x++) { const k = (((y + .5) / LR * RES) | 0) * GW + (((x + .5) / LR * RES) | 0), i = y * LW + x; if (hc[k] > .1) { lm[i] = all[seg[k]].L; wt[i] = 1; } }
  for (const [lx, ly, p, r] of lights) for (let sy = -1; sy <= 1; sy++) for (let sx = -1; sx <= 1; sx++) { const X = lx + M + sx * P, Y = ly + M + sy * P; if (!inside(X - r, Y - r, X + r, Y + r)) continue; for (let y = Math.max(0, ((Y - r) * LR) | 0); y < Math.min(LW, (Y + r) * LR); y++) for (let x = Math.max(0, ((X - r) * LR) | 0); x < Math.min(LW, (X + r) * LR); x++) { const i = y * LW + x, d = Math.hypot((x + .5) / LR - X, (y + .5) / LR - Y) / r; if (wt[i] && d < 1) lm[i] += p * (1 - d) * (1 - d); } }
  for (let pass = 0; pass < 2; pass++) { const a = lm.slice(), b = wt.slice(); for (let y = 1; y < LW - 1; y++) for (let x = 1; x < LW - 1; x++) { let s = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (y + j) * LW + x + i; if (b[k]) { s += a[k]; n++; } } if (n) { lm[y * LW + x] = s / n; wt[y * LW + x] = 1; } } }
  Object.assign(w, { LR, LW, LH: LW, lmap: lm, fmap: lm });
  w.spawn = { x: M + node(1) + 1.4, y: M + node(3), a: 0 }; w.edges = edges; w.exits = sprites.filter(s => s.back && s.ex !== undefined); w.paths = w.exits.filter(s => s.path); return w;
}
