// ---------- 夜の郊外の描画（Level 9 専用） ----------
// マス目の壁ではなく、向きの自由な面（傾いた屋根・回した家）を描く。明るさは色つきで、面の角に焼き込んである
// 順番：空 → 地面（道・歩道・芝・濡れた路面の映り込み） → 面（近い順） → 木と草 → 霧の中の街灯のにじみ → 雨
const SB_FAR = 34;                                    // 面を描く距離
const sbExp = new Float32Array(1024);                  // 霧の効き方の早見表（距離 1/16 マスごと）
let GW3 = W / 3, GH3 = H / 3;                         // にじみは 1/3 の細かさで計算してぼかす
const sbGlow = new Float32Array(GW3 * GH3 * 3);
const sbA = Array.from({ length: 8 }, () => new Float64Array(9)), sbB = Array.from({ length: 8 }, () => new Float64Array(9));
const sbVis = [];

function renderSuburb(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK);
  zbuf.fill(1e9);
  const wx = w.weather, cx = cam.x, cy = cam.y;
  const lamps = l9Near(w, cx, cy).flatMap(c => c.lamps).map(l => ({ l, dx: l.x - cx, dy: l.y - cy })).map(o => (o.d = Math.hypot(o.dx, o.dy), o.z = o.dx * dirX + o.dy * dirY, o)).sort((a, b) => a.d - b.d);
  sbGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL, lamps, wx);

  // ---- 面：近い物から描く（奥の画素を塗らずに済む） ----
  sbVis.length = 0;
  const half = Math.hypot(1, Math.hypot(plX, plY)), put = (x, y, r, far, f) => { const dx = x - cx, dy = y - cy, z = dx * dirX + dy * dirY, d = Math.hypot(dx, dy); if (d > far + r || z < -r || Math.abs(dy * dirX - dx * dirY) > (Math.max(0, z)) * Math.hypot(plX, plY) + r * half) return; sbVis.push([d - r * .5, f]); };
  const env = { dirX, dirY, F, horizon, eye, VL };
  for (const c of l9Near(w, cx, cy)) {
    if (!c.ready) continue;
    for (const h of c.houses) put(h.x, h.y, h.rad + .8, SB_FAR, () => { if (h.near) { sbQuads(h.near.out, env); sbQuads(h.near.door, env); sbQuads(h.near.in, env); } else sbQuads(h.far, env); });
    for (const p of c.posts) put(p.x, p.y, p.r || 1.3, p.r ? 22 : SB_FAR, () => sbQuads(p.q, env));
    for (const t of c.trees) put(t.x, t.y, t.w / 2, 26, () => sbCard(t, env, plX, plY, w));
  }
  sbTufts(w, put, env, plX, plY);
  sbVis.sort((a, b) => a[0] - b[0]);
  for (const v of sbVis) v[1]();

  sbHaze(w, dirX, dirY, plX, plY, F, horizon, eye, lamps, wx);
  if (wx.rain > .02) sbRain(w, dirX, dirY, plX, plY, F, horizon, eye, VL, wx);
}

