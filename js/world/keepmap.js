// ---------- Level 28（Stormstone Keep：嵐が石砦）の地形 ----------
// ・256 マス四方の谷。中央の丘（K28.TOP の高さ）の上に、廃墟の砦がある。まわりは青い森、その外は嵐が石の黒い地面と、信じられないほど高く狭い山
// ・地面は高さの地図（w.hm、0.5 マスごと）。描くのは render/keep.js。砦は丘の上の座標（中心 K28.C、南＝y が増える方）で組み立てる
// ・w.stage：物語の進み具合で変わる物（花・壁の刻み・石碑）を k28Dress が置き直す
const K28 = { C: 128, N: 512, TOP: 7, FLAT: 15.5, SAFE: 74, EYE: .53 };
const k28Noise = (x, y) => Math.sin(x * .21 + Math.sin(y * .13) * 1.7) * Math.cos(y * .19 + Math.sin(x * .11) * 1.4);
// 丘の下から城門までの道
const K28_PATH = [[128, 181], [121, 172], [116, 163], [122, 154], [131, 148], [128, 139], [128, 128]];
function k28PathD(x, y) { let d = 99; for (let i = 0; i + 1 < K28_PATH.length; i++) { const [a, b] = K28_PATH[i], [c, e] = K28_PATH[i + 1], vx = c - a, vy = e - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(x - a - vx * t, y - b - vy * t)); } return d; }

// 砦の中の段（丘の上からの高さ）：西の城壁の見張り台と、そこへ上る石段
const K28_RAMP = { x0: -10.7, x1: -9.3, y0: -3.6, y1: 1.2, z: 1.35 }, K28_DECK = { x0: -10.7, x1: -9.3, y0: -9.4, y1: -3.6 };
function k28Plat(x, y) {
  const X = x - K28.C, Y = y - K28.C, r = K28_RAMP, d = K28_DECK;
  if (X >= d.x0 && X <= d.x1 && Y >= d.y0 && Y < d.y1) return r.z; if (X >= r.x0 && X <= r.x1 && Y >= r.y0 && Y <= r.y1) return r.z * (1 - (Y - r.y0) / (r.y1 - r.y0)); return 0;
}
function k28H(w, x, y) { const u = Math.max(0, Math.min(K28.N - 1.01, x * 2)), v = Math.max(0, Math.min(K28.N - 1.01, y * 2)), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * K28.N + i, m = w.hm; return (m[k] * (1 - p) + m[k + 1] * p) * (1 - q) + (m[k + K28.N] * (1 - p) + m[k + K28.N + 1] * p) * q; }
const k28Ground = (w, x, y) => k28H(w, x, y) + k28Plat(x, y);

// 光：空の、見えない光源が真上から照らす。砦の中は、窓の藍色と、置き去りのランタンの灯り
const K28_LAMP = [1.6, -5.4, .42];
const k28In = (X, Y) => X > -4.5 && X < 4.5 && Y > -9.5 && Y < -2.5;
function k28Light(x, y, z, nx, ny, nz) {
  const X = x - K28.C, Y = y - K28.C;
  if (k28In(X, Y) && z < 2.05) {
    const a = .38 + .07 * nz; let r = a * .8, g = a * .95, b = a * 1.4; const dx = K28_LAMP[0] - X, dy = K28_LAMP[1] - Y, dz = K28_LAMP[2] + .25 - z, d = Math.hypot(dx, dy, dz) + .12, k = (.35 + .65 * Math.max(0, (dx * nx + dy * ny + dz * nz) / d)) * 2.1 / (1 + d * d * .19); r += k * 1.12; g += k * .86; b += k * .5;
    for (const [wx, wy] of [[-4.4, -6], [4.4, -6], [0, -2.5]]) { const e = Math.hypot(wx - X, wy - Y) + .4, q = .3 / (1 + e * e * .5); r += q * .7; g += q * .95; b += q * 1.6; } l9Out[0] = r; l9Out[1] = g; l9Out[2] = b; return;
  }
  const s = .85 + .6 * Math.max(0, nz) + .1 * (nx * .6 - ny * .5) - .1 * Math.max(0, -nz); l9Out[0] = s * .82; l9Out[1] = s * .98; l9Out[2] = s * 1.42;
}

