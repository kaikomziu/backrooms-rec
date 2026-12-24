// ---------- Level 393η（桜並木）の絵と地形 ----------
// ・x の向きへ果てなく続く堤防（128 マスで一周）。断面はどこも同じで、L93.PR の折れ線で決まる
// ・y（道の中心が 0）：マイナス側は田んぼ、プラス側は河川敷と大きな川。世界の座標は、どちらも +40
// ・桜は、幹と枝（先の細る棒）と、花の房（枝先に付く小さな絵）で組み立てる。遠くの木は、同じ形から焼いた 1 枚の絵
const L93 = { P: 128, M: 40, EYE: .56, SP: 3.2, FALL: -6.25, WADE: 9.1, W0: 8.3, W1: 20.6, WZ: -1.5,
  PR: [[-900, -1.75], [-6.1, -1.75], [-5.7, -1.6], [-2.35, 0], [2.35, 0], [4.9, -1.25], [7.3, -1.32], [8.3, -1.5], [20.6, -1.5], [21.6, -1], [22.4, -1], [23.6, -1.65], [900, -1.65]] };
const L93_MAT = ['P', 'D', 'G', 'T', 'S', 'R', 'B', 'W', 'B', 'S', 'S', 'P'];   // 断面の区間ごとの、地面の種類
const sk93W = d => ((d + L93.P / 2) % L93.P + L93.P) % L93.P - L93.P / 2, sk93B = x => (x % L93.P + L93.P) % L93.P;
function l93Z(y) { const A = L93.PR; if (y > L93.W0 && y < L93.W1) return L93.WZ - Math.min(.16, (y - L93.W0) * .2); for (let i = 1; i < A.length; i++) if (y < A[i][0]) { const [a, p] = A[i - 1], [b, q] = A[i]; return p + (q - p) * (y - a) / (b - a); } return A[A.length - 1][1]; }

