// ---------- Level 3999 の描画：窓の外の駐車場と、プールの水面 ----------
// ・窓（gcPane）は壁に開いた穴として描く。空と地面は画素ごとに計算し、車・木・街灯は本物の部品を、窓の形に切り抜いて重ねる
// ・窓の外の座標：U = 窓に沿った向き（中から見て右） / V = 外へ向かう距離（マス）
// GC_SKY：外の様子。top / mid / low：空の色 / sun：[窓の正面からの角度, 高さ, 色, 大きさ] / g：地面 / li：車などに当たる光 / in：部屋へ入る光 / fog：遠くの色 / hill：遠くの木と建物の色
const GC_SKY = [
  { in: 1.15, top: [92, 108, 150], mid: [236, 168, 110], low: [255, 206, 130], sun: [.3, .1, [255, 226, 160], .034], g: [120, 104, 98], li: [1.06, .84, .66], fog: [226, 160, 112], hill: [58, 48, 52], cl: [255, 176, 128], c: .5 },   // 夕方（写真の窓）
  { in: 1.05, top: [84, 138, 206], mid: [150, 190, 226], low: [206, 222, 230], sun: null, g: [128, 128, 128], li: [1.1, 1.08, 1.02], fog: [196, 210, 220], hill: [70, 92, 66], cl: [250, 250, 250], c: .8 },                               // 昼
  { in: .16, top: [10, 12, 30], mid: [24, 24, 50], low: [60, 48, 70], sun: null, g: [44, 44, 56], li: [.3, .3, .42], fog: [30, 28, 46], hill: [14, 14, 24], cl: [40, 38, 60], c: .4, night: 1 },                                          // 夜
  { in: .55, top: [104, 114, 124], mid: [136, 144, 150], low: [160, 166, 170], sun: null, g: [74, 78, 84], li: [.68, .72, .78], fog: [148, 154, 160], hill: [72, 82, 78], cl: [122, 130, 138], c: 1, rain: 1 },                            // 雨
  { in: .85, top: [120, 150, 190], mid: [222, 214, 214], low: [250, 228, 206], sun: null, g: [122, 120, 126], li: [.92, .9, .92], fog: [226, 222, 222], hill: [140, 146, 154], cl: [250, 236, 230], c: .5 },                              // 朝もや
  { in: .3, top: [30, 34, 78], mid: [110, 76, 132], low: [230, 128, 120], sun: null, g: [66, 60, 78], li: [.5, .44, .62], fog: [120, 84, 116], hill: [28, 24, 42], cl: [190, 104, 130], c: .6, night: 1 },                                // 日が沈んだあと
];
const gcEx = new Float32Array(1024), gcKeep = new Float32Array(1024);
let gcDb = null, gcIx = null, gcCars = null;
// 木：幹と、葉のかたまり（球をいくつか重ねる）
function gcTree(s) { const T = gcTex(), B = fnKit(0), R = mulberry32(s + 9), h = .9 + R() * .3; B.lathe([0, 0, 0], [0, 0, 1], [[.07, 0], [.045, .4], [.04, h]], T.wood, [104, 82, 64], 7); for (let k = 0; k < 6; k++) { const a = k * 1.9 + R(), d = k ? .2 + R() * .12 : 0, r = .28 + R() * .1, z = h + (k ? (R() - .4) * .4 : .3), N = 5, v = 74 + R() * 24; B.lathe([Math.cos(a) * d, Math.sin(a) * d, z], [0, 0, 1], Array.from({ length: N + 1 }, (_, i) => { const g = -1.5708 + 3.1416 * i / N; return [Math.max(.001, Math.cos(g) * r), Math.sin(g) * r * .85]; }), T.leaf, [v * .86, v * 1.4, v * .62], 9); } return B.Q; }
function gcLampPost() { const T = gcTex(), B = fnKit(0); B.lathe([0, 0, 0], [0, 0, 1], [[.09, 0], [.09, .16], [.03, .18], [.022, 2.1]], T.metal, [120, 124, 128], 8); B.bk(-.02, -.02, .02, .42, 2.08, 2.12, T.metal, [120, 124, 128]); B.bk(-.07, .3, .07, .52, 2.03, 2.09, T.plain, [235, 235, 220]); return B.Q; }
// 窓 1 並び：o = { x, y, n（部屋の側）, u（窓に沿う向き）, hw, th, z0, z1, seed }
function gcPane(o) {
  const S = GC_SKY[o.th], R = mulberry32(o.seed + 77), { n, u } = o, A = Math.atan2(-n[1], -n[0]); if (!gcCars) gcCars = { tree: [0, 1, 2].map(gcTree), lamp: gcLampPost(), car: new Map() };
  const COL = [[226, 226, 228], [176, 180, 186], [240, 240, 240], [58, 62, 72], [150, 40, 44], [70, 92, 130], [196, 200, 204]], out = [];
  const put = (Q, U, V, a, li) => { const x = o.x + u[0] * U - n[0] * V, y = o.y + u[1] * U - n[1] * V, q = fnPlace(Q, x, y, a + A).map(p => ({ ...p, P: p.P.slice(), L: Array.from(p.L, (v, k) => v * (v > 1.45 && S.night ? 3 : li[k % 3])) })); out.push({ d: V, q }); };
  const car = c => { const k = c.join(); if (!gcCars.car.has(k)) gcCars.car.set(k, frCar(frTex(), 0, c)); return gcCars.car.get(k); };
  o.shade = []; const n0 = Math.ceil(o.hw / .9) + 3; for (const [V, p] of [[2.5, .62], [6.6, .55]]) for (let k = -n0; k <= n0; k++) if (R() < p) { put(car(COL[R() * COL.length | 0]), k * .92 + .46, V + (R() - .5) * .1, 1.5708 + (R() < .5 ? 0 : Math.PI), S.li); o.shade.push([k * .92 + .46, V]); }
  for (let k = -2; k <= 2; k++) { put(gcCars.tree[(k + 5) % 3], k * 3.4 + (R() - .5), 8.7 + R() * .5, R() * 6, S.li); if (k & 1) put(gcCars.lamp, k * 3.1 + .4, 4.55, 1.5708, S.li); } if (R() < .7) put(gcCars.tree[R() * 3 | 0], (R() < .5 ? -1 : 1) * (o.hw * .7), 1.05, R() * 6, S.li);
  out.sort((a, b) => a.d - b.d); o.ext = out.flatMap(p => p.q);
  // 遠くの家なみと木：方角ごとの高さと、窓の明かり
  o.hill = new Float32Array(256); o.lit = new Uint8Array(256); let h = 0, l = 0; const f = makeFbm(o.seed % 9 + 2); for (let k = 0; k < 256; k++) { if (l-- <= 0) { l = 5 + R() * 16 | 0; h = R() < .4 ? .05 + R() * .075 : 0; } o.hill[k] = Math.max(h, .035 + (f(k * 1.7 % 128, 9) * .02) + Math.abs(Math.sin(k * .9)) * .008); o.lit[k] = h ? 1 : 0; }
  o.r = o.hw + .3; const e = o.hw, X = (s, z) => [o.x + u[0] * s, o.y + u[1] * s, z]; o.P = [...X(-e, o.z1), ...X(e, o.z1), ...X(e, o.z0), ...X(-e, o.z0)];
  o.move = (sx, sy) => { for (let k = 0; k < 12; k += 3) { o.P[k] += sx; o.P[k + 1] += sy; } for (const q of o.ext) for (let k = 0; k < 12; k += 3) { q.P[k] += sx; q.P[k + 1] += sy; } }; o.draw = gcOutside; return o;
}
function gcOutside(w, p, env) {
  const S = GC_SKY[p.th], { dirX, dirY, F, horizon, eye } = env, { n, u } = p, N = ptSkyTex().N, t = performance.now() / 1000, [t0, t1, t2] = S.top, [m0, m1, m2] = S.mid, [l0, l1, l2] = S.low, [g0, g1, g2] = S.g, [f0, f1, f2] = S.fog, [h0, h1, h2] = S.hill, [c0, c1, c2] = S.cl, sun = S.sun;
  const n2 = W * H; if (!gcDb || gcDb.length !== n2) { gcDb = new Float32Array(n2); gcIx = new Int32Array(n2); } let cnt = 0;
  const du = dirX * u[0] + dirY * u[1], dv = -(dirX * n[0] + dirY * n[1]), pu = -dirY * u[0] + dirX * u[1], pv = dirY * n[0] - dirX * n[1], cu = (cam.x - p.x) * u[0] + (cam.y - p.y) * u[1], cv = -((cam.x - p.x) * n[0] + (cam.y - p.y) * n[1]), lv = Math.max(.2, lightLevel);
  ptScan(p.P, env, (i, x, y, d) => {
    if (d > dbuf[i] + .04) return; const o = (x + .5 - W / 2) / F, ru = du + pu * o, rv = dv + pv * o, ln = Math.sqrt(ru * ru + rv * rv), el = (horizon - y) / (F * ln); let r, g, b, D = 900;
    const az = Math.atan2(ru, rv), k = ((az * 40.74 + 512) | 0) & 255, hh = p.hill[k];
    if (el > hh) {                                                        // 空
      const e = Math.min(1, el * 1.9), q = e < .35 ? e / .35 : 1, s = e < .35 ? 0 : (e - .35) / .65; r = (l0 + (m0 - l0) * q) * (1 - s) + t0 * s; g = (l1 + (m1 - l1) * q) * (1 - s) + t1 * s; b = (l2 + (m2 - l2) * q) * (1 - s) + t2 * s;
      const c = Math.max(0, Math.min(.8, (N[(((el * 150) | 0) & 127) * 128 + (((az * 46 + t * .16) | 0) & 127)] + .06) * 2.4 * S.c)); r += (c0 - r) * c; g += (c1 - g) * c; b += (c2 - b) * c;
      if (sun) { const a = az - sun[0], v = el - sun[1], q2 = a * a + v * v, gl = Math.exp(-q2 * 26) * .75 + (q2 < sun[3] * sun[3] ? 1 : 0); r += sun[2][0] * gl; g += sun[2][1] * gl * .86; b += sun[2][2] * gl * .6; }
      else if (S.night && el > .25 && l2Hash((az * 320) | 0, (el * 320) | 0) > .9988) { r = g = b = 170; }
    } else if (el > 0) {                                                  // 遠くの木と建物
      const q = .3 * (1 - el / hh); r = h0 + (f0 - h0) * q; g = h1 + (f1 - h1) * q; b = h2 + (f2 - h2) * q; if (S.night && p.lit[k] && (k & 1) && ((el * 260) | 0) % 3 === 1 && l2Hash(k, (el * 87) | 0) > .55) { r = 250; g = 206; b = 130; }
      if (sun) { const a = az - sun[0], gl = Math.exp(-a * a * 20) * .3; r += 255 * gl; g += 150 * gl; b += 70 * gl; }
    } else {                                                              // 駐車場
      D = Math.min(900, eye * F / Math.max(.4, y - horizon)); const U = cu + ru * D, V = cv + rv * D, nz = N[((V * 40 | 0) & 127) * 128 + ((U * 40 | 0) & 127)] * 16 / (1 + D * .1); r = g0 + nz; g = g1 + nz; b = g2 + nz;
      const A = Math.abs, fr = ((U / .92 % 1) + 1) % 1; let mk = 0;
      if (V < .85) { const j = ((U % .5) + .5) % .5 < .012 || A(V - .42) < .008; r = r * 1.32 - (j ? 34 : 0); g = g * 1.3 - (j ? 34 : 0); b = b * 1.26 - (j ? 34 : 0); } else if (V < .95) { r *= 1.6; g *= 1.58; b *= 1.5; }
      else if (V > 1.7 && V < 3.4 || V > 5.8 && V < 7.5) { if (fr < .035 || fr > .965) mk = 1; } else if (V > 7.5 && V < 7.6) { r *= 1.5; g *= 1.5; b *= 1.45; } else if (V > 7.6 && V < 10.2) { r = r * .62; g = g * .92; b = b * .5; } else if (V > 10.2 && V < 10.35) { r *= 1.5; g *= 1.5; b *= 1.45; } else if (V > 12.1 && V < 12.18 && ((U % 1.6) + 1.6) % 1.6 < .9) mk = 1; else if (V > 14.4) { r = r * .6; g = g * .86; b = b * .5; }
      if (mk) { const q = .75; r += (g0 * 2 - r) * q; g += (g1 * 2 - g) * q; b += (g2 * 2 - b) * q; }
      if (V > 1.4 && V < 7.8) for (const s of p.shade) { const a = A(U - s[0]) - .3, c = A(V - s[1]) - .74, q = Math.max(a, c); if (q < .12) { const e = q < 0 ? .42 : .42 + q * 4.8; r *= e; g *= e; b *= e; break; } }
      if (S.rain || S.night && !S.sun) { const q = Math.exp(-(((((U - 3.5) % 6.2) + 6.2) % 6.2 - 3.1) ** 2) * .8 - (V - 4.3) ** 2 * .3) * (S.night ? 1 : .2); r += 200 * q * .6; g += 170 * q * .6; b += 110 * q * .6; }
      if (S.rain) { r = r * .8 + 26; g = g * .8 + 29; b = b * .8 + 33; const q = l2Hash(U * 12 | 0, V * 12 | 0, t * 9 | 0); if (q > .985 && D < 9) { r += 60; g += 62; b += 66; } } if (sun) { const a = az - sun[0], gl = Math.exp(-a * a * 9) * Math.min(.8, V * .13); r += 200 * gl; g += 116 * gl; b += 46 * gl; }
      const q = 1 - Math.exp(-V * .022); r += (f0 - r) * q; g += (f1 - g) * q; b += (f2 - b) * q; D = Math.max(d + .01, D);
    }
    if (S.rain && l2Hash(x >> 0, ((y * .09 - t * 7) | 0) + (x * 7 % 13), 3) > .95) { r += 22; g += 24; b += 28; }
    r *= lv; g *= lv; b *= lv; buf[i] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); gcDb[cnt] = D; gcIx[cnt++] = i; wmask[i] = 0;
  });
  if (!cnt) return;
  // 車と木：窓の画素だけに描く
  if (!ptOld || ptOld.length !== buf.length) { ptOld = new buf.constructor(buf.length); ptDep = new dbuf.constructor(dbuf.length); } ptDep.set(dbuf); dbuf.fill(0); for (let k = 0; k < cnt; k++) dbuf[gcIx[k]] = gcDb[k];
  const F0 = FOG[0], F1 = FOG[1], F2 = FOG[2], fr = env.far, vl = env.VL; gcKeep.set(sbExp); for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * .02); FOG[0] = f0; FOG[1] = f1; FOG[2] = f2; env.far = 60; env.VL = 0; sbQuads(p.ext, env); FOG[0] = F0; FOG[1] = F1; FOG[2] = F2; env.far = fr; env.VL = vl; sbExp.set(gcKeep);
  dbuf.set(ptDep);   // 奥行きは窓の位置に戻す（壁の向こうの部屋の物が、景色に重ならないように）
}
// ---------- プールの水面：底が透け、天井の灯りがゆれて映る ----------
function gcWater(w, env) {
  const { dirX, dirY, F, horizon, eye } = env, z = GC.WATER, t = performance.now() / 1000, N = ptSkyTex().N, MW = w.MW, k = (1 - z) / (eye - z);
  for (const p of w.poolAt) {
    if (Math.hypot(p.x - cam.x, p.y - cam.y) > 24) continue; const a = p.hw, b = p.hd, P = [p.x - a, p.y - b, z, p.x + a, p.y - b, z, p.x + a, p.y + b, z, p.x - a, p.y + b, z];
    ptScan(P, env, (i, x, y, d) => {
      if (d >= dbuf[i]) return; const o = (x + .5 - W / 2) / F, X = cam.x + (dirX - dirY * o) * d, Y = cam.y + (dirY + dirX * o) * d, q = N[(((Y * 22 + t * 5) | 0) & 127) * 128 + (((X * 22 + t * 3) | 0) & 127)] + N[(((Y * 13 - t * 4) | 0) & 127) * 128 + (((X * 13 + t * 6) | 0) & 127)];
      const c = buf[i], ca = Math.max(0, .16 - Math.abs(q)) * 120 / (1 + d * .4), fr = Math.min(.55, .07 + d * .045); let r = (c & 255) * .55 + 8, g = (c >> 8 & 255) * .74 + 26, l = (c >> 16 & 255) * .8 + 34; r += ca * .6; g += ca; l += ca; r += (96 - r) * fr; g += (126 - g) * fr; l += (134 - l) * fr;
      const rx = X + (X - cam.x) * (k - 0) + q * .5, ry = Y + (Y - cam.y) * k + q * .5, cx = rx | 0, cy = ry | 0; if (cx > 0 && cy > 0 && cx < MW && cy < MW && w.lightGrid[cy * MW + cx] === 2 && Math.abs(rx - cx - .5) < .4 && Math.abs(ry - cy - .5) < .16) { const e = .75 * lightLevel; r += 200 * e; g += 214 * e; l += 214 * e; }
      buf[i] = 0xff000000 | (l > 255 ? 255 : l) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); dbuf[i] = d; wmask[i] = 0;
    });
  }
}
