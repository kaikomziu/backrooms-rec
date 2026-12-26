// ---------- Level 188（窓々の中庭）の描画 ----------
// 中庭は 1 つの大きな箱なので、画素ごとに視線と壁の交点を式で求める
// ・窓：壁の交点から窓の番号を出し、窓枠 → カーテン → 部屋の中（小さな箱）の順に視線を進める。部屋は本当に奥行きがあるように見える
// ・南の通路（C8.Y1〜C8.YB）は、階ごとの箱。カメラが通路の中にいるときは、柵ごしに中庭を見る
// ・ゴンドラ・配管・長椅子などの部品は、このあと renderParts が dbuf と比べて重ねる
const CT = [0, 0, 0], CTL = { a: 1 };
const ctTx = (t, u, v) => ((Math.floor(v * TS) & TM) * TS) + (Math.floor(u * TS) & TM);

// 部屋の中：窓の面の (a, z) から、向き (da, dz, dp) に進む。th：景色 / lt：明るさ / P：窓の間隔 / id：窓の番号
function ctRoom(th, lt, a, z, da, dz, dp, P, id, zl) {
  if (th.sky) { // 屋外（麦畑）
    const e = dz / Math.sqrt(da * da + dp * dp); if (e > -.012) { const q = Math.min(1, Math.max(0, e) * 2.2); CT[0] = (214 - q * 60) * lt * 1.6; CT[1] = (212 - q * 44) * lt * 1.6; CT[2] = (196 - q * 14) * lt * 1.6; return; }
    const t = (z + .25) / -dz, x = a + da * t + id, p = dp * t, T = th.f.near, i = ctTx(T, x * .6, p * .6), f = Math.exp(-p * .16), L = lt * 1.5, g = .75 + .25 * Math.sin(x * 31 + Math.sin(p * 9) * 2); CT[0] = (T.r[i] * 1.15 * g * f + 214 * (1 - f)) * L; CT[1] = (T.g[i] * .98 * g * f + 210 * (1 - f)) * L; CT[2] = (T.b[i] * .6 * g * f + 194 * (1 - f)) * L; return;
  }
  const wd = th.D > 2 ? .62 : .34, A0 = -wd, A1 = P + wd, Zc = .96, D = th.D; let t = D / dp, h = 0, k = da > 0 ? (A1 - a) / da : da < 0 ? (A0 - a) / da : 1e9; if (k < t) { t = k; h = 1; } k = dz > 0 ? (Zc - z) / dz : dz < 0 ? -z / dz : 1e9; if (k < t) { t = k; h = dz > 0 ? 2 : 3; }
  let bed = 0;
  if (th.bed) { // 寝台：小さな箱
    const bx0 = id % 2 ? -.2 : P - .52, bx1 = bx0 + .72, y0 = D - .52, bz = .2; let n = 0, m = t, ax = 0; const s = (o, d, lo, hi, q) => { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) n = 1e9; return; } let u = (lo - o) / d, v = (hi - o) / d; if (u > v) { const c = u; u = v; v = c; } if (u > n) { n = u; ax = q; } if (v < m) m = v; };
    s(a, da, bx0, bx1, 1); s(0, dp, y0, D, 2); s(z, dz, 0, bz, 3); if (n < m && n > 0) { t = n; bed = ax; const zz = z + dz * t; if (zz < .11) bed = 4; }
  }
  const x = a + da * t, y = z + dz * t, p = dp * t; let T, u, v, s = 1;
  if (bed) { const pl = p > D - .16; s = bed === 3 ? 1 : .72; const c = bed === 4 ? [120, 78, 48] : pl ? [222, 224, 228] : [70, 108, 172]; const dx = x - P / 2, q = 1 / (1 + 1.5 * (dx * dx + (p - D / 2) ** 2 + (y - .9) ** 2)), L = lt * (.32 + .9 * q) * s; CT[0] = c[0] * L * th.l[0]; CT[1] = c[1] * L * th.l[1]; CT[2] = c[2] * L * th.l[2]; return; }
  if (h === 0) { T = th.b; u = 1 - (x - A0) / (A1 - A0) * .999; v = 1 - y / Zc * .999; } else if (h === 1) { T = th.w; u = p; v = 1 - y; s = .88; } else if (h === 2) { T = th.c; u = x; v = p; s = .8; } else { T = th.f; u = x; v = p; s = .8; }
  T = (t * zl > 5 ? T.far : T.near); const i = ctTx(T, u, v), dx = x - P / 2, st = D > 1.6 ? 1.6 : D, pc = p - (Math.floor(p / st) + .5) * st, q = 1 / (1 + 1.5 * (dx * dx + pc * pc + (y - .92) ** 2)); let L = lt * (.3 + .95 * q) * s * Math.exp(-p * .12);
  if (h === 2 && dx * dx + pc * pc < .013) { CT[0] = 420 * lt * th.l[0]; CT[1] = 420 * lt * th.l[1]; CT[2] = 420 * lt * th.l[2]; return; }
  CT[0] = T.r[i] * L * th.l[0]; CT[1] = T.g[i] * L * th.l[1]; CT[2] = T.b[i] * L * th.l[2];
}
const CT_CUR = [[176, 158, 178], [196, 184, 160], [128, 146, 172], [150, 160, 148]];
// カーテンに映る人影。x：窓の中央からの横（半分の幅が 1） / y：窓の下端からの高さ（マス） / t：時間
function ctSil(x, y, t) {
  x *= C8.WW / 2; let d = Math.hypot(x, (y - .335) * .92) - .052; d = Math.min(d, Math.max(Math.abs(x) - .022, Math.abs(y - .27) - .03)); d = Math.min(d, (Math.hypot(x / .105, (y - .02) / .25) - 1) * .09);
  const w = Math.sin(t * 5.2) * .42, sx = .078, sy = .2, ex = .135, ey = .245, hx = ex + Math.sin(w) * .1, hy = ey + Math.cos(w) * .1, seg = (ax, ay, bx, by, r) => { const vx = bx - ax, vy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); return Math.hypot(x - ax - vx * k, y - ay - vy * k) - r; };
  d = Math.min(d, seg(sx, sy, ex, ey, .021), seg(ex, ey, hx, hy, .018), Math.hypot(x - hx, y - hy) - .026); return d < -.012 ? 1 : d > .012 ? 0 : (.012 - d) / .024;
}

