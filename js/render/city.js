// ---------- 晴れた街の描画（Level 11 専用） ----------
// 順番：空 → 地面（車道・白線・歩道・芝） → ビルの壁（近い順に、縦 1 列ずつ） → 小物と部屋の中（suburb.js の sbQuads・sbCard）
// 日なたと日陰：太陽は無いのに、光は 45 度で差している。w.sh に「その場所で、どの高さまで日陰か」を持つので、壁にも地面にもビルの影が落ちる
const CT_R = 3, CT_M = 12;                                  // 影の細かさ（1 マスの標本数） / 影を持っておく区画の数（縦横）
const CT_SUN = [.962, .272];                                // 光の来るほう（水平方向）。ここではこれを「南」と呼ぶ
const CT_FAR = 150, ctFog = new Float32Array(1024);        // ビルを描く距離 / 霞の早見表（1/4 マスごと）
const ctTop = new Int16Array(W), ctTopD = new Float32Array(W);   // 列ごとに、もう壁で埋まっている高さと、その奥行き
const CT_AMB = [.6, .635, .67], CT_LIT = [.98, .93, .82];  // 空からの光 / 差し込む光

function ctShade(w, x, y) {                                  // 日陰の高さ
  const n = L11.S * CT_M * CT_R, gx = x * CT_R - .5, gy = y * CT_R - .5, ix = Math.floor(gx), iy = Math.floor(gy), tx = gx - ix, ty = gy - iy;
  const a = ix % n, b = (ix + 1) % n, c = (iy % n) * n, d = ((iy + 1) % n) * n, s = w.sh;
  const p = s[c + a] + (s[c + b] - s[c + a]) * tx, q = s[d + a] + (s[d + b] - s[d + a]) * tx;
  return p + (q - p) * ty;
}
function renderCity(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const inR = w.inB && w.inB.deep ? w.inB : null, cx = cam.x, cy = cam.y;
  for (let i = 0; i < 1024; i++) { sbExp[i] = Math.exp(-i / 16 * fogK); const d = i / 4; ctFog[i] = Math.exp(-d * fogK) * Math.max(0, Math.min(1, (CT_FAR - d) / 45)); }
  zbuf.fill(1e9); ctTop.fill(H); ctTopD.fill(0);
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL };
  if (w.under) { buf.fill(0xff000000); dbuf.fill(1e9); sbQuads(w.ug.q, env); return; }
  ctGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL);
  // ---- ビル ----
  sbVis.length = 0;
  for (const c of w.lays.values()) {
    if (!c.on) continue;
    for (const b of c.boxes) {
      if (inR && !l11Before(inR, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2) && b !== inR.box) continue;
      const nx = Math.max(b.x0, Math.min(b.x1, cx)) - cx, ny = Math.max(b.y0, Math.min(b.y1, cy)) - cy, d = Math.hypot(nx, ny);
      if (d > CT_FAR) continue;
      // 四隅がすべて画面の外なら描かない
      let bk = 0, l = 0, r = 0;
      for (let k = 0; k < 4; k++) { const x = (k & 1 ? b.x1 : b.x0) - cx, y = (k & 2 ? b.y1 : b.y0) - cy, z = x * dirX + y * dirY, t = y * dirX - x * dirY; if (z < 0) bk++; if (t < -z * pl) l++; if (t > z * pl) r++; }
      if (bk === 4 || l === 4 || r === 4) continue;
      sbVis.push([d, b]);
    }
  }
  sbVis.sort((a, b) => a[0] - b[0]);
  for (const [, b] of sbVis) {
    if (cy < b.y0) ctWall(w, env, b, b.x1, b.y0, b.x0, b.y0, 0, -1, 0); if (cy > b.y1) ctWall(w, env, b, b.x0, b.y1, b.x1, b.y1, 0, 1, 1);
    if (cx > b.x1) ctWall(w, env, b, b.x1, b.y1, b.x1, b.y0, 1, 0, 2); if (cx < b.x0) ctWall(w, env, b, b.x0, b.y0, b.x0, b.y1, -1, 0, 3);
  }
  // ---- 小物・木・部屋の中 ----
  sbVis.length = 0;
  const put = (x, y, r, far, f) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > far + r || z < -r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + r * half) return; sbVis.push([d - r * .5, f]); };
  for (const c of w.lays.values()) {
    if (!c.on) continue;
    for (const t of c.trees) { if (inR && !l11Before(inR, t.x, t.y)) continue; put(t.x, t.y, t.w / 2, 84, () => { const d = Math.hypot(t.x - cx, t.y - cy); t.tex = t.set[d < 9 ? 0 : d < 30 ? 1 : 2]; sbCard(t, env, plX, plY, w); }); }
    if (!c.ready) continue;
    for (const t of c.items) { if (inR && !l11Before(inR, t.x, t.y)) continue; put(t.x, t.y, t.r, t.far || 33, () => { sbQuads(t.q, env); if (t.sig) sbQuads(t.sig[w.sigP ^ (t.flip || 0)], env); }); }
    if (c.room) { const o = c.room; put(o.x, o.y, o.rad, 24, () => { sbQuads(inR === o ? o.deepQ : o.q, env); for (const g of o.goods) if (!g.taken) sbQuads(g.q, env); }); }
  }
  sbVis.sort((a, b) => a[0] - b[0]);
  for (const v of sbVis) v[1]();
}

