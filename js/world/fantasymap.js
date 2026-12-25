// ---------- Level Fantasy（超常の力を持つ人たちの暮らす平原）の絵と地形 ----------
// ・見わたすかぎりの平原に、石畳の参道と社、人里、ネオンの色に光る湖、水車の発電所、M.E.G. の前哨基地、大きな塔がある
// ・中心（FN.C, FN.C）から半径 FN.R を出ると、いつのまにか里の道へ戻っている（js/game/fantasy.js）
// ・物はすべて、手前（+y の側）を正面にした自分の座標で組み立て（fnKit）、fnPlace で回して置く
// ・人と、山のものは、自分の座標のまま持ち、カメラの方を回して描く（fnTurned。js/render/fantasy.js）
// ・登場する人・建物・名前は、すべてこのゲームのために作ったもの
const FN = { S: 160, C: 80, R: 64, EYE: .56, N: 8, TOP: 16 };          // 一辺 / 中心 / 歩ける半径 / 目の高さ / 地面の地図の細かさ / 飛べる高さ
const FN_K = { grass: 0, pave: 1, dirt: 2, paddy: 3, lake: 4, brook: 5, gravel: 6, forest: 7, field: 8, plank: 9, asphalt: 10, line: 11, curb: 12 };
const FN_AT = { shrine: [80, 69], spawn: [80, 88.5], town: [80, 113], lake: [113, 101], power: [97.2, 95.6], meg: [47, 101], tower: [43, 71], wood: [92, 55] };

let FNT = null, FNS = null;
function fnTex() {
  if (FNT) return FNT; const L = l93Tex(), R = mulberry32(4771), T = FNT = {}, f = makeFbm(6), nz = n => (R() - .5) * n;
  const mk = fn => withMip(makeTex(fn)), pic = (bg, d) => withMip(canvasTex(makeTex(() => bg.map(v => v + nz(6))), g => { g.translate(TS, 0); g.scale(-1, 1); d(g); }));
  T.plain = L.plain; T.conc = L.conc;
  T.wood = mk((x, y) => { const v = f(x * 5, y) * 20 + (y % 32 < 2 ? -46 : 0) + nz(10); return [150 + v, 116 + v, 84 + v * .8]; });
  T.post = mk((x, y) => { const v = f(x, y * 5) * 22 + nz(12); return [158 + v, 124 + v, 90 + v]; });
  T.stone = mk((x, y) => { const v = f(x, y) * 26 + f(y * 3, x * 3) * 14 + nz(26); return [172 + v, 172 + v, 164 + v]; });
  T.plaster = mk((x, y) => { const v = f(x, y) * 9 + nz(7); return [214 + v, 208 + v, 192 + v]; });
  // 瓦：縦の丸瓦のすじと、横の段
  T.tile = mk((x, y) => { const a = x % 16, b = y % 14, v = 158 + Math.sin(a / 16 * 6.283) * 44 - (b < 2 ? 54 : 0) + (b > 11 ? 16 : 0) + f(x, y) * 10 + nz(12); return [v, v + 1, v + 4]; });
  T.thatch = mk((x, y) => { const v = f(x * 7, y) * 22 + nz(44) - (y % 42 < 3 ? 30 : 0); return [168 + v, 146 + v, 104 + v * .8]; });
  T.straw = mk((x, y) => { const v = f(x * 8, y) * 30 + nz(46); return [186 + v, 160 + v, 104 + v]; });
  T.cloth = mk((x, y) => { const v = ((x + y) & 1 ? 8 : -8) + f(x, y * 2) * 14 + nz(8); return [196 + v, 196 + v, 196 + v]; });
  T.lattice = mk((x, y) => { const a = x % 16 < 5 || y % 16 < 4, e = x < 6 || x > 121 || y < 6 || y > 121, v = nz(10); return a || e ? [126 + v, 92 + v, 64 + v] : [44 + v, 34 + v, 28 + v]; });
  T.shoji = mk((x, y) => { const a = x % 32 < 2 || y % 26 < 2 || x < 4 || x > 123 || y < 4 || y > 98, v = nz(5); return y > 98 ? [118 + v, 88 + v, 62 + v] : a ? [104 + v, 78 + v, 56 + v] : [240 + v, 235 + v, 218 + v]; });
  T.tatami = mk((x, y) => { const v = (x % 3 ? 6 : -10) + nz(9), e = y % 64 < 4; return e ? [70 + v, 78 + v, 60 + v] : [176 + v, 172 + v, 116 + v]; });
  // 地下へ続く階段：下へ行くほど暗い
  T.down = mk((x, y) => { const k = 9 - (y / 128 * 9 | 0), m = k * 5, q = y / 128 * 9 % 1, v = x < m || x > 128 - m ? 26 : (q < .4 ? 150 : 96) * Math.max(.05, 1 - k * .105) + nz(6); return [v, v * .96, v * .88]; });
  T.mask = pic([244, 240, 230], g => {                                  // 案内人の面：白木に、細い目と、藍と金のすじ
    g.strokeStyle = '#26324c'; g.lineWidth = 5; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(64 + s * 16, 60); g.quadraticCurveTo(64 + s * 32, 48, 64 + s * 46, 52); g.stroke(); g.strokeStyle = '#c79a3c'; for (const k of [0, 1]) { g.lineWidth = 3; g.beginPath(); g.moveTo(64 + s * 34, 80 + k * 10); g.lineTo(64 + s * 54, 76 + k * 13); g.stroke(); } g.strokeStyle = '#26324c'; g.lineWidth = 5; }
    g.fillStyle = '#26324c'; g.beginPath(); g.ellipse(64, 90, 6, 4.4, 0, 0, 7); g.fill(); g.strokeStyle = '#c79a3c'; g.lineWidth = 4; g.beginPath(); g.arc(64, 24, 9, .4, 2.7); g.stroke();
  });
  T.meg = pic([226, 226, 218], g => { g.fillStyle = '#23323c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#e8ece8'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M.E.G.', 64, 46); g.font = 'bold 21px sans-serif'; g.fillText('前哨基地', 64, 88); });
  T.map = pic([222, 208, 172], g => {
    const P = (x, y) => [64 + (x - 80) * 1.08, 62 + (y - 86) * 1.08], dot = (k, c, r = 6) => { g.fillStyle = c; g.beginPath(); g.arc(...P(...FN_AT[k]), r, 0, 7); g.fill(); }; g.strokeStyle = '#8a6d46'; g.lineWidth = 4; for (const l of [['shrine', 'town'], ['town', 'meg'], ['town', 'power'], ['power', 'lake']]) { g.beginPath(); g.moveTo(...P(...FN_AT[l[0]])); g.lineTo(...P(...FN_AT[l[1]])); g.stroke(); }
    dot('lake', '#3fc9d6', 14); dot('shrine', '#3b3f48'); dot('town', '#a5683c', 9); dot('power', '#c79a3c'); dot('meg', '#23323c'); dot('tower', '#6a4634'); g.fillStyle = '#2f2a22'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; const t = (k, s, d = 17) => { const [x, y] = P(...FN_AT[k]); g.fillText(s, x, y + d); }; t('shrine', '社', -10); t('town', '人里', 22); t('lake', '光る湖', 4); t('power', '水車', -9); t('meg', 'M.E.G.'); t('tower', '大塔');
  });
  T.dash = mk(() => [230, 230, 226].map(v => v + nz(12)));
  // ---- 石畳（2 マス四方でくり返す）：互い違いの、大きさのちがう平たい石 ----
  { const G = T.pave = new Uint8Array(65536); let y = 0, r = 0; while (y < 256) { const h = Math.min(256 - y, 34 + (R() * 3 | 0) * 4); const H2 = 256 - y - h < 30 ? 256 - y : h, off = R() * 60 | 0, cut = [0]; while (cut[cut.length - 1] < 256) cut.push(Math.min(256, cut[cut.length - 1] + 46 + (R() * 34 | 0))); for (let i = 0; i + 1 < cut.length; i++) { const v = 148 + R() * 44; for (let b = y; b < y + H2; b++) for (let a = cut[i]; a < cut[i + 1]; a++) { const e = Math.min(a - cut[i], cut[i + 1] - 1 - a, b - y, y + H2 - 1 - b), n = f(a / 2, b / 2) * 13 + nz(20); G[(b << 8) + ((a + off) & 255)] = Math.max(20, Math.min(255, e < 2 ? 82 + n : v + n - (e < 4 ? 14 : 0))); } } y += H2; r++; } }
  // ---- 葉の房（広葉樹・杉）と、田の苗 ----
  const card = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g); return l93Mips(w, h, g.getImageData(0, 0, w, h).data); }, rr = (a, b) => a + R() * (b - a);
  const leafy = (n, len, wd, col, hang) => [0, 1, 2, 3].map(() => card(256, 256, g => {
    const lob = Array.from({ length: 6 }, () => [128 + rr(-50, 50), 128 + rr(-46, 46), rr(42, 64)]); for (let i = 0; i < n; i++) { const q = i / n, [x, y, r] = lob[i % 6], a = rr(0, 6.28), d = r * Math.sqrt(R()), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * .9, c = col(q, Y); if (X < 10 || Y < 10 || X > 246 || Y > 246) continue; g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; g.beginPath(); g.ellipse(X, Y, len * rr(.7, 1.2), wd, hang ? 1.57 + rr(-.6, .6) : rr(0, 6.28), 0, 7); g.fill(); }
  }));
  T.leaf = leafy(620, 9, 4.6, (q, y) => { const v = .62 + q * .5 - (y - 128) * .0016; return [96 * v + rr(-8, 14), 146 * v + rr(-10, 10), 58 * v]; });
  T.cedar = leafy(700, 11, 3.2, (q, y) => { const v = .5 + q * .5 - (y - 128) * .002; return [58 * v + rr(-6, 8), 98 * v + rr(-8, 8), 56 * v]; }, true);
  T.rice = [0, 1].map(() => card(64, 64, g => { for (let i = 0; i < 26; i++) { const x = rr(18, 46); g.strokeStyle = `rgb(${rr(110, 160) | 0},${rr(160, 200) | 0},${rr(60, 84) | 0})`; g.lineWidth = 2.6; g.beginPath(); g.moveTo(32 + (x - 32) * .3, 64); g.quadraticCurveTo(x, 34, x + rr(-13, 13), rr(5, 26)); g.stroke(); } }));
  return T;
}