let L93T = null;
// 絵を縮めた版をまとめて作る。すき間のある絵は、色を混ぜる前に透けぐあいで重みを付ける
function l93Mips(w, h, d) {
  const out = []; let r = new Float32Array(w * h), g = new Float32Array(w * h), b = new Float32Array(w * h), a = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { a[i] = d[i * 4 + 3] / 255; r[i] = d[i * 4] * a[i]; g[i] = d[i * 4 + 1] * a[i]; b[i] = d[i * 4 + 2] * a[i]; }
  for (;;) {
    const n = w * h, o = { w, h, c: new Uint8Array(n * 3), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { const q = a[i] || 1; o.c[i * 3] = Math.min(255, r[i] / q); o.c[i * 3 + 1] = Math.min(255, g[i] / q); o.c[i * 3 + 2] = Math.min(255, b[i] / q); o.a[i] = a[i] > .4 ? 1 : 0; } out.push(o); if (w <= 8 || h <= 8) break;
    const W2 = w >> 1, H2 = h >> 1, f = s => { const t = new Float32Array(W2 * H2); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = y * 2 * w + x * 2; t[y * W2 + x] = (s[i] + s[i + 1] + s[i + w] + s[i + w + 1]) / 4; } return t; }; r = f(r); g = f(g); b = f(b); a = f(a); w = W2; h = H2;
  }
  return out;
}
function l93Tex() {
  if (L93T) return L93T; const R = mulberry32(3930), rr = (a, b) => a + R() * (b - a), T = L93T = {};
  const card = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g); return l93Mips(w, h, g.getImageData(0, 0, w, h).data); };
  // ---- 花の房：五枚の花びらを、奥から手前へ重ねる ----
  const flower = (g, x, y, r, L) => {
    const a0 = rr(0, 6.28), sq = rr(.62, 1), t = rr(0, 3.14); g.save(); g.translate(x, y); g.rotate(t); g.scale(1, sq);
    for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566, v = L + rr(-9, 9); g.fillStyle = `rgb(${v | 0},${v * .925 | 0},${v * .945 | 0})`; g.beginPath(); g.ellipse(Math.cos(a) * r * .56, Math.sin(a) * r * .56, r * .52, r * .4, a, 0, 7); g.fill(); }
    g.fillStyle = `rgba(${214 + R() * 20 | 0},140,160,.6)`; g.beginPath(); g.arc(0, 0, r * .19, 0, 7); g.fill(); g.restore();
  };
  T.puff = [0, 1, 2, 3].map(k => card(256, 256, g => {
    const lob = Array.from({ length: 6 }, () => [128 + rr(-54, 54), 128 + rr(-50, 50), rr(40, 62)]), all = [];
    for (let i = 0; i < 300; i++) { const [x, y, r] = lob[i % 6], a = rr(0, 6.28), d = r * Math.sqrt(R()); all.push([x + Math.cos(a) * d, y + Math.sin(a) * d * .9, R()]); }
    g.strokeStyle = '#4b3a33'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(128, 134); g.quadraticCurveTo(128 + rr(-40, 40), 128 + rr(-40, 40), lob[i][0], lob[i][1]); g.stroke(); }
    all.sort((a, b) => a[2] - b[2]); all.forEach(([x, y, q], i) => { if (x < 9 || y < 9 || x > 247 || y > 247) return; const L = 212 + 43 * q - (y - 128) * .1; if (i % 23 === 7) { g.fillStyle = '#8d5a48'; g.beginPath(); g.ellipse(x, y, 5, 2.4, R() * 3, 0, 7); g.fill(); } else flower(g, x, y, rr(6.8, 9.4), L); });
  }));
  // ---- 草・菜の花・たんぽぽ・つくしのような低い草 ----
  const blade = (g, x, y, h, c, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rr(-6, 6), y - h * .6, x + rr(-20, 20), y - h); g.stroke(); };
  const green = () => `rgb(${rr(74, 128) | 0},${rr(118, 164) | 0},${rr(38, 66) | 0})`;
  T.grass = [0, 1, 2].map(() => card(128, 64, g => { for (let i = 0; i < 46; i++) blade(g, rr(16, 112), 64, rr(18, 56), green()); }));
  T.rape = [0, 1].map(() => card(128, 128, g => { for (let i = 0; i < 22; i++) blade(g, rr(26, 102), 128, rr(30, 84), green(), 3.4); for (let i = 0; i < 12; i++) { const x = rr(20, 108), y = rr(12, 62); g.strokeStyle = '#7fa044'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(64 + (x - 64) * .5, 122); g.lineTo(x, y); g.stroke(); for (let k = 0; k < 13; k++) { g.fillStyle = `rgb(${rr(232, 255) | 0},${rr(200, 226) | 0},${rr(30, 72) | 0})`; g.beginPath(); g.arc(x + rr(-10, 10), y + rr(-8, 9), rr(2.4, 4.6), 0, 7); g.fill(); } } }));
  T.dande = [card(64, 64, g => { for (let i = 0; i < 9; i++) blade(g, rr(12, 52), 64, rr(8, 24), green(), 4); for (const [x, y] of [[20, 24], [42, 14], [36, 36]]) { blade(g, x, 64, 64 - y, '#7c9a4c', 2.4); g.fillStyle = '#f6cf2a'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#ffe66a'; g.beginPath(); g.arc(x, y - 1, 4, 0, 7); g.fill(); } })];
  // ---- くり返しの模様（256） ----
  const f1 = makeFbm(4), f2 = makeFbm(4), N = T.noise = new Uint8Array(65536), S = T.speck = new Uint8Array(65536).fill(255), G = T.gr = new Uint8Array(65536);
  for (let i = 0; i < 65536; i++) { const x = (i & 255) / 2, y = (i >> 8) / 2; N[i] = Math.max(0, Math.min(255, 128 + f1(x, y) * 120)); G[i] = Math.max(0, Math.min(255, 128 + f2(x, y) * 60 + (R() - .5) * 110)); }
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = y * 256 + x; if (y) G[i] = (G[i] + G[i - 256] * 1.4) / 2.4; }     // 草は、縦にすじを引く
  for (let k = 0; k < 5200; k++) { const x = R() * 256 | 0, y = R() * 256 | 0, v = 1 + k * 254 / 5200 | 0, a = R() * 3.14, c = Math.cos(a), s = Math.sin(a); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const p = i * c + j * s, q = j * c - i * s; if (p * p / 4.4 + q * q / 1.7 > 1) continue; const n = ((y + j & 255) << 8) + (x + i & 255); if (S[n] > v) S[n] = v; } }     // 花びら：値が密度より小さい所にだけ見える
  // ---- 樹皮：桜は、横に短いすじが入る ----
  T.bark = new Uint8Array(4096); for (let i = 0; i < 4096; i++) T.bark[i] = 150 + f1((i & 63) * 2, (i >> 6) * 2) * 40 + (R() - .5) * 34; for (let k = 0; k < 70; k++) { const x = R() * 64 | 0, y = R() * 64 | 0, L = 5 + R() * 16, v = R() < .7 ? 92 : 208; for (let j = 0; j < L; j++) T.bark[y * 64 + (x + j & 63)] = v; }
  // ---- 空：雲を散らした、春の昼 ----
  { const K = ptSkyTex(), n = K.SW * K.SH, C = T.sky = new Uint8Array(n * 3); T.SW = K.SW; T.SH = K.SH; for (let i = 0; i < n; i++) { const v = (i / K.SW | 0) / K.SH, q = Math.min(1, v * 1.5), br = 196 - 92 * q, bg = 218 - 54 * q, bb = 236 - 8 * q, k0 = 176 - 104 * Math.min(1, v * 1.7), a = Math.max(0, Math.min(1, (K.r[i] - k0) / (244 - k0))) * .8; C[i * 3] = br + (250 - br) * a; C[i * 3 + 1] = bg + (250 - bg) * a; C[i * 3 + 2] = bb + (252 - bb) * a; } }
  // ---- 小物の面 ----
  const solid = (f, n = 10) => withMip(makeTex((x, y) => { const c = f(x, y), v = (R() - .5) * n; return [c[0] + v, c[1] + v, c[2] + v]; }));
  T.plain = solid(() => [200, 200, 200], 8); T.wood = solid((x, y) => { const v = f1(x * 6, y) * 26 + (y % 32 < 2 ? -50 : 0); return [156 + v, 118 + v, 82 + v * .8]; }); T.conc = solid((x, y) => { const v = f2(x, y) * 22; return [168 + v, 166 + v, 158 + v]; }, 16);
  const draw = (bg, f) => withMip(canvasTex(makeTex(() => bg.map(v => v + (R() - .5) * 5)), g => { g.translate(TS, 0); g.scale(-1, 1); f(g); })), txt = (g, s, x, y, px, c, al = 'center') => { g.font = `bold ${px}px sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
  T.vend = [['#c9302b', '#f4f1ea'], ['#e9ecee', '#2f6fae'], ['#2b62a4', '#f1f3f4']].map(([bg, tr]) => draw([200, 200, 200], g => {
    g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.fillStyle = tr; g.fillRect(0, 0, 128, 9); g.fillStyle = '#dfe9ee'; g.fillRect(8, 13, 112, 54); const C = ['#4f8a45', '#f0a332', '#7a4a2c', '#e7edf0', '#4c8fc4', '#c94b4b', '#d8c46a'];
    for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const x = 12 + i * 12, y = 17 + j * 26; g.fillStyle = C[(i * 3 + j * 5) % 7]; g.fillRect(x, y + 3, 8, 14); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 1, y + 6, 6, 4); g.fillStyle = '#8b959a'; g.fillRect(x + 2, y, 4, 3); g.fillStyle = '#2f6fae'; g.fillRect(x, y + 19, 8, 3); }
    g.fillStyle = tr; g.fillRect(8, 72, 74, 22); txt(g, 'つめた〜い', 45, 83, 13, '#2464a8'); g.fillStyle = '#3b4146'; g.fillRect(92, 72, 24, 30); g.fillStyle = '#aab2b6'; g.fillRect(96, 76, 16, 6); g.fillRect(102, 86, 4, 10); g.fillStyle = '#23282b'; g.fillRect(16, 102, 64, 17); g.fillStyle = '#596168'; g.fillRect(20, 105, 56, 4);
  }));
  T.vendOff = draw([70, 74, 78], g => { g.fillStyle = '#54595d'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#23272a'; g.fillRect(8, 13, 112, 54); g.fillStyle = '#17191b'; g.beginPath(); g.moveTo(14, 98); g.lineTo(86, 100); g.lineTo(80, 122); g.lineTo(20, 120); g.fill(); g.strokeStyle = '#9aa2a6'; g.lineWidth = 2; for (const l of [[20, 20, 58, 48], [58, 48, 96, 22], [58, 48, 74, 66]]) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); } });
  T.sign = draw([236, 236, 228], g => { g.fillStyle = '#2f6b4c'; g.fillRect(0, 0, 128, 30); txt(g, '桜 づ つ み', 64, 16, 17, '#fff'); txt(g, '← 川へ下りる', 64, 50, 15, '#2a3a34'); txt(g, 'あわい所の先は', 64, 78, 13, '#2a3a34'); txt(g, '別の森です', 64, 95, 13, '#2a3a34'); txt(g, '春　いつまでも', 64, 116, 11, '#8a5a68'); });
  T.warn = draw([244, 206, 62], g => { g.strokeStyle = '#222'; g.lineWidth = 5; g.strokeRect(5, 5, 118, 118); txt(g, 'この先', 64, 32, 24, '#222'); txt(g, '地面なし', 64, 64, 25, '#b8261e'); txt(g, '田に入らないこと', 64, 98, 13, '#222'); });
  T.km = draw([240, 240, 236], g => { txt(g, '右岸', 64, 26, 26, '#2c5a94'); txt(g, '393.0', 64, 66, 34, '#2c5a94'); txt(g, 'km', 64, 100, 24, '#2c5a94'); });
  return T;
}

// ---------- 桜の形 ----------
// S：枝 [ax,ay,az,bx,by,bz,ra,rb]　C：花の房 [x,y,z,大きさ,明るさ,絵,左右]
const L93_SUN = (() => { const v = [.28, .5, .82], l = Math.hypot(...v); return v.map(a => a / l); })();
function l93Shape(seed) {
  const R = mulberry32(seed), rr = (a, b) => a + R() * (b - a), S = [], C = [];
  const limb = (p, a, el, len, r, dep) => {
    const n = dep === 0 ? 3 : 4; let [x, y, z] = p; const kids = [];
    for (let i = 0; i < n; i++) {
      const L = len / n; a += rr(-.24, .24); el += dep === 1 ? -.13 + rr(-.1, .1) : dep > 1 ? rr(-.16, .12) : rr(-.04, .04); if (z > 2.35) el = Math.min(el, .1); if (dep && z < 1.02) el = Math.max(el, .12);
      const q = [x + Math.cos(a) * Math.cos(el) * L, y + Math.sin(a) * Math.cos(el) * L, z + Math.sin(el) * L], r0 = r * (1 - i / n * .62), r1 = r * (1 - (i + 1) / n * .62); S.push([x, y, z, ...q, r0, r1]); [x, y, z] = q; if (i || dep > 1) kids.push([q, a, el, r1, i]);
    }
    if (dep >= 2) for (const [q] of kids) for (let k = 0; k < 1; k++) { if (R() < .3) continue; const v = [q[0] + rr(-.24, .24), q[1] + rr(-.24, .24), Math.max(1.08, q[2] + rr(-.17, .22))]; C.push([...v, rr(.4, .62)]); }
    if (dep < 3) for (const [q, b, e, rk, i] of kids) for (let k = 0, m = dep === 1 ? 2 : 1; k < m; k++) { const s = (i + k) & 1 ? 1 : -1; limb(q, b + s * rr(.45, .95), e + rr(-.1, .34), len * rr(.44, .6), rk * .66, dep + 1); }
  };
  const la = rr(0, 6.28), top = [Math.cos(la) * .1, Math.sin(la) * .1, rr(.66, .82)]; S.push([0, 0, -.12, top[0] * .3, top[1] * .3, .2, .185, .14], [top[0] * .3, top[1] * .3, .2, ...top, .14, .125]);
  const m = 5, a0 = rr(0, 6.28); for (let k = 0; k < m; k++) limb(top, a0 + k * 6.283 / m + rr(-.25, .25), k === 0 ? 1.15 : rr(.42, .8), k === 0 ? 1.35 : rr(1.45, 1.8), .085, 1);
  let cx = 0, cy = 0, cz = 0; for (const c of C) { cx += c[0] / C.length; cy += c[1] / C.length; cz += c[2] / C.length; }
  for (const c of C) { const dx = c[0] - cx, dy = c[1] - cy, dz = (c[2] - cz) * 1.7, l = Math.hypot(dx, dy, dz) || 1, o = Math.min(1, l / 1.5), n = (dx * L93_SUN[0] + dy * L93_SUN[1] + dz * L93_SUN[2]) / l; c.push(1.02 + .2 * n * o + rr(-.04, .04), R() * 4 | 0, R() < .5); }
  return { S, C };
}
// 遠くの木：8 方向から見た絵を焼く（横 4.8 × 縦 3.4 マスぶん）
function l93Bake(sh) {
  const T = L93T, w = 160, h = 112, K = w / 4.8;
  return Array.from({ length: 8 }, (_, v) => {
    const a = v * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), d = new Uint8ClampedArray(w * h * 4), zb = new Float32Array(w * h).fill(1e9), px = (x, y, z, r, g, b) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (z >= zb[i]) return; zb[i] = z; d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; };
    for (const [ax, ay, az, bx, by, bz, ra, rb] of sh.S) { const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.ceil(L * K * 1.5); for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t, r = Math.max(.5, (ra + (rb - ra) * t) * K), X = w / 2 + (y * c - x * s) * K, Y = h - 4 - z * K, D = x * c + y * s; for (let j = Math.ceil(Y - r); j <= Y + r; j++) for (let k = Math.ceil(X - r); k <= X + r; k++) { const q = .75 - (k - X) / r * .2; px(k, j, D, 96 * q, 80 * q, 72 * q); } } }
    for (const [x, y, z, sz, k, t, f] of sh.C) { const X = w / 2 + (y * c - x * s) * K, Y = h - 4 - z * K, D = x * c + y * s, m = T.puff[t][3], S = sz * K; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = Math.min(31, i / S * 32 | 0), q = Math.min(31, j / S * 32 | 0) * 32 + (f ? 31 - u : u); if (m.a[q]) px(X - S / 2 + i | 0, Y - S / 2 + j | 0, D - .15, m.c[q * 3] * k, m.c[q * 3 + 1] * k, m.c[q * 3 + 2] * k); } }
    return l93Mips(w, h, d);
  });
}
let L93S = null;

function buildLevel393(seed) {
  const T = l93Tex(), R = mulberry32(seed + 393), rr = (a, b) => a + R() * (b - a), { P, M, SP } = L93, n = P / SP; if (!L93S) L93S = [1, 2, 3, 4, 5].map(k => { const s = l93Shape(9100 + k * 37); s.imp = l93Bake(s); return s; });
  const trees = [], sprites = [], props = [], solids = [];
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const x = (i + .5) * SP + rr(-.16, .16) + (s > 0 ? .4 : -.4), y = s * (1.72 + rr(-.08, .08)), a = rr(0, 6.28), k = rr(.93, 1.08), sh = L93S[R() * 5 | 0], c = Math.cos(a) * k, q = Math.sin(a) * k;
    trees.push({ x: sk93B(x), y, a, k, sh, S: sh.S.map(o => [o[0] * c - o[1] * q, o[0] * q + o[1] * c, o[2] * k, o[3] * c - o[4] * q, o[3] * q + o[4] * c, o[5] * k, o[6] * k, o[7] * k]), C: sh.C.map(o => [o[0] * c - o[1] * q, o[0] * q + o[1] * c, o[2] * k, o[3] * k, o[4], o[5], o[6]]) });
  }
  // ---- 木かげ：花の房を、日の向きに地面へ落とす ----
  const SN = 8, SH = 14 * SN, shade = new Float32Array(P * SN * SH), sx = -L93_SUN[0] / L93_SUN[2], sy = -L93_SUN[1] / L93_SUN[2];
  for (const t of trees) for (const c of t.C) { const x = t.x + c[0] + c[2] * sx, y = t.y + c[1] + c[2] * sy + 7, r = c[3] * .5; for (let j = Math.floor((y - r) * SN); j <= (y + r) * SN; j++) { if (j < 0 || j >= SH) continue; for (let i = Math.floor((x - r) * SN); i <= (x + r) * SN; i++) { const e = Math.hypot(i / SN - x, j / SN - y) / r; if (e < 1) shade[j * P * SN + sk93B(i / SN) * SN | 0] += .34 * (1 - e * e); } } }
  const sh8 = new Uint8Array(shade.length); for (let i = 0; i < sh8.length; i++) sh8[i] = 255 * Math.min(.86, shade[i]);
  const w = { name: 'level393', open: true, field: true, sakura: true, noCeil: true, MW: P + M * 2, MH: 90, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .011, eye: L93.EYE, fog: [214, 222, 226], tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, boxes: [], sprites, props, solids, trees, shade: sh8, SN, SH, t: 0, storm: 0, feet: 0, sampleFn: () => .8 };
  // ---- 小物：桜と桜のあいだに置く。local の座標で組み、描くときに x をずらす ----
  const lit = (p, n) => .56 + .5 * Math.max(0, n[0] * L93_SUN[0] + n[1] * L93_SUN[1] + n[2] * L93_SUN[2]) + .06 * n[2], kit = () => l2Kit(w, [], lit), use = (x, y, o, more) => { const s = { x: x + M, y: y + M, z: 0, h: .1, w: .1, use: 'l93obj', o, hidden: true, noShadow: true, ...more }; sprites.push(s); return s; };
  const prop = (x, y, r, B, far = 30) => { const p = { x, y, r, far, q: B.Q }; props.push(p); return p; }, gap = (i, s) => sk93B((i + 1) * SP + (s > 0 ? .4 : -.4)), block = (x, y, a, b) => solids.push([x, y, a, b]);
  const slot = []; for (let i = 0; i < n; i++) slot.push(i); const taken = { '-1': new Set(), '1': new Set() }, take = (base, s) => { let i = Math.round(base + rr(-1.4, 1.4)); while (taken[s].has(i) || i < 1 || i > n - 3) i = i < 1 ? 1 : i > n - 3 ? 2 : i + 1; taken[s].add(i); return i; };
  // 自動販売機：道の脇に、不自然に 1 台だけ立っている。正面は道の方
  w.vends = [4, 13, 22, 32].map((b, k) => { const s = k & 1 ? 1 : -1, x = gap(take(b, s), s), y = s * 1.62, B = kit(), g = -s, z = l93Z(y); B.box([x - .3, y - .17, z + .03], [x + .3, y + .17, z + .64], T.plain, k % 3 === 0 ? [196, 60, 52] : k % 3 === 1 ? [226, 230, 232] : [52, 100, 164], { skip: g > 0 ? '+y' : '-y' }); B.box([x - .31, y - .18, z - .1], [x + .31, y + .18, z + .03], T.conc); const Y = y + g * .17, f = [[x - .3, Y, z + .64], [x + .3, Y, z + .64], [x + .3, Y, z + .03], [x - .3, Y, z + .03]]; B.quad(f, g > 0 ? [0, 0, .999, 0, .999, .999, 0, .999] : [.999, 0, 0, 0, 0, .999, .999, .999], [0, g, 0], T.vend[k % 3], undefined, undefined, [1, 1, 1]); const p = prop(x, y, .5, B, 46); block(x, y, .3, .17); return Object.assign(use(x, y + g * .2, 'vend'), { k, p, face: B.Q[B.Q.length - 1], broken: false }); });
  // 長椅子：道に背を向け、川を見る
  w.benches = [2, 9, 17, 26, 35].map((b, k) => { const s = 1, x = gap(take(b, s), s), y = 1.75, B = kit(), z = 0; for (const e of [-.42, .42]) B.box([x + e - .035, y - .12, z - .04], [x + e + .035, y + .12, z + .13], T.conc); for (let i = 0; i < 3; i++) B.box([x - .52, y - .13 + i * .09, z + .13], [x + .52, y - .055 + i * .09, z + .152], T.wood); for (let i = 0; i < 2; i++) B.box([x - .52, y - .16, z + .2 + i * .08], [x + .52, y - .14, z + .26 + i * .08], T.wood); for (const e of [-.42, .42]) B.box([x + e - .015, y - .175, z + .1], [x + e + .015, y - .155, z + .35], T.plain, [90, 94, 98]); prop(x, y, .6, B); block(x, y, .52, .15); return use(x, y, 'bench'); });
  // 川へ下りる階段と、その上の案内板
  w.stairs = [7, 20, 30].map(b => { const i = take(b, 1), x = gap(i, 1), B = kit(), m = 14; for (let j = 0; j < m; j++) { const a = 2.35 + (4.95 - 2.35) * j / m, c = 2.35 + (4.95 - 2.35) * (j + 1) / m, z = l93Z(a) + .012; B.box([x - .42, a, z - .2], [x + .42, c, z], T.conc); } for (const e of [-.48, .48]) { B.tube([[x + e, 2.3, .33], [x + e, 4.95, -.92]], .014, T.plain, [150, 156, 160], 6); for (const y of [2.35, 3.2, 4.1, 4.9]) B.tube([[x + e, y, l93Z(y) - .05], [x + e, y, .33 - (y - 2.3) * .4717]], .012, T.plain, [150, 156, 160], 5); } prop(x, 3.6, 1.5, B, 34); return { x, i }; });
  const board = (x, y, tex, W2, H2, z1, o, both) => { const z = l93Z(y), B = kit(), p = [[x - W2, y, z + z1], [x + W2, y, z + z1], [x + W2, y, z + z1 - H2], [x - W2, y, z + z1 - H2]]; for (const e of o === 'km' ? [0] : [-W2 + .03, W2 - .03]) B.box([x + e - .015, y - .012, z - .05], [x + e + .015, y + .012, z + z1], T.plain, [120, 124, 126]); B.quad(p.map(v => [v[0], v[1] - .016, v[2]]), [.999, 0, 0, 0, 0, .999, .999, .999], [0, -1, 0], tex); const q = p.map(v => [v[0], v[1] + .016, v[2]]); B.quad(q, [0, 0, .999, 0, .999, .999, 0, .999], [0, 1, 0], both ? tex : T.plain); prop(x, y, .4, B); block(x, y, W2, .02); if (o) use(x, y, o); };
  for (const s of w.stairs) board(s.x + .78, 2.12, T.sign, .21, .3, .58, 'sign', false);
  for (let k = 0; k < 8; k++) board(k * 16 + 6 + rr(-2, 2), -5.35, T.warn, .19, .24, .44, 'warn', true);
  for (let k = 0; k < 4; k++) { const s = -1, i = take(5 + k * 10, s); board(gap(i, s), -1.3, T.km, .08, .13, .3, 'km', true); }
  // 三脚の写真機
  w.cams = [12, 29].map(b => { const x = gap(take(b, 1), 1), y = 1.95, B = kit(); for (let k = 0; k < 3; k++) B.tube([[x, y, .42], [x + Math.cos(k * 2.09 + .5) * .16, y + Math.sin(k * 2.09 + .5) * .16, 0]], .009, T.plain, [50, 52, 56], 5); B.box([x - .05, y - .035, .42], [x + .05, y + .035, .49], T.plain, [38, 38, 42]); B.lathe([x, y + .035, .455], [0, 1, 0], [[.026, 0], [.026, .05], [.02, .052], [0, .045]], T.plain, [30, 32, 38], 8); prop(x, y, .3, B, 22); block(x, y, .1, .1); return use(x, y, 'cam'); });
  // 落ちている硬貨：昭和・平成のものだけが使える。令和のものも少し混じる
  w.coins = []; const year = () => { const q = R(); return q < .46 ? ['昭和', 42 + (R() * 22 | 0)] : q < .84 ? ['平成', 1 + (R() * 30 | 0)] : ['令和', 1 + (R() * 6 | 0)]; }, coin = (x, y, z = l93Z(y) + .004) => { const B = kit(); B.lathe([x, y, z], [0, 0, 1], [[.019, 0], [.019, .004], [0, .0045]], T.plain, [214, 218, 222], 10, [1.05, 1.05, 1.05]); const p = prop(x, y, .05, B, 9), c = use(x, y, 'coin', { yr: year(), p }); c.zz = z; w.coins.push(c); };
  for (const b of w.benches) if (R() < .7) coin(b.x - M + rr(-.3, .3), 1.79, .154); for (const v of w.vends) coin(v.x - M + (R() < .5 ? -1 : 1) * rr(.62, .85), Math.sign(v.y - M) * 1.28); for (const s of w.stairs) coin(s.x + rr(-.3, .3), 5.2); for (let k = 0; k < 9; k++) coin(k * 14 + rr(2, 12), rr(.72, .98) * (R() < .5 ? -1 : 1));
  // 川の、あわい所：花びらがゆっくり渦を巻く。身を沈めると Level 3645η
  w.whirl = w.stairs.map(s => ({ x: s.x + rr(-.4, .4), y: 9 })); for (const q of w.whirl) use(q.x, q.y - .15, 'whirl');
  w.spawn = { x: 3 + M, y: M - .3, a: .06 }; w.spawnR = { x: w.whirl[0].x + M - 1.6, y: 7.7 + M, a: -1.1 }; return w;
}
// Level 3645η の小川に浮く、花びらの絵（向こうの描き方に合わせた形）
let l93RaftT = null;
function l93Raft() {
  if (l93RaftT) return l93RaftT; const R = mulberry32(77), w = 64, h = 16, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) };
  for (let k = 0; k < 26; k++) { const x = 3 + R() * 58, y = 3 + R() * 10, v = 205 + R() * 50; for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if (i * i / 9 + j * j / 3 < 1) { const q = Math.max(0, Math.min(h - 1, y + j | 0)) * w + Math.max(0, Math.min(w - 1, x + i | 0)); o.r[q] = v; o.g[q] = v * .8; o.b[q] = v * .87; o.a[q] = 255; } } return l93RaftT = o;
}
