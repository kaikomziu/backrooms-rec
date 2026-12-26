// ---------- 部品（面の集まり）で組み立てる階層の描画 ----------
// マス目の壁・床・天井（renderer.js）の上に、立体の部品を重ねる。Level 17（船の中）と Level 2（配管）で使う
// w.parts：{ zone, x, y, r（中心と半径）, q（面の一覧）, far, hidden, ext（窓の外の物）, dyn(t)（毎フレーム面を作り直す） }
// w.panes：外の海が見える窓 { zone, P（4 点 × 3）, round（丸窓） }
// w.beams：光の帯 { zone, x, y, P, col, k }　w.wraiths：向こうが透ける人影 { zone, x, y, q, k（濃さ）, tint }
const ptEnv = { dirX: 0, dirY: 0, F: 0, horizon: 0, eye: 0, VL: 0, far: 40 };
let ptOld = null, ptDep = null;
const ptV = Array.from({ length: 8 }, () => [0, 0, 0, 0, 0]), ptC = Array.from({ length: 8 }, () => [0, 0, 0, 0, 0]);
const PT_UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
// 四角い面を画面に投影して、画素ごとに f(画素, x, y, 奥行き, u, v) を呼ぶ
function ptScan(P, env, f) {
  const { dirX, dirY, F, horizon, eye } = env, near = .05; let n = 0;
  for (let k = 0; k < 4; k++) { const rx = P[k * 3] - cam.x, ry = P[k * 3 + 1] - cam.y, a = ptV[k]; a[0] = ry * dirX - rx * dirY; a[1] = rx * dirX + ry * dirY; a[2] = P[k * 3 + 2]; a[3] = PT_UV[k][0]; a[4] = PT_UV[k][1]; }
  const add = (a, c, t) => { const o = ptC[n++], d = a[1] + (c[1] - a[1]) * t, iz = 1 / d; o[0] = W / 2 + F * (a[0] + (c[0] - a[0]) * t) * iz; o[1] = horizon + F * (eye - a[2] - (c[2] - a[2]) * t) * iz; o[2] = iz; o[3] = (a[3] + (c[3] - a[3]) * t) * iz; o[4] = (a[4] + (c[4] - a[4]) * t) * iz; };
  for (let k = 0; k < 4; k++) { const a = ptV[k], c = ptV[(k + 1) & 3], i = a[1] >= near, j = c[1] >= near; if (i) add(a, a, 0); if (i !== j) add(a, c, (near - a[1]) / (c[1] - a[1])); }
  if (n < 3) return;
  let ya = 1e9, yb = -1e9; for (let i = 0; i < n; i++) { ya = Math.min(ya, ptC[i][1]); yb = Math.max(yb, ptC[i][1]); }
  for (let y = Math.max(0, Math.ceil(ya)), e = Math.min(H - 1, Math.floor(yb)); y <= e; y++) {
    let xl = 1e9, xr = -1e9, li = 0, lt = 0, ri = 0, rt = 0;
    for (let i = 0; i < n; i++) { const a = ptC[i], c = ptC[(i + 1) % n]; if ((a[1] <= y && c[1] > y) || (c[1] <= y && a[1] > y)) { const t = (y - a[1]) / (c[1] - a[1]), x = a[0] + (c[0] - a[0]) * t; if (x < xl) { xl = x; li = i; lt = t; } if (x > xr) { xr = x; ri = i; rt = t; } } }
    if (xr <= xl) continue;
    const a = ptC[li], a2 = ptC[(li + 1) % n], c = ptC[ri], c2 = ptC[(ri + 1) % n], sp = 1 / (xr - xl), L = j => a[j] + (a2[j] - a[j]) * lt, R = j => c[j] + (c2[j] - c[j]) * rt, z0 = L(2), z1 = R(2), u0 = L(3), u1 = R(3), v0 = L(4), v1 = R(4);
    for (let x = Math.max(0, Math.ceil(xl)), x1 = Math.min(W - 1, Math.floor(xr)); x <= x1; x++) { const t = (x - xl) * sp, d = 1 / (z0 + (z1 - z0) * t); f(y * W + x, x, y, d, (u0 + (u1 - u0) * t) * d, (v0 + (v1 - v0) * t) * d); }
  }
}