function renderCourt(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const C = w.court, T = l188Tex(), wins = C.wins, { X0, X1, Y0, Y1, YB, SH, HT, WW, Z0, Z1 } = C8, GC = SH - .1, cx = cam.x, cy = cam.y, inG = cy > Y1, cst = Math.max(0, Math.min(5, Math.floor(eye / SH))), f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], amb = lightLevel, tm = C.t || 0, sil = C.sil && C.sil.k > .01 ? C.sil : null;
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); const hw = WW / 2, RD = .075, mx = (X0 + X1) / 2, my = (Y0 + Y1) / 2, pan = T.plaster, con = T.concr;
  // 中庭の薄紫の、ほの暗い光。gy：南の通路からの距離
  const A0 = .66 * amb, A1 = .575 * amb, A2 = .74 * amb;
  let O0 = 0, O1 = 0, O2 = 0;
  // 三方の壁
  const wall = (s, u, z, t, da, dz, dp, sd) => {
    const S = C8S[s], P = S.p, st = Math.min(5, Math.max(0, z / SH | 0)), c = Math.min(S.n - 1, Math.max(0, u / P | 0)), a = u - c * P, fz = z - st * SH, q = wins[[0, 72, 144][s] + st * S.n + c], m = a - P / 2, am = m < 0 ? -m : m, lt = q.lv, op = 1 - q.cur, gd = s === 2 ? Y1 - Y0 : Y1 - Y0 - u, g = .3 * Math.exp(-gd * .32), vz = .8 + .06 * z, L0 = (A0 * vz + g * .9) * sd, L1 = (A1 * vz + g * .86) * sd, L2 = (A2 * vz + g * 1.15) * sd;
    if (am < hw && fz > Z0 && fz < Z1) { // 窓の中
      let tr = RD / dp, a2 = m + da * tr, z2 = fz + dz * tr, jamb = 0; if (a2 > hw || a2 < -hw) { tr = ((a2 > 0 ? hw : -hw) - m) / da; jamb = 1; } if (z2 < Z0 || z2 > Z1) { const k = ((z2 < Z0 ? Z0 : Z1) - fz) / dz; if (!jamb || k < tr) { tr = k; jamb = z2 < Z0 ? 2 : 1; } }
      if (jamb) { const e = lt * (.2 + .25 * op) * (tr * dp / RD); const v = jamb === 2 ? 190 : 150; O0 = v * (L0 + e); O1 = v * (L1 + e * .86); O2 = v * (L2 + e * .62); return t; }
      const wx = a2 / hw, ax = wx < 0 ? -wx : wx, zz = z2 - Z0, fr = hw - (a2 < 0 ? -a2 : a2) < .014 || zz < .016 || Z1 - z2 < .014 || (op < .5 && (a2 < .007 && a2 > -.007)); if (fr) { O0 = 176 * L0 + 40 * lt; O1 = 170 * L1 + 34 * lt; O2 = 172 * L2 + 22 * lt; return t; }
      if (ax > op * .98 + Math.sin(zz * 9 + q.i) * .012 * op) { // カーテン
        const cr = CT_CUR[q.hue], fo = .8 + .2 * Math.sin((a2 * (1 + op * 1.6)) * 88 + Math.sin(zz * 5 + q.i) * .8), b = lt * (1.05 + .75 * Math.exp(-((zz - .3) ** 2) * 9) * (1 - ax * .3)); let e = b * fo; if (sil && sil.i === q.i) e *= 1 - .86 * sil.k * ctSil(wx, zz, tm); const la = fo * .85; O0 = cr[0] * (L0 * la + e * 1.02); O1 = cr[1] * (L1 * la + e * .82); O2 = cr[2] * (L2 * la + e * .56); return t; }
      ctRoom(C.th[q.th], lt * 1.5, a2 + P / 2, z2, da, dz, dp, P, q.i, t); O0 = CT[0]; O1 = CT[1]; O2 = CT[2]; return t;
    }
    const ox = am - hw, oz = fz < Z0 ? Z0 - fz : fz > Z1 ? fz - Z1 : 0, d = ox > 0 ? (oz > 0 ? Math.hypot(ox, oz) : ox) : oz, sp = lt * (.12 + .4 * op) * Math.exp(-d * 11) * (fz < Z0 ? 1.5 : 1);
    if (am < hw + .035 && fz > Z0 - .05 && fz < Z1 + .03) { const sl = fz < Z0, v = sl ? (fz > Z0 - .012 ? 226 : 178) : 206; O0 = v * (L0 * 1.1 + sp * .5); O1 = v * (L1 * 1.1 + sp * .42); O2 = v * (L2 * 1.1 + sp * .28); return t; }
    const Q = t > 5 ? pan.far : pan.near, i = ctTx(Q, u * .9, z), sh = fz < Z0 - .05 && fz > Z0 - .12 && am < hw + .05 ? .78 : 1, sm = fz < .012 ? .74 : 1, k = sh * sm * (z < .1 ? .6 + z * 4 : z > HT - .5 ? 1 - (z - HT + .5) * .7 : 1); O0 = Q.r[i] * (L0 * k + sp); O1 = Q.g[i] * (L1 * k + sp * .8); O2 = Q.b[i] * (L2 * k + sp * .5); return t;
  };
  // 地面：四つに分かれた苔・交わる小道・まん中の円い石・壁ぎわの大理石・通路ぎわの木の板
  const ground = (x, y, t) => {
    const dx = x - mx, dy = y - my, r = Math.hypot(dx, dy), ex = Math.min(x - X0, X1 - x), ey = Math.min(y - Y0, Y1 - y), ax = dx < 0 ? -dx : dx, ay = dy < 0 ? -dy : dy; let Q, sc = 1, k = 1;
    if (Y1 - y < .92) { Q = T.deck; if (Y1 - y > .9) k = .5; } else if (ex < .5 || ey < .5) { Q = T.marble; k = ex > .47 || (ey > .47 && ey < .5) ? .6 : 1; } else if (r < 1.15) { Q = T.marble; k = r > 1.1 ? .55 : r > .5 && r < .53 ? .6 : 1; } else if (ax < .42 || ay < .42) { Q = T.path; k = (ax < .42 ? ax : 9) > .4 && (ay < .42 ? ay : 9) > .4 ? .6 : 1; } else { Q = T.moss; sc = .8; const e = Math.min(ax - .42, ay - .42, r - 1.15, ex - .5, Y1 - y - .92, y - Y0 - .5); k = e < .03 ? .55 : 1; }
    Q = t > 4.5 ? Q.far : Q.near; const i = ctTx(Q, x * sc, y * sc), g = .42 * Math.exp(-(Y1 - y) * .5), o = Math.min(1, .55 + Math.min(ex, y - Y0) * .9) * k; O0 = Q.r[i] * (A0 * .98 * o + g * .85); O1 = Q.g[i] * (A1 * 1.02 * o + g * .88); O2 = Q.b[i] * (A2 * .96 * o + g * 1.12);
  };
  const lid = (x, y, t) => { const Q = t > 5 ? con.far : con.near, i = ctTx(Q, x * .5, y * .5), g = .1 * Math.exp(-(Y1 - y) * .3), e = Math.min(x - X0, X1 - x, y - Y0, Y1 - y), k = .74 + Math.min(.12, e * .14); O0 = Q.r[i] * (A0 * k + g); O1 = Q.g[i] * (A1 * k + g); O2 = Q.b[i] * (A2 * k + g * 1.2); };
  // 通路の中（st 階の箱）。t0 から先を進む。戻り値は奥行き
  const hall = (rx, ry, k, st) => {
    let t = 1e9, h = 0; if (ry > 0) { t = (YB - cy) / ry; h = 1; } let q = rx > 0 ? (X1 - cx) / rx : rx < 0 ? (X0 - cx) / rx : 1e9; if (q < t) { t = q; h = 2; } const zf = st * SH, zc = zf + GC; q = k > 0 ? (zc - eye) / k : k < 0 ? (zf - eye) / k : 1e9; if (q < t && q > 0) { t = q; h = k > 0 ? 3 : 4; }
    const x = cx + rx * t, y = cy + ry * t, z = eye + k * t - zf, lx = (x - X0) - (Math.floor((x - X0) / 2) + .5) * 2, ly = y - Y1 - .5; let Q, u, v, L = .42 + .8 / (1 + 2.2 * (lx * lx + ly * ly + (h === 3 ? .7 : (z - .9) ** 2))), s = 1;
    if (h === 1) { const X = x - X0; for (const D of C8.DX) { const m = X - D, e = m < 0 ? -m : m; if (e < .47 && z < .9) { if (e > .42 || z > .85) { L *= amb; O0 = 170 * L; O1 = 178 * L; O2 = 190 * L; return t; } const gl = e > .12 && e < .32 && z > .4 && z < .74, b = e < .008 || (e > .035 && e < .06 && z > .34 && z < .52) ? 2 : gl ? 1 : 0; L *= amb; const c = b === 2 ? [150, 156, 166] : b ? [150, 176, 206] : [62, 100, 166]; O0 = c[0] * L; O1 = c[1] * L; O2 = c[2] * L; return t; } } Q = T.wall; u = X; v = 1 - z; }
    else if (h === 2) { Q = T.wall; u = y; v = 1 - z; s = .9; } else if (h === 3) { if (lx * lx + ly * ly < .035) { O0 = 420 * amb; O1 = 460 * amb; O2 = 560 * amb; return t; } Q = T.ceil; u = x; v = y; s = .8; } else { Q = st ? T.floor : T.marble; u = x; v = y; s = .95; }
    Q = t > 5 ? Q.far : Q.near; const i = ctTx(Q, u, v); L *= s * amb; O0 = Q.r[i] * L * .9; O1 = Q.g[i] * L * .95; O2 = Q.b[i] * L * 1.06; return t;
  };
  for (let x = 0; x < W; x++) {
    const cX = 2 * (x + .5) / W - 1, rx = dirX + plX * cX, ry = dirY + plY * cX, sh = 1 / F, tS = rx > 1e-6 ? (X1 - cx) / rx : rx < -1e-6 ? (X0 - cx) / rx : 1e9, tN = ry < -1e-6 ? (Y0 - cy) / ry : 1e9, tG = inG ? (ry < -1e-6 ? (Y1 - cy) / ry : 1e9) : (ry > 1e-6 ? (Y1 - cy) / ry : 1e9), side = rx > 0 ? 1 : 0;
    for (let y = 0; y < H; y++) {
      const i = y * W + x, k = (horizon - y - .5) * sh, lamp = VL ? VL * SPOT[i] : 0; let t, gl = 0, done = false;
      if (inG) {
        if (tG < tS) { const z = eye + k * tG - cst * SH; if (z > 0 && z < GC) { if (cst && z < .37) gl = z > .345 ? 2 : (Math.abs((cx + rx * tG - X0) % 1.25 - .02) < .02 || z < .03) ? 2 : 1; } else { t = hall(rx, ry, k, cst); done = true; } } else { t = hall(rx, ry, k, cst); done = true; }
        if (gl === 2) { const L = .5 * amb; O0 = 176 * L; O1 = 180 * L; O2 = 196 * L; t = tG; done = true; gl = 0; }
      } else if (tG < tS) { // 南の通路の面
        const z = eye + k * tG; if (z > 0 && z < HT) {
          const st = z / SH | 0, fz = z - st * SH; done = true; t = tG;
          if (fz > GC) { const e = fz - GC; if (e > .025 && e < .062) { O0 = 235 * amb; O1 = 150 * amb; O2 = 470 * amb; } else { const v = 190, g = .34 * Math.exp(-Math.abs(e - .043) * 40); O0 = v * (A0 + g * .75); O1 = v * (A1 + g * .5); O2 = v * (A2 + g * 1.3); } }
          else { const X = cx + rx * tG - X0; if (st && fz < .37 && (fz > .345 || X % 1.25 < .04 || fz < .02)) { const L = .46 * amb; O0 = 172 * L; O1 = 176 * L; O2 = 192 * L; } else { if (st && fz < .37) gl = 1; t = hall(rx, ry, k, st); const e = .1 * Math.exp(-(GC - fz) * 7) * amb; O0 += 90 * e * 1.4; O1 += 60 * e; O2 += 190 * e * 1.6; } }
        }
      }
      if (!done) {
        t = Math.min(tS, tN); let z = eye + k * t;
        if (z < 0) { t = -eye / k; ground(cx + rx * t, cy + ry * t, t); } else if (z > HT) { t = (HT - eye) / k; lid(cx + rx * t, cy + ry * t, t); }
        else if (tN < tS) t = wall(2, Math.max(0, Math.min(9.9999, cx + rx * tN - X0)), z, tN, rx, k, -ry, 1); else { const s = side ? 1 : 0; t = wall(s, Math.max(0, Math.min(8.9999, cy + ry * tS - Y0)), z, tS, ry, k, rx < 0 ? -rx : rx, s ? .9 : .96); }
      }
      if (lamp) { const e = 1 + lamp * 1.9 / (1 + t * t * .1); O0 *= e; O1 *= e; O2 *= e; }
      if (gl === 1) { O0 = O0 * .86 + 13; O1 = O1 * .9 + 15; O2 = O2 * .95 + 22; }
      const f = sbExp[Math.min(1023, t * 16 | 0)], q = 1 - f; skPut(i, O0 * f + f0 * q, O1 * f + f1 * q, O2 * f + f2 * q); dbuf[i] = t;
    }
  }
  // 紙吹雪（Level Fun の窓）
  for (const q of wins) if (q.base === 'fun') { const S = C8S[q.s], X = X0 + (q.c + .5) * S.p, z0 = q.st * SH + .55, n = LDM ? 40 : 90; for (let j = 0; j < n; j++) { const h = l2Hash(j, 3, 1), g = l2Hash(j, 5, 2), v = l2Hash(j, 7, 3), p = (tm * (.16 + h * .1) + g) % 1, z = z0 + p * .5 - p * p * (z0 + .5), px = X + (g - .5) * 2.6 * p + Math.sin(tm * 3 + j) * .05, py = Y0 + .03 + v * 2.2 * p, dx = px - cx, dy = py - cy, d = dx * dirX + dy * dirY; if (d < .2 || z < 0) continue; const sx = W / 2 + F * (dy * dirX - dx * dirY) / d | 0, sy = horizon + F * (eye - z) / d | 0, r = Math.max(1, F * .012 / d | 0), c = [[250, 90, 80], [250, 210, 80], [90, 170, 250], [120, 220, 120], [240, 130, 210]][j % 5], b = .55 + .45 * Math.sin(tm * 9 + j * 2); for (let yy = sy; yy < sy + r; yy++) for (let xx = sx; xx < sx + r; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H && dbuf[yy * W + xx] > d) skPut(yy * W + xx, c[0] * b, c[1] * b, c[2] * b); } }
}
// ---------- ゴンドラ ----------
function ctGondola(w) {
  const g = w.court.g, T = l188Tex(), K = l2Kit(w, [], (p, n) => .95 + .2 * n[2] + .16 * n[1]), x = g.x, y = C8.Y0 + .34, z = g.z, hx = .42, hy = .19, c = [168, 162, 178], y0 = y - hy, y1 = y + hy, b = (a, d, tx, cl) => K.box(a, d, tx, cl);
  b([x - hx, y0, z + .02], [x + hx, y1, z + .055], T.steel, [120, 118, 130]); for (const e of [y0, y1]) { b([x - hx, e - .008, z + .055], [x + hx, e + .008, z + .13], T.plain, [150, 128, 60]); K.tube([[x - hx, e, z + .38], [x + hx, e, z + .38]], .012, T.steel, c, 6); K.tube([[x - hx, e, z + .25], [x + hx, e, z + .25]], .007, T.steel, c, 5); }
  for (const e of [-1, 1]) { K.tube([[x + e * hx, y0, z + .38], [x + e * hx, y1, z + .38]], .012, T.steel, c, 6); for (const d of [y0, y1]) { K.tube([[x + e * hx, d, z + .02], [x + e * hx, d, z + .38]], .01, T.steel, c, 5); K.tube([[x + e * hx, d, z + .38], [x + e * hx * .96, d, C8.HT - .1]], .0035, T.steel, [90, 88, 98], 4); } b([x + e * hx - .03, y - .05, z + .02], [x + e * hx + .03, y + .05, z + .09], T.plain, [70, 72, 84]); }
  b([x + .2, y1 - .05, z + .26], [x + .33, y1 - .012, z + .37], T.plain, [60, 64, 78]); K.lathe([x + .235, y1 - .05, z + .32], [0, -1, 0], [[.013, 0], [.01, .008], [0, .009]], T.plain, [70, 170, 90], 8, [.4, 1.1, .5]); K.lathe([x + .295, y1 - .05, z + .32], [0, -1, 0], [[.013, 0], [.01, .008], [0, .009]], T.plain, [170, 60, 50], 8, [1, .35, .3]);
  b([x - .46, C8.Y0 + .14, C8.HT - .16], [x + .46, C8.Y0 + .55, C8.HT - .09], T.steel, [110, 108, 120]); return K.Q;
}
// ---------- 建物の中の、黒い人影 ----------
function ctFigure(w, s) {
  const T = l188Tex(), K = l2Kit(w, [], () => .5), c = Math.cos(s.a), q = Math.sin(s.a), P = (f, l, z) => [s.x + c * f - q * l, s.y + q * f + c * l, z], k = [15, 15, 18], g = Math.sin(s.g) * .055 * s.v; const up = [0, 0, 1];
  for (const e of [-1, 1]) { K.tube([P(0, e * .05, .4), P(g * e * .6 + .01, e * .05, .22), P(g * e, e * .05, .02)], .034, T.cloth, k, 7, .03); K.tube([P(0, e * .1, .62), P(-g * e * .4, e * .135, .48), P(-g * e * .8 + .02, e * .13, .33)], .022, T.cloth, k, 6, .03); }
  K.lathe(P(0, 0, .37), up, [[0, 0], [.075, .02], [.08, .1], [.1, .24], [.085, .28], [.03, .3], [.027, .33], [0, .34]], T.cloth, k, 10); K.lathe(P(.008, 0, .69), up, [[0, 0], [.04, .015], [.054, .06], [.048, .1], [.025, .125], [0, .13]], T.cloth, k, 10); return K.Q;
}
