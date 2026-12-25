// ---------- Level 188（The Courtyard of Windows・窓々の中庭）の地図 ----------
// 1 枚の地図の中に、中庭（上の端）と、建物の 1〜6 階（下へ 27 行ずつ）を並べてある
// ・中庭：三方が窓の壁、南だけが各階の通路（吹き抜け）。描くのは js/render/court.js、窓の中身は w.court.wins
// ・建物の中：青と白の廊下・客室・ラウンジ・トイレ・階段・エレベーター。家具は O188 の部品
const C8 = { X0: 17, X1: 27, Y0: 1, Y1: 10, YB: 11, SH: 1.05, N: 6, HT: 6.3, WW: .46, Z0: .29, Z1: .81, MW: 45, FY: 13, FH: 27, DX: [2.5, 7.5] };
const C8S = [{ n: 12, p: .75 }, { n: 12, p: .75 }, { n: 14, p: 10 / 14 }];      // 壁ごとの窓の列（0 西 / 1 東 / 2 北）
const T_188IN = 196;                                                            // Level 0・The Hub の壁に現れる窓
const c8Id = (s, st, c) => [0, 72, 144][s] + st * C8S[s].n + c;                  // 窓の番号（全部で 228）

let T188 = null;
function l188Tex() {
  if (T188) return T188; const f1 = makeFbm(6), f2 = makeFbm(5), f3 = makeFbm(7), R = mulberry32(18800), nz = k => (R() - .5) * k, mk = f => withMip(makeTex(f)), T = T188 = {}, g3 = (v, a = 0, b = 0) => [v, v + a, v + b];
  // ---- 中庭 ----
  T.plaster = mk((x, y) => { const v = 206 + f1(x, y) * 7 + nz(9); return [v, v - 5, v - 3]; });
  T.concr = mk((x, y) => { const v = 158 + f2(x, y) * 13 + nz(12), l = x < 1 || y < 1 ? -34 : 0, h = Math.hypot((x + 32) % 64 - 32, (y + 32) % 64 - 32) < 2.2 ? -40 : 0; return [v + l + h, v - 3 + l + h, v - 2 + l + h]; });
  // 芝生に見える苔：細かい粒と、うねる濃淡
  T.moss = mk((x, y) => { const c = f3(x, y), g = Math.sin(x * 2.1 + f1(y, x) * 4) * Math.sin(y * 1.9 + f2(x, y) * 4), v = 92 + c * 15 + g * 13 + nz(34); return [v * .5, v * 1.04, v * .48]; });
  T.marble = mk((x, y) => { const X = x % 64, Y = y % 64, o = ((x >> 6) + (y >> 6)) % 2, vn = Math.abs(Math.sin((x + y * .6) * .06 + f1(x + o * 40, y) * 1.7)), v = 188 + o * 9 + f2(x, y) * 6 + nz(5) - (vn < .09 ? 34 : 0); return X < 1 || Y < 1 ? [112, 106, 104] : [v, v - 8, v - 15]; });
  T.path = mk((x, y) => { const v = 176 + f1(x, y) * 8 + nz(14), l = x % 32 < 1 || (y + (x >> 5) % 2 * 16) % 32 < 1 ? -38 : 0; return [v + l, v - 20 + l, v - 40 + l]; });
  T.deck = mk((x, y) => { const p = y >> 4, e = y % 16 < 1 || (x + p * 47) % 128 < 1, v = 128 + (p * 37 % 5) * 7 + Math.sin(x * .1 + Math.sin(y * .7 + p) * 2 + p * 9) * 9 + nz(9); return e ? [46, 34, 26] : [v, v * .72, v * .5]; });
  // ---- 建物の中：青と白 ----
  T.wall = mk((x, y) => { const v = 214 + f1(x, y) * 3 + nz(4); if (y > 121) return [70, 92, 128]; if (y > 78 && y < 82) return [84, 116, 164]; return y >= 82 ? [v - 78, v - 48, v - 10] : [v - 4, v, v + 5]; });
  T.wallR = mk((x, y) => { const v = 208 + nz(4), s = (x >> 4) % 2 ? 6 : 0; return y > 121 ? [120, 136, 160] : [v - 14 - s, v - 5 - s, v + 9 - s]; });
  T.tileW = mk((x, y) => x % 16 < 1 || y % 16 < 1 ? [150, 160, 170] : g3(214 + nz(5), 3, 6).map(v => y > 78 && y < 94 ? v * .62 + 20 : v));
  T.floor = mk((x, y) => { const v = 118 + f2(x, y) * 5 + nz(12), b = (x + y) % 64 < 2 ? 12 : 0; return [v * .62 + b, v * .8 + b, v * 1.08 + b]; });
  // 床に残った血のあと：たまり・引きずった筋・しずく（色は core/blood.js が塗る）
  { const M = new Float32Array(TS * TS), dr = Array.from({ length: 34 }, () => [R() * 6.283, 20 + R() * 40, .8 + R() * 2.6]); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const X = x - 56, Y = y - 66, d = Math.hypot(X, Y * 1.25), e = 24 + f1(x, y) * 9 + f2(x, y) * 6; let m = Math.max(0, Math.min(1, (e - d) / 3)) * (.86 + f3(x, y) * .05) * (d > e - 6 ? 1 : .88); const s = x > 60 && x < 122 ? Math.max(0, Math.min(1, (9 - Math.abs(Y - 5 - Math.sin(x * .06) * 4) + f1(x, y * 3) * 3) / 4)) * (1 - (x - 60) / 62) * (.45 + .4 * Math.max(0, Math.sin(y * 1.1 + f2(y, x)))) : 0; m = Math.max(m, s); for (const [a, r, w] of dr) m = Math.max(m, Math.min(.85, Math.max(0, w - Math.hypot(X - Math.cos(a) * r, Y - Math.sin(a) * r * .9)))); M[y * TS + x] = Math.max(0, Math.min(.94, m)); } T.floorB = bloodTex(T.floor, M, 2, .6); }
  T.floorR = mk((x, y) => { const v = 128 + f1(x, y) * 8 + nz(20); return [v * .66, v * .78, v * .98]; });
  T.tileF = mk((x, y) => { const X = x >> 5, Y = y >> 5; return x % 32 < 1 || y % 32 < 1 ? [110, 118, 126] : (X + Y) % 2 ? g3(196 + nz(6), 3, 6) : [120 + nz(6), 146, 182]; });
  T.ceil = mk((x, y) => { const v = 196 + nz(7); return x < 1 || y < 1 ? [130, 134, 140] : [v - 3, v, v + 3]; });
  T.light = mk((x, y) => { const d = Math.hypot(x - 64, y - 64); return d < 25 ? [255, 255, 255] : d < 29 ? [120, 126, 136] : [192, 196, 200].map(v => v + nz(6)); });
  T.fwall = mk(() => [240, 240, 240]);
  // ---- 窓の向こうに見える、奥の壁 ----
  const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, back = (bg, f) => esCv(bg, g => f(g));
  T.bRoom = back([222, 216, 204], g => { box(g, 0, 104, 128, 24, '#8fa6c6'); box(g, 14, 30, 34, 98, '#5b7fb4'); box(g, 18, 34, 26, 94, '#6e92c4'); box(g, 40, 80, 3, 7, '#e8e8ec'); box(g, 72, 34, 40, 28, '#e9edf2'); box(g, 75, 37, 34, 22, '#7fa0c8'); box(g, 75, 50, 34, 9, '#c8d4c0'); });
  T.bHall = back([200, 208, 220], g => { box(g, 0, 98, 128, 30, '#86a0c4'); box(g, 44, 26, 40, 102, '#2c3548'); box(g, 50, 32, 28, 96, '#46556f'); box(g, 58, 40, 12, 5, '#dfe8ff'); });
  T.bOff = back([190, 190, 184], g => { for (let k = 0; k < 3; k++) { box(g, 8 + k * 40, 60, 34, 68, '#9a9a94'); box(g, 13 + k * 40, 46, 20, 15, '#23282c'); } });
  T.bHot = back([120, 52, 44], g => { box(g, 0, 92, 128, 36, '#4e2a1a'); box(g, 36, 28, 56, 34, '#a8823e'); box(g, 40, 32, 48, 26, '#2c4a44'); g.fillStyle = '#ffd99a'; g.beginPath(); g.arc(16, 44, 8, 0, 7); g.arc(112, 44, 8, 0, 7); g.fill(); });
  T.bPark = back([236, 206, 84], g => { ['#e0452e', '#3f86d8', '#56b35a', '#f08ab8', '#8a5cc8'].forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.ellipse(14 + k * 25, 44 + (k % 2) * 16, 10, 13, 0, 0, 7); g.fill(); box(g, 13 + k * 25, 57 + (k % 2) * 16, 1, 40, '#555'); }); box(g, 0, 100, 128, 6, '#e0452e'); });
  const nzt = (a, b, c, k, f = f1) => mk((x, y) => { const q = f(x, y) * k + nz(k); return [a + q, b + q, c + q]; });
  T.yel = mk((x, y) => { const v = (x % 16 < 8 ? 6 : 0) + f1(x, y) * 7 + nz(9); return [202 + v, 180 + v, 98 + v]; }); T.yelF = nzt(150, 128, 74, 14); T.gray = nzt(142, 142, 138, 12, f2); T.grayF = nzt(104, 104, 102, 14, f3); T.white = nzt(214, 214, 208, 4); T.offF = nzt(98, 104, 112, 12); T.red = mk((x, y) => { const v = (x + Math.sin(y * .1) * 5 | 0) % 21 < 10 ? 10 : 0; return [128 + v + nz(8), 52 + v * .5, 44 + v * .4]; }); T.redF = nzt(98, 34, 34, 14);
  T.pool = mk((x, y) => x % 16 < 1 || y % 16 < 1 ? [168, 178, 180] : g3(222 + nz(6), 5, 6)); T.poolF = mk((x, y) => { const c = Math.sin(x * .2 + f1(x, y) * 3) * Math.sin(y * .2 + f2(x, y) * 3); return [70 + c * 26, 176 + c * 34, 192 + c * 34]; }); T.tun = nzt(160, 118, 66, 10, f2); T.tunF = nzt(74, 66, 60, 12, f3); T.pty = mk((x, y) => (x >> 4) % 2 ? [240, 214, 100] : [238, 180, 70]); T.black = nzt(20, 20, 22, 5);
  // ---- 家具 ----
  T.plain = nzt(203, 203, 203, 4); T.cloth = mk((x, y) => g3(198 + ((x + y) % 3) * 4 + nz(16))); T.wood = mk((x, y) => { const v = 190 + Math.sin(y * .5 + Math.sin(x * .05) * 5 + f1(x, y) * 3) * 13 + nz(8); return [v, v * .97, v * .92]; }); T.steel = mk((x, y) => g3(200 + Math.sin(x * 1.7) * 5 + nz(7)));
  const sign = (bg, fg, tx, sz) => esCv(bg, g => { g.fillStyle = fg; g.font = `bold ${sz}px "Yu Gothic UI",sans-serif`; tx.forEach((s, i) => g.fillText(s, 64, 64 + (i - (tx.length - 1) / 2) * sz * 1.25)); });
  T.s = { court: sign([52, 92, 158], '#fff', ['中庭'], 40), wc: sign([52, 92, 158], '#fff', ['お手洗い'], 27), up: sign([52, 92, 158], '#fff', ['階段'], 40), lift: sign([52, 92, 158], '#fff', ['エレベーター'], 20) }; T.fl = [1, 2, 3, 4, 5, 6].map(k => sign([236, 240, 246], '#34598f', [k + 'F'], 58));
  T.vend = esCv([236, 242, 248], g => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { box(g, 9 + i * 19, 12 + j * 38, 13, 25, ['#3f74b8', '#e8e2d0', '#7a4a2c', '#5fa8a0', '#d8dde4', '#294a7c'][(i * 5 + j * 2) % 6]); box(g, 9 + i * 19, 41 + j * 38, 13, 4, '#9ab'); } });
  T.panel = esCv([40, 46, 56], g => { for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { box(g, 14 + i * 54, 14 + j * 36, 46, 26, '#c8d6ea'); box(g, 20 + i * 54, 20 + j * 36, 16, 14, '#5a3a24'); } });
  // Level 0・The Hub に現れる窓（壁紙はそのまま、窓だけが別の場所の光）
  const win = base => withMip(canvasTex(base, g => { box(g, 30, 36, 68, 64, '#d9d4d2'); box(g, 34, 40, 60, 56, '#1d1928'); const q = g.createLinearGradient(0, 40, 0, 96); q.addColorStop(0, '#4d465e'); q.addColorStop(1, '#6b6280'); g.fillStyle = q; g.fillRect(35, 41, 58, 54); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) box(g, 39 + i * 9, 44 + j * 10, 5, 6, (i * 7 + j * 5) % 5 === 0 ? '#ffd98a' : (i + j * 3) % 4 === 1 ? '#a9c2e6' : '#241f30'); box(g, 35, 84, 58, 11, '#23402a'); box(g, 60, 84, 9, 11, '#a08f7a'); box(g, 27, 99, 74, 5, '#e6e2de'); box(g, 34, 40, 9, 56, 'rgba(196,186,206,.75)'); box(g, 85, 40, 9, 56, 'rgba(196,186,206,.75)'); }));
  T.in0 = win(yellowWalls[0]); T.inH = win(HUB_TEX.walls[0].near);
  return T;
}
// 窓の向こうの景色。[壁, 床, 天井, 奥の壁, 奥行き, 光の色, 寝台を置くか]。sky：屋外
const TH188 = () => { const T = l188Tex(), W1 = [1.12, .88, .58], C1 = [.78, .92, 1.1]; return [
  { w: T.white, f: T.floorR, c: T.white, b: T.bRoom, D: .95, l: W1, bed: 1 }, { w: T.wall, f: T.floor, c: T.ceil, b: T.bHall, D: 2.6, l: C1 }, { w: T.white, f: T.floor, c: T.white, b: T.bRoom, D: 1.3, l: [1, .93, .78], bed: 1 },
  { to: 'Level 0', w: T.yel, f: T.yelF, c: T.white, b: T.yel, D: 3.4, l: [1.1, 1, .66], tx: '黄色い壁紙と、湿った絨毯' }, { to: 'The Hub', w: T.tun, f: T.tunF, c: T.tun, b: T.black, D: 5, l: [1.15, .74, .36], tx: 'オレンジ色の灯りのトンネル' },
  { to: 'Level 1', w: T.gray, f: T.grayF, c: T.gray, b: T.gray, D: 3.2, l: [.86, .9, .92], tx: 'コンクリートの倉庫' }, { to: 'Level 4', w: T.white, f: T.offF, c: T.white, b: T.bOff, D: 2.2, l: [.94, 1, 1.02], tx: '空っぽの事務所' }, { to: 'Level 5', w: T.red, f: T.redF, c: T.ceil, b: T.bHot, D: 2, l: [1.15, .8, .5], tx: '古いホテルの広間' },
  { to: 'Level 37', w: T.pool, f: T.poolF, c: T.pool, b: T.pool, D: 3.2, l: [.96, 1.12, 1.14], tx: '白いタイルと、青い水' }, { to: 'Level 10', sky: 1, w: T.yelF, f: T.yelF, c: T.ceil, b: T.yelF, D: 40, l: [1, .98, .86], tx: '霧の麦畑' }, { to: 'Level Fun', w: T.pty, f: T.redF, c: T.pty, b: T.bPark, D: 2, l: [1.3, 1.1, .7], tx: '風船と、紙吹雪', fun: 1 }]; };