// ---------- 空と地面 ----------
function sbGround(w, dirX, dirY, plX, plY, F, horizon, eye, VL, lamps, wx) {
  const V = w.view, N = V.N, RES = L9.RES, RW = L9.RW, T = L9T, leaves = T.leaves.near;
  const f0 = FOG[0], f1 = FOG[1], f2 = FOG[2];
  const yh = Math.max(0, Math.min(H, Math.ceil(horizon + .5)));
  // 空：月も星も無い。地平線のあたりだけ、霧がわずかに明るい
  for (let y = 0; y < yh; y++) {
    const q = Math.max(0, 1 - (horizon - y) / (H * .5)), k = .3 + .7 * q * q, c = 0xff000000 | (f2 * k << 16) | (f1 * k << 8) | (f0 * k);
    buf.fill(c, y * W, y * W + W);
  }
  dbuf.fill(1e9, 0, yh * W);
  const near = lamps.filter(o => o.d < 26).slice(0, LDM ? 4 : 7), nl = near.length, wet = wx.wet, tt = performance.now() * .001;
  const STEP = 6;
  for (let y = yh; y < H; y++) {
    const dist = F * eye / (y - horizon), row = y * W;
    if (dist > 60) { buf.fill(0xff000000 | (f2 << 16) | (f1 << 8) | (f0 | 0), row, row + W); dbuf.fill(dist, row, row + W); continue; }
    dbuf.fill(dist, row, row + W);
    const f = sbExp[Math.min(1023, dist * 16 | 0)], q = 1 - f, lv = dist > 4 ? 'far' : 'near';
    const tA = T.asphalt[lv], tC = T.conc[lv], tW = T.walk[lv], tL = T.lawn[lv], tF = T.field[lv];
    const sx = dist * 2 * plX / W, sy = dist * 2 * plY / W;
    let fx = cam.x + dist * (dirX - plX), fy = cam.y + dist * (dirY - plY);
    const lampK = VL ? VL * 1.35 / (1 + dist * dist * .16) : 0;
    let Lr = 0, Lg = 0, Lb = 0, dr = 0, dg = 0, db = 0, Sr = 0, Sg = 0, Sb = 0, er = 0, eg = 0, eb = 0;
    for (let x = 0; x < W; x++) {
      const gx = (fx - V.ox) * RES, gy = (fy - V.oy) * RES, ix = gx | 0, iy = gy | 0, ok = gx >= 0 && gy >= 0 && ix < N - 1 && iy < N - 1;
      // 光は 6 画素ごとに読んで、あいだをなめらかにつなぐ
      if (x % STEP === 0) {
        const next = X => {
          const px = fx + sx * X, py = fy + sy * X;
          const r = l9Field(w, 'lr', px, py), g = l9Field(w, 'lg', px, py), b = l9Field(w, 'lb', px, py);
          let s0 = 0, s1 = 0, s2 = 0;
          // 濡れた路面：街灯が、手前へ長く伸びて映る
          if (wet > 0) for (let k = 0; k < nl; k++) {
            const l = near[k].l, ax = l.x - px, ay = l.y - py, az = l.z, a = Math.sqrt(ax * ax + ay * ay + az * az), bx = cam.x - px, by = cam.y - py, bd = Math.sqrt(bx * bx + by * by + eye * eye);
            const hx = ax / a + bx / bd, hy = ay / a + by / bd, hz = az / a + eye / bd, t2 = (hx * hx + hy * hy) / (hz * hz);
            if (t2 > .5) continue;
            const fr = .1 + .9 * Math.pow(1 - eye / bd, 4), e = Math.exp(-t2 / .032) * fr * l.pow * 150 / (1 + a * a * .02) * wet;
            s0 += l.col[0] * e; s1 += l.col[1] * e; s2 += l.col[2] * e;
          }
          return [r, g, b, s0, s1, s2];
        };
        if (x === 0) { const a = next(0); Lr = a[0]; Lg = a[1]; Lb = a[2]; Sr = a[3]; Sg = a[4]; Sb = a[5]; }
        const a = next(STEP); dr = (a[0] - Lr) / STEP; dg = (a[1] - Lg) / STEP; db = (a[2] - Lb) / STEP; er = (a[3] - Sr) / STEP; eg = (a[4] - Sg) / STEP; eb = (a[5] - Sb) / STEP;
      }
      let rd = 30, pv = 9;
      if (ok) {
        const i = iy * N + ix, tx = gx - ix, ty = gy - iy, A = V.rd, B = V.pv;
        const p = A[i] + (A[i + 1] - A[i]) * tx, p2 = A[i + N] + (A[i + N + 1] - A[i + N]) * tx; rd = p + (p2 - p) * ty;
        const o = B[i] + (B[i + 1] - B[i]) * tx, o2 = B[i + N] + (B[i + N + 1] - B[i + N]) * tx; pv = o + (o2 - o) * ty;
      }
      const u = (fx * TS) & TM, v = (fy * TS) & TM, ti = v * TS + u;
      let r, g, b, sp = 0;
      if (rd < RW) {
        r = tA.r[ti] * .62; g = tA.g[ti] * .62; b = tA.b[ti] * .62;
        // 水たまりの所はよく映り、ざらついた所は弱い
        const pd = Math.sin(fx * .9 + 1.7) * Math.sin(fy * 1.1) + .5 * Math.sin(fx * 2.3 - fy * 1.9);
        sp = (.25 + tA.r[ti] / 150) * (.45 + (pd > .35 ? Math.min(1.1, (pd - .35) * 4) : 0));
        if (pd > .35) { const k = 1 - Math.min(.45, (pd - .35)); r *= k; g *= k; b *= k; }
        if (rd > RW - .34) { const li = ((fy * 90 & TM) * TS) + (fx * 90 & TM); if (leaves.a[li] && Math.sin(fx * 1.3) + Math.sin(fy * 1.7) > -.7) { r = leaves.r[li]; g = leaves.g[li]; b = leaves.b[li]; sp *= .25; } else if (rd > RW - .05) { r *= .5; g *= .5; b *= .5; } }
      } else if (rd < RW + .13) { r = tC.r[ti]; g = tC.g[ti]; b = tC.b[ti]; sp = .16; }
      else if (pv < 0) { r = tC.r[ti] * .84; g = tC.g[ti] * .84; b = tC.b[ti] * .82; sp = .2; if (pv > -.03) { r *= .6; g *= .6; b *= .6; } }
      else if (rd < RW + .72) { r = tW.r[ti] * .9; g = tW.g[ti] * .9; b = tW.b[ti] * .88; sp = .2; }
      else {
        const k = rd > 8.4 ? Math.min(1, (rd - 8.4) * .7) : 0;
        r = tL.r[ti]; g = tL.g[ti]; b = tL.b[ti];
        if (k) { r += (tF.r[ti] - r) * k; g += (tF.g[ti] - g) * k; b += (tF.b[ti] - b) * k; }
        if (rd < 6) { const li = ((fy * 70 & TM) * TS) + (fx * 70 & TM); if (leaves.a[li] && Math.sin(fx * .8 + 2) * Math.sin(fy * .7) > rd * .16 - .5) { r = leaves.r[li]; g = leaves.g[li]; b = leaves.b[li]; } }
      }
      // 雨粒の波紋で、映り込みが細かく揺れる
      if (sp && wx.rain > .1) sp *= .72 + .5 * Math.abs(Math.sin(fx * 31 + tt * 13) * Math.sin(fy * 29 - tt * 11));
      const lamp = lampK ? lampK * SPOT[row + x] : 0;
      let R = (r * (Lr + lamp) + Sr * sp) * f + f0 * q, G = (g * (Lg + lamp) + Sg * sp) * f + f1 * q, B = (b * (Lb + lamp) + Sb * sp) * f + f2 * q;
      if (R > 1023) R = 1023; if (G > 1023) G = 1023; if (B > 1023) B = 1023;
      buf[row + x] = 0xff000000 | (TONE[B | 0] << 16) | (TONE[G | 0] << 8) | TONE[R | 0];
      fx += sx; fy += sy; Lr += dr; Lg += dg; Lb += db; Sr += er; Sg += eg; Sb += eb;
    }
  }
}

