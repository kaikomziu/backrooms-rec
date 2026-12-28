// ---------- Level 3999（The True Ending）の絵・部品・地形 ----------
// ・ゲームコーナー・フードコート・屋内プール・トイレと個室・ロビーが、端なくくり返すゲームセンター
// ・11 マス四方の部屋が 4×4 並んで 48 マスで一周（GC.P）。地図は、その外側に GC.M マスずつ同じ物の写しを持つ
// ・部品は 1 組だけ作り、いつも「カメラにいちばん近い写し」の位置へ動かして使う（gcNear）
// ・長さはメートルで書く（1 マス = 約 3.7 m。GC.K）。n は正面の向き。P(a, d, z)：a は見る人から見て右 / d は手前 / z は高さ
// ・窓の外の駐車場は render/arcade.js。画面の中のゲームは game/arcadegames.js
const GC = { P: 48, M: 24, B: 12, N: 4, S: 11, K: .27, EYE: .42, FAR: 21, WATER: -.05, DEEP: .3 };
const GC_N = [[-1, 0], [1, 0], [0, -1], [0, 1]];       // 部屋の辺：0 西 1 東 2 北 3 南
const gcMod = v => ((v % GC.P) + GC.P) % GC.P, gcI = (x, y) => gcMod(Math.floor(y)) * GC.P + gcMod(Math.floor(x));
// 床の種類：0 ロビーのタイル 1 ゲームコーナーの絨毯 2 食堂のタイル 3 プールサイド 4 トイレ 5 個室の絨毯
const GC_KIND = { lobby: 0, arcade: 1, food: 2, pool: 3, split: 5 };
let GCT = null;
function gcTex() {
  if (GCT) return GCT;
  const R = mulberry32(3999), fa = makeFbm(4), fb = makeFbm(6), nz = k => (R() - .5) * k, T = GCT = {}, mk = f => withMip(makeTex(f)), v3 = v => [v, v, v];
  // 部品に貼る絵（左右はそのまま）。em を渡すと、明るい所が自分で光る
  const flat = c => makeTex(() => c.map(v => v + nz(5))), glow = (t, k) => { for (const q of ['near', 'far']) { const o = t[q], e = new Uint8Array(TS * TS); for (let i = 0; i < e.length; i++) { const m = Math.max(o.r[i], o.g[i], o.b[i]); if (m > 120) e[i] = Math.min(255, m * k); } o.emit = e; } return t; };
  const pic = (bg, d) => withMip(canvasTex(flat(bg), g => { g.translate(TS, 0); g.scale(-1, 1); d(g); }));
  const wall = (base, d, em) => { const t = withMip(canvasTex(base, d || (() => {}))); return em ? glow(t, em) : t; };
  const tx = (g, s, x, y, px, col, max = 120, f = 'bold') => { g.font = `${f} ${px}px "Yu Gothic UI", Meiryo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y, max); };
  T.pic = pic; T.tx = tx;
  // ---- 床 ----
  const tile = (s, c, j, n) => mk((x, y) => { const e = x % s < 1.6 || y % s < 1.6, h = l2Hash((x / s | 0) + (y / s | 0) * 17, 3) * n, v = fa(x, y) * 5 + nz(5); return e ? j.map(q => q + v) : c.map(q => q + h + v); });
  T.fLobby = mk((x, y) => { const a = (x + y) % 32, b = (x - y + 128) % 32, e = a < 1.7 || b < 1.7, v = fa(x, y) * 7 + nz(5) + l2Hash(((x + y) / 32 | 0) + ((x - y + 128) / 32 | 0) * 9, 5) * 12; return e ? [112 + v, 98 + v, 88 + v] : [172 + v, 154 + v, 136 + v]; });   // 斜めに敷いたベージュのタイル
  T.fCarpet = wall(makeTex((x, y) => { const v = nz(9) + fa(x, y) * 4; return [22 + v, 16 + v, 38 + v]; }), g => {                                            // 黒い絨毯に、蛍光色の図形
    const r = mulberry32(7), C = ['#e23ca0', '#27c4d8', '#f0c62c', '#7a4cf0', '#48d070', '#f07a34']; g.lineWidth = 2.4; g.lineCap = 'round';
    for (let k = 0; k < 24; k++) { const x = r() * 128, y = r() * 128, a = r() * 6.28, c = C[k % 6]; g.strokeStyle = g.fillStyle = c; g.globalAlpha = .82; for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.beginPath(); const q = k % 4; if (q === 0) { for (let i = 0; i <= 12; i++) g[i ? 'lineTo' : 'moveTo'](-14 + i * 2.4, Math.sin(i * 1.2) * 3.4); g.stroke(); } else if (q === 1) { g.moveTo(0, -6); g.lineTo(6, 5); g.lineTo(-6, 5); g.closePath(); g.stroke(); } else if (q === 2) { g.arc(0, 0, 5, 0, 7); g.stroke(); } else { g.arc(0, 0, 9, .3, 2.4); g.stroke(); } g.restore(); } } g.globalAlpha = 1;
  });
  T.fFood = mk((x, y) => { const k = ((x >> 5) + (y >> 5)) & 1, e = x % 32 < 1.2 || y % 32 < 1.2, v = fa(x, y) * 5 + nz(4); return e ? [120 + v, 110 + v, 100 + v] : k ? [206 + v, 196 + v, 178 + v] : [170 + v, 66 + v, 54 + v]; });
  T.fPool = tile(16, [186, 200, 198], [140, 156, 156], 14); T.fBath = tile(10.667, [198, 202, 200], [150, 156, 156], 10);
  T.fPc = mk((x, y) => { const v = nz(16) + fa(x, y) * 6 + (((x >> 1) + (y >> 1)) & 1 ? 4 : -4); return [44 + v, 50 + v, 74 + v]; });
  T.floors = [T.fLobby, T.fCarpet, T.fFood, T.fPool, T.fBath, T.fPc];
  // ---- 壁（上のほうに、間接照明の帯） ----
  const cove = (c, col, z0) => makeTex((x, y) => { const v = fa(x, y) * 6 + nz(5), k = Math.exp(-Math.abs(y - z0) / 15) * .62, s = y > 119 ? .55 : 1; return c.map((q, i) => (q + v) * s * (1 - k) + col[i] * k); });
  const band = (y, h, col) => g => { g.fillStyle = col; g.fillRect(0, y, 128, h); };
  T.wLobby = wall(cove([64, 54, 70], [150, 60, 210], 8)); T.wArcade = wall(cove([38, 30, 54], [60, 70, 200], 26), g => { band(25, 2.4, '#59d8ff')(g); band(33, 2.4, '#ff4fa8')(g); }, .95);
  T.wFood = wall(makeTex((x, y) => { const v = fa(x, y) * 5 + nz(4); if (y < 58) return [206 + v, 184 + v, 148 + v]; const e = x % 16 < 1.2 || y % 8 < 1.2; return y < 62 ? [90, 60, 44] : e ? [116, 60, 50] : [168 + v, 74 + v, 58 + v]; }), g => band(16, 2, '#ffb45a')(g));
  T.wPool = wall(makeTex((x, y) => { const e = x % 16 < 1.2 || y % 16 < 1.2, v = fa(x, y) * 5 + nz(4), w = Math.abs(y - 74 - Math.sin(x * .0982) * 7) < 6; return e ? [128, 160, 164] : w ? [54 + v, 146 + v, 180 + v] : [176 + v, 206 + v, 206 + v]; }));
  T.wBath = wall(makeTex((x, y) => { const e = x % 12.8 < 1.1 || y % 12.8 < 1.1, v = fa(x, y) * 4 + nz(4); return e ? [160, 164, 164] : y > 60 && y < 73 ? [70 + v, 120 + v, 140 + v] : [208 + v, 212 + v, 210 + v]; }));
  T.wPc = wall(makeTex((x, y) => { const v = nz(9) + fa(x, y) * 5, e = x % 64 < 1.4; return e ? [30, 34, 48] : [66 + v, 74 + v, 104 + v]; }), g => band(20, 1.8, '#8fa8ff')(g));
  T.walls = { lobby: T.wLobby, arcade: T.wArcade, food: T.wFood, pool: T.wPool, bath: T.wBath, pc: T.wPc };
  // ---- 天井：0 ロビー 1 ゲーム 2 食堂 3 プール 4 トイレ・個室。[素の天井, 灯り] ----
  const grid = (c, j) => (x, y) => { const e = x % 64 < 1.6 || y % 64 < 1.6, v = fb(x, y) * 7 + nz(6); return e ? j : c.map(q => q + v); }, lamp = (f, col, r0, w, h) => { const t = canvasTex(makeTex(f), g => { g.fillStyle = col; g.beginPath(); if (r0) g.arc(64, 64, r0, 0, 7); else g.rect(64 - w / 2, 64 - h / 2, w, h); g.fill(); }); return withMip(t); };
  const cs = [grid([58, 46, 66], [34, 28, 40]), grid([26, 22, 38], [16, 14, 24]), grid([196, 186, 168], [150, 142, 128]), grid([186, 200, 200], [150, 166, 168]), grid([190, 192, 190], [146, 150, 150])];
  T.ceil = cs.map(f => withMip(makeTex(f))); T.lights = [lamp(cs[0], '#fff0d2', 9), lamp(cs[1], '#e9d8ff', 8), lamp(cs[2], '#fff6e0', 0, 96, 34), lamp(cs[3], '#f4ffff', 0, 100, 30), lamp(cs[4], '#fbffff', 0, 100, 26)];
  // ---- 部品の素材 ----
  T.plain = mk((x, y) => v3(200 + fa(x, y) * 7 + nz(5))); T.metal = mk((x, y) => v3(200 + Math.sin(y * 1.1 + fa(x, y) * 3) * 5 + nz(9))); T.cloth = mk((x, y) => v3(200 + ((x ^ y) & 1 ? 6 : -6) + fa(x, y) * 8 + nz(8))); T.wood = mk((x, y) => { const v = Math.sin(y * .4 + fa(x * .3, y) * 5) * 9 + nz(7); return [200 + v, 198 + v, 194 + v]; });
  T.sash = mk((x, y) => v3(200 + nz(6))); T.leaf = mk((x, y) => { const v = fa(x * 2, y * 2) * 34 + nz(40); return [196 + v, 200 + v, 186 + v]; }); T.poolT = tile(16, [120, 196, 206], [92, 168, 184], 16);
  T.belt = mk((x, y) => { const e = y < 9 || y > 119; return e ? v3(90 + nz(8)) : v3(200 + nz(16) + (y % 8 < 1 ? -18 : 0)); }); T.rock = mk((x, y) => { const v = fa(x, y) * 60 + nz(30), h = fb(x * 2, y * 2) > .22; return h ? [255, 170 + v, 70] : [150 + v, 118 + v, 104 + v]; });
  // 筐体の側面と、上の看板（ゲームの種類ごと）
  T.side = GG_LIST.map((G, k) => pic(G.bg, g => { const r = mulberry32(k * 7 + 3); g.lineWidth = 5; for (let i = 0; i < 9; i++) { g.strokeStyle = G.cols[i % G.cols.length]; g.beginPath(); const y = -20 + i * 20; g.moveTo(0, y + 30); g.bezierCurveTo(40, y - 10 + r() * 20, 80, y + 40, 128, y + r() * 24); g.stroke(); } }));
  const mq = G => pic(G.bg, g => { const q = g.createLinearGradient(0, 0, 128, 0); G.cols.forEach((c, i) => q.addColorStop(i / Math.max(1, G.cols.length - 1), c)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(10,8,24,.74)'; g.fillRect(4, 18, 120, 92); g.save(); g.translate(64, 66); g.scale(1, 2.2); tx(g, G.name, 0, 0, 25, '#fff', 112); g.restore(); }); T.marq = GG_LIST.map(mq); T.marqR = mq({ name: 'NIGHT DRIVE', bg: [30, 20, 60], cols: ['#ff5a3c', '#ffc83c', '#3cc8ff'] });
  T.panel = pic([30, 28, 40], g => { g.fillStyle = '#1a1824'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#7a6cf0'; g.lineWidth = 4; g.strokeRect(5, 8, 118, 112); });
  // 自動販売機：ポテト・ピザ・ジュース・エナジーバー
  T.vend = GC_FOOD.map(F => pic(F.bg, g => {
    g.fillStyle = F.top; g.fillRect(0, 0, 128, 26); tx(g, F.sign, 64, 14, 17, '#fff', 118); g.fillStyle = '#f7f3e6'; g.fillRect(6, 30, 88, 62);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = 15 + i * 17.5, y = 40 + r * 20; g.fillStyle = F.cols[(i + r) % F.cols.length]; if (F.shape === 'can') { g.fillRect(x - 4, y - 6, 8, 15); g.fillStyle = '#ffffffb0'; g.fillRect(x - 2, y - 3, 4, 6); } else if (F.shape === 'pizza') { g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x - 7, y - 5); g.lineTo(x + 7, y - 5); g.fill(); g.fillStyle = '#b8321e'; g.fillRect(x - 3, y - 3, 2.5, 2.5); g.fillRect(x + 1, y, 2.5, 2.5); } else if (F.shape === 'fry') { g.fillStyle = '#f2c23c'; for (let q = -2; q < 3; q++) g.fillRect(x + q * 2.4 - 1, y - 7 - (q & 1), 1.8, 9); g.fillStyle = '#c83224'; g.fillRect(x - 6, y, 12, 8); } else { g.fillRect(x - 7, y - 3, 14, 9); g.fillStyle = '#00000050'; g.fillRect(x - 7, y + 3, 14, 3); } g.fillStyle = '#8a8478'; g.fillRect(x - 7, y + 10, 14, 1.4); }
    g.fillStyle = '#262a30'; g.fillRect(99, 34, 23, 52); g.fillStyle = '#7be08a'; g.fillRect(102, 38, 17, 8); g.fillStyle = '#d8dade'; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) g.fillRect(102 + i * 6, 51 + r * 6, 4.4, 4.4); g.fillStyle = '#0c0d10'; g.fillRect(108, 74, 5, 9); g.fillStyle = '#15171b'; g.fillRect(12, 100, 80, 20); g.fillStyle = '#3a3e46'; g.fillRect(14, 102, 76, 7);
  }));
  T.claw = pic([210, 60, 120], g => { g.fillStyle = '#ffe14a'; g.fillRect(0, 0, 128, 128); tx(g, 'おとりください', 64, 66, 26, '#d02c70', 120); }); T.change = pic([60, 70, 90], g => { g.fillStyle = '#23406e'; g.fillRect(0, 0, 128, 128); tx(g, '両 替', 64, 26, 30, '#ffe27a'); g.fillStyle = '#c9ced6'; g.fillRect(18, 50, 92, 26); g.fillStyle = '#111'; g.fillRect(30, 60, 46, 5); g.fillRect(90, 56, 5, 13); g.fillStyle = '#0c1422'; g.fillRect(30, 92, 68, 24); });
  T.rules = pic([246, 240, 222], g => { g.fillStyle = '#7a2c8c'; g.fillRect(0, 0, 128, 22); tx(g, 'おねがい', 64, 12, 16, '#fff'); ['台をたたかない', 'キーボードを壊さない', '備品を持ち出さない', '楽しく、あそぶ'].forEach((s, i) => tx(g, s, 64, 40 + i * 20, 12.5, i === 3 ? '#c0286c' : '#33303c', 116)); g.strokeStyle = '#7a2c8c'; g.lineWidth = 3; g.strokeRect(2, 2, 124, 124); });
  T.price = pic([20, 18, 28], g => { g.fillStyle = '#141220'; g.fillRect(0, 0, 128, 128); tx(g, 'TICKETS', 64, 20, 20, '#ff8a5a'); ['おとな　こいん 1', 'こども　こいん 1', '帰るとき　無料'].forEach((s, i) => tx(g, s, 64, 50 + i * 24, 13, '#ffe9c0', 116)); });
  T.poster = [['METEOR', '#26123e', '#ffb03c', '空から、ほんものが'], ['LONG TAIL', '#0e3a2a', '#8cf06a', 'のびる。のびる。'], ['BOUNCE', '#103456', '#6ad8ff', 'はねかえせ']].map(([a, bg, c, s], k) => pic([40, 40, 50], g => { g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.fillStyle = c; if (k === 0) { g.beginPath(); g.arc(78, 58, 17, 0, 7); g.fill(); g.globalAlpha = .4; g.beginPath(); g.moveTo(66, 46); g.lineTo(128, 6); g.lineTo(92, 72); g.fill(); g.globalAlpha = 1; } else if (k === 1) { g.lineWidth = 11; g.strokeStyle = c; g.lineJoin = 'round'; g.beginPath(); g.moveTo(18, 84); g.lineTo(18, 46); g.lineTo(54, 46); g.lineTo(54, 78); g.lineTo(90, 78); g.lineTo(90, 40); g.lineTo(108, 40); g.stroke(); } else { g.fillRect(34, 84, 60, 9); g.beginPath(); g.arc(70, 60, 8, 0, 7); g.fill(); for (let i = 0; i < 6; i++) g.fillRect(12 + i * 18, 34, 14, 7); } tx(g, a, 64, 16, 20, '#fff'); tx(g, s, 64, 112, 12, c); }));
  T.exitSign = pic([20, 60, 40], g => { g.fillStyle = '#e8b13a'; g.fillRect(0, 0, 128, 128); g.save(); g.translate(64, 64); g.scale(1, 2.6); tx(g, 'WINDOWS', 0, 0, 25, '#2a1810', 118); g.restore(); }); T.wc = pic([230, 232, 230], g => { g.fillStyle = '#2a5a86'; g.fillRect(0, 0, 128, 128); tx(g, 'TOILET', 64, 64, 30, '#fff', 116); }); T.pcSign = pic([20, 24, 48], g => { g.fillStyle = '#18204a'; g.fillRect(0, 0, 128, 128); g.save(); g.translate(64, 64); g.scale(1, 2.2); tx(g, 'PC ROOM', 0, 0, 25, '#9fc4ff', 118); g.restore(); });
  T.foodSign = pic([60, 20, 16], g => { g.fillStyle = '#5a1612'; g.fillRect(0, 0, 128, 128); g.save(); g.translate(64, 64); g.scale(1, 2.2); tx(g, 'FOOD COURT', 0, 0, 22, '#ffcf5a', 120); g.restore(); });
  T.keys = pic([196, 190, 172], g => { g.fillStyle = '#e6e0cc'; for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) g.fillRect(5 + i * 8.5, 10 + j * 20, 7, 16); }); T.mirror = pic([168, 186, 192], g => { const q = g.createLinearGradient(0, 0, 128, 128); q.addColorStop(0, '#cfdde0'); q.addColorStop(.5, '#9db2b8'); q.addColorStop(1, '#bccdd0'); g.fillStyle = q; g.fillRect(3, 3, 122, 122); });
  return T;
}
const GC_FOOD = [
  { id: 'fry', name: 'ポテト', sign: 'POTATO', bg: [186, 40, 34], top: '#8c1a16', cols: ['#c83224'], shape: 'fry', eat: '熱い。塩がきいている。……機械の中で、いま揚げたみたいだ。' },
  { id: 'pizza', name: 'ピザ', sign: 'PIZZA', bg: [226, 138, 40], top: '#a8501a', cols: ['#f0b83c', '#eaa630'], shape: 'pizza', eat: 'チーズが、糸を引いて伸びた。箱の中は、ちょうど一切れぶん温かい。' },
  { id: 'can', name: 'ジュース', sign: 'JUICE', bg: [40, 96, 176], top: '#1c3f86', cols: ['#e24a3a', '#f0a92c', '#48b85a', '#8a54d0'], shape: 'can', eat: 'よく冷えた、ぶどうの味。……飲み終わるまで、だれにも追いかけられなかった。' },
  { id: 'bar', name: 'エナジーバー', sign: 'ENERGY', bg: [44, 130, 84], top: '#1b5a3a', cols: ['#d8b23a', '#4aa0c8', '#b86a3a'], shape: 'bar', eat: 'ざくざくしている。足に、力が戻ってきた。' },
];

// ================= 部品 =================
// C.b 箱 / C.pic 絵を 1 枚（正面向き） / C.f 4 点の面 / C.tube / C.lathe。[c] は 200 = 元の明るさ
const GCO = {
  // ゲームの筐体。far：遠くから見た形だけ
  cab(C, o) {
    const { b, f, pic, T, F } = C, k = o.g, G = GG_LIST[k], w = .34, body = G.body, S = T.side[k];
    for (const s of [-1, 1]) for (const p of [[[-.4, .02], [.32, .02], [.32, .95], [-.4, .95]], [[-.4, .95], [.3, .95], [.06, 1.5], [-.4, 1.5]], [[-.4, 1.5], [.3, 1.5], [.3, 1.86], [-.4, 1.86]]]) f(p.map(([d, z]) => [s * w, d, z]), p.flatMap(([d, z]) => [(d + .4) / .8 * .99, 1 - z / 1.88]), C.V(s, 0, 0), S);
    f([[-w, .32, .78], [w, .32, .78], [w, .32, .02], [-w, .32, .02]], C.FIT, C.V(0, 1, 0), T.plain, body); f([[-w, -.4, 1.86], [w, -.4, 1.86], [w, -.4, .02], [-w, -.4, .02]], C.FIT, C.V(0, -1, 0), T.plain, [40, 40, 48]); f([[-w, -.4, 1.86], [w, -.4, 1.86], [w, .3, 1.86], [-w, .3, 1.86]], C.FIT, [0, 0, 1], T.plain, [44, 42, 52]);
    f([[-w, .32, .78], [w, .32, .78], [w, .46, .92], [-w, .46, .92]], C.FIT, C.V(0, .7, -.7), T.plain, [40, 38, 50]); f([[-w, .2, 1.04], [w, .2, 1.04], [w, .46, .92], [-w, .46, .92]], C.FIT, C.V(0, .4, .9), T.panel);
    f([[-w, .3, 1.84], [w, .3, 1.84], [w, .3, 1.55], [-w, .3, 1.55]], C.FIT, C.V(0, 1, 0), T.marq[k], undefined, [1.25, 1.25, 1.25]); f([[-w, .3, 1.55], [w, .3, 1.55], [w, .06, 1.5], [-w, .06, 1.5]], C.FIT, C.V(0, 0, -1), T.plain, [70, 60, 90], [.5, .45, .6]);
    f([[-w, .06, 1.5], [w, .06, 1.5], [w, .2, 1.04], [-w, .2, 1.04]], C.FIT, C.V(0, .94, .3), T.plain, [22, 22, 28]);
    C.screen([[-.25, .075, 1.49], [.25, .075, 1.49], [.25, .2, 1.055], [-.25, .2, 1.055]], C.V(0, .94, .3), k, o.base, o.dead);
    // 近くで見える所：レバー・ボタン・硬貨の口
    F.tube([[-.17, .34, .97], [-.17, .34, 1.06]], .008, T.metal, [170, 172, 178], 5); F.ball(-.17, .34, 1.075, .025, T.plain, [220, 40, 40]); for (let i = 0; i < 3; i++) F.lathe([.02 + i * .1, .35 - (i & 1) * .03, .97 + (i & 1) * .012], C.V(0, .4, .9), [[.026, 0], [.026, .014], [0, .016]], T.plain, [[230, 200, 50], [60, 160, 230], [240, 90, 160]][i], 8);
    F.b(-.15, .32, .24, .15, .335, .62, T.metal, [96, 98, 106], '-d'); for (const x of [-.07, .07]) { F.b(x - .022, .335, .47, x + .022, .345, .56, T.plain, [30, 30, 34], '-d'); F.b(x - .004, .345, .49, x + .004, .347, .54, T.plain, [255, 90, 60], '-d', [1.3, .4, .25]); } F.b(-.05, .335, .29, .05, .343, .38, T.plain, [24, 24, 28], '-d');
  },
  // 運転席のあるゲーム（眺めるだけ）
  racer(C, o) {
    const { b, f, T, F } = C, w = .42; b(-w, -.75, 0, w, .95, .14, T.plain, [44, 46, 56]); b(-w, -.75, .14, w, -.25, 1.05, T.plain, G4(o.c)); b(-w, -.75, 1.05, w, -.45, 1.95, T.plain, [36, 36, 44]);
    C.pic(0, -.44, .74, 1.1, 1.62, T.road || (T.road = C.T.pic([20, 30, 60], g => { g.fillStyle = '#f0934a'; g.fillRect(0, 0, 128, 60); g.fillStyle = '#4a2a5c'; g.beginPath(); g.moveTo(0, 60); g.lineTo(30, 34); g.lineTo(60, 60); g.lineTo(92, 28); g.lineTo(128, 60); g.fill(); g.fillStyle = '#2f7a4a'; g.fillRect(0, 60, 128, 68); g.fillStyle = '#4a4a56'; g.beginPath(); g.moveTo(58, 60); g.lineTo(70, 60); g.lineTo(124, 128); g.lineTo(4, 128); g.fill(); g.fillStyle = '#fff'; g.fillRect(63, 70, 2, 8); g.fillRect(62, 86, 4, 14); g.fillRect(60, 108, 8, 20); C.T.tx(g, 'PRESS START', 64, 18, 15, '#fff'); })), undefined, [1.1, 1.1, 1.1]);
    C.pic(0, -.44, .8, 1.66, 1.93, T.marqR, undefined, [1.2, 1.2, 1.2]); F.lathe([0, -.18, .96], C.V(0, .8, .6), [[.17, 0], [.18, .02], [.16, .035], [.145, .02], [.15, 0]], T.plain, [40, 40, 44], 14); F.b(-.14, -.17, .955, .14, -.15, .985, T.plain, [60, 60, 66]); b(-.05, -.26, .85, .05, -.15, .97, T.plain, [30, 30, 34]);
    b(-.24, .3, .14, .24, .78, .42, T.cloth, [180, 40, 44]); b(-.24, .7, .42, .24, .86, 1.12, T.cloth, [180, 40, 44]); F.b(-.13, .695, .55, .13, .7, 1.02, T.cloth, [230, 226, 220]); F.b(-.2, -.25, .16, -.08, -.1, .3, T.metal, [130, 132, 138]); F.b(.06, -.25, .16, .2, -.1, .3, T.metal, [130, 132, 138]);
  },
  // ぬいぐるみのクレーンゲーム
  claw(C, o) {
    const { b, f, T, F, ball } = C, w = .5, c = [[230, 70, 140], [70, 150, 230], [250, 180, 50]][o.c % 3]; b(-w, -.45, 0, w, .45, .78, T.plain, c); b(-w, -.45, 1.72, w, .45, 2, T.plain, c); C.pic(0, .452, .96, 1.74, 1.98, T.claw, undefined, [1.2, 1.2, 1.2]); for (const x of [-1, 1]) for (const d of [-1, 1]) b(x * w - (x > 0 ? .035 : 0), d * .45 - (d > 0 ? .035 : 0), .78, x * w + (x > 0 ? 0 : .035), d * .45 + (d > 0 ? 0 : .035), 1.72, T.metal, [226, 226, 232]);
    f([[-w, -.44, 1.72], [w, -.44, 1.72], [w, -.44, .78], [-w, -.44, .78]], C.FIT, C.V(0, 1, 0), T.plain, [214, 190, 226], [.9, .82, .96]); f([[-w, -.45, .8], [w, -.45, .8], [w, .45, .8], [-w, .45, .8]], C.FIT, [0, 0, 1], T.plain, [250, 236, 240], [.85, .8, .85]);
    const P = [[240, 190, 90], [250, 160, 190], [150, 200, 250], [240, 240, 236], [170, 220, 150], [200, 160, 230]]; for (let k = 0; k < 9; k++) { const x = -.36 + (k % 4) * .2 + (k >> 2) * .06, d = -.3 + (k >> 2) * .25, z = .87 + C.H(k, 1) * .05, q = P[(k + o.c) % 6]; ball(x, d, z, .085, T.cloth, q, 7); F.ball(x, d + .02, z + .11, .062, T.cloth, q, 7); for (const s of [-1, 1]) F.ball(x + s * .045, d + .01, z + .165, .024, T.cloth, q, 5); for (const s of [-1, 1]) F.ball(x + s * .022, d + .078, z + .12, .008, T.plain, [30, 26, 30], 5); }
    C.tube([[.1, 0, 1.72], [.1, 0, 1.38]], .009, T.metal, [170, 170, 176], 5); C.lathe([.1, 0, 1.3], [0, 0, 1], [[.05, 0], [.06, .05], [.02, .1]], T.metal, [210, 210, 216], 8); for (let k = 0; k < 3; k++) { const a = k * 2.094; F.tube([[.1 + Math.cos(a) * .05, Math.sin(a) * .05, 1.31], [.1 + Math.cos(a) * .12, Math.sin(a) * .12, 1.24], [.1 + Math.cos(a) * .05, Math.sin(a) * .05, 1.16]], .008, T.metal, [220, 220, 226], 4); }
    b(-w, .45, .6, w, .6, .78, T.plain, [60, 56, 70]); F.tube([[-.2, .53, .78], [-.2, .53, .87]], .009, T.metal, [180, 180, 184], 5); F.ball(-.2, .53, .885, .024, T.plain, [230, 50, 50]); F.lathe([.1, .53, .78], [0, 0, 1], [[.035, 0], [.035, .018], [0, .02]], T.plain, [250, 210, 60], 9); b(.12, .45, .12, .42, .462, .44, T.plain, [24, 24, 30]);
  },
  // エアホッケー
  hockey(C) {
    const { b, T, F, lathe } = C; for (const x of [-.8, .8]) b(x - .08, -.35, 0, x + .08, .35, .7, T.plain, [50, 50, 64]); b(-1.15, -.6, .62, 1.15, .6, .78, T.plain, [40, 90, 190]); C.top(-1.08, -.53, 1.08, .53, .785, T.rink || (T.rink = C.T.pic([236, 240, 246], g => { g.strokeStyle = '#d8323c'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.stroke(); g.strokeStyle = '#2c6ad0'; g.beginPath(); g.ellipse(64, 64, 14, 28, 0, 0, 7); g.stroke(); for (const x of [0, 128]) { g.beginPath(); g.ellipse(x, 64, 18, 34, 0, 0, 7); g.stroke(); } })), undefined, [.96, .97, 1]);
    for (const s of [-1, 1]) { b(-1.15, s * .57 - .03, .78, 1.15, s * .57 + .03, .84, T.plain, [230, 60, 70]); b(s * 1.12 - .03, -.6, .78, s * 1.12 + .03, .6, .84, T.plain, [230, 60, 70]); lathe([s * .75, s * .12, .787], [0, 0, 1], [[.06, 0], [.06, .02], [.022, .03], [.022, .075], [0, .08]], T.plain, s > 0 ? [230, 60, 60] : [60, 200, 90], 10); } lathe([.12, -.1, .787], [0, 0, 1], [[.045, 0], [.045, .012], [0, .013]], T.plain, [250, 220, 60], 12);
    C.tube([[-.0, -.62, .6], [0, -.62, 1.9], [0, 0, 1.95]], .022, T.metal, [120, 122, 130], 6); b(-.3, -.05, 1.75, .3, .05, 1.98, T.plain, [24, 24, 34]); for (const s of [-1, 1]) F.b(s * .15 - .06, .05, 1.8, s * .15 + .06, .056, 1.93, T.plain, [255, 70, 50], '-d', [1.5, .4, .25]);
  },
  change(C) { const { b, T } = C; b(-.36, -.28, 0, .36, .28, 1.55, T.metal, [90, 100, 124]); C.pic(0, .283, .68, .5, 1.45, T.change, undefined, [1, 1, 1]); C.F.b(-.2, .28, .56, .2, .36, .6, T.metal, [170, 174, 182]); },
  // ---- フードコート ----
  vend(C, o) { const { b, T, F } = C; b(-.45, -.38, 0, .45, .38, 1.9, T.plain, GC_FOOD[o.f].bg, '+d'); C.pic(0, .38, .9, 0, 1.9, T.vend[o.f], undefined, [1.02, 1.02, 1.02]); F.b(-.38, .38, .12, .22, .4, .14, T.metal, [180, 182, 188]); F.b(.28, .38, .62, .36, .41, .72, T.metal, [190, 192, 198]); },
  table(C, o) {
    const { lathe, T, b, tube } = C; lathe([0, 0, 0], [0, 0, 1], [[.26, 0], [.24, .03], [.045, .05], [.045, .69]], T.metal, [150, 152, 158], 10); lathe([0, 0, .69], [0, 0, 1], [[.46, 0], [.48, .015], [.48, .035], [0, .036]], T.plain, [236, 230, 216], 18); lathe([0, 0, .705], [0, 0, 1], [[.484, 0], [.484, .012]], T.plain, [200, 50, 44], 18);
    const c = [[214, 66, 52], [240, 176, 52], [60, 130, 176]][o.c % 3]; for (let k = 0; k < 4; k++) { const a = k * 1.5708 + .785, x = Math.cos(a), y = Math.sin(a), p = (u, v, z) => [x * u - y * v, y * u + x * v, z]; lathe(p(.78, 0, .44), [0, 0, 1], [[.17, 0], [.19, .02], [.17, .04], [0, .042]], T.plain, c, 10); for (const [u, v] of [[.66, -.13], [.66, .13], [.92, -.13], [.92, .13]]) tube([p(u, v, 0), p(u * .97 + .02, v * .8, .44)], .011, T.metal, [160, 162, 168], 4); C.f([p(.94, -.17, .84), p(.94, .17, .84), p(.92, .16, .5), p(.92, -.16, .5)], C.FIT, C.V(-x, -y, 0), T.plain, c, undefined, true); }
    if (o.food) { C.F.b(-.2, -.13, .727, .12, .1, .74, T.plain, [150, 90, 60]); C.F.b(-.14, -.06, .74, -.02, .04, .82, T.plain, [206, 50, 40]); for (let k = 0; k < 6; k++) C.F.b(-.13 + k * .018, -.05 + (k % 3) * .025, .8, -.12 + k * .018, -.04 + (k % 3) * .025, .87 + (k % 2) * .015, T.plain, [240, 200, 80]); C.F.lathe([.06, 0, .74], [0, 0, 1], [[.028, 0], [.036, .11], [0, .112]], T.plain, [236, 236, 236], 9); C.F.tube([[.06, 0, .85], [.075, .01, .93]], .004, T.plain, [230, 60, 60], 4); }
  },
  bin(C) { const { b, T, lathe } = C; lathe([0, 0, 0], [0, 0, 1], [[.2, 0], [.22, .7], [.2, .74], [.08, .78], [0, .78]], T.metal, [130, 134, 140], 12); },
  sign(C, o) { const { b, T } = C, w = o.w || 1.3; b(-w / 2, .0, 0, w / 2, .08, .42, T.plain, [40, 36, 46]); C.pic(0, .083, w - .04, .02, .4, T[o.tex], undefined, [1.25, 1.2, 1.15]); },
  // 「万国ビュッフェ」への扉（→ Level 6.1η）
  bfdoor(C) { const { b, T } = C; for (const s of [-1, 1]) { b(s * .83 - .07, 0, 0, s * .83 + .07, .1, 2.2, T.metal, [120, 66, 40]); const x0 = s < 0 ? -.76 : .01, x1 = s < 0 ? -.01 : .76; b(x0, .01, 0, x1, .06, 2.1, T.plain, [128, 62, 38]); C.pic((x0 + x1) / 2, .062, .46, 1.0, 1.9, T.plain, [255, 214, 140], [1.25, 1.05, .72]); C.F.b(s * .08 - .015, .06, .9, s * .08 + .015, .1, 1.3, T.metal, [226, 184, 90]); } b(-.9, 0, 2.1, .9, .1, 2.2, T.metal, [120, 66, 40]); b(-.8, 0, 2.22, .8, .08, 2.62, T.plain, [90, 26, 16]); C.pic(0, .083, 1.54, 2.24, 2.6, C.o.kyo ? bfSign('御宿', '#2c2018', '#f0dcb0', '', true) : bfSign('万国ビュッフェ', '#7a2414', '#ffe6b0', 'WORLD BUFFET', true), undefined, [1.25, 1.2, 1.15]); },
  poster(C, o) { const { b, T } = C; b(-.42, 0, 0, .42, .03, 1.16, T.metal, [60, 58, 66]); C.pic(0, .032, .78, .03, 1.13, o.tex ? T[o.tex] : T.poster[o.c % 3], undefined, [.86, .84, .82]); },
  // ---- ロビー ----
  // 行列用の柱と、伸びる帯
  queue(C, o) { const { lathe, T } = C; for (const [a, d] of o.pts) { lathe([a, d, 0], [0, 0, 1], [[.17, 0], [.17, .02], [.05, .04], [.032, .05], [.032, .9], [.045, .91], [.045, 1.0], [0, 1.01]], T.metal, [44, 42, 46], 9); } for (const [i, j, c] of o.links) { const p = o.pts[i], q = o.pts[j], n = 5, col = c ? [206, 104, 44] : [40, 38, 42]; for (let k = 0; k < n; k++) { const g = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, .97 - .07 * 4 * t * (1 - t)], u = g(k / n), v = g((k + 1) / n), nx = q[1] - p[1], ny = p[0] - q[0], l = Math.hypot(nx, ny) || 1; C.f([u, v, [v[0], v[1], v[2] - .05], [u[0], u[1], u[2] - .05]], [k / n * 6 % 1, 0, k / n * 6 % 1 + .9, 0, k / n * 6 % 1 + .9, .999, k / n * 6 % 1, .999], C.V(nx / l, ny / l, 0), T.belt, col, undefined, true); } } },
  // 丸く張り出した売り場。壁の中心から半円。上の帯に、青紫と赤のネオン管
  booth(C, o) {
    const { T, f, tube } = C, R0 = o.R, N = 20, at = (r, t, z) => [Math.cos(t) * r, Math.sin(t) * r, z], ring = (r0, z0, r1, z1, tex, col, e, s = 1, U) => { for (let k = 0; k < N; k++) { const a = Math.PI * k / N, b = Math.PI * (k + 1) / N, m = (a + b) / 2; f([at(r1, a, z1), at(r1, b, z1), at(r0, b, z0), at(r0, a, z0)], U || [k & 1 ? 0 : .5, 0, k & 1 ? .5 : .999, 0, k & 1 ? .5 : .999, .999, k & 1 ? 0 : .5, .999], C.V(Math.cos(m) * s, Math.sin(m) * s, Math.abs(z1 - z0) < .01 ? 1 : 0), tex, col, e, Math.abs(z1 - z0) < .01); } };
    ring(R0, 0, R0, .12, T.plain, [30, 26, 32]); ring(R0 - .02, .12, R0 + .06, 1.06, T.wood, [78, 48, 44]); ring(R0 + .1, 1.06, R0 + .1, 1.12, T.plain, [150, 146, 150]); ring(R0 - .5, 1.12, R0 + .1, 1.12, T.plain, [120, 114, 120]); ring(R0 - .5, 0, R0 - .5, 1.12, T.wood, [70, 46, 44], undefined, -1);
    ring(R0 - .1, 2.42, R0 + .25, 2.42, T.plain, [50, 34, 52]); ring(R0 + .25, 2.42, R0 + .25, 3.58, T.plain, [92, 34, 52], [.62, .2, .3]);
    const arc = (r, z) => Array.from({ length: 25 }, (_, k) => at(r, Math.PI * k / 24, z)); C.neon(arc(R0 + .3, 3.38), .022, [.62, .5, 1.75]); C.neon(arc(R0 + .3, 2.78), .022, [1.8, .3, .46]);
    // 中：縦の桟、棚、壁の品書き、売り場の明かり
    for (const k of [2, 6, 14, 18]) tube([at(R0 - .06, Math.PI * k / N, 1.12), at(R0 - .06, Math.PI * k / N, 2.42)], .025, T.metal, [90, 84, 92], 5); C.b(-1.6, .02, 0, 1.6, .5, 1.0, T.wood, [96, 70, 56]); for (let k = 0; k < 7; k++) C.b(-1.4 + k * .42, .1, 1.0, -1.1 + k * .42, .4, 1.22 + (k % 3) * .08, T.plain, [[240, 200, 80], [220, 70, 60], [90, 170, 220]][k % 3]); C.pic(0, .03, 2.2, 1.5, 2.3, T.price, undefined, [1.15, 1.1, 1.05]);
  },
  sofa(C, o) { const { b, T } = C, c = [112, 60, 140]; b(-.95, -.4, .08, .95, .42, .42, T.cloth, c); b(-.95, -.42, .42, .95, -.18, .86, T.cloth, c.map(v => v * .9)); for (const s of [-1, 1]) b(s * .95 - (s > 0 ? .16 : 0), -.4, .42, s * .95 + (s > 0 ? 0 : .16), .42, .62, T.cloth, c.map(v => v * .85)); for (const x of [-.8, .8]) for (const d of [-.3, .3]) C.F.b(x - .03, d - .03, 0, x + .03, d + .03, .08, T.plain, [30, 28, 34]); C.F.b(-.02, -.17, .43, .02, .4, .435, T.cloth, [60, 30, 80]); },
  // 天井：楕円のネオン管と、紫の光を受けた斜めの梁
  oval(C) { const E = (a, b, z, t0, t1, ox) => Array.from({ length: 33 }, (_, k) => { const t = t0 + (t1 - t0) * k / 32; return [ox + Math.cos(t) * a, Math.sin(t) * b, z]; }); C.neon(E(2.7, 1.25, 3.34, 0, 6.283, 0), .024, [1.75, 1.35, .2]); C.neon(E(2.5, 1.02, 3.3, -.6, 4.6, .24), .024, [.2, 1.45, 1.6]); for (const [a, d] of [[-2.7, 0], [2.7, 0], [0, 1.25], [0, -1.25]]) C.tube([[a, d, 3.34], [a, d, 3.7]], .008, C.T.metal, [120, 120, 126], 4); },
  beam(C, o) { const { f, T } = C, [x0, d0, x1, d1] = o.b, dx = x1 - x0, dy = d1 - d0, l = Math.hypot(dx, dy), nx = -dy / l * .28, ny = dx / l * .28, zb = 3.02, q = (s, z) => [[x0 + nx * s, d0 + ny * s, z], [x1 + nx * s, d1 + ny * s, z]], n = 6; for (let k = 0; k < n; k++) { const g = (p, t) => p[0].map((v, i) => v + (p[1][i] - v) * t), t0 = k / n, t1 = (k + 1) / n, L = 1 - Math.abs((k + .5) / n - .5) * 1.1; for (const s of [-1, 1]) { const A = q(s, 3.7), B = q(s, zb); f([g(A, t0), g(A, t1), g(B, t1), g(B, t0)], [0, 0, 1, 0, 1, .5, 0, .5], C.V(nx / .28 * s, ny / .28 * s, 0), T.plain, [200, 200, 200], s > 0 ? [.42 * L + .08, .12 * L + .05, .86 * L + .1] : [.2, .13, .2]); } const A = q(-1, zb), B = q(1, zb); f([g(A, t0), g(A, t1), g(B, t1), g(B, t0)], [0, 0, 1, 0, 1, .3, 0, .3], [0, 0, -1], T.plain, [200, 200, 200], [.24 * L + .06, .1 * L + .05, .4 * L + .07]); } },
  // 壁の、縦の白い灯り
  strip(C, o) { C.b(-.05, 0, .5, .05, .04, 3.3, C.T.metal, [70, 66, 74]); C.b(-.022, .04, .55, .022, .07, 3.25, C.T.plain, [255, 255, 255], '-d', o.e || [1.7, 1.6, 1.45]); },
  // ---- 窓の桟（ガラスは無い。光と空気だけが、すきまから来る） ----
  sash(C, o) {
    const { b, T } = C, W0 = o.len, n = Math.round(W0 / 1.5), c = [66, 60, 62], z1 = 3.4; b(-W0 / 2, 0, 0, W0 / 2, .1, .1, T.sash, c); b(-W0 / 2, 0, z1 - .08, W0 / 2, .12, z1 + .04, T.sash, c); for (const z of o.lobby ? [.92, 1.75, 2.58] : [1.05, 2.5]) b(-W0 / 2, .01, z - .025, W0 / 2, .07, z + .025, T.sash, c, '-d'); for (let k = 0; k <= n; k++) { const x = -W0 / 2 + W0 * k / n; b(x - .035, 0, .1, x + .035, .1, z1 - .08, T.sash, c, '-z+z-d'); }
    if (o.lobby) for (const k of [n >> 1, (n >> 1) - 1]) { const x = -W0 / 2 + W0 * (k + .5) / n, s = k === n >> 1 ? -1 : 1; C.F.tube([[x + s * .56, .1, .85], [x + s * .56, .16, .9], [x + s * .56, .16, 1.3], [x + s * .56, .1, 1.35]], .014, T.metal, [150, 150, 156], 5); }
  },
  // ---- プール ----
  pool(C, o) {
    const { f, T, b, tube } = C, x = o.hw, y = o.hd, z0 = -GC.DEEP / GC.K, q = (a, e, n) => { const l = Math.hypot(e[0] - a[0], e[1] - a[1]), m = Math.max(1, Math.round(l / 3.7)); for (let k = 0; k < m; k++) { const g = t => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t], u = g(k / m), v = g((k + 1) / m); f([[...u, 0], [...v, 0], [...v, z0], [...u, z0]], [0, 0, .999, 0, .999, .4, 0, .4], C.V(...n, 0), T.poolT, undefined, [.62, .72, .74]); } };
    const nx = Math.round(x * 2 / 3.7), ny = Math.round(y * 2 / 3.7); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = -x + i * 2 * x / nx, v = -y + j * 2 * y / ny, U = u + 2 * x / nx, V2 = v + 2 * y / ny; f([[u, v, z0], [U, v, z0], [U, V2, z0], [u, V2, z0]], C.FIT, [0, 0, 1], T.poolT, undefined, [.6, .7, .72]); }
    q([-x, -y], [x, -y], [0, 1]); q([-x, y], [x, y], [0, -1]); q([-x, -y], [-x, y], [1, 0]); q([x, -y], [x, y], [-1, 0]); for (const s of [-1, 1]) { b(-x - .22, s * y - (s > 0 ? 0 : .22), 0, x + .22, s * y + (s > 0 ? .22 : 0), .045, T.plain, [222, 226, 224]); b(s * x - (s > 0 ? 0 : .22), -y, 0, s * x + (s > 0 ? .22 : 0), y, .045, T.plain, [222, 226, 224]); }
    for (const [lx, s] of [[-x + 1.2, 1], [x - 1.2, -1]]) for (const e of [-.25, .25]) tube([[lx + e, s * (y + .35), 0], [lx + e, s * (y + .35), .75], [lx + e, s * (y - .06), .8], [lx + e, s * (y - .06), -.9]], .025, T.metal, [206, 212, 216], 7);
    for (const k of [-1, 0, 1]) f([[k * x * .55 - .08, -y, z0 + .01], [k * x * .55 + .08, -y, z0 + .01], [k * x * .55 + .08, y, z0 + .01], [k * x * .55 - .08, y, z0 + .01]], C.FIT, [0, 0, 1], T.plain, [40, 80, 130], [.2, .36, .56]);
  },
  chair(C) { const { b, f, T, tube } = C; for (let k = 0; k < 7; k++) b(-.3, -.1 + k * .16, .3, .3, .02 + k * .16, .325, T.plain, [240, 244, 242]); for (let k = 0; k < 5; k++) { const d = -.16 - k * .1, z = .36 + k * .13; f([[-.3, d - .045, z + .07], [.3, d - .045, z + .07], [.3, d + .03, z - .035], [-.3, d + .03, z - .035]], C.FIT, C.V(0, .8, .6), T.plain, [240, 244, 242], undefined, true); } for (const s of [-.3, .3]) { tube([[s, 1.05, .31], [s, -.12, .31], [s, -.66, .98]], .018, T.metal, [200, 206, 208], 5); for (const d of [-.05, .95]) tube([[s, d, .31], [s, d, 0]], .018, T.metal, [200, 206, 208], 5); } if (C.o.c & 1) b(-.24, .1, .326, .24, .8, .345, T.cloth, [[230, 90, 90], [90, 160, 220], [240, 200, 90]][C.o.c % 3]); },
  // ---- トイレ ----
  stall(C) { const { b, T, lathe, F } = C, c = [92, 128, 150]; for (const s of [-1, 1]) b(s * .52 - .015, -.8, .15, s * .52 + .015, .8, 2, T.plain, c); b(-.52, .77, .15, -.3, .8, 2, T.plain, c); b(.34, .77, .15, .52, .8, 2, T.plain, c); b(-.33, .1, .15, -.3, .74, 1.95, T.plain, c.map(v => v * 1.1)); lathe([0, -.25, 0], [0, 0, 1], [[.13, 0], [.12, .12], [.2, .36], [.21, .4], [.14, .4], [.1, .28], [0, .26]], T.plain, [240, 242, 240], 14); b(-.2, -.75, .4, .2, -.52, .8, T.plain, [238, 240, 238]); F.b(.04, -.52, .7, .12, -.5, .73, T.metal, [190, 194, 198]); F.lathe([.44, -.1, .75], C.V(1, 0, 0), [[.055, -.12], [.055, 0], [0, 0]], T.plain, [246, 246, 242], 9); },
  sink(C) { const { b, T, lathe, F } = C; b(-.5, -.02, .74, .5, .5, .84, T.plain, [226, 226, 222]); lathe([0, .24, .842], [0, 0, 1], [[.2, 0], [.17, -.01], [.06, -.08], [0, -.085]], T.plain, [206, 212, 212], 14); F.tube([[0, .03, .84], [0, .03, 1.0], [0, .16, 1.0], [0, .16, .96]], .014, T.metal, [206, 210, 214], 6); b(-.46, 0, 1.1, .46, .02, 1.95, T.metal, [150, 154, 158]); C.pic(0, .022, .88, 1.13, 1.92, T.mirror, undefined, [.88, .92, .94]); F.b(.3, .02, .98, .38, .1, 1.1, T.plain, [240, 240, 236]); },
  // ---- 個室のパソコン ----
  pc(C, o) {
    const { b, T, F, f } = C, c = [70, 78, 108]; for (const s of [-1, 1]) b(s * .78 - .025, -.72, 0, s * .78 + .025, .95, 2, T.cloth, c); b(-.78, -.74, 0, .78, -.7, 2, T.cloth, c); b(-.755, -.7, .68, .755, -.02, .72, T.wood, [176, 140, 104]); b(-.755, -.1, .4, -.72, -.05, .68, T.wood, [150, 116, 86]);
    const B = [206, 200, 180]; b(-.21, -.6, .74, .21, -.26, 1.1, T.plain, B, '+d'); f([[-.21, -.26, 1.1], [.21, -.26, 1.1], [.21, -.26, .74], [-.21, -.26, .74]], C.FIT, C.V(0, 1, 0), T.plain, [190, 184, 164]); C.screen([[-.165, -.255, 1.075], [.165, -.255, 1.075], [.165, -.255, .79], [-.165, -.255, .79]], C.V(0, 1, 0), 'pc', o.base); b(-.12, -.52, .72, .12, -.3, .74, T.plain, B); b(.4, -.62, .72, .6, -.2, 1.12, T.plain, B); F.b(.42, -.2, 1.02, .58, -.195, 1.06, T.plain, [60, 60, 64], '-d'); F.b(.48, -.2, .84, .5, -.193, .86, T.plain, [120, 255, 140], '-d', [.4, 1.5, .5]);
    if (!o.noKey) { F.b(-.21, -.18, .72, .21, -.05, .737, T.plain, B); F.top(-.2, -.175, .2, -.055, .739, T.keys); } F.b(.27, -.14, .72, .32, -.07, .738, T.plain, B); b(-.6, -.66, .72, -.46, -.5, .98, T.metal, [96, 98, 108]); F.b(-.545, -.5, .87, -.515, -.496, .93, T.plain, [20, 20, 24], '-d'); F.b(-.56, -.5, .78, -.5, -.496, .82, T.plain, [255, 190, 70], '-d', [1.4, .9, .3]);
    C.lathe([0, .5, 0], [0, 0, 1], [[.24, 0], [.05, .05], [.03, .08], [.03, .42]], T.metal, [60, 60, 66], 10); C.lathe([0, .5, .42], [0, 0, 1], [[.2, 0], [.23, .03], [.21, .07], [0, .08]], T.cloth, [50, 60, 96], 12); b(-.19, .7, .6, .19, .75, .98, T.cloth, [50, 60, 96]); C.tube([[0, .6, .45], [0, .74, .5], [0, .74, .7]], .018, T.metal, [60, 60, 66], 5);
  },
  // 足もとの水たまり（Level 4000 ができたら現れる）
  puddle(C) { const N = 16; for (let k = 0; k < N; k++) { const p = a => { const r = .62 + Math.sin(a * 3) * .08 + Math.cos(a * 2) * .06; return [Math.cos(a) * r, Math.sin(a) * r, .006]; }, a = k / N * 6.2832, b = (k + 1) / N * 6.2832; C.f([[0, 0, .006], p(a), p(b), [0, 0, .006]], [.5, .5, .5, .5, .5, .5, .5, .5], [0, 0, 1], C.T.plain, [120, 190, 230], [.34, .5, .62], true); } },
};
const G4 = c => [[200, 40, 50], [40, 90, 200], [230, 170, 40], [60, 150, 90]][c % 4];
// ぶつかる範囲：[横の半分, 奥, 手前]（メートル）
const GC_SOL = { cab: [.36, -.42, .42], racer: [.44, -.76, .96], claw: [.52, -.47, .6], hockey: [1.17, -.62, .62], change: [.38, -.3, .3], vend: [.47, -.4, .4], table: [.5, -.5, .5], bin: [.22, -.22, .22], sofa: [.97, -.43, .44], chair: [.32, -.68, 1.06], sink: [.5, 0, .5] };
// 調べられる物と、その位置（手前への距離・メートル）
const GC_USE = { bfdoor: .2, cab: .3, racer: .3, claw: .3, hockey: 0, change: .2, vend: .3, table: 0, sofa: .2, poster: .1, booth: 0, sink: .3, pc: 0, chair: .3 };
const GC_RAD = { queue: 1.7, booth: 1.5, sash: 5, oval: .9, beam: 1.6, pool: 4.6, hockey: .5, pc: .4, table: .4, chair: .35 };

// 部品 1 つ分の面を作る（q：いつも描く / fine：近くだけ）
function gcMake(w, o) {
  const T = w.kitTex || gcTex(), m = GC.K, n = o.n, tint = w.tintAt(o.x, o.y), z0 = o.z || 0, lamps = w.lampsNear(o.x, o.y);
  const lit = (p, v) => { const s = sampleL(w, w.lmap, p[0] + v[0] * .12, p[1] + v[1] * .12) * 1.15; let k = .5 + .16 * v[2]; for (const l of lamps) { const dx = l[0] - p[0], dy = l[1] - p[1], dz = .97 - p[2], d2 = dx * dx + dy * dy + dz * dz + .03, c = (dx * v[0] + dy * v[1] + dz * v[2]) / Math.sqrt(d2); if (c > 0) k += c * .55 / (1 + d2 * .35); } return s * k * (p[2] < .1 && v[2] < .5 ? .62 + p[2] * 3.8 : 1); };
  const P = (a, d, z) => [o.x + (n[0] * d + n[1] * a) * m, o.y + (n[1] * d - n[0] * a) * m, (z + z0) * m], V = (a, d, z) => [n[0] * d + n[1] * a, n[1] * d - n[0] * a, z], A = l2Kit(w, [], lit), Fi = l2Kit(w, [], lit), FIT = [0, 0, .999, 0, .999, .999, 0, .999], W3 = [200, 200, 200];
  const kit = K => {
    const S = { T, o, V, FIT, P, K, w, H: (a, b = 0) => l2Hash(o.base * 1.7 + a * 7.31, w.seedK, b) };
    S.f = (p, U, v, t, col = W3, e, two) => { K.quad(p.map(q => P(...q)), U, v, t, col, null, e); if (two) K.Q[K.Q.length - 1].two = true; };
    S.b = (a, d, z, a2, d2, z2, t, col, skip = '', e) => {
      const h = (s, v, p) => { if (!skip.includes(s)) K.quad(p.map(q => P(...q)), [p[0][0] + p[0][1], -p[0][2], p[1][0] + p[1][1], -p[1][2], p[2][0] + p[2][1], -p[2][2], p[3][0] + p[3][1], -p[3][2]], v, t, col, null, e); };
      h('+d', V(0, 1, 0), [[a, d2, z2], [a2, d2, z2], [a2, d2, z], [a, d2, z]]); h('-d', V(0, -1, 0), [[a, d, z2], [a2, d, z2], [a2, d, z], [a, d, z]]); h('-a', V(-1, 0, 0), [[a, d, z2], [a, d2, z2], [a, d2, z], [a, d, z]]); h('+a', V(1, 0, 0), [[a2, d, z2], [a2, d2, z2], [a2, d2, z], [a2, d, z]]);
      for (const [s, v, y] of [['+z', 1, z2], ['-z', -1, z]]) if (!skip.includes(s)) K.quad([P(a, d, y), P(a2, d, y), P(a2, d2, y), P(a, d2, y)], [a, d, a2, d, a2, d2, a, d2], [0, 0, v], t, col, null, e);
    };
    S.pic = (a, d, wd, z, z2, t, col, e) => S.f([[a - wd / 2, d, z2], [a + wd / 2, d, z2], [a + wd / 2, d, z], [a - wd / 2, d, z]], FIT, V(0, 1, 0), t, col, e);
    S.top = (a, d, a2, d2, z, t, col, e) => S.f([[a, d, z], [a2, d, z], [a2, d2, z], [a, d2, z]], FIT, [0, 0, 1], t, col, e);
    S.tube = (ps, r, t, col, seg = 6) => K.tube(ps.map(p => P(...p)), r * m, t, col, seg, 0);
    S.lathe = (c, ax, pr, t, col, seg, e) => K.lathe(P(...c), ax, pr.map(([r, h]) => [r * m, h * m]), t, col, seg, e);
    S.ball = (a, d, z, r, t, col, seg = 7) => { const N = 5; S.lathe([a, d, z], [0, 0, 1], Array.from({ length: N + 1 }, (_, k) => { const g = -Math.PI / 2 + Math.PI * k / N; return [Math.max(.0004, Math.cos(g) * r), Math.sin(g) * r]; }), t, col, seg); };
    // 光る管：四角い断面で十分に見える
    S.neon = (ps, r, e) => { const q0 = K.Q.length; K.tube(ps.map(p => P(...p)), r * m, T.plain, W3, 5, 0); for (let i = q0; i < K.Q.length; i++) for (let k = 0; k < 12; k++) K.Q[i].L[k] = e[k % 3]; for (let i = q0; i < K.Q.length; i++) K.Q[i].glow = true; };
    // 画面：何を映すかは、ゲームの側（gcScreens）が決める
    S.screen = (p, v, g, base, dead) => { S.f(p, FIT, v, T.plain, undefined, [1.12, 1.12, 1.12]); const q = K.Q[K.Q.length - 1]; q.scr = { g, base, dead }; };
    return S;
  };
  const C = kit(A); C.F = kit(Fi); (w.kitObj || GCO)[o.kind](C, o);      // kitTex・kitObj：Level 6.1 η のように、部品の表を別に持つ階層
  // 部屋の明かりの色を、光っていない面だけに付ける
  for (const Q of [A.Q, Fi.Q]) for (const q of Q) if (!q.glow && Math.abs(q.L[1] - q.L[0] * .97) < 1e-9 && Math.abs(q.L[2] - q.L[0] * .9) < 1e-9) for (let k = 0; k < 12; k++) q.L[k] *= tint[k % 3];
  return { q: A.Q, fine: Fi.Q };
}
const GC_TINT = { lobby: [1.06, .9, .98], arcade: [.92, .84, 1.34], food: [1.06, 1, .98], pool: [.92, 1.03, 1.12], split: [.98, 1.02, 1.12] };

// ================= 地形 =================
function buildLevel3999(seed) {
  const R = mulberry32(seed + 3999), T = gcTex(), { P, M, B, N, S, K } = GC, ri = n => (R() * n) | 0, mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // ---- 部屋の種類。ロビーは決まった 2 か所、プールは隣り合わない ----
  let kinds; const adj = (a, b) => { const f = (p, q) => Math.min(Math.abs(p - q), N - Math.abs(p - q)); return f(a % N, b % N) + f(a / N | 0, b / N | 0) === 1; };
  for (let t = 0; t < 60; t++) { const l = mix(['arcade', 'arcade', 'arcade', 'arcade', 'arcade', 'arcade', 'food', 'food', 'food', 'pool', 'pool', 'split', 'split', 'arcade']); kinds = Array.from({ length: 16 }, (_, i) => i === 0 || i === 10 ? 'lobby' : l.pop()); const p = kinds.flatMap((k, i) => k === 'pool' ? [i] : []); if (kinds[1] === 'arcade' && !adj(p[0], p[1])) break; }
  const blocks = kinds.map((kind, i) => ({ i, bi: i % N, bj: i / N | 0, x: (i % N) * B, y: (i / N | 0) * B, kind, side: [[], [], [], []] })), at = (i, j) => blocks[((j + N) % N) * N + (i + N) % N];
  // side[辺][0〜10]：'' 壁 / 'o' 通り抜けられる / 'g' 窓
  for (const b of blocks) for (const s of b.side) for (let k = 0; k < S; k++) s.push('');
  const g = new Uint8Array(P * P).fill(1), rg = new Array(P * P).fill(null); for (const b of blocks) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = gcI(b.x + x, b.y + y); g[i] = 0; rg[i] = b.kind === 'split' ? y < 5 ? 'pc' : 'bath' : b.kind; }
  const edges = []; for (const b of blocks) for (const v of [0, 1]) edges.push({ b, v, c: v ? at(b.bi, b.bj + 1) : at(b.bi + 1, b.bj) });     // v 0：右の部屋と / 1：下の部屋と
  const runs = [];     // 窓の並び：{ b, s（辺）, k0, k1, th（外の様子） }
  const glass = (b, s, k0, k1, th, lobby) => { for (let k = k0; k <= k1; k++) b.side[s][k] = 'g'; runs.push({ b, s, k0, k1, th, lobby }); };
  let thN = ri(6); const themes = [0, 1, 2, 3, 4, 5];
  for (const e of edges) {
    const { b, c, v } = e, sb = v ? 3 : 1, sc = v ? 2 : 0;
    if (c.kind === 'lobby') { glass(c, sc, 0, 10, 0, true); continue; }                       // ロビーは、西と北の壁いっぱいが窓。写真のとおり、夕方
    let k0, w = 3; if (b.kind === 'lobby') k0 = v ? 4 : 8; else if (b.kind === 'split' || c.kind === 'split') { w = 2; k0 = v ? 4 + ri(2) : R() < .5 ? 1 : 8; } else k0 = 1 + ri(7);
    e.k0 = k0; e.w = w; for (let k = k0; k < k0 + w; k++) { b.side[sb][k] = c.side[sc][k] = 'o'; const i = v ? gcI(b.x + k, b.y + S) : gcI(b.x + S, b.y + k); g[i] = 0; rg[i] = b.kind === 'lobby' ? 'lobby' : c.kind === 'split' ? v ? 'pc' : k < 5 ? 'pc' : 'bath' : b.kind === 'split' ? v ? 'bath' : k < 5 ? 'pc' : 'bath' : R() < .5 ? b.kind : c.kind; }
    // 残った壁の長いほうを、窓に
    const lo = [0, k0 - 2], hi = [k0 + w + 1, S - 1], q = lo[1] - lo[0] > hi[1] - hi[0] ? lo : hi; if (q[1] - q[0] >= 3) { const f = [[b, sb], [c, sc]].filter(([r]) => r.kind !== 'split' && r.kind !== 'lobby' && !runs.some(z => z.b === r)); if (f.length) { const [r, s] = f[ri(f.length)]; glass(r, s, q[0], q[1], themes[thN++ % 6], false); } }
  }
  // ---- 個室とトイレの仕切り ----
  for (const b of blocks) if (b.kind === 'split') for (let x = 0; x < S; x++) if (x !== 5 && x !== 6) { const i = gcI(b.x + x, b.y + 5); g[i] = 1; } else rg[gcI(b.x + x, b.y + 5)] = 'bath';
  const pit = new Uint8Array(P * P), pools = []; for (const b of blocks) if (b.kind === 'pool') { b.pool = { x0: b.x + 2, y0: b.y + 3, x1: b.x + 9, y1: b.y + 8 }; pools.push(b.pool); for (let y = b.pool.y0; y < b.pool.y1; y++) for (let x = b.pool.x0; x < b.pool.x1; x++) pit[gcI(x, y)] = 1; }
  // ---- 物を置く ----
  const objs = [], solids = [], put = (kind, x, y, n, o) => { const q = { kind, x, y, n, base: objs.length, c: ri(12), ...o }; objs.push(q); const s = GC_SOL[kind]; if (s && !q.free) { const c = [[-s[0], s[1]], [s[0], s[2]]].map(([a, d]) => [x + (n[0] * d + n[1] * a) * K, y + (n[1] * d - n[0] * a) * K]); solids.push({ x0: Math.min(c[0][0], c[1][0]), y0: Math.min(c[0][1], c[1][1]), x1: Math.max(c[0][0], c[1][0]), y1: Math.max(c[0][1], c[1][1]), k: kind }); } return q; };
  // 壁を背にして置く。s：辺 / k：辺に沿った位置（マス） / d：壁からの距離（メートル）
  const wallPos = (b, s, k, d) => { const n = GC_N[s ^ 1], x = s === 0 ? b.x : s === 1 ? b.x + S : b.x + k, y = s === 2 ? b.y : s === 3 ? b.y + S : b.y + k; return [x + n[0] * d * K, y + n[1] * d * K, n]; }, onWall = (kind, b, s, k, d, o) => { const [x, y, n] = wallPos(b, s, k, d); return put(kind, x, y, n, o); };
  // 空いている壁：長さ len マス以上つづく所
  const free = (b, s) => { const o = []; let a = -1; for (let k = 0; k <= S; k++) { if (k < S && !b.side[s][k]) { if (a < 0) a = k; } else if (a >= 0) { o.push([a, k]); a = -1; } } return o; };
  let gN = ri(5), dead = 0; const doom = l20Has('Level 522');
  for (const b of blocks) {
    const cx = b.x + S / 2, cy = b.y + S / 2;
    if (b.kind === 'lobby') {
      put('booth', b.x + S, b.y + 3.7, [-1, 0], { R: 4.1 }); solids.push({ round: 4.25 * K, cx: b.x + S, cy: b.y + 3.7, x0: b.x + S - 1.2, y0: b.y + 2.5, x1: b.x + S, y1: b.y + 4.9 });
      // 行列用の柱：斜めに、何列も
      const ln = (y, xs, o) => { const pts = xs.map(x => [(x - 4.6) / K, (y - 4.6) / K + (x - 4.6) * .0]); return { pts, links: pts.slice(1).map((_, i) => [i, i + 1, (i + o) % 3 === 1]) }; };
      [[2.0, [2.1, 3.0, 3.9, 4.8, 5.7, 6.6], 0], [3.2, [2.9, 3.8, 4.7, 5.6, 6.5, 7.4], 1], [4.4, [2.1, 3.0, 3.9, 4.8, 5.7, 6.6], 2], [5.6, [2.9, 3.8, 4.7, 5.6, 6.5, 7.4], 0]].forEach(([y, xs, o]) => { put('queue', b.x + 4.6, b.y + 4.6, [0, 1], { ...ln(y, xs, o), mid: [b.x + 4.6, b.y + y] }); solids.push({ x0: b.x + xs[0] - .03, x1: b.x + xs[5] + .03, y0: b.y + y - .02, y1: b.y + y + .02, k: 'queue' }); });
      put('oval', cx + 1.2, cy - .7, [.45, .893], {}); for (const q of [[-7, -7, 9, -1], [-9, 2, 4, 9], [3, -9.5, 9.5, 4]]) put('beam', cx, cy, [0, 1], { b: q });
      const f = free(b, 1).concat(free(b, 1)), fs = free(b, 3); onWall('sofa', b, 1, 6.3, .5); onWall('poster', b, 1, 7.4, 0, { z: .95, tex: 'rules' });
      for (const [a, e] of fs) for (let k = a + .8; k < e - .4; k += 1.7) { const q = (k * 10 | 0) % 3; if (q === 0) onWall('sofa', b, 3, k, .5); else onWall('poster', b, 3, k, 0, { z: .95 }); } onWall('sign', b, 0, 10.55, .14, { tex: 'exitSign', z: 2.5, free: true });
      for (const k of [.12, 10.88]) onWall('strip', b, 2, k, .13, {}); onWall('strip', b, 0, .12, .13, {});
    } else if (b.kind === 'arcade') {
      // 背中合わせの筐体が 2 列。通り道の前は空ける
      const row = (y, x0, x1) => { for (let x = x0; x <= x1; x += .265) for (const s of [-1, 1]) { const k = (gN + (x * 1.2 | 0) + (s > 0 ? 2 : 0) + (y | 0)) % 5; put('cab', x, y + s * .125, [0, s], { g: k, dead: ++dead % 23 === 9 }); } };
      const l = ri(2); row(b.y + 3.1, b.x + 2.1, b.x + 5); row(b.y + 3.1, b.x + 6.3, b.x + 8.9); row(b.y + 7.9, b.x + 2.1, b.x + (l ? 8.9 : 5)); if (!l) { for (let k = 0; k < 4; k++) put('racer', b.x + 6.6 + k * .62, b.y + 7.8, [0, 1], { c: k }); }
      put('hockey', b.x + 3.4, b.y + 5.5, [0, 1]); put('hockey', b.x + 7.4, b.y + 5.5, [0, 1]); let ch = false;
      for (let s = 0; s < 4; s++) for (const [a, e] of free(b, s)) for (let k = a + .45; k < e - .3; k += .62) { if (!ch && e - a > 1) { ch = true; onWall('change', b, s, k, .32); } else if (e - a < 1.4) continue; else if (((k * 1.613) % 3 | 0) === 2) onWall('poster', b, s, k, 0, { z: .95 }); else onWall('claw', b, s, k, .5); } gN++;
      if (doom) { const c = objs.filter(o => o.kind === 'cab' && o.x > b.x && o.y > b.y)[0]; if (c && !objs.some(o => o.doom)) c.doom = true; }
    } else if (b.kind === 'food') {
      let k2 = 0, bd = -1; for (let s = 0; s < 4; s++) { const f = free(b, s); for (const [a, e] of f) { let b2 = -9; if (bd < 0 && e - a > 3) { bd = a + .75; onWall('bfdoor', b, s, bd, 0); if (e - a > 4.6 && l20Has('Level 178 η')) { b2 = a + 2.3; onWall('bfdoor', b, s, b2, 0, { kyo: 1 }); } } else if (bd >= 0) bd = 99; const n = Math.floor((e - a - .3) / .34); if (n < 2) continue; const o = (e - a - (n - 1) * .34) / 2; for (let k = 0; k < n; k++) if (Math.abs(a + o + k * .34 - bd) < .42 || Math.abs(a + o + k * .34 - b2) < .42) continue; else if (k % 7 !== 6) onWall('vend', b, s, a + o + k * .34, .42, { f: k2++ % 4 }); else onWall('bin', b, s, a + o + k * .34, .3); if (e - a > 3) onWall('sign', b, s, (a + e) / 2, .02, { tex: 'foodSign', z: 2.35, w: 3, free: true }); } }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) put('table', b.x + 2.1 + i * 2.27, b.y + 2.6 + j * 2.9, [0, 1], { food: R() < .3 });
    } else if (b.kind === 'pool') {
      const p = b.pool; put('pool', (p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, [0, 1], { hw: (p.x1 - p.x0) / 2 / K, hd: (p.y1 - p.y0) / 2 / K }); for (let s = 0; s < 4; s++) for (const [a, e] of free(b, s)) for (let k = a + .7; k < e - .4; k += 1.3) onWall('chair', b, s, k, 1.0);
    } else {
      // 個室：奥の壁と、仕切りの壁に沿って
      for (const [s, y] of [[2, 0], [3, 5]]) for (let k = .45; k < S - .3; k += .44) { if (s === 2 && b.side[2].slice(Math.max(0, Math.floor(k - .5)), Math.floor(k + .5) + 1).includes('o')) continue; if (s === 3 && k > 4.5 && k < 7.5) continue; const n = GC_N[s ^ 1]; put('pc', b.x + k, b.y + y + n[1] * .76 * K, n, {}); }
      onWall('sign', b, 2, 0, 0, { free: true, tex: 'pcSign' }).skip = true; put('sign', b.x + 4.4, b.y + 6, [0, 1], { tex: 'pcSign', z: 2.3, w: 1.6 }); put('sign', b.x + 7.6, b.y + 5, [0, -1], { tex: 'wc', z: 2.3, w: 1 });
      // トイレ：南の壁に個室、仕切りの壁に洗面台
      for (let k = .5; k < S - .3; k += .285) { if (b.side[3].slice(Math.max(0, Math.floor(k - .5)), Math.floor(k + .5) + 1).includes('o')) continue; onWall('stall', b, 3, k, .82); } for (let k = .5; k < 10.8; k += .31) if (k < 4 || k > 8.4) put('sink', b.x + k, b.y + 6, [0, 1], {});
    }
  }
  for (const o of objs.filter(o => o.kind === 'pc')) { const n = o.n, q = (a0, d0, a1, d1) => { const p = [[a0, d0], [a1, d1]].map(([a, d]) => [o.x + (n[0] * d + n[1] * a) * K, o.y + (n[1] * d - n[0] * a) * K]); solids.push({ x0: Math.min(p[0][0], p[1][0]), y0: Math.min(p[0][1], p[1][1]), x1: Math.max(p[0][0], p[1][0]), y1: Math.max(p[0][1], p[1][1]), k: 'pc' }); }; q(-.8, -.74, .8, .3); }
  for (const o of objs.filter(o => o.kind === 'stall')) solids.push({ x0: o.x - .15, y0: o.y - .22, x1: o.x + .15, y1: o.y + .22, k: 'stall' });
  if (l20Has('Level 4000')) { const b = blocks[10]; put('puddle', b.x + 8.9, b.y + 9.2, [0, 1]); }
  for (let i = objs.length - 1; i >= 0; i--) if (objs[i].skip) objs.splice(i, 1);
  // ---- 窓：桟と、外を見せる面 ----
  const panes = []; for (const r of runs) { const len = r.k1 - r.k0 + 1, [x, y, n] = wallPos(r.b, r.s, (r.k0 + r.k1 + 1) / 2, .01), u = [n[1], -n[0]], hw = len / 2 - .03; onWall('sash', r.b, r.s, (r.k0 + r.k1 + 1) / 2, .01, { len: hw * 2 / K, lobby: r.lobby, r: len / 2 }); panes.push(gcPane({ x, y, n, u, hw, len, th: r.th, seed: seed % 997 + panes.length * 31, z0: .02, z1: .92, lobby: r.lobby, k: r })); }
  // ---- 明かり ----
  const lampOf = (b, x, y) => ({ lobby: x % 4 === 1 && y % 4 === 1, arcade: x % 3 === 1 && y % 4 === 1, food: x % 2 === 0 && y % 3 === 1, pool: x % 3 === 1 && y % 3 === 1, split: x % 2 === 0 && (y === 2 || y === 8) })[b.kind], lamp1 = new Uint8Array(P * P); for (const b of blocks) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (lampOf(b, x, y)) lamp1[gcI(b.x + x, b.y + y)] = 1;
  const LR = 4, pad = 5, A = P + pad * 2, aux = { MW: A, MH: A, LR, map: new Uint8Array(A * A), lightGrid: new Uint8Array(A * A), lightRadius: 4, lightPower: 1.25, ambient: .3, damp: 0 }; for (let y = 0; y < A; y++) for (let x = 0; x < A; x++) { const j = gcI(x - pad, y - pad); aux.map[y * A + x] = g[j]; aux.lightGrid[y * A + x] = lamp1[j] ? 2 : 0; } bakeLight(aux);
  const NL = P * LR, lm = new Float32Array(NL * NL), fm = new Float32Array(NL * NL), gain = { lobby: .8, arcade: .66, food: 1.02, pool: 1.05, pc: .8, bath: 1.05 };
  for (let y = 0; y < NL; y++) for (let x = 0; x < NL; x++) { let v = aux.lmap[(y + pad * LR) * A * LR + x + pad * LR]; const r = rg[gcI((x + .5) / LR, (y + .5) / LR)]; v *= gain[r] || .8; lm[y * NL + x] = fm[y * NL + x] = v; }
  // 窓から差す光。夕方の窓は、桟の影が長く伸びる
  const each = (x0, y0, x1, y1, f) => { for (let y = Math.floor(y0 * LR); y <= x1 * 0 + y1 * LR; y++) for (let x = Math.floor(x0 * LR); x <= x1 * LR; x++) f((x + .5) / LR, (y + .5) / LR, ((y % NL) + NL) % NL * NL + ((x % NL) + NL) % NL); };
  for (const q of panes) { const day = GC_SKY[q.th].in, D = q.lobby ? 6.5 : 4; each(q.x - 8, q.y - 8, q.x + 8, q.y + 8, (x, y, i) => { const v = (x - q.x) * q.n[0] + (y - q.y) * q.n[1], u = (x - q.x) * q.u[0] + (y - q.y) * q.u[1]; if (v < 0 || v > D || g[gcI(x, y)]) return; const s = u + v * .32, e = Math.min(1, Math.max(0, (q.hw + .3 - Math.abs(s)) * 2)); if (!e) return; const k = day * e * (1 - v / D) ** 1.3; lm[i] += k * .3; fm[i] += k * (q.th === 0 || q.th === 1 ? .34 + .3 * (((s * 1.23 % 1) + 1) % 1 > .3 ? 1 : 0) : .3); }); }
  for (const s of solids) if (s.k && s.k !== 'queue') { const e = .16; each(s.x0 - e, s.y0 - e, s.x1 + e, s.y1 + e, (x, y, i) => { const d = Math.hypot(Math.max(s.x0 - x, 0, x - s.x1), Math.max(s.y0 - y, 0, y - s.y1)); if (d < e) fm[i] = Math.min(fm[i], lm[i] * (.52 + .48 * d / e)); }); }
  // ---- 地図を広げる ----
  const MW = P + M * 2, map = new Uint8Array(MW * MW); for (let y = 0; y < MW; y++) for (let x = 0; x < MW; x++) map[y * MW + x] = x && y && x < MW - 1 && y < MW - 1 ? g[gcI(x - M, y - M)] : T_WALL;
  const FV = { lobby: 0, arcade: 1, food: 2, pool: 3, bath: 4, pc: 5 }, CV = { lobby: 0, arcade: 1, food: 2, pool: 3, bath: 4, pc: 4 };
  const w = createWorld({ name: 'level3999', MW, MH: MW, map, rand: R, LR: 1, lightRadius: 1, fogK: .03, eye: GC.EYE, fog: [30, 22, 38], ambient: .4, damp: 0, tex: { walls: [T.wLobby, T.wLobby, T.wLobby], floor: T.fLobby, floors: T.floors, ceil: T.ceil, light: T.lights[0], lights: T.lights, deadLight: T.ceil[0], deadLights: T.ceil }, floorVarFn: () => 0, panelFn: () => 0 });
  w.pit = new Uint8Array(MW * MW); w.faceTex = new Map(); w.lightGrid.fill(0);
  for (let y = 0; y < MW; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x, j = gcI(x - M, y - M); w.wallVar[i] = 0; if (map[i]) GC_N.forEach(([a, c], f) => { const r = rg[gcI(x + a - M, y + c - M)]; if (r && r !== 'lobby') w.faceTex.set(i * 4 + f, T.walls[r]); }); else { w.floorVar[i] = FV[rg[j]] || 0; w.ceilVar[i] = CV[rg[j]] || 0; w.pit[i] = pit[j]; w.lightGrid[i] = lamp1[j] ? 2 : 0; } }
  const LW = MW * LR, L1 = new Float32Array(LW * LW), F1 = new Float32Array(LW * LW); for (let y = 0; y < LW; y++) for (let x = 0; x < LW; x++) { const i = ((y - M * LR) % NL + NL) % NL * NL + ((x - M * LR) % NL + NL) % NL; L1[y * LW + x] = lm[i]; F1[y * LW + x] = fm[i]; }
  Object.assign(w, { LR, LW, LH: LW, lmap: L1, fmap: F1, wrapP: P, ship: true, far: 26, gloss: .42, glossBy: [1, 0, .5, .62, .5, 0].map(v => v * .42 * 255 | 0), blocks, runs, rg, objs39: objs, solids, pools, leaks: [], parts: [], panes: [], wraiths: [], beams: [], seedK: seed % 991, scr: [] });
  w.region = (x, y) => rg[gcI(x - M, y - M)]; w.blockAt = (x, y) => { const X = gcMod(x - M), Y = gcMod(y - M); return blocks[(Y / B | 0) * N + (X / B | 0)]; }; w.tintAt = (x, y) => GC_TINT[w.blockAt(x, y).kind];
  w.lampsNear = (x, y) => { const a = [], X = x | 0, Y = y | 0; for (let j = Math.max(0, Y - 3); j <= Math.min(MW - 1, Y + 3); j++) for (let i = Math.max(0, X - 3); i <= Math.min(MW - 1, X + 3); i++) if (w.lightGrid[j * MW + i] === 2) a.push([i + .5, j + .5]); return a; };
  // ---- 1 組だけの部品。いつも、カメラにいちばん近い写しの位置に置く ----
  w.lazy = objs.map(o => { const c = o.mid || [o.x, o.y], r = o.r || GC_RAD[o.kind] || .3; return { x: c[0] + M, y: c[1] + M, r, far: GC.FAR, q: [], o: Object.assign(o, { x: o.x + M, y: o.y + M }), fine: { x: c[0] + M, y: c[1] + M, r, far: 5, q: [] }, ok: false }; });
  w.sprites = objs.filter(o => GC_USE[o.kind] !== undefined).flatMap(o => (o.kind === 'booth' ? [-1, 0, 1] : [0]).map(k => { const t = k * .9, d = o.kind === 'booth' ? Math.cos(t) * 4.1 : GC_USE[o.kind], a = o.kind === 'booth' ? Math.sin(t) * 4.1 : 0; return { x: o.x + (o.n[0] * d + o.n[1] * a) * K, y: o.y + (o.n[1] * d - o.n[0] * a) * K, z: 0, w: .1, h: .1, r: 0, use: 'gcobj', o, hidden: true, noShadow: true }; }));
  for (const q of panes) { q.x += M; q.y += M; q.move(M, M); } w.glass = panes; w.poolAt = pools.map(p => ({ x: (p.x0 + p.x1) / 2 + M, y: (p.y0 + p.y1) / 2 + M, hw: (p.x1 - p.x0) / 2, hd: (p.y1 - p.y0) / 2 }));
  // ---- ぶつかる範囲。マスごとに分けておく ----
  const cell = new Map(); for (const s of solids) for (let y = Math.floor(s.y0 - .3); y <= Math.floor(s.y1 + .3); y++) for (let x = Math.floor(s.x0 - .3); x <= Math.floor(s.x1 + .3); x++) { const i = gcI(x, y); if (!cell.has(i)) cell.set(i, []); cell.get(i).push(s); }
  const nr = v => { v = gcMod(v); return v > P / 2 ? v - P : v; };
  w.blockFn = (x, y, r) => { const X = x - M, Y = y - M, S1 = cell.get(gcI(X, Y)), q = r * .62; if (S1) for (const s of S1) { if (s.round) { if (Math.hypot(nr(X - s.cx), nr(Y - s.cy)) < s.round + q) return true; continue; } if (Math.abs(nr(X - (s.x0 + s.x1) / 2)) < (s.x1 - s.x0) / 2 + q && Math.abs(nr(Y - (s.y0 + s.y1) / 2)) < (s.y1 - s.y0) / 2 + q) return true; } return false; };
  const b0 = blocks[0]; w.spawn = { x: b0.x + 7.9 + M, y: b0.y + 8.6 + M, a: -2.32 }; w.wake = { x: b0.x + 10.1 + M, y: b0.y + 6.3 + M, a: Math.PI };
  gcNear(w); gcBuild(w, 60); return w;
}
// カメラにいちばん近い写しへ動かす
function gcNear(w) {
  const P = GC.P, mv = o => [Math.round((cam.x - o.x) / P) * P, Math.round((cam.y - o.y) / P) * P];
  for (const p of w.lazy) { const [sx, sy] = mv(p); if (!sx && !sy) continue; for (const o of [p, p.fine, p.o]) { o.x += sx; o.y += sy; } for (const Q of [p.q, p.fine.q]) for (const q of Q) for (let k = 0; k < 12; k += 3) { q.P[k] += sx; q.P[k + 1] += sy; } }
  for (const o of w.sprites) if (o.o) { const [sx, sy] = mv(o); o.x += sx; o.y += sy; }
  for (const o of [...w.glass, ...w.poolAt]) { const [sx, sy] = mv(o); if (!sx && !sy) continue; o.x += sx; o.y += sy; if (o.move) o.move(sx, sy); }
}
// 近い物から組み立てて、描く一覧に入れる
function gcBuild(w, budget = 2) {
  const near = [], far = LDM ? 13 : GC.FAR; w.parts.length = 0; w.panes.length = 0; w.scr.length = 0;
  const add = (p, d) => { w.parts.push(p); if (d < 4.6 && p.fine.q.length) w.parts.push(p.fine); if (p.scr && d < 12) w.scr.push(p.scr); };
  for (const p of w.lazy) { const d = Math.hypot(p.x - cam.x, p.y - cam.y) - p.r; if (d > far) { if (p.ok && d > GC.FAR + 5) { p.ok = false; p.q = []; p.fine.q = []; p.scr = null; } continue; } if (p.ok) add(p, d); else near.push([d, p]); }
  near.sort((a, b) => a[0] - b[0]); let n = 0; for (const [d, p] of near) { if (n >= budget && d > 1.5) break; n++; const m = gcMake(w, p.o); p.q = m.q; p.fine.q = m.fine; p.scr = m.q.find(q => q.scr) || null; p.ok = true; add(p, d); }
  for (const g of w.glass) if (Math.hypot(g.x - cam.x, g.y - cam.y) < 24 && (cam.x - g.x) * g.n[0] + (cam.y - g.y) * g.n[1] > 0) w.panes.push(g);
}
