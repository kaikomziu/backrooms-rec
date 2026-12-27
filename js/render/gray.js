// ---------- TH3 SH4DY GR3Y（陰りゆく灰）の描画 ----------
// ・屋外の亜階層（0Zero・2Two・3three・4Four・2 F4R・TH3 3ND）は、renderGray が 空の絵 → 地面 → 物（近い順） → 水面の映り込み の順に描く
//   屋内（1One・L0ST H0P3）は、ふつうのマス目の描画と部品を使い、最後の色の処理（grPost）だけが同じ
// ・地形は GR.P マスで縦も横も一周する。物の位置は 1 周の中の番号で持ち、描くときに、カメラにいちばん近い写しの所へ置く（grNear）
//   面は「物の中心が 0」の座標で作っておき、描くあいだだけカメラをずらす（grAt）。同じ形の木を何本でも置ける
// ・w.shady：{ sky:{v,w,h,top}, skyK, amb（光の倍率）, gm・gl（床の種類と影の地図）, mats, far, objs, cells, lut（明るさの調子）, … }
const GR = { P: 96, G: 4, C: 4 };                       // P：一周の長さ / G：床の地図の細かさ / C：物を分けて持つ区画の大きさ
const grMod = v => ((v % GR.P) + GR.P) % GR.P, grNear = (v, c) => v - Math.round((v - c) / GR.P) * GR.P;
const grEnv = { dirX: 0, dirY: 0, F: 0, horizon: 0, eye: 0, VL: 0, far: 60, amb: 1 }, grVis = [];
let grAz = new Float32Array(0), grLn = new Float32Array(0), grN = null;
const grNoise = () => { if (grN) return grN; const f = makeFbm(9), n = new Float32Array(TS * TS); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) n[y * TS + x] = f(x, y); return grN = n; };
const grLut = f => Uint8Array.from({ length: 256 }, (_, i) => Math.max(0, Math.min(255, f(i / 255) * 255)));

function grAt(q, x, y) { const cx = cam.x, cy = cam.y; cam.x = cx - x; cam.y = cy - y; for (const f of q) sbQuad(f, grEnv); cam.x = cx; cam.y = cy; }
const grCardQ = { P: new Array(12).fill(0), U: [0, 0, .999, 0, .999, .999, 0, .999], L: new Array(12).fill(1), nx: 0, ny: 0, nz: 1, tex: null, cr: 1, cg: 1, cb: 1, two: true };
// カメラのほうを向く 1 枚の絵（遠くの木）
function grCard(c, x, y) {
  const { dirX, dirY } = grEnv, P = grCardQ.P, h = c.w / 2, a = x + dirY * h, b = y - dirX * h, d = x - dirY * h, e = y + dirX * h; P[0] = a; P[1] = b; P[2] = c.h; P[3] = d; P[4] = e; P[5] = c.h; P[6] = d; P[7] = e; P[8] = 0; P[9] = a; P[10] = b; P[11] = 0;
  grCardQ.tex = c.tex; grCardQ.cr = grCardQ.cg = grCardQ.cb = c.k || 1; sbQuad(grCardQ, grEnv);
}

