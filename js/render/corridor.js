// ---------- 虚空回廊の描画（Level 254η） ----------
// ・画面の縦の列ごとに、視線をマスの境目から境目へ進める。床は下から・天井は上から塗り、壁に当たった所で終わる
// ・マスごとに床の高さが違い、スロープは斜めの面、階段は段ごとの平らな面と、立ち上がりの面として描く
// ・明るさは、マスごとの灯りの一覧（w.LI）から画素ごとに計算する。壁に付いた灯りなので、壁ぎわほど強く、奥へ行くほど暗い
// ・最後に、平らな床へ、壁と灯りを映り込ませる
const crY = new Float32Array(PW), crS = new Float32Array(PW * PH);     // 列ごとの壁の下端（映り込みの折り返し線。無ければ -1）・画素ごとの映り込みの強さ
function renderCorridor(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL) {
  const T = l254Tex();
  if (w.hal && w.hal.k === 'void') return renderVoid(w, dirX, dirY, F, horizon, w.hal.vd);
  const th = T.th[w.hal ? w.hal.k : 'main'], { MW, map, Z0, DZ, AX, HC, feat, LI, seenF } = w, cx = cam.x, cy = cam.y, vk = VL * 1.45, tNow = performance.now() / 1000, amb = (cheat.bright ? .32 : th.amb) * LL, fogK = cheat.bright ? th.fogK * .4 : th.fogK, R2 = L254.R * L254.R, nS = L254.STEP;
  FOG[0] = th.fog[0]; FOG[1] = th.fog[1]; FOG[2] = th.fog[2]; const cR = th.c[0], cG = th.c[1], cB = th.c[2], wp = th.warp, warp = tNow * .5;
  const lv = (q, n) => q <= 1 ? 0 : Math.min(n - 1, Math.log2(q) + .3 | 0);
  crS.fill(0);
  // 1 画素：c 色 / e ふつうの灯り / s 空の扉からの光 / f 霧
  const put = (i, c, e, s, f, d) => {
    e /= 1 + e * .55; s /= 1 + s * .5;                                           // 灯りのすぐそばでも、真っ白につぶれないように
    if (vk) e += vk * SPOT[i] / (1 + d * d * .15); const q = 1 - f, a = e * f, b = s * f;
    const r = (c & 255) * (a * cR + b * .72) + FOG[0] * q, g = (c >> 8 & 255) * (a * cG + b * .92) + FOG[1] * q, l = (c >> 16 & 255) * (a * cB + b * 1.22) + FOG[2] * q;
    buf[i] = 0xff000000 | TONE[l > 1023 ? 1023 : l | 0] << 16 | TONE[g > 1023 ? 1023 : g | 0] << 8 | TONE[r > 1023 ? 1023 : r | 0]; dbuf[i] = d;
  };
  for (let x = 0; x < W; x++) {
    const kx = 2 * (x + .5) / W - 1, rx = dirX + plX * kx, ry = dirY + plY * kx; let X = Math.floor(cx), Y = Math.floor(cy), ci = Y * MW + X, t0 = .02, yT = 0, yB = H, flat = true;   // まだ塗っていない範囲は yT 〜 yB
    const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry), sX = rx < 0 ? -1 : 1, sY = ry < 0 ? -1 : 1; let tx = (rx < 0 ? cx - X : X + 1 - cx) * ddx, ty = (ry < 0 ? cy - Y : Y + 1 - cy) * ddy; const base = Z0[ci]; crY[x] = -1; zbuf[x] = 1e9;

    // 床・天井の一区切り。za・zb は ta・tb での高さ
    const plane = (ta, tb, za, zb, up, ax, ci) => {
      const g = tb - ta > 1e-6 ? (zb - za) / (tb - ta) : 0, s = horizon + F * (eye - zb) / tb; let ya, yb;
      if (up) { ya = yT; yb = Math.min(yB, Math.ceil(s - .5)); if (yb <= ya) return; yT = yb; } else { yb = yB; ya = Math.max(yT, Math.ceil(s - .5)); if (ya >= yb) return; yB = ya; }
      if (up && th.sky) { for (let y = ya, i = ya * W + x; y < yb; y++, i += W) { const k = .75 + .35 * Math.max(0, 1 - (horizon - y) / H) + .06 * Math.sin(x * .02 + tNow * .2 + y * .03); buf[i] = 0xff000000 | (th.sky[2] * k) << 16 | (th.sky[1] * k) << 8 | th.sky[0] * k; dbuf[i] = 1e9; } return; }
      const Li = LI[ci], tex = up ? th.ceil : ax > 2 && th.step ? th.step : th.floor, X0 = ci % MW, Y0 = ci / MW | 0, w0 = map[ci - 1], w1 = map[ci + 1], w2 = map[ci - MW], w3 = map[ci + MW], fogs = !up && !ax && th.ref && Math.abs(za - base) < .01;
      for (let y = ya, i = ya * W + x; y < yb; y++, i += W) {
        const sl = (horizon - y - .5) / F; let t = (eye - za + g * ta) / (g - sl); if (!(t > ta)) t = ta; else if (t > tb) t = tb;
        const px = cx + rx * t, py = cy + ry * t, z = eye + sl * t; let e = amb, sk = 0;
        if (Li) for (let n = 0; n < Li.length; n++) { const l = Li[n], dx = l.x - px, dy = l.y - py, dz = Math.abs(l.z - z) + (up ? .06 : 0), r = dx * dx + dy * dy + dz * dz; if (r > R2) continue; const q = 1 - r / R2, v = l.k * q * q * (dz / Math.sqrt(r) + .1) / (r * .45 + .55) * 1.7; if (l.sky) sk += v * 1.3; else e += v; }
        const fx = px - X0, fy = py - Y0; let ao = 1; if (w0) ao *= 1 - .5 * Math.exp(-fx * 13); if (w1) ao *= 1 - .5 * Math.exp((fx - 1) * 13); if (w2) ao *= 1 - .5 * Math.exp(-fy * 13); if (w3) ao *= 1 - .5 * Math.exp((fy - 1) * 13);
        let u = px, v = py; if (wp) { u += Math.sin(py * 2 + warp * 3) * .3; v += Math.sin(px * 2.3 + warp * 2) * .3; }
        const m = tex[lv(tex[0].w * t / F * (1 + .35 * t / Math.max(.2, Math.abs(eye - z))) * .5, tex.length)], c = m.d[((v - Math.floor(v)) * m.h | 0) * m.w + ((u - Math.floor(u)) * m.w | 0)], f = Math.exp(-t * fogK);
        put(i, c, e * ao, sk * ao, f, t); if (fogs && flat) crS[i] = th.ref * (.2 + .5 * Math.min(1, t / 6));
      }
    };
    // 立っている面。t の所に、高さ za〜zb。side 0：x を向いた面 / 1：y を向いた面。fd：壁の面の番号（無ければ -1）
    const wall = (t, za, zb, side, ci, fz, fd) => {
      const a = Math.max(yT, Math.ceil(horizon - F * (zb - eye) / t - .5)), b = Math.min(yB, Math.ceil(horizon - F * (za - eye) / t - .5)); if (a >= b) return;
      const hx = cx + t * rx, hy = cy + t * ry, along = side ? hx : hy, rgt = side ? sY < 0 : sX > 0, fr = along - Math.floor(along), u = rgt ? fr : 1 - fr, f = Math.exp(-t * fogK), Li = LI[ci], tex = th.wall, m = tex[lv(tex[0].h * t / F * .8, tex.length)], hC = HC[ci];   // u：見る人から見て左→右
      const A = [0, 0, 0, 0, 0], B = [0, 0, 0, 0, 0]; let nl = 0; if (Li) for (; nl < Li.length; nl++) { const l = Li[nl], dx = l.x - hx, dy = l.y - hy; A[nl] = dx * dx + dy * dy; B[nl] = l.k * (Math.abs(side ? dy : dx) + .2); }
      const ft = fd >= 0 && !w.hal ? feat[fd] : 0, door = ft >= 2 && ft <= 4 ? w.doorBy.get(fd) : null, U = th.wu === 2 ? ((along % 2) + 2) % 2 / 2 : fr, corner = fd >= 0 ? 1 - .34 * (Math.exp(-u * 15) + Math.exp((u - 1) * 15)) : 1;
      for (let y = a, i = a * W + x; y < b; y++, i += W) {
        const z = eye + (horizon - y - .5) / F * t, h = z - fz; let e = amb, sk = 0;
        for (let n = 0; n < nl; n++) { const l = Li[n], dz = l.z - z, r = A[n] + dz * dz; if (r > R2) continue; const q = 1 - r / R2, v = B[n] * q * q / Math.sqrt(r + .02) / (r * .45 + .42) * 1.7; if (l.sky) sk += v * 1.3; else e += v; }
        e *= corner * (h < .09 ? .55 + h * 5 : 1) * (hC - h < .06 ? .6 + (hC - h) * 6.6 : 1); let c, v = th.wz ? z - Math.floor(z) : Math.max(0, Math.min(.999, h / hC)), U2 = U;
        if (wp) { v += Math.sin(along * 3 + warp * 4) * .1; v -= Math.floor(v); U2 += Math.sin(z * 4 + warp * 3) * .1; U2 -= Math.floor(U2); }
        c = m.d[((1 - v) * m.h % m.h | 0) * m.w + (U2 * m.w | 0)];
        if (ft === 1) {                                                          // 窓
          if (u > .1 && u < .9 && h > .5 && h < 1.06) {
            if (u < .135 || u > .865 || h < .53 || h > 1.03 || Math.abs(u - .5) < .012) c = 0xff4a4643; else { crVoid(w, i, fd, u, z, t, side, side ? rx / Math.abs(ry) * (rgt ? 1 : -1) : ry / Math.abs(rx) * (rgt ? 1 : -1), (horizon - y - .5) / F / Math.abs(side ? ry : rx), e); continue; }
          }
        } else if (ft >= 2 && ft <= 5) {
          const D = ft === 5 ? T.steel : ft === 3 ? T.navy : T.white, d0 = .11, d1 = .89, top = 1.12;
          if (ft === 3 && u > .22 && u < .78 && h > 1.15 && h < 1.26) { const p = T.temple[lv(256 / (F / t * .56), 4)]; c = p.d[Math.min(p.h - 1, (1.26 - h) / .11 * p.h | 0) * p.w + ((u - .22) / .56 * p.w | 0)]; e = Math.max(e, .5); }
          else if (u > d0 && u < d1 && h < top) {
            const o = door ? door.o * .37 : 0, du = u < .5 ? u + o : u - o, gone = u < .5 ? du > .5 : du < .5;
            if (ft === 2 || gone) {                                              // 空の扉は、閉じていても、ガラスごしに見える
              const g = ft !== 2 ? 0 : gone ? 1 : .8; if (ft === 2 && !gone && (Math.abs(du - .5) < .018 || du < d0 + .025 || du > d1 - .025 || h > top - .03 || h < .05)) { c = 0xff5a5a58; e += .22; put(i, c, e, sk, f, t); continue; }
              const s = (horizon - y - .5) / F, az = Math.atan2(ry, rx); if (ft === 2) { buf[i] = crSky(az, s, g); dbuf[i] = t; } else put(i, ft === 4 ? 0xffffffff : 0xff0a0604, ft === 4 ? 1.3 : e, 0, f, t); continue;
            }
            const p = D[lv(256 / (F / t * .78), D.length)]; c = p.d[Math.min(p.h - 1, (top - h) / top * p.h | 0) * p.w + ((du - d0) / (d1 - d0) * p.w | 0)];
          } else if (u > d0 - .04 && u < d1 + .04 && h < top + .04) c = 0xff2c2a28;
        } else if (ft >= 6 && u > .3 && u < .7 && h > .62 && h < 1.02) { const p = (ft === 6 ? T.up : T.down)[lv(128 / (F / t * .4), 4)], q = p.d[Math.min(p.h - 1, (1.02 - h) / .4 * p.h | 0) * p.w + ((u - .3) / .4 * p.w | 0)], k = (q >>> 24) / 255; if (k > .05) c = 0xff000000 | (c >> 16 & 255) * (1 - k) + 225 * k << 16 | (c >> 8 & 255) * (1 - k) + 222 * k << 8 | (c & 255) * (1 - k) + 214 * k; }
        put(i, c, e, sk, f, t);
      }
      return b;
    };

    for (let s = 0; s < 64; s++) {
      const side = tx < ty ? 0 : 1, t1 = Math.max(t0 + 1e-4, side ? ty : tx), ax = AX[ci], z0 = Z0[ci], dz = DZ[ci], hc = HC[ci]; seenF[ci] = tNow; if (Math.abs(z0 - base) > .01 || ax) flat = false;
      let zf = z0, zc = z0 + hc;                                                 // 出口側の、床と天井の高さ
      if (!ax) { plane(t0, t1, z0, z0, false, 0, ci); plane(t0, t1, zc, zc, true, 0, ci); }
      else {
        const o = ax & 1 ? cx - X : cy - Y, r = ax & 1 ? rx : ry, ua = Math.max(0, Math.min(1, o + r * t0)), ub = Math.max(0, Math.min(1, o + r * t1)); zc = z0 + hc + dz * ub;
        if (ax < 3) { zf = z0 + dz * ub; plane(t0, t1, z0 + dz * ua, zf, false, ax, ci); }
        else {
          const up = r > 0 ? 1 : -1; let k = Math.min(nS - 1, Math.max(0, Math.floor(ua * nS - (up < 0 && ua * nS % 1 < 1e-6 ? 1 : 0)))), t = t0;
          for (let q = 0; q <= nS; q++) {
            const nb = (up > 0 ? k + 1 : k) / nS, tn = Math.min(t1, Math.abs(r) > 1e-6 ? (nb - o) / r : t1), zk = z0 + dz * (dz > 0 ? k + 1 : k) / nS; if (tn > t) plane(t, tn, zk, zk, false, ax, ci); zf = zk;
            if (tn >= t1 - 1e-5 || k + up < 0 || k + up >= nS) break; const zn = z0 + dz * (dz > 0 ? k + up + 1 : k + up) / nS; if (zn > zk) wall(tn, zk, zn, ax & 1 ? 0 : 1, ci, zk - .3, -1); k += up; t = tn;
          }
        }
        plane(t0, t1, z0 + hc + dz * ua, zc, true, ax, ci);
      }
      if (yT >= yB) { zbuf[x] = t1; break; }
      const nx = side ? X : X + sX, ny = side ? Y + sY : Y, ni = ny * MW + nx;
      if (map[ni] || nx < 1 || ny < 1 || nx >= MW - 1 || ny >= MW - 1) {
        const b = wall(t1, zf - .02, zc + .02, side, ci, zf, ci * 4 + (side ? (sY > 0 ? 2 : 3) : (sX > 0 ? 0 : 1))); zbuf[x] = t1; if (flat) crY[x] = horizon + F * (eye - base) / t1;
        for (let y = yT; y < yB; y++) { const i = y * W + x; if (y < (b === undefined ? yT : 0)) buf[i] = 0xff000000; } break;
      }
      // 次のマスの、入口側の高さ。低い天井は下がり壁、高い床は段として描く
      const na = AX[ni], hx = cx + rx * t1, hy = cy + ry * t1, nu = na ? Math.max(0, Math.min(1, na & 1 ? (side ? hx - nx : sX > 0 ? 0 : 1) : (side ? (sY > 0 ? 0 : 1) : hy - ny))) : 0, nf = Z0[ni] + (na ? DZ[ni] * (na < 3 ? nu : l254Stair(nu, DZ[ni])) : 0), nc = Z0[ni] + HC[ni] + DZ[ni] * (na ? nu : 0);
      if (nc < zc - .005) { wall(t1, nc, zc + .02, side, ci, zf, -1); yT = Math.max(yT, Math.min(yB, Math.ceil(horizon - F * (nc - eye) / t1 - .5))); }
      if (nf > zf + .005) { wall(t1, zf - .02, nf, side, ci, zf, -1); yB = Math.min(yB, Math.max(yT, Math.ceil(horizon - F * (nf - eye) / t1 - .5))); }
      if (yT >= yB) { zbuf[x] = t1; break; }
      if (side) { ty += ddy; Y = ny; } else { tx += ddx; X = nx; } ci = ni; t0 = t1;
    }
    if (zbuf[x] > 1e8) for (let y = yT; y < yB; y++) { const i = y * W + x; buf[i] = 0xff000000 | FOG[2] << 16 | FOG[1] << 8 | FOG[0]; dbuf[i] = 60; }
  }
  if (!w.hal || w.hal.k === 'hotel') drawBoxes(w, dirX, dirY, F, horizon, eye, LL, VL, fogK, 0);
  if (th.ref && !LDM) crMirror(w);
}
// 磨かれた床：壁の下端で折り返した所の色を、縦に少しぼかして重ねる
function crMirror(w) {
  for (let x = 0; x < W; x++) {
    const yb = crY[x]; if (yb < 0) continue;
    for (let y = Math.max(0, Math.ceil(yb)); y < H; y++) {
      const i = y * W + x, k = crS[i]; if (!k || dbuf[i] < zbuf[x] * .2 && k < .02) continue; let r = 0, g = 0, b = 0, n = 0; const s = 1 + (y - yb) * .05;
      for (let q = -2; q <= 2; q++) { const Y = Math.round(2 * yb - y + q * s); if (Y < 0 || Y >= yb) continue; const c = buf[Y * W + Math.max(0, Math.min(W - 1, x + (q & 1 ? 1 : -1)))]; r += c & 255; g += c >> 8 & 255; b += c >> 16 & 255; n++; }
      if (!n) continue; const c = buf[i], m = k / n; buf[i] = 0xff000000 | Math.min(255, (c >> 16 & 255) + b * m) << 16 | Math.min(255, (c >> 8 & 255) + g * m) << 8 | Math.min(255, (c & 255) + r * m);
    }
  }
}
// 窓の外：どこまでも続く暗闇。ときどき、何かが落ちていく（w.falls）
function crVoid(w, i, fd, u, z, t, side, lat, up, e) {
  let l = 0; const T = l254T;
  for (const f of w.falls) {
    if (f.fd !== fd) continue; const x = (u - .5 + lat * f.D - f.x) / f.s, y = -(z + up * f.D - f.z) / f.s, c = Math.cos(f.a), s = Math.sin(f.a), X = (x * c + y * s + .5) * 128 | 0, Y = (y * c - x * s + .5) * 128 | 0;
    if (X >= 0 && Y >= 0 && X < 128 && Y < 128) l = Math.max(l, T.fall[f.k][Y * 128 + X] / 255 * f.b * (1 - .35 * Y / 128));
  }
  const g = 1.5 + Math.min(10, e * 9) * (u + z * .6 - Math.floor(u + z * .6) < .12 ? 1 : .35) + l * 150;   // ガラスに、廊下の灯りがうっすら映る
  buf[i] = 0xff000000 | (g * 1.06 | 0) << 16 | (g | 0) << 8 | g * .93 | 0; dbuf[i] = t;
}
// 扉の向こうの、昼の空
function crSky(az, s, g) {
  const v = Math.max(-1, Math.min(1, s * .9 + .1)), X = az * 5 + performance.now() * 2e-5, Y = s * 6, n = s9Fbm(X * .8 + 50, Y * 1.5 + 50, 3, 5), k = Math.max(0, Math.min(1, (n - .46) * 3.4)), c = k * k * (3 - 2 * k), q = (1 - v) * .5;
  const r = (92 + 92 * q) * (1 - c) + 250 * c, b = (150 + 62 * q) * (1 - c) + 251 * c; return 0xff000000 | (236 * (1 - c) + 253 * c) * g << 16 | b * g << 8 | r * g;
}