// ================= 木の形 =================
// 桜（Level 393η）と同じ作りの、枝と房。房の絵だけを、葉に替える
function fnShapes() {
  if (FNS) return FNS; const T = fnTex(), S = FNS = { broad: [], cedar: [] }, bake = (s, tex) => { const p = L93T.puff; L93T.puff = tex; s.imp = l93Bake(s); L93T.puff = p; s.tex = tex; return s; };
  for (let k = 0; k < 4; k++) { const s = l93Shape(5200 + k * 41); s.C = s.C.map(c => [c[0], c[1], c[2], c[3] * 1.14, c[4] * .96, c[5], c[6]]); S.broad.push(bake(s, T.leaf)); }
  for (let k = 0; k < 3; k++) {
    const R = mulberry32(6100 + k), C = [], L = [[0, 0, -.1, 0, 0, 1.2, .1, .078], [0, 0, 1.2, 0, 0, 3, .078, .02]];
    for (let j = 0; j < 11; j++) { const z = .74 + j * .225, r = .66 * (1 - j / 11.6), n = Math.max(1, Math.round(6 * (1 - j / 13))); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + j * 1.9 + R() * .5, d = r * (.62 + R() * .34), nx = Math.cos(a), ny = Math.sin(a); C.push([nx * d, ny * d, z + R() * .1, .52 - j * .02, .86 + .3 * (nx * L93_SUN[0] + ny * L93_SUN[1]) + j * .014, R() * 4 | 0, R() < .5]); if (i % 2 === 0) L.push([0, 0, z - .06, nx * d, ny * d, z, .018, .006]); } } C.push([0, 0, 3.14, .3, 1.08, 0, false]); S.cedar.push(bake({ S: L, C }, T.cedar));
  }
  return S;
}

// ================= 組み立ての道具 =================
// a：置いたときの向き（光の当たり方を決める）。正面は +y。l2Kit に、斜めの面と、絵の面を足したもの
function fnKit(a = 0, dim = 1) {
  const c = Math.cos(a), s = Math.sin(a), S = L93_SUN, lit = (p, n) => { const nx = n[0] * c - n[1] * s, ny = n[0] * s + n[1] * c; return dim * (.55 + .52 * Math.max(0, nx * S[0] + ny * S[1] + n[2] * S[2]) + .07 * n[2]); }, B = l2Kit(null, [], lit), V = l2V;
  B.face = (p, U, tex, col, up, emit) => { let n = V.unit(V.cross(V.sub(p[1], p[0]), V.sub(p[2], p[0]))); if (n[0] === 0 && n[1] === 0 && n[2] === 0) n = V.unit(V.cross(V.sub(p[2], p[0]), V.sub(p[3], p[0]))); if (n[0] * up[0] + n[1] * up[1] + n[2] * up[2] < 0) n = n.map(v => -v); B.quad(p, U, n, tex, col, null, emit); return B.Q[B.Q.length - 1]; };
  B.pic = (x, y, wd, z0, z1, tex, col, emit) => { B.quad([[x - wd / 2, y, z1], [x + wd / 2, y, z1], [x + wd / 2, y, z0], [x - wd / 2, y, z0]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 1, 0], tex, col, null, emit); return B.Q[B.Q.length - 1]; };   // 正面を向いた絵
  B.bk = (x0, y0, x1, y1, z0, z1, tex, col, o) => B.box([x0, y0, z0], [x1, y1, z1], tex, col, o);
  B.ball = (x, y, z, r, tex, col, h = r, seg = 8, emit) => B.lathe([x, y, z], [0, 0, 1], [0, 1, 2, 3, 4, 5].map(k => { const t = -1.5708 + k * .62832; return [Math.max(.0001, Math.cos(t) * r), Math.sin(t) * h]; }), tex, col, seg, emit);
  return B;
}
function fnPlace(Q, x, y, a = 0) {
  const c = Math.cos(a), s = Math.sin(a); return Q.map(q => { const P = q.P.slice(); for (let k = 0; k < 12; k += 3) { const u = P[k], v = P[k + 1]; P[k] = x + u * c - v * s; P[k + 1] = y + u * s + v * c; } return { ...q, P, nx: q.nx * c - q.ny * s, ny: q.nx * s + q.ny * c }; });
}
// 反りのある屋根（入母屋・寄棟・切妻）。hx, hy：軒までの半分 / z0：軒の高さ / g：破風の始まり（0 寄棟〜1 切妻）/ lift：軒の隅の反り
function fnRoof(B, T, cx, cy, hx, hy, z0, rise, o = {}) {
  const { g = .55, gx = .74, lift = .16, tex = T.tile, col = [104, 108, 116], pw = 1.4, thick = .07, rim = [92, 66, 48] } = o, N = 5, M = o.m || 6, ss = [...new Set([0, .25, g, .75, 1, .5])].sort((a, b) => a - b), Z = s => z0 + rise * Math.pow(1 - s, pw), X = s => s <= g ? hx * gx : hx * (gx + (1 - gx) * (s - g) / (1 - g || 1)), L = (s, u) => lift * s ** 3 * Math.abs(u) ** 5;
  let run = 0;
  for (let i = 0; i + 1 < ss.length; i++) {
    const a = ss[i], b = ss[i + 1], ln = Math.hypot((b - a) * hy, Z(a) - Z(b));
    for (const f of [-1, 1]) for (let m = 0; m < M; m++) { const u = -1 + 2 * m / M, v = -1 + 2 * (m + 1) / M, p = (s, q) => [cx + X(s) * q, cy + f * hy * s, Z(s) + L(s, q)]; B.face([p(a, u), p(a, v), p(b, v), p(b, u)], [X(a) * u, run, X(a) * v, run, X(b) * v, run + ln, X(b) * u, run + ln], tex, col, [0, f, 1]); }
    if (a >= g - 1e-6) for (const f of [-1, 1]) for (let m = 0; m < 4; m++) { const u = -1 + m / 2, v = u + .5, p = (s, q) => [cx + f * X(s), cy + hy * s * q, Z(s) + L(s, q)]; B.face([p(a, u), p(a, v), p(b, v), p(b, u)], [hy * a * u, run, hy * a * v, run, hy * b * v, run + ln, hy * b * u, run + ln], tex, col, [f, 0, 1]); }
    else for (const f of [-1, 1]) { const x = cx + f * (hx * gx - .12); B.face([[x, cy - hy * a, Z(a) - .02], [x, cy + hy * a, Z(a) - .02], [x, cy + hy * b, Z(b) - .02], [x, cy - hy * b, Z(b) - .02]], [-hy * a, -Z(a), hy * a, -Z(a), hy * b, -Z(b), -hy * b, -Z(b)], T.plaster, [176, 168, 150], [f, 0, 0]); for (const e of [-1, 1]) B.face([[cx + f * hx * gx, cy + e * hy * a, Z(a) + .02], [cx + f * hx * gx, cy + e * hy * b, Z(b) + .02], [cx + f * hx * gx, cy + e * hy * b, Z(b) - .11], [cx + f * hx * gx, cy + e * hy * a, Z(a) - .11]], [0, 0, 1, 0, 1, .1, 0, .1], T.post, rim, [f, 0, 0]); }
    run += ln;
  }
  // 軒先の板と、軒裏
  for (const f of [-1, 1]) { for (let m = 0; m < M; m++) { const u = -1 + 2 * m / M, v = u + 2 / M, z = q => z0 + L(1, q); B.face([[cx + hx * u, cy + f * hy, z(u)], [cx + hx * v, cy + f * hy, z(v)], [cx + hx * v, cy + f * hy, z(v) - thick], [cx + hx * u, cy + f * hy, z(u) - thick]], [0, 0, 1, 0, 1, .1, 0, .1], T.post, rim, [0, f, 0]); } if (g < 1) for (let m = 0; m < 4; m++) { const u = -1 + m / 2, v = u + .5, z = q => z0 + L(1, q); B.face([[cx + f * hx, cy + hy * u, z(u)], [cx + f * hx, cy + hy * v, z(v)], [cx + f * hx, cy + hy * v, z(v) - thick], [cx + f * hx, cy + hy * u, z(u) - thick]], [0, 0, 1, 0, 1, .1, 0, .1], T.post, rim, [f, 0, 0]); } }
  const n = Math.max(2, Math.ceil(hx)); for (let k = 0; k < n; k++) { const a = cx - hx + 2 * hx * k / n, b = a + 2 * hx / n; B.face([[a, cy - hy, z0 - thick], [b, cy - hy, z0 - thick], [b, cy + hy, z0 - thick], [a, cy + hy, z0 - thick]], [a, 0, b, 0, b, hy * 2, a, hy * 2], T.wood, [104, 82, 62], [0, 0, -1]); }
  // 棟と、端の飾り瓦
  const e = hx * gx + .04, zt = z0 + rise, r = o.ridge || .08; B.bk(cx - e, cy - r, cx + e, cy + r, zt - .06, zt + r * 1.7, tex, col.map(v => v * .86)); for (const f of [-1, 1]) B.bk(cx + f * e - .05, cy - r * 1.4, cx + f * e + .05, cy + r * 1.4, zt - .1, zt + r * 3, T.plain, col.map(v => v * .7));
}
// 前へ張り出す破風。prof：[横, 高さ]（真ん中から端へ）/ yF〜yB：手前〜奥 / zb：下をふさぐ高さ（null なら開けたまま）
function fnGable(B, T, cx, prof, yF, yB, zb, o = {}) {
  const { col = [104, 108, 116], rim = [96, 68, 50], gold = [206, 164, 78] } = o; let run = 0;
  for (let i = 0; i + 1 < prof.length; i++) {
    const [a, za] = prof[i], [b, zc] = prof[i + 1], ln = Math.hypot(b - a, zc - za);
    for (const f of [-1, 1]) {
      const x0 = cx + f * a, x1 = cx + f * b; B.face([[x0, yF, za], [x1, yF, zc], [x1, yB, zc], [x0, yB, za]], [yF, run, yF, run + ln, yB, run + ln, yB, run], T.tile, col, [0, 0, 1]); B.face([[x0, yF, za - .1], [x1, yF, zc - .1], [x1, yB, zc - .1], [x0, yB, za - .1]], [0, 0, 1, 0, 1, 1, 0, 1], T.wood, [96, 74, 56], [0, 0, -1]);
      B.face([[x0, yF + .01, za + .015], [x1, yF + .01, zc + .015], [x1, yF + .01, zc - .11], [x0, yF + .01, za - .11]], [0, 0, 1, 0, 1, .1, 0, .1], T.post, rim, [0, 1, 0]); B.face([[x0, yF + .014, za - .012], [x1, yF + .014, zc - .012], [x1, yF + .014, zc - .032], [x0, yF + .014, za - .032]], [0, 0, 1, 0, 1, .1, 0, .1], T.plain, gold, [0, 1, 0]);
      if (zb !== null && za - .1 > zb) B.face([[x0, yF - .1, za - .06], [x1, yF - .1, Math.max(zb, zc - .06)], [x1, yF - .1, zb], [x0, yF - .1, zb]], [a, -za, b, -zc, b, -zb, a, -zb], T.lattice, [170, 150, 130], [0, 1, 0]);
    }
    run += ln;
  }
  const z = prof[0][1]; B.bk(cx - .05, yB, cx + .05, yF + .02, z - .02, z + .07, T.tile, col.map(v => v * .85)); B.bk(cx - .08, yF - .02, cx + .08, yF + .05, z - .04, z + .15, T.plain, col.map(v => v * .7));
  B.lathe([cx, yF + .015, z - .2], [0, 1, 0], [[.075, 0], [.075, .015], [.02, .03], [0, .03]], T.plain, gold, 6);                       // 破風の下の金具
}
// 注連縄：真ん中の太い、よじれた縄。垂れは pts の高さで決める
function fnRope(B, T, w2, y, z, r) {
  const at = u => [u * w2, y, z - .07 * (1 - u * u)], col = [214, 190, 128]; for (let k = 0; k < 8; k++) { const u = -1 + k / 4, v = u + .25, q = r * (1.15 - .75 * Math.abs((u + v) / 2)); B.tube([at(u - .01), at(v + .01)], q, T.straw, col, 7); }
  for (let k = 0; k < 15; k++) { const u = -.94 + k * .134, q = r * (1.22 - .75 * Math.abs(u)), p = at(u); B.tube([[p[0] - q * .7, y + q * .5, p[2] - q * .9], [p[0], y + q * 1.05, p[2]], [p[0] + q * .7, y + q * .5, p[2] + q * .9]], .011, T.straw, [178, 150, 92], 4, 0); }
  for (const u of [-.72, -.26, .26, .72]) { const p = at(u), q = r * (1.15 - .75 * Math.abs(u)); fnShide(B, T, p[0], y + q * .7, p[2] - q * .8); }
  for (const u of [-.5, 0, .5]) { const p = at(u); B.lathe([p[0], y, p[2] - r * .6], [0, 0, -1], [[.014, 0], [.03, .05], [.044, .17], [.001, .172]], T.straw, col, 7); }
}
// 紙垂：互い違いに折れて下がる、白い紙
function fnShide(B, T, x, y, z, s = 1) { for (let k = 0; k < 4; k++) { const a = x + (k & 1 ? .032 : 0) * s - .036 * s, t = z - k * .058 * s, d = y + (k & 1 ? .014 : 0); B.quad([[a, d, t], [a + .052 * s, d, t], [a + .052 * s, d, t - .072 * s], [a, d, t - .072 * s]], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 0], T.plain, [252, 252, 248]); const q = B.Q[B.Q.length - 1]; q.two = true; } }

