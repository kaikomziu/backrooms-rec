// ---------- ライトマップ（蛍光灯の光と壁際の陰を事前計算） ----------
// world.lightGrid の光源から、床面の明るさを world.lmap / world.fmap に焼き込む
function bakeLight(w) {
  const { MW, MH, LR } = w;
  const LW = MW * LR, LH = MH * LR;
  const lmap = new Float32Array(LW * LH), fmap = new Float32Array(LW * LH);
  const solidW = (x, y) => solidIn(w, x, y);
  const visible = (x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) / .2);
    for (let i = 1; i < n; i++) if (solidW(x0 + dx * i / n, y0 + dy * i / n)) return false;
    return true;
  };
  const R = w.lightRadius || 5, power = w.lightPower || 1;
  for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) {
    const px = (i + .5) / LR, py = (j + .5) / LR, idx = j * LW + i;
    if (solidW(px, py)) { lmap[idx] = -1; continue; }
    let L = 0;
    const cx0 = Math.max(0, (px | 0) - R), cx1 = Math.min(MW - 1, (px | 0) + R);
    const cy0 = Math.max(0, (py | 0) - R), cy1 = Math.min(MH - 1, (py | 0) + R);
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      if (w.lightGrid[cy * MW + cx] !== 2) continue; // 2 = 点灯中
      const lx = cx + .5, ly = cy + .5;
      const dx = lx - px, dy = ly - py, d2 = dx * dx + dy * dy;
      if (d2 > R * R || !visible(px, py, lx, ly)) continue;
      L += power / (1 + (d2 + .6) * .9);
    }
    // 壁際ほど暗く（環境光の遮蔽）
    let occ = 0;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      if (solidW(px + Math.cos(a) * .4, py + Math.sin(a) * .4)) occ++;
    }
    lmap[idx] = ((w.ambient ?? .45) + .5 * (1 - Math.exp(-L * 1.6))) * (1 - occ * .06); // 強すぎる光は圧縮
  }
  // 壁の中のサンプルは周囲の値で埋める（壁面の補間が暗くならないように）
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) {
      const idx = j * LW + i;
      if (lmap[idx] >= 0 || lmap[idx] <= -2) continue;
      let s = 0, n = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = i + dx, y = j + dy;
        if (x < 0 || y < 0 || x >= LW || y >= LH) continue;
        const v = lmap[y * LW + x]; if (v >= 0) { s += v; n++; }
      }
      if (n) lmap[idx] = -2 - s / n; // 一時的に負で保持（同じパス内で連鎖しないように）
    }
    for (let i = 0; i < lmap.length; i++) if (lmap[i] <= -2) lmap[i] = -lmap[i] - 2;
  }
  for (let i = 0; i < lmap.length; i++) if (lmap[i] < 0) lmap[i] = .3;
  // 床だけ、湿った染みでまだらに暗くする
  const damp = w.damp ?? .4;
  for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) {
    const x = i / LR, y = j / LR;
    const n = Math.sin(x * .37 + 1.3) * Math.sin(y * .29 + .7) + Math.sin(x * .83 + y * .41) * .5 + Math.sin(x * 1.7 - y * 1.3) * .2 - .55;
    fmap[j * LW + i] = lmap[j * LW + i] * (1 - Math.max(0, n) * damp);
  }
  Object.assign(w, { LW, LH, lmap, fmap });
}

// ライトマップを双線形補間で読む
function sampleL(w, m, x, y) {
  if (w.sampleFn) return w.sampleFn(x, y);   // ライトマップを持たない階層（Level 9）
  const LR = w.LR, LW = w.LW, LH = w.LH;
  let fx = x * LR - .5, fy = y * LR - .5;
  if (fx < 0) fx = 0; else if (fx > LW - 1.001) fx = LW - 1.001;
  if (fy < 0) fy = 0; else if (fy > LH - 1.001) fy = LH - 1.001;
  const ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, i = iy * LW + ix;
  const a = m[i] + (m[i + 1] - m[i]) * tx, b = m[i + LW] + (m[i + LW + 1] - m[i + LW]) * tx;
  return a + (b - a) * ty;
}
