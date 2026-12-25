// ---------- Level 263η（肉喰石殿）の絵と地形 ----------
// ・石積みの遺跡が、どこまでも続く。64×64 マスで一周する（x・y とも、端は反対側へつながる）。世界の座標は、どちらも +40
// ・壁は、中心の線（折れ線）に厚みと高さを付けて組む。同じ線から、当たり判定と日かげの地図（w.H）も作る
// ・面の明るさは「日の当たりぐあい」と「空の明るさ」に分けて持ち、昼夜・雨・赤い光は描くときに掛ける（render/ruins.js）
const L63 = { P: 64, M: 40, G: 12, EYE: .56 };
const L63_SUN = (() => { const v = [.52, -.44, .56], l = Math.hypot(...v); return v.map(a => a / l); })();
const l63W = d => ((d + 32) % 64 + 64) % 64 - 32, l63B = x => (x % 64 + 64) % 64;
let L63T = null;
function l63Tex() {
  if (L63T) return L63T; const base = l93Tex(), R = mulberry32(2630), rr = (a, b) => a + R() * (b - a), f1 = makeFbm(5), f2 = makeFbm(4), T = L63T = { noise: base.noise, grass: base.grass, plain: base.plain };
  // ---- 石積み：高さの違う段に、幅の違う石を並べる。石ごとに色を変える ----
  const wall = (pal, rows, gap) => {
    const id = new Float32Array(TS * TS), ed = new Float32Array(TS * TS).fill(1), ys = [0]; while (ys[ys.length - 1] < TS - rows * .6) ys.push(ys[ys.length - 1] + rr(rows * .72, rows * 1.3)); ys[ys.length - 1] = TS; const n = ys.length - 1;
    const row = []; for (let j = 0; j < n; j++) { const h = ys[j + 1] - ys[j], xs = [rr(0, 20)]; for (;;) { const x = xs[xs.length - 1] + rr(h * 1.1, h * 2.6); if (x > xs[0] + TS - h * .9) break; xs.push(x); } row.push(xs); }
    return withMip(makeTex((px, py) => {
      const y = (py + Math.sin(px * .147) * 1.1 + TS) % TS; let j = 0; while (j < n - 1 && y >= ys[j + 1]) j++; const xs = row[j], x = px < xs[0] ? px + TS : px; let k = 0; while (k < xs.length - 1 && x >= xs[k + 1]) k++;
      const x1 = k < xs.length - 1 ? xs[k + 1] : xs[0] + TS, e = Math.min(x - xs[k], x1 - x, y - ys[j], ys[j + 1] - y) + f2(px * 2, py * 2) * .9, h = l9Hash(j, k, rows * 7), c = pal[h * pal.length | 0], t = l9Hash(j, k, 3) * 34 - 17 + f1(px * 2, py * 2) * 16 + (R() - .5) * 16, lk = e < gap ? .42 + Math.max(0, e) / gap * .3 : e < gap + 1.6 ? .82 + (y - ys[j] < 3 ? .3 : 0) : 1;
      return c.map(v => (v + t) * lk);
    }));
  };
  T.stone = [
    wall([[158, 146, 126], [140, 130, 114], [172, 156, 132], [128, 122, 112]], 8.4, 1.1),              // 花崗岩
    wall([[166, 124, 92], [150, 106, 80], [178, 140, 104], [136, 100, 82]], 10, 1.2),                    // 赤い砂岩
    wall([[92, 94, 96], [78, 82, 86], [108, 106, 102], [86, 80, 78]], 9, 1),                             // 黒い玄武岩
    wall([[196, 188, 168], [182, 176, 160], [208, 198, 174], [168, 164, 152]], 13, 1.1),                 // 白い石灰岩
    wall([[122, 132, 112], [136, 140, 122], [108, 118, 104], [150, 146, 126]], 11, 1.2)];                // 緑がかった石
  T.rock = withMip(makeTex((x, y) => { const v = f1(x, y) * 30 + f2(x * 3, y * 3) * 14 + (R() - .5) * 18; return [150 + v, 142 + v, 126 + v]; }));
  T.bark = withMip(makeTex((x, y) => { const v = Math.sin(y * .39 + f1(x * .5, y) * 7) * 20 + f2(x, y * 3) * 18 + (R() - .5) * 20; return [128 + v, 112 + v, 94 + v]; }));
  T.wood = withMip(makeTex((x, y) => { const v = f1(x * .4, y * 5) * 22 + (R() - .5) * 8 + (y % 32 < 1.5 ? -46 : 0); return [142 + v, 102 + v, 68 + v * .8]; }));
  T.cloth = withMip(makeTex((x, y) => { const v = ((x ^ y) & 1 ? 5 : -5) + f1(x, y) * 7; return [206 + v, 205 + v, 200 + v]; }));
  T.rope = withMip(makeTex((x, y) => { const v = Math.sin((x + y) * .39) * 26 + (R() - .5) * 12; return [208 + v, 184 + v, 138 + v]; }));
  // ---- 葉の房 ----
  const card = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g); return l93Mips(w, h, g.getImageData(0, 0, w, h).data); };
  T.leaf = [0, 1, 2].map(() => card(192, 192, g => {
    const lob = Array.from({ length: 6 }, () => [96 + rr(-42, 42), 96 + rr(-34, 34), rr(30, 46)]), all = []; for (let i = 0; i < 760; i++) { const [x, y, r] = lob[i % 6], a = rr(0, 6.28), d = r * Math.sqrt(R()); all.push([x + Math.cos(a) * d, y + Math.sin(a) * d * .8, R()]); }
    all.sort((a, b) => a[2] - b[2]); for (const [x, y, q] of all) { if (x < 8 || y < 8 || x > 184 || y > 184) continue; const v = .5 + q * .6 - (y - 96) * .003; g.fillStyle = `rgb(${(82 + R() * 30) * v | 0},${(96 + R() * 24) * v | 0},${(52 + R() * 16) * v | 0})`; g.beginPath(); g.ellipse(x, y, rr(3.4, 5.6), rr(1.6, 2.5), rr(0, 3.14), 0, 7); g.fill(); }
  }));
  // ---- 地面：土に、平たい石と砂利が散る。4 マス分で 1 枚 ----
  { const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), d8 = (x, y, r, f) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a + r > 0 && x + a - r < N && y + b + r > 0 && y + b - r < N) f(x + a, y + b); }; g.fillStyle = '#907a5e'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 1500; i++) { const x = R() * N, y = R() * N, r = rr(3, 20), v = rr(-24, 20), al = rr(.05, .2); d8(x, y, r, (a, b) => { g.fillStyle = `rgba(${146 + v | 0},${124 + v | 0},${95 + v | 0},${al})`; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }); }
    for (let i = 0; i < 250; i++) { const x = R() * N, y = R() * N, r = i < 26 ? rr(13, 25) : i < 90 ? rr(5, 11) : rr(1.6, 4), m = 6 + (R() * 3 | 0), a0 = R() * 6, pt = Array.from({ length: m }, (_, k) => [Math.cos(a0 + k / m * 6.283) * r * rr(.72, 1), Math.sin(a0 + k / m * 6.283) * r * rr(.6, .95)]), v = rr(-20, 26), path = (a, b, o) => { g.beginPath(); pt.forEach((p, k) => g[k ? 'lineTo' : 'moveTo'](a + p[0] + o, b + p[1] + o)); g.closePath(); g.fill(); }; d8(x, y, r + 4, (a, b) => { g.fillStyle = 'rgba(48,38,28,.55)'; path(a, b, r > 8 ? 2.2 : 1); g.fillStyle = `rgb(${160 + v | 0},${148 + v | 0},${128 + v | 0})`; path(a, b, 0); g.fillStyle = 'rgba(255,244,220,.13)'; path(a - r * .1, b - r * .12, 0); }); }
    const d = g.getImageData(0, 0, N, N).data, mip = (n, s, k) => { const o = new Uint8Array(n * n * 3); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let j = 0; j < 3; j++) { let v = 0; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) v += s((y * k + b) * n * k + x * k + a, j); o[(y * n + x) * 3 + j] = v / k / k; } return o; }; T.g0 = mip(N, (i, j) => Math.max(0, Math.min(255, d[i * 4 + j] + (j ? 0 : 0))), 1); for (let i = 0; i < N * N; i++) { const v = (R() - .5) * 18; for (let j = 0; j < 3; j++) T.g0[i * 3 + j] = Math.max(0, Math.min(255, T.g0[i * 3 + j] + v)); } T.g1 = mip(128, (i, j) => T.g0[i * 3 + j], 4); T.g2 = mip(32, (i, j) => T.g1[i * 3 + j], 4); }
  // ---- 雲の濃さと、星 ----
  { const K = ptSkyTex(), n = K.SW * K.SH; T.SW = K.SW; T.SH = K.SH; T.cloud = new Uint8Array(n); T.star = new Uint8Array(n); for (let i = 0; i < n; i++) { const v = (i / K.SW | 0) / K.SH, k0 = 176 - 104 * Math.min(1, v * 1.7); T.cloud[i] = 255 * Math.max(0, Math.min(1, (K.r[i] - k0) / (244 - k0))); } for (let k = 0; k < 900; k++) { const i = (R() * K.SH * .98 | 0) * K.SW + (R() * K.SW | 0); T.star[i] = 60 + R() ** 3 * 195; } }
  // ---- 印刷物 ----
  const ruin = (g, x, y, w, h, tone) => { const [a, b, c] = tone === 'red' ? ['#7a1712', '#c4392a', '#2c0807'] : tone === 'old' ? ['#a08a62', '#d9c79c', '#4d3f2a'] : ['#8fb2cc', '#dfe9ee', '#5e5140']; const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, w, h); g.fillStyle = c; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + h * .42); for (let k = 0; k <= 8; k++) g.lineTo(x + w * k / 20, y + h * (.42 + k * .022 + (k & 1) * .02)); g.lineTo(x + w * .46, y + h * .62); g.lineTo(x + w * .52, y + h * .2); g.lineTo(x + w * .66, y + h * .2); g.lineTo(x + w * .74, y + h * .62); for (let k = 0; k <= 6; k++) g.lineTo(x + w * (.76 + k * .04), y + h * (.6 - k * .025)); g.lineTo(x + w, y + h); g.fill(); g.strokeStyle = 'rgba(255,240,210,.22)'; g.lineWidth = 1; for (let k = 1; k < 9; k++) { g.beginPath(); g.moveTo(x, y + h * (.5 + k * .055)); g.lineTo(x + w, y + h * (.52 + k * .055)); g.stroke(); } };
  T.poster = [['#e8dcc0', 'day', '石の遺跡へ', '#5b3a24'], ['#2a1c16', 'red', '赤い光の夜', '#e8c9a0'], ['#d9d2bd', 'old', '失われた石の都', '#443322']].map(([bg, t, s, c]) => esCv([200, 190, 165], g => { g.fillStyle = bg; g.fillRect(0, 0, 128, 128); ruin(g, 7, 7, 114, 86, t); g.fillStyle = c; g.font = 'bold 17px serif'; g.fillText(s, 64, 110, 112); }));
  T.photo = ['day', 'old', 'red'].map(t => esCv([236, 234, 226], g => { ruin(g, 9, 9, 110, 90, t); }));
  T.dial = esCv([238, 234, 220], g => { g.fillStyle = '#b08a3c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f2ecd8'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); g.fillStyle = '#2a2622'; g.font = 'bold 20px serif'; g.fillText('N', 64, 22); g.fillText('S', 64, 108); g.fillText('E', 107, 65); g.fillText('W', 21, 65); });
  T.label = [['#c8452f', '#f4e6c8', 'トマト'], ['#2f6f9e', '#f2f2ea', 'SARDINES'], ['#e2b13a', '#40301c', 'MAIS'], ['#3f8250', '#f4f0dc', '豆の煮込み'], ['#7a4a90', '#f6eef6', 'BISCUIT'], ['#e6e0d0', '#a03028', '米の菓子']].map(([a, b, s]) => esCv([200, 200, 200], g => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; g.fillRect(0, 34, 128, 52); g.fillStyle = a; g.font = 'bold 22px sans-serif'; g.fillText(s, 32, 60, 58); g.fillText(s, 96, 60, 58); }));
  return T;
}