// ---------- 窓の外の海 ----------
let ptSky = null, ptAz = new Float32Array(0), ptLn = new Float32Array(0);
function ptSkyTex() {
  if (ptSky) return ptSky; const SW = 1024, SH = 256, r = new Uint8Array(SW * SH), g = new Uint8Array(SW * SH), b = new Uint8Array(SW * SH), R = mulberry32(1701), K = [];
  for (let i = 0; i < 26; i++) { const k = 1 + (i >> 2); K.push([Math.round((1 + R() * 3) * k), (1 + R() * 2.4) * k * 3, R() * 6.28, 1 / (1 + i * .55)]); }
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const v = y / SH, a = x / SW * 6.28318, w = v * 2.6 + .25; let n = 0; for (const [p, q, h, m] of K) n += Math.sin(a * p + h + Math.sin(w * q * .7 + h) * 1.3) * Math.sin(w * q + h * 1.7) * m;
    const c = Math.max(0, Math.min(1, n * .55 - .12)) * (1 - v * .5), q = Math.min(1, v * 1.7), i = y * SW + x, sh = Math.max(0, Math.min(1, n * .4));
    const br = 176 - 104 * q, bg = 208 - 82 * q, bb = 232 - 40 * q; r[i] = br + (244 - sh * 22 - br) * c; g[i] = bg + (246 - sh * 16 - bg) * c; b[i] = bb + (250 - sh * 8 - bb) * c;
  }
  const N = new Float32Array(128 * 128), f = makeFbm(9); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) N[y * 128 + x] = f(x, y);
  return ptSky = { SW, SH, r, g, b, N };
}
function ptSea(w, p, env) {
  const S = ptSkyTex(), { F, horizon } = env, hd = w.head || 0, t = w.t || 0, h = w.seaH || 7; if (ptAz.length !== W) { ptAz = new Float32Array(W); ptLn = new Float32Array(W); ptAz.key = null; }
  const key = cam.a + hd + env.dirX * 9; if (ptAz.key !== key || ptAz.F !== F) { ptAz.key = key; ptAz.F = F; const a0 = Math.atan2(env.dirY, env.dirX) + hd; for (let x = 0; x < W; x++) { const o = (x + .5 - W / 2) / F; ptAz[x] = a0 + Math.atan(o); ptLn[x] = 1 / (F * Math.hypot(1, o)); } }
  const lv = lightLevel, sun = .8;
  ptScan(p.P, env, (i, x, y, d, u, v) => {
    if (d > dbuf[i] + .03) return; if (p.round) { const a = u - .5, b = v - .5; if (a * a + b * b > .25) return; }
    const tan = (horizon - y) * ptLn[x], az = ptAz[x]; let r, g, b;
    if (tan > 0) { const k = (((az / 6.28318 % 1) + 1) % 1 * S.SW | 0) + Math.min(S.SH - 1, tan * 210 | 0) * S.SW; r = S.r[k]; g = S.g[k]; b = S.b[k]; }
    else {
      const D = Math.min(4000, h / Math.max(.0017, -tan)), X = Math.cos(az) * D + t * .55, Y = Math.sin(az) * D + t * .2, q = Math.min(1, Math.pow(D / 420, .55)), fd = 1 / (1 + D * .035);
      const n = S.N[((Y * 5 + t * 5 | 0) & 127) * 128 + ((X * 5 | 0) & 127)] * fd * 1.1 + S.N[((Y * .9 | 0) & 127) * 128 + ((X * .9 + t * 2 | 0) & 127)] * Math.min(1, fd * 3) * .8, gl = Math.max(0, Math.cos(az - sun)) ** 14 * Math.max(0, n + .25) * 90;
      r = 16 + 136 * q + n * 15 + gl; g = 62 + 118 * q + n * 20 + gl; b = 100 + 110 * q + n * 22 + gl * .8;
    }
    const s = lv * (.6 + .06 * (u - v)), R = r * s, G = g * s, B = b * s; buf[i] = 0xff000000 | (Math.max(0, Math.min(255, B)) << 16) | (Math.max(0, Math.min(255, G)) << 8) | Math.max(0, Math.min(255, R)); dbuf[i] = 400; wmask[i] = 0;
  });
}

