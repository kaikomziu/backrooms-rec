// ---------- 血に染まった森の描画（Level 14 専用） ----------
// 順番：空と月 → 落ち葉の地面 → 地面の特別な所（滝壺・星空・黄色い所・穴・灯り）→ 木の根もとの影 → 木（円柱）・枝・草・岩などを近い順に → 炎
// 霧の色は、画面の高さで変わる（上は青、地平線は紫、地面の先は赤）。foR・foG・foB に行ごとの色を入れておく
const foR = new Float32Array(PH), foG = new Float32Array(PH), foB = new Float32Array(PH), foVis = [];
const FO_ASIN = Float32Array.from({ length: 513 }, (_, i) => Math.asin(Math.max(-1, Math.min(1, i / 256 - 1)))), FO_NZ = Float32Array.from({ length: 513 }, (_, i) => Math.sqrt(Math.max(0, 1 - (i / 256 - 1) ** 2)));
const foPut = (i, r, g, b) => { buf[i] = 0xff000000 | (TONE[b > 1023 ? 1023 : b | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0]; };

function renderForest(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK);
  zbuf.fill(1e9);
  const cx = cam.x, cy = cam.y, pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL, a: Math.atan2(dirY, dirX) }, far = LDM ? 19 : 27;
  foSky(w, env, plX, plY);
  foGround(w, env, plX, plY);
  for (const p of w.pools) if (Math.hypot(p.x - cx, p.y - cy) < p.r + 24) foPool(w, p, env, plX, plY);
  foVis.length = 0;
  const see = (x, y, r, lim) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY; return dx * dx + dy * dy < (lim + r) ** 2 && z > -r && Math.abs(dy * dirX - dx * dirY) < Math.max(0, z) * pl + r * half ? z : -99; };
  for (const c of w.chunks.values()) {
    for (const t of c.trees) {
      const z = see(t.x, t.y, 2.4, far); if (z < .2) continue;
      const lat = (t.y - cy) * dirX - (t.x - cx) * dirY, on = Math.abs(lat) < z * pl + .9;
      if (on) { if (z < 13) foShadow(t, z, lat, env); foVis.push([z - t.r, () => foTrunk(w, t, z, lat, env)]); }
      if (z > .9) { const T = L14B.crown[t.cr], k = t.k * .92, y = t.yel || 0; foVis.push([z + .05, () => foCard(T, z + .05, lat + (t.ly * dirX - t.lx * dirY) * t.cz, t.cz, t.ch, t.ch * .77, [k * (1 + y), k * (1 + y * 1.6), k * (1 - y * .5)], env, 0)]); }
    }
    for (const t of c.items) if (see(t.x, t.y, t.r, 32) > -90) foVis.push([Math.hypot(t.x - cx, t.y - cy) - t.r * .6, () => {
      if (t.st) for (const s of t.st) for (let k = 1; k < 8; k += 2) s.q.U[k] = s.U[k] - w.t * 1.15;               // 水が流れ落ちる
      if (t.sign) { const on = Math.sin(w.t * 1.3) + Math.sin(w.t * 7.1) * .5 > -1.1 && Math.random() > .03 ? 1 : .22; for (const q of t.sign) q.cr = q.cg = q.cb = on; }
      sbQuads(t.q, env);
    }]);
    for (const t of c.cards) { const z = see(t.x, t.y, 1, far); if (z > .3) { const lat = (t.y - cy) * dirX - (t.x - cx) * dirY; foVis.push([z, () => foCard(t.tex, z, lat, 0, t.h, t.w, [t.k, t.k, t.k], env, t.moon && Math.sin(L14.MOON - env.a) < 0 ? 1 : 0)]); } }
  }
  // ---- 草とシダ ----
  const G = LDM ? .95 : .7, FR = 8.5, R = Math.ceil(FR / G), bx = Math.floor(cx / G), by = Math.floor(cy / G);
  const pools = w.pools.filter(p => p.k !== 'glow' && p.k !== 'pale' && Math.hypot(p.x - cx, p.y - cy) < FR + p.r);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const X = bx + i, Y = by + j; if (l9Hash(X, Y, 45) < .42 + .3 * Math.sin(X * G * .31) * Math.sin(Y * G * .27)) continue;
    const x = (X + l9Hash(X, Y, 41)) * G, y = (Y + l9Hash(X, Y, 42)) * G, dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, lat = dy * dirX - dx * dirY;
    if (z < .5 || z > FR || Math.abs(lat) > z * pl + .4 || pools.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < p.r * p.r)) continue;
    const s = (.13 + l9Hash(X, Y, 43) * .2) * Math.min(1, (FR - z) * .6), k = .62 + l9Hash(X, Y, 46) * .4;
    foVis.push([z, () => foCard(L14B.grass[(l9Hash(X, Y, 44) * 4) | 0], z, lat, 0, s, s * 1.6, [k, k, k], env, X & 1)]);
  }
  foVis.sort((a, b) => a[0] - b[0]);
  for (const v of foVis) v[1]();
  for (const f of w.fires) foFire(w, f, env);
  for (const f of w.src) if (f.k === 'fall') foSpray(w, f, env);
}

