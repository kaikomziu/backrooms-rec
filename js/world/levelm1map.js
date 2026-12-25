// ---------- Level -1η（無人地階）の絵・部品・地形 ----------
// ・地下 1 階（エレベーターホール）・地下 2 階（ホテルのロビーと廊下）・地下 3 階（ロッカールーム）を、1 枚の地図に横に並べる
// ・部屋の並びは、来るたびに変わる。四角を不規則に切り分け（m1Split）、1 マスの壁に扉を付けてつなぐ
// ・連絡階段は各フロアの東西南北に 1 本ずつ。「足もとの高さ」ごとに同じ吹き抜けの写しを置き（plate 0:B1 1:踊り場 2:B2 3:踊り場 4:B3）、
//   段の途中で隣の写しへ移す（game/levelm1.js の m1Climb）。どの写しも吹き抜け全体を同じ形で描くので、つなぎ目は見えない
// ・部品は M1O が形を作る。組み立ての道具（l2Kit・l2Build）は Level 2 と同じ物。座標は P(a, d, z)：a は横 / d は壁から離れる向き / z は高さ
const M1 = { S: 46, X: 8, Y: 8, GAP: 60, MW: 182, MH: 76, H: .56, U0: 1, U1: 2.2, IN: .1, DW: .36 };       // H：半階ぶんの高さ / U0〜U1：段のある所 / IN：壁の厚み / DW：扉の口の半分
const T_M1DOOR = 176, T_M1LIFT = 177, T_M1EX = 178;
const m1Floor = (x, y) => y > 60 ? -1 : Math.max(0, Math.min(2, Math.floor((x - 2) / M1.GAP)));
let M1T = null;
function m1Tex() {
  if (M1T) return M1T; const R = mulberry32(1101), f1 = makeFbm(5), f2 = makeFbm(4), f3 = makeFbm(6), nz = k => (R() - .5) * k, T = M1T = {}, mk = f => withMip(makeTex(f)), g3 = (v, a = 0, b = 0) => [v, v + a, v + b], glow = (t, k) => { t.near.emit = t.far.emit = new Uint8Array(TS * TS).fill(k); return t; };
  // ---- 地下 1 階：磨いた石の壁と床 ----
  T.b1wall = mk((x, y) => { const a = x % 64, b = y % 43, j = a < 1 || b < 1; let v = 196 + f1(x, y) * 9 + f2(x * 2 + y, y) * 4 + nz(5) - (j ? 46 : a < 2 || b < 2 ? -8 : 0); if (y > 120) return g3(70 + nz(6), -2, -6); if (y > 84 && y < 87) return [188, 158, 96]; return g3(v, -7, -22); });
  T.b1floor = mk((x, y) => { const j = x % 64 < 1 || y % 64 < 1, s = R(), v = 158 + f1(x, y) * 6 + (s < .06 ? -46 : s < .12 ? 34 : 0) + nz(9) - (j ? 40 : 0); return g3(v, -5, -16); });
  T.b1ceil = mk((x, y) => g3((x % 64 < 1 || y % 64 < 1 ? 158 : 208) + nz(4), -2, -7));
  T.pass = mk((x, y) => { let v = 128 + f1(x, y) * 13 + f3(x * 2, y) * 6 + nz(9); if (y > 118) v = 52 + nz(6); else if (y > 76 && y < 80) return [92, 78, 44]; return g3(v, 1, -8); });
  T.passfl = mk((x, y) => { const v = 92 + f1(x, y) * 12 + nz(13) - (x % 64 < 1 || y % 64 < 1 ? 20 : 0); return g3(v, 0, -4); });
  // ---- 地下 2 階：1 枚目の写真の、クリーム色のブロック壁と、光る灰色の床 ----
  T.block = mk((x, y) => { const r = y / 10.667 | 0, a = (x + (r % 2 ? 10.667 : 0)) % 21.333, b = y % 10.667; if (y > 121) return g3(74 + nz(6), -1, -6); let v = 208 + f1(x, y) * 4 + nz(6) + ((r * 7 + ((x + (r % 2 ? 10.667 : 0)) / 21.333 | 0) * 5) % 5 - 2) * 1.6; if (a < 1 || b < 1) v -= 34; else if (a < 2 || b < 2) v += 9; return g3(v, -13, -50); });
  T.corrfl = mk((x, y) => { const v = 150 + f1(x, y) * 7 + f2(x * 2, y * 2) * 3 + nz(5); return g3(v, 0, -2); });
  T.corrcl = mk((x, y) => g3(188 + f1(x, y) * 4 + nz(5), -8, -32));
  // ホテル：木の腰壁と、金の模様の壁紙
  T.lob = mk((x, y) => { if (y > 74) { const q = x % 32, e = Math.min(q, 32 - q), z = y - 74, w = z < 4 || z > 46 ? 1 : 0, p = e < 4 || z < 9 || z > 42, v = Math.sin(y * .5 + f1(x, y) * 6) * 5 + nz(6) + (w ? 16 : p ? 4 : (e < 5.5 || z < 11 ? -22 : -4)); return [96 + v, 60 + v * .8, 36 + v * .6]; } const u = (x % 32 - 16) / 16, v = ((y + (x / 32 & 1) * 16) % 32 - 16) / 16, m = Math.hypot(u, v), l = Math.abs(Math.sin(Math.atan2(v, u) * 2)) * .7, k = Math.abs(m - l) < .09 || m < .12, n = nz(6); return k ? [184 + n, 156 + n, 92 + n] : [92 + n, 104 + n, 82 + n]; });
  const rug = (a, b, d) => mk((x, y) => { const u = Math.abs(x % 64 - 32) / 32, v = Math.abs(y % 64 - 32) / 32, m = u + v, n = nz(14) + ((x ^ y) & 1 ? 4 : -4), c = Math.abs(m - 1) < .07 || m < .13 ? b : Math.abs(m - .55) < .09 || Math.hypot(1 - u, 1 - v) < .22 ? d : a; return c.map(q => q + n); });
  T.lobfl = rug([44, 58, 74], [176, 148, 88], [98, 44, 46]); T.hotfl = rug([92, 40, 42], [172, 140, 84], [54, 60, 74]);
  T.lobcl = mk((x, y) => { const a = x % 64, b = y % 64, e = Math.min(a, b, 64 - a, 64 - b); return g3((e < 3 ? 214 : e < 5 ? 142 : e < 7 ? 220 : 194) + f1(x, y) * 3 + nz(3), -7, -28); });
  // ---- 地下 3 階：タイルの腰壁と、塗り壁 ----
  T.lkwall = mk((x, y) => { if (y > 62) { const j = x % 16 < 1 || (y - 62) % 11 < 1, v = 186 + f1(x, y) * 7 + nz(6) - (j ? 42 : 0); return y > 121 ? [66, 72, 70] : [v - 22, v, v - 8]; } if (y > 59) return [70, 96, 92]; const v = 190 + f1(x, y) * 8 + f2(x * 3, y * 2) * 3 + nz(7); return g3(v, 0, -12); });
  T.lkfl = mk((x, y) => { const j = x % 16 < 1 || y % 16 < 1, k = ((x >> 4) + (y >> 4)) % 2, v = (k ? 128 : 144) + f1(x, y) * 9 + nz(9) - (j ? 34 : 0); return g3(v, 4, 2); });
  T.lkcl = mk((x, y) => g3((y % 32 < 1 ? 130 : 180) + f1(x, y) * 5 + nz(5), 2, -4));
  const lamp = (t, w, h, on) => { const c = t.near; return mk((x, y) => { const a = Math.abs(x - 63.5), b = Math.abs(y - 63.5), i = y * TS + x; if (a < w && b < h) return on ? [255, 255, 255] : [112, 112, 106]; if (a < w + 3 && b < h + 3) return g3(on ? 152 : 104, 0, -4); return [c.r[i], c.g[i], c.b[i]]; }); };
  T.ceils = [T.b1ceil, T.lobcl, T.corrcl, T.lobcl, T.lkcl, T.passfl]; const LS = [[20, 20], [13, 13], [17, 17], [11, 11], [46, 8], [34, 6]]; T.lights = T.ceils.map((t, i) => lamp(t, ...LS[i], true)); T.dead = T.ceils.map((t, i) => lamp(t, ...LS[i], false));
  T.floors = [T.b1floor, T.lobfl, T.corrfl, T.hotfl, T.lkfl, T.passfl]; T.walls = [T.b1wall, T.lob, T.block, T.lob, T.lkwall, T.pass];
  // ---- 連絡階段：剥がれた、桃色とクリーム色の塗り壁 ----
  T.peel = mk((x, y) => { const a = f1(x, y) + f3(x * 2, y * 2) * .55, b = f2(x, y) + f3(y, x * 2) * .5, low = y > 66 + f2(x, 9) * 2, n = nz(9), base = low ? [192, 157, 137] : [204, 194, 168]; if (a > .92) return (a < 1.02 ? [226, 220, 204] : [190, 183, 166]).map(v => v + n); if (b > 1.08) return (b < 1.17 ? [222, 212, 196] : [178, 154, 134]).map(v => v + n); const d = f2(x * 2, y) * 5 + (Math.abs(y - 66) < 2 ? -14 : 0); return base.map(v => v + d + n); });
  T.step = mk((x, y) => { const w = Math.max(0, f1(x, y * 2) + f3(x * 3, y) * .5), v = 50 + w * 34 + Math.sin(y * 1.9) * 4 + nz(15); return g3(v, -1, -3); });
  T.brass = mk((x, y) => { const v = Math.sin(y * .35 + f1(x, y) * 4) * 12 + nz(9); return [186 + v, 140 + v, 72 + v * .7]; });
  T.silver = mk((x, y) => { const v = 118 + f1(x * 2, y * 2) * 48 + nz(26); return g3(v, 0, 3); });
  T.concr = mk((x, y) => g3(116 + f1(x, y) * 12 + nz(14), -2, -7));
  // ---- 部品の面 ----
  T.plain = mk((x, y) => g3(200 + f1(x, y) * 4 + nz(4))); T.dark = mk(() => g3(26 + nz(5), 0, 2)); T.steel = mk((x, y) => g3(188 + Math.sin(x * 2.3 + f1(x, y * .2) * 3) * 9 + nz(9), 1, 3)); T.cloth = mk((x, y) => g3(188 + ((x + y) % 4 < 2 ? 8 : -8) + nz(15)));
  T.wood = mk((x, y) => { const v = Math.sin(y * .5 + f1(x, y) * 5) * 13 + nz(9); return [186 + v, 180 + v, 172 + v]; }); T.leaf = mk((x, y) => { const v = 130 + Math.abs(x % 32 - 16) * 3 + f1(x, y) * 14 + nz(20); return [v * .62, v, v * .5]; });
  T.lock = esCv([200, 200, 200], g => { g.fillStyle = 'rgba(20,24,24,.75)'; for (let k = 0; k < 5; k++) { g.fillRect(34, 12 + k * 5, 60, 2); g.fillRect(34, 98 + k * 5, 60, 2); } g.strokeStyle = 'rgba(30,34,34,.8)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, 125, 125); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(5, 4, 3, 120); g.fillStyle = '#e8e4d4'; g.fillRect(46, 42, 36, 11); g.fillStyle = '#333'; g.fillRect(54, 45, 20, 5); g.fillStyle = 'rgba(110,84,50,.3)'; g.fillRect(5, 118, 118, 6); });
  const sign = (bg, fg, tx, sz = 20, em) => { const t = esCv(bg, g => { g.fillStyle = fg; g.font = `bold ${sz}px "Yu Gothic UI",sans-serif`; tx.forEach((s, i) => g.fillText(s, 64, 64 + (i - (tx.length - 1) / 2) * sz * 1.25)); }); return em ? glow(t, em) : t; };
  T.exit = sign([92, 12, 12], '#ff5a48', ['EXIT'], 44, 220); T.safe = sign([20, 118, 70], '#f2fff4', ['地上 1F ▲'], 24, 200); T.lob_s = sign([40, 26, 18], '#e2c27c', ['LOBBY'], 30); T.vault = sign([226, 196, 60], '#1c1a14', ['貯蔵庫⚠', '関係者以外', '立入禁止'], 23); T.bag = sign([232, 232, 226], '#222', ['🛅🛅🛅'], 34); T.bone = sign([232, 232, 226], '#222', ['🦴🦴🦴'], 34); T.shop = sign([232, 232, 226], '#222', ['🏬🪑🔋'], 34);
  T.n = ['B1', 'B2', 'B3'].map(s => sign([196, 184, 156], '#3a2622', [s], 60)); T.plate = sign([176, 178, 176], '#22262a', ['1F', 'B1'], 34); T.keys = esCv([58, 36, 24], g => { for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { g.fillStyle = '#23140c'; g.fillRect(5 + i * 17, 6 + j * 30, 15, 25); if ((i * 5 + j * 3) % 4) { g.fillStyle = '#d8b45c'; g.fillRect(11 + i * 17, 9 + j * 30, 3, 13); g.fillRect(9 + i * 17, 20 + j * 30, 7, 6); } } });
  T.pic = [['#5a6a70', '#b8a070', '#26342c'], ['#74604a', '#cbb58c', '#3a2a20'], ['#3e4c62', '#9aa4a8', '#1e2a36']].map(([a, b, d], i) => esCv([150, 120, 66], g => { g.fillStyle = a; g.fillRect(10, 10, 108, 108); g.fillStyle = b; g.fillRect(10, 58, 108, 18); g.fillStyle = d; g.beginPath(); g.moveTo(10, 118); g.lineTo(10, 84 - i * 6); g.quadraticCurveTo(46, 60, 74, 86); g.quadraticCurveTo(98, 70, 118, 92 - i * 5); g.lineTo(118, 118); g.fill(); g.strokeStyle = '#5a431c'; g.lineWidth = 3; g.strokeRect(9, 9, 110, 110); }));
  T.scar = esCv([196, 192, 178], g => { for (let i = 0; i < 4; i++) { g.fillStyle = '#d6d6c8'; g.fillRect(5 + i * 30, 6, 28, 116); g.strokeStyle = 'rgba(150,34,26,.75)'; g.lineWidth = 1.5; g.setLineDash([9, 5, 3, 8]); g.strokeRect(5 + i * 30, 6, 28, 116); g.fillStyle = '#4a4038'; for (const y of [16, 108]) g.fillRect(17 + i * 30, y, 4, 4); } });
  T.scarfl = esCv([134, 140, 136], g => { for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(170,178,172,.9)'; g.fillRect(5 + i * 30, 10, 28, 70); g.strokeStyle = 'rgba(120,58,30,.9)'; g.lineWidth = 2; g.strokeRect(5 + i * 30, 10, 28, 70); } g.fillStyle = '#9c2a20'; for (let k = 0; k < 46; k++) g.fillRect((k * 37) % 122, 8 + (k * 53) % 112, 1 + k % 3, 1 + k % 2); });
  T.note = esCv([236, 232, 216], g => { g.strokeStyle = '#66645c'; g.lineWidth = 2; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(14, 20 + k * 14); g.lineTo(k % 3 === 2 ? 70 : 112, 20 + k * 14); g.stroke(); } });
  T.crack = esCv([188, 180, 156], g => { g.fillStyle = 'rgba(70,58,44,.5)'; g.beginPath(); g.arc(64, 64, 24, 0, 7); g.fill(); g.strokeStyle = '#3c3226'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const a = k * .7; g.beginPath(); g.moveTo(64 + Math.cos(a) * 14, 64 + Math.sin(a) * 14); g.lineTo(64 + Math.cos(a + .2) * 40, 64 + Math.sin(a + .2) * 40); g.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.stroke(); } });
  return T;
}
const M1C = { wht: [206, 206, 200], stl: [172, 174, 178], drk: [58, 58, 60], blk: [26, 26, 28], wod: [116, 70, 42], wdk: [74, 44, 28], gld: [210, 176, 98], red: [134, 40, 42], grn: [74, 98, 82], cre: [216, 204, 172], sig: [200, 200, 200], lamp: [255, 226, 170] };
const M1LK = [[126, 148, 138], [178, 168, 138], [150, 152, 150], [104, 126, 124], [184, 150, 84]];       // ふつうのロッカーの色（黒・白・青・赤は、特別な意味があるので使わない）
// 扉の見た目：[枠の材, 枠の色, 戸の材, 戸の色, 取っ手の色]
const M1DOOR = { hall: ['steel', 'stl', 'steel', 'wht', 'drk'], pass: ['plain', 'drk', 'plain', 'drk', 'stl'], lobby: ['wood', 'wdk', 'wood', 'wod', 'gld'], hotel: ['wood', 'wdk', 'wood', 'wod', 'gld'], corr: ['plain', 'drk', 'plain', 'stl', 'drk'], lock: ['plain', 'grn', 'plain', 'grn', 'stl'], stair: ['step', 'drk', 'wood', 'wdk', 'gld'], vault: ['steel', 'drk', 'steel', 'stl', 'drk'], bag: ['plain', 'stl', 'plain', 'cre', 'drk'], bone: ['plain', 'stl', 'plain', 'cre', 'drk'], end: ['plain', 'blk', 'steel', 'drk', 'stl'] };

// ================= 部品 =================
const M1O = {
  // 扉の枠：口（±DW）の両側と上を、壁の幅いっぱいに囲う
  frame(C, o) {
    const { b, f, face, T } = C, [t, c] = M1DOOR[o.look], k = M1C[c], W = M1.DW; for (const e of [-1, 1]) { b(e * W, -.05, 0, e * .5, .03, 1, T[t], k); f(e * (W + .035), .03, .02, e * .47, .04, .8, T[t], k.map(v => v * 1.14)); } b(-W, -.05, .84, W, .03, 1, T[t], k); b(-.5, .03, .84, .5, .05, .87, T[t], k.map(v => v * 1.2));
    if (o.look === 'vault') { b(-.34, .03, .87, .34, .045, .995, T.plain, M1C.blk); } if (o.sg) { b(-.3, .03, .885, .3, .05, .985, T.plain, M1C.drk); face(-.29, .29, .0505, .89, .98, T[o.sg], [1.05, 1.05, 1], .33, .67); }
  },
  // 戸：蝶番を軸に、奥へ開く。o.D.k：開きぐあい 0〜1
  leaf(C, o) {
    const { B, F, P, T } = C, [, , t, c, h] = M1DOOR[o.look], k = M1C[c], W = M1.DW, an = (o.D ? o.D.k : 0) * 1.5, cs = Math.cos(an), sn = Math.sin(an), q = (x, y, z) => P(-W + x * cs + y * sn, .012 - x * sn + y * cs, z), vec = (x, y) => { const p = q(0, 0, 0), r = q(x, y, 0); return [r[0] - p[0], r[1] - p[1], 0]; };
    const bx = (K, x0, y0, z0, x1, y1, z1, tx, cl) => { const g = (a, d, n, U) => K.quad([a[0], a[1], a[2], a[3]], U, n, tx, cl); const u = [x1, -z1, x0, -z1, x0, -z0, x1, -z0]; g([q(x1, y1, z1), q(x0, y1, z1), q(x0, y1, z0), q(x1, y1, z0)], 0, vec(0, 1), u); g([q(x0, y0, z1), q(x1, y0, z1), q(x1, y0, z0), q(x0, y0, z0)], 0, vec(0, -1), u); g([q(x1, y0, z1), q(x1, y1, z1), q(x1, y1, z0), q(x1, y0, z0)], 0, vec(1, 0), [0, -z1, .03, -z1, .03, -z0, 0, -z0]); g([q(x0, y1, z1), q(x0, y0, z1), q(x0, y0, z0), q(x0, y1, z0)], 0, vec(-1, 0), [0, -z1, .03, -z1, .03, -z0, 0, -z0]); g([q(x0, y0, z1), q(x0, y1, z1), q(x1, y1, z1), q(x1, y0, z1)], 0, [0, 0, 1], [0, 0, .03, 0, .03, 1, 0, 1]); };
    const L = W * 2; bx(B, .004, 0, .008, L - .004, .022, .84, T[t], k);
    if (t === 'wood') for (const y of [.022, -.005]) for (const [z0, z1] of [[.08, .36], [.44, .78]]) for (const x of [.07, .39]) { bx(B, x, y, z0, x + .26, y + .005, z1, T[t], k.map(v => v * 1.22)); bx(F, x + .03, y + (y > 0 ? .005 : -.004), z0 + .03, x + .23, y + (y > 0 ? .009 : 0), z1 - .03, T[t], k.map(v => v * .86)); }
    else for (const y of [.022, -.005]) { bx(B, .02, y, .02, L - .02, y + .005, .13, T.steel, M1C.stl); if (o.look === 'hall' || o.look === 'end') bx(B, .46, y, .4, .56, y + .005, .72, T.dark, o.look === 'end' ? M1C.blk : M1C.sig); if (o.look === 'vault') for (const z of [.2, .42, .64]) bx(B, .04, y, z, L - .04, y + .005, z + .035, T.steel, M1C.drk); }
    for (const s of [1, -1]) { const y = s > 0 ? .022 : 0; F.tube([q(L - .07, y, .4), q(L - .07, y + s * .035, .4), q(L - .17, y + s * .035, .4)], .009, T.steel, M1C[h], 6, .012); F.lathe(q(L - .07, y, .4), vec(0, s), [[.022, 0], [.022, .005], [0, .006]], T.steel, M1C[h], 8); }
    if (o.look === 'vault') { bx(B, .09, .027, .46, L - .09, .031, .8, T.plain, M1C.blk); const z0 = .47, z1 = .79, g = [q(L - .1, .0315, z1), q(.1, .0315, z1), q(.1, .0315, z0), q(L - .1, .0315, z0)]; B.quad(g, [0, 0, .999, 0, .999, .999, 0, .999], vec(0, 1), T.vault); F.lathe(q(L - .07, .022, .3), vec(0, 1), [[.02, 0], [.02, .008], [0, .009]], T.plain, [60, 96, 170], 8); }
    if (o.look === 'bag' || o.look === 'bone') B.quad([q(L - .12, .0235, .76), q(.12, .0235, .76), q(.12, .0235, .56), q(L - .12, .0235, .56)], [0, .29, .999, .29, .999, .71, 0, .71], vec(0, 1), T[o.look]);
  },
  // エレベーター：枠・表示灯・呼びボタン・左右に開く戸・かご
  lift(C, o) {
    const { b, f, face, F, P, T } = C, L = o.L, W = .33; for (const e of [-1, 1]) { b(e * W, -.05, 0, e * .5, .035, 1, T.steel, M1C.gld); f(e * W, .035, 0, e * (W + .03), .05, .85, T.steel, M1C.cre); } b(-W, -.05, .84, W, .035, 1, T.steel, M1C.gld); f(-W, .035, .82, W, .05, .85, T.steel, M1C.cre);
    b(-.27, .035, .88, .27, .055, .985, T.plain, M1C.drk); face(-.26, .26, .0555, .885, .98, T.safe, [1, 1.05, 1], .405, .595);
    b(.375, .035, .36, .455, .045, .52, T.steel, M1C.stl); for (const z of [.41, .47]) F.lathe(P(.415, .045, z), C.v3, [[.016, 0], [.016, .006], [0, .008]], T.plain, z > .44 && L.call ? [255, 196, 96] : M1C.wht, 10, z > .44 && L.call ? [1.9, 1.5, .7] : null);
  },
  liftleaf(C, o) { const { b, f, T } = C, s = o.L.k * .33; for (const e of [-1, 1]) { const cl = v => Math.min(.485, v), a0 = cl(s), a1 = cl(s + .33); if (a1 - a0 > .005) { b(e * a0, -.02, .006, e * a1, .012, .84, T.steel, M1C.wht); if (s < .1) f(e * (a0 + .06), .012, .08, e * (a1 - .06), .016, .78, T.steel, M1C.stl); } } },
  // かご（開いているあいだだけ）。奥は、反対側の部屋の壁をふさぐ
  car(C, o) {
    const { b, f, B, P, T, face } = C, E = [1.12, 1.06, .9]; b(-.46, -.96, .0, .46, -.92, .95, T.wood, M1C.wod); for (const e of [-1, 1]) b(e * .46, -.96, 0, e * .5, -.03, .95, T.wood, M1C.wod); b(-.5, -.96, 0, .5, -.02, .006, T.cloth, M1C.red); b(-.5, -.98, .93, .5, -.02, 1, T.plain, M1C.cre);
    B.quad([P(-.3, -.75, .929), P(.3, -.75, .929), P(.3, -.25, .929), P(-.3, -.25, .929)], [0, 0, .5, 0, .5, .5, 0, .5], [0, 0, -1], T.plain, M1C.sig, null, [1.7, 1.6, 1.35]);
    b(-.42, -.92, .45, .42, -.916, .88, T.steel, M1C.cre); for (const z of [.29, .34]) B.tube([P(-.44, -.9, z), P(.44, -.9, z)], .011, T.brass, M1C.gld, 6); f(-.46, -.42, .32, -.45, -.24, .66, T.steel, M1C.stl); for (let k = 0; k < 2; k++) C.F.lathe(P(-.45, -.33, .42 + k * .1), P(1, 0, 0).map((v, j) => v - P(0, 0, 0)[j]), [[.022, 0], [.022, .006], [0, .008]], T.plain, M1C.wht, 10, k ? [1.5, 1.7, 1.3] : E);
    const q = [P(-.5, -1.003, 1), P(.5, -1.003, 1), P(.5, -1.003, 0), P(-.5, -1.003, 0)]; if (o.L.back) B.quad(q, [0, 0, .999, 0, .999, .999, 0, .999], C.v3.map(v => -v), o.L.back);
  },
  exitsign(C) { const { b, face, F, P, T } = C; for (const a of [-.1, .1]) F.tube([P(a, 0, 1), P(a, 0, .955)], .005, T.steel, M1C.stl, 4); b(-.15, -.018, .87, .15, .018, .955, T.plain, M1C.drk); face(-.145, .145, .019, .875, .95, T.exit, [1.3, 1.2, 1.1], .36, .64); C.B.quad([P(-.145, -.019, .95), P(.145, -.019, .95), P(.145, -.019, .875), P(-.145, -.019, .875)], [0, .36, .999, .36, .999, .64, 0, .64], C.v3.map(v => -v), T.exit, M1C.sig, null, [1.3, 1.2, 1.1]); },
  alarm(C) { const { b, T, F, P } = C; b(-.03, 0, .68, .03, .03, .76, T.plain, [170, 34, 30]); F.lathe(P(0, .03, .72), C.v3, [[.022, 0], [.018, .01], [0, .012]], T.plain, M1C.wht, 8); C.f(-.018, 0, .13, .018, .004, .17, T.plain, M1C.wht); },
  // ---- 置き物 ----
  plant(C) { const { B, F, P, T, H } = C, U = [0, 0, 1]; B.lathe(P(0, .24, 0), U, [[.09, 0], [.12, .15], [.135, .16], [.135, .185], [.11, .185], [.1, .17], [0, .171]], T.plain, M1C.cre, 14); for (let k = 0; k < 13; k++) { const a = k * 2.4 + H(k), r = .09 + H(k, 2) * .1, h = .38 + H(k, 3) * .22, p = (t, w) => P(Math.cos(a) * r * t * 1.25 - Math.sin(a) * w, .24 + Math.sin(a) * r * t * .95 + Math.cos(a) * w, .17 + h * t - t * t * .1); for (const [t0, t1, w0, w1] of [[0, .5, .006, .03], [.5, 1, .03, .002]]) { B.quad([p(t0, -w0), p(t0, w0), p(t1, w1), p(t1, -w1)], [0, 0, .25, 0, .25, .5, 0, .5], C.v3, T.leaf, M1C.sig); B.Q[B.Q.length - 1].two = true; } } },
  bench(C) { const { b, T, P, B } = C; b(-.43, .06, .13, .43, .27, .165, T.cloth, M1C.wdk); b(-.44, .05, .11, .44, .28, .13, T.steel, M1C.gld); for (const a of [-.36, .36]) B.tube([P(a, .08, 0), P(a, .08, .11)], .012, T.steel, M1C.stl, 6), B.tube([P(a, .25, 0), P(a, .25, .11)], .012, T.steel, M1C.stl, 6); },
  bin(C) { const { B, P, T } = C; B.lathe(P(0, .15, 0), [0, 0, 1], [[.08, 0], [.08, .24], [.086, .24], [.086, .26], [.06, .262], [.055, .235], [0, .234]], T.steel, M1C.stl, 14); },
  guide(C) { const { b, face, T } = C; b(-.24, 0, .34, .24, .02, .76, T.steel, M1C.gld); face(-.22, .22, .021, .36, .74, T.plate); },
  sofa(C) { const { b, B, P, T } = C, c = M1C.red; b(-.46, .05, .04, .46, .37, .13, T.cloth, c); for (const e of [-1, 1]) { b(e * .47, .04, .03, e * .39, .38, .2, T.cloth, c); B.tube([P(e * .43, .05, .205), P(e * .43, .375, .205)], .04, T.cloth, c, 8); b(e * .01, .1, .13, e * .385, .365, .165, T.cloth, c.map(v => v * 1.15)); } b(-.46, .02, .04, .46, .1, .3, T.cloth, c); B.tube([P(-.45, .06, .3), P(.45, .06, .3)], .035, T.cloth, c, 8); for (const a of [-.41, .41]) for (const d of [.08, .34]) B.lathe(P(a, d, 0), [0, 0, 1], [[.012, 0], [.02, .04]], T.brass, M1C.gld, 6); },
  // ロビーの低い机：敷物・鉢・灰皿
  low(C) { const { b, B, P, T } = C; B.lathe(P(0, 0, .128), [0, 0, 1], [[0, -.01], [.25, -.01], [.26, 0], [.25, .012], [0, .0121]], T.wood, M1C.wod, 20); B.lathe(P(0, 0, 0), [0, 0, 1], [[.13, 0], [.13, .012], [.03, .03], [.03, .12]], T.brass, M1C.gld, 12); B.lathe(P(.07, .03, .14), [0, 0, 1], [[.045, 0], [.05, .014], [.038, .014], [.034, .006], [0, .006]], T.plain, M1C.wht, 10); b(-.13, -.06, .14, -.03, .06, .15, T.plain, M1C.grn); },
  rug(C, o) { const { B, P, T } = C, h = o.w, k = o.h, q = (e, z, t, c) => B.quad([P(-h + e, -k + e, z), P(h - e, -k + e, z), P(h - e, k - e, z), P(-h + e, k - e, z)], [0, 0, h, 0, h, k, 0, k], [0, 0, 1], t, c); q(0, .003, T.cloth, M1C.gld); q(.05, .005, T.cloth, M1C.wdk); q(.1, .007, T.hotfl, M1C.sig); },
  counter(C) { const { b, f, face, B, P, T } = C, L = .98; b(-L, .62, 0, L, .84, .36, T.wood, M1C.wod); for (let k = 0; k < 5; k++) f(-L + .06 + k * .38, .84, .06, -L + .36 + k * .38, .85, .31, T.wood, M1C.wdk); b(-L - .03, .58, .36, L + .03, .89, .385, T.wood, M1C.wdk); b(-L - .03, .89, .364, L + .03, .9, .381, T.brass, M1C.gld); b(-L, .84, 0, L, .86, .04, T.brass, M1C.gld);
    B.lathe(P(.35, .74, .385), [0, 0, 1], [[.05, 0], [.05, .01], [.04, .012], [.036, .034], [.012, .05], [.006, .058], [0, .06]], T.brass, M1C.gld, 12); b(-.42, .65, .385, -.1, .82, .398, T.plain, M1C.wht); f(-.27, .65, .398, -.25, .82, .4, T.plain, M1C.red); B.lathe(P(-.75, .74, .385), [0, 0, 1], [[.05, 0], [.05, .012], [.012, .02], [.012, .13]], T.brass, M1C.gld, 10); B.lathe(P(-.75, .74, .49), [0, 0, 1], [[.1, 0], [.055, .1]], T.cloth, M1C.lamp, 12, [1.35, 1.1, .72]);
    b(-.62, 0, .36, .62, .06, .88, T.wood, M1C.wdk); face(-.59, .59, .061, .39, .85, T.keys); },
  clock(C) { const { b, B, F, P, T } = C; b(-.13, 0, 0, .13, .16, .12, T.wood, M1C.wdk); b(-.1, 0, .12, .1, .13, .55, T.wood, M1C.wod); b(-.075, .13, .16, .075, .134, .52, T.dark, M1C.sig); b(-.14, 0, .55, .14, .17, .78, T.wood, M1C.wdk); b(-.16, 0, .78, .16, .19, .81, T.wood, M1C.wod); B.lathe(P(0, .17, .665), C.v3, [[.095, 0], [.095, .008], [.085, .009], [0, .0095]], T.plain, M1C.cre, 16); F.tube([P(0, .182, .665), P(.04, .182, .7)], .004, T.dark, M1C.blk, 4); F.tube([P(0, .182, .665), P(-.012, .182, .735)], .003, T.dark, M1C.blk, 4); F.tube([P(0, .137, .5), P(.02, .137, .27)], .004, T.brass, M1C.gld, 4); F.lathe(P(.02, .137, .25), C.v3, [[.03, 0], [.026, .006], [0, .007]], T.brass, M1C.gld, 10); },
  pic(C, o) { C.b(-.26, 0, .44, .26, .018, .84, C.T.brass, M1C.gld); C.face(-.245, .245, .019, .455, .825, C.T.pic[o.base % 3]); },
  sconce(C) { const { B, P, T } = C; B.lathe(P(0, 0, .56), C.v3, [[.04, 0], [.04, .01], [0, .012]], T.brass, M1C.gld, 10); B.tube([P(0, .01, .56), P(0, .07, .55), P(0, .07, .6)], .008, T.brass, M1C.gld, 6); B.lathe(P(0, .07, .6), [0, 0, 1], [[.03, 0], [.055, .08]], T.cloth, M1C.lamp, 10, [1.6, 1.3, .84]); },
  // 天井から下がる、枝付きの灯り
  chand(C) { const { B, P, T } = C, U = [0, 0, 1]; B.lathe(P(0, 0, .985), U, [[.07, 0], [.07, .015]], T.brass, M1C.gld, 12); B.tube([P(0, 0, 1), P(0, 0, .78)], .009, T.brass, M1C.gld, 6); B.lathe(P(0, 0, .74), U, [[0, 0], [.03, .01], [.04, .04], [.012, .08]], T.brass, M1C.gld, 10); for (let k = 0; k < 8; k++) { const a = k * .7854, x = Math.cos(a), y = Math.sin(a); B.tube([P(x * .02, y * .02, .78), P(x * .16, y * .16, .735), P(x * .27, y * .27, .79)], .007, T.brass, M1C.gld, 5, .06); B.lathe(P(x * .27, y * .27, .79), U, [[.024, 0], [.026, .008], [.009, .01], [.009, .045]], T.brass, M1C.cre, 8); B.lathe(P(x * .27, y * .27, .835), U, [[.012, 0], [.017, .015], [0, .045]], T.plain, M1C.lamp, 6, [2.2, 1.9, 1.3]); } },
  cart(C) { const { b, B, P, T } = C; b(-.3, .08, .05, .3, .36, .07, T.cloth, M1C.red); b(-.31, .07, .035, .31, .37, .05, T.brass, M1C.gld); for (const a of [-.29, .29]) { B.tube([P(a, .1, .06), P(a, .1, .56), P(a, .34, .56), P(a, .34, .06)], .012, T.brass, M1C.gld, 6, .12); for (const d of [.1, .34]) B.lathe(P(a - .01, d, .02), P(1, 0, 0).map((v, j) => v - P(0, 0, 0)[j]), [[.02, 0], [.02, .02], [0, .021]], T.dark, M1C.blk, 8); } B.tube([P(-.29, .22, .62), P(.29, .22, .62)], .012, T.brass, M1C.gld, 6); b(-.22, .12, .07, .04, .32, .25, T.cloth, M1C.wod); b(-.12, .2, .25, -.05, .23, .27, T.cloth, M1C.blk); },
  // ロッカー：4 列。o.two：背中合わせの島 / o.op：開けた列
  lockers(C, o) {
    const { b, f, B, F, P, T, H, face } = C, c = M1LK[o.hue], h = .62, dp = .2; for (const s of o.two ? [1, -1] : [1]) {
      const at = (a, d, z) => P(a * s, o.two ? d * s : d, z), bb = (K, a, d, z, a2, d2, z2, t, cl) => K.box(at(a, d, z), at(a2, d2, z2), t, cl), nv = C.v3.map(v => v * s), ft = (a, a2, d, z, z2, t, cl) => B.quad([at(a2, d, z2), at(a, d, z2), at(a, d, z), at(a2, d, z)], [0, 0, .999, 0, .999, .999, 0, .999], nv, t, cl); bb(B, -.5, 0, .04, .5, dp, h, T.plain, c); bb(B, -.49, 0, 0, .49, dp - .02, .04, T.plain, M1C.drk);
      for (let i = 0; i < 4; i++) { const a = -.5 + i * .25, key = s < 0 ? i + 4 : i, op = o.op === key || H(key, 7) < .05; if (op) { ft(a + .012, a + .238, dp + .001, .055, h - .015, T.dark, M1C.sig); bb(F, a + .02, dp - .01, h * .74, a + .23, dp + .003, h * .74 + .008, T.plain, c); bb(B, a + .004, dp, .05, a + .014, dp + .22, h - .01, T.plain, c.map(v => v * 1.05)); } else { ft(a + .003, a + .247, dp + .002, .045, h - .005, T.lock, c); bb(F, a + .19, dp, .27, a + .215, dp + .014, .35, T.steel, M1C.stl); } }
      if (H(3, s + 2) < .25) { const a = -.3 + H(4, s + 2) * .5; bb(B, a - .1, .03, h, a + .1, .17, h + .09, T.cloth, [150, 128, 96]); }
    }
  },
  lbench(C) { const { b, T, P, B } = C; for (let k = 0; k < 3; k++) b(-.47, -.075 + k * .053, .14, .47, -.03 + k * .053, .155, T.wood, M1C.gld); for (const a of [-.36, .36]) { B.tube([P(a, -.06, 0), P(a, -.05, .14), P(a, .05, .14), P(a, .06, 0)], .01, T.steel, M1C.drk, 6, .02); } },
  sink(C) { const { b, B, F, P, T, face } = C; b(-.42, 0, .25, .42, .19, .29, T.plain, M1C.wht); for (const a of [-.21, .21]) { C.top(a - .13, a + .13, .04, .17, .2905, T.dark); C.top(a - .12, a + .12, .05, .16, .291, T.plain); F.tube([P(a, .02, .29), P(a, .02, .36), P(a, .09, .36), P(a, .09, .335)], .009, T.steel, M1C.wht, 6, .02); B.tube([P(a, .09, .25), P(a, .09, .12), P(a, .0, .12)], .014, T.steel, M1C.stl, 6, .02); } b(-.42, 0, .42, .42, .012, .76, T.steel, M1C.stl); b(-.4, .012, .44, .4, .014, .74, T.plain, [128, 146, 150]); },
  scale(C) { const { b, B, P, T } = C; b(-.11, .08, 0, .11, .32, .035, T.plain, M1C.wht); b(-.09, .1, .035, .09, .3, .04, T.dark, M1C.sig); b(-.02, .04, 0, .02, .08, .5, T.steel, M1C.stl); B.lathe(P(0, .08, .5), C.v3, [[.075, 0], [.075, .01], [.066, .012], [0, .0121]], T.plain, M1C.cre, 14); },
  // 奥へ進めるロッカー（行き先が登録されているものだけ）
  walkin(C, o) { const { b, f, face, T } = C, c = o.col, t = o.rust ? T.step : T.plain; b(-.4, 0, 0, .4, .1, .92, t, c); for (const e of [-1, 1]) { b(e * .01, .1, .04, e * .38, .115, .9, t, c.map(v => v * 1.08)); for (let k = 0; k < 4; k++) f(e * .08, .115, .74 + k * .03, e * .31, .118, .75 + k * .03, T.dark, M1C.blk); f(e * .035, .115, .4, e * .055, .14, .5, T.steel, M1C.stl); } if (o.rust) for (const [a, z] of [[-.3, .06], [.1, .1], [.22, .5]]) f(a, .115, z, a + .1, .117, z + .1, T.wood, [150, 74, 36]); if (o.sg) { b(-.24, .115, .5, .24, .12, .66, T.plain, M1C.wht); face(-.23, .23, .1205, .51, .65, T[o.sg], null, .31, .69); } },
  // 赤いロッカーがあった跡：壁に残った日焼けの差と、床の枠。途中で切れたケーブルと、半分だけの記録板
  scar(C) { const { b, B, F, P, T, face } = C; face(-.49, .49, .004, .02, .64, T.scar); C.top(-.49, .49, .01, .62, .004, T.scarfl); F.tube([P(.48, .5, .012), P(.2, .56, .012), P(.05, .42, .012), P(-.02, .43, .012)], .009, T.dark, M1C.blk, 6, .06); F.lathe(P(-.02, .43, .012), P(-1, 0, 0).map((v, j) => v - P(0, 0, 0)[j]), [[.006, 0], [.005, .004], [0, .005]], T.brass, M1C.gld, 6); b(.22, .3, .004, .36, .36, .014, T.wood, M1C.wod); C.top(.23, .35, .302, .358, .0145, T.note); },
  bump(C) { const { B, P, T } = C; B.quad([P(.4, .4, .996), P(-.4, .4, .996), P(-.4, -.4, .996), P(.4, -.4, .996)], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, -1], T.crack); C.f(-.1, .1, 0, -.02, .16, .012, T.plain, M1C.cre); C.f(.08, -.12, 0, .13, -.08, .01, T.plain, M1C.cre); },
  // 拾える物。it：water / food / cell / key / glasses
  item(C, o) { const { b, B, F, P, T } = C, U = [0, 0, 1]; if (o.it === 'water') B.lathe(P(0, 0, 0), U, [[.024, 0], [.026, .01], [.026, .075], [.011, .095], [.011, .11], [0, .111]], T.plain, [170, 196, 210], 10); else if (o.it === 'food') for (const a of [-.03, .032]) B.lathe(P(a, a, 0), U, [[.028, 0], [.028, .05], [.024, .052], [0, .05]], T.steel, M1C.gld, 10); else if (o.it === 'cell') for (const a of [-.02, .02]) B.lathe(P(a, 0, .012), C.v3, [[.012, 0], [.012, .05], [.005, .051], [.005, .056], [0, .057]], T.plain, M1C.grn, 8); else if (o.it === 'glasses') { for (const e of [-1, 1]) { B.lathe(P(e * .032, 0, .028), C.v3, [[.026, 0], [.026, .005], [0, .0052]], T.dark, M1C.sig, 12); F.tube([P(e * .058, 0, .034), P(e * .06, -.08, .03), P(e * .056, -.1, .008)], .003, T.steel, M1C.drk, 4); } F.tube([P(-.008, .003, .034), P(.008, .003, .034)], .003, T.steel, M1C.drk, 4); } },
  // ================= 連絡階段の吹き抜け（全部の階を、いまの足もとの高さからの位置で描く） =================
  // 座標は (u, v, z)：u は扉から奥へ 0〜3 / v は横 0〜2（0〜1 は下り、1〜2 は上り）/ z は地下 1 階の床が 0
  shaft(C, o) {
    const { T, kit } = C, S = o.S, id = o.id, H = M1.H, g = M1.IN, Z = -H * id, { o: O, p: Q } = S, W = (u, v, z) => [o.x + O[0] * u + Q[0] * (v - .5), o.y + O[1] * u + Q[1] * (v - .5), z - Z], N = (a, b, c = 0) => [O[0] * a + Q[0] * b, O[1] * a + Q[1] * b, c], lm = []; for (let k = 0; k < 2; k++) lm.push([2.8, 1, -H * (2 * k + 1) + .62, 1.15]); for (let k = 0; k < 3; k++) lm.push([.5, 1.2, -2 * H * k + .92, .7]);
    const L = lm.map(l => [...W(l[0], l[1], l[2]), l[3]]), lit = (p, n) => { let k = .3 + .05 * n[2]; for (const l of L) { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2], d2 = dx * dx + dy * dy + dz * dz + .03, c = (dx * n[0] + dy * n[1] + dz * n[2]) / Math.sqrt(d2); k += (c > 0 ? c : 0) * l[3] / (1 + d2 * 1.5) + .1 * l[3] / (1 + d2 * 3); } return Math.min(1.35, k); }, B = kit(lit), F = kit(lit);
    const q = (K, a, b, c, d, U, n, t, col = M1C.sig, e) => K.quad([W(...a), W(...b), W(...c), W(...d)], U, n, t, col, null, e), box = (K, u, v, z, u2, v2, z2, t, c, op) => K.box(W(u, v, z), W(u2, v2, z2), t, c, op), two = K => { K.Q[K.Q.length - 1].two = true; }, up = z => (1 - (((z + 4 * H) / (2 * H)) % 1 + 1) % 1);
    // 壁：半階ずつ、横 .5 ずつ。塗り分けの境目は、各階の床から同じ高さ
    const ZT = 1, seg = []; for (let z = -4 * H; z < ZT - .01; z += H) seg.push([z, Math.min(ZT, z + H)]); const wall = (f, n, len, skip) => { for (const [z0, z1] of seg) { const v1 = Math.round((z0 + 4 * H) / H) % 2 ? .499 : .999, v0 = v1 - (z1 - z0) / (2 * H) * .998; for (let k = 0; k < len; k++) { const s0 = k * .5, s1 = s0 + .5; if (skip && skip(s0, z0)) continue; q(B, f(s0, z1), f(s1, z1), f(s1, z0), f(s0, z0), [s0, v0, s1 - .001, v0, s1 - .001, v1, s0, v1], n, T.peel); } } };
    wall((s, z) => [s, g, z], N(0, 1), 6); wall((s, z) => [s, 2 - g, z], N(0, -1), 6); wall((s, z) => [3 - g, s, z], N(-1, 0), 4);
    // 扉の側の壁：いまの階の高さは、本物の壁と扉（マス目）が見える
    const here = id % 2 ? 99 : -H * id; for (const [z0, z1] of seg) { let a = z0, b = z1; if (a >= here - .01 && b <= here + 1.01) continue; if (a < here + 1 && b > here + 1 && a >= here) a = here + 1; const v1 = up(a) || .999, v0 = Math.max(0, v1 - (b - a) / (2 * H)); for (let k = 0; k < 4; k++) q(B, [.004, k * .5, b], [.004, k * .5 + .5, b], [.004, k * .5 + .5, a], [.004, k * .5, a], [k * .5, v0, k * .5 + .499, v0, k * .5 + .499, v1 - .001, k * .5, v1 - .001], N(1, 0), T.peel); }
    q(B, [0, 0, 1], [3, 0, 1], [3, 2, 1], [0, 2, 1], [0, 0, 3, 0, 3, 2, 0, 2], [0, 0, -1], T.step, M1C.stl);
    for (let k = 0; k < 3; k++) {
      const z = -2 * H * k; box(B, 0, g, z - .1, M1.U0, 2 - g, z, T.concr, M1C.stl); box(B, M1.U0 - .03, g, z - .11, M1.U0 + .006, 2 - g, z + .003, T.step, M1C.drk);
      if (z !== here) { box(B, .004, .1, z, .03, .9, z + .96, T.step, M1C.drk); box(B, .03, .14, z + .01, .045, .86, z + .84, T.wood, M1C.wdk); for (const [a, b] of [[.08, .36], [.44, .78]]) for (const v of [.2, .53]) box(F, .045, v, z + a, .05, v + .27, z + b, T.wood, M1C.wod); F.lathe(W(.045, .22, z + .4), N(1, 0), [[.016, 0], [.012, .02], [.022, .03], [0, .042]], T.brass, M1C.gld, 8); }
      q(B, [.022, 1.28, z + .76], [.022, 1.62, z + .76], [.022, 1.62, z + .42], [.022, 1.28, z + .42], [.999, 0, 0, 0, 0, .999, .999, .999], N(1, 0), T.n[k]); box(B, .004, 1.27, z + .41, .021, 1.63, z + .77, T.steel, M1C.drk);
      { const zc = k ? z + 2 * H - .1 : 1; box(B, .38, 1.05, zc - .03, .62, 1.35, zc, T.steel, M1C.drk); q(B, [.4, 1.07, zc - .031], [.6, 1.07, zc - .031], [.6, 1.33, zc - .031], [.4, 1.33, zc - .031], [0, 0, .2, 0, .2, .2, 0, .2], [0, 0, -1], T.plain, M1C.lamp, [1.5, 1.35, .95]); }
    }
    // 段：下の面と、横の側板・手すり・子柱
    const D = (M1.U1 - M1.U0) / 9, flight = (za, dir, v0, v1, iv) => {       // za：上の床 / dir：1 なら奥へ下りる / iv：吹き抜け側の横位置
      const X = s => dir > 0 ? M1.U0 + s : M1.U1 - s, A = 9 * D; for (let j = 0; j < 9; j++) { const z1 = za - H * j / 9, z0 = z1 - H / 9, a = X(j * D), b = X((j + 1) * D); q(B, [a, v0, z0], [b, v0, z0], [b, v1, z0], [a, v1, z0], [0, 0, .25, 0, .25, .8, 0, .8], [0, 0, 1], T.step, M1C.stl); q(B, [a, v0, z1 - .012], [a, v1, z1 - .012], [a, v1, z0], [a, v0, z0], [0, .5, .8, .5, .8, .75, 0, .75], N(dir, 0), T.step, M1C.stl); box(F, a - dir * .004, v0, z1 - .016, a + dir * .016, v1, z1 + .002, T.steel, [108, 104, 98]); F.tube([W((a + b) / 2, iv, z0 - .02), W((a + b) / 2, iv, z0 + .33)], .008, T.step, M1C.stl, 4); }
      const a = X(0), b = X(A); q(B, [a, v0, za - .1], [b, v0, za - H - .1], [b, v1, za - H - .1], [a, v1, za - .1], [0, 0, 1.2, 0, 1.2, .8, 0, .8], [0, 0, -1], T.step, M1C.drk); two(B);
      for (const [v, m] of [[v0 + .012, 1], [v1 - .012, -1]]) { q(B, [a, v, za + .06], [b, v, za - H + .06], [b, v, za - H - .11], [a, v, za - .11], [0, 0, 1.2, 0, 1.2, .2, 0, .2], N(0, m), T.step, M1C.drk); two(B); q(B, [a, v, za + .06], [b, v, za - H + .06], [b, v - m * .03, za - H + .06], [a, v - m * .03, za + .06], [0, 0, 1.2, 0, 1.2, .04, 0, .04], [0, 0, 1], T.step, M1C.stl); two(B); }
      B.tube([W(a, iv, za + .33), W(b, iv, za - H + .33)], .022, T.brass, M1C.sig, 8);
      // 壁の配管：段に沿って折れる
      const vw = iv < 1 ? g + .02 : 2 - g - .02; B.tube([W(a - dir * .5, vw, za + .7), W(a, vw, za + .7), W(b, vw, za - H + .62), W(b, vw, za - H + 1.02)], .014, T.steel, M1C.stl, 6, .05); box(B, b - .035, vw - .025, za - H + .7, b + .035, vw + .025, za - H + .8, T.steel, M1C.stl);
    };
    for (let k = 0; k < 2; k++) {
      const za = -2 * H * k, zm = za - H; flight(za, 1, g, .97, .93); flight(zm, -1, 1.03, 2 - g, 1.07); box(B, M1.U1, g, zm - .1, 3 - g, 2 - g, zm, T.step, M1C.stl); box(B, M1.U1 - .006, g, zm - .11, M1.U1 + .03, 2 - g, zm + .003, T.step, M1C.drk);
      box(B, 3 - g - .02, g, zm, 3 - g, 2 - g, zm + .07, T.step, M1C.drk);
      // 踊り場の壁の、縦に長い蛍光灯
      box(B, 3 - g - .05, .93, zm + .34, 3 - g, 1.07, zm + .92, T.steel, M1C.wht); q(B, [3 - g - .051, .945, zm + .91], [3 - g - .051, 1.055, zm + .91], [3 - g - .051, 1.055, zm + .35], [3 - g - .051, .945, zm + .35], [0, 0, .1, 0, .1, .5, 0, .5], N(-1, 0), T.plain, M1C.lamp, [2.1, 2, 1.55]); B.tube([W(3 - g - .02, 1, zm + .92), W(3 - g - .02, 1, zm + 1), W(3 - g - .02, 1.6, zm + 1), W(3 - g - .02, 1.88, zm + 1)], .013, T.steel, M1C.stl, 6, .04);
    }
    // 親柱：銀と黒の、飾りのある角柱
    const post = (u, z) => { const p = (r, a, b, t, c) => box(B, u - r, 1 - r, z + a, u + r, 1 + r, z + b, t, c); p(.085, 0, .05, T.silver, M1C.drk); p(.07, .05, .3, T.silver, M1C.sig); p(.055, .3, .33, T.silver, M1C.drk); p(.09, .33, .36, T.silver, M1C.wht); p(.06, .36, .385, T.silver, M1C.stl); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = (r, e, z0, z1, t, c) => box(F, u + a * .07 - Math.abs(b) * r, 1 + b * .07 - Math.abs(a) * r, z + z0, u + a * (.07 + e) + Math.abs(b) * r, 1 + b * (.07 + e) + Math.abs(a) * r, z + z1, t, c); w(.045, .008, .08, .27, T.silver, M1C.drk); w(.028, .014, .1, .25, T.silver, M1C.wht); for (const zz of [.065, .285]) w(.055, .01, zz - .008, zz + .008, T.silver, M1C.wht); } };
    for (let k = 0; k < 3; k++) post(M1.U0, -2 * H * k); for (let k = 0; k < 2; k++) post(M1.U1, -H * (2 * k + 1));
    // 地下 1 階：上りは無い。低い柵でふさぐ
    B.tube([W(M1.U0, 1.05, .33), W(M1.U0, 2 - g, .33)], .022, T.brass, M1C.sig, 8); for (let k = 0; k < 6; k++) F.tube([W(M1.U0, 1.16 + k * .13, 0), W(M1.U0, 1.16 + k * .13, .32)], .008, T.step, M1C.stl, 4);
    // 地下 3 階：これより下は無い。階段の下は、黒い羽目板で閉じてある
    { const z = -4 * H, zc = z + 2 * H - .1; q(B, [M1.U0, g, zc], [M1.U0, 1, zc], [M1.U0, 1, z], [M1.U0, g, z], [0, 0, .9, 0, .9, .999, 0, .999], N(-1, 0), T.wood, M1C.wdk); for (let j = 0; j < 9; j++) { const a = M1.U0 + j * D, b = a + D; q(B, [a, 1, zc - H * j / 9], [b, 1, zc - H * (j + 1) / 9], [b, 1, z], [a, 1, z], [a, 0, b, 0, b, .8, a, .8], N(0, 1), T.wood, M1C.wdk); } q(B, [M1.U1, 1, z + H - .1], [3 - g, 1, z + H - .1], [3 - g, 1, z], [M1.U1, 1, z], [0, 0, .7, 0, .7, .5, 0, .5], N(0, 1), T.wood, M1C.wdk); for (const v of [.3, .62]) for (const [a, b] of [[.1, .42], [.5, .84]]) box(F, M1.U0 - .012, v - .13, z + a, M1.U0, v + .13, z + b, T.wood, M1C.wod); }
    C.B.Q = B.Q; C.F.Q = F.Q;
  },
};
// ぶつかる範囲：[横の半分, 壁側, 手前側]
const M1SOL = { plant: [.14, .1, .38], bench: [.44, 0, .28], bin: [.09, 0, .24], sofa: [.47, 0, .38], low: [.26, -.26, .26], counter: [1, 0, .9], clock: [.16, 0, .19], cart: [.32, .06, .38], lockers: [.5, 0, .21], lbench: [.47, -.08, .08], sink: [.42, 0, .19], scale: [.12, .04, .32], walkin: [.4, 0, .13] };
function m1Make(w, o) {
  const T = m1Tex(), lamps = o.kind === 'shaft' ? [] : w.glow.filter(l => Math.hypot(l[0] - o.x, l[1] - o.y) < 4.5);
  const base = (p, n) => { const s = sampleL(w, w.lmap, Math.max(.1, Math.min(w.MW - .1, p[0] + n[0] * .1)), Math.max(.1, Math.min(w.MH - .1, p[1] + n[1] * .1))); let k = .6 + .12 * n[2]; for (const l of lamps) { const dx = l[0] - p[0], dy = l[1] - p[1], dz = l[2] - p[2], d2 = dx * dx + dy * dy + dz * dz + .02, c = (dx * n[0] + dy * n[1] + dz * n[2]) / Math.sqrt(d2); if (c > 0) k += c * .8 / (1 + d2 * .4); } return s * 1.15 * Math.min(1.35, k) * (p[2] < .1 && n[2] < .5 ? .76 + p[2] * 2.4 : 1); };
  const kit = f => l2Kit(w, lamps, f || (o.kind === 'car' ? (p, n) => .8 + .2 * n[2] : base)), B = kit(), F = kit(), n = o.n || [0, 1], P = (a, d, z) => [o.x + n[0] * d - n[1] * a, o.y + n[1] * d + n[0] * a, z], v = [n[0], n[1], 0], bx = K => (a, d, z, a2, d2, z2, t, c) => K.box(P(a, d, z), P(a2, d2, z2), t, c);
  const C = { w, o, T, B, F, P, n, v3: v, kit, H: (a, b = 0) => l2Hash(o.base * 1.31 + a * 7.31, w.seedK, b), b: bx(B), f: bx(F), face: (a, a2, d, z, z2, t, e, v0 = 0, v1 = .999) => B.quad([P(a2, d, z2), P(a, d, z2), P(a, d, z), P(a2, d, z)], [0, v0, .999, v0, .999, v1, 0, v1], v, t, M1C.sig, null, e), top: (a, a2, d, d2, z, t) => F.quad([P(a2, d, z), P(a, d, z), P(a, d2, z), P(a2, d2, z)], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, 1], t, M1C.sig) };
  M1O[o.kind](C, o); return { q: C.B.Q, fine: C.F.Q };
}