// ---------- 面 ----------
function sbQuads(list, env) { for (const q of list) sbQuad(q, env); }
function sbQuad(q, env) {
  const P = q.P, cx = cam.x, cy = cam.y, { dirX, dirY, F, horizon, eye, VL } = env;
  if (!q.two && (cx - P[0]) * q.nx + (cy - P[1]) * q.ny + (eye - P[2]) * q.nz <= 0) return;
  // カメラから見た座標：0 横 / 1 奥行き / 2 高さ / 3,4 絵 / 5〜7 光
  let nn = 0, minD = 1e9, l = 0, r = 0; const am = q.em ? 1 : env.amb ?? 1;   // amb：まわりの光の倍率（陰りゆく灰の昼と夜）。em：自分で光る面
  for (let k = 0; k < 4; k++) {
    const rx = P[k * 3] - cx, ry = P[k * 3 + 1] - cy, a = sbA[k];
    const lat = ry * dirX - rx * dirY, d = rx * dirX + ry * dirY;
    a[0] = lat; a[1] = d; a[2] = P[k * 3 + 2]; a[3] = q.U[k * 2]; a[4] = q.U[k * 2 + 1]; a[5] = q.L[k * 3] * am; a[6] = q.L[k * 3 + 1] * am; a[7] = q.L[k * 3 + 2] * am;
    if (d < minD) minD = d; if (d < BX_NEAR) nn++;
    const m = d * (W / 2 / F) * 1.02; if (lat < -m) l++; else if (lat > m) r++;
  }
  if (nn === 4 || (nn === 0 && (l === 4 || r === 4)) || minD > (env.far || SB_FAR)) return;
  // 手前で切って、画面へ
  let n = 0;
  const add = (a, c, t) => {
    const o = sbB[n++], d = a[1] + (c[1] - a[1]) * t, iz = 1 / d, lat = a[0] + (c[0] - a[0]) * t, z = a[2] + (c[2] - a[2]) * t;
    o[0] = W / 2 + F * lat * iz; o[1] = horizon + F * (eye - z) * iz; o[2] = iz;
    for (let j = 3; j < 8; j++) o[j] = (a[j] + (c[j] - a[j]) * t) * iz;
  };
  for (let k = 0; k < 4; k++) {
    const a = sbA[k], c = sbA[(k + 1) & 3], ain = a[1] >= BX_NEAR, cin = c[1] >= BX_NEAR;
    if (ain) add(a, a, 0);
    if (ain !== cin) add(a, c, (BX_NEAR - a[1]) / (c[1] - a[1]));
  }
  if (n < 3) return;
  let ya = 1e9, yb = -1e9;
  for (let i = 0; i < n; i++) { const y = sbB[i][1]; if (y < ya) ya = y; if (y > yb) yb = y; }
  const yS = Math.max(0, Math.ceil(ya)), yE = Math.min(H - 1, Math.floor(yb));
  if (yS > yE) return;
  const T = q.tex[minD > 4 ? 'far' : 'near'], tr = T.r, tg = T.g, tb = T.b, ta = T.a, cr = q.cr, cg = q.cg, cb = q.cb, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2];
  for (let y = yS; y <= yE; y++) {
    let xl = 1e9, xr = -1e9, li = 0, lt = 0, ri = 0, rt = 0;
    for (let i = 0; i < n; i++) {
      const a = sbB[i], c = sbB[i + 1 === n ? 0 : i + 1], y0 = a[1], y1 = c[1];
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) { const t = (y - y0) / (y1 - y0), x = a[0] + (c[0] - a[0]) * t; if (x < xl) { xl = x; li = i; lt = t; } if (x > xr) { xr = x; ri = i; rt = t; } }
    }
    if (xr <= xl) continue;
    const xS = Math.max(0, Math.ceil(xl)), xE = Math.min(W - 1, Math.floor(xr));
    if (xS > xE) continue;
    const a = sbB[li], a2 = sbB[li + 1 === n ? 0 : li + 1], c = sbB[ri], c2 = sbB[ri + 1 === n ? 0 : ri + 1], sp = 1 / (xr - xl), o = xS - xl;
    const L = j => a[j] + (a2[j] - a[j]) * lt, R = j => c[j] + (c2[j] - c[j]) * rt;
    let iz = L(2), u = L(3), v = L(4), lr = L(5), lg = L(6), lb = L(7);
    const dz = (R(2) - iz) * sp, du = (R(3) - u) * sp, dv = (R(4) - v) * sp, dr = (R(5) - lr) * sp, dg = (R(6) - lg) * sp, db = (R(7) - lb) * sp;
    iz += dz * o; u += du * o; v += dv * o; lr += dr * o; lg += dg * o; lb += db * o;
    for (let x = xS, i = y * W + xS; x <= xE; x++, i++, iz += dz, u += du, v += dv, lr += dr, lg += dg, lb += db) {
      const d = 1 / iz;
      if (d >= dbuf[i]) continue;
      const ti = ((Math.floor(v * d * TS) & TM) * TS) + (Math.floor(u * d * TS) & TM);
      if (ta && !ta[ti]) continue;
      const f = sbExp[d < 63 ? d * 16 | 0 : 1023], k = 1 - f, lamp = VL ? VL * 1.35 / (1 + d * d * .16) * SPOT[i] : 0;
      let r = tr[ti] * cr * (lr * d + lamp) * f + f0 * k, g = tg[ti] * cg * (lg * d + lamp) * f + f1 * k, b = tb[ti] * cb * (lb * d + lamp) * f + f2 * k;
      if (r > 1023) r = 1023; if (g > 1023) g = 1023; if (b > 1023) b = 1023;
      buf[i] = 0xff000000 | (TONE[b | 0] << 16) | (TONE[g | 0] << 8) | TONE[r | 0];
      dbuf[i] = d;
    }
  }
}

