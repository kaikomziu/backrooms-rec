// ---------- Level 958（天体観測）の絵：全天の星空・草木・望遠鏡で見える天体 ----------
// S9T.sky：空ぜんぶを 1 枚にした絵（立体射影。真上が中心、地平線が半径 1 の円）。時間が止まった真夜中なので、動かない
// S9T.stars：星の向きと明るさ。フロントルームの空と概形は同じで、細かい所が違う（N36_STARS を少しずつずらし、知らない星を足す）
const S9T = {}, S9_N = 1024;
// 天の川：中心（いちばん明るい所）は、着いたときに向く側（-y）の地平線の上。そこから、少し左へ傾いて真上の近くへのぼる
const S9_GC = [.12, -.955, .27], S9_GU = (() => { const u = [-.42, .12, .9], d = u[0] * S9_GC[0] + u[1] * S9_GC[1] + u[2] * S9_GC[2], v = u.map((q, i) => q - S9_GC[i] * d), l = Math.hypot(...v); return v.map(q => q / l); })();
const S9_GN = [S9_GC[1] * S9_GU[2] - S9_GC[2] * S9_GU[1], S9_GC[2] * S9_GU[0] - S9_GC[0] * S9_GU[2], S9_GC[0] * S9_GU[1] - S9_GC[1] * S9_GU[0]];
const s9Noise = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = l9Hash(X, Y, s), q = l9Hash(X + 1, Y, s), r = l9Hash(X, Y + 1, s), t = l9Hash(X + 1, Y + 1, s); return p + (q - p) * a + (r + (t - r) * a - p - (q - p) * a) * b; };
const s9Fbm = (x, y, s, n = 4) => { let v = 0, a = .5, t = 0; for (let k = 0; k < n; k++) { v += s9Noise(x, y, s + k) * a; t += a; a *= .52; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; } return v / t; };
// ある向きの、天の川の濃さと暗い筋
function s9Milky(x, y, z) {
  const b = x * S9_GN[0] + y * S9_GN[1] + z * S9_GN[2], c = x * S9_GC[0] + y * S9_GC[1] + z * S9_GC[2], u = x * S9_GU[0] + y * S9_GU[1] + z * S9_GU[2], l = Math.atan2(u, c); if (Math.abs(b) > .62) return [0, 0, 0];
  const n = s9Fbm(l * 5 + 20, b * 9 + 20, 11), m = s9Fbm(l * 13 + 40, b * 22 + 40, 31), core = Math.exp(-((l / .62) ** 2)), wd = .062 + core * .062, h = s9Fbm(l * 30 + 9, b * 46 + 60, 91, 3), off = b + (n - .5) * .09 + (m - .5) * .03;
  const g = Math.exp(-((off / wd) ** 2)) * (.42 + .74 * core) * Math.max(.1, .34 + (n - .3) * .95 + (m - .5) * 1.25 + (h - .5) * .75) + Math.exp(-((b / .21) ** 2)) * (.09 + .1 * core);
  const rift = Math.exp(-(((b + .012 + (s9Fbm(l * 4, 3, 51) - .5) * .11) / (.012 + .03 * n)) ** 2)) * Math.min(1, Math.max(0, (m * .6 + h * .4 - .3) * 4)) * Math.min(1, Math.max(0, 1.75 - Math.abs(l))) * .82;
  return [Math.max(0, g * (1 - rift)), core, rift];
}
function s9Tex() {
  if (S9T.sky) return S9T;
  n36Tex(); const T = S9T, R = mulberry32(958), nz = k => (R() - .5) * k;
  // ---- 空：半分の細かさで計算して、なめらかに引き伸ばす ----
  { const n = 512, lo = new Float32Array(n * n * 3); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (i + .5) / n * 2 - 1, v = (j + .5) / n * 2 - 1, q = u * u + v * v; if (q > 1.12) continue; const z = (1 - q) / (1 + q), x = u * (1 + z), y = v * (1 + z), [g, core] = s9Milky(x, y, z), h = Math.max(0, 1 - Math.max(0, z) * 1.9), k = h * h, f = .94 + .12 * s9Fbm(u * 3 + 9, v * 3 + 9, 71, 3), o = (j * n + i) * 3;
      lo[o] = (15 + k * 38) * f + g * (92 + core * 92); lo[o + 1] = (22 + k * 48) * f + g * (90 + core * 52); lo[o + 2] = (52 + k * 74) * f + g * (116 - core * 6);
    }
    const N = S9_N, S = T.sky = new Uint8ClampedArray(N * N * 3); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = Math.min(n - 1.01, i / 2), b = Math.min(n - 1.01, j / 2), X = a | 0, Y = b | 0, u = a - X, v = b - Y, d = R() - .5, p = (Y * n + X) * 3, o = (j * N + i) * 3; for (let k = 0; k < 3; k++) S[o + k] = (lo[p + k] * (1 - u) + lo[p + 3 + k] * u) * (1 - v) + (lo[p + n * 3 + k] * (1 - u) + lo[p + n * 3 + 3 + k] * u) * v + d * 1.6; } }
  // ---- 星：[x, y, z, 明るさ, 赤, 緑, 青, またたきのずれ] ----
  const st = [], tint = h => h < .16 ? [1, .8, .6] : h < .3 ? [1, .93, .8] : h < .72 ? [.95, .97, 1] : [.76, .86, 1], add = (x, y, z, b) => { const c = tint(R()); st.push([x, y, z, b, c[0], c[1], c[2], R() * 6.28]); };
  const sl = Math.sin(.611), cl = Math.cos(.611); for (const [ra, dc, m] of N36_STARS) { if (m > 3.5 && R() < .4) continue; const h = (3.2 * .2618) - ra * .2618, d = dc * .01745, z = Math.sin(d) * sl + Math.cos(d) * Math.cos(h) * cl, x = -Math.cos(d) * Math.sin(h), y = -(Math.sin(d) * cl - Math.cos(d) * Math.cos(h) * sl), a = x + nz(.035), b = y + nz(.035), e = z + nz(.035), l = Math.hypot(a, b, e); if (e > .02) add(a / l, b / l, e / l, Math.min(1.15, 1.15 * 10 ** (-.2 * m))); }
  for (let k = 0; k < 46; k++) { const z = .05 + R() * .93, a = R() * 6.283, q = Math.sqrt(1 - z * z); add(Math.cos(a) * q, Math.sin(a) * q, z, .3 + R() ** 2 * .6); }
  for (let k = 0; k < 30000 && st.length < 9500; k++) { const z = R(), a = R() * 6.283, q = Math.sqrt(1 - z * z), x = Math.cos(a) * q, y = Math.sin(a) * q, g = s9Milky(x, y, z)[0]; if (R() < .3 + g * 1.2) add(x, y, z, .075 + R() ** 4 * .3); }
  T.stars = st;
  // ---- 地面のむら（256×256 でつながる）と、茎の密度 ----
  { const n = 256, hs = (x, y, p) => l9Hash(((x % p) + p) % p, ((y % p) + p) % p, p + 3), s = (x, y, p) => { x *= p / n; y *= p / n; const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = hs(X, Y, p), r = hs(X, Y + 1, p); return q + (hs(X + 1, Y, p) - q) * a + (r + (hs(X + 1, Y + 1, p) - r) * a - q - (hs(X + 1, Y, p) - q) * a) * b; };
    T.nz = Float32Array.from({ length: n * n }, (_, i) => { const x = i % n, y = i >> 8; return s(x, y, 8) * .4 + s(x, y, 16) * .25 + s(x, y, 32) * .2 + s(x, y, 64) * .15; }); T.stalk = Float32Array.from({ length: n * n }, (_, i) => R() * .62 + s(i % n, i >> 8, 64) * .38);
    // 小石：丸い石を敷きつめた明るさ
    const g = T.gravel = new Float32Array(n * n).fill(.42); for (let k = 0; k < 2600; k++) { const x = R() * n, y = R() * n, a = 1.6 + R() ** 3 * 6, b = a * (.6 + R() * .4), t = R() * 3.1, c = Math.cos(t), d = Math.sin(t), v = .6 + R() * .55; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const p = (i * c + j * d) / a, q = (j * c - i * d) / b, e = p * p + q * q; if (e < 1) g[((y + j) & 255) * n + ((x + i) & 255)] = v * (1.1 - e * .45 - (j / 8) * .12); } }
    // 上から見た森：丸い樹冠の盛り上がり（0〜1）
    const h = T.crown = new Float32Array(n * n); for (let k = 0; k < 900; k++) { const x = R() * n, y = R() * n, r = 5 + R() * 6, v = .6 + R() * .4; for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { const e = 1 - (i * i + j * j) / (r * r); if (e <= 0) continue; const q = ((y + j) & 255) * n + ((x + i) & 255); h[q] = Math.max(h[q], v * Math.sqrt(e) * (.9 + R() * .1)); } } }
  // ---- 切り抜きの絵 ----
  const card = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); draw(q); const d = q.getImageData(0, 0, w, h).data, n = w * h, o = { w, h, r: new Uint8Array(n), g: new Uint8Array(n), b: new Uint8Array(n), a: new Uint8Array(n) }; for (let i = 0; i < n; i++) { o.r[i] = d[i * 4]; o.g[i] = d[i * 4 + 1]; o.b[i] = d[i * 4 + 2]; o.a[i] = d[i * 4 + 3] > 110 ? 1 : 0; } return o; };
  const rgb = (c, k) => `rgb(${c.map(v => Math.max(0, Math.min(255, v * k)) | 0)})`;
  // 針葉樹：段になった枝が、下へ少し垂れる
  T.fir = [0, 1, 2, 3].map(j => card(120, 330, q => { const wd = [44, 34, 52, 27][j]; q.fillStyle = '#4a3c30'; q.beginPath(); q.moveTo(54, 330); q.lineTo(58, 20); q.lineTo(62, 20); q.lineTo(66, 330); q.fill(); for (let k = 0; k < 40; k++) { const t = k / 39, y = 8 + t * (288 - j * 8), L = (3 + wd * t ** .8) * (.72 + R() * .42); for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const u = i / 14, x = 60 + s * L * u, yy = y + u * u * L * .34 + nz(3); q.strokeStyle = rgb([66, 92, 66], .5 + R() * .62 + (1 - t) * .12); q.lineWidth = 1.7; q.beginPath(); q.moveTo(x, yy); q.lineTo(x + s * (2 + R() * 5), yy + 4 + R() * 7); q.stroke(); } } }));
  T.wheat = [0, 1, 2, 3].map(() => card(84, 72, q => { for (let k = 0; k < 40; k++) { const x = 42 + nz(70), h = 46 + R() * 20, b = nz(20), v = .62 + R() * .5; q.strokeStyle = rgb([206, 172, 96], v * .86); q.lineWidth = 1.2; q.beginPath(); q.moveTo(x, 72); q.quadraticCurveTo(x, 72 - h * .6, x + b, 72 - h); q.stroke(); q.strokeStyle = rgb([232, 194, 108], v); q.lineWidth = 3.2; q.beginPath(); q.moveTo(x + b, 72 - h); q.lineTo(x + b * 1.45, 74 - h - 9 + Math.abs(b) * .5); q.stroke(); } }));
  T.tall = [0, 1, 2].map(() => card(84, 96, q => { for (let k = 0; k < 64; k++) { const x = 42 + nz(76), h = 60 + R() * 34, b = nz(26); q.strokeStyle = rgb([126, 150, 92], .5 + R() * .62); q.lineWidth = 1.3 + R(); q.beginPath(); q.moveTo(x, 96); q.quadraticCurveTo(x, 96 - h * .6, x + b, 96 - h); q.stroke(); } }));
  T.fruit = card(170, 190, q => { q.fillStyle = '#5a4a3a'; q.beginPath(); q.moveTo(76, 190); q.lineTo(82, 90); q.lineTo(90, 90); q.lineTo(98, 190); q.fill(); for (let k = 0; k < 900; k++) { const a = R() * 6.28, d = Math.sqrt(R()); q.fillStyle = rgb([92, 132, 74], .55 + R() * .6); q.beginPath(); q.ellipse(85 + Math.cos(a) * d * 72, 72 + Math.sin(a) * d * 56, 5, 3, R() * 3, 0, 7); q.fill(); } for (let k = 0; k < 15; k++) { const a = R() * 6.28, d = Math.sqrt(R()) * .85, x = 85 + Math.cos(a) * d * 70, y = 78 + Math.sin(a) * d * 48; q.fillStyle = '#e8a86a'; q.beginPath(); q.arc(x, y, 6.4, 0, 7); q.fill(); q.fillStyle = '#ffe0a8'; q.beginPath(); q.arc(x - 2, y - 2, 2.2, 0, 7); q.fill(); } });
  // ---- 面の絵 ----
  T.white = makeTex(() => { const v = nz(6); return [226 + v, 228 + v, 232 + v]; }); T.black = makeTex(() => { const v = nz(8); return [46 + v, 48 + v, 54 + v]; }); T.brass = makeTex(() => { const v = nz(14); return [196 + v, 156 + v, 82 + v]; }); T.glass = makeTex(() => [96, 128, 196]);
  T.bark = makeTex((x, y) => { const v = Math.sin(x * .5 + Math.sin(y * .08) * 3) * 16 + nz(20); return [104 + v, 86 + v, 66 + v]; }); T.moss = makeTex((x, y) => { const v = nz(26), m = s9Fbm(x / 22, y / 22, 5, 3) > .46; return m ? [62 + v, 80 + v, 52 + v] : [82 + v, 74 + v, 62 + v]; }); T.rock = makeTex((x, y) => { const v = (s9Fbm(x / 16, y / 16, 8, 3) - .5) * 60 + nz(16); return [132 + v, 134 + v, 138 + v]; });
  T.cut = makeTex((x, y) => { const a = Math.hypot(x - 64, y - 64), v = Math.sin(a * .7) * 12 + nz(12); return [118 + v, 104 + v, 84 + v]; }); T.straw = makeTex((x, y) => { const v = Math.sin(y * 1.1) * 18 + ((x >> 2) + (y >> 2) & 1) * 14 + nz(12); return [206 + v, 176 + v, 112 + v]; }); T.ribbon = makeTex(() => { const v = nz(8); return [128 + v, 52 + v, 48 + v]; }); T.paper = makeTex((x, y) => { const v = y % 14 < 1.4 ? -50 : nz(6); return [230 + v, 226 + v, 208 + v]; });
  return T;
}