// ================= 地形 =================
// 四角を、1 マスの壁で不規則に切り分ける。strip：廊下を通す割合と長さの範囲・本数・種類
function m1Split(R, f, x0, y0, x1, y1, out, st) {
  const P = [{ min: 4, max: 7, p: .5, lo: 8, hi: 20, left: 3, kinds: ['pass'] }, { min: 5, max: 9, p: .8, lo: 7, hi: 46, left: 14, kinds: ['corr', 'corr', 'hotel'] }, { min: 6, max: 12, p: 0, left: 0 }][f], w = x1 - x0 + 1, h = y1 - y0 + 1, ri = n => R() * n | 0; st.n = st.n || 0;
  const vert = w === h ? R() < .5 : w > h, L = vert ? w : h, X = vert ? h : w, cut = (a, b, kind) => out.push(vert ? { x0: x0 + a, x1: x0 + b, y0, y1, kind, f, along: 1 } : { x0, x1, y0: y0 + a, y1: y0 + b, kind, f, along: 0 }), sub = (a, b) => vert ? m1Split(R, f, x0 + a, y0, x0 + b, y1, out, st) : m1Split(R, f, x0, y0 + a, x1, y0 + b, out, st);
  if (L >= P.min * 2 + 4 && X >= P.lo && X <= P.hi && st.n < P.left && R() < P.p) { st.n++; const a = P.min + 1 + ri(L - P.min * 2 - 3); cut(a, a + 1, P.kinds[ri(P.kinds.length)]); sub(0, a - 2); return sub(a + 3, L - 1); }
  if (L > P.max || (L >= P.min * 2 + 1 && R() < .55)) { const a = P.min + ri(L - P.min * 2); sub(0, a - 1); return sub(a + 1, L - 1); }
  out.push({ x0, y0, x1, y1, f, kind: ['hall', 'lobby', 'lock'][f] });
}
const M1_KIND = { hall: 0, lobby: 1, corr: 2, hotel: 3, lock: 4, pass: 5 };
// 行き先がまだ無い出口は置かない（l20Has）
const M1_EXITS = {
  bag: { to: 'Level -1.5 η', look: 'bag', lb: '「🛅🛅🛅」の扉を開ける', tx: '荷物の絵の扉だ。……向こうは、こことよく似た地階の廊下だった。人の話し声が、かすかに聞こえた気がした。' },
  bone: { to: 'Level 190 η', look: 'bone', lb: '「🦴🦴🦴」の扉を開ける', tx: '骨の絵の扉だ。……乾いた、土の匂いがする。' },
  black: { to: 'Level 66 η', col: [34, 34, 38], lb: '黒いロッカーの奥へ進む', tx: '背板が無い。……手を伸ばしても、壁に触れない。暗がりの奥へ、そのまま歩いて入った。' },
  shop: { to: 'Level 6210 η', col: [160, 150, 128], sg: 'shop', lb: '「🏬🪑🔋」のロッカーの奥へ進む', tx: '吊るされた服をかき分けて進む。……新しい家具の匂いがしてきた。' },
  rust: { to: 'Level -8 η', col: [44, 40, 38], rust: true, lb: '錆びた黒いロッカーの奥へ進む', tx: '扉が、軋みながら開いた。錆の匂いが、奥へ行くほど濃くなる。' },
  white: { to: 'Level -3 η', col: [228, 230, 228], lb: '白いロッカーの奥へ進む', tx: '中は、思ったより深い。……白い板のあいだを、横向きになって進んだ。' },
};
// 地下 1 階のエレベーターの行き先：[ふだんの行き先, まれにずれて着く、似た・関係のある階層]。どれも作ってある、危険な階層
const M1_LIFTS = [['Level 3', 'Level 2'], ['Level 6', 'Level 8'], ['Level 14', 'Level 14 (OLD)'], ['Level 17', 'Level 7'], ['Level ZH 338', 'Level 3008 η'], ['Level 5', 'Level 6']], M1_PASS = [['Level !', 'Level 5'], ['Level 5', 'Level !'], ['Level 6', 'Level 3']];
const m1Live = t => t.filter(a => a.some(n => l20Has(n)));