// ---------- 空と地面 ----------
// 線の太さ a〜b のうち、この画素の幅 f に入る割合（遠くの細い線が、点々にちらつかないように）
const ctCov = (v, a, b, f) => { const l = v - f / 2 > a ? v - f / 2 : a, r = v + f / 2 < b ? v + f / 2 : b; return r > l ? (r - l) / f : 0; };
function ctGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL) {
  const f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], S = L11.S, SW = L11.SW, yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5)));
  // 空：地平線は白くかすみ、上へ行くほど淡い青緑。どこにも太陽は無い
  for (let y = 0; y < yh; y++) { const q = Math.min(1, (horizon - y) / (H * .95)), k = q * (2 - q), c = (a, b) => TONE[(a + (b - a) * k) | 0]; buf.fill(0xff000000 | (c(f2, 208) << 16) | (c(f1, 200) << 8) | c(f0, 172), y * W, y * W + W); }
  dbuf.fill(1e9, 0, yh * W);
  const lv = (T, d) => T[Math.min(T.length - 1, Math.max(0, Math.log2(TS * d * .9 / F + 1e-6) + .4 | 0))], lit0 = CT_LIT[0] * .92, lit1 = CT_LIT[1] * .92, lit2 = CT_LIT[2] * .92;
  for (let y = yh; y < H; y++) {
    const dist = F * eye / (y - horizon), row = y * W;
    dbuf.fill(dist, row, row + W);
    if (dist > CT_FAR) { buf.fill(0xff000000 | (TONE[f2 | 0] << 16) | (TONE[f1 | 0] << 8) | TONE[f0 | 0], row, row + W); continue; }
    const f = ctFog[Math.min(1023, dist * 4 | 0)], q = 1 - f, sx = dist * 2 * plX / W, sy = dist * 2 * plY / W, lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0;
    const A = lv(L11G.road, dist), B = lv(L11G.walk, dist), g0 = f0 * q, g1 = f1 * q, g2 = f2 * q, STEP = dist > 40 ? 1 : dist > 10 ? 2 : 4;
    const along = dist * dist / (F * eye), fpx = Math.abs(sx) + Math.abs(dirX) * along + 1e-4, fpy = Math.abs(sy) + Math.abs(dirY) * along + 1e-4;   // 1 画素が覆う広さ
    let fx = cam.x + dist * (dirX - plX), fy = cam.y + dist * (dirY - plY), ci = -1, cj = -1, c = null, X0 = 0, Y0 = 0, h = 0, dh = 0;
    for (let x = 0; x < W; x++, fx += sx, fy += sy) {
      if (x % STEP === 0) { if (!x) h = ctShade(w, fx, fy); const n = ctShade(w, fx + sx * STEP, fy + sy * STEP); dh = (n - h) / STEP; }
      const i = Math.floor(fx / S), j = Math.floor(fy / S);
      if (i !== ci || j !== cj) { ci = i; cj = j; X0 = i * S; Y0 = j * S; c = w.lays.get(i * 4096 + j) || w.blank; }
      const ux = fx - X0, uy = fy - Y0, lx = ux < S / 2, ly = uy < S / 2, a = lx ? ux - c.rl : S - ux - c.rr, b = ly ? uy - c.rt : S - uy - c.rb;
      let T = A, r, g, bb, mark = 0, cv = 1;
      if (a < 0 || b < 0) {                                  // 車道
        if (a >= 0 || b >= 0) {
          const e = a < 0 ? b : a, rw = a < 0 ? (lx ? c.rl : c.rr) : (ly ? c.rt : c.rb), t = a < 0 ? (lx ? ux : ux - S) : (ly ? uy : uy - S), at = t < 0 ? -t : t, up = a < 0 ? (ly ? 1 : -1) : (lx ? -1 : 1), fe = a < 0 ? fpy : fpx, ft = a < 0 ? fpx : fpy;
          if (e < 1.5) { if (ft > .45) { mark = 1; cv = .5 * ctCov(e, .35, 1.5, fe); } else if (e > .35 && ((t + 9) * 2.2 | 0) & 1) mark = 1; }              // 横断歩道
          else if (e < 1.72) { if (t * up > 0 && (cv = ctCov(e, 1.56, 1.72, fe)) > 0) mark = 1; }                     // 停止線
          else if (at < .085 + ft / 2 && (cv = ctCov(at, .035, .085, ft)) > 0) mark = 2;                                       // 黄色い中央線
          else if (rw > 3 && (fe > .9 || ((e * .55) % 1) < .5) && (cv = ctCov(at, rw / 2 - .035, rw / 2 + .035, ft) * (fe > .9 ? .5 : 1)) > 0) mark = 1;
        }
      } else { const m = a < b ? a : b; const fm = a < b ? fpx : fpy; if (m < SW) T = B; else T = lv(c.gt, dist); if (m < .11 + fm / 2 && (cv = ctCov(m, 0, .11, fm)) > 0) mark = 3; }
      const ti = (((fy * T.h) & (T.h - 1)) * T.w) + ((fx * T.w) & (T.w - 1));
      r = T.r[ti]; g = T.g[ti]; bb = T.b[ti];
      if (mark === 1) { r += (146 - r * .65) * cv; g += (145 - g * .65) * cv; bb += (138 - bb * .65) * cv; } else if (mark === 2) { r += (140 - r * .65) * cv; g += (108 - g * .65) * cv; bb += (24 - bb * .65) * cv; } else if (mark === 3) { if (c.red) { r += r * .16 * cv; g -= g * .48 * cv; bb -= bb * .54 * cv; } else { r *= 1 - .16 * cv; g *= 1 - .16 * cv; bb *= 1 - .16 * cv; } }
      const k = h <= 0 ? 1 : h >= .5 ? 0 : 1 - h * 2, lp = lampK ? lampK * SPOT[row + x] : 0;
      r = r * (CT_AMB[0] + lit0 * k + lp) * f + g0; g = g * (CT_AMB[1] + lit1 * k + lp) * f + g1; bb = bb * (CT_AMB[2] + lit2 * k + lp) * f + g2;
      buf[row + x] = 0xff000000 | (TONE[bb > 1023 ? 1023 : bb | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0];
      h += dh;
    }
  }
}