// ================= 部品（m1Make と同じ道具で組み立てる。a：横 / d：壁から離れる向き / z：高さ） =================
const K8 = { blu: [62, 100, 166], pale: [150, 178, 214], wht: [212, 216, 222], wod: [150, 100, 60], wdk: [104, 66, 40], stl: [176, 182, 190], drk: [50, 56, 66], cre: [226, 222, 212], gold: [190, 160, 96] };
const O188 = {
  // 木目の扉（開かない）
  wdoor(C) { const { b, f, F, P, T } = C, W = .34; for (const e of [-1, 1]) b(e * W, 0, 0, e * (W + .05), .035, .87, T.plain, K8.wht); b(-W - .05, 0, .87, W + .05, .035, .92, T.plain, K8.wht); b(-W, 0, .005, W, .018, .87, T.wood, K8.wod); for (const [z0, z1] of [[.08, .38], [.46, .8]]) for (const x of [-.27, .03]) f(x, .018, z0, x + .24, .025, z1, T.wood, K8.wdk); F.lathe(P(W - .06, .018, .42), C.v3, [[.02, 0], [.02, .004], [.007, .006], [.007, .02], [.017, .026], [.015, .04], [0, .043]], T.steel, K8.gold, 10); },
  // 中庭の通路へ出る、青い両開きの扉
  cdoor(C) { const { b, f, F, P, T, face } = C; for (const e of [-1, 1]) { b(e * .42, 0, 0, e * .47, .04, .87, T.steel, K8.stl); b(e * .005, 0, .005, e * .42, .02, .85, T.plain, K8.blu); b(e * .12, .02, .4, e * .32, .024, .74, T.steel, K8.stl); f(e * .135, .024, .415, e * .305, .026, .725, T.plain, [70, 64, 92]); F.tube([P(e * .05, .02, .34), P(e * .05, .05, .34), P(e * .05, .05, .52), P(e * .05, .02, .52)], .008, T.steel, K8.stl, 6, .015); } b(-.47, 0, .85, .47, .04, .9, T.steel, K8.stl); b(-.2, 0, .905, .2, .03, .99, T.plain, K8.blu); face(-.19, .19, .031, .91, .985, T.s.court, [1.1, 1.15, 1.2], .3, .7); },
  lift(C) { const { b, f, F, P, T, face } = C; for (const e of [-1, 1]) { b(e * .36, 0, 0, e * .42, .04, .9, T.steel, K8.stl); b(e * .003, 0, .005, e * .36, .015, .85, T.steel, K8.pale); f(e * .02, .015, .06, e * .34, .018, .8, T.steel, K8.stl); } b(-.42, 0, .85, .42, .04, .9, T.steel, K8.stl); b(-.15, 0, .91, .15, .03, .99, T.plain, K8.drk); face(-.07, .07, .031, .915, .985, T.fl[C.o.f], [1.2, 1.3, 1.45], .2, .8); b(.44, 0, .38, .49, .012, .5, T.steel, K8.stl); F.lathe(P(.465, .012, .44), C.v3, [[.014, 0], [.014, .005], [0, .006]], T.plain, K8.wht, 10, [1.2, 1.5, 2]); },
  sign(C) { const { b, face, T, o } = C; b(-.24, 0, .66, .24, .015, .86, T.plain, K8.blu); face(-.23, .23, .016, .67, .85, T.s[o.t], [.95, .98, 1.02], .28, .72); },
  bed(C) {     // 頭は壁側。毛布は、めくれている
    const { b, f, B, P, T, H } = C; b(-.36, .02, .04, .36, .78, .11, T.wood, K8.wod); b(-.38, 0, .04, .38, .03, .42, T.wood, K8.wdk); b(-.35, .03, .11, .35, .77, .19, T.cloth, K8.wht); for (const e of [-1, 1]) for (const d of [.05, .73]) b(e * .3, d, 0, e * .35, d + .04, .04, T.wood, K8.wdk);
    for (const e of [-.17, .17]) B.lathe(P(e, .13, .205), C.w3(1, 0), [[0, -.13], [.035, -.12], [.05, -.05], [.05, .05], [.035, .12], [0, .13]], T.cloth, K8.wht, 10);
    b(-.375, .27, .1, .375, .8, .215, T.cloth, K8.blu); b(-.378, .24, .12, .378, .34, .23, T.cloth, K8.pale); },
  desk(C) { const { b, f, B, F, P, T } = C; b(-.36, 0, .235, .36, .3, .255, T.wood, K8.wod); for (const e of [-1, 1]) b(e * .34, .01, 0, e * .36, .29, .235, T.wood, K8.wdk); b(.08, .02, .14, .34, .28, .235, T.wood, K8.wdk); f(.17, .28, .18, .25, .29, .195, T.steel, K8.stl); B.lathe(P(-.24, .12, .255), [0, 0, 1], [[.05, 0], [.05, .01], [.01, .016], [.01, .11]], T.steel, K8.stl, 10); B.lathe(P(-.24, .12, .355), [0, 0, 1], [[.085, 0], [.05, .1]], T.cloth, K8.cre, 12, [1.45, 1.3, .95]); f(-.05, .1, .255, .1, .24, .262, T.plain, K8.wht);
    b(-.13, .33, .13, .13, .57, .15, T.cloth, K8.blu); b(-.13, .55, .15, .13, .575, .33, T.cloth, K8.blu); for (const x of [-.11, .11]) for (const d of [.35, .555]) B.tube([P(x, d, 0), P(x, d, .13)], .009, T.steel, K8.stl, 5); },
  sofa(C) { const { b, B, P, T, o } = C, c = K8.blu, l = c.map(v => v * 1.25); b(-.62, .06, .04, .62, .4, .13, T.cloth, c); for (const e of [-1, 1]) { b(e * .64, .04, .03, e * .55, .4, .21, T.cloth, c); b(e * .01, .13, .13, e * .545, .39, .17, T.cloth, l); b(e * .015, .1, .17, e * .54, .15, .31, T.cloth, l); } b(-.64, .02, .04, .64, .11, .31, T.cloth, c); for (const a of [-.57, .57]) for (const d of [.07, .36]) B.lathe(P(a, d, 0), [0, 0, 1], [[.012, 0], [.018, .04]], T.steel, K8.stl, 6);
    if (o.bl) { b(.12, .1, .17, .5, .405, .185, T.cloth, K8.cre); b(.12, .39, .06, .5, .412, .185, T.cloth, K8.cre); b(.12, .02, .305, .5, .16, .322, T.cloth, K8.cre); for (const x of [.18, .42]) b(x, .405, .061, x + .03, .4135, .18, T.cloth, K8.pale); } },
  table(C) { const { B, P, T } = C, U = [0, 0, 1]; B.lathe(P(0, 0, .15), U, [[0, -.012], [.24, -.012], [.25, 0], [.24, .01], [0, .0101]], T.plain, K8.wht, 20); B.lathe(P(0, 0, 0), U, [[.13, 0], [.13, .01], [.02, .025], [.02, .14]], T.steel, K8.stl, 12); B.lathe(P(.08, .05, .16), U, [[.022, 0], [.026, .04], [.021, .04], [.019, .01], [0, .01]], T.plain, K8.blu, 10); C.b(-.14, -.1, .16, -.02, .06, .168, T.plain, K8.pale); },
  // ラウンジの台：コーヒーマシンと紙コップ
  coffee(C) { const { b, f, B, F, P, T, face } = C; b(-.48, 0, 0, .48, .24, .29, T.plain, K8.wht); for (const x of [-.46, -.14, .18]) f(x, .24, .03, x + .28, .247, .26, T.plain, K8.pale); b(-.49, 0, .29, .49, .26, .31, T.wood, K8.wod);
    b(-.3, .03, .31, -.02, .2, .58, T.plain, K8.drk); b(-.3, .03, .31, -.02, .24, .335, T.steel, K8.stl); b(-.3, .2, .46, -.02, .235, .58, T.plain, K8.drk); face(-.28, -.1, .2355, .475, .57, T.panel, [1.05, 1.1, 1.2]); for (const x of [-.21, -.11]) F.lathe(P(x, .215, .46), [0, 0, -1], [[.012, 0], [.007, .03], [0, .031]], T.steel, K8.stl, 8); B.lathe(P(-.16, .215, .336), [0, 0, 1], [[.018, 0], [.025, .055], [.021, .055], [.018, .012], [0, .012]], T.plain, K8.wht, 10);
    for (const [x, n] of [[.08, 7], [.16, 5], [.24, 6]]) B.lathe(P(x, .12, .31), [0, 0, 1], [[.019, 0], [.026, .05 + n * .01], [.02, .05 + n * .01], [0, .04 + n * .01]], T.plain, K8.wht, 10); b(.32, .06, .31, .44, .18, .36, T.wood, K8.wdk); },
  vend(C) { const { b, f, T, face } = C; b(-.22, 0, .01, .22, .26, .72, T.plain, K8.blu); b(-.2, .26, .22, .2, .268, .69, T.plain, K8.drk); face(-.19, .19, .2685, .25, .68, T.vend, [1.15, 1.2, 1.25]); f(-.15, .26, .06, .15, .267, .15, T.plain, K8.drk); f(.05, .268, .19, .17, .274, .225, T.steel, K8.stl); b(-.2, .02, 0, .2, .24, .01, T.plain, K8.drk); },
  stall(C) { const { b, f, B, F, P, T } = C, U = [0, 0, 1]; for (const a of [-.48, .48]) b(a - .01, 0, .05, a + .01, .62, .72, T.plain, K8.pale); b(.1, .6, .05, .47, .62, .72, T.plain, K8.pale); B.lathe(P(0, .24, 0), U, [[.08, 0], [.07, .05], [.115, .12], [.12, .14], [.09, .142], [.06, .1], [0, .09]], T.plain, K8.wht, 14); b(-.11, .02, .13, .11, .1, .3, T.plain, K8.wht); b(-.115, .015, .3, .115, .105, .312, T.plain, K8.wht); F.lathe(P(.42, .3, .24), C.w3(-1, 0), [[.03, 0], [.03, .05], [0, .051]], T.plain, K8.wht, 10); },
  sinks(C) { const { b, f, B, F, P, T } = C, U = [0, 0, 1]; b(-.45, 0, .23, .45, .2, .27, T.plain, K8.wht); for (const a of [-.22, .22]) { B.lathe(P(a, .1, .262), U, [[.085, .01], [.08, .012], [.05, -.02], [0, -.03]], T.plain, K8.pale, 14); F.tube([P(a, .02, .27), P(a, .02, .34), P(a, .09, .34), P(a, .09, .32)], .008, T.steel, K8.stl, 6, .02); } b(-.45, 0, .42, .45, .012, .78, T.steel, K8.stl); f(-.43, .012, .435, .43, .014, .765, T.plain, [136, 156, 172]); },
  plant(C) { M1O.plant(C); },
  // 階段：左が上り、右が下り。o.up / o.dn：その向きの段があるか
  stairs(C) {
    const { b, f, B, P, T, o } = C, n = 8, L = 1.9, s = L / n;
    if (o.up) { for (let k = 0; k < n; k++) { b(-1 + .02, .05 + k * s, k * .125, -.04, .05 + (k + 1) * s + .004, (k + 1) * .125, T.plain, K8.wht); f(-.98, .045 + k * s, (k + 1) * .125 - .014, -.04, .075 + k * s, (k + 1) * .125 + .003, T.plain, K8.blu); } }
    if (o.dn) { for (let k = 0; k < n; k++) { const z = -(k + 1) * .125; b(.04, .05 + k * s, z - .125, .98, .05 + (k + 1) * s + .004, z, T.plain, K8.wht); f(.04, .05 + (k + 1) * s - .03, z - .016, .98, .05 + (k + 1) * s + .002, z + .003, T.plain, K8.blu); }
      const w = (p, q, n) => B.quad([P(...p, 0), P(...q, 0), P(...q, -1.2), P(...p, -1.2)], [0, 0, 1.9, 0, 1.9, .9, 0, .9], n, T.wall, K8.wht); w([.0, .0], [.0, 2], C.w3(1, 0)); w([1, 2], [1, 0], C.w3(-1, 0)); w([0, 1.999], [1, 1.999], C.w3(0, -1)); }
    b(-.025, .02, o.dn ? -1.2 : 0, .025, 1.98, .06, T.plain, K8.wht); for (let k = 0; k < 5; k++) B.tube([P(0, .08 + k * .46, .06), P(0, .08 + k * .46, .3 + (o.up ? Math.min(.68, k * .19) : 0))], .008, T.steel, K8.stl, 5); B.tube(o.up ? [P(0, .06, .3), P(0, 1.55, .97)] : [P(0, .06, .3), P(0, 1.95, .3)], .017, T.wood, K8.wod, 7);
  },
  // 床に散らばった、薄い刃（黒い人影に反応した者のあと）
  blades(C) { const { F, P, T, H } = C; for (let k = 0; k < 26; k++) { const a = H(k) * 6.283, r = .06 + H(k, 1) * .32, x = Math.cos(a) * r, y = Math.sin(a) * r, t = H(k, 2) * 6.283, L = .014 + H(k, 3) * .022, W = .0065, c = Math.cos(t), s = Math.sin(t), z = .006 + k * .0007, up = H(k, 4) < .3 ? .014 : 0, p = (u, v, q) => P(x + c * u - s * v, y + s * u + c * v, z + q); F.quad([p(-L, -W, 0), p(L, -W, up), p(L * .72, W, up), p(-L, W, 0)], [0, 0, .5, 0, .45, .2, 0, .2], [0, 0, 1], T.steel, K8.stl, null, H(k, 5) < .3 ? [1.15, 1.2, 1.25] : null); } },
  // ---- 中庭の物 ----
  bench(C) { const { b, B, P, T } = C; for (let k = 0; k < 3; k++) b(-.42, .02 + k * .085, .14, .42, .09 + k * .085, .16, T.wood, K8.wod); for (const a of [-.34, .34]) b(a - .02, .03, 0, a + .02, .26, .14, T.steel, K8.drk); for (const z of [.22, .29]) b(-.42, 0, z, .42, .018, z + .05, T.wood, K8.wod); for (const a of [-.34, .34]) b(a - .015, -.012, .1, a + .015, .004, .34, T.steel, K8.drk); },
  tset(C) { const { b, B, P, T } = C, U = [0, 0, 1]; B.lathe(P(0, 0, .235), U, [[0, -.01], [.23, -.01], [.235, 0], [.23, .01], [0, .0101]], T.plain, K8.wht, 18); B.tube([P(0, 0, 0), P(0, 0, .23)], .016, T.steel, K8.stl, 8); B.lathe(P(0, 0, 0), U, [[.12, 0], [.12, .01], [.02, .02]], T.steel, K8.stl, 12); for (const [x, y, e] of [[-.4, .05, -1], [.38, -.08, 1]]) { b(x - .1, y - .1, .125, x + .1, y + .1, .14, T.wood, K8.wod); b(x + e * .09, y - .1, .14, x + e * .105, y + .1, .31, T.wood, K8.wod); for (const p of [-.085, .085]) for (const q of [-.085, .085]) B.tube([P(x + p, y + q, 0), P(x + p, y + q, .125)], .008, T.steel, K8.drk, 5); } },
  // 壁を伝う水の管。o.h：横に渡る高さ（m：窓の並びの継ぎ目を通す）
  pipe(C) { const { B, F, P, T, o } = C, d = .07, c = [168, 164, 176]; for (const e of o.xs) { B.tube([P(e, d, .02), P(e, d, C8.HT)], .036, T.steel, c, 9); for (let k = 0; k < 6; k++) { l2Collar(F, T.steel, c, P(e, d, .02 + k * C8.SH + .06), [0, 0, 1], .036, .02); C.b(e - .055, 0, k * C8.SH + .93, e + .055, .05, k * C8.SH + .955, T.steel, K8.drk); } } for (const [a, b2, z] of o.run) B.tube([P(a, d, z), P(b2, d, z)], .028, T.steel, c, 8);
    const e = o.xs[0]; F.tube([P(e, d, .36), P(e, d + .09, .36), P(e, d + .09, .32)], .015, T.steel, K8.gold, 6, .02); F.lathe(P(e, d + .045, .376), [0, 0, 1], [[.006, 0], [.006, .018], [.026, .02], [.026, .028], [0, .03]], T.steel, [180, 70, 60], 8); C.f(e - .1, d, 0, e + .1, d + .2, .012, T.steel, K8.drk); },
  // ゴンドラを吊る、天井のレール
  rail(C) { const { b, T } = C, l = (C8.X1 - C8.X0) / 2; for (const d of [.18, .5]) b(-l + .05, d - .025, C8.HT - .1, l - .05, d + .025, C8.HT - .02, T.steel, K8.stl); for (let k = -4; k <= 4; k++) b(k * 1.1 - .02, .1, C8.HT - .06, k * 1.1 + .02, .58, C8.HT, T.steel, K8.drk); },
};
const S188 = { bed: [.38, 0, .8], desk: [.36, 0, .56], sofa: [.64, 0, .4], table: [.25, -.25, .25], coffee: [.49, 0, .26], vend: [.22, 0, .27], stall: [.5, 0, .62], sinks: [.45, 0, .2], plant: [.14, .1, .38], bench: [.44, 0, .28], tset: [.5, -.24, .24] };
function l188Make(w, o) {
  const T = l188Tex(), base = o.court ? (p, n) => 1.02 + .2 * n[2] + .2 * n[1] + (p[2] < .05 && n[2] < .5 ? -.12 : 0) : (p, n) => { const s = sampleL(w, w.lmap, Math.max(.1, Math.min(w.MW - .1, p[0] + n[0] * .1)), Math.max(.1, Math.min(w.MH - .1, p[1] + n[1] * .1))); return s * 1.2 * (.84 + .15 * n[2] + .05 * n[0]) * (p[2] < 0 ? Math.max(.12, 1 + p[2] * .95) : p[2] < .1 && n[2] < .5 ? .76 + p[2] * 2.4 : 1); };
  const kit = () => l2Kit(w, [], base), B = kit(), F = kit(), n = o.n || [0, 1], P = (a, d, z) => [o.x + n[0] * d - n[1] * a, o.y + n[1] * d + n[0] * a, z], bx = K => (a, d, z, a2, d2, z2, t, c) => K.box(P(a, d, z), P(a2, d2, z2), t, c);
  const C = { w, o, T: { ...T, leaf: m1Tex().leaf }, B, F, P, n, v3: [n[0], n[1], 0], w3: (a, d) => [n[0] * d - n[1] * a, n[1] * d + n[0] * a, 0], H: (a, b = 0) => l2Hash(o.id * 1.31 + a * 7.31, w.seedK, b), b: bx(B), f: bx(F), face: (a, a2, d, z, z2, t, e, v0 = 0, v1 = .999) => B.quad([P(a2, d, z2), P(a, d, z2), P(a, d, z), P(a2, d, z)], [0, v0, .999, v0, .999, v1, 0, v1], [n[0], n[1], 0], t, K8.wht, null, e) };
  O188[o.kind](C, o); if (o.court) for (const q of [...B.Q, ...F.Q]) { q.cr *= .86; q.cg *= .8; q.cb *= .92; } return { q: B.Q, fine: F.Q };
}