// ---------- 空：上は青い闇、地平線は紫。月は、いつも同じ方角に浮かんでいる ----------
function foSky(w, env, plX, plY) {
  const { dirX, dirY, F, horizon } = env, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5))), fl = FOG[0] / w.fog[0], S = H * .95;
  for (let y = 0; y < H; y++) {
    const e = (horizon - y) / S, q = Math.max(0, Math.min(1, e)), k = 1 - (1 - q) * (1 - q), d = Math.max(0, Math.min(1, -e * 6));
    foR[y] = ((94 - 66 * k) * (1 - d) + 128 * d) * fl; foG[y] = ((44 - 2 * k) * (1 - d) + 30 * d) * fl; foB[y] = ((112 - 14 * k) * (1 - d) + 62 * d) * fl;
    if (y < yh) buf.fill(0xff000000 | (TONE[foB[y] | 0] << 16) | (TONE[foG[y] | 0] << 8) | TONE[foR[y] | 0], y * W, y * W + W);
  }
  dbuf.fill(1e9, 0, yh * W);
  if (w.starK > .02) for (let y = 0; y < yh; y++) for (let x = 0; x < W; x++) {                             // 星空の地面のそばでは、空にも星が見える
    const v = foStarAt(env, x, horizon - y); if (v) { const k = v * w.starK * .8; foPut(y * W + x, foR[y] + k, foG[y] + k, foB[y] + k); }
  }
  const mx = Math.cos(L14.MOON), my = Math.sin(L14.MOON), z = mx * dirX + my * dirY; if (z < .12) return;
  const X = W / 2 + F * (my * dirX - mx * dirY) / z, Y = horizon - F * .5 / z, r = F * .062 / z * (1 + w.moonK * .5), g = r * 6;
  for (let y = Math.max(0, Y - g | 0); y < Math.min(yh, Y + g); y++) for (let x = Math.max(0, X - g | 0); x < Math.min(W, X + g); x++) {
    const u = (x + .5 - X) / r, v = (y + .5 - Y) / r, d = Math.hypot(u, v); if (d > 6) continue;
    const m = d < 1 ? 1 : d < 1.12 ? (1.12 - d) / .12 : 0, h = (1 - d / 6) ** 3 * (100 + 90 * w.moonK), c = m ? (1 - .17 * Math.max(0, Math.sin(u * 3.1 + 1) * Math.sin(v * 2.7 - .6) + .5 * Math.sin(u * 6 - v * 5))) * m : 0;
    foPut(y * W + x, foR[y] + h * .72 + c * 228, foG[y] + h * .66 + c * 210, foB[y] + h + c * 206);
  }
}
// 画面の横位置と、地平線からの画素数 → 星の明るさ
const foCA = new Float32Array(PW), foCB = new Float32Array(PW), foCC = new Float32Array(PW);
let foStF = 0, foStT = new Float32Array(PW), foStC = new Float32Array(PW);
function foStarAt(env, x, dy) {
  if (foStF !== env.F * W) { foStF = env.F * W; for (let i = 0; i < W; i++) { const t = (i + .5 - W / 2) / env.F; foStT[i] = Math.atan(t); foStC[i] = 1 / Math.sqrt(1 + t * t); } }
  const k = dy / env.F * foStC[x], el = k / (1 + .28 * k * k), az = (env.a + foStT[x]) * (FO_SW / 6.283185);
  return foStar[Math.min(FO_SH - 1, el * (FO_SH / 1.5708) | 0) * FO_SW + ((az | 0) + FO_SW * 4) % FO_SW];
}

