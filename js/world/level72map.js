// ---------- Level 72（The Daydream：白昼夢）の地形 ----------
// ・1 マス = 約 3 m。横（x）は P マスで一周してつながる。縦（y）は、北（0）が高い山、まん中が丘とプール、南が海岸と海
// ・高さは w.G（1 マスを C 個に分けた格子）。海面は 0
// ・プールは、格子ではなく式で決める：v72Sdf（ふちからの距離。中が負）と v72Dep（水の深さ。段もここ）。描画も当たりも同じ式を使う
// ・日の当たり方は、地形を作ったときに w.SH（日なた）と w.AO（空の見え方）へ焼き込む。色は、描くときに空もように合わせて掛ける
const L72 = { P: 192, Y: 268, C: 2, SUN: [-.56, -.5, .66], EYE: .5, DECK: 1.15, SURF: .07, SEA: 226, SWIM: .36 };
L72.NX = L72.P * L72.C; L72.NY = L72.Y * L72.C + 1;
const v72M = v => ((v % L72.P) + L72.P) % L72.P, v72W = v => v - Math.round(v / L72.P) * L72.P;
const v72S = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// 格子の値を、なめらかに読む
function v72Read(A, x, y) {
  const { NX, NY, C } = L72, u = v72M(x) * C, v = Math.max(0, Math.min(NY - 1.001, y * C)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, i0 = i % NX, i1 = (i + 1) % NX, k = j * NX, l = k + NX;
  return (A[k + i0] * (1 - a) + A[k + i1] * a) * (1 - b) + (A[l + i0] * (1 - a) + A[l + i1] * a) * b;
}

// ---------- プールの形 ----------
// p：{ x, y, a（向き）, kind, r, r2, dep（深さ・マス）, z（ふちの高さ）, step（段のある側か）, lad（はしご） }
// 戻り値は、ふちまでのおよその距離。中が負。lx・ly はプールの向きに合わせた位置
// 1 枚描くのに何万回も呼ぶので、遅い Math.hypot は使わない
const v72L = { x: 0, y: 0 }, v72H = (a, b) => Math.sqrt(a * a + b * b);
function v72Sdf(p, X, Y) {
  const dx = v72W(X - p.x), dy = Y - p.y, x = v72L.x = dx * p.ca + dy * p.sa, y = v72L.y = dy * p.ca - dx * p.sa, r = p.r, q = p.r2;
  if (p.kind === 'oval') { const k = v72H(x / r, y / q); return k < 1e-4 ? -q : k * (k - 1) / v72H(x / r / r, y / q / q); }
  if (p.kind === 'rect') { const a = Math.abs(x) - r, b = Math.abs(y) - q; return a > 0 && b > 0 ? v72H(a, b) : Math.max(a, b); }
  if (p.kind === 'half') return Math.max(v72H(x, y + r * .42) - r, -(y + r * .42));
  return Math.max(v72H(x + r * .45, y + r * .45) - r, -(x + r * .45), -(y + r * .45));      // 四分円
}
// 水の深さ。段のあるプールは、x の負の側から 1 段ずつ深くなる。s：ふちからの距離（負）
function v72Dep(p, s) {
  if (!p.step) return p.dep; const e = v72L.x + (p.kind === 'quarter' ? p.r * .45 : p.kind === 'half' ? p.r * .92 : p.r); return e > 1.6 ? p.dep : Math.min(p.dep, (Math.floor(Math.max(0, e) / .2) + 1) * .1);
}
const v72PoolAt = (w, X, Y) => { const y = Math.floor(Y); if (y < 0 || y >= L72.Y) return null; const k = w.site[y * L72.P + Math.floor(v72M(X))]; return k ? w.pools[k - 1] : null; };

// 歩く高さ。swim：深い水では、浮いている高さ
function v72Ground(w, X, Y) {
  const p = v72PoolAt(w, X, Y); if (p) { const s = v72Sdf(p, X, Y); if (s < 0) return p.z - L72.SURF - Math.min(L72.SWIM, v72Dep(p, s)); if (s < L72.DECK) return p.z; }
  const z = v72Read(w.G, X, Y); return Math.max(z, -L72.SWIM);
}
const v72Depth = (w, X, Y) => { const p = v72PoolAt(w, X, Y); if (!p) return 0; const s = v72Sdf(p, X, Y); return s < 0 ? v72Dep(p, s) : 0; };

function buildLevel72(seed) {
  const { P, Y: YN, C, NX, NY, SUN } = L72, R = mulberry32((seed ^ 0x72DA7) >>> 0), rr = (a, b) => a + R() * (b - a), G = new Float32Array(NX * NY);
  const w = { name: 'level72', open: true, field: true, daydream: true, noCeil: true, wrapP: P, wrapQ: 1, offY: 0, MW: P * 3, MH: YN, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .012, eye: L72.EYE, fog: [214, 190, 222], tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, boxes: [], sprites: [], sampleFn: () => .95, t: 0, G, pools: [], site: new Uint8Array(P * YN), meshes: [], cards: [], solids: [], clouds: [], lens: [], feet: 0, windT: 0, weather: { wind: .3 } };
  // ---- 高さ：ゆるい波 + 丸い丘の重なり + 北の山 ----
  const wave = Array.from({ length: 6 }, (_, k) => [1 + (R() * (k < 3 ? 3 : 7) | 0), rr(.02, .05) * (k < 3 ? 1 : 2.4), R() * 6.28, R() * 6.28, [.9, .7, .55, .25, .2, .16][k]]), domes = [];
  for (let k = 0; k < 150; k++) { const y = 6 + R() * 176, m = Math.max(0, 1 - y / 72), r = rr(6, 13) + m * 7; domes.push([R() * P, y, r, rr(.7, 2.5) + m * rr(1.5, 7)]); }
  for (let j = 0; j < NY; j++) { const y = j / C, up = v72S(76, 4, y), dn = v72S(178, 214, y); for (let i = 0; i < NX; i++) { let z = 2.6; for (const [a, b, p, q, k] of wave) z += Math.sin(i / NX * 6.2831853 * a + p) * Math.sin(y * b * 3 + q) * k; G[j * NX + i] = z * (1 - dn) + up * up * 13 + dn * .75; } }
  for (const [dx, dy, r, h] of domes) for (let j = Math.max(0, Math.ceil((dy - r) * C)); j <= Math.min(NY - 1, (dy + r) * C); j++) for (let i = Math.ceil((dx - r) * C); i <= (dx + r) * C; i++) { const u = (i / C - dx) / r, v = (j / C - dy) / r, e = 1 - u * u - v * v; if (e > 0) { const k = 1 - v72S(176, 204, j / C); G[j * NX + ((i % NX) + NX) % NX] += h * e * e * k; } }
  // ---- 海岸：背の高い草の砂丘 → 潮の引いた砂浜（浅い水の筋が残る）→ 海 ----
  for (let j = Math.floor(186 * C); j < NY; j++) { const y = j / C; for (let i = 0; i < NX; i++) {
    const a = i / NX * 6.2831853, edge = 210 + Math.sin(a * 2 + wave[0][2]) * 4 + Math.sin(a * 5 + wave[1][2]) * 2, n = Math.sin(a * 7 + y * .5 + wave[2][2]) * Math.sin(a * 3 - y * .34 + wave[3][2]), dune = (Math.sin(a * 13 + y * .3) * .3 + Math.sin(a * 21 - y * .55) * .2) * v72S(188, 198, y) + .55, sand = .1 + n * .13 - Math.max(0, y - L72.SEA) * .085, k = v72S(edge - 3, edge + 3, y), h = G[j * NX + i] + (dune - .25) * v72S(186, 200, y); G[j * NX + i] = h * (1 - k) + sand * k;
  } }
  w.shore = i => { const a = i / P * 6.2831853; return 210 + Math.sin(a * 2 + wave[0][2]) * 4 + Math.sin(a * 5 + wave[1][2]) * 2; };
  // ---- 置く所を選ぶ：互いに離し、まわりを平らにならす ----
  const spots = [], far = (x, y, d) => spots.every(q => Math.hypot(v72W(q.x - x), q.y - y) > d + q.d), flat = (x, y, r, soft) => {
    const z = v72Read(G, x, y); for (let j = Math.max(0, Math.floor((y - r - soft) * C)); j <= Math.min(NY - 1, (y + r + soft) * C); j++) for (let i = Math.floor((x - r - soft) * C); i <= (x + r + soft) * C; i++) { const d = Math.hypot(i / C - x, j / C - y), k = 1 - v72S(r, r + soft, d); if (k > 0) { const o = j * NX + ((i % NX) + NX) % NX; G[o] += (z - G[o]) * k; } } return z;
  };
  const site = (x, y, r, soft) => { spots.push({ x, y, d: r + soft * .5 }); return flat(x, y, r, soft); };
  const pool = (x, y, kind, r, r2, dep, o = {}) => { const a = o.a ?? R() * 6.283, p = { x, y, a, ca: Math.cos(a), sa: Math.sin(a), kind, r, r2, dep, step: 0, lad: false, ...o }, R1 = Math.max(r, r2) + L72.DECK; p.R = R1; p.z = site(x, y, R1 + .8, 5); w.pools.push(p); return p; };
  // 最初に立つ、丘のふもとの丸いプール（はしご付き）
  const p0 = pool(R() * P, 128, 'oval', 3.6, 2.7, .75, { a: 0, lad: true }); w.first = p0;
  // 現代的な庭園
  let gx = 0, gy = 0; for (let k = 0; k < 400; k++) { gx = v72M(p0.x + (R() < .5 ? -1 : 1) * rr(34, 62)); gy = rr(96, 158); if (far(gx, gy, 14)) break; } const gz = site(gx, gy, 6.6, 6);
  // いろいろな形のプール。[形, 半径, 短いほう, 深さ, 段, はしご]
  const KIND = [['rect', 2.6, 1.7, .5, 0, true], ['oval', 2.3, 2.3, .22, 1, false], ['half', 3, 3, .3, 1, false], ['quarter', 3.6, 3.6, 1.6, 0, true], ['rect', 4.2, 2.2, 3.4, 0, false], ['oval', 4, 2.4, 12, 0, true], ['rect', 1.8, 1.8, .24, 0, false], ['half', 3.8, 3.8, 1.2, 0, true], ['oval', 2, 1.5, .2, 0, false], ['rect', 3, 1.4, .3, 1, false], ['quarter', 3, 3, .22, 1, false], ['oval', 5, 3.2, 22, 0, false], ['rect', 2.2, 2.2, .7, 0, true], ['half', 2.6, 2.6, .2, 1, false]];
  for (let n = 0; n < 26; n++) { const [kind, r, r2, dep, step, lad] = KIND[n % KIND.length]; for (let k = 0; k < 160; k++) { const x = R() * P, y = rr(78, 180); if (!far(x, y, Math.max(r, r2) + 6)) continue; pool(x, y, kind, r * rr(.85, 1.1), r2 * rr(.85, 1.1), dep, { step, lad }); break; } }
  w.pools.forEach((p, k) => { p.id = k; const c = Math.ceil(p.R + 1); for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) { const y = Math.floor(p.y) + j; if (y >= 0 && y < YN) w.site[y * P + ((Math.floor(p.x) + i) % P + P) % P] = k + 1; } });
  w.top = G.reduce((a, b) => Math.max(a, b)) + .4;
  // ---- 日なたと、くぼみの暗さを焼き込む ----
  const SH = w.SH = new Float32Array(NX * NY), AO = w.AO = new Float32Array(NX * NY), L = Math.hypot(...SUN), S = SUN.map(v => v / L), sl = Math.hypot(S[0], S[1]), sx = S[0] / sl, sy = S[1] / sl, tz = S[2] / sl;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const o = j * NX + i, z = G[o], a = G[j * NX + (i + 1) % NX], b = G[j * NX + (i + NX - 1) % NX], c = G[Math.min(NY - 1, j + 1) * NX + i], d = G[Math.max(0, j - 1) * NX + i], nx = (b - a) * C / 2, ny = (d - c) * C / 2, l = Math.hypot(nx, ny, 1); let v = Math.max(0, (nx * S[0] + ny * S[1] + S[2]) / l), vis = 1;
    for (let t = .7; t < 17; t *= 1.32) { const h = v72Read(G, i / C + sx * t, j / C + sy * t) - z - t * tz; if (h > 0) vis = Math.min(vis, 1 - h * 1.7 / Math.sqrt(t)); } SH[o] = v * Math.max(0, vis);
    let q = 0; for (const [x, y] of [[4, 0], [-4, 0], [0, 4], [0, -4], [9, 9], [-9, 9], [9, -9], [-9, -9]]) q += Math.max(0, v72Read(G, (i + x) / C, (j + y) / C) - z) / Math.hypot(x, y) * C; AO[o] = Math.max(.45, 1 - q * .3);
  }
  // ---- 立体の物 ----
  w.lit = (x, y, z, nx, ny, nz) => { const d = Math.max(0, nx * S[0] + ny * S[1] + nz * S[2]) * .62 * Math.min(1, v72Read(SH, x, y) * 1.5 + .15), a = .8 + .16 * nz; l9Out[0] = a + d; l9Out[1] = a + d * .97; l9Out[2] = a * 1.04 + d * .92; };
  for (const p of w.pools) if (p.lad) v72Ladder(w, p);
  v72Garden(w, gx, gy, gz); v72Things(w, R, far);
  // ---- 低木・花・海岸の草むら ----
  for (let n = 0; n < 620; n++) { const x = R() * P, y = 30 + R() * 156; const c = Math.sin(x / P * 6.2831853 * 5) * Math.sin(y * .11) + R() * .9; if (c < .35 || !far(x, y, -1.5)) continue; w.cards.push({ x, y, z: v72Read(G, x, y) - .04, t: R() < .3 ? 1 : 0, h: rr(.22, .62), f: R() < .5, wd: 1.35 }); }
  for (const [x, y, d] of [[p0.x, p0.y, 9], ...Array.from({ length: 26 }, () => [R() * P, rr(84, 176), rr(2, 5)])]) for (let k = 0; k < 26; k++) { const a = R() * 6.28, q = d * (.6 + R() * .6), X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; if (v72PoolAt(w, X, Y) && v72Sdf(v72PoolAt(w, X, Y), X, Y) < L72.DECK + .2) continue; w.cards.push({ x: v72M(X), y: Y, z: v72Read(G, X, Y) - .02, t: R() < .75 ? 3 : 4, h: rr(.13, .2), f: R() < .5, wd: 1 }); }
  w.cells = new Map(); for (const c of w.cards) { const k = (c.y >> 2) * 48 + (c.x >> 2); if (!w.cells.has(k)) w.cells.set(k, []); w.cells.get(k).push(c); }
  // ---- 地面すれすれを流れる雲・宙に浮く透明な円 ----
  for (let k = 0; k < 15; k++) { const n = 9 + (R() * 7 | 0), wd = rr(1.3, 3); w.clouds.push({ x: R() * P, y: 20 + R() * 165, h: k < 8 ? rr(.35, 1.3) : rr(1.6, 6), v: rr(.1, .26), s: R() * 9, wd, puff: Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1, e = Math.sqrt(1 - u * u * .8); return [u * wd, (R() - .5) * wd * .5, (R() - .25) * .55 * e, rr(.34, .62) * (.5 + e * .6)]; }) }); }
  for (let k = 0; k < 5; k++) { const x = k ? R() * P : p0.x + 11, y = k ? rr(84, 172) : p0.y - 15; w.lens.push({ x: v72M(x), y, z: v72Read(G, x, y) + rr(1.1, 1.8), r: rr(.8, 1.35) }); }
  // ---- 着く場所：プールの南、水ごしに丘が見える所 ----
  w.spawn = { x: P + p0.x - .4, y: p0.y + 4.6, a: -Math.PI / 2 }; w.exits = [w.garden.soil]; return w;
}