// ---------- 木：太くねじれた幹 ----------
function l63Tree(R) {
  const rr = (a, b) => a + R() * (b - a), S = [], C = [], limb = (p, a, el, len, r, dep) => {
    const n = dep ? 3 : 4, pts = [p]; let [x, y, z] = p, kids = []; for (let i = 0; i < n; i++) { a += rr(-.5, .5); el += rr(-.22, .16); el = Math.max(dep ? .02 : .5, el); const L = len / n; x += Math.cos(a) * Math.cos(el) * L; y += Math.sin(a) * Math.cos(el) * L; z += Math.sin(el) * L; pts.push([x, y, z]); if (i || dep) kids.push([[x, y, z], a, el]); }
    for (let i = 0; i < n; i++) S.push([pts[i], pts[i + 1], r * (1 - i / n * .5), r * (1 - (i + 1) / n * .5), dep]);
    if (dep < 2) for (const [q, b, e] of dep ? kids : kids.slice(-2)) for (let k = 0; k < (dep ? 1 : 3); k++) limb(q, b + (dep ? (R() < .5 ? -1 : 1) * rr(.4, 1) : k * 2.1 + rr(-.4, .4)), e * .6 + rr(-.1, .3), len * rr(.5, .7), r * .5, dep + 1);
    if (dep) for (const [q] of kids) if (R() < .85) C.push([q[0] + rr(-.2, .2), q[1] + rr(-.2, .2), q[2] + rr(-.06, .26), rr(.62, 1.05), rr(.82, 1.1), R() * 3 | 0, R() < .5]);
  };
  limb([0, 0, -.1], rr(0, 6.28), 1.25, rr(1.7, 2.3), rr(.2, .27), 0); return { S, C };
}