// ---------- 地面 ----------
function foGround(w, env, plX, plY) {
  const { dirX, dirY, F, horizon, eye, VL } = env, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5))), L = L14T.leaf, STEP = 8;
  const patch = (x, y) => .82 + .16 * Math.sin(x * .41) * Math.sin(y * .37) + .13 * Math.sin(x * .13 - y * .17) + .08 * Math.sin(x * 1.3 + y * .9);
  for (let y = yh; y < H; y++) {
    const dist = F * eye / (y - horizon), row = y * W, f0 = foR[y], f1 = foG[y], f2 = foB[y];
    dbuf.fill(dist, row, row + W);
    if (dist > 70) { buf.fill(0xff000000 | (TONE[f2 | 0] << 16) | (TONE[f1 | 0] << 8) | TONE[f0 | 0], row, row + W); continue; }
    const f = sbExp[Math.min(1023, dist * 16 | 0)], q = 1 - f, c = L[dist > 3.2 ? 'far' : 'near'], sx = dist * 2 * plX / W, sy = dist * 2 * plY / W, lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0;
    let fx = cam.x + dist * (dirX - plX), fy = cam.y + dist * (dirY - plY), m = patch(fx, fy), dm = 0;
    const g0 = f0 * q, g1 = f1 * q, g2 = f2 * q;
    for (let x = 0; x < W; x++) {
      if (x % STEP === 0) dm = (patch(fx + sx * STEP, fy + sy * STEP) - m) / STEP;
      const ti = ((fy * TS) & TM) * TS + ((fx * TS) & TM), l = (m + (lampK ? lampK * SPOT[row + x] : 0)) * f;
      foPut(row + x, c.r[ti] * l * 1.06 + g0, c.g[ti] * l + g1, c.b[ti] * l * 1.12 + g2);
      fx += sx; fy += sy; m += dm;
    }
  }
}
// 地面の円い場所。行ごとに円と交わる範囲だけを塗り直す
function foPool(w, p, env, plX, plY) {
  const { dirX, dirY, F, horizon, eye, VL } = env, ex = p.x - cam.x, ey = p.y - cam.y, lat = ey * dirX - ex * dirY, dep = ex * dirX + ey * dirY, R0 = p.r * (1 + p.w), t = w.t;
  if (dep < -R0) return;
  const yh = Math.max(0, Math.ceil(horizon + .5)), ph = l9Hash(p.x * 7, p.y * 7) * 6, safe = p.r * (1 - p.w) * .9, stars = p.k === 'stars', T = p.k === 'yellow' ? L14T.leaf : null;
  if (stars) { foStarAt(env, 0, 0); for (let x = 0; x < W; x++) { const a = env.a + foStT[x]; foCA[x] = Math.sin(a * 3 + 1); foCB[x] = Math.sin(a * 2 + 2); foCC[x] = Math.cos(a * 2 + 2); } }   // 星雲の濃淡（列ごと）
  for (let y = yh; y < H; y++) {
    const ns = stars ? Math.sin((y - horizon) / F * 5) : 0, nc = stars ? Math.cos((y - horizon) / F * 5) : 0;
    const dist = F * eye / (y - horizon), dz = dist - dep, h2 = R0 * R0 - dz * dz; if (h2 <= 0 || dist > 45) continue;
    const h = Math.sqrt(h2), x0 = Math.max(0, Math.ceil(W / 2 + F * (lat - h) / dist)), x1 = Math.min(W - 1, Math.floor(W / 2 + F * (lat + h) / dist)), row = y * W, f = sbExp[Math.min(1023, dist * 16 | 0)], q = 1 - f, f0 = foR[y] * q, f1 = foG[y] * q, f2 = foB[y] * q;
    for (let x = x0; x <= x1; x++) {
      const u = (x + .5 - W / 2) / F * dist - lat, rr = Math.sqrt(u * u + dz * dz), i = row + x;
      if (stars && rr < safe) {                                                                            // 縁から離れた所：星と星雲だけ
        const s0 = foStarAt(env, x, y - horizon), s = s0 > 150 ? s0 * (.75 + .25 * Math.sin(t * 5 + x * 7 + y * 3)) : s0, c = Math.max(0, foCA[x] * (ns * foCC[x] + nc * foCB[x])) * 46; foPut(i, 8 + c * .9 + s, 7 + c * .5 + s, 24 + c * 1.7 + s * 1.1); continue;
      }
      if (p.k === 'glow' || p.k === 'pale') {                                                              // 炎の照り返し / 店の明かり
        const k = (1 - rr / p.r); if (k <= 0) continue; const v = buf[i], a = k * k * (p.k === 'glow' ? 1.7 + .35 * Math.sin(t * 9) + .2 * Math.sin(t * 23) : 1.1) * f, r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255;
        if (p.k === 'glow') foPut(i, r * (1 + a) + 70 * a, g * (1 + a) + 38 * a, b * (1 + a * .3)); else foPut(i, r * (1 + a) + 26 * a, g * (1 + a) + 24 * a, b * (1 + a) + 14 * a); continue;
      }
      // 円の縁を波打たせる。X・Y はその画素の場所
      const X = cam.x + dirX * dist - dirY * (u + lat), Y = cam.y + dirY * dist + dirX * (u + lat), an = Math.atan2(Y - p.y, X - p.x), rim = p.r * (1 + p.w * (.5 * Math.sin(an * 3 + ph) + .3 * Math.sin(an * 7 - ph * 2) + .2 * Math.sin(an * 13 + ph * 3))), e = (rim - rr) / p.r;
      if (e <= 0) continue;
      const lamp = VL ? VL * 1.35 / (1 + dist * dist * .16) * SPOT[i] : 0;
      if (p.k === 'yellow') {
        const k = Math.min(1, e * 2.2), ti = ((Y * TS) & TM) * TS + ((X * TS) & TM), c = T[dist > 3.2 ? 'far' : 'near'], l = (c.r[ti] / 150 * .8 + c.g[ti] / 200) * (.8 + lamp) * f, v = buf[i];
        foPut(i, (v & 255) * (1 - k) + (216 * l + f0) * k, (v >> 8 & 255) * (1 - k) + (170 * l + f1) * k, (v >> 16 & 255) * (1 - k) + (34 * l + f2 * .6) * k);
      } else if (p.k === 'hole') {
        const k = Math.min(1, e * 3.2), v = buf[i], l = (1 - k) ** 2 * .7; foPut(i, (v & 255) * l, (v >> 8 & 255) * l, (v >> 16 & 255) * l);
      } else if (p.k === 'thin') {                                                                         // 薄い地面：下に、青い空と草の色が透ける
        const k = Math.min(1, e * 2.4) * (.62 + .16 * Math.sin(t * 1.3 + X * 4) + .14 * Math.sin(Y * 5 - t)), g = .5 + .5 * Math.sin(X * 1.7 + Math.sin(Y * 1.3 + t * .3)), l = (.7 + lamp * .4) * f, v = buf[i];
        foPut(i, (v & 255) * (1 - k * .8) + (112 + g * 40) * l * k, (v >> 8 & 255) * (1 - k * .8) + (176 + g * 20) * l * k, (v >> 16 & 255) * (1 - k * .8) + (218 - g * 130) * l * k);
      } else if (p.k === 'blood') {                                                                        // 滝壺：波紋の立つ、血の色の水面
        const k = Math.min(1, e * 9), rp = Math.sin(rr * 9 - t * 5.5 + Math.sin(an * 5) * .8) * .5 + Math.sin(X * 11 + t * 2) * Math.sin(Y * 9 - t * 1.7) * .5, s = Math.max(0, rp - .45) * 170 * f, v = buf[i], l = (.62 + .16 * rp + lamp) * f, foam = Math.max(0, .42 - rr / p.r) * (1.2 + rp) * 190 * f, bc = BLOOD.pool, bs = BLOOD.foam;   // 色は設定の「血の色」
        foPut(i, (v & 255) * (1 - k) + (bc[0] * l + f0 + (s + foam) * bs[0]) * k, (v >> 8 & 255) * (1 - k) + (bc[1] * l + f1 + (s + foam) * bs[1]) * k, (v >> 16 & 255) * (1 - k) + (bc[2] * l + f2 + (s + foam) * bs[2]) * k);
      } else {                                                                                             // 星空：地面の下に、どこまでも深い空
        const k = Math.min(1, e * 14), s = foStarAt(env, x, y - horizon), n = foCA[x] * (ns * foCC[x] + nc * foCB[x]), tw = s > 150 ? .75 + .25 * Math.sin(t * 5 + x * 7 + y * 3) : 1, c = Math.max(0, n) * 46, edge = Math.max(0, 1 - e * 14) * 90, v = buf[i];
        foPut(i, (v & 255) * (1 - k) + (8 + c * .9 + s * tw + edge) * k, (v >> 8 & 255) * (1 - k) + (7 + c * .5 + s * tw + edge * .5) * k, (v >> 16 & 255) * (1 - k) + (24 + c * 1.7 + s * tw * 1.1 + edge * 1.2) * k);
      }
    }
  }
}
// 木の根もとの影
function foShadow(t, d, lat, env) {
  const { F, horizon, eye } = env, R = t.r * 3.4 + .1, y0 = Math.max(0, Math.ceil(horizon + F * eye / (d + R))), y1 = Math.min(H - 1, d - R > .1 ? Math.floor(horizon + F * eye / (d - R)) : H - 1);
  for (let y = y0; y <= y1; y++) {
    const z = F * eye / (y - horizon), dz = z - d, h2 = R * R - dz * dz; if (h2 <= 0) continue;
    const h = Math.sqrt(h2), c = W / 2 + F * lat / z, r = F * h / z;
    for (let x = Math.max(0, Math.ceil(c - r)), e = Math.min(W - 1, Math.floor(c + r)); x <= e; x++) { const u = (x - c) / F * z, k = 1 - .62 * (1 - (u * u + dz * dz) / (R * R)), i = y * W + x, v = buf[i]; buf[i] = 0xff000000 | (((v >> 16 & 255) * k) << 16) | (((v >> 8 & 255) * k) << 8) | ((v & 255) * k); }
  }
}