// ---------- 木・茂み・草（いつもこちらを向く 1 枚の絵。風で先がゆれる） ----------
function sbCard(t, env, plX, plY, w) {
  const { dirX, dirY, F, horizon, eye, VL } = env, rx = t.x - cam.x, ry = t.y - cam.y, d = rx * dirX + ry * dirY;
  if (d < .12) return;
  const lat = ry * dirX - rx * dirY, sx = W / 2 + F * lat / d, hp = F * t.h / d, wp = F * t.w / d, bot = horizon + F * eye / d, top = bot - hp, left = sx - wp / 2;
  const T = t.tex, tw = T.w, th = T.h, y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(bot));
  const f = sbExp[Math.min(1023, d * 16 | 0)], k = 1 - f, f0 = FOG[0] * k, f1 = FOG[1] * k, f2 = FOG[2] * k, tt = w.windT || 0, sway = Math.sin(tt * 1.7 + t.x * 1.3 + t.y) * .6 + Math.sin(tt * 2.9 + t.x) * .4;
  const lamp0 = VL ? VL * 1.35 / (1 + d * d * .16) : 0, lo = t.lo, hi = t.hi;
  for (let y = y0; y <= y1; y++) {
    const v = (y - top) / hp, vy = Math.min(th - 1, v * th | 0) * tw, q = 1 - v, L = left + sway * w.weather.wind * t.sw * q * q * wp;
    const x0 = Math.max(0, Math.ceil(L)), x1 = Math.min(W - 1, Math.floor(L + wp)), l0 = lo[0] + (hi[0] - lo[0]) * q, l1 = lo[1] + (hi[1] - lo[1]) * q, l2 = lo[2] + (hi[2] - lo[2]) * q;
    for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
      if (d >= dbuf[i]) continue;
      const ti = vy + Math.min(tw - 1, (x - L) / wp * tw | 0);
      if (!T.a[ti]) continue;
      const lp = lamp0 * SPOT[i];
      let r = T.r[ti] * (l0 + lp) * f + f0, g = T.g[ti] * (l1 + lp) * f + f1, b = T.b[ti] * (l2 + lp) * f + f2;
      if (r > 1023) r = 1023; if (g > 1023) g = 1023; if (b > 1023) b = 1023;
      buf[i] = 0xff000000 | (TONE[b | 0] << 16) | (TONE[g | 0] << 8) | TONE[r | 0]; dbuf[i] = d;
    }
  }
}
// 野原の丈の高い草：カメラのまわりだけ、場所ごとに決まった並びで生やす
function sbTufts(w, put, env, plX, plY) {
  if (l9Field(w, 'rd', cam.x, cam.y) < 2.5) return;
  const R = 8, cx = Math.floor(cam.x), cy = Math.floor(cam.y);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) for (let k = 0; k < (LDM ? 1 : 2); k++) {
    const X = cx + i, Y = cy + j, x = X + l9Hash(X, Y, k, 1), y = Y + l9Hash(X, Y, k, 2), rd = l9Field(w, 'rd', x, y);
    if (rd < 8.6 + l9Hash(X, Y, k, 3) * 1.4 || l9Field(w, 'pv', x, y) < .35) continue;
    const s = .3 + l9Hash(X, Y, k, 4) * .3 + Math.min(.25, (rd - 8.6) * .06), l = [l9Field(w, 'lr', x, y) * 1.5, l9Field(w, 'lg', x, y) * 1.5, l9Field(w, 'lb', x, y) * 1.5];
    const t = { x, y, h: s, w: s * 1.5, sw: .22, tex: L9B.grass[(l9Hash(X, Y, k, 5) * 3) | 0], lo: l.map(v => v * .6), hi: l };
    put(x, y, .3, 9, () => sbCard(t, env, plX, plY, w));
  }
}