function buildLevelm1(seed) {
  const T = m1Tex(), R = mulberry32(seed + 1010), { S, X: X0, Y: Y0, GAP, MW, MH } = M1, ri = n => R() * n | 0, mix = a => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const t = ri(k + 1); [a[k], a[t]] = [a[t], a[k]]; } return a; }, at = (x, y) => y * MW + x, NV = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const map = new Uint8Array(MW * MH).fill(T_WALL), kind = new Int8Array(MW * MH).fill(-1), area = new Int16Array(MW * MH).fill(-1), objs = [], put = (k, x, y, n, o) => { const q = { kind: k, x, y, n, base: objs.length, ...o }; objs.push(q); return q; }, keep = new Set(), used = new Set(), rooms = [], doors = [], lamps = [];
  for (let f = 0; f < 3; f++) { const a = []; m1Split(R, f, X0 + GAP * f, Y0, X0 + GAP * f + S - 1, Y0 + S - 1, a, {}); rooms.push(...a); }
  rooms.forEach((r, id) => {
    r.id = id; for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) { const i = at(x, y); map[i] = 0; kind[i] = M1_KIND[r.kind]; area[i] = id; }
    // 廊下の壁の張り出し：2 マス幅の廊下が、ところどころ 1 マスになる
    if (r.kind === 'corr') { const len = r.along ? r.y1 - r.y0 + 1 : r.x1 - r.x0 + 1; for (let s = 2 + ri(3); s < len - 3;) { const l = 2 + ri(4), sd = ri(2); if (R() < .7) for (let k = s; k < Math.min(len - 2, s + l); k++) { const x = r.along ? r.x0 + sd : r.x0 + k, y = r.along ? r.y0 + k : r.y0 + sd, i = at(x, y); map[i] = T_WALL; kind[i] = area[i] = -1; } s += l + 3 + ri(4); } }
  });
  // ---- 扉：全部の部屋がつながるまで付け、さらにいくつか足す ----
  const cand = new Map(); for (let y = 2; y < 58; y++) for (let x = 2; x < MW - 2; x++) if (map[at(x, y)]) for (const ax of [0, 1]) { const [a, b] = ax ? [0, 1] : [1, 0], p = at(x - a, y - b), q = at(x + a, y + b); if (map[p] || map[q] || area[p] === area[q] || !map[at(x + b, y + a)] || !map[at(x - b, y - a)] || map[at(x + b + a, y + a + b)] && map[at(x - b + a, y - a + b)] && 0) continue; const k = [area[p], area[q]].sort((m, n) => m - n).join(); if (!cand.has(k)) cand.set(k, []); cand.get(k).push([x, y, ax]); }
  const par = rooms.map((_, i) => i), root = a => par[a] === a ? a : (par[a] = root(par[a])), special = new Set(), nearSp = (x, y, r = 1) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (special.has(at(x + i, y + j))) return true; return false; }, KN = ['hall', 'lobby', 'corr', 'hotel', 'lock', 'pass'];
  const mkDoor = (x, y, ax, more = {}) => { const [a, b] = ax ? [0, 1] : [1, 0], i = at(x, y), D = { i, x, y, ax, k: 0, want: 0, id: doors.length, ...more }; map[i] = T_M1DOOR; special.add(i); doors.push(D); for (const s of [-1, 1]) { const j = at(x + a * s, y + b * s), look = kind[j] < 0 ? 'stair' : KN[kind[j]], e = [x + .5 + a * .5 * s, y + .5 + b * .5 * s, [a * s, b * s]]; if (kind[j] >= 0) for (const q of [1, 2]) keep.add(at(x + a * s * q, y + b * s * q)); put('frame', ...e, { look, far: 30, sg: more.shaft && look !== 'stair' ? 'exit' : look === 'corr' || look === 'hall' && kind[at(x - a * s, y - b * s)] === 0 && R() < .3 ? null : undefined }); (D.leaf = D.leaf || []).push(put('leaf', ...e, { look, D, far: 30 })); } return D; };
  const addDoor = k => { const c = mix(cand.get(k)).find(([x, y]) => !nearSp(x, y, 2)); if (!c) return false; mkDoor(...c); return true; }; let keys = mix([...cand.keys()]);
  for (const k of keys) { const [a, b] = k.split(',').map(Number); if (root(a) !== root(b) && addDoor(k)) { par[root(a)] = root(b); special[k] = 1; } } for (const k of keys) { if (special[k]) continue; const [a, b] = k.split(',').map(Number), c = [rooms[a].kind, rooms[b].kind]; if (c.includes('pass')) continue; if (R() < (c.includes('corr') || c.includes('hotel') ? .34 : .2)) addDoor(k); }
  // ---- 連絡階段：東西南北に 1 本ずつ、フロアの外側に付ける ----
  const pit = new Uint8Array(MW * MH), cmask = new Uint8Array(MW * MH).fill(1), plateAt = new Map(), shafts = NV.map((o, s) => ({ s, o, p: [-o[1], o[0]], c: [] }));
  const carve = (S0, id, dx, dy) => { const c = { x: dx + .5, y: dy + .5 }; S0.c[id] = c; for (let u = 1; u < 4; u++) for (let v = 0; v < 2; v++) { const i = at(dx + S0.o[0] * u + S0.p[0] * v, dy + S0.o[1] * u + S0.p[1] * v); map[i] = 0; pit[i] = 1; cmask[i] = 0; plateAt.set(i, { S: S0, id }); } put('shaft', c.x + S0.o[0] * .5, c.y + S0.o[1] * .5, null, { S: S0, id, r: 2.4, far: 30 }); };
  for (const sh of shafts) for (let f = 0; f < 3; f++) {
    const [ox, oy] = sh.o, fx = X0 + GAP * f, c = []; for (let k = 3; k < S - 4; k++) { const x = ox ? (ox > 0 ? fx + S : fx - 1) : fx + k, y = oy ? (oy > 0 ? Y0 + S : Y0 - 1) : Y0 + k, a = at(x - ox, y - oy); if (map[a] || map[at(x - ox * 2, y - oy * 2)] || nearSp(x, y, 2) || keep.has(a) || KN[kind[a]] === 'pass') continue; if (map[at(x - ox + sh.p[0], y - oy + sh.p[1])] || map[at(x - ox - sh.p[0], y - oy - sh.p[1])]) continue; c.push([x, y]); }
    const [x, y] = c[ri(c.length)]; carve(sh, f * 2, x, y); mkDoor(x, y, oy ? 1 : 0, { shaft: true });
  }
  shafts.forEach((sh, s) => { for (let m = 0; m < 2; m++) carve(sh, m * 2 + 1, 10 + (s * 2 + m) * 12, 68); });
  // ---- 壁の面 ----
  const wallCell = (x, y) => map[at(x, y)] === T_WALL && !special.has(at(x, y)), slots = r => { const q = []; for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) { const i = at(x, y); if (map[i] || keep.has(i) || used.has(i)) continue; NV.forEach(n => { if (wallCell(x - n[0], y - n[1])) q.push({ x, y, i, n, wx: x - n[0], wy: y - n[1] }); }); } return mix(q); };
  const sideOk = s => { const [a, b] = [s.n[1], s.n[0]]; return map[at(s.wx + a, s.wy + b)] && map[at(s.wx - a, s.wy - b)] && !nearSp(s.wx, s.wy, 1); };     // 壁を掘り込む物（エレベーター・出口の扉）を付けられるか
  const onWall = (k, s, o) => put(k, s.x + .5 - s.n[0] * .5, s.y + .5 - s.n[1] * .5, s.n, o), place = (r, k, n, o, test) => { let m = 0; for (const s of slots(r)) { if (m >= n) break; if (used.has(s.i) || test && !test(s)) continue; used.add(s.i); onWall(k, s, typeof o === 'function' ? o(s) : o); m++; } return m; };
  const exits = [], mkExit = (id, s, E, more) => { const i = at(s.wx, s.wy); map[i] = T_M1EX; special.add(i); for (const q of [1, 2]) keep.add(at(s.wx + s.n[0] * q, s.wy + s.n[1] * q)); const e = { id, i, x: s.x + .5, y: s.y + .5, n: s.n, k: 0, ...E, ...more }; exits.push(e); if (E.look) { onWall('frame', s, { look: E.look, far: 30 }); e.leaf = [onWall('leaf', s, { look: E.look, D: e, far: 30 })]; } else onWall('walkin', s, { col: E.col, sg: E.sg, rust: E.rust, far: 30 }); return e; };
  // ---- 地下 1 階：エレベーター ----
  const lifts = [], LT = mix(m1Live(M1_LIFTS)), halls = rooms.filter(r => r.kind === 'hall'), passes = rooms.filter(r => r.kind === 'pass');
  for (const r of halls) { let n = 1 + ri(3), side = null; for (const s of slots(r)) { if (!n || !LT.length) break; if (!sideOk(s) || side && (s.n[0] !== side[0] || s.n[1] !== side[1])) continue; side = side || s.n; n--; const i = at(s.wx, s.wy), L = { i, x: s.wx + .5, y: s.wy + .5, n: s.n, k: 0, want: 0, call: false, to: LT[lifts.length % LT.length], id: lifts.length }; map[i] = T_M1LIFT; special.add(i); keep.add(s.i); keep.add(at(s.x + s.n[0], s.y + s.n[1])); const bk = kind[at(s.wx - s.n[0], s.wy - s.n[1])]; L.back = bk >= 0 ? T.walls[bk] : null; lifts.push(L); L.parts = [onWall('lift', s, { L, far: 34 }), onWall('liftleaf', s, { L, far: 34 })]; L.car = onWall('car', s, { L, far: 14 }); } }
  // 稀にある通路：突き当たりの扉も、危険な階層へ出る
  const PT = mix(m1Live(M1_PASS)); passes.forEach((r, k) => { if (!PT.length) return; const s = slots(r).filter(sideOk).sort((a, b) => { const e = s => { const d = doors.filter(d => Math.abs(d.x - s.wx) + Math.abs(d.y - s.wy) < 60 && (area[at(d.x + 1, d.y)] === r.id || area[at(d.x - 1, d.y)] === r.id || area[at(d.x, d.y + 1)] === r.id || area[at(d.x, d.y - 1)] === r.id)); return Math.min(99, ...d.map(d => Math.hypot(d.x - s.wx, d.y - s.wy))); }; return e(b) - e(a); })[0]; if (s) mkExit('pass' + k, s, { look: 'end', lifts: PT[k % PT.length], lb: '突き当たりの扉を開ける', tx: '重い扉が開いた。……向こうから吹いてくる風は、冷たくて、生ぐさい。' }); });
  // ---- 地下 3 階と、地下 2 階の出口 ----
  const locks = mix(rooms.filter(r => r.kind === 'lock')), lobs = mix(rooms.filter(r => r.kind === 'lobby')), pickSlot = (list, k) => { for (let j = 0; j < list.length; j++) { const s = slots(list[(k + j) % list.length]).find(sideOk); if (s) return s; } return null; };
  Object.keys(M1_EXITS).forEach((id, k) => { const E = M1_EXITS[id]; if (!l20Has(E.to)) return; for (let c = 0; c < 2; c++) { const s = pickSlot(locks, k + c * 7); if (s) mkExit(id, s, E); } });
  const vaultOn = l20Has('Level 1.1 η'); let blue = null; if (vaultOn) { const s = pickSlot(lobs, 0), b = pickSlot(locks, 5); if (s && b) { mkExit('vault', s, { to: 'Level 1.1 η', look: 'vault', vault: true }); used.add(b.i); blue = onWall('lockers', b, { hue: 0, blue: true }); } }
  // 赤いロッカーがあった跡
  { let n = 0; for (const r of locks) { if (n >= 2) break; n += place(r, 'scar', 1, {}, s => !keep.has(at(s.x + s.n[0], s.y + s.n[1]))); } }
  // ---- 灯り・家具 ----
  for (const r of rooms) {
    const w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1, K = r.kind, long = K === 'corr' || K === 'hotel' || K === 'pass', st = K === 'corr' ? 5 : K === 'pass' ? 6 : K === 'hotel' ? 4 : 3;
    if (long) { const len = r.along ? h : w; for (let s = 1 + ri(2), k = 0; s < len; s += st, k++) for (const e of [0, 1]) { const x = r.along ? r.x0 + e : r.x0 + s, y = r.along ? r.y0 + s : r.y0 + e; if (!map[at(x, y)]) { lamps.push([x, y, K === 'corr' && k % 4 === 2 || K === 'pass' && k % 2 ? 1 : 2]); break; } } }
    else { const nx = Math.max(1, Math.round(w / st)), ny = Math.max(1, Math.round(h / st)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) lamps.push([Math.floor(r.x0 + w * (i + .5) / nx), Math.floor(r.y0 + h * (j + .5) / ny), K === 'lock' && R() < .18 ? 1 : 2]); }
    const wide = s => !keep.has(at(s.x + s.n[0], s.y + s.n[1]));
    if (K === 'hall') { place(r, 'plant', 2); place(r, 'bench', 1 + ri(2)); place(r, 'bin', 1); place(r, 'guide', 1); }
    else if (K === 'pass') place(r, 'bin', ri(2));
    else if (K === 'lobby') {
      // 受付：2 マスの幅がある壁
      if (w > 6 && h > 6 && R() < .75) { const s = slots(r).find(s => { const [a, b] = [-s.n[1], s.n[0]]; for (const e of [-1, 0, 1]) for (const d of [0, 1]) { const i = at(s.x + a * e + s.n[0] * d, s.y + b * e + s.n[1] * d); if (map[i] || keep.has(i) || used.has(i)) return false; } return [-1, 1].every(e => wallCell(s.wx + a * e, s.wy + b * e)); }); if (s) { onWall('counter', s, { far: 24, r: 1.2 }); const [a, b] = [-s.n[1], s.n[0]]; for (const e of [-1, 0, 1]) used.add(at(s.x + a * e, s.y + b * e)); } }
      const cx = r.x0 + (w >> 1), cy = r.y0 + (h >> 1); put('chand', cx + (w % 2 ? .5 : 0), cy + (h % 2 ? .5 : 0), [0, 1], { far: 26 });
      const free = [at(cx, cy)].every(i => !keep.has(i) && !used.has(i)); if (w > 5 && h > 5) { put('rug', cx + .5, cy + .5, [0, 1], { w: 1.3, h: 1.1, r: 1.6, far: 20 }); if (free) { used.add(at(cx, cy)); put('low', cx + .5, cy + .5, [0, 1]); for (const e of [-1, 1]) { const i = at(cx, cy + e); if (!keep.has(i) && !used.has(i) && !map[i]) { used.add(i); put('sofa', cx + .5, cy + .5 + e * 1.02, [0, -e], {}); } } } }
      place(r, 'sofa', 1); place(r, 'plant', 2); place(r, 'clock', R() < .5 ? 1 : 0); place(r, 'cart', R() < .3 ? 1 : 0); place(r, 'pic', 2); place(r, 'sconce', 3);
    } else if (K === 'hotel') { let k = 0; for (const s of slots(r)) if (k < 7 && !nearSp(s.wx, s.wy)) { k++; used.add(s.i); onWall(k % 3 ? 'sconce' : 'pic', s); } }
    else if (K === 'corr') { place(r, 'alarm', 1 + ri(2)); const len = r.along ? h : w; for (const s of [3, len - 4]) if (len > 9) { const e = [0, 1].find(e => !map[at(r.along ? r.x0 + e : r.x0 + s, r.along ? r.y0 + s : r.y0 + e)]); put('exitsign', r.along ? r.x0 + e + .5 : r.x0 + s + .5, r.along ? r.y0 + s + .5 : r.y0 + e + .5, r.along ? [0, 1] : [1, 0], { far: 34 }); } }
    else if (K === 'lock') {
      // 島：壁から 1 マス以上あけて、背中合わせの列を並べる。まわりは必ず歩ける
      const al = w > h, hue = ri(M1LK.length), A = al ? w : h, Bw = al ? h : w; for (let v = 2; v < Bw - 2; v += 2) for (let s = 1; s < A - 1; s++) { if (s % 6 === 5 || R() < .08) continue; const x = al ? r.x0 + s : r.x0 + v, y = al ? r.y0 + v : r.y0 + s, i = at(x, y); if (keep.has(i) || used.has(i)) continue; used.add(i); const bn = R() < .12; put(bn ? 'lbench' : 'lockers', x + .5, y + .5, al ? [0, 1] : [1, 0], bn ? {} : { two: true, hue: R() < .8 ? hue : ri(M1LK.length) }); }
      place(r, 'lockers', 4 + ri(6), () => ({ hue: R() < .7 ? hue : ri(M1LK.length) }), wide); place(r, 'sink', R() < .5 ? 1 : 0); place(r, 'scale', R() < .3 ? 1 : 0); place(r, 'bin', ri(2));
    }
  }
  // ---- 落とし物 ----
  const open = k => { const q = []; for (const r of rooms) if (k.includes(r.kind)) for (const s of slots(r)) q.push(s); return mix(q); }, drop = (it, ks) => { const s = open(ks).find(s => !used.has(s.i)); if (!s) return null; used.add(s.i); return put('item', s.x + .5 - s.n[0] * .3, s.y + .5 - s.n[1] * .3, s.n, { it }); };
  for (const [it, ks] of [['water', ['hall']], ['cell', ['hall']], ['food', ['hall', 'pass']], ['water', ['lobby']], ['food', ['lobby']], ['cell', ['corr', 'hotel']], ['water', ['corr', 'hotel']], ['food', ['lobby', 'hotel']], ['water', ['lock']], ['food', ['lock']], ['cell', ['lock']], ['cell', ['lobby', 'corr']]]) drop(it, ks);
  if (l20Has('Level -7 η')) { if (!drop('glasses', ['pass'])) drop('glasses', ['hall']); }
  if (l20Has('Level 480 η')) for (let k = 0; k < 3; k++) { const q = open(['corr', 'hotel']).find(s => !used.has(s.i)); if (q) { used.add(q.i); put('bump', q.x + .5, q.y + .5, [0, 1], { r: .6, far: 16 }); } }

  // ---- 世界 ----
  const lampAt = new Map(lamps.map(([x, y, on]) => [at(x, y), on])), w = createWorld({ name: 'levelm1', MW, MH, map, rand: R, LR: 3, lightRadius: 4, lightPower: 1.25, eye: .5, fogK: .028, fog: [58, 52, 42], ambient: .5, damp: 0, ceilStainRate: 0, tex: { walls: [T.b1wall], floor: T.b1floor, floors: T.floors, ceil: T.ceils, light: T.lights[0], lights: T.lights, deadLight: T.dead[0], deadLights: T.dead, doors: {} }, panelFn: (x, y) => lampAt.get(at(x, y)) || 0 });
  // 扉の口は、手前の部屋と同じ床・天井にする
  for (const D of doors) { const [a, b] = D.ax ? [0, 1] : [1, 0], k = Math.max(kind[at(D.x - a, D.y - b)], kind[at(D.x + a, D.y + b)]); kind[D.i] = k; } for (const L of lifts) kind[L.i] = 0;
  w.wallVar.fill(0); w.faceTex = new Map(); const DIM = [1.06, .92, .8, .82, .9, .6]; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = at(x, y), k = kind[i]; w.floorVar[i] = w.ceilVar[i] = Math.max(0, k); if (map[i]) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, c], f) => { const X = x + a, Y = y + c; if (X < 0 || Y < 0 || X >= MW || Y >= MH) return; const j = at(X, Y); if (pit[j]) w.faceTex.set(i * 4 + f, T.peel); else if (kind[j] >= 0 && (!map[j] || map[j] === T_M1DOOR)) w.faceTex.set(i * 4 + f, T.walls[kind[j]]); }); }
  for (let y = 0; y < w.LH; y++) for (let x = 0; x < w.LW; x++) { const j = at(x / 3 | 0, y / 3 | 0), k = kind[j], m = pit[j] ? .8 : k >= 0 ? DIM[k] : 0; if (m) for (const L of [w.lmap, w.fmap]) { const q = y * w.LW + x, v = L[q]; L[q] = m * (k === 2 || k === 5 ? v * Math.min(1.2, .42 + v * .7) : v); } }
  // ---- 部品と、ぶつかる範囲 ----
  const sprites = [], solids = new Map(), USE = { bench: .15, bin: .15, guide: .1, sofa: .2, counter: .8, clock: .12, cart: .2, pic: .05, lockers: .2, sink: .15, scale: .2, scar: .3, item: 0, bump: 0 };
  w.seedK = seed % 977; w.glow = lamps.filter(l => l[2] === 2).map(([x, y]) => [x + .5, y + .5, .97]); w.lazy = [];
  for (const o of objs) {
    const s = M1SOL[o.kind]; if (s) { const [hw, a0, b] = s, a = o.two ? -b : a0, q = (e, d) => [o.x + o.n[0] * d - o.n[1] * e, o.y + o.n[1] * d + o.n[0] * e], c = q(-hw, a), e = q(hw, b), z = { x0: Math.min(c[0], e[0]), y0: Math.min(c[1], e[1]), x1: Math.max(c[0], e[0]), y1: Math.max(c[1], e[1]) }; for (let y = Math.floor(z.y0 - .3); y <= Math.floor(z.y1 + .3); y++) for (let x = Math.floor(z.x0 - .3); x <= Math.floor(z.x1 + .3); x++) { const i = at(x, y); if (!solids.has(i)) solids.set(i, []); solids.get(i).push(z); } }
    const cx = o.kind === 'shaft' ? o.x + o.S.o[0] * 1.5 + o.S.p[0] * .5 : o.kind === 'car' ? o.x - o.n[0] * .5 : o.x, cy = o.kind === 'shaft' ? o.y + o.S.o[1] * 1.5 + o.S.p[1] * .5 : o.kind === 'car' ? o.y - o.n[1] * .5 : o.y, r = o.r || .8, p = { x: cx, y: cy, r, far: o.far || 18, q: [], o, fine: { x: cx, y: cy, r, far: o.kind === 'shaft' ? 12 : 8, q: [] } }; o.part = p; p.on = o.kind === 'item' ? () => !o.gone : o.kind === 'car' ? () => o.L.k > 0 : () => true; p.make = () => m1Make(w, o); w.lazy.push(p);
    if (o.kind in USE) for (const e of o.two ? [1, -1] : [1]) sprites.push({ x: o.x + o.n[0] * USE[o.kind] * e, y: o.y + o.n[1] * USE[o.kind] * e, z: 0, h: .1, w: .1, use: 'm1obj', o: o.kind, src: o, side: e, hidden: true, noShadow: true });
  }
  const doorAt = new Map(); for (const D of doors) for (const q of [-1, 0, 1]) { const i = at(D.x + (D.ax ? 0 : q), D.y + (D.ax ? q : 0)); if (!doorAt.has(i)) doorAt.set(i, []); doorAt.get(i).push(D); } const liftAt = new Map(lifts.map(l => [l.i, l]));
  w.blockFn = (x, y, r) => {
    const i = at(Math.floor(x), Math.floor(y)), q = r * .8, pl = plateAt.get(i); if (pl) { const { u, v } = m1UV(pl, x, y); if (m1Shut(pl.id, u, v, q)) return true; }
    const dd = doorAt.get(i); if (dd) for (const D of dd) { const a = D.ax ? y - D.y - .5 : x - D.x - .5, l = Math.abs(D.ax ? x - D.x - .5 : y - D.y - .5); if (Math.abs(a) < .5 + q * .6 && l > M1.DW - q && l < .5 + q) return true; }
    const L = liftAt.get(i); if (L) { const a = (x - L.x) * L.n[0] + (y - L.y) * L.n[1], l = Math.abs((x - L.x) * L.n[1] + (y - L.y) * L.n[0]); if (a < -.42 + q || l > (a > .3 ? .33 : .46) - q) return true; }
    const S0 = solids.get(i); if (S0) for (const s of S0) if (x > s.x0 - q && x < s.x1 + q && y > s.y0 - q && y < s.y1 + q) return true; return false;
  };
  // ---- 着く場所 ----
  const stand = (list, away) => { for (const r of mix(list)) for (const s of slots(r)) { const x = s.x + .5, y = s.y + .5; if (used.has(s.i) || w.blockFn(x, y, .22) || w.blockFn(x + s.n[0] * .6, y + s.n[1] * .6, .22)) continue; if (away && !lifts.some(l => Math.hypot(l.x - x, l.y - y) < 3.2)) continue; return { x, y, a: Math.atan2(s.n[1], s.n[0]) }; } return null; };
  const land = m => { const sh = shafts[ri(4)], c = sh.c[m]; return { x: c.x + sh.o[0] * 3 + sh.p[0] * .5, y: c.y + sh.o[1] * 3 + sh.p[1] * .5, a: Math.atan2(-sh.o[1], -sh.o[0]) + .25 }; };
  const spots = { b1: stand(halls, true) || stand(halls), b2: stand(lobs), b3: stand(locks), m1: land(1), m2: land(3) }; spots.any = [spots.b1, spots.b2, spots.b3, spots.b2, spots.b3, spots.m1, spots.m2][ri(7)];
  Object.assign(w, { ship: true, lampAO: true, gloss: .2, pit, ceilMask: cmask, kindAt: kind, sprites, objsM1: objs, rooms, doors, lifts, exits, shafts, plateAt, blue, spots, leaks: [], parts: [], panes: [], wraiths: [], beams: [], spawn: spots.any });
  return w;
}
// 吹き抜けの中の位置。u：扉の面から奥へ / v：横
const m1UV = (pl, x, y) => { const c = pl.S.c[pl.id], { o, p } = pl.S, a = x - c.x, b = y - c.y; return { u: a * o[0] + b * o[1] - .5, v: a * p[0] + b * p[1] + .5 }; };
function m1Shut(id, u, v, q) {
  const g = M1.IN + q, { U0, U1 } = M1; if (v < g || v > 2 - g || u > 3 - g || id % 2 === 1 && u < .3) return true; if (u < q && Math.abs(v - .5) > M1.DW - q) return true;
  if (Math.abs(v - 1) < .07 + q && u > U0 - .08 - q && u < U1 + .08 + q) return true; return id === 0 && v > 1 && u > U0 - q || id === 4 && v < 1 && u > U0 - q;
}
// 足もとの高さと、段の進みぐあい（0〜1）・その先の plate
function m1Step(id, u, v) { const t = Math.max(0, Math.min(1, (u - M1.U0) / (M1.U1 - M1.U0))), odd = id % 2, k = odd ? 1 - t : t, down = odd ? v > 1 : v < 1; return { k, z: (down ? -1 : 1) * M1.H * k, to: id + (down ? 1 : -1) }; }