// ---------- 部品 ----------
let v72TexC = null;
function v72Tex() {
  if (v72TexC) return v72TexC; const n = makeFbm(8), n2 = makeFbm(32), q = (f) => withMip(makeTex(f));
  const T = v72TexC = {
    plaster: q((x, y) => { const v = 226 + n(x, y) * 2.5 + (rnd() - .5) * 6; return [v, v - 2, v - 9]; }), steel: q((x, y) => { const v = 206 + (n2(x, y) - .5) * 22; return [v, v + 2, v + 6]; }),
    stone: q((x, y) => { const v = 208 + (n(x, y) - .5) * 26 + (rnd() - .5) * 8; return [v, v - 3, v - 8]; }), cloth: q((x, y) => { const v = 216 + (x % 4 < 1 ? -6 : 0) + (rnd() - .5) * 6; return [v, v - 2, v - 8]; }),
    wood: q((x, y) => { const v = 150 + n2(x * .4, y * 3) * 40 + (rnd() - .5) * 8; return [v, v * .8, v * .58]; }), canvas: q((x, y) => { const v = 118 + ((x + y) & 1) * 8 + n(x, y) * 14; return [v * .82, v * .92, v * .66]; }), white: q(() => [240, 238, 230]),
    paper: withMip(canvasTex(makeTex(() => { const v = 232 + (rnd() - .5) * 8; return [v, v - 6, v - 22]; }), g => { g.fillStyle = '#4a4650'; for (let k = 0; k < 9; k++) g.fillRect(16, 22 + k * 10, 70 + (k * 37 % 28), 2); })),
  };
  return T;
}
const v72Kit = (w, x, y, a) => l10Kit({ x, y, c: Math.cos(a), s: Math.sin(a) }, w.lit);
const v72Mesh = (w, B, x, y, r, far) => { const m = { x: v72M(x), y, r, far, q: B.Q }; const s = m.x - x; if (s) for (const q of B.Q) for (let k = 0; k < 12; k += 3) q.P[k] += s; w.meshes.push(m); return m; };
const v72Use = (w, x, y, use, o = {}) => { for (let k = 0; k < 3; k++) w.sprites.push({ x: v72M(x) + k * L72.P, y, use, hidden: true, r: 0, ...o }); };