function renderGray(w, dirX, dirY, plX, plY, F, horizon, eye, VL, fogK) {
  const S = w.shady, cx = cam.x, cy = cam.y, t = performance.now() / 1000; for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK);
  Object.assign(grEnv, { dirX, dirY, F, horizon, eye, VL, far: 90, amb: S.amb }); zbuf.fill(1e9);
  if (grAz.length !== W) { grAz = new Float32Array(W); grLn = new Float32Array(W); } { const a0 = Math.atan2(dirY, dirX); for (let x = 0; x < W; x++) { const o = (x + .5 - W / 2) / F; grAz[x] = a0 + Math.atan(o); grLn[x] = 1 / (F * Math.hypot(1, o)); } }
  if (S.fire) grFire(S, horizon, eye, F, t); else { grSky(S, horizon, t); grGround(S, dirX, dirY, plX, plY, F, horizon, eye, VL, t); }
  // ---- 物 ----
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), lim = LDM ? .7 : 1; grVis.length = 0;
  const put = o => { const x = grNear(o.x, cx), y = grNear(o.y, cy), dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, d2 = dx * dx + dy * dy, far = (o.far || S.far) * (o.keep ? 1 : lim); if (o.hidden || d2 > (far + o.r) ** 2 || z < -o.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + o.r * half) return; grVis.push([z - o.r * .5, o, x, y, Math.sqrt(d2)]); };
  for (const o of S.objs) put(o);
  if (S.cells) { const { C, P } = GR, n = P / C, R = Math.ceil(S.cellFar * lim / C), i0 = Math.floor(cx / C), j0 = Math.floor(cy / C); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { if ((i * i + j * j) * C * C > (S.cellFar * lim + 6) ** 2) continue; const c = S.cells[((j0 + j) % n + n) % n * n + ((i0 + i) % n + n) % n]; for (const o of c) put(o); } }
  grVis.sort((a, b) => a[0] - b[0]);
  for (const [, o, x, y, d] of grVis) { if (o.dyn) grAt(o.dyn(t, o), x, y); else if (o.t.card && d > (o.nd || o.t.nd || 9) * lim) grCard(o.t.card, x, y); else grAt(o.t.q, x, y); }
  if (S.water && !LDM) grMirror(S, horizon, t);
}

// 空：1 枚の絵を、まわりにぐるりと貼る。top：絵の上端の高さ（仰角の正接）
function grSky(S, horizon, t) {
  const { v, w, h, top } = S.sky, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5))), k = S.skyK, k2 = h / top, a = (S.skyV || 0) * t; dbuf.fill(1e9);
  for (let x = 0; x < W; x++) { const u = (((grAz[x] + a) / 6.283185 % 1) + 1) % 1 * w | 0, ln = grLn[x] * k2; for (let y = 0, i = x; y < yh; y++, i += W) { const j = (horizon - y) * ln | 0, c = TONE[Math.min(1023, v[(j < h ? h - 1 - j : 0) * w + u] * k | 0)]; buf[i] = 0xff000000 | c << 16 | c << 8 | c; } }
}
// 地面：床の種類（gm）ごとの模様。水（mats[..].water）は、波と空の映り込み
function grGround(S, dirX, dirY, plX, plY, F, horizon, eye, VL, t) {
  const { P, G } = GR, N = P * G, f0 = FOG[0], yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5))), nz = grNoise(), amb = S.amb, gm = S.gm, gl = S.gl; if (S.water) wmask.fill(0);
  if (S.noGround) { buf.fill(0xff000000, yh * W, W * H); return; }
  for (let y = yh; y < H; y++) {
    const row = y * W, dist = F * eye / (y - horizon); dbuf.fill(dist, row, row + W); if (dist > S.far * 1.6) { const c = TONE[Math.min(1023, f0 | 0)]; buf.fill(0xff000000 | c << 16 | c << 8 | c, row, row + W); if (S.water) wmask.fill(1, row, row + W); continue; }
    const f = sbExp[Math.min(1023, dist * 16 | 0)], q = f0 * (1 - f), lv = dist > 3.5 ? 'far' : 'near', sx = dist * 2 * plX / W, sy = dist * 2 * plY / W, lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0, fw = Math.min(1, 2.2 / (1 + dist * .35)), gz = Math.min(1, dist / 26); let fx = cam.x + dist * (dirX - plX), fy = cam.y + dist * (dirY - plY);
    for (let x = 0; x < W; x++, fx += sx, fy += sy) {
      const ti = ((fy * TS & TM) * TS) + (fx * TS & TM), n0 = nz[((fy * 40 & TM) * TS) + (fx * 40 & TM)], jt = n0 * .12, gx = ((((fx + jt) % P) + P) % P * G) | 0, gy = ((((fy - jt) % P) + P) % P * G) | 0, g = (gy >= N ? N - 1 : gy) * N + (gx >= N ? N - 1 : gx), M = S.mats[gm ? gm[g] : 0]; let v;
      if (M.water) {
        const a = nz[((fy * 34 + t * 7 & TM) * TS) + (fx * 34 + t * 4 & TM)] * fw, b = nz[((fy * 9 - t * 2.6 & TM) * TS) + (fx * 11 + t * 3.4 & TM)] * Math.min(1, fw * 2.4), s = a * .7 + b; v = (M.v + gz * M.sky + s * M.wave + Math.max(0, a * (1.1 + b * .5) - .62) * M.glint * (1 - gz * .8)) * amb; wmask[row + x] = 1 + Math.max(0, Math.min(200, 100 + s * 60));
      } else { const T = M[lv]; v = T.r[M.s === 1 ? ti : ((fy * M.s * TS & TM) * TS) + (fx * M.s * TS & TM)] * (gl ? gl[g] / 128 : 1) * amb; if (M.wet) v += Math.max(0, n0 - .1) * M.wet * amb; }
      if (lampK) v += (M.water ? M.v * 1.6 : M[lv].r[ti]) * lampK * SPOT[row + x];
      v = v * f + q; const c = TONE[v > 1023 ? 1023 : v < 0 ? 0 : v | 0]; buf[row + x] = 0xff000000 | c << 16 | c << 8 | c;
    }
  }
}
// 水面に、地平線より上の景色を映す
function grMirror(S, horizon, t) {
  const hz = Math.round(horizon), k0 = S.water; for (let y = Math.max(0, hz + 1); y < H; y++) { const my = 2 * hz - y; if (my < 0) break; const row = y * W, dg = grEnv.F * grEnv.eye / (y - horizon) * .995, fade = k0 * Math.max(.15, 1 - (y - hz) / (H * .75)); for (let x = 0; x < W; x++) { const m = wmask[row + x]; if (!m || dbuf[row + x] < dg) continue; const s = m - 101, yy = Math.max(0, Math.min(hz, my + (s * .06 * (1 + (y - hz) * .06) | 0))), xx = Math.max(0, Math.min(W - 1, x + (s * .02 | 0))), a = buf[yy * W + xx] & 255, b = buf[row + x] & 255, v = b + (a - b) * fade | 0; buf[row + x] = 0xff000000 | v << 16 | v << 8 | v; } }
}