// ---------- ビルの壁 ----------
// 壁はまっすぐ立っているので、画面の縦 1 列では奥行きも日陰の高さも同じ。列ごとに、軒・上の階・1 階を塗る
function ctWall(w, env, b, ax, ay, bx, by, nx, ny, side) {
  const { dirX, dirY, F, horizon, eye, VL } = env, cx = cam.x, cy = cam.y, len = Math.hypot(bx - ax, by - ay);
  let la = (ay - cy) * dirX - (ax - cx) * dirY, da = (ax - cx) * dirX + (ay - cy) * dirY, lb = (by - cy) * dirX - (bx - cx) * dirY, db = (bx - cx) * dirX + (by - cy) * dirY, ua = 0, ub = len;
  const N = .08; if (da < N && db < N) return;
  if (da < N) { const t = (N - da) / (db - da); la += (lb - la) * t; ua = len * t; da = N; } else if (db < N) { const t = (N - db) / (da - db); lb += (la - lb) * t; ub = len * (1 - t); db = N; }
  const xa = W / 2 + F * la / da, xb = W / 2 + F * lb / db; if (xb <= xa) return;
  const xs = Math.max(0, Math.ceil(xa)), xe = Math.min(W - 1, Math.floor(xb)); if (xs > xe) return;
  const ia = 1 / da, ib = 1 / db, sp = 1 / (xb - xa), dz = (ib - ia) * sp, dq = (ub * ib - ua * ia) * sp, nl = Math.max(0, nx * CT_SUN[0] + ny * CT_SUN[1]), fc = b.fac, st = b.store, G = L11.G;
  const hole = b.hole && b.hole.side === side ? b.hole : null, h0 = hole ? len / 2 - hole.w / 2 : 0, h1 = hole ? len / 2 + hole.w / 2 : 0, tc = b.tint, am = side === 2 ? 1.04 : side === 1 ? 1 : .93;
  let iz = ia + dz * (xs - xa), uz = ua * ia + dq * (xs - xa), pu = -1;
  for (let x = xs; x <= xe; x++, iz += dz, uz += dq) {
    const d = 1 / iz, u = uz * d, ppu = F * iz; let lim = H;
    if (d >= ctTopD[x]) lim = ctTop[x];
    const yT = horizon - (b.H - eye) * ppu; if (yT >= lim) { pu = u; continue; }
    const f = ctFog[Math.min(1023, d * 4 | 0)]; if (f <= .004) { pu = u; continue; }
    const q = 1 - f, k = u / len, hs = nl ? ctShade(w, ax + (bx - ax) * k + nx * .4, ay + (by - ay) * k + ny * .4) : 99, yS = horizon - (hs - eye) * ppu;
    const du = pu < 0 ? d / F : Math.abs(u - pu); pu = u;
    const g0 = FOG[0] * q, g1 = FOG[1] * q, g2 = FOG[2] * q;
    // 1 区間を、日なたと日陰に分けて塗る
    const seg = (m, su, sv, za, zb) => {
      const ya = horizon - (zb - eye) * ppu, yb = Math.min(lim, horizon - (za - eye) * ppu); if (yb <= ya || ya >= H || yb <= 0) return;
      const rate = Math.max(m[0].h * sv / ppu, Math.min(du, 4 / ppu) * m[0].w * su * .7), T = m[Math.min(m.length - 1, Math.max(0, Math.log2(rate) + .5 | 0))];
      const col = ((u * su * T.w) | 0) & (T.w - 1), vs = sv / ppu * T.h, vo = (zb - (eye + (horizon - ya) / ppu)) * sv * T.h, base = za >= G || za < 0 ? -zb * sv * T.h : 0;
      const cut = Math.max(ya, Math.min(yb, yS));
      if (cut > ya) ctCol(x, ya, cut, ya, T, col, base + vo, vs, (CT_AMB[0] * am + CT_LIT[0] * nl) * tc[0] * f, (CT_AMB[1] * am + CT_LIT[1] * nl) * tc[1] * f, (CT_AMB[2] * am + CT_LIT[2] * nl) * tc[2] * f, g0, g1, g2, d, VL);
      if (cut < yb) ctCol(x, cut, yb, ya, T, col, base + vo, vs, CT_AMB[0] * am * .92 * tc[0] * f, CT_AMB[1] * am * .92 * tc[1] * f, CT_AMB[2] * am * .92 * tc[2] * f, g0, g1, g2, d, VL);
    };
    const lo = b.z0 || 0, open = hole && u > h0 && u < h1;
    seg(L11G.cap, 1, 1, b.H - .16, b.H);
    seg(fc.m, fc.su, fc.sv, Math.max(lo, G), b.H - .16);
    if (!lo) seg(st.m, st.su, 1 / G, open ? hole.z : 0, G);
    if (!lo && !open && yT < ctTop[x]) { if (d >= ctTopD[x] || ctTop[x] === H) { ctTop[x] = Math.max(0, Math.ceil(yT)); ctTopD[x] = Math.max(d, ctTopD[x]); } }
  }
}
function ctCol(x, ya, yb, y0, T, col, v0, vs, kr, kg, kb, g0, g1, g2, d, VL) {
  const a = Math.max(0, Math.ceil(ya)), e = Math.min(H - 1, Math.ceil(yb) - 1), tw = T.w, m = T.h - 1, lp = VL ? VL * 1.35 / (1 + d * d * .16) : 0;
  let v = v0 + (a - y0) * vs + T.h * 4096;
  for (let y = a, i = a * W + x; y <= e; y++, i += W, v += vs) {
    if (d >= dbuf[i]) continue;
    const t = ((v | 0) & m) * tw + col, l = lp ? lp * SPOT[i] : 0;
    const r = T.r[t] * (kr + l) + g0, g = T.g[t] * (kg + l) + g1, b = T.b[t] * (kb + l) + g2;
    buf[i] = 0xff000000 | (TONE[b > 1023 ? 1023 : b | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0]; dbuf[i] = d;
  }
}