// ================= 望遠鏡で見える天体 =================
// d：向き（空の上の場所） / r：見かけの半径（ラジアン） / n：名前 / hint：観測ノートの手がかり / t：見つけたときの文
const s9Dir = (az, alt) => { const a = (az - 90) * .017453, e = alt * .017453; return [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]; };   // 方位：0 は北（-y）、東回り
const S9_OBJ = [
  { k: 'ring', n: '輪のある惑星', d: s9Dir(38, 34), r: .0062, c: [255, 226, 170], b: 1.2, hint: '北東の中ほど。またたかない、黄色い星。', t: '輪のある惑星だ。……輪が、知っているものより一本多い。' },
  { k: 'band', n: '縞のある惑星', d: s9Dir(302, 28), r: .0058, c: [255, 240, 214], b: 1.3, hint: '北西の低い空で、いちばん明るい星。', t: '縞のある、大きな惑星。そばに小さな光が五つ、一列に並んでいる。' },
  { k: 'pair', n: '二つの色の星', d: s9Dir(72, 58), r: .0036, c: [255, 220, 170], b: .8, hint: '東の高い所。一つに見えて、一つではない。', t: '金色の星に、青い星が寄りそっている。' },
  { k: 'glob', n: '球のような星の群れ', d: s9Dir(20, 17), r: .0125, c: [226, 220, 205], b: .5, hint: '天の川のいちばん明るい所から、少し右。', t: '数えきれない星が、丸く集まっている。……中心は、ひとつの光に溶けている。' },
  { k: 'spir', n: '渦を巻く銀河', d: s9Dir(262, 47), r: .017, c: [205, 205, 225], b: .42, hint: '西の空の中ほど。目のはしで見ると分かる、うすい染み。', t: '淡い渦巻きだ。ここから見えるあの中にも、誰かがいるのだろうか。' },
  { k: 'open', n: '青い星の集まり', d: s9Dir(128, 40), r: .017, c: [190, 212, 255], b: .7, hint: '南東。すばるに、よく似ている。', t: '青白い星の集まり。すばるにそっくりだが、並びが一か所だけ違う。' },
  { k: 'neb', n: '赤い星雲', d: s9Dir(350, 24), r: .02, c: [255, 170, 176], b: .5, hint: '天の川の中心の、すぐ左。', t: '赤い雲が、羽を広げたように光っている。' },
  { k: 'smoke', n: '煙の輪', d: s9Dir(205, 66), r: .0068, c: [170, 235, 220], b: .42, hint: '南の、とても高い所。小さな輪。', t: '小さな、青緑の煙の輪。真ん中に、消えかけた星が一つ残っている。' },
  { k: 'win', n: '四角い光', d: s9Dir(176, 13), r: .0052, c: [255, 214, 140], b: .34, secret: true, t: '星ではない。……四角い、黄色い光だ。とても遠くにある、部屋の窓のように見える。' },
];
// 天体の絵（160×160）。はじめて視野に入ったときに 1 度だけ描く。a は、後ろの星を隠す濃さ
function s9ObjTex(o) {
  if (o.tex) return o.tex; const n = 160, p = new Float32Array(n * n * 4), R = mulberry32(o.k.charCodeAt(0) * 91 + o.k.length), put = (x, y, r, g, b, a = 0) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= n || y >= n) return; const i = (y * n + x) * 4; p[i] += r; p[i + 1] += g; p[i + 2] += b; p[i + 3] = Math.max(p[i + 3], a); };
  const star = (u, v, s, k, c) => { const X = (u + 1) * n / 2, Y = (v + 1) * n / 2, m = Math.ceil(s * 3); for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const e = Math.exp(-(i * i + j * j) / (s * s)) * k; put(X + i, Y + j, c[0] * e, c[1] * e, c[2] * e); } };
  const each = f => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = f((x + .5) / n * 2 - 1, (y + .5) / n * 2 - 1); if (c) put(x, y, ...c); } }, N = s9Fbm;
  if (o.k === 'ring') each((x, y) => { const c = .93, s = .36, a = x * c + y * s, b = (y * c - x * s) / .34, q = Math.hypot(a, b), d = Math.hypot(x, y), on = d < .4, rg = q > .5 && q < .97 && !(q > .74 && q < .775) && !(q > .86 && q < .885), front = b > 0; if (rg && (front || !on)) { const v = (.62 + .3 * Math.sin(q * 46)) * (on ? 1 : front ? 1 : .86); return [226 * v, 200 * v, 152 * v, 1]; } if (!on) return null; const l = Math.sqrt(1 - (d / .4) ** 2) * .75 + .3, h = .9 + .1 * Math.sin((y * c - x * s) * 34), sh = q > .44 && q < .5 ? .7 : 1; return [240 * l * h * sh, 212 * l * h * sh, 156 * l * sh, 1]; });
  else if (o.k === 'band') { each((x, y) => { const d = Math.hypot(x, y); if (d > .56) return null; const l = Math.sqrt(1 - (d / .56) ** 2) * .8 + .22, w = N(x * 5 + 9, y * 15 + 9, 3) - .5, b = Math.sin(y * 24 + w * 2.6) * .5 + .5, eye = Math.hypot((x - .16) / .14, (y - .19) / .075), e2 = Math.hypot((x + .2) / .09, (y + .16) / .05); let c = [232 - b * 62, 208 - b * 78, 174 - b * 84]; if (eye < 1) c = [206, 118, 84]; if (e2 < 1) c = [236, 226, 210]; return [c[0] * l, c[1] * l, c[2] * l, 1]; }); for (const x of [-.95, -.76, .7, .84, .97]) star(x, x * .06, 1.5, 230, [1, 1, .95]); }
  else if (o.k === 'pair') { star(-.16, .06, 9, 330, [1, .78, .42]); star(.3, -.2, 5.5, 280, [.44, .66, 1]); }
  else if (o.k === 'glob') { for (let k = 0; k < 1500; k++) { const a = R() * 6.28, d = R() ** 1.9; star(Math.cos(a) * d, Math.sin(a) * d, .7 + R() * .6, 50 + R() ** 4 * 170, R() < .25 ? [1, .78, .56] : [.96, .96, 1]); } each((x, y) => { const v = 120 * Math.exp(-(x * x + y * y) * 13); return [v, v * .95, v * .84]; }); }
  else if (o.k === 'spir') { each((x, y) => { const a = x * .86 + y * .5, b = (y * .86 - x * .5) * 1.75, d = Math.hypot(a, b); if (d > 1) return null; const t = Math.atan2(b, a), arm = (Math.sin(t * 2 - Math.log(d + .05) * 5.2) * .5 + .5) ** 1.6, g = N(x * 9 + 9, y * 9 + 9, 17), v = (1 - d) ** 1.3 * (.2 + arm * (.5 + g)) * 130, c = 235 * Math.exp(-d * d * 60); return [v * .86 + c, v * .92 + c * .92, v * 1.14 + c * .74]; }); for (let k = 0; k < 24; k++) star(R() * 2 - 1, R() * 2 - 1, .8, 90, [1, 1, 1]); }
  else if (o.k === 'open') { for (const [x, y, b] of [[-.1, .02, 1], [.42, .12, .86], [-.36, .3, .74], [-.42, -.08, .7], [-.2, -.3, .72], [.08, -.38, .54], [.5, -.02, .5], [.12, .46, .62]]) { star(x, y, 3.4 + b * 2, 300 * b, [.72, .85, 1]); star(x, y, 15, 24 * b, [.42, .6, 1]); } for (let k = 0; k < 60; k++) star(R() * 1.8 - .9, R() * 1.8 - .9, .8, 40 + R() * 80, [.9, .95, 1]); }
  else if (o.k === 'neb') { each((x, y) => { const d = Math.hypot(x, y * 1.25), a = N(x * 2.6 + 9, y * 2.6 + 9, 23, 5), b = N(x * 5.2 + 4, y * 5.2 + 7, 41, 4), wing = Math.exp(-((Math.abs(x) - .32 + y * .3) ** 2) * 7 - y * y * 4), v = Math.max(0, wing * 1.35 - d * .28) * (a * 1.7 - .28), dk = Math.max(0, 1 - Math.max(0, b - .52) * 4.6), c = Math.exp(-(x * x + y * y) * 26) * 1.1; const q = Math.max(0, v) * dk * 210; return [q + c * 205, q * .4 + c * 190, q * .56 + c * 210]; }); for (const [x, y] of [[-.03, .02], [.04, .04], [.01, -.05], [.07, -.02]]) star(x, y, 1.7, 220, [.9, .95, 1]); for (let k = 0; k < 50; k++) star(R() * 2 - 1, R() * 2 - 1, .8, 70, [1, .95, .95]); }
  else if (o.k === 'smoke') { each((x, y) => { const d = Math.hypot(x * .92, y * 1.14), g = N(x * 6 + 9, y * 6 + 9, 13), v = Math.exp(-(((d - .58) / .15) ** 2)) * (.62 + g * .8), i = d < .56 ? .2 : 0; return [v * 120 + i * 60 + (d > .62 ? v * 90 : 0), v * 185 + i * 150, v * 165 + i * 165]; }); star(0, 0, 1.4, 170, [.9, 1, 1]); }
  else each((x, y) => { const g = 30 * Math.exp(-(x * x + y * y) * 4); if (Math.abs(x) > .34 || Math.abs(y) > .44) return [g, g * .76, g * .4]; if (Math.abs(x) < .025 || Math.abs(y + .06) < .025) return [58, 44, 26, 1]; const v = .8 + .2 * N(x * 4 + 9, y * 4 + 9, 7) - (x > .1 && x < .24 && y > -.02 ? .5 : 0); return [244 * v, 204 * v, 112 * v, 1]; });
  return o.tex = p;
}