// ---------- 光の帯 ----------
function ptBeam(b, env) {
  const [cr, cg, cb] = b.col, k = b.k * lightLevel;
  ptScan(b.P, env, (i, x, y, d, u, v) => { if (d > dbuf[i]) return; const a = k * (1 - v) * Math.min(1, u * 5, (1 - u) * 5) * Math.min(1, d * 1.5), c = buf[i]; buf[i] = 0xff000000 | (Math.min(255, (c >> 16 & 255) + cb * a) << 16) | (Math.min(255, (c >> 8 & 255) + cg * a) << 8) | Math.min(255, (c & 255) + cr * a); });
}
// ---------- 向こうが透ける人影：いちど普通に描いて、描く前の画面と混ぜる ----------
function ptWraith(g, env) {
  if (!ptOld || ptOld.length !== buf.length) { ptOld = new buf.constructor(buf.length); ptDep = new dbuf.constructor(dbuf.length); }
  ptOld.set(buf); ptDep.set(dbuf); sbQuads(g.q, env); const k = g.k, q = 1 - k, [tr, tg, tb] = g.tint || [1, 1, 1];
  for (let i = 0, n = buf.length; i < n; i++) { if (dbuf[i] === ptDep[i]) continue; const a = ptOld[i], b = buf[i]; buf[i] = 0xff000000 | (Math.min(255, (a >> 16 & 255) * q + (b >> 16 & 255) * k * tb) << 16) | (Math.min(255, (a >> 8 & 255) * q + (b >> 8 & 255) * k * tg) << 8) | Math.min(255, (a & 255) * q + (b & 255) * k * tr); dbuf[i] = ptDep[i]; }
}

const ptVis = [];
function renderParts(w, dirX, dirY, plX, plY, F, horizon, eye, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK);
  const env = Object.assign(ptEnv, { dirX, dirY, F, horizon, eye, VL, far: w.far || 40 }), cx = cam.x, cy = cam.y, pl = W / 2 / F, half = Math.hypot(1, pl), zn = w.zoneNow, t = performance.now() / 1000;
  const see = (x, y, r, far, ext) => {
    const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, lat = dy * dirX - dx * dirY; if (dx * dx + dy * dy > (far + r) ** 2 || z < -r || Math.abs(lat) > Math.max(0, z) * pl + r * half) return -99;
    if (!ext && z > r + .3) { const d0 = z - r, d1 = z + r, l0 = lat - r, l1 = lat + r; let i = Math.max(0, Math.floor(W / 2 + F * l0 / (l0 < 0 ? d0 : d1))); const e = Math.min(W - 1, Math.ceil(W / 2 + F * l1 / (l1 > 0 ? d0 : d1))); while (i <= e && zbuf[i] < d0) i++; if (i > e) return -99; }
    return z - r * .5;
  };
  const lim = LDM ? .7 : 1;
  for (const p of w.panes) if (p.zone === zn && see(p.x, p.y, p.r, 60) > -90) (p.draw || ptSea)(w, p, env);   // draw：海ではない景色（Level 3999 の駐車場）
  ptVis.length = 0; for (const p of w.parts) { if (p.hidden || (p.zone !== zn && p.zone !== undefined)) continue; const z = see(p.x, p.y, p.r, (p.far || 26) * (p.ext ? 1 : lim), p.ext); if (z > -90) ptVis.push([z, p]); }
  ptVis.sort((a, b) => a[0] - b[0]); for (const [, p] of ptVis) { if (p.dyn) p.q = p.dyn(t, p); sbQuads(p.q, env); }
  if (w.poolAt) gcWater(w, env);   // プールの水面（Level 3999）
  if (!LDM && w.mirrorOn) { for (let y = Math.max(0, Math.ceil(horizon + 1)); y < H; y++) { const fd = F * eye / (y - horizon) * .97; for (let x = 0, i = y * W; x < W; x++, i++) if (wmask[i] && dbuf[i] < fd) wmask[i] = 0; } hsMirror(w, F, horizon, eye, t); }   // 床に映す（床の上に乗った物は、映す面から外す）
  for (const g of w.wraiths) if (g.zone === zn && g.k > .01 && see(g.x, g.y, .4, 22) > -90) ptWraith(g, env);
  if (w.leaks) l2Steam(w, env);   // 配管の蒸気（Level 2）
  for (const b of w.beams) if (b.zone === zn && see(b.x, b.y, 1.4, 22) > -90) ptBeam(b, env);
}