function buildLevel28(seed) {
  const R = mulberry32(seed), { C, N, TOP, FLAT, SAFE } = K28, hm = new Float32Array(N * N), kd = new Uint8Array(N * N), cr = new Float32Array(N * N), cg = new Float32Array(N * N), cb = new Float32Array(N * N), sm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  // ---- 高く狭い山 ----
  const peaks = []; for (let k = 0; k < 46; k++) { const a = (k + R() * .8) / 46 * 6.2832, r = 90 + R() * 30, h = 26 + R() * 44; peaks.push([C + Math.cos(a) * r, C + Math.sin(a) * r, h, 5.5 + R() * 5]); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / 2, y = j / 2, r = Math.hypot(x - C, y - C), k = j * N + i, pd = r < 62 && y > 124 ? k28PathD(x, y) : 99;
    let h = TOP * Math.pow(1 - Math.max(0, Math.min(1, (r - FLAT) / 33)), 1.5) + (r > FLAT ? sm((r - FLAT - 5) / 18) * k28Noise(x, y) * .62 * (pd < 3 ? .3 + pd * .23 : 1) : 0), kind = 0;
    if (r < 13) kind = 2; if (pd < 1.05 + .3 * Math.sin(x * 2 + y)) kind = r < 13 ? 2 : 1;
    if (r > SAFE - 1.5 + 1.6 * k28Noise(x * 3, y * 3)) { kind = 3; h += Math.max(0, l9Hash(i, j) - .55) * .5; }
    if (r > SAFE + 4) { let m = 0; for (const p of peaks) { const d = Math.hypot(x - p[0], y - p[1]) / p[3]; if (d < 1.6) m = Math.max(m, p[2] * Math.pow(Math.max(0, 1 - d / 1.6), 1.7) * (1 + .1 * Math.sin(Math.atan2(y - p[1], x - p[0]) * 5 + p[2]))); } h += m + sm((r - 112) / 10) * 24 + (r > SAFE + 6 ? l9Hash(i, j, 3) * Math.min(2.2, m * .1) : 0); }
    hm[k] = h; kd[k] = kind;
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {                    // 傾きの陰と、色
    const k = j * N + i, e = hm[j * N + Math.min(N - 1, i + 1)] - hm[j * N + Math.max(0, i - 1)], s = hm[Math.min(N - 1, j + 1) * N + i] - hm[Math.max(0, j - 1) * N + i], nz = 1 / Math.hypot(e, s, 1), l = (.26 + .5 * nz + .16 * nz * (-e * .6 + s * .5)) * (.94 + .05 * k28Noise(i * .13, j * .17) + l9Hash(i, j, 9) * .12), c = [[.4, .62, 1.1], [.74, .82, 1.14], [.78, .86, 1.16], [.5, .56, .8]][kd[k]];
    cr[k] = c[0] * l; cg[k] = c[1] * l; cb[k] = c[2] * l;
  }
  const w = { name: 'level28', open: true, keep: true, MW: 256, MH: 256, map: new Uint8Array(0), nmask: new Uint8Array(1), LR: 1, fogK: .011, eye: K28.EYE, fog: [96, 122, 204], sprites: [], boxes: null, tex: {}, floor: new Uint8Array(0), floorVar: new Uint8Array(0), seed, hm, kd, cr, cg, cb, trees: [], items: [], dress: [], cards: [], solids: [], t: 0, storm: 0, flash: 0, bolts: [], rain: 0, stage: 0, spawn: { x: 128, y: 180, a: -Math.PI / 2 } };
  w.sampleFn = () => .5; w.groundZ = (x, y) => k28Ground(w, x, y); w.blockFn = (x, y) => k28Blocked(w, x, y);
  // ---- 森 ----
  for (let t = 0; t < 2600 && w.trees.length < 620; t++) { const a = R() * 6.2832, r = 21 + Math.sqrt(R()) * 53, x = C + Math.cos(a) * r, y = C + Math.sin(a) * r, dens = r < 34 ? .3 : 1; if (R() > dens || r > SAFE - 3 || k28PathD(x, y) < 2.3 || Math.hypot(x - 128, y - 180) < 3.5 || y > 140 && y < 180 && Math.abs(x - 128) < 1.5 + (180 - y) * .36) continue; if (w.trees.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < 3.2)) continue; const j = (R() * 6) | 0, h = (j > 2 ? 3 : 2.3) + R() * 1.6; w.trees.push({ x, y, z: k28H(w, x, y) - .06, h, wd: h * .66, j, f: R() < .5 ? 1 : 0, k: .72 + R() * .4, r: .09 + h * .018 }); }
  k28Castle(w, R); k28Dress(w); return w;
}