// 地獄の炎（TH3 3ND）：ここだけ、色がある
let grFireC = null;
function grFire(S, horizon, eye, F, t) {
  if (!grFireC) grFireC = Uint32Array.from({ length: 256 }, (_, i) => { const v = i / 255, r = Math.min(1, v * 2.5), g = Math.max(0, Math.min(1, (v - .46) * 1.75)), b = Math.max(0, Math.min(1, (v - .78) * 4)) * .85; return 0xff000000 | (b * 255) << 16 | (g * 255) << 8 | r * 255 | 0; });
  const nz = grNoise(), k = S.heat, C = grFireC, B = S.burn || 0; dbuf.fill(1e9);
  for (let x = 0; x < W; x++) { const az = grAz[x] * 81.4873, ln = grLn[x]; for (let y = 0, i = x; y < H; y++, i += W) {
    const e = (horizon - y) * ln; let v;
    if (e > -.05) { const s = e * 70, w = nz[((s * .5 + t * 34 & TM) * TS) + (az * .5 + 40 & TM)] * 9, a = nz[((s + t * 62 & TM) * TS) + (az + w & TM)], b = nz[((s * 2.2 + t * 118 & TM) * TS) + (az * 2 + w * 1.6 & TM)]; v = .5 + a * .34 + b * .16 - Math.max(0, e) * .3; }
    else { const d = eye / -e, u = az / 81.4873, X = (cam.x + Math.cos(u) * d) * 30, Y = (cam.y + Math.sin(u) * d) * 30, a = nz[((Y & TM) * TS) + (X & TM)], b = nz[((Y * 3 + t * 9 & TM) * TS) + (X * 3 & TM)]; v = Math.abs(a) < .13 ? .82 - Math.abs(a) * 2 : .1 + b * .07; v += Math.min(.34, d * .02); dbuf[i] = d; }
    // 自分の体から上がる炎：画面の下から、視界をなめるように立ちのぼる
    if (B) { const h = y / H, X = x / W, w = nz[((h * 40 + t * 46 & TM) * TS) + (X * 46 & TM)] * 7, a = nz[((h * 62 + t * 104 & TM) * TS) + (X * 84 + w + 17 & TM)], b = nz[((h * 130 + t * 190 & TM) * TS) + (X * 190 + w * 2 & TM)], q = (h - 1 + B) * 1.5 + a * .42 + b * .16; if (q > .04) { const m = Math.min(1, (q - .04) * 5); v += (Math.min(.93, .5 + a * .5 + b * .34 + Math.max(0, B - .9) * .7) - v) * m; } }
    v = v * k * 255 | 0; buf[i] = C[v < 0 ? 0 : v > 255 ? 255 : v];
  } }
}