// 曲がった手すりの、はしご。水の中へ下りている
function v72Ladder(w, p) {
  const T = v72Tex(), z = p.z, tryA = p.kind === 'rect' ? [Math.PI / 2, 0] : p.kind === 'oval' ? [-.7, .6] : [1.1, .8]; let r = 0; const a = p.a + tryA[0]; while (v72Sdf(p, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r) < 0 && r < 9) r += .02;
  p.lx = v72M(p.x + Math.cos(a) * r); p.ly = p.y + Math.sin(a) * r; p.la = a; const B = v72Kit(w, p.lx, p.ly, a);
  for (const s of [-.1, .1]) { const c = [[.2, z], [.2, z + .2], [.17, z + .27], [.1, z + .31], [.02, z + .29], [-.045, z + .22], [-.06, z + .12], [-.06, z - L72.SURF - .02]]; for (let k = 0; k + 1 < c.length; k++) B.bar([c[k][0], s, c[k][1]], [c[k + 1][0], s, c[k + 1][1]], .0095, T.steel); }
  B.bar([-.06, -.1, z - .045], [-.06, .1, z - .045], .011, T.steel); v72Mesh(w, B, p.lx, p.ly, .5, 40);
}

// 現代的な庭園：白い部屋の床一面に、草と花。奥の丸い出入り口から、光が差しこむ
function v72Garden(w, x, y, z) {
  const T = v72Tex(), B = v72Kit(w, x, y, 0), H = 1.45, X = 4, Y = 3.4, t = .16, S = w.solids, W0 = { step: 1.2 }, inn = (px, py, pz, nx, ny, nz) => { const e = Math.hypot(px - x - X, py - y + 1.4), v = .74 + .5 / (1 + e * e * .1) + (nz < -.5 ? -.07 : 0) + nx * .05; l9Out[0] = v; l9Out[1] = v * .985; l9Out[2] = v * .93; }, I = l10Kit({ x, y, c: 1, s: 0 }, inn), solid = (a, b, c, d) => S.push([x + a, y + b, x + c, y + d]);
  // 南に大きな入口。壁は、外と中を別の明るさで
  const D = [{ a: -1.7, w: 1.3, z0: z - 1, z1: z + 1.02 }], z0 = z - .4, z1 = z + H;
  I.wall(false, -Y, -X, X, z0, z1, [0, 1, 0], T.plaster, W0); I.wall(false, Y, -X, X, z0, z1, [0, -1, 0], T.plaster, { ...W0, holes: D }); I.wall(true, -X, -Y, Y, z0, z1, [1, 0, 0], T.plaster, W0); I.wall(true, X, -Y, Y, z0, z1, [-1, 0, 0], T.plaster, W0);
  B.wall(false, -Y - t, -X - t, X + t, z0, z1 + .1, [0, -1, 0], T.plaster, W0); B.wall(false, Y + t, -X - t, X + t, z0, z1 + .1, [0, 1, 0], T.plaster, { ...W0, holes: D }); B.wall(true, -X - t, -Y - t, Y + t, z0, z1 + .1, [-1, 0, 0], T.plaster, W0); B.wall(true, X + t, -Y - t, Y + t, z0, z1 + .1, [1, 0, 0], T.plaster, W0);
  B.flat(-X - t, -Y - t, X + t, Y + t, z1 + .1, 1, T.plaster); for (let i = -4; i < 4; i++) for (let j = 0; j < 4; j++) I.flat(i, -Y + j * 1.7, i + 1, -Y + (j + 1) * 1.7, z1, -1, T.plaster);
  for (const e of [-2.35, -1.05]) B.quad([[e, Y, z + 1.02], [e, Y + t, z + 1.02], [e, Y + t, z0], [e, Y, z0]], [0, 0, .2, 0, .2, 1, 0, 1], [e < -1.7 ? 1 : -1, 0, 0], T.plaster, { two: true }); B.quad([[-2.35, Y, z + 1.02], [-1.05, Y, z + 1.02], [-1.05, Y + t, z + 1.02], [-2.35, Y + t, z + 1.02]], [0, 0, 1, 0, 1, .2, 0, .2], [0, 0, -1], T.plaster, { two: true });
  solid(-X - t, -Y - t, X + t, -Y); solid(-X - t, -Y, -X, Y + t); solid(X, -Y, X + t, Y + t); solid(-X, Y, -2.35, Y + t); solid(-1.05, Y, X, Y + t);
  // 柱・張り出した壁・カーテン
  I.cyl(-1.9, -.2, z + H / 2 - .1, 'z', .15, H / 2 + .1, T.plaster, T.plaster, 20); solid(-2.05, -.35, -1.75, -.05); I.box(.4, -Y, .62, -1.7, z0, z1, T.plaster); solid(.4, -Y, .62, -1.7); I.box(.62, -Y, X, -Y + .5, z + 1.24, z1, T.plaster);
  for (let k = 0; k < 46; k++) { const f = u => -Y + .34 + Math.sin(u * 1.35) * .05 + Math.sin(u * .5) * .02, a = .64 + k * .033, b = a + .033, n = -(f(k + 1) - f(k)) / .033, l = Math.hypot(n, 1), s = .9 + n * .09; I.quad([[a, f(k), z + 1.25], [b, f(k + 1), z + 1.25], [b, f(k + 1), z + .02], [a, f(k), z + .02]], [k * .1, 0, k * .1 + .1, 0, k * .1 + .1, 1.2, k * .1, 1.2], [n / l, 1 / l, 0], T.cloth, { emit: [s * 1.14, s * 1.12, s * 1.03], two: true }); }
  // 光る出入り口（東の壁の、丸い上端）
  const A = -1.4, G = [1.9, 1.86, 1.66], em = { emit: G, two: true }, XX = X - .012; I.quad([[XX, A - .3, z + .62], [XX, A + .3, z + .62], [XX, A + .3, z0], [XX, A - .3, z0]], [0, 0, 1, 0, 1, 1, 0, 1], [-1, 0, 0], T.white, em); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI, b = (k + 1) / 8 * Math.PI, f = q => [XX, A - Math.cos(q) * .3, z + .62 + Math.sin(q) * .3]; I.quad([[XX, A, z + .62], f(a), f(b), f(b)], [0, 0, 1, 0, 1, 1, 1, 1], [-1, 0, 0], T.white, em); }
  B.Q.push(...I.Q); v72Mesh(w, B, x, y, 6, 95);
  const R = mulberry32(w.seed + 5); for (let k = 0; k < 430; k++) { const a = -X + .1 + R() * (X * 2 - .2), b = -Y + .1 + R() * (Y * 2 + .5), d = Math.hypot(a - X, b - A), sun = Math.exp(-(((b - A) + (a - X) * .22) ** 2) * 1.6) * .75, q = R(); if (Math.hypot(a + 1.9, b + .2) < .22) continue; w.cards.push({ x: v72M(x + a), y: y + b, z: z - .015, t: q < .46 ? 3 : q < .84 ? 2 : 4, h: q < .46 ? .15 + R() * .1 : .12 + R() * .08, f: R() < .5, wd: 1, k: .72 + sun + .3 / (1 + d * d), gd: 1 }); }
  w.garden = { x: v72M(x), y, z, X, Y, arch: { x: v72M(x + X), y: y + A }, soil: { x: v72M(x + X - .75), y: y + A }, door: { x: v72M(x - 1.7), y: y + Y + 1 } }; v72Use(w, x + X - .55, y + A, 'v72soil');
  // 影の落ちる芝：部屋の床は、差しこむ光の筋だけが明るい
  for (let j = Math.floor((y - Y) * L72.C); j <= (y + Y) * L72.C; j++) for (let i = Math.floor((x - X) * L72.C); i <= (x + X) * L72.C; i++) { const a = i / L72.C - x, b = j / L72.C - y, o = j * L72.NX + ((i % L72.NX) + L72.NX) % L72.NX; w.SH[o] = Math.exp(-(((b - A) + (a - X) * .22) ** 2) * 1.6) * .8 + .2; w.AO[o] = .95; }
  // 庭の外の彫刻：白い輪を、3 つ重ねたもの
  const px = x + 1.6, py = y + Y + 2.9, pz = v72Read(w.G, px, py), K = v72Kit(w, px, py, .5); K.box(-.24, -.24, .24, .24, pz - .1, pz + .22, T.stone); for (const [r, h, o] of [[.42, .66, 0], [.27, 1.08, .9], [.16, 1.42, 1.9]]) for (let k = 0; k < 18; k++) { const f = q => [Math.cos(q) * r * Math.cos(o), Math.cos(q) * r * Math.sin(o), pz + h + Math.sin(q) * r]; K.bar(f(k / 18 * 6.2832), f((k + 1) / 18 * 6.2832), .045, T.stone); }
  v72Mesh(w, K, px, py, 1.2, 60); solid(1.32, Y + 2.62, 1.88, Y + 3.18); w.statue = { x: v72M(px), y: py, z: pz }; v72Use(w, px + .75, py + .7, 'v72shade');
  // 彫刻の影
  for (let j = Math.floor((py - 1) * L72.C); j < (py + 3) * L72.C; j++) for (let i = Math.floor((px - 1) * L72.C); i < (px + 3) * L72.C; i++) { const a = i / L72.C - px, b = j / L72.C - py, u = (a * .746 + b * .666), v = (a * .666 - b * .746), o = j * L72.NX + ((i % L72.NX) + L72.NX) % L72.NX; if (u > 0 && u < 1.9 && Math.abs(v) < .4) w.SH[o] *= .3; }
}