// 当たり判定。段差（見張り台の縁）は、足もとの高さの差で止める
function k28Blocked(w, x, y) {
  const X = x - K28.C, Y = y - K28.C, r = .17, d = Math.hypot(X, Y);
  if (d > 86) return true;
  if (d < 17) {
    if (Math.abs(k28Plat(x, y) - k28Plat(cam.x, cam.y)) > .22) return true;
    for (const s of w.solids) if (X > s[0] - r && X < s[2] + r && Y > s[1] - r && Y < s[3] + r) return true; for (const s of w.dressSolid) if (X > s[0] - r && X < s[2] + r && Y > s[1] - r && Y < s[3] + r) return true;
    const k = w.knight; if (k && !k.hidden && Math.hypot(k.x - x, k.y - y) < .34 && Math.hypot(k.x - x, k.y - y) < Math.hypot(k.x - cam.x, k.y - cam.y)) return true; return false;
  }
  for (const t of w.trees) { const a = t.x - x, b = t.y - y, q = t.r + r; if (a * a + b * b < q * q) return true; } return false;
}

// ================= 砦 =================
function k28Castle(w, R) {
  const T = K28T, C = K28.C, S = w.solids, H = 11, TW = .45;
  const item = (x, y, r, f) => { const B = l10Kit({ x: C, y: C, c: 1, s: 0 }, k28Light); f(B); w.items.push({ x: C + x, y: C + y, r, z: K28.TOP, q: B.Q }); };
  // ---- 城壁：2 マスごとに、高さの違う崩れた壁。南の真ん中は門 ----
  const seg = (x0, y0, x1, y1, h, low) => item((x0 + x1) / 2, (y0 + y1) / 2, 1.7, B => {
    const tx = R() < .4 ? T.moss : T.stone; B.box(x0, y0, x1, y1, 0, h, tx, { step: 1 }); S.push([x0, y0, x1, y1]);
    if (low) B.box(x0 - .04, y0, x1 + .04, y1, h, h + .05, T.flag); else if (h > 1.5) { const hz = x1 - x0 > y1 - y0, n = 3; for (let k = 0; k < n; k++) if (R() < .82) { const a = (k + .15) / n, b = (k + .7) / n; if (hz) B.box(x0 + (x1 - x0) * a, y0, x0 + (x1 - x0) * b, y1, h, h + .22, T.stone); else B.box(x0, y0 + (y1 - y0) * a, x1, y0 + (y1 - y0) * b, h, h + .22, T.stone); } }
    else for (let k = 0; k < 3; k++) { const a = x0 + R() * (x1 - x0) + (x1 - x0 < 1 ? (R() - .5) * 1.6 : 0), b = y0 + R() * (y1 - y0) + (y1 - y0 < 1 ? (R() - .5) * 1.6 : 0), s = .1 + R() * .12; B.box(a - s, b - s, a + s, b + s, 0, s * 1.5, T.stone); }
  });
  const east = [1.75, 1.2, .5, .35, .7, 1.4, 1.75, 1.75, 1.1, .8, 1.6];
  for (let k = 0; k < 11; k++) { const a = -11 + k * 2; seg(a, -H - TW, a + 2, -H, 1.75); seg(H, a, H + TW, a + 2, east[k]); seg(-H - TW, a, -H, a + 2, k > 0 && k < 4 ? 1.55 : 1.75, k > 0 && k < 4); if (k !== 5) seg(a, H, a + 2, H + TW, k === 8 ? .9 : 1.75); }
  // 門：両脇の柱と、上に渡した石
  item(0, H + .2, 2, B => { for (const s of [-1, 1]) { B.box(s * 1.05 - .35, H - .25, s * 1.05 + .35, H + .7, 0, 2.3, T.stone); S.push([s * 1.05 - .35, H - .25, s * 1.05 + .35, H + .7]); } B.box(-.72, H - .1, .72, H + .55, 1.35, 2.1, T.stone); for (const x of [-1.2, -.4, .4, 1.2]) B.box(x - .16, H - .2, x + .16, H + .65, x * x > 1 ? 2.3 : 2.1, x * x > 1 ? 2.52 : 2.32, T.stone); for (const s of [-1, 1]) B.box(s * .72 - .03, H - 1, s * .72 + .03, H - .2, 0, 1.3, T.door); });
  // 四隅の塔。南東の塔は崩れている
  for (const [x, y, h, roof] of [[-H, -H, 7.6, 1], [H, -H, 5.4, 0], [-H, H, 6.4, 1], [H, H, 2.6, 0]]) item(x, y, 3, B => {
    const tx = T.stone, n = 12, r = 1.5, P = (i, z) => [x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r, z]; for (let i = 0; i < n; i++) { const m = (i + .5) / n * 6.2832, top = roof || h > 3 ? h : h * (.5 + l9Hash(i, 5) * .7), nn = [Math.cos(m), Math.sin(m), 0]; for (let z = 0; z < top; z += 1.2) { const e = Math.min(top, z + 1.2); B.quad([P(i, e), P(i + 1, e), P(i + 1, z), P(i, z)], [i * .8, -e, i * .8 + .8, -e, i * .8 + .8, -z, i * .8, -z], nn, tx, { two: !roof }); }
      if (roof) B.face([[x, y, h + 1.9], [x + Math.cos(i / n * 6.2832) * 1.85, y + Math.sin(i / n * 6.2832) * 1.85, h - .1], [x + Math.cos((i + 1) / n * 6.2832) * 1.85, y + Math.sin((i + 1) / n * 6.2832) * 1.85, h - .1], [x, y, h + 1.9]], [i * .5 + .25, 0, i * .5, 2, i * .5 + .5, 2, i * .5 + .25, 0], [x, y, h], T.slate, { two: true }); else if (h > 3 && i % 2) { const c = [x + nn[0] * r, y + nn[1] * r]; B.box(c[0] - .2, c[1] - .2, c[0] + .2, c[1] + .2, h, h + .3, tx); } }
    S.push([x - 1.3, y - 1.3, x + 1.3, y + 1.3]);
  });
  // 見張り台と石段
  item(-10, -4, 6, B => { const d = K28_DECK, r = K28_RAMP; B.box(d.x0, d.y0, d.x1, d.y1, 0, r.z, T.stone, { step: 1 }); const n = 14; for (let k = 0; k < n; k++) { const y = r.y0 + (r.y1 - r.y0) * k / n, e = r.y0 + (r.y1 - r.y0) * (k + 1) / n, z = r.z * (1 - k / n); B.flat(r.x0, y, r.x1, e, z, 1, T.flag); B.wall(false, e, r.x0, r.x1, z - r.z / n, z, [0, 1, 0], T.stone); B.wall(true, r.x1, y, e, 0, z, [1, 0, 0], T.stone); } });
  // ---- 本丸 ----
  const X0 = -4.5, X1 = 4.5, Y0 = -9.5, Y1 = -2.5, KH = 8.4, IN = .28, door = { a: 0, w: 1.3, z0: 0, z1: 1.15 };
  item(0, -6, 6.2, B => {
    B.wall(false, Y1, X0, X1, 0, KH, [0, 1, 0], T.stone, { step: 1.1, holes: [door] }); B.wall(false, Y0, X0, X1, 0, KH, [0, -1, 0], T.moss, { step: 1.5 }); B.wall(true, X0, Y0, Y1, 0, KH, [-1, 0, 0], T.stone, { step: 1.2 }); B.wall(true, X1, Y0, Y1, 0, KH, [1, 0, 0], T.moss, { step: 1.2 });
    B.flat(X0, Y0, X1, Y1, KH, 1, T.flag); for (const s of [-1, 1]) for (const e of [Y0, Y1]) { const a = s > 0 ? X1 - .5 : X0 - .25, b = e === Y0 ? Y0 - .25 : Y1 - .5; B.box(a, b, a + .75, b + .75, 0, KH + 1.1, T.stone, { step: 1.5 }); B.box(a - .08, b - .08, a + .83, b + .83, KH + 1.1, KH + 1.25, T.stone); } B.bar([0, -6, KH], [0, -6, KH + 2.6], .04, T.wood); B.quad([[.04, -6, KH + 2.55], [1.7, -6, KH + 2.4], [1.5, -6, KH + 1.75], [.04, -6, KH + 1.7]], [0, 0, 1, 0, 1, .6, 0, .6], [0, 1, 0], T.cloth, { two: true }); for (let k = 0; k < 9; k++) { const x = X0 + k * 1.0 + .1; B.box(x, Y1 - .25, x + .55, Y1, KH, KH + .28, T.stone); B.box(x, Y0, x + .55, Y0 + .25, KH, KH + .28, T.stone); } for (let k = 0; k < 7; k++) { const y = Y0 + k + .2; B.box(X0, y, X0 + .25, y + .55, KH, KH + .28, T.stone); B.box(X1 - .25, y, X1, y + .55, KH, KH + .28, T.stone); }
    for (const x of [-3, 3]) for (const z of [.7, 2.7, 4.6, 6.5]) B.wall(false, Y1 + .01, x - .28, x + .28, z, z + .75, [0, 1, 0], T.slit, { fit: true, emit: [.5, .6, .9] });
    for (const x of [-1.9, 1.9]) B.wall(false, Y1 + .03, x - .35, x + .35, 1.55, 2.8, [0, 1, 0], T.tapestry, { fit: true });
    for (const s of [-1, 1]) B.wall(true, s * .65, Y1 - IN, Y1, 0, 1.15, [-s, 0, 0], T.stone); B.flat(-.65, Y1 - IN, .65, Y1, 1.15, -1, T.stone);
    B.box(X0 - .5, Y1 + .02, -1.1, Y1 + .55, 0, .08, T.flag); B.box(1.1, Y1 + .02, X1 + .5, Y1 + .55, 0, .08, T.flag);
  });
  S.push([X0, Y0, X1, Y0 + IN], [X0, Y0, X0 + IN, Y1], [X1 - IN, Y0, X1, Y1], [X0, Y1 - IN, -.65, Y1], [.65, Y1 - IN, X1, Y1]);
  // 広間の内側
  item(0, -6, 6.2, B => {
    const a = X0 + IN, b = X1 - IN, c = Y0 + IN, d = Y1 - IN, Z = 2.05, o = { step: .85 };
    B.wall(false, d, a, b, 0, Z, [0, -1, 0], T.stone, { ...o, holes: [door] }); B.wall(false, c, a, b, 0, Z, [0, 1, 0], T.stone, o); B.wall(true, a, c, d, 0, Z, [1, 0, 0], T.stone, o); B.wall(true, b, c, d, 0, Z, [-1, 0, 0], T.stone, o);
    for (let x = a; x < b - .01; x += (b - a) / 9) for (let y = c; y < d - .01; y += (d - c) / 7) { B.flat(x, y, x + (b - a) / 9, y + (d - c) / 7, .004, 1, T.flag); B.flat(x, y, x + (b - a) / 9, y + (d - c) / 7, Z, -1, T.wood); }
    for (let k = 0; k < 5; k++) B.box(a + .7 + k * 1.75, c, a + .84 + k * 1.75, d, Z - .16, Z - .005, T.wood, { step: 1 });
    for (const y of [-7.6, -4.6]) { B.wall(true, a + .01, y - .32, y + .32, .7, 1.6, [1, 0, 0], T.slit, { fit: true, emit: [.55, .68, 1.05] }); B.wall(true, b - .01, y - .32, y + .32, .7, 1.6, [-1, 0, 0], T.slit, { fit: true, emit: [.55, .68, 1.05] }); }
    B.wall(true, b - .02, -6.6, -5.6, .6, 1.75, [-1, 0, 0], T.tapestry, { fit: true });
  });
  // 家具：長い机と椅子・ベッド・棚・ランタン
  item(0, -6, 5, B => {
    B.box(.3, -5.9, 2.9, -5, .235, .27, T.wood); for (const [x, y] of [[.4, -5.8], [2.8, -5.8], [.4, -5.1], [2.8, -5.1]]) B.box(x - .04, y - .04, x + .04, y + .04, 0, .235, T.wood); S.push([.3, -5.9, 2.9, -5]);
    for (const [x, y, s] of [[1, -4.7, 1], [2.2, -6.2, -1]]) { B.box(x - .15, y - .14, x + .15, y + .14, .13, .155, T.wood); B.box(x - .15, y + s * .14 - .015, x + .15, y + s * .14 + .015, .155, .4, T.wood); for (const i of [-.13, .13]) for (const j of [-.12, .12]) B.box(x + i - .015, y + j - .015, x + i + .015, y + j + .015, 0, .13, T.wood); }
    // ランタン（サラの置いていった物）
    B.box(1.54, -5.46, 1.66, -5.34, .27, .29, T.dark); B.box(1.56, -5.44, 1.64, -5.36, .29, .4, T.lamp, { emit: [1.5, 1.2, .8] }); B.box(1.54, -5.46, 1.66, -5.34, .4, .42, T.dark); B.bar([1.55, -5.4, .42], [1.6, -5.4, .47], .006, T.dark); B.bar([1.65, -5.4, .42], [1.6, -5.4, .47], .006, T.dark);
    // ベッド（北西の隅）
    B.box(-4.1, -9.1, -2.4, -8.2, .06, .16, T.wood); B.box(-4.05, -9.05, -2.45, -8.25, .16, .23, T.linen); B.box(-3.55, -9.06, -2.43, -8.22, .2, .25, T.cloth); B.box(-4.02, -8.9, -3.7, -8.4, .23, .28, T.linen); B.box(-4.16, -9.14, -4.08, -8.16, 0, .46, T.wood); S.push([-4.16, -9.2, -2.4, -8.2]);
    // 棚（北東の隅）と、カビの生えたパン
    B.box(3.2, -9.2, 4.2, -8.85, 0, .9, T.wood, { two: true }); for (const z of [.3, .6]) B.box(3.24, -8.86, 4.16, -8.72, z, z + .02, T.wood); B.box(3.55, -8.84, 3.76, -8.74, .62, .7, T.bread); B.cyl(3.95, -8.79, .36, 'z', .04, .04, T.trim, T.dark, 8); B.cyl(3.4, -8.79, .35, 'z', .035, .035, T.trim, T.dark, 8); S.push([3.2, -9.2, 4.2, -8.7]);
    // 樽・木箱・本の山・敷物・暖炉（火は入っていない）
    for (const [x, y, r, h] of [[-4, -3.2, .2, .27], [-3.55, -3.05, .18, .24], [3.95, -3.15, .2, .27]]) { B.cyl(x, y, h, 'z', r, h, T.wood, T.wood, 10); S.push([x - r, y - r, x + r, y + r]); }
    B.flat(-1.5, -7.6, 2.4, -4.3, .016, 1, T.cloth, { step: 1 }); for (const y of [-7.6, -4.42]) B.flat(-1.5, y, 2.4, y + .12, .02, 1, T.trim);
    B.box(.7, -9.22, 2.5, -8.85, 0, 1.15, T.stone, { step: .7 }); B.box(.6, -9.22, 2.6, -8.78, 1.15, 1.25, T.flag); B.box(1, -8.86, 2.2, -8.84, 0, .78, T.dark); S.push([.7, -9.22, 2.5, -8.8]);
    for (let k = 0; k < 5; k++) B.box(2.38 - k * .012, -5.72 + k * .01, 2.7 - k * .02, -5.48, .27 + k * .035, .3 + k * .035, k % 2 ? T.cloth : T.wood);
    B.box(-2.25, -9.1, -1.75, -8.65, 0, .24, T.wood); S.push([-2.25, -9.1, -1.75, -8.65]); B.cyl(-2, -8.88, .3, 'z', .035, .06, T.trim, T.trim, 8);
    // 鎧掛け・剣
    B.bar([-1.4, -9.15, .1], [-1.4, -9.15, 1.1], .02, T.trim); B.bar([-1.55, -9.15, .82], [-1.25, -9.15, .82], .018, T.steel);
  });
  // ---- 中庭：井戸・庭・長椅子 ----
  item(5.6, 2.6, 1.2, B => { B.cyl(5.6, 2.6, .17, 'z', .5, .17, T.stone, T.stone, 12); B.cyl(5.6, 2.6, .345, 'z', .38, .004, T.water, T.water, 12); for (const s of [-1, 1]) B.box(5.6 + s * .5 - .04, 2.56, 5.6 + s * .5 + .04, 2.64, 0, .95, T.wood); B.bar([5.05, 2.6, .92], [6.15, 2.6, .92], .035, T.wood); for (const s of [-1, 1]) B.quad([[5, 2.6, 1.25], [6.2, 2.6, 1.25], [6.2, 2.6 + s * .45, .95], [5, 2.6 + s * .45, .95]], [0, 0, 1.2, 0, 1.2, .5, 0, .5], [0, s * .5, .8], T.slate, { two: true }); }); S.push([5.05, 2.05, 6.15, 3.15]);
  item(-6, 4.2, 3, B => { const e = [-8.2, 3.2, -4, 6.2]; B.box(e[0], e[1], e[2], e[1] + .12, 0, .14, T.stone); B.box(e[0], e[3] - .12, e[2], e[3], 0, .14, T.stone); B.box(e[0], e[1], e[0] + .12, e[3], 0, .14, T.stone); B.box(e[2] - .12, e[1], e[2], e[3], 0, .14, T.stone); B.flat(e[0] + .1, e[1] + .1, e[2] - .1, e[3] - .1, .09, 1, T.grass, { col: [90, 100, 150] }); }); S.push([-8.2, 3.2, -4, 6.2]);
  item(-6, 2.4, 1.4, B => { B.box(-6.9, 2.2, -5.1, 2.55, .15, .2, T.stone); for (const x of [-6.6, -5.4]) B.box(x - .1, 2.24, x + .1, 2.5, 0, .15, T.stone); }); S.push([-6.9, 2.2, -5.1, 2.55]);
  // 中庭の大きな青い木
  w.trees.push({ x: C + 6.4, y: C + 7, z: K28.TOP - .05, h: 4.6, wd: 3.2, j: 0, f: 0, k: 1, r: .2 }); S.push([6.2, 6.8, 6.6, 7.2]);
  // 触れられる所
  const use = (x, y, id) => w.sprites.push({ x: C + x, y: C + y, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: id, id });
  use(3.7, -8.6, 'k28bread'); use(1.6, -5.4, 'k28lamp'); use(-3.2, -8.3, 'k28bed'); use(-.6, -9.1, 'k28tally'); use(4.1, -6.1, 'k28tap'); use(5.6, 2.6, 'k28well'); use(-6, 3.3, 'k28garden'); use(-10.9, -9, 'k28view');
}
// 物語の進み具合で変わる物。stage 0：初めて来たとき / 1：名前をもらった / 2〜4：一緒に暮らした時間 / 5：そのあと
function k28Dress(w) {
  const T = K28T, C = K28.C, B = l10Kit({ x: C, y: C, c: 1, s: 0 }, k28Light), s = w.stage; w.dressSolid = []; w.cards = [];
  B.wall(false, -9.2, -1.1, -.1, .45, 1.45, [0, 1, 0], T[s < 2 ? 'tally0' : s < 4 ? 'tally1' : 'tally2'], { fit: true });
  const n = [5, 16, 24, 40, 56, 60][s]; for (let k = 0; k < n; k++) w.cards.push({ x: C - 8 + l9Hash(k, 1) * 3.8, y: C + 3.45 + l9Hash(k, 2) * 2.5, z: K28.TOP + .08, h: .2 + l9Hash(k, 3) * .16, wd: .38, tex: K28B[s === 0 ? 'grass' : 'flower'][s === 0 ? k % 3 : k % 3] });
  if (s >= 2) { B.box(.55, -5.3, .72, -5.14, .27, .33, T.trim); B.box(1.95, -5.75, 2.4, -5.45, .27, .285, T.linen); B.box(-1.95, -8.75, -1.6, -8.4, 0, .16, T.wood); for (const x of [-7.4, -6.6, -5.8, -5]) B.box(x - .012, 6.9, x + .012, 6.92, 0, .001, T.wood); }
  if (s >= 3) { B.bar([-8.6, 8, .75], [-5.2, 8, .72], .006, T.linen); for (const x of [-8.6, -5.2]) B.box(x - .03, 7.97, x + .03, 8.03, 0, .78, T.wood); for (const [x, c] of [[-8, T.linen], [-7.1, T.cloth], [-6.2, T.linen]]) B.wall(false, 8, x, x + .55, .32, .73, [0, 1, 0], c, { two: true, step: 9 }); }
  if (s === 5) { B.box(3, 5.2, 3.5, 5.32, 0, .42, T.stone); B.box(3.06, 5.15, 3.44, 5.2, .1, .34, T.flag); w.dressSolid.push([3, 5.1, 3.5, 5.4]); for (let k = 0; k < 12; k++) w.cards.push({ x: C + 2.85 + l9Hash(k, 7) * .8, y: C + 5.45 + l9Hash(k, 8) * .4, z: K28.TOP, h: .2, wd: .34, tex: K28B.flower[k % 3] }); }
  w.sprites = w.sprites.filter(q => q.id !== 'k28grave'); if (s === 5) w.sprites.push({ x: C + 3.25, y: C + 5.3, w: .3, h: .3, tex: l61Smoke[0], hidden: true, r: 0, use: 'k28grave', id: 'k28grave' });
  w.dress = [{ x: C - 2, y: C - 1, r: 12, z: K28.TOP, q: B.Q }];
}

