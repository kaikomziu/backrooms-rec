// ---------- Level -10000η（SINGULARITY）の描画 ----------
// 順番：管（市松模様） → 穴 → 縄・手帳・人影 → 目 → 触れた所の、かすかな手ざわり（深部）
// ・管は、画面を 4 画素おきに視線を進めて当たる所を探し、あいだは「模様の座標」を補って塗る。奥行きが急に変わる所だけ、1 画素ずつ探し直す
// ・模様は 3 通り（settings.optic）。形・物・罠の場所は、どれも同じ
//     full  錯視あり：強い白黒の市松。ゆっくり、わずかにうねる。目のまわりは、同心の縞になる
//     soft  ひかえめ：大きな薄い灰色の市松。動かない
//     plain シンプル：模様なし。壁は白、床は黒の 1 色ずつ
// ・「映像の乱れを抑える」（calm）が ON のときは、full でも動かさない
const OPTICS = ['full', 'soft', 'plain'], OPTIC_NAME = { full: '錯視あり', soft: 'ひかえめ', plain: 'シンプル' };
const opticName = () => OPTIC_NAME[settings.optic] || OPTIC_NAME.full, cycleOptic = d => { settings.optic = OPTICS[(Math.max(0, OPTICS.indexOf(settings.optic)) + d + 3) % 3]; };
let snG = null;
const snO = { u: 0, v: 0, t: 0, l: 0, f: 0, q: 0, e: 0 }, snV = { w: null, px: 0, py: 0, F: 1, hz: 0, dx: 1, dy: 0, eye: 0, mv: 0, md: 0, le: [], max: 46 };

