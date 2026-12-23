// ---------- 以前の Level 14（軍事病院）の描画 ----------
// 壁・床・天井は renderer.js のマス目の描画。ここでは家具・落ちてくる板・幽霊を重ね、最後に水たまりへ部屋を映す
const hsEnv = { dirX: 0, dirY: 0, F: 0, horizon: 0, eye: 0, VL: 0 };
function renderHospital(w, dirX, dirY, F, horizon, eye, LL, VL, fogK) {
  for (let i = 0; i < 1024; i++) sbExp[i] = Math.exp(-i / 16 * fogK);
  Object.assign(hsEnv, { dirX, dirY, F, horizon, eye, VL });
  const cx = cam.x, cy = cam.y, pl = W / 2 / F, half = Math.hypot(1, pl), far = w.far ? (LDM ? w.far * .75 : w.far) : LDM ? 13 : 18, near = LDM ? 3.5 : 6, vis = [], t = performance.now() / 1000;
  for (const o of w.items) {
    const dx = o.x - cx, dy = o.y - cy, z = dx * dirX + dy * dirY; if (dx * dx + dy * dy > (far + o.r) ** 2 || z < -o.r || Math.abs(dy * dirX - dx * dirY) > Math.max(0, z) * pl + o.r * half) continue;
    if (!hsSee(w, cx, cy, o)) continue; vis.push([z, o]);
  }
  vis.sort((a, b) => a[0] - b[0]);
  for (const [, o] of vis) { if (o.tube) { const on = Math.sin(t * 2.3 + o.x) + Math.sin(t * 17 + o.y) * .6 > -.7 ? 1 : .25; for (const q of o.tube) q.cr = q.cg = q.cb = on; } sbQuads(o.far && (o.x - cx) ** 2 + (o.y - cy) ** 2 > near * near ? o.far : o.q, hsEnv); }
  if (w.cards) cpCards(w, dirX, dirY, hsEnv, LL);                 // 庭の木と草（Level -382η）
  for (const p of w.planks) hsPlank(w, p);
  if (w.mirrorOn && !LDM) hsMirror(w, F, horizon, eye, t);
  for (const g of w.ghosts) if (g.al > .01) hsGhost(g, dirX, dirY, F, horizon, eye);
}
// 壁の陰で、まったく見えない物を省く。区切りの内側（同じ部屋・同じ廊下）か、中心・四隅のどれかまで見通せれば描く
function hsSee(w, x, y, o) {
  if ((o.x - x) ** 2 + (o.y - y) ** 2 < 6) return true;
  const r = Math.min(o.r, 1) * .7;
  for (const [i, j] of o.r > 2 ? [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]] : [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const tx = o.x + i * r, ty = o.y + j * r, dx = tx - x, dy = ty - y, n = Math.ceil(Math.hypot(dx, dy) * 4); let ok = true;
    for (let k = 1; k < n; k++) if (w.map[((y + dy * k / n) | 0) * w.MW + ((x + dx * k / n) | 0)]) { ok = false; break; }
    if (ok) return true;
  }
  return false;
}
// 落ちてくる・落ちた板。p：{ x, y, z, a（向き）, tilt, L }
function hsPlank(w, p) {
  if (!p.q) { const mk = () => ({ P: new Array(12).fill(0), U: [0, 0, p.L * 2, 0, p.L * 2, .14, 0, .14], L: new Array(12).fill(0), nx: 0, ny: 0, nz: 1, tex: HST.rot, cr: 1.1, cg: 1.1, cb: 1.1, two: true }); p.q = [mk(), mk()]; }
  const c = Math.cos(p.a), s = Math.sin(p.a), ct = Math.cos(p.tilt), st = Math.sin(p.tilt), l = sampleL(w, w.lmap, p.x, p.y) * 1.25;
  p.q.forEach((q, j) => { const h = j ? 0 : .02; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, k], m) => { q.P[m * 3] = p.x + c * i * p.L * ct - s * k * .07; q.P[m * 3 + 1] = p.y + s * i * p.L * ct + c * k * .07; q.P[m * 3 + 2] = Math.max(.004 + h * .5, p.z + h + i * p.L * st); for (let e = 0; e < 3; e++) q.L[m * 3 + e] = l * (j ? .5 : .95); }); });
  sbQuads(p.q, hsEnv);
}
// 幽霊：向こうが透ける、青白い人影。見る向きで、横・前・後ろの絵を選ぶ
function hsGhost(g, dirX, dirY, F, horizon, eye) {
  const rx = g.x - cam.x, ry = g.y - cam.y, d = rx * dirX + ry * dirY; if (d < .2 || d > 17) return;
  const set = HSG[g.kind], v = Math.cos(g.a) * dirX + Math.sin(g.a) * dirY, s = -Math.sin(g.a) * -dirX + Math.cos(g.a) * -dirY, side = (Math.cos(g.a) * -dirY + Math.sin(g.a) * dirX), st = g.mode === 'walk' ? Math.floor(g.step) & 3 : 0;
  const T = g.mode === 'sit' ? set.sit[0] : Math.abs(side) > .5 ? set.side[st] : v > 0 ? set.back[st] : set.front[st], flip = (g.mode === 'sit' || Math.abs(side) > .5) && side < 0;
  const px = F / d, h = .57, wd = h / 2, X = W / 2 + px * (ry * dirX - rx * dirY), bot = horizon + px * (eye - (g.mode === 'sit' ? .02 : .01)), top = bot - h * px, wp = wd * px, L = X - wp / 2, f = sbExp[Math.min(1023, d * 16 | 0)], k = g.al * .62 * f * Math.min(1, d * .9);
  for (let y = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(bot)); y <= y1; y++) {
    const vy = Math.min(127, (y - top) / (h * px) * 128 | 0) * 64, w0 = Math.sin(y * .22 / RK + performance.now() * .0016) * .6;
    for (let x = Math.max(0, Math.ceil(L)), x1 = Math.min(W - 1, Math.floor(L + wp)), i = y * W + x; x <= x1; x++, i++) {
      if (d >= dbuf[i]) continue; let u = Math.max(0, Math.min(63, (x - L) / wp * 64 + w0 | 0)); if (flip) u = 63 - u; const ti = vy + u, a = T.a[ti] / 255 * k; if (a < .01) continue;
      const c = buf[i], q = 1 - a; buf[i] = 0xff000000 | (((c >> 16 & 255) * q + T.b[ti] * .92 * a + 6 * a) << 16) | (((c >> 8 & 255) * q + T.g[ti] * .84 * a) << 8) | ((c & 255) * q + T.r[ti] * .74 * a);
    }
  }
}
const hsNF = new Int16Array(PH);
// 水たまりの映り込み：床の画素から画面を上へたどり、鏡に映るとその位置に来る物を探す（奥行き dbuf から計算）
function hsMirror(w, F, horizon, eye, t) {
  const y0 = Math.max(0, Math.ceil(horizon + 2)), E = 2 * F * eye, H2 = 2 * horizon, S = w.gloss ? 3 : 2;
  tmp.set(buf);
  for (let x = 0; x < W; x++) {
    // hsNF[y]：y より上で、床ではない最初の画素（床は床に映らないので、そこまで一気に飛ばす）
    let nf = Math.max(0, y0 - 1); for (let y = y0; y < H; y++) { hsNF[y] = nf; if (H2 + E / dbuf[y * W + x] - y > y + 1.5) nf = y; }
    for (let y = H - 1; y >= y0; y--) {
      const i = y * W + x, m = wmask[i]; if (!m) continue;
      // 映る位置 H2 + E / 奥行き - 画面の高さ が y に届く、最初の画素
      let j = hsNF[y], lim = 0; for (; j > lim; j -= S) { if (H2 + E / dbuf[j * W + x] - j >= y) break; }
      if (j < 0) j = 0;
      const rip = Math.sin(y * .7 + t * 1.6 + x * .02) * (y - horizon) * .006, xx = Math.max(0, Math.min(W - 1, x + rip | 0)), a = buf[i], b = tmp[j * W + xx], fr = Math.min(1, .5 + 12 / (y - horizon + 14)), k = m / 255 * .78 * fr, q = 1 - m / 255 * .62;
      buf[i] = 0xff000000 | (Math.min(255, (a >> 16 & 255) * q + (b >> 16 & 255) * k) << 16) | (Math.min(255, (a >> 8 & 255) * q + (b >> 8 & 255) * k) << 8) | Math.min(255, (a & 255) * q + (b & 255) * k);
    }
  }
}
