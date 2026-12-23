// ============================================================
//  OBJ のモデルを描く（読み込みと配置は js/world/obj.js）
//  頂点を 1 度だけ画面へ写し、三角形ごとに塗る。前後は、箱や壁と同じ dbuf で決める
// ============================================================
let odN = 0, odX = new Float32Array(0), odY, odI, odLat, odD;             // 頂点：画面の x・y、奥行きの逆数、横、奥行き
const odFog = new Float32Array(1024); let odFogK = -1;
const odA = [0, 1, 2].map(() => new Float64Array(6)), odC = Array.from({ length: 5 }, () => new Float64Array(6));   // 横・奥行き・高さ・u・v・明るさ
const odP = Array.from({ length: 5 }, () => new Float64Array(6));                                                      // 画面 x・y・1/奥行き・u・v・明るさ

function drawObjs(w, dirX, dirY, F, horizon, eye, LL, VL, fogK, absorb) {
  if (fogK !== odFogK) { odFogK = fogK; for (let i = 0; i < 1024; i++) odFog[i] = Math.exp(-i / 16 * fogK); }
  const sq = Math.hypot(F, W / 2 + 2), sc = F / sq, ss = (W / 2 + 2) / sq, vis = [];
  for (const o of w.objs) {
    if (!o.P || o.hidden) continue;
    const x = objNear(o.x, cam.x, o.wrap) - cam.x, y = objNear(o.y, cam.y, o.wrap) - cam.y, dep = x * dirX + y * dirY, d = Math.hypot(x, y);
    if (d - o.r > o.far || dep < -o.r || Math.abs(y * dirX - x * dirY) * sc - dep * ss > o.r) continue;
    vis.push([d - o.r, o, x, y]);
  }
  vis.sort((a, b) => a[0] - b[0]);
  for (const [, o, x, y] of vis) odMesh(o, x, y, dirX, dirY, F, horizon, eye, LL, VL, absorb);
}
function odMesh(o, ox, oy, dirX, dirY, F, horizon, eye, LL, VL, absorb) {
  const { nv, nt, I, UV, G, mats, closed, vc } = o.m, P = o.P, S = o.S;
  if (nv > odN) { odN = nv; odX = new Float32Array(nv); odY = new Float32Array(nv); odI = new Float32Array(nv); odLat = new Float32Array(nv); odD = new Float32Array(nv); }
  for (let i = 0, j = 0; i < nv; i++, j += 3) {
    const x = P[j] + ox, y = P[j + 1] + oy, d = x * dirX + y * dirY, l = y * dirX - x * dirY; odLat[i] = l; odD[i] = d;
    if (d >= BX_NEAR) { const z = 1 / d; odI[i] = z; odX[i] = W / 2 + F * l * z; odY[i] = horizon + F * (eye - P[j + 2]) * z; }
  }
  for (let t = 0; t < nt; t++) {
    const i0 = I[t * 3], i1 = I[t * 3 + 1], i2 = I[t * 3 + 2], a = odD[i0] >= BX_NEAR, b = odD[i1] >= BX_NEAR, c = odD[i2] >= BX_NEAR; if (!a && !b && !c) continue;
    const M = mats[G[t]]; if (M.d <= .1) continue; let n = 3, back;
    if (a && b && c) {
      const xa = odX[i0], xb = odX[i1], xc = odX[i2], ya = odY[i0], yb = odY[i1], yc = odY[i2];
      if ((xa < 0 && xb < 0 && xc < 0) || (xa > W && xb > W && xc > W) || (ya < 0 && yb < 0 && yc < 0) || (ya > H && yb > H && yc > H)) continue;
      const ar = (xb - xa) * (yc - ya) - (xc - xa) * (yb - ya); back = ar > 0; if (!ar || (back && closed && !M.cut && M.d > .9)) continue;
      for (let k = 0; k < 3; k++) { const i = k === 0 ? i0 : k === 1 ? i1 : i2, q = odP[k], e = t * 3 + k, z = odI[i]; q[0] = odX[i]; q[1] = odY[i]; q[2] = z; q[3] = UV[e * 2] * z; q[4] = UV[e * 2 + 1] * z; q[5] = S[e * 2 + (back ? 1 : 0)] * z; }
    } else {
      // カメラのすぐ手前で切る。表か裏かは、面とカメラの位置で決める
      const p0 = i0 * 3, p1 = i1 * 3, p2 = i2 * 3, ex = P[p1] - P[p0], ey = P[p1 + 1] - P[p0 + 1], ez = P[p1 + 2] - P[p0 + 2], fx = P[p2] - P[p0], fy = P[p2 + 1] - P[p0 + 1], fz = P[p2 + 2] - P[p0 + 2];
      back = (fy * ez - fz * ey) * -(P[p0] + ox) + (fz * ex - fx * ez) * -(P[p0 + 1] + oy) + (fx * ey - fy * ex) * (eye - P[p0 + 2]) <= 0; if (back && closed && !M.cut && M.d > .9) continue;
      for (let k = 0; k < 3; k++) { const e = t * 3 + k, i = I[e], q = odA[k]; q[0] = odLat[i]; q[1] = odD[i]; q[2] = P[i * 3 + 2]; q[3] = UV[e * 2]; q[4] = UV[e * 2 + 1]; q[5] = S[e * 2 + (back ? 1 : 0)]; }
      n = 0; for (let k = 0; k < 3; k++) { const A = odA[k], B = odA[(k + 1) % 3], ia = A[1] >= BX_NEAR, ib = B[1] >= BX_NEAR; if (ia) odC[n++].set(A); if (ia !== ib) { const u = (BX_NEAR - A[1]) / (B[1] - A[1]), q = odC[n++]; for (let j = 0; j < 6; j++) q[j] = A[j] + (B[j] - A[j]) * u; } }
      for (let k = 0; k < n; k++) { const q = odC[k], p = odP[k], z = 1 / q[1]; p[0] = W / 2 + F * q[0] * z; p[1] = horizon + F * (eye - q[2]) * z; p[2] = z; p[3] = q[3] * z; p[4] = q[4] * z; p[5] = q[5] * z; }
    }
    // 絵の細かさを、画面での大きさに合わせる
    let T = null, r0 = M.r, g0 = M.g, b0 = M.b;
    if (M.tex) {
      const m = M.tex, e = t * 6, ua = Math.abs((UV[e + 2] - UV[e]) * (UV[e + 5] - UV[e + 1]) - (UV[e + 4] - UV[e]) * (UV[e + 3] - UV[e + 1])) * m[0].w * m[0].h;
      let sa = 0; for (let k = 0; k < n; k++) { const p = odP[k], q = odP[(k + 1) % n]; sa += p[0] * q[1] - q[0] * p[1]; }
      T = m[Math.max(0, Math.min(m.length - 1, Math.round(.5 * Math.log2(ua / (Math.abs(sa) + .01) + 1e-9))))];
    }
    if (vc) { const e = t * 9, f = q => (vc[e + q] + vc[e + 3 + q] + vc[e + 6 + q]) / 3; r0 *= f(0); g0 *= f(1); b0 *= f(2); if (!M.tex) { r0 /= .8; g0 /= .8; b0 /= .8; } }
    odTri(n, T, r0, g0, b0, LL, VL, absorb, M.ke, M.d < .9);
  }
}
function odTri(n, T, r0, g0, b0, LL, VL, absorb, ke, glass) {
  let ya = 1e9, yb = -1e9; for (let i = 0; i < n; i++) { const y = odP[i][1]; if (y < ya) ya = y; if (y > yb) yb = y; }
  const yS = Math.max(0, Math.ceil(ya)), yE = Math.min(H - 1, Math.floor(yb)), tr = T && T.r, tg = T && T.g, tb = T && T.b, ta = T && T.a, tw = T ? T.w : 0, th = T ? T.h : 0, mu = tw - 1, mv = th - 1;
  for (let y = yS; y <= yE; y++) {
    let xl = 1e9, xr = -1e9, li = 0, lt = 0, ri = 0, rt = 0;
    for (let i = 0; i < n; i++) { const a = odP[i], c = odP[i + 1 === n ? 0 : i + 1], y0 = a[1], y1 = c[1]; if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) { const t = (y - y0) / (y1 - y0), x = a[0] + (c[0] - a[0]) * t; if (x < xl) { xl = x; li = i; lt = t; } if (x > xr) { xr = x; ri = i; rt = t; } } }
    if (xr <= xl) continue; const xS = Math.max(0, Math.ceil(xl)), xE = Math.min(W - 1, Math.floor(xr)); if (xS > xE) continue;
    const a = odP[li], a2 = odP[li + 1 === n ? 0 : li + 1], c = odP[ri], c2 = odP[ri + 1 === n ? 0 : ri + 1], sp = 1 / (xr - xl), o = xS - xl;
    let iz = a[2] + (a2[2] - a[2]) * lt, u = a[3] + (a2[3] - a[3]) * lt, v = a[4] + (a2[4] - a[4]) * lt, l = a[5] + (a2[5] - a[5]) * lt;
    const dz = (c[2] + (c2[2] - c[2]) * rt - iz) * sp, du = (c[3] + (c2[3] - c[3]) * rt - u) * sp, dv = (c[4] + (c2[4] - c[4]) * rt - v) * sp, dl = (c[5] + (c2[5] - c[5]) * rt - l) * sp;
    iz += dz * o; u += du * o; v += dv * o; l += dl * o;
    for (let x = xS, i = y * W + xS; x <= xE; x++, i++, iz += dz, u += du, v += dv, l += dl) {
      const d = 1 / iz; if (d >= dbuf[i] || (glass && (x + y & 1))) continue;
      let r = r0, g = g0, b = b0;
      if (T) { const ti = (Math.floor(v * d * th) & mv) * tw + (Math.floor(u * d * tw) & mu); if (ta && !ta[ti]) continue; r = tr[ti]; g = tg[ti]; b = tb[ti]; }
      let q = l * d * LL; if (VL) q += VL * 1.35 / (1 + d * d * .16) * (absorb ? Math.exp(-d * absorb) : 1) * SPOT[i] * .85; if (q < ke) q = ke;
      buf[i] = shade(r, g, b, q, odFog[d < 63 ? d * 16 | 0 : 1023]); dbuf[i] = d; wmask[i] = 0;
    }
  }
}