// 画面の (sx, sy) を通る視線をたどり、当たった所の模様の座標と明るさを snO に入れる。from：探し始める奥行き
function snRay(sx, sy, from) {
  const V = snV, w = V.w; let X = sx - W / 2, Y = V.hz - sy, ew = 0, eq = 0;
  // 目のまわりは、空間が曲がっている：視線を、目のほうへ引き寄せながら、少し回す
  for (const e of V.le) { const ax = X - e.X, ay = Y - e.Y, r2 = (ax * ax + ay * ay) / (e.R * e.R); if (r2 > 14) continue; const g = 1 / (1 + r2 * r2 * .55), k = 1 - e.k * g, a = e.tw * g, c = Math.cos(a), s = Math.sin(a); X = e.X + (ax * c - ay * s) * k; Y = e.Y + (ax * s + ay * c) * k; const q = Math.max(0, Math.min(1, 1.5 - r2 * .2)); if (q > ew) { ew = q; eq = Math.sqrt(r2); } }
  const rx = V.dx - V.dy * X / V.F, ry = V.dy + V.dx * X / V.F, rz = Y / V.F, il = 1 / Math.sqrt(rx * rx + ry * ry + rz * rz), cx = cam.x, cy = cam.y, cz = V.eye; let t = from, d = 0;
  for (let i = 0; i < V.max; i++) { d = snSdf(w, cx + rx * t, cy + ry * t, cz + rz * t); if (d < .004 + t * .0012) break; t += d * il * .96; if (t > 90) break; }
  const x = cx + rx * t, H = snHit, R = H.R, th = Math.atan2(H.yy, H.zz), v = th * 2.546479, u = snAt(w.ua, x), dp = Math.min(1, H.ao / .5);
  snO.t = t; snO.u = u + .34 * snS(th * 2 + x * .3 + 40 + V.mv) + .05 * snS(V.mv * 2 + x * .5 + 9); snO.v = v + snAt(w.tw, x) + .4 * snS(x * .42 + th + 60 - V.mv); snO.f = V.md === 2 ? Math.max(H.fl, snEase((-H.zz / R - .8) * 20)) : H.fl; snO.e = ew; snO.q = eq;
  // 明るさ：光源は無いのに明るい。上を向いた面ほど白く、隅と、管のうねりのくぼみは暗い
  const wa = V.md === 2 ? .35 : 1, nz = H.fl ? 1 : -H.zz / R, k = (.6 + .16 * nz + (H.fl ? 0 : .1 * H.yy / R) + .1 * wa * snS(th * 2 + x * .7 + 50)) * (.5 + .5 * dp) * (.78 + (1 - wa) * .1 + .22 * wa * snS(x * .8 + H.yy * 1.15 + 41.5)); let l = snAt(w.lt, x) * k * Math.exp(-t * w.fogK * (V.md === 2 ? .8 : 1));
  const c = w.touch; if (c.k > .01) { const a = x - c.x, b = cy + ry * t - c.y, e = cz + rz * t - c.z, q = a * a + b * b + e * e; if (q < 1.4) l += c.k * Math.exp(-q * 5) * .3; }
  snO.l = l;
}
// 画面を大きな升目に分け、升目の中のどの視線も当たらない所まで、先に進めておく（1 本ずつ手前から探すより、ずっと速い）
let snC = null;
function snCone(B) {
  const V = snV, w = V.w, cw = Math.ceil(W / B) + 1, ch = Math.ceil(H / B) + 1, k = B * .72 / V.F; if (!snC || snC.length < cw * ch) snC = new Float32Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const X = (i + .5) * B - W / 2, Y = V.hz - (j + .5) * B; let bent = false; for (const e of V.le) if ((X - e.X) ** 2 + (Y - e.Y) ** 2 < (e.R * 3.8 + B) ** 2) bent = true; if (bent) { snC[j * cw + i] = .04; continue; }
    const rx = V.dx - V.dy * X / V.F, ry = V.dy + V.dx * X / V.F, rz = Y / V.F, il = 1 / Math.sqrt(rx * rx + ry * ry + rz * rz); let t = .04; for (let q = 0; q < 24; q++) { const d = snSdf(w, cam.x + rx * t, cam.y + ry * t, V.eye + rz * t) - k * t; if (d < .02) break; t += d / (1 / il + k) * .95; } snC[j * cw + i] = Math.max(.04, t * .97);
  } return cw;
}
const snWave = (a, w) => { const n = Math.floor(a), f = a - n, e = f < .5 ? f : 1 - f, s = e < w ? e / w : 1; return n & 1 ? -s : s; };      // なめらかな縁の、しま（-1〜1）