// ---------- 遺跡 ----------
function buildLevel263(seed) {
  const T = l63Tex(), R = mulberry32(seed + 263), rr = (a, b) => a + R() * (b - a), { P, M, G } = L63, N = P * G, H = new Uint8Array(N * N), props = [], sprites = [], trees = [], A = [];
  const w = { name: 'level263', open: true, field: true, ruins: true, noCeil: true, MW: P + M * 2, MH: P + M * 2, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .012, eye: L63.EYE, fog: [200, 206, 208], tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, boxes: [], sprites, props, trees, H, G, t: 0, feet: 0, day: .3, rain: 0, reds: [], sampleFn: () => .8 };
  // 高さの地図。z は 1/70 マスきざみ
  const setH = (x, y, z) => { const k = (Math.floor(l63B(y) * G) % N) * N + Math.floor(l63B(x) * G) % N, v = Math.min(255, z * 70); if (H[k] < v) H[k] = v; };
  const hAt = w.hAt = (x, y) => H[(Math.floor(l63B(y) * G) % N) * N + Math.floor(l63B(x) * G) % N] / 70;
  const fillBox = (x0, y0, x1, y1, z) => { for (let y = y0 + .02; y < y1 + .04; y += 1 / G) for (let x = x0 + .02; x < x1 + .04; x += 1 / G) setH(Math.min(x, x1), Math.min(y, y1), z); }, disc = (cx, cy, r, z) => { for (let y = -r; y <= r; y += .5 / G) for (let x = -r; x <= r; x += .5 / G) if (x * x + y * y <= r * r) setH(cx + x, cy + y, z); };
  // ---- 形を先に決めて、日かげが決まってから面を作る（jobs） ----
  const jobs = [], lit = (p, n) => {
    const [a, b, c] = L63_SUN, x = p[0] + n[0] * .13, y = p[1] + n[1] * .13; let s = Math.max(0, n[0] * a + n[1] * b + n[2] * c), z = p[2] + .03; if (s > 0) for (let t = .1; t < 6.4; t += .11) if (hAt(x + a * t, y + b * t) > z + c * t + .02) { s = 0; break; }
    let o = 0; for (let k = 0; k < 8; k++) { const q = k * .7854; if (hAt(x + Math.cos(q) * .55, y + Math.sin(q) * .55) > p[2] + .4) o++; } A.push(s, (.98 + .1 * n[2]) * (1 - o * .055) * (.76 + .24 * Math.min(1, Math.max(0, p[2]) * 1.6 + .1))); return 1;
  };
  const kit = () => { A.length = 0; return l2Kit(w, [], lit); }, done = (x, y, r, B, far = 60, tag) => { B.Q.forEach((q, i) => { q.A = Float32Array.from(A.slice(i * 8, i * 8 + 8)); }); const p = { x: l63B(x), y: l63B(y), ox: x, oy: y, r, far, q: B.Q, tag }; props.push(p); return p; };
  // 石積みの壁。pts：中心の線 / h：高さ（0〜1 の位置と、番号から） / th：厚み / st：石の種類
  const wall = (pts, h, th, st) => {
    const V = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / .62)); for (let k = 1; k <= n; k++) V.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
    const n = V.length - 1, hs = V.map((v, i) => Math.max(.12, h(i / n, i))), Nn = V.map((v, i) => { const a = V[Math.max(0, i - 1)], b = V[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    for (let i = 0; i < n; i++) { const a = V[i], b = V[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s <= L; s += .4 / G) { const t = s / L, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = hs[i] + (hs[i + 1] - hs[i]) * t, nx = Nn[i][0], ny = Nn[i][1]; for (let o = -th / 2; o <= th / 2 + .001; o += .4 / G) setH(x + nx * o, y + ny * o, z); } }
    jobs.push(() => {
      let u = 0; const G3 = 3; for (let g = 0; g < n; g += G3) {
        const B = kit(), m = Math.min(n, g + G3); for (let i = g; i < m; i++) {
          const a = V[i], b = V[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), z0 = hs[i], z1 = hs[i + 1], v = .88 + l9Hash(i, st, seed & 255) * .22, col = [200 * v, 200 * v, 198 * v], rows = Math.max(1, Math.round(Math.max(z0, z1) / .6)), off = (p, q, s, k) => { const o = s * (th / 2 + .055 * (1 - k)); return [p[0] + q[0] * o, p[1] + q[1] * o]; };
          for (const s of [-1, 1]) for (let r = 0; r < rows; r++) { const k0 = r / rows, k1 = (r + 1) / rows, A0 = off(a, Nn[i], s, k0), B0 = off(b, Nn[i + 1], s, k0), A1 = off(a, Nn[i], s, k1), B1 = off(b, Nn[i + 1], s, k1), nm = [Nn[i][0] * s, Nn[i][1] * s, 0], moss = r ? col : [col[0] * .9, col[1] * .94, col[2] * .84]; B.quad([[...A1, z0 * k1], [...B1, z1 * k1], [...B0, z1 * k0], [...A0, z0 * k0]], [u, -z0 * k1, u + L, -z1 * k1, u + L, -z1 * k0, u, -z0 * k0], nm, T.stone[st], moss, [A1, B1, B0, A0].map((_, j) => { const q = j === 0 || j === 3 ? Nn[i] : Nn[i + 1]; return [q[0] * s, q[1] * s, 0]; })); }
          const t = [off(a, Nn[i], 1, 1), off(b, Nn[i + 1], 1, 1), off(b, Nn[i + 1], -1, 1), off(a, Nn[i], -1, 1)]; B.quad([[...t[0], z0], [...t[1], z1], [...t[2], z1], [...t[3], z0]], [u, 0, u + L, 0, u + L, th, u, th], [0, 0, 1], T.rock, col);
          // 上端の、崩れ残った石
          if (th > .3 && z0 > .8) for (let k = 0; k < 2; k++) if (l9Hash(i, k, st + 5) < .55) { const q = l9Hash(i, k, 9), x = a[0] + (b[0] - a[0]) * (.25 + k * .5), y = a[1] + (b[1] - a[1]) * (.25 + k * .5), z = z0 + (z1 - z0) * (.25 + k * .5), e = .08 + q * .09; B.box([x - e, y - e * .8, z - .03], [x + e, y + e * .8, z + .05 + q * .1], T.rock, col); }
          u += L;
        }
        for (const [i, s] of [[0, -1], [n, 1]]) if ((i === 0 && g === 0) || (i === n && m === n)) { const p = V[i], q = Nn[i], z = hs[i], d = [q[1] * s, -q[0] * s, 0], e = th / 2; B.quad([[p[0] + q[0] * e, p[1] + q[1] * e, z], [p[0] - q[0] * e, p[1] - q[1] * e, z], [p[0] - q[0] * e, p[1] - q[1] * e, 0], [p[0] + q[0] * e, p[1] + q[1] * e, 0]], [0, -z, th, -z, th, 0, 0, 0], d, T.stone[st], [180, 180, 176]); }
        const c = V[(g + m) >> 1]; done(c[0], c[1], 1.4, B);
      }
    });
  };
  const arc = (cx, cy, rx, ry, a0, a1, rot = 0) => { const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / .8)); return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry, c = Math.cos(rot), s = Math.sin(rot); return [cx + x * c - y * s, cy + x * s + y * c]; }); };
  const jag = (z, d = .3) => { const s = R() * 99; return (t, i) => z + Math.sin(i * .37 + s) * d * .5 + (l9Hash(i >> 1, s | 0) - .5) * d; }, worn = (z, d) => { const f = jag(z, d); return (t, i) => f(t, i) * Math.min(1, .3 + Math.min(t, 1 - t) * 7); };
  // 円すいの塔
  const tower = (x, y, prof, st, seg = 22) => { disc(x, y, prof[0][0], prof[prof.length - 1][1]); jobs.push(() => { const B = kit(), pt = (k, r, z) => [x + Math.cos(k / seg * 6.28318) * r, y + Math.sin(k / seg * 6.28318) * r, z]; for (let i = 0; i + 1 < prof.length; i++) { const [r0, z0] = prof[i], [r1, z1] = prof[i + 1], cap = Math.abs(z1 - z0) < .06; for (let k = 0; k < seg; k++) { const nr = q => { const a = q / seg * 6.28318; return cap ? [0, 0, 1] : [Math.cos(a), Math.sin(a), 0]; }, U = q => q / seg * 6.28318 * prof[0][0]; B.quad([pt(k, r1, z1), pt(k + 1, r1, z1), pt(k + 1, r0, z0), pt(k, r0, z0)], [U(k), -z1, U(k + 1), -z1, U(k + 1), -z0, U(k), -z0], nr(k + .5), cap ? T.rock : T.stone[st], undefined, [nr(k), nr(k + 1), nr(k + 1), nr(k)]); } } done(x, y, prof[0][0] + 1.6, B, 70); }); };

  // ---- 大きな囲い：楕円の壁が、細い通路をはさんで二重になる ----
  const cx = 32, cy = 32, rot = rr(-.15, .15), outer = (a, b, h) => wall(arc(cx, cy, 13, 10.6, a, b, rot), jag(h, .4), .56, 0); outer(-2.98, -.62, 1.7); outer(-.44, 1.32, 2.6); outer(1.52, 3.1, 2.3);
  wall(arc(cx, cy, 11.55, 9.15, -2.86, -.95, rot), jag(2.75, .35), .44, 0); wall(arc(cx, cy, 11.5, 9.1, .2, 1.18, rot), worn(1.5, .5), .4, 3);
  const tx = cx + 1.6, ty = cy - 5.4; tower(tx, ty, [[1.25, 0], [1.22, .6], [1.13, 1.3], [1, 2], [.84, 2.7], [.72, 3.12], [0, 3.16]], 0); tower(tx - 2.5, ty + .9, [[.72, 0], [.7, .5], [.68, .78], [0, .8]], 0, 16);
  wall(arc(cx - 5, cy + 1.6, 2.7, 2.5, .3, 5.2), worn(1.25, .4), .34, 1); wall(arc(cx + 5.4, cy + 2.6, 2.4, 2.8, 2.6, 7.7), worn(1.05, .4), .34, 4); wall([[cx - 1.4, cy + 2.4], [cx - .4, cy + 3.8], [cx - .2, cy + 5.6]], worn(.95, .3), .34, 2);
  // ---- まわりの小さな囲い・曲がった壁・石の柱。場所は毎回変わる ----
  const spots = [], free = (x, y, r) => Math.hypot(l63W(x - cx) / 15.4, l63W(y - cy) / 13) > 1 + r / 14 && spots.every(s => Math.hypot(l63W(x - s.x), l63W(y - s.y)) > r + s.r + 1.7);
  const put = (r0, r1, n, f, t0 = 90) => { for (let i = 0; i < n; i++) for (let t = 0; t < t0; t++) { const x = R() * P, y = R() * P, r = rr(r0, r1); if (!free(x, y, r)) continue; const s = { x, y, r, i }; spots.push(s); f(s); break; } };
  const huts = []; put(3.4, 5, 7, s => { const a = rr(0, 6.28), st = (s.i + 1) % 5, k = rr(.82, 1), z = rr(1.5, 2.3), g = .62 / s.r * 2; huts.push(s); wall(arc(s.x, s.y, s.r, s.r * k, a + g / 2, a + 3.1 - g / 2), jag(z, .5), .46, st); wall(arc(s.x, s.y, s.r, s.r * k, a + 3.1 + g / 2, a + 6.283 - g / 2), jag(z * .8, .5), .46, st); if (R() < .7) wall(arc(s.x, s.y, s.r * .45, s.r * .45, a + 1, a + 4.4), worn(.8, .3), .3, (st + 2) % 5); });
  put(2, 2.8, 9, s => { const a = rr(0, 6.28), c = Math.cos(a), q = Math.sin(a), b = rr(-1.4, 1.4), pt = []; for (let k = 0; k <= 8; k++) { const u = k / 4 - 1, v = Math.sin(u * 2.2) * b * .5; pt.push([s.x + (c * u - q * v * .5) * s.r, s.y + (q * u + c * v * .5) * s.r]); } wall(pt, worn(rr(1, 2.4), .6), rr(.34, .5), s.i % 5); });
  put(.9, 1.3, 3, s => tower(s.x, s.y, [[.85, 0], [.8, .8], [.7, 1.5], [.62, 1.9 + s.i * .2], [0, 1.94 + s.i * .2]], [1, 2, 3][s.i], 16));
  put(.3, .5, 9, s => { const z = rr(.7, 1.9), e = .16; fillBox(s.x - e, s.y - e, s.x + e, s.y + e, z); jobs.push(() => { const B = kit(); B.box([s.x - e, s.y - e, 0], [s.x + e, s.y + e, z], T.rock, [180, 178, 170]); B.box([s.x - e * 1.3, s.y - e * 1.3, 0], [s.x + e * 1.3, s.y + e * 1.3, .12], T.rock, [170, 166, 156]); done(s.x, s.y, .6, B, 46); }); });
  // ---- 木 ----
  const tree = (x, y, k = 1) => { const sh = l63Tree(R); disc(x, y, .2 * k, 1.2); const t = { x: l63B(x), y: l63B(y), C: [] }; trees.push(t); for (const c of sh.C) t.C.push([c[0] * k, c[1] * k, c[2] * k, c[3] * k, c[4], c[5], c[6]]); jobs.push(() => { const B = kit(); for (const [a, b, r0, r1, dep] of sh.S) { const p = a.map((v, j) => v * k + [x, y, 0][j]), q = b.map((v, j) => v * k + [x, y, 0][j]), d = [0, 1, 2].map(j => q[j] - p[j]), L = Math.hypot(...d); B.lathe(p, d.map(v => v / L), [[r0 * k, -.02], [r1 * k, L]], T.bark, [200, 196, 190], dep ? 5 : 9); } done(x, y, 2.6, B, 52); }); };
  tree(cx - 3.4, cy - 5.6, 1.15); tree(cx + 7.6, cy - 2, .95); tree(cx - 7.4, cy + 5, 1); tree(cx + 14.6, cy - 4.4, 1.2); for (const s of huts.slice(0, 3)) tree(s.x + s.r * .3, s.y - s.r * .3, rr(.8, 1)); put(.8, 1.1, 8, s => tree(s.x, s.y, rr(.85, 1.25)));
  // ---- 崩れた石 ----
  for (let k = 0; k < 90; k++) { const x = R() * P, y = R() * P; if (hAt(x, y) > 0) continue; const e = rr(.05, .17), z = e * rr(.6, 1.1); if (e > .13) fillBox(x - e, y - e * .8, x + e, y + e * .8, z); jobs.push(() => { const B = kit(), v = 150 + l9Hash(k, 1) * 50; B.lathe([x, y, -.01], [0, 0, 1], [[e * 1.1, 0], [e, z * .7], [e * .6, z], [0, z]], T.rock, [v, v * .98, v * .92], 5); done(x, y, .3, B, 18); }); }

  // ================= 散らばる物 =================
  const use = (x, y, o, more) => { const s = { x: l63B(x) + M, y: l63B(y) + M, z: 0, h: .1, w: .1, use: 'l63obj', o, hidden: true, noShadow: true, ...more }; sprites.push(s); return s; };
  const clear = (x, y, r) => { for (let a = 0; a < 12; a++) for (const k of [r, r * .5, 0]) if (hAt(x + Math.cos(a * .5236) * k, y + Math.sin(a * .5236) * k) > .02) return false; return sprites.every(s => Math.hypot(l63W(s.x - M - x), l63W(s.y - M - y)) > r + .7); };
  // near：この点のまわりから探す
  const place = (r, near, sp = 3) => { for (let t = 0; t < 400; t++) { const x = near ? near.x + rr(-sp, sp) : R() * P, y = near ? near.y + rr(-sp, sp) : R() * P; if (clear(x, y, r)) return { x, y, a: rr(0, 6.28) }; } return near ? place(r) : { x: 2, y: 2, a: 0 }; };
  // 向きを付けた組み立て台：a 方向が正面
  const rig = (p, B) => { const c = Math.cos(p.a), s = Math.sin(p.a), Q = (f, l, z) => [p.x + c * f - s * l, p.y + s * f + c * l, z]; return { Q, N: (f, l, z) => [c * f - s * l, s * f + c * l, z], box: (f0, l0, z0, f1, l1, z1, tex, col) => { const v = [[f0, l0], [f1, l0], [f1, l1], [f0, l1]], fa = [[0, 1, [0, -1]], [1, 2, [1, 0]], [2, 3, [0, 1]], [3, 0, [-1, 0]]]; for (const [i, j, n] of fa) { const L = Math.hypot(v[j][0] - v[i][0], v[j][1] - v[i][1]); B.quad([Q(...v[i], z1), Q(...v[j], z1), Q(...v[j], z0), Q(...v[i], z0)], [0, -z1, L, -z1, L, -z0, 0, -z0], [c * n[0] - s * n[1], s * n[0] + c * n[1], 0], tex, col); } B.quad([Q(...v[0], z1), Q(...v[1], z1), Q(...v[2], z1), Q(...v[3], z1)], [0, 0, f1 - f0, 0, f1 - f0, l1 - l0, 0, l1 - l0], [0, 0, 1], tex, col); if (z0 > .02) B.quad([Q(...v[0], z0), Q(...v[3], z0), Q(...v[2], z0), Q(...v[1], z0)], [0, 0, 0, l1 - l0, f1 - f0, l1 - l0, f1 - f0, 0], [0, 0, -1], tex, col); } }; };
  const item = (r, o, near, make, more = {}) => { const { sp, rad = r, h = 0, far = 26, ...m } = more, p = place(r + .25, near, sp); if (h) for (let a = -r; a <= r; a += .06) for (let b = -r; b <= r; b += .06) if (m.half ? Math.abs(a) < m.half[0] && Math.abs(b) < m.half[1] : a * a + b * b < r * r) setH(p.x + Math.cos(p.a) * a - Math.sin(p.a) * b, p.y + Math.sin(p.a) * a + Math.cos(p.a) * b, h); const s = use(p.x, p.y, o, m); s.a = p.a; jobs.push(() => { const B = kit(); make(rig(p, B), B, p); s.p = done(p.x, p.y, rad + .3, B, far, o); }); return s; };
  const at = i => huts[i % huts.length] || { x: 6, y: 6 }, WH = [214, 212, 206], cz = (Q, N, f, l, z, r, h, tex, col, seg = 10, B) => B.lathe(Q(f, l, z), [0, 0, 1], [[r, 0], [r, h], [0, h + .001]], tex, col, seg);
  // 白いソファ
  w.sofas = [{ x: cx + 1, y: cy + .6 }, at(1)].map(n => item(.5, 'sofa', n, ({ box, Q }, B) => { box(-.24, -.5, .05, .24, .5, .17, T.cloth, WH); box(-.3, -.52, .05, -.16, .52, .42, T.cloth, WH); for (const e of [-1, 1]) { box(-.24, e * .5 - .07, .05, .25, e * .5 + .07, .27, T.cloth, WH); box(-.14, e * .215 - .205, .17, .26, e * .215 + .205, .235, T.cloth, [220, 218, 212]); for (const f of [-.22, .2]) box(f - .02, e * .45 - .02, 0, f + .02, e * .45 + .02, .05, T.wood, [120, 96, 70]); } box(-.17, -.4, .23, -.1, -.02, .4, T.cloth, [222, 220, 214]); box(-.17, .02, .23, -.1, .4, .4, T.cloth, [222, 220, 214]); }, { h: .4, half: [.28, .56], rad: .7, far: 40, sp: 2.4 }));
  // 古いベビーカー：四つの輪と、折りたたみの幌
  w.prams = [{ x: cx - 4.5, y: cy + 5 }, at(3), at(5)].map(n => item(.26, 'pram', n, ({ Q, N, box }, B) => {
    const body = [58, 70, 92], iron = [120, 112, 100]; for (const f of [-.15, .15]) for (const l of [-.12, .12]) { const pts = Array.from({ length: 13 }, (_, k) => Q(f + Math.cos(k * .5236) * .09, l, .1 + Math.sin(k * .5236) * .09)); B.tube(pts, .0095, T.plain, iron, 5, 0); for (let k = 0; k < 3; k++) B.tube([Q(f + Math.cos(k * 1.047) * .085, l, .1 + Math.sin(k * 1.047) * .085), Q(f - Math.cos(k * 1.047) * .085, l, .1 - Math.sin(k * 1.047) * .085)], .003, T.plain, iron, 4); }
    for (const f of [-.15, .15]) B.tube([Q(f, -.12, .1), Q(f, .12, .1)], .008, T.plain, iron, 5); for (const l of [-.1, .1]) { B.tube([Q(-.15, l, .1), Q(.1, l, .2)], .007, T.plain, iron, 5); B.tube([Q(.15, l, .1), Q(-.1, l, .2)], .007, T.plain, iron, 5); }
    const S = 9, rim = (k, z, m) => { const a = k / S * 6.28318; return Q(Math.cos(a) * .25 * m, Math.sin(a) * .125 * m, z); }; for (let k = 0; k < S; k++) for (const [z0, m0, z1, m1] of [[.18, .62, .24, .92], [.24, .92, .34, 1.02]]) { const a = (k + .5) / S * 6.28318; const n = N(Math.cos(a), Math.sin(a), -.2); B.quad([rim(k, z1, m1), rim(k + 1, z1, m1), rim(k + 1, z0, m0), rim(k, z0, m0)], [k * .1, 0, k * .1 + .1, 0, k * .1 + .1, .1, k * .1, .1], n, T.cloth, body); B.Q[B.Q.length - 1].two = true; } B.quad([Q(-.2, -.1, .27), Q(.2, -.1, .27), Q(.2, .1, .27), Q(-.2, .1, .27)], [0, 0, .4, 0, .4, .2, 0, .2], [0, 0, 1], T.cloth, [196, 186, 160]);
    // 幌：後ろ半分をおおう
    for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) { const pt = (j, k) => { const e = j / 4 * 1.75 + .05, a = k / 6 * Math.PI; return Q(-.02 - Math.sin(e) * Math.sin(a) * .24, Math.cos(a) * .13, .33 + Math.cos(e) * Math.sin(a) * .25 * (e > 1.57 ? .3 : 1)); }, q = [pt(j, k), pt(j, k + 1), pt(j + 1, k + 1), pt(j + 1, k)], m = N(-Math.sin((j + .5) / 4 * 1.75), 0, Math.cos((j + .5) / 4 * 1.75)); B.quad(q, [0, 0, .1, 0, .1, .1, 0, .1], m, T.cloth, k & 1 ? body : body.map(v => v * .88)); B.Q[B.Q.length - 1].two = true; }
    B.tube([Q(.22, -.1, .32), Q(.36, -.1, .44), Q(.36, .1, .44), Q(.22, .1, .32)], .008, T.plain, iron, 5);
  }, { h: .4, rad: .5, far: 40, sp: 3 }));
  // ワードローブ
  w.robes = [at(0), at(4)].map(n => item(.34, 'robe', n, ({ Q, N, box }, B) => { box(-.17, -.32, 0, .16, .32, .05, T.wood, [150, 140, 130]); box(-.16, -.3, .05, .14, .3, .7, T.wood); box(-.19, -.34, .7, .18, .34, .74, T.wood, [170, 160, 150]); for (const e of [-1, 1]) { box(.14, e * .148 - .14, .07, .158, e * .148 + .14, .68, T.wood, [214, 206, 196]); box(.158, e * .148 - .1, .12, .164, e * .148 + .1, .36, T.wood, [184, 174, 160]); box(.158, e * .148 - .1, .4, .164, e * .148 + .1, .64, T.wood, [184, 174, 160]); B.lathe(Q(.165, e * .03, .38), N(1, 0, 0), [[.012, 0], [0, .014]], T.plain, [210, 170, 80], 6); } }, { h: .74, half: [.2, .34], rad: .6, far: 40 }));
  // 小さい木箱
  w.crates = [{ x: cx + 4.4, y: cy - 4 }, at(2), at(4), null, null].map(n => item(.13, 'crate', n, ({ box }) => { box(-.1, -.13, 0, .1, .13, .13, T.wood, [206, 190, 164]); for (const e of [-1, 1]) { box(-.106, e * .11 - .014, 0, .106, e * .11 + .014, .136, T.wood, [160, 142, 118]); } box(-.108, -.138, .13, .108, .138, .15, T.wood, [222, 206, 180]); }, { h: .15 }));
  // 未開封の食べ物・飲み物：いろいろな国の物
  w.foods = [{ x: cx - 1.5, y: cy + 1.5 }, { x: cx + 5.4, y: cy + 2.6 }, at(0), at(2), at(6), null, null, null, null].map((n, i) => item(.12, 'food', n, ({ Q, box }, B) => { const L = T.label[i % 6]; if (i % 3 === 1) { B.lathe(Q(0, 0, 0), [0, 0, 1], [[.032, 0], [.034, .11], [.012, .145], [.012, .17], [0, .171]], T.plain, [150, 206, 220], 9); B.lathe(Q(0, 0, .03), [0, 0, 1], [[.036, 0], [.036, .05]], L, undefined, 9); B.lathe(Q(0, 0, .165), [0, 0, 1], [[.014, 0], [.014, .014], [0, .015]], T.plain, [70, 120, 180], 7); } else B.lathe(Q(0, 0, 0), [0, 0, 1], [[.036, 0], [.036, .082], [.033, .086], [0, .085]], L, undefined, 11); box(.05, -.06, 0, .1, .05, .1, L, undefined); B.lathe(Q(-.03, .075, 0), [0, 0, 1], [[.03, 0], [.03, .04], [0, .041]], T.label[(i + 2) % 6], undefined, 10); }, { kind: i }));
  // 方位磁石・新品のロープ・橋の模型
  w.compass = [{ x: cx - 1, y: cy + 3 }, null].map(n => item(.1, 'compass', n, ({ Q }, B) => { B.lathe(Q(0, 0, .04), [0, 0, 1], [[.05, 0], [.055, .014], [.048, .018]], T.plain, [206, 160, 70], 12); B.lathe(Q(0, 0, 0), [0, 0, 1], [[.09, 0], [.075, .04], [0, .041]], T.rock, undefined, 6); B.quad([Q(-.044, -.044, .056), Q(-.044, .044, .056), Q(.044, .044, .056), Q(.044, -.044, .056)], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, 1], T.dial); B.quad([Q(.036, 0, .058), Q(0, .006, .058), Q(-.03, 0, .058), Q(0, -.006, .058)], [0, 0, .1, 0, .1, .1, 0, .1], [0, 0, 1], T.plain, [220, 50, 40]); }));
  w.ropes = [at(1), null].map(n => item(.16, 'rope', n, ({ Q }, B) => { for (let j = 0; j < 4; j++) B.tube(Array.from({ length: 13 }, (_, k) => Q(Math.cos(k * .5236 + j) * (.12 - j * .006), Math.sin(k * .5236 + j) * (.12 - j * .006), .018 + j * .03)), .017, T.rope, undefined, 6, 0); }));
  w.bridges = [{ x: cx - 5, y: cy + 1.6 }, at(3), at(5), null].map((n, i) => item(.24, 'bridge', n, ({ Q, N, box }, B) => {
    box(-.12, -.27, 0, .12, .27, .02, T.wood, [130, 110, 90]); const c = [[214, 206, 190], [196, 70, 52], [120, 150, 172], [206, 182, 130]][i], z0 = .1; box(-.035, -.25, z0, .035, .25, z0 + .012, T.plain, c);
    if (i === 0 || i === 3) for (const e of [-1, 0, 1]) { const m = 6, l0 = e * .165; for (let k = 0; k < m; k++) { const a = k / m * Math.PI, b = (k + 1) / m * Math.PI, l = q => l0 - Math.cos(q) * .07, z = q => .02 + Math.sin(q) * .065; for (const f of [-.035, .035]) B.quad([Q(f, l(a), z0), Q(f, l(b), z0), Q(f, l(b), z(b)), Q(f, l(a), z(a))], [0, 0, .1, 0, .1, .1, 0, .1], N(Math.sign(f), 0, 0), T.rock, c), B.Q[B.Q.length - 1].two = true; } for (const s of [-1, 1]) box(-.035, l0 + s * .0825 - .0125, .02, .035, l0 + s * .0825 + .0125, z0, T.rock, c); }
    else if (i === 1) for (const f of [-.035, .035]) { for (const e of [-1, 1]) B.tube([Q(f, e * .13, .02), Q(f, e * .13, .27)], .009, T.plain, c, 5); B.tube([Q(f, -.25, .11), Q(f, -.13, .265), Q(f, -.06, .16), Q(f, 0, .135), Q(f, .06, .16), Q(f, .13, .265), Q(f, .25, .11)], .004, T.plain, c, 4, .02); for (let k = -2; k <= 2; k++) B.tube([Q(f, k * .045, .11), Q(f, k * .045, .14 + Math.abs(k) * .025)], .002, T.plain, c, 4); }
    else for (const f of [-.035, .035]) { B.tube([Q(f, -.25, .11), Q(f, -.17, .2), Q(f, .17, .2), Q(f, .25, .11)], .006, T.plain, c, 5, 0); for (let k = 0; k < 6; k++) B.tube([Q(f, -.17 + k * .057, k & 1 ? .11 : .2), Q(f, -.113 + k * .057, k & 1 ? .2 : .11)], .004, T.plain, c, 4, 0); for (const e of [-1, 1]) box(f - .015, e * .22 - .012, .02, f + .015, e * .22 + .012, z0, T.rock, c); }
  }, { kind: i, h: .02 }));
  // ポスターと写真：壁に寄せて立てかけた、小さな画板
  w.prints = [{ x: cx + 5, y: cy + 5 }, at(0), at(3), at(6), null, null].map((n, i) => item(.2, 'print', n, ({ Q, N, box }, B) => { const po = i % 2 === 0, W2 = po ? .15 : .11, z = po ? .42 : .2, tx = po ? T.poster[(i >> 1) % 3] : T.photo[(i >> 1) % 3], b = -.1; for (const e of [-1, 1]) B.tube([Q(-.14, e * W2 * .8, 0), Q(b + .06, e * W2 * .7, z * .92)], .008, T.wood, undefined, 5); const p = [Q(-.03, W2, z), Q(-.03, -W2, z), Q(.06, -W2, .02), Q(.06, W2, .02)]; B.quad(p, [0, 0, .999, 0, .999, .999, 0, .999], N(.97, 0, .22), tx); B.quad(p.map(v => [v[0] - N(.008, 0, 0)[0], v[1] - N(.008, 0, 0)[1], v[2]]), [0, 0, .3, 0, .3, .4, 0, .4], N(-.97, 0, -.22), T.wood); }, { kind: i }));

  // ---- 地面の、日の当たりぐあい（SH）と、壁ぎわの暗さ（AO）：1 マス 8 点 ----
  const SN = 8, SL = P * SN, sh = w.sh = new Uint8Array(SL * SL), ao = w.ao = new Uint8Array(SL * SL); w.SN = SN; w.SL = SL; { const [a, b, c] = L63_SUN, st = []; for (let t = .06; t < 6.4; t += .1) st.push([a * t, b * t, c * t]); const leaf = new Float32Array(SL * SL);
    for (const t of trees) for (const k of t.C) { const x = t.x + k[0] - k[2] * a / c, y = t.y + k[1] - k[2] * b / c, r = k[3] * .5; for (let j = Math.floor((y - r) * SN); j <= (y + r) * SN; j++) for (let i = Math.floor((x - r) * SN); i <= (x + r) * SN; i++) { const e = Math.hypot(i / SN - x, j / SN - y) / r; if (e < 1) leaf[((j % SL + SL) % SL) * SL + (i % SL + SL) % SL] += .5 * (1 - e * e); } }
    for (let j = 0; j < SL; j++) for (let i = 0; i < SL; i++) { const x = (i + .5) / SN, y = (j + .5) / SN; let v = 1; for (const [p, q, z] of st) if (hAt(x + p, y + q) > z) { v = 0; break; } sh[j * SL + i] = 255 * v * Math.max(.12, 1 - leaf[j * SL + i]); }
    const s = new Float32Array(SL * SL), q = new Float32Array(SL * SL), K = 4; for (let j = 0; j < SL; j++) for (let i = 0; i < SL; i++) s[j * SL + i] = Math.min(1, hAt((i + .5) / SN, (j + .5) / SN) * .8); for (let j = 0; j < SL; j++) { let v = 0; for (let k = -K; k <= K; k++) v += s[j * SL + (k + SL) % SL]; for (let i = 0; i < SL; i++) { q[j * SL + i] = v; v += s[j * SL + (i + K + 1) % SL] - s[j * SL + (i - K + SL) % SL]; } } for (let i = 0; i < SL; i++) { let v = 0; for (let k = -K; k <= K; k++) v += q[(k + SL) % SL * SL + i]; for (let j = 0; j < SL; j++) { ao[j * SL + i] = 255 * Math.max(.34, 1 - v / 81 * .95); v += q[(j + K + 1) % SL * SL + i] - q[(j - K + SL) % SL * SL + i]; } } }
  for (const f of jobs) f();
  // 最初の場所：高い壁にはさまれた、細い通路の中（中心の線は、内と外の壁のまん中）
  const ps = arc(cx, cy, 12.28, 9.88, -1.1, -1.25, rot), p0 = ps[0], p1 = ps[ps.length - 1]; w.spawn = { x: p0[0] + M, y: p0[1] + M, a: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) }; w.tower = { x: tx, y: ty }; return w;
}