// ---------- 木の幹：円柱。根もとが広がり、上へ行くほど細く、少し曲がる ----------
function foTrunk(w, t, d, lat, env) {
  const { dirX, dirY, F, horizon, eye, VL } = env, px = F / d, y1 = Math.min(H - 1, Math.floor(horizon + px * eye)), y0 = Math.max(0, Math.ceil(horizon - px * (t.hz - eye)));
  const T = L14T.bark[d > 4 ? 'far' : 'near'], f = sbExp[Math.min(1023, d * 16 | 0)], q = 1 - f, A = Math.atan2(cam.y - t.y, cam.x - t.x), lx = t.ly * dirX - t.lx * dirY, bend = t.b * Math.cos(t.p - A), lampK = VL ? VL * 1.35 / (1 + d * d * .16) : 0, yel = t.yel || 0;
  const cr = t.k * (1 + yel * 1.1), cg = t.k * (1 + yel * 2.6), cb = t.k * (1 - yel * .5), rep = Math.max(1, Math.round(t.r * 9)), gt = t.glitch ? Math.floor(w.t * 11) : 0;
  for (let y = y0; y <= y1; y++) {
    const z = eye + (horizon - y) / px, r = t.r * (Math.max(.25, 1 - z * .07) + .85 * Math.exp(-z * 6.5)), hw = r * px;
    let c = W / 2 + px * (lat + lx * z + bend * Math.sin(z * .55)), hue = 0;
    if (gt) { const b = Math.floor(z * 9), h = l9Hash(b, gt); if (h < .34) c += (l9Hash(b, gt, 2) - .5) * px * .55; if (h < .2) hue = 1 + (h * 15 | 0); }
    const x0 = Math.max(0, Math.ceil(c - hw - .5)), x1 = Math.min(W - 1, Math.floor(c + hw - .5)); if (x0 > x1) continue;
    const row = y * W, tv = ((Math.floor(z * TS * .6) & TM) ^ TM) * TS, f0 = foR[y] * q, f1 = foG[y] * q, f2 = foB[y] * q, damp = .6 + .4 * Math.min(1, z * 1.6);
    for (let x = x0; x <= x1; x++) {
      const i = row + x, k = ((x + .5 - c) / hw * 256 + 256) | 0, nz = FO_NZ[k], e = d - r * nz; if (e >= dbuf[i]) continue;
      const an = A - FO_ASIN[k], ti = tv + (Math.floor((an * .15915 + t.u) * rep * TS) & TM), m = Math.max(0, Math.cos(an - L14.MOON)), am = (.2 + .16 * nz) * damp, lp = lampK ? lampK * SPOT[i] * (.35 + .65 * nz) : 0;
      let r0 = T.r[ti] * cr * (am * 1.02 + m * .3 + lp), g0 = T.g[ti] * cg * (am + m * .44 + lp), b0 = T.b[ti] * cb * (am * 1.35 + m * .72 + lp);
      if (t.fk) { const o = Math.max(0, Math.cos(an - t.fa)) * t.fk * Math.exp(-z * .45) * (1 + .2 * Math.sin(w.t * 9)); r0 += T.r[ti] * o * 1.7; g0 += T.g[ti] * o * 1.6; b0 += T.b[ti] * o * .4; }
      if (t.note || t.arrow) {
        const D = t.note || t.arrow; let da = an - D.a; da = Math.atan2(Math.sin(da), Math.cos(da)); const u = -da * r;    // u：見る側から右向き
        if (t.note) { const v = z - .5; if (Math.abs(da) < 1.25 && Math.abs(v) < .15 && Math.abs(u) < .13) { const ln = Math.floor((v + .15) * 42), ink = Math.abs(u) < .1 && ln % 2 === 1 && ln > 1 && l9Hash(Math.floor(u * 90), ln, D.id) > .25, s = ink ? .34 : 1, l = .62 + .35 * nz + lp; r0 = 214 * s * l; g0 = 196 * s * l; b0 = 184 * s * l; } }
        else if (Math.abs(da) < 1.35) { const v = z - .66, a = u * D.r + v * D.u, b = Math.abs(-u * D.u + v * D.r); if ((a > -.17 && a < .05 && b < .024) || (a > .02 && a < .17 && b < (.17 - a) * .85) || (l9Hash(Math.floor(u * 40), D.i) < .1 && v < 0 && v > -.34 && a < .02 && Math.abs(u) < .12)) { const l = .7 + .3 * nz + lp; r0 = 236 * l; g0 = 214 * l; b0 = 206 * l; } }
      }
      if (hue) { const l = 90 + T.r[ti]; r0 = hue === 2 ? 20 : l * 1.5; g0 = hue === 1 ? 10 : l * 1.4; b0 = hue === 3 ? 20 : l * 1.6; }
      foPut(i, r0 * f + f0, g0 * f + f1, b0 * f + f2); dbuf[i] = e;
    }
  }
}
// ---------- こちらを向く 1 枚の絵（枝・草・動かない存在） ----------
function foCard(T, d, lat, z0, h, wd, k, env, flip) {
  const { F, horizon, eye, VL } = env, px = F / d, bot = horizon + px * (eye - z0), top = bot - h * px, wp = wd * px, L = W / 2 + px * lat - wp / 2, tw = T.w, th = T.h;
  const y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(bot)), x0 = Math.max(0, Math.ceil(L)), x1 = Math.min(W - 1, Math.floor(L + wp)); if (x0 > x1 || y0 > y1) return;
  const f = sbExp[Math.min(1023, d * 16 | 0)], q = 1 - f, lampK = VL ? VL * 1.35 / (1 + d * d * .16) : 0, A = T.a, du = tw / wp;
  for (let y = y0; y <= y1; y++) {
    const vy = Math.min(th - 1, (y - top) / (h * px) * th | 0) * tw, f0 = foR[y] * q, f1 = foG[y] * q, f2 = foB[y] * q;
    for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
      if (d >= dbuf[i]) continue; let u = Math.min(tw - 1, (x - L) * du | 0); if (flip) u = tw - 1 - u; const ti = vy + u; if (!A[ti]) continue;
      const lp = lampK ? lampK * SPOT[i] : 0; foPut(i, T.r[ti] * (k[0] + lp) * f + f0, T.g[ti] * (k[1] + lp) * f + f1, T.b[ti] * (k[2] + lp) * f + f2); dbuf[i] = d;
    }
  }
}
// ---------- 剣にまとわりつく炎：明るさを足していく ----------
function foFire(w, o, env) {
  const { dirX, dirY, F, horizon, eye } = env, rx = o.x - cam.x, ry = o.y - cam.y, d = rx * dirX + ry * dirY; if (d < .25 || d > 26) return;
  const px = F / d, lat = ry * dirX - rx * dirY, k = sbExp[Math.min(1023, d * 16 | 0)], n = LDM ? 14 : 30;
  for (let p = 0; p < n; p++) {
    const s = l9Hash(p, 3), t = (w.t * (.7 + s * .6) + s * 7) % 1, z = .06 + s * .55 + t * .42, r = (.085 - t * .06) * px, X = W / 2 + px * (lat + Math.sin(w.t * 5 + p * 2.1) * .035 + (l9Hash(p, 4) - .5) * .09), Y = horizon + px * (eye - z), a = (1 - t) * k * .75;
    for (let y = Math.max(0, Math.ceil(Y - r * 1.7)); y <= Math.min(H - 1, Y + r * 1.7); y++) for (let x = Math.max(0, Math.ceil(X - r)); x <= Math.min(W - 1, X + r); x++) {
      const i = y * W + x, u = (x - X) / r, v = (y - Y) / (r * 1.7), e = 1 - u * u - v * v; if (e <= 0 || dbuf[i] < d - .15) continue;
      const c = buf[i], b = e * a * 130; foPut(i, (c & 255) + b * 1.5, (c >> 8 & 255) + b * (.95 - t * .5), (c >> 16 & 255) + b * .28);
    }
  }
}
// ---------- 滝壺から立つ、赤い水けむり ----------
function foSpray(w, o, env) {
  const { dirX, dirY, F, horizon, eye } = env, n = LDM ? 8 : 18;
  for (let p = 0; p < n; p++) {
    const t = (w.t * (.16 + l9Hash(p, 5) * .12) + l9Hash(p, 6)) % 1, u = (l9Hash(p, 7) - .5) * 2.8, v = .9 - l9Hash(p, 8) * .6 - t * .8, c = Math.cos(o.a), s = Math.sin(o.a), rx = o.x + u * c - (1.1 + v) * -s * .6 - cam.x, ry = o.y + u * s + (1.1 + v) * c * .6 - cam.y, d = rx * dirX + ry * dirY;
    if (d < .6 || d > 24) continue;
    const px = F / d, X = W / 2 + px * (ry * dirX - rx * dirY), Y = horizon + px * (eye - .1 - t * .75), r = px * (.28 + t * .5), a = Math.sin(t * 3.14) * sbExp[d * 16 | 0] * 34;
    for (let y = Math.max(0, Math.ceil(Y - r)); y <= Math.min(H - 1, Y + r); y++) for (let x = Math.max(0, Math.ceil(X - r)); x <= Math.min(W - 1, X + r); x++) {
      const e = 1 - ((x - X) ** 2 + (y - Y) ** 2) / (r * r), i = y * W + x; if (e <= 0 || dbuf[i] < d - .3) continue; const q = buf[i], b = e * e * a; foPut(i, (q & 255) + b * BLOOD.foam[0], (q >> 8 & 255) + b * BLOOD.foam[1], (q >> 16 & 255) + b * BLOOD.foam[2]);
    }
  }
}