// ---------- 最後の色の処理：灰色にして、調子を付ける ----------
let grRow = null;
function grPost(w) {
  const S = w.shady; if (S.fire && !(S.ash > 0)) return; if (S.fire) return grAsh(S); if (S.wx) grWeather(S); const n = W * H, lut = S.lut, inv = S.inv > 0 ? 255 : 0;
  for (let i = 0; i < n; i++) { const c = buf[i], v = lut[((c & 255) * 77 + (c >> 8 & 255) * 151 + (c >> 16 & 255) * 28) >> 8] ^ inv; buf[i] = 0xff000000 | v << 16 | v << 8 | v; }
  const t = performance.now() / 1000, calm = settings.calm ? .35 : 1;
  if (S.wob) { if (!grRow || grRow.length !== W) grRow = new buf.constructor(W); for (let y = 0; y < H; y++) { const s = (Math.sin(y * .05 / RK + t * 1.7) * 3 + Math.sin(y * .13 / RK - t * 2.6) * 1.6) * S.wob * calm * RK | 0; if (!s) continue; const r = y * W; grRow.set(buf.subarray(r, r + W)); for (let x = 0; x < W; x++) buf[r + x] = grRow[Math.max(0, Math.min(W - 1, x + s))]; } }
  if (S.tear > 0) for (let k = 0; k < 5; k++) { const h = l2Hash(k, t * 9 | 0), y0 = h * H | 0, hh = (4 + l2Hash(k, 3, t * 9 | 0) * 16) * RK | 0, s = (l2Hash(k, 7, t * 9 | 0) - .5) * 60 * S.tear * calm * RK | 0; if (!grRow || grRow.length !== W) grRow = new buf.constructor(W); for (let y = y0; y < Math.min(H, y0 + hh); y++) { const r = y * W; grRow.set(buf.subarray(r, r + W)); for (let x = 0; x < W; x++) buf[r + x] = grRow[((x + s) % W + W) % W]; } }
  if (S.dis > .01) grDust(S);
}
// 炎の色が抜けて、灰になる
function grAsh(S) { const k = Math.min(256, S.ash * 256 | 0), j = 256 - k, n = W * H; for (let i = 0; i < n; i++) { const c = buf[i], r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255, v = 34 + ((r * 77 + g * 151 + b * 28) >> 8) * .62; buf[i] = 0xff000000 | (b * j + v * k >> 8) << 16 | (g * j + v * k >> 8) << 8 | (r * j + v * k >> 8); } if (S.dis > .01) grDust(S); }
// 体が、粒になって浮き上がっていく
function grDust(S) {
  const T = performance.now() / 1000 * 14, z = LDM ? 1 : 2; for (let y = 0; y < H - 1; y++) { const q = S.dis * (.15 + .85 * y / H) * .5; for (let x = 0; x < W; x++) { const h = l2HashI(x / z | 0, (y + T * (1 + (x / z & 3)) * .5) / z | 0); if (h < q) buf[y * W + x] = h < q * .5 ? 0xffffffff : 0xff000000; } }
}
const l2HashI = (a, b) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