function renderSingular(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK); zbuf.fill(1e9); dbuf.fill(1e9); foR.fill(FOG[0]); foG.fill(FOG[1]); foB.fill(FOG[2]);
  if (w.veil) { buf.fill(0xff000000); dbuf.fill(.01); return; }                   // 模様を選ぶまでは、何も映さない
  const V = snV, md = V.md = Math.max(0, OPTICS.indexOf(settings.optic)), G = Math.max(4, Math.round(4 * RK)), gw = Math.ceil(W / G) + 1, gh = Math.ceil(H / G) + 1, n = gw * gh; if (!snG || snG.n < n) { snG = { n }; for (const k of 'uvtlfqe') snG[k] = new Float32Array(n); }
  V.w = w; V.F = F; V.hz = horizon; V.dx = dirX; V.dy = dirY; V.eye = eye; V.mv = md === 0 && !settings.calm ? Math.sin(w.t * .22) * .9 + 2 : 2; V.le.length = 0; V.max = 46;
  for (const e of w.eyes) { const dx = e.x - cam.x, dy = e.y - cam.y, d = dx * dirX + dy * dirY; if (d < .5 || d > 26) continue; V.le.push({ X: F * (dy * dirX - dx * dirY) / d, Y: F * (e.z - eye) / d, R: F * e.r * 1.05 / d, k: md === 0 ? .62 : .4, tw: md === 0 ? (e.flip ? -.8 : .8) : .3 }); }
  const CB = G * 6, cw = snCone(CB); const { u: U, v: O, t: T, l: L, f: Z, q: Q, e: E } = snG;
  for (let j = 0, i = 0; j < gh; j++) for (let k = 0; k < gw; k++, i++) { snRay(k * G, j * G, Math.min(snC[(j / 6 | 0) * cw + (k / 6 | 0)], k % 6 || !k ? 1e9 : snC[(j / 6 | 0) * cw + (k / 6 | 0) - 1], j % 6 || !j ? 1e9 : snC[((j / 6 | 0) - 1) * cw + (k / 6 | 0)])); U[i] = snO.u; O[i] = snO.v; T[i] = snO.t; L[i] = snO.l; Z[i] = snO.f; Q[i] = snO.q; E[i] = snO.e; }
  const sc = md === 1 ? .5 : 1, lift = 700, put = (i, u, v, wu, wv, t, l, f, q, e, wq) => {
    let c; if (md === 2) c = .03 + .9 * (1 - f); else {
      const au = 1 - Math.min(1, Math.max(0, (wu - .28) * 3)), av = 1 - Math.min(1, Math.max(0, (wv - .28) * 3)); let s = snWave(u * sc, Math.max(.012, wu)) * snWave(v * sc, Math.max(.012, wv)) * au * av;
      if (md === 0 && e > 0) { const qq = q * 13, b = .42 + .58 * snWave(qq, Math.max(.3, wq * 13)) * (1 - Math.min(1, Math.max(0, (wq * 13 - .3) * 2.4))); s += (b - s) * Math.min(1, e * 1.2); }
      c = md === 0 ? .485 + s * .455 : .56 + s * .13;
    }
    const x = Math.min(1023, c * l * lift + l * 14) | 0; buf[i] = 0xff000000 | TONE[Math.min(1023, x * 1.02 | 0)] << 16 | TONE[x] << 8 | TONE[x * .975 | 0]; dbuf[i] = t;
  };
  const g1 = 1 / G; V.fine = 0; V.max = 90;
  for (let j = 0; j < gh - 1; j++) for (let k = 0; k < gw - 1; k++) {
    const a = j * gw + k, b = a + 1, c = a + gw, d = c + 1, y0 = j * G, x0 = k * G, y1 = Math.min(H, y0 + G), x1 = Math.min(W, x0 + G), t0 = Math.min(T[a], T[b], T[c], T[d]), t1 = Math.max(T[a], T[b], T[c], T[d]), la = L[a] + L[b] + L[c] + L[d];
    if (la < .008) { for (let y = y0; y < y1; y++) for (let x = x0, i = y * W + x0; x < x1; x++, i++) { buf[i] = 0xff000000; dbuf[i] = t0; } continue; }
    const un = v => v - Math.round((v - O[a]) / 16) * 16, va = O[a], vb = un(O[b]), vc = un(O[c]), vd = un(O[d]), ua = U[a], ub = U[b], uc = U[c], ud = U[d];
    const wu = (Math.abs(ub - ua) + Math.abs(uc - ua) + Math.abs(ud - ub) + Math.abs(ud - uc)) * .35 * g1 * sc, wv = (Math.abs(vb - va) + Math.abs(vc - va) + Math.abs(vd - vb) + Math.abs(vd - vc)) * .35 * g1 * sc, wq = (Math.abs(Q[b] - Q[a]) + Math.abs(Q[c] - Q[a])) * .7 * g1;
    if (t1 > t0 * 1.3 + .12 && t0 < 24 || (Z[a] + Z[b] + Z[c] + Z[d]) % 4 && t0 < 16) {
      V.fine++; const st = Math.max(.04, t0 * .82);        // 折り返しの縁・壁と床の境：1 画素ずつ
      for (let y = y0; y < y1; y++) for (let x = x0, i = y * W + x0; x < x1; x++, i++) { snRay(x, y, st); const m = Math.min(.6, snO.t / F * 9 / snHit.R); put(i, snO.u, snO.v, m, m, snO.t, snO.l, snO.f, snO.q, snO.e, wq); }
      continue;
    }
    for (let y = y0; y < y1; y++) {
      const f = (y - y0) * g1, h = 1 - f; let u = ua * h + uc * f, v = va * h + vc * f, t = T[a] * h + T[c] * f, l = L[a] * h + L[c] * f, z = Z[a] * h + Z[c] * f, q = Q[a] * h + Q[c] * f, e = E[a] * h + E[c] * f;
      const du = (ub * h + ud * f - u) * g1, dv = (vb * h + vd * f - v) * g1, dt = (T[b] * h + T[d] * f - t) * g1, dl = (L[b] * h + L[d] * f - l) * g1, dz = (Z[b] * h + Z[d] * f - z) * g1, dq = (Q[b] * h + Q[d] * f - q) * g1, de = (E[b] * h + E[d] * f - e) * g1;
      for (let x = x0, i = y * W + x0; x < x1; x++, i++) { put(i, u, v, wu, wv, t, l, z, q, e, wq); u += du; v += dv; t += dt; l += dl; z += dz; q += dq; e += de; }
    }
  }
  for (const h of w.holes) snHoleDraw(w, h, dirX, dirY, F, horizon, eye, md);
  const env = { dirX, dirY, F, horizon, eye, VL: 0, far: 40, amb: 1 }, pl = Math.hypot(plX, plY), vis = (o, r) => { const dx = o.x - cam.x, dy = o.y - cam.y, z = dx * dirX + dy * dirY; return z > -r && z < 34 && Math.abs(dy * dirX - dx * dirY) < Math.max(0, z) * pl + r * 1.6; };
  for (const m of w.meshes) if (vis(m, m.r)) sbQuads(m.q, env);
  if (w.man && w.man.on && vis(w.man, .5)) { snShade(w.man, dirX, dirY, F, horizon, eye); sbQuads(snMan(w, w.man), env); }
  for (const e of [...w.eyes].sort((a, b) => (b.x - cam.x) ** 2 - (a.x - cam.x) ** 2)) snEyeDraw(w, e, dirX, dirY, F, horizon, eye);
}
// 床にあいた穴：縁に白い輪、内側に、暗くなっていく壁が見える
function snHoleDraw(w, h, dirX, dirY, F, hz, eye, md) {
  const dx = h.x - cam.x, dy = h.y - cam.y, d = dx * dirX + dy * dirY, R = h.r * 1.09; if (d < -R || d > 30 || eye < h.z) return; const near = Math.max(.1, d - R), lat = dy * dirX - dx * dirY, X0 = near < .3 ? 0 : Math.floor(W / 2 + F * Math.min((lat - R) / near, (lat - R) / (d + R))), X1 = near < .3 ? W : Math.ceil(W / 2 + F * Math.max((lat + R) / near, (lat + R) / (d + R))), Y0 = Math.floor(hz + F * (eye - h.z - .12) / (d + R)), Y1 = near < .3 ? H : Math.ceil(hz + F * (eye - h.z + .12) / near);
  const fog = Math.exp(-Math.max(0, d) * w.fogK);
  for (let y = Math.max(0, Y0); y < Math.min(H, Y1); y++) for (let x = Math.max(0, X0), i = y * W + x; x < Math.min(W, X1); x++, i++) {
    const t = dbuf[i], c = (x - W / 2) / F, rx = dirX - dirY * c, ry = dirY + dirX * c, rz = (hz - y) / F; if (rz >= 0) continue; const px = t * rx - dx, py = t * ry - dy, r = Math.sqrt(px * px + py * py); if (r > R || Math.abs(eye + rz * t - h.z) > .2) continue;
    let v; if (r > h.r) v = (md === 2 ? 520 : 640) * fog; else { const A = rx * rx + ry * ry, B = px * rx + py * ry, s = (-B + Math.sqrt(Math.max(0, B * B - A * (r * r - h.r * h.r)))) / A; v = Math.max(0, 150 * (1 + rz * s / .75 - s * .5)) * fog; dbuf[i] = t + s; }
    const g = Math.min(1023, v) | 0; buf[i] = 0xff000000 | TONE[g] << 16 | TONE[g] << 8 | TONE[g];
  }
}
// 人影の足もとの影
function snShade(g, dirX, dirY, F, hz, eye) {
  const dx = g.x - cam.x, dy = g.y - cam.y, d = dx * dirX + dy * dirY; if (d < .4) return; const sx = W / 2 + F * (dy * dirX - dx * dirY) / d, sy = hz + F * (eye - g.z) / d, r = F * .2 / d, q = Math.max(1.5, r * (eye - g.z + .1) / d);
  for (let y = Math.max(0, Math.floor(sy - q)); y < Math.min(H, sy + q); y++) for (let x = Math.max(0, Math.floor(sx - r)); x < Math.min(W, sx + r); x++) { const a = ((x - sx) / r) ** 2 + ((y - sy) / q) ** 2, i = y * W + x; if (a < 1 && Math.abs(dbuf[i] - d) < .8) fdMix(i, 0, 0, 0, .55 * (1 - a)); }
}