// ================= 地形 =================
function buildLevel188(seed, from) {
  const T = l188Tex(), R = mulberry32(seed), ri = n => R() * n | 0, { X0, X1, Y0, Y1, MW, FY, FH } = C8, MH = FY + FH * 6, n = MW * MH, map = new Uint8Array(n).fill(T_WALL), kind = new Int8Array(n).fill(-1), at = (x, y) => y * MW + x, mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const objs = [], acts = new Map(), rooms = [], floors = [], pit = new Uint8Array(n), cmask = new Uint8Array(n).fill(1), lamps = new Map(); let id = 0;
  const put = (kind, x, y, nv, o = {}) => { const q = { kind, x, y, n: nv, id: ++id, ...o }; objs.push(q); return q; }, open = (x, y, k) => { map[at(x, y)] = 0; kind[at(x, y)] = k; };
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x < X1; x++) open(x, y, 9);
  // ---- 建物の各階：3 本の横の廊下と 5 本の縦の廊下。間に、部屋・ラウンジ・開かない扉を並べる ----
  const xs = [2, 12, 22, 32, 42], ys = [4, 13, 22];
  for (let f = 0; f < 6; f++) {
    const oy = FY + f * FH, F = { f, oy, rooms: [], stairs: [], lifts: [] }; floors.push(F); for (const y of ys) for (let x = 1; x < MW - 1; x++) open(x, oy + y, 0); for (const x of xs) for (let y = 4; y <= 22; y++) open(x, oy + y, 0);
    for (let y = 1; y < 4; y++) open(22, oy + y, 0); const g = put('cdoor', 22.5, oy + 1, [0, 1]); F.gate = { x: 22.5, y: oy + 1.75, a: Math.PI / 2 }; acts.set(at(22, oy) * 4 + 3, { k: 'gate', f });
    // 廊下のどちら側か：[扉の行, 部屋の最初の行, 奥行き, 奥の向き]
    const strips = []; for (let c = 0; c < 4; c++) for (const [dr, r0, dp, d] of [[3, 2, 2, -1], [5, 6, 3, 1], [12, 11, 2, -1], [14, 15, 3, 1], [21, 20, 2, -1], [23, 24, 2, 1]]) strips.push({ x: xs[c] + 2, dr: oy + dr, r0: oy + r0, dp, d });
    mix(strips); const plan = ['stair', 'lift', 'stair', 'lounge', 'lounge', 'wc', 'lift', 'lounge', 'wc', ...Array(9).fill('rooms')];
    strips.forEach((s, i) => {
      const k = plan[i] || 'solid', nv = [0, -s.d], back = s.r0 + s.d * (s.dp - 1), by = s.d > 0 ? back + 1 : back, dy = s.d > 0 ? s.dr : s.dr + 1, fc = s.d > 0 ? 2 : 3, wood = x => { put('wdoor', x + .5, dy, nv); acts.set(at(x, s.dr) * 4 + fc, { k: 'wood' }); };
      const carve = (x0, x1, kd) => { for (let q = 0; q < s.dp; q++) for (let x = x0; x <= x1; x++) open(x, s.r0 + s.d * q, kd); }, cy = s.r0 + s.d * (s.dp - 1) / 2 + .5;
      if (k === 'solid') { for (const x of R() < .5 ? [1, 5] : [0, 3, 6]) wood(s.x + x); return; }
      if (k === 'lift') { for (const x of [2, 4]) { put('lift', s.x + x + .5, dy, nv, { f }); acts.set(at(s.x + x, s.dr) * 4 + fc, { k: 'lift', f }); F.lifts.push({ x: s.x + x + .5, y: dy - s.d * .7, a: Math.atan2(-s.d, 0) }); } put('sign', s.x + 3.5, dy, nv, { t: 'lift' }); wood(s.x); return; }
      if (k === 'stair') { // 左右の向きは、廊下から見て決める（a が＋の側が下り）
        const cx = s.x + 3, rt = nv[1] > 0 ? 1 : 0, cu = cx + (rt ? 0 : 1), cd = cx + (rt ? 1 : 0); for (const x of [cx, cx + 1]) { open(x, s.dr, 4); for (let q = 0; q < 2; q++) open(x, s.r0 + s.d * q, 4); } const up = f < 5, dn = f > 0;
        for (let q = 0; q < 2; q++) { if (dn) pit[at(cd, s.r0 + s.d * q)] = 1; if (up && q) cmask[at(cu, s.r0 + s.d * q)] = 0; }
        put('stairs', cx + 1, s.d > 0 ? s.r0 : s.r0 + 1, [0, s.d], { up, dn, r: 2 }); lamps.set(at(cx, s.dr), 1); put('sign', cx - .5, dy, nv, { t: 'up' }); F.stairs.push({ x: cx + 1, y: s.dr + .5, a: Math.atan2(-s.d, 0), up: cu, dn: cd, ys: [s.r0, s.r0 + s.d], has: [up, dn] }); wood(s.x); return; }
      if (k === 'lounge') {
        carve(s.x, s.x + 6, 2); for (const x of [2, 3, 4]) open(s.x + x, s.dr, 2); lamps.set(at(s.x + 1, s.r0), 1); lamps.set(at(s.x + 5, s.r0), 1); const o = [0, 1, 2, 3].map(q => s.x + .5 + q * 2), flip = R() < .5, X = q => flip ? s.x + 7 - q : s.x + q;
        put('coffee', X(1), by, nv, { use: 1 }); put('vend', X(2.1), by, nv, { use: 1 }); const S = put('sofa', X(4.6), by, nv, { use: 1, bl: true }); put('table', X(4.6), by + nv[1] * .85, nv); if (s.dp > 2) put('sofa', X(6.99), s.r0 + s.d * 1 + .5, [flip ? 1 : -1, 0], { use: 1 }); put('plant', X(6.6), by, nv); return; }
      if (k === 'wc') { carve(s.x + 2, s.x + 4, 3); open(s.x + 3, s.dr, 3); lamps.set(at(s.x + 3, s.r0), 1); for (const x of [2.5, 3.5]) put('stall', s.x + x, by, nv); put('sinks', s.x + 5, s.r0 + .5, [-1, 0], { use: 1 }); put('sign', s.x + 2.4, dy, nv, { t: 'wc' }); wood(s.x + 6); return; }
      for (const x0 of [s.x, s.x + 4]) {
        if (R() < .22) { wood(x0 + 1); continue; } carve(x0, x0 + 2, 1); open(x0 + 1, s.dr, 1); lamps.set(at(x0 + 1, s.r0), 1); const m = R() < .5 ? 0 : 1; put('bed', x0 + (m ? 2.55 : .45), by, nv, { use: 1 }); put('desk', x0 + (m ? .6 : 2.4), by, nv, { use: 1 }); if (s.dp > 2) put('plant', x0 + (m ? .2 : 2.8), s.r0 + .5, [m ? 1 : -1, 0]);
        const rm = { f, x: x0 + 1.5, y: s.r0 + .5, a: Math.atan2(-s.d, 0) }; rooms.push(rm); F.rooms.push(rm); }
    });
    for (const y of ys) for (let x = 1; x < MW - 1; x++) if ((x + 1) % 3 === 0) lamps.set(at(x, oy + y), 1); for (const x of xs) for (const y of [7, 10, 16, 19]) lamps.set(at(x, oy + y), 1); lamps.set(at(22, oy + 2), 1);
  }
  // 血のあと：各階に 1 か所、廊下の途中（扉・分かれ道・階段の前は避ける）
  const RB = mulberry32((seed ^ 0x5b188) >>> 0), stains = floors.map(F => { const c = []; for (const y of ys) for (let x = 4; x < MW - 4; x++) if (xs.every(q => Math.abs(q - x) > 1) && map[at(x, F.oy + y - 1)] && map[at(x, F.oy + y + 1)]) c.push([x, F.oy + y]); const [x, y] = c[RB() * c.length | 0]; put('blades', x + .45, y + .52, [0, 1]); return { x: x + .5, y: y + .5, i: at(x, y) }; });
  const w = createWorld({ name: 'level188', MW, MH, map, rand: R, LR: 3, lightRadius: 3, lightPower: 1.15, eye: .5, fogK: .03, fog: [38, 44, 62], ambient: .5, damp: 0, ceilStainRate: 0, tex: { walls: [T.wall], floor: T.floor, floors: [T.floor, T.floorR, T.floor, T.tileF, T.floor, T.floorB], ceil: [T.ceil], light: T.light, deadLight: T.ceil, doors: {} }, panelFn: (x, y) => y >= FY && lamps.has(at(x, y)) ? 2 : 0 });
  w.wallVar.fill(0); w.ceilVar.fill(0); w.faceTex = new Map(); const FT = [T.wall, T.wallR, T.wall, T.tileW, T.wall]; for (let y = FY; y < MH; y++) for (let x = 0; x < MW; x++) { const i = at(x, y), k = kind[i]; w.floorVar[i] = k > 0 && k < 5 ? k : 0; if (map[i]) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, c], f) => { const X = x + a, Y = y + c; if (X < 0 || Y < 0 || X >= MW || Y >= MH) return; const j = kind[at(X, Y)]; if (j >= 0 && j < 5) w.faceTex.set(i * 4 + f, FT[j]); }); }

  for (const s of stains) w.floorVar[s.i] = 5;
  // ---- 窓 ----
  const th = TH188(), outs = []; th.forEach((t, i) => { if (t.to && !t.fun && l20Has(t.to)) outs.push(i); }); const wins = [];
  C8S.forEach((S, s) => { for (let st = 0; st < 6; st++) for (let c = 0; c < S.n; c++) { const r = R(), mode = r < .5 ? 'open' : r < .66 ? 'lit' : 'dark'; wins.push({ i: wins.length, s, st, c, base: 'in', mode, th: R() < .62 ? 0 : R() < .5 ? 1 : 2, cur: mode === 'open' ? .1 + R() * .16 : 1, lt: mode === 'dark' ? 0 : mode === 'lit' ? .85 : R() < .4 ? .9 : .4, fl: 0, hue: ri(4), slack: .1 + R() * .16 }); } });
  const setOut = (q, t, base = 'out') => { Object.assign(q, { base, th: t, mode: 'open', cur: .08, lt: 1, slack: .08 }); }, pool = mix(outs.slice());
  // 来た窓：西の壁の 1 階。いつでも、ここから戻れる
  const bt = Math.max(3, th.findIndex(t => t.to === (from || 'Level 0'))), ret = wins[c8Id(0, 0, 6)]; setOut(ret, bt, 'back');
  // 別の階層の窓：1 階に 3 つ、残りはゴンドラで届く北の壁の上の階
  const g0 = mix([1, 4, 9, 73, 76, 79, 82, 147, 150, 153]).slice(0, 3); let k = 0; const nx = () => pool.length ? pool[k++ % pool.length] : bt; for (const i of g0) setOut(wins[i], nx()); const hi = mix(wins.filter(q => q.s === 2 && q.st > 0).map(q => q.i)); for (let j = 0; j < 6; j++) setOut(wins[hi[j]], nx());
  if (l20Has('Level Fun')) setOut(wins[hi[6]], th.findIndex(t => t.fun), 'fun');
  // ---- 中庭の物 ----
  const cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, court = { on: true, wins, th, ret, g: { x: X1 - .9, z: 0, vx: 0, vz: 0 }, sil: null, cx, cy }, cput = (kind, x, y, nv, o) => put(kind, x, y, nv, { court: true, ...o });
  cput('bench', cx - 1.75, cy - .95, [0, 1]); cput('bench', cx + 1.75, cy - .95, [0, 1]); cput('bench', cx - 1.75, cy + .95, [0, -1]); cput('bench', cx + 1.75, cy + .95, [0, -1]); cput('tset', X0 + 1.05, Y0 + .95, [0, 1]); cput('plant', X0 + .3, Y0 + .1, [0, 1]); cput('plant', X1 - .35, Y1 - .5, [0, -1]);
  const pv = (s, c) => c * C8S[s].p, hm = C8.SH; cput('pipe', X0, Y0, [1, 0], { xs: [pv(0, 3)], run: [], r: 6.5, far: 40, w: 0, wy: Y0 + pv(0, 3) }); cput('pipe', X1, Y0, [-1, 0], { xs: [-pv(1, 8), -pv(1, 5)], run: [[-pv(1, 5), -pv(1, 8), hm * 3 - .06], [-pv(1, 5), -pv(1, 8), hm * 4 - .06]], r: 8, far: 40, w: 1, wy: Y0 + pv(1, 8) }); cput('rail', cx, Y0, [0, 1], { r: 8, far: 40 });
  // ---- ぶつかる範囲・調べられる物 ----
  const sprites = [], solids = new Map(); w.seedK = seed % 977; w.lazy = []; w.pipes = objs.filter(o => o.kind === 'pipe').map(o => ({ x: o.x + o.n[0] * .3, y: o.wy }));
  for (const o of objs) {
    const s = S188[o.kind]; if (s) { const [hw, a, b] = s, q = (e, d) => [o.x + o.n[0] * d - o.n[1] * e, o.y + o.n[1] * d + o.n[0] * e], c = q(-hw, a), e = q(hw, b), z = { x0: Math.min(c[0], e[0]), y0: Math.min(c[1], e[1]), x1: Math.max(c[0], e[0]), y1: Math.max(c[1], e[1]) }; for (let y = Math.floor(z.y0 - .3); y <= Math.floor(z.y1 + .3); y++) for (let x = Math.floor(z.x0 - .3); x <= Math.floor(z.x1 + .3); x++) { const i = at(x, y); if (!solids.has(i)) solids.set(i, []); solids.get(i).push(z); } }
    const r = o.r || .9, p = { x: o.x, y: o.y, r, far: o.far || 20, q: [], on: () => true, fine: { x: o.x, y: o.y, r, far: o.court ? 14 : 8, q: [] } }; if (o.court && o.kind === 'pipe') { p.y = p.fine.y = cy; } p.make = () => l188Make(w, o); w.lazy.push(p);
    if (o.use) sprites.push({ x: o.x + o.n[0] * .2, y: o.y + o.n[1] * .2, z: 0, h: .1, w: .1, use: 'o188', src: o, hidden: true, noShadow: true });
  }
  w.blockFn = (x, y, r) => {
    const q = r * .8; if (y < C8.YB) { const L = l188; if (L && L.z === 'g' && y < Y1 + q + .05) return true; if (L && L.z === 'g') return false; const g = court.g; if (L && L.z !== 'r' && g.z < .9 && Math.abs(x - g.x) < .46 + q && y < Y0 + .56 + q) return true; }
    const S0 = solids.get(at(Math.floor(x), Math.floor(y))); if (S0) for (const s of S0) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q) return true; const c = at(Math.floor(x), Math.floor(y)); return kind[c] === 4 && (pit[c] || !cmask[c] || S188up(floors, x, y, q)); };
  const S188up = (F, x, y, q) => { const f = F[Math.floor((y - FY) / FH)]; return !!f && f.stairs.some(s => { const lo = Math.min(...s.ys) - (s.ys[1] > s.ys[0] ? q : 0), hi = Math.max(...s.ys) + 1 + (s.ys[1] < s.ys[0] ? q : 0); return Math.abs(x - s.x) < 1.2 && y > lo && y < hi; }); };
  Object.assign(w, { ship: true, gloss: .1, pit, ceilMask: cmask, kindAt: kind, sprites, objs188: objs, acts, rooms, floors, stains, court, leaks: [], parts: [], panes: [], wraiths: [], beams: [], spawn: { x: X0 + .95, y: Y0 + 6.5 * .75, a: -.12 } });
  return w;
}