// ---------- 街灯のにじみ ----------
// 霧の粒が光を散らす：視線に沿って、灯りのまわりの明るさを足し合わせる（手前の木や家は黒く浮かび上がる）
function sbHaze(w, dirX, dirY, plX, plY, F, horizon, eye, lamps, wx) {
  const g = sbGlow; g.fill(0);
  const K = 9 + wx.mist * 11, use = lamps.filter(o => o.z > -4 && o.d < 40).slice(0, LDM ? 7 : 14);
  for (const o of use) {
    const l = o.l, k0 = K * l.pow * Math.exp(-o.d * w.fogK * .55), ox = -o.dx, oy = -o.dy, oz = eye - l.z, C = ox * ox + oy * oy + oz * oz + .09;
    // 影響の及ぶ範囲だけ計算する
    let x0 = 0, x1 = GW3 - 1, y0 = 0, y1 = GH3 - 1;
    if (o.z > 2) { const sx = (W / 2 + F * (o.dy * dirX - o.dx * dirY) / o.z) / 3, sy = (horizon + F * oz / o.z) / 3, rr = F * (3.2 + wx.mist * 3) / o.z / 3; x0 = Math.max(0, sx - rr | 0); x1 = Math.min(GW3 - 1, sx + rr | 0); y0 = Math.max(0, sy - rr | 0); y1 = Math.min(GH3 - 1, sy + rr | 0); }
    const cut = o.z > 2 ? 1 / (3.2 + wx.mist * 3) : 0;
    for (let y = y0; y <= y1; y++) {
      const rz = (horizon - (y * 3 + 1)) / F;
      for (let x = x0; x <= x1; x++) {
        const c = 2 * (x * 3 + 1) / W - 1, rx = dirX + plX * c, ry = dirY + plY * c, A = rx * rx + ry * ry + rz * rz, Bq = rx * ox + ry * oy + rz * oz;
        const h2 = C - Bq * Bq / A, h = Math.sqrt(h2 > .01 ? h2 : .01), sA = Math.sqrt(A);
        if (cut && h * cut >= 1) continue;
        const D = Math.min(45, dbuf[(y * 3 + 1) * W + x * 3 + 1]) * sA, s0 = Bq / sA, a = (D + s0) / h, b = s0 / h;
        let v = Math.atan2(a - b, 1 + a * b) / h;
        if (v < 0) v = 0;
        if (cut) v *= 1 - h * cut;
        v *= k0; const i = (y * GW3 + x) * 3;
        g[i] += v * l.col[0]; g[i + 1] += v * l.col[1]; g[i + 2] += v * l.col[2];
      }
    }
  }
  for (let y = 0; y < H; y++) {
    const gy = Math.max(0, (y - 1) / 3), iy = Math.min(GH3 - 2, gy | 0), ty = Math.min(1, gy - iy), r0 = iy * GW3 * 3, r1 = r0 + GW3 * 3;
    for (let x = 0, i = y * W; x < W; x++, i++) {
      const gx = x < 1 ? 0 : (x - 1) / 3, ix = Math.min(GW3 - 2, gx | 0), tx = Math.min(1, gx - ix), j = ix * 3;
      const a = (1 - tx) * (1 - ty), b = tx * (1 - ty), c = (1 - tx) * ty, d = tx * ty;
      const R = g[r0 + j] * a + g[r0 + j + 3] * b + g[r1 + j] * c + g[r1 + j + 3] * d;
      const G = g[r0 + j + 1] * a + g[r0 + j + 4] * b + g[r1 + j + 1] * c + g[r1 + j + 4] * d;
      const B = g[r0 + j + 2] * a + g[r0 + j + 5] * b + g[r1 + j + 2] * c + g[r1 + j + 5] * d;
      if (R + G + B < 1) continue;
      const p = buf[i]; let q0 = (p & 255) + R, q1 = (p >> 8 & 255) + G, q2 = (p >> 16 & 255) + B;
      if (q0 > 1023) q0 = 1023; if (q1 > 1023) q1 = 1023; if (q2 > 1023) q2 = 1023;
      buf[i] = 0xff000000 | (TONE[q2 | 0] << 16) | (TONE[q1 | 0] << 8) | TONE[q0 | 0];
    }
  }
}