// ================= 巨大な目 =================
// 皮膚・眉・しわは 1 枚の絵（まわりは透けて消える）。まぶたの開き・白目の丸み・ひとみの向きは、描くたびに計算する
let snEyeMemo = null;
function snEyeTex() {
  if (snEyeMemo) return snEyeMemo; const TW = 320, TH = 256, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), R = mulberry32(1000), X = a => (a * .5 + .5) * TW, Y = b => (.5 - b * .625) * TH; cv.width = TW; cv.height = TH; g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, TW, TH);
  const blob = (x, y, rx, ry, v, a) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * TW / 2, ry * TH * .625); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${v},${v},${v},${a})`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  blob(-.55, .1, .42, .5, 40, .75); blob(0, .3, .75, .22, 60, .55); blob(.15, -.34, .7, .26, 78, .5); blob(.5, -.5, .6, .4, 214, .55); blob(.1, .68, .8, .24, 220, .5); blob(-.8, -.3, .3, .6, 200, .4); blob(.62, .12, .3, .3, 70, .35);
  const line = (p, w, v, a) => { g.strokeStyle = `rgba(${v},${v},${v},${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5])); g.stroke(); };
  g.lineCap = 'round'; line([-.5, .1, -.05, .52, .52, .06], 4, 34, .6); line([-.48, .15, -.05, .58, .55, .1], 2, 210, .3); for (const k of [0, 1, 2]) line([-.42 + k * .04, -.2 - k * .07, .05, -.44 - k * .09, .5, -.2 - k * .06], 2, 50, .34 - k * .08); for (let k = 0; k < 5; k++) line([.5, -.02 - k * .03, .62, -.04 - k * .07, .74, -.02 - k * .13 + (k < 2 ? .1 : 0)], 1.3, 50, .35);
  for (let i = 0; i < 520; i++) { const k = R(), x = -.62 + k * 1.3, m = .5 + Math.sin(k * 2.7) * .16 - k * .1, y = m + (R() - .5) * .13 * (1 - k * .55), l = .06 + R() * .05; line([x, y, x + l * .6, y + .03 * (1 - k), x + l * 1.4, y + .035 * (.6 - k)], .8 + R(), 18 + R() * 40, .55); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < .5 ? 40 : 220},${R() < .5 ? 40 : 220},120,.07)`; g.fillRect(R() * TW, R() * TH, 1.5, 1.5); }
  const d = g.getImageData(0, 0, TW, TH).data, n = TW * TH, v = new Float32Array(n), a = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i % TW) / TW * 2 - 1, y = (.5 - (i / TW | 0) / TH) / .625, r = Math.sqrt(x * x * 1.02 + (y - .06) ** 2 * 1.7); v[i] = d[i * 4] / 255; a[i] = snEase((1 - r) / .6); }
  return snEyeMemo = { TW, TH, v, a };
}
function snEyeDraw(w, e, dirX, dirY, F, hz, eye) {
  const dx = e.x - cam.x, dy = e.y - cam.y, d = dx * dirX + dy * dirY; if (d < .3 || d > 30) return; const T = snEyeTex(), nx = Math.cos(e.a), ny = Math.sin(e.a), R = e.r, sx = W / 2 + F * (dy * dirX - dx * dirY) / d, sy = hz + F * (eye - e.z) / d, q = F * R / Math.max(.3, d - .3) * 1.05, num = dx * nx + dy * ny, m = e.flip ? -1 : 1, op = 1 - e.blink, fog = Math.exp(-d * w.fogK * .7) * (.35 + .65 * snAt(w.lt, e.x)), N = T.TW * T.TH;
  for (let y = Math.max(0, Math.floor(sy - q * .85)); y < Math.min(H, sy + q * .85); y++) for (let x = Math.max(0, Math.floor(sx - q)), i = y * W + x; x < Math.min(W, sx + q); x++, i++) {
    const c = (x - W / 2) / F, rx = dirX - dirY * c, ry = dirY + dirX * c, t = num / (rx * nx + ry * ny); if (!(t > .1) || t > dbuf[i]) continue; const a = (-(rx * t - dx) * ny + (ry * t - dy) * nx) / R * m, b = (eye + (hz - y) / F * t - e.z) / R; if (a <= -1 || a >= 1 || b < -.79 || b > .79) continue;
    const k = ((.5 - b * .625) * T.TH | 0) * T.TW + ((a * .5 + .5) * T.TW | 0); if (k < 0 || k >= N) continue; let A = T.a[k]; if (A <= .01) continue; let v = T.v[k];
    // まぶたの開き：上と下の弧
    const s = a / .46, s2 = s * s; if (s2 < 1.2) {
      const top = -.13 + (.36 * (1 - s2) + .06 * s * (1 - s2)) * op + (1 - op) * .02, bot = -.13 - .15 * (1 - s2); const ein = b < top && b > bot && s2 < 1;
      if (ein) {
        const gx = a - e.gx * .16, gy = b + .03 - e.gy * .1, r = Math.sqrt(gx * gx + gy * gy), ir = .155; v = .86 - s2 * .34 - (r > ir ? 0 : 0); 
        if (r < ir) { const th = Math.atan2(gy, gx), p = r / ir; v = p < .4 ? .015 : (.3 + .24 * Math.sin(th * 23 + Math.sin(th * 7) * 2) * (1 - p) + .3 * (p - .4)) * (p > .86 ? 1 - (p - .86) * 5.5 : 1); const hx = gx + .045, hy = gy - .055; if (hx * hx + hy * hy < .0011) v = 1; } else if (r < ir + .012) v *= .6;
        v *= Math.min(1, .42 + (top - b) * 5.5) * Math.min(1, .7 + (b - bot) * 6);
      } else { const o = Math.min(Math.abs(b - top), 1), u = Math.abs(b - bot); if (s2 < 1.04 && b >= top && o < .028) v *= .12 + o * 12; else if (s2 < 1 && b < bot && u < .02) v = v * .7 + .22;
        const ls = b - top; if (s2 < 1.1 && ls > 0 && ls < .1 * (.6 + s * .5)) { const p = a * 34 + ls * (s * 40 + 14); if (p - Math.floor(p) < .32 * (1 - ls / .13)) v *= .25; } }
    }
    const g = Math.min(255, 255 * Math.pow(Math.max(0, v), .92) * fog); fdMix(i, g, g, g, A); if (A > .6) dbuf[i] = t;
  }
}
