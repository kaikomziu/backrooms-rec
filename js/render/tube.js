// ---------- 地下通路の描画（Level 8η） ----------
// 洞窟（cave.js）と同じく、画面の縦の列ごとに視線を奥へ進め、床は下から・天井は上から塗る。床と天井が出会った所が壁になる
// 通路は w.tube.segs の「管」の集まりで、画素ごとに「どの管の、軸からどれだけ離れた所か」が分かるので、曲がった壁にもパネルや煉瓦を正しく貼れる
// w.tube：{ RES, GW, GH, hf（床の高さ）, hc（天井の高さ）, seg（点ごとの、天井側の管の番号）, fseg（床側の管の番号）, segs }
//   管：{ v（0：x 方向 / 1：y 方向 / 2：岩穴）, c（軸の位置）, a0, a1（両端）, r（半分の幅）, H（高さ）, m（TB_MAT の番号）, L（明るさ）, wl（水面の高さ） }
const tbAt = (c, m, x, y) => caveAt(c, m, x, y), tbIdx = (c, x, y) => caveIdx(c, x, y);
const tbAcos = Float32Array.from({ length: 1025 }, (_, i) => Math.acos(Math.max(-1, Math.min(1, i / 512 - 1))));   // 管の断面での角度（0〜π、π/2 が真上）
const tbRef = new Float32Array(H), tbTop = new Float32Array(H);
function renderTube(w, dirX, dirY, plX, plY, F, horizon, eye, LL, VL, fogK) {
  const c = w.tube, { hf, hc, seg, fseg, segs } = c, M = w.tubeMat, far = 34, tm = performance.now() / 1000, sMin = LDM ? .06 : .045, sK = LDM ? .05 : .036;
  const cx = cam.x, cy = cam.y;
  for (let x = 0; x < W; x++) {
    const camX = 2 * x / W - 1, rx = dirX + plX * camX, ry = dirY + plY * camX;
    let yLo = H, yHi = -1, t0 = .03, f0 = tbAt(c, hf, cx + rx * t0, cy + ry * t0), c0 = tbAt(c, hc, cx + rx * t0, cy + ry * t0);
    { const s = segs[fseg[tbIdx(c, cx, cy)]]; if (s.wl !== undefined && f0 < s.wl) f0 = s.wl; }
    let r0 = H, r1 = -1;                                                       // 映り込みのある床の、上下の端
    while (t0 < far && yHi + 1 < yLo) {
      const t1 = t0 + Math.max(sMin, t0 * sK), px = cx + rx * t1, py = cy + ry * t1; let f1 = tbAt(c, hf, px, py); const c1 = tbAt(c, hc, px, py), sg = segs[fseg[tbIdx(c, px, py)]];
      if (sg.wl !== undefined && f1 < sg.wl) f1 = sg.wl;
      const syF = horizon + F * (eye - f1) / t1, syC = horizon - F * (c1 - eye) / t1, pf = syF < yLo, pc = syC > yHi;
      if (pf || pc) {
        const near = t1 < 3.2, sgU = segs[seg[tbIdx(c, px, py)]], amb = sampleL(w, w.lmap, px, py) * LL, fog = Math.exp(-t1 * fogK), lampK = VL ? VL * Math.min(1.4, 3.2 / (1 + t1 * t1 * .09 + t1 * .4)) : 0, lv = t1 > 3 ? 'far' : 'near';
        for (let up = 0; up < 2; up++) {
          if (up ? !pc : !pf) continue;
          const h0 = up ? c0 : f0, h1 = up ? c1 : f1, dt = t1 - t0, sl2 = (h1 - h0) / dt, nq = 1 / Math.sqrt(1 + sl2 * sl2), hm = (h0 + h1) / 2 - eye, tq = (t0 + t1) / 2;
          const nd = Math.min(1, Math.abs(sl2 * tq - hm) * nq / Math.sqrt(tq * tq + hm * hm + 1e-6)), lampN = lampK * (.12 + .95 * nd);
          let ya, yb;
          if (up) { ya = yHi + 1; yb = Math.min(yLo - 1, Math.floor(syC)); yHi = Math.max(yHi, yb); } else { ya = Math.max(yHi + 1, Math.ceil(syF)); yb = yLo - 1; yLo = Math.min(yLo, ya); }
          for (let y = ya; y <= yb; y++) {
            const sl = (horizon - y) / F, den = (h1 - h0) - sl * dt; let s = den ? (eye + sl * t0 - h0) / den : 1; if (!(s > 0)) s = 0; else if (s > 1) s = 1;
            const t = t0 + dt * s, wx = cx + rx * t, wy = cy + ry * t, z = eye + sl * t, i = y * W + x, G = near ? segs[(up ? seg : fseg)[tbIdx(c, wx, wy)]] : up ? sgU : sg, mt = M[G.m], lp = lampN ? lampN * SPOT[i] : 0; dbuf[i] = t;
            let l = amb, T, tu, tv;
            if (!up) {
              const wall = Math.abs(sl2) > 1.2;                                // 線路の縁・水路の縁
              if (G.wl !== undefined && z < G.wl + .012 && !wall) {            // 下水
                const k = Math.sin((G.v ? wy : wx) * 7 - tm * 5 + Math.sin((G.v ? wx : wy) * 9) * 1.4) * .5 + Math.sin((wx + wy) * 17 - tm * 7) * .25; tbRef[y] = .34 + k * .1; tbTop[y] = G.H - G.wl; if (y < r0) r0 = y; if (y > r1) r1 = y;
                const q = l * (.75 + k * .3) + lp * .7; buf[i] = shade(44, 52, 36, q, fog); continue;
              }
              T = mt.f[lv]; if (wall) { tu = (wx + wy) * TS; tv = -z * TS * 1.5; l *= .6; } else { tu = wx * TS * mt.fs; tv = wy * TS * mt.fs; if (G.v === 1 && mt.turn) { const q = tu; tu = tv; tv = q; } }
              if (mt.ref && !wall) { tbRef[y] = mt.ref; tbTop[y] = G.H; if (y < r0) r0 = y; if (y > r1) r1 = y; }
              if (G.v < 2) { const e = 1 - Math.abs((G.v ? wx : wy) - G.c) / G.r; if (e < .2) l *= .55 + e * 2.25; }
              l = l * .82 + lp; const j = ((tv & TM) * TS) + (tu & TM); buf[i] = shade(T.r[j], T.g[j], T.b[j], l, fog); continue;
            }
            T = mt.w[lv];
            if (G.v === 2) {                                                   // 岩穴：壁は高さ、天井は場所で貼る
              if (Math.abs(sl2) > .9) { tu = (wx + wy) * TS; tv = -z * TS; } else { tu = wx * TS; tv = wy * TS; } l *= .7 + .3 * Math.min(1, z);
            } else {
              const ax = G.v ? wy : wx, lat = (G.v ? wx : wy) - G.c, end = Math.abs(sl2) > 1 && (ax < G.a0 + .13 || ax > G.a1 - .13), zk = z / G.H;
              l *= .62 + .38 * Math.min(1, zk * 1.15); if (z < .1) l *= .55 + z * 4.5;
              if (end) { tu = lat * TS * (G.v ? 1 : -1); tv = -z * TS; l *= .86; if (mt.panel) { if (z < .075) { buf[i] = shade(16, 16, 17, l + lp, fog); continue; } const e = Math.abs(((lat + 9) % .5) - .25); if (e < .008) { buf[i] = shade(120, 118, 112, l + lp, fog); continue; } } }
              else if (G.flat) { if (zk > .97) { tu = ax * TS; tv = lat * TS; if (mt.lamp) { const q = Math.abs(lat), a = ((ax % 2.4) + 2.4) % 2.4; if (q < .07 && a < 1.7) { buf[i] = shade(255, 252, 240, 1.25 * lightLevel + .1, fog); continue; } } } else { tu = ax * TS; tv = -z * TS; } }
              else {
                const ws = mt.ws || 1, th = tbAcos[Math.max(0, Math.min(1024, (lat / G.r + 1) * 512 | 0))];
                tu = ax * TS * ws; tv = th * TS * .85 * G.r * ws; const q = Math.abs(th - 1.5708), pw = t / F;
                if (mt.lamp && q < .052) { const a = ((ax % 1.5) + 1.5) % 1.5; if (a < 1.44) { buf[i] = shade(255, 253, 244, 1.3 * lightLevel + .1, fog); continue; } l *= .4; }
                if (mt.panel) {
                  if (z < .075) { buf[i] = shade(16, 16, 17, l + lp, fog); continue; }
                  const a = ((ax % .56) + .56) % .56; let k = 1; if (a < .012 + pw) k = .5; else if (a < .034 + pw) k = 1.1; else if (a < .046 + pw * 2) k = .62;
                  if (q > .1 && q < .78) { k *= .78; const sh = Math.max(0, 1 - pw * 95 / Math.max(.25, nd)); if (sh > 0) { const b = ((ax * 30) % 1 + 1) % 1, d = ((q * 11) % 1 + 1) % 1; k *= b < .5 && d > .14 ? 1 - .5 * sh - .25 * (1 - sh) : 1 - .25 * (1 - sh); } else k *= .75; }   // 天井の、細い穴の列
                  if (Math.abs(q - .79) < .012) k *= .55; l = l * k; if (q < .3) l *= 1.12;
                }
              }
            }
            const j = ((tv & TM) * TS) + (tu & TM), em = T.emit ? T.emit[j] / 200 : 0; l += lp; if (em > l) l = em; buf[i] = shade(T.r[j], T.g[j], T.b[j], l, fog);
          }
        }
      }
      t0 = t1; f0 = f1; c0 = c1;
    }
    for (let y = yHi + 1; y < yLo; y++) { const i = y * W + x; buf[i] = shade(0, 0, 0, 0, 0); dbuf[i] = 1e9; }
    // 磨かれた床・水面に、天井の明かりと壁を映す（床で折り返した先の、画面での高さは、いつも同じ比になる）
    if (!LDM) for (let y = Math.max(0, r0); y <= r1; y++) {
      const k = tbRef[y]; if (!k) continue; tbRef[y] = 0; const h = tbTop[y], q = Math.round(horizon - (y - horizon) * (h - eye) / (h + eye)); if (q < 0 || q >= y) continue;
      const i = y * W + x, a = buf[i], b = buf[q * W + x], g = k * Math.min(1, .45 + dbuf[i] * .12); buf[i] = 0xff000000 | (Math.min(255, (a >> 16 & 255) + (b >> 16 & 255) * g) << 16) | (Math.min(255, (a >> 8 & 255) + (b >> 8 & 255) * g) << 8) | Math.min(255, (a & 255) + (b & 255) * g);
    }
    zbuf[x] = 1e9;
  }
}