// ================= 建物 =================
// 黒い瓦屋根の社。原点は正面の壁の真ん中、手前が +y
function fnShrine(T) {
  const B = fnKit(0), W1 = [150, 118, 88], DK = [116, 86, 62], ST = [196, 196, 190], GD = [206, 164, 78];
  B.bk(-3.5, -3.95, 3.5, .75, 0, .16, T.stone, ST); B.bk(-3, -3.6, 3, .42, .16, .34, T.wood, W1);
  for (let k = 0; k < 4; k++) B.bk(-.95, .42 + k * .2, .95, .62 + k * .2, 0, .34 - k * .085, T.wood, [168, 136, 104]);                       // 短い階段
  for (const s of [-1, 1]) { B.tube([[s * 1, .44, .62], [s * 1, 1.2, .36]], .022, T.post, DK, 6); B.bk(s * 1 - .035, 1.16, s * 1 + .035, 1.23, 0, .44, T.post, DK); B.ball(s, 1.195, .47, .04, T.plain, GD); for (const z of [.44, .56]) B.bk(s * 1.02, .36, s * 3, .4, z, z + .03, T.post, DK); for (let k = 0; k < 6; k++) B.bk(s * (1.04 + k * .39) - .02, .36, s * (1.04 + k * .39) + .02, .4, .34, .6, T.post, DK); for (const z of [.44, .56]) B.bk(s * 2.96, -3.5, s * 3, .4, z, z + .03, T.post, DK); }
  // 壁・柱・扉
  B.bk(-2.3, -3.2, 2.3, -.02, .34, 1.52, T.wood, W1, { skip: ['+y'] }); for (const x of [-2.3, -1.5, -.68, .68, 1.5, 2.3]) B.bk(x - .06, -.07, x + .06, .05, .34, 1.52, T.post, DK); for (const s of [-1, 1]) for (const y of [-1.05, -2.1, -3.2]) B.bk(s * 2.3 - .06, y - .06, s * 2.3 + .06, y + .06, .34, 1.52, T.post, DK);
  for (const s of [-1, 1]) { B.pic(s * 1.9, -.02, .72, .5, 1.2, T.lattice); B.pic(s * 1.09, -.02, .72, .5, 1.2, T.lattice); B.pic(s * .31, -.02, .6, .36, 1.2, T.lattice, [214, 200, 180]); B.bk(s * .05 - .012, -.02, s * .05 + .012, .012, .7, .78, T.plain, GD); B.bk(s * .68, -.04, s * 2.3, .02, .34, .5, T.wood, W1); }
  B.bk(-2.36, -.06, 2.36, .07, 1.2, 1.28, T.post, DK); B.pic(0, -.01, 4.6, 1.28, 1.52, T.plaster); for (let k = 0; k < 9; k++) B.bk(-2.2 + k * .55 - .05, -.02, -2.2 + k * .55 + .05, .16, 1.36, 1.5, T.post, DK);
  fnRoof(B, T, 0, -1.6, 3.45, 2.75, 1.56, 1.8, { g: .55, gx: .76, lift: .24, m: 8, ridge: .11 });
  // 千鳥破風（三角）と、手前の唐破風（弓なり）
  const chi = [0, .2, .4, .6, .8, 1].map(u => [u * 1.45, 1.86 + 1.18 * Math.pow(1 - u, 1.35) + .05 * u ** 4]); fnGable(B, T, 0, chi, .52, -1.5, 1.8); B.pic(0, .43, .3, 2.14, 2.42, T.plaster, [220, 214, 200]); B.bk(-.02, .425, .02, .46, 2, 2.6, T.post, DK);
  const kara = [0, .12, .26, .4, .55, .72, .88, 1].map(u => [u * 1.62, 1.5 + .44 * (.5 + .5 * Math.cos(Math.min(1, u * 1.22) * 3.1416)) + .07 * u ** 5]); fnGable(B, T, 0, kara, 1.62, -.4, null);
  for (const s of [-1, 1]) { B.bk(s * 1.08 - .13, 1.27, s * 1.08 + .13, 1.53, 0, .09, T.stone, ST); B.bk(s * 1.08 - .07, 1.33, s * 1.08 + .07, 1.47, .09, 1.36, T.post, W1); B.bk(s * 1.08 - .06, 0, s * 1.08 + .06, 1.4, 1.28, 1.38, T.post, DK); B.bk(s * 1.16, 1.36, s * 1.36, 1.44, 1.2, 1.32, T.post, DK); }
  B.bk(-1.2, 1.34, 1.2, 1.46, 1.24, 1.38, T.post, DK); for (const x of [-.6, 0, .6]) B.bk(x - .07, 1.35, x + .07, 1.45, 1.38, 1.52, T.post, DK); fnRope(B, T, 1.02, 1.5, 1.2, .07);
  // 鈴と、鈴の緒
  B.lathe([0, 1.1, 1.24], [0, 0, -1], [[.001, 0], [.05, .02], [.07, .07], [.06, .12], [.001, .14]], T.plain, GD, 9); B.tube([[0, 1.1, 1.12], [0, 1.1, .5]], .022, T.straw, [198, 176, 128], 6); for (let k = 0; k < 4; k++) B.lathe([0, 1.1, 1.04 - k * .13], [0, 0, -1], [[.022, 0], [.03, .03], [.022, .06]], T.cloth, k & 1 ? [70, 92, 140] : [236, 230, 214], 6);
  // 賽銭箱
  B.bk(-.56, 1.68, .56, 2.12, .05, .32, T.wood, [142, 106, 76]); for (const x of [-.5, .5]) B.bk(x - .05, 1.7, x + .05, 2.1, 0, .05, T.post, DK); B.bk(-.6, 1.64, .6, 1.69, .3, .36, T.post, DK); B.bk(-.6, 2.11, .6, 2.16, .3, .36, T.post, DK); for (let k = 0; k < 9; k++) B.bk(-.52 + k * .125, 1.68, -.48 + k * .125, 2.12, .31, .345, T.post, DK); B.pic(0, 2.165, .5, .1, .26, l11Sign('奉 納', '#7c5a3c', '#efe2c0', 3.1));
  return B.Q;
}
// 石灯籠
function fnToro(T) { const B = fnKit(0), S = [196, 198, 190], u = [0, 0, 1]; B.lathe([0, 0, 0], u, [[.19, 0], [.19, .06], [.13, .1], [.07, .13], [.062, .42], [.07, .45], [.15, .5], [.15, .55]], T.stone, S, 6); B.bk(-.085, -.085, .085, .085, .55, .7, T.stone, S); for (const [x, y, a, b] of [[0, .087, .05, .002], [0, -.087, .05, .002], [.087, 0, .002, .05], [-.087, 0, .002, .05]]) B.bk(x - a, y - b, x + a, y + b, .575, .675, T.plain, [70, 58, 40]); B.lathe([0, 0, .7], u, [[.2, 0], [.21, .03], [.12, .1], [.05, .15], [.03, .16], [.045, .2], [.03, .24], [.001, .27]], T.stone, S, 6); return B.Q; }
// 絵馬掛け：屋根付きの板に、小さな木の札が、いく段も下がる
function fnEma(T) {
  const B = fnKit(1.57), R = mulberry32(99), D = [122, 90, 64]; for (const x of [-1.1, 1.1]) { B.bk(x - .045, -.045, x + .045, .045, 0, 1, T.post, D); B.bk(x - .035, -.26, x + .035, .26, .04, .1, T.post, D); } B.bk(-1.1, -.02, 1.1, .02, .22, .92, T.wood, [150, 118, 88]);
  for (let j = 0; j < 3; j++) { const z = .84 - j * .21; B.bk(-1.06, .02, 1.06, .045, z, z + .018, T.post, D); for (let i = 0; i < 13; i++) { if (R() < .14) continue; const x = -.95 + i * .158 + (R() - .5) * .03, y = .055 + R() * .012, v = 200 + R() * 36, c = [v, v * .8, v * .56]; B.bk(x - .055, y, x + .055, y + .009, z - .1, z - .01, T.plain, c); B.face([[x - .055, y + .009, z - .01], [x, y + .009, z + .028], [x, y + .009, z + .028], [x + .055, y + .009, z - .01]], [0, 0, 1, 0, 1, 1, 0, 1], T.plain, c, [0, 1, 0]); B.bk(x - .03, y + .0095, x + .03, y + .011, z - .075, z - .04, T.plain, [[150, 70, 60], [70, 90, 130], [90, 120, 70]][R() * 3 | 0]); B.bk(x - .004, y, x + .004, y + .012, z + .02, z + .05, T.plain, [170, 60, 50]); } }
  fnRoof(B, T, 0, 0, 1.36, .42, 1, .3, { g: 1, gx: 1, lift: .04, m: 3, ridge: .04, thick: .04 }); return B.Q;
}
// 手水舎：石の鉢に、細い水が落ちつづける
function fnTemizu(T) {
  const B = fnKit(-1.57), D = [130, 98, 70], S = [180, 184, 180]; for (const x of [-.8, .8]) for (const y of [-.55, .55]) B.bk(x - .045, y - .045, x + .045, y + .045, 0, 1.02, T.post, D); for (const y of [-.55, .55]) B.bk(-.86, y - .03, .86, y + .03, .92, 1, T.post, D);
  B.bk(-.55, -.24, .55, -.17, .06, .28, T.stone, S); B.bk(-.55, .17, .55, .24, .06, .28, T.stone, S); for (const s of [-1, 1]) B.bk(s * .55 - .035, -.24, s * .55 + .035, .24, .06, .28, T.stone, S); B.bk(-.5, -.18, .5, .18, 0, .1, T.stone, S); B.quad([[-.52, -.17, .25], [.52, -.17, .25], [.52, .17, .25], [-.52, .17, .25]], [0, 0, 1, 0, 1, .4, 0, .4], [0, 0, 1], T.plain, [120, 196, 206], null, [.95, 1.02, 1.04]);
  B.tube([[0, -.5, .06], [0, -.42, .5], [0, -.05, .42]], .026, T.post, [120, 150, 86], 7); B.tube([[0, -.05, .41], [0, -.02, .25]], .009, T.plain, [190, 226, 232], 5); for (const x of [-.3, .1, .34]) { B.tube([[x, -.24, .29], [x + .04, .24, .3]], .008, T.post, [206, 176, 128], 5); B.lathe([x + .04, .22, .28], [0, 0, 1], [[.03, 0], [.034, .05]], T.post, [214, 184, 134], 7); }
  fnRoof(B, T, 0, 0, 1.15, .95, 1.02, .5, { g: .5, gx: .7, lift: .08, m: 4, ridge: .05, thick: .05 }); return B.Q;
}
// 里の家。o：{ hx, hy, H, thatch, open（手前が開いた、上がれる家）, noren, sign, seed }
function fnHouse(T, a, o) {
  const B = fnKit(a), R = mulberry32(o.seed), { hx, hy, H = 1.04 } = o, D = [104, 78, 56], WL = [[226, 218, 200], [208, 192, 160], [214, 206, 192]][o.seed % 3], F = .13;
  B.bk(-hx - .1, -hy - .1, hx + .1, hy + .1, 0, F, T.stone, [176, 172, 160]);
  if (o.open) {                                                          // 貸してもらえる家：畳・囲炉裏・布団
    const th = .06; B.bk(-hx, -hy, hx, -hy + th, F, H, T.plaster, WL); for (const s of [-1, 1]) B.bk(s * hx - (s > 0 ? th : 0), -hy, s * hx + (s < 0 ? th : 0), hy, F, H, T.plaster, WL); B.quad([[-hx + th, -hy + th, F + .012], [hx - th, -hy + th, F + .012], [hx - th, hy - .3, F + .012], [-hx + th, hy - .3, F + .012]], [0, 0, hx * 2, 0, hx * 2, hy * 2, 0, hy * 2], [0, 0, 1], T.tatami); B.bk(-hx, hy - .3, hx, hy + .22, F - .02, F + .02, T.wood, [170, 134, 98]);
    B.bk(-hx + th, -hy + th, hx - th, hy, H - .015, H, T.wood, [120, 94, 70]); for (const s of [-1, 1]) B.bk(s * (hx - .42) - .4, hy - .1, s * (hx - .42) + .4, hy - .07, F, .82, T.shoji, undefined, { fit: 'y' }); B.bk(-hx, hy - .12, hx, hy - .04, .82, H, T.plaster, WL);
    const f = [.1, .1]; B.bk(f[0] - .26, f[1] - .26, f[0] + .26, f[1] + .26, F, F + .035, T.post, D); B.bk(f[0] - .2, f[1] - .2, f[0] + .2, f[1] + .2, F + .03, F + .04, T.stone, [150, 146, 140]); for (let k = 0; k < 4; k++) B.tube([[f[0], f[1], F + .05], [f[0] + Math.cos(k * 1.6) * .12, f[1] + Math.sin(k * 1.6) * .12, F + .06]], .014, T.post, [70, 50, 40], 5); B.lathe([f[0], f[1], F + .04], [0, 0, 1], [[.05, 0], [.03, .04], [.001, .09]], T.plain, [255, 150, 60], 6, [2, 1.1, .4]); B.tube([[f[0], f[1], H], [f[0], f[1], .42]], .008, T.post, [60, 50, 44], 5); B.lathe([f[0], f[1], .26], [0, 0, 1], [[.03, 0], [.085, .03], [.09, .09], [.06, .13], [.02, .14], [.018, .16], [.001, .165]], T.plain, [58, 58, 62], 9);
    B.bk(-hx + .2, -hy + .2, -hx + .85, -hy + 1.05, F + .01, F + .07, T.cloth, [226, 222, 210]); B.bk(-hx + .18, -hy + .42, -hx + .87, -hy + 1.08, F + .06, F + .105, T.cloth, [96, 120, 158]); B.bk(-hx + .32, -hy + .22, -hx + .72, -hy + .38, F + .06, F + .12, T.cloth, [240, 236, 226]); B.bk(hx - .7, -hy + .08, hx - .1, -hy + .42, F, .62, T.wood, [134, 100, 70]); for (const z of [.26, .4, .53]) B.bk(hx - .68, -hy + .42, hx - .12, -hy + .43, z, z + .012, T.plain, [60, 46, 36]); B.lathe([hx - .4, -hy + .24, .62], [0, 0, 1], [[.04, 0], [.06, .05], [.03, .1], [.036, .13]], T.plain, [96, 130, 140], 8);
  } else {
    B.bk(-hx, -hy, hx, hy, F, H, T.plaster, WL); for (const y of [-1, 1]) for (let k = 0; k <= 4; k++) { const x = -hx + hx * k / 2; B.bk(x - .04, y * hy - .03, x + .04, y * hy + .03, F, H, T.post, D); } B.bk(-hx - .02, -hy - .02, hx + .02, hy + .02, F, F + .2, T.wood, [122, 94, 70]); B.bk(-hx - .02, -hy - .02, hx + .02, hy + .02, .84, .89, T.post, D);
    const dx = (o.seed & 1 ? 1 : -1) * hx * .42; for (const s of [-1, 1]) B.pic(dx + s * .24, hy + .034, .48, F, .84, T.shoji); B.pic(-dx, hy + .034, hx * .7, .36, .78, T.lattice); B.bk(-dx - hx * .4, hy, -dx + hx * .4, hy + .22, F - .02, F + .05, T.wood, [170, 134, 98]); for (const s of [-1, 1]) B.pic(-dx + s * hx * .2, hy + .036, .02, .36, .78, T.post, D);
    if (o.noren) for (let k = 0; k < 4; k++) { const x = dx - .36 + k * .24; B.bk(x - .115, hy + .1, x + .115, hy + .108, .62, .86, T.cloth, o.noren); } if (o.sign) { B.bk(dx - .02, hy + .03, dx + .02, hy + .36, .96, .985, T.post, D); B.bk(dx + .5, hy + .06, dx + .54, hy + .4, .5, .98, T.post, [170, 134, 96]); B.pic(-dx, hy + .05, .72, .84, 1.02, l11Sign(o.sign, '#5a412c', '#f1e4c2', 4)); }
    for (let k = 0; k < 3; k++) if (R() < .7) { const x = (o.seed & 1 ? -1 : 1) * (hx - .1) - .2 * k * (o.seed & 1 ? -1 : 1); B.lathe([x, hy + .3, 0], [0, 0, 1], [[.07, 0], [.1, .08], [.085, .18], [.09, .2]], T.plain, [150 - k * 22, 100, 74], 8); }
  }
  if (o.thatch) fnRoof(B, T, 0, 0, hx + .42, hy + .46, H - .02, 1.24, { g: .34, gx: .6, lift: 0, tex: T.thatch, col: [176, 170, 150], pw: 1.05, thick: .16, rim: [142, 122, 84], ridge: .1, m: 4 }); else fnRoof(B, T, 0, 0, hx + .34, hy + .42, H, .78, { g: .5, gx: .74, lift: .06, col: [112, 118, 126], m: 4 });
  // 軒先の提灯：電線の無い明かり
  for (const s of [-1, 1]) { const x = s * (hx + .12), y = hy + .22, z = .84; B.tube([[x, y, H], [x, y, z]], .005, T.plain, [60, 50, 44], 4); B.lathe([x, y, z - .15], [0, 0, 1], [[.03, 0], [.06, .03], [.066, .075], [.06, .12], [.03, .15]], T.plain, [255, 226, 170], 8, [1.16, .98, .7]); for (const e of [-.155, 0]) B.lathe([x, y, z + e - .008], [0, 0, 1], [[.034, 0], [.034, .016], [.001, .017]], T.plain, [40, 32, 28], 8); }
  return B.Q;
}
// 地下の駅（Level 20η）の入口：里の真ん中の、小さな上屋
function fnStation(T) {
  const B = fnKit(0), D = [110, 84, 60]; B.bk(-1, -1.5, 1, .7, 0, .06, T.stone, [186, 184, 176]); for (const x of [-.86, .86]) { B.bk(x - .05, .5, x + .05, .6, .06, 1.06, T.post, D); B.bk(x - .06, -1.4, x + .06, .3, .06, 1.06, T.wood, [150, 118, 88]); } B.bk(-.86, -1.42, .86, -1.36, .06, 1.06, T.wood, [150, 118, 88]);
  B.pic(0, -.52, 1.6, .06, 1.04, T.down, undefined, [.95, .95, .95]); for (const s of [-1, 1]) { B.tube([[s * .6, .3, .42], [s * .6, -.5, .36]], .02, T.plain, [170, 150, 90], 6); B.bk(s * .6 - .02, .28, s * .6 + .02, .32, .06, .42, T.plain, [170, 150, 90]); } B.bk(-.86, .5, .86, .56, .92, 1.1, T.post, D); B.pic(0, .565, 1.2, .93, 1.09, l11Sign('二月駅　のりば', '#24406c', '#f4f2e6', 7.4)); fnRoof(B, T, 0, -.4, 1.35, 1.45, 1.08, .62, { g: .55, gx: .7, lift: .08, m: 4 });
  B.bk(1.05, .5, 1.13, .58, 0, 1, T.post, D); B.pic(1.09, .59, .3, .74, .98, l11Sign('20η', '#f4f2e6', '#24406c', 1.3)); return B.Q;
}
function fnWell(T) { const B = fnKit(0), S = [176, 180, 174]; B.lathe([0, 0, 0], [0, 0, 1], [[.36, 0], [.36, .26], [.27, .26], [.27, .12]], T.stone, S, 10); for (let k = 0; k < 10; k += 2) { const p = i => [Math.cos(i * .62832) * .27, Math.sin(i * .62832) * .27, .16]; B.face([[0, 0, .16], p(k), p(k + 1), p(k + 2)], [0, 0, .3, 0, .3, .3, 0, .3], T.plain, [130, 220, 226], [0, 0, 1], [.95, 1.05, 1.08]); } for (const s of [-1, 1]) B.bk(s * .44 - .035, -.035, s * .44 + .035, .035, 0, 1, T.post, [122, 92, 66]); B.tube([[-.46, 0, .9], [.46, 0, .9]], .03, T.post, [122, 92, 66], 7); B.tube([[.08, 0, .9], [.08, 0, .52]], .008, T.straw, [190, 164, 110], 4); B.lathe([.08, 0, .38], [0, 0, 1], [[.055, 0], [.07, .13]], T.wood, [150, 116, 82], 9); fnRoof(B, T, 0, 0, .72, .52, 1, .32, { g: 1, gx: 1, lift: .02, tex: T.thatch, col: [170, 164, 146], thick: .05, m: 2, ridge: .04 }); return B.Q; }
// 水車小屋の発電所。輪は毎コマ回す（fnWheel）
function fnPower(T) {
  const B = fnKit(0), Q = [fnHouse(T, 0, { hx: 1.7, hy: 1.3, seed: 4, thatch: true, sign: '水車発電所' })].flat(), M = [120, 126, 128]; B.lathe([-1.95, .7, 0], [0, 0, 1], [[.3, 0], [.3, .1], [.2, .16], [.2, .62], [.26, .66], [.26, .72], [.05, .8], [.001, .82]], T.plain, M, 10); for (let k = 0; k < 5; k++) B.lathe([-1.95, .7, .22 + k * .08], [0, 0, 1], [[.2, 0], [.225, .02], [.2, .04]], T.plain, [186, 116, 60], 10); B.lathe([-1.95, .7, .82], [0, 0, 1], [[.001, 0], [.07, .05], [.08, .1], [.001, .18]], T.plain, [150, 240, 255], 8, [.8, 1.5, 1.7]); B.tube([[-1.95, .7, .7], [-2, .4, 1.3], [-1.6, 0, 1.2]], .02, T.plain, [60, 60, 64], 5);
  for (let k = 0; k < 3; k++) { const x = -2.6 - k * .02, y = -.8 + k * .5; B.lathe([x, y, 0], [0, 0, 1], [[.14, 0], [.14, .4], [.05, .44], [.03, .52], [.001, .53]], T.plain, [150, 156, 150], 8); } return [...Q, ...B.Q];
}
function fnWheel(T, t) { const B = fnKit(0), D = [140, 106, 76], r = .95, n = 12, c = [2.02, .1, .72], at = (a, q, x) => [c[0] + x, c[1] + Math.cos(a) * q, c[2] + Math.sin(a) * q]; for (let k = 0; k < n; k++) { const a = t + k / n * 6.2832, b = a + 6.2832 / n, nr = [0, Math.cos(a), Math.sin(a)]; for (const x of [0, .34]) { const f = B.face([at(a, r, x), at(b, r, x), at(b, r - .1, x), at(a, r - .1, x)], [0, 0, .5, 0, .5, .1, 0, .1], T.post, D, [1, 0, 0]); f.two = true; } if (k % 2 === 0) for (const x of [0, .34]) B.tube([at(a, .08, x), at(a, r - .05, x)], .024, T.post, D, 4); const p = B.face([at(a, r + .05, 0), at(a, r + .05, .34), at(a, r - .2, .34), at(a, r - .2, 0)], [0, 0, .34, 0, .34, .25, 0, .25], T.wood, D, [0, -nr[2], nr[1]]); p.two = true; } B.lathe([c[0] - .35, c[1], c[2]], [1, 0, 0], [[.06, 0], [.06, .8], [.001, .81]], T.post, D, 8); return B.Q; }
function fnMeg(T) {
  const B = fnKit(.4), G = [116, 124, 98], M = [150, 154, 150], tent = (x, y, hx, hy, h) => { for (const s of [-1, 1]) { B.face([[x - hx, y, h], [x + hx, y, h], [x + hx, y + s * hy, 0], [x - hx, y + s * hy, 0]], [0, 0, hx * 2, 0, hx * 2, 1.4, 0, 1.4], T.cloth, G, [0, s, .5]); B.face([[x + s * hx, y, h], [x + s * hx, y, h], [x + s * hx, y + hy, 0], [x + s * hx, y - hy, 0]], [0, 0, 0, 0, 1, 1, 0, 1], T.cloth, G.map(v => v * .8), [s, 0, 0]); } B.tube([[x - hx - .1, y, h], [x + hx + .1, y, h]], .02, T.plain, M, 5); };
  tent(-1.7, -.8, 1.1, .8, .92); tent(1.6, -1.3, .9, .7, .84); B.bk(-.4, -2.6, 1.6, -1.9 - .2, 0, .86, T.plain, [96, 112, 128]); for (let k = 0; k < 9; k++) B.bk(-.3 + k * .22, -2.1, -.22 + k * .22, -2.07, .06, .8, T.plain, [82, 96, 112]);
  B.tube([[0, -1.4, 0], [0, -1.4, 3.4]], .035, T.plain, M, 6); for (let k = 0; k < 4; k++) B.bk(-.3 + k * .03, -1.42, .3 - k * .03, -1.38, 2.3 + k * .3, 2.32 + k * .3, T.plain, M); for (const [x, y] of [[1.1, -.6], [-1, -.6], [0, -2.9]]) B.tube([[0, -1.4, 3], [x, y, 0]], .006, T.plain, M, 3); for (const x of [-.55, .55]) B.bk(x - .02, .9, x + .02, .94, 0, .9, T.plain, M); B.pic(0, .95, 1.1, .5, .9, T.meg); B.bk(-.55, .9, .55, .945, .5, .9, T.plain, [60, 70, 76], { skip: ['+y'] });
  B.bk(.5, -.35, 1.4, .1, .24, .27, T.wood); for (const x of [.55, 1.35]) for (const y of [-.3, .05]) B.bk(x - .02, y - .02, x + .02, y + .02, 0, .24, T.plain, M); B.bk(.65, -.25, .95, -.05, .27, .33, T.plain, [60, 66, 70]); B.pic(.8, -.045, .2, .28, .325, T.plain, undefined, [.4, 1.1, .6]); B.bk(1.1, -.2, 1.28, -.04, .27, .3, T.plain, [230, 226, 210]);
  for (const [x, y, z, s] of [[-.8, .3, 0, .18], [-.42, .36, 0, .16], [-.66, .3, .36, .14], [2.4, 0, 0, .2]]) B.bk(x - s, y - s, x + s, y + s, z, z + s * 2, T.wood, [128, 132, 104]); return B.Q;
}
// 住民の建てた大塔：平原のどこからでも見える
function fnTower(T) { const B = fnKit(0), D = [128, 96, 70]; B.bk(-4.6, -4.6, 4.6, 4.6, 0, .5, T.stone, [184, 184, 176]); let z = .5; for (let k = 0; k < 6; k++) { const r = 3.5 - k * .42, h = 1.55; B.bk(-r, -r, r, r, z, z + h, T.plaster, [220, 210, 190]); for (const a of [-1, 1]) for (let i = 0; i < 5; i++) { const x = -r + r * i / 2; B.bk(x - .09, a * r - .05, x + .09, a * r + .05, z, z + h, T.post, D); B.bk(a * r - .05, x - .09, a * r + .05, x + .09, z, z + h, T.post, D); } B.bk(-r - .3, -r - .3, r + .3, r + .3, z + .28, z + .34, T.post, D); B.pic(0, r + .055, r * .44, z + .05, z + 1.15, T.lattice); for (const s of [-1, 1]) B.pic(s * r * .5, r + .05, r * .4, z + .4, z + 1.05, T.shoji, undefined, [1.02, .96, .8]); z += h; fnRoof(B, T, 0, 0, r + 1.15, r + 1.15, z - .08, k === 5 ? 1.9 : .75, { g: 0, gx: .02 + (k < 5 ? .5 : 0), lift: .32, m: 6, thick: .1, ridge: .05 }); z += .42; } B.lathe([0, 0, z + 1.2], [0, 0, 1], [[.2, 0], [.06, .2], [.06, 2.4], [.001, 2.6]], T.plain, [190, 160, 90], 8); for (let k = 0; k < 6; k++) B.lathe([0, 0, z + 1.6 + k * .26], [0, 0, 1], [[.07, 0], [.2, .03], [.07, .06]], T.plain, [190, 160, 90], 8); return B.Q; }
function fnLamp(T) { const B = fnKit(0); B.bk(-.03, -.03, .03, .03, 0, 1.02, T.post, [122, 92, 66]); B.bk(-.03, -.03, .26, .03, .98, 1.02, T.post, [122, 92, 66]); B.lathe([.2, 0, .76], [0, 0, 1], [[.03, 0], [.07, .04], [.075, .09], [.07, .15], [.03, .19]], T.plain, [255, 226, 170], 8, [1.16, .98, .7]); return B.Q; }
function fnBoard(T) { const B = fnKit(0), D = [122, 92, 66]; for (const x of [-.5, .5]) B.bk(x - .035, -.035, x + .035, .035, 0, .96, T.post, D); B.bk(-.5, -.02, .5, .02, .3, .9, T.wood, D); B.pic(0, .024, .92, .33, .87, T.map); fnRoof(B, T, 0, 0, .7, .2, .96, .16, { g: 1, gx: 1, lift: 0, m: 2, ridge: .025, thick: .03 }); return B.Q; }
function fnGate(T) { const B = fnKit(0), D = [138, 104, 76]; for (const s of [-1, 1]) { B.lathe([s * 1.75, 0, 0], [0, 0, 1], [[.2, 0], [.2, .1], [.13, .12], [.115, 1.9]], T.post, D, 10); } B.bk(-2.05, -.08, 2.05, .08, 1.42, 1.58, T.post, D); B.bk(-2.4, -.12, 2.4, .12, 1.88, 2.06, T.post, D); B.bk(-2.55, -.16, 2.55, .16, 2.06, 2.14, T.tile, [96, 100, 108]); B.bk(-.13, -.07, .13, .07, 1.58, 1.88, T.post, D); fnRope(B, T, 1.6, .2, 1.36, .055); return B.Q; }