// ================= 青い騎士 =================
// k：{ x, y, a（向き）, walk（歩幅の位相）, amt（歩いている度合い）, sit, bow（うつむき 0〜1）, clutch（頭を抱える 0〜1）, reach（手を差し出す 0〜1）, look（首の向き） }。人の形の、中世の鎧。兜の中は空っぽ
function k28KnightQ(k, t) {
  const T = K28T, o = { x: k.x, y: k.y, c: Math.cos(k.a), s: Math.sin(k.a) }, B = l10Kit(o, (x, y, z, a, b, c) => k28Light(x, y, z, a, b, c)), S = { col: [240, 240, 240] }, w = k.amt || 0, ph = k.walk || 0, br = Math.sin(t * 1.4) * .003, sit = k.sit || 0, hz = .285 - sit * .1, bow = k.bow || 0, cl = k.clutch || 0, re = k.reach || 0;
  // 前が +x。脚
  for (const s of [-1, 1]) {
    const sw = Math.sin(ph + (s > 0 ? Math.PI : 0)) * .1 * w, hip = [0, s * .042, hz], knee = [sit ? .15 : sw * .5 + .008, s * .044, sit ? .185 : .152], ft = [sit ? .16 : sw, s * .044, .03 + Math.max(0, -Math.cos(ph + (s > 0 ? Math.PI : 0))) * .02 * w];
    B.bar(hip, knee, .034, T.steel, S); B.bar(knee, ft, .029, T.steel, S); B.box(knee[0] - .03, knee[1] - .032, knee[0] + .036, knee[1] + .032, knee[2] - .026, knee[2] + .026, T.trim); B.box(ft[0] - .04, ft[1] - .028, ft[0] + .075, ft[1] + .028, Math.max(0, ft[2] - .03), ft[2] + .012, T.steel, S);
  }
  // 胴・草摺・肩
  const lean = bow * .05 + cl * .06, ct = hz + .2 + br, X = z => lean * (z - hz) / .2;
  const ring = (z0, r0, d0, z1, r1, d1, tx, op = S) => { const n = 8, P = (i, z, r, d) => { const a = (i + .5) / n * 6.2832; return [X(z) + Math.cos(a) * d, Math.sin(a) * r, z]; }; for (let i = 0; i < n; i++) B.face([P(i, z1, r1, d1), P(i + 1, z1, r1, d1), P(i + 1, z0, r0, d0), P(i, z0, r0, d0)], [i * .2, 0, i * .2 + .2, 0, i * .2 + .2, .2, i * .2, .2], [X(z0), 0, (z0 + z1) / 2], tx, op); };
  ring(hz - .055, .1, .078, hz + .03, .078, .06, T.cloth); ring(hz + .02, .074, .056, hz + .1, .088, .066, T.steel); ring(hz + .1, .088, .066, ct, .096, .064, T.steel); ring(ct, .096, .064, ct + .03, .04, .038, T.trim); B.box(X(hz) + .05, -.075, X(hz) + .066, .075, hz + .012, hz + .03, T.trim);
  B.box(X(hz + .14) + .06, -.006, X(hz + .14) + .074, .006, hz + .05, ct - .02, T.trim);
  // 外套
  { const m = Math.sin(t * 1.1) * .012 + w * .04; B.quad([[X(ct) - .062, -.088, ct + .005], [X(ct) - .062, .088, ct + .005], [-.1 - m, .1, sit ? .12 : .06], [-.1 - m, -.1, sit ? .12 : .06]], [0, 0, .4, 0, .4, .9, 0, .9], [-1, 0, .1], T.cloth, { two: true }); }
  // 腕
  for (const s of [-1, 1]) {
    const sw = -Math.sin(ph + (s > 0 ? Math.PI : 0)) * .09 * w, sh = [X(ct), s * .112, ct - .012]; let el = [sw * .5 + (sit ? .05 : 0) + X(ct) * .6, s * .13, ct - .115], ha = [sw + (sit ? .13 : .03), s * .112, sit ? hz + .03 : ct - .215];
    if (cl) { const e2 = [X(ct) + .06, s * .15, ct - .02], h2 = [X(ct) + .045, s * .062, ct + .11]; el = el.map((v, i) => v + (e2[i] - v) * cl); ha = ha.map((v, i) => v + (h2[i] - v) * cl); }
    if (re && s > 0) { const e2 = [.08, .11, ct - .085], h2 = [.2, .07, ct - .07]; el = el.map((v, i) => v + (e2[i] - v) * re); ha = ha.map((v, i) => v + (h2[i] - v) * re); }
    B.box(sh[0] - .042, sh[1] - .038, sh[0] + .042, sh[1] + .038, sh[2] - .03, sh[2] + .034, T.trim); B.bar(sh, el, .026, T.steel, S); B.bar(el, ha, .023, T.steel, S); B.box(ha[0] - .024, ha[1] - .02, ha[0] + .024, ha[1] + .02, ha[2] - .024, ha[2] + .024, T.trim);
  }
  // 兜：横に細い隙間。中は暗いだけで、何も無い
  const hx = X(ct) + bow * .03, h0 = ct + .022 - bow * .008, la = k.look || 0, ca = Math.cos(la), sa = Math.sin(la), n = 10, hp = (a, r, z) => [hx + (Math.cos(a) * ca - Math.sin(a) * sa) * r + (z - h0) * bow * .22, (Math.cos(a) * sa + Math.sin(a) * ca) * r, z];
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, fr = Math.cos((a + b) / 2) > .55; const f = (z0, r0, z1, r1, tx, op = S) => B.face([hp(a, r1, z1), hp(b, r1, z1), hp(b, r0, z0), hp(a, r0, z0)], [i * .2, 0, i * .2 + .2, 0, i * .2 + .2, .2, i * .2, .2], [hx, 0, (z0 + z1) / 2], tx, op);
    f(h0, .05, h0 + .058, .056, T.steel); f(h0 + .058, .056, h0 + .074, .056, fr ? T.dark : T.steel, fr ? { emit: [.2, .24, .4] } : S); f(h0 + .074, .056, h0 + .104, .05, T.steel); f(h0 + .104, .05, h0 + .13, .012, T.steel); }
  for (let k2 = 0; k2 < 4; k2++) { const a = [hx - k2 * .024 - .004, 0, h0 + .142 - k2 * k2 * .006], b = [hx - k2 * .024 - .034, Math.sin(t * 1.6 + k2) * .004, h0 + .138 - (k2 + 1) ** 2 * .006]; B.bar(a, b, .013, T.cloth, { col: [250, 250, 250] }); }
  return B.Q;
}
