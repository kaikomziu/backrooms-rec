// ---------- Level !（Run For Your Life!）の絵・部品・地図 ----------
// ・病院のような一本の廊下。x の向きに真っすぐ伸びる。1 組 4 マス（10 m）を RN.N 組つなぐ
// ・マス目の壁は 2 マス幅。その内側 RN.HW の所に、部品の壁（へこんだ扉つき）を立てて、狭い廊下に見せる
// ・光は、天井の誘導灯の脈打つ赤い光だけ。x の位置ごとの明るさ（w.eT）を毎フレーム作り、床・天井・部品のすべてに掛ける
// ・絵は、はじめから赤い光の下の色で描く（誘導灯・両端の扉・Fantasy の壁は別）
// ・障害物は L_RUN_O が形を作る。座標は (前後, 左右, 高さ)。1 マス = 2.5 m
const RN = { N: 116, C: 7, HW: .76, FREE: .54, MH: 14, R: 6, X0: 2 };
RN.MW = RN.N * 4 + RN.X0 * 2;
let RNT = null;
function runTex() {
  if (RNT) return RNT;
  const R = mulberry32(3331), f1 = makeFbm(6), f2 = makeFbm(5), nz = k => (R() - .5) * k, T = RNT = {}, red = (v, g = 0) => [v, v * .115 + g, v * .075 + g], mk = f => withMip(makeTex((x, y) => { const v = f(x, y); return typeof v === 'number' ? red(v) : v; }));
  const cv = (v, f) => withMip(canvasTex(makeTex(() => red(v + nz(7))), g => { g.translate(TS, 0); g.scale(-1, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; f(g); })), hex = v => `rgb(${red(v).map(q => q | 0).join(',')})`;
  // 壁：腰から下は濃い塗り、境目に帯、床ぎわに巾木。こすれた跡（垂れた染みは血に見えるので描かない）
  T.wall = [0, 1, 2].map(k => mk((x, y) => { const v = f1(x + k * 40, y) * 6 + nz(6), sc = y > 74 && y < 118 && f2(x * .4, y * 2 + k * 9) > .8 ? -16 : 0; if (y > 118) return 46 + v * .5; if (y === 118) return 28; if (y > 71 && y < 75) return y === 71 ? 60 : 84 + v; return y >= 75 ? 118 + v + sc : 196 + v; }));
  T.side = T.wall[0];
  // 床：よく磨かれたビニル床。目地は 1 マスに 4 つ、斜めの筋模様
  T.floor = [0, 1].map(k => mk((x, y) => { const a = x & 31, b = y & 31, h = l2Hash(x >> 5, y >> 5, k), v = f1(x, y) * 5 + nz(8) + (h - .5) * 14; return a === 0 || b === 0 ? 58 + v * .5 : 116 + v + (f2(x * 2, y) > .9 ? -14 : 0); }));
  // 天井：60 cm 角の板。k=1 は染み、k=2 は板が 1 枚無い
  T.ceil = [0, 1, 2].map(k => mk((x, y) => { const a = x & 31, b = y & 31, v = f1(x, y) * 4, dot = ((x * 5 + y * 3) % 11 === 0) || ((x * 3 + y * 7) % 13 === 0) ? -20 : 0; if (a < 2 || b < 2) return a === 0 || b === 0 ? 40 : 96; if (k === 2 && x >> 5 === 1 && y >> 5 === 2) return a < 5 || b < 5 ? 26 : 9 + nz(4); let q = 150 + v + dot + nz(5); if (k === 1) q -= Math.max(0, 1 - Math.hypot(x - 60, y - 70) / 34) ** .6 * 62; return q; }));
  const flat = (v, k = 7) => mk((x, y) => v + f1(x, y) * k + nz(k)); T.plain = flat(190, 4); T.metal = mk((x, y) => 178 + Math.sin(y * .4 + f1(x, y)) * 16 + nz(12)); T.dark = flat(44, 4); T.cloth = mk((x, y) => 200 + f2(x, y) * 22 + Math.sin(x * .3 + f1(x, y) * 3) * 8 + nz(14)); T.wood = flat(130, 10);
  T.board = mk((x, y) => 168 + f1(x, y) * 6 + nz(9) + (((x * 5 + y * 3) % 11 === 0) ? -26 : 0)); T.black = withMip(makeTex(() => { const v = nz(8); return [34 + v, 24 + v, 25 + v]; }));
  // 扉：小窓・下の当て板。番号は 4 通り
  T.door = ['1408', '217', '333', '0'].map((n, k) => cv(150, g => { g.fillStyle = hex(112); g.fillRect(0, 0, 128, 3); g.fillRect(0, 0, 3, 128); g.fillRect(125, 0, 3, 128); g.fillStyle = hex(76); g.fillRect(8, 104, 112, 20); g.fillStyle = hex(196); g.fillRect(8, 104, 112, 1.5); if (k !== 3) { g.fillStyle = hex(74); g.fillRect(43, 20, 42, 36); g.fillStyle = hex(12); g.fillRect(47, 23, 34, 30); g.fillStyle = 'rgba(255,60,40,.22)'; g.beginPath(); g.moveTo(52, 53); g.lineTo(66, 23); g.lineTo(73, 23); g.lineTo(59, 53); g.fill(); } else { g.fillStyle = hex(196); g.fillRect(46, 34, 36, 16); g.fillStyle = hex(40); g.font = 'bold 9px sans-serif'; g.fillText('STAFF', 64, 42); } }));
  T.plate = ['1407', '217', '333', '1660', '37', '11'].map(n => cv(212, g => { g.fillStyle = hex(30); g.font = 'bold 44px sans-serif'; g.fillText(n, 64, 66); }));
  const raw = (c, f) => withMip(canvasTex(makeTex(() => c), g => { g.translate(TS, 0); g.scale(-1, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; f(g); }));
  // 誘導灯：赤い枠の白い板
  T.exit = raw([252, 246, 240], g => { g.fillStyle = '#d81410'; g.fillRect(0, 0, 128, 11); g.fillRect(0, 117, 128, 11); g.fillRect(0, 0, 5, 128); g.fillRect(123, 0, 5, 128); g.font = 'bold 60px Arial, sans-serif'; g.save(); g.translate(64, 67); g.scale(.86, 1.35); g.fillText('EXIT', 0, 0); g.restore(); }); T.exitF = raw([214, 20, 16], () => {});
  T.glow = raw([255, 250, 238], () => {});
  // 両端の扉
  T.end = [0, 1].map(k => cv(168, g => { g.fillStyle = hex(120); g.fillRect(k ? 0 : 122, 0, 6, 128); g.fillStyle = hex(92); g.fillRect(6, 100, 116, 24); g.fillStyle = '#fff8ec'; g.fillRect(38, 22, 52, 34); g.strokeStyle = hex(80); g.lineWidth = 4; g.strokeRect(38, 22, 52, 34); }));
  // Fantasy の壁：ここだけ、赤くない
  T.fant = raw([236, 222, 246], g => { const q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#8fc4f0'); q.addColorStop(.55, '#f3d3ea'); q.addColorStop(1, '#a6dcae'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.lineWidth = 3; ['#ef7d7d', '#f2b45c', '#f1e06a', '#7fcf86', '#74aee8'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(64, 92, 56 - i * 3.4, Math.PI, 0); g.stroke(); }); for (let k = 0; k < 26; k++) { g.fillStyle = k % 2 ? '#fff' : '#fff2b0'; const x = R() * 128, y = R() * 118, r = 1 + R() * 1.6; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.font = 'italic bold 31px Georgia, serif'; g.lineWidth = 6; g.strokeStyle = '#fff'; g.strokeText('Fantasy', 64, 72); g.fillStyle = '#7a3fa8'; g.fillText('Fantasy', 64, 72); });
  // Level 11 の隙間にある扉（白い塗りに、赤い「!」）
  T.bang = raw([206, 204, 198], g => { g.fillStyle = 'rgba(80,60,50,.22)'; g.fillRect(0, 112, 128, 16); g.fillRect(0, 0, 4, 128); g.fillRect(124, 0, 4, 128); g.fillStyle = '#c4120e'; g.beginPath(); g.moveTo(52, 20); g.lineTo(77, 20); g.lineTo(70, 74); g.lineTo(59, 74); g.fill(); g.beginPath(); g.ellipse(64.5, 91, 9, 8, 0, 0, 7); g.fill(); });
  return T;
}

// ---------- 組み立ての道具 ----------
// 誘導灯の位置からの当たり方（明るさそのものは、毎フレーム w.eT を掛ける）
function runLit(w) { return (p, n) => { const i = Math.round((p[0] - RN.X0 - 2) / 4); let k = .3 + (n[2] > 0 ? .1 * n[2] : 0); for (let j = i - 1; j <= i + 1; j++) { if (j < 0 || j >= RN.N) continue; const dx = RN.X0 + 2 + j * 4 - p[0], dy = RN.C - p[1], dz = .86 - p[2], d2 = dx * dx + dy * dy + dz * dz + .03, c = (dx * n[0] + dy * n[1] + dz * n[2]) / Math.sqrt(d2); if (c > 0) k += c * 1.15 / (1 + d2 * .55); } return k * (p[2] < .1 && n[2] < .5 ? .66 + p[2] * 3.4 : 1); }; }
// 向きのある置き物の道具。M：向きと傾きの行列
function runKit(w, o) {
  const K = l2Kit(w, [], runLit(w)), c = Math.cos(o.a), s = Math.sin(o.a), tp = o.tip || 0, ct = Math.cos(tp), st = Math.sin(tp), h = o.h0 || 0, rot = v => { const y = v[1] * ct - v[2] * st, z = v[1] * st + v[2] * ct; return [v[0] * c - y * s, v[0] * s + y * c, z]; }, P = v => { const q = rot(v); return [o.x + q[0], o.y + q[1], Math.max(.003, q[2] + h)]; };
  const F = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
  const b = (x0, y0, z0, x1, y1, z1, tex, col) => { const A = [x0, y0, z0], B = [x1, y1, z1]; for (const [ax, e] of F) { const i = (ax + 1) % 3, j = (ax + 2) % 3, n = [0, 0, 0]; n[ax] = e; const V = (p, q) => { const v = [0, 0, 0]; v[ax] = e > 0 ? B[ax] : A[ax]; v[i] = p ? B[i] : A[i]; v[j] = q ? B[j] : A[j]; return P(v); }, a = (B[i] - A[i]) * 2, d = (B[j] - A[j]) * 2; K.quad([V(0, 0), V(1, 0), V(1, 1), V(0, 1)], [0, 0, a, 0, a, d, 0, d], rot(n), tex, col); } };
  return { K, P, b, T: runTex(), H: (k, j = 0) => l2Hash(o.id * 3.7 + k * 9.1, w.seedK, j), t: (pts, r, tex, col, seg = 6) => K.tube(pts.map(P), r, tex, col, seg), l: (c0, ax, pr, tex, col, seg = 10) => K.lathe(P(c0), rot(ax), pr, tex, col, seg) };
}
const RNC = { wht: [214, 214, 214], gry: [130, 130, 130], drk: [70, 70, 70], blk: [34, 34, 34] };
// 小さな車輪
const runCast = (C, x, y, r = .026) => { C.l([x, y - .009, r], [0, 1, 0], [[0, 0], [r, .001], [r, .017], [0, .018]], C.T.dark, RNC.wht, 8); C.b(x - .008, y - .012, r, x + .008, y + .012, r * 2.4, C.T.metal, RNC.gry); };
// 前後の半分・左右の半分は RUN_HB。形はその中に収める
const RUN_HB = { bed: [.4, .19], bedS: [.4, .2], stretch: [.38, .15], chair: [.1, .1], chairS: [.11, .16], wheel: [.17, .14], wheelS: [.17, .18], cart: [.18, .12], cage: [.2, .15], drip: [.09, .09] };
const RUN_O = {
  bed(C) {
    const { b, t, T, H } = C; for (const x of [-.33, .33]) for (const y of [-.14, .14]) runCast(C, x, y); b(-.37, -.16, .1, .37, -.14, .13, T.metal, RNC.gry); b(-.37, .14, .1, .37, .16, .13, T.metal, RNC.gry); for (const x of [-.2, .2]) b(x - .02, -.14, .1, x + .02, .14, .17, T.metal, RNC.drk); b(-.37, -.17, .16, .37, .17, .185, T.metal, RNC.wht);
    b(-.36, -.165, .185, .36, .165, .245, T.cloth); b(-.34, -.12, .245, -.2, .12, .28, T.cloth, [236, 236, 236]); b(-.05, -.178, .15, .3, .178, .255, T.cloth, [168, 168, 168]);
    for (const [x, z] of [[-.385, .4], [.385, .34]]) { b(x - .012, -.17, .14, x + .012, .17, z, T.plain, RNC.wht); for (const y of [-.17, .17]) t([[x, y, .06], [x, y, z + .02]], .012, T.metal, RNC.wht); }
    for (const y of [-.178, .178]) if (H(y > 0 ? 1 : 2) < .6) { t([[-.2, y, .2], [-.2, y, .34], [.08, y, .34], [.08, y, .2]], .009, T.metal, RNC.wht); t([[-.2, y, .28], [.08, y, .28]], .007, T.metal, RNC.wht, 5); }
  },
  stretch(C) {
    const { b, t, T } = C; for (const x of [-.27, .27]) for (const y of [-.11, .11]) runCast(C, x, y, .03); for (const y of [-.11, .11]) { t([[-.27, y, .07], [.2, y, .29]], .011, T.metal, RNC.wht); t([[.27, y, .07], [-.2, y, .29]], .011, T.metal, RNC.wht); t([[-.37, y * 1.2, .3], [.37, y * 1.2, .3]], .012, T.metal, RNC.wht); } b(-.27, -.11, .075, .27, .11, .095, T.metal, RNC.gry); b(-.35, -.12, .3, .35, .12, .345, T.dark, [220, 220, 220]); b(-.34, -.09, .345, -.23, .09, .372, T.cloth); for (const x of [-.08, .14]) b(x - .015, -.124, .3, x + .015, .124, .35, T.cloth, RNC.gry);
  },
  chair(C) { const { b, t, T } = C; for (const x of [-.075, .075]) for (const y of [-.075, .075]) t([[x, y, 0], [x, y, x < 0 ? .34 : .17]], .011, T.metal, RNC.wht); b(-.09, -.09, .165, .09, .09, .19, T.plain, RNC.gry); b(-.088, -.085, .24, -.068, .085, .35, T.plain, RNC.gry); },
  wheel(C) {
    const { b, t, l, T } = C; for (const e of [-1, 1]) { l([-.03, e * .12 - .008, .12], [0, 1, 0], [[.1, 0], [.12, 0], [.12, .016], [.1, .016], [.1, 0]], T.dark, RNC.wht, 16); for (let k = 0; k < 4; k++) { const a = k * .785, x = Math.cos(a) * .102, z = Math.sin(a) * .102; t([[-.03 - x, e * .12, .12 - z], [-.03 + x, e * .12, .12 + z]], .004, T.metal, RNC.wht, 4); } runCast(C, .12, e * .1, .032); t([[-.1, e * .1, .38], [-.09, e * .1, .37], [-.09, e * .1, .1], [.11, e * .1, .08]], .009, T.metal, RNC.wht); t([[-.14, e * .1, .39], [-.09, e * .1, .385]], .012, T.dark, RNC.wht); t([[-.09, e * .1, .26], [.08, e * .1, .26], [.09, e * .1, .18]], .009, T.metal, RNC.wht); b(-.05, e * .1 - .016, .262, .07, e * .1 + .016, .278, T.dark, RNC.wht); t([[.1, e * .07, .18], [.15, e * .07, .06]], .008, T.metal, RNC.wht); b(.13, e * .05 - .035, .05, .17, e * .05 + .035, .06, T.dark, RNC.wht); }
    b(-.085, -.095, .17, .09, .095, .19, T.dark, [190, 190, 190]); b(-.095, -.095, .19, -.078, .095, .36, T.dark, [190, 190, 190]);
  },
  cart(C) { const { b, t, l, T, H } = C; for (const x of [-.15, .15]) for (const y of [-.09, .09]) { runCast(C, x, y); t([[x, y, .05], [x, y, .36]], .009, T.metal, RNC.wht); } for (const z of [.09, .21, .33]) { b(-.165, -.105, z, .165, .105, z + .014, T.metal, RNC.wht); b(-.165, -.108, z + .014, .165, -.1, z + .036, T.metal, RNC.gry); b(-.165, .1, z + .014, .165, .108, z + .036, T.metal, RNC.gry); } for (let k = 0; k < 7; k++) { const x = -.12 + H(k) * .24, y = -.06 + H(k, 2) * .12, z = [.104, .224, .344][k % 3]; if (H(k, 3) < .5) l([x, y, z], [0, 0, 1], [[.018, 0], [.018, .045], [.008, .055], [.008, .066], [0, .067]], T.plain, H(k, 4) < .5 ? RNC.wht : RNC.gry, 8); else b(x - .03, y - .022, z, x + .03, y + .022, z + .03, T.plain, RNC.wht); } t([[-.165, -.09, .34], [-.2, -.09, .37], [-.2, .09, .37], [-.165, .09, .34]], .009, T.metal, RNC.wht); },
  cage(C) { const { b, t, T, H, l } = C; for (const x of [-.16, .16]) for (const y of [-.11, .11]) runCast(C, x, y, .03); b(-.19, -.14, .075, .19, .14, .09, T.metal, RNC.gry); b(-.185, -.135, .09, .185, .135, .31, T.cloth, [150, 150, 150]); for (const x of [-.19, .19]) for (const y of [-.14, .14]) t([[x, y, .08], [x, y, .33]], .009, T.metal, RNC.wht); t([[-.19, -.14, .325], [.19, -.14, .325], [.19, .14, .325], [-.19, .14, .325], [-.19, -.14, .325]], .01, T.metal, RNC.wht, 6); for (let k = 0; k < 4; k++) l([-.1 + k * .068, -.05 + H(k) * .1, .3], [0, 0, 1], [[.085, 0], [.075, .03 + H(k, 2) * .03], [.03, .062 + H(k, 2) * .03], [0, .065 + H(k, 2) * .03]], T.cloth, [226, 226, 226], 7); },
  // 点滴台：丸い台座に 1 本の支柱
  drip(C) { const { b, t, l, T } = C; l([0, 0, 0], [0, 0, 1], [[.088, 0], [.088, .016], [.03, .034], [.014, .036]], T.metal, RNC.gry, 14); t([[0, 0, .03], [0, 0, .74]], .01, T.metal, RNC.wht); t([[0, -.06, .72], [0, -.06, .74], [0, .06, .74], [0, .06, .72]], .007, T.metal, RNC.wht, 5); b(-.012, -.085, .59, .012, -.035, .71, T.plain, [236, 236, 236]); b(-.022, -.03, .44, .022, .03, .52, T.plain, RNC.gry); },
  // 落ちた天井板と粉（ぶつからない）
  tile(C) { const { b, T, H } = C; b(-.12, -.12, .004, .12, .12, .018, T.board); for (let k = 0; k < 5; k++) { const x = -.24 + H(k) * .48, y = -.2 + H(k, 2) * .4, r = .014 + H(k, 3) * .03; b(x - r, y - r, .002, x + r, y + r * .7, .01 + r * .3, T.board); } },
  paper(C) { const { K, P, T, H } = C; for (let k = 0; k < 6; k++) { const x = -.35 + H(k) * .7, y = -.25 + H(k, 2) * .5, a = H(k, 3) * 3, c = Math.cos(a), s = Math.sin(a), v = (i, j) => P([x + c * i * .06 - s * j * .042, y + s * i * .06 + c * j * .042, .004 + (i > 0 && j > 0 ? H(k, 4) * .02 : 0)]); K.quad([v(-1, -1), v(1, -1), v(1, 1), v(-1, 1)], [0, 0, 1, 0, 1, 1, 0, 1], [0, 0, 1], T.plain, [236, 236, 236]); } },
};
// 横倒し：左右のどちらかへ 90 度。中心が当たりの中心に来るよう、形の側をずらす
function runObj(w, o) {
  const k = o.k.replace('S', ''), tip = o.k !== k, H = { bed: .4, chair: .35, wheel: .38 }[k] || 0, W2 = { bed: .19, chair: .09, wheel: .13 }[k] || 0, q = { x: o.x, y: o.y, a: o.a, id: o.id };
  if (tip) { q.tip = Math.PI / 2; q.h0 = W2; const d = H / 2; q.x -= Math.sin(o.a) * d; q.y += Math.cos(o.a) * d; } else if (o.k === 'tile') { q.tip = .06; }
  const C = runKit(w, q); RUN_O[k](C); return { q: C.K.Q, fine: [], dyn: null };
}

// ---------- 廊下 1 組（4 マス） ----------
function runMod(w, i) {
  const T = runTex(), lit = runLit(w), B = l2Kit(w, [], lit), F = l2Kit(w, [], lit), X = RN.X0 + i * 4, C = RN.C, Hh = (k, j = 0) => l2Hash(i * 5.3 + k * 11.7, w.seedK, j), br = w.brAt[i], fa = w.faAt[i];
  // 壁に沿った四角。s：壁の側 / d：廊下の中心からの距離。絵は正面から見て左から右
  const face = (K, s, x0, x1, d, z0, z1, tex, col, U, em) => { const y = C + s * d, a = s < 0 ? x0 : x1, b = s < 0 ? x1 : x0; K.quad([[a, y, z1], [b, y, z1], [b, y, z0], [a, y, z0]], U || [a, -z1, b, -z1, b, -z0, a, -z0], [0, -s, 0], tex, col, null, em); };
  const wall = (s, x0, x1) => { const n = Math.max(1, Math.ceil((x1 - x0) / .55)), t = T.wall[Hh(7, s) * 3 | 0]; for (let k = 0; k < n; k++) { const a = x0 + (x1 - x0) * k / n, b = x0 + (x1 - x0) * (k + 1) / n; face(B, s, a, b, RN.HW, 0, 1, t, undefined, s < 0 ? [a, .001, b, .001, b, .999, a, .999] : [b, .001, a, .001, a, .999, b, .999]); } if (x1 - x0 > .25) { F.box([x0 + .04, C + s * (RN.HW - .034), .355], [x1 - .04, C + s * (RN.HW - .012), .395], T.plain, RNC.gry); for (let k = x0 + .12; k < x1 - .06; k += .5) F.box([k - .012, C + s * (RN.HW - .014), .362], [k + .012, C + s * RN.HW, .388], T.metal, RNC.drk); } };
  for (const s of [-1, 1]) {
    let x = X; const gap = br && br.s === s, mural = fa && fa.s === s;
    for (let k = 0; k < 3; k++) {
      const c = X + 2 / 3 + k * 4 / 3, h = .2, D = RN.HW + .07, Z = .845;
      if (k === 1 && gap) { wall(s, x, X + 2); for (const [q, n] of [[X + 2, 1], [X + 3, -1]]) { const y0 = C + s * RN.HW, y1 = C + s * 1.001; B.quad([[q, y0, 1], [q, y1, 1], [q, y1, 0], [q, y0, 0]], [0, .001, .24, .001, .24, .999, 0, .999], [n, 0, 0], T.wall[0]); F.box([q - .012, C + s * (RN.HW - .012), 0], [q + .012, C + s * (RN.HW + .01), 1], T.metal, RNC.wht); } x = X + 3; continue; }
      if (k === 1 && mural) { wall(s, x, c - .5); face(B, s, c - .5, c + .5, RN.HW - .002, .04, .98, T.fant, undefined, [0, 0, .999, 0, .999, .999, 0, .999], [1, 1, 1]); B.Q[B.Q.length - 1].em = 'f'; x = c + .5; continue; }
      wall(s, x, c - h); x = c + h; const nd = Hh(k, s + 2), dt = T.door[nd < .3 ? 0 : nd < .6 ? 1 : nd < .8 ? 2 : 3];
      face(B, s, c - h, c + h, RN.HW, Z, 1, T.wall[0], undefined, [0, .001, .4, .001, .4, .15, 0, .15]); face(B, s, c - h, c + h, D, 0, Z, dt, undefined, [0, 0, .999, 0, .999, .999, 0, .999]);
      for (const e of [-1, 1]) { const q = c + e * h, y0 = C + s * RN.HW, y1 = C + s * D; B.quad([[q, y0, Z], [q, y1, Z], [q, y1, 0], [q, y0, 0]], [0, 0, .1, 0, .1, .8, 0, .8], [-e, 0, 0], T.metal, RNC.gry); F.box([q - .016, C + s * (RN.HW - .012), 0], [q + .016, C + s * (RN.HW + .004), Z + .016], T.metal, RNC.gry); }
      F.box([c - h, C + s * (RN.HW - .012), Z - .014], [c + h, C + s * (RN.HW + .004), Z + .016], T.metal, RNC.gry); const hx = c + (Hh(k, s + 5) < .5 ? 1 : -1) * .145; F.box([hx - .012, C + s * (D - .008), .37], [hx + .012, C + s * D, .47], T.metal, RNC.wht); F.box([hx - .045 * Math.sign(hx - c) - .02, C + s * (D - .026), .41], [hx + .008, C + s * (D - .014), .425], T.metal, RNC.wht);
      if (Hh(k, s + 9) < .75) { const p = c + h + .1; face(F, s, p - .05, p + .05, RN.HW - .008, .6, .67, T.plate[Hh(k, s + 11) * 6 | 0], undefined, [0, .24, .999, .24, .999, .78, 0, .78]); }
    }
    wall(s, x, X + 4);
  }
  // 天井から吊った誘導灯
  const l = w.lamps[i], y = l.y, z0 = .795, z1 = .94, hw = .2; for (const e of [-1, 1]) F.box([X + 2 - .008, y + e * .13 - .008, z1], [X + 2 + .008, y + e * .13 + .008, 1], T.metal, RNC.gry); runSign(B, T, X + 2, y, z0, z1, hw); for (const q of B.Q) if (q.tex === T.exit || q.tex === T.exitF) q.em = i;
  if (br) runBranch(w, B, F, T, br, face);
  return { q: B.Q, fine: F.Q, dyn: null };
}
function runSign(B, T, x, y, z0, z1, hw, t = .022) {
  for (const e of [-1, 1]) B.quad([[x + e * t, y - e * -hw, z1], [x + e * t, y - e * hw, z1], [x + e * t, y - e * hw, z0], [x + e * t, y - e * -hw, z0]], [0, 0, .999, 0, .999, .999, 0, .999], [e, 0, 0], T.exit, [212, 212, 212], null, [1, 1, 1]);
  B.box([x - t, y - hw, z0], [x + t, y + hw, z1], T.exitF, RNC.wht, { skip: ['-x', '+x'], emit: [.7, .7, .7] });
}
// 分岐の奥：鍵の掛かった扉と、積まれた物
function runBranch(w, B, F, T, br, face) { const y = br.s < 0 ? br.y0 : br.y1, d = Math.abs(y - RN.C); face(B, br.s, br.x + .28, br.x + .72, d - .012, 0, .85, T.door[3], undefined, [0, 0, .999, 0, .999, .999, 0, .999]); F.box([br.x + .3, y - br.s * .05, .4], [br.x + .7, y - br.s * .03, .43], T.metal, RNC.wht); }
// 両端：光のもれる両開きの扉
function runEnd(w, e) {
  const T = runTex(), lit = runLit(w), B = l2Kit(w, [], lit), F = l2Kit(w, [], lit), x = e < 0 ? RN.X0 + .03 : RN.MW - RN.X0 - .03, C = RN.C, n = [-e, 0, 0], q = (a, b, z0, z1, d, tex, em, col) => { const X = x - e * d, l = e > 0 ? a : b, r = e > 0 ? b : a; B.quad([[X, C + l, z1], [X, C + r, z1], [X, C + r, z0], [X, C + l, z0]], [0, 0, .999, 0, .999, .999, 0, .999], n, tex, col, null, em); if (em) B.Q[B.Q.length - 1].em = 'e'; };
  q(-RN.HW, -.42, 0, 1, 0, T.wall[1]); q(.42, RN.HW, 0, 1, 0, T.wall[1]); q(-.42, .42, .86, 1, 0, T.plain); q(-.42, .42, 0, .86, -.004, T.glow, [1.5, 1.5, 1.5]); q(e > 0 ? -.41 : .008, e > 0 ? -.008 : .41, .012, .85, .02, T.end[0]); q(e > 0 ? .008 : -.41, e > 0 ? .41 : -.008, .012, .85, .02, T.end[1]);
  for (const s of [-1, 1]) { F.box([x - e * .02, C + s * .06 - .012, .38], [x - e * .05, C + s * .3, .41], T.metal, RNC.wht); B.box([x, C + s * .42 - .02, 0], [x - e * .04, C + s * .42 + .02, .88], T.metal, RNC.wht); } B.box([x, C - .44, .86], [x - e * .04, C + .44, .89], T.metal, RNC.wht); runSign(B, T, x - e * .12, C, .89, .985, .15); for (const o of B.Q) if (o.tex === T.exit || o.tex === T.exitF) o.em = 'e';
  return { q: B.Q, fine: F.Q, dyn: null };
}

// ================= 地図 =================
function buildLevelrun(seed) {
  const { N, C, MW, MH, X0, HW } = RN, R = mulberry32(seed + 521), T = runTex(), map = new Uint8Array(MW * MH).fill(T_WALL), rr = (a, b) => a + R() * (b - a), mid = N / 2;
  for (let x = X0; x < MW - X0; x++) for (const y of [6, 7]) map[y * MW + x] = 0;
  // ---- 分岐：先は行き止まり。片側の道のりに 4 本 ----
  const brAt = {}, faAt = {}, used = new Set(); for (const side of [-1, 1]) for (let k = 0; k < 4; k++) { const i = Math.round(mid + side * (6 + k * 12.5 + rr(0, 7)) - (side < 0 ? 1 : 0)), s = R() < .5 ? -1 : 1, x = X0 + i * 4 + 2, y0 = s < 0 ? 2 + (R() * 2 | 0) : 8, y1 = s < 0 ? 6 : 11 + (R() * 2 | 0); used.add(i); brAt[i] = { i, s, x, y0, y1 }; for (let y = y0; y < y1; y++) map[y * MW + x] = 0; }
  // ---- 「Fantasy」と書かれた壁：両側の、半分より手前に 1 つずつ ----
  if (l20Has('Level Fantasy')) for (const side of [-1, 1]) { let i = Math.round(mid + side * N * .22); while (used.has(i)) i++; used.add(i); faAt[i] = { i, s: R() < .5 ? -1 : 1, x: X0 + i * 4 + 2 }; }
  const w = createWorld({ name: 'levelrun', MW, MH, map, rand: R, LR: 1, fogK: .062, eye: .52, fog: [30, 2, 2], ambient: .5, damp: 0, lightRadius: 1, ceilStainRate: 0, panelFn: () => 0, tex: { walls: T.wall, floor: T.floor[0], floors: T.floor, ceil: T.ceil, light: T.ceil[0], deadLight: T.ceil[0], doors: {} }, floorVarFn: (x, y) => l2Hash(x, y, seed % 97) < .4 ? 1 : 0 });
  for (let i = 0; i < w.ceilVar.length; i++) { const v = R(); w.ceilVar[i] = v < .74 ? 0 : v < .92 ? 1 : 2; } w.seedK = seed % 991; w.brAt = brAt; w.faAt = faAt; w.lamps = Array.from({ length: N }, () => ({ y: C + rr(-.22, .22), k: 1, ph: rr(-.4, .4) }));
  // ---- 障害物：右・左と入れ替わりながら。どれも、反対側を 1 人が走り抜けられる幅だけ残す ----
  const objs = [], add = (k, x, y, a) => { const o = { k, x, y, a, id: objs.length, c: Math.cos(a), s: Math.sin(a), hb: RUN_HB[k], sd: y > C ? 1 : -1 }; objs.push(o); return o; }, big = ['bed', 'bed', 'bedS', 'stretch', 'wheel', 'wheelS', 'cart', 'cage', 'cage', 'bed'], sm = ['chair', 'chairS', 'drip', 'chair', 'wheelS'], X = X0 + mid * 4;
  const put = (k, x, s, a, inn) => { const [hl, hw] = RUN_HB[k], ey = Math.abs(Math.sin(a)) * hl + Math.abs(Math.cos(a)) * hw, y = Math.min(Math.max(inn + ey, .39 - ey), HW - .02 - ey); add(k, x, C + s * y, a).sd = s; /* 壁との間は、通れない幅にする */ };
  for (const side of [-1, 1]) {
    let s = R() < .5 ? -1 : 1, x = 7.5, n = 0; const L = X - X0 - 5;
    while (x < L) {
      const px = X + side * x, k = big[R() * big.length | 0], lng = RUN_HB[k][0] > .3, a = lng ? (R() < .45 ? rr(-.25, .25) : R() < .5 ? rr(.9, 1.5) : -rr(.9, 1.5)) : rr(-1.5, 1.5) + (R() < .5 ? Math.PI : 0), m = Math.floor((px - X0) / 4), b = brAt[m] || faAt[m];
      if (b && Math.abs(px - b.x - .5) < 1.2) { x += 1.4; continue; }
      put(k, px, s, a, rr(-.1, .16)); if (R() < .5) put(sm[R() * sm.length | 0], px + side * rr(.62, .8), s, rr(-1.5, 1.5), rr(.1, .45)); if (R() < .5) add('paper', px + rr(-1, 1), C + rr(-.3, .3), 0); if (R() < .22) add('tile', px + rr(1, 1.8), C + rr(-.35, .35), rr(0, 3));
      x += Math.max(2.5, rr(3.1, 5.2) - Math.min(.7, n * .02)); n++; if (R() < .78) s = -s;
    }
  }
  for (const b of Object.values(brAt)) { const y = b.s < 0 ? b.y0 + .5 : b.y1 - .5; put2(b.x + rr(.25, .4), y); } function put2(x, y) { add(R() < .5 ? 'chairS' : 'cage', x, y, rr(-.2, .2)); }
  const bk = new Map(); for (const o of objs) if (o.hb) for (let x = Math.floor(o.x) - 1; x <= Math.floor(o.x) + 1; x++) { if (!bk.has(x)) bk.set(x, []); bk.get(x).push(o); }
  // ---- 当たり：廊下の壁・分岐の口・向きのある箱 ----
  w.hit = (x, y, r) => { const L = bk.get(Math.floor(x)); if (L) for (const o of L) { const dx = x - o.x, dy = y - o.y, a = Math.max(0, Math.abs(dx * o.c + dy * o.s) - o.hb[0]), b = Math.max(0, Math.abs(dy * o.c - dx * o.s) - o.hb[1]); if (a * a + b * b < r * r) return o; } return null; };
  w.brOf = (x, y) => { const b = brAt[Math.floor((x - X0) / 4)]; return b && (y - C) * b.s > 0 && x > b.x && x < b.x + 1 ? b : null; };
  w.blockFn = (x, y, r) => { const v = Math.abs(y - C); if (v > RN.FREE) { const b = w.brOf(x, y); if (!b || Math.abs(x - b.x - .5) > .29) return true; } return !!w.hit(x, y, r * .8); };
  // ---- 光：x ごとの表 ----
  const Q = RN.R, eT = w.eT = new Float32Array(MW * Q + 2).fill(.3); w.eAt = x => { const f = Math.max(0, Math.min(MW * Q, x * Q)), i = f | 0; return eT[i] + (eT[i + 1] - eT[i]) * (f - i); };
  w.sampleFn = (x, y) => { const v = Math.abs(y - C), e = w.eAt(x); return v < .8 ? e * (1.02 - v * v * .34) : e * .78 * Math.exp(-(v - .8) * .95); };
  // ---- 部品の順番待ち ----
  const lz = w.lazy = [], part = (x, y, r, far, make) => { const p = { x, y, r, far, q: [], on: () => true, fine: { x, y, r, far: 10, q: [] }, make }; lz.push(p); return p; };
  for (let i = 0; i < N; i++) part(X0 + i * 4 + 2, C, brAt[i] ? 5.2 : 2.3, 27, () => runMod(w, i)); for (const o of objs) part(o.x, o.y, .5, 25, () => runObj(w, o)); part(X0, C, 1, 27, () => runEnd(w, -1)); part(MW - X0, C, 1, 27, () => runEnd(w, 1));
  const sprites = Object.values(faAt).map(f => ({ x: f.x, y: C + f.s * .7, z: 0, h: .1, w: .1, use: 'lrun', hidden: true, noShadow: true, s: f.s }));
  Object.assign(w, { ship: true, gloss: .62, objsR: objs, sprites, fants: Object.values(faAt), leaks: [], parts: [], panes: [], wraiths: [], beams: [], spawn: { x: X, y: C, a: 0 }, mid: X }); return w;
}
// 部品の面に、その場所の明るさを掛ける
function runLight(w, L) {
  const fx = Math.cos(cam.a);
  for (const p of w.parts) { if (p.dyn || (p.x - cam.x) * fx < -p.r - 2) continue; for (const q of p.q) { const P = q.P, l = q.L; if (!q.L0) q.L0 = l.slice(); const B = q.L0; if (q.em !== undefined) { const e = q.em === 'e' ? 1.35 : q.em === 'f' ? 1.05 : .22 + w.lamps[q.em].k * 1.5; for (let k = 0; k < 12; k++) l[k] = B[k] * e; } else for (let k = 0; k < 4; k++) { const v = Math.abs(P[k * 3 + 1] - RN.C), e = w.eAt(P[k * 3]) * (v > .95 ? Math.exp(-(v - .95) * .95) : 1); l[k * 3] = l[k * 3 + 1] = l[k * 3 + 2] = B[k * 3] * e; } } }
}