// ================= 人の姿 =================
// 丸みのある体を、回転体と管で組む。P：{ skin, hair, robe, sash, legs, hat, mask, vest, apron, child, old }。正面は +y
function fnFolk(T, P) {
  const B = fnKit(0), u = [0, 0, 1], k = P.child ? .74 : P.old ? .94 : 1, Z = v => v * k, robe = P.robe, legs = P.legs || robe, sk = P.skin, L = (x, y, z, pr, tex, col, seg = 8) => B.lathe([x * k, y * k, z * k], u, pr.map(v => [v[0] * k, v[1] * k]), tex, col, seg);
  for (const s of [-1, 1]) { B.bk(s * Z(.045) - Z(.028), -Z(.035), s * Z(.045) + Z(.028), Z(.065), 0, Z(.03), T.plain, P.vest ? [48, 44, 40] : [120, 88, 60]); if (P.legs) L(s * .043, 0, .02, [[.034, 0], [.045, .12], [.05, .27]], T.cloth, legs, 7); }
  if (!P.legs) L(0, 0, .03, [[.098, 0], [.092, .1], [.076, .24]], T.cloth, robe, 10); L(0, 0, .26, [[.076, 0], [.075, .05], [.086, .13], [.08, .175], [.036, .205]], T.cloth, robe, 10); L(0, 0, .255, [[.079, 0], [.08, .045]], T.cloth, P.sash, 10); L(0, 0, .45, [[.025, 0], [.024, .04]], T.plain, sk, 7);
  if (P.vest) { L(0, 0, .3, [[.084, 0], [.093, .08], [.086, .13]], T.cloth, P.vest, 10); for (const s of [-1, 1]) B.bk(s * Z(.045) - Z(.024), Z(.075), s * Z(.045) + Z(.024), Z(.1), Z(.31), Z(.355), T.cloth, P.vest.map(v => v * .8)); }
  if (P.apron) { const a = [[-.06, .083, .3], [.06, .083, .3], [.075, .1, .1], [-.075, .1, .1]].map(p => p.map(Z)); B.face(a, [0, 0, .5, 0, .5, .8, 0, .8], T.cloth, P.apron, [0, 1, 0]); }
  if (!P.vest) for (const s of [-1, 1]) B.face([[s * .034, .055, .46], [s * .018, .062, .462], [-s * .014, .088, .36], [s * .006, .088, .36]].map(p => p.map(Z)), [0, 0, 1, 0, 1, 1, 0, 1], T.plain, [240, 236, 224], [0, 1, 0]);   // 襟
  for (const s of [-1, 1]) { const h = P.wave && s > 0 ? [.15, .06, .5] : P.broom ? [s > 0 ? .05 : .02, .13, s > 0 ? .37 : .27] : [.07, .085, .27], e = P.wave && s > 0 ? [.14, .02, .37] : [.118, .012, .335]; B.tube([[s * .07, 0, .43], [s * e[0], e[1], e[2]], [P.broom ? h[0] : s * h[0], h[1], h[2]]].map(p => p.map(Z)), Z(P.vest ? .024 : .028), T.cloth, robe, 7, Z(.03)); B.ball(Z(P.broom ? h[0] : s * h[0]), Z(h[1]), Z(h[2] - .006), Z(.021), T.plain, sk, Z(.024), 6); }
  // 頭：髪は、うしろと上をおおう
  const hz = .533; B.ball(0, Z(.004), Z(hz), Z(.05), T.plain, sk, Z(.058), 10); B.ball(0, -Z(.012), Z(hz + .012), Z(.056), T.cloth, P.hair, Z(.058), 10); if (!P.mask && !P.hat) for (let i = 0; i < 5; i++) { const x = -.036 + i * .018; B.face([[x - .012, .034, .585], [x + .012, .034, .585], [x + .008, .053, .558], [x - .006, .053, .556]].map(p => p.map(Z)), [0, 0, .3, 0, .3, .3, 0, .3], T.cloth, P.hair, [0, 1, .3]); }
  if (P.bun) B.ball(0, -Z(.045), Z(.6), Z(.028), T.cloth, P.hair, Z(.026), 7); if (P.long) L(0, -.034, .36, [[.03, 0], [.044, .1], [.046, .17]], T.cloth, P.hair, 8);
  if (P.mask) { const m = B.pic(0, Z(.062), Z(.11), Z(.475), Z(.598), T.mask, undefined); m.two = true; B.lathe([0, Z(.055), Z(.52)], [0, 1, 0], [[Z(.022), 0], [Z(.012), Z(.026)], [.0001, Z(.032)]], T.plain, [242, 238, 228], 7); for (const s of [-1, 1]) B.lathe([s * Z(.036), Z(.03), Z(.585)], [s * .2, 0, .98], [[Z(.02), 0], [Z(.012), Z(.03)], [.0001, Z(.055)]], T.plain, [242, 238, 228], 5); }
  else {
    for (const s of [-1, 1]) { B.ball(s * Z(.019), Z(.0485), Z(.536), Z(.0058), T.plain, [34, 28, 26], Z(P.old ? .003 : .0075), 6); B.bk(s * Z(.019) - Z(.0095), Z(.0475), s * Z(.019) + Z(.0095), Z(.051), Z(.551), Z(.5535), T.plain, P.old ? [220, 218, 212] : P.hair); } B.ball(0, Z(.0535), Z(.521), Z(.0065), T.plain, sk, Z(.008), 5); B.tube([[-.013, .05, .507], [0, .052, .503], [.013, .05, .507]].map(p => p.map(Z)), Z(.0022), T.plain, [168, 84, 74], 4);
    if (P.beard) B.lathe([0, Z(.034), Z(.505)], [0, .25, -.97], [[Z(.032), 0], [Z(.024), Z(.05)], [.0001, Z(.09)]], T.cloth, [226, 224, 218], 7);
  }
  if (P.hat === 'kasa') L(0, 0, .575, [[.155, 0], [.158, .006], [.08, .05], [.001, .085]], T.straw, [206, 180, 124], 12); if (P.hat === 'cap') { L(0, -.004, .565, [[.059, 0], [.058, .03], [.04, .046], [.001, .05]], T.cloth, P.vest, 10); B.bk(-Z(.034), Z(.04), Z(.034), Z(.1), Z(.566), Z(.574), T.cloth, P.vest); } if (P.hat === 'tenugui') { L(0, -.006, .568, [[.06, 0], [.061, .022]], T.cloth, [236, 238, 240], 10); B.ball(Z(.05), Z(.03), Z(.58), Z(.012), T.cloth, [236, 238, 240], Z(.012), 5); }
  if (P.goggles) for (const s of [-1, 1]) B.lathe([s * Z(.022), Z(.05), Z(.574)], [0, 1, .3], [[Z(.017), 0], [Z(.017), Z(.012)], [.0001, Z(.013)]], T.plain, [120, 190, 196], 8);
  if (P.broom) { B.tube([[-.02, .14, .62], [.09, .16, .1]].map(p => p.map(Z)), Z(.009), T.post, [190, 164, 100], 5); B.lathe([Z(.09), Z(.16), Z(.12)], [.2, .04, -.97], [[Z(.014), 0], [Z(.05), Z(.1)], [Z(.056), Z(.125)]], T.straw, [150, 116, 70], 8); }
  return B.Q;
}
const FN_WHO = {
  guide: { name: '面の案内人', skin: [226, 190, 160], hair: [92, 62, 40], robe: [92, 112, 96], sash: [188, 150, 82], mask: true, long: true, wave: true },
  keeper: { name: '社の番人', skin: [212, 172, 140], hair: [226, 224, 218], robe: [118, 128, 146], legs: [84, 90, 102], sash: [72, 66, 58], old: true, beard: true, broom: true },
  inn: { name: '宿の女将', skin: [232, 196, 168], hair: [40, 34, 34], robe: [150, 84, 60], sash: [216, 196, 150], apron: [236, 232, 220], bun: true },
  kite: { name: '凧の子', skin: [230, 190, 158], hair: [64, 46, 36], robe: [208, 154, 62], sash: [80, 104, 138], child: true, wave: true },
  wheel: { name: '水車番', skin: [206, 164, 130], hair: [120, 116, 112], robe: [72, 88, 112], legs: [70, 66, 62], sash: [150, 108, 62], hat: 'tenugui', goggles: true, old: true },
  farm: { name: '田の人', skin: [204, 160, 124], hair: [60, 50, 44], robe: [104, 122, 84], legs: [78, 84, 100], sash: [150, 140, 116], hat: 'kasa' },
  meg: { name: 'M.E.G. の隊員', skin: [218, 180, 150], hair: [66, 50, 40], robe: [86, 96, 104], legs: [68, 72, 76], sash: [40, 40, 42], vest: [70, 84, 66], hat: 'cap' },
};
// 山のもの：藁をかぶった、大きくて、のろい、丸い生きもの
function fnBeast(T) { const B = fnKit(0, .8), u = [0, 0, 1]; for (const s of [-1, 1]) { B.lathe([s * .2, .04, 0], u, [[.16, 0], [.17, .06], [.12, .2]], T.cloth, [84, 74, 66], 8); B.tube([[s * .42, 0, .72], [s * .6, .14, .44], [s * .5, .34, .3]], .07, T.cloth, [84, 74, 66], 7); } B.lathe([0, 0, .12], u, [[.44, 0], [.52, .2], [.5, .5], [.36, .8], [.14, .98], [.05, 1.12], [.001, 1.14]], T.straw, [150, 132, 88], 12); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; B.tube([[Math.cos(a) * .47, Math.sin(a) * .47, .42], [Math.cos(a) * .58, Math.sin(a) * .58, .16]], .02, T.straw, [128, 108, 70], 4); } B.ball(0, .38, .7, .17, T.cloth, [74, 64, 58], .15, 10); for (const s of [-1, 1]) { B.ball(s * .075, .52, .73, .036, T.plain, [250, 240, 200], .036, 8, [1.2, 1.12, .8]); B.ball(s * .066, .553, .727, .012, T.plain, [20, 18, 18], .012, 6); } B.tube([[-.05, .53, .63], [0, .54, .62], [.05, .53, .63]], .009, T.plain, [40, 30, 28], 4); return B.Q; }

