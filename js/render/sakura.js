// ---------- Level 393η（桜並木）の描画 ----------
// 順番：空 → 地面（堤防の断面を、縦の 1 列ずつ手前から）→ 小物 → 枝 → 花の房（近い順）→ 舞う花びら → レンズを遮る桜吹雪
// 断面は y だけで決まるので、1 列の中では、区間ごとに「傾いた平面」として正確に解ける
const skVis = [], skSun = [0, 0, 0], SK_NEAR = 7.5, SK_FAR = 14;
const skPut = (i, r, g, b) => { buf[i] = 0xff000000 | (TONE[b > 1023 ? 1023 : b | 0] << 16) | (TONE[g > 1023 ? 1023 : g | 0] << 8) | TONE[r > 1023 ? 1023 : r | 0]; };
function renderSakura(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const fk = fogK; for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fk); zbuf.fill(1e9);
  const { P, M } = L93, T = L93T, cx = cam.x, cy = cam.y - M, tm = w.t, far = LDM ? 70 : 110; skSky(w, dirX, dirY, plX, plY, F, horizon, tm); skGround(w, dirX, dirY, plX, plY, F, horizon, eye, tm, cx - M, cy);
  const pl = Math.hypot(plX, plY), half = Math.hypot(1, pl), env = { dirX, dirY, F, horizon, eye, VL: 0, far: 60 }, bx = cx - M;
  // 小物：端の向こうの写しも、カメラの方をずらして描く
  for (const p of w.props) { if (p.off) continue; const dx = sk93W(p.x - bx), dy = p.y - cy, z = dx * dirX + dy * dirY; if (Math.hypot(dx, dy) > p.far || z < -p.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + p.r * half) continue; cam.x = p.x - dx; cam.y = cy; sbQuads(p.q, env); } cam.x = cx; cam.y = cy + M;
  // ---- 桜 ----
  const V = skVis; V.length = 0; skSun[0] = L93_SUN[1] * dirX - L93_SUN[0] * dirY; skSun[1] = L93_SUN[0] * dirX + L93_SUN[1] * dirY; skSun[2] = L93_SUN[2];
  for (const t of w.trees) for (let o = -1; o < 2; o++) {
    const dx = sk93W(t.x - bx) + o * P, dy = t.y - cy, d = Math.hypot(dx, dy); if (d > far) continue; const z = dx * dirX + dy * dirY, l = dy * dirX - dx * dirY; if (z < -2 || Math.abs(l) > Math.max(0, z) * pl + 2.2 * half) continue;
    if (d > SK_FAR) { const a = Math.atan2(dy, dx) - t.a, v = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, h = 3.4 * t.k; V.push([z, t.sh.imp[v], l, h / 2 - .12 * t.k, 4.8 * t.k, h, 1, false]); continue; }
    // 花の房。遠いほど数を減らして、そのぶん大きくする
    const st = d < SK_NEAR ? (LDM ? 2 : 1) : LDM ? 3 : 2, gr = st === 1 ? 1 : st === 2 ? 1.3 : 1.55, sway = Math.sin(tm * .7 + t.x) * .012;
    for (let k = 0; k < t.C.length; k += st) { const c = t.C[k], x = dx + c[0], y = dy + c[1], q = x * dirX + y * dirY; if (q < .22) continue; const e = y * dirX - x * dirY + (sway + Math.sin(tm * 1.7 + k) * .006) * c[2], s = c[3] * gr; if (Math.abs(e) > q * pl + s * .6) continue; V.push([q, T.puff[c[5]], e, c[2], s, s, c[4], c[6]]); }
    const S = t.S, m = d < SK_NEAR ? 0 : .022; for (const s of S) if (s[6] > m) skLimb(s, dx, dy, env);
  }
  if (!LDM || true) skTufts(w, V, dirX, dirY, bx, cy, pl);
  V.sort((a, b) => a[0] - b[0]); for (const v of V) skCard(v[1], v[0], v[2], v[3], v[4], v[5], v[6], v[7], env);
  skPetals(w, env, bx, cy, tm, pl); if (w.storm > .01) skStorm(w, tm);
}
function skSky(w, dirX, dirY, plX, plY, F, horizon, tm) {
  const T = L93T, SW = T.SW, SH = T.SH, C = T.sky, y1 = Math.min(H, Math.ceil(horizon + 2)); dbuf.fill(1e9);
  for (let x = 0; x < W; x++) { const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, u = ((Math.atan2(ry, rx) / 6.2831853 + 1) * SW + tm * .35 | 0) % SW, q = 175 / (F * Math.hypot(rx, ry)); for (let y = 0; y < y1; y++) { const v = Math.min(SH - 1, Math.max(0, (horizon - y) * q | 0)), i = (v * SW + u) * 3; buf[y * W + x] = 0xff000000 | (C[i + 2] << 16) | (C[i + 1] << 8) | C[i]; } }
}
function skGround(w, dirX, dirY, plX, plY, F, horizon, eye, tm, cx, cy) {
  const PR = L93.PR, n = PR.length - 1, T = L93T, N = T.noise, G = T.gr, SP = T.speck, sky = T.sky, SW = T.SW, SH = T.SH, SM = w.shade, SN = w.SN, SL = L93.P * SN, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], WH = w.whirl;
  let s0 = 0; while (s0 < n - 1 && cy > PR[s0 + 1][0]) s0++;
  for (let x = 0; x < W; x++) {
    const s = 2 * (x + .5) / W - 1, rx = dirX + plX * s, ry = dirY + plY * s, len = Math.hypot(rx, ry), st = ry >= 0 ? 1 : -1, su = ((Math.atan2(ry, rx) / 6.2831853 + 1) * SW | 0) % SW, ks = 175 / len; let t0 = .001, yt = H;
    for (let k = s0; k >= 0 && k < n && yt > 0; k += st) {
      const a = PR[k], b = PR[k + 1], sl = (b[1] - a[1]) / (b[0] - a[0]), e = st > 0 ? b[0] : a[0], t1 = Math.abs(ry) < 1e-6 ? 3000 : Math.min(3000, (e - cy) / ry), K = F * (eye - a[1] - sl * (cy - a[0])), hz = horizon - F * sl * ry, Y1 = hz + K / t1; if (t1 <= t0) continue;
      let ys = Math.max(0, Math.ceil(Y1)), ye = yt - 1; t0 = t1; if (ys > ye) { if (t1 >= 3000) break; continue; } if (K <= 0) continue; const mat = L93_MAT[k], lk = 1 + (sl > 0 ? -.05 : .04) * Math.min(1, Math.abs(sl) * 3) * (sl > 0 ? 1 : 1);
      for (let y = ys, i = y * W + x; y <= ye; y++, i += W) {
        const q = y - hz; if (q <= 0) continue; const t = K / q, X = cx + rx * t, Yw = cy + ry * t; let r, g, bb, l = lk; dbuf[i] = t;
        const near = t < 12, nz = N[((Yw * 24 & 255) << 8) + (X * 24 & 255)] / 128 - 1, nb = N[((Yw * 4 & 255) << 8) + (X * 4 & 255)] / 128 - 1;
        // 木かげ
        let sd = 0; if (Yw > -6.9 && Yw < 6.9) { const X8 = X * SN, Y8 = (Yw + 7) * SN, x8 = Math.floor(X8), y8 = Y8 | 0, u8 = X8 - x8, v8 = Y8 - y8, x0 = (x8 % SL + SL) % SL, x1 = (x0 + 1) % SL, j0 = y8 * SL, j1 = j0 + SL; sd = near ? ((SM[j0 + x0] * (1 - u8) + SM[j0 + x1] * u8) * (1 - v8) + (SM[j1 + x0] * (1 - u8) + SM[j1 + x1] * u8) * v8) / 255 : SM[j0 + x0] / 255; if (near) sd = Math.max(0, Math.min(1, sd * 1.5 + (sd > .04 ? (N[((Yw * 52 & 255) << 8) + (X * 52 & 255)] / 128 - 1) * .55 : 0))); }
        let pet = 0;                                              // 花びらの積もりぐあい
        if (mat === 'T') {
          const ay = Yw < 0 ? -Yw : Yw; pet = .1 + nb * .07;
          if (ay < 1) {
            const v = near ? (SP[((Yw * 90 & 255) << 8) + (X * 90 & 255)] < 90 ? 9 : -4) + nz * 7 : nz * 5; r = 122 + v; g = 121 + v; bb = 122 + v; pet = .07 + nb * .05 + Math.max(0, ay - .72) * 1.5; const dash = ((X % 3.2) + 3.2) % 3.2;
            if ((ay < .026 && dash < 1.6) || (ay > .87 && ay < .915)) { const u = .8 + nz * .2; r += (232 - r) * u; g += (232 - g) * u; bb += (226 - bb) * u; }
          } else { const v = near ? G[((Yw * 70 & 255) << 8) + (X * 70 & 255)] - 128 : nz * 26, d = Math.min(1, (ay - 1) * 7); r = 108 + v * .42 + nb * 16; g = 128 + v * .46 + nb * 10; bb = 62 + v * .28; if (d < 1) { r += (142 - r) * (1 - d); g += (134 - g) * (1 - d); bb += (118 - bb) * (1 - d); } pet = .2 + nb * .12; }
        } else if (mat === 'W') {
          // 川：空と向こう岸を映して、ゆっくり流れる。岸の近くには花筏
          const D = Yw - L93.W0, sh = Math.min(1, D * .7), wv = (N[((Yw * 9 & 255) << 8) + ((X - tm * .22) * 9 & 255)] + N[((Yw * 23 + tm * 5 & 255) << 8) + ((X - tm * .3) * 5 & 255)] - 256) / 128, tn = (eye - L93.WZ) / (t * len), fr = Math.min(.92, .16 + 1.05 * Math.pow(1 - tn / Math.hypot(1, tn), 2.4)), rt = Math.max(0, tn + wv * .035);
          let S0, S1, S2; const db = ry > 0 ? (L93.W1 - Yw) / ry * len : 1e9; if (rt * db < .5 && db < 1e8) { S0 = 112 + wv * 22; S1 = 134 + wv * 22; S2 = 76; } else { const j = (Math.min(SH - 1, rt * 175 | 0) * SW + su) * 3; S0 = sky[j]; S1 = sky[j + 1]; S2 = sky[j + 2]; }
          const b0 = 128 + (34 - 128) * sh, b1 = 122 + (78 - 122) * sh, b2 = 92 + (84 - 92) * sh, gl = Math.max(0, wv - .9) * 130; r = b0 + (S0 - b0) * fr + gl; g = b1 + (S1 - b1) * fr + gl; bb = b2 + (S2 - b2) * fr + gl;
          const ft = N[((Yw * 6 & 255) << 8) + ((X - tm * .12) * 3 & 255)] / 255, dn = Math.max(0, ft - .5 - Math.min(.3, D * .045)) * 2.6; pet = dn; let wx = X - tm * .12, wy = Yw;
          for (const h of WH) { const hx = sk93W(X - h.x), hy = Yw - h.y, d2 = hx * hx + hy * hy; if (d2 > 1.1) continue; const d = Math.sqrt(d2), an = Math.atan2(hy, hx) + d * 5 - tm * .55, u = Math.max(0, 1 - d / 1.05), m = Math.max(0, Math.sin(an * 3)) * u * 2.4; pet = Math.max(pet * (1 - u), m); const c = Math.cos(tm * .55), z = Math.sin(tm * .55); wx = hx * c + hy * z; wy = hy * c - hx * z; const dk = Math.max(0, 1 - d * 2.6) * .55; r *= 1 - dk; g *= 1 - dk; bb *= 1 - dk * .8; }
          if (pet > .01) { const sp = SP[((wy * 74 & 255) << 8) + (wx * 74 & 255)] < pet * 190 ? 1 : 0, av = Math.min(.62, pet * .7), p = t < 6 ? sp : t < 12 ? sp + (av - sp) * (t - 6) / 6 : av; r += (244 - r) * p * .94; g += (212 - g) * p * .94; bb += (222 - bb) * p * .94; } pet = 0; l = 1;
        } else if (mat === 'P') {
          // 田んぼ：水を張った田・麦・菜の花・土・れんげ。細いあぜで区切る
          const far = Yw > 0, yy = far ? Yw - 23.6 : -6.1 - Yw, cxx = Math.floor(X / 6.4), ey = yy % 13, ex = X - cxx * 6.4, cyy = Math.floor(yy / 13), h = l9Hash(((cxx % 20) + 20) % 20, cyy, far ? 5 : 3), wd = Math.min(.5, .12 + t * .004), ridge = ex < wd || ey < wd || yy < .3;
          if (ridge) { r = 116 + nz * 14; g = 134 + nz * 12; bb = 68; } else if (h < .34) { const tn = (eye + 1.7) / (t * len), wv = nz * .02, j = (Math.min(SH - 1, Math.max(0, (tn + wv) * 175) | 0) * SW + su) * 3, fr = Math.min(.9, .42 + .6 * Math.pow(1 - tn / Math.hypot(1, tn), 2)); r = 96 + (sky[j] - 96) * fr; g = 88 + (sky[j + 1] - 88) * fr; bb = 68 + (sky[j + 2] - 68) * fr; }
          else if (h < .62) { const u = nz * 18 + (near ? (X * 5 % 1 + 1) % 1 * 20 - 10 : 0); r = 104 + u; g = 146 + u; bb = 62 + u * .4; } else if (h < .74) { r = 214 + nz * 26; g = 192 + nz * 20; bb = 54; } else if (h < .86) { r = 148 + nz * 26; g = 128 + nz * 14; bb = 112 + nz * 22; } else { r = 138 + nz * 18; g = 114 + nz * 16; bb = 84 + nz * 12; }
          // 近くでは、地面の薄さが分かる：ときどき、向こうの空が透ける
          if (!far && t < 9) { const u = Math.max(0, Math.sin(X * 1.7 + tm * .8) * Math.sin(Yw * 2.3 - tm * .6) - .45) * .9 * (1 - t / 9); r += (206 - r) * u; g += (222 - g) * u; bb += (238 - bb) * u; }
        } else if (mat === 'B') { const v = nz * 30 + (near ? G[((Yw * 60 & 255) << 8) + (X * 60 & 255)] - 128 : 0) * .4; r = 150 + v; g = 142 + v; bb = 122 + v; pet = .1; if (Yw > 7.95 && Yw < 8.4) { r *= .74; g *= .74; bb *= .74; } }
        else {
          // 土手と河川敷の草。河川敷には、踏み固めた小道が 1 本
          const v = near ? G[((Yw * 60 & 255) << 8) + (X * 60 & 255)] - 128 : nz * 26; r = 104 + v * .42 + nb * 20; g = 134 + v * .46 + nb * 12; bb = 58 + v * .26; pet = Math.max(0, .1 + nb * .07);
          if (mat === 'R') { const e = Math.abs(Yw - 5.95 - nb * .1); if (e < .46) { const u = Math.min(1, (.46 - e) * 7); r += (172 + nz * 14 - r) * u; g += (152 + nz * 14 - g) * u; bb += (116 + nz * 10 - bb) * u; } }
          else if (mat === 'S' || mat === 'G') { const u = Math.max(0, nb - .12) * 1.5; if (u > 0 && (near ? SP[((Yw * 40 & 255) << 8) + (X * 40 & 255)] < u * 150 : true)) { const p = near ? .95 : Math.min(.75, u); r += (240 - r) * p; g += (206 - g) * p; bb += (52 - bb) * p; } } else if (mat === 'D') { r *= .8; g *= .8; bb *= .8; }
        }
        if (pet > 0) { const p = near ? (SP[((Yw * 74 & 255) << 8) + (X * 74 & 255)] < pet * 255 ? .92 : 0) : pet * .7; if (p) { r += (246 - r) * p; g += (214 - g) * p; bb += (224 - bb) * p; } }
        const lr = l * (1.1 - sd * .5), lg = l * (1.08 - sd * .47), lb = l * (1.02 - sd * .36), f = sbExp[t < 63 ? t * 16 | 0 : Math.min(1023, t * 16 | 0)] * (t > 60 ? Math.max(0, 1 - (t - 60) / 400) : 1), u = 1 - f; skPut(i, r * lr * f + f0 * u, g * lg * f + f1 * u, bb * lb * f + f2 * u);
      }
      yt = Math.min(yt, ys); if (t1 >= 3000) break;
    }
  }
}
// 枝：両端を画面に写し、丸みと樹皮を付けて塗る
function skLimb(s, ox, oy, env) {
  const { dirX, dirY, F, horizon, eye } = env, ax = ox + s[0], ay = oy + s[1], bx = ox + s[3], by = oy + s[4]; let d0 = ax * dirX + ay * dirY, d1 = bx * dirX + by * dirY; if (d0 < .1 && d1 < .1) return; let l0 = ay * dirX - ax * dirY, l1 = by * dirX - bx * dirY, z0 = s[2], z1 = s[5], r0 = s[6], r1 = s[7];
  if (d0 < .1) { const t = (.1 - d0) / (d1 - d0); l0 += (l1 - l0) * t; z0 += (z1 - z0) * t; r0 += (r1 - r0) * t; d0 = .1; } else if (d1 < .1) { const t = (.1 - d1) / (d0 - d1); l1 += (l0 - l1) * t; z1 += (z0 - z1) * t; r1 += (r0 - r1) * t; d1 = .1; }
  const X0 = W / 2 + F * l0 / d0, Y0 = horizon + F * (eye - z0) / d0, X1 = W / 2 + F * l1 / d1, Y1 = horizon + F * (eye - z1) / d1, w0 = Math.max(.42, r0 * F / d0), w1 = Math.max(.42, r1 * F / d1), dx = X1 - X0, dy = Y1 - Y0, L = Math.hypot(dx, dy) || .001, ux = dx / L, uy = dy / L, wm = Math.max(w0, w1), cap = Math.min(wm, L * .4 + 1);
  const xa = Math.max(0, Math.floor(Math.min(X0, X1) - wm)), xb = Math.min(W - 1, Math.ceil(Math.max(X0, X1) + wm)), ya = Math.max(0, Math.floor(Math.min(Y0, Y1) - wm)), yb = Math.min(H - 1, Math.ceil(Math.max(Y0, Y1) + wm)); if (xa > xb || ya > yb) return;
  const i0 = 1 / d0, i1 = 1 / d1, B = L93T.bark, f0 = FOG[0], f1 = FOG[1], f2 = FOG[2], len = Math.hypot(s[3] - s[0], s[4] - s[1], s[5] - s[2]) * 40, sl = skSun[0] * -uy + skSun[2] * -ux, sv = -skSun[1], big = wm > 3, dw = (w1 - w0) / L;
  for (let y = ya; y <= yb; y++) {
    // この行で、枝に掛かる横の範囲だけを見る
    let xs = xa, xe = xb; if (Math.abs(uy) > .02) { const m = X0 + (y - Y0) * ux / uy, h = (wm + 1) / Math.abs(uy); xs = Math.max(xa, Math.floor(m - h)); xe = Math.min(xb, Math.ceil(m + h)); }
    for (let x = xs, i = y * W + xs; x <= xe; x++, i++) {
      const px = x + .5 - X0, py = y + .5 - Y0; let q = px * ux + py * uy; if (q < -cap || q > L + cap) continue; const o = px * -uy + py * ux, cq = q < 0 ? 0 : q > L ? L : q, hw = w0 + dw * cq, e = q < 0 ? Math.hypot(o, q) : q > L ? Math.hypot(o, q - L) : Math.abs(o); if (e > hw) continue;
      const d = 1 / (i0 + (i1 - i0) * cq / L) - .01; if (d >= dbuf[i]) continue; const a = o / hw, c = Math.sqrt(Math.max(0, 1 - a * a)), k = .5 + .72 * Math.max(0, a * sl + c * sv + .12), v = (big ? B[((cq / L * len | 0) & 63) * 64 + ((a * 22 + 32) & 63)] : 158) / 160 * k, f = sbExp[Math.min(1023, d * 16 | 0)], u = 1 - f;
      skPut(i, 104 * v * f + f0 * u, 84 * v * f + f1 * u, 74 * v * f + f2 * u); dbuf[i] = d;
    }
  }
}
// こちらを向く小さな絵。zc：中心の高さ / k：明るさ / fl：左右を逆に
function skCard(T, d, lat, zc, wd, ht, k, fl, env) {
  const { F, horizon, eye } = env, px = F / d, wp = wd * px, hp = ht * px, L = W / 2 + px * lat - wp / 2, U = horizon + px * (eye - zc) - hp / 2, x0 = Math.max(0, Math.ceil(L - .5)), x1 = Math.min(W - 1, L + wp - .5 | 0), y0 = Math.max(0, Math.ceil(U - .5)), y1 = Math.min(H - 1, U + hp - .5 | 0); if (x0 > x1 || y0 > y1) return;
  let m = 0; while (m < T.length - 1 && T[m].h > hp * 1.35) m++; const o = T[m], tw = o.w, th = o.h, A = o.a, C = o.c, du = tw / wp, dv = th / hp, f = sbExp[Math.min(1023, d * 16 | 0)], q = 1 - f, g0 = FOG[0] * q, g1 = FOG[1] * q, g2 = FOG[2] * q, kf = k * f;
  for (let y = y0; y <= y1; y++) { const row = Math.min(th - 1, (y + .5 - U) * dv | 0) * tw; for (let x = x0, i = y * W + x0, u = (x0 + .5 - L) * du; x <= x1; x++, i++, u += du) { if (d >= dbuf[i]) continue; let c = u | 0; if (c >= tw) c = tw - 1; if (fl) c = tw - 1 - c; const j = row + c; if (!A[j]) continue; const n = j * 3; skPut(i, C[n] * kf + g0, C[n + 1] * kf + g1, C[n + 2] * kf + g2); dbuf[i] = d; } }
}
// 足もとの草・菜の花・たんぽぽ（近くだけ）
function skTufts(w, V, dirX, dirY, bx, cy, pl) {
  const T = L93T, G = .36, R = LDM ? 4 : 6.5, m = Math.ceil(R / G), ax = Math.floor(bx / G), ay = Math.floor(cy / G), nx = Math.round(L93.P / G);
  for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
    const I = ((ax + i) % nx + nx) % nx, J = ay + j, A = l9Hash(I, J, 1), B = l9Hash(I, J, 2), x = (i + ax + A) * G - bx, Y = (J + B) * G, y = Y - cy, z = x * dirX + y * dirY; if (z < .3 || z > R) continue; const l = y * dirX - x * dirY; if (Math.abs(l) > z * pl + .3) continue; const a = Math.abs(Y); if (a < 1.12 || Y < -5.6 || Y > 7.5 || (Y > 5.4 && Y < 6.5)) continue; if (w.stairs.some(s => Y > 2.2 && Y < 5.1 && Math.abs(sk93W(s.x - bx - x)) < .56)) continue;
    const nb = L93T.noise[((Y * 4 & 255) << 8) + ((bx + x) * 4 & 255)] / 128 - 1, sl = a > 2.35, q = l9Hash(I, J, 3), rp = sl && nb > .1 && q < .75, dn = !rp && q > .93, t = rp ? T.rape[q * 9 & 1] : dn ? T.dande[0] : T.grass[q * 9 % 3 | 0], h = (rp ? .2 + A * .13 : dn ? .1 : .055 + A * .07 + (sl ? .03 : 0)) * Math.min(1, (R - z) * .8) * Math.min(1, z * 1.1), g = l93Z(Y) - .008; if (!rp && !dn && q > .8) continue; V.push([z, t, l, g + h / 2, h * (rp || dn ? 1 : 2), h, .82 + B * .3, A > .5]);
  }
}
// 舞う花びら：向きを変えながら、風に流されて落ちる
function skPetals(w, env, bx, cy, tm, pl) {
  const { dirX, dirY, F, horizon, eye } = env, n = LDM ? 160 : 420, B = 11, wd = tm * .34 + (w.gust || 0);
  for (let i = 0; i < n; i++) {
    const a = l9Hash(i, 1, 7), b = l9Hash(i, 2, 7), c = l9Hash(i, 3, 7), sp = .1 + c * .1; let x = ((a * B + wd * (.8 + c * .5) - bx) % B + B) % B - B / 2, y = ((b * B + wd * .18 + Math.sin(tm * .9 + i) * .16 - cy) % B + B) % B - B / 2; const Y = cy + y; if (Math.abs(Y) > 3.6 && c > .4) continue;
    const g = l93Z(Y), ph = (tm * sp + a * 7 + b) % 1, z = g + (2.5 - Math.min(0, g)) * (1 - ph), d = x * dirX + y * dirY; if (d < .3) continue; const l = y * dirX - x * dirY; if (Math.abs(l) > d * pl) continue;
    const X = W / 2 + F * l / d, Yp = horizon + F * (eye - z) / d, r = Math.min(5 * RK, .0125 * F / d), fl = Math.abs(Math.sin(tm * (1.6 + c * 2) + i)), rx = Math.max(.5, r), ry = Math.max(.5, r * (.3 + .7 * fl)), v = 214 + 40 * fl;
    for (let yy = Math.max(0, Math.round(Yp - ry)); yy <= Math.min(H - 1, Yp + ry); yy++) for (let xx = Math.max(0, Math.round(X - rx)); xx <= Math.min(W - 1, X + rx); xx++) { const e = (xx - X) / rx, f = (yy - Yp) / ry; if (e * e + f * f > 1.1) continue; const k = yy * W + xx; if (dbuf[k] < d) continue; buf[k] = 0xff000000 | (v * .92 << 16) | (v * .88 << 8) | v; }
  }
}
// レンズを遮る桜吹雪。w.storm：0〜1
function skStorm(w, tm) {
  const s = w.storm, n = (LDM ? 110 : 190) * s | 0, v = s * s * .62; for (let i = 0, m = W * H; i < m; i++) { const c = buf[i]; buf[i] = 0xff000000 | ((c >> 16 & 255) + (226 - (c >> 16 & 255)) * v) << 16 | ((c >> 8 & 255) + (212 - (c >> 8 & 255)) * v) << 8 | (c & 255) + (246 - (c & 255)) * v; }
  for (let i = 0; i < n; i++) {
    const a = l9Hash(i, 5, 1), b = l9Hash(i, 6, 1), c = l9Hash(i, 7, 1), r = (5 + c * c * 34) * RK, X = (1.25 - ((tm * (.9 + c * 1.1) + a * 5) % 1.5)) * W, Y = ((b * 1.3 + tm * (.12 + a * .3)) % 1.3 - .15) * H + Math.sin(tm * 5 + i) * 9, an = tm * (2 + a * 5) + i, co = Math.cos(an), si = Math.sin(an), q = .38 + .6 * Math.abs(Math.sin(tm * 4 + i * 2)), al = c > .7 ? .7 : .92, L = 218 + 36 * b;
    for (let y = Math.max(0, Y - r | 0); y <= Math.min(H - 1, Y + r); y++) for (let x = Math.max(0, X - r | 0); x <= Math.min(W - 1, X + r); x++) { const e = ((x - X) * co + (y - Y) * si) / r, f = ((y - Y) * co - (x - X) * si) / (r * q * .72), o = e * e + f * f; if (o > 1 || (e > .8 && Math.abs(f) < .16)) continue; const k = al * Math.min(1, (1 - o) * 3), j = y * W + x, d = buf[j], g = L * (.95 + .05 * e); buf[j] = 0xff000000 | ((d >> 16 & 255) + (g * .91 - (d >> 16 & 255)) * k) << 16 | ((d >> 8 & 255) + (g * .86 - (d >> 8 & 255)) * k) << 8 | (d & 255) + (Math.min(255, g) - (d & 255)) * k; }
  }
}
