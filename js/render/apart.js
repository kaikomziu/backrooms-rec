// ---------- 無限マンションの描画（Level 13） ----------
// ・列ごとに光線を飛ばし、マスの境目の壁に当たるまで進む。扉の開いた所・通り口は、鴨居を描いてから先へ進む
// ・明るさは、いちばん近い灯りまでの距離と角度から画素ごとに計算する（灯りの真下だけが明るく、あいだは暗い）
// ・灯りの笠・扉・家具・階段は三角形の立体。white.js の 2 倍の細かさの下絵（wtZ・wtCol）に描いてから縮める
const AP_A = .06;                                            // 灯りの届かない所の、わずかな明るさ
function apDraw(m, ox, oy, ma, mb, mc, md, dirX, dirY, F, horizon, eye, k, vk, fog) {
  const { V, C, T, n } = m; if (wtX.length < n) { wtX = new Float32Array(n); wtY = new Float32Array(n); wtI = new Float32Array(n); }
  // 立体の (x, y) を、2×2 の行列 (ma mb / mc md) で回して（返して）置く
  for (let i = 0, q = 0; i < n; i++, q += 3) {
    const X = V[q], Y = V[q + 1], rx = X * ma + Y * mb + ox - cam.x, ry = X * mc + Y * md + oy - cam.y, d = rx * dirX + ry * dirY; if (d < .05) { wtI[i] = 0; continue; }
    const iz = 1 / d; wtI[i] = iz; wtX[i] = (W / 2 + F * (ry * dirX - rx * dirY) * iz) * 2; wtY[i] = (horizon + F * (eye - V[q + 2]) * iz) * 2;
  }
  for (let q = 0; q < T.length; q += 3) {
    const a = T[q], b = T[q + 1], c = T[q + 2], ia = wtI[a], ib = wtI[b], ic = wtI[c]; if (!ia || !ib || !ic) continue;
    const ax = wtX[a], ay = wtY[a], bx = wtX[b], by = wtY[b], cx = wtX[c], cy = wtY[c];
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - .5)), x1 = Math.min(WTW - 1, Math.floor(Math.max(ax, bx, cx) - .5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - .5)), y1 = Math.min(WTH - 1, Math.floor(Math.max(ay, by, cy) - .5));
    if (x0 > x1 || y0 > y1) continue;
    const D = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(D) < 1e-6) continue;
    if (x0 < wtBB[0]) wtBB[0] = x0; if (y0 < wtBB[1]) wtBB[1] = y0; if (x1 > wtBB[2]) wtBB[2] = x1; if (y1 > wtBB[3]) wtBB[3] = y1;
    const iD = 1 / D, ux = (by - cy) * iD, vx = (cy - ay) * iD, A = a * 3, B = b * 3, E = c * 3;
    for (let y = y0; y <= y1; y++) {
      const py = y + .5, px = x0 + .5, dr = (y >> 1) * W; let u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * iD, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * iD;
      for (let x = x0, i = y * WTW + x0; x <= x1; x++, i++, u += ux, v += vx) {
        const w = 1 - u - v; if (u < -1e-5 || v < -1e-5 || w < -1e-5) continue;
        const iz = ia * u + ib * v + ic * w; if (iz <= wtZ[i]) continue; const di = dr + (x >> 1); if (iz * dbuf[di] < .994) continue; wtZ[i] = iz;
        let l = k; if (vk) l += vk * SPOT[di] * iz * iz / (iz * iz + .16) ; l *= fog;
        wtCol[i] = TONE[Math.min(1023, (C[A + 2] * u + C[B + 2] * v + C[E + 2] * w) * l) | 0] << 16 | TONE[Math.min(1023, (C[A + 1] * u + C[B + 1] * v + C[E + 1] * w) * l) | 0] << 8 | TONE[Math.min(1023, (C[A] * u + C[B] * v + C[E] * w) * l) | 0];
      }
    }
  }
}
function renderApart(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const { NX, NY, H: HC, DW, DH } = L13, { kind, uIdx, EV, EH, FV, FH, LX, LY, LP, LG, feats, units, visN, vis } = w, T = apT, cx = cam.x, cy = cam.y, vf = ++w.visF, LZ = HC - .2, vk = VL * 1.5;
  vis.length = 0;
  const see = (ci, X, Y) => { if (visN[ci] !== vf) { visN[ci] = vf; vis.push(ci, X, Y); } };
  // そのマスの灯りが点いているか
  const pw = ci => { const g = LG[ci]; return g === 0 ? w.power : g === 1 ? (units[uIdx[ci]].on ? 1 : .012) : 1; };
  const amb = ci => LG[ci] === 1 ? (units[uIdx[ci]].on ? .32 : .012) : LG[ci] === 2 ? .1 : AP_A * (.25 + .75 * w.power);
  const tvv = .1 + Math.random() * .06, tvL = ci => LG[ci] === 1 && kind[ci] <= 3 && units[uIdx[ci]].tv ? tvv : 0;    // テレビの明かりで、暗い居間がちらつく
  const ftex = k => k === 1 ? T.carpet : k === 2 || k === 4 ? T.shag : k === 3 ? T.vinyl : k === 5 ? T.tile : T.conc;
  const wtex = (k, ci) => k === 1 ? T.hall : k === 2 || k === 4 ? T.room[units[uIdx[ci]].style] : k === 3 ? T.kit : k === 5 ? T.bath : k === 8 ? T.steel : T.plain;
  const out = (i, c, l, f, d, r, g, b) => { if (vk) l += vk * SPOT[i] / (1 + d * d * .16); l *= f; const q = 1 - f; let R = (c & 255) * l * r + FOG[0] * q, G = (c >> 8 & 255) * l * g + FOG[1] * q, B = (c >> 16 & 255) * l * b + FOG[2] * q; buf[i] = 0xff000000 | TONE[B > 1023 ? 1023 : B | 0] << 16 | TONE[G > 1023 ? 1023 : G | 0] << 8 | TONE[R > 1023 ? 1023 : R | 0]; dbuf[i] = d; };
  const wrap = (X, Y) => (((Y % NY) + NY) % NY) * NX + ((X % NX) + NX) % NX, lv = (q, n) => Math.max(0, Math.min(n - 1, Math.log2(q) + .25 | 0));
  // 床・天井の行ごとの奥行き
  const plane = (x, ya, yb, rx, ry, up) => {
    for (let y = ya, i = ya * W + x; y < yb; y++, i += W) {
      const p = up ? horizon - y - .5 : y + .5 - horizon; if (p < .4) { buf[i] = 0xff000000; dbuf[i] = 1e9; continue; }
      const d = F * (up ? HC - eye : eye) / p, px = cx + d * rx, py = cy + d * ry, X = Math.floor(px), Y = Math.floor(py), ci = wrap(X, Y), k = kind[ci], fx = px - X, fy = py - Y;
      if (k === 7 && !up || k === 6 && up) { const q = units[uIdx[ci]], deep = ((q.s > 0 ? X % NX - q.x : q.x - 1 - X % NX) + NX) % NX; if (deep || (q.s > 0 ? fx : 1 - fx) > .42) { buf[i] = 0xff000000; dbuf[i] = 1e9; continue; } }
      let e = amb(ci) + tvL(ci); const P = pw(ci), o = ci * 4, dz = up ? .2 : LZ;
      for (let q = 0; q < 4; q++) { const lp = LP[o + q]; if (!lp) break; const dx = LX[o + q] - fx, dy = LY[o + q] - fy, r = dx * dx + dy * dy + dz * dz; e += lp * P * (up ? (.2 / Math.sqrt(r) * .55 + .16) / (r + .16) : dz / Math.sqrt(r) / (r + .2) * (k === 1 ? 1.5 : 1)); }
      // 壁ぎわの陰
      if (EV[ci]) e *= 1 - .4 * Math.exp(-fx * 16); if (EH[ci]) e *= 1 - .4 * Math.exp(-fy * 16); if (EV[wrap(X + 1, Y)]) e *= 1 - .4 * Math.exp((fx - 1) * 16); if (EH[wrap(X, Y + 1)]) e *= 1 - .4 * Math.exp((fy - 1) * 16);
      const t = up ? T.ceil : ftex(k), sc = !up && k === 1 ? .5 : 1, dn = t[0].w * sc * d * d / (F * (up ? HC - eye : eye)) * .55, m = t[lv(Math.max(1, dn), t.length)], c = m.d[((py * sc - Math.floor(py * sc)) * m.h | 0) * m.w + ((px * sc - Math.floor(px * sc)) * m.w | 0)];
      out(i, c, e * 1.25, Math.exp(-d * fogK), d, 1, .985, up ? .8 : .86);
    }
  };
  for (let x = 0; x < W; x++) {
    const kx = 2 * x / W - 1, rx = dirX + plX * kx, ry = dirY + plY * kx; let mx = Math.floor(cx), my = Math.floor(cy), yT = 0;
    const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry), sX = rx < 0 ? -1 : 1, sY = ry < 0 ? -1 : 1; let tx = (rx < 0 ? cx - mx : mx + 1 - cx) * ddx, ty = (ry < 0 ? cy - my : my + 1 - cy) * ddy;
    let ci = wrap(mx, my); see(ci, mx, my); zbuf[x] = 1e9; let end = 0;
    for (let s = 0; s < 110; s++) {
      const side = tx < ty ? 0 : 1, t = Math.max(.02, side ? ty : tx); let ei, e, fi, nx = mx, ny = my;
      if (!side) { tx += ddx; nx += sX; ei = wrap(sX > 0 ? nx : mx, my); e = EV[ei]; fi = FV[ei]; } else { ty += ddy; ny += sY; ei = wrap(mx, sY > 0 ? ny : my); e = EH[ei]; fi = FH[ei]; }
      if (!e) { mx = nx; my = ny; ci = wrap(mx, my); see(ci, mx, my); continue; }
      const hx = cx + t * rx, hy = cy + t * ry, l = side ? hx - mx : hy - my, u = side ? (sY > 0 ? 1 - l : l) : (sX > 0 ? l : 1 - l), ft = fi ? feats[fi] : null, a = Math.abs(l - .5);   // u：見る人から見て左→右
      // 通り抜けられる所か
      let gap = 0, oh = DH; if (e === 3) gap = DW; else if (e === 6) { gap = .42; oh = 1.18; } else if (e === 2 && ft.o > 0) gap = DW; else if (e === 4 && ft.o > 0) gap = .36 * ft.o;
      const pass = a < gap, yc = horizon - F * (HC - eye) / t, yf = horizon + F * eye / t, yo = pass ? horizon - F * (oh - eye) / t : yf;
      const y0 = Math.max(yT, Math.min(H, Math.ceil(yc))), y1 = Math.min(H, Math.ceil(yo));
      if (y0 > yT) { plane(x, yT, y0, rx, ry, true); yT = y0; }
      // 壁（通り口なら鴨居だけ）
      const k = kind[ci], tex = wtex(k, ci), q = F / t, m = tex[lv(tex[0].w / q, tex.length)], o = ci * 4, P = pw(ci), fg = Math.exp(-t * fogK), U = u * m.w | 0; let e0 = amb(ci) + tvL(ci);
      const cr = 1 - .3 * Math.exp(-(side ? (l < .5 ? (EV[wrap(mx, my)] ? l : 9) : (EV[wrap(mx + 1, my)] ? 1 - l : 9)) : (l < .5 ? (EH[wrap(mx, my)] ? l : 9) : (EH[wrap(mx, my + 1)] ? 1 - l : 9))) * 12);
      // 灯りごとの、縦に変わらない部分
      const A = [0, 0, 0, 0], N2 = [0, 0, 0, 0]; let nl = 0; for (; nl < 4 && LP[o + nl]; nl++) { const dx = LX[o + nl] - (hx - mx), dy = LY[o + nl] - (hy - my); A[nl] = dx * dx + dy * dy; N2[nl] = LP[o + nl] * P * (Math.abs(side ? dy : dx) + .1); }
      let dt = null, d0 = 0, d1 = 0, z0 = 0, z1 = 0, em = 0, red = 0, plate = null;   // 壁に重ねる絵
      if (e === 2 && !pass) { dt = T.door; d0 = .5 - DW; d1 = .5 + DW; z1 = DH; if (k === 1) plate = apPlate(ft.no); }
      else if (e === 5) { dt = T.exit; d0 = .5 - DW; d1 = .5 + DW; z1 = DH; }
      else if (e === 4) { dt = T.elev; d0 = .14; d1 = .86; z1 = DH; }
      else if (ft && ((k === 1) !== !!ft.in)) { const c = ft.k; if (c === 'red') red = 1; else if (c === 'panel') { dt = T.panel; d0 = .2; d1 = .72; z0 = .78; z1 = 1.04; } else if (c === 'ext') { dt = T.ext; d0 = .38; d1 = .62; z0 = .38; z1 = .84; } else if (c === 'sign') { dt = apSign(ft.a, ft.b); d0 = .3; d1 = .7; z0 = .84; z1 = 1.04; } else if (c === 'pic') { dt = T.pics[ft.t]; d0 = .25; d1 = .75; z0 = .62; z1 = .99; } else if (c === 'mirror') { dt = T.mirror; d0 = .2; d1 = .8; z0 = .56; z1 = 1.02; } }
      let du = u; if (e === 4 && ft.o > 0) du = u < .5 ? u + .36 * ft.o : u - .36 * ft.o;
      const dm = dt && du >= d0 && du < d1 ? dt[lv(dt[0].w / (q * (d1 - d0)), dt.length)] : null, dU = dm ? (du - d0) / (d1 - d0) * dm.w | 0 : 0;
      for (let y = yT, i = yT * W + x; y < y1; y++, i += W) {
        const z = eye + (horizon - y - .5) / q, v = 1 - z / HC; let c = m.d[Math.max(0, Math.min(m.h - 1, v * m.h | 0)) * m.w + U], L = e0, r = 1, g = .985, b = .86;
        const dz = LZ - z; for (let n = 0; n < nl; n++) { const rr = A[n] + dz * dz; L += N2[n] / Math.sqrt(rr) / (rr + .34); }
        L *= cr;
        if (red) { const s = Math.min(1, Math.max(0, (.44 - Math.hypot((u - .5) * 1, (z - .62) * .72) + .035 * Math.sin(z * 31 + u * 9) + .03 * Math.sin(u * 47)) * 9)); if (s > 0) { r = 1 + s * .15; g *= 1 - .8 * s; b *= 1 - .84 * s; } }
        if (dm && z >= z0 && z < z1) { c = dm.d[Math.min(dm.h - 1, (z1 - z) / (z1 - z0) * dm.h | 0) * dm.w + dU]; if (plate && z > .86 && z < .95 && u > .4 && u < .6) { const p = plate[0]; c = p.d[Math.min(p.h - 1, (.95 - z) / .09 * p.h | 0) * p.w + ((u - .4) / .2 * p.w | 0)]; } }
        if (e === 5 && k === 1 && z > 1.15 && z < 1.27 && u > .34 && u < .66) { const p = T.exitSign[lv(128 / (q * .32), 4)], cc = p.d[Math.min(p.h - 1, (1.27 - z) / .12 * p.h | 0) * p.w + ((u - .34) / .32 * p.w | 0)]; buf[i] = 0xff000000 | cc; dbuf[i] = t; continue; }
        out(i, c, L * 1.25, fg, t, r, g, b);
      }
      yT = Math.max(yT, y1);
      if (pass) { mx = nx; my = ny; ci = wrap(mx, my); see(ci, mx, my); if (yT < H) continue; end = 1; zbuf[x] = t; break; }
      zbuf[x] = t; end = 1; break;
    }
    if (yT < H) { if (!end) { const yh = Math.min(H, Math.max(yT, Math.ceil(horizon))); if (yh > yT) plane(x, yT, yh, rx, ry, true); yT = yh; } plane(x, yT, H, rx, ry, false); }
  }
  // ----- 立体 -----
  wtZ.fill(0); wtBB[0] = WTW; wtBB[1] = WTH; wtBB[2] = wtBB[3] = -1;
  const M = apM, done = new Set(), D = (m, ox, oy, ma, mb, mc, md, k) => { const d = Math.hypot(ox - cx, oy - cy); apDraw(m, ox, oy, ma, mb, mc, md, dirX, dirY, F, horizon, eye, k, vk, Math.exp(-d * fogK)); };
  for (let n = 0; n < vis.length; n += 3) {
    const ci = vis[n], X = vis[n + 1], Y = vis[n + 2], k = kind[ci], d = Math.hypot(X + .5 - cx, Y + .5 - cy), p = w.power;
    if (k === 1) {
      if (w.lampAt[ci] && d < 60) { const d2 = Math.hypot(X + .5 - cx, Y + .5 - cy); apDraw(d < (LDM ? 3 : 7) ? M.lamp : M.lampFar, X + .5, Y + .5, 1, 0, 0, 1, dirX, dirY, F, horizon, eye, .1 + 1.15 * p, vk * .3, Math.exp(-d2 * fogK * .35)); }
      if (X % 9 === 0 && (Y % NY) % 4 === 0 && d < 40) D(M.beam, X + .5, Y + .02, 1, 0, 0, 1, .1 + .3 * p);
    }
    // 扉の枠と、開いた扉
    if (d < 11) for (const [i, ex] of [[ci, X], [wrap(X + 1, Y), X + 1]]) {
      const e = EV[i], ft = feats[FV[i]];
      if (ft && ft.k === 'pipe' && k === 1 && !done.has('p' + i)) { done.add('p' + i); D(M.pipe, ex - ft.s * .09, Y + .42, -ft.s, 0, 0, 1, .1 + .55 * p * Math.max(.25, 1 - Math.abs(((Y % NY) - 2 + 6) % 4 - 2 ? 1 : 0) * .5)); }
      if (e < 2) continue; const key = i + ':' + ex; if (done.has(key)) continue; done.add(key); const b = LG[ci] === 1 ? (units[uIdx[ci]].on ? .8 : .03) : .1 + .3 * p;
      if (e === 2 || e === 3 || e === 5) D(M.frame, ex, Y + .5, 1, 0, 0, 1, b);
      const f = feats[FV[i]]; if (e === 2 && f.o > 0) { const a = Math.PI / 2 - f.s * f.o * 1.62, c = Math.cos(a), s = Math.sin(a); D(M.leaf, ex, Y + .5 - DW, c, -s, s, c, b * .9); }
    }
    const ui = uIdx[ci]; if (ui < 0 || done.has(-1 - ui)) continue; const q = units[ui], ox = X + (((q.x - X % NX) + NX * 1.5) % NX - NX / 2), oy = Y + (((q.y - Y % NY) + NY * 1.5) % NY - NY / 2);
    // 立体は (u, v) で作ってあるので、u → +y、v → s・x へ向ける
    if (d > 13) continue; done.add(-1 - ui);
    if (q.home) {
      D(q.home, ox, oy, 0, q.s, 1, 0, q.on ? 1 : q.tv ? .13 : .03);
      if (q.tv && d < 6) { const C = M.tv.C, n = M.tv.n / 126; for (let a = 0, c = 0; a < 126; a++) { const v = 30 + Math.random() * 230; for (let b = 0; b < n * 3; b++) C[c++] = v; } D(M.tv, ox, oy + (q.flip ? 4 : 0), 0, q.s, q.flip ? -1 : 1, 0, 1); }   // 砂嵐
    }
    else { const f = q.flip; D(M.up, ox, oy + (f ? 2 : 1), 0, q.s, 1, 0, 1.25); if (w.floorNo > 1) D(M.dn, ox, oy + (f ? 1 : 2), 0, q.s, 1, 0, 1.25); }
  }
  // 2 倍の下絵を縮めて重ねる（かかっていない所は、もとの画素を混ぜる）
  if (wtBB[2] < 0) return;
  for (let y = wtBB[1] >> 1; y <= wtBB[3] >> 1; y++) for (let x = wtBB[0] >> 1; x <= wtBB[2] >> 1; x++) {
    const a = y * 2 * WTW + x * 2, i = y * W + x, o = buf[i]; let r = 0, g = 0, b = 0, n = 0, z = 0;
    for (let k = 0; k < 4; k++) { const q = a + (k & 1) + (k >> 1) * WTW; if (wtZ[q]) { const c = wtCol[q]; r += c & 255; g += c >> 8 & 255; b += c >> 16 & 255; n++; if (wtZ[q] > z) z = wtZ[q]; } }
    if (!n) continue; const m = 4 - n; buf[i] = 0xff000000 | (b + (o >> 16 & 255) * m) >> 2 << 16 | (g + (o >> 8 & 255) * m) >> 2 << 8 | (r + (o & 255) * m) >> 2; if (n > 1) dbuf[i] = 1 / z;
  }
}