// ================= 地形 =================
// 地面の種類の地図と、日かげの地図に、形を塗る道具
function fnPaint(w) {
  const n = FN.N, SZ = w.SZ, K = w.kind, H = w.shade, clip = v => Math.max(0, Math.min(SZ - 1, v | 0));
  return {
    rect: (x0, y0, x1, y1, k) => { for (let y = clip(y0 * n); y < clip(y1 * n); y++) K.fill(k, y * SZ + clip(x0 * n), y * SZ + clip(x1 * n)); },
    disc: (x, y, r, k, wob = 0, only) => { const q = r + wob; for (let j = clip((y - q) * n); j <= clip((y + q) * n); j++) for (let i = clip((x - q) * n); i <= clip((x + q) * n); i++) { const dx = (i + .5) / n - x, dy = (j + .5) / n - y, a = Math.atan2(dy, dx); if (Math.hypot(dx, dy) < r + wob * (Math.sin(a * 3 + x) * .6 + Math.sin(a * 7 + y) * .4) && (only === undefined || K[j * SZ + i] === only)) K[j * SZ + i] = k; } },
    line: (p, r, k, only) => { for (let i = 0; i + 1 < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[i + 1], L = Math.hypot(bx - ax, by - ay), m = Math.ceil(L * n / 1.5); for (let j = 0; j <= m; j++) { const t = j / m, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, q = r * n; for (let b = Math.floor(y * n - q); b <= y * n + q; b++) for (let a = Math.floor(x * n - q); a <= x * n + q; a++) if ((a - x * n) ** 2 + (b - y * n) ** 2 < q * q) { const c = clip(b) * SZ + clip(a); if (only === undefined || only.includes(K[c])) K[c] = k; } } } },
    dark: (x, y, r, v) => { for (let j = clip((y - r) * n); j <= clip((y + r) * n); j++) for (let i = clip((x - r) * n); i <= clip((x + r) * n); i++) { const e = Math.hypot((i + .5) / n - x, (j + .5) / n - y) / r; if (e < 1) { const c = j * SZ + i; H[c] = Math.min(205, H[c] + v * (1 - e * e)); } } },
    // 建物の影：高さ h の箱を、日の向きへ伸ばす
    cast: (x, y, hx, hy, a, h) => { const c = Math.cos(a), s = Math.sin(a), sx = -L93_SUN[0] / L93_SUN[2] * h, sy = -L93_SUN[1] / L93_SUN[2] * h, R2 = Math.hypot(hx, hy) + Math.hypot(sx, sy); for (let j = clip((y - R2) * n); j <= clip((y + R2) * n); j++) for (let i = clip((x - R2) * n); i <= clip((x + R2) * n); i++) { let hit = false; for (let t = 0; t <= 1 && !hit; t += .125) { const dx = (i + .5) / n - x - sx * t, dy = (j + .5) / n - y - sy * t; hit = Math.abs(dx * c + dy * s) < hx && Math.abs(-dx * s + dy * c) < hy; } if (hit) H[j * SZ + i] = Math.max(H[j * SZ + i], 150); } },
  };
}
const fnKindAt = (w, x, y) => { const i = x * FN.N | 0, j = y * FN.N | 0; return i < 0 || j < 0 || i >= w.SZ || j >= w.SZ ? 0 : w.kind[j * w.SZ + i]; };
function fnWorld(name, S, seed, more) {
  const SZ = S * FN.N; return { name, open: true, field: true, fantasy: true, noCeil: true, MW: S, MH: S, SZ, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .0072, eye: FN.EYE, fog: [206, 220, 228], tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, boxes: [], sprites: [], props: [], solids: [], trees: [], folk: [], t: 0, kind: new Uint8Array(SZ * SZ), shade: new Uint8Array(SZ * SZ), sampleFn: () => .85, ...more };
}
// 置いた物に当たるか。h：物の高さ（それより上を飛べば越えられる）
function fnHit(w, x, y, r, z) {
  for (const s of w.solids) { if (z > s.h) continue; const dx = x - s.x, dy = y - s.y; if (s.r) { if (dx * dx + dy * dy < (s.r + r) ** 2) return true; continue; } if (dx * dx + dy * dy > s.R) continue; const u = dx * s.c + dy * s.s, v = -dx * s.s + dy * s.c; if (u > s.b[0] - r && u < s.b[2] + r && v > s.b[1] - r && v < s.b[3] + r) return true; } return false;
}
function fnSolid(w, x, y, a, b, h) { w.solids.push({ x, y, c: Math.cos(a), s: Math.sin(a), b, h, R: (Math.hypot(Math.max(-b[0], b[2]), Math.max(-b[1], b[3])) + .5) ** 2 }); }
const fnUse = (w, x, y, o, more) => { const s = { x, y, z: 0, h: .1, w: .1, use: 'fnobj', o, hidden: true, noShadow: true, ...more }; w.sprites.push(s); return s; };