// 人が置いていった物：プールわきの腰かけと紙、海岸の調査班の荷物
function v72Things(w, R, far) {
  const T = v72Tex(), p = w.first, x = p.x + 2.2, y = p.y + 3, z = p.z, B = v72Kit(w, x, y, .4);
  B.cyl(0, 0, z + .145, 'z', .11, .012, T.wood, T.wood, 14); for (let k = 0; k < 3; k++) { const a = k * 2.094; B.bar([Math.cos(a) * .07, Math.sin(a) * .07, z + .135], [Math.cos(a) * .1, Math.sin(a) * .1, z], .009, T.wood); } B.quad([[-.05, -.065, z + .16], [.05, -.065, z + .16], [.05, .065, z + .162], [-.05, .065, z + .162]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, 1], T.paper); v72Mesh(w, B, x, y, .4, 22); v72Use(w, x, y, 'v72note'); w.solids.push([x - .1, y - .1, x + .1, y + .1]);
  const cx = p.x + (R() < .5 ? -1 : 1) * (18 + R() * 20), cy = w.shore(v72M(cx)) - 6.5, cz = v72Read(w.G, cx, cy), K = v72Kit(w, cx, cy, R() * 6.28);
  const roof = [[-.5, 0, cz + .52], [.5, 0, cz + .52]]; for (const s of [-1, 1]) K.quad([roof[0], roof[1], [.5, s * .42, cz - .02], [-.5, s * .42, cz - .02]], [0, 0, 2, 0, 2, 1.4, 0, 1.4], [0, s * .78, .62], T.canvas, { two: true }); for (const e of [-.5, .5]) K.bar([e, 0, cz - .05], [e, 0, cz + .54], .012, T.steel);
  K.box(.68, -.1, .94, .12, cz - .02, cz + .16, T.wood); K.quad([[.74, -.06, cz + .163], [.88, -.06, cz + .163], [.88, .07, cz + .163], [.74, .07, cz + .163]], [0, 0, .999, 0, .999, .999, 0, .999], [0, 0, 1], T.paper); K.bar([1.2, .3, cz - .1], [1.2, .3, cz + .95], .011, T.steel); K.quad([[1.21, .3, cz + .93], [1.56, .36, cz + .88], [1.54, .33, cz + .7], [1.21, .3, cz + .72]], [0, 0, 1, 0, 1, .6, 0, .6], [0, 1, 0], T.canvas, { two: true, col: [330, 150, 90] });
  v72Mesh(w, K, cx, cy, 1.7, 60); const q = K.wp(.81, .01); w.camp = { x: v72M(cx), y: cy }; v72Use(w, q[0], q[1], 'v72camp'); w.solids.push([q[0] - .13, q[1] - .13, q[0] + .13, q[1] + .13]);
}