// ---------- 横殴りの雨 ----------
function sbRain(w, dirX, dirY, plX, plY, F, horizon, eye, VL, wx) {
  const n = (wx.rain * (LDM ? 170 : 420)) | 0, side = Math.sin(wx.dir - cam.a) * wx.wind, home = w.inHouse;
  for (let k = 0; k < n; k++) {
    const d = .7 + Math.random() * Math.random() * 9, x = Math.random() * W, y = Math.random() * H, len = F * .16 / d + 2, sl = side * 1.1;
    const c = 2 * x / W - 1, X = cam.x + (dirX + plX * c) * d, Y = cam.y + (dirY + plY * c) * d, z = eye + (horizon - y) / F * d;
    if (z < 0) continue;
    if (home) { const q = l9Loc(home, X, Y); if (Math.abs(q[0]) < home.hw && Math.abs(q[1]) < home.hd) continue; }
    const gi = (Math.min(GH3 - 1, y / 3 | 0) * GW3 + (x / 3 | 0)) * 3, lp = VL ? VL * SPOT[(y | 0) * W + (x | 0)] * 90 / (1 + d * d * .5) : 0;
    const a0 = 9 + sbGlow[gi] * .5 + lp, a1 = 10 + sbGlow[gi + 1] * .5 + lp, a2 = 11 + sbGlow[gi + 2] * .5 + lp;
    for (let s = 0; s < len; s++) {
      const yy = (y + s) | 0, xx = (x + s * sl) | 0;
      if (yy >= H || xx < 0 || xx >= W) break;
      const i = yy * W + xx; if (dbuf[i] < d) continue;
      const p = buf[i];
      buf[i] = 0xff000000 | (Math.min(255, (p >> 16 & 255) + a2) << 16) | (Math.min(255, (p >> 8 & 255) + a1) << 8) | Math.min(255, (p & 255) + a0);
    }
  }
}