function buildFantasy(seed) {
  const T = fnTex(), SH = fnShapes(), { S, C } = FN, K = FN_K, A = FN_AT, R = mulberry32(seed + 1911), rr = (a, b) => a + R() * (b - a), w = fnWorld('fantasy', S, seed, {}), P = fnPaint(w), pi = Math.PI;
  const put = (Q, x, y, a, r, far = 60) => { const p = { x, y, r, far, q: fnPlace(Q, x, y, a) }; w.props.push(p); return p; };
  // ---- 地面 ----
  const [sx, sy] = A.shrine, [tx, ty] = A.town, [lx, ly] = A.lake;
  P.rect(30, 40, 130, 66, K.forest); for (let k = 0; k < 26; k++) P.disc(32 + k * 3.9, 66, 1.9, k % 3 ? K.forest : K.grass, .6); P.rect(sx - 5, sy - 5, sx + 5, sy + 4.4, K.gravel); P.rect(sx - 1.55, sy + 1.2, sx + 1.55, 92.4, K.pave); P.rect(sx - 4.6, sy + 5.5, sx - 1.5, sy + 9.5, K.gravel); P.rect(sx + 1.5, sy + 5.5, sx + 4.6, sy + 9.5, K.gravel);
  const rd = [K.grass, K.forest, K.field]; P.line([[80, 92], [79.6, 97], [80.3, 102], [80, 108]], .72, K.dirt, rd); P.disc(tx, ty, 6.2, K.dirt, .5); P.line([[74.5, 111], [66, 109.6], [57, 105], [49, 102.5]], .55, K.dirt, rd); P.line([[84.5, 112], [89.6, 110], [91, 105], [94, 99.5], [96.5, 98]], .55, K.dirt, rd); P.line([[80, 119], [80.5, 126], [79, 140]], .6, K.dirt, rd); P.line([[56, 104.6], [50, 92], [45.5, 78]], .42, K.dirt, rd);
  P.disc(lx, ly, 12.4, K.lake, 1.3); P.line([[101.5, 98], [99.6, 96.2], [98, 99], [92, 108.5], [87.4, 113.6], [88, 122], [84, 134], [86, 150]], .34, K.brook); P.rect(97.8, 101.4, 105.2, 102, K.plank);
  w.paddy = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = 56.5 + i * 4.4, y = 113.4 + j * 3.6; P.rect(x, y, x + 4, y + 3.2, j === 2 && i === 0 ? K.field : K.paddy); w.paddy.push([x, y]); } for (let j = 0; j < 2; j++) P.rect(90, 116.6 + j * 3.4, 95.5, 119.4 + j * 3.4, K.field);
  // ---- 社と参道 ----
  put(fnShrine(T), sx, sy, 0, 5, 130); fnSolid(w, sx, sy, 0, [-3.5, -3.95, 3.5, .76], 3.2); fnSolid(w, sx, sy, 0, [-1.22, .7, 1.22, 1.54], 1.4); fnSolid(w, sx, sy, 0, [-.62, 1.6, .62, 2.18], .36); P.cast(sx, sy - 1.6, 3.2, 2.5, 0, 1.9);
  { const B = fnKit(0); B.bk(-.62, -.02, .62, .03, .34, 1.2, T.plain, undefined, { emit: [1.9, 1.8, 1.55] }); for (const s of [-1, 1]) B.face([[s * .62, .03, 1.2], [s * .84, .5, 1.2], [s * .84, .5, .34], [s * .62, .03, .34]], [0, 0, .999, 0, .999, .999, 0, .999], T.lattice, [230, 214, 190], [-s, .4, 0]).two = true; w.gateLight = put(B.Q, sx, sy, 0, 1, 90); w.gateLight.off = true; }
  put(fnGate(T), sx, 92.6, 0, 3, 90); for (const s of [-1, 1]) fnSolid(w, sx + s * 1.75, 92.6, 0, [-.16, -.16, .16, .16], 2.1);
  const toro = fnToro(T); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const x = sx + s * 2.02, y = sy + 4.2 + k * 3.1; put(toro, x, y, 0, .4, 60); w.solids.push({ x, y, r: .17, h: .95 }); P.dark(x - .15, y - .3, .4, 120); }
  put(fnEma(T), sx - 3.5, sy + 7.5, -pi / 2, 1.6, 60); fnSolid(w, sx - 3.5, sy + 7.5, -pi / 2, [-1.2, -.2, 1.2, .2], 1.3); P.cast(sx - 3.5, sy + 7.5, 1.2, .3, -pi / 2, 1); fnUse(w, sx - 3.1, sy + 7.5, 'ema'); put(fnTemizu(T), sx + 3.5, sy + 7.5, pi / 2, 1.5, 60); fnSolid(w, sx + 3.5, sy + 7.5, pi / 2, [-.6, -.3, .6, .3], .4); P.cast(sx + 3.5, sy + 7.5, 1.1, .9, pi / 2, 1); fnUse(w, sx + 3.15, sy + 7.5, 'temizu'); fnUse(w, sx, sy + 1.9, 'saisen');
  // ---- 人里 ----
  w.homes = []; const home = (x, y, a, o) => { const Q = fnHouse(T, a, o); put(Q, x, y, a, 2.6, 95); if (!o.open) fnSolid(w, x, y, a, [-o.hx, -o.hy, o.hx, o.hy], 1.5); else { const [h, d] = [o.hx, o.hy]; for (const b of [[-h, -d, h, -d + .06], [-h, -d, -h + .06, d], [h - .06, -d, h, d], [-h, d - .1, -h + .82, d - .07], [h - .82, d - .1, h, d - .07], [-.16, -.16, .36, .36], [-h + .2, -d + .2, -h + .85, -d + 1.05], [h - .7, -d, h - .1, -d + .42]]) fnSolid(w, x, y, a, b, 1.5); w.rent = { x, y, a, hx: h, hy: d }; const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, y + u * s + v * c]; fnUse(w, ...at(-h + .55, -d + .85), 'futon'); fnUse(w, ...at(.1, .1), 'irori'); } P.cast(x, y, o.hx + .3, o.hy + .3, a, 1.1); w.homes.push([x, y, a]); return [x, y]; };
  const ring = [[-6.6, -4.6, -.95, { hx: 1.7, hy: 1.25, seed: 11, thatch: true }], [-7.8, 1.2, -1.45, { hx: 1.8, hy: 1.35, seed: 6, open: true, thatch: true }], [-5.6, 6.6, -2.5, { hx: 1.5, hy: 1.15, seed: 8 }], [6.4, -5.2, .9, { hx: 1.9, hy: 1.3, seed: 12, noren: [62, 82, 124], sign: 'やど　まれびと' }], [-3.4, 9.4, -2.9, { hx: 1.6, hy: 1.2, seed: 9, thatch: true }], [4.4, 9, 2.75, { hx: 1.7, hy: 1.2, seed: 14 }]];
  for (const [x, y, a, o] of ring) home(tx + x, ty + y, a, o); home(64.5, 106.2, -.2, { hx: 1.6, hy: 1.2, seed: 17, thatch: true }); home(95.5, 113, 1.2, { hx: 1.5, hy: 1.15, seed: 21, thatch: true });
  put(fnStation(T), tx, ty + .6, pi, 2, 80); fnSolid(w, tx, ty + .6, pi, [-.92, -1.44, .92, -.5], 1.5); for (const s of [-1, 1]) fnSolid(w, tx, ty + .6, pi, [s * .86 - .07, -1.4, s * .86 + .07, .6], 1.5); P.cast(tx, ty + 1, 1.2, 1.3, 0, 1.1); if (l20Has('Level 20η')) fnUse(w, tx, ty + .95, 'station');
  put(fnWell(T), tx + 2.9, ty + 2.4, 0, .8, 50); w.solids.push({ x: tx + 2.9, y: ty + 2.4, r: .36, h: 1.1 }); P.dark(tx + 2.8, ty + 2.2, .7, 130); fnUse(w, tx + 2.9, ty + 2.4, 'well'); const bd = fnBoard(T); put(bd, sx + 1.7, 95, 0, .8, 40); fnSolid(w, sx + 1.7, 95, 0, [-.55, -.06, .55, .06], 1); fnUse(w, sx + 1.7, 95.1, 'board'); const lamp = fnLamp(T); for (const [x, y, a] of [[78.9, 99.5, 0], [81.2, 105.5, pi], [77.2, 109.4, 0], [83.5, 117.4, pi], [70, 111.2, 1.5], [87.4, 107.2, 2.2], [60.5, 106.4, 1.5], [95.4, 99.6, 0]]) { put(lamp, x, y, a, .5, 50); w.solids.push({ x, y, r: .05, h: 1 }); }
  // ---- 水車・湖・前哨基地・大塔 ----
  { const [x, y] = A.power, a = .12; put(fnPower(T), x, y, a, 3, 90); fnSolid(w, x, y, a, [-1.7, -1.3, 1.7, 1.3], 1.6); fnSolid(w, x, y, a, [-2.8, -1, -1.7, 1], .8); fnSolid(w, x, y, a, [1.7, -.9, 2.4, 1.1], 1.7); P.cast(x, y, 2, 1.7, a, 1.2); w.wheel = { x, y, a }; fnUse(w, x - 1.9, y + 1, 'coil'); }
  put(fnMeg(T), A.meg[0], A.meg[1], .4, 4, 80); for (const b of [[-2.8, -1.6, -.6, 0], [.7, -2, 2.5, -.6], [-.4, -2.6, 1.6, -2.1], [.5, -.35, 1.4, .1], [-1, .1, -.24, .54], [2.2, -.2, 2.6, .2], [-.6, .86, .6, .98]]) fnSolid(w, ...A.meg, .4, b, .95); P.cast(A.meg[0], A.meg[1] - .8, 2.4, 1.2, .4, .7); fnUse(w, A.meg[0] + 1.02, A.meg[1] + .32, 'radio');
  put(fnTower(T), ...A.tower, 0, 6, 180); fnSolid(w, ...A.tower, 0, [-4.6, -4.6, 4.6, 4.6], 16); P.cast(...A.tower, 4.2, 4.2, 0, 9); fnUse(w, A.tower[0], A.tower[1] + 4.7, 'tower'); fnUse(w, 105, 101.7, 'lake');
  // ---- 木：参道の両わき・社の裏の暗い林・野原の木立ち ----
  const tree = (x, y, kind, k) => { const l = SH[kind], sh = l[R() * l.length | 0]; if (w.solids.some(s => Math.hypot(s.x - x, s.y - y) < (s.r ? .8 : Math.sqrt(s.R) + .3))) return; w.trees.push({ x, y, k, sh, a: rr(0, 6.28) }); w.solids.push({ x, y, r: .13 * k, h: 2.6 * k }); const z = (kind === 'cedar' ? 1.6 : 1.7) * k; P.dark(x - L93_SUN[0] / L93_SUN[2] * z, y - L93_SUN[1] / L93_SUN[2] * z, (kind === 'cedar' ? .9 : 1.5) * k, 190); };
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { const y = sy + 2.6 + k * 2.75 + rr(-.3, .3); if (k > 0 && !(k === 2 || k === 3)) tree(sx + s * rr(3.4, 3.9), y, 'broad', rr(.95, 1.2)); tree(sx + s * rr(6, 6.8), y + rr(-.6, .6), k % 3 ? 'broad' : 'cedar', rr(1.1, 1.45)); if (k % 2) tree(sx + s * rr(8.6, 10), y, 'broad', rr(1, 1.3)); }
  for (let y = 41.5; y < 65.5; y += 2.7) for (let x = 38; x < 122; x += 2.7) { const X = x + rr(-.9, .9), Y = y + rr(-.9, .9); if (Math.hypot(X - A.wood[0], Y - A.wood[1]) < 3.4 || Math.abs(X - sx) < 5 && Y > sy - 6 || R() < .12 || Math.hypot(X - A.tower[0], Y - A.tower[1]) < 8) continue; tree(X, Y, R() < .72 ? 'cedar' : 'broad', rr(1.05, 1.6)); }
  for (let k = 0; k < 120; k++) { const a = rr(0, 6.28), d = 14 + Math.sqrt(R()) * 58, x = C + Math.cos(a) * d, y = C + 4 + Math.sin(a) * d, g = fnKindAt(w, x, y); if (g !== K.grass || y < 67 || Math.hypot(x - tx, y - ty) < 12 || Math.hypot(x - lx, y - ly) < 15.5 || x > 54 && x < 71 && y > 103 && y < 126 || Math.abs(x - 80) < 2.4 || Math.hypot(x - A.meg[0], y - A.meg[1]) < 5 || Math.hypot(x - A.tower[0], y - A.tower[1]) < 9 || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(q => fnKindAt(w, x + q[0], y + q[1]) !== K.grass)) continue; tree(x, y, R() < .8 ? 'broad' : 'cedar', rr(.9, 1.35)); }
  // ---- 住民 ----
  const folk = (id, x, y, a, more) => { const o = { id, x, y, a, a0: a, q: fnFolk(T, FN_WHO[id]), float: 0, ...more }; w.folk.push(o); o.s = fnUse(w, x, y, 'folk', { id, f: o }); w.solids.push({ x, y, r: .13, h: .6 }); P.dark(x - .06, y - .1, .2, 120); return o; };   // a：正面（+y）を回す角
  folk('guide', sx + 1.15, 85.4, .5); folk('keeper', sx - 2.1, sy + 3.1, -.35); folk('inn', tx + 4.6, ty - 3.1, .8); w.kid = folk('kite', 88.5, 101, 2.4, { float: .16 }); folk('wheel', 95.8, 97.9, -.2); folk('farm', 62.9, 112.6, .6); folk('meg', A.meg[0] + .2, A.meg[1] + 1.7, -.3);
  w.beast = { x: A.wood[0], y: A.wood[1], a: 0, q: fnBeast(T), mode: 'roam', t: 3, gx: A.wood[0], gy: A.wood[1], v: 0 }; w.pebbles = [];
  w.spawn = { x: A.spawn[0], y: A.spawn[1], a: -pi / 2 }; w.at = { l9: [87.4, 118.5, -2.4], l14: [86.5, 97.5, -2.6], l11: [80.6, 94, -pi / 2], l20n: [tx, ty - .9, -pi / 2] }; w.blockFn = (x, y, r) => fnBlock(w, x, y, r); return w;
}
